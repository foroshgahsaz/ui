/* global $ */
(function () {
  'use strict';

  /** عرضی که از آن به بعد دوصفحه‌ای نمایش داده می‌شود (مطابق مستندات turn.js) */
  var MOBILE_MAX = 767;
  /** نسبت ارتفاع به عرض در حالت تک‌صفحه (برگرفته از دمو magazine_single) */
  var SINGLE_RATIO = 752 / 576;
  /** حداکثر عرض کتاب در دسکتاپ */
  var DESKTOP_MAX_WIDTH = 1152;

  var CONTENT_PAGES = 16;
  var $catalog = $('#catalog');
  var $current = $('#page-current');
  var $total = $('#page-total');
  var $prev = $('#btn-prev');
  var $next = $('#btn-next');
  var $hint = $('#layout-hint');

  var lastMode = null;
  var catalogReady = false;

  function isCatalogReady() {
    var d = $catalog.data();
    return catalogReady && !!(d && d.totalPages);
  }

  function isMobileLayout() {
    return window.innerWidth <= MOBILE_MAX;
  }

  function catalogSize() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var mobile = isMobileLayout();
    var paddingX = mobile ? 24 : 48;
    var chrome = 88;
    var availW = vw - paddingX;
    var availH = vh - chrome;

    var width;
    var height;

    if (mobile) {
      width = Math.min(availW, 520);
      height = Math.min(Math.round(width * SINGLE_RATIO), availH);
      if (height < width) {
        height = availH;
        width = Math.round(height / SINGLE_RATIO);
      }
    } else {
      width = Math.min(availW, DESKTOP_MAX_WIDTH);
      height = Math.min(Math.round((width / 2) * SINGLE_RATIO), availH);
      if (height < 200) {
        height = Math.max(availH, 320);
        width = Math.min(DESKTOP_MAX_WIDTH, Math.round((height / SINGLE_RATIO) * 2));
      }
    }

    return {
      width: Math.max(280, Math.floor(width)),
      height: Math.max(360, Math.floor(height)),
      mobile: mobile
    };
  }

  function toPersianDigits(n) {
    return String(n).replace(/\d/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'[d];
    });
  }

  function logicalPageFromTurn(turnPage) {
    var mobile = isMobileLayout();
    if (mobile) {
      return Math.min(Math.max(turnPage, 1), CONTENT_PAGES);
    }
    var mapped = Math.ceil(turnPage / 2);
    return Math.min(Math.max(mapped, 1), CONTENT_PAGES);
  }

  function updateToolbar(turnPage) {
    var logical = logicalPageFromTurn(turnPage);
    $current.text(toPersianDigits(logical));
    $total.text(toPersianDigits(CONTENT_PAGES));

    var totalTurn = isCatalogReady() ? $catalog.turn('pages') : $catalog.children().length;
    $prev.prop('disabled', turnPage <= 1);
    $next.prop('disabled', turnPage >= totalTurn);
  }

  function updateHint(mobile) {
    $hint.removeAttr('hidden');
    $hint.text(
      mobile
        ? 'حالت موبایل: یک صفحه — با لمس گوشه یا کشیدن ورق بزنید'
        : 'حالت دسکتاپ: دو صفحه — مانند کاتالوگ باز'
    );
  }

  function applyLayout(keepPage) {
    var dims = catalogSize();
    var display = dims.mobile ? 'single' : 'double';
    var pageBefore = keepPage && isCatalogReady() ? $catalog.turn('page') : 1;

    if (!isCatalogReady()) {
      $catalog.turn({
        width: dims.width,
        height: dims.height,
        display: display,
        acceleration: true,
        gradients: !$.isTouch,
        elevation: 50,
        autoCenter: true,
        when: {
          turned: function (_e, page) {
            updateToolbar(page);
          }
        }
      });
      catalogReady = true;
    } else {
      var displayChanged = lastMode !== display;
      if (displayChanged) {
        $catalog.turn('stop');
        $catalog.turn('display', display);
      }
      $catalog.turn('size', dims.width, dims.height);
      $catalog.turn('resize');
      $catalog.turn('update');
      if (keepPage) {
        var maxPage = $catalog.turn('pages');
        pageBefore = Math.max(1, Math.min(pageBefore, maxPage));
        $catalog.turn('page', pageBefore);
      }
    }

    lastMode = display;
    updateHint(dims.mobile);
    updateToolbar($catalog.turn('page'));
  }

  var resizeTimer;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      applyLayout(true);
    }, 120);
  }

  $prev.on('click', function () {
    $catalog.turn('previous');
  });

  $next.on('click', function () {
    $catalog.turn('next');
  });

  $(window).on('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.keyCode === 37) {
      $catalog.turn('previous');
    } else if (e.key === 'ArrowRight' || e.keyCode === 39) {
      $catalog.turn('next');
    }
  });

  $(window).on('resize orientationchange', onResize);

  $(function () {
    applyLayout(false);
  });
})();