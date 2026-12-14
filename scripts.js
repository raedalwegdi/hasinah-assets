/* Original script block 1 */
(function () {
  "use strict";

  function cleanText(value) {
    return (value || "").replace(/\s+/g, " ").trim();
  }

  function findMediaContainer(description) {
    const media = description.querySelector(
      'iframe[src*="tiktok.com"], iframe[src*="instagram.com"], iframe[src*="youtube.com"], video'
    );

    if (!media) return null;

    let current = media;

    while (current.parentElement && current.parentElement !== description) {
      const parent = current.parentElement;

      if (
        parent.tagName === "P" ||
        parent.classList.contains("hasinah-description-media") ||
        parent.classList.contains("hasinah-product-video")
      ) {
        return parent;
      }

      current = parent;
    }

    return media;
  }

  function restoreOldStructure(description) {
    const oldAccordion = description.querySelector(
      ".hasinah-description-accordion"
    );

    if (!oldAccordion) return;

    const oldMedia = description.querySelector(
      ".hasinah-description-media"
    );

    const oldContent = oldAccordion.querySelector(
      ".hasinah-description-content"
    );

    const fragment = document.createDocumentFragment();

    if (oldMedia) {
      while (oldMedia.firstChild) {
        fragment.appendChild(oldMedia.firstChild);
      }
    }

    if (oldContent) {
      while (oldContent.firstChild) {
        fragment.appendChild(oldContent.firstChild);
      }
    }

    description.innerHTML = "";
    description.appendChild(fragment);
  }

  function removeOldTitle(container, specificationTitle) {
    const titles = Array.from(
      container.querySelectorAll("strong, b")
    );

    const title = titles.find(function (element) {
      return cleanText(element.textContent).includes(
        specificationTitle
      );
    });

    if (!title) return;

    const nextElement = title.nextElementSibling;

    title.remove();

    if (nextElement && nextElement.tagName === "BR") {
      nextElement.remove();
    }
  }

  function removeEmptyElements(container) {
    Array.from(container.querySelectorAll("p, div")).forEach(
      function (element) {
        const hasImportantContent = element.querySelector(
          "img, table, iframe, video"
        );

        if (
          !hasImportantContent &&
          cleanText(element.textContent) === ""
        ) {
          element.remove();
        }
      }
    );
  }

  function createVideoSection(mediaContainer) {
    const section = document.createElement("div");
    section.className = "hasinah-product-video-section";

    const title = document.createElement("div");
    title.className = "hasinah-product-video-title";
    title.textContent = "فيديو المنتج";

    const player = document.createElement("div");
    player.className = "hasinah-product-video-player";

    player.appendChild(mediaContainer);
    section.appendChild(title);
    section.appendChild(player);

    return section;
  }

  function createSpecificationsAccordion(content, specificationTitle) {
    const details = document.createElement("details");
    details.className = "hasinah-product-specifications";

    const summary = document.createElement("summary");
    summary.textContent = specificationTitle;

    const body = document.createElement("div");
    body.className =
      "hasinah-product-specifications-content";

    while (content.firstChild) {
      body.appendChild(content.firstChild);
    }

    details.appendChild(summary);
    details.appendChild(body);

    return details;
  }

  function processProductPage() {
    const productInfo = document.querySelector(
      ".col-product-info"
    );

    if (!productInfo) return false;

    if (
      productInfo.getAttribute("data-hasinah-layout") ===
      "ready"
    ) {
      return true;
    }

    const price = productInfo.querySelector(".price-product");
    const description = productInfo.querySelector(
      ".product-description"
    );
    const productButtons = productInfo.querySelector(
      ".product-buttons"
    );

    if (!price || !description || !productButtons) {
      return false;
    }

    restoreOldStructure(description);

    const descriptionText = cleanText(
      description.textContent
    );

    const specificationTitle = ["مواصفات الفستان", "مواصفات الجلابية"]
      .find(function (title) { return descriptionText.includes(title); });

    if (!specificationTitle) {
      return false;
    }

    const mediaContainer =
      findMediaContainer(description);

    if (mediaContainer) {
      const videoSection =
        createVideoSection(mediaContainer);

      price.insertAdjacentElement(
        "afterend",
        videoSection
      );
    }

    const specificationsContent =
      document.createElement("div");

    while (description.firstChild) {
      specificationsContent.appendChild(
        description.firstChild
      );
    }

    removeOldTitle(specificationsContent, specificationTitle);
    removeEmptyElements(specificationsContent);

    if (
      cleanText(specificationsContent.textContent) !== ""
    ) {
      const accordion =
        createSpecificationsAccordion(
          specificationsContent,
          specificationTitle
        );

      productButtons.insertAdjacentElement(
        "afterend",
        accordion
      );
    }

    description.remove();

    productInfo.setAttribute(
      "data-hasinah-layout",
      "ready"
    );

    return true;
  }

  function initializeHasinahLayout() {
    if (processProductPage()) return;

    let attempts = 0;

    const interval = setInterval(function () {
      attempts++;

      if (
        processProductPage() ||
        attempts >= 40
      ) {
        clearInterval(interval);
      }
    }, 250);

    const observer = new MutationObserver(function () {
      if (processProductPage()) {
        observer.disconnect();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(function () {
      observer.disconnect();
    }, 15000);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeHasinahLayout,
      { once: true }
    );
  } else {
    initializeHasinahLayout();
  }
})();
;

/* Original script block 2 */
(function () {
  'use strict';

  // 1. بيانات المقاسات
  // قياسات الجدول الأصلية بالإنش، وتحوّل للسنتمتر عند العرض فقط.
  const SIZE_DATA = [
    { size: 'XS', chest: 30, waist: 24 },
    { size: 'S', chest: 32, waist: 26 },
    { size: 'M', chest: 34, waist: 28 },
    { size: 'L', chest: 36, waist: 30 },
    { size: 'XL', chest: 38, waist: 32 },
    { size: 'XXL', chest: 40, waist: 34 },
    { size: '3XL', chest: 42, waist: 36 },
    { size: '4XL', chest: 44, waist: 38 },
    { size: '5XL', chest: 46, waist: 40 },
    { size: '6XL', chest: 48, waist: 42 }
  ];

  // بعض منتجات المتجر تعرض المقاسات الكبيرة بهذه الأسماء.
  const SIZE_ALIASES = {
    'XXL': ['XXL', '2XL', '2X'],
    '3XL': ['3XL', 'XXXL', '3X'],
    '4XL': ['4XL', 'XXXXL', '4X'],
    '5XL': ['5XL', 'XXXXXL', '5X'],
    '6XL': ['6XL', 'XXXXXXL', '6X']
  };

  // 2. ألوان حسينة وخط المراعي
  function injectStyles() {
    if (document.getElementById('hasina-sf-v3-styles')) return;

    const style = document.createElement('style');
    style.id = 'hasina-sf-v3-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&display=swap');

      .hasina-sf-v3 {
        font-family: 'Almarai', sans-serif !important;
        direction: rtl !important;
        text-align: right !important;
        background: #f8f5f0;
        border: 1px solid #e7e3dd;
        border-radius: 12px;
        margin-bottom: 16px;
        margin-top: 10px;
        padding: 14px;
        box-shadow: none;
        width: 100% !important;
        box-sizing: border-box !important;
        overflow: hidden;
      }

      .hasina-sf-v3 * {
        box-sizing: border-box !important;
        font-family: inherit !important;
      }

      .hasina-sf-v3-header {
        display: block;
      }

      .hasina-sf-v3-title {
        display: block;
        margin-bottom: 12px;
        font-size: 17px;
        font-weight: 800;
        color: #000000;
      }

      .hasina-sf-v3-toggle {
        display: flex;
        width: 100%;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 13px 16px;
        border: 0;
        border-radius: 9px;
        background: #000000;
        color: #fff;
        font-size: 16px;
        font-weight: 800;
        line-height: 1.5;
        cursor: pointer;
      }

      .hasina-sf-v3-toggle:hover,
      .hasina-sf-v3-toggle:focus-visible {
        background: #1a1a1a;
      }

      .hasina-sf-v3-toggle svg {
        width: 24px;
        height: 24px;
        flex: none;
      }

      /* الحالة المغلقة افتراضياً */
      .hasina-sf-v3.collapsed .hasina-sf-v3-body {
        display: none;
      }

      /* جسم الأداة الداخلي */
      .hasina-sf-v3-body {
        margin-top: 14px;
        padding-top: 14px;
        border-top: 1px solid #e5e0d9;
        background: #f8f5f0;
      }

      /* شريط التبويبات الفاخر */
      .hasina-sf-v3-tabs {
        display: flex;
        background: #ece8e2;
        border-radius: 8px;
        padding: 3px;
        gap: 2px;
        margin-bottom: 14px;
      }

      .hasina-sf-v3-tab {
        flex: 1;
        border: none;
        background: transparent;
        padding: 10px 4px;
        font-size: 11px;
        font-weight: 700;
        color: #000000;
        cursor: pointer;
        border-radius: 6px;
        transition: all 0.2s ease;
        text-align: center;
      }

      .hasina-sf-v3-tab.active {
        background: #000000;
        color: #fff;
        box-shadow: none;
        font-weight: 800;
      }

      .hasina-sf-v3-content {
        display: none;
      }

      .hasina-sf-v3-content.active {
        display: block;
      }

      /* الحقول والأزرار */
      .hasina-sf-v3-row {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .hasina-sf-v3-field { flex: 1; }

      .hasina-sf-v3-field label {
        display: block;
        font-size: 11px;
        font-weight: 700;
        color: #000000;
        margin-bottom: 4px;
      }

      .hasina-sf-v3-input {
        width: 100%;
        padding: 8px 10px;
        border: 1px solid #d6d1c9;
        border-radius: 6px;
        font-size: 12px;
        outline: none;
        background: #fffcf8;
        color: #000000;
      }

      .hasina-sf-v3-input:focus {
        border-color: #000000;
        background: #fffcf8;
      }

      .hasina-sf-v3-unit {
        display: flex;
        background: #ece8e2;
        border-radius: 6px;
        padding: 2px;
        margin-bottom: 10px;
        width: 132px;
      }

      .hasina-sf-v3-unit-btn {
        flex: 1; border: none; background: none; font-size: 11px; padding: 5px; cursor: pointer; border-radius: 4px; color: #000000;
      }

      .hasina-sf-v3-unit-btn.active { background: #000000; color: #fff; font-weight: 800; }

      .hasina-sf-v3-calc-btn {
        width: 100%;
        background: #000000;
        color: #ffffff;
        border: none;
        padding: 9px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.2s;
      }

      .hasina-sf-v3-calc-btn:hover { background: #1a1a1a; }

      /* جدول المقاسات المطور */
      .hasina-sf-v3-table-wrap {
        overflow-x: auto;
        border-radius: 8px;
        border: 1px solid #e5e0d9;
        background: #fffcf8;
      }

      .hasina-sf-v3-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11px;
        text-align: center;
      }

      .hasina-sf-v3-table th, .hasina-sf-v3-table td {
        padding: 8px 4px;
        border-bottom: 1px solid #e8e3dc;
        color: #000000;
      }

      .hasina-sf-v3-table th {
        background: #000000;
        color: #fff;
        font-weight: 700;
      }

      .hasina-sf-v3-table tr.sf-row-clickable {
        cursor: pointer;
        transition: background 0.2s;
      }

      .hasina-sf-v3-table tr.sf-row-clickable:hover {
        background: #f3f0eb !important;
      }

      .hasina-sf-v3-table tr.sf-row-active {
        background: #eae5dd !important;
        font-weight: bold;
      }

      .hasina-sf-v3-select-btn {
        background: #000000;
        color: #fff;
        border: none;
        padding: 3px 8px;
        border-radius: 4px;
        font-size: 10px;
        font-weight: bold;
        cursor: pointer;
      }

      /* صندوق النتيجة والمؤشر */
      .hasina-sf-v3-result {
        margin-top: 12px;
        padding: 10px;
        background: #fffcf8;
        border: 1px dashed #000000;
        border-radius: 8px;
        text-align: center;
        display: none;
      }

      .hasina-sf-v3-apply-btn {
        width: 100%;
        background: #000000;
        color: #fff;
        border: none;
        padding: 8px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        margin-top: 8px;
      }

      .hasina-sf-v3-apply-btn:hover { background: #1a1a1a; }
    `;
    style.textContent += '\n.hasina-sf-v3-tab{font-size:14px;font-weight:800;line-height:1.6}.hasina-sf-v3-table{font-size:16px}.hasina-sf-v3-table th,.hasina-sf-v3-table td{padding:12px 5px}.hasina-sf-v3-table td strong{display:block;font-size:18px;font-weight:800;white-space:nowrap;line-height:1.5}.hasina-sf-v3-table td span{display:block;font-size:14px;color:#555;line-height:1.6}.hasina-sf-v3-table tbody tr:nth-child(even){background:#f0eeeb}.hasina-sf-v3-select-btn{font-size:13px;padding:8px}.hasina-sf-v3-field label,.hasina-sf-v3-unit-btn,.hasina-sf-v3-calc-btn,.hasina-sf-v3-apply-btn{font-size:14px}.hasina-sf-v3-input{font-size:16px}';
    document.head.appendChild(style);
  }

  // 3. بناء الواجهة
  function createUI() {
    const container = document.createElement('div');
    container.className = 'hasina-sf-v3 collapsed'; // مغلق افتراضياً
    container.id = 'hasina-sf-v3-box';

    let tableRows = SIZE_DATA.map(r => `
      <tr class="sf-row-clickable" data-size="${r.size}">
        <td><b>${r.size}</b></td>
        <td class="hs-v3-chest-cell" data-chest="${r.chest}">${r.chest}</td>
        <td class="hs-v3-waist-cell" data-waist="${r.waist}">${r.waist}</td>
        <td>
          <button type="button" class="hasina-sf-v3-select-btn" data-size="${r.size}">اختيار</button>
        </td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="hasina-sf-v3-header">
        <div class="hasina-sf-v3-title">محتارة في المقاس؟</div>
        <button type="button" class="hasina-sf-v3-toggle" id="hs-v3-toggle" aria-expanded="false" aria-controls="hs-v3-body">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 14h13c2 0 3 1 3 3v4c0 2-1 3-3 3H8a4 4 0 0 1-4-4v-6Z"/>
            <path d="M8 14V9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v8c0 2-1 3-3 3h-3"/>
            <path d="M9 18v3m4-3v2m4-2v3m7-12v5m-3-5v3m-3-3v5"/>
          </svg>
          <span>دليل المقاسات</span>
        </button>
      </div>

      <div class="hasina-sf-v3-body" id="hs-v3-body">
        <div class="hasina-sf-v3-tabs">
          <button type="button" class="hasina-sf-v3-tab" data-tab="precise">حساب دقيق للقياسات</button>
          <button type="button" class="hasina-sf-v3-tab active" data-tab="chart">جدول المقاسات</button>
        </div>

        <!-- 1. التبويب الأول: الحساب الدقيق -->
        <div class="hasina-sf-v3-content" id="hs-v3-tab-precise">
          <div class="hasina-sf-v3-unit">
            <button type="button" class="hasina-sf-v3-unit-btn active" data-unit="inch">إنش</button>
            <button type="button" class="hasina-sf-v3-unit-btn" data-unit="cm">سم</button>
          </div>
          <div class="hasina-sf-v3-row">
            <div class="hasina-sf-v3-field">
              <label id="hs-v3-lbl-chest">الصدر (إنش)</label>
              <input type="number" id="hs-v3-chest" class="hasina-sf-v3-input" placeholder="34">
            </div>
            <div class="hasina-sf-v3-field">
              <label id="hs-v3-lbl-waist">الخصر (إنش)</label>
              <input type="number" id="hs-v3-waist" class="hasina-sf-v3-input" placeholder="30">
            </div>
          </div>
          <button type="button" class="hasina-sf-v3-calc-btn" id="hs-v3-btn-precise">حساب القياس الدقيق</button>
        </div>

        <!-- 2. التبويب الثاني: جدول المقاسات -->
        <div class="hasina-sf-v3-content active" id="hs-v3-tab-chart">

          <div class="hasina-sf-v3-table-wrap">
            <table class="hasina-sf-v3-table">
              <thead>
                <tr>
                  <th>المقاس</th>
                  <th id="hs-v3-col-chest">الصدر (إنش)</th>
                  <th id="hs-v3-col-waist">الخصر (إنش)</th>
                  <th>تحديد</th>
                </tr>
              </thead>
              <tbody>${tableRows}</tbody>
            </table>
          </div>
        </div>

        <!-- نتيجة الحساب والربط -->
        <div class="hasina-sf-v3-result" id="hs-v3-result">
          <div style="font-size:11px; color:#000000;">المقاس المقترح: <strong style="font-size:16px; color:#000000;" id="hs-v3-out">-</strong></div>
          <div style="font-size:11px; color:#000000; margin-top:3px;" id="hs-v3-fit-txt">-</div>
          <button type="button" class="hasina-sf-v3-apply-btn" id="hs-v3-apply-btn">اختيار هذا المقاس تلقائياً</button>
        </div>
      </div>
    `;

    return container;
  }

  // 4. تطبيق النقرة على خيارات زد
  function applyToZid(sizeName) {
    const options = document.querySelector('#product-variants-options') || document.querySelector('.size-box');
    if (!options) return alert('تعذر العثور على خيارات المقاس في هذا المنتج.');

    const aliases = SIZE_ALIASES[sizeName] || [sizeName];
    const normalize = value => value.trim().toUpperCase().replace(/\s+/g, '');
    const item = Array.from(options.querySelectorAll('li')).find(li =>
      aliases.some(name => normalize(li.textContent) === normalize(name))
    );

    if (!item) return alert(`المقاس (${sizeName}) غير موجود ضمن خيارات هذا المنتج.`);
    if (item.getAttribute('aria-disabled') === 'true' ||
        item.querySelector('[disabled], [aria-disabled="true"]') ||
        /disabled|out.of.stock|sold.out|unavailable/i.test(item.className)) {
      return alert(`المقاس (${sizeName}) غير متوفر حالياً.`);
    }
    item.click();
  }

  // 5. ربط الأحداث
  function attachEvents(ui) {
    let selectedSize = '';
    let currentUnit = 'inch';

    // فتح وإغلاق الدليل
    ui.querySelector('#hs-v3-toggle').addEventListener('click', () => {
      ui.classList.toggle('collapsed');
      ui.querySelector('#hs-v3-toggle').setAttribute('aria-expanded', String(!ui.classList.contains('collapsed')));
    });

    // التبديل بين التبويبات
    const tabs = ui.querySelectorAll('.hasina-sf-v3-tab');
    tabs.forEach(t => {
      t.addEventListener('click', (e) => {
        e.preventDefault();
        tabs.forEach(x => x.classList.remove('active'));
        ui.querySelectorAll('.hasina-sf-v3-content').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        ui.querySelector(`#hs-v3-tab-${t.dataset.tab}`).classList.add('active');
      });
    });

    // التبديل بين الإنش والسنتمتر في الحاسبة والجدول معاً
    const uBtns = ui.querySelectorAll('.hasina-sf-v3-unit-btn');
    const formatMeasure = value => currentUnit === 'cm'
      ? String(Number((value * 2.54).toFixed(1)))
      : String(value);
    function updateTableUnits() {
      ui.querySelector('#hs-v3-col-chest').textContent = 'الصدر';
      ui.querySelector('#hs-v3-col-waist').textContent = 'الخصر';
      const measure = (min, max) => '<strong dir="rtl">' + min + (max ? '–' + max : '') + ' إنش</strong><span>' + Math.round(min * 2.54) + (max ? '–' + Math.round(max * 2.54) : '') + ' سم</span>';
      ui.querySelectorAll('.hs-v3-chest-cell').forEach(cell => { cell.innerHTML = measure(Number(cell.dataset.chest)); });
      ui.querySelectorAll('.hs-v3-waist-cell').forEach(cell => { cell.innerHTML = measure(Number(cell.dataset.waist)); });
    }
    updateTableUnits();
    uBtns.forEach(b => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        const nextUnit = b.dataset.unit;
        if (nextUnit !== currentUnit) {
          ['chest', 'waist'].forEach(name => {
            const input = ui.querySelector(`#hs-v3-${name}`);
            const value = Number(input.value);
            if (input.value !== '' && Number.isFinite(value) && value > 0) {
              input.value = nextUnit === 'cm'
                ? (value * 2.54).toFixed(1)
                : (value / 2.54).toFixed(1);
            }
          });
        }
        currentUnit = nextUnit;
        uBtns.forEach(x => x.classList.toggle('active', x.dataset.unit === currentUnit));
        const txt = currentUnit === 'inch' ? 'إنش' : 'سم';
        ui.querySelector('#hs-v3-lbl-chest').textContent = `الصدر (${txt})`;
        ui.querySelector('#hs-v3-lbl-waist').textContent = `الخصر (${txt})`;
        updateTableUnits();
      });
    });

    // تحديد المقاس وعرضه
    function setAndShowSize(size) {
      selectedSize = size;
      // تحديد السطر بالجدول
      ui.querySelectorAll('.sf-row-clickable').forEach(r => {
        if (r.dataset.size === size) r.classList.add('sf-row-active');
        else r.classList.remove('sf-row-active');
      });

      ui.querySelector('#hs-v3-out').textContent = size;
      ui.querySelector('#hs-v3-fit-txt').textContent = '✨ حسب قياسات حسينة';
      ui.querySelector('#hs-v3-result').style.display = 'block';
    }

    // النقر المباشر من جدول المقاسات
    ui.querySelectorAll('.sf-row-clickable').forEach(row => {
      row.addEventListener('click', () => {
        setAndShowSize(row.dataset.size);
      });
    });

    // زر الحساب الدقيق
    ui.querySelector('#hs-v3-btn-precise').addEventListener('click', (e) => {
      e.preventDefault();
      let c = parseFloat(ui.querySelector('#hs-v3-chest').value);
      let w = parseFloat(ui.querySelector('#hs-v3-waist').value);
      if (!Number.isFinite(c) || !Number.isFinite(w) || c <= 0 || w <= 0) {
        return alert('الرجاء إدخال قياسات صحيحة للصدر والخصر');
      }

      if (currentUnit === 'cm') {
        c = Math.round(c / 2.54 * 1000) / 1000;
        w = Math.round(w / 2.54 * 1000) / 1000;
      }
      if (c < SIZE_DATA[0].chest || w < SIZE_DATA[0].waist) {
        return alert('القياسات أقل من الجدول الحالي. تواصلي معنا للمساعدة في اختيار المقاس.');
      }
      if (c > SIZE_DATA[SIZE_DATA.length - 1].chest || w > SIZE_DATA[SIZE_DATA.length - 1].waist) {
        return alert('القياسات أعلى من الجدول الحالي. تواصلي معنا للمساعدة في اختيار المقاس.');
      }

      let cM = SIZE_DATA[SIZE_DATA.length - 1], wM = SIZE_DATA[SIZE_DATA.length - 1];
      for (let i = 0; i < SIZE_DATA.length; i++) { if (SIZE_DATA[i].chest >= c) { cM = SIZE_DATA[i]; break; } }
      for (let i = 0; i < SIZE_DATA.length; i++) { if (SIZE_DATA[i].waist >= w) { wM = SIZE_DATA[i]; break; } }

      const cIdx = SIZE_DATA.findIndex(s => s.size === cM.size);
      const wIdx = SIZE_DATA.findIndex(s => s.size === wM.size);

      setAndShowSize(SIZE_DATA[Math.max(cIdx, wIdx)].size);
    });

    // زر تطبيق المقاس على زد
    ui.querySelector('#hs-v3-apply-btn').addEventListener('click', (e) => {
      e.preventDefault();
      if (selectedSize) applyToZid(selectedSize);
    });
  }

  // 6. الحقن المباشر في الصفحة
  function initV3() {
    if (document.getElementById('hasina-sf-v3-box')) return;

    const target = document.getElementById('product-variants-options') || document.querySelector('.size-box');
    if (target) {
      injectStyles();
      const ui = createUI();
      target.parentNode.insertBefore(ui, target);
      attachEvents(ui);
      console.log('[SizeFinder V3] تم الحقن بالتصميم الأنيق القابل للطي!');
    }
  }

  initV3();
  let attempts = 0;
  const timer = setInterval(() => {
    initV3();
    attempts++;
    if (document.getElementById('hasina-sf-v3-box') || attempts >= 75) clearInterval(timer);
  }, 400);

})();
;

/* Original script block 3 */
(function () {
  'use strict';
  if (!/\/pages\/104521\/?$/.test(location.pathname)) return;

  function renderPolicy() {
    const source = document.querySelector('.blog-text');
    if (!source || source.dataset.hasinahAccordion === 'ready') return !!source;
    const nodes = Array.from(source.children);
    if (!nodes.some(node => node.textContent.trim() === 'سياسة الاستبدال والاسترجاع')) return false;

    const titles = [
      'الاستبدال', 'الاسترجاع', 'فساتين السهرة والتفصيل',
      'طلبات الأقساط', 'الضمان', 'مدة استرداد المبلغ',
      'إلغاء الطلب', 'العروض والمنتجات المخفضة',
      'الطلبات الدولية', 'تعدد المنتجات في طلب واحد'
    ];
    const sections = titles.map(title => ({
      title,
      index: nodes.findIndex(node => node.textContent.trim() === title)
    }));
    if (sections.some(section => section.index < 0)) return false;

    const wrapper = document.createElement('div');
    wrapper.className = 'hasinah-policy';
    wrapper.setAttribute('dir', 'rtl');
    wrapper.innerHTML = '<div class="hasinah-policy-hero"><span class="hasinah-policy-kicker">حسينة · خدمة العملاء</span><h2>سياسة الاستبدال والاسترجاع</h2><p>تعرفي على الشروط والمدد والرسوم بكل وضوح.</p></div><div class="hasinah-policy-note"><strong>خلال 24 ساعة</strong><span>من استلام الطلب لطلب الاستبدال أو الاسترجاع</span></div><div class="hasinah-policy-list"></div>';
    const list = wrapper.querySelector('.hasinah-policy-list');
    sections.forEach((section, position) => {
      const next = sections[position + 1]?.index ?? nodes.length;
      const details = document.createElement('details');
      details.className = 'hasinah-policy-item';
      const summary = document.createElement('summary');
      summary.textContent = section.title;
      const body = document.createElement('div');
      body.className = 'hasinah-policy-body';
      nodes.slice(section.index + 1, next).forEach(node => {
        if (node.textContent.trim() || node.querySelector('img,table,iframe')) body.appendChild(node);
      });
      details.append(summary, body);
      list.appendChild(details);
    });
    list.addEventListener('toggle', function (event) {
      const opened = event.target;
      if (opened.tagName !== 'DETAILS' || !opened.open) return;
      list.querySelectorAll('details').forEach(item => {
        if (item !== opened) item.open = false;
      });
    }, true);
    source.replaceChildren(wrapper);
    source.dataset.hasinahAccordion = 'ready';
    return true;
  }

  const style = document.createElement('style');
  style.id = 'hasinah-policy-accordion-style';
  style.textContent =     '.hasinah-policy{font-family:Almarai,Arial,sans-serif;max-width:920px;margin:0 auto 56px;color:#241b1f;line-height:1.9;text-align:right}' +
    '.hasinah-policy *{box-sizing:border-box}' +
    '.hasinah-policy-hero{padding:32px 36px;background:#faf6f7;border:1px solid #efe3e7;border-right:5px solid #5c0a1d;border-radius:16px;margin-bottom:18px}' +
    '.hasinah-policy-kicker{display:block;color:#8b4355;font-size:13px;font-weight:700;letter-spacing:.3px;margin-bottom:6px}' +
    '.hasinah-policy-hero h2{color:#5c0a1d;font-size:29px;line-height:1.4;font-weight:800;margin:0 0 7px}' +
    '.hasinah-policy-hero p{color:#6d6063;font-size:16px;margin:0}' +
    '.hasinah-policy-note{display:flex;align-items:center;gap:13px;padding:14px 20px;margin-bottom:24px;border-radius:11px;background:#f4edef;color:#5c0a1d;font-size:15px}' +
    '.hasinah-policy-note strong{font-weight:800;white-space:nowrap}' +
    '.hasinah-policy-list{display:grid;gap:11px}' +
    '.hasinah-policy-item{border:1px solid #eadfe2;border-radius:12px;background:#fff;overflow:hidden;box-shadow:0 2px 8px rgba(58,19,30,.035)}' +
    '.hasinah-policy-item[open]{border-color:#d9bec5;box-shadow:0 5px 18px rgba(92,10,29,.07)}' +
    '.hasinah-policy-item summary{display:flex;align-items:center;justify-content:space-between;cursor:pointer;list-style:none;padding:18px 22px;color:#321e24;font-size:18px;font-weight:800;line-height:1.5;gap:14px}' +
    '.hasinah-policy-item summary::-webkit-details-marker{display:none}' +
    '.hasinah-policy-item summary::after{content:"+";display:grid;place-items:center;flex:none;width:27px;height:27px;border-radius:50%;background:#f4edef;color:#5c0a1d;font-size:22px;line-height:1;font-weight:400}' +
    '.hasinah-policy-item[open] summary{color:#5c0a1d;background:#fbf8f9}' +
    '.hasinah-policy-item[open] summary::after{content:"−";background:#5c0a1d;color:#fff}' +
    '.hasinah-policy-body{padding:5px 23px 23px;border-top:1px solid #f0e7e9;color:#3d3336;font-size:15px}' +
    '.hasinah-policy-body p{margin:12px 0;line-height:1.9}' +
    '.hasinah-policy-body ul{margin:10px 0 0;padding:0 22px 0 0;list-style:disc}' +
    '.hasinah-policy-body li{margin:8px 0;line-height:1.9}' +
    '.hasinah-policy-body strong{color:#5c0a1d}' +
    '@media(max-width:600px){.hasinah-policy{margin-bottom:35px}.hasinah-policy-hero{padding:24px 21px}.hasinah-policy-hero h2{font-size:23px}.hasinah-policy-note{display:block;padding:13px 17px}.hasinah-policy-note strong{display:block}.hasinah-policy-item summary{font-size:16px;padding:16px 17px}.hasinah-policy-body{padding:5px 18px 20px;font-size:14px}}';
  document.head.appendChild(style);
  if (!renderPolicy()) {
    let tries = 0;
    const timer = setInterval(() => { if (renderPolicy() || ++tries >= 40) clearInterval(timer); }, 250);
  }
})();
;

/* Original script block 4 */
(function(){
'use strict';
function svg(paths){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+paths+'</svg>';}
var icons={document:svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 12h8M8 16h8"/>'),shield:svg('<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z"/><path d="m8 12 3 3 5-6"/>'),box:svg('<path d="m3 7 9-5 9 5-9 5zM3 7v10l9 5 4-2M12 12v10M7.5 4.5l9 5"/><path d="M21 13a5 5 0 1 0 1 6M21 10v4h-4"/>'),info:svg('<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>'),phone:svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.1 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>'),megaphone:svg('<path d="m3 10 14-5v14L3 14zM17 9h2a3 3 0 0 1 0 6h-2M6 15l1 7h4l-2-6M3 10v4"/>'),mail:svg('<rect x="2" y="4" width="20" height="16" rx="1"/><path d="m2 5 10 8L22 5"/>'),mobile:svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 18h14M12 20h.01"/>'),whatsapp:svg('<path d="M21 11.5a9 9 0 0 1-13.5 8L2 21l1.5-5.5A9 9 0 1 1 21 11.5Z"/><path d="M8 7c-2 3 3 8 6 8l2-2-3-1-1 1-3-3 1-1-1-2Z"/>')};
function init(){
var footer=document.querySelector('footer .tp-footer-top>.container');
if(!footer||footer.querySelector('.hasinah-mobile-footer'))return !!footer;
var row=footer.querySelector('.row');if(!row)return false;
var links=Array.from(row.querySelectorAll('a'));
function findLink(test){return links.find(function(a){return test.test(a.textContent);});}
var terms=findLink(/الشروط/),privacy=findLink(/الخصوصية/),returns=findLink(/الإستبدال|الاستبدال/),marketing=findLink(/تسويق/);
var phone=row.querySelector('a[href^="tel:"]'),email=row.querySelector('a[href^="mailto:"]'),logo=row.querySelector('.tp-footer-logo a'),desc=row.querySelector('.tp-footer-desc');
if(!terms||!privacy||!returns||!marketing||!phone||!logo||!desc)return false;
var root=document.createElement('div');root.className='hasinah-mobile-footer';
var brand=document.createElement('div');brand.className='hmf-brand';brand.id='hasinah-mobile-footer-about';
var logoCopy=logo.cloneNode(true);logoCopy.className='hmf-logo';brand.appendChild(logoCopy);
var description=document.createElement('p');description.className='hmf-description';description.textContent=desc.textContent;brand.appendChild(description);root.appendChild(brand);
function group(title,items){var heading=document.createElement('h4');heading.className='hmf-title';heading.textContent=title;root.appendChild(heading);var grid=document.createElement('div');grid.className='hmf-grid';if(items.length===2)grid.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';items.forEach(function(item){var a=document.createElement('a');a.className='hmf-card';a.href=item.href;a.innerHTML=icons[item.icon];var label=document.createElement('span');label.textContent=item.label;a.appendChild(label);grid.appendChild(a);});root.appendChild(grid);}
group('روابط مهمة',[{href:terms.getAttribute('href'),label:'سياسة الاستخدام',icon:'document'},{href:privacy.getAttribute('href'),label:'سياسة الأمان والخصوصية',icon:'shield'},{href:returns.getAttribute('href'),label:'سياسة الاستبدال والاسترجاع',icon:'box'}]);
group('روابط المساعدة',[{href:'/pages/124557',label:'آراء عملائنا',icon:'info'},{href:'/pages/127230',label:'طلب استبدال أو استرجاع',icon:'box'},{href:marketing.getAttribute('href'),label:'تقديم تسويق',icon:'megaphone'}]);
var socials=document.createElement('div');socials.className='hmf-socials';
['TikTok','Snapchat','Instagram'].forEach(function(name){var a=row.querySelector('a[aria-label="'+name+'"]');if(a)socials.appendChild(a.cloneNode(true));});
function social(href,label,icon){var a=document.createElement('a');a.href=href;a.setAttribute('aria-label',label);a.innerHTML=icons[icon];socials.appendChild(a);}
social('https://wa.me/'+phone.getAttribute('href').replace(/[^0-9]/g,''),'WhatsApp','whatsapp');social(phone.getAttribute('href'),'اتصال','mobile');if(email)social(email.getAttribute('href'),'البريد الإلكتروني','mail');root.appendChild(socials);footer.insertBefore(root,row);return true;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
var count=0,timer=setInterval(function(){if(init()||++count>=30)clearInterval(timer);},400);
})();
;

/* Original script block 5 */
(function(){function update(){var map={TikTok:'fa-brands fa-tiktok',Snapchat:'fa-brands fa-snapchat-ghost',Instagram:'fa-brands fa-instagram',WhatsApp:'fa-brands fa-whatsapp','اتصال':'fa-solid fa-mobile-screen-button','البريد الإلكتروني':'fa-solid fa-envelope'};document.querySelectorAll('.hmf-socials a,footer .tp-footer-social a').forEach(function(a){var cls=map[a.getAttribute('aria-label')];if(!cls||a.getAttribute('data-hasinah-brand-icon')==='ready')return;var i=document.createElement('i');i.className=cls;i.setAttribute('aria-hidden','true');a.replaceChildren(i);a.setAttribute('data-hasinah-brand-icon','ready');});return !!document.querySelector('.hmf-socials');}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();var n=0,t=setInterval(function(){if(update()||++n>=30)clearInterval(t);},400);})();
;

/* Original script block 6 */
(function(){
'use strict';
var path;try{path=decodeURIComponent(location.pathname).replace(/\/+$/,'');}catch(e){return;}
if(!/(?:\/pages\/(?:terms-and-conditions|115716|104519|سياسة-الاستخدام-والخصوصية)|\/blogs\/سياسة-الاستخدام-والخصوصية)$/.test(path))return;
function text(n){return(n.textContent||'').replace(/\s+/g,' ').trim();}
function init(){
var source=document.querySelector('.blog-text');if(!source)return false;
if(path.endsWith('/سياسة-الاستخدام-والخصوصية'))source.setAttribute('data-hasinah-page','privacy');
if(source.querySelector('.hasinah-policy-layout'))return true;
if(!source.querySelector('h2,h3'))return false;
var blocks=[];
function collect(node){
if(node.nodeType===3){if(text(node))blocks.push(node.cloneNode(true));return;}
if(node.nodeType!==1||node.tagName==='HR')return;
if(/^(H[1-6]|UL|OL|TABLE|BLOCKQUOTE)$/.test(node.tagName)){blocks.push(node.cloneNode(true));return;}
if(node.querySelector('h1,h2,h3,h4,h5,h6')||((node.tagName==='DIV'||node.tagName==='SECTION')&&Array.from(node.children).some(function(e){return /^(DIV|P|UL|OL|TABLE|SECTION)$/.test(e.tagName);})))Array.from(node.childNodes).forEach(collect);
else if(text(node)||node.querySelector('img,video,iframe'))blocks.push(node.cloneNode(true));
}
Array.from(source.childNodes).forEach(collect);
var root=document.createElement('div');root.className='hasinah-policy-layout';var intro=document.createElement('div');intro.className='hasinah-policy-intro';root.appendChild(intro);var current=intro;var count=0;
function section(title){var detail=document.createElement('details');var summary=document.createElement('summary');summary.textContent=title;detail.appendChild(summary);var body=document.createElement('div');body.className='hasinah-policy-content';detail.appendChild(body);root.appendChild(detail);current=body;count++;}
blocks.forEach(function(node){
if(node.nodeType===1&&/^H[2-6]$/.test(node.tagName)){section(text(node));return;}
if(node.nodeType===1&&node.tagName==='P'){
var strong=node.firstElementChild;
if(strong&&strong.tagName==='STRONG'&&/^(مقدمة اتفاقية الاستخدام|تنويه:)$/u.test(text(strong))){section(text(strong));strong.remove();if(node.firstElementChild&&node.firstElementChild.tagName==='BR')node.firstElementChild.remove();if(text(node))current.appendChild(node);return;}
}
current.appendChild(node);
});
if(!count)return false;
source.replaceChildren(root);source.setAttribute('data-hasinah-policy-layout','ready');return true;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();var n=0,t=setInterval(function(){if(init()||++n>=30)clearInterval(t);},400);
})();
;

/* Original script block 7 */
(function(){function init(){if(!/\/pages\/(124557|اراء-العملاء)$/.test(decodeURIComponent(location.pathname)))return;var root=document.querySelector(".blog-text");if(!root||root.classList.contains("hmr-page"))return;root.classList.add("hmr-page");var photos=Array.from(root.querySelectorAll("a:has(img)")),frames=Array.from(root.querySelectorAll("iframe")),headings=root.querySelectorAll("h3");var gallery=document.createElement("div");gallery.className="hmr-gallery";photos.forEach(function(a){a.querySelector("img").loading="lazy";gallery.appendChild(a)});var videos=document.createElement("div");videos.className="hmr-videos";frames.forEach(function(f){f.loading="lazy";videos.appendChild(f)});var photoTitle=headings[1],videoTitle=headings[0];var hint=photoTitle.nextElementSibling;root.appendChild(photoTitle);if(hint)root.appendChild(hint);root.appendChild(gallery);root.appendChild(videoTitle);root.appendChild(videos);var dialog=document.createElement("dialog");dialog.className="hmr-lightbox";dialog.innerHTML="<button type=button aria-label=إغلاق>×</button><img alt=صورة_من_عميلات_حسينة>";document.body.appendChild(dialog);dialog.querySelector("button").onclick=function(){dialog.close()};dialog.onclick=function(e){if(e.target===dialog)dialog.close()};photos.forEach(function(a){a.onclick=function(e){e.preventDefault();dialog.querySelector("img").src=a.querySelector("img").src;dialog.showModal()}})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})();
;

/* Return policy sections: content stays readable if JavaScript is unavailable. */
(function () {
  function initHasinahReturns() {
    var page = document.querySelector('.hasinah-returns-page');
    if (!page || page.classList.contains('is-ready')) return;
    var sections = page.querySelectorAll('.hasinah-returns-section');
    if (!sections.length) return;
    sections.forEach(function (section, index) {
      var trigger = section.querySelector('.hasinah-returns-trigger');
      var body = section.querySelector('.hasinah-returns-body');
      if (!trigger || !body) return;
      body.id = body.id || 'hasinah-returns-body-' + index;
      trigger.setAttribute('aria-controls', body.id);
      trigger.setAttribute('aria-expanded', 'false');
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        var open = section.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(open));
      });
    });
    page.classList.add('is-ready');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHasinahReturns);
  } else {
    initHasinahReturns();
  }
})();

/* Rebuild the return page layout after Zid removes unsupported wrappers. */
(function () {
  function buildHasinahReturns() {
    if (document.querySelector('.hasinah-returns-page')) return;
    var content = document.querySelector('main .blog-text');
    if (!content) return;
    var bodies = Array.prototype.slice.call(content.querySelectorAll(':scope > .hasinah-returns-body'));
    if (bodies.length < 1) return;
    var pairs = bodies.map(function (body) {
      var toggle = body.previousSibling;
      var title = toggle && toggle.previousSibling;
      return { body: body, toggle: toggle, title: title };
    });
    if (pairs.some(function (pair) {
      return !pair.toggle || pair.toggle.nodeType !== 1 || !pair.toggle.classList.contains('hasinah-returns-toggle') || !pair.title || pair.title.nodeType !== 3;
    })) return;
    var title = content.querySelector(':scope > h1');
    var intro = title && title.nextElementSibling;
    if (!title || !intro || intro.tagName !== 'P') return;
    var page = document.createElement('div');
    page.className = 'hasinah-returns-page';
    page.dir = 'rtl';
    content.insertBefore(page, title);
    var header = document.createElement('div');
    header.className = 'hasinah-returns-header';
    header.appendChild(title);
    header.appendChild(intro);
    page.appendChild(header);
    pairs.forEach(function (pair, index) {
      var section = document.createElement('div');
      section.className = 'hasinah-returns-section';
      section.id = 'hasinah-returns-' + index;
      content.insertBefore(section, pair.title);
      var heading = document.createElement('h3');
      heading.className = 'hasinah-returns-heading';
      var trigger = document.createElement('a');
      trigger.className = 'hasinah-returns-trigger';
      trigger.href = '#' + section.id;
      trigger.setAttribute('aria-controls', 'hasinah-returns-body-' + index);
      trigger.setAttribute('aria-expanded', 'false');
      pair.body.id = 'hasinah-returns-body-' + index;
      trigger.appendChild(pair.title);
      trigger.appendChild(pair.toggle);
      heading.appendChild(trigger);
      section.appendChild(heading);
      section.appendChild(pair.body);
      page.appendChild(section);
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        var open = section.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(open));
      });
    });
    page.classList.add('is-ready');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildHasinahReturns);
  } else {
    buildHasinahReturns();
  }
})();

/* Zid page editor flattens HTML; restore structure from its saved headings. */
(function () {
  function arrangeHasinahReturns() {
    if (document.querySelector('.hasinah-returns-page')) return;
    if (decodeURIComponent(location.pathname).indexOf('إرجاع-واستبدال-الطلبات') === -1) return;
    var content = document.querySelector('main .blog-text');
    if (!content) return;
    var headings = Array.prototype.slice.call(content.querySelectorAll(':scope > h3')).filter(function (heading) {
      return !!heading.querySelector('a[href^="#hasinah-returns-"]');
    });
    var title = content.querySelector(':scope > h1');
    if (!title || !headings.length) return;
    var intro = title.nextElementSibling;
    var page = document.createElement('div');
    page.className = 'hasinah-returns-page';
    page.dir = 'rtl';
    content.insertBefore(page, title);
    var header = document.createElement('div');
    header.className = 'hasinah-returns-header';
    header.appendChild(title);
    if (intro && intro.tagName === 'P') header.appendChild(intro);
    page.appendChild(header);
    headings.forEach(function (heading, index) {
      var nextHeading = headings[index + 1] || null;
      var section = document.createElement('div');
      section.className = 'hasinah-returns-section';
      section.id = 'hasinah-returns-' + index;
      content.insertBefore(section, heading);
      var trigger = heading.querySelector('a');
      heading.className = 'hasinah-returns-heading';
      trigger.className = 'hasinah-returns-trigger';
      trigger.href = '#' + section.id;
      trigger.removeAttribute('target');
      trigger.setAttribute('aria-controls', 'hasinah-returns-body-' + index);
      trigger.setAttribute('aria-expanded', 'false');
      var label = trigger.lastChild;
      if (label && label.nodeType === 3 && label.textContent.endsWith('＋')) {
        label.textContent = label.textContent.slice(0, -1);
        var plus = document.createElement('span');
        plus.className = 'hasinah-returns-toggle';
        plus.setAttribute('aria-hidden', 'true');
        plus.textContent = '＋';
        trigger.appendChild(plus);
      }
      section.appendChild(heading);
      var body = document.createElement('div');
      body.className = 'hasinah-returns-body';
      body.id = 'hasinah-returns-body-' + index;
      section.appendChild(body);
      var node = section.nextSibling;
      while (node && node !== nextHeading) {
        var following = node.nextSibling;
        if ((node.nodeType === 3 && !node.textContent.trim()) || (node.nodeType === 1 && node.tagName === 'P' && !node.textContent.trim())) node.remove();
        else body.appendChild(node);
        node = following;
      }
      page.appendChild(section);
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        var open = section.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(open));
      });
    });
    Array.prototype.slice.call(content.querySelectorAll(':scope > p')).forEach(function (p) { if (!p.textContent.trim()) p.remove(); });
    page.classList.add('is-ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrangeHasinahReturns);
  else arrangeHasinahReturns();
})();

/* Hasinah: fix product-card gallery flicker + duplicate image (Shofy product-card-options.js)
 *
 * The theme's updateProductCardVariantDisplay() calls applyProductCardGallery(), which
 * destroys the card Swiper and rebuilds every slide with innerHTML -> blank gap on mobile.
 * For some variants it also uses the raw "full_size" image (up to ~2MB), whose URL differs
 * from the resized URL already in the card, so the same picture is added twice.
 *
 * This wrapper:
 *  1) swaps raw full_size URLs for the resized "large" URL (same one the card already uses);
 *  2) if the variant's image is already in the card, updates the price only and slides to
 *     that image instead of rebuilding the gallery;
 *  3) if the variant has no image of its own, updates the price only (no rebuild);
 *  4) if the variant image is new, keeps the current photo visible, downloads the new one
 *     first, and only then lets the theme rebuild (then removes any repeated slide).
 */
(function () {
  "use strict";

  var FILE_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]+/i;

  function fileKey(url) {
    var m = String(url || "").match(FILE_RE);
    return m ? m[0].toLowerCase() : "";
  }

  function isRawMediaUrl(url) {
    return /^https?:\/\/media\.zid\.store\//i.test(String(url || ""));
  }

  function fixImageObject(im) {
    if (!im || !isRawMediaUrl(im.full_size)) return im;
    var better = im.large || im.medium || im.small;
    if (!better || isRawMediaUrl(better)) return im;
    var copy = {};
    for (var k in im) if (Object.prototype.hasOwnProperty.call(im, k)) copy[k] = im[k];
    copy.full_size = better;
    return copy;
  }

  function fixImageHolder(holder) {
    if (!holder || !holder.image) return holder;
    var fixed = fixImageObject(holder.image);
    if (fixed === holder.image) return holder;
    var copy = {};
    for (var k in holder) if (Object.prototype.hasOwnProperty.call(holder, k)) copy[k] = holder[k];
    copy.image = fixed;
    return copy;
  }

  function fixVariant(v) {
    if (!v) return v;
    var copy = {};
    for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) copy[k] = v[k];
    copy.main_image = fixImageHolder(v.main_image);
    if (v.images && v.images.length) copy.images = v.images.map(fixImageHolder);
    return copy;
  }

  function variantFirstKey(v) {
    if (v && v.main_image && v.main_image.image) {
      var im = v.main_image.image;
      var k = fileKey(im.full_size || im.large || im.medium || im.small || im.thumbnail);
      if (k) return k;
    }
    if (v && v.images && v.images.length && v.images[0].image) {
      var im2 = v.images[0].image;
      return fileKey(im2.full_size || im2.large || im2.medium || im2.small || im2.thumbnail);
    }
    return "";
  }

  function variantFirstUrl(v) {
    var holder = (v && v.main_image) || (v && v.images && v.images[0]);
    var im = holder && holder.image;
    return im ? im.full_size || im.large || im.medium || im.small || im.thumbnail || "" : "";
  }

  function preload(url) {
    return new Promise(function (resolve) {
      if (!url) return resolve();
      var img = new Image();
      var done = function () {
        if (img.decode) img.decode().then(resolve, resolve);
        else resolve();
      };
      img.onload = done;
      img.onerror = function () { resolve(); };
      setTimeout(resolve, 8000); // never block forever
      img.src = url;
    });
  }

  function cardSwiperEl(box) {
    return box.querySelector(".tp-image-product .product-card-images-swiper");
  }

  function cardImages(box) {
    var swiperEl = cardSwiperEl(box);
    if (swiperEl) return Array.prototype.slice.call(swiperEl.querySelectorAll(".swiper-slide img"));
    return Array.prototype.slice.call(
      box.querySelectorAll(".tp-image-product .box-img-product.img-1 img")
    );
  }

  function imgUrl(img) {
    return img.getAttribute("src") || img.currentSrc || img.src || "";
  }

  function slideTo(box, index) {
    var swiperEl = cardSwiperEl(box);
    var sw = swiperEl && swiperEl.swiper;
    if (!sw) return;
    try {
      if (sw.params && sw.params.loop && typeof sw.slideToLoop === "function") sw.slideToLoop(index, 300);
      else sw.slideTo(index, 300);
    } catch (e) {}
  }

  function removeDuplicateSlides(box) {
    var swiperEl = cardSwiperEl(box);
    if (!swiperEl) return;
    var seen = {};
    var removed = false;
    swiperEl.querySelectorAll(".swiper-wrapper > .swiper-slide:not(.swiper-slide-duplicate)").forEach(function (slide) {
      var img = slide.querySelector("img");
      var key = img ? fileKey(imgUrl(img)) : "";
      if (!key) return;
      if (seen[key]) {
        slide.parentNode.removeChild(slide);
        removed = true;
      } else {
        seen[key] = true;
      }
    });
    if (removed && swiperEl.swiper) {
      try { swiperEl.swiper.update(); } catch (e) {}
    }
  }

  function wrap(original) {
    var patched = function (productBox, variant, product) {
      if (!productBox || !variant || !product) return original.apply(this, arguments);

      var v = fixVariant(variant);
      var key = variantFirstKey(v);

      // Any newer selection cancels a pending gallery swap from an older one.
      productBox.__hasinahGalleryToken = null;

      // Variant has no image of its own: price only, keep the current gallery.
      if (!key) return original.call(this, productBox, v, null);

      // Variant image already in the card: price only, then move to that slide.
      var imgs = cardImages(productBox);
      for (var i = 0; i < imgs.length; i++) {
        if (fileKey(imgUrl(imgs[i])) === key) {
          var r = original.call(this, productBox, v, null);
          if (i > 0) slideTo(productBox, i);
          return r;
        }
      }

      // New image: update the price now, keep the current photo on screen, download the new
      // photo first and only then let the theme rebuild the gallery (no blank gap).
      var self = this;
      var token = {};
      productBox.__hasinahGalleryToken = token;
      var result = original.call(self, productBox, v, null);
      preload(variantFirstUrl(v)).then(function () {
        if (productBox.__hasinahGalleryToken !== token) return; // another option was picked meanwhile
        original.call(self, productBox, v, product);
        removeDuplicateSlides(productBox);
      });
      return result;
    };
    patched.__hasinahPatched = true;
    return patched;
  }

  var NAME = "updateProductCardVariantDisplay";
  var current = window[NAME];

  if (typeof current === "function") {
    if (!current.__hasinahPatched) window[NAME] = wrap(current);
  } else {
    // Theme script not loaded yet: patch it the moment the theme defines it.
    var stored = current;
    try {
      Object.defineProperty(window, NAME, {
        configurable: true,
        enumerable: true,
        get: function () { return stored; },
        set: function (fn) {
          stored = typeof fn === "function" && !fn.__hasinahPatched ? wrap(fn) : fn;
        }
      });
    } catch (e) {}
  }
})();
