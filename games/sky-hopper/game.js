(function () {
  var W = 400, H = 700, GROUND = 630;
  var bird, pipes, clouds, hills, speed, spawnT, groundX, nextGap, coinsCollected, medalsAt, wingTrailT;
  var SKY = [
    { top: '#4fc3ff', mid: '#b3ecff', bot: '#ffe8b3', sun: 'rgba(255,240,150,.9)', sunGlow: 'rgba(255,240,150,.25)' },
    { top: '#5a7ab8', mid: '#c98a6e', bot: '#ff9a5c', sun: 'rgba(255,160,90,.85)', sunGlow: 'rgba(255,120,60,.22)' },
    { top: '#1a2340', mid: '#2d3a5c', bot: '#4a3f6e', sun: 'rgba(255,220,120,.35)', sunGlow: 'rgba(200,180,255,.12)' }
  ];
  function lerpSky(c) {
    var seg = Math.floor(c / 15) % 3, u = (c % 15) / 15;
    var a = SKY[seg], b = SKY[(seg + 1) % 3];
    function mix(h1, h2) {
      function px(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
      var p1 = px(h1), p2 = px(h2);
      return '#' + [0, 1, 2].map(function (i) { return Math.round(TV.lerp(p1[i], p2[i], u)).toString(16).padStart(2, '0'); }).join('');
    }
    function mixRgba(r1, r2) {
      var m = r1.match(/[\d.]+/g), n = r2.match(/[\d.]+/g);
      return 'rgba(' + [0, 1, 2].map(function (i) { return Math.round(TV.lerp(+m[i], +n[i], u)); }).join(',') + ',' + TV.lerp(+m[3], +n[3], u) + ')';
    }
    return { top: mix(a.top, b.top), mid: mix(a.mid, b.mid), bot: mix(a.bot, b.bot), sun: mixRgba(a.sun, b.sun), sunGlow: mixRgba(a.sunGlow, b.sunGlow) };
  }
  function newPipe(g) {
    var gap = nextGap != null ? nextGap : Math.max(150, 200 - g.score * 2);
    nextGap = Math.max(140, 200 - g.score * 2 - TV.rand(-8, 8));
    var top = TV.rand(110, GROUND - gap - 90);
    var coin = Math.random() < 0.38 ? { y: top + gap / 2, taken: false } : null;
    pipes.push({ x: W + 40, top: top, gap: gap, w: 72, passed: false, hue: (g.score * 23) % 360, coin: coin, telegraphGap: gap });
  }
  function medalFlash(g, score) {
    if (score === 10) { g.fx.text(W / 2, 240, 'BRONZE', '#cd7f32', 42); TV.sfx.power(); g.flash = 0.2; }
    else if (score === 25) { g.fx.text(W / 2, 240, 'SILVER', '#c0c0c0', 42); TV.sfx.power(); g.flash = 0.25; }
    else if (score === 50) { g.fx.text(W / 2, 240, 'GOLD', '#ffd700', 46); TV.sfx.power(); g.flash = 0.35; }
  }
  TV.createGame({
    slug: 'sky-hopper', title: 'Sky Hopper', width: W, height: H,
    help: 'Tap, click or press Space to flap.<br>Slip through gaps — don\u2019t hit the ceiling!<br>Grab coins in pipe gaps for bonus points.',
    init: function () {
      clouds = []; for (var i = 0; i < 6; i++) clouds.push({ x: Math.random() * W, y: 40 + Math.random() * 260, s: 0.6 + Math.random() * 0.8 });
      hills = []; for (var j = 0; j < 8; j++) hills.push({ x: j * 90, r: 70 + Math.random() * 50 });
    },
    revive: function (g) { bird.y = 320; bird.vy = -480; bird.rot = 0; pipes = pipes.filter(function (p) { return p.x > bird.x + 240; }); spawnT = 0.9; },
    reset: function (g) {
      bird = { x: 120, y: 320, vy: 0, rot: 0, wing: 0 };
      pipes = []; speed = 170; spawnT = 0.6; groundX = 0; nextGap = null;
      coinsCollected = 0; medalsAt = {}; wingTrailT = 0;
      if (g.state === 'play') { bird.vy = -480; }
    },
    onPress: function (g) { flap(g); },
    onKey: function (g, k) { if (k === 'action' || k === 'up') flap(g); },
    update: function (g, dt) {
      speed = 170 + Math.min(120, g.score * 4);
      bird.vy += 1650 * dt; bird.vy = Math.min(bird.vy, 760);
      bird.y += bird.vy * dt;
      bird.rot = TV.clamp(bird.vy / 900, -0.5, 1.2);
      if (bird.y < 20) return die(g);
      spawnT -= dt;
      if (spawnT <= 0) { newPipe(g); spawnT = 245 / speed + 0.25; }
      for (var i = pipes.length - 1; i >= 0; i--) {
        var p = pipes[i]; p.x -= speed * dt;
        if (p.coin && !p.coin.taken) {
          var cy = p.coin.y, cx = p.x + p.w / 2;
          if (Math.hypot(bird.x - cx, bird.y - cy) < 22) {
            p.coin.taken = true; coinsCollected++;
            g.addScore(1); TV.sfx.coin();
            g.fx.burst(cx, cy, ['#ffe066', '#fff', '#ffd43b'], 14, 200, { gravity: 80, life: 0.45, size: 5 });
          }
        }
        if (!p.passed && p.x + p.w < bird.x) {
          p.passed = true; g.addScore(1); TV.sfx.point(g.score);
          g.fx.burst(bird.x, bird.y, ['#ffe066', '#fff', '#ff9f43'], 10, 180, { gravity: 0 });
          if (g.score % 10 === 0) { g.fx.text(W / 2, 200, g.score + '!', '#ffe066', 48); TV.sfx.power(); }
          [10, 25, 50].forEach(function (m) { if (g.score === m && !medalsAt[m]) { medalsAt[m] = true; medalFlash(g, m); } });
        }
        if (p.x < -100) pipes.splice(i, 1);
        var r = 15;
        if (bird.x + r > p.x && bird.x - r < p.x + p.w) {
          if (bird.y - r < p.top || bird.y + r > p.top + p.gap) return die(g);
        }
      }
      if (bird.y + 16 > GROUND) { bird.y = GROUND - 16; return die(g); }
      if (bird.vy < -80) {
        wingTrailT -= dt;
        if (wingTrailT <= 0) {
          wingTrailT = 0.04;
          g.fx.burst(bird.x - 14, bird.y + 4, ['#fff', '#ffe48a', '#ffcf33'], 3, 60, { gravity: 40, life: 0.35, size: 3 });
        }
      }
    },
    idle: function (g, dt) {
      if (g.state !== 'over') groundX = (groundX - (g.state === 'play' ? speed : 120) * dt) % 40;
      for (var i = 0; i < clouds.length; i++) { var c = clouds[i]; c.x -= 18 * c.s * dt; if (c.x < -120) { c.x = W + 60; c.y = 40 + Math.random() * 260; } }
      if (g.state === 'menu') { bird.y = 320 + Math.sin(g.time * 3) * 14; bird.rot = 0; }
      bird.wing += dt * (bird.vy < 0 ? 28 : 10);
      if (g.state === 'over' && bird.y < GROUND - 16) { bird.vy += 1650 * dt; bird.y = Math.min(GROUND - 16, bird.y + bird.vy * dt); bird.rot = Math.min(1.5, bird.rot + dt * 4); }
    },
    draw: function (g, c) {
      var pal = lerpSky(g.score);
      var sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, pal.top); sky.addColorStop(0.7, pal.mid); sky.addColorStop(1, pal.bot);
      c.fillStyle = sky; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = pal.sun; c.beginPath(); c.arc(320, 110, 46, 0, 7); c.fill();
      c.fillStyle = pal.sunGlow; c.beginPath(); c.arc(320, 110, 70, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)';
      clouds.forEach(function (cl) {
        c.beginPath(); var s = cl.s * 30;
        c.arc(cl.x, cl.y, s, 0, 7); c.arc(cl.x + s, cl.y - s * 0.5, s * 1.2, 0, 7); c.arc(cl.x + s * 2.2, cl.y, s * 0.9, 0, 7); c.fill();
      });
      var off = (g.time * 25) % 90;
      c.fillStyle = '#7bd389';
      hills.forEach(function (h) { c.beginPath(); c.arc(((h.x - off) % 720 + 720) % 720 - 60, GROUND + 20, h.r, Math.PI, 0); c.fill(); });
      c.fillStyle = '#5cbf6e';
      hills.forEach(function (h) { c.beginPath(); c.arc(((h.x * 1.3 - off * 1.6) % 720 + 720) % 720 - 40, GROUND + 30, h.r * 0.7, Math.PI, 0); c.fill(); });
      pipes.forEach(function (p) {
        var col = 'hsl(' + (120 + p.hue % 60) + ',65%,48%)', dark = 'hsl(' + (120 + p.hue % 60) + ',65%,34%)', light = 'hsl(' + (120 + p.hue % 60) + ',70%,65%)';
        [[0, p.top], [p.top + p.gap, GROUND - p.top - p.gap]].forEach(function (seg, k) {
          var y = seg[0], h = seg[1];
          var gr = c.createLinearGradient(p.x, 0, p.x + p.w, 0);
          gr.addColorStop(0, dark); gr.addColorStop(0.3, light); gr.addColorStop(1, col);
          c.fillStyle = gr; c.fillRect(p.x, y, p.w, h);
          var capY = k === 0 ? y + h - 28 : y;
          TV.roundRect(c, p.x - 6, capY, p.w + 12, 28, 6); c.fill();
          c.strokeStyle = dark; c.lineWidth = 3; c.stroke();
        });
        if (p.x > W - 30 && p.x < W + 80 && nextGap != null) {
          c.globalAlpha = 0.45; c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([4, 4]);
          var gy = p.top + p.gap / 2, gh = Math.min(nextGap, 220) * 0.35;
          c.strokeRect(W + 52, gy - gh / 2, 14, gh);
          c.setLineDash([]); c.globalAlpha = 1;
        }
        if (p.coin && !p.coin.taken) {
          var cx = p.x + p.w / 2, cy = p.coin.y, sw = 10 + Math.sin(g.time * 8 + p.x) * 2;
          c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(cx, cy, sw, 11, 0, 0, 7); c.fill();
          c.strokeStyle = '#e8a200'; c.lineWidth = 2; c.stroke();
        }
      });
      c.fillStyle = '#e8c27a'; c.fillRect(0, GROUND, W, H - GROUND);
      c.fillStyle = '#6cc04a'; c.fillRect(0, GROUND, W, 16);
      c.fillStyle = '#58a83a';
      for (var x = groundX; x < W; x += 40) { c.beginPath(); c.moveTo(x, GROUND + 16); c.lineTo(x + 20, GROUND + 16); c.lineTo(x + 10, GROUND + 26); c.fill(); }
      c.save(); c.translate(bird.x, bird.y); c.rotate(bird.rot);
      c.fillStyle = '#ffcf33'; c.beginPath(); c.ellipse(0, 0, 20, 17, 0, 0, 7); c.fill();
      c.fillStyle = '#ffe48a'; c.beginPath(); c.ellipse(2, 6, 12, 8, 0, 0, 7); c.fill();
      c.fillStyle = '#ff8c1a'; c.beginPath(); c.moveTo(16, -2); c.lineTo(30, 3); c.lineTo(16, 8); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(8, -6, 7, 0, 7); c.fill();
      c.fillStyle = '#222'; c.beginPath(); c.arc(10, -6, 3.5, 0, 7); c.fill();
      c.fillStyle = '#ffb000'; c.beginPath(); c.ellipse(-6, 2 + Math.sin(bird.wing) * 5, 11, 6, -0.3, 0, 7); c.fill();
      c.restore();
      if (g.state === 'play') {
        c.font = '800 64px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeText(g.score, W / 2, 90);
        c.fillStyle = '#fff'; c.fillText(g.score, W / 2, 90);
        if (coinsCollected > 0) {
          c.font = '700 18px Fredoka, system-ui, sans-serif'; c.fillStyle = '#ffd43b'; c.fillText('\u25CE ' + coinsCollected, W / 2, 130);
        }
      }
    }
  });
  TV.debug = function () { return { bird: bird, pipes: pipes, coinsCollected: coinsCollected }; };
  function flap(g) {
    bird.vy = -480; TV.sfx.flap();
    g.fx.burst(bird.x - 12, bird.y + 6, ['#fff', '#ffe48a'], 5, 90, { gravity: 200, life: 0.4, size: 4 });
    wingTrailT = 0;
  }
  function die(g) {
    TV.sfx.crash();
    g.fx.burst(bird.x, bird.y, ['#ffcf33', '#ff8c1a', '#fff'], 30, 320, { shape: 'square', size: 6 });
    g.over();
  }
})();