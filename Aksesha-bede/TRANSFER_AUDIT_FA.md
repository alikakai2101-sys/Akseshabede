# راهنمای انتقال امن پروژهٔ «عکسش بده» به حساب جدید

- **آخرین بازبینی:** ۶ دسامبر ۲۰۲۶
- **هدف:** انتقال همین محصول به مخزن GitHub و پروژهٔ Supabase تازه، با تعویض امن اتصال‌ها و حفظ رفتار و هویت فعلی برنامه.
- **مخاطب:** مالک پروژه و دستیار GitHub Copilot که در مخزن مقصد کار می‌کند.
- **قانون اصلی:** اتصال‌ها و شناسه‌های محیط را عوض کن؛ خود محصول را بازنویسی یا دوباره طراحی نکن.

## نتیجهٔ کوتاه و مواردی که قبل از انتقال باید بدانید

پروژه سه بخش اجرایی دارد: اپ اندروید، Mini App وب روی GitHub Pages و ربات تلگرام که از طریق Edge Functionهای Supabase به دیتابیس وصل می‌شود. برای انتقال، تعویض نام مخزن کافی نیست: مقصد Supabase، کلید عمومی، نام ربات، نشانی GitHub Pages، تنظیمات webhook، secrets، مدیران، تنظیم پرداخت و داده‌های عملیاتی همگی باید جداگانه تعیین و منتقل شوند.

**تفاوت نسخه‌ها مهم است:** در زمان این بازبینی، شاخهٔ بازشده در این محیط `pr/alikakai208-commits/2` و commit محلی `d8d1026` است؛ این شاخه یک commit جلوتر از شاخهٔ راه‌دور است. پوشهٔ `supabase/migrations` در همین نسخه ۶ migration دارد و migration امتیاز/تیکت‌های PR شمارهٔ ۳ را ندارد. در عین حال، آخرین بررسی دیتابیس آنلاین وجود قانون ۶ امتیاز دعوت را نشان داده بود و PR شمارهٔ ۳ هنوز Draft بود. بنابراین **کد این شاخه را با رفتار دیتابیس آنلاین یکی فرض نکنید**.

اگر می‌خواهید همان قابلیت‌های امتیاز و تیکت را هم در مخزن جدید داشته باشید، ابتدا نسخهٔ دقیق PR شمارهٔ ۳ را با مالک مخزن بررسی و وارد شاخهٔ منبع کنید؛ بعد migrationها، تست‌ها و تابع وبهوک را با هم منتقل کنید. اگر فقط نسخهٔ فعلی مخزن را انتقال می‌دهید، از دستیار مقصد نخواهید قابلیت‌هایی را که در کد این شاخه نیستند «حفظ» کند یا از روی دیتابیس حدس بزند.

مواردی که پیش از انتشار مقصد جدید باید تعیین تکلیف شوند:

1. **دو فایل MCP فعلی JSON معتبر نیستند:** [`.vscode/mcp.json`](./.vscode/mcp.json) و [`.copilot/mcp-config.json`](./.copilot/mcp-config.json). هر دو در این محیط parse نمی‌شوند؛ اتصال MCP با این وضعیت بارگذاری نمی‌شود. آن‌ها را بدون بررسی و اصلاح به مخزن مقصد کپی نکنید.
2. **تابع راه‌اندازی ربات پیش از استفاده نیاز به اصلاح دسترسی دارد:** [تنظیم محلی Supabase](./supabase/config.jsonc#L17) برای gateway مقدار `verify_jwt=true` می‌گذارد، ولی [تابع `telegram-entrypoint-setup`](./supabase/functions/telegram-entrypoint-setup/index.ts#L36) با `auth: "none"` اجرا می‌شود و شناسهٔ مدیر Telegram مجاز را در کد کنترل نمی‌کند. این دو لایه را با هم هماهنگ کنید؛ وجود JWT معتبر به‌تنهایی مدیر بودن را ثابت نمی‌کند. تابع در هر اجرا webhook و منوی Bot را بازنویسی می‌کند، پس تا افزودن و آزمودن مجوز صریح مدیر آن را deploy یا اجرا نکنید.
3. **تنظیم seed محلی به فایل ناموجود اشاره می‌کند:** [پیکربندی Supabase](./supabase/config.jsonc) فایل `supabase/seed.sql` را فعال کرده، ولی این فایل در مخزن موجود نیست. راه‌اندازی یا بازنشانی محلی را در مقصد با دستورهای غیرمخرب بررسی کنید.
4. **تابع عمومی `miniapp` با دسترسی سروری روی Storage می‌نویسد:** [تابع `miniapp`](./supabase/functions/miniapp/index.ts#L88) بدون احراز هویت برنامه‌ای کار می‌کند، در صورت نیاز با دسترسی ادمین bucket عمومی می‌سازد و HTML بارگذاری می‌کند، سپس به GitHub Pages هدایت می‌کند. مسیر Mini App اصلی هم‌اکنون در کد به GitHub Pages اشاره می‌کند؛ پیش از انتقال تصمیم بگیرید این تابع قدیمی لازم است یا نه.
5. **انتشار GitHub Pages خودکار پیکربندی نشده است:** در مخزن فعلی workflow قابل‌ردیابی برای build/deploy پیدا نشد. انتقال کد به مخزن جدید به‌تنهایی سایت را منتشر نمی‌کند.
6. **نسخهٔ محلی هنوز در GitHub قرار نگرفته است:** شاخهٔ این محیط یک commit جلوتر از upstream دیده شد. اگر از GitHub دانلود می‌کنید، اول مطمئن شوید commit شامل این راهنما و تنظیمات موردنیاز واقعاً push شده است؛ اگر از workspace خروجی می‌گیرید، `.env` و فایل‌های محلی/ساخت را حذف کنید.

## نتیجهٔ بازبینی کد و آزمون‌ها

این نتایج مربوط به بررسی محلی در ۶ دسامبر ۲۰۲۶ هستند و سلامت سرویس آنلاین را تضمین نمی‌کنند:

- `npm run lint --prefix miniapp` و `npm run build --prefix miniapp`: موفق.
- `deno test supabase/functions`: هشت تست Edge Function موفق؛ `deno check` برای هر پنج ورودی Edge Function نیز موفق. چون Deno به‌صورت global نصب نبود، آزمون با Deno 2.9.6 موقت اجرا شد؛ برای تکرار روی سیستم مقصد Deno 2 را نصب کنید.
- `supabase test db` روی stack محلی: ۴۹ تست pgTAP در دو فایل موفق. این تست‌ها روی production اجرا نشده‌اند.
- `./gradlew testDebugUnitTest`: در این محیط شروع نشد؛ JVM موجود نسخهٔ `25.0.5.0.2` است و Kotlin plugin پروژه نتوانست آن را parse کند. Android SDK هم در محیط تنظیم/نصب‌شده نبود. برای نتیجهٔ واقعی، JDK 17 و Android SDK 35 لازم است؛ این شکست به‌تنهایی ایراد اپ را ثابت نمی‌کند.
- تست‌های Deno ابتدا یک ناسازگاری نوع `Uint8Array`/`BufferSource` را در اعتبارسنجی HMAC نشان دادند. helper اکنون ورودی را به `ArrayBuffer` مستقل کپی می‌کند؛ تست‌های Deno و type-check بعد از اصلاح موفق شدند و منطق امضای تلگرام عوض نشده است.
- دسترسی مدیریت Supabase، webhook زندهٔ Telegram، Secrets میزبانی‌شده و deploy production در این بررسی آزموده نشدند. تابع setup همچنان تا اصلاح مجوز مدیر مانع انتشار امن است.

برای تکرار آزمون‌ها روی محیط محلی:

```bash
npm run lint --prefix miniapp
npm run build --prefix miniapp
deno test supabase/functions
deno check supabase/functions/admin-dashboard/index.ts supabase/functions/miniapp/index.ts supabase/functions/telegram-entrypoint-setup/index.ts supabase/functions/telegram-webhook/index.ts supabase/functions/verify-subscription/index.ts
supabase test db supabase/tests/telegram_sales_core_test.sql supabase/tests/telegram_photo_edit_requests_test.sql
./gradlew testDebugUnitTest
```

`supabase test db` را بدون `--remote` اجرا کنید تا فقط به stack محلی وصل شود. تست Android به JDK 17 و Android SDK 35 نیاز دارد. تست‌های Mini App این پروژه build/lint هستند و جای تست دستی داخل Telegram واقعی را نمی‌گیرند.

## محیط توسعه و PATH برای دستیار بعدی

این اطلاعات از محیط فعلی گرفته شده‌اند؛ مسیرهای همین workspace را عیناً روی کامپیوتر/حساب دیگری کپی نکنید. دستیار جدید باید اول `pwd` و نسخهٔ ابزارهای همان محیط را بررسی کند.

| ابزار | وضعیت/نسخه در محیط فعلی | نیاز پروژه |
|---|---|---|
| سیستم‌عامل/ریشهٔ پروژه | Linux؛ `/workspaces/Aksesha-bede` | در محیط جدید مسیر مخزن را از `pwd` پیدا کنید. |
| Java | `25.0.5.0.2`؛ با Kotlin plugin موجود در تست Android ناسازگار شد | JDK 17 برای Gradle/Android این پروژه؛ `JAVA_HOME` باید به پوشهٔ JDK 17 اشاره کند. |
| Android SDK | `ANDROID_HOME` و `ANDROID_SDK_ROOT` تنظیم نبودند؛ SDK در مسیرهای متعارف محیط پیدا نشد | Android SDK Platform 35 و Platform-Tools؛ پروژه `compileSdk/targetSdk 35` و `minSdk 24` دارد. |
| Gradle/Android/Kotlin | Gradle Wrapper 8.9، Android Gradle Plugin 8.7.3، Kotlin 2.0.21؛ کد Java/Kotlin روی 17 هدف‌گذاری شده | از wrapper مخزن (`./gradlew` در Linux/macOS یا `gradlew.bat` در Windows) استفاده کنید، نه Gradle سراسری. |
| Node.js/npm | Node `v24.22.2`، npm `11.19.1` | از lockfileها استفاده کنید: `npm ci` در ریشه برای Supabase CLI و `npm ci --prefix miniapp` برای وب. |
| Deno | global نصب نبود؛ تست‌ها با Deno `2.9.6` موقت اجرا شدند | برای `deno test` و `deno check`، Deno 2 نصب باشد. |
| Supabase CLI/Docker | CLI محلی `3.5.0` در `node_modules/.bin/supabase` و Docker `29.9.2` موجود بود | پروژه CLI را از dependency/lockfile ریشه بگیرید؛ تست pgTAP را فقط روی stack محلی اجرا کنید. |

در Linux/macOS، در تنظیمات shell همان سیستم، `JAVA_HOME` را روی JDK 17 و `ANDROID_HOME`/`ANDROID_SDK_ROOT` را روی مسیر Android SDK بگذارید؛ `PATH` باید دست‌کم شامل `$JAVA_HOME/bin` و `$ANDROID_HOME/platform-tools` باشد. در Windows همین متغیرها را از **Environment Variables** تنظیم کنید و `%JAVA_HOME%\bin` و `%ANDROID_HOME%\platform-tools` را به `Path` اضافه کنید. مسیر نمونهٔ ثابت در راهنما نمی‌گذاریم، چون روی سیستم هر نفر متفاوت است.

Android Studio → **SDK Manager** محل SDK را نشان می‌دهد؛ از همان‌جا Platform 35 و Platform-Tools را نصب کنید. بعد ترمینال را دوباره باز کنید و `java -version`, `echo $JAVA_HOME`, `echo $ANDROID_HOME` (در PowerShell: `$env:JAVA_HOME` و `$env:ANDROID_HOME`) را بررسی کنید. اگر build هنوز خطا داد، نسخهٔ JDK انتخاب‌شده توسط Gradle را با `./gradlew --version` بررسی کنید.

## محتوای ZIP انتقال

ZIP تحویلی شامل snapshot کامل سورس فعلی، فایل‌های تنظیم پروژه، مستندات، lockfileها و تصاویر/دارایی‌های گالری است؛ اصلاح HMAC و همین راهنمای به‌روز هم در آن قرار دارند. فایل‌های `.env`، `.subscription-codes.txt`، `.git`/تاریخچه، `local.properties`، `node_modules`، `.gradle`، `supabase/.temp`، `supabase/.branches` و خروجی‌های `build`/`dist` عمداً داخل ZIP نیستند. پس از extract، وابستگی‌ها را از روی lockfile نصب کنید و `.env` مقصد را خودتان بسازید.

این ZIP برای انتقال snapshot است، نه انتقال history یا اطلاعات محرمانه. فایل‌های MCP داخل سورس فعلی هم تا اصلاح JSON معتبر نیستند؛ وجودشان در ZIP به معنی آماده‌بودن اتصال MCP نیست.

## چیزهایی که باید ثابت بمانند

این‌ها هویت و رفتار محصول‌اند و در انتقال اتصال‌ها تغییر نکنند، مگر مالک صریحاً درخواست دیگری بدهد:

- نام و برند فارسی **«عکسش بده»**، متن‌ها و زبان فارسی/راست‌به‌چپ، ظاهر صفحات، تصاویر و گالری؛
- شناسهٔ اپ اندروید `com.akseshabede.app`؛ تغییر آن می‌تواند نصب به‌روزرسانی را از نصب فعلی جدا کند؛
- قالب کد فعال‌سازی، اعتبارسنجی یک‌بارمصرف سمت سرور و مسیرهای واقعی خرید/رسید/مدیریت؛
- نام فعلی ربات `@Axseshbot`، اگر هدف حفظ همان ربات باشد؛
- ساختار migrationها، RLS و کنترل‌های سمت سرور. هیچ جدول، تابع یا policy را برای «تمیزکاری» حذف یا سهل‌گیرانه نکنید.

**ایمیل یا حساب GitHub مالک، تنظیم داخل اپ نیست.** عوض شدن صاحب مخزن فقط owner/repository URL و دسترسی GitHub Pages/Actions را عوض می‌کند؛ نیازی نیست متن‌ها، package name یا حساب کاربری جدیدی در اپ بسازید.

## چیزهایی که باید برای مقصد جدید عوض شوند

| مقدار جدید | محل تنظیم | قاعده |
|---|---|---|
| URL و Project Ref پروژهٔ Supabase جدید | `.env` محلی، Supabase CLI و تنظیم MCP | Ref را از پروژهٔ جدید بردارید؛ `project_id` داخل `supabase/config.jsonc` نام محلی پروژه است و به‌تنهایی remote target را عوض نمی‌کند. |
| Publishable key پروژهٔ جدید | `.env` محلی | عمومی است و برای build اپ/Mini App استفاده می‌شود؛ جایگزین کلید پروژهٔ جدید شود. |
| Bot token و webhook secret تازه | Supabase Edge Function Secrets | فقط سمت سرور؛ در `.env` عمومی، کد، APK، Vite یا prompt قرار نگیرد. |
| کلید رمزنگاری تازهٔ کد | Supabase Edge Function Secrets | مقدار تصادفی Base64 با ۳۲ بایت دادهٔ رمزنگاری‌شده؛ سفارش‌های pending با کلید قبلی را اول تعیین‌تکلیف کنید. |
| نام کاربری ربات، اگر واقعاً عوض شود | لینک‌های سخت‌کدشدهٔ اپ، وب، webhook، راهنما و دعوت | ایجاد Bot جدید username را عوض می‌کند؛ برای حفظ `@Axseshbot` همان Bot را نگه دارید/با مالک فعلی دسترسی‌اش را منتقل و token همان Bot را تازه کنید. تغییر token به‌تنهایی نام ربات را عوض نمی‌کند. |
| GitHub Pages URL جدید | تنظیم Pages و نقاط hardcodeشدهٔ داخل کد | فقط URL مقصد تغییر کند؛ متن‌ها و رفتار لینک‌ها حفظ شوند. |
| مدیران و تنظیم پرداخت مقصد | دیتابیس مقصد، با مجوز محدود | شناسهٔ مدیر و اطلاعات کارت را جداگانه در مقصد ثبت کنید؛ این داده‌ها با migration یا Git منتقل نمی‌شوند. |
| GitHub Actions secret، فقط اگر workflow deploy اضافه شد | GitHub → Settings → Secrets and variables → Actions | توکن محدود و مخصوص deploy؛ در مخزن/چت قرار نگیرد. در مخزن فعلی workflow وجود ندارد. |

### متغیرهای محیطی این مخزن

برای build فعلی، Android و Mini App فقط این دو مقدار را از فایل `.env` ریشه می‌خوانند:

```dotenv
SUPABASE_URL=https://<NEW_PROJECT_REF>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<NEW_PROJECT_PUBLISHABLE_KEY>
```

`.env` واقعی را در مخزن مقصد upload نکنید. اگر نمونه لازم است، فقط همین placeholderها را در `.env.example` نگه دارید. `SUPABASE_SECRET_KEY`، `SUPABASE_SERVICE_ROLE_KEY`، `GH_TOKEN`، `GH_TOKEN_MAIN`، Bot token، رمز دیتابیس و کلید رمزنگاری را **هرگز** در `BuildConfig`، متغیر `VITE_`، APK، bundle مرورگر یا فایل tracked قرار ندهید. در سورس فعلی `SUPABASE_JWKS_URL` مصرف برنامه‌ای پیدا نشد؛ آن را بدون پیدا کردن مصرف‌کنندهٔ واقعی کپی نکنید.

خروجی کامل `supabase status` می‌تواند کلیدهای محلی را چاپ کند؛ آن را در چت یا issue کپی نکنید و پیش از اشتراک‌گذاری هر log، key/token/password را حذف کنید.

نام Secrets سمت سرور که کد فعلی وبهوک/داشبورد نیاز دارد:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `TELEGRAM_CODE_ENCRYPTION_KEY`

آن‌ها را در Dashboard همان Supabase جدید، بخش **Edge Functions → Secrets** ثبت کنید. نبودن `TELEGRAM_CODE_ENCRYPTION_KEY` در `.env` محلی چیزی دربارهٔ موجود بودنش در Supabase آنلاین ثابت نمی‌کند. مقدارش را در چت نفرستید. کلیدهای داخلی Supabase که پلتفرم برای Edge Functions فراهم می‌کند را دستی در فرانت‌اند کپی نکنید.

## روند انتقال برای مالک مبتدی

1. **نسخهٔ منبع را انتخاب کنید.** اول مشخص کنید می‌خواهید کد همین شاخه (`d8d1026`) را ببرید یا نسخهٔ کامل‌تر PR شمارهٔ ۳ را. چون شاخه، PR و دیتابیس آنلاین در زمان بررسی هم‌نسخه نیستند، این انتخاب را به Copilot واگذار نکنید.
2. **مخزن جدید را بسازید.** Owner و نام repo مقصد را تعیین کنید. اگر کد را با ZIP جابه‌جا می‌کنید، `.env`، `.subscription-codes.txt`، `.git` در صورت عدم نیاز به تاریخچه، `local.properties`، `build/`، `node_modules/` و `miniapp/dist/` را منتقل نکنید. اگر credentialی قبلاً در تاریخچهٔ Git ثبت شده، حذف فایل فعلی کافی نیست: آن credential را revoke/rotate کنید.
3. **Supabase تازه را بسازید.** پروژهٔ جدید خالی برای staging بسازید و URL، Project Ref و publishable key را از Dashboard بردارید. migrationها schema و برخی seedهای اولیه را می‌سازند؛ کاربران، مدیرها، سفارش‌ها، رسیدها، دادهٔ کارت و Secrets محیط قدیمی را خودکار منتقل نمی‌کنند. دادهٔ واقعی را بدون تصمیم جداگانه کپی نکنید.
4. **اتصال build را عوض کنید.** `.env` محلی جدید بسازید و دو مقدار عمومی بالا را در آن بگذارید. build اپ اندروید و Mini App را انجام دهید. هیچ کلید محرمانه‌ای نباید در APK یا فایل‌های داخل `miniapp/dist` باشد.
5. **ساختار دیتابیس را روی staging نصب کنید.** پس از انتخاب نسخهٔ منبع، یک Personal Access Token محدود به سازمان/پروژه و دسترسی لازم بسازید؛ آن را فقط در ورود محلی Supabase CLI وارد کنید، نه در چت یا مخزن. سپس پروژه را به Project Ref جدید link کنید. نمونهٔ فرمان‌های رسمی برای پروژهٔ خالی:

   ```bash
   supabase login
   supabase link --project-ref <NEW_PROJECT_REF>
   supabase db push --remote
   ```

   اگر CLI رمز دیتابیس خواست، آن را فقط در prompt امن محلی وارد کنید، نه در چت یا command arguments. `supabase/seed.sql` در مخزن وجود ندارد؛ از `--include-seed` استفاده نکنید و `db reset` را روی production اجرا نکنید. migrationهای این شاخه با migrationهای PR شمارهٔ ۳ یکی نیستند. [مستند رسمی migrationها](https://supabase.com/docs/guides/deployment/database-migrations).
6. **Edge Functionها را به‌صورت انتخابی deploy کنید.** ابتدا Secrets مقصد را تنظیم کنید و کد را بررسی کنید؛ همهٔ functionها را کورکورانه deploy نکنید. مسیرهای اصلی موجود در سورس را فقط پس از تطبیق migrationها deploy کنید:

   ```bash
   supabase functions deploy verify-subscription
   supabase functions deploy telegram-webhook
   supabase functions deploy admin-dashboard
   ```

   `telegram-entrypoint-setup` را تا اضافه‌شدن مجوز مدیر در خود تابع deploy/اجرا نکنید. `miniapp` را فقط اگر بعد از بررسی مشخص شد واقعاً مصرف می‌شود deploy کنید. [مستند رسمی deploy تابع‌ها](https://supabase.com/docs/guides/functions/deploy).
7. **ربات را وصل کنید.** تصمیم بگیرید همان `@Axseshbot` حفظ می‌شود یا Bot جدید می‌سازید. Token را از مالک Bot در Telegram/BotFather به‌صورت امن بگیرید و فقط در Supabase Secrets قرار دهید. webhook secret تازه باید همان مقداری باشد که هنگام setWebhook استفاده می‌شود. پیش از اجرای `telegram-entrypoint-setup` احراز هویت مدیر را در خود تابع بررسی کنید؛ config محلی به‌تنهایی سطح دسترسی deploy واقعی را ثابت نمی‌کند.
8. **مدیر و فروش را برای مقصد تعریف کنید.** شناسهٔ Telegram مدیر مجاز، تنظیمات پرداخت و پلن‌های فعال را از Dashboard/روش مدیریتی مورد تأیید وارد کنید. برای staging از حساب آزمایشی و رسید/سفارش آزمایشی استفاده کنید؛ پرداخت واقعی و اطلاعات مشتریان قدیمی را برای تست کپی نکنید.
9. **GitHub Pages را تنظیم کنید.** در repo جدید Pages را فعال کنید. `miniapp/vite.config.ts` از `base: './'` استفاده می‌کند، اما در repo فعلی workflow build/deploy وجود ندارد؛ یا Pages source را آگاهانه تنظیم کنید یا workflow بسازید که Mini App را build و `miniapp/dist` را منتشر کند. در پلن GitHub Free ممکن است repo برای Pages عمومی لازم باشد؛ visibility و شرایط حساب مقصد را بررسی کنید. [راهنمای رسمی GitHub Pages](https://docs.github.com/pages/getting-started-with-github-pages/creating-a-github-pages-site).
10. **URLها را هماهنگ کنید.** owner/repo مقصد Pages و username واقعی Bot را در همهٔ نقاط زیر یکسان کنید. ابتدا با `rg` جست‌وجو کنید و بعد فقط مقدار URL/username را تغییر دهید؛ تغییر متن‌های فارسی، تصاویر، دکمه‌ها یا مسیرهای محصول مجاز نیست.
11. **تست staging انجام دهید.** lint/build Mini App، تست‌های Android و تست‌های migration/RPC موجود را اجرا کنید. سپس webhook، `/start`، فهرست پلن، سفارش آزمایشی، ثبت رسید، تأیید مدیر و فعال‌سازی یک‌بارمصرف را روی staging تأیید کنید. بعد از هر deploy، آدرس endpoint، JWT/Auth، RLS و logs را از Dashboard مقصد بررسی کنید.
12. **فقط پس از تأیید، production را جابه‌جا کنید.** آدرس Mini App را از Telegram واقعی باز کنید؛ `getWebhookInfo`، `allowed_updates`، Secretهای مقصد و تنظیم مدیر را تأیید کنید. پروژهٔ قدیمی را خاموش/حذف نکنید تا مقصد جدید end-to-end تأیید شود.

### نقاط hardcode شده‌ای که با `rg` باید پیدا شوند

در نسخهٔ بررسی‌شده، username ربات و/یا URL Pages در این فایل‌ها دیده شد:

- [`app/src/main/java/com/akseshabede/app/MainActivity.kt`](./app/src/main/java/com/akseshabede/app/MainActivity.kt)
- [`miniapp/src/App.tsx`](./miniapp/src/App.tsx)
- [`supabase/functions/miniapp/index.ts`](./supabase/functions/miniapp/index.ts) — صفحهٔ جایگزین/قدیمی و لینک‌های آن
- [`supabase/functions/telegram-webhook/index.ts`](./supabase/functions/telegram-webhook/index.ts) — لینک دعوت
- [`supabase/functions/telegram-entrypoint-setup/index.ts`](./supabase/functions/telegram-entrypoint-setup/index.ts) — URL دکمهٔ Mini App
- [`README.md`](./README.md) و [`miniapp/README.md`](./miniapp/README.md)

`miniapp/vite.config.ts` مسیر پایهٔ نسبی دارد و معمولاً نیاز به تغییر ندارد. مسیر فیزیکی فایل‌ها/تصاویر و متن‌های فارسی را برای تغییر نام حساب GitHub تغییر ندهید.

## متن آماده برای دادن به GitHub Copilot در مخزن جدید

این متن را می‌توانید کپی کنید؛ **کلیدها و tokenها را به prompt اضافه نکنید**:

> این مخزن نسخهٔ موجود اپلیکیشن «عکسش بده» است. وظیفه فقط انتقال اتصال‌ها به GitHub/Supabase/Telegram مقصد جدید است؛ پروژه را بازنویسی نکن، ظاهر، متن‌های فارسی، تصاویر، برند، شناسهٔ اندروید `com.akseshabede.app`، مسیرها، منطق خرید/رسید/فعال‌سازی، migrationها، RLS و کنترل‌های امنیتی را تغییر نده و هیچ قابلیت یا جدول موجود را حذف نکن.
>
> اول مخزن، git branch/commit، تمام migrationها، Edge Functionها، build configها، Pages deployment و همهٔ URL/usernameهای hardcodeشده را بررسی کن. قبل از تغییر، یک فهرست کوتاه بده از مقادیری که واقعاً باید برای مقصد جدید عوض شوند و فایل‌هایی که لمس می‌کنی. شاخه و migrationها را با هم تطبیق بده؛ اگر PR/نسخهٔ آنلاین قابلیت‌هایی دارد که در کد انتخاب‌شده نیست، متوقف شو و اختلاف را گزارش کن—قابلیت‌ها را حدس نزن یا خودسرانه merge نکن.
>
> URL و publishable key جدید را فقط از `.env` محلی یا تنظیمات امن build بخوان. Bot token، webhook secret، Supabase secret/service-role key، رمز دیتابیس، GitHub token و کلید رمزنگاری را چاپ نکن، در کد/README/Actions artifact قرار نده و از من در چت نخواه؛ فقط نام Secretهای لازم و محل امن ورودشان را بگو. هیچ دادهٔ تولیدی یا شمارهٔ کارت را از محیط قدیمی کپی نکن.
>
> ربات رسمی باید `@Axseshbot` بماند مگر اینکه مالک صریحاً username دیگری اعلام کند. اگر username واقعاً عوض شد، فقط لینک‌ها و URLهای مرتبط را با حفظ تمام متن‌ها و رفتار UI به‌روز کن. GitHub Pages مقصد جدید را در تنظیم منوی Bot و fallbackهای وب هماهنگ کن. برای `telegram-entrypoint-setup` احراز هویت و بررسی مدیر مجاز را در خود تابع بررسی کن؛ `verify_jwt` به‌تنهایی authorization مدیر نیست. migrationها را فقط روی staging خالی اعمال کن و seed ناموجود `supabase/seed.sql` را در نظر بگیر.
>
> Pages در repo فعلی workflow deploy ندارد؛ پیش از انتشار workflow یا publishing source را صریحاً تنظیم و build را از `miniapp/` به `miniapp/dist` انجام بده. هیچ deploy به production، reset دیتابیس، تغییر داده، revoke کلید یا اجرای webhook setup انجام نده مگر مالک همان اقدام را جداگانه تأیید کند. در پایان lint/build Mini App، `deno test` و `deno check` برای functionها، `supabase test db` فقط روی local و `./gradlew testDebugUnitTest` با JDK 17 و Android SDK 35 را اجرا کن؛ اگر ابزاری در دسترس نبود، آن را دقیق گزارش کن و نتیجه را موفق جا نزن. diff را بررسی کن و فهرست دقیق فایل‌های تغییرکرده، متغیرهای لازم (فقط نام‌ها)، آزمون‌ها و مواردی که مالک باید خودش در Dashboard انجام دهد گزارش کن.

## ضمیمه: محدوده و روش بررسی فنی

- مسیرهای مرتبط با اتصال و انتقال در کد Android، Mini App، همهٔ Edge Functionها، تنظیمات build/MCP، migrationها و مستندات بررسی شدند؛ فایل‌های CSS/ظاهر، وابستگی‌های `node_modules`، خروجی‌های build، تصاویر و فایل‌های مهارتیِ افزوده‌شده به مخزن جزو بازبینی خط‌به‌خط منطق اتصال نبودند.
- مقادیر فایل `.env`، توکن‌ها، کلیدهای API، شماره کارت و شناسه‌های شخصی در این گزارش نمایش داده نشده‌اند.
- جست‌وجوی شکل توکن Telegram/Supabase/GitHub در فایل‌های متنی tracked فعلی نتیجه‌ای نداشت. این نتیجه تضمین نمی‌کند که همهٔ blobهای تاریخچهٔ Git یا تنظیمات بیرونی پاک هستند.
- در این مرحلهٔ ویرایش راهنما، هیچ deploy، تغییر دیتابیس یا تغییری در ربات انجام نشد. اعتبارسنجی پیشین Mini App (`npm run lint --prefix miniapp` و `npm run build --prefix miniapp`) موفق بود؛ همچنین بررسی قبلیِ endpoint عمومی Pages پاسخ HTTP 200 و query خواندنی دیتابیس پلن‌های فعال و قانون ۶ امتیاز معرفی را نشان داد. این‌ها سلامت کامل production یا امکان مدیریت Supabase را ثابت نمی‌کنند؛ دسترسی مدیریت آنلاین در بررسی قبلی در دسترس نبود.

## وضعیت مخزن و اسرار

### وضعیت Git در زمان بررسی

شاخهٔ کاری `pr/alikakai208-commits/2` روی commit محلی `d8d1026` است و در زمان بررسی یک commit از `origin/copilot/admin-dashboard` جلوتر بود؛ commit محلی هنوز لزوماً در GitHub قابل دانلود نیست. تغییرات این نوبت در راهنما و helper/test اعتبارسنجی HMAC است؛ تغییر کد فقط برای type-check و بدون تغییر رفتار محصول بود. پیش از انتقال، `git status` و commit/branch مقصد را بررسی کنید تا فایل‌های محلی یا commit موردنظر جا نمانند.

تغییر مهم تنظیمات: `verify_jwt` برای `telegram-entrypoint-setup` از `false` به `true` رفته است. این کار یک لایهٔ ورودی اضافه می‌کند، اما جای بررسی مدیر مجاز را در منطق برنامه نمی‌گیرد.

تغییر مهم تابع setup: قبلاً وضعیت ثبت‌شدهٔ setup خوانده می‌شد و برخی درخواست‌ها زودتر برمی‌گشتند؛ نسخهٔ فعلی هر بار `getMe`، `setWebhook` و `setChatMenuButton` را اجرا می‌کند. آن را اسکریپت بی‌خطرِ تکرارپذیر فرض نکنید؛ هر اجرا روی تنظیم فعال ربات اثر دارد.

### فایل محیط محلی

فایل ریشهٔ `.env` در محیط وجود دارد، توسط `.gitignore` نادیده گرفته شده و tracked نیست. فقط نام متغیرها دیده شد؛ مقدارها عمداً خوانده یا منتشر نشدند:

- `GH_TOKEN_MAIN` و `GH_TOKEN`
- `SUPABASE_URL`، `SUPABASE_PUBLISHABLE_KEY`، `SUPABASE_SECRET_KEY`، `SUPABASE_JWKS_URL`
- `TELEGRAM_BOT_TOKEN` و `TELEGRAM_WEBHOOK_SECRET`

`.env` فعلی را به مخزن، گزارش، چت، artifact عمومی یا build وب منتقل نکنید. در بررسی قبلی، توکن موجود در `.env` متعلق به `@Akseshabedebot` تشخیص داده شد، نه Bot رسمی `@Axseshbot`؛ آن را برای Bot رسمی استفاده نکنید. `TELEGRAM_CODE_ENCRYPTION_KEY` در `.env` محلی نبود و وضعیت آن در Secrets میزبانی‌شده نامعلوم است. توکن‌های GitHub باید در صورت نیاز به‌صورت Secret محدودالصلاحیتِ مخزن مقصد ساخته شوند؛ کلید Supabase محرمانه و توکن Bot فقط در محیط سرور/Secrets باشند. کلید publishable برای کلاینت عمومی است و نباید با کلید محرمانه اشتباه شود.

ساخت اندروید در [پیکربندی Gradle اپ](./app/build.gradle.kts) فقط `SUPABASE_URL` و `SUPABASE_PUBLISHABLE_KEY` را از `.env` می‌خواند و آن دو را در `BuildConfig` قرار می‌دهد. Vite نیز در [تنظیم Mini App](./miniapp/vite.config.ts) فقط URL و publishable key را به bundle می‌دهد. این جداسازی در وضعیت فعلی درست است؛ هنگام افزودن متغیرهای build جدید، هیچ Secret را با پیشوند `VITE_` یا در `BuildConfig` قرار ندهید.

## نقشهٔ اتصالات و endpointها

| مسیر | مقصد | داده/احراز هویت | وابستگی انتقال |
|---|---|---|---|
| اپ Android → Supabase Edge Function `verify-subscription` | `{SUPABASE_URL}/functions/v1/verify-subscription` | کد اشتراک و `apikey` عمومی؛ کلید سرویس در سرور | URL و publishable key مقصد در build جدید |
| Mini App → `admin-dashboard` | همان میزبان Supabase، مسیر `/functions/v1/admin-dashboard` | `initData` امضاشدهٔ Telegram و publishable key؛ بررسی مدیر در سمت سرور | Bot token مقصد، مدیران ثبت‌شده و URL/کلید عمومی جدید |
| Telegram → `telegram-webhook` | `{SUPABASE_URL}/functions/v1/telegram-webhook` | POST و سرآیند `x-telegram-bot-api-secret-token` | ثبت webhook مجدد با Bot token و secret تازه |
| تابع setup → Telegram Bot API | `https://api.telegram.org/bot…` | Bot token سروری؛ متدهای `getMe`، `setWebhook`، `setChatMenuButton` | اجرا فقط با مجوز کافی؛ webhook/menu را روی ربات تغییر می‌دهد |
| Mini App → GitHub Pages | `https://alikakaii194-rgb.github.io/Aksesha-bede/` | محتوای عمومی | URL پروژه/مالک/مخزن جدید و تنظیم Pages |
| دکمه‌های اپ و وب → ربات | `https://t.me/Axseshbot` | لینک عمومی و payload مسیرهایی مانند `plans`، `orders`، `edit` | نام ربات جدید باید در تمام مصرف‌کننده‌ها عوض شود |
| Mini App → Telegram Web App SDK | `https://telegram.org/js/telegram-web-app.js` | اسکریپت SDK رسمی در مرورگر | اتصال خارجیِ لازم برای قابلیت‌های Telegram |
| ابزار توسعه → Supabase MCP | `https://mcp.supabase.com/mcp` با `project_ref` در query | OAuth/دسترسی MCP؛ فایل مخزن توکن OAuth ندارد | project ref جدید و scope حداقلی؛ ابتدا JSON دو فایل درست شود |

جست‌وجوی literalهای IPv4 در فایل‌های متنی tracked فقط `127.0.0.1` برای توسعهٔ محلی و `0.0.0.0/0` در تنظیم network restrictions را یافت؛ IPv4 عمومیِ سرویس در سورس hardcode نشده است. در config همچنین `::/0` آمده است. `network_restrictions.enabled` خاموش است؛ این مقادیر پیکربندی محلی‌اند و به‌تنهایی محدودیت شبکهٔ پروژهٔ میزبانی‌شده را ثابت یا تنظیم نمی‌کنند.

## مرور فایل‌به‌فایل و جریان رفتار

### Android

- [`app/src/main/AndroidManifest.xml`](./app/src/main/AndroidManifest.xml): مجوزهای اینترنت و وضعیت شبکه فعال‌اند؛ Activity اصلی launcher و portrait است. مقدار کلید یا URL در Manifest نیست.
- [`app/build.gradle.kts`](./app/build.gradle.kts): `.env` را در زمان پیکربندی Gradle می‌خواند؛ فقط دو متغیر عمومی را در BuildConfig می‌گذارد. مقصد پروژه با build جدید تغییر می‌کند؛ فایل `.env` نباید همراه سورس باشد.
- [`SubscriptionCodeApi.kt`](./app/src/main/java/com/akseshabede/app/SubscriptionCodeApi.kt): درخواست POST به `verify-subscription` با timeoutهای اتصال/خواندن؛ بدنه فقط `code` است. انواع پاسخ `activated`، `invalid`، `rate_limited`، خطای سرویس/شبکه و تنظیم‌نشدن از هم جدا می‌شوند. کلید ارسالی `apikey` عمومی است.
- [`MainActivity.kt`](./app/src/main/java/com/akseshabede/app/MainActivity.kt): سه تصویر اصلی و ۲۲ استوری محلی؛ کلیک نواحی خرید/ویرایش عکس، لینک Telegram را باز می‌کند. قالب کد `xs` به‌علاوهٔ شش حرف کوچک/عدد است. وضعیت اینترنت با شبکهٔ فعال و `NET_CAPABILITY_VALIDATED` بررسی می‌شود؛ این آزمون اتصال واقعی به endpoint اشتراک را تضمین نمی‌کند.
- [`SubscriptionCodeStatusTest.kt`](./app/src/test/java/com/akseshabede/app/SubscriptionCodeStatusTest.kt): قالب کد، طبقه‌بندی پاسخ و وضعیت اینترنت را پوشش می‌دهد؛ به‌دلیل محیط JDK/SDK، تست Android در این بررسی اجرا نشد.

### Mini App و پنل مدیر

- [`miniapp/src/App.tsx`](./miniapp/src/App.tsx): محتوای عمومی، گالری ۱۵ تصویر و مسیرهای ثابت `plans`، `edit`، `club`، `invite` و `guide` را به `@Axseshbot` می‌فرستد. `club` placeholder است. کلید/API مستقیم در این فایل نیست.
- [`miniapp/src/AdminPanel.tsx`](./miniapp/src/AdminPanel.tsx): فقط با `?admin=1` نمایش داده می‌شود. درخواست‌ها `initData` را به `admin-dashboard` می‌فرستند. URL و کلید از env build می‌آیند؛ UI نقش مجوزدهی ندارد و فقط سرور باید آن را اعمال کند.
- [`admin-dashboard/index.ts`](./supabase/functions/admin-dashboard/index.ts#L14): POST را می‌پذیرد، `initData` را سمت سرور اعتبارسنجی می‌کند، مدیر فعال را در `telegram_admins` می‌یابد و سپس آمار، حداکثر ۵۰ سفارش، پلن‌ها یا جست‌وجوی یک Telegram ID را با client ادمین می‌خواند. ابزار تأیید پرداخت از این پنل نیست؛ تأیید در ربات انجام می‌شود.
- [`telegram_webapp_auth.ts`](./supabase/functions/_shared/telegram_webapp_auth.ts#L37): HMAC Telegram را با Bot token بررسی می‌کند؛ hash تکراری/نامعتبر رد می‌شود، زمان داده حداکثر یک ساعت عمر و ۳۰ ثانیه انحراف آینده دارد و مقایسهٔ hash با تابع زمان‌ثابت انجام می‌شود.
- [`telegram_webapp_auth_test.ts`](./supabase/functions/_shared/telegram_webapp_auth_test.ts): امضای معتبر، دادهٔ دست‌کاری‌شده، دادهٔ قدیمی/آینده و token اشتباه را می‌آزماید؛ به‌همراه تست‌های Deno دیگر، هر ۸ تست در این بررسی موفق شدند.
- [`miniapp/vite.config.ts`](./miniapp/vite.config.ts): base مسیر نسبی است و `.env` ریشه را می‌خواند. `miniapp/package-lock.json` وابستگی‌های فرانت‌اند را قفل می‌کند.
- [`miniapp/index.html`](./miniapp/index.html): SDK رسمی Telegram بارگذاری و entrypoint React آغاز می‌شود.
- [`miniapp/README.md`](./miniapp/README.md) و [`README.md`](./README.md): مسیر build/اجرای محلی و محدودیت‌های محصول را شرح می‌دهند؛ مستندات URLها و پیش‌نیازهای محیط جدید را پس از تصمیم انتقال باید به‌روز کرد.

### Edge Functionها و Telegram

- [`verify-subscription/index.ts`](./supabase/functions/verify-subscription/index.ts#L29): endpoint عمومی POST با CORS باز است؛ طول بدنه و قالب کد را محدود می‌کند، hash تلاش را از IP استخراج‌شده می‌سازد و RPC اتمیک redemption را اجرا می‌کند. ورودی‌های `cf-connecting-ip`، `x-real-ip` و `x-forwarded-for` فقط وقتی برای rate-limit قابل اتکا هستند که ingress مقصد آن‌ها را درست تنظیم/بازنویسی کند؛ این مورد از سورس به‌تنهایی قابل اثبات نیست. اگر همهٔ IPها به `unknown` برسند یا header قابل جعل باشد، rate-limit ممکن است رفتار مورد انتظار نداشته باشد.
- [`telegram-webhook/index.ts`](./supabase/functions/telegram-webhook/index.ts#L2067): فقط POST؛ secret سروری را از env می‌گیرد و سرآیند webhook را با مقایسهٔ زمان‌ثابت بررسی می‌کند؛ بدنه را به ۶۴ KiB محدود می‌کند؛ `update_id` را با RPC claim/complete/fail برای جلوگیری از پردازش تکراری ثبت می‌کند. درخواست‌های Telegram در پیام خصوصی پردازش می‌شوند.
- همان webhook: کاربر، پلن، سفارش، لغو، ارجاع و پرداخت را مدیریت می‌کند؛ مبلغ از پلن سمت سرور snapshot می‌شود؛ رسید/شماره تراکنش برای مدیران فعال خصوصی فرستاده می‌شود. کد فعال‌سازی فقط با callback مدیر فعال صادر می‌شود.
- همان webhook: عکس درخواست ویرایش فقط به صورت `file_id` تلگرام و توضیح در DB نگه‌داری می‌شود؛ عکس به فایل Storage پروژه کپی نمی‌شود، اما همچنان در Telegram وجود دارد و مدیران آن را از ربات می‌گیرند.
- [`code_crypto.ts`](./supabase/functions/telegram-webhook/code_crypto.ts): کد `xs` تصادفی می‌سازد و payload تحویل را با AES-GCM، nonce دوازده‌بایتی و `orderId` به‌عنوان دادهٔ وابسته رمز می‌کند. `TELEGRAM_CODE_ENCRYPTION_KEY` باید Base64 معتبرِ ۳۲ بایت باشد. در صورت چرخش کلید، سفارش‌هایی که کدشان pending است ابتدا تعیین تکلیف شوند.
- [`validation.ts`](./supabase/functions/telegram-webhook/validation.ts): مقایسهٔ secret، اعتبارسنجی update و payload شروع را انجام می‌دهد؛ ورودی start محدود به ۶۴ نویسه است.
- [`telegram-entrypoint-setup/index.ts`](./supabase/functions/telegram-entrypoint-setup/index.ts#L36): `TELEGRAM_BOT_TOKEN`، `TELEGRAM_WEBHOOK_SECRET` و `SUPABASE_URL` را لازم دارد؛ webhook و منوی چت را روی URL ثابت GitHub Pages می‌گذارد. پیش از اجرا، مجوز endpoint و مقصد دقیق را بررسی کنید.
- [`miniapp/index.ts`](./supabase/functions/miniapp/index.ts#L88): یک HTML جایگزین/قدیمی را در bucket عمومی `telegram-miniapp` ایجاد یا بارگذاری می‌کند و سپس به GitHub Pages هدایت می‌کند؛ برای انتقال، تعیین کنید این endpoint لازم است یا محتوای Mini App صرفاً از Pages ارائه می‌شود.
- [`supabase/config.jsonc`](./supabase/config.jsonc): `verify_jwt=false` برای `verify-subscription`، `miniapp`، `admin-dashboard` و `telegram-webhook` تنظیم شده؛ `telegram-entrypoint-setup` در تغییر فعلی `true` است. این تنظیمات محلی هستند؛ پیکربندی deploy واقعی باید جداگانه بررسی شود. `telegram-webhook` علاوه بر تنظیم gateway، secret Telegram را در کد بررسی می‌کند.

### دیتابیس و migrationها

- [`20261204164035_subscription_codes.sql`](./supabase/migrations/20261204164035_subscription_codes.sql): جدول کدهای اشتراک فقط bcrypt hash نمک‌دار نگه می‌دارد؛ جدول تلاش‌ها برای محدودسازی نرخ ساخته می‌شود؛ RPC مصرف اتمیک و یک‌بارمصرف است؛ `anon` و `authenticated` مجوز ندارند و RPC فقط برای `service_role` مجاز است. migration بیست hash اولیه دارد، نه متن کدها.
- [`20261204192623_telegram_bot_core.sql`](./supabase/migrations/20261204192623_telegram_bot_core.sql): کاربر تلگرام، updateهای webhook و RPCهای claim/retry/referral را می‌سازد؛ RLS روشن و دسترسی clientهای عمومی/واردشده بسته است.
- [`20261204215038_telegram_sales_core.sql`](./supabase/migrations/20261204215038_telegram_sales_core.sql): پلن‌های آغازین، مدیران، سفارش، پرداخت، کدهای در انتظار تحویل، تنظیمات و audit log را می‌سازد؛ RLS و revoke/grantهای صریح دارد. RPCهای ساخت سفارش، ثبت پرداخت، لغو، بررسی مدیر، صدور کد و ثبت تحویل با `security invoker` و `search_path` خالی تعریف شده‌اند و execute فقط به `service_role` داده شده است.
- [`20261204215150_telegram_sales_indexes.sql`](./supabase/migrations/20261204215150_telegram_sales_indexes.sql): indexهای تکمیلی سفارش/پرداخت.
- [`20261204222516_telegram_photo_edit_requests.sql`](./supabase/migrations/20261204222516_telegram_photo_edit_requests.sql) و [`20261204222534_telegram_photo_edit_cancel_constraint.sql`](./supabase/migrations/20261204222534_telegram_photo_edit_cancel_constraint.sql): جدول درخواست ویرایش، مرحله‌های دریافت عکس/توضیح، محدودیت یک درخواست باز برای هر کاربر و قید لغو را اضافه می‌کنند؛ RLS روشن و دسترسی clientها بسته است.
- [`telegram_sales_core_test.sql`](./supabase/tests/telegram_sales_core_test.sql) و [`telegram_photo_edit_requests_test.sql`](./supabase/tests/telegram_photo_edit_requests_test.sql): تست‌های pgTAP برای جداسازی clientها، وضعیت سفارش، یکتایی و صدور کد/درخواست دارند؛ هر دو فایل روی دیتابیس محلی اجرا شدند و مجموعاً ۴۹ تست موفق داشتند.

ساختار migrationها از نظر الگوی دسترسی بررسی‌شده، RLS و مجوزها را جدی می‌گیرد. با این حال migrationها **دادهٔ واقعی محیط فعلی** را منتقل نمی‌کنند: مدیران Telegram، تنظیم خصوصی شماره کارت، کاربران، سفارش‌ها، پرداخت‌ها، ثبت ارجاع‌ها، درخواست‌های ویرایش و secretها باید جداگانه و با تصمیم مالک داده جابه‌جا شوند. Seed پلن‌ها هم فقط هنگام ایجاد اولیه اضافه می‌شود و به‌علت `ON CONFLICT DO NOTHING` قیمت/عنوان موجود را در مقصد به‌روزرسانی نمی‌کند.

## تنظیمات و وابستگی‌های انتقال

- شناسهٔ پروژهٔ Supabase در URL فعلی MCP ثبت شده است؛ این مقدار Secret نیست اما به مقصد جدید اشاره نخواهد کرد. URLهای Supabase و مقدار `project_ref` را با مقدار پروژهٔ مقصد جایگزین کنید.
- URL GitHub Pages و نام ربات در چند نقطه hardcode شده‌اند؛ حداقل [اپ Android](./app/src/main/java/com/akseshabede/app/MainActivity.kt)، [Mini App React](./miniapp/src/App.tsx)، [صفحهٔ HTML قدیمی](./supabase/functions/miniapp/index.ts) و [تابع setup](./supabase/functions/telegram-entrypoint-setup/index.ts) را برای نام مقصد بررسی کنید.
- `telegram_admins` و `telegram_settings` با مدیر و شماره کارت جدید به صورت خودکار پر نمی‌شوند. تا ثبت مدیر مجاز، تنظیم پرداخت و secrets لازم، خرید باید بسته بماند.
- secrets عملیاتی شامل `TELEGRAM_BOT_TOKEN`، `TELEGRAM_WEBHOOK_SECRET` و `TELEGRAM_CODE_ENCRYPTION_KEY` هستند. Bot token و webhook secret محلی به تنهایی برای Edge Function میزبانی‌شده استفاده نمی‌شوند؛ آن‌ها باید در Secrets همان پروژهٔ Supabase مقصد تنظیم شوند.
- کدهای صدور اولیه: فهرست plaintext در `.subscription-codes.txt` طبق مستندات از Git ignore شده است؛ migration فقط hash دارد. موجود بودن/صحت نسخهٔ محلی آن فهرست در این بررسی اثبات نشد. پیش از انتقال تصمیم بگیرید کدهای قبلی قابل استفاده بمانند یا کد جدید صادر شود؛ plaintext را در مخزن تازه نگذارید.
- مخزن فعلی workflow قابل‌ردیابی برای CI/deploy ندارد. انتشار GitHub Pages، استقرار migration و Edge Functionها، ثبت Secrets، تنظیم Bot webhook و تست end-to-end در مخزن جدید باید صریحاً پیکربندی شوند؛ تنظیم Pages ممکن است بیرون از فایل‌های GitHub Actions نگه‌داری شود.
- `supabase/config.jsonc` برای محیط محلی Auth، Storage، Realtime و سرویس‌های دیگر را فعال می‌کند؛ این فایل معادل تنظیمات dashboard محیط میزبانی‌شده نیست. تنظیمات Auth، CORS، redirect URL، RLS، Data API، شبکه و secrets مقصد را در dashboard بررسی کنید.

## چک‌لیست پیشنهادی قبل از انتقال

### پیش از ساخت مخزن/محیط مقصد

- [ ] تصمیم بگیرید انتقال فقط کد است یا دادهٔ عملیاتی و سفارش‌های باز نیز باید منتقل شوند؛ دامنهٔ دادهٔ شخصی را محدود کنید.
- [ ] مخزن مقصد را بسازید و دسترسی آن را تعیین کنید؛ `.env`، `.subscription-codes.txt`، local.properties، خروجی build و credentialها را وارد Git نکنید.
- [ ] دو فایل MCP را به JSON معتبر تبدیل کنید؛ project ref مقصد و کمترین feature/permission لازم را انتخاب کنید. تنظیم دسترسی MCP را قبل از استفاده با OAuth مجدداً تأیید کنید.
- [ ] پروژهٔ Supabase مقصد را بسازید؛ تفاوت نام کلیدهای قدیمی/جدید را بررسی کنید، اما هیچ کلید privileged را در frontend یا Android قرار ندهید.
- [ ] schema/migrationها را روی محیط مقصد با برنامهٔ بازگشت و بررسی version اجرا کنید؛ migration و seed را روی production بدون backup/موافقت اجرا نکنید.
- [ ] دادهٔ مدیر فعال، تنظیم پرداخت، کدهای قابل فروش و سیاست مهاجرت سفارش‌های باز را به صورت امن وارد کنید؛ تست‌های دیتابیس را روی محیط آزمایشی اجرا کنید.
- [ ] Secrets سرور را با مقادیر تازه تنظیم کنید. اگر کلید رمزنگاری تغییر می‌کند، سفارش‌های دارای ciphertext تحویل‌نشده را قبل از تغییر کلید تعیین تکلیف کنید.

### پیش از وصل‌کردن ربات و Mini App جدید

- [ ] Bot token را از BotFather مقصد بگیرید و فقط در Supabase Secrets قرار دهید؛ token قبلی را در صورت افشا revoke کنید.
- [ ] webhook secret تازه و منطبق با قاعدهٔ Telegram بسازید؛ webhook URL را از پروژهٔ Supabase مقصد بگیرید.
- [ ] سطح دسترسی `telegram-entrypoint-setup` را به مدیر مجاز محدود کنید؛ صرف JWT معتبر را معادل مدیر ندانید. تغییر محلی این تابع هر بار webhook/menu فعال را بازنویسی می‌کند.
- [ ] URL GitHub Pages مقصد و نام ربات جدید را در تمام نقاط hardcodeشده جست‌وجو و هماهنگ کنید؛ سپس تنظیم Pages و مسیر base نسبی را روی دامنهٔ واقعی آزمایش کنید.
- [ ] GitHub Secrets لازم برای build/deploy را بسازید؛ publishable key مجاز است عمومی شود، اما Secret Supabase، Telegram و GitHub token نباید وارد bundle شوند.
- [ ] Mini App را از داخل Telegram واقعی باز کنید؛ `initData`، مدیر مجاز، درخواست dashboard، مسیرهای ربات و webhook را روی محیط staging بررسی کنید.
- [ ] قبل از فعال‌سازی فروش، جریان آزمایشی «ساخت سفارش → ثبت رسید → بررسی مدیر → تحویل کد → مصرف یک‌باره» و بازیابی امن سفارشِ در انتظار را روی دادهٔ آزمایشی انجام دهید.

## موارد نیازمند تأیید بیرون از مخزن

این‌ها از سورس به تنهایی قابل تأیید نیستند و باید در محیط‌های واقعی بررسی شوند:

- نام، وضعیت، scope و امکان revoke توکن‌های GitHub/Telegram/Supabase؛
- Secrets و URLهای واقعی Edge Functionهای میزبانی‌شده؛
- webhook فعلی Telegram، `allowed_updates` و Chat Menu Button؛
- مدیران فعال، شماره کارت ذخیره‌شده و سفارش/رسید/کدهای باز در دیتابیس؛
- RLS، grants، Data API exposure، Auth، CORS، redirect و network restrictions واقعی پروژهٔ Supabase؛
- مالکیت/پیکربندی GitHub Pages و اینکه مقصد مخزن جدید عمومی یا خصوصی است.

**پیشنهاد نهایی:** ابتدا یک مقصد staging جداگانه بسازید و فقط تنظیمات عمومی و کد را به آن وصل کنید. پس از تأیید مجوزهای MCP/setup، Secrets، migrationها و جریان end-to-end، دربارهٔ انتقال دادهٔ واقعی و تغییر Bot فعال تصمیم بگیرید. این راهنما خودش هیچ‌یک از اقدام‌های عملیاتی را انجام نمی‌دهد؛ در این نوبت نیز فقط مستندات ویرایش شده‌اند.
