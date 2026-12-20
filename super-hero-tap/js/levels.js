(function (root) {
  var SLH = root.SLH || (root.SLH = {});
  var ROWS = SLH.CFG.ROWS;

  function emptyMap(w) {
    var map = [];
    for (var y = 0; y < ROWS; y++) {
      var row = [];
      for (var x = 0; x < w; x++) {
        row.push('.');
      }
      map.push(row);
    }
    return map;
  }

  function put(map, x, y, ch) {
    if (y < 0 || y >= map.length) {
      return;
    }
    if (x < 0 || x >= map[0].length) {
      return;
    }
    map[y][x] = ch;
  }

  function ground(map, x1, x2) {
    for (var x = x1; x <= x2; x++) {
      put(map, x, 10, '#');
    }
  }

  function fill(map, x, y, w, h, ch) {
    for (var j = 0; j < h; j++) {
      for (var i = 0; i < w; i++) {
        put(map, x + i, y + j, ch);
      }
    }
  }

  function pipe(map, x, topY) {
    put(map, x, topY, 'T');
    put(map, x + 1, topY, 'T');
    for (var y = topY + 1; y <= 9; y++) {
      put(map, x, y, 'P');
      put(map, x + 1, y, 'P');
    }
  }

  function toStrings(map) {
    var out = [];
    for (var y = 0; y < map.length; y++) {
      out.push(map[y].join(''));
    }
    return out;
  }

  function level1() {
    var m = emptyMap(78);
    ground(m, 0, 20);
    ground(m, 24, 41);
    ground(m, 45, 77);
    fill(m, 8, 7, 3, 1, 'B');
    fill(m, 16, 6, 4, 1, 'S');
    fill(m, 28, 7, 3, 1, 'B');
    fill(m, 33, 5, 3, 1, 'S');
    fill(m, 50, 7, 4, 1, 'B');
    fill(m, 58, 6, 3, 1, 'S');
    fill(m, 64, 4, 3, 1, 'S');
    pipe(m, 70, 8);
    put(m, 3, 9, '@');
    put(m, 9, 6, '*');
    put(m, 17, 5, '*');
    put(m, 29, 6, '*');
    put(m, 34, 4, '*');
    put(m, 52, 6, '*');
    put(m, 65, 3, '*');
    put(m, 12, 9, 'E');
    put(m, 30, 9, 'E');
    put(m, 54, 9, 'E');
    put(m, 74, 9, 'F');
    return toStrings(m);
  }

  function level2() {
    var m = emptyMap(86);
    ground(m, 0, 18);
    ground(m, 22, 36);
    ground(m, 40, 55);
    ground(m, 59, 85);
    fill(m, 6, 7, 5, 1, 'B');
    fill(m, 12, 5, 3, 1, 'S');
    fill(m, 25, 7, 2, 1, 'B');
    fill(m, 28, 5, 4, 1, 'B');
    fill(m, 33, 3, 3, 1, 'S');
    fill(m, 43, 7, 3, 1, 'S');
    fill(m, 48, 5, 3, 1, 'B');
    fill(m, 52, 3, 2, 1, 'S');
    fill(m, 62, 7, 4, 1, 'B');
    fill(m, 68, 5, 3, 1, 'S');
    fill(m, 74, 6, 4, 1, 'B');
    pipe(m, 15, 8);
    pipe(m, 37, 7);
    pipe(m, 56, 8);
    put(m, 3, 9, '@');
    put(m, 8, 6, '*');
    put(m, 13, 4, '*');
    put(m, 29, 4, '*');
    put(m, 34, 2, '*');
    put(m, 49, 4, '*');
    put(m, 69, 4, '*');
    put(m, 76, 5, '*');
    put(m, 10, 9, 'E');
    put(m, 26, 9, 'E');
    put(m, 32, 9, 'E');
    put(m, 46, 9, 'E');
    put(m, 64, 9, 'E');
    put(m, 72, 9, 'E');
    put(m, 82, 9, 'F');
    return toStrings(m);
  }

  function level3() {
    var m = emptyMap(92);
    ground(m, 0, 10);
    ground(m, 84, 91);
    fill(m, 12, 8, 4, 1, 'S');
    fill(m, 18, 6, 3, 1, 'S');
    fill(m, 23, 4, 3, 1, 'S');
    fill(m, 28, 7, 4, 1, 'S');
    fill(m, 34, 5, 3, 1, 'S');
    fill(m, 39, 3, 4, 1, 'S');
    fill(m, 45, 6, 3, 1, 'S');
    fill(m, 50, 8, 4, 1, 'S');
    fill(m, 56, 5, 3, 1, 'S');
    fill(m, 61, 3, 3, 1, 'S');
    fill(m, 66, 6, 4, 1, 'S');
    fill(m, 72, 4, 3, 1, 'S');
    fill(m, 77, 7, 4, 1, 'S');
    fill(m, 20, 9, 2, 1, 'B');
    fill(m, 42, 9, 2, 1, 'B');
    fill(m, 63, 9, 2, 1, 'B');
    put(m, 3, 9, '@');
    put(m, 13, 7, '*');
    put(m, 24, 3, '*');
    put(m, 35, 4, '*');
    put(m, 40, 2, '*');
    put(m, 51, 7, '*');
    put(m, 62, 2, '*');
    put(m, 73, 3, '*');
    put(m, 19, 5, 'E');
    put(m, 29, 6, 'E');
    put(m, 46, 5, 'E');
    put(m, 57, 4, 'E');
    put(m, 67, 5, 'E');
    put(m, 78, 6, 'E');
    put(m, 88, 9, 'F');
    return toStrings(m);
  }

  function level4() {
    var m = emptyMap(96);
    ground(m, 0, 14);
    ground(m, 18, 30);
    ground(m, 34, 48);
    ground(m, 52, 66);
    ground(m, 70, 95);
    fill(m, 5, 7, 3, 1, 'B');
    fill(m, 10, 5, 3, 1, 'S');
    fill(m, 20, 7, 2, 1, 'B');
    fill(m, 23, 4, 4, 1, 'S');
    fill(m, 28, 6, 2, 1, 'B');
    fill(m, 36, 7, 3, 1, 'B');
    fill(m, 40, 5, 3, 1, 'S');
    fill(m, 44, 3, 3, 1, 'S');
    fill(m, 54, 7, 4, 1, 'B');
    fill(m, 59, 5, 3, 1, 'S');
    fill(m, 63, 3, 2, 1, 'S');
    fill(m, 72, 7, 3, 1, 'B');
    fill(m, 77, 5, 4, 1, 'S');
    fill(m, 83, 3, 3, 1, 'S');
    fill(m, 88, 6, 3, 1, 'B');
    pipe(m, 31, 8);
    pipe(m, 67, 7);
    put(m, 3, 9, '@');
    put(m, 6, 6, '*');
    put(m, 11, 4, '*');
    put(m, 24, 3, '*');
    put(m, 41, 4, '*');
    put(m, 45, 2, '*');
    put(m, 60, 4, '*');
    put(m, 78, 4, '*');
    put(m, 84, 2, '*');
    put(m, 8, 9, 'E');
    put(m, 21, 9, 'E');
    put(m, 27, 9, 'E');
    put(m, 38, 9, 'E');
    put(m, 46, 9, 'E');
    put(m, 56, 9, 'E');
    put(m, 64, 9, 'E');
    put(m, 75, 9, 'E');
    put(m, 86, 9, 'E');
    put(m, 92, 9, 'F');
    return toStrings(m);
  }

  function level5() {
    var m = emptyMap(104);
    ground(m, 0, 12);
    ground(m, 16, 24);
    ground(m, 28, 38);
    ground(m, 42, 52);
    ground(m, 56, 68);
    ground(m, 72, 82);
    ground(m, 86, 103);
    fill(m, 4, 7, 3, 1, 'B');
    fill(m, 8, 5, 2, 1, 'S');
    fill(m, 13, 6, 2, 1, 'S');
    fill(m, 18, 4, 3, 1, 'S');
    fill(m, 22, 7, 2, 1, 'B');
    fill(m, 26, 5, 2, 1, 'S');
    fill(m, 30, 3, 3, 1, 'S');
    fill(m, 35, 6, 3, 1, 'B');
    fill(m, 40, 4, 2, 1, 'S');
    fill(m, 44, 7, 3, 1, 'B');
    fill(m, 48, 5, 3, 1, 'S');
    fill(m, 53, 3, 2, 1, 'S');
    fill(m, 58, 6, 3, 1, 'B');
    fill(m, 63, 4, 3, 1, 'S');
    fill(m, 69, 5, 2, 1, 'S');
    fill(m, 74, 3, 3, 1, 'S');
    fill(m, 79, 6, 3, 1, 'B');
    fill(m, 84, 4, 2, 1, 'S');
    fill(m, 89, 7, 4, 1, 'B');
    fill(m, 95, 5, 3, 1, 'S');
    pipe(m, 14, 8);
    pipe(m, 54, 7);
    pipe(m, 70, 8);
    put(m, 3, 9, '@');
    put(m, 5, 6, '*');
    put(m, 19, 3, '*');
    put(m, 31, 2, '*');
    put(m, 49, 4, '*');
    put(m, 64, 3, '*');
    put(m, 75, 2, '*');
    put(m, 96, 4, '*');
    put(m, 7, 9, 'E');
    put(m, 19, 9, 'E');
    put(m, 32, 9, 'E');
    put(m, 36, 5, 'E');
    put(m, 46, 9, 'E');
    put(m, 50, 9, 'E');
    put(m, 60, 9, 'E');
    put(m, 66, 9, 'E');
    put(m, 76, 9, 'E');
    put(m, 80, 9, 'E');
    put(m, 91, 9, 'E');
    put(m, 99, 9, 'F');
    return toStrings(m);
  }

  SLH.LEVELS = [
    { name: '第1关 高地起步', bg: 'bgGrass', map: level1() },
    { name: '第2关 晶窟迷途', bg: 'bgCave', map: level2() },
    { name: '第3关 天空浮岛', bg: 'bgSky', map: level3() },
    { name: '第4关 月林迷踪', bg: 'bgNight', map: level4() },
    { name: '第5关 晶城终章', bg: 'bgCastle', map: level5() }
  ];
})((typeof GameGlobal !== 'undefined') ? GameGlobal : ((typeof window !== 'undefined') ? window : this));
