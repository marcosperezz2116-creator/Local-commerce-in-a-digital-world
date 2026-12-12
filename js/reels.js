/* ==========================================================================
   Barrio — Clean 15s Unedited Visual Discovery Reels Module
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.ReelsModule = (function () {
  var currentIndex = 0;
  var elapsed = 0;
  var isPaused = false;
  var showCC = true;
  var timerId = null;

  var SVG_HEART = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  var SVG_TAG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';
  var SVG_QR = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>';
  var SVG_PAUSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  var SVG_CLOSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  function init() {
    document.getElementById('btn-toggle-cc').addEventListener('click', function () {
      showCC = !showCC;
      this.classList.toggle('active', showCC);
      updateSubtitleVisibility();
    });

    document.getElementById('btn-reel-prev').addEventListener('click', function () {
      scrollToIndex(Math.max(0, currentIndex - 1));
    });

    document.getElementById('btn-reel-next').addEventListener('click', function () {
      var total = window.BarrioApp.DATA.shops.length;
      scrollToIndex(Math.min(total - 1, currentIndex + 1));
    });

    var feed = document.getElementById('reels-feed');
    feed.addEventListener('scroll', onFeedScroll, { passive: true });
  }

  function render() {
    var app = window.BarrioApp;
    var feed = document.getElementById('reels-feed');
    var savedIds = app.state.savedIds;

    feed.innerHTML = app.DATA.shops.map(function (shop, idx) {
      var isSaved = savedIds.indexOf(shop.id) !== -1;
      var crowdLabel = shop.crowd.charAt(0).toUpperCase() + shop.crowd.slice(1);
      var firstCaption = shop.reel.captions[0] ? shop.reel.captions[0].text : '';

      return (
        '<article class="reel-slide ' + (idx === currentIndex ? 'playing' : '') + '" data-index="' + idx + '" data-shop-id="' + shop.id + '">' +
          '<img class="reel-media" src="' + shop.image + '" alt="' + shop.name + ' reel preview" />' +
          '<div class="reel-gradient"></div>' +
          '<div class="reel-progress-track"><div class="reel-progress-fill" id="reel-progress-' + idx + '"></div></div>' +
          '<div class="reel-tap-area" data-index="' + idx + '"><div class="reel-pause-badge">' + SVG_PAUSE + '</div></div>' +

          '<div class="reel-side-rail">' +
            '<button type="button" class="reel-rail-btn ' + (isSaved ? 'saved' : '') + '" data-action="save" data-shop-id="' + shop.id + '">' +
              '<span class="rail-circle">' + SVG_HEART + '</span>' +
              '<span>' + (shop.reel.likes + (isSaved ? 1 : 0)) + '</span>' +
            '</button>' +
            '<button type="button" class="reel-rail-btn" data-action="prices" data-shop-id="' + shop.id + '">' +
              '<span class="rail-circle">' + SVG_TAG + '</span>' +
              '<span>Prices</span>' +
            '</button>' +
            '<button type="button" class="reel-rail-btn" data-action="qr" data-shop-id="' + shop.id + '">' +
              '<span class="rail-circle">' + SVG_QR + '</span>' +
              '<span>QR</span>' +
            '</button>' +
          '</div>' +

          '<div class="reel-bottom-info">' +
            '<div class="reel-subtitle-box" id="reel-cc-' + idx + '">' + firstCaption + '</div>' +
            '<h3 class="reel-shop-title">' + shop.name + '</h3>' +
            '<div class="reel-meta-line">' +
              '<span>' + shop.priceBracket + ' (' + shop.avgSpend + ')</span>' +
              '<span>·</span>' +
              '<span>' + crowdLabel + '</span>' +
              '<span>·</span>' +
              '<span>' + shop.walkTime + '</span>' +
            '</div>' +
            '<button type="button" class="reel-open-btn" data-action="profile" data-shop-id="' + shop.id + '">View shop &amp; prices</button>' +
          '</div>' +

          '<div class="reel-price-drawer hidden" id="reel-price-drawer-' + shop.id + '">' +
            '<h4>' +
              '<span>Upfront Prices · ' + shop.name + '</span>' +
              '<button type="button" data-action="close-prices" data-shop-id="' + shop.id + '" style="display:inline-flex;">' + SVG_CLOSE + '</button>' +
            '</h4>' +
            shop.featuredProducts.slice(0, 3).map(function (p) {
              return '<div class="price-peek-item"><span>' + p.name + '</span><strong>' + p.price + '</strong></div>';
            }).join('') +
            (shop.studentDiscount ? '<div style="margin-top:8px;font-size:11.5px;font-weight:600;color:#1F9D68;">' + shop.studentDiscount + '</div>' : '') +
          '</div>' +
        '</article>'
      );
    }).join('');

    bindSlideEvents();
    updateSubtitleVisibility();
  }

  function bindSlideEvents() {
    var feed = document.getElementById('reels-feed');

    feed.querySelectorAll('.reel-tap-area').forEach(function (area) {
      area.addEventListener('click', function () {
        isPaused = !isPaused;
        var slide = area.closest('.reel-slide');
        slide.classList.toggle('paused', isPaused);
        slide.classList.toggle('playing', !isPaused);
      });
    });

    feed.querySelectorAll('[data-action="save"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.BarrioApp.toggleSave(btn.getAttribute('data-shop-id'));
        render();
        scrollToIndex(currentIndex, true);
      });
    });

    feed.querySelectorAll('[data-action="qr"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.BarrioApp.openQrModal(btn.getAttribute('data-shop-id'));
      });
    });

    feed.querySelectorAll('[data-action="profile"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.BarrioApp.openShop(btn.getAttribute('data-shop-id'));
      });
    });

    feed.querySelectorAll('[data-action="prices"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById('reel-price-drawer-' + btn.getAttribute('data-shop-id')).classList.remove('hidden');
      });
    });

    feed.querySelectorAll('[data-action="close-prices"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById('reel-price-drawer-' + btn.getAttribute('data-shop-id')).classList.add('hidden');
      });
    });
  }

  function updateSubtitleVisibility() {
    document.querySelectorAll('.reel-subtitle-box').forEach(function (el) {
      el.classList.toggle('hidden', !showCC);
    });
  }

  function onFeedScroll() {
    var feed = document.getElementById('reels-feed');
    if (!feed.clientHeight) return;
    var newIdx = Math.round(feed.scrollTop / feed.clientHeight);
    if (newIdx !== currentIndex && newIdx >= 0 && newIdx < window.BarrioApp.DATA.shops.length) {
      currentIndex = newIdx;
      elapsed = 0;
      isPaused = false;
      syncActiveSlideClass();
    }
  }

  function syncActiveSlideClass() {
    document.querySelectorAll('.reel-slide').forEach(function (slide, idx) {
      slide.classList.toggle('playing', idx === currentIndex && !isPaused);
      slide.classList.remove('paused');
    });
  }

  function scrollToIndex(idx, instant) {
    var feed = document.getElementById('reels-feed');
    currentIndex = idx;
    elapsed = 0;
    isPaused = false;
    if (feed) {
      feed.scrollTo({
        top: idx * feed.clientHeight,
        behavior: instant ? 'auto' : 'smooth'
      });
    }
    syncActiveSlideClass();
  }

  function jumpToShop(shopId) {
    var idx = window.BarrioApp.DATA.shops.findIndex(function (s) { return s.id === shopId; });
    if (idx === -1) idx = 0;
    window.BarrioApp.switchTab('reels');
    setTimeout(function () { scrollToIndex(idx, true); }, 30);
  }

  function startTicker() {
    stopTicker();
    timerId = setInterval(function () {
      if (window.BarrioApp.state.tab !== 'reels' || isPaused) return;
      var shop = window.BarrioApp.DATA.shops[currentIndex];
      if (!shop) return;

      elapsed += 0.25;
      var dur = shop.reel.duration || 15;
      if (elapsed >= dur) elapsed = 0;

      var bar = document.getElementById('reel-progress-' + currentIndex);
      if (bar) bar.style.width = Math.min(100, (elapsed / dur) * 100) + '%';

      var ccEl = document.getElementById('reel-cc-' + currentIndex);
      if (ccEl && shop.reel.captions) {
        var activeCap = shop.reel.captions[0];
        for (var i = 0; i < shop.reel.captions.length; i++) {
          if (elapsed >= shop.reel.captions[i].t) activeCap = shop.reel.captions[i];
        }
        if (activeCap) ccEl.textContent = activeCap.text;
      }
    }, 250);
  }

  function stopTicker() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  return {
    init: init,
    render: render,
    jumpToShop: jumpToShop,
    resumeCurrent: startTicker,
    pauseAll: stopTicker
  };
})();
