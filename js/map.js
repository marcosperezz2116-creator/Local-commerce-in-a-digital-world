/* ==========================================================================
   Barrio — Real Street-Level Madrid Map (Leaflet) & Airbnb-Style List
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.MapModule = (function () {
  var map = null;
  var pinsLayer = null;
  var chainsLayer = null;
  var routeLayer = null;
  var userLayer = null;
  var lastZone = null;
  var lastRouteKey = null;

  var SVG_CLOSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  var SVG_GRID = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
  var SVG_MAP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/></svg>';
  var SVG_PLAY = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  var SVG_HEART = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  function init() {
    initLeaflet();

    var searchInput = document.getElementById('shop-search');
    var clearSearchBtn = document.getElementById('btn-clear-search');

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        var raw = e.target.value.trim();
        var val = raw.toLowerCase();
        var st = window.BarrioApp.state;

        if (clearSearchBtn) {
          clearSearchBtn.classList.toggle('hidden', raw.length === 0);
        }

        if (/^\d{5}$/.test(raw)) {
          var matchedZone = window.BarrioApp.DATA.zones.find(function (z) {
            return z.postalCodes && z.postalCodes.indexOf(raw) !== -1;
          });
          st.activePostalCode = raw;
          st.search = '';
          st.selectedShopId = null;
          if (matchedZone) {
            st.zone = matchedZone.id;
            window.BarrioApp.showToast('Showing indie spots in ' + raw + ' · ' + matchedZone.shortLabel);
          } else {
            st.zone = 'all';
            window.BarrioApp.showToast('Showing closest indie spots near ' + raw);
          }
          render();
          return;
        }

        if (!raw) st.activePostalCode = null;
        st.search = val;
        render();
      });
    }

    if (clearSearchBtn && searchInput) {
      clearSearchBtn.addEventListener('click', function () {
        searchInput.value = '';
        window.BarrioApp.state.search = '';
        window.BarrioApp.state.activePostalCode = null;
        clearSearchBtn.classList.add('hidden');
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
      if (st.viewMode === 'map') invalidateSize();
    });

    document.getElementById('btn-clear-route').addEventListener('click', function () {
      window.BarrioApp.clearActiveRoute();
    });

    document.getElementById('btn-zoom-in').addEventListener('click', function () {
      if (map) map.zoomIn();
    });

    document.getElementById('btn-zoom-out').addEventListener('click', function () {
      if (map) map.zoomOut();
    });

    document.getElementById('btn-recenter').addEventListener('click', function () {
      window.BarrioApp.state.selectedShopId = null;
      flyToActiveZone(true);
      render();
    });

    window.addEventListener('resize', invalidateSize);
  }

  function initLeaflet() {
    var mapEl = document.getElementById('leaflet-map');
    if (!mapEl) return;

    if (typeof L === 'undefined') {
      mapEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:24px;text-align:center;color:#6D6763;font-size:13px;">Interactive map tiles require an active internet connection. Switch to List view below to browse all 8 shops.</div>';
      return;
    }

    var st = window.BarrioApp.state;
    var zoneObj = window.BarrioApp.DATA.zones.find(function (z) { return z.id === st.zone; }) || window.BarrioApp.DATA.zones[0];
    lastZone = zoneObj.id;

    map = L.map(mapEl, {
      center: zoneObj.center,
      zoom: zoneObj.zoom,
      minZoom: 12,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
      inertia: true,
      inertiaDeceleration: 2400,
      tap: true
    });

    map.attributionControl.setPrefix(false);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      maxNativeZoom: 18,
      attribution: '&copy; Esri &copy; OpenStreetMap'
    }).addTo(map);

    chainsLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);
    userLayer = L.layerGroup().addTo(map);
    pinsLayer = L.layerGroup().addTo(map);

    map.on('click', function () {
      if (window.BarrioApp.state.selectedShopId) {
        window.BarrioApp.state.selectedShopId = null;
        render();
      }
    });

    setTimeout(invalidateSize, 120);
  }

  function invalidateSize() {
    if (map) {
      setTimeout(function () {
        map.invalidateSize({ animate: false });
      }, 60);
    }
  }

  function flyToActiveZone(immediate) {
    if (!map) return;
    var st = window.BarrioApp.state;
    var zoneObj = window.BarrioApp.DATA.zones.find(function (z) { return z.id === st.zone; }) || window.BarrioApp.DATA.zones[0];

    if (st.zone === 'all') {
      var pts = window.BarrioApp.DATA.shops.map(function (s) { return [s.lat, s.lng]; });
      if (pts.length) {
        map.fitBounds(pts, {
          paddingTopLeft: [28, 125],
          paddingBottomRight: [28, 95],
          maxZoom: 15,
          animate: !immediate
        });
        return;
      }
    }

    if (immediate) {
      map.setView(zoneObj.center, zoneObj.zoom, { animate: true });
    } else {
      map.flyTo(zoneObj.center, zoneObj.zoom, { duration: 0.65 });
    }
  }

  function panToShopWithOffset(shop) {
    if (!map || !shop) return;
    var z = Math.max(map.getZoom(), 15);
    var pt = map.project([shop.lat, shop.lng], z);
    // Offset upward slightly in pixels so the bottom preview card never hides the pin
    pt.y += 45;
    var targetLatLng = map.unproject(pt, z);
    map.panTo(targetLatLng, { animate: true, duration: 0.35 });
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
          s.name, s.category, s.address, s.landmark, s.postalCode || '',
          s.moodTags.join(' '),
          s.featuredProducts.map(function (p) { return p.name + ' ' + p.price; }).join(' ')
        ].join(' ').toLowerCase();
        if (hay.indexOf(st.search) === -1) return false;
      }
      return true;
    });
  }

  function render() {
    var app = window.BarrioApp;
    var st = app.state;
    var zoneObj = app.DATA.zones.find(function (z) { return z.id === st.zone; }) || app.DATA.zones[0];

    document.getElementById('current-zone-label').textContent = st.activePostalCode || zoneObj.shortLabel;

    // Zone dropdown popover
    var popover = document.getElementById('zone-popover');
    popover.innerHTML = app.DATA.zones.map(function (z) {
      var active = z.id === st.zone;
      var cpTag = z.postalCode ? '<span class="zone-cp-tag">' + z.postalCode + '</span>' : '';
      return (
        '<button type="button" class="zone-option ' + (active ? 'active' : '') + '" data-zone="' + z.id + '">' +
          '<span>' + z.label + '</span>' +
          (active ? '<span>✓</span>' : cpTag) +
        '</button>'
      );
    }).join('');
    popover.querySelectorAll('.zone-option').forEach(function (opt) {
      opt.addEventListener('click', function () {
        st.zone = opt.getAttribute('data-zone');
        st.activePostalCode = null;
        st.selectedShopId = null;
        popover.classList.add('hidden');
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

    var viewToggleBtn = document.getElementById('btn-view-toggle');
    var showPreview = st.viewMode === 'map' && filtered.some(function (s) { return s.id === st.selectedShopId; });
    viewToggleBtn.classList.toggle('hidden', showPreview);
    viewToggleBtn.innerHTML = st.viewMode === 'map'
      ? SVG_GRID + '<span>Tiles (' + filtered.length + ')</span>'
      : SVG_MAP + '<span>Map</span>';

    if (st.viewMode === 'map') {
      renderMapLayers(zoneObj, filtered);
      renderPreviewSheet(filtered);
    } else {
      renderListView(filtered);
    }
  }

  function renderMapLayers(zoneObj, shops) {
    if (!map) return;
    var st = window.BarrioApp.state;

    // Fly smoothly if zone changed
    if (lastZone !== st.zone) {
      lastZone = st.zone;
      if (!st.activeRoute) {
        flyToActiveZone(false);
      }
    }

    // Muted commercial chains
    chainsLayer.clearLayers();
    zoneObj.chains.forEach(function (c) {
      var icon = L.divIcon({
        className: 'barrio-chain-icon',
        html: '<div class="map-chain-marker">' + c.name + '</div>',
        iconSize: [0, 0]
      });
      L.marker([c.lat, c.lng], { icon: icon, interactive: false }).addTo(chainsLayer);
    });

    // User GPS beacon
    userLayer.clearLayers();
    if (zoneObj.userLoc) {
      var userIcon = L.divIcon({
        className: 'barrio-user-icon',
        html: '<div class="user-gps-beacon" title="Your location"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      L.marker(zoneObj.userLoc, { icon: userIcon, interactive: false, zIndexOffset: 200 }).addTo(userLayer);
    }

    // Route Polyline
    routeLayer.clearLayers();
    var routeKey = st.activeRoute ? st.activeRoute.stops.join(',') : null;
    if (st.activeRoute && st.activeRoute.stops.length > 1) {
      var routePts = st.activeRoute.stops.map(function (id) {
        var shop = window.BarrioApp.getShop(id);
        return shop ? [shop.lat, shop.lng] : null;
      }).filter(Boolean);

      if (routePts.length > 1) {
        L.polyline(routePts, { color: '#FFFFFF', weight: 6, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }).addTo(routeLayer);
        L.polyline(routePts, { color: '#E05A3A', weight: 3.5, dashArray: '6 7', opacity: 0.96, lineCap: 'round', lineJoin: 'round' }).addTo(routeLayer);
        if (lastRouteKey !== routeKey) {
          lastRouteKey = routeKey;
          map.fitBounds(routePts, {
            paddingTopLeft: [34, 125],
            paddingBottomRight: [34, 175],
            maxZoom: 16
          });
        }
      }
    } else {
      lastRouteKey = null;
    }

    // Vibrant Airbnb-style Indie Shop Markers
    pinsLayer.clearLayers();
    shops.forEach(function (s) {
      var isSelected = st.selectedShopId === s.id;
      var routeIdx = st.activeRoute ? st.activeRoute.stops.indexOf(s.id) : -1;
      var routeBadge = routeIdx !== -1 ? '<span class="pin-route-num">' + (routeIdx + 1) + '</span>' : '';
      var labelHtml =
        '<div class="indie-pin-wrap ' + (isSelected ? 'selected' : '') + '">' +
          '<span class="pin-bubble">' +
            routeBadge +
            '<span class="pin-crowd-dot crowd-' + s.crowd + '"></span>' +
            '<span>' + (s.shortName || s.name.split(' ')[0]) + '</span>' +
            '<span class="pin-price">' + s.priceBracket + '</span>' +
          '</span>' +
        '</div>';

      var icon = L.divIcon({
        className: 'barrio-pin-icon',
        html: labelHtml,
        iconSize: [0, 0]
      });

      var marker = L.marker([s.lat, s.lng], {
        icon: icon,
        zIndexOffset: isSelected ? 900 : 300
      });

      marker.on('click', function (e) {
        L.DomEvent.stopPropagation(e);
        st.selectedShopId = s.id;
        panToShopWithOffset(s);
        render();
      });

      marker.addTo(pinsLayer);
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
    var app = window.BarrioApp;
    var listEl = document.getElementById('list-container');
    if (!shops.length) {
      listEl.innerHTML = '<div class="surface-card tile-empty" style="text-align:center;padding:24px;"><strong>No indie spots match this filter.</strong><p style="font-size:12.5px;color:#6D6763;margin:6px 0 0;">Try switching neighbourhood or clearing search.</p></div>';
      return;
    }
    listEl.innerHTML = shops.map(function (s, idx) {
      var isSaved = app.state.savedIds.indexOf(s.id) !== -1;
      var stagger = Math.min(idx, 5);
      return (
        '<article class="shop-tile" data-shop-id="' + s.id + '" style="--tile-i:' + stagger + ';">' +
          '<div class="tile-media-wrap">' +
            '<img src="' + s.image + '" alt="' + s.name + '" loading="lazy" />' +
            '<div class="tile-top-row">' +
              '<span class="tile-badge"><i class="pin-crowd-dot crowd-' + s.crowd + '"></i>' + s.priceBracket + '</span>' +
              '<button type="button" class="tile-heart-btn ' + (isSaved ? 'saved' : '') + '" data-tile-save="' + s.id + '" aria-label="Save shop">' + SVG_HEART + '</button>' +
            '</div>' +
            (s.studentDiscount ? '<span class="tile-perk-pill">Student perk</span>' : '') +
          '</div>' +
          '<div class="tile-info">' +
            '<h4 class="tile-title">' + s.name + '</h4>' +
            '<p class="tile-meta">' + s.category + ' · ' + s.walkTime.replace(' walk', '') + ' · ' + s.avgSpend + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    listEl.querySelectorAll('.shop-tile').forEach(function (tile) {
      tile.addEventListener('click', function () {
        app.openShop(tile.getAttribute('data-shop-id'));
      });
    });

    listEl.querySelectorAll('[data-tile-save]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        app.toggleSave(btn.getAttribute('data-tile-save'));
        render();
      });
    });
  }

  return {
    init: init,
    render: render,
    invalidateSize: invalidateSize
  };
})();
