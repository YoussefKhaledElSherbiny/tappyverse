(function () {
  var W = 450, H = 640, CS = 46, GX = (W - 9 * CS) / 2, GY = 70, PAD_Y = 520, LEVELS = [
    { name: 'Easy', holes: 38 }, { name: 'Medium', holes: 46 }, { name: 'Hard', holes: 52 }
  ];
  var sol, puz, cur, given, sel, mistakes, level, t0, solvedCount, wrongFlash, doneAnim, notes, noteMode;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ok(b, i, v) {
    var r = (i / 9) | 0, c = i % 9, br = r - r % 3, bc = c - c % 3;
    for (var k = 0; k < 9; k++) {
      if (b[r * 9 + k] === v || b[k * 9 + c] === v) return false;
      if (b[(br + ((k / 3) | 0)) * 9 + bc + k % 3] === v) return false;
    }
    return true;
  }
  function fill(b) {
    var i = b.indexOf(0); if (i < 0) return true;
    var vs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (var k = 0; k < 9; k++) { if (ok(b, i, vs[k])) { b[i] = vs[k]; if (fill(b)) return true; b[i] = 0; } }
    return false;
  }
  function count(b, lim) {
    // Most-constrained cell first keeps the uniqueness check fast.
    var best = -1, bestN = 10, cand = null;
    for (var i = 0; i < 81; i++) if (!b[i]) {
      var cs = []; for (var v = 1; v <= 9; v++) if (ok(b, i, v)) cs.push(v);
      if (cs.length < bestN) { bestN = cs.length; best = i; cand = cs; if (!bestN) return 0; }
    }
    if (best < 0) return 1;
    var n = 0;
    for (var k = 0; k < cand.length && n < lim; k++) { b[best] = cand[k]; n += count(b, lim - n); }
    b[best] = 0; return n;
  }
  function generate(holes) {
    sol = new Array(81).fill(0); fill(sol);
    puz = sol.slice();
    var order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; })), removed = 0;
    for (var k = 0; k < 81 && removed < holes; k++) {
      var i = order[k], keep = puz[i]; puz[i] = 0;
      if (count(puz.slice(), 2) !== 1) puz[i] = keep; else removed++;
    }
    cur = puz.slice(); given = puz.map(function (v) { return v > 0; });
    notes = []; for (var n = 0; n < 81; n++) notes.push(0);
  }
  function remaining(v) { var n = 9; for (var i = 0; i < 81; i++) if (cur[i] === v) n--; return n; }
  function enter(g, v) {
    if (sel < 0 || given[sel] || cur[sel] === sol[sel]) return;
    if (noteMode) { notes[sel] ^= 1 << v; TV.sfx.tap(); return; }
    var x = GX + (sel % 9) * CS + CS / 2, y = GY + ((sel / 9) | 0) * CS + CS / 2;
    if (v === sol[sel]) {
      cur[sel] = v; notes[sel] = 0; solvedCount++;
      g.addScore(10 + level * 5); TV.sfx.point(solvedCount);
      g.fx.burst(x, y, ['#c8f542', '#fff'], 8, 120, { gravity: 0, life: 0.4 });
      // Clear this value from notes in the same row, column and box.
      var r = (sel / 9) | 0, c = sel % 9;
      for (var i = 0; i < 81; i++) { var rr = (i / 9) | 0, cc = i % 9; if (rr === r || cc === c || ((rr / 3 | 0) === (r / 3 | 0) && (cc / 3 | 0) === (c / 3 | 0))) notes[i] &= ~(1 << v); }
      if (cur.every(function (val, k) { return val === sol[k]; })) {
        var secs = (g.time - t0) | 0, bonus = Math.max(0, 1500 - secs * 2) + (3 - mistakes) * 150;
        g.addScore(bonus); g.fx.text(W / 2, H / 2 - 40, 'SOLVED! +' + bonus, '#ffe14a', 34); TV.sfx.power(); doneAnim = 1;
        if (level < LEVELS.length - 1) {
          level++; setTimeout(function () { if (g.state === 'play') { generate(LEVELS[level].holes); sel = 40; t0 = g.time; } }, 1600);
        } else setTimeout(function () { g.over('All solved!'); }, 1400);
      }
    } else {
      mistakes++; wrongFlash = { i: sel, v: v, t: 1 }; TV.sfx.hit(); g.shake(6);
      if (mistakes >= 3) setTimeout(function () { g.over('3 mistakes'); }, 400);
    }
  }
  function padHit(x, y) {
    if (y >= PAD_Y && y <= PAD_Y + 54) { var i = Math.floor((x - GX) / CS); if (i >= 0 && i < 9) return i + 1; }
    if (y >= PAD_Y + 64 && y <= PAD_Y + 106) { if (x < W / 2) return 'note'; return 'erase'; }
    return 0;
  }
  TV.createGame({
    slug: 'sudoku', title: 'Sudoku', width: W, height: H,
    help: 'Fill every row, column and 3×3 box with 1–9.<br>Tap a cell, then a number. Pencil mode adds notes.<br>3 mistakes ends the run — faster solves score more.',
    canRevive: function (g) { return mistakes >= 3; },
    revive: function (g) { mistakes = 2; wrongFlash = null; },
    reset: function (g) { level = 0; mistakes = 0; solvedCount = 0; wrongFlash = null; doneAnim = 0; noteMode = false; generate(LEVELS[0].holes); sel = 40; t0 = g.time; },
    onPress: function (g, x, y) {
      if (y >= GY && y < GY + 9 * CS && x >= GX && x < GX + 9 * CS) { sel = Math.floor((y - GY) / CS) * 9 + Math.floor((x - GX) / CS); TV.sfx.tone(700, 0.04, 'sine', 0.1); return; }
      var p = padHit(x, y);
      if (p === 'note') { noteMode = !noteMode; TV.sfx.tap(); }
      else if (p === 'erase') { if (sel >= 0 && !given[sel]) { notes[sel] = 0; TV.sfx.tap(); } }
      else if (p) enter(g, p);
    },
    onKey: function (g, k) {
      if (k === 'left') sel = sel % 9 ? sel - 1 : sel + 8;
      else if (k === 'right') sel = sel % 9 === 8 ? sel - 8 : sel + 1;
      else if (k === 'up') sel = (sel + 72) % 81;
      else if (k === 'down') sel = (sel + 9) % 81;
      else if (k === 'erase') { if (!given[sel]) notes[sel] = 0; }
      else if (k === 'flag') noteMode = !noteMode;
      else if (/^k\d$/.test(k)) enter(g, +k.slice(1));
    },
    idle: function (g, dt) { if (wrongFlash) { wrongFlash.t -= dt * 1.5; if (wrongFlash.t <= 0) wrongFlash = null; } doneAnim = Math.max(0, doneAnim - dt * 0.7); },
    draw: function (g, c) {
      c.fillStyle = '#f4f1ea'; c.fillRect(-20, -20, W + 40, H + 40);
      c.font = '700 16px Fredoka, system-ui, sans-serif'; c.textBaseline = 'middle';
      c.textAlign = 'left'; c.fillStyle = '#4a5560'; c.fillText(LEVELS[level].name + '  ·  ' + (g.state === 'play' ? fmt(g.time - t0) : '0:00'), GX, 36);
      c.textAlign = 'right'; c.fillStyle = mistakes ? '#e03131' : '#4a5560'; c.fillText('Mistakes ' + mistakes + '/3', GX + 9 * CS, 36);
      var sr = (sel / 9) | 0, sc = sel % 9, sv = cur[sel];
      for (var i = 0; i < 81; i++) {
        var r = (i / 9) | 0, cc = i % 9, x = GX + cc * CS, y = GY + r * CS;
        var hl = r === sr || cc === sc || ((r / 3 | 0) === (sr / 3 | 0) && (cc / 3 | 0) === (sc / 3 | 0));
        c.fillStyle = i === sel ? '#ffe14a' : (sv && cur[i] === sv) ? '#d6e4ff' : hl ? '#e9eef3' : '#fff';
        if (doneAnim) c.fillStyle = 'hsl(' + ((i * 7 + g.time * 200) % 360) + ',80%,' + (95 - doneAnim * 20) + '%)';
        c.fillRect(x, y, CS, CS);
        if (wrongFlash && wrongFlash.i === i) { c.fillStyle = 'rgba(224,49,49,' + wrongFlash.t * 0.5 + ')'; c.fillRect(x, y, CS, CS); }
        if (cur[i]) {
          c.font = (given[i] ? '700 ' : '600 ') + '26px Fredoka, system-ui, sans-serif'; c.textAlign = 'center';
          c.fillStyle = given[i] ? '#14181c' : '#2850ff'; c.fillText(cur[i], x + CS / 2, y + CS / 2 + 1);
        } else if (wrongFlash && wrongFlash.i === i) {
          c.font = '600 26px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(224,49,49,' + wrongFlash.t + ')'; c.fillText(wrongFlash.v, x + CS / 2, y + CS / 2 + 1);
        } else if (notes[i]) {
          c.font = '600 11px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#6b7785';
          for (var v = 1; v <= 9; v++) if (notes[i] & (1 << v)) c.fillText(v, x + 8 + ((v - 1) % 3) * 15, y + 9 + (((v - 1) / 3) | 0) * 14);
        }
      }
      c.strokeStyle = '#c5ccd3'; c.lineWidth = 1; c.beginPath();
      for (var k = 1; k < 9; k++) { if (k % 3) { c.moveTo(GX + k * CS, GY); c.lineTo(GX + k * CS, GY + 9 * CS); c.moveTo(GX, GY + k * CS); c.lineTo(GX + 9 * CS, GY + k * CS); } }
      c.stroke();
      c.strokeStyle = '#14181c'; c.lineWidth = 2.5; c.beginPath();
      for (var m = 0; m <= 3; m++) { c.moveTo(GX + m * 3 * CS, GY); c.lineTo(GX + m * 3 * CS, GY + 9 * CS); c.moveTo(GX, GY + m * 3 * CS); c.lineTo(GX + 9 * CS, GY + m * 3 * CS); }
      c.stroke();
      for (var n = 1; n <= 9; n++) {
        var px = GX + (n - 1) * CS, left = remaining(n);
        TV.roundRect(c, px + 3, PAD_Y, CS - 6, 54, 10); c.fillStyle = left ? '#fff' : '#e3e7ea'; c.fill(); c.strokeStyle = '#14181c'; c.lineWidth = 2; c.stroke();
        c.textAlign = 'center'; c.font = '700 26px Fredoka, system-ui, sans-serif'; c.fillStyle = left ? (noteMode ? '#6b7785' : '#2850ff') : '#aab3bb'; c.fillText(n, px + CS / 2, PAD_Y + 24);
        c.font = '600 11px Fredoka, system-ui, sans-serif'; c.fillStyle = '#8a95a0'; c.fillText(left, px + CS / 2, PAD_Y + 44);
      }
      [['✎ Pencil ' + (noteMode ? 'ON' : 'off'), GX, noteMode], ['⌫ Erase notes', W / 2 + 4, false]].forEach(function (b) {
        TV.roundRect(c, b[0] === undefined ? 0 : b[1], PAD_Y + 64, 9 * CS / 2 - 4, 42, 12); c.fillStyle = b[2] ? '#c8f542' : '#fff'; c.fill(); c.strokeStyle = '#14181c'; c.lineWidth = 2; c.stroke();
        c.font = '700 16px Fredoka, system-ui, sans-serif'; c.fillStyle = '#14181c'; c.fillText(b[0], b[1] + (9 * CS / 2 - 4) / 2, PAD_Y + 86);
      });
    }
  });
  function fmt(s) { s = Math.max(0, s | 0); return ((s / 60) | 0) + ':' + ('0' + s % 60).slice(-2); }
})();
