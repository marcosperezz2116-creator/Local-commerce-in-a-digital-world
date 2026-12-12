/* ==========================================================================
   Barrio — Core App Controller, State Persistence, Router & Showcase Bindings
   ========================================================================== */
(function () {
  var STORAGE_KEY = 'barrio_proto_v1';

  var I18N = {
    en: {
      brandSub: 'Hyper-Local Indie Discovery · Madrid',
      campaignQuote: '“Stop walking past your own neighbourhood, see what is inside before you step inside.”',
      showcaseDesc: 'Interactive mobile prototype built for young urban consumers (18–30) like <strong>Lucas, 22</strong>. Replaces sterile corporate directories with a map-first discovery feed, upfront transparent prices, live crowd status, and QR foot-traffic rewards—with zero e-commerce checkout.',
      p1: '15s Unedited Reels',
      p2: 'Upfront € Prices & Crowd',
      p3: '3-Stop QR Passport',
      p4: 'Social Route Blend',
      demoControlsTitle: 'Interactive Demo Shortcuts',
      focusView: 'Phone-Only View',
      jumpMap: 'Explore Map',
      jumpReels: '15s Reels Feed',
      jumpQr: 'Scan Storefront QR',
      jumpPass: '3-Stop Passport',
      jumpBlend: 'Route Blend',
      jumpMerchant: '5-Min Shop Setup',
      resetDemo: 'Reset demo state (stamps & saves)',
      teamLabel: 'Design Thinking Team',
      navExplore: 'Explore',
      navReels: 'Reels',
      navPass: 'Passport',
      navRoutes: 'Routes',
      navProfile: 'Profile'
    },
    es: {
      brandSub: 'Descubrimiento Hiperlocal · Madrid',
      campaignQuote: '“Deja de pasar de largo por tu barrio: mira qué hay dentro antes de cruzar la puerta.”',
      showcaseDesc: 'Prototipo móvil interactivo diseñado para jóvenes urbanos (18–30) como <strong>Lucas, 22</strong>. Sustituye los directorios fríos por un mapa visual, precios claros por adelantado, aforo en vivo y pasaporte QR para fomentar visitas reales sin venta online.',
      p1: 'Reels de 15s Sin Editar',
      p2: 'Precios € y Aforo en Vivo',
      p3: 'Pasaporte QR (3 Paradas)',
      p4: 'Route Blend Social',
      demoControlsTitle: 'Accesos Directos de Demo',
      focusView: 'Solo Móvil',
      jumpMap: 'Explorar Mapa',
      jumpReels: 'Feed Reels 15s',
      jumpQr: 'Escanear QR Escaparate',
      jumpPass: 'Pasaporte 3 Paradas',
      jumpBlend: 'Route Blend',
      jumpMerchant: 'Alta Comercio 5 Min',
      resetDemo: 'Reiniciar demo (sellos y guardados)',
      teamLabel: 'Equipo Design Thinking',
      navExplore: 'Explorar',
      navReels: 'Reels',
      navPass: 'Pasaporte',
      navRoutes: 'Rutas',
      navProfile: 'Perfil'
    }
  };

  function defaultState() {
    return {
      tab: 'map',
      viewMode: 'map',
      zone: 'moncloa',
      filter: 'all',
      search: '',
      selectedShopId: 'bruma-coffee',
      savedIds: ['bruma-coffee', 'hilo-sur-vintage'],
      stamps: ['bruma-coffee'],
      redeemedRewardId: null,
      rsvpEventIds: [],
      selectedFriendId: 'nuria',
      activeRoute: null,
      userMoods: window.BarrioApp.DATA.userArchetype.defaultMoods.slice(),
      lang: 'en'
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      return defaultState();
    }
  }

  var app = window.BarrioApp;
  app.state = loadState();

  app.saveState = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(app.state));
    } catch (e) {
      // Ignore storage quota / private mode issues
    }
  };

  app.getShop = function (id) {
    return app.DATA.shops.find(function (s) { return s.id === id; });
  };

  app.switchTab = function (tab) {
    app.state.tab = tab;
    app.saveState();

    document.querySelectorAll('.app-view').forEach(function (v) {
      v.classList.toggle('active', v.id === 'view-' + tab);
    });
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });

    if (tab === 'map') app.MapModule.render();
    if (tab === 'reels') {
      app.ReelsModule.render();
      app.ReelsModule.resumeCurrent();
    } else {
      app.ReelsModule.pauseAll();
    }
    if (tab === 'passport') app.PassportModule.render();
    if (tab === 'routes') app.SocialModule.render();
    if (tab === 'profile') app.ProfileModule.render();
  };

  app.openShop = function (shopId) {
    app.ProfileModule.openShopModal(shopId);
  };

  app.openReel = function (shopId) {
    app.ReelsModule.jumpToShop(shopId);
  };

  app.openQrModal = function (shopId) {
    app.PassportModule.openQrScanner(shopId);
  };

  app.openMerchantModal = function () {
    app.ProfileModule.openMerchantModal();
  };

  app.toggleSave = function (shopId) {
    var idx = app.state.savedIds.indexOf(shopId);
    var shop = app.getShop(shopId);
    if (idx === -1) {
      app.state.savedIds.push(shopId);
      app.showToast('Saved ' + (shop ? shop.name : 'shop') + ' to your wishlist ♥');
    } else {
      app.state.savedIds.splice(idx, 1);
      app.showToast('Removed from saved spots');
    }
    app.saveState();
  };

  app.toggleRsvp = function (eventId) {
    var idx = app.state.rsvpEventIds.indexOf(eventId);
    if (idx === -1) {
      app.state.rsvpEventIds.push(eventId);
      app.showToast('Spot reserved! Check Profile to view joined events.');
    } else {
      app.state.rsvpEventIds.splice(idx, 1);
      app.showToast('Event RSVP cancelled');
    }
    app.saveState();
  };

  app.launchRouteOnMap = function (stopIds, title, preferredZone) {
    var zonesPresent = {};
    stopIds.forEach(function (id) {
      var s = app.getShop(id);
      if (s) zonesPresent[s.zone] = true;
    });
    var zoneKeys = Object.keys(zonesPresent);
    app.state.zone = preferredZone || (zoneKeys.length === 1 ? zoneKeys[0] : 'all');
    app.state.filter = 'all';
    app.state.viewMode = 'map';
    app.state.selectedShopId = stopIds[0] || null;
    app.state.activeRoute = { title: title, stops: stopIds };
    app.switchTab('map');
    app.showToast('Walking route loaded: ' + title);
  };

  app.clearActiveRoute = function () {
    app.state.activeRoute = null;
    app.saveState();
    app.MapModule.render();
  };

  app.resetDemo = function () {
    localStorage.removeItem(STORAGE_KEY);
    app.state = defaultState();
    app.saveState();
    applyLanguage(app.state.lang);
    app.switchTab('map');
    app.showToast('Demo state reset cleanly');
  };

  app.showToast = function (msg) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2800);
  };

  app.fireConfetti = function () {
    var canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth || 370;
    canvas.height = canvas.offsetHeight || 740;

    var colors = ['#E05A3A', '#F27D59', '#8B5E83', '#22A06B', '#E89B26'];
    var pieces = [];
    for (var i = 0; i < 75; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: -15 - Math.random() * 140,
        w: 6 + Math.random() * 5,
        h: 8 + Math.random() * 6,
        vy: 2.5 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 2.2,
        rot: Math.random() * Math.PI,
        color: colors[i % colors.length]
      });
    }

    var frame = 0;
    function tick() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 0.08;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frame < 120) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  };

  function applyLanguage(lang) {
    app.state.lang = lang;
    app.saveState();
    var dict = I18N[lang] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      var key = node.getAttribute('data-i18n');
      if (dict[key]) node.innerHTML = dict[key];
    });
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
  }

  function bindGlobalEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-tab').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        app.switchTab(tabBtn.getAttribute('data-tab'));
      });
    });

    // Backdrop close on modals
    document.querySelectorAll('.modal-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function () {
        var targetId = bd.getAttribute('data-close');
        if (targetId === 'shop-modal') app.ProfileModule.stopAudio();
        if (targetId) document.getElementById(targetId).classList.add('hidden');
      });
    });

    // Desktop shortcut controls
    document.querySelectorAll('.demo-jump').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var jump = btn.getAttribute('data-jump');
        document.querySelectorAll('.app-modal').forEach(function (m) { m.classList.add('hidden'); });
        if (jump === 'qr') {
          app.openQrModal();
        } else if (jump === 'merchant') {
          app.switchTab('profile');
          app.openMerchantModal();
        } else {
          app.switchTab(jump);
        }
      });
    });

    document.getElementById('btn-reset-desktop').addEventListener('click', function () {
      app.resetDemo();
    });

    // Focus mode toggle
    document.getElementById('btn-focus-mode').addEventListener('click', function () {
      document.body.classList.add('focus-mode');
      document.getElementById('btn-exit-focus').classList.remove('hidden');
    });
    document.getElementById('btn-exit-focus').addEventListener('click', function () {
      document.body.classList.remove('focus-mode');
      document.getElementById('btn-exit-focus').classList.add('hidden');
    });

    // Language switch
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.getAttribute('data-lang'));
      });
    });
  }

  function bootstrap() {
    app.MapModule.init();
    app.ReelsModule.init();
    app.PassportModule.init();
    app.SocialModule.init();
    app.ProfileModule.init();

    bindGlobalEvents();
    applyLanguage(app.state.lang);
    app.switchTab(app.state.tab || 'map');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
