/* ==========================================================================
   Barrio — 3-Stop Neighbourhood Passport & QR Simulator Module
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.PassportModule = (function () {
  var selectedQrShopId = 'libreria-nube';

  function init() {
    // Modal close events handled centrally in app.js
  }

  function render() {
    var app = window.BarrioApp;
    var stamps = app.state.stamps;
    var count = stamps.length;
    var unlocked = count >= 3;
    var el = document.getElementById('passport-content');

    var slotsHtml = [0, 1, 2].map(function (idx) {
      var shopId = stamps[idx];
      if (shopId) {
        var shop = app.getShop(shopId);
        return (
          '<div class="stamp-slot stamped">' +
            '<div class="stamp-seal">VERIFIED</div>' +
            '<div class="stamp-shop-name">' + (shop ? shop.name : shopId) + '</div>' +
            '<span style="font-size:9.5px;color:#6C5A55;font-weight:700;">Stop ' + (idx + 1) + '</span>' +
          '</div>'
        );
      }
      return (
        '<div class="stamp-slot">' +
          '<div class="stamp-empty-num">' + (idx + 1) + '</div>' +
          '<div class="stamp-empty-txt">Scan inside shop</div>' +
        '</div>'
      );
    }).join('');

    var rewardsHtml = app.DATA.passportRewards.map(function (rw) {
      var isRedeemed = app.state.redeemedRewardId === rw.id;
      return (
        '<button type="button" class="reward-choice-btn ' + (isRedeemed ? 'redeemed' : '') + '" data-reward-id="' + rw.id + '" ' + (!unlocked ? 'disabled' : '') + '>' +
          '<div>' +
            '<div>' + rw.title + '</div>' +
            '<div style="font-size:10.5px;color:#6C5A55;font-weight:600;">' + rw.venue + '</div>' +
          '</div>' +
          '<span style="font-size:11px;font-weight:800;">' + (isRedeemed ? '✓ Active' : (unlocked ? 'Claim' : 'Locked')) + '</span>' +
        '</button>'
      );
    }).join('');

    el.innerHTML =
      '<div class="section-header">' +
        '<h2>3-Stop Neighbourhood Passport</h2>' +
        '<p>Visit 3 independent shops in your neighbourhood, scan the counter QR, and unlock a local perk.</p>' +
      '</div>' +

      '<div class="passport-card">' +
        '<div class="passport-card-head">' +
          '<div>' +
            '<h3>Madrid Indie Trail</h3>' +
            '<span style="font-size:11.5px;color:#6C5A55;font-weight:600;">Zero purchase required on 1st discovery</span>' +
          '</div>' +
          '<span class="passport-progress-pill">' + Math.min(count, 3) + ' / 3 Stamps</span>' +
        '</div>' +

        '<div class="stamps-row">' + slotsHtml + '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">' +
          '<button type="button" class="btn-primary" id="btn-pass-scan-qr">Scan Shop QR</button>' +
          '<button type="button" class="btn-soft" id="btn-pass-quick-stamp">+ Demo Next Stamp</button>' +
        '</div>' +

        '<div class="reward-banner ' + (unlocked ? '' : 'locked') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<strong style="font-size:13px;">' + (unlocked ? '🎉 Reward Unlocked! Pick your perk:' : '🔒 Collect ' + (3 - count) + ' more stamp' + (3 - count === 1 ? '' : 's') + ' to unlock') + '</strong>' +
          '</div>' +
          '<div class="reward-choice-list">' + rewardsHtml + '</div>' +
          (app.state.redeemedRewardId ? renderVoucherCode(app.state.redeemedRewardId) : '') +
        '</div>' +
      '</div>' +

      '<div class="card-box">' +
        '<strong style="font-size:13px;display:block;margin-bottom:6px;">Storefront Window vs. Counter QR</strong>' +
        '<p style="margin:0;font-size:12px;color:#6C5A55;line-height:1.45;">' +
          '<strong>Window QR (Outside):</strong> Even after closing hours, passers-by can scan the sticker to watch the 15s reel and check upfront prices.<br>' +
          '<strong>Counter QR (Inside):</strong> Stamps your 3-Stop Passport and unlocks instant first-visit perks like stickers or student discounts.' +
        '</p>' +
      '</div>';

    document.getElementById('btn-pass-scan-qr').addEventListener('click', function () {
      openQrScanner();
    });

    document.getElementById('btn-pass-quick-stamp').addEventListener('click', function () {
      var nextShop = app.DATA.shops.find(function (s) { return app.state.stamps.indexOf(s.id) === -1; });
      if (!nextShop) {
        app.showToast('All 3/3 passport stamps already collected!');
        return;
      }
      stampShop(nextShop.id);
    });

    el.querySelectorAll('.reward-choice-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!unlocked) return;
        app.state.redeemedRewardId = btn.getAttribute('data-reward-id');
        app.saveState();
        app.showToast('Reward voucher ready to show at the counter!');
        render();
      });
    });
  }

  function renderVoucherCode(rewardId) {
    var rw = window.BarrioApp.DATA.passportRewards.find(function (r) { return r.id === rewardId; });
    if (!rw) return '';
    return (
      '<div style="margin-top:10px;padding:10px;border-radius:12px;background:#2B1814;color:#fff;text-align:center;">' +
        '<div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.75;">Show at Counter</div>' +
        '<div style="font-family:monospace;font-size:15px;font-weight:800;margin:3px 0;">' + rw.code + '</div>' +
        '<div style="font-size:11px;opacity:0.9;">' + rw.title + '</div>' +
      '</div>'
    );
  }

  function stampShop(shopId) {
    var app = window.BarrioApp;
    var shop = app.getShop(shopId);
    if (!shop) return;

    if (app.state.stamps.indexOf(shopId) !== -1) {
      app.showToast('Already stamped ' + shop.name + '!');
      return;
    }
    if (app.state.stamps.length >= 3) {
      app.showToast('Passport full (3/3)! Claim your local reward below.');
      return;
    }

    app.state.stamps.push(shopId);
    app.saveState();
    app.showToast('Stamped: ' + shop.name + '! (' + app.state.stamps.length + '/3) · ' + shop.firstVisitPerk);

    if (app.state.stamps.length === 3) {
      app.fireConfetti();
    }
    render();
  }

  function openQrScanner(preselectId) {
    var app = window.BarrioApp;
    if (preselectId) selectedQrShopId = preselectId;
    var modal = document.getElementById('qr-modal');
    var body = document.getElementById('qr-modal-body');

    var shopOptions = app.DATA.shops.map(function (s) {
      return '<option value="' + s.id + '" ' + (s.id === selectedQrShopId ? 'selected' : '') + '>' + s.name + ' (' + s.priceBracket + ')</option>';
    }).join('');

    body.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<h3 style="margin:0;font-family:var(--font-display);font-size:19px;">QR Storefront &amp; Counter</h3>' +
        '<button type="button" data-close="qr-modal" style="font-size:16px;font-weight:800;padding:4px 8px;">✕</button>' +
      '</div>' +
      '<p style="margin:4px 0 0;font-size:12px;color:#6C5A55;">Simulate scanning a Barrio physical welcome kit sticker.</p>' +

      '<div class="qr-viewfinder">' +
        '<div class="qr-frame-box">' +
          '<div class="qr-laser"></div>' +
          '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/></svg>' +
        '</div>' +
        '<span style="font-size:11px;margin-top:8px;opacity:0.8;">Point camera at shop window or counter QR</span>' +
      '</div>' +

      '<label style="display:block;font-size:11px;font-weight:800;text-transform:uppercase;color:#6C5A55;margin-bottom:5px;">Select Neighbourhood Shop Sticker</label>' +
      '<select id="qr-shop-select" class="merchant-input">' + shopOptions + '</select>' +

      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
        '<button type="button" class="btn-soft" id="btn-sim-window-qr">🪟 Scan Window QR<br><small style="font-weight:600;color:#6C5A55;">Preview 15s reel &amp; €</small></button>' +
        '<button type="button" class="btn-primary" id="btn-sim-counter-qr">🏷️ Scan Counter QR<br><small style="font-weight:600;opacity:0.9;">Stamp Passport</small></button>' +
      '</div>';

    modal.classList.remove('hidden');

    body.querySelectorAll('[data-close="qr-modal"]').forEach(function (b) {
      b.addEventListener('click', function () { modal.classList.add('hidden'); });
    });

    var selectEl = document.getElementById('qr-shop-select');
    selectEl.addEventListener('change', function () {
      selectedQrShopId = selectEl.value;
    });

    document.getElementById('btn-sim-window-qr').addEventListener('click', function () {
      var id = selectEl.value;
      modal.classList.add('hidden');
      app.showToast('Window QR scanned — watching inside preview!');
      app.openReel(id);
    });

    document.getElementById('btn-sim-counter-qr').addEventListener('click', function () {
      var id = selectEl.value;
      modal.classList.add('hidden');
      stampShop(id);
      app.switchTab('passport');
    });
  }

  return {
    init: init,
    render: render,
    openQrScanner: openQrScanner,
    stampShop: stampShop
  };
})();
