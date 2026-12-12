(function () {
  var W = 420, H = 700, CAP = 4, SEG = 34, TWD = 46, F = 'Fredoka, system-ui, sans-serif';
  var PAL = ['#ff4d6d', '#3d9bff', '#2fd27a', '#ffc93d', '#b06bff', '#ff8a3d', '#3ddcff', '#ff7ac8', '#8a5a2b', '#a3e635', '#e2e8f0', '#4338ca'];
  var tubes, sel, level, moves, undos, hist, pour, done, msg, msgT, lay, btns;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function solvedTube(t) { return !t.length || (t.length === CAP && t.every(function (v) { return v === t[0]; })); }
  function build() {
    var n = Math.min(3 + level, PAL.length), ok = false;
    while (!ok) {
      var u = []; for (var c = 0; c < n; c++) for (var k = 0; k < CAP; k++) u.push(c);
      shuffle(u); tubes = [];
      for (var t = 0; t < n; t++) tubes.push(u.slice(t * CAP, t * CAP + CAP));
      ok = !tubes.some(solvedTube);
    }
    tubes.push([], []);
    sel = -1; moves = 0; undos = 3; hist = []; pour = null; done = false; layout();
  }
  function layout() {
    var n = tubes.length, perRow = n > 7 ? Math.ceil(n / 2) : n, rowsN = Math.ceil(n / perRow), th = CAP * SEG + 26;
    var gap = Math.min(22, (W - 20 - perRow * TWD) / Math.max(1, perRow - 1));
    lay = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / perRow), inRow = Math.min(perRow, n - r * perRow), col = i - r * perRow;
      var rowW = inRow * TWD + (inRow - 1) * gap, x = (W - rowW) / 2 + col * (TWD + gap);
      var top = rowsN === 1 ? 210 : 120 + r * (th + 60);
      lay.push({ x: x, y: top, h: th });
    }
  }
  function topRun(t) { if (!t.length) return 0; var c = t[t.length - 1], k = 0; for (var i = t.length - 1; i >= 0 && t[i] === c; i--) k++; return k; }
  function canPour(a, b) {
    var A = tubes[a], B = tubes[b]; if (a === b || !A.length || B.length >= CAP) return false;
    return !B.length || B[B.length - 1] === A[A.length - 1];
  }
  function useful(a, b) { return canPour(a, b) && !(tubes[b].length === 0 && topRun(tubes[a]) === tubes[a].length); }
  function stuck() { for (var a = 0; a < tubes.length; a++) for (var b = 0; b < tubes.length; b++) if (useful(a, b)) return false; return true; }
  function say(t) { msg = t; msgT = 2.2; }
  function doPour(g, a, b) {
    hist.push(tubes.map(function (t) { return t.slice(); }));
    var A = tubes[a], B = tubes[b], k = Math.min(topRun(A), CAP - B.length), col = A[A.length - 1];
    for (var i = 0; i < k; i++) B.push(A.pop());
    moves++; pour = { a: a, b: b, c: col, t: 0.35 };
    TV.sfx.tone(380, 0.18, 'sine', 0.2, 620);
    if (B.length === CAP && B.every(function (v) { return v === B[0]; })) { TV.sfx.coin(); g.addScore(20); g.fx.burst(lay[b].x + TWD / 2, lay[b].y, [PAL[col], '#fff'], 16, 200, { gravity: 200, life: 0.6 }); }
    if (tubes.every(solvedTube)) {
      done = true; var bonus = 100 + level * 50 + Math.max(0, 60 - moves) * 3; g.addScore(bonus); TV.sfx.power(); g.flash = 0.3;
      g.fx.text(W / 2, 90, 'LEVEL ' + (level + 1) + ' SORTED!', '#c6ff3d', 32); g.fx.text(W / 2, 126, '+' + bonus, '#ffe14a', 26);
      setTimeout(function () { if (g.state === 'play') { level++; if (level % 2 === 0) g.adBreak('level'); build(); } }, 1500);
    } else if (stuck()) {
      if (undos > 0) say('Stuck! Tap Undo to back up.');
      else setTimeout(function () { if (g.state === 'play' && stuck() && undos === 0) g.over('No moves left'); }, 600);
    }
  }
  function undo(g) { if (!undos || !hist.length || done) return; tubes = hist.pop(); undos--; sel = -1; layout(); TV.sfx.tone(420, 0.1, 'sine', 0.2, 260); }
  function restart(g) { if (done) return; while (hist.length > 1) hist.pop(); if (hist.length) { tubes = hist.pop(); } moves = 0; sel = -1; layout(); TV.sfx.tap(); }
  TV.createGame({
    slug: 'water-sort', title: 'Water Sort', width: W, height: H,
    help: 'Tap a tube, then tap another to pour.<br>You can only pour onto the <b>same color</b> or into an empty tube.<br>Sort every color into its own tube!',
    revive: function (g) { tubes.push([]); layout(); undos = 1; say('Extra tube added!'); },
    reset: function () { level = 0; msg = ''; msgT = 0; build(); },
    onPress: function (g, x, y) {
      for (var bi = 0; bi < btns.length; bi++) { var bt = btns[bi]; if (x >= bt.x && x <= bt.x + bt.w && y >= bt.y && y <= bt.y + bt.h) { bt.fn(g); return; } }
      if (done) return;
      for (var i = 0; i < lay.length; i++) {
        var L = lay[i];
        if (x >= L.x - 8 && x <= L.x + TWD + 8 && y >= L.y - 30 && y <= L.y + L.h + 10) {
          if (sel < 0) { if (tubes[i].length && !solvedTube(tubes[i])) { sel = i; TV.sfx.tone(600, 0.05, 'triangle', 0.15); } else if (tubes[i].length) { sel = i; } }
          else if (sel === i) sel = -1;
          else if (canPour(sel, i)) { var s = sel; sel = -1; doPour(g, s, i); }
          else { TV.sfx.hit(); sel = tubes[i].length ? i : -1; }
          return;
        }
      }
      sel = -1;
    },
    update: function (g, dt) { if (pour) { pour.t -= dt; if (pour.t <= 0) pour = null; } },
    idle: function (g, dt) { msgT = Math.max(0, msgT - dt); },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#20184a'); bg.addColorStop(1, '#0c0a20'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,255,255,.04)'; for (var s = 0; s < 8; s++) { c.beginPath(); c.arc((s * 149) % W, (s * 223) % H, 20 + s * 8, 0, 7); c.fill(); }
      c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 22px ' + F; c.fillStyle = '#fff'; c.fillText('Level ' + (level + 1), 18, 34);
      c.textAlign = 'right'; c.font = '600 15px ' + F; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(moves + ' moves', W - 18, 34);
      tubes.forEach(function (t, i) {
        var L = lay[i], lift = sel === i ? -24 : 0, x = L.x, y = L.y + lift, h = L.h;
        // glass
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h - TWD / 2); c.arc(x + TWD / 2, y + h - TWD / 2, TWD / 2, Math.PI, 0, true); c.lineTo(x + TWD, y);
        c.save(); c.clip();
        c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x, y, TWD, h);
        for (var k = 0; k < t.length; k++) {
          var sy = y + h - 4 - (k + 1) * SEG; c.fillStyle = PAL[t[k]]; c.fillRect(x, sy, TWD, SEG + 1);
          if (k === t.length - 1) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, sy, TWD, 4); }
        }
        c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 7, y + 8, 6, h - 30);
        c.restore();
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h - TWD / 2); c.arc(x + TWD / 2, y + h - TWD / 2, TWD / 2, Math.PI, 0, true); c.lineTo(x + TWD, y);
        c.lineWidth = 3; c.strokeStyle = sel === i ? '#c6ff3d' : 'rgba(255,255,255,.55)'; c.stroke();
        TV.roundRect(c, x - 5, y - 6, TWD + 10, 8, 4); c.fillStyle = sel === i ? '#c6ff3d' : 'rgba(255,255,255,.55)'; c.fill();
        if (solvedTube(t) && t.length) { c.textAlign = 'center'; c.font = '700 16px ' + F; c.fillStyle = '#c6ff3d'; c.fillText('✓', x + TWD / 2, y - 20); }
      });
      if (pour) {
        var A = lay[pour.a], B = lay[pour.b]; c.strokeStyle = PAL[pour.c]; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = Math.min(1, pour.t * 5);
        c.beginPath(); c.moveTo(A.x + TWD / 2, A.y - 8); c.quadraticCurveTo((A.x + B.x) / 2 + TWD / 2, Math.min(A.y, B.y) - 70, B.x + TWD / 2, B.y + 10); c.stroke(); c.globalAlpha = 1; c.lineCap = 'butt';
      }
      if (msgT > 0) {
        c.globalAlpha = Math.min(1, msgT * 3); c.font = '700 16px ' + F; c.textAlign = 'center'; var mw = c.measureText(msg).width + 32;
        TV.roundRect(c, W / 2 - mw / 2, 66, mw, 32, 16); c.fillStyle = '#f4f2ff'; c.fill(); c.fillStyle = '#14122a'; c.fillText(msg, W / 2, 83); c.globalAlpha = 1;
      }
      btns = [{ x: 50, y: 630, w: 150, h: 44, label: '↶ Undo (' + undos + ')', on: undos > 0 && hist.length > 0, fn: undo }, { x: 220, y: 630, w: 150, h: 44, label: '↻ Restart', on: moves > 0, fn: restart }];
      btns.forEach(function (b) {
        TV.roundRect(c, b.x, b.y, b.w, b.h, 22); c.fillStyle = b.on ? '#ffc93d' : 'rgba(255,255,255,.1)'; c.fill();
        c.textAlign = 'center'; c.font = '700 17px ' + F; c.fillStyle = b.on ? '#3a2500' : 'rgba(255,255,255,.4)'; c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
      });
    }
  });
})();
