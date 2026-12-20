(function (root) {
  var SLH = root.SLH || (root.SLH = {});
  var CFG = SLH.CFG;
  var TILE = CFG.TILE;

  function clamp(v, a, b) {
    if (v < a) return a;
    if (v > b) return b;
    return v;
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function isSolid(ch) {
    return ch === '#' || ch === 'B' || ch === 'S' || ch === 'Q' || ch === 'P' || ch === 'T';
  }

  function readSystemInfo() {
    try {
      if (typeof tap.getSystemInfoSync === 'function') {
        return tap.getSystemInfoSync() || {};
      }
    } catch (e) {}
    return {};
  }

  function landscapeSize(w, h) {
    if (w < h) {
      return { w: h, h: w };
    }
    return { w: w, h: h };
  }

  function readWindowSize(info, canvas) {
    var winW = info.windowWidth || info.screenWidth || 0;
    var winH = info.windowHeight || info.screenHeight || 0;
    if (!winW || !winH) {
      winW = canvas.width || CFG.VIEW_W;
      winH = canvas.height || CFG.VIEW_H;
    }
    if (!SLH.isBrowser) {
      return landscapeSize(winW, winH);
    }
    return { w: winW, h: winH };
  }

  function pickScreenSize(info, canvas) {
    var win = readWindowSize(info, canvas);
    var dpr = info.pixelRatio || 1;
    if (dpr > 2) {
      dpr = 2;
    }
    if ((canvas.width === win.w) && (canvas.height === win.h) && (dpr > 1)) {
      dpr = 1;
    }
    return {
      winW: win.w,
      winH: win.h,
      dpr: dpr
    };
  }

  function Game() {
    this.canvas = null;
    this.ctx = null;
    this.state = 'loading';
    this.levelIndex = 0;
    this.camX = 0;
    this.scale = 1;
    this.ox = 0;
    this.oy = 0;
    this.screenW = CFG.VIEW_W;
    this.screenH = CFG.VIEW_H;
    this.layout = {
      left: { x: 62, y: 492, r: 38 },
      right: { x: 152, y: 492, r: 38 },
      jump: { x: 898, y: 488, r: 42 }
    };
    this.viewOffY = 0;
    this.ui = {
      adBtn: { x: 250, y: 318, w: 200, h: 58 },
      retryBtn: { x: 510, y: 318, w: 200, h: 58 },
      nextBtn: { x: 380, y: 330, w: 200, h: 58 }
    };
    this.adLeft = 0;
    this.time = 0;
    this.imagesReady = false;
    this.titleReady = false;
    this.loginReady = false;
    this.sceneReported = false;
    this.bootAt = Date.now();
  }

  Game.prototype.bootCanvas = function () {
    SLH.installAdapter();
    this.canvas = tap.createCanvas();
    this.ctx = this.canvas.getContext('2d');
    this.syncScreen();
    this.bindResize();
  };

  Game.prototype.syncScreen = function () {
    var size = pickScreenSize(readSystemInfo(), this.canvas);
    var bufW = Math.round(size.winW * size.dpr);
    var bufH = Math.round(size.winH * size.dpr);
    if (this.canvas.width !== bufW || this.canvas.height !== bufH) {
      this.canvas.width = bufW;
      this.canvas.height = bufH;
    }
    this.screenW = size.winW;
    this.screenH = size.winH;
    this.dpr = size.dpr;
    this.touchWinW = size.winW;
    this.touchWinH = size.winH;
    this.resizeView();
  };

  Game.prototype.refreshScreen = function () {
    var size = pickScreenSize(readSystemInfo(), this.canvas);
    var bufW = Math.round(size.winW * size.dpr);
    var bufH = Math.round(size.winH * size.dpr);
    if ((this.screenW === size.winW) && (this.screenH === size.winH) && (this.dpr === size.dpr) && (this.canvas.width === bufW) && (this.canvas.height === bufH)) {
      return;
    }
    this.syncScreen();
  };

  Game.prototype.bindResize = function () {
    var self = this;
    function onResize() {
      self.syncScreen();
    }
    if (typeof tap.onWindowResize === 'function') {
      tap.onWindowResize(onResize);
    }
    if (typeof window === 'undefined' || !window.addEventListener) {
      return;
    }
    window.addEventListener('resize', onResize);
  };

  Game.prototype.resizeView = function () {
    this.scale = Math.min(this.screenW / CFG.VIEW_W, this.screenH / CFG.VIEW_H);
    this.ox = (this.screenW - CFG.VIEW_W * this.scale) / 2;
    this.oy = (this.screenH - CFG.VIEW_H * this.scale) / 2;
  };

  Game.prototype.toScreenPoint = function (x, y) {
    var info = readSystemInfo();
    var rawW = info.windowWidth || this.screenW;
    var rawH = info.windowHeight || this.screenH;
    if (!SLH.isBrowser && rawW < rawH && this.screenW > this.screenH) {
      var rotatedX = y;
      var rotatedY = rawW - x;
      x = rotatedX;
      y = rotatedY;
    }
    if (this.touchWinW && this.touchWinW !== this.screenW) {
      x = x * this.screenW / this.touchWinW;
    }
    if (this.touchWinH && this.touchWinH !== this.screenH) {
      y = y * this.screenH / this.touchWinH;
    }
    return { x: x, y: y };
  };

  Game.prototype.toView = function (x, y) {
    var p = this.toScreenPoint(x, y);
    return {
      x: (p.x - this.ox) / this.scale,
      y: (p.y - this.oy) / this.scale
    };
  };

  Game.prototype.tileAt = function (tx, ty) {
    if (ty < 0 || ty >= this.map.length) return '.';
    if (tx < 0 || tx >= this.map[0].length) return '#';
    return this.map[ty][tx];
  };

  Game.prototype.loadLevel = function (index) {
    this.levelIndex = index;
    var def = SLH.LEVELS[index];
    this.levelName = def.name;
    this.bgKey = def.bg;
    this.map = [];
    this.stars = [];
    this.enemies = [];
    this.flag = { x: 0, y: 0, w: 40, h: 140 };
    this.starGot = 0;
    this.parseMap(def.map);
    this.spawnPlayer();
    this.camX = 0;
    this.state = 'play';
    SLH.playBgm();
  };

  Game.prototype.parseMap = function (rows) {
    this.mapW = rows[0].length * TILE;
    this.mapH = rows.length * TILE;
    this.viewOffY = CFG.VIEW_H - this.mapH - 86;
    for (var y = 0; y < rows.length; y++) {
      var line = rows[y].split('');
      for (var x = 0; x < line.length; x++) {
        this.spawnCell(line, x, y);
      }
      this.map.push(line);
    }
  };

  Game.prototype.spawnCell = function (line, x, y) {
    var ch = line[x];
    var px = x * TILE;
    var py = y * TILE;
    if (ch === '@') {
      this.startX = px + 8;
      this.startY = py - 8;
      line[x] = '.';
    } else if (ch === '*') {
      this.stars.push({ x: px + 8, y: py + 8, w: 32, h: 32, taken: false, bob: x });
      line[x] = '.';
    } else if (ch === 'E') {
      this.enemies.push({
        x: px + 4, y: py + 8, w: 40, h: 36,
        vx: -1.15, alive: true, flat: 0
      });
      line[x] = '.';
    } else if (ch === 'F') {
      this.flag.x = px + 8;
      this.flag.y = py - 92;
      line[x] = '.';
    }
  };

  Game.prototype.spawnPlayer = function () {
    this.player = {
      x: this.startX,
      y: this.startY,
      w: 30,
      h: 44,
      vx: 0,
      vy: 0,
      onGround: false,
      big: false,
      face: 1,
      hold: 0,
      inv: 0,
      walk: 0,
      safeX: this.startX,
      safeY: this.startY
    };
  };

  Game.prototype.applySize = function () {
    var p = this.player;
    if (p.big) {
      p.w = 36;
      p.h = 58;
    } else {
      p.w = 30;
      p.h = 44;
    }
  };

  Game.prototype.readMove = function (input) {
    var p = this.player;
    p.vx = 0;
    if (input.left) {
      p.vx = -CFG.MOVE_SPEED;
      p.face = -1;
    }
    if (input.right) {
      p.vx = CFG.MOVE_SPEED;
      p.face = 1;
    }
  };

  Game.prototype.readJump = function (input) {
    var p = this.player;
    if (input.jumpPressed && p.onGround) {
      p.vy = CFG.JUMP_SPEED;
      p.onGround = false;
      p.hold = CFG.HOLD_FRAMES;
      SLH.playSfx('jump');
    }
    if (input.jump && p.hold > 0 && p.vy < 0) {
      p.vy -= CFG.HOLD_BOOST;
      p.hold -= 1;
    } else {
      p.hold = 0;
    }
  };

  Game.prototype.moveActorX = function (actor) {
    actor.x += actor.vx;
    var box = { x: actor.x, y: actor.y, w: actor.w, h: actor.h };
    this.resolveX(actor, box);
  };

  Game.prototype.resolveX = function (actor, box) {
    var range = this.tileRange(box);
    for (var ty = range.y1; ty <= range.y2; ty++) {
      for (var tx = range.x1; tx <= range.x2; tx++) {
        this.pushOutX(actor, tx, ty);
      }
    }
  };

  Game.prototype.pushOutX = function (actor, tx, ty) {
    if (!isSolid(this.tileAt(tx, ty))) return;
    var tile = { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE };
    var box = { x: actor.x, y: actor.y, w: actor.w, h: actor.h };
    if (!overlap(box, tile)) return;
    if (actor.vx > 0) actor.x = tile.x - actor.w;
    else if (actor.vx < 0) actor.x = tile.x + TILE;
    actor.vx = 0;
  };

  Game.prototype.moveActorY = function (actor) {
    actor.vy += CFG.GRAVITY;
    if (actor.vy > CFG.MAX_FALL) actor.vy = CFG.MAX_FALL;
    actor.y += actor.vy;
    actor.onGround = false;
    var box = { x: actor.x, y: actor.y, w: actor.w, h: actor.h };
    this.resolveY(actor, box);
  };

  Game.prototype.resolveY = function (actor, box) {
    var range = this.tileRange(box);
    for (var ty = range.y1; ty <= range.y2; ty++) {
      for (var tx = range.x1; tx <= range.x2; tx++) {
        this.pushOutY(actor, tx, ty);
      }
    }
  };

  Game.prototype.pushOutY = function (actor, tx, ty) {
    if (!isSolid(this.tileAt(tx, ty))) return;
    var tile = { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE };
    var box = { x: actor.x, y: actor.y, w: actor.w, h: actor.h };
    if (!overlap(box, tile)) return;
    if (actor.vy > 0) {
      actor.y = tile.y - actor.h;
      actor.onGround = true;
    } else if (actor.vy < 0) {
      actor.y = tile.y + TILE;
    }
    actor.vy = 0;
  };

  Game.prototype.tileRange = function (box) {
    return {
      x1: Math.floor(box.x / TILE) - 1,
      y1: Math.floor(box.y / TILE) - 1,
      x2: Math.floor((box.x + box.w) / TILE) + 1,
      y2: Math.floor((box.y + box.h) / TILE) + 1
    };
  };

  Game.prototype.updatePlayer = function (input) {
    var p = this.player;
    this.readMove(input);
    this.readJump(input);
    this.moveActorX(p);
    this.moveActorY(p);
    p.x = clamp(p.x, 0, this.mapW - p.w);
    if (p.onGround) {
      p.safeX = p.x;
      p.safeY = p.y;
    }
    if (p.vx !== 0) p.walk += 0.22;
    if (p.inv > 0) p.inv -= 1;
    if (p.y > this.mapH + 80) this.die();
  };

  Game.prototype.enemyBlocked = function (e, nx) {
    var footX = (e.vx > 0) ? (nx + e.w + 2) : (nx - 2);
    var tx = Math.floor(footX / TILE);
    var ty = Math.floor((e.y + e.h + 2) / TILE);
    var wallX = Math.floor(((e.vx > 0) ? (nx + e.w) : nx) / TILE);
    var wallY = Math.floor((e.y + e.h / 2) / TILE);
    if (isSolid(this.tileAt(wallX, wallY))) return true;
    if (!isSolid(this.tileAt(tx, ty))) return true;
    return false;
  };

  Game.prototype.updateEnemies = function () {
    for (var i = 0; i < this.enemies.length; i++) {
      this.stepEnemy(this.enemies[i]);
    }
  };

  Game.prototype.stepEnemy = function (e) {
    if (!e.alive) {
      if (e.flat > 0) e.flat -= 1;
      return;
    }
    var nx = e.x + e.vx;
    if (this.enemyBlocked(e, nx)) {
      e.vx = -e.vx;
    } else {
      e.x = nx;
    }
    e.vy = (e.vy || 0) + CFG.GRAVITY;
    e.y += e.vy;
    e.onGround = false;
    this.resolveY(e, { x: e.x, y: e.y, w: e.w, h: e.h });
  };

  Game.prototype.updateStars = function () {
    var p = this.player;
    for (var i = 0; i < this.stars.length; i++) {
      var s = this.stars[i];
      if (s.taken) continue;
      if (overlap(p, s)) this.takeStar(s);
    }
  };

  Game.prototype.takeStar = function (s) {
    s.taken = true;
    this.starGot += 1;
    SLH.playSfx('star');
    if ((this.starGot >= CFG.STAR_NEED) && !this.player.big) {
      this.player.big = true;
      this.player.y -= 14;
      this.applySize();
      SLH.playSfx('grow');
    }
  };

  Game.prototype.checkCombat = function () {
    var p = this.player;
    for (var i = 0; i < this.enemies.length; i++) {
      this.hitEnemy(p, this.enemies[i]);
    }
    if (overlap(p, this.flag)) this.clearLevel();
  };

  Game.prototype.hitEnemy = function (p, e) {
    if (!e.alive) return;
    if (!overlap(p, e)) return;
    var stomp = (p.vy > 1) && ((p.y + p.h - e.y) < 20);
    if (stomp) {
      e.alive = false;
      e.flat = 40;
      e.h = 16;
      p.vy = -7.2;
      SLH.playSfx('stomp');
      return;
    }
    this.hurtPlayer();
  };

  Game.prototype.hurtPlayer = function () {
    var p = this.player;
    if (p.inv > 0) return;
    if (p.big) {
      p.big = false;
      this.applySize();
      p.inv = 90;
      SLH.playSfx('hurt');
      return;
    }
    this.die();
  };

  Game.prototype.die = function () {
    if (this.state !== 'play') return;
    this.state = 'dead';
    SLH.playSfx('die');
    SLH.stopBgm();
  };

  Game.prototype.revive = function () {
    var p = this.player;
    p.x = p.safeX;
    p.y = p.safeY;
    p.vx = 0;
    p.vy = 0;
    p.inv = 120;
    this.state = 'play';
    SLH.playBgm();
  };

  Game.prototype.clearLevel = function () {
    if (this.state !== 'play') return;
    SLH.playSfx('win');
    SLH.stopBgm();
    if (this.levelIndex >= SLH.LEVELS.length - 1) {
      this.state = 'victory';
    } else {
      this.state = 'clear';
    }
  };

  Game.prototype.startAd = function () {
    SLH.playSfx('click');
    SLH.showRewardedAd(this);
  };

  Game.prototype.inRect = function (p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  };

  Game.prototype.reportReady = function () {
    if (this.sceneReported) {
      return;
    }
    this.sceneReported = true;
    try {
      if (typeof tap !== 'undefined' && typeof tap.reportScene === 'function') {
        tap.reportScene({
          sceneId: 7,
          costTime: Date.now() - this.bootAt
        });
      }
    } catch (e) {}
  };

  Game.prototype.tryEnterTitle = function () {
    if (this.titleReady && this.loginReady && this.state === 'loading') {
      this.state = 'title';
      this.reportReady();
    }
  };

  Game.prototype.startLogin = function () {
    var self = this;
    this.loginReady = false;
    this.state = 'loading';
    SLH.login(function () {
      self.loginReady = true;
      self.tryEnterTitle();
    }, function () {
      if (self.state === 'loading') {
        self.state = 'loginFail';
      }
    });
    setTimeout(function () {
      if (!self.loginReady && self.state === 'loading') {
        self.loginReady = true;
        self.tryEnterTitle();
      }
    }, 3500);
  };

  Game.prototype.onPointer = function (touch) {
    if (!touch) return;
    SLH.unlockAudio();
    var p = this.toView(touch.clientX, touch.clientY);
    if (this.state === 'loginFail') {
      this.startLogin();
      return;
    }
    if (this.state === 'title') {
      if (!this.imagesReady) {
        return;
      }
      SLH.playSfx('click');
      this.loadLevel(0);
      return;
    }
    if (this.state === 'dead') {
      this.onDeadTap(p);
      return;
    }
    if (this.state === 'clear') {
      this.loadLevel(this.levelIndex + 1);
      return;
    }
    if (this.state === 'victory') {
      this.state = 'title';
    }
  };

  Game.prototype.onDeadTap = function (p) {
    if (this.inRect(p, this.ui.adBtn)) {
      this.startAd();
      return;
    }
    if (this.inRect(p, this.ui.retryBtn)) {
      SLH.playSfx('click');
      this.loadLevel(this.levelIndex);
    }
  };

  Game.prototype.updateAd = function (dt) {
    this.adLeft -= dt;
    if (this.adLeft <= 0) this.revive();
  };

  Game.prototype.updateCamera = function () {
    var target = this.player.x - CFG.VIEW_W * 0.35;
    this.camX = clamp(target, 0, Math.max(0, this.mapW - CFG.VIEW_W));
  };

  Game.prototype.update = function (dt) {
    this.time += 1;
    this.refreshScreen();
    if (this.state === 'ad' && SLH.isBrowser) {
      this.updateAd(dt);
      return;
    }
    if (this.state !== 'play') return;
    var input = SLH.input.read();
    this.updatePlayer(input);
    if (this.state !== 'play') return;
    this.updateEnemies();
    this.updateStars();
    this.checkCombat();
    this.updateCamera();
  };

  Game.prototype.drawBg = function () {
    var ctx = this.ctx;
    var img = SLH.images[this.bgKey] || SLH.images.title;
    ctx.drawImage(img, 0, 0, CFG.VIEW_W, CFG.VIEW_H);
    var cloud = SLH.images.cloud;
    var shift = this.camX * 0.25;
    ctx.drawImage(cloud, 80 - (shift % 420), 28, 160, 96);
    ctx.drawImage(cloud, 420 - (shift % 520), 62, 140, 84);
    ctx.drawImage(cloud, 760 - (shift % 480), 22, 150, 90);
  };

  Game.prototype.drawTile = function (ch, x, y) {
    var ctx = this.ctx;
    var img = null;
    if (ch === '#') img = SLH.images.tileGround;
    else if (ch === 'B') img = SLH.images.tileBrick;
    else if (ch === 'S') img = SLH.images.tileStone;
    else if (ch === 'Q') img = SLH.images.tileQuestion;
    if (img) ctx.drawImage(img, x, y, TILE, TILE);
  };

  Game.prototype.drawMap = function () {
    var x1 = Math.floor(this.camX / TILE);
    var x2 = Math.ceil((this.camX + CFG.VIEW_W) / TILE);
    for (var y = 0; y < this.map.length; y++) {
      for (var x = x1; x <= x2; x++) {
        this.drawCell(x, y);
      }
    }
  };

  Game.prototype.drawCell = function (x, y) {
    var ch = this.tileAt(x, y);
    var px = x * TILE - this.camX;
    var py = this.worldY(y * TILE);
    if (ch === 'T' && this.tileAt(x - 1, y) !== 'T') {
      this.ctx.drawImage(SLH.images.pipe, px, py, TILE * 2, TILE * 2 + 12);
      return;
    }
    if (ch === 'T') return;
    if (ch === 'P') return;
    this.drawTile(ch, px, py);
  };

  Game.prototype.worldY = function (y) {
    return y + this.viewOffY;
  };

  Game.prototype.drawStars = function () {
    var ctx = this.ctx;
    for (var i = 0; i < this.stars.length; i++) {
      var s = this.stars[i];
      if (s.taken) continue;
      var bob = Math.sin((this.time + s.bob * 8) / 10) * 4;
      ctx.drawImage(SLH.images.star, s.x - this.camX, this.worldY(s.y + bob), 32, 32);
    }
  };

  Game.prototype.drawEnemies = function () {
    var ctx = this.ctx;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (!e.alive && e.flat <= 0) continue;
      var img = e.alive ? SLH.images.enemy : SLH.images.enemyFlat;
      var h = e.alive ? 44 : 26;
      var w = e.alive ? 56 : 60;
      ctx.drawImage(img, e.x - this.camX - 8, this.worldY(e.y + e.h - h), w, h);
    }
  };

  Game.prototype.playerSprite = function () {
    var p = this.player;
    if (this.state === 'dead') return SLH.images.pDead;
    if (!p.onGround) return p.big ? SLH.images.bJump : SLH.images.pJump;
    if (p.big) return SLH.images.bIdle;
    if (p.vx !== 0) {
      return ((Math.floor(p.walk) % 2) === 0) ? SLH.images.pWalk1 : SLH.images.pWalk2;
    }
    return SLH.images.pIdle;
  };

  Game.prototype.drawPlayer = function () {
    var p = this.player;
    if ((p.inv > 0) && ((Math.floor(this.time / 4) % 2) === 0) && this.state === 'play') {
      return;
    }
    var img = this.playerSprite();
    var dw = p.big ? 76 : 60;
    var dh = p.big ? 76 : 60;
    if (this.state === 'dead') {
      dw = 64;
      dh = 64;
    }
    var dx = p.x - this.camX + p.w / 2;
    var dy = this.worldY(p.y + p.h);
    var ctx = this.ctx;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(p.face, 1);
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
  };

  Game.prototype.drawFlag = function () {
    this.ctx.drawImage(
      SLH.images.flag,
      this.flag.x - this.camX,
      this.worldY(this.flag.y),
      48,
      140
    );
  };

  Game.prototype.drawHud = function () {
    var ctx = this.ctx;
    ctx.fillStyle = 'rgba(20,12,8,0.45)';
    ctx.fillRect(16, 12, 430, 40);
    ctx.fillStyle = '#fff4d2';
    ctx.font = '20px sans-serif';
    ctx.fillText(this.levelName || '', 28, 38);
    ctx.drawImage(SLH.images.star, 250, 16, 28, 28);
    ctx.fillText(this.starGot + '/' + CFG.STAR_NEED, 284, 38);
    ctx.fillText(this.player.big ? '巨大' : '普通', 360, 38);
  };

  Game.prototype.drawBtn = function (img, btn, pressed) {
    var ctx = this.ctx;
    ctx.globalAlpha = pressed ? 0.7 : 0.92;
    ctx.drawImage(img, btn.x - btn.r, btn.y - btn.r, btn.r * 2, btn.r * 2);
    ctx.globalAlpha = 1;
  };

  Game.prototype.drawControls = function () {
    if (this.state !== 'play') return;
    this.drawBtn(SLH.images.btnLeft, this.layout.left, false);
    this.drawBtn(SLH.images.btnRight, this.layout.right, false);
    this.drawBtn(SLH.images.btnJump, this.layout.jump, false);
  };

  Game.prototype.drawPanel = function (title, sub) {
    var ctx = this.ctx;
    ctx.fillStyle = 'rgba(12,8,6,0.62)';
    ctx.fillRect(0, 0, CFG.VIEW_W, CFG.VIEW_H);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '40px sans-serif';
    ctx.fillText(title, 300, 210);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#fff4d2';
    ctx.fillText(sub, 300, 255);
  };

  Game.prototype.drawUiBtn = function (r, text, color) {
    var ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#2a1608';
    ctx.font = '24px sans-serif';
    ctx.fillText(text, r.x + 28, r.y + 38);
  };

  Game.prototype.drawOverlay = function () {
    if (this.state === 'bootFail') {
      this.drawPanel('启动失败', this.bootError || '请重新扫码进入');
      return;
    }
    if (this.state === 'loginFail') {
      this.drawPanel('登录失败', '点击屏幕重新登录');
      return;
    }
    if (this.state === 'title') {
      if (SLH.images.title) {
        this.ctx.drawImage(SLH.images.title, 0, 0, CFG.VIEW_W, CFG.VIEW_H);
      }
      this.drawPanel('星跃英雄', this.imagesReady ? '点击屏幕开始冒险' : '正在准备关卡...');
      return;
    }
    if (this.state === 'dead') {
      this.drawPanel('闯关失败', '看广告可原地复活，或重开本关');
      this.drawUiBtn(this.ui.adBtn, '看广告复活', '#f0c14a');
      this.drawUiBtn(this.ui.retryBtn, '重开本关', '#e8d7b0');
      return;
    }
    if (this.state === 'ad') {
      this.drawPanel('广告播放中', '完整观看后即可复活');
      return;
    }
    if (this.state === 'clear') {
      this.drawPanel('关卡通过', '点击进入下一关');
      return;
    }
    if (this.state === 'victory') {
      this.drawPanel('全部通关', '点击返回标题');
    }
  };

  Game.prototype.drawLoading = function () {
    var ctx = this.ctx;
    ctx.fillStyle = '#1b2430';
    ctx.fillRect(0, 0, CFG.VIEW_W, CFG.VIEW_H);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText(this.imagesReady ? '正在登录...' : '加载中...', 400, 270);
  };

  Game.prototype.isMenuState = function () {
    return this.state === 'title' || this.state === 'victory' || this.state === 'loginFail' || this.state === 'bootFail';
  };

  Game.prototype.draw = function () {
    var ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.screenW, this.screenH);
    ctx.save();
    ctx.translate(this.ox, this.oy);
    ctx.scale(this.scale, this.scale);
    if (this.state === 'loading') {
      this.drawLoading();
    } else if (this.isMenuState()) {
      this.drawOverlay();
    } else {
      this.drawBg();
      this.drawMap();
      this.drawFlag();
      this.drawStars();
      this.drawEnemies();
      this.drawPlayer();
      this.drawHud();
      this.drawControls();
      if (this.state !== 'play') this.drawOverlay();
    }
    ctx.restore();
  };

  Game.prototype.loop = function () {
    var self = this;
    var last = Date.now();
    function frame() {
      var now = Date.now();
      var dt = now - last;
      last = now;
      try {
        self.update(dt);
        self.draw();
      } catch (e) {
        self.state = 'bootFail';
        self.bootError = (e && e.message) ? e.message : '绘制失败';
        try {
          self.draw();
        } catch (e2) {}
      }
      self.schedule(frame);
    }
    this.schedule = function (cb) {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(cb);
        return;
      }
      setTimeout(cb, 16);
    };
    frame();
  };

  SLH.boot = function () {
    var game = new Game();
    SLH.game = game;
    try {
      game.bootCanvas();
      game.loop();
      SLH.createInput(game);
      SLH.loadImages(function () {
        game.titleReady = true;
        game.tryEnterTitle();
      }, function () {
        game.imagesReady = true;
      });
      game.startLogin();
    } catch (e) {
      game.state = 'bootFail';
      game.bootError = (e && e.message) ? e.message : '启动失败';
      try {
        if (game.ctx) {
          game.draw();
        }
      } catch (e2) {}
    }
  };
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
