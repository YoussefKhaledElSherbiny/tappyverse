(function () {
  var W = 420, H = 640, TOP = 96;
  var LEVELS = [[4, 3], [4, 4], [4, 5], [5, 6], [6, 6]];
  var PAL = ['#ff4d3a', '#2850ff', '#00a89a', '#ffb000', '#c03dd6', '#3dbe5a', '#ff6fae', '#14181c', '#0ea5e9', '#a16207', '#7c3aed', '#e11d48', '#65a30d', '#f97316', '#0891b2', '#be185d', '#4d7c0f', '#1d4ed8'];
  var cards, level, open, lock, timeLeft, cols, rows, cw, ch, gx, streak, matched, peek;
  function shapePath(c, s, x, y, r) {
    c.beginPath();
    switch (s) {
      case 0: c.arc(x, y, r, 0, 7); break;
      case 1: c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7); break;
      case 2: c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); break;
      case 3: c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); break;
      case 4: for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); break;
      case 5: for (var j = 0; j < 6; j++) { var b = j * Math.PI / 3; c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.closePath(); break;
      case 6: c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.5, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.5, y - r * 0.2, x, y + r * 0.9); break;
      case 7: var t = r * 0.36; c.rect(x - t, y - r, t * 2, r * 2); c.rect(x - r, y - t, r * 2, t * 2); break;
      default: c.arc(x, y, r, Math.PI * 0.25, Math.PI * 1.75); c.lineTo(x, y); c.closePath();
    }
  }
  function deal() {
    cols = LEVELS[Math.min(level, LEVELS.length - 1)][0]; rows = LEVELS[Math.min(level, LEVELS.length - 1)][1];
    var pairs = cols * rows / 2, ids = [];
    for (var i = 0; i < pairs; i++) ids.push(i, i);
    for (var k = ids.length - 1; k > 0; k--) { var j = (Math.random() * (k + 1)) | 0, t = ids[k]; ids[k] = ids[j]; ids[j] = t; }
    var off = TV.randInt(0, 8);
    cw = Math.min(90, (W - 24) / cols); ch = Math.min(cw * 1.2, (H - TOP - 20) / rows); gx = (W - cw * cols) / 2;
    cards = ids.map(function (id, n) { return { id: id, shape: (id + off) % 9, color: PAL[(id * 5 + off) % PAL.length], flip: 0, up: false, done: false, x: gx + (n % cols) * cw, y: TOP + ((n / cols) | 0) * ch, wob: 0 }; });
    open = []; lock = 0; matched = 0; timeLeft = 20 + pairs * 4 - Math.min(level, 6) * 2; peek = 1.2 + Math.max(0, 2 - level * 0.3);
    cards.forEach(function (cd) { cd.up = true; });
  }
  TV.createGame({
    slug: 'memory-flip', title: 'Memory Flip', width: W, height: H,
    help: 'Memorize the cards, then flip two at a time.<br>Find every matching pair before the timer runs out.<br>Streaks earn bonus points and extra seconds.',
    revive: function (g) { timeLeft = 15; lock = 0; open.forEach(function (cd) { cd.up = false; }); open = []; },
    reset: function () { level = 0; streak = 0; deal(); },
    onPress: function (g, x, y) {
      if (lock > 0 || peek > 0) return;
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i];
        if (x >= cd.x + 4 && x <= cd.x + cw - 4 && y >= cd.y + 4 && y <= cd.y + ch - 4) {
          if (cd.up || cd.done) return;
          cd.up = true; open.push(cd); TV.sfx.tone(600 + open.length * 120, 0.06, 'triangle', 0.2);
          if (open.length === 2) {
            var a = open[0], b = open[1];
            if (a.id === b.id) {
              a.done = b.done = true; streak++; matched++;
              var pts = 10 * streak; g.addScore(pts); timeLeft += 1 + Math.min(streak, 3);
              TV.sfx.coin(); g.fx.burst(b.x + cw / 2, b.y + ch / 2, [a.color, '#fff'], 14, 200, { gravity: 0, life: 0.5 });
              g.fx.text(b.x + cw / 2, b.y + ch / 2 - 10, '+' + pts, '#ffe14a', 26);
              open = [];
              if (matched === cards.length / 2) {
                var bonus = Math.round(timeLeft) * 5 + level * 50; g.addScore(bonus); TV.sfx.power(); g.flash = 0.3;
                g.fx.text(W / 2, H / 2, 'LEVEL ' + (level + 1) + ' CLEAR +' + bonus, '#c8f542', 30);
                lock = 1.4; level++; setTimeout(function () { if (g.state === 'play') deal(); }, 1400);
              }
            } else {
              streak = 0; lock = 0.75; TV.sfx.hit(); a.wob = b.wob = 1;
            }
          }
          return;
        }
      }
    },
    update: function (g, dt) {
      if (peek > 0) { peek -= dt; if (peek <= 0) cards.forEach(function (cd) { cd.up = false; }); return; }
      if (lock > 0) { lock -= dt; if (lock <= 0 && open.length === 2) { open.forEach(function (cd) { cd.up = false; }); open = []; } }
      if (matched < cards.length / 2) { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; g.over("Time's up"); } }
    },
    idle: function (g, dt) { cards.forEach(function (cd) { cd.flip += ((cd.up || cd.done ? 1 : 0) - cd.flip) * Math.min(1, dt * 12); cd.wob = Math.max(0, cd.wob - dt * 2); }); },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#ffe8d6'); bg.addColorStop(1, '#ffc9b0'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,77,58,.08)'; for (var s = 0; s < 7; s++) { c.beginPath(); c.arc((s * 113) % W, (s * 171) % H, 30 + s * 6, 0, 7); c.fill(); }
      c.textBaseline = 'middle'; c.font = '800 20px Fredoka, system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#14181c';
      c.fillText('Level ' + (level + 1), 16, 34);
      c.textAlign = 'right'; c.fillText(peek > 0 && g.state === 'play' ? 'Memorize!' : Math.ceil(timeLeft) + 's', W - 16, 34);
      var tot = 20 + cards.length / 2 * 4; TV.roundRect(c, 16, 56, W - 32, 12, 6); c.fillStyle = 'rgba(20,24,28,.12)'; c.fill();
      TV.roundRect(c, 16, 56, Math.max(0, (W - 32) * Math.min(1, timeLeft / tot)), 12, 6); c.fillStyle = timeLeft < 6 ? '#ff4d3a' : '#00a89a'; c.fill();
      cards.forEach(function (cd) {
        var f = cd.flip, sx = Math.abs(Math.cos(f * Math.PI)), face = f > 0.5, wx = cd.wob ? Math.sin(cd.wob * 30) * 4 * cd.wob : 0;
        var x = cd.x + 4 + wx + (cw - 8) * (1 - sx) / 2, w = (cw - 8) * sx, y = cd.y + 4, h = ch - 8;
        TV.roundRect(c, x + 3, y + 4, w, h, 10); c.fillStyle = 'rgba(20,24,28,.85)'; c.fill();
        TV.roundRect(c, x, y, w, h, 10);
        if (face) { c.fillStyle = cd.done ? '#f0fff0' : '#fff'; c.fill(); c.strokeStyle = '#14181c'; c.lineWidth = 2.5; c.stroke();
          if (sx > 0.1) { c.save(); c.translate(x + w / 2, y + h / 2); c.scale(sx, 1); shapePath(c, cd.shape, 0, 0, Math.min(cw, ch) * 0.26); c.fillStyle = cd.color; c.fill(); c.restore(); }
        } else {
          c.fillStyle = '#2850ff'; c.fill(); c.strokeStyle = '#14181c'; c.lineWidth = 2.5; c.stroke();
          if (sx > 0.2) { c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.22, 0, 7); c.fill(); c.fillStyle = '#c8f542'; c.font = '800 ' + Math.round(Math.min(cw, ch) * 0.28) + 'px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('?', x + w / 2, y + h / 2 + 1); }
        }
      });
    }
  });
})();
