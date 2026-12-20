(function (root) {
  var SLH = root.SLH || (root.SLH = {});
  SLH.CFG = {
    VIEW_W: 960,
    VIEW_H: 540,
    TILE: 48,
    ROWS: 11,
    GRAVITY: 0.58,
    MOVE_SPEED: 4.3,
    JUMP_SPEED: -10.4,
    HOLD_BOOST: 0.42,
    HOLD_FRAMES: 16,
    MAX_FALL: 13,
    STAR_NEED: 5,
    AD_UNIT_ID: '',
    AD_MOCK_MS: 2800
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
