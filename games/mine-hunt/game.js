(function () {
  var W = 440, H = 620, COLS = 10, ROWS = 12, CS = 40, GX = (W - COLS * CS) / 2, GY = 82;
  var NUMC = ['', '#2850ff', '#2f9e44', '#e03131', '#5f3dc4', '#c2410c', '#0c8599', '#14181c', '#868e96'];
  var kb = false, mines, open, flag, adj, first, flagMode, pressAt, pressCell, revealed, round, mineCount, boom, t0, cur;
  function idx(r, c) { return r * COLS + c; }
  function each(r, c, fn) { for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && cc >= 0 && rr < ROWS && cc < COLS) fn(rr, cc); } }
  function setup() {
    mines = []; open = []; flag = []; adj = [];
    for (var i = 0; i < ROWS * COLS; i++) { mines.push(false); open.push(false); flag.push(false); adj.push(0); }
    first = true; revealed = 0; boom = null; mineCount = 14 + round * 3;
  }
  function plant(sr, sc) {
    var placed = 0;
    while (placed < mineCount) {
      var r = TV.randInt(0, ROWS - 1), c = TV.randInt(0, COLS - 1);
      if (mines[idx(r, c)] || (Math.abs(r - sr) <= 1 && Math.abs(c - sc) <= 1)) continue;
      mines[idx(r, c)] = true; placed++;
    }
    for (var rr = 0; rr < ROWS; rr++) for (var cc = 0; cc < COLS; cc++) { var n = 0; each(rr, cc, function (a, b) { if (mines[idx(a, b)]) n++; }); adj[idx(rr, cc)] = n; }
  }
  function reveal(g, r, c) {
    var stack = [[r, c]], got = 0;
    while (stack.length) {
      var p = stack.pop(), i = idx(p[0], p[1]);
      if (open[i] || flag[i]) continue;
      open[i] = true; revealed++; got++;
      if (!adj[i]) each(p[0], p[1], function (a, b) { if (!open[idx(a, b)]) stack.push([a, b]); });
    }
    g.addScore(got * (1 + round));
    if (got > 6) { TV.sfx.merge(3); g.fx.burst(GX + c * CS + CS / 2, GY + r * CS + CS / 2, ['#c8f542', '#fff'], 14, 200, { gravity: 0, life: 0.5 }); }
    else TV.sfx.tone(520 + got * 30, 0.06, 'triangle', 0.18);
  }
  function act(g, r, c, asFlag) {
    var i = idx(r, c);
    if (asFlag) { if (!open[i]) { flag[i] = !flag[i]; TV.sfx.tone(flag[i] ? 880 : 440, 0.06, 'square', 0.1); } return; }
    if (flag[i]) return;
    if (open[i]) {
      // Chord: tapping a number whose flags are all placed opens its neighbours.
      var f = 0; each(r, c, function (a, b) { if (flag[idx(a, b)]) f++; });
      if (f !== adj[i] || !adj[i]) return;
      var hit = null; each(r, c, function (a, b) { var j = idx(a, b); if (!open[j] && !flag[j]) { if (mines[j]) hit = [a, b]; else reveal(g, a, b); } });
      if (hit) return explode(g, hit[0], hit[1]);
    } else {
      if (first) { plant(r, c); first = false; t0 = g.time; }
      if (mines[i]) return explode(g, r, c);
      reveal(g, r, c);
    }
    if (revealed === ROWS * COLS - mineCount) {
      var secs = (g.time - t0) | 0, bonus = 200 + round * 100 + Math.max(0, 300 - secs * 2);
      g.addScore(bonus); TV.sfx.power(); g.flash = 0.4;
      g.fx.text(W / 2, H / 2, 'FIELD CLEAR +' + bonus, '#ffe14a', 32);
      for (var k = 0; k < mines.length; k++) if (mines[k]) flag[k] = true;
      setTimeout(function () { if (g.state === 'play') { round++; setup(); } }, 1500);
    }
  }
  function explode(g, r, c) {
    boom = idx(r, c); open[boom] = true;
    for (var k = 0; k < mines.length; k++) if (mines[k]) open[k] = true;
    TV.sfx.crash(); g.shake(16);
    g.fx.burst(GX + c * CS + CS / 2, GY + r * CS + CS / 2, ['#ff4d3a', '#ffe14a', '#fff'], 30, 320, { life: 0.8 });
    g.over('Boom!');
  }
  function cellAt(x, y) { var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS); return (r >= 0 && c >= 0 && r < ROWS && c < COLS) ? [r, c] : null; }
  TV.createGame({
    slug: 'mine-hunt', title: 'Mine Hunt', width: W, height: H,
    help: 'Tap to dig. Numbers count mines in the 8 cells around.<br>Long-press (or Flag mode) to plant a flag.<br>Clear the field to advance — each round adds mines.',
    canRevive: function (g) { return boom !== null; },
    revive: function (g) { for (var k = 0; k < mines.length; k++) if (mines[k]) open[k] = false; flag[boom] = true; open[boom] = false; boom = null; },
    reset: function () { round = 0; flagMode = false; pressAt = 0; cur = [5, 4]; setup(); },
    onPress: function (g, x, y) {
      if (y < GY - 10 && x > W - 150) { flagMode = !flagMode; TV.sfx.tap(); return; }
      pressCell = cellAt(x, y); pressAt = g.time;
    },
    onRelease: function (g, x, y) {
      var p = cellAt(x, y);
      if (!pressCell || !p || p[0] !== pressCell[0] || p[1] !== pressCell[1]) { pressCell = null; return; }
      var long = g.time - pressAt > 0.33; cur = p;
      act(g, p[0], p[1], flagMode ? !long : long); pressCell = null;
    },
    onKey: function (g, k) { kb = true;
      if (k === 'left') cur[1] = (cur[1] + COLS - 1) % COLS; else if (k === 'right') cur[1] = (cur[1] + 1) % COLS;
      else if (k === 'up') cur[0] = (cur[0] + ROWS - 1) % ROWS; else if (k === 'down') cur[0] = (cur[0] + 1) % ROWS;
      else if (k === 'action') act(g, cur[0], cur[1], false); else if (k === 'flag') act(g, cur[0], cur[1], true);
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#3d6b3a'); bg.addColorStop(1, '#1f3d22'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.textBaseline = 'middle'; c.font = '700 17px Fredoka, system-ui, sans-serif';
      var flags = flag.filter(Boolean).length;
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('Round ' + (round + 1) + '  ·  ⚑ ' + (mineCount - flags), GX, 40);
      TV.roundRect(c, W - 150, 22, 130, 38, 12); c.fillStyle = flagMode ? '#ffe14a' : 'rgba(255,255,255,.15)'; c.fill();
      c.textAlign = 'center'; c.fillStyle = flagMode ? '#14181c' : '#fff'; c.fillText(flagMode ? '⚑ Flag mode' : '⛏ Dig mode', W - 85, 41);
      var holding = pressCell && g.pointer.down && g.time - pressAt > 0.33;
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) {
        var i = idx(r, cc), x = GX + cc * CS, y = GY + r * CS, chk = (r + cc) % 2;
        if (open[i]) {
          c.fillStyle = i === boom ? '#ff4d3a' : chk ? '#e9d8b4' : '#f2e3c2'; c.fillRect(x, y, CS, CS);
          if (mines[i]) {
            c.fillStyle = '#14181c'; c.beginPath(); c.arc(x + CS / 2, y + CS / 2, 10, 0, 7); c.fill();
            c.strokeStyle = '#14181c'; c.lineWidth = 3; c.beginPath(); for (var a = 0; a < 4; a++) { var an = a * Math.PI / 4; c.moveTo(x + CS / 2 - Math.cos(an) * 15, y + CS / 2 - Math.sin(an) * 15); c.lineTo(x + CS / 2 + Math.cos(an) * 15, y + CS / 2 + Math.sin(an) * 15); } c.stroke();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(x + CS / 2 - 3, y + CS / 2 - 3, 3, 0, 7); c.fill();
          } else if (adj[i]) { c.font = '800 24px Fredoka, system-ui, sans-serif'; c.fillStyle = NUMC[adj[i]]; c.fillText(adj[i], x + CS / 2, y + CS / 2 + 1); }
        } else {
          c.fillStyle = chk ? '#7ccf5a' : '#8bd966'; c.fillRect(x, y, CS, CS);
          c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, y, CS, 4);
          if (flag[i]) {
            c.fillStyle = '#5a3b1c'; c.fillRect(x + 15, y + 9, 3, 23);
            c.fillStyle = '#ff4d3a'; c.beginPath(); c.moveTo(x + 18, y + 9); c.lineTo(x + 31, y + 15); c.lineTo(x + 18, y + 21); c.fill();
          }
        }
      }
      if (holding) { var hx = GX + pressCell[1] * CS, hy = GY + pressCell[0] * CS; c.strokeStyle = '#ffe14a'; c.lineWidth = 4; c.strokeRect(hx + 2, hy + 2, CS - 4, CS - 4); }
      if (kb && g.state === 'play') { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.strokeRect(GX + cur[1] * CS + 1, GY + cur[0] * CS + 1, CS - 2, CS - 2); }
      c.strokeStyle = '#14181c'; c.lineWidth = 3; c.strokeRect(GX, GY, COLS * CS, ROWS * CS);
    }
  });
})();
