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
    if (SLH.isBrowser) {
      return path + '?v=5';
    }
    return path;
  }

  function loadOne(key, done) {
    var finished = false;
    var img = tap.createImage();
    function finish() {
      if (finished) {
        return;
      }
      finished = true;
      done();
    }
    img.onload = finish;
    img.onerror = finish;
    img.src = imageSrc(IMAGE_LIST[key]);
    SLH.images[key] = img;
    setTimeout(finish, 4000);
  }

  SLH.loadImages = function (onTitle, onAll) {
    var keys = Object.keys(IMAGE_LIST);
    var left = keys.length;
    function one(key) {
      if ((key === 'title') && onTitle) {
        onTitle();
      }
      left -= 1;
      if ((left <= 0) && onAll) {
        onAll();
      }
    }
    for (var i = 0; i < keys.length; i++) {
      (function (key) {
        loadOne(key, function () {
          one(key);
        });
      })(keys[i]);
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
