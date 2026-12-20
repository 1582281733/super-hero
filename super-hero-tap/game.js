require('./js/adapter.js');
require('./js/config.js');
require('./js/assets.js');
require('./js/audio.js');
require('./js/input.js');
require('./js/levels.js');
require('./js/login.js');
require('./js/ad.js');
require('./js/main.js');

var root = (typeof GameGlobal !== 'undefined') ? GameGlobal : window;
try {
  root.SLH.boot();
} catch (e) {}
