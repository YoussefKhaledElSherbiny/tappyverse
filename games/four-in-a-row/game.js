(function () {
  var W = 490, H = 620, C = 7, R = 6, CS = 64, BX = (W - C * CS) / 2, BY = 130;
  var board, turn, cursor, fall, level, wins, winLine, aiT, matchOver, msg, msgT;
  function empty() { var b = []; for (var r = 0; r < R; r++) b.push([0, 0, 0, 0, 0, 0, 0]); return b; }
  function dropRow(b, c) { for (var r = R - 1; r >= 0; r--) if (!b[r][c]) return r; return -1; }
  function lineAt(b, p) {
    var D = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (b[r][c] === p)
      for (var d = 0; d < 4; d++) {
        var ok = true, cells = [];
        for (var k = 0; k < 4; k++) { var rr = r + D[d][0] * k, cc = c + D[d][1] * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C || b[rr][cc] !== p) { ok = false; break; } cells.push([rr, cc]); }
        if (ok) return cells;
      }
    return null;
  }
  function full(b) { return b[0].every(function (v) { return v; }); }
  function scoreWin(w) {
    var a = 0, h = 0, e = 0; w.forEach(function (v) { if (v === 2) a++; else if (v === 1) h++; else e++; });
    if (a === 4) return 1000; if (a === 3 && e === 1) return 6; if (a === 2 && e === 2) return 2;
    if (h === 3 && e === 1) return -8; if (h === 2 && e === 2) return -2; return 0;
  }
  function evaluate(b) {
    var s = 0;
    for (var r = 0; r < R; r++) { if (b[r][3] === 2) s += 3; else if (b[r][3] === 1) s -= 3; }
    for (r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (c + 3 < C) s += scoreWin([b[r][c], b[r][c + 1], b[r][c + 2], b[r][c + 3]]);
      if (r + 3 < R) s += scoreWin([b[r][c], b[r + 1][c], b[r + 2][c], b[r + 3][c]]);
      if (r + 3 < R && c + 3 < C) s += scoreWin([b[r][c], b[r + 1][c + 1], b[r + 2][c + 2], b[r + 3][c + 3]]);
      if (r + 3 < R && c - 3 >= 0) s += scoreWin([b[r][c], b[r + 1][c - 1], b[r + 2][c - 2], b[r + 3][c - 3]]);
    }
    return s;
  }
  var ORDER = [3, 2, 4, 1, 5, 0, 6];
  function minimax(b, depth, a, beta, max) {
    if (lineAt(b, 2)) return 100000 + depth; if (lineAt(b, 1)) return -100000 - depth;
    if (!depth || full(b)) return evaluate(b);
    var best = max ? -1e9 : 1e9;
    for (var i = 0; i < 7; i++) {
      var c = ORDER[i], r = dropRow(b, c); if (r < 0) continue;
      b[r][c] = max ? 2 : 1; var v = minimax(b, depth - 1, a, beta, !max); b[r][c] = 0;
      if (max) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < beta) beta = best; }
      if (a >= beta) break;
    }
    return best;
  }
  function aiMove() {
    var valid = ORDER.filter(function (c) { return dropRow(board, c) >= 0; });
    var mistake = Math.max(0, 0.35 - level * 0.08);
    if (Math.random() < mistake) return valid[(Math.random() * valid.length) | 0];
    var depth = Math.min(6, 2 + level), best = -1e9, pick = valid[0];
    valid.forEach(function (c) { var r = dropRow(board, c); board[r][c] = 2; var v = minimax(board, depth - 1, -1e9, 1e9, false) + Math.random(); board[r][c] = 0; if (v > best) { best = v; pick = c; } });
    return pick;
  }
  function play(g, c, p) {
    var r = dropRow(board, c); if (r < 0 || fall) return false;
    fall = { c: c, r: r, p: p, y: BY - CS, vy: 0 }; TV.sfx.tone(p === 1 ? 520 : 380, 0.06, 'triangle', 0.15);
    return true;
  }
  function landed(g) {
    var f = fall; board[f.r][f.c] = f.p; fall = null; TV.sfx.tone(220, 0.08, 'square', 0.12); g.shake(3);
    var line = lineAt(board, f.p);
    if (line) {
      winLine = line; matchOver = true;
      if (f.p === 1) {
        wins++; var pts = 100 * level; g.addScore(pts); TV.sfx.power(); g.flash = 0.3;
        msg = 'YOU WIN! +' + pts; msgT = 2;
        line.forEach(function (q) { g.fx.burst(BX + q[1] * CS + CS / 2, BY + q[0] * CS + CS / 2, ['#ff4d3a', '#ffe14a', '#fff'], 10, 200, { gravity: 0, life: 0.6 }); });
        setTimeout(function () { if (g.state === 'play') { level++; newMatch(); } }, 1800);
      } else { msg = 'AI wins'; msgT = 2; setTimeout(function () { g.over('AI wins'); }, 1200); }
      return;
    }
    if (full(board)) { g.addScore(30); msg = 'Draw +30'; msgT = 1.6; matchOver = true; setTimeout(function () { if (g.state === 'play') newMatch(); }, 1500); return; }
    turn = f.p === 1 ? 2 : 1; if (turn === 2) aiT = 0.45;
  }
  function newMatch() { board = empty(); turn = level % 2 ? 1 : 2; winLine = null; matchOver = false; fall = null; aiT = 0.6; msg = 'Round ' + level + (turn === 2 ? ' · AI starts' : ''); msgT = 1.4; }
  function humanDrop(g, c) { if (turn === 1 && !matchOver && !fall) play(g, c, 1); }
  TV.createGame({
    slug: 'four-in-a-row', title: 'Four in a Row', width: W, height: H,
    help: 'Drop discs to connect four in a row: across, down or diagonally.<br>Beat the AI to advance; it gets smarter every round.<br>Tap a column, or use ← → and Space.',
    reset: function () { level = 1; wins = 0; cursor = 3; newMatch(); },
    canRevive: function () { return true; },
    revive: function () { newMatch(); },
    onPress: function (g, x, y) { var c = Math.floor((x - BX) / CS); if (c >= 0 && c < C) { cursor = c; humanDrop(g, c); } },
    onMove: function (g, x) { var c = Math.floor((x - BX) / CS); if (c >= 0 && c < C) cursor = c; },
    onKey: function (g, k) {
      if (k === 'left') cursor = (cursor + 6) % 7; else if (k === 'right') cursor = (cursor + 1) % 7;
      else if (k === 'action' || k === 'down') humanDrop(g, cursor);
      else if (/^k[1-7]$/.test(k)) { cursor = +k.slice(1) - 1; humanDrop(g, cursor); }
    },
    update: function (g, dt) {
      if (fall) { fall.vy += 2600 * dt; fall.y += fall.vy * dt; var ty = BY + fall.r * CS; if (fall.y >= ty) { fall.y = ty; landed(g); } }
      else if (turn === 2 && !matchOver) { aiT -= dt; if (aiT <= 0) play(g, aiMove(), 2); }
    },
    idle: function (g, dt) { msgT = Math.max(0, msgT - dt); },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1b2a6b'); bg.addColorStop(1, '#0d1433'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.textBaseline = 'middle'; c.font = '800 20px Fredoka, system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff';
      c.fillText('Round ' + level, BX, 30); c.textAlign = 'right'; c.fillText('Wins ' + wins, BX + C * CS, 30);
      c.textAlign = 'center'; c.font = '700 15px Fredoka, system-ui, sans-serif'; c.fillStyle = 'rgba(255,255,255,.7)';
      c.fillText(matchOver ? '' : turn === 1 ? 'Your turn' : 'AI is thinking…', W / 2, 62);
      var disc = function (x, y, p, a) { c.globalAlpha = a || 1; c.fillStyle = p === 1 ? '#ff4d3a' : '#ffd43b'; c.beginPath(); c.arc(x, y, CS * 0.4, 0, 7); c.fill(); c.fillStyle = p === 1 ? '#c92a1a' : '#e0a800'; c.beginPath(); c.arc(x, y, CS * 0.28, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - 8, y - 9, 6, 0, 7); c.fill(); c.globalAlpha = 1; };
      if (turn === 1 && !matchOver && !fall && g.state === 'play') disc(BX + cursor * CS + CS / 2, BY - CS * 0.55, 1, 0.9);
      if (fall) disc(BX + fall.c * CS + CS / 2, fall.y + CS / 2, fall.p);
      for (var r = 0; r < R; r++) for (var cc = 0; cc < C; cc++) if (board[r][cc]) disc(BX + cc * CS + CS / 2, BY + r * CS + CS / 2, board[r][cc]);
      // Board with holes (even-odd fill).
      c.fillStyle = '#2850ff'; c.beginPath(); TV.roundRect(c, BX - 10, BY - 10, C * CS + 20, R * CS + 20, 18);
      for (r = 0; r < R; r++) for (cc = 0; cc < C; cc++) { c.moveTo(BX + cc * CS + CS / 2 + CS * 0.42, BY + r * CS + CS / 2); c.arc(BX + cc * CS + CS / 2, BY + r * CS + CS / 2, CS * 0.42, 0, 6.2832, true); }
      c.fill('evenodd'); c.strokeStyle = '#14181c'; c.lineWidth = 3; TV.roundRect(c, BX - 10, BY - 10, C * CS + 20, R * CS + 20, 18); c.stroke();
      if (winLine) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(BX + winLine[0][1] * CS + CS / 2, BY + winLine[0][0] * CS + CS / 2); c.lineTo(BX + winLine[3][1] * CS + CS / 2, BY + winLine[3][0] * CS + CS / 2); c.stroke(); }
      if (msgT > 0 && g.state === 'play') { c.globalAlpha = Math.min(1, msgT * 2); c.font = '800 34px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(msg, W / 2, BY + R * CS + 50); c.fillStyle = '#ffe14a'; c.fillText(msg, W / 2, BY + R * CS + 50); c.globalAlpha = 1; }
    }
  });
})();
