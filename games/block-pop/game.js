(function () {
  var W = 440, H = 660, N = 8, CS = 48, GX = (W - N * CS) / 2, GY = 92, TRAY_Y = 548, MINI = 22;
  var COLORS = [['#ff6b5a', '#d63a2a'], ['#ffc94a', '#e09a00'], ['#5ad17a', '#2a9a4a'], ['#4f8bff', '#2350d0'], ['#c77dff', '#8a3fd0'], ['#2fd6c8', '#00968a'], ['#ff7ab6', '#d6337a']];
  var SHAPES = [
    [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 0]], [[0, 1], [1, 0], [1, 1], [2, 1]],
    [[0, 1], [0, 2], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 1], [1, 0], [1, 1], [2, 0]],
    [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[0, 1], [1, 1], [2, 0], [2, 1]]
  ];
  var grid, tray, drag, ghost, streak, clearing, popT;
  function dims(s) { var r = 0, c = 0; s.forEach(function (p) { r = Math.max(r, p[0]); c = Math.max(c, p[1]); }); return { r: r + 1, c: c + 1 }; }
  function newPiece() {
    // Early on, favor friendlier shapes; larger ones grow more common as the board fills.
    var s = SHAPES[TV.randInt(0, SHAPES.length - 1)];
    return { cells: s, d: dims(s), col: TV.randInt(0, COLORS.length - 1), used: false, pop: 0 };
  }
  function refill() { tray = [newPiece(), newPiece(), newPiece()]; }
  function fits(p, r0, c0) {
    for (var i = 0; i < p.cells.length; i++) {
      var r = r0 + p.cells[i][0], c = c0 + p.cells[i][1];
      if (r < 0 || c < 0 || r >= N || c >= N || grid[r][c] >= 0) return false;
    }
    return true;
  }
  function anyFit(p) { for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (fits(p, r, c)) return true; return false; }
  function slotX(i) { return W / 6 + i * W / 3; }
  function cell(c, x, y, s, ci, a) {
    var cc = COLORS[ci];
    c.globalAlpha = a === undefined ? 1 : a;
    TV.roundRect(c, x + 1.5, y + 1.5, s - 3, s - 3, s * 0.18); c.fillStyle = cc[1]; c.fill();
    TV.roundRect(c, x + 1.5, y + 1.5, s - 3, s - 3 - s * 0.12, s * 0.18); c.fillStyle = cc[0]; c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; TV.roundRect(c, x + s * 0.18, y + s * 0.14, s * 0.64, s * 0.16, s * 0.08); c.fill();
    c.globalAlpha = 1;
  }
  function dragTopLeft() { return { x: drag.x - drag.p.d.c * CS / 2, y: drag.y - drag.p.d.r * CS / 2 - 70 }; }
  function computeGhost() {
    ghost = null; if (!drag) return;
    var tl = dragTopLeft(), c0 = Math.round((tl.x - GX) / CS), r0 = Math.round((tl.y - GY) / CS);
    if (fits(drag.p, r0, c0)) ghost = { r: r0, c: c0 };
  }
  function place(g, p, r0, c0) {
    p.cells.forEach(function (q) { grid[r0 + q[0]][c0 + q[1]] = p.col; });
    g.addScore(p.cells.length); TV.sfx.tap();
    var rows = [], cols = [];
    for (var i = 0; i < N; i++) {
      var fr = true, fc = true;
      for (var j = 0; j < N; j++) { if (grid[i][j] < 0) fr = false; if (grid[j][i] < 0) fc = false; }
      if (fr) rows.push(i); if (fc) cols.push(i);
    }
    var lines = rows.length + cols.length;
    if (lines) {
      streak++;
      var cleared = {};
      rows.forEach(function (r) { for (var c = 0; c < N; c++) cleared[r * N + c] = 1; });
      cols.forEach(function (c) { for (var r = 0; r < N; r++) cleared[r * N + c] = 1; });
      Object.keys(cleared).forEach(function (k) {
        var r = (k / N) | 0, c = k % N, ci = grid[r][c];
        clearing.push({ x: GX + c * CS, y: GY + r * CS, col: ci, t: 0 });
        g.fx.burst(GX + c * CS + CS / 2, GY + r * CS + CS / 2, [COLORS[ci][0], '#fff'], 5, 180, { life: 0.5 });
        grid[r][c] = -1;
      });
      var pts = lines * 10 * lines * Math.min(streak, 6);
      g.addScore(pts);
      var label = lines >= 3 ? 'MEGA x' + lines : lines === 2 ? 'DOUBLE!' : 'CLEAR!';
      g.fx.text(W / 2, GY + N * CS / 2, label + (streak > 1 ? '  combo ' + streak : ''), '#fff', lines > 1 ? 34 : 28);
      g.fx.text(W / 2, GY + N * CS / 2 + 38, '+' + pts, '#ffe14a', 26);
      TV.sfx.merge(lines + streak); if (lines > 1) TV.sfx.power();
      g.shake(4 + lines * 3); g.flash = 0.12 * lines;
      var empty = true; for (var a = 0; a < N && empty; a++) for (var b = 0; b < N; b++) if (grid[a][b] >= 0) { empty = false; break; }
      if (empty) { g.addScore(300); g.fx.text(W / 2, GY + 60, 'BOARD CLEAR +300', '#c8f542', 30); TV.sfx.best(); }
    } else streak = 0;
    p.used = true;
    if (tray.every(function (t) { return t.used; })) { refill(); popT = 1; }
    var left = tray.filter(function (t) { return !t.used; });
    if (!left.some(anyFit)) { left.forEach(function (t) { t.dead = true; }); setTimeout(function () { g.over('No moves left'); }, 350); }
  }
  TV.createGame({
    slug: 'block-pop', title: 'Block Pop', width: W, height: H,
    help: 'Drag blocks onto the board.<br>Fill a full row or column to clear it.<br>Clear several at once for combos!',
    canRevive: function (g) { return g.overTitle === 'No moves left'; },
    revive: function (g) { for (var k = 0; k < N; k++) { grid[3][k] = grid[4][k] = grid[k][3] = grid[k][4] = -1; } refill(); streak = 0; popT = 1; },
    reset: function () {
      grid = []; for (var r = 0; r < N; r++) { grid.push([]); for (var c = 0; c < N; c++) grid[r].push(-1); }
      refill(); drag = null; ghost = null; streak = 0; clearing = []; popT = 1;
    },
    onPress: function (g, x, y) {
      if (y < TRAY_Y - 50) return;
      var i = TV.clamp(Math.floor(x / (W / 3)), 0, 2);
      if (tray[i].used) return;
      drag = { i: i, p: tray[i], x: x, y: y }; computeGhost(); TV.sfx.tone(600, 0.05, 'sine', 0.15);
    },
    onMove: function (g, x, y) { if (drag) { drag.x = x; drag.y = y; computeGhost(); } },
    onRelease: function (g) {
      if (!drag) return;
      if (ghost) place(g, drag.p, ghost.r, ghost.c); else TV.sfx.tone(200, 0.08, 'sine', 0.12);
      drag = null; ghost = null;
    },
    idle: function (g, dt) {
      popT = Math.max(0, popT - dt * 3);
      for (var i = clearing.length - 1; i >= 0; i--) { clearing[i].t += dt * 3; if (clearing[i].t >= 1) clearing.splice(i, 1); }
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1d5e'); bg.addColorStop(1, '#14102e');
      c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,255,255,.04)'; for (var s = 0; s < 6; s++) { c.beginPath(); c.arc((s * 97) % W, (s * 151) % H, 40 + s * 8, 0, 7); c.fill(); }
      if (g.state === 'play' || g.state === 'over') {
        c.font = '800 44px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#fff'; c.fillText(g.score, W / 2, 46);
      }
      TV.roundRect(c, GX - 8, GY - 8, N * CS + 16, N * CS + 16, 16); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) {
        var x = GX + cc * CS, y = GY + r * CS;
        if (grid[r][cc] >= 0) cell(c, x, y, CS, grid[r][cc]);
        else { TV.roundRect(c, x + 2, y + 2, CS - 4, CS - 4, 8); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); }
      }
      if (ghost && drag) {
        // Preview rows/cols that would clear.
        var tmp = grid.map(function (row) { return row.slice(); });
        drag.p.cells.forEach(function (q) { tmp[ghost.r + q[0]][ghost.c + q[1]] = 9; });
        c.fillStyle = 'rgba(255,255,255,.18)';
        for (var i = 0; i < N; i++) {
          var fr = true, fc = true; for (var j = 0; j < N; j++) { if (tmp[i][j] < 0) fr = false; if (tmp[j][i] < 0) fc = false; }
          if (fr) c.fillRect(GX, GY + i * CS, N * CS, CS); if (fc) c.fillRect(GX + i * CS, GY, CS, N * CS);
        }
        drag.p.cells.forEach(function (q) { cell(c, GX + (ghost.c + q[1]) * CS, GY + (ghost.r + q[0]) * CS, CS, drag.p.col, 0.4); });
      }
      clearing.forEach(function (k) { var s = CS * (1 - k.t); cell(c, k.x + (CS - s) / 2, k.y + (CS - s) / 2, s, k.col, 1 - k.t); });
      // tray
      TV.roundRect(c, 10, TRAY_Y - 50, W - 20, 120, 18); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill();
      tray.forEach(function (p, i) {
        if (p.used || (drag && drag.i === i)) return;
        var sc = MINI * (1 - popT * 0.6), cx = slotX(i), x0 = cx - p.d.c * sc / 2, y0 = TRAY_Y + 10 - p.d.r * sc / 2;
        p.cells.forEach(function (q) { cell(c, x0 + q[1] * sc, y0 + q[0] * sc, sc, p.col, p.dead ? 0.35 : 1); });
      });
      if (drag) { var tl = dragTopLeft(); drag.p.cells.forEach(function (q) { cell(c, tl.x + q[1] * CS, tl.y + q[0] * CS, CS, drag.p.col, 0.95); }); }
    }
  });
})();
