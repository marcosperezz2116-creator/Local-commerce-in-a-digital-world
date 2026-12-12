/* ==========================================================================
   Barrio — Explore Map & List Module
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.MapModule = (function () {
  var zoom = 1;
  var panX = 0;
  var panY = 0;
  var isDragging = false;
  var startX = 0;
  var startY = 0;

  function init() {
    var searchInput = document.getElementById('shop-search');
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        window.BarrioApp.state.search = e.target.value.trim().toLowerCase();
        render();
      });
    }

    document.getElementById('btn-mode-map').addEventListener('click', function () {
      window.BarrioApp.state.viewMode = 'map';
      render();
    });
    document.getElementById('btn-mode-list').addEventListener('click', function () {
      window.BarrioApp.state.viewMode = 'list';
      render();
    });

    document.getElementById('btn-zone-cycle').addEventListener('click', function () {
      var zones = window.BarrioApp.DATA.zones;
      var idx = zones.findIndex(function (z) { return z.id === window.BarrioApp.state.zone; });
      var next = zones[(idx + 1) % zones.length];
      window.BarrioApp.state.zone = next.id;
      window.BarrioApp.state.selectedShopId = null;
      resetTransform();
      render();
    });

    document.getElementById('btn-header-qr').addEventListener('click', function () {
      window.BarrioApp.openQrModal();
    });

    document.getElementById('btn-clear-route').addEventListener('click', function () {
      window.BarrioApp.clearActiveRoute();
    });

    document.getElementById('btn-zoom-in').addEventListener('click', function () {
      zoom = Math.min(1.65, +(zoom + 0.18).toFixed(2));
      applyTransform();
    });
    document.getElementById('btn-zoom-out').addEventListener('click', function () {
      zoom = Math.max(0.9, +(zoom - 0.18).toFixed(2));
      if (zoom <= 1) { panX = 0; panY = 0; }
      applyTransform();
    });
    document.getElementById('btn-recenter').addEventListener('click', function () {
      resetTransform();
      render();
    });

    setupPan();
  }

  function resetTransform() {
    zoom = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  function applyTransform() {
    var world = document.getElementById('map-world');
    if (world) {
      world.style.transform = 'translate(' + panX + 'px, ' + panY + 'px) scale(' + zoom + ')';
    }
  }

  function setupPan() {
    var container = document.getElementById('map-container');
    if (!container) return;

    container.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.indie-pin') || e.target.closest('.map-preview-sheet') || e.target.closest('.map-zoom-controls')) return;
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
    });
    window.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      panX = Math.max(-90, Math.min(90, e.clientX - startX));
      panY = Math.max(-90, Math.min(90, e.clientY - startY));
      applyTransform();
    });
    window.addEventListener('pointerup', function () {
      isDragging = false;
    });
  }

  function getFilteredShops() {
    var app = window.BarrioApp;
    var st = app.state;
    var shops = app.DATA.shops;

    return shops.filter(function (s) {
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

    document.getElementById('current-zone-label').textContent = zoneObj.label;

    // Mode pills
    document.getElementById('btn-mode-map').classList.toggle('active', st.viewMode === 'map');
    document.getElementById('btn-mode-list').classList.toggle('active', st.viewMode === 'list');
    document.getElementById('map-container').classList.toggle('hidden', st.viewMode !== 'map');
    document.getElementById('list-container').classList.toggle('hidden', st.viewMode !== 'list');

    // Zone pills
    var zonePillsEl = document.getElementById('zone-pills');
    zonePillsEl.innerHTML = app.DATA.zones.map(function (z) {
      return '<button type="button" class="zone-chip ' + (z.id === st.zone ? 'active' : '') + '" data-zone="' + z.id + '">' + z.shortLabel + '</button>';
    }).join('');
    zonePillsEl.querySelectorAll('.zone-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.zone = btn.getAttribute('data-zone');
        st.selectedShopId = null;
        resetTransform();
        render();
      });
    });

    // Mood & Practical filter strip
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

    if (st.viewMode === 'map') {
      renderMapLayers(zoneObj, filtered);
      renderPreviewSheet(filtered);
    } else {
      renderListView(filtered);
    }
  }

  function renderMapLayers(zoneObj, shops) {
    var st = window.BarrioApp.state;

    // Parks
    document.getElementById('map-parks-layer').innerHTML = zoneObj.parks.map(function (p) {
      return '<div class="map-park" style="left:' + p.x + '%;top:' + p.y + '%;width:' + p.w + '%;height:' + p.h + '%;">' + p.name + '</div>';
    }).join('');

    // Muted commercial chains
    document.getElementById('map-chains-layer').innerHTML = zoneObj.chains.map(function (c) {
      return '<div class="map-chain-marker" style="left:' + c.x + '%;top:' + c.y + '%;">' + c.name + '</div>';
    }).join('');

    // Metros
    document.getElementById('map-metros-layer').innerHTML = zoneObj.metros.map(function (m) {
      return '<div class="map-metro-marker" style="left:' + m.x + '%;top:' + m.y + '%;">' + m.name + '</div>';
    }).join('');

    // Route Polyline
    var routeSvg = document.getElementById('map-route-svg');
    if (st.activeRoute && st.activeRoute.stops.length > 1) {
      var pts = st.activeRoute.stops.map(function (id) {
        var shop = window.BarrioApp.getShop(id);
        if (!shop) return null;
        var pt = getCoords(shop);
        return pt.x + ',' + pt.y;
      }).filter(Boolean).join(' ');
      routeSvg.innerHTML = '<polyline points="' + pts + '" fill="none" stroke="#E05A3A" stroke-width="1.3" stroke-dasharray="2.2 1.6" stroke-linecap="round" stroke-linejoin="round" />';
    } else {
      routeSvg.innerHTML = '';
    }

    // Vibrant Indie Pins
    var pinsLayer = document.getElementById('map-pins-layer');
    if (!shops.length) {
      pinsLayer.innerHTML = '<div style="position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);background:#fff;padding:12px 16px;border-radius:16px;font-size:12px;font-weight:700;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.12);pointer-events:auto;">No shops match this filter.<br><button type="button" id="btn-clear-filters-map" style="margin-top:6px;color:#E05A3A;font-weight:800;text-decoration:underline;">Reset filters</button></div>';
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
        '<button type="button" class="indie-pin ' + (isSelected ? 'selected' : '') + '" data-shop-id="' + s.id + '" style="left:' + coords.x + '%;top:' + coords.y + '%;--pin-color:' + s.pinColor + ';">' +
          '<span class="pin-bubble">' +
            routeBadge +
            '<span class="pin-crowd-dot crowd-' + s.crowd + '" title="' + s.crowdNote + '"></span>' +
            '<span>' + s.name.split(' ')[0] + '</span>' +
            '<span class="pin-price">' + s.priceBracket + '</span>' +
          '</span>' +
          '<span class="pin-stem"></span>' +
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
            '<button type="button" class="preview-close" id="btn-close-preview" aria-label="Close preview">✕</button>' +
          '</div>' +
          '<div class="preview-meta">' +
            '<span class="badge-price">' + shop.priceBracket + ' · ' + shop.avgSpend + '</span>' +
            '<span class="badge-crowd"><i class="pin-crowd-dot crowd-' + shop.crowd + '"></i>' + crowdLabel + '</span>' +
            '<span>' + shop.walkTime + '</span>' +
          '</div>' +
          '<div style="font-size:11px;font-weight:700;color:#22A06B;">Open today · ' + shop.hoursToday + (shop.studentDiscount ? ' · ' + shop.studentDiscount : '') + '</div>' +
          '<div class="preview-tags">' +
            shop.moodTags.slice(0, 3).map(function (tag) { return '<span class="mini-tag">' + tag + '</span>'; }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="preview-actions">' +
        '<button type="button" class="btn-soft" id="btn-preview-reel">▶ 15s Reel</button>' +
        '<button type="button" class="btn-primary" id="btn-preview-profile">See Prices &amp; Hours</button>' +
      '</div>';

    document.getElementById('btn-close-preview').addEventListener('click', function () {
      st.selectedShopId = null;
      renderPreviewSheet(shops);
      renderMapLayers(
        window.BarrioApp.DATA.zones.find(function (z) { return z.id === st.zone; }),
        shops
      );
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
      listEl.innerHTML = '<div class="card-box" style="text-align:center;padding:24px;"><strong>No indie spots match this filter.</strong><p style="font-size:12px;color:#6C5A55;">Try switching neighbourhood or clearing search.</p></div>';
      return;
    }
    listEl.innerHTML = shops.map(function (s) {
      var crowdLabel = s.crowd.charAt(0).toUpperCase() + s.crowd.slice(1);
      return (
        '<article class="shop-list-card" data-shop-id="' + s.id + '">' +
          '<img src="' + s.image + '" alt="' + s.name + '" />' +
          '<div class="shop-list-body">' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<h4>' + s.name + '</h4>' +
                '<span class="badge-price">' + s.priceBracket + '</span>' +
              '</div>' +
              '<div class="preview-meta" style="margin:3px 0;">' +
                '<span>' + s.category + ' · ' + s.walkTime + '</span>' +
                '<span class="badge-crowd"><i class="pin-crowd-dot crowd-' + s.crowd + '"></i>' + crowdLabel + '</span>' +
              '</div>' +
              '<div style="font-size:11px;color:#6C5A55;">Avg ' + s.avgSpend + ' · Open ' + s.hoursToday + '</div>' +
              (s.studentDiscount ? '<div class="student-perk-line">🎓 ' + s.studentDiscount + '</div>' : '') +
            '</div>' +
            '<div class="preview-tags">' +
              s.moodTags.map(function (t) { return '<span class="mini-tag">' + t + '</span>'; }).join('') +
            '</div>' +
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
