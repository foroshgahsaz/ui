# کاتالوگ ام جی اچ (استاتیک)

نسخهٔ استاتیک از [mgh-shop.ir/catalog.php](https://mgh-shop.ir/catalog.php) — همان UI، turn.js، ۵۱ صفحه و دارایی‌های محلی.

## اجرا

```bash
cd catalog
python3 -m http.server 8080 --bind 127.0.0.1
```

مرورگر: `http://127.0.0.1:8080`

## ساختار

| مسیر | توضیح |
|------|--------|
| `index.html` | صفحات flipbook (استاتیک؛ بعداً از PHP/API جایگزین می‌شود) |
| `css/catalog.css` | استایل (مطابق سایت مرجع) |
| `js/catalog.js` | turn.js: `single` موبایل، `double` دسکتاپ، RTL |
| `assets/` | تصاویر محصولات و دسته‌ها |

## رفتار

- موبایل (`<768px`): یک صفحه، `direction: rtl`، گوشه‌های `tl,tr`
- دسکتاپ: دو صفحه، نوار پایین (قبلی / شمارنده / بعدی / تمام‌صفحه)
- وابستگی CDN: jQuery 1.12 و turn.js 3

## مرحله بعد (داینامیک)

محتوای داخل `#book` را می‌توان از PHP یا API تولید کرد؛ `catalog.js` و CSS بدون تغییر اساسی باقی می‌مانند.