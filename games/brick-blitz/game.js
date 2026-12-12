(function () {
  var W = 480, H = 700, PY = 640;
  var paddle, balls, bricks, pups, lives, level, wideT, laserT, laserCd, stickyT, combo, comboT, stars, lasers;
  var ROWCOL = ['#ff4d3a', '#ff9f1a', '#ffe14a', '#c8f542', '#00a89a', '#2850ff', '#ff6b5a', '#4f8bff'];
  function cellVisible(r, c, rows, cols, pat) {
    var cr = (rows - 1) / 2, cc = (cols - 1) / 2;
    if (pat === 0) return true;
    if (pat === 1) return Math.abs(r - cr) + Math.abs(c - cc) <= cr + 0.5;
    if (pat === 2) return (r + c) % 2 === 0;
    if (pat === 3) return r >= Math.floor(Math.abs(c - cc));
    if (pat === 4) return (r * 17 + c * 31 + level * 7) % 5 !== 0;
    return true;
  }
  function buildLevel() {
    bricks = [];
    var rows = Math.min(9, 5 + level), cols = 8, bw = 52, bh = 22, gap = 5, ox = (W - (cols * bw + (cols - 1) * gap)) / 2;
    var pat = level % 5;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      if (!cellVisible(r, c, rows, cols, pat)) continue;
      var hp = r < Math.min(3, level - 1) ? 2 : 1;
      bricks.push({ x: ox + c * (bw + gap), y: 90 + r * (bh + gap), w: bw, h: bh, hp: hp, col: ROWCOL[r % ROWCOL.length], hit: 0 });
    }
  }
  function newBall(stuck) { return { x: paddle.x, y: PY - 12, vx: 0, vy: 0, r: 9, stuck: stuck, trail: [] }; }
  function launch(g) {
    balls.forEach(function (b) { if (b.stuck) { b.stuck = false; var sp = 430 + level * 20; var a = TV.rand(-0.4, 0.4); b.vx = Math.sin(a) * sp; b.vy = -Math.cos(a) * sp; TV.sfx.bounce(); } });
  }
  function fireLaser(g) {
    lasers = lasers || [];
    lasers.push({ x: paddle.x, y: PY - 14, life: 0.22 });
    for (var i = bricks.length - 1; i >= 0; i--) {
      var br = bricks[i];
      if (Math.abs(br.x + br.w / 2 - paddle.x) < br.w / 2 + 8 && br.y < PY - 20) {
        hitBrick(g, br, i, true);
        TV.sfx.tone(880, 0.06, 'square', 0.12);
        break;
      }
    }
  }
  TV.createGame({
    slug: 'brick-blitz', title: 'Brick Blitz', width: W, height: H,
    help: 'Drag, move the mouse or use \u2190 \u2192 to steer.<br>Tap or Space to launch. Catch power-ups!<br><b>L</b> laser barrage \u2022 <b>S</b> sticky paddle \u2022 chain breaks fast for combo multipliers.',
    init: function () { stars = []; for (var i = 0; i < 50; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 2 + 0.5, tw: Math.random() * 6.28 }); },
    revive: function (g) { lives = 1; balls = [newBall(true)]; },
    reset: function (g) {
      paddle = { x: W / 2, w: 96, tx: W / 2 }; lives = 3; level = 1; wideT = 0; laserT = 0; laserCd = 0;
      stickyT = 0; combo = 0; comboT = 0; pups = []; lasers = [];
      buildLevel(); balls = [newBall(true)];
    },
    onPress: function (g, x) { paddle.tx = x; launch(g); },
    onMove: function (g, x, y, down) { paddle.tx = x; },
    onKey: function (g, k) { if (k === 'action' || k === 'up') launch(g); },
    update: function (g, dt) {
      if (g.keys.left) paddle.tx = paddle.x - 700 * dt * 1.0 - 1;
      if (g.keys.right) paddle.tx = paddle.x + 700 * dt * 1.0 + 1;
      wideT = Math.max(0, wideT - dt);
      laserT = Math.max(0, laserT - dt);
      stickyT = Math.max(0, stickyT - dt);
      comboT = Math.max(0, comboT - dt);
      if (comboT <= 0) combo = 0;
      if (laserT > 0) {
        laserCd -= dt;
        if (laserCd <= 0) { laserCd = 0.35; fireLaser(g); }
      }
      var targetW = wideT > 0 ? 150 : 96; paddle.w += (targetW - paddle.w) * Math.min(1, dt * 10);
      paddle.tx = TV.clamp(paddle.tx, paddle.w / 2, W - paddle.w / 2);
      paddle.x += (paddle.tx - paddle.x) * Math.min(1, dt * 22);
      var STEPS = 4, sdt = dt / STEPS;
      for (var bi = balls.length - 1; bi >= 0; bi--) {
        var b = balls[bi];
        if (b.stuck) { b.x = paddle.x; b.y = PY - 12; continue; }
        b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 8) b.trail.shift();
        for (var s = 0; s < STEPS; s++) {
          b.x += b.vx * sdt; b.y += b.vy * sdt;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); TV.sfx.bounce(); }
          if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); TV.sfx.bounce(); }
          if (b.y < b.r + 50) { b.y = b.r + 50; b.vy = Math.abs(b.vy); TV.sfx.bounce(); }
          if (b.vy > 0 && b.y + b.r > PY - 8 && b.y < PY + 10 && Math.abs(b.x - paddle.x) < paddle.w / 2 + b.r) {
            var rel = (b.x - paddle.x) / (paddle.w / 2), sp = Math.min(760, Math.hypot(b.vx, b.vy) * 1.01), ang = rel * 1.05;
            if (stickyT > 0) {
              b.stuck = true; b.vx = 0; b.vy = 0; b.x = paddle.x; b.y = PY - 12;
              TV.sfx.tone(220, 0.08, 'sine', 0.15);
            } else {
              b.vx = Math.sin(ang) * sp; b.vy = -Math.cos(ang) * sp; b.y = PY - 8 - b.r;
              TV.sfx.tone(300 + Math.abs(rel) * 200, 0.07, 'square', 0.15);
            }
            paddle.squash = 1;
            g.fx.burst(b.x, PY - 8, ['#fff', '#22c3e6'], 5, 120, { life: 0.3, size: 3 });
          }
          for (var i = 0; i < bricks.length; i++) {
            var br = bricks[i];
            var cx = TV.clamp(b.x, br.x, br.x + br.w), cy = TV.clamp(b.y, br.y, br.y + br.h), dx = b.x - cx, dy = b.y - cy;
            if (dx * dx + dy * dy < b.r * b.r) {
              var ox = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r)), oy = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
              if (ox < oy) b.vx = b.x < br.x + br.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
              else b.vy = b.y < br.y + br.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
              hitBrick(g, br, i); break;
            }
          }
        }
        if (b.y > H + 20) balls.splice(bi, 1);
      }
      if (!balls.length) {
        lives--; g.shake(10); TV.sfx.hit();
        if (lives <= 0) { TV.sfx.crash(); return g.over(); }
        g.fx.text(W / 2, H / 2, lives + (lives === 1 ? ' life left' : ' lives left'), '#ff8fa3', 34);
        balls = [newBall(true)];
      }
      for (var pi = pups.length - 1; pi >= 0; pi--) {
        var pu = pups[pi]; pu.y += 170 * dt; pu.t += dt;
        if (pu.y > PY - 14 && pu.y < PY + 14 && Math.abs(pu.x - paddle.x) < paddle.w / 2 + 14) {
          pups.splice(pi, 1); TV.sfx.power(); g.addScore(25);
          if (pu.k === 'W') { wideT = 12; g.fx.text(pu.x, PY - 40, 'WIDE!', '#51cf66', 28); }
          if (pu.k === 'M') { var src = balls.find(function (x) { return !x.stuck; }) || balls[0]; for (var m = 0; m < 2; m++) { var nb = newBall(false); nb.x = src.x; nb.y = src.y; var a = TV.rand(-0.9, 0.9); nb.vx = Math.sin(a) * 450; nb.vy = -Math.cos(a) * 450; balls.push(nb); } g.fx.text(pu.x, PY - 40, 'MULTI!', '#22c3e6', 28); }
          if (pu.k === '+') { lives++; g.fx.text(pu.x, PY - 40, '+1 LIFE', '#ff6bd6', 28); }
          if (pu.k === 'L') { laserT = 6; laserCd = 0; g.fx.text(pu.x, PY - 40, 'LASER!', '#ff6b6b', 28); }
          if (pu.k === 'S') { stickyT = 8; g.fx.text(pu.x, PY - 40, 'STICKY!', '#ffe14a', 28); }
        } else if (pu.y > H + 20) pups.splice(pi, 1);
      }
      if (lasers) for (var li = lasers.length - 1; li >= 0; li--) { lasers[li].life -= dt; if (lasers[li].life <= 0) lasers.splice(li, 1); }
      bricks.forEach(function (br) { br.hit = Math.max(0, br.hit - dt * 5); });
      paddle.squash = Math.max(0, (paddle.squash || 0) - dt * 6);
      if (!bricks.length) {
        level++; g.addScore(100 * level); TV.sfx.power(); g.flash = 0.5;
        g.fx.text(W / 2, H / 2, 'LEVEL ' + level, '#ffd43b', 54);
        combo = 0; comboT = 0;
        buildLevel(); balls = [newBall(true)]; pups = [];
      }
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#14181c'); bg.addColorStop(0.55, '#0d2226'); bg.addColorStop(1, '#004a44');
      c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      stars.forEach(function (s) {
        c.globalAlpha = 0.25 + 0.35 * Math.sin(g.time * 2 + s.tw);
        c.fillStyle = (s.x + s.y) % 3 === 0 ? '#00a89a' : '#f7faf8';
        c.fillRect(s.x, s.y, s.s, s.s);
      });
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(0,168,154,.12)'; c.fillRect(0, 0, W, 50);
      c.strokeStyle = '#00a89a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 50); c.lineTo(W, 50); c.stroke();
      c.font = '700 20px Fredoka, system-ui, sans-serif'; c.textBaseline = 'middle';
      c.textAlign = 'left'; c.fillStyle = '#ff4d3a'; c.fillText('\u2665'.repeat(Math.max(0, Math.min(lives, 6))), 16, 26);
      c.textAlign = 'center'; c.fillStyle = '#22c3e6'; c.fillText(bricks.length + ' left', W / 2, 26);
      c.textAlign = 'right'; c.fillStyle = '#ffe14a'; c.fillText('LEVEL ' + level, W - 16, 26);
      if (combo > 1) {
        c.font = '800 24px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff6bd6';
        c.fillText('COMBO x' + combo, W / 2, PY - 95);
      }
      bricks.forEach(function (br) {
        var e = br.hit * 3;
        TV.roundRect(c, br.x - e, br.y - e, br.w + e * 2, br.h + e * 2, 6);
        c.fillStyle = br.hit > 0 ? '#fff' : br.col; c.fill();
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(br.x + 4, br.y + 3, br.w - 8, 4);
        if (br.hp > 1) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5; TV.roundRect(c, br.x + 2, br.y + 2, br.w - 4, br.h - 4, 4); c.stroke(); }
      });
      pups.forEach(function (pu) {
        var col = pu.k === 'W' ? '#51cf66' : pu.k === 'M' ? '#22c3e6' : pu.k === 'L' ? '#ff6b6b' : pu.k === 'S' ? '#ffe14a' : '#ff6bd6';
        c.save(); c.translate(pu.x, pu.y); c.scale(1 + Math.sin(pu.t * 8) * 0.08, 1);
        TV.roundRect(c, -18, -11, 36, 22, 11); c.fillStyle = col; c.fill();
        c.strokeStyle = '#14181c'; c.lineWidth = 2.5; TV.roundRect(c, -18, -11, 36, 22, 11); c.stroke();
        c.fillStyle = '#fff'; c.font = '800 15px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(pu.k, 0, 1); c.restore();
      });
      if (lasers) lasers.forEach(function (lz) {
        c.globalAlpha = lz.life / 0.22; c.strokeStyle = '#ff6b6b'; c.lineWidth = 4; c.shadowColor = '#ff6b6b'; c.shadowBlur = 12;
        c.beginPath(); c.moveTo(lz.x, lz.y); c.lineTo(lz.x, 55); c.stroke(); c.shadowBlur = 0; c.globalAlpha = 1;
      });
      if (laserT > 0) {
        c.fillStyle = 'rgba(255,107,107,.85)'; c.font = '700 14px Fredoka, system-ui, sans-serif'; c.textAlign = 'left';
        c.fillText('LASER ' + laserT.toFixed(1) + 's', 16, 48);
      }
      if (stickyT > 0) {
        c.fillStyle = 'rgba(255,225,74,.85)'; c.font = '700 14px Fredoka, system-ui, sans-serif'; c.textAlign = 'right';
        c.fillText('STICKY ' + stickyT.toFixed(1) + 's', W - 16, 48);
      }
      var sq = paddle.squash || 0, pw = paddle.w * (1 + sq * 0.08), ph = 14 * (1 - sq * 0.25);
      var pg = c.createLinearGradient(0, PY - 8, 0, PY + 8); pg.addColorStop(0, '#6ee8dc'); pg.addColorStop(1, '#00a89a');
      TV.roundRect(c, paddle.x - pw / 2, PY - ph / 2, pw, ph, 7); c.fillStyle = pg; c.fill();
      c.strokeStyle = '#14181c'; c.lineWidth = 2.5; TV.roundRect(c, paddle.x - pw / 2, PY - ph / 2, pw, ph, 7); c.stroke();
      balls.forEach(function (b) {
        b.trail.forEach(function (t, i) { c.globalAlpha = i / b.trail.length * 0.35; c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(t.x, t.y, b.r * (i / b.trail.length), 0, 7); c.fill(); });
        c.globalAlpha = 1; c.fillStyle = '#ffe14a';
        c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
        c.strokeStyle = '#14181c'; c.lineWidth = 2; c.stroke();
      });
      if (g.state === 'play' && balls.length && balls[0].stuck) {
        c.globalAlpha = 0.6 + 0.4 * Math.sin(g.time * 5); c.fillStyle = '#fff'; c.font = '700 22px Fredoka, system-ui, sans-serif'; c.textAlign = 'center';
        c.fillText('Tap to launch', W / 2, PY - 70); c.globalAlpha = 1;
      }
    }
  });
  function hitBrick(g, br, i, fromLaser) {
    if (comboT > 0 && !fromLaser) combo++; else if (!fromLaser) combo = 1;
    if (!fromLaser) comboT = 1.2;
    br.hp--; br.hit = 1;
    if (br.hp <= 0) {
      var mult = fromLaser ? 1 : Math.max(1, combo);
      bricks.splice(i, 1); g.addScore(10 * level * mult);
      TV.sfx.point(Math.floor((br.y - 90) / 27) * 2);
      g.fx.burst(br.x + br.w / 2, br.y + br.h / 2, [br.col, '#fff'], 14, 240, { shape: 'square', size: 6 });
      if (combo > 1 && !fromLaser) g.fx.text(br.x + br.w / 2, br.y - 8, 'x' + combo, '#ff6bd6', 22);
      g.shake(3);
      var drop = ['W', 'M', 'M', '+', 'L', 'S'][(Math.random() * 6) | 0];
      if (Math.random() < 0.14) pups.push({ x: br.x + br.w / 2, y: br.y, k: drop, t: 0 });
    } else { TV.sfx.hit(); g.fx.burst(br.x + br.w / 2, br.y + br.h / 2, ['#fff'], 5, 150, { life: 0.3 }); }
  }
})();