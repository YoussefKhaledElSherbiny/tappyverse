(function () {
  var W = 440, H = 440, N = 4, PAD = 14, CELL = (W - PAD * (N + 1)) / N;
  var grid, tiles, ghosts, nextId, won, moveCool, maxTile, moveCount;
  var undoSnap, undoReady, undoUsed;
  var COLORS = {
    2: ['#fff1d6', '#7a5a3a'], 4: ['#ffe0a8', '#7a5a3a'], 8: ['#ffb36b', '#fff'], 16: ['#ff8a5c', '#fff'],
    32: ['#ff5f6d', '#fff'], 64: ['#ff4d3a', '#fff'], 128: ['#ff6b5a', '#fff'], 256: ['#2850ff', '#fff'],
    512: ['#4f8bff', '#fff'], 1024: ['#22c3e6', '#fff'], 2048: ['#18d39e', '#fff'], 4096: ['#ffcf33', '#5a3b00']
  };
  function pos(i) { return PAD + i * (CELL + PAD); }
  function cloneGrid() {
    var g = [];
    for (var r = 0; r < N; r++) {
      g[r] = [];
      for (var c = 0; c < N; c++) g[r][c] = grid[r][c];
    }
    return g;
  }
  function cloneTiles() {
    return tiles.map(function (t) {
      return { id: t.id, v: t.v, dv: t.dv, r: t.r, c: t.c, x: t.x, y: t.y, scale: t.scale, pop: t.pop, mergeT: t.mergeT || 0 };
    });
  }
  function syncGridFromTiles() {
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) grid[r][c] = null;
    tiles.forEach(function (t) { grid[t.r][t.c] = t; });
  }
  function saveUndo(g) {
    undoSnap = {
      grid: cloneGrid(),
      tiles: cloneTiles(),
      ghosts: [],
      score: g.score,
      nextId: nextId,
      maxTile: maxTile,
      moveCount: moveCount
    };
    undoReady = true;
    undoUsed = false;
  }
  function doUndo(g) {
    if (!undoReady || undoUsed || !undoSnap || moveCool > 0) return;
    grid = undoSnap.grid;
    tiles = undoSnap.tiles;
    ghosts = [];
    nextId = undoSnap.nextId;
    maxTile = undoSnap.maxTile;
    moveCount = undoSnap.moveCount;
    g.setScore(undoSnap.score);
    undoUsed = true;
    moveCool = 0.12;
    TV.sfx.tap();
    g.shake(2);
  }
  function addRandom() {
    var empty = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!grid[r][c]) empty.push([r, c]);
    if (!empty.length) return;
    var e = empty[(Math.random() * empty.length) | 0];
    var t = { id: nextId++, v: Math.random() < 0.9 ? 2 : 4, r: e[0], c: e[1], x: pos(e[1]), y: pos(e[0]), scale: 0, pop: 0 };
    t.dv = t.v; grid[e[0]][e[1]] = t; tiles.push(t);
  }
  function canMove() {
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var t = grid[r][c]; if (!t) return true;
      if (c < N - 1 && grid[r][c + 1] && grid[r][c + 1].v === t.v) return true;
      if (r < N - 1 && grid[r + 1][c] && grid[r + 1][c].v === t.v) return true;
    }
    return false;
  }
  function move(g, dir) {
    if (moveCool > 0) return;
    saveUndo(g);
    var dr = dir === 'up' ? -1 : dir === 'down' ? 1 : 0, dc = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    var rows = [0, 1, 2, 3], cols = [0, 1, 2, 3];
    if (dr === 1) rows.reverse(); if (dc === 1) cols.reverse();
    var moved = false, merged = {}, gained = 0, best = 0;
    rows.forEach(function (r) { cols.forEach(function (c) {
      var t = grid[r][c]; if (!t) return;
      var nr = r, nc = c;
      while (true) {
        var tr = nr + dr, tc = nc + dc;
        if (tr < 0 || tr >= N || tc < 0 || tc >= N || grid[tr][tc]) break;
        nr = tr; nc = tc;
      }
      var br = nr + dr, bc = nc + dc;
      var nxt = (br >= 0 && br < N && bc >= 0 && bc < N) ? grid[br][bc] : null;
      if (nxt && nxt.v === t.v && !merged[nxt.id]) {
        grid[r][c] = null; nxt.v *= 2; merged[nxt.id] = 1; nxt.mergeT = 0.1;
        t.tr = br; t.tc = bc; ghosts.push(t); tiles.splice(tiles.indexOf(t), 1);
        gained += nxt.v; best = Math.max(best, nxt.v); maxTile = Math.max(maxTile, nxt.v); moved = true;
      } else if (nr !== r || nc !== c) {
        grid[r][c] = null; grid[nr][nc] = t; t.r = nr; t.c = nc; moved = true;
      }
    }); });
    if (!moved) {
      undoSnap = null; undoReady = false;
      g.shake(3); return;
    }
    moveCount++;
    moveCool = 0.09;
    TV.sfx.tap();
    if (gained) {
      g.addScore(gained);
      var lvl = Math.log2(best);
      setTimeout(function () { TV.sfx.merge(lvl); }, 80);
      if (best >= 512) {
        g.shake(Math.min(16, 8 + lvl));
        g.flash = Math.min(0.55, 0.25 + lvl * 0.04);
      } else if (best >= 128) g.shake(Math.min(10, lvl));
      if (best === 2048 && !won) {
        won = true;
        setTimeout(function () { g.fx.text(W / 2, H / 2, '2048!', '#ffcf33', 72); TV.sfx.power(); }, 150);
      }
    }
    setTimeout(function () { if (g.state !== 'play') return; addRandom(); if (!canMove()) setTimeout(function () { g.over(); }, 400); }, 100);
  }
  TV.createGame({
    slug: 'number-merge', title: 'Number Merge', width: W, height: H,
    help: 'Swipe or use the arrow keys.<br>Merge matching numbers to reach 2048 — then <b>keep going</b>!<br><b>Space</b> undoes your last move (once per new tile spawn).',
    revive: function (g) { tiles.sort(function (a, b) { return a.v - b.v; }); tiles.splice(0, Math.min(4, tiles.length - 1)); syncGridFromTiles(); undoReady = false; undoSnap = null; moveCool = 0.2; },
    reset: function (g) {
      grid = []; for (var r = 0; r < N; r++) grid.push([null, null, null, null]);
      tiles = []; ghosts = []; nextId = 1; won = false; moveCool = 0;
      maxTile = 0; moveCount = 0; undoSnap = null; undoReady = false; undoUsed = false;
      addRandom(); addRandom();
      tiles.forEach(function (t) { maxTile = Math.max(maxTile, t.v); });
      undoReady = false; undoSnap = null;
    },
    onSwipe: function (g, d) { move(g, d); },
    onKey: function (g, k) {
      if (k === 'action') doUndo(g);
      else move(g, k);
    },
    idle: function (g, dt) {
      moveCool -= dt;
      var k = 1 - Math.pow(0.000001, dt);
      tiles.forEach(function (t) {
        t.x += (pos(t.c) - t.x) * k; t.y += (pos(t.r) - t.y) * k;
        t.scale += (1 - t.scale) * Math.min(1, dt * 14);
        if (t.mergeT > 0) { t.mergeT -= dt; if (t.mergeT <= 0) {
          t.dv = t.v; t.pop = 1;
          var col = (COLORS[t.v] || COLORS[4096])[0];
          g.fx.burst(t.x + CELL / 2, t.y + CELL / 2, [col, '#fff'], 8 + Math.min(20, Math.log2(t.v) * 2), 220, { gravity: 0, life: 0.5 });
        } }
        t.pop = Math.max(0, t.pop - dt * 5);
      });
      for (var i = ghosts.length - 1; i >= 0; i--) {
        var gh = ghosts[i]; gh.x += (pos(gh.tc) - gh.x) * k; gh.y += (pos(gh.tr) - gh.y) * k;
        if (Math.abs(pos(gh.tc) - gh.x) + Math.abs(pos(gh.tr) - gh.y) < 2) ghosts.splice(i, 1);
      }
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#f7faf8'); bg.addColorStop(1, '#e8f1ec');
      TV.roundRect(c, 0, 0, W, H, 22); c.fillStyle = bg; c.fill();
      c.strokeStyle = '#14181c'; c.lineWidth = 3; TV.roundRect(c, 1.5, 1.5, W - 3, H - 3, 20); c.stroke();

      c.font = '700 14px Fredoka, system-ui, sans-serif'; c.textBaseline = 'middle';
      c.textAlign = 'left'; c.fillStyle = '#14181c';
      c.fillText('Best tile: ' + maxTile, 16, 18);
      c.textAlign = 'right';
      c.fillText('Moves ' + moveCount, W - 16, 18);

      if (won) {
        c.textAlign = 'center';
        TV.roundRect(c, W / 2 - 78, 6, 156, 26, 13); c.fillStyle = '#18d39e'; c.fill();
        c.strokeStyle = '#14181c'; c.lineWidth = 2; TV.roundRect(c, W / 2 - 78, 6, 156, 26, 13); c.stroke();
        c.fillStyle = '#fff'; c.font = '700 15px Fredoka, system-ui, sans-serif';
        c.fillText('Keep going!', W / 2, 19);
      }

      var hint = undoReady && !undoUsed ? 'Undo ready' : (undoUsed ? 'Undo used' : '');
      if (hint) {
        c.textAlign = 'right'; c.font = '600 12px Fredoka, system-ui, sans-serif';
        c.fillStyle = undoReady && !undoUsed ? '#2850ff' : 'rgba(20,24,28,.45)';
        c.fillText(hint, W - 16, H - 12);
      }

      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) { TV.roundRect(c, pos(cc), pos(r), CELL, CELL, 14); c.fillStyle = 'rgba(20,24,28,.07)'; c.fill(); }
      ghosts.concat(tiles).forEach(function (t) { drawTile(c, t); });
    }
  });
  function drawTile(c, t) {
    var col = COLORS[t.dv] || COLORS[4096], s = t.scale * (1 + Math.sin(t.pop * Math.PI) * 0.15);
    var cx = t.x + CELL / 2, cy = t.y + CELL / 2, w = CELL * s;
    c.save(); c.translate(cx, cy);
    TV.roundRect(c, -w / 2, -w / 2 + 4, w, w, 14); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill();
    TV.roundRect(c, -w / 2, -w / 2, w, w, 14); c.fillStyle = col[0]; c.fill();
    TV.roundRect(c, -w / 2 + 6, -w / 2 + 5, w - 12, w * 0.32, 10); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill();
    if (t.dv >= 128) { c.strokeStyle = '#14181c'; c.lineWidth = 3; TV.roundRect(c, -w / 2, -w / 2, w, w, 14); c.stroke(); }
    var digits = String(t.dv).length;
    c.font = '800 ' + Math.round((digits < 3 ? 46 : digits < 4 ? 38 : 30) * s) + 'px Fredoka, system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col[1];
    c.fillText(t.dv, 0, 3);
    c.restore();
  }
})();