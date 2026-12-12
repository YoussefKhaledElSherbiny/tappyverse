(function () {
  var W = 420, H = 720, TW = 52, TH = 58, BX = 28, BY = 78, SLOTS = 7, TRAY_Y = 588, SLOT = 52;
  var ICONS = ['🍎', '🍋', '🍇', '🍓', '🥝', '🍑', '🍒', '🌸', '⭐', '🍄', '🐟', '🎈', '💎', '🌙', '🍩', '🧁'];
  var TINT = ['#ffe3e0', '#fff6c9', '#efe2ff', '#ffe0ea', '#e4f8d6', '#ffe9d6', '#ffdada', '#ffe6f3', '#fff3c4', '#f3e6dc', '#dff1ff', '#ffe0e0', '#dcf4ff', '#e9e6ff', '#ffe6d9', '#fde7f6'];
  var F = 'Fredoka, system-ui, sans-serif';
  var tiles, tray, level, combo, comboT, undos, shuffles, history, busy, trayX, btns;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function build() {
    var layers = Math.min(2 + level, 6), types = Math.min(5 + level * 2, ICONS.length), cells = [];
    for (var z = 0; z < layers; z++) {
      var odd = z % 2, cols = odd ? 6 : 7, rows = odd ? 7 : 8, p = 0.78 - z * 0.08;
      for (var r = 0; r < rows; r++) for (var c = 0; c < Math.ceil(cols / 2); c++) {
        if (Math.random() < p) {
          var mk = function (cc) { return { x: BX + cc * TW + (odd ? TW / 2 : 0), y: BY + r * TH + (odd ? TH / 2 : 0), z: z }; };
          cells.push(mk(c)); var m = cols - 1 - c; if (m !== c) cells.push(mk(m));
        }
      }
    }
    var cap = Math.min(cells.length, 30 + level * 15); cap -= cap % 3;
    cells.sort(function (a, b) { return a.z - b.z; });
    while (cells.length > cap) cells.splice(cells.length - 1 - ((Math.random() * Math.min(10, cells.length)) | 0), 1);
    var ids = []; for (var i = 0; i < cells.length / 3; i++) { var t = i % types; ids.push(t, t, t); }
    shuffle(ids);
    tiles = cells.map(function (cl, n) { return { x: cl.x, y: cl.y, z: cl.z, t: ids[n], alive: true, ax: cl.x, ay: cl.y, pop: 0 }; });
    tray = []; history = []; undos = 2; shuffles = 1; busy = 0; combo = 0; comboT = 0;
  }
  function blocked(t) {
    for (var i = 0; i < tiles.length; i++) { var u = tiles[i]; if (u.alive && u.z > t.z && Math.abs(u.x - t.x) < TW - 2 && Math.abs(u.y - t.y) < TH - 2) return true; }
    return false;
  }
  function layoutTray() { trayX = (W - SLOTS * SLOT) / 2; tray.forEach(function (t, i) { t.tx = trayX + i * SLOT + 1; t.ty = TRAY_Y + 6; }); }
  function pick(g, t) {
    t.alive = false; t.inTray = true;
    var at = tray.length; for (var i = tray.length - 1; i >= 0; i--) if (tray[i].t === t.t) { at = i + 1; break; }
    tray.splice(at, 0, t); history.push(t); layoutTray();
    TV.sfx.tone(560 + tray.length * 30, 0.06, 'triangle', 0.18);
    var same = tray.filter(function (x) { return x.t === t.t; });
    if (same.length >= 3) {
      busy = 0.32;
      setTimeout(function () {
        if (g.state !== 'play') return;
        var gone = 0; tray = tray.filter(function (x) { if (x.t === t.t && gone < 3) { gone++; return false; } return true; });
        history = history.filter(function (x) { return tray.indexOf(x) >= 0 || x.alive; });
        layoutTray(); combo = comboT > 0 ? combo + 1 : 1; comboT = 3;
        var pts = 30 * combo; g.addScore(pts); TV.sfx.coin(); if (combo > 1) TV.sfx.merge(combo);
        var cx = t.tx + SLOT / 2; g.fx.burst(cx, TRAY_Y + 30, ['#ffe14a', '#fff', '#c6ff3d'], 18, 220, { gravity: 200, life: 0.6 });
        g.fx.text(cx, TRAY_Y - 14, combo > 1 ? 'Combo x' + combo + ' +' + pts : '+' + pts, '#ffe14a', 24);
        if (!tiles.some(function (x) { return x.alive; }) && !tray.length) {
          var bonus = 150 + level * 100; g.addScore(bonus); TV.sfx.power(); g.flash = 0.3;
          g.fx.text(W / 2, H / 2 - 40, 'LEVEL ' + (level + 1) + ' CLEAR!', '#c6ff3d', 34); g.fx.text(W / 2, H / 2, '+' + bonus, '#ffe14a', 28);
          busy = 1.6; level++;
          setTimeout(function () { if (g.state === 'play') { g.adBreak('level'); build(); } }, 1600);
        }
      }, 320);
    } else if (tray.length >= SLOTS) { busy = 1; setTimeout(function () { g.over('Tray full!'); }, 450); }
  }
  function useUndo(g) {
    if (!undos || !history.length || busy > 0) return;
    var t = history.pop(); var i = tray.indexOf(t); if (i < 0) return;
    tray.splice(i, 1); t.alive = true; t.inTray = false; undos--; layoutTray(); TV.sfx.tone(400, 0.1, 'sine', 0.2, 250);
  }
  function useShuffle(g) {
    if (!shuffles || busy > 0) return;
    var live = tiles.filter(function (t) { return t.alive; }), ts = shuffle(live.map(function (t) { return t.t; }));
    live.forEach(function (t, i) { t.t = ts[i]; t.pop = 1; }); shuffles--; TV.sfx.power();
  }
  TV.createGame({
    slug: 'tile-match', title: 'Tile Match', width: W, height: H,
    help: 'Tap tiles to move them into the tray.<br>Match <b>3 of a kind</b> to clear them.<br>Don’t let the tray fill up!',
    revive: function (g) {
      var back = tray.splice(Math.max(0, tray.length - 3), 3);
      back.forEach(function (t) { t.alive = true; t.inTray = false; t.ax = t.x; t.ay = t.y; });
      history = []; busy = 0; layoutTray(); undos++;
    },
    reset: function () { level = 0; build(); layoutTray(); },
    onPress: function (g, x, y) {
      for (var b = 0; b < btns.length; b++) { var bt = btns[b]; if (x >= bt.x && x <= bt.x + bt.w && y >= bt.y && y <= bt.y + bt.h) { bt.fn(g); return; } }
      if (busy > 0 || tray.length >= SLOTS) return;
      var hit = null;
      for (var i = 0; i < tiles.length; i++) { var t = tiles[i]; if (t.alive && x >= t.x && x <= t.x + TW && y >= t.y && y <= t.y + TH && (!hit || t.z > hit.z)) hit = t; }
      if (!hit) return;
      if (blocked(hit)) { hit.pop = 0.6; TV.sfx.hit(); return; }
      pick(g, hit);
    },
    update: function (g, dt) { busy = Math.max(0, busy - dt); comboT = Math.max(0, comboT - dt); if (comboT === 0) combo = 0; },
    idle: function (g, dt) {
      if (!tiles) return;
      tiles.forEach(function (t) {
        var tx = t.inTray ? t.tx : t.x, ty = t.inTray ? t.ty : t.y, k = Math.min(1, dt * 14);
        t.ax += (tx - t.ax) * k; t.ay += (ty - t.ay) * k; t.pop = Math.max(0, t.pop - dt * 3);
      });
    },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2b6e5a'); bg.addColorStop(1, '#123a33'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.fillStyle = 'rgba(255,255,255,.05)'; for (var s = 0; s < 8; s++) { c.beginPath(); c.arc((s * 131) % W, (s * 197) % H, 24 + s * 7, 0, 7); c.fill(); }
      c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 20px ' + F; c.fillStyle = '#fff'; c.fillText('Level ' + (level + 1), 18, 36);
      var left = tiles.filter(function (t) { return t.alive; }).length; c.textAlign = 'right'; c.font = '600 15px ' + F; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(left + ' tiles left', W - 18, 36);
      var order = tiles.filter(function (t) { return t.alive || t.inTray; }).sort(function (a, b) { return (a.inTray - b.inTray) || (a.z - b.z) || (a.y - b.y); });
      // tray
      TV.roundRect(c, trayX - 8, TRAY_Y - 4, SLOTS * SLOT + 16, TH + 18, 16); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
      c.strokeStyle = tray.length >= SLOTS - 1 ? '#ff5a4e' : 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke();
      for (var i = 0; i < SLOTS; i++) { TV.roundRect(c, trayX + i * SLOT + 3, TRAY_Y + 8, SLOT - 6, TH - 4, 8); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); }
      order.forEach(function (t) {
        var bl = !t.inTray && blocked(t), sz = t.inTray ? 0.88 : 1, w = (TW - 3) * sz, h = (TH - 4) * sz, x = t.ax + (TW - w) / 2 - (t.inTray ? 2 : 0), y = t.ay + (t.pop ? Math.sin(t.pop * 20) * 3 : 0);
        TV.roundRect(c, x, y + 6, w, h, 9); c.fillStyle = '#7a5b3a'; c.fill();
        TV.roundRect(c, x, y, w, h, 9); c.fillStyle = TINT[t.t]; c.fill(); c.strokeStyle = '#5a4128'; c.lineWidth = 1.5; c.stroke();
        c.textAlign = 'center'; c.font = Math.round(28 * sz) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.fillStyle = '#000';
        c.fillText(ICONS[t.t], x + w / 2, y + h / 2 + 2);
        if (bl) { TV.roundRect(c, x, y, w, h, 9); c.fillStyle = 'rgba(10,30,25,.55)'; c.fill(); }
      });
      // boosters
      btns = [{ x: 60, y: 668, w: 140, h: 40, label: '↶ Undo', n: undos, fn: useUndo }, { x: 220, y: 668, w: 140, h: 40, label: '⇄ Shuffle', n: shuffles, fn: useShuffle }];
      btns.forEach(function (b) {
        TV.roundRect(c, b.x, b.y, b.w, b.h, 20); c.fillStyle = b.n ? '#ffc93d' : 'rgba(255,255,255,.12)'; c.fill();
        c.textAlign = 'center'; c.font = '700 17px ' + F; c.fillStyle = b.n ? '#3a2500' : 'rgba(255,255,255,.4)'; c.fillText(b.label + ' (' + b.n + ')', b.x + b.w / 2, b.y + b.h / 2 + 1);
      });
    }
  });
})();
