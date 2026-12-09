<div align="center">

<h1>نکست‌شاپ | Next Shop</h1>

<h3>فروشگاه اینترنتی فول‌استک فارسی، راست‌چین و واکنش‌گرا</h3>

<p>نمونه‌کار فول‌استک با فروشگاه عمومی، حساب مشتری و پنل مدیریت؛ پیاده‌سازی‌شده با Next.js، TypeScript و MongoDB.</p>

<p>
  <a href="https://full-stack-online-shop-blush.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000?style=for-the-badge&logo=vercel" alt="دموی زنده نکست‌شاپ"></a>
  <a href="https://github.com/erfanhti/online-shop"><img src="https://img.shields.io/badge/GitHub-مشاهده_مخزن-181717?style=for-the-badge&logo=github" alt="مخزن GitHub"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.3.3-000?logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb" alt="MongoDB و Mongoose">
  <a href="https://github.com/erfanhti/online-shop/actions/workflows/ci.yml"><img src="https://github.com/erfanhti/online-shop/actions/workflows/ci.yml/badge.svg" alt="وضعیت بررسی خودکار"></a>
</p>

</div>

---

## فهرست مطالب

[معرفی](#معرفی) · [دمو](#دموی-زنده) · [تصاویر](#پیشنمایش-رابط-کاربری) · [امکانات](#قابلیتها) · [فناوری‌ها](#فناوریها) · [معماری](#معماری) · [مدل داده](#مدلهای-داده) · [راه‌اندازی](#راهاندازی-محلی) · [کیفیت](#بررسی-و-کیفیت) · [محدودیت‌ها](#محدودیتهای-فعلی)

## معرفی

نکست‌شاپ یک فروشگاه اینترنتی فارسی با رابط راست‌چین است. پروژه سه بخش مرتبط دارد: فروشگاه عمومی برای بازدید و خرید، داشبورد مشتری برای مدیریت حساب و سفارش‌ها، و پنل مدیریت برای اداره کاتالوگ و عملیات فروشگاه.

تمرکز فنی پروژه روی الگوی Server-first در Next.js، مرزبندی دسترسی‌ها و صحت جریان‌های حساس فروشگاه است؛ از جمله تأیید پرداخت، به‌روزرسانی موجودی، استفاده از کوپن و ثبت تراکنش‌های کیف پول.

## دموی زنده

**[ورود به فروشگاه نکست‌شاپ](https://full-stack-online-shop-blush.vercel.app/)** · [مشاهده مخزن در GitHub](https://github.com/erfanhti/online-shop)

- [جدیدترین محصولات](https://full-stack-online-shop-blush.vercel.app/filter?sort=newest)
- [محصولات تخفیف‌دار](https://full-stack-online-shop-blush.vercel.app/filter?hasDiscount=true&sort=discount_desc)
- [پیگیری سفارش](https://full-stack-online-shop-blush.vercel.app/tracking)

برای بررسی حساب مشتری می‌توانید از [صفحه ثبت‌نام](https://full-stack-online-shop-blush.vercel.app/signup) حساب بسازید. پنل [مدیریت](https://full-stack-online-shop-blush.vercel.app/panel) به حساب مدیر نیاز دارد؛ اطلاعات ورود مدیر در مخزن عمومی قرار نمی‌گیرد. پرداخت آنلاین در محیط Sandbox زرین‌پال انجام می‌شود.

## پیش‌نمایش رابط کاربری

| صفحه اصلی در موبایل | صفحه اصلی در تبلت |
| --- | --- |
| <img src="public/screenshots/mobile/mobile-iPhone_17_Pro_Max.png" alt="صفحه اصلی نکست‌شاپ در موبایل" width="220"> | <img src="public/screenshots/tablet/mobile-iPad_Air.png" alt="صفحه اصلی نکست‌شاپ در تبلت" width="420"> |

| جزئیات محصول | سبد خرید |
| --- | --- |
| <img src="public/screenshots/mobile/mobile-iPhone_17_Pro_Max%20(1).png" alt="جزئیات محصول در موبایل" width="220"> | <img src="public/screenshots/mobile/mobile-iPhone_17_Pro_Max%20(2).png" alt="سبد خرید در موبایل" width="220"> |

## قابلیت‌ها

### فروشگاه عمومی

- صفحه اصلی با بخش‌های پرفروش، تازه‌ترین محصولات، تخفیف‌ها و دسته‌بندی‌ها
- جست‌وجو، فیلتر دسته‌بندی و قیمت، مرتب‌سازی و صفحه‌بندی محصولات
- صفحه محصول با گالری تصاویر، مشخصات، امتیازها، محصولات مرتبط و امکان کپی پیوند محصول
- سبد خرید و checkout با انتخاب نشانی، روش ارسال، کوپن درصدی یا ارسال رایگان و روش پرداخت
- پرداخت با درگاه زرین‌پال یا کیف پول داخلی
- پیگیری عمومی سفارش با شماره سفارش
- فهرست علاقه‌مندی‌ها و محصولات اخیراً مشاهده‌شده
- ثبت دیدگاه و امتیاز برای محصولات
- صفحات درباره ما، تماس با ما، پرسش‌های متداول و خدمات

### داشبورد مشتری

- مشاهده و ویرایش پروفایل و تغییر رمز عبور
- افزودن و مدیریت چند نشانی و تعیین نشانی پیش‌فرض
- مشاهده سفارش‌ها، جزئیات، تاریخچه وضعیت و امکان لغو طبق قواعد سفارش
- تلاش دوباره برای پرداخت سفارش ناموفق
- کیف پول، تاریخچه تراکنش‌ها و شارژ از طریق زرین‌پال
- مدیریت علاقه‌مندی‌ها
- ثبت و پیگیری تیکت‌های پشتیبانی و مشاهده اعلان‌ها

### پنل مدیریت

- داشبورد آماری و نمودار فروش، سفارش‌ها، کاربران و محصولات
- مدیریت محصول، تصویر، مشخصات، قیمت، تخفیف و موجودی
- مدیریت دسته‌بندی‌ها، کاربران و نقش‌های دسترسی
- مدیریت سفارش‌ها و تغییر وضعیت ارسال
- مدیریت کوپن‌ها و روش‌های ارسال
- افزایش یا کاهش موجودی کیف پول کاربران همراه با ثبت تراکنش
- مدیریت تیکت‌های پشتیبانی و اعلان‌های مدیریتی

### قابلیت‌های سراسری

- رابط فارسی RTL، طراحی Mobile-first و حالت روشن و تاریک
- ثبت‌نام، ورود، خروج و تغییر رمز عبور
- احراز هویت و مجوزهای جداگانه برای مشتری و مدیر
- اعلان‌های زنده با Server-Sent Events؛ پشتیبانی از Upstash Redis برای انتشار بین نمونه‌های سرور
- ایمیل تأیید سفارش و بازیابی رمز عبور از طریق Resend
- زمان‌بندی پاک‌سازی سفارش‌های پرداخت منقضی‌شده با Vercel Cron
- مدیریت اعداد نمایشی فارسی و قالب‌بندی قیمت

## فناوری‌ها

| لایه | فناوری‌ها |
| --- | --- |
| فریم‌ورک و رابط کاربری | Next.js 16 App Router، React 19، TypeScript، React Compiler |
| داده | MongoDB، Mongoose |
| احراز هویت و اعتبارسنجی | NextAuth با JWT، bcryptjs، Zod |
| استایل و تجربه کاربری | Tailwind CSS 4، next-themes، react-hot-toast، lucide-react |
| اجزای رابط | Recharts، rc-slider، react-multi-date-picker |
| ابزارهای رابط و API | Axios برای درخواست‌های کلاینت، uuid برای شناسه‌های یکتا |
| زنجیره توسعه | PostCSS و cross-env |
| ایمیل | Resend و @react-email/components |
| رسانه | Cloudinary با unsigned upload preset |
| پرداخت | زرین‌پال Sandbox از طریق REST API |
| اعلان زنده | Server-Sent Events و Upstash Redis REST API |
| زمان‌بندی و استقرار | Vercel و Vercel Cron |
| بررسی کیفیت | Vitest، TypeScript و GitHub Actions |

## معماری

الگوی اصلی، نگه‌داشتن خواندن و تغییر داده در سمت سرور است. صفحات از Server Components داده می‌گیرند؛ تغییرات معمول از Server Actions عبور می‌کنند؛ API Routeها برای callback سرویس بیرونی و endpointهایی که کلاینت مستقلاً فراخوانی می‌کند باقی می‌مانند.

```mermaid
flowchart LR
    Browser["مرورگر و رابط کاربری"] --> Page["صفحه و Server Component"]
    Browser --> Action["Server Action"]
    Page --> Query["خواندن داده در سرور"]
    Action --> Auth["نشست و کنترل دسترسی"]
    Auth --> Validate["اعتبارسنجی Zod"]
    Validate --> Models["مدل‌های Mongoose"]
    Query --> Models
    Models --> Mongo["MongoDB"]
    Browser --> Api["API Routeهای مستقل"]
    Api --> Models
    Zarinpal["زرین‌پال"] --> Api
    Api --> Zarinpal
    Api --> Redis["Upstash Redis، در صورت پیکربندی"]
    Redis --> Api
```

### مرزهای رندر و داده

- Server Components و Server Actions الگوی پیش‌فرض‌اند؛ Client Components برای تعامل‌هایی مانند فرم، فیلتر، مودال و API مستقل استفاده می‌شوند.
- `cacheComponents` در تنظیمات Next.js فعال است و محتوای وابسته به درخواست در مرزهای `Suspense` با fallback مناسب رندر می‌شود.
- صفحات و Server Actions مستقیماً به Mongoose متصل می‌شوند؛ صفحات داخلی برای خواندن داده، API خود برنامه را فراخوانی نمی‌کنند.
- داده‌ی Mongoose پیش از عبور به Client Component serialize می‌شود.
- `src/actions` منطق دامنه را نگه می‌دارد؛ مدل‌ها، اعتبارسنجی‌ها و اجزای رابط در پوشه‌های جدا قرار دارند.

### مرز APIها

| مسیر | کاربرد |
| --- | --- |
| `/api/auth/[...nextauth]` | مدیریت نشست NextAuth |
| `/api/auth/signup` | مسیر ثبت‌نام حساب |
| `/api/search` و `/api/categories` | جست‌وجو و دسته‌بندی‌های مورد استفاده کلاینت |
| `/api/payment/verify` و `/api/wallet/verify` | callback تأیید پرداخت زرین‌پال |
| `/api/notifications/stream` | stream اعلان‌ها برای کاربر احراز هویت‌شده |
| `/api/cron/cleanup` | پاک‌سازی زمان‌بندی‌شده؛ محافظت‌شده با `CRON_SECRET` |

## مدل‌های داده

| مدل | مسئولیت |
| --- | --- |
| User | حساب، نقش، رمز عبور و نشانی‌های کاربر |
| Product و Category | کاتالوگ، مشخصات، قیمت، موجودی و ساختار دسته‌بندی |
| Cart و Wishlist | سبد خرید و علاقه‌مندی‌های کاربر |
| Order | سفارش، snapshot محصول و نشانی، پرداخت و تاریخچه وضعیت |
| Coupon و ShippingMethod | قوانین تخفیف و گزینه‌های ارسال |
| Wallet و WalletTransaction | موجودی کیف پول و دفتر تراکنش‌ها |
| Review | امتیاز و دیدگاه محصول |
| Ticket و TicketMessage | تیکت و پیام‌های پشتیبانی |
| Notification | اعلان‌های شخصی کاربر و اعلان‌های مدیریتی |

سفارش، snapshot مشخصات و قیمت محصولات و نشانی ارسال را نگه می‌دارد؛ بنابراین تغییر بعدی محصول یا پروفایل، اطلاعات تاریخی سفارش را عوض نمی‌کند.

## جریان سفارش و پرداخت

```mermaid
sequenceDiagram
    actor Customer as مشتری
    participant Action as Server Action
    participant DB as MongoDB
    participant Zarinpal as زرین‌پال
    participant Callback as مسیر API تأیید پرداخت

    Customer->>Action: ثبت سفارش و انتخاب روش پرداخت
    Action->>DB: اعتبارسنجی سبد، نشانی، ارسال و کوپن
    Action->>DB: ایجاد سفارش در وضعیت در انتظار
    alt پرداخت با کیف پول
        Action->>DB: کسر موجودی و تکمیل سفارش در تراکنش
    else پرداخت با درگاه
        Action->>Zarinpal: ایجاد درخواست پرداخت
        Zarinpal-->>Customer: انتقال به صفحه پرداخت
        Customer->>Zarinpal: انجام پرداخت
        Zarinpal-->>Callback: بازگشت با مرجع و وضعیت پرداخت
        Callback->>Zarinpal: تأیید مرجع و مبلغ
        Zarinpal-->>Callback: نتیجه تأیید
        Callback->>DB: claim پرداخت و ثبت تکمیل سفارش
    end
```

- callback پیش از تکمیل، سفارش را claim می‌کند تا callback تکراری باعث کسر دوباره‌ی موجودی یا مصرف مجدد کوپن نشود.
- موجودی و کوپن فقط پس از تأیید پرداخت تغییر می‌کنند؛ به‌روزرسانی موجودی از شرط اتمیک موجودی کافی استفاده می‌کند.
- پرداخت کیف پول، تکمیل سفارش، تغییر موجودی و ثبت تراکنش در یک عملیات تراکنشی انجام می‌شوند؛ callbackهای پرداخت و لغو سفارش پرداخت‌شده نیز از `runTransaction` استفاده می‌کنند.
- اگر پرداخت تأیید شده باشد اما تکمیل سفارش با مشکل روبه‌رو شود، سفارش برای بررسی نگه داشته می‌شود.
- بازپرداخت سفارش پرداخت‌شده فعلاً به کیف پول داخلی واریز می‌شود؛ بازپرداخت مستقیم از درگاه پیاده‌سازی نشده است.

## تصمیم‌های فنی و امنیت

- شناسه‌ی مشتری از نشست سمت سرور گرفته می‌شود و به `userId` ارسال‌شده از مرورگر اعتماد نمی‌شود.
- Server Actionهای مدیریتی مجوز مدیر را در سمت سرور بررسی می‌کنند؛ مخفی‌کردن لینک در رابط کاربری مرز امنیتی محسوب نمی‌شود.
- ورودی‌های فرم سمت سرور با Zod اعتبارسنجی می‌شوند.
- callbackهای پرداخت وضعیت سفارش، مبلغ و مرجع درگاه را بررسی می‌کنند و برای retry طراحی شده‌اند.
- تغییرات چندمدلی مرتبط با وجه، سفارش، موجودی و کوپن از transaction عبور می‌کنند. fallback دیتابیس standalone ضمانت atomicity بین چند collection را ندارد.
- نتیجه‌ی Server Actionهای متصل به فرم با `actionId` یکتا می‌شود تا toast بعد از navigation یا remount دوباره نمایش داده نشود.
- خطای فنی داخلی در log سرور می‌ماند و جزئیاتش به کاربر نمایش داده نمی‌شود.
- اطلاعات ورود و کلیدهای سرویس در فایل نمونه قرار نمی‌گیرند؛ `.env*` به‌جز `.env.example` در Git نادیده گرفته می‌شود.

### مسیرهای پیشنهادی برای مرور کد

| موضوع | پیاده‌سازی | تست مرتبط |
| --- | --- | --- |
| callback پرداخت و پرداخت دیرهنگام | [تأیید پرداخت زرین‌پال](src/app/api/payment/verify/route.ts) | [تست callback](tests/paymentVerify.test.ts) |
| موجودی و محدودیت مصرف کوپن | [تکمیل سفارش](src/actions/orderActions.ts) | [تست موجودی و کوپن](tests/applyStockAndCoupon.test.ts) |
| transaction و fallback دیتابیس | [ابزار transaction](src/utils/dbTransaction.ts) | [تست transaction](tests/dbTransaction.test.ts) |

## راه‌اندازی محلی

### نیازمندی‌ها

- Node.js نسخه **20.9 یا بالاتر** و npm
- MongoDB با replica set برای اجرای جریان‌های مالی و عملیاتی متکی به transaction
- کلیدهای سرویس فقط برای قابلیت‌هایی که از آن سرویس استفاده می‌کنند

### نصب و اجرا

```bash
git clone https://github.com/erfanhti/online-shop.git
cd online-shop
npm ci
cp .env.example .env.local
npm run dev
```

در PowerShell فایل نمونه را با `Copy-Item .env.example .env.local` کپی کنید. مقدار اتصال MongoDB و `NEXTAUTH_SECRET` را در `.env.local` تنظیم کنید؛ سپس برنامه روی `http://localhost:3000` در دسترس است. برای عملیات تراکنشی، اتصال MongoDB باید به replica set متصل باشد.

### ساخت حساب مدیر برای بازبینی محلی

برای ساخت حساب مدیر روی پایگاه‌داده‌ای که خودتان پیکربندی کرده‌اید، متغیرهای `SEED_ADMIN_EMAIL` و `SEED_ADMIN_PASSWORD` را فقط در محیط محلی تنظیم کنید. رمز باید دست‌کم ۱۲ نویسه داشته باشد. سپس اجرا کنید:

```bash
npm run seed:admin
```

اسکریپت پیش از تغییر پایگاه‌داده تأیید می‌خواهد. اگر ایمیل از قبل وجود داشته باشد، همان حساب مدیر می‌شود و رمز آن به مقدار واردشده تغییر می‌کند؛ بنابراین از یک پایگاه‌داده محلی یا آزمایشی استفاده کنید. اطلاعات ورود را در مخزن، CI یا تنظیمات میزبانی عمومی قرار ندهید. این اسکریپت فقط حساب را می‌سازد و داده آزمایشی فروشگاه تولید نمی‌کند.

## متغیرهای محیطی

| متغیر | کاربرد | نیاز |
| --- | --- | --- |
| `MONGO_LOCAL` یا `MONGO_URL` | اتصال MongoDB؛ اگر هر دو باشند `MONGO_URL` اولویت دارد | لازم |
| `NEXTAUTH_SECRET` | امضای نشست JWT | لازم |
| `NEXTAUTH_URL` | آدرس برنامه برای NextAuth | توسعه و استقرار |
| `BASE_URL` | آدرس callback پرداخت و لینک ایمیل | قابلیت‌های وابسته |
| `ZARINPAL_MERCHANT_ID` | شناسه درگاه زرین‌پال | پرداخت آنلاین |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` و `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | آپلود تصویر از پنل | آپلود تصویر |
| `RESEND_API_KEY` و `RESEND_FROM_EMAIL` | ارسال ایمیل | ایمیل |
| `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN` | انتشار اعلان زنده و محدودسازی درخواست‌های ثبت‌نام/بازیابی رمز | در استقرار production برای ثبت‌نام و بازیابی رمز لازم است؛ نبودن یا خطای Redis این درخواست‌ها را موقتاً رد می‌کند |
| `CRON_SECRET` | محافظت از endpoint پاک‌سازی زمان‌بندی‌شده | Vercel Cron |
| `NEXT_PUBLIC_SITE_URL` | آدرس عمومی برای metadata سایت | اختیاری |

برای دیدن نام همه‌ی متغیرها و مقادیر نمونه، [`.env.example`](.env.example) را ببینید. کلید واقعی را در Git یا مقدار `NEXT_PUBLIC_` قرار ندهید.

## بررسی و کیفیت

| فرمان | کاربرد |
| --- | --- |
| `npm test` | اجرای تست‌های Vitest |
| `npm run test:watch` | اجرای تست‌ها در حالت watch |
| `npx tsc --noEmit` | بررسی typeهای TypeScript |
| `npm run build` | ساخت نسخه‌ی production |
| `npm run start` | اجرای نسخه‌ی production ساخته‌شده |
| `npm run seed:admin` | ساخت یا به‌روزرسانی حساب مدیر در دیتابیس پیکربندی‌شده |

GitHub Actions در Pull Requestها و push به شاخه‌ی `main`، نصب تمیز وابستگی‌ها، type check و تست‌ها را اجرا می‌کند. وضعیت اجرا در badge بالای README نمایش داده می‌شود. تست‌های فعلی روی callback پرداخت، سفارش مجدد، کیف پول، تراکنش‌ها، لغو سفارش، پاک‌سازی پرداخت منقضی‌شده، اعلان‌ها و اعمال موجودی و کوپن تمرکز دارند.

## ساختار مخزن

```text
src/
├── actions/       Server Actions و منطق دامنه
├── app/
│   ├── (auth)/    ثبت‌نام، ورود و بازیابی رمز
│   ├── (home)/    فروشگاه عمومی، محصول، سبد و checkout
│   ├── dashboard/ حساب و پنل مشتری
│   ├── panel/     پنل مدیریت
│   └── api/       callbackها و endpointهای لازم
├── components/
│   ├── elements/  اجزای پایه
│   ├── modules/   بخش‌های قابل استفاده مجدد
│   ├── templates/ ترکیب‌بندی صفحه‌ها
│   ├── layout/    چیدمان‌های مشترک
│   └── charts/    نمودارهای مدیریتی
├── context/       وضعیت‌های مشترک رابط
├── emails/        قالب ایمیل React Email
├── lib/           اعتبارسنجی و کلاینت API
├── models/        مدل‌های Mongoose
├── types/         typeهای مشترک
└── utils/         اتصال DB، تراکنش و ابزارهای دامنه
tests/             تست‌های دامنه
docs/              مستندات معماری و قواعد پروژه
```

## مستندات مرتبط

- [معماری و الگوهای توسعه](docs/ARCHITECTURE.md)
- [مدل‌ها و راهنمای پایگاه داده](docs/DATABASE.md)
- [قواعد کدنویسی](docs/CODING-STYLE.md)
- [قواعد سفارش، کیف پول و پرداخت](docs/BUSINESS-RULES.md)

## محدودیت‌های فعلی

- زرین‌پال روی Sandbox تنظیم شده و برای پرداخت واقعی به پیکربندی حساب Merchant نیاز دارد.
- بازپرداخت مستقیم درگاه وجود ندارد و بازپرداخت سفارش به کیف پول داخلی انجام می‌شود.
- اسکریپت مدیر فقط حساب مدیر را می‌سازد؛ کاتالوگ و سایر داده‌های نمایشی باید جداگانه در دیتابیس آزمایشی آماده شوند.
- آپلود تصویر، ارسال ایمیل و اعلان زنده‌ی چندنمونه‌ای به کلیدهای سرویس‌های مربوط نیاز دارند.
- حساب مدیر دمو عمومی نیست؛ دسترسی پنل را فقط با حساب آزمایشی جدا و بدون داده‌ی واقعی ارائه کنید.
- جریان‌های مالی اصلی از `runTransaction` استفاده می‌کنند و به پشتیبانی replica set نیاز دارند. helper جداگانه‌ی `runWithOptionalTransaction` مسیر fallback دارد، اما آن fallback تضمین atomicity بین چند collection نمی‌دهد.
- کد مخزن تحت مجوز MIT منتشر می‌شود؛ جزئیات در [`LICENSE`](LICENSE) آمده است.

---

<p align="center">
  ساخته‌شده با دقت برای وب فارسی · <a href="https://full-stack-online-shop-blush.vercel.app/">مشاهده دمو</a>
</p>
