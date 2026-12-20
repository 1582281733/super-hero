(function (root) {
  var SLH = root.SLH || (root.SLH = {});

  var IMAGE_LIST = {
    title: 'images/title_bg.jpg',
    bgGrass: 'images/bg_grass.jpg',
    bgCave: 'images/bg_cave.jpg',
    bgSky: 'images/bg_sky.jpg',
    bgNight: 'images/bg_night.jpg',
    bgCastle: 'images/bg_castle.jpg',
    pIdle: 'images/player_small_idle.png',
    pWalk1: 'images/player_small_walk1.png',
    pWalk2: 'images/player_small_walk2.png',
    pJump: 'images/player_small_jump.png',
    pDead: 'images/player_dead.png',
    bIdle: 'images/player_big_idle.png',
    bJump: 'images/player_big_jump.png',
    enemy: 'images/enemy.png',
    enemyFlat: 'images/enemy_flat.png',
    star: 'images/star.png',
    cloud: 'images/cloud.png',
    pipe: 'images/pipe.png',
    flag: 'images/flag.png',
    btnLeft: 'images/btn_left.png',
    btnRight: 'images/btn_right.png',
    btnJump: 'images/btn_jump.png',
    tileGround: 'images/tile_ground.png',
    tileBrick: 'images/tile_brick.png',
    tileStone: 'images/tile_stone.png',
    tileQuestion: 'images/tile_question.png'
  };

  SLH.images = {};

  function imageSrc(path) {
    if ((typeof window !== 'undefined') && window.location && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      return path + '?v=4';
    }
    return path;
  }

  SLH.loadImages = function (done) {
    var keys = Object.keys(IMAGE_LIST);
    var left = keys.length;
    function one() {
      left -= 1;
      if (left <= 0) {
        done();
      }
    }
    for (var i = 0; i < keys.length; i++) {
      (function (key) {
        var img = tap.createImage();
        img.onload = one;
        img.onerror = one;
        img.src = imageSrc(IMAGE_LIST[key]);
        SLH.images[key] = img;
      })(keys[i]);
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
