(function () {
  var W = 440, H = 720, R = 20, D = 40, COLS = 11, RH = D * 0.866, TOPY = 70, DANGER = 590, SX = W / 2, SY = 650;
  var COLORS = ['#ff4d6d', '#ffc93d', '#2fd27a', '#3d9bff', '#b06bff', '#ff8a3d'];
  var F = 'Fredoka, system-ui, sans-serif';
  var grid, parity, ang, ball, cur, nxt, misses, level, nColors, falling, drop, guide;
  function shifted(r) { return (r + parity) % 2 === 1; }
  function rowLen(r) { return shifted(r) ? COLS - 1 : COLS; }
  function cx(r, c) { return R + c * D + (shifted(r) ? R : 0); }
  function cy(r) { return TOPY + r * RH + drop; }
  function get(r, c) { return r >= 0 && r < grid.length && c >= 0 && c < rowLen(r) ? grid[r][c] : -1; }
  function newRow() { var a = []; for (var c = 0; c < COLS; c++) a.push((Math.random() * nColors) | 0); return a; }
  function nbrs(r, c) {
    var s = shifted(r), o = [[r, c - 1], [r, c + 1]];
    [r - 1, r + 1].forEach(function (rr) { if (s) { o.push([rr, c], [rr, c + 1]); } else { o.push([rr, c - 1], [rr, c]); } });
    return o.filter(function (p) { return p[0] >= 0 && p[0] < grid.length && p[1] >= 0 && p[1] < rowLen(p[0]); });
  }
  function present() { var s = {}; grid.forEach(function (row, r) { for (var c = 0; c < rowLen(r); c++) if (row[c] >= 0) s[row[c]] = 1; }); var k = Object.keys(s).map(Number); return k.length ? k : [0, 1, 2]; }
  function randColor() { var p = present(); return p[(Math.random() * p.length) | 0]; }
  function fill(rows) { grid = []; for (var i = 0; i < rows; i++) grid.push(newRow()); }
  function trim() { while (grid.length && grid[grid.length - 1].every(function (v) { return v < 0; })) grid.pop(); }
  function hits(x, y) {
    if (y <= TOPY + drop) return true;
    var rr = Math.round((y - TOPY - drop) / RH);
    for (var r = Math.max(0, rr - 1); r <= Math.min(grid.length - 1, rr + 1); r++) for (var c = 0; c < rowLen(r); c++) {
      if (grid[r][c] >= 0) { var dx = cx(r, c) - x, dy = cy(r) - y; if (dx * dx + dy * dy < (D * 0.86) * (D * 0.86)) return true; }
    }
    return false;
  }
  function snap(x, y) {
    var rr = Math.max(0, Math.round((y - TOPY - drop) / RH)), best = null, bd = 1e9;
    for (var r = Math.max(0, rr - 1); r <= rr + 1; r++) {
      while (grid.length <= r) { var e = []; for (var k = 0; k < COLS; k++) e.push(-1); grid.push(e); }
      for (var c = 0; c < rowLen(r); c++) {
        if (grid[r][c] >= 0) continue;
        var ok = r === 0 || nbrs(r, c).some(function (p) { return grid[p[0]][p[1]] >= 0; });
        if (!ok) continue;
        var dx = cx(r, c) - x, dy = cy(r) - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [r, c]; }
      }
    }
    return best;
  }
  function flood(r, c, same) {
    var col = grid[r][c], seen = {}, out = [], st = [[r, c]];
    while (st.length) { var p = st.pop(), k = p[0] + ',' + p[1]; if (seen[k]) continue; seen[k] = 1; var v = grid[p[0]][p[1]]; if (v < 0 || (same && v !== col)) continue; out.push(p); nbrs(p[0], p[1]).forEach(function (q) { st.push(q); }); }
    return out;
  }
  function place(g, r, c, col) {
    grid[r][c] = col;
    var group = flood(r, c, true);
    if (group.length >= 3) {
      group.forEach(function (p) { g.fx.burst(cx(p[0], p[1]), cy(p[0]), [COLORS[grid[p[0]][p[1]]], '#fff'], 6, 160, { gravity: 200, life: 0.45 }); grid[p[0]][p[1]] = -1; });
      var attached = {}; for (var c0 = 0; c0 < rowLen(0) && grid.length; c0++) if (grid[0][c0] >= 0) flood(0, c0, false).forEach(function (p) { attached[p[0] + ',' + p[1]] = 1; });
      var dropped = 0;
      grid.forEach(function (row, rr) { for (var cc = 0; cc < rowLen(rr); cc++) if (row[cc] >= 0 && !attached[rr + ',' + cc]) { falling.push({ x: cx(rr, cc), y: cy(rr), vx: TV.rand(-60, 60), vy: TV.rand(-120, 0), c: row[cc] }); row[cc] = -1; dropped++; } });
      var pts = group.length * 10 + dropped * 25; g.addScore(pts); misses = 0;
      TV.sfx.point(group.length + dropped); if (dropped) TV.sfx.coin();
      g.fx.text(cx(r, c), cy(r) - 10, '+' + pts, dropped ? '#c6ff3d' : '#ffe14a', dropped > 3 ? 32 : 24);
      if (group.length + dropped >= 8) g.shake(6);
      trim();
      if (!grid.length) {
        var bonus = 500 + level * 200; g.addScore(bonus); TV.sfx.power(); g.flash = 0.35; level++;
        g.fx.text(W / 2, H / 2 - 30, 'BOARD CLEAR!', '#c6ff3d', 36); g.fx.text(W / 2, H / 2 + 10, '+' + bonus, '#ffe14a', 28);
        nColors = Math.min(COLORS.length, 4 + Math.floor(level / 2)); drop = 0; fill(6); g.adBreak('board');
      }
    } else {
      TV.sfx.bounce(); misses++;
      if (misses >= Math.max(3, 6 - level)) { misses = 0; parity ^= 1; grid.unshift(newRow()); drop = -RH; TV.sfx.hit(); g.shake(4); }
    }
    for (var rr2 = 0; rr2 < grid.length; rr2++) for (var c2 = 0; c2 < rowLen(rr2); c2++) if (grid[rr2][c2] >= 0 && cy(rr2) - drop + R > DANGER) { g.over('Bubbles reached the line'); return; }
  }
  function shoot() {
    if (ball) return;
    ball = { x: SX, y: SY, vx: Math.cos(ang) * 950, vy: Math.sin(ang) * 950, c: cur };
    cur = nxt; nxt = randColor(); TV.sfx.tone(700, 0.06, 'triangle', 0.15, 900);
  }
  function aimAt(x, y) { var a = Math.atan2(y - SY, x - SX); ang = TV.clamp(a, -Math.PI + 0.12, -0.12); }
  function traceGuide() {
    guide = []; var x = SX, y = SY, vx = Math.cos(ang) * 8, vy = Math.sin(ang) * 8;
    for (var i = 0; i < 260; i++) { x += vx; y += vy; if (x < R || x > W - R) { vx = -vx; x = TV.clamp(x, R, W - R); } if (hits(x, y)) break; if (i % 3 === 0) guide.push(x, y); }
  }
  function drawBubble(c, x, y, col, r) {
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, COLORS[col]); gr.addColorStop(1, shade(COLORS[col]));
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.stroke();
  }
  var shadeCache = {};
  function shade(hex) { if (shadeCache[hex]) return shadeCache[hex]; var n = parseInt(hex.slice(1), 16), r = (n >> 16) * 0.55, g2 = ((n >> 8) & 255) * 0.55, b = (n & 255) * 0.55; return (shadeCache[hex] = 'rgb(' + (r | 0) + ',' + (g2 | 0) + ',' + (b | 0) + ')'); }
  TV.createGame({
    slug: 'bubble-pop', title: 'Bubble Pop', width: W, height: H,
    help: 'Aim and release to shoot.<br>Match <b>3 or more</b> bubbles of a color to pop them.<br>Drop hanging bubbles for big points!',
    revive: function (g) { var cut = 0; while (grid.length && cut < 4) { grid.pop(); cut++; } trim(); misses = 0; ball = null; },
    reset: function () { level = 0; nColors = 4; parity = 0; drop = 0; misses = 0; falling = []; ball = null; fill(6); ang = -Math.PI / 2; cur = randColor(); nxt = randColor(); },
    onPress: function (g, x, y) { if (Math.hypot(x - (SX + 70), y - SY) < 26) { var t = cur; cur = nxt; nxt = t; TV.sfx.tap(); return; } aimAt(x, y); },
    onMove: function (g, x, y) { if (y < SY - 10) aimAt(x, y); },
    onRelease: function (g, x, y) { if (Math.hypot(x - (SX + 70), y - SY) < 26) return; if (y < SY - 10) { aimAt(x, y); shoot(); } },
    onKey: function (g, k) { if (k === 'action' || k === 'up') shoot(); if (k === 'down') { var t = cur; cur = nxt; nxt = t; } },
    update: function (g, dt) {
      if (g.keys.left) ang = Math.max(-Math.PI + 0.12, ang - dt * 1.8);
      if (g.keys.right) ang = Math.min(-0.12, ang + dt * 1.8);
      if (drop < 0) drop = Math.min(0, drop + dt * 120);
      if (ball) {
        var steps = Math.ceil(Math.hypot(ball.vx, ball.vy) * dt / 6);
        for (var i = 0; i < steps; i++) {
          ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps;
          if (ball.x < R) { ball.x = R; ball.vx = -ball.vx; TV.sfx.tone(500, 0.03, 'sine', 0.1); }
          if (ball.x > W - R) { ball.x = W - R; ball.vx = -ball.vx; TV.sfx.tone(500, 0.03, 'sine', 0.1); }
          if (hits(ball.x, ball.y)) { var s = snap(ball.x, ball.y), b = ball; ball = null; if (s) place(g, s[0], s[1], b.c); break; }
        }
      }
    },
    idle: function (g, dt) {
      if (!falling) return;
      falling.forEach(function (f) { f.vy += 1400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
      falling = falling.filter(function (f) { return f.y < H + 40; });
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1d2b6b'); bg.addColorStop(1, '#0b1030'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,255,255,.05)'; for (var s = 0; s < 9; s++) { c.beginPath(); c.arc((s * 137) % W, (s * 211) % H, 18 + s * 6, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, W, TOPY - R);
      c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 18px ' + F; c.fillStyle = '#fff'; c.fillText('Level ' + (level + 1), 14, 25);
      var left = Math.max(3, 6 - level) - misses; c.textAlign = 'right'; c.font = '600 14px ' + F; c.fillStyle = left <= 1 ? '#ff8a8a' : 'rgba(255,255,255,.7)';
      c.fillText('New row in ' + left + ' miss' + (left === 1 ? '' : 'es'), W - 14, 25);
      grid.forEach(function (row, r) { for (var cc = 0; cc < rowLen(r); cc++) if (row[cc] >= 0) drawBubble(c, cx(r, cc), cy(r), row[cc], R); });
      c.setLineDash([10, 8]); c.strokeStyle = 'rgba(255,90,78,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, DANGER); c.lineTo(W, DANGER); c.stroke(); c.setLineDash([]);
      if (g.state === 'play' && !ball) { traceGuide(); c.fillStyle = 'rgba(255,255,255,.55)'; for (var i = 0; i < guide.length; i += 2) { c.beginPath(); c.arc(guide[i], guide[i + 1], 2.6 - i / guide.length * 1.6, 0, 7); c.fill(); } }
      falling.forEach(function (f) { drawBubble(c, f.x, f.y, f.c, R); });
      c.save(); c.translate(SX, SY); c.rotate(ang + Math.PI / 2); TV.roundRect(c, -9, -52, 18, 40, 6); c.fillStyle = '#c9d2ff'; c.fill(); c.restore();
      c.beginPath(); c.arc(SX, SY + 6, 34, Math.PI, 0); c.fillStyle = '#2d3a85'; c.fill();
      drawBubble(c, SX, SY, cur, R);
      drawBubble(c, SX + 70, SY, nxt, R * 0.75); c.textAlign = 'center'; c.font = '600 11px ' + F; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText('NEXT ⇄', SX + 70, SY + 26);
      if (ball) drawBubble(c, ball.x, ball.y, ball.c, R);
    }
  });
})();
