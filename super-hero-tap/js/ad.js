(function (root) {
  var SLH = root.SLH || (root.SLH = {});
  var rewardedAd = null;
  var closeBound = false;

  function toast(title) {
    if (typeof tap !== 'undefined' && typeof tap.showToast === 'function') {
      tap.showToast({ title: title, icon: 'none' });
    }
  }

  function adOption() {
    var opt = { orientation: 'landscape' };
    if (SLH.CFG.AD_UNIT_ID) {
      opt.adUnitId = SLH.CFG.AD_UNIT_ID;
    }
    return opt;
  }

  function bindClose(game) {
    if (closeBound || !rewardedAd) {
      return;
    }
    closeBound = true;
    rewardedAd.onClose(function (res) {
      if (res && res.isEnded) {
        game.revive();
        return;
      }
      game.state = 'dead';
      toast('观看完整视频才能复活');
    });
    rewardedAd.onError(function () {
      game.state = 'dead';
    });
  }

  function ensureAd(game) {
    if (!rewardedAd) {
      rewardedAd = tap.createRewardedVideoAd(adOption());
    }
    bindClose(game);
    return rewardedAd;
  }

  function failAd(game) {
    game.state = 'dead';
    toast('暂无广告，请稍后再试');
  }

  function reloadAndShow(game, ad) {
    var loaded = ad.load();
    if (!loaded || !loaded.then) {
      failAd(game);
      return;
    }
    loaded.then(function () {
      return ad.show();
    }).catch(function () {
      failAd(game);
    });
  }

  function showAd(game, ad) {
    var shown = ad.show();
    if (!shown || !shown.catch) {
      return;
    }
    shown.catch(function () {
      reloadAndShow(game, ad);
    });
  }

  SLH.playMockAd = function (game) {
    game.state = 'ad';
    game.adLeft = SLH.CFG.AD_MOCK_MS;
  };

  SLH.showRewardedAd = function (game) {
    if (SLH.isBrowser || typeof tap.createRewardedVideoAd !== 'function') {
      SLH.playMockAd(game);
      return;
    }
    game.state = 'ad';
    try {
      showAd(game, ensureAd(game));
    } catch (e) {
      failAd(game);
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
