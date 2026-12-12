(function () {
  var W = 440, H = 700;
  var ship, bullets, foes, ebul, drops, stars, fireT, spawnT, wave, waveT, lives, inv, power, powerT, shield, kills;
  function addFoe(type) {
    var x = TV.rand(30, W - 30), sp = 70 + wave * 8;
    if (type === 'rock') { var r = TV.rand(16, 30); foes.push({ t: 'rock', x: x, y: -40, vx: TV.rand(-40, 40), vy: sp * 0.8, r: r, hp: r > 24 ? 3 : 2, rot: 0, vr: TV.rand(-2, 2), pts: 15 }); }
    else if (type === 'zig') foes.push({ t: 'zig', x: x, y: -30, vx: 0, vy: sp, r: 16, hp: 1, ph: Math.random() * 6, pts: 20 });
    else if (type === 'gun') foes.push({ t: 'gun', x: x, y: -30, vx: TV.rand(-30, 30), vy: sp * 0.55, r: 20, hp: 4, fire: TV.rand(0.6, 1.4), pts: 40 });
    else foes.push({ t: 'boss', x: W / 2, y: -70, vx: 70, vy: 40, r: 50, hp: 30 + wave * 6, max: 30 + wave * 6, fire: 1, pts: 400 });
  }
  function hurt(g) {
    if (inv > 0) return;
    if (shield) { shield = false; inv = 1; TV.sfx.hit(); g.shake(6); return; }
    lives--; inv = 2; TV.sfx.crash(); g.shake(14); g.flash = 0.4; power = 1;
    g.fx.burst(ship.x, ship.y, ['#29d8ff', '#fff', '#ff4fd8'], 26, 300, { life: 0.7 });
    if (lives <= 0) g.over();
  }
  function kill(g, f, i) {
    foes.splice(i, 1); kills++; g.addScore(f.pts);
    g.fx.burst(f.x, f.y, f.t === 'rock' ? ['#b8a58a', '#fff'] : ['#ff4fd8', '#ffe14a', '#fff'], f.t === 'boss' ? 60 : 14, f.t === 'boss' ? 420 : 220, { gravity: 0, life: 0.6 });
    TV.sfx.noise(0.15, 0.2, 1500); g.shake(f.t === 'boss' ? 18 : 3);
    if (f.t === 'boss') { g.fx.text(W / 2, H / 2, 'BOSS DOWN +' + f.pts, '#ffe14a', 34); TV.sfx.power(); }
    var chance = f.t === 'boss' ? 1 : f.t === 'gun' ? 0.35 : 0.08;
    if (Math.random() < chance) drops.push({ x: f.x, y: f.y, k: ['P', 'S', 'L'][TV.randInt(0, lives < 3 ? 2 : 1)] });
  }
  TV.createGame({
    slug: 'orbit-blaster', title: 'Orbit Blaster', width: W, height: H,
    help: 'Drag (or use ← →) to steer — your ship fires on its own.<br>Grab P for spread shot, S for shield, L for an extra life.<br>Every 5th wave brings a boss.',
    init: function () { stars = []; for (var i = 0; i < 70; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: TV.rand(0.2, 1) }); },
    revive: function (g) { lives = 1; inv = 2.5; ebul = []; foes = foes.filter(function (f) { return f.t === 'boss' || f.y < ship.y - 250; }); },
    reset: function () {
      ship = { x: W / 2, y: H - 90, tx: W / 2 }; bullets = []; foes = []; ebul = []; drops = [];
      fireT = 0; spawnT = 1; wave = 1; waveT = 0; lives = 3; inv = 0; power = 1; powerT = 0; shield = false; kills = 0;
    },
    onPress: function (g, x) { ship.tx = x; },
    onMove: function (g, x, y, down) { if (down) ship.tx = x; },
    update: function (g, dt) {
      if (g.keys.left) ship.tx = ship.x - 400 * dt; if (g.keys.right) ship.tx = ship.x + 400 * dt;
      ship.tx = TV.clamp(ship.tx, 24, W - 24); ship.x += (ship.tx - ship.x) * Math.min(1, dt * 14);
      inv = Math.max(0, inv - dt);
      if (powerT > 0) { powerT -= dt; if (powerT <= 0) power = 1; }
      fireT -= dt;
      if (fireT <= 0) {
        fireT = 0.16; TV.sfx.tone(900, 0.04, 'square', 0.04, 600);
        bullets.push({ x: ship.x, y: ship.y - 22, vx: 0 });
        if (power > 1) { bullets.push({ x: ship.x - 10, y: ship.y - 16, vx: -140 }); bullets.push({ x: ship.x + 10, y: ship.y - 16, vx: 140 }); }
      }
      waveT += dt;
      var bossAlive = foes.some(function (f) { return f.t === 'boss'; });
      if (waveT > 18 && !bossAlive) {
        wave++; waveT = 0; g.fx.text(W / 2, H / 2 - 60, 'WAVE ' + wave, '#29d8ff', 36); TV.sfx.power();
        if (wave % 5 === 0) addFoe('boss');
      }
      spawnT -= dt;
      if (spawnT <= 0 && !bossAlive) {
        spawnT = Math.max(0.35, 1.1 - wave * 0.07);
        var r = Math.random(); addFoe(r < 0.45 ? 'rock' : r < 0.8 || wave < 3 ? 'zig' : 'gun');
      }
      for (var i = bullets.length - 1; i >= 0; i--) { var b = bullets[i]; b.y -= 620 * dt; b.x += b.vx * dt; if (b.y < -20) bullets.splice(i, 1); }
      for (var j = foes.length - 1; j >= 0; j--) {
        var f = foes[j];
        if (f.t === 'zig') { f.ph += dt * 3; f.x += Math.cos(f.ph) * 120 * dt; }
        if (f.t === 'boss') { if (f.y < 110) f.y += f.vy * dt; f.x += f.vx * dt; if (f.x < 60 || f.x > W - 60) f.vx *= -1; }
        else { f.x += f.vx * dt; f.y += f.vy * dt; }
        if (f.rot !== undefined) f.rot += f.vr * dt;
        if (f.x < f.r || f.x > W - f.r) f.vx = Math.abs(f.vx) * (f.x < f.r ? 1 : -1);
        if (f.fire !== undefined) {
          f.fire -= dt;
          if (f.fire <= 0 && f.y > 0) {
            if (f.t === 'boss') { f.fire = Math.max(0.5, 1.3 - wave * 0.03); for (var a = -2; a <= 2; a++) ebul.push({ x: f.x, y: f.y + 40, vx: a * 70, vy: 220 }); }
            else { f.fire = TV.rand(1.2, 2); var dx = ship.x - f.x, dy = ship.y - f.y, d = Math.hypot(dx, dy) || 1; ebul.push({ x: f.x, y: f.y + 16, vx: dx / d * 200, vy: dy / d * 200 }); }
          }
        }
        if (f.y > H + 50) { foes.splice(j, 1); continue; }
        for (var k = bullets.length - 1; k >= 0; k--) {
          var bb = bullets[k];
          if (Math.abs(bb.x - f.x) < f.r && Math.abs(bb.y - f.y) < f.r) { bullets.splice(k, 1); f.hp--; f.hit = 0.08; if (f.hp <= 0) { kill(g, f, j); break; } }
        }
        if (foes[j] === f && Math.hypot(f.x - ship.x, f.y - ship.y) < f.r + 14) { if (f.t !== 'boss') foes.splice(j, 1); hurt(g); }
      }
      for (var e = ebul.length - 1; e >= 0; e--) { var eb = ebul[e]; eb.x += eb.vx * dt; eb.y += eb.vy * dt; if (eb.y > H + 10 || eb.x < -10 || eb.x > W + 10) { ebul.splice(e, 1); continue; } if (Math.hypot(eb.x - ship.x, eb.y - ship.y) < 14) { ebul.splice(e, 1); hurt(g); } }
      for (var d2 = drops.length - 1; d2 >= 0; d2--) {
        var dr = drops[d2]; dr.y += 110 * dt;
        if (Math.hypot(dr.x - ship.x, dr.y - ship.y) < 30) {
          drops.splice(d2, 1); TV.sfx.coin(); g.addScore(25);
          if (dr.k === 'P') { power = 2; powerT = 10; g.fx.text(ship.x, ship.y - 40, 'SPREAD!', '#ffe14a', 24); }
          else if (dr.k === 'S') { shield = true; g.fx.text(ship.x, ship.y - 40, 'SHIELD!', '#29d8ff', 24); }
          else { lives = Math.min(5, lives + 1); g.fx.text(ship.x, ship.y - 40, '+1 LIFE', '#c8f542', 24); }
        } else if (dr.y > H + 20) drops.splice(d2, 1);
      }
      foes.forEach(function (f) { if (f.hit) f.hit = Math.max(0, f.hit - dt); });
    },
    idle: function (g, dt) { stars.forEach(function (s) { s.y += s.z * 90 * dt * (g.state === 'play' ? 1.6 : 1); if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }); },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05021a'); bg.addColorStop(1, '#1b0a3d'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      stars.forEach(function (s) { c.globalAlpha = s.z; c.fillStyle = '#fff'; c.fillRect(s.x, s.y, s.z * 2, s.z * 2 + (g.state === 'play' ? s.z * 4 : 0)); }); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,79,216,.12)'; c.beginPath(); c.arc(W * 0.8, 140, 70, 0, 7); c.fill();
      c.fillStyle = '#c8f542'; bullets.forEach(function (b) { c.fillRect(b.x - 2, b.y - 8, 4, 14); });
      c.fillStyle = '#ff4fd8'; ebul.forEach(function (b) { c.beginPath(); c.arc(b.x, b.y, 5, 0, 7); c.fill(); });
      foes.forEach(function (f) {
        c.save(); c.translate(f.x, f.y);
        if (f.t === 'rock') { c.rotate(f.rot); c.fillStyle = f.hit ? '#fff' : '#8a7a66'; c.beginPath(); for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283, rr = f.r * (0.8 + ((i * 37) % 5) / 20); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(f.r * 0.3, -f.r * 0.2, f.r * 0.25, 0, 7); c.fill(); }
        else if (f.t === 'zig') { c.fillStyle = f.hit ? '#fff' : '#ff4fd8'; c.beginPath(); c.moveTo(0, 16); c.lineTo(16, -10); c.lineTo(0, -4); c.lineTo(-16, -10); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-3, -2, 6, 6); }
        else if (f.t === 'gun') { c.fillStyle = f.hit ? '#fff' : '#ff8a3d'; TV.roundRect(c, -20, -14, 40, 28, 8); c.fill(); c.fillStyle = '#14181c'; c.fillRect(-4, 8, 8, 12); c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(0, -2, 6, 0, 7); c.fill(); }
        else { c.fillStyle = f.hit ? '#fff' : '#7c3aed'; c.beginPath(); c.ellipse(0, 0, 60, 34, 0, 0, 7); c.fill(); c.fillStyle = '#ff4fd8'; c.beginPath(); c.ellipse(0, -10, 26, 22, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-8, -12, 5, 0, 7); c.arc(8, -12, 5, 0, 7); c.fill();
          c.restore(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(60, 20, W - 120, 8); c.fillStyle = '#ff4fd8'; c.fillRect(60, 20, (W - 120) * f.hp / f.max, 8); return; }
        c.restore();
      });
      drops.forEach(function (d) { var col = d.k === 'P' ? '#ffe14a' : d.k === 'S' ? '#29d8ff' : '#c8f542'; c.fillStyle = col; c.beginPath(); c.arc(d.x, d.y, 13 + Math.sin(g.time * 8) * 2, 0, 7); c.fill(); c.fillStyle = '#14181c'; c.font = '800 15px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.k, d.x, d.y + 1); });
      if (!(inv > 0 && Math.floor(g.time * 14) % 2)) {
        c.save(); c.translate(ship.x, ship.y);
        c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(-6, 16); c.lineTo(0, 26 + Math.random() * 10); c.lineTo(6, 16); c.fill();
        c.fillStyle = '#29d8ff'; c.beginPath(); c.moveTo(0, -24); c.lineTo(18, 16); c.lineTo(0, 9); c.lineTo(-18, 16); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -4, 5, 9, 0, 0, 7); c.fill();
        if (shield) { c.strokeStyle = 'rgba(41,216,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.stroke(); }
        c.restore();
      }
      if (g.state === 'play') {
        c.textBaseline = 'middle'; c.font = '800 22px Fredoka, system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('Wave ' + wave, 14, 26);
        c.textAlign = 'right'; c.fillStyle = '#ff4d6d'; c.fillText(new Array(lives + 1).join('♥ '), W - 10, 26);
        if (power > 1) { c.fillStyle = '#ffe14a'; c.font = '700 14px Fredoka, system-ui, sans-serif'; c.fillText('SPREAD ' + Math.ceil(powerT) + 's', W - 12, 50); }
      }
    }
  });
})();
