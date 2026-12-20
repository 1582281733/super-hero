(function (root) {
  var SLH = root.SLH || (root.SLH = {});

  SLH.createInput = function (game) {
    var state = {
      left: false,
      right: false,
      jump: false,
      jumpPressed: false,
      keys: {}
    };

    function hit(btn, x, y) {
      var dx = x - btn.x;
      var dy = y - btn.y;
      return (dx * dx + dy * dy) <= (btn.r * btn.r);
    }

    function applyTouches(touches) {
      state.left = false;
      state.right = false;
      var jumpNow = false;
      var layout = game.layout;
      for (var i = 0; i < touches.length; i++) {
        var p = game.toView(touches[i].clientX, touches[i].clientY);
        if (hit(layout.left, p.x, p.y)) {
          state.left = true;
        }
        if (hit(layout.right, p.x, p.y)) {
          state.right = true;
        }
        if (hit(layout.jump, p.x, p.y)) {
          jumpNow = true;
        }
      }
      if (jumpNow && !state.jump) {
        state.jumpPressed = true;
      }
      state.jump = jumpNow;
    }

    function onStart(e) {
      applyTouches(e.touches || []);
      game.onPointer(e.touches && e.touches[0]);
    }
    function onMove(e) {
      applyTouches(e.touches || []);
    }
    function onEnd(e) {
      applyTouches(e.touches || []);
    }

    if (typeof tap.onTouchStart === 'function') {
      tap.onTouchStart(onStart);
    }
    if (typeof tap.onTouchMove === 'function') {
      tap.onTouchMove(onMove);
    }
    if (typeof tap.onTouchEnd === 'function') {
      tap.onTouchEnd(onEnd);
    }
    if (typeof tap.onTouchCancel === 'function') {
      tap.onTouchCancel(onEnd);
    }

    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('keydown', function (e) {
        state.keys[e.code] = true;
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (!state.jump) {
            state.jumpPressed = true;
          }
          state.jump = true;
        }
      });
      window.addEventListener('keyup', function (e) {
        state.keys[e.code] = false;
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          state.jump = false;
        }
      });
    }

    SLH.input = {
      read: function () {
        var left = state.left || state.keys.ArrowLeft || state.keys.KeyA;
        var right = state.right || state.keys.ArrowRight || state.keys.KeyD;
        var jump = state.jump;
        var jumpPressed = state.jumpPressed;
        state.jumpPressed = false;
        return { left: !!left, right: !!right, jump: !!jump, jumpPressed: !!jumpPressed };
      }
    };
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
