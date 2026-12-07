import { type SupabaseContext, withSupabase } from "npm:@supabase/server@1";
import { verifyTelegramWebAppData } from "../_shared/telegram_webapp_auth.ts";

type JsonRecord = Record<string, unknown>;

const setupKey = "telegram_entrypoints_configured";

function asRecord(value: unknown): JsonRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as JsonRecord;
}

function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

async function telegramRequest(
  token: string,
  method: string,
  payload?: JsonRecord,
): Promise<unknown> {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: payload ? "POST" : "GET",
    ...(payload
      ? {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
      : {}),
  });
  const result = asRecord(await response.json());
  if (!response.ok || result?.ok !== true) {
    console.error(`Telegram ${method} failed with status ${response.status}.`);
    throw new Error(`Telegram ${method} failed.`);
  }
  return result.result;
}

async function setup(context: SupabaseContext): Promise<Response> {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const secret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET");
  const projectUrl = Deno.env.get("SUPABASE_URL");
  if (!token || !secret || !projectUrl) {
    console.error("Telegram setup secrets are not configured.");
    return errorResponse(503, "تنظیمات راه‌اندازی ربات کامل نیست.");
  }
  if (!/^[A-Za-z0-9_-]{1,256}$/.test(secret)) {
    console.error("Telegram webhook secret has an invalid format.");
    return errorResponse(503, "Secret وبهوک قالب معتبری ندارد.");
  }

  const baseUrl = projectUrl.replace(/\/$/, "");
  const webhookUrl = `${baseUrl}/functions/v1/telegram-webhook`;
  const bot = asRecord(await telegramRequest(token, "getMe"));
  if (typeof bot?.username !== "string") {
    console.error("Telegram getMe did not return a bot username.");
    return errorResponse(502, "تلگرام نام ربات را برنگرداند.");
  }

  await telegramRequest(token, "setWebhook", {
    url: webhookUrl,
    secret_token: secret,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: false,
  });

  await telegramRequest(token, "setChatMenuButton", {
    menu_button: {
      type: "web_app",
      text: "عکسش بده",
      web_app: { url: "https://alikakaii2101-sys.github.io/Akseshabede/" },
    },
  });

  const { error: saveError } = await context.supabaseAdmin
    .from("telegram_settings")
    .upsert(
      {
        setting_key: setupKey,
        setting_value: {
          configured: true,
          webhook_updated: true,
          default_menu_restored: false,
          miniapp_menu_configured: true,
          bot_username: bot.username,
          configured_at: new Date().toISOString(),
        },
      },
      { onConflict: "setting_key" },
    );
  if (saveError) {
    console.error("Telegram setup marker save failed:", saveError.message);
    return errorResponse(503, "ثبت وضعیت راه‌اندازی انجام نشد.");
  }

  return Response.json({
    ok: true,
    status: "configured",
    webhook_updated: true,
    miniapp_menu_updated: true,
    bot: `@${bot.username}`,
  });
}

export default {
  fetch: withSupabase(
    { auth: "publishable" },
    async (request, context) => {
      if (request.method !== "POST") {
        return new Response("Method not allowed", {
          status: 405,
          headers: { Allow: "POST" },
        });
      }

      const body = await request.text();
      if (body.length > 10_000) {
        return errorResponse(413, "درخواست بیش از اندازه بزرگ است.");
      }

      let payload: unknown;
      try {
        payload = JSON.parse(body);
      } catch {
        return errorResponse(400, "درخواست معتبر نیست.");
      }
      const record = asRecord(payload);
      if (!record || typeof record.initData !== "string") {
        return errorResponse(400, "اطلاعات ورود تلگرام ارسال نشده است.");
      }

      const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
      if (!botToken) {
        console.error("Telegram setup authentication is not configured.");
        return errorResponse(503, "احراز هویت راه‌اندازی ربات پیکربندی نشده است.");
      }

      const telegramUser = await verifyTelegramWebAppData(record.initData, botToken);
      if (!telegramUser) {
        return errorResponse(401, "ورود تلگرام معتبر یا تازه نیست.");
      }

      const { data: admin, error: adminError } = await context.supabaseAdmin
        .from("telegram_admins")
        .select("telegram_id")
        .eq("telegram_id", telegramUser.id)
        .eq("is_active", true)
        .maybeSingle();
      if (adminError) {
        console.error("Telegram setup admin lookup failed:", adminError.message);
        return errorResponse(503, "بررسی دسترسی مدیر انجام نشد.");
      }
      if (!admin) {
        return errorResponse(403, "این عملیات فقط برای مدیران فعال مجاز است.");
      }

      return await setup(context);
    },
  ),
};
