# بنشن — آینهٔ استاتیک

نسخهٔ آفلاین/لوکال از [nuts-legumes-ecommerce.netlify.app](https://nuts-legumes-ecommerce.netlify.app/).

## اجرا

این پروژه یک SPA است (React + فایل‌های `assets/`). با **دوبار کلیک روی `index.html` معمولاً درست کار نمی‌کند**؛ یک سرور ساده لازم است:

```bash
cd ajil
python3 -m http.server 8080
```

سپس در مرورگر: `http://localhost:8080/`

صفحات فروشگاه و محصول از همان سرور در مسیرهایی مثل `/shop` و `/products/pistachio` در دسترس‌اند (هر مسیر یک `index.html` دارد).

## به‌روزرسانی از سایت اصلی

```bash
cd ajil
python3 mirror_routes.py
```

(فونت‌ها و تصاویر را در صورت نیاز جداگانه دوباره بگیرید.)