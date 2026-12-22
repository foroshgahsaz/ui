#!/usr/bin/env python3
"""Regenerate faktor.html with embedded fonts. Run from repo root: python3 faktor/_build_editor.py"""
from pathlib import Path

REG = Path("/tmp/vazir-reg.b64").read_text()
BOLD = Path("/tmp/vazir-bold.b64").read_text()

# Invoice print styles + editor UI (fonts injected below)
BODY = r'''<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>فاکتور ساز — پیشروان</title>
  <style>
    @font-face {
      font-family: Vazirmatn;
      src: url(data:font/ttf;base64,__REG__) format("truetype");
      font-weight: 400;
      font-display: block;
    }
    @font-face {
      font-family: Vazirmatn;
      src: url(data:font/ttf;base64,__BOLD__) format("truetype");
      font-weight: 700;
      font-display: block;
    }

    :root {
      --green: #8ab52d;
      --green-light: #e8f2d0;
      --green-dark: #6d9424;
      --border: #2a2a2a;
      --text: #1a1a1a;
      --muted: #444;
      --panel: #fff;
      --bg: #eef1f4;
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: Vazirmatn, Tahoma, sans-serif;
      background: var(--bg);
      color: var(--text);
      -webkit-font-smoothing: antialiased;
    }
    input, textarea, button, select { font-family: inherit; }

    /* ——— Editor ——— */
    .editor-shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 20px 16px 32px;
    }
    .editor-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: flex-start;
      margin-bottom: 16px;
    }
    .btn {
      border: none;
      border-radius: 10px;
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-green { background: var(--green); color: #fff; }
    .btn-green-dark { background: #3d6b1f; color: #fff; }
    .btn-gray { background: #6b7280; color: #fff; }
    .btn-red { background: #dc2626; color: #fff; padding: 8px 14px; font-size: 13px; }
    .panel {
      background: var(--panel);
      border-radius: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.06);
      padding: 18px 20px 20px;
      margin-bottom: 16px;
    }
    .panel h2 {
      margin: 0 0 14px;
      font-size: 16px;
      font-weight: 700;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px 14px;
    }
    @media (max-width: 900px) {
      .form-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 560px) {
      .form-grid { grid-template-columns: 1fr; }
    }
    label.field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
    }
    label.field span { font-weight: 600; }
    label.field input, label.field textarea {
      border: 1px solid #d1d5db;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 14px;
      font-weight: 400;
      background: #fff;
    }
    label.field textarea { min-height: 72px; resize: vertical; }
    .field-full { grid-column: 1 / -1; }
    .checks {
      display: flex;
      flex-wrap: wrap;
      gap: 16px 22px;
      font-size: 14px;
    }
    .checks label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
      cursor: pointer;
    }
    .item-row {
      display: grid;
      grid-template-columns: 1.5fr 70px 1fr 110px 100px 70px auto;
      gap: 8px;
      align-items: end;
      margin-bottom: 10px;
    }
    @media (max-width: 1000px) {
      .item-row {
        grid-template-columns: 1fr 1fr;
      }
      .item-row .btn-red { grid-column: 1 / -1; justify-self: start; }
    }
    .item-row label.field { font-size: 12px; }
    .item-row label.field input { padding: 8px 10px; font-size: 13px; }
    .items-hint {
      font-size: 12px;
      color: #6b7280;
      margin: 0 0 12px;
      line-height: 1.6;
    }
    .preview-title {
      max-width: 210mm;
      margin: 8px auto 10px;
      font-size: 13px;
      color: #555;
      text-align: center;
    }

    /* ——— Invoice (print layout) ——— */
    .print-wrap { max-width: 210mm; margin: 0 auto 24px; }
    .page {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #fff;
      border: 2px solid #888;
      padding: 6mm 7mm 8mm;
      position: relative;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    }
    .page::before {
      content: "";
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--green-dark), var(--green));
    }
    .header {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
      align-items: stretch;
      border-bottom: 1px solid var(--border);
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .header-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .logo-svg { width: 52px; height: 52px; flex-shrink: 0; }
    .brand-name {
      font-size: 17px;
      font-weight: 700;
      color: var(--green-dark);
      line-height: 1.35;
    }
    .header-info {
      text-align: left;
      direction: rtl;
      font-size: 11px;
      line-height: 1.65;
      border-right: 1px solid #bbb;
      padding-right: 10px;
      color: var(--muted);
    }
    .header-info .title { font-weight: 700; color: var(--text); font-size: 12px; }
    .header-info .subtitle { font-weight: 700; color: var(--text); font-size: 11px; }
    .header-info a { color: inherit; text-decoration: none; }
    .meta-row {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 6px;
      margin-bottom: 6px;
    }
    .meta-box { border: 1px solid var(--border); font-size: 11px; }
    .meta-box table { width: 100%; border-collapse: collapse; }
    .meta-box td { border: 1px solid var(--border); padding: 3px 8px; white-space: nowrap; }
    .meta-box td.label { font-weight: 700; background: #fafafa; }
    .client-box {
      border: 1px solid var(--border);
      display: grid;
      grid-template-columns: 22px 1fr;
      min-height: 58px;
    }
    .client-grid { display: grid; grid-template-rows: auto auto; }
    .client-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-bottom: 1px solid var(--border);
      font-size: 10.5px;
    }
    .client-row:last-child { border-bottom: none; }
    .client-row.three { grid-template-columns: 1fr 1fr 0.7fr; }
    .client-cell {
      border-left: 1px solid var(--border);
      padding: 3px 6px;
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      align-items: center;
    }
    .client-cell:first-child { border-left: none; }
    .client-cell .lbl { font-weight: 700; }
    .client-cell .val { color: var(--muted); }
    .client-side-label {
      writing-mode: vertical-rl;
      transform: rotate(180deg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 11px;
      border-left: 1px solid var(--border);
      background: #fafafa;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
    }
    .items-table th, .items-table td {
      border: 1px solid var(--border);
      padding: 4px 5px;
      text-align: center;
      vertical-align: middle;
    }
    .items-table thead th {
      background: var(--green-light);
      font-weight: 700;
      font-size: 10px;
    }
    .items-table .desc, .items-table .notes { text-align: right; padding-right: 8px; }
    .items-table .num { font-variant-numeric: tabular-nums; direction: ltr; display: inline-block; }
    .items-table tbody tr.pad td { height: 22px; }
    .items-table .summary-label {
      text-align: right;
      font-weight: 700;
      padding-left: 12px;
    }
    .col-hidden { display: none; }
    .quote {
      text-align: center;
      font-size: 9px;
      color: #333;
      line-height: 1.7;
      margin: 8px 4px 10px;
    }
    .footer-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      align-items: end;
      font-size: 11px;
    }
    .payment-box { text-align: right; line-height: 1.9; }
    .payment-box .lbl { font-weight: 700; }
    .payment-box .val { direction: ltr; unicode-bidi: embed; display: inline-block; }
    .stamp-box { min-height: 95px; }
    .stamp-label { font-weight: 700; font-size: 11px; margin-bottom: 4px; }
    .stamp-art { width: 140px; height: 85px; position: relative; }
    .stamp-art svg { position: absolute; inset: 0; width: 100%; height: 100%; }

    @media print {
      body { background: #fff; }
      .editor-shell, .preview-title { display: none !important; }
      .print-wrap { max-width: none; margin: 0; }
      .page {
        border: none;
        box-shadow: none;
        width: 100%;
        min-height: auto;
        padding: 5mm 6mm;
      }
      .items-table thead th {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
        background: var(--green-light) !important;
      }
    }
    @page { size: A4 portrait; margin: 8mm; }
  </style>
</head>
<body>

  <div class="editor-shell">
    <div class="editor-actions">
      <button type="button" class="btn btn-green" id="btnAddRow">+ افزودن ردیف</button>
      <button type="button" class="btn btn-green-dark" id="btnPrint">چاپ / ذخیره PDF</button>
      <button type="button" class="btn btn-gray" id="btnWord">دانلود Word</button>
      <button type="button" class="btn btn-gray" id="btnClear">پاک کردن فرم</button>
    </div>

    <section class="panel">
      <h2>اطلاعات فاکتور و طرفین</h2>
      <div class="form-grid" id="metaForm">
        <label class="field"><span>نام مجموعه / فروشنده</span><input name="sellerName" /></label>
        <label class="field"><span>عنوان فعالیت</span><input name="activityTitle" /></label>
        <label class="field"><span>وب‌سایت فروشنده</span><input name="sellerWebsite" /></label>
        <label class="field"><span>نشانی فروشنده</span><input name="sellerAddress" /></label>
        <label class="field"><span>تاریخ</span><input name="invoiceDate" placeholder="۱۴۰۴/۰۹/۲۹" /></label>
        <label class="field"><span>شماره فاکتور</span><input name="invoiceNumber" /></label>
        <label class="field"><span>شناسه کارفرما</span><input name="employerId" /></label>
        <label class="field"><span>نام شخص حقیقی / حقوقی</span><input name="clientName" /></label>
        <label class="field"><span>موضوع</span><input name="subject" /></label>
        <label class="field"><span>تلفن مشتری</span><input name="clientPhone" /></label>
        <label class="field"><span>آدرس اینترنتی مشتری</span><input name="clientWebsite" /></label>
        <label class="field"><span>رایانامه</span><input name="clientEmail" /></label>
        <label class="field"><span>شماره کارت</span><input name="cardNumber" /></label>
        <label class="field"><span>شماره شبا</span><input name="sheba" /></label>
        <label class="field field-full"><span>توضیحات پایین فاکتور</span><textarea name="footerNote"></textarea></label>
      </div>
    </section>

    <section class="panel">
      <h2>تنظیم نمایش بخش‌ها</h2>
      <div class="checks">
        <label><input type="checkbox" id="showTaxCol" checked /> ستون مالیات</label>
        <label><input type="checkbox" id="showDiscountCol" checked /> ستون تخفیف</label>
        <label><input type="checkbox" id="showFooterNote" checked /> توضیحات پایین</label>
        <label><input type="checkbox" id="showStamp" checked /> مهر و امضای ثابت</label>
        <label><input type="checkbox" id="showSellerInfo" checked /> اطلاعات فروشنده</label>
      </div>
    </section>

    <section class="panel">
      <h2>اقلام فاکتور (مبالغ به ریال)</h2>
      <p class="items-hint">برای هر ردیف، تعداد، قیمت واحد، تخفیف مبلغی و درصد مالیات را وارد کنید. مبلغ نهایی هر ردیف خودکار محاسبه می‌شود.</p>
      <div id="itemsEditor"></div>
    </section>
  </div>

  <p class="preview-title">پیش‌نمایش فاکتور (در چاپ فقط همین بخش ذخیره می‌شود)</p>

  <div class="print-wrap">
    <div class="page" id="invoice">
      <header class="header">
        <div class="header-brand">
          <svg class="logo-svg" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="sphere" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#c8cdd2"/>
                <stop offset="45%" stop-color="#eef1f4"/>
                <stop offset="100%" stop-color="#9aa3ad"/>
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="42" fill="url(#sphere)" stroke="#7a838c" stroke-width="1"/>
            <path d="M 12 52 Q 50 28 88 52" fill="none" stroke="#8ab52d" stroke-width="9"/>
            <path d="M 14 58 Q 50 74 86 58" fill="none" stroke="#6d9424" stroke-width="4"/>
            <ellipse cx="38" cy="38" rx="12" ry="8" fill="#fff" opacity="0.35"/>
          </svg>
          <div class="brand-name" id="outBrandName"></div>
        </div>
        <div class="header-info" id="sellerInfoBlock">
          <div class="title" id="outSellerTitle"></div>
          <div class="subtitle" id="outActivityTitle"></div>
          <div id="outSellerAddress"></div>
          <div><a href="#" id="outSellerWebsiteLink"></a></div>
        </div>
      </header>

      <section class="meta-row">
        <div class="client-box">
          <div class="client-side-label">کارفرما</div>
          <div class="client-grid">
            <div class="client-row">
              <div class="client-cell"><span class="lbl">نام شخص حقیقی / حقوقی:</span> <span class="val" id="outClientName"></span></div>
              <div class="client-cell"><span class="lbl">موضوع:</span> <span class="val" id="outSubject"></span></div>
            </div>
            <div class="client-row three">
              <div class="client-cell"><span class="lbl">آدرس اینترنتی:</span> <span class="val" id="outClientWebsite"></span></div>
              <div class="client-cell"><span class="lbl">تلفن:</span> <span class="val" id="outClientPhone"></span></div>
              <div class="client-cell"><span class="lbl">رایانامه:</span> <span class="val" id="outClientEmail"></span></div>
            </div>
          </div>
        </div>
        <div class="meta-box">
          <table>
            <tr><td class="label">تاریخ</td><td id="outDate"></td></tr>
            <tr><td class="label">شماره</td><td id="outNumber"></td></tr>
            <tr><td class="label">شناسه کارفرما</td><td id="outEmployerId"></td></tr>
          </table>
        </div>
      </section>

      <table class="items-table">
        <thead>
          <tr>
            <th style="width:4%">ردیف</th>
            <th style="width:22%">شرح</th>
            <th style="width:5%">تعداد</th>
            <th style="width:24%">ملاحظات</th>
            <th style="width:12%">قیمت (ریال)</th>
            <th id="thDiscount" style="width:8%">تخفیف</th>
            <th id="thTax" style="width:7%">مالیات</th>
            <th style="width:14%">مبلغ کل (ریال)</th>
          </tr>
        </thead>
        <tbody id="itemsBody"></tbody>
      </table>

      <p class="quote" id="outFooterNote"></p>

      <div class="footer-row">
        <div class="payment-box">
          <div><span class="lbl">شماره کارت:</span> <span class="val" id="outCard"></span></div>
          <div><span class="lbl">شماره شبا:</span> <span class="val" id="outSheba"></span></div>
        </div>
        <div class="stamp-box" id="stampBlock">
          <div class="stamp-label">مهر و امضا</div>
          <div class="stamp-art" aria-hidden="true">
            <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="95" cy="68" rx="58" ry="42" fill="none" stroke="#1e5a9e" stroke-width="2.2" opacity="0.85"/>
              <ellipse cx="95" cy="68" rx="48" ry="34" fill="none" stroke="#1e5a9e" stroke-width="1.2" opacity="0.6"/>
              <text x="95" y="58" text-anchor="middle" font-size="9" fill="#1e5a9e" font-family="Vazirmatn, Tahoma" font-weight="700">پیشروان توسعه وب هوشمند</text>
              <text x="95" y="72" text-anchor="middle" font-size="7" fill="#1e5a9e" font-family="Vazirmatn, Tahoma">www.Pishroresane.ir</text>
              <path d="M 25 88 Q 60 45 95 55 T 155 40" fill="none" stroke="#1a4d8c" stroke-width="2.5"/>
              <path d="M 40 95 Q 75 70 110 78 T 165 62" fill="none" stroke="#1a4d8c" stroke-width="2"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
  (function () {
    var STORAGE_KEY = 'faktor-form-v2';

    var defaults = {
      sellerName: 'پیشروان توسعه وب هوشمند',
      sellerTitle: 'گروه مهندسی پیشرو رسانه',
      activityTitle: 'فاکتور طراحی و پیاده‌سازی وب‌سایت',
      sellerAddress: 'دفتر مرکزی: تهران - خیابان شهید مطهری - تقاطع شهید مفتح - پلاک ۱۷۷ - طبقه سوم',
      sellerWebsite: 'www.Pishroresane.ir',
      invoiceDate: '۱۴۰۴/۰۹/۲۹',
      invoiceNumber: '۶۸۹۵۶۱',
      employerId: 'س / ق / ۹۰۹۷',
      clientName: 'سازمان نظام پزشکی قم',
      subject: 'سازمان نظام پزشکی قم',
      clientPhone: '۰۲۵ ۳۶۷۰۲۳۰۰',
      clientWebsite: 'http://Qom-irimc.ir',
      clientEmail: '',
      cardNumber: '۵۸۹۲-۱۰۱۵-۲۵۲۳-۰۱۹۵',
      sheba: 'IR۲۳۰۱۵۰۰۰۰۰۰۳۱۳۰۰۸۹۳۵۶۵۰۵',
      footerNote: 'نزدیک‌ترین شما به من در قیامت: راستگوترین، امانتدارترین، وفادارترین به عهد و پیمان، خوش‌اخلاق‌ترین و نزدیک‌ترین شما به مردم است. امالی (طوسی) ص ۲۲۹',
      items: [
        { desc: 'بروزرسانی و تمدید فضای میزبانی', qty: 1, notes: 'پهنای باند: ۱۵۰ گیگابایت', price: 25000000, discount: 0, taxPct: 0 },
        { desc: 'دامنه IR', qty: 1, notes: 'به مدت یکسال از زمان تمدید', price: 545000, discount: 0, taxPct: 0 }
      ]
    };

    var metaForm = document.getElementById('metaForm');
    var itemsEditor = document.getElementById('itemsEditor');
    var state = loadState();

    function loadState() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return JSON.parse(JSON.stringify(defaults));
    }

    function persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function parseNum(v) {
      if (v === '' || v == null) return 0;
      var n = Number(String(v).replace(/,/g, '').replace(/[۰-۹]/g, function (d) {
        return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);
      }));
      return isFinite(n) ? n : 0;
    }

    function formatMoney(n) {
      return Math.round(n).toLocaleString('en-US');
    }

    function toFaDigits(s) {
      return String(s).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
    }

    function getMeta() {
      var data = {};
      metaForm.querySelectorAll('[name]').forEach(function (el) {
        data[el.name] = el.value;
      });
      return data;
    }

    function setMetaForm() {
      metaForm.querySelectorAll('[name]').forEach(function (el) {
        if (el.name === 'sellerName') el.value = state.sellerName || '';
        else if (el.name === 'activityTitle') el.value = state.activityTitle || '';
        else if (el.name === 'sellerWebsite') el.value = state.sellerWebsite || '';
        else if (el.name === 'sellerAddress') el.value = state.sellerAddress || '';
        else if (el.name === 'invoiceDate') el.value = state.invoiceDate || '';
        else if (el.name === 'invoiceNumber') el.value = state.invoiceNumber || '';
        else if (el.name === 'employerId') el.value = state.employerId || '';
        else if (el.name === 'clientName') el.value = state.clientName || '';
        else if (el.name === 'subject') el.value = state.subject || '';
        else if (el.name === 'clientPhone') el.value = state.clientPhone || '';
        else if (el.name === 'clientWebsite') el.value = state.clientWebsite || '';
        else if (el.name === 'clientEmail') el.value = state.clientEmail || '';
        else if (el.name === 'cardNumber') el.value = state.cardNumber || '';
        else if (el.name === 'sheba') el.value = state.sheba || '';
        else if (el.name === 'footerNote') el.value = state.footerNote || '';
      });
    }

    function readMetaToState() {
      var m = getMeta();
      state.sellerName = m.sellerName;
      state.activityTitle = m.activityTitle;
      state.sellerWebsite = m.sellerWebsite;
      state.sellerAddress = m.sellerAddress;
      state.invoiceDate = m.invoiceDate;
      state.invoiceNumber = m.invoiceNumber;
      state.employerId = m.employerId;
      state.clientName = m.clientName;
      state.subject = m.subject;
      state.clientPhone = m.clientPhone;
      state.clientWebsite = m.clientWebsite;
      state.clientEmail = m.clientEmail;
      state.cardNumber = m.cardNumber;
      state.sheba = m.sheba;
      state.footerNote = m.footerNote;
      state.sellerTitle = state.sellerTitle || defaults.sellerTitle;
    }

    function renderItemEditors() {
      itemsEditor.innerHTML = '';
      state.items.forEach(function (item, idx) {
        var row = document.createElement('div');
        row.className = 'item-row';
        row.dataset.index = idx;
        row.innerHTML =
          '<label class="field"><span>شرح</span><input data-k="desc" value="' + escAttr(item.desc) + '" /></label>' +
          '<label class="field"><span>تعداد</span><input data-k="qty" type="number" min="0" step="1" value="' + escAttr(item.qty) + '" /></label>' +
          '<label class="field"><span>ملاحظات</span><input data-k="notes" value="' + escAttr(item.notes) + '" /></label>' +
          '<label class="field"><span>قیمت واحد</span><input data-k="price" type="number" min="0" step="1" value="' + escAttr(item.price) + '" /></label>' +
          '<label class="field"><span>تخفیف مبلغی</span><input data-k="discount" type="number" min="0" step="1" value="' + escAttr(item.discount) + '" /></label>' +
          '<label class="field"><span>مالیات %</span><input data-k="taxPct" type="number" min="0" step="0.1" value="' + escAttr(item.taxPct) + '" /></label>' +
          '<button type="button" class="btn btn-red" data-del>حذف</button>';
        itemsEditor.appendChild(row);
      });
    }

    function escAttr(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;');
    }

    function syncItemsFromDOM() {
      var rows = itemsEditor.querySelectorAll('.item-row');
      var items = [];
      rows.forEach(function (row) {
        var item = {};
        row.querySelectorAll('input[data-k]').forEach(function (inp) {
          var k = inp.dataset.k;
          if (k === 'qty' || k === 'price' || k === 'discount' || k === 'taxPct') item[k] = parseNum(inp.value);
          else item[k] = inp.value;
        });
        items.push(item);
      });
      state.items = items.length ? items : [{ desc: '', qty: 1, notes: '', price: 0, discount: 0, taxPct: 0 }];
    }

    function lineCalc(item) {
      var base = item.qty * item.price - item.discount;
      if (base < 0) base = 0;
      var tax = base * (item.taxPct / 100);
      return { base: base, tax: tax, total: base + tax };
    }

    function renderInvoice() {
      readMetaToState();
      var showTax = document.getElementById('showTaxCol').checked;
      var showDiscount = document.getElementById('showDiscountCol').checked;
      var showNote = document.getElementById('showFooterNote').checked;
      var showStamp = document.getElementById('showStamp').checked;
      var showSeller = document.getElementById('showSellerInfo').checked;

      document.getElementById('outBrandName').textContent = state.sellerName || '';
      document.getElementById('outSellerTitle').textContent = state.sellerTitle || defaults.sellerTitle;
      document.getElementById('outActivityTitle').textContent = state.activityTitle || '';
      document.getElementById('outSellerAddress').textContent = state.sellerAddress || '';
      var web = state.sellerWebsite || '';
      var link = document.getElementById('outSellerWebsiteLink');
      link.textContent = web;
      link.href = web.indexOf('http') === 0 ? web : 'https://' + web;

      document.getElementById('sellerInfoBlock').style.display = showSeller ? '' : 'none';

      document.getElementById('outClientName').textContent = state.clientName || '';
      document.getElementById('outSubject').textContent = state.subject || '';
      document.getElementById('outClientWebsite').textContent = state.clientWebsite || '';
      document.getElementById('outClientPhone').textContent = state.clientPhone || '';
      document.getElementById('outClientEmail').textContent = state.clientEmail || '';
      document.getElementById('outDate').textContent = state.invoiceDate || '';
      document.getElementById('outNumber').textContent = state.invoiceNumber || '';
      document.getElementById('outEmployerId').textContent = state.employerId || '';
      document.getElementById('outCard').textContent = state.cardNumber || '';
      document.getElementById('outSheba').textContent = state.sheba || '';

      var noteEl = document.getElementById('outFooterNote');
      noteEl.textContent = showNote ? (state.footerNote || '') : '';
      noteEl.style.display = showNote && state.footerNote ? '' : 'none';

      document.getElementById('stampBlock').style.display = showStamp ? '' : 'none';

      document.getElementById('thTax').classList.toggle('col-hidden', !showTax);
      document.getElementById('thDiscount').classList.toggle('col-hidden', !showDiscount);

      var tbody = document.getElementById('itemsBody');
      tbody.innerHTML = '';
      var grand = 0;
      state.items.forEach(function (item, i) {
        var c = lineCalc(item);
        grand += c.total;
        var tr = document.createElement('tr');
        var taxCell = showTax ? (item.taxPct > 0 ? '<span class="num">' + formatMoney(c.tax) + '</span>' : '<span class="tax-dash">---</span>') : '';
        var discCell = showDiscount ? (item.discount > 0 ? '<span class="num">' + formatMoney(item.discount) + '</span>' : '') : '';
        tr.innerHTML =
          '<td>' + toFaDigits(i + 1) + '</td>' +
          '<td class="desc">' + escText(item.desc) + '</td>' +
          '<td>' + toFaDigits(item.qty) + '</td>' +
          '<td class="notes">' + escText(item.notes) + '</td>' +
          '<td><span class="num">' + formatMoney(item.price) + '</span></td>' +
          '<td class="' + (showDiscount ? '' : 'col-hidden') + '">' + discCell + '</td>' +
          '<td class="' + (showTax ? '' : 'col-hidden') + '">' + taxCell + '</td>' +
          '<td><span class="num">' + formatMoney(c.total) + '</span></td>';
        tbody.appendChild(tr);
      });

      var minRows = 2;
      var pad = Math.max(0, minRows - state.items.length);
      for (var p = 0; p < pad; p++) {
        var ptr = document.createElement('tr');
        ptr.className = 'pad';
        var cols = showTax && showDiscount ? 8 : showTax || showDiscount ? 7 : 6;
        ptr.innerHTML = '<td colspan="' + cols + '"></td>';
        tbody.appendChild(ptr);
      }

      var colSpan = showTax && showDiscount ? 7 : showTax || showDiscount ? 6 : 5;
      var sumTr = document.createElement('tr');
      sumTr.innerHTML = '<td colspan="' + colSpan + '" class="summary-label">جمع کل</td><td><span class="num">' + formatMoney(grand) + '</span></td>';
      tbody.appendChild(sumTr);
      var payTr = document.createElement('tr');
      payTr.innerHTML = '<td colspan="' + colSpan + '" class="summary-label">مبلغ قابل پرداخت</td><td><span class="num"></span></td>';
      tbody.appendChild(payTr);

      persist();
    }

    function escText(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function refresh() {
      syncItemsFromDOM();
      renderInvoice();
    }

    metaForm.addEventListener('input', function () {
      readMetaToState();
      renderInvoice();
    });

    itemsEditor.addEventListener('input', refresh);
    itemsEditor.addEventListener('click', function (e) {
      if (e.target.matches('[data-del]')) {
        var row = e.target.closest('.item-row');
        var idx = Number(row.dataset.index);
        state.items.splice(idx, 1);
        if (!state.items.length) state.items.push({ desc: '', qty: 1, notes: '', price: 0, discount: 0, taxPct: 0 });
        renderItemEditors();
        renderInvoice();
      }
    });

    ['showTaxCol', 'showDiscountCol', 'showFooterNote', 'showStamp', 'showSellerInfo'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', renderInvoice);
    });

    document.getElementById('btnAddRow').addEventListener('click', function () {
      syncItemsFromDOM();
      state.items.push({ desc: '', qty: 1, notes: '', price: 0, discount: 0, taxPct: 0 });
      renderItemEditors();
      renderInvoice();
    });

    document.getElementById('btnPrint').addEventListener('click', function () {
      refresh();
      window.print();
    });

    document.getElementById('btnClear').addEventListener('click', function () {
      if (!confirm('همه فیلدها پاک شود؟')) return;
      state = JSON.parse(JSON.stringify(defaults));
      setMetaForm();
      renderItemEditors();
      renderInvoice();
    });

    document.getElementById('btnWord').addEventListener('click', function () {
      refresh();
      var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" dir="rtl" lang="fa"><head><meta charset="utf-8"><title>فاکتور</title></head><body>' + document.getElementById('invoice').outerHTML + '</body></html>';
      var blob = new Blob(['\ufeff', html], { type: 'application/msword' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'faktor.doc';
      a.click();
      URL.revokeObjectURL(a.href);
    });

    setMetaForm();
    if (!state.sellerTitle) state.sellerTitle = defaults.sellerTitle;
    renderItemEditors();
    renderInvoice();
  })();
  </script>
</body>
</html>
'''

out = BODY.replace('__REG__', REG).replace('__BOLD__', BOLD)
path = Path(__file__).resolve().parent / 'faktor.html'
path.write_text(out, encoding='utf-8')
print(f'Wrote {path} ({path.stat().st_size} bytes)')