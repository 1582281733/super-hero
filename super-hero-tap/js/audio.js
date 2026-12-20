(function (root) {
  var SLH = root.SLH || (root.SLH = {});
  var cache = {};
  var bgm = null;
  var unlocked = false;

  function ctx(name) {
    if (!cache[name]) {
      var a = tap.createInnerAudioContext();
      a.src = 'audio/' + name + '.wav';
      cache[name] = a;
    }
    return cache[name];
  }

  SLH.unlockAudio = function () {
    unlocked = true;
  };

  SLH.playSfx = function (name) {
    if (!unlocked) {
      return;
    }
    var a = ctx(name);
    try {
      a.stop();
    } catch (e) {}
    a.play();
  };

  SLH.playBgm = function () {
    if (!unlocked) {
      return;
    }
    if (!bgm) {
      bgm = tap.createInnerAudioContext();
      bgm.src = 'audio/bgm.wav';
      bgm.loop = true;
      bgm.volume = 0.45;
    }
    bgm.play();
  };

  SLH.stopBgm = function () {
    if (bgm) {
      bgm.stop();
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
