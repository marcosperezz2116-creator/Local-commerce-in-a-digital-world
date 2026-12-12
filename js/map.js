/* ==========================================================================
   Barrio — Full-Bleed Explore Map & Airbnb-Style List Module
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.MapModule = (function () {
  var panX = 0;
  var panY = 0;
  var isDragging = false;
  var startX = 0;
  var startY = 0;

  var SVG_CLOSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  var SVG_LIST = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>';
  var SVG_MAP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/></svg>';
  var SVG_PLAY = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';

  function init() {
    var searchInput = document.getElementById('shop-search');
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        window.BarrioApp.state.search = e.target.value.trim().toLowerCase();
        render();
      });
    }

    var zoneBtn = document.getElementById('btn-zone-toggle');
    var popover = document.getElementById('zone-popover');
    zoneBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = popover.classList.toggle('hidden');
      zoneBtn.setAttribute('aria-expanded', String(!open));
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#zone-popover') && !e.target.closest('#btn-zone-toggle')) {
        popover.classList.add('hidden');
        zoneBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.getElementById('btn-view-toggle').addEventListener('click', function () {
      var st = window.BarrioApp.state;
      st.viewMode = st.viewMode === 'map' ? 'list' : 'map';
      st.selectedShopId = null;
      render();
    });

    document.getElementById('btn-clear-route').addEventListener('click', function () {
      window.BarrioApp.clearActiveRoute();
    });

    document.getElementById('btn-recenter').addEventListener('click', function () {
      resetTransform();
      window.BarrioApp.state.selectedShopId = null;
      render();
    });

    setupPan();
  }

  function resetTransform() {
    panX = 0;
    panY = 0;
    applyTransform();
  }

  function applyTransform() {
    var world = document.getElementById('map-world');
    if (world) {
      world.style.transform = 'translate(' + panX + 'px, ' + panY + 'px)';
    }
  }

  function setupPan() {
    var container = document.getElementById('map-container');
    if (!container) return;

    container.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.indie-pin') || e.target.closest('.map-preview-sheet') || e.target.closest('.map-recenter-btn')) return;
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
    });
    window.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      panX = Math.max(-70, Math.min(70, e.clientX - startX));
      panY = Math.max(-70, Math.min(70, e.clientY - startY));
      applyTransform();
    });
    window.addEventListener('pointerup', function () {
      isDragging = false;
    });

    container.addEventListener('click', function (e) {
      if (!e.target.closest('.indie-pin') && !e.target.closest('.map-preview-sheet') && !e.target.closest('.map-recenter-btn')) {
        if (window.BarrioApp.state.selectedShopId) {
          window.BarrioApp.state.selectedShopId = null;
          render();
        }
      }
    });
  }

  function getFilteredShops() {
    var app = window.BarrioApp;
    var st = app.state;
    return app.DATA.shops.filter(function (s) {
      if (st.zone !== 'all' && s.zone !== st.zone) return false;
      if (st.filter !== 'all') {
        if (st.filter === 'under15' && !s.under15) return false;
        else if (st.filter === 'student' && !s.studentDiscount) return false;
        else if (st.filter === 'quiet' && s.crowd !== 'quiet') return false;
        else if (st.filter === 'accessible' && s.accessibility.indexOf('Stroller OK') === -1 && s.accessibility.indexOf('Step-free') === -1) return false;
        else if (['under15', 'student', 'quiet', 'accessible'].indexOf(st.filter) === -1) {
          if (s.moodTags.indexOf(st.filter) === -1) return false;
        }
      }
      if (st.search) {
        var hay = [
          s.name, s.category, s.address, s.landmark,
          s.moodTags.join(' '),
          s.featuredProducts.map(function (p) { return p.name + ' ' + p.price; }).join(' ')
        ].join(' ').toLowerCase();
        if (hay.indexOf(st.search) === -1) return false;
      }
      return true;
    });
  }

  function getCoords(shop) {
    if (window.BarrioApp.state.zone === 'all') {
      return { x: shop.allMapX, y: shop.allMapY };
    }
    return { x: shop.mapX, y: shop.mapY };
  }

  function render() {
    var app = window.BarrioApp;
    var st = app.state;
    var zoneObj = app.DATA.zones.find(function (z) { return z.id === st.zone; }) || app.DATA.zones[0];

    document.getElementById('current-zone-label').textContent = zoneObj.shortLabel;

    // Zone dropdown popover
    var popover = document.getElementById('zone-popover');
    popover.innerHTML = app.DATA.zones.map(function (z) {
      var active = z.id === st.zone;
      return (
        '<button type="button" class="zone-option ' + (active ? 'active' : '') + '" data-zone="' + z.id + '">' +
          '<span>' + z.label + '</span>' +
          (active ? '<span>✓</span>' : '') +
        '</button>'
      );
    }).join('');
    popover.querySelectorAll('.zone-option').forEach(function (opt) {
      opt.addEventListener('click', function () {
        st.zone = opt.getAttribute('data-zone');
        st.selectedShopId = null;
        popover.classList.add('hidden');
        resetTransform();
        render();
      });
    });

    // Filter strip
    var filterEl = document.getElementById('filter-strip');
    filterEl.innerHTML = app.DATA.moodFilters.map(function (f) {
      return '<button type="button" class="filter-pill ' + (f.id === st.filter ? 'active' : '') + '" data-filter="' + f.id + '">' + f.label + '</button>';
    }).join('');
    filterEl.querySelectorAll('.filter-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.filter = btn.getAttribute('data-filter');
        st.selectedShopId = null;
        render();
      });
    });

    // Active route banner
    var routeBanner = document.getElementById('active-route-banner');
    if (st.activeRoute && st.activeRoute.stops.length) {
      routeBanner.classList.remove('hidden');
      document.getElementById('active-route-title').textContent = st.activeRoute.title;
    } else {
      routeBanner.classList.add('hidden');
    }

    var filtered = getFilteredShops();

    document.getElementById('map-container').classList.toggle('hidden', st.viewMode !== 'map');
    document.getElementById('list-container').classList.toggle('hidden', st.viewMode !== 'list');

    // Floating View Toggle
    var viewToggleBtn = document.getElementById('btn-view-toggle');
    var showPreview = st.viewMode === 'map' && filtered.some(function (s) { return s.id === st.selectedShopId; });
    viewToggleBtn.classList.toggle('hidden', showPreview);
    viewToggleBtn.innerHTML = st.viewMode === 'map'
      ? SVG_LIST + '<span>List (' + filtered.length + ')</span>'
      : SVG_MAP + '<span>Map</span>';

    if (st.viewMode === 'map') {
      renderMapLayers(zoneObj, filtered);
      renderPreviewSheet(filtered);
    } else {
      renderListView(filtered);
    }
  }

  function renderMapLayers(zoneObj, shops) {
    var st = window.BarrioApp.state;

    document.getElementById('map-parks-layer').innerHTML = zoneObj.parks.map(function (p) {
      return '<div class="map-park" style="left:' + p.x + '%;top:' + p.y + '%;width:' + p.w + '%;height:' + p.h + '%;">' + p.name + '</div>';
    }).join('');

    document.getElementById('map-chains-layer').innerHTML = zoneObj.chains.map(function (c) {
      return '<div class="map-chain-marker" style="left:' + c.x + '%;top:' + c.y + '%;">' + c.name + '</div>';
    }).join('');

    document.getElementById('map-metros-layer').innerHTML = zoneObj.metros.map(function (m) {
      return '<div class="map-metro-marker" style="left:' + m.x + '%;top:' + m.y + '%;">' + m.name + '</div>';
    }).join('');

    var routeSvg = document.getElementById('map-route-svg');
    if (st.activeRoute && st.activeRoute.stops.length > 1) {
      var pts = st.activeRoute.stops.map(function (id) {
        var shop = window.BarrioApp.getShop(id);
        if (!shop) return null;
        var pt = getCoords(shop);
        return pt.x + ',' + pt.y;
      }).filter(Boolean).join(' ');
      routeSvg.innerHTML = '<polyline points="' + pts + '" fill="none" stroke="#E05A3A" stroke-width="1.25" stroke-dasharray="2.2 1.6" stroke-linecap="round" stroke-linejoin="round" />';
    } else {
      routeSvg.innerHTML = '';
    }

    var pinsLayer = document.getElementById('map-pins-layer');
    if (!shops.length) {
      pinsLayer.innerHTML = '<div style="position:absolute;top:46%;left:50%;transform:translate(-50%,-50%);background:#fff;padding:14px 18px;border-radius:16px;font-size:12.5px;font-weight:600;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.12);pointer-events:auto;">No shops match this filter.<br><button type="button" id="btn-clear-filters-map" style="margin-top:6px;color:#E05A3A;font-weight:700;">Reset filters</button></div>';
      var resetBtn = document.getElementById('btn-clear-filters-map');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          st.filter = 'all';
          st.search = '';
          document.getElementById('shop-search').value = '';
          render();
        });
      }
      return;
    }

    pinsLayer.innerHTML = shops.map(function (s) {
      var coords = getCoords(s);
      var isSelected = st.selectedShopId === s.id;
      var routeIdx = st.activeRoute ? st.activeRoute.stops.indexOf(s.id) : -1;
      var routeBadge = routeIdx !== -1 ? '<span class="pin-route-num">' + (routeIdx + 1) + '</span>' : '';
      return (
        '<button type="button" class="indie-pin ' + (isSelected ? 'selected' : '') + '" data-shop-id="' + s.id + '" style="left:' + coords.x + '%;top:' + coords.y + '%;">' +
          '<span class="pin-bubble">' +
            routeBadge +
            '<span class="pin-crowd-dot crowd-' + s.crowd + '"></span>' +
            '<span>' + s.name.split(' ')[0] + '</span>' +
            '<span class="pin-price">' + s.priceBracket + '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    pinsLayer.querySelectorAll('.indie-pin').forEach(function (pin) {
      pin.addEventListener('click', function (e) {
        e.stopPropagation();
        st.selectedShopId = pin.getAttribute('data-shop-id');
        render();
      });
    });
  }

  function renderPreviewSheet(shops) {
    var sheet = document.getElementById('map-preview-sheet');
    var st = window.BarrioApp.state;
    var shop = shops.find(function (s) { return s.id === st.selectedShopId; });

    if (!shop) {
      sheet.classList.add('hidden');
      sheet.innerHTML = '';
      return;
    }

    var crowdLabel = shop.crowd.charAt(0).toUpperCase() + shop.crowd.slice(1);
    sheet.classList.remove('hidden');
    sheet.innerHTML =
      '<div class="preview-top">' +
        '<img class="preview-thumb" src="' + shop.image + '" alt="' + shop.name + '" />' +
        '<div class="preview-info">' +
          '<div class="preview-title-row">' +
            '<h3>' + shop.name + '</h3>' +
            '<button type="button" class="preview-close" id="btn-close-preview" aria-label="Close preview">' + SVG_CLOSE + '</button>' +
          '</div>' +
          '<div class="preview-meta">' +
            '<span>' + shop.priceBracket + ' · ' + shop.avgSpend + '</span>' +
            '<span>·</span>' +
            '<span style="display:inline-flex;align-items:center;gap:4px;"><i class="pin-crowd-dot crowd-' + shop.crowd + '"></i>' + crowdLabel + '</span>' +
            '<span>·</span>' +
            '<span>' + shop.walkTime + '</span>' +
          '</div>' +
          '<div class="preview-subline">Open ' + shop.hoursToday + (shop.studentDiscount ? ' · ' + shop.studentDiscount : '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="preview-actions">' +
        '<button type="button" class="btn-soft" id="btn-preview-reel">' + SVG_PLAY + '<span>15s Reel</span></button>' +
        '<button type="button" class="btn-primary" id="btn-preview-profile">Prices &amp; Details</button>' +
      '</div>';

    document.getElementById('btn-close-preview').addEventListener('click', function () {
      st.selectedShopId = null;
      render();
    });
    document.getElementById('btn-preview-reel').addEventListener('click', function () {
      window.BarrioApp.openReel(shop.id);
    });
    document.getElementById('btn-preview-profile').addEventListener('click', function () {
      window.BarrioApp.openShop(shop.id);
    });
  }

  function renderListView(shops) {
    var listEl = document.getElementById('list-container');
    if (!shops.length) {
      listEl.innerHTML = '<div class="surface-card" style="text-align:center;padding:24px;"><strong>No indie spots match this filter.</strong><p style="font-size:12.5px;color:#6D6763;margin:6px 0 0;">Try switching neighbourhood or clearing search.</p></div>';
      return;
    }
    listEl.innerHTML = shops.map(function (s) {
      var crowdLabel = s.crowd.charAt(0).toUpperCase() + s.crowd.slice(1);
      return (
        '<article class="shop-list-card" data-shop-id="' + s.id + '">' +
          '<img src="' + s.image + '" alt="' + s.name + '" />' +
          '<div class="shop-list-body">' +
            '<div class="shop-list-head">' +
              '<h4>' + s.name + '</h4>' +
              '<span class="shop-list-price">' + s.priceBracket + ' · ' + s.avgSpend + '</span>' +
            '</div>' +
            '<div class="shop-list-meta">' +
              '<span>' + s.category + '</span>' +
              '<span>·</span>' +
              '<span style="display:inline-flex;align-items:center;gap:4px;"><i class="pin-crowd-dot crowd-' + s.crowd + '"></i>' + crowdLabel + '</span>' +
              '<span>·</span>' +
              '<span>' + s.walkTime + '</span>' +
            '</div>' +
            (s.studentDiscount ? '<div class="shop-list-perk">' + s.studentDiscount + '</div>' : '') +
          '</div>' +
        '</article>'
      );
    }).join('');

    listEl.querySelectorAll('.shop-list-card').forEach(function (card) {
      card.addEventListener('click', function () {
        window.BarrioApp.openShop(card.getAttribute('data-shop-id'));
      });
    });
  }

  return {
    init: init,
    render: render
  };
})();
