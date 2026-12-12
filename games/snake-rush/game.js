(function () {
  var N = 20, CS = 22, W = 440, H = 440;
  var body, prev, dir, queue, acc, stepT, baseStepT, food, gold, grow, eaten, dead;
  var foodCycle, slowMoT, milestoneFlash, milestoneText, hitMilestones;

  function free() {
    while (true) {
      var x = TV.randInt(0, N - 1), y = TV.randInt(0, N - 1), ok = true;
      for (var i = 0; i < body.length; i++) if (body[i].x === x && body[i].y === y) { ok = false; break; }
      if (food && food.x === x && food.y === y) ok = false;
      if (gold && gold.x === x && gold.y === y) ok = false;
      if (ok) return { x: x, y: y };
    }
  }

  function spawnFood() {
    var type = foodCycle % 2 === 0 ? 'apple' : 'blueberry';
    foodCycle++;
    var p = free();
    p.type = type;
    return p;
  }

  function turn(d) {
    var last = queue.length ? queue[queue.length - 1] : dir;
    var opp = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (d === last || d === opp[last] || queue.length > 2) return;
    queue.push(d);
  }

  function checkMilestone(g, len) {
    var marks = [10, 20, 30];
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      if (len >= m && !hitMilestones[m]) {
        hitMilestones[m] = true;
        milestoneText = len + ' SEGMENTS!';
        milestoneFlash = 1.8;
        slowMoT = 2;
        TV.sfx.power();
        g.fx.text(W / 2, H / 2, milestoneText, '#ffd43b', 42);
        g.shake(5);
      }
    }
  }

  TV.createGame({
    slug: 'snake-rush', title: 'Snake Rush', width: W, height: H,
    help: 'Swipe or arrow keys to steer.<br>Eat <b>apples</b> (+1 length) and <b>blueberries</b> (+2 score, no grow). <b>Golden stars</b> appear every 5 apples — grab them before they vanish!<br>Hit length milestones at 10, 20, and 30 for a power moment.',
    revive: function (g) { var len = body.length; body = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]; prev = body.map(function (s) { return { x: s.x, y: s.y }; }); grow = Math.min(len - 3, 14); dir = 'right'; queue = []; acc = 0; dead = false; while (body.some(function (s) { return s.x === food.x && s.y === food.y; })) food = spawnFood(); },
    reset: function (g) {
      body = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      prev = body.map(function (s) { return { x: s.x, y: s.y }; });
      dir = 'right'; queue = []; acc = 0; baseStepT = 0.14; stepT = 0.14;
      foodCycle = 0; food = spawnFood(); gold = null; grow = 0; eaten = 0; dead = false;
      slowMoT = 0; milestoneFlash = 0; milestoneText = '';
      hitMilestones = { 10: false, 20: false, 30: false };
    },
    onSwipe: function (g, d) { turn(d); },
    onKey: function (g, k) { if (k !== 'action') turn(k); },
    update: function (g, dt) {
      if (slowMoT > 0) slowMoT -= dt;
      if (milestoneFlash > 0) milestoneFlash -= dt;
      var effStep = slowMoT > 0 ? stepT * 1.4 : stepT;
      acc += dt;
      if (gold) { gold.t -= dt; if (gold.t <= 0) gold = null; }
      while (acc >= effStep) {
        acc -= effStep;
        if (queue.length) dir = queue.shift();
        prev = body.map(function (s) { return { x: s.x, y: s.y }; });
        var h = body[0], nx = h.x + (dir === 'right') - (dir === 'left'), ny = h.y + (dir === 'down') - (dir === 'up');
        var hitSelf = body.some(function (s, i) { return i < body.length - (grow ? 0 : 1) && s.x === nx && s.y === ny; });
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || hitSelf) {
          dead = true; TV.sfx.crash();
          body.forEach(function (s, i) { g.fx.burst(s.x * CS + CS / 2, s.y * CS + CS / 2, ['#51cf66', '#8ce99a', '#fff'], 3, 200, { shape: 'square', size: 6 }); });
          acc = 0; return g.over();
        }
        body.unshift({ x: nx, y: ny });
        if (grow > 0) { grow--; var tl = prev[prev.length - 1]; prev.push({ x: tl.x, y: tl.y }); } else body.pop();

        if (nx === food.x && ny === food.y) {
          var ft = food.type;
          if (ft === 'apple') { grow += 1; eaten++; g.addScore(1); TV.sfx.point(eaten); }
          else { g.addScore(2); TV.sfx.point(2); }
          var burstCol = ft === 'apple' ? ['#ff4d6d', '#ffd43b', '#fff'] : ['#4f8bff', '#a5d8ff', '#fff'];
          g.fx.burst(nx * CS + CS / 2, ny * CS + CS / 2, burstCol, 14, 200, { gravity: 0, life: 0.5 });
          if (ft === 'blueberry') g.fx.text(nx * CS + CS / 2, ny * CS - 8, '+2', '#4f8bff', 24);
          food = spawnFood();
          stepT = Math.max(0.065, baseStepT - eaten * 0.003);
          if (!gold && eaten > 0 && eaten % 5 === 0) { gold = free(); gold.t = 6; }
          checkMilestone(g, body.length);
        }
        if (gold && nx === gold.x && ny === gold.y) {
          grow += 2; g.addScore(5); TV.sfx.power(); g.shake(6);
          g.fx.burst(nx * CS + CS / 2, ny * CS + CS / 2, ['#ffd43b', '#fff'], 24, 260, { gravity: 0 });
          g.fx.text(nx * CS + CS / 2, ny * CS - 10, '+5', '#ffd43b', 28); gold = null;
          checkMilestone(g, body.length);
        }
      }
    },
    draw: function (g, c) {
      var bgG = c.createLinearGradient(0, 0, g.W, g.H); bgG.addColorStop(0, '#23694a'); bgG.addColorStop(1, '#123d2b'); c.fillStyle = bgG; c.fillRect(0, 0, g.W, g.H);
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { if ((x + y) % 2) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x * CS, y * CS, CS, CS); } }

      if (!dead && body.length) {
        var hd0 = body[0];
        var pulseEdge = 0.35 + 0.35 * Math.sin(g.time * 10);
        c.save();
        c.strokeStyle = 'rgba(255,77,109,' + pulseEdge + ')';
        c.lineWidth = 4;
        if (hd0.x === 0) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, H); c.stroke(); }
        if (hd0.x === N - 1) { c.beginPath(); c.moveTo(W, 0); c.lineTo(W, H); c.stroke(); }
        if (hd0.y === 0) { c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.stroke(); }
        if (hd0.y === N - 1) { c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.stroke(); }
        c.restore();
      }

      var pulse = 1 + Math.sin(g.time * 8) * 0.08;
      c.save(); c.translate(food.x * CS + CS / 2, food.y * CS + CS / 2); c.scale(pulse, pulse);
      if (food.type === 'blueberry') {
        c.fillStyle = '#4f8bff'; c.shadowColor = '#4f8bff'; c.shadowBlur = 12;
        c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#7cb8ff'; c.beginPath(); c.arc(-2, -2, 2.5, 0, 7); c.fill();
        c.fillStyle = '#2850ff'; c.beginPath(); c.arc(2, 1, 2, 0, 7); c.fill();
      } else {
        c.fillStyle = '#ff4d6d'; c.shadowColor = '#ff4d6d'; c.shadowBlur = 12; c.beginPath(); c.arc(0, 2, 9, 0, 7); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#ffffff88'; c.beginPath(); c.arc(-3, -1, 3, 0, 7); c.fill();
        c.fillStyle = '#51cf66'; c.beginPath(); c.ellipse(4, -8, 5, 2.5, -0.6, 0, 7); c.fill();
      }
      c.restore();

      if (gold) {
        c.save(); c.translate(gold.x * CS + CS / 2, gold.y * CS + CS / 2); c.rotate(g.time * 2); c.globalAlpha = gold.t < 2 ? 0.5 + 0.5 * Math.sin(g.time * 20) : 1;
        c.fillStyle = '#ffd43b'; c.shadowColor = '#ffd43b'; c.shadowBlur = 16; c.beginPath();
        for (var k = 0; k < 10; k++) { var a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 5 : 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore();
      }

      if (milestoneFlash > 0) {
        c.save(); c.globalAlpha = Math.min(1, milestoneFlash) * 0.85;
        c.font = '800 28px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd43b';
        c.strokeStyle = '#123d2b'; c.lineWidth = 4;
        c.strokeText(milestoneText, W / 2, 28); c.fillText(milestoneText, W / 2, 28);
        c.restore();
      }

      if (dead) return;
      var t = g.state === 'play' ? Math.min(1, acc / (slowMoT > 0 ? stepT * 1.4 : stepT)) : 1;
      var pts = body.map(function (s, i) { var p = prev[i] || s; return { x: (p.x + (s.x - p.x) * t) * CS + CS / 2, y: (p.y + (s.y - p.y) * t) * CS + CS / 2 }; });
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.save(); c.shadowColor = 'rgba(120,255,140,.65)'; c.shadowBlur = 18; c.strokeStyle = 'rgba(80,200,110,.35)'; c.lineWidth = CS - 2;
      c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.stroke(); c.restore();
      for (var i = pts.length - 1; i > 0; i--) {
        var k2 = i / pts.length;
        c.strokeStyle = 'hsl(' + (130 - k2 * 40) + ',65%,' + (55 - k2 * 15) + '%)'; c.lineWidth = CS - 4 - k2 * 6;
        c.beginPath(); c.moveTo(pts[i].x, pts[i].y); c.lineTo(pts[i - 1].x, pts[i - 1].y); c.stroke();
      }
      var hd = pts[0];
      var hg = c.createRadialGradient(hd.x - 4, hd.y - 4, 2, hd.x, hd.y, CS / 2); hg.addColorStop(0, '#c0f5a0'); hg.addColorStop(1, '#45c764');
      c.fillStyle = hg; c.beginPath(); c.arc(hd.x, hd.y, CS / 2, 0, 7); c.fill();
      var ex = (dir === 'right') - (dir === 'left'), ey = (dir === 'down') - (dir === 'up');
      [-1, 1].forEach(function (s) {
        var px = hd.x + ex * 4 + -ey * s * 5, py = hd.y + ey * 4 + ex * s * 5;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill();
        c.fillStyle = '#111'; c.beginPath(); c.arc(px + ex * 1.5, py + ey * 1.5, 2, 0, 7); c.fill();
      });
    }
  });
})();