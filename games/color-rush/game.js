(function () {
  var W = 400, H = 700;
  var BASE_COLS = [
    { n: 'RED', c: '#ff4d6d' }, { n: 'BLUE', c: '#4f8bff' }, { n: 'GREEN', c: '#40c057' }, { n: 'YELLOW', c: '#ffd43b' },
    { n: 'ORANGE', c: '#ff9f1a' }, { n: 'PURPLE', c: '#7c5cff' }
  ];
  var order, word, ink, rule, timeMax, timeLeft, streak, bestStreak, wordPop, btnPress, bgHue, wrongIdx, wrongFlashT;
  var lives, stun, colorCount, BW = 168, BH = 132, BTN = [];

  function colorCountForScore(score) {
    if (score >= 30) return 6;
    if (score >= 15) return 5;
    return 4;
  }

  function layoutButtons(n) {
    BTN = [];
    if (n <= 4) {
      BW = 168; BH = 132;
      BTN = [{ x: 24, y: 400 }, { x: 208, y: 400 }, { x: 24, y: 548 }, { x: 208, y: 548 }];
    } else if (n === 5) {
      BW = 115; BH = 100;
      var cols = 3, rows = 2, gap = 10, totalW = cols * BW + (cols - 1) * gap;
      var sx = (W - totalW) / 2;
      for (var row = 0; row < rows; row++)
        for (var col = 0; col < cols; col++)
          if (BTN.length < n) BTN.push({ x: sx + col * (BW + gap), y: 372 + row * (BH + gap) });
    } else {
      BW = 115; BH = 100;
      var cols6 = 3, rows6 = 2, gap6 = 10, totalW6 = cols6 * BW + (cols6 - 1) * gap6;
      var sx6 = (W - totalW6) / 2;
      for (var row6 = 0; row6 < rows6; row6++)
        for (var col6 = 0; col6 < cols6; col6++)
          BTN.push({ x: sx6 + col6 * (BW + gap6), y: 372 + row6 * (BH + gap6) });
    }
  }

  function rebuildColors(g) {
    var want = colorCountForScore(g.score);
    if (want === colorCount) return;
    colorCount = want;
    layoutButtons(colorCount);
    order = [];
    for (var i = 0; i < colorCount; i++) order.push(i);
    shuffle(order);
    btnPress = [];
    for (var j = 0; j < colorCount; j++) btnPress.push(0);
  }

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function nextRound(g) {
    rebuildColors(g);
    var max = colorCount - 1;
    word = TV.randInt(0, max);
    do { ink = TV.randInt(0, max); } while (ink === word && Math.random() < 0.8);
    rule = g.score >= 12 && Math.random() < 0.35 ? 'WORD' : 'INK';
    if (g.score >= 5) shuffle(order);
    timeMax = Math.max(0.85, 2.6 - g.score * 0.06); timeLeft = timeMax; wordPop = 1;
  }

  function loseLife(g, msg) {
    lives--;
    stun = 0.4;
    wrongFlashT = 0.5;
    TV.sfx.hit();
    g.shake(8);
    g.fx.text(W / 2, 330, msg, '#ff4d6d', 44);
    if (lives <= 0) g.over();
    else {
      streak = 0;
      timeLeft = timeMax;
    }
  }

  function pick(g, i) {
    if (stun > 0 || g.state !== 'play') return;
    var target = rule === 'INK' ? ink : word;
    btnPress[i] = 1;
    var b = BTN[i];
    if (order[i] === target) {
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      var pts = streak >= 10 ? 3 : streak >= 5 ? 2 : 1;
      g.addScore(pts); TV.sfx.point(g.score);
      g.fx.burst(b.x + BW / 2, b.y + BH / 2, [BASE_COLS[order[i]].c, '#fff'], 16, 260, { gravity: 200 });
      if (pts > 1) g.fx.text(b.x + BW / 2, b.y + 20, '+' + pts, '#fff', 30);
      if (streak % 8 === 0 && lives < 5) {
        lives++;
        g.fx.text(W / 2, 300, '+1 LIFE', '#40c057', 36);
        TV.sfx.power();
      }
      if (streak % 10 === 0) { g.fx.text(W / 2, 330, streak + ' STREAK!', '#ffd43b', 40); TV.sfx.power(); }
      bgHue = BASE_COLS[order[i]].c;
      nextRound(g);
    } else {
      wrongIdx = i;
      loseLife(g, 'Wrong!');
    }
  }

  function drawHearts(c) {
    for (var h = 0; h < 5; h++) {
      var hx = W / 2 - 52 + h * 26, hy = 28;
      c.save();
      c.translate(hx, hy);
      if (h < lives) {
        c.fillStyle = '#ff4d6d';
        c.strokeStyle = '#14181c'; c.lineWidth = 2;
      } else {
        c.fillStyle = 'rgba(20,24,28,.12)';
        c.strokeStyle = 'rgba(20,24,28,.2)'; c.lineWidth = 1.5;
      }
      c.beginPath();
      c.moveTo(0, 4);
      c.bezierCurveTo(0, -2, -8, -2, -8, 4);
      c.bezierCurveTo(-8, 10, 0, 14, 0, 18);
      c.bezierCurveTo(0, 14, 8, 10, 8, 4);
      c.bezierCurveTo(8, -2, 0, -2, 0, 4);
      c.fill(); c.stroke();
      c.restore();
    }
  }

  TV.createGame({
    slug: 'color-rush', title: 'Color Rush', width: W, height: H,
    help: 'Tap the button matching the <b>INK color</b> of the word — not what it says!<br>You have <b>3 lives</b>; wrong taps and timeouts cost a life. Streak every 8 restores +1 life (max 5).<br>Keyboard: 1–4 for buttons. Watch for rule flips and new colors as you score!',
    revive: function (g) { lives = 1; stun = 0.6; streak = 0; wrongFlashT = 0; nextRound(g); },
    reset: function (g) {
      lives = 3; stun = 0; colorCount = 4; bestStreak = 0;
      order = [0, 1, 2, 3]; streak = 0; btnPress = [0, 0, 0, 0];
      bgHue = null; wrongIdx = -1; wrongFlashT = 0;
      layoutButtons(4);
      nextRound(g);
    },
    onPress: function (g, x, y) {
      if (stun > 0) return;
      for (var i = 0; i < colorCount; i++) {
        var b = BTN[i];
        if (x > b.x && x < b.x + BW && y > b.y && y < b.y + BH) return pick(g, i);
      }
    },
    onKey: function (g, k) {
      var m = { k1: 0, k2: 1, k3: 2, k4: 3 };
      if (k in m && m[k] < colorCount) pick(g, m[k]);
    },
    update: function (g, dt) {
      if (stun > 0) { stun -= dt; return; }
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        loseLife(g, 'Too slow!');
        if (lives > 0) nextRound(g);
      }
    },
    idle: function (g, dt) {
      wordPop = Math.max(0, wordPop - dt * 5);
      wrongFlashT = Math.max(0, wrongFlashT - dt);
      for (var i = 0; i < colorCount; i++) btnPress[i] = Math.max(0, btnPress[i] - dt * 6);
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f7faf8'); bg.addColorStop(1, '#e8f1ec');
      c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      if (bgHue) {
        c.save(); c.globalAlpha = 0.14 + Math.min(0.12, streak * 0.015);
        c.fillStyle = bgHue; c.fillRect(-20, -20, W + 40, H + 40);
        c.restore();
      }
      for (var r = 0; r < 8; r++) { c.fillStyle = 'rgba(20,24,28,' + (0.02 + (r % 2) * 0.01) + ')'; c.beginPath(); c.arc((r * 97) % (W + 40) - 20, (r * 151) % H, 8 + r * 2, 0, 7); c.fill(); }

      drawHearts(c);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.font = '700 15px Fredoka, system-ui, sans-serif'; c.fillStyle = '#14181c';
      c.fillText('Streak ' + streak, 16, 56);
      c.textAlign = 'right';
      c.fillText('Best ' + bestStreak, W - 16, 56);

      c.textAlign = 'center';
      TV.roundRect(c, W / 2 - 120, 60, 240, 44, 22); c.fillStyle = rule === 'WORD' ? '#ffe14a' : '#fff'; c.fill();
      c.strokeStyle = '#14181c'; c.lineWidth = 2.5; TV.roundRect(c, W / 2 - 120, 60, 240, 44, 22); c.stroke();
      c.font = '700 20px Fredoka, system-ui, sans-serif'; c.fillStyle = '#14181c';
      c.fillText(rule === 'WORD' ? 'Tap what it SAYS' : 'Tap the INK color', W / 2, 83);

      TV.roundRect(c, 30, 130, W - 60, 170, 28); c.fillStyle = '#fff'; c.fill();
      c.strokeStyle = '#14181c'; c.lineWidth = 3; TV.roundRect(c, 30, 130, W - 60, 170, 28); c.stroke();
      var s = 1 + wordPop * 0.25;
      c.save(); c.translate(W / 2, 205); c.scale(s, s);
      c.font = '800 72px Fredoka, system-ui, sans-serif'; c.fillStyle = BASE_COLS[ink].c;
      var label = BASE_COLS[word].n;
      if (label.length > 6) c.font = '800 56px Fredoka, system-ui, sans-serif';
      c.fillText(label, 0, 0); c.restore();

      var k = timeMax > 0 ? timeLeft / timeMax : 0;
      TV.roundRect(c, 50, 272, W - 100, 12, 6); c.fillStyle = 'rgba(20,24,28,.1)'; c.fill();
      TV.roundRect(c, 50, 272, (W - 100) * k, 12, 6); c.fillStyle = k > 0.5 ? '#40c057' : k > 0.25 ? '#ffd43b' : '#ff4d6d'; c.fill();

      for (var i = 0; i < colorCount; i++) {
        var b = BTN[i], col = BASE_COLS[order[i]].c, pr = btnPress[i], ins = pr * 6;
        TV.roundRect(c, b.x, b.y + 8, BW, BH, 26); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
        TV.roundRect(c, b.x + ins, b.y + ins + pr * 6, BW - ins * 2, BH - ins * 2, 26); c.fillStyle = col; c.fill();
        c.strokeStyle = '#14181c'; c.lineWidth = 3; TV.roundRect(c, b.x + ins, b.y + ins + pr * 6, BW - ins * 2, BH - ins * 2, 26); c.stroke();
        TV.roundRect(c, b.x + 14 + ins, b.y + 10 + ins + pr * 6, BW - 28 - ins * 2, 30, 15); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill();
        var showX = (i === wrongIdx && wrongFlashT > 0) || (g.state === 'over' && i === wrongIdx);
        if (showX) {
          c.strokeStyle = '#14181c'; c.lineWidth = 5;
          c.beginPath();
          c.moveTo(b.x + BW * 0.22, b.y + BH * 0.22); c.lineTo(b.x + BW * 0.78, b.y + BH * 0.78);
          c.moveTo(b.x + BW * 0.78, b.y + BH * 0.22); c.lineTo(b.x + BW * 0.22, b.y + BH * 0.78);
          c.stroke();
        }
      }
      if (stun > 0) {
        c.fillStyle = 'rgba(255,77,109,' + (stun * 0.25) + ')';
        c.fillRect(0, 0, W, H);
      }
    }
  });
})();