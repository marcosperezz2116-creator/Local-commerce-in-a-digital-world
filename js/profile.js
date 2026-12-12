/* ==========================================================================
   Barrio — Shop Full Profile Modal, User Profile & 5-Min Merchant Setup
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.ProfileModule = (function () {
  var audioTimer = null;
  var audioPlaying = false;
  var merchantStep = 1;
  var merchantData = {
    name: 'Taller Sol & Papel',
    category: 'Craft & Prints',
    priceBracket: '€',
    crowd: 'quiet',
    perk: '15% student discount on prints',
    clipReady: false
  };

  function init() {}

  function stopAudio() {
    if (audioTimer) {
      clearInterval(audioTimer);
      audioTimer = null;
    }
    audioPlaying = false;
  }

  function openShopModal(shopId) {
    stopAudio();
    var app = window.BarrioApp;
    var shop = app.getShop(shopId);
    if (!shop) return;

    var modal = document.getElementById('shop-modal');
    var body = document.getElementById('shop-modal-body');
    var isSaved = app.state.savedIds.indexOf(shop.id) !== -1;
    var crowdLabel = shop.crowd.charAt(0).toUpperCase() + shop.crowd.slice(1);

    var productsHtml = shop.featuredProducts.map(function (p, idx) {
      var verifiedBadge = p.verified
        ? '<span class="verified-chip">✓ Visitor verified</span>'
        : '<button type="button" class="mini-tag" data-verify-idx="' + idx + '">+ Verify price</button>';
      return (
        '<div class="product-price-row">' +
          '<div>' +
            '<div style="font-size:13px;font-weight:700;">' + p.name + '</div>' +
            '<div style="display:flex;align-items:center;gap:6px;margin-top:2px;">' +
              '<span style="font-size:11px;color:#6C5A55;">' + p.note + '</span>' +
              verifiedBadge +
            '</div>' +
          '</div>' +
          '<strong style="font-size:14px;color:#C74729;white-space:nowrap;">' + p.price + '</strong>' +
        '</div>'
      );
    }).join('');

    var eventsHtml = shop.events.map(function (ev) {
      var rsvped = app.state.rsvpEventIds.indexOf(ev.id) !== -1;
      return (
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border-radius:14px;background:#FAF8F6;border:1px solid #EBE3DC;">' +
          '<div>' +
            '<div style="font-size:12.5px;font-weight:800;">' + ev.title + '</div>' +
            '<div style="font-size:11px;color:#6C5A55;font-weight:600;">' + ev.when + ' · ' + ev.price + '</div>' +
          '</div>' +
          '<button type="button" class="' + (rsvped ? 'btn-primary' : 'btn-soft') + '" data-rsvp="' + ev.id + '" style="padding:7px 11px;font-size:11px;flex-shrink:0;">' +
            (rsvped ? '✓ Going' : 'RSVP') +
          '</button>' +
        '</div>'
      );
    }).join('');

    var reviewsHtml = shop.vibeReviews.map(function (rv) {
      return (
        '<div style="padding:9px 0;border-bottom:1px dashed #EBE3DC;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">' +
            '<strong style="font-size:12px;">' + rv.author + '</strong>' +
            '<span class="mini-tag">' + rv.tag + '</span>' +
          '</div>' +
          '<p style="margin:0;font-size:12px;color:#6C5A55;line-height:1.4;">' + rv.text + '</p>' +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div class="shop-hero-wrap">' +
        '<img class="shop-hero-img" src="' + shop.image + '" alt="' + shop.name + '" />' +
        '<div class="shop-hero-overlay"></div>' +
        '<button type="button" class="modal-close-fab" data-close="shop-modal" aria-label="Close shop profile">✕</button>' +
        '<button type="button" class="hero-reel-pill" id="btn-modal-watch-reel">▶ Watch 15s Reel (' + shop.reel.expiresInHours + 'h left)</button>' +
      '</div>' +

      '<div class="shop-modal-content">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
          '<div>' +
            '<h2>' + shop.name + '</h2>' +
            '<div style="font-size:12px;font-weight:700;color:#6C5A55;margin-top:2px;">' + shop.category + ' · ' + shop.address + '</div>' +
          '</div>' +
          '<button type="button" class="btn-soft" id="btn-modal-save" style="padding:7px 11px;">' + (isSaved ? '♥ Saved' : '♡ Save') + '</button>' +
        '</div>' +

        '<div class="preview-tags" style="margin-top:8px;">' +
          shop.moodTags.map(function (t) { return '<span class="mini-tag">' + t + '</span>'; }).join('') +
          (shop.studentDiscount ? '<span class="mini-tag" style="background:#E9F7F2;color:#17694F;">🎓 ' + shop.studentDiscount + '</span>' : '') +
        '</div>' +

        '<div class="micro-grid">' +
          '<div class="micro-box"><span>Price Range</span><strong>' + shop.priceBracket + ' · ' + shop.avgSpend + '</strong></div>' +
          '<div class="micro-box"><span>Live Crowd</span><strong><i class="pin-crowd-dot crowd-' + shop.crowd + '" style="display:inline-block;margin-right:5px;"></i>' + crowdLabel + '</strong></div>' +
          '<div class="micro-box"><span>Open Today</span><strong>' + shop.hoursToday + '</strong><small style="font-size:10px;color:#6C5A55;">' + shop.weeklyHours + '</small></div>' +
          '<div class="micro-box"><span>Distance</span><strong>' + shop.walkTime + '</strong><small style="font-size:10px;color:#6C5A55;">' + shop.landmark + '</small></div>' +
        '</div>' +

        '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px;">' +
          shop.accessibility.map(function (a) { return '<span class="stop-chip" style="font-size:10.5px;">✓ ' + a + '</span>'; }).join('') +
        '</div>' +

        '<div class="audio-story-card" id="audio-story-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<strong style="font-size:12.5px;">🎙️ Meet ' + shop.owner.name + ' (' + shop.owner.since + ')</strong>' +
            '<span style="font-size:11px;font-weight:700;color:#8B5E83;" id="audio-time-label">' + shop.owner.audioDuration + '</span>' +
          '</div>' +
          '<p style="margin:5px 0 0;font-size:12px;color:#2B1814;line-height:1.4;">' + shop.owner.audioQuote + '</p>' +
          '<div class="audio-controls">' +
            '<button type="button" class="audio-play-btn" id="btn-play-owner-audio" aria-label="Play owner audio story">▶</button>' +
            '<div class="eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
          '</div>' +
        '</div>' +

        '<div class="card-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<strong style="font-size:13.5px;">Upfront Signature Prices</strong>' +
            '<span style="font-size:10.5px;color:#6C5A55;">No surprises</span>' +
          '</div>' +
          productsHtml +
        '</div>' +

        '<div class="card-box">' +
          '<strong style="font-size:13.5px;display:block;margin-bottom:8px;">Upcoming Shop Events &amp; Workshops</strong>' +
          eventsHtml +
        '</div>' +

        '<div class="card-box">' +
          '<strong style="font-size:13.5px;display:block;margin-bottom:4px;">Vibe Notes from Neighbours</strong>' +
          reviewsHtml +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">' +
          '<button type="button" class="btn-soft" id="btn-modal-qr">🏷️ Scan Counter QR</button>' +
          '<button type="button" class="btn-primary" id="btn-modal-walk">📍 Walk Here</button>' +
        '</div>' +
      '</div>';

    modal.classList.remove('hidden');

    body.querySelectorAll('[data-close="shop-modal"]').forEach(function (b) {
      b.addEventListener('click', function () {
        stopAudio();
        modal.classList.add('hidden');
      });
    });

    document.getElementById('btn-modal-watch-reel').addEventListener('click', function () {
      stopAudio();
      modal.classList.add('hidden');
      app.openReel(shop.id);
    });

    document.getElementById('btn-modal-save').addEventListener('click', function () {
      app.toggleSave(shop.id);
      openShopModal(shop.id);
    });

    document.getElementById('btn-play-owner-audio').addEventListener('click', function () {
      var card = document.getElementById('audio-story-card');
      var timeEl = document.getElementById('audio-time-label');
      var btn = this;
      if (audioPlaying) {
        stopAudio();
        card.classList.remove('playing');
        btn.textContent = '▶';
        timeEl.textContent = shop.owner.audioDuration;
        return;
      }
      audioPlaying = true;
      card.classList.add('playing');
      btn.textContent = '❚❚';
      var sec = 0;
      audioTimer = setInterval(function () {
        sec += 1;
        if (sec > 14) {
          stopAudio();
          card.classList.remove('playing');
          btn.textContent = '▶';
          timeEl.textContent = shop.owner.audioDuration;
          return;
        }
        timeEl.textContent = '0:' + (sec < 10 ? '0' + sec : sec) + ' / ' + shop.owner.audioDuration;
      }, 1000);
    });

    body.querySelectorAll('[data-verify-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-verify-idx'), 10);
        shop.featuredProducts[idx].verified = true;
        app.showToast('Thanks! Price marked visitor-verified.');
        openShopModal(shop.id);
      });
    });

    body.querySelectorAll('[data-rsvp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        app.toggleRsvp(btn.getAttribute('data-rsvp'));
        openShopModal(shop.id);
      });
    });

    document.getElementById('btn-modal-qr').addEventListener('click', function () {
      stopAudio();
      modal.classList.add('hidden');
      app.openQrModal(shop.id);
    });

    document.getElementById('btn-modal-walk').addEventListener('click', function () {
      stopAudio();
      modal.classList.add('hidden');
      app.state.zone = shop.zone;
      app.state.selectedShopId = shop.id;
      app.state.viewMode = 'map';
      app.switchTab('map');
      app.showToast('Walking route ready: ' + shop.walkTime + ' (' + shop.landmark + ')');
    });
  }

  function render() {
    var app = window.BarrioApp;
    var u = app.DATA.userArchetype;
    var el = document.getElementById('profile-content');

    var allMoods = [
      'Cosy Study Spot', 'Minimalist', 'Y2K & Thrift',
      'Vinyl & Indie', 'Handmade Craft', 'Dark Academia',
      'Under €15', 'Active & Local'
    ];

    var moodChipsHtml = allMoods.map(function (m) {
      var active = app.state.userMoods.indexOf(m) !== -1;
      return '<button type="button" class="mood-pref-chip ' + (active ? 'active' : '') + '" data-user-mood="' + m + '">' + m + '</button>';
    }).join('');

    el.innerHTML =
      '<div class="section-header">' +
        '<h2>Your Barrio Profile</h2>' +
        '<p>Tailored discovery preferences without invasive tracking or ads.</p>' +
      '</div>' +

      '<div class="profile-hero-card">' +
        '<div class="lucas-avatar">L</div>' +
        '<div>' +
          '<h3 style="margin:0;font-family:var(--font-display);font-size:19px;">' + u.name + ', ' + u.age + '</h3>' +
          '<div style="font-size:11.5px;font-weight:700;color:#8B5E83;margin:2px 0;">' + u.role + ' · ' + u.city + '</div>' +
          '<p style="margin:0;font-size:11.5px;color:#6C5A55;line-height:1.35;">' + u.bio + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="stats-trio">' +
        '<div class="stat-box"><strong>' + app.state.stamps.length + '/3</strong><span>Passport Stamps</span></div>' +
        '<div class="stat-box"><strong>' + app.state.savedIds.length + '</strong><span>Saved Indie Spots</span></div>' +
        '<div class="stat-box"><strong>' + app.state.rsvpEventIds.length + '</strong><span>Events Joined</span></div>' +
      '</div>' +

      '<div class="card-box">' +
        '<strong style="font-size:13.5px;display:block;margin-bottom:4px;">Your Aesthetic &amp; Budget Vibes</strong>' +
        '<p style="margin:0 0 8px;font-size:11.5px;color:#6C5A55;">Used to power your Route Blend with friends.</p>' +
        '<div class="mood-pref-grid">' + moodChipsHtml + '</div>' +
      '</div>' +

      '<div class="card-box" style="background:linear-gradient(135deg,#2B1814,#5A362E);color:#fff;border:none;">' +
        '<strong style="font-size:14.5px;display:block;">Own an Independent Local Shop?</strong>' +
        '<p style="margin:4px 0 10px;font-size:12px;opacity:0.86;line-height:1.4;">Zero e-commerce logistics or video editing skills. Join Barrio in under 5 minutes and get your storefront QR welcome kit.</p>' +
        '<button type="button" class="btn-primary" id="btn-open-merchant-demo" style="width:100%;">Try 5-Min Merchant Setup</button>' +
      '</div>' +

      '<button type="button" class="btn-soft" id="btn-reset-app-profile" style="width:100%;">Reset Prototype Demo State</button>';

    el.querySelectorAll('[data-user-mood]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-user-mood');
        var idx = app.state.userMoods.indexOf(m);
        if (idx === -1) app.state.userMoods.push(m);
        else app.state.userMoods.splice(idx, 1);
        app.saveState();
        render();
      });
    });

    document.getElementById('btn-open-merchant-demo').addEventListener('click', function () {
      openMerchantModal();
    });

    document.getElementById('btn-reset-app-profile').addEventListener('click', function () {
      app.resetDemo();
    });
  }

  function openMerchantModal() {
    merchantStep = 1;
    renderMerchantModal();
    document.getElementById('merchant-modal').classList.remove('hidden');
  }

  function renderMerchantModal() {
    var modal = document.getElementById('merchant-modal');
    var body = document.getElementById('merchant-modal-body');

    var stepContent = '';
    if (merchantStep === 1) {
      stepContent =
        '<label style="display:block;font-size:11px;font-weight:800;color:#6C5A55;margin-bottom:4px;">1. Shop Name</label>' +
        '<input type="text" class="merchant-input" id="m-shop-name" value="' + merchantData.name + '" />' +
        '<label style="display:block;font-size:11px;font-weight:800;color:#6C5A55;margin-bottom:4px;">2. Record Raw 15s Clip (No editing tools needed)</label>' +
        '<div style="background:#1A1110;color:#fff;border-radius:16px;padding:18px;text-align:center;margin-bottom:12px;">' +
          '<div style="font-size:12px;margin-bottom:8px;">' + (merchantData.clipReady ? '✅ 15s raw smartphone clip captured (auto-subtitled!)' : 'Point phone at new arrivals or counter — 15s max') + '</div>' +
          '<button type="button" class="btn-primary" id="btn-m-record">' + (merchantData.clipReady ? 'Re-record 15s Clip' : '● Record 15s Unedited Clip') + '</button>' +
        '</div>' +
        '<button type="button" class="btn-primary" id="btn-m-next-1" style="width:100%;">Next: Price Bracket &amp; Vibe →</button>';
    } else if (merchantStep === 2) {
      stepContent =
        '<label style="display:block;font-size:11px;font-weight:800;color:#6C5A55;margin-bottom:4px;">Typical Price Bracket</label>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;">' +
          ['€', '€€', '€€€'].map(function (b) {
            return '<button type="button" class="' + (merchantData.priceBracket === b ? 'btn-primary' : 'btn-soft') + '" data-m-price="' + b + '">' + b + '</button>';
          }).join('') +
        '</div>' +
        '<label style="display:block;font-size:11px;font-weight:800;color:#6C5A55;margin-bottom:4px;">Live Crowd Indicator</label>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;">' +
          ['quiet', 'lively', 'crowded'].map(function (c) {
            return '<button type="button" class="' + (merchantData.crowd === c ? 'btn-primary' : 'btn-soft') + '" data-m-crowd="' + c + '">' + c.charAt(0).toUpperCase() + c.slice(1) + '</button>';
          }).join('') +
        '</div>' +
        '<label style="display:block;font-size:11px;font-weight:800;color:#6C5A55;margin-bottom:4px;">First-Visit / Student Perk</label>' +
        '<input type="text" class="merchant-input" id="m-shop-perk" value="' + merchantData.perk + '" />' +
        '<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;">' +
          '<button type="button" class="btn-soft" id="btn-m-back-2">← Back</button>' +
          '<button type="button" class="btn-primary" id="btn-m-next-2">Generate QR Kit →</button>' +
        '</div>';
    } else {
      stepContent =
        '<div class="qr-sticker-preview">' +
          '<div style="font-size:10.5px;font-weight:800;color:#E05A3A;text-transform:uppercase;">Physical Welcome Kit Ready</div>' +
          '<h4 style="margin:4px 0;font-family:var(--font-display);font-size:18px;">' + merchantData.name + '</h4>' +
          '<div style="font-size:11.5px;font-weight:700;color:#6C5A55;margin-bottom:10px;">' + merchantData.priceBracket + ' · ' + merchantData.perk + '</div>' +
          '<div style="display:inline-flex;padding:12px;background:#fff;border-radius:14px;border:1px solid #EBE3DC;margin-bottom:8px;">' +
            '<svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="#2B1814" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/></svg>' +
          '</div>' +
          '<div style="font-size:11px;font-weight:700;color:#2B1814;">Window Sticker + Counter Passport QR</div>' +
          '<div style="font-size:10.5px;color:#6C5A55;margin-top:2px;">Passers-by can watch your 15s reel &amp; prices even after closing hours.</div>' +
        '</div>' +
        '<button type="button" class="btn-primary" id="btn-m-finish" style="width:100%;margin-top:12px;">Publish Profile (Demo Done!)</button>';
    }

    body.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div>' +
          '<h3 style="margin:0;font-family:var(--font-display);font-size:19px;">5-Min Merchant Setup</h3>' +
          '<span style="font-size:11.5px;color:#6C5A55;">Step ' + merchantStep + ' of 3 · Zero e-commerce setup</span>' +
        '</div>' +
        '<button type="button" data-close="merchant-modal" style="font-size:16px;font-weight:800;padding:4px 8px;">✕</button>' +
      '</div>' +
      '<div class="step-dots">' +
        '<span class="step-dot ' + (merchantStep >= 1 ? 'active' : '') + '"></span>' +
        '<span class="step-dot ' + (merchantStep >= 2 ? 'active' : '') + '"></span>' +
        '<span class="step-dot ' + (merchantStep >= 3 ? 'active' : '') + '"></span>' +
      '</div>' +
      stepContent;

    body.querySelectorAll('[data-close="merchant-modal"]').forEach(function (b) {
      b.addEventListener('click', function () { modal.classList.add('hidden'); });
    });

    if (merchantStep === 1) {
      document.getElementById('btn-m-record').addEventListener('click', function () {
        merchantData.clipReady = true;
        window.BarrioApp.showToast('15s clip recorded + auto-subtitled!');
        renderMerchantModal();
      });
      document.getElementById('btn-m-next-1').addEventListener('click', function () {
        merchantData.name = document.getElementById('m-shop-name').value.trim() || 'Taller Sol & Papel';
        merchantStep = 2;
        renderMerchantModal();
      });
    } else if (merchantStep === 2) {
      body.querySelectorAll('[data-m-price]').forEach(function (b) {
        b.addEventListener('click', function () {
          merchantData.priceBracket = b.getAttribute('data-m-price');
          renderMerchantModal();
        });
      });
      body.querySelectorAll('[data-m-crowd]').forEach(function (b) {
        b.addEventListener('click', function () {
          merchantData.crowd = b.getAttribute('data-m-crowd');
          renderMerchantModal();
        });
      });
      document.getElementById('btn-m-back-2').addEventListener('click', function () {
        merchantStep = 1;
        renderMerchantModal();
      });
      document.getElementById('btn-m-next-2').addEventListener('click', function () {
        merchantData.perk = document.getElementById('m-shop-perk').value.trim() || 'Free sticker on 1st visit';
        merchantStep = 3;
        renderMerchantModal();
      });
    } else {
      document.getElementById('btn-m-finish').addEventListener('click', function () {
        modal.classList.add('hidden');
        window.BarrioApp.showToast('🎉 ' + merchantData.name + ' QR Welcome Kit generated!');
      });
    }
  }

  return {
    init: init,
    render: render,
    openShopModal: openShopModal,
    openMerchantModal: openMerchantModal,
    stopAudio: stopAudio
  };
})();
