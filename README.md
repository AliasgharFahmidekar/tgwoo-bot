# TGWoo Bot

ربات ثبت محصول تلگرام برای WooCommerce با واسط Cloudflare Workers.

## معماری

`Telegram → Cloudflare Worker → WordPress REST API → WooCommerce`

- Worker: `wordpress-plugin/motoriii-telegram-product-bot/docs/worker.js`
- افزونه وردپرس: `wordpress-plugin/motoriii-telegram-product-bot/`
- راهنمای فارسی: `wordpress-plugin/motoriii-telegram-product-bot/docs/README-fa.md`
- تنظیمات Wrangler: `wrangler.toml`

فایل‌های منبع افزونه و Worker به‌صورت آرشیو فشرده در `packages/source-bundle/` نگهداری می‌شوند تا مخزن سبک بماند. فرمان `npm run build:cloudflare` آن‌ها را در مسیرهای استاندارد استخراج می‌کند؛ این کار در Cloudflare Workers Builds و GitHub Actions اجرا می‌شود و به نصب ابزار روی کامپیوتر نیاز ندارد.

## رفتار قالب پیام

فقط نام محصول اجباری است. می‌توان پیام را فقط با نام ارسال کرد. دسته‌بندی، قیمت، توضیحات و عکس‌ها اختیاری‌اند. در نبود دسته‌بندی، افزونه از دسته‌بندی پیش‌فرضی که در تنظیمات وردپرس انتخاب شده استفاده می‌کند.

نمونه:

```text
اسم: چراغ جلو پژو ۲۰۶
دسته‌بندی: چراغ خودرو
قیمت: ۲۵۰۰۰۰۰
توضیحات: چراغ جلو با کیفیت بالا
```

عکس‌ها را می‌توان همراه متن یا به‌صورت آلبوم همراه کپشن فوروارد کرد. هر آلبوم به یک محصول تبدیل می‌شود.

## توسعه و اعتبارسنجی

Node.js 22 یا بالاتر و PHP 7.4 یا بالاتر برای اجرای تست‌ها لازم‌اند.

```bash
npm install
npm run build:cloudflare
npm test
php -l wordpress-plugin/motoriii-telegram-product-bot/motoriii-telegram-product-bot.php
```

## راه‌اندازی فقط از طریق داشبورد Cloudflare

۱. افزونه را از ZIP ساخته‌شده در GitHub Actions دانلود و روی وردپرس نصب کنید.
۲. مخزن را به Cloudflare Workers Builds متصل کنید.
۳. Root directory را `/`، Build command را `npm run build:cloudflare` و Deploy command را `npx wrangler deploy` قرار دهید.
۴. پس از Deploy، Secretهای لازم را در Settings → Variables and Secrets ثبت کنید.
۵. آدرس Worker را با مسیر `/setup` باز کنید و اتصال Webhook را انجام دهید.

Secretها را هرگز در Git commit نکنید. مقادیر `BOT_TOKEN`، `TELEGRAM_WEBHOOK_SECRET`، `WORKER_SETUP_SECRET`، `WP_SHARED_SECRET` و `ALLOWED_TELEGRAM_USER_IDS` فقط در Cloudflare تنظیم می‌شوند.

جزئیات مرحله‌به‌مرحله در [راهنمای فارسی افزونه](wordpress-plugin/motoriii-telegram-product-bot/docs/README-fa.md) آمده است.
