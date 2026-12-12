(function () {
  var W = 800, H = 450, GY = 360;
  var p, obs, coins, speed, dist, spawnX, trail, city1, city2, coinCount, lastMeters, boostT, magnetT;
  function buildCity(n, minH, maxH, wMin, wMax) {
    var a = [], x = 0;
    while (x < W * 2 + 200) { var w = TV.rand(wMin, wMax); a.push({ x: x, w: w, h: TV.rand(minH, maxH), win: Math.random() }); x += w + TV.rand(4, 20); }
    return { list: a, len: x };
  }
  function spawn(g) {
    var x = W + 60, diff = Math.min(1, dist / 12000), r = Math.random();
    if (r < 0.08) { obs.push({ type: 'boost', x: x, w: TV.rand(70, 110), h: 14 }); }
    else if (r < 0.48) { var n = Math.random() < 0.3 + diff * 0.4 ? (Math.random() < diff ? 3 : 2) : 1; obs.push({ type: 'spike', x: x, w: 30 * n, h: 34, nearMiss: false }); }
    else if (r < 0.72) { var h = TV.rand(40, 70 + diff * 30); obs.push({ type: 'block', x: x, w: 44, h: h }); }
    else if (r < 0.86) { obs.push({ type: 'saw', x: x, w: 44, h: 44, y: GY - TV.rand(110, 150), rot: 0 }); }
    else { obs.push({ type: 'block', x: x, w: 40, h: 50 }); obs.push({ type: 'spike', x: x + 40, w: 90, h: 34, nearMiss: false }); x += 90; }
    if (Math.random() < 0.6) for (var i = 0; i < 5; i++) coins.push({ x: x - 60 + i * 34, y: GY - 120 - Math.sin(i / 4 * Math.PI) * 50, t: Math.random() * 6 });
    spawnX = TV.rand(320, 520) + speed * 0.35 - diff * 80;
  }
  function jump(g) {
    if (p.jumps >= 2) return;
    p.vy = p.jumps === 0 ? -760 : -680; p.jumps++;
    TV.sfx.jump();
    g.fx.burst(p.x, p.y + 20, p.jumps === 2 ? ['#ff4fd8', '#fff'] : ['#29f0ff', '#fff'], 10, 160, { gravity: 300, life: 0.4, size: 4 });
  }
  function checkSpikeNearMiss(g, o) {
    if (o.type !== 'spike' || o.nearMiss) return;
    var tips = Math.floor(o.w / 30);
    for (var k = 0; k < tips; k++) {
      var tipX = o.x + k * 30 + 15, tipY = GY - o.h;
      if (Math.hypot(p.x - tipX, (p.y + 10) - tipY) < 18) {
        o.nearMiss = true;
        g.addScore(10);
        TV.sfx.coin();
        g.fx.text(tipX, tipY - 24, 'CLOSE!', '#29f0ff', 24);
        g.fx.burst(tipX, tipY, ['#29f0ff', '#ffe066'], 10, 180, { gravity: 0, life: 0.35 });
        return;
      }
    }
  }
  TV.createGame({
    slug: 'neon-dash', title: 'Neon Dash', width: W, height: H,
    help: 'Tap or press Space to jump — double jump in mid-air.<br>Dodge obstacles, skim spikes for bonus points, hit cyan boost pads!<br>Every 15 coins: coin magnet for 4s.',
    init: function () { city1 = buildCity(0, 60, 180, 40, 90); city2 = buildCity(0, 100, 240, 50, 110); },
    revive: function (g) { obs = obs.filter(function (o) { return o.x > p.x + 360; }); p.y = GY - 20; p.vy = 0; p.jumps = 0; p.rot = 0; spawnX = Math.max(spawnX, 500); },
    reset: function (g) {
      p = { x: 150, y: GY - 20, vy: 0, jumps: 0, rot: 0, squash: 0 };
      obs = []; coins = []; speed = 380; dist = 0; spawnX = 300; trail = []; coinCount = 0; lastMeters = 0;
      boostT = 0; magnetT = 0;
    },
    onPress: function (g) { jump(g); },
    onKey: function (g, k) { if (k === 'action' || k === 'up') jump(g); },
    update: function (g, dt) {
      boostT = Math.max(0, boostT - dt);
      magnetT = Math.max(0, magnetT - dt);
      speed = Math.min(760, 380 + dist / 40);
      var move = speed * (boostT > 0 ? 1.35 : 1) * dt;
      dist += move; spawnX -= move;
      if (spawnX <= 0) spawn(g);
      p.vy += 2500 * dt; p.y += p.vy * dt;
      var onGround = false;
      if (p.y >= GY - 20) {
        if (p.jumps > 0) { p.squash = 1; g.fx.burst(p.x, GY, boostT > 0 ? ['#00fff0', '#29f0ff'] : ['#29f0ff', '#7a5cff'], 6, 120, { gravity: 300, life: 0.3, size: 3 }); }
        p.y = GY - 20; p.vy = 0; p.jumps = 0; p.rot = Math.round(p.rot / (Math.PI / 2)) * (Math.PI / 2);
        onGround = true;
      } else p.rot += dt * 8;
      if (onGround) {
        for (var b = 0; b < obs.length; b++) {
          var bo = obs[b];
          if (bo.type === 'boost' && p.x > bo.x - 8 && p.x < bo.x + bo.w + 8) {
            boostT = 1.5;
            TV.sfx.power();
            g.fx.text(p.x, GY - 50, 'BOOST!', '#00fff0', 26);
            break;
          }
        }
      }
      p.squash = Math.max(0, p.squash - dt * 6);
      trail.push({ x: p.x, y: p.y, life: 0.3, boost: boostT > 0 });
      for (var t = trail.length - 1; t >= 0; t--) { trail[t].x -= move; trail[t].life -= dt; if (trail[t].life <= 0) trail.splice(t, 1); }
      var px1 = p.x - 17, px2 = p.x + 17, py1 = p.y - 17, py2 = p.y + 17;
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i]; o.x -= move;
        if (o.x + o.w < -50) { obs.splice(i, 1); continue; }
        checkSpikeNearMiss(g, o);
        var hit = false;
        if (o.type === 'spike') { if (px2 > o.x + 8 && px1 < o.x + o.w - 8 && py2 > GY - o.h + 10) hit = true; }
        else if (o.type === 'block') { if (px2 > o.x && px1 < o.x + o.w && py2 > GY - o.h) {
          if (p.vy > 0 && py2 - p.vy * dt <= GY - o.h + 6) { p.y = GY - o.h - 20; p.vy = 0; p.jumps = 0; p.rot = Math.round(p.rot / (Math.PI / 2)) * (Math.PI / 2); }
          else hit = true; } }
        else if (o.type === 'saw') { o.rot += dt * 10; var ddx = p.x - (o.x + 22), ddy = p.y - o.y; if (ddx * ddx + ddy * ddy < 36 * 36) hit = true; }
        else if (o.type === 'boost') { /* no collision */ }
        if (hit) {
          TV.sfx.crash(); g.fx.burst(p.x, p.y, ['#29f0ff', '#ff4fd8', '#fff', '#7a5cff'], 40, 420, { shape: 'square', size: 7 });
          return g.over();
        }
      }
      for (var j = coins.length - 1; j >= 0; j--) {
        var cn = coins[j];
        if (magnetT > 0) {
          var mx = p.x - cn.x, my = p.y - cn.y, md = Math.hypot(mx, my);
          if (md < 90 && md > 4) { cn.x += (mx / md) * 520 * dt; cn.y += (my / md) * 520 * dt; }
        }
        cn.x -= move; cn.t += dt * 6;
        if (cn.x < -30) { coins.splice(j, 1); continue; }
        if (Math.abs(cn.x - p.x) < 28 && Math.abs(cn.y - p.y) < 28) {
          coins.splice(j, 1); coinCount++; TV.sfx.coin();
          g.fx.burst(cn.x, cn.y, ['#ffe066', '#fff'], 8, 160, { gravity: 0, life: 0.4 });
          g.fx.text(cn.x, cn.y - 20, '+5', '#ffe066', 22);
          if (coinCount % 15 === 0) { magnetT = 4; TV.sfx.power(); g.fx.text(W / 2, 90, 'MAGNET!', '#ffe066', 36); }
        }
      }
      var meters = Math.floor(dist / 50) + coinCount * 5;
      if (meters !== lastMeters) { lastMeters = meters; g.setScore(meters); }
      if (Math.floor(dist / 50) % 100 === 0 && Math.floor(dist / 50) > 0 && Math.floor((dist - move) / 50) % 100 !== 0) { g.fx.text(W / 2, 120, Math.floor(dist / 50) + 'm!', '#29f0ff', 46); TV.sfx.power(); }
    },
    idle: function (g, dt) { if (g.state === 'menu') { dist += 200 * dt; p.y = GY - 20; } },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0b0326'); bg.addColorStop(0.6, '#2a0a5e'); bg.addColorStop(1, '#5a0f6e');
      c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,255,255,.7)';
      for (var s = 0; s < 40; s++) { var sx = ((s * 137 - dist * 0.02) % W + W) % W, sy = (s * 71) % 200; c.fillRect(sx, sy, 2, 2); }
      var sun = c.createLinearGradient(0, 120, 0, 300); sun.addColorStop(0, '#ffe066'); sun.addColorStop(1, '#ff4fd8');
      c.fillStyle = sun; c.beginPath(); c.arc(W / 2, 260, 120, Math.PI, 0); c.fill();
      c.fillStyle = '#2a0a5e'; for (var l = 0; l < 6; l++) c.fillRect(W / 2 - 130, 170 + l * 16 + l * l, 260, 3 + l);
      drawCity(c, city2, dist * 0.1, '#1d0847', GY);
      drawCity(c, city1, dist * 0.25, '#2d0f63', GY, true);
      c.fillStyle = '#12052e'; c.fillRect(0, GY, W, H - GY);
      c.strokeStyle = 'rgba(255,79,216,.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, GY); c.lineTo(W, GY); c.stroke();
      c.strokeStyle = 'rgba(122,92,255,.35)'; c.lineWidth = 1;
      for (var gy = 1; gy < 6; gy++) { var yy = GY + gy * gy * 3.2; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      var off = dist % 60;
      for (var gx = -10; gx < 20; gx++) { var x0 = gx * 60 - off; c.beginPath(); c.moveTo(x0, GY); c.lineTo(W / 2 + (x0 - W / 2) * 2.5, H); c.stroke(); }
      coins.forEach(function (cn) {
        var sw = Math.abs(Math.cos(cn.t)) * 10 + 2;
        c.shadowColor = '#ffe066'; c.shadowBlur = magnetT > 0 ? 22 : 14; c.fillStyle = '#ffd43b';
        c.beginPath(); c.ellipse(cn.x, cn.y, sw, 12, 0, 0, 7); c.fill(); c.shadowBlur = 0;
      });
      if (magnetT > 0) {
        c.strokeStyle = 'rgba(255,224,102,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 90, 0, Math.PI * 2); c.stroke();
      }
      obs.forEach(function (o) {
        c.shadowBlur = 16;
        if (o.type === 'boost') {
          c.shadowColor = '#00fff0'; c.fillStyle = 'rgba(0,255,240,.35)'; c.fillRect(o.x, GY - 4, o.w, 10);
          c.fillStyle = '#00fff0'; c.fillRect(o.x + 4, GY - 2, o.w - 8, 4);
          c.shadowBlur = 0; return;
        }
        if (o.type === 'spike') {
          c.shadowColor = '#ff4fd8'; c.fillStyle = '#ff4fd8';
          for (var k = 0; k < o.w / 30; k++) { c.beginPath(); c.moveTo(o.x + k * 30, GY); c.lineTo(o.x + k * 30 + 15, GY - o.h); c.lineTo(o.x + k * 30 + 30, GY); c.fill(); }
        } else if (o.type === 'block') {
          c.shadowColor = '#29f0ff'; c.fillStyle = '#10204a'; c.fillRect(o.x, GY - o.h, o.w, o.h);
          c.strokeStyle = '#29f0ff'; c.lineWidth = 3; c.strokeRect(o.x + 1.5, GY - o.h + 1.5, o.w - 3, o.h - 3);
        } else {
          c.shadowColor = '#ff9f1a'; c.save(); c.translate(o.x + 22, o.y); c.rotate(o.rot); c.fillStyle = '#ff9f1a';
          c.beginPath(); for (var t = 0; t < 16; t++) { var a = t / 16 * Math.PI * 2, r = t % 2 ? 16 : 24; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill();
          c.fillStyle = '#12052e'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore();
        }
        c.shadowBlur = 0;
      });
      if (g.state !== 'over') {
        trail.forEach(function (t) {
          c.globalAlpha = t.life / 0.3 * 0.4;
          c.fillStyle = t.boost ? '#00fff0' : (p.jumps === 2 ? '#ff4fd8' : '#29f0ff');
          c.fillRect(t.x - 14, t.y - 14, 28, 28);
        });
        c.globalAlpha = 1;
        c.save(); c.translate(p.x, p.y + p.squash * 5); c.rotate(p.rot); c.scale(1 + p.squash * 0.25, 1 - p.squash * 0.25);
        c.shadowColor = boostT > 0 ? '#00fff0' : '#29f0ff'; c.shadowBlur = 20;
        c.fillStyle = boostT > 0 ? '#00fff0' : '#29f0ff'; c.fillRect(-18, -18, 36, 36); c.shadowBlur = 0;
        c.fillStyle = '#0b0326'; c.fillRect(-12, -12, 24, 24);
        c.fillStyle = boostT > 0 ? '#00fff0' : '#29f0ff'; c.fillRect(-8, -6, 6, 8); c.fillRect(3, -6, 6, 8); c.fillRect(-7, 5, 14, 3);
        c.restore();
      }
      if (g.state === 'play') {
        c.font = '700 20px Fredoka, system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#ffe066';
        c.fillText('\u25CF ' + coinCount, 16, 30);
        c.fillStyle = '#29f0ff'; c.fillText(Math.floor(dist / 50) + 'm', 16, 54);
        if (boostT > 0) {
          c.fillStyle = '#00fff0'; c.textAlign = 'right';
          c.fillText('BOOST ' + boostT.toFixed(1) + 's', W - 16, 30);
        }
        if (magnetT > 0) {
          c.fillStyle = '#ffe066'; c.textAlign = 'right';
          c.fillText('MAGNET ' + magnetT.toFixed(1) + 's', W - 16, boostT > 0 ? 54 : 30);
        }
      }
    }
  });
  function drawCity(c, city, off, col, base, windows) {
    c.fillStyle = col; var o = off % city.len;
    for (var rep = 0; rep < 2; rep++) city.list.forEach(function (b) {
      var x = b.x - o + rep * city.len; if (x > W || x + b.w < 0) return;
      c.fillRect(x, base - b.h, b.w, b.h);
      if (windows) { c.fillStyle = 'rgba(255,224,102,.35)'; for (var wy = base - b.h + 10; wy < base - 10; wy += 18) for (var wx = x + 6; wx < x + b.w - 8; wx += 14) if ((wx * 7 + wy * 3 + b.win * 100) % 5 < 2) c.fillRect(wx, wy, 5, 7); c.fillStyle = col; }
    });
  }
})();