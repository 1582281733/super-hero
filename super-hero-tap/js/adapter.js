(function (root) {
  var SLH = root.SLH || (root.SLH = {});

  function installBrowserTap() {
    if (typeof tap !== 'undefined' && tap.createCanvas) {
      return;
    }
    var canvas = document.getElementById('game');
    if (!canvas) {
      return;
    }
    var listeners = {
      start: [],
      move: [],
      end: [],
      cancel: []
    };

    function emit(type, ev) {
      var list = listeners[type];
      for (var i = 0; i < list.length; i++) {
        list[i](ev);
      }
    }

    function packTouch(e) {
      var src = e.changedTouches || e.touches || [];
      var touches = [];
      var rect = canvas.getBoundingClientRect();
      if (src.length) {
        for (var i = 0; i < src.length; i++) {
          touches.push({
            identifier: src[i].identifier,
            clientX: src[i].clientX - rect.left,
            clientY: src[i].clientY - rect.top
          });
        }
      } else {
        touches.push({
          identifier: 1,
          clientX: e.clientX - rect.left,
          clientY: e.clientY - rect.top
        });
      }
      return { touches: touches, changedTouches: touches };
    }

    canvas.addEventListener('touchstart', function (e) {
      e.preventDefault();
      emit('start', packTouch(e));
    }, { passive: false });
    canvas.addEventListener('touchmove', function (e) {
      e.preventDefault();
      emit('move', packTouch(e));
    }, { passive: false });
    canvas.addEventListener('touchend', function (e) {
      e.preventDefault();
      emit('end', packTouch(e));
    }, { passive: false });
    canvas.addEventListener('mousedown', function (e) {
      emit('start', packTouch(e));
    });
    window.addEventListener('mousemove', function (e) {
      if (e.buttons) {
        emit('move', packTouch(e));
      }
    });
    window.addEventListener('mouseup', function (e) {
      emit('end', { touches: [], changedTouches: packTouch(e).changedTouches });
    });

    var tapShim = {
      createCanvas: function () {
        return canvas;
      },
      createImage: function () {
        return new Image();
      },
      createInnerAudioContext: function () {
        var audio = new Audio();
        return {
          set src(v) { audio.src = v; },
          get src() { return audio.src; },
          set loop(v) { audio.loop = v; },
          get loop() { return audio.loop; },
          set volume(v) { audio.volume = v; },
          play: function () {
            var p = audio.play();
            if (p && p.catch) {
              p.catch(function () {});
            }
          },
          stop: function () {
            audio.pause();
            audio.currentTime = 0;
          },
          seek: function (t) {
            audio.currentTime = t;
          }
        };
      },
      getSystemInfoSync: function () {
        return {
          windowWidth: window.innerWidth,
          windowHeight: window.innerHeight,
          pixelRatio: window.devicePixelRatio || 1
        };
      },
      onTouchStart: function (fn) { listeners.start.push(fn); },
      onTouchMove: function (fn) { listeners.move.push(fn); },
      onTouchEnd: function (fn) { listeners.end.push(fn); },
      onTouchCancel: function (fn) { listeners.cancel.push(fn); },
      login: function (opt) {
        if (opt && opt.success) {
          opt.success({ code: 'browser-preview' });
        }
        if (opt && opt.complete) {
          opt.complete({ code: 'browser-preview' });
        }
      },
      showToast: function () {}
    };
    root.tap = tapShim;
    SLH.isBrowser = true;
  }

  function hasNativeTap() {
    return typeof tap !== 'undefined' && typeof tap.createCanvas === 'function';
  }

  function hasBrowserCanvas() {
    return typeof document !== 'undefined' && document.getElementById && document.getElementById('game');
  }

  SLH.installAdapter = function () {
    if (hasNativeTap()) {
      return;
    }
    if (hasBrowserCanvas()) {
      installBrowserTap();
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
