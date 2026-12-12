(function () {
  var W = 400, H = 700, BH = 32, D = 18, BASEY = 520;
  var stack, cur, debris, camY, camT, dirn, spd, combo, hue0, milestoneDone;
  function col(i, l) { return 'hsl(' + ((hue0 + i * 9) % 360) + ',75%,' + (l || 60) + '%)'; }
  function spawn() {
    var top = stack[stack.length - 1], fromLeft = stack.length % 2 === 0;
    cur = { baseX: fromLeft ? -top.w : W, x: fromLeft ? -top.w : W, w: top.w, i: stack.length };
    dirn = fromLeft ? 1 : -1; spd = Math.min(420, 170 + stack.length * 7);
  }
  function drawBlock(c, x, y, w, i, alpha) {
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    c.fillStyle = col(i, 52); c.fillRect(x, y, w, BH);
    c.fillStyle = col(i, 68); c.beginPath(); c.moveTo(x, y); c.lineTo(x + D, y - D); c.lineTo(x + w + D, y - D); c.lineTo(x + w, y); c.closePath(); c.fill();
    c.fillStyle = col(i, 40); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + D, y - D); c.lineTo(x + w + D, y + BH - D); c.lineTo(x + w, y + BH); c.closePath(); c.fill();
    c.globalAlpha = 1;
  }
  function rainbowBurst(g, x, y) {
    for (var k = 0; k < 12; k++) {
      var hue = (hue0 + k * 30) % 360;
      g.fx.burst(x, y, ['hsl(' + hue + ',90%,65%)', '#fff'], 6, 200 + k * 15, { gravity: 0, life: 0.55, size: 5 });
    }
  }
  function place(g) {
    var top = stack[stack.length - 1], diff = cur.x - top.x;
    var y = BASEY - stack.length * BH;
    if (Math.abs(diff) < 6) {
      cur.x = top.x; combo++;
      TV.sfx.tone(523 * Math.pow(2, Math.min(combo, 12) / 12), 0.2, 'triangle', 0.3);
      g.fx.burst(cur.x + cur.w / 2, y + camY, ['#fff', col(cur.i, 75)], 18, 220, { gravity: 0, life: 0.5 });
      g.fx.text(W / 2, y + camY - 60, combo > 1 ? 'PERFECT x' + combo : 'PERFECT!', '#fff', 30);
      if (combo >= 5) rainbowBurst(g, cur.x + cur.w / 2, y + camY);
      if (combo >= 3) cur.w = Math.min(220, cur.w + 10);
      g.addScore(combo > 1 ? 2 : 1); g.flash = 0.15;
    } else {
      var overlap = cur.w - Math.abs(diff);
      if (overlap <= 0) {
        debris.push({ x: cur.x, y: y, w: cur.w, i: cur.i, vy: 0, vx: dirn * 60, rot: 0, vr: dirn * 2 });
        cur = null; TV.sfx.crash(); g.shake(12); return g.over();
      }
      combo = 0;
      var cutX = diff > 0 ? top.x + top.w : cur.x, cutW = Math.abs(diff);
      debris.push({ x: cutX, y: y, w: cutW, i: cur.i, vy: 0, vx: (diff > 0 ? 1 : -1) * 80, rot: 0, vr: (diff > 0 ? 1 : -1) * 3 });
      if (diff > 0) { cur.w = overlap; } else { cur.x = top.x; cur.w = overlap; }
      TV.sfx.tone(300, 0.1, 'square', 0.2, 200); g.shake(4); g.addScore(1);
    }
    stack.push({ x: cur.x, w: cur.w, i: cur.i, land: 1 });
    var floor = stack.length - 1;
    if (floor > 0 && floor % 10 === 0 && milestoneDone !== floor) {
      milestoneDone = floor;
      g.flash = 0.35; TV.sfx.power();
      g.fx.text(W / 2, 180, 'FLOOR ' + floor, '#ffe14a', 40);
      var newTop = stack[stack.length - 1];
      newTop.w = Math.min(220, newTop.w + 6);
      cur.w = newTop.w;
    }
    if (g.score && g.score % 10 === 0) TV.sfx.power();
    camT = Math.max(0, stack.length * BH - 220);
    spawn();
  }
  TV.debug = function () { return { cur: cur, stack: stack }; };
  TV.createGame({
    slug: 'stack-tower', title: 'Stack Tower', width: W, height: H,
    help: 'Tap or press Space to drop the block.<br>Perfect stacks keep width — ghost shows the landing spot.<br>Every 10 floors: bonus width. High towers sway!',
    revive: function (g) { debris = []; spawn(); },
    reset: function (g) {
      hue0 = TV.randInt(0, 359);
      stack = [{ x: 110, w: 180, i: 0, land: 0 }]; debris = []; camY = 0; camT = 0; combo = 0; milestoneDone = 0;
      spawn();
      if (g.state !== 'play' && cur) { cur.baseX = cur.x = stack[0].x; }
    },
    onPress: function (g) { if (cur) place(g); },
    onKey: function (g, k) { if (k === 'action' && cur) place(g); },
    update: function (g, dt) {
      if (cur) {
        cur.baseX += dirn * spd * dt;
        if (cur.baseX > W - cur.w + 40 && dirn > 0) dirn = -1;
        if (cur.baseX < -40 && dirn < 0) dirn = 1;
        var sway = stack.length >= 15 ? Math.sin(g.time * 3.8) * Math.min(22, (stack.length - 14) * 1.4) : 0;
        cur.x = cur.baseX + sway;
      }
    },
    idle: function (g, dt) {
      camY += (camT - camY) * Math.min(1, dt * 5);
      stack.forEach(function (s) { s.land = Math.max(0, (s.land || 0) - dt * 4); });
      for (var i = debris.length - 1; i >= 0; i--) { var d = debris[i]; d.vy += 1400 * dt; d.y += d.vy * dt; d.x += d.vx * dt; d.rot += d.vr * dt; if (d.y + camY > H + 200) debris.splice(i, 1); }
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#14181c'); bg.addColorStop(0.45, '#2a323c'); bg.addColorStop(1, '#ff6b52');
      c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,225,74,.06)';
      for (var s = 0; s < 5; s++) { c.beginPath(); c.arc((s * 83 + 40) % W, ((s * 157 + camY * 0.3) % (H + 100)) - 50, 24 + s * 6, 0, 7); c.fill(); }
      for (var q = 0; q < 32; q++) {
        var qx = (q * 71.7) % W, qy = ((q * 131.3 + camY * 0.12) % (H + 20) + H + 20) % (H + 20);
        c.globalAlpha = 0.2 + 0.45 * Math.abs(Math.sin(g.time * 1.4 + q)); c.fillStyle = q % 3 ? '#f7faf8' : '#ffe14a';
        c.beginPath(); c.arc(qx, qy, 0.8 + (q % 3) * 0.7, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      c.save(); c.translate(0, camY);
      c.fillStyle = col(0, 45); c.fillRect(110, BASEY + BH, 180, 600);
      c.fillStyle = col(0, 33); c.beginPath(); c.moveTo(290, BASEY + BH); c.lineTo(290 + D, BASEY + BH - D); c.lineTo(290 + D, BASEY + 700); c.lineTo(290, BASEY + 700); c.fill();
      c.fillStyle = 'rgba(255,255,255,.07)'; for (var st = 0; st < 12; st++) c.fillRect(110, BASEY + BH + 14 + st * 40, 180, 3);
      stack.forEach(function (b, idx) {
        var y = BASEY - idx * BH;
        if (y + camY > H + 60 || y + camY < -80) return;
        drawBlock(c, b.x, y - (b.land || 0) * 6, b.w, b.i);
      });
      var dropY = BASEY - stack.length * BH;
      if (cur && g.state !== 'over') {
        drawBlock(c, cur.x, dropY, cur.w, cur.i, 0.32);
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
        c.strokeRect(cur.x, dropY, cur.w, BH);
        drawBlock(c, cur.x, dropY, cur.w, cur.i);
      }
      debris.forEach(function (d) { c.save(); c.translate(d.x + d.w / 2, d.y + BH / 2); c.rotate(d.rot); drawBlock(c, -d.w / 2, -BH / 2, d.w, d.i, 0.9); c.restore(); });
      c.restore();
      if (g.state === 'play') {
        c.font = '800 72px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText(g.score, W / 2, 110);
      }
    }
  });
})();