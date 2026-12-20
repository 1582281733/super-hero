(function (root) {
  var SLH = root.SLH || (root.SLH = {});

  SLH.loginCode = '';

  SLH.login = function (done, fail) {
    if (typeof tap === 'undefined' || typeof tap.login !== 'function') {
      fail();
      return;
    }
    try {
      tap.login({
        success: function (res) {
          if (res && res.code) {
            SLH.loginCode = res.code;
            done(res.code);
            return;
          }
          fail(res);
        },
        fail: function (err) {
          fail(err);
        }
      });
    } catch (e) {
      fail(e);
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
