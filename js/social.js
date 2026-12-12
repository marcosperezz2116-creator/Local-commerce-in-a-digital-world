/* ==========================================================================
   Barrio — Social Discovery, Curated Routes & Route Blend Module
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.SocialModule = (function () {
  var blendedStops = null;
  var blendedFriend = null;
  var blendedScore = 94;

  function init() {}

  function computeBlend(friend) {
    var app = window.BarrioApp;
    var userMoods = app.state.userMoods || [];
    var friendMoods = friend.preferredMoods || [];

    // Score each shop by overlap with Lucas + friend preferences
    var scored = app.DATA.shops.map(function (s) {
      var score = 0;
      if (friend.savedShopIds.indexOf(s.id) !== -1) score += 3;
      if (app.state.savedIds.indexOf(s.id) !== -1) score += 2;
      s.moodTags.forEach(function (tag) {
        if (userMoods.indexOf(tag) !== -1) score += 2;
        if (friendMoods.indexOf(tag) !== -1) score += 2;
      });
      if (userMoods.indexOf('Under €15') !== -1 && s.under15) score += 1;
      return { id: s.id, score: score };
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    blendedStops = scored.slice(0, 3).map(function (x) { return x.id; });
    blendedFriend = friend;
    blendedScore = 91 + (friend.name.length % 7);
  }

  function render() {
    var app = window.BarrioApp;
    var el = document.getElementById('routes-content');
    var friends = app.DATA.friends;
    var selectedFriend = friends.find(function (f) { return f.id === app.state.selectedFriendId; }) || friends[0];

    var friendsHtml = friends.map(function (f) {
      var active = f.id === selectedFriend.id;
      return (
        '<button type="button" class="friend-pill ' + (active ? 'active' : '') + '" data-friend-id="' + f.id + '">' +
          '<span class="avatar-circle" style="background:' + f.avatarColor + ';">' + f.initials + '</span>' +
          '<span>' + f.name + '</span>' +
        '</button>'
      );
    }).join('');

    var blendResultHtml = '';
    if (blendedStops && blendedFriend && blendedFriend.id === selectedFriend.id) {
      var stopNames = blendedStops.map(function (id) {
        var s = app.getShop(id);
        return '<span class="stop-chip" style="color:#2B1814;">' + (s ? s.name : id) + '</span>';
      }).join('');
      blendResultHtml =
        '<div class="blend-result-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<strong style="font-size:13px;">Lucas × ' + selectedFriend.name + ' Route</strong>' +
            '<span style="background:#22A06B;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:800;">' + blendedScore + '% Vibe Match</span>' +
          '</div>' +
          '<div class="route-stops-pills" style="margin:6px 0 8px;">' + stopNames + '</div>' +
          '<button type="button" class="btn-primary" id="btn-launch-blend" style="width:100%;">Start Blended Route on Map</button>' +
        '</div>';
    }

    var routesHtml = app.DATA.curatedRoutes.map(function (r) {
      var stopsPills = r.stops.map(function (id, idx) {
        var shop = app.getShop(id);
        return '<span class="stop-chip">' + (idx + 1) + '. ' + (shop ? shop.name : id) + '</span>';
      }).join('');
      return (
        '<article class="route-card">' +
          '<div class="route-card-top">' +
            '<span class="route-badge">' + r.badge + '</span>' +
            '<span style="font-size:11px;font-weight:700;color:#6C5A55;">' + r.duration + ' · ' + r.budget + '</span>' +
          '</div>' +
          '<h4>' + r.title + '</h4>' +
          '<p style="margin:0;font-size:12px;color:#6C5A55;line-height:1.42;">' + r.description + '</p>' +
          '<div class="route-stops-pills">' + stopsPills + '</div>' +
          '<button type="button" class="btn-soft" data-launch-route="' + r.id + '" style="width:100%;">🗺️ Show Route on Map</button>' +
        '</article>'
      );
    }).join('');

    // Friend wishlist preview
    var friendWishlistHtml = selectedFriend.savedShopIds.map(function (id) {
      var s = app.getShop(id);
      if (!s) return '';
      return (
        '<button type="button" class="stop-chip" data-open-shop="' + s.id + '">' +
          s.name + ' · <strong style="color:#E05A3A;">' + s.priceBracket + '</strong>' +
        '</button>'
      );
    }).join('');

    // Lucas saved spots
    var mySavedHtml = app.state.savedIds.length
      ? app.state.savedIds.map(function (id) {
          var s = app.getShop(id);
          if (!s) return '';
          return (
            '<div class="product-price-row">' +
              '<div style="cursor:pointer;" data-open-shop="' + s.id + '">' +
                '<strong style="font-size:13px;">' + s.name + '</strong>' +
                '<div style="font-size:11px;color:#6C5A55;">' + s.category + ' · ' + s.avgSpend + ' · ' + s.walkTime + '</div>' +
              '</div>' +
              '<button type="button" class="btn-soft" data-open-shop="' + s.id + '" style="padding:5px 10px;font-size:11px;">Open</button>' +
            '</div>'
          );
        }).join('')
      : '<p style="margin:0;font-size:12px;color:#6C5A55;">Tap ♥ on any 15s Reel or shop profile to save spots here.</p>';

    el.innerHTML =
      '<div class="section-header">' +
        '<h2>Routes &amp; Social Discovery</h2>' +
        '<p>Walkable indie loops, friend wishlists, and Spotify-style Route Blends.</p>' +
      '</div>' +

      '<div class="blend-card">' +
        '<h3>Route Blend</h3>' +
        '<p>Merge your aesthetic moods with a friend’s saved spots into a shared walking loop.</p>' +
        '<div class="friend-avatar-row">' + friendsHtml + '</div>' +
        '<div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<span style="font-size:11.5px;opacity:0.9;">' + selectedFriend.vibe + '</span>' +
          '<button type="button" class="btn-primary" id="btn-generate-blend" style="padding:7px 12px;flex-shrink:0;">✨ Blend Route</button>' +
        '</div>' +
        blendResultHtml +
      '</div>' +

      '<div class="card-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
          '<strong style="font-size:13px;">' + selectedFriend.name + '’s Saved Spots</strong>' +
          '<span style="font-size:11px;color:#8B5E83;font-weight:700;">' + selectedFriend.handle + '</span>' +
        '</div>' +
        '<p style="margin:0 0 8px;font-size:11.8px;color:#6C5A55;font-style:italic;">' + selectedFriend.note + '</p>' +
        '<div class="route-stops-pills" style="margin:0;">' + friendWishlistHtml + '</div>' +
      '</div>' +

      '<h3 style="margin:14px 0 8px;font-family:var(--font-display);font-size:17px;">Curated Neighbourhood Routes</h3>' +
      routesHtml +

      '<div class="card-box" style="margin-top:6px;">' +
        '<strong style="font-size:13.5px;display:block;margin-bottom:6px;">♥ My Saved Wishlist (' + app.state.savedIds.length + ')</strong>' +
        mySavedHtml +
      '</div>';

    // Events
    el.querySelectorAll('.friend-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        app.state.selectedFriendId = btn.getAttribute('data-friend-id');
        render();
      });
    });

    document.getElementById('btn-generate-blend').addEventListener('click', function () {
      computeBlend(selectedFriend);
      app.showToast('Blended a 3-stop route with ' + selectedFriend.name + '!');
      render();
    });

    var launchBlendBtn = document.getElementById('btn-launch-blend');
    if (launchBlendBtn) {
      launchBlendBtn.addEventListener('click', function () {
        app.launchRouteOnMap(blendedStops, 'Lucas × ' + selectedFriend.name + ' Blend');
      });
    }

    el.querySelectorAll('[data-launch-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rId = btn.getAttribute('data-launch-route');
        var route = app.DATA.curatedRoutes.find(function (x) { return x.id === rId; });
        if (route) {
          app.launchRouteOnMap(route.stops, route.title, route.zone);
        }
      });
    });

    el.querySelectorAll('[data-open-shop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        app.openShop(btn.getAttribute('data-open-shop'));
      });
    });
  }

  return {
    init: init,
    render: render
  };
})();
