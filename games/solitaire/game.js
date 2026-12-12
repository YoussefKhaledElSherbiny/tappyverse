(function () {
  var W = 490, H = 760, CW = 62, CH = 86, G = 6, X0 = (W - 7 * CW - 6 * G) / 2, TOPY = 64, TY = 172;
  var RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var stock, waste, found, tab, drag, t0, autoT, moves, flyers, winAnim;
  function red(c) { return c.s === 1 || c.s === 2; }
  function deal() {
    var d = []; for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ s: s, r: r, up: false });
    for (var i = d.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = d[i]; d[i] = d[j]; d[j] = t; }
    tab = []; for (var c = 0; c < 7; c++) { tab.push([]); for (var k = 0; k <= c; k++) { var cd = d.pop(); cd.up = k === c; tab[c].push(cd); } }
    stock = d; waste = []; found = [[], [], [], []]; drag = null; autoT = 0; moves = 0; flyers = []; winAnim = 0;
  }
  function colX(i) { return X0 + i * (CW + G); }
  function offsets(pile) {
    var down = 0, upN = 0; pile.forEach(function (c) { if (c.up) upN++; else down++; });
    var fd = 10, fu = 26, need = down * fd + Math.max(0, upN - 1) * fu, room = H - TY - CH - 12;
    if (need > room) { var k = room / need; fd *= k; fu *= k; }
    var ys = [], y = TY; pile.forEach(function (c) { ys.push(y); y += c.up ? fu : fd; }); return ys;
  }
  function suitPath(c, s, x, y, r) {
    c.beginPath();
    if (s === 1) { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.1, x, y + r); }
    else if (s === 2) { c.moveTo(x, y - r); c.lineTo(x + r * 0.75, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.75, y); c.closePath(); }
    else if (s === 0) { c.moveTo(x, y - r); c.bezierCurveTo(x + r * 1.6, y + r * 0.1, x + r * 0.6, y + r * 1.1, x, y + r * 0.35); c.bezierCurveTo(x - r * 0.6, y + r * 1.1, x - r * 1.6, y + r * 0.1, x, y - r); c.moveTo(x, y + r * 0.2); c.lineTo(x + r * 0.35, y + r); c.lineTo(x - r * 0.35, y + r); c.closePath(); }
    else { c.arc(x, y - r * 0.45, r * 0.45, 0, 7); c.moveTo(x - r * 0.4, y + r * 0.15); c.arc(x - r * 0.48, y + r * 0.15, r * 0.45, 0, 7); c.moveTo(x + r * 0.9, y + r * 0.15); c.arc(x + r * 0.48, y + r * 0.15, r * 0.45, 0, 7); c.moveTo(x, y); c.lineTo(x + r * 0.3, y + r); c.lineTo(x - r * 0.3, y + r); c.closePath(); }
  }
  function drawCard(c, cd, x, y, hl) {
    TV.roundRect(c, x + 1.5, y + 2.5, CW, CH, 7); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
    TV.roundRect(c, x, y, CW, CH, 7);
    if (!cd.up) {
      c.fillStyle = '#2850ff'; c.fill(); c.strokeStyle = '#14181c'; c.lineWidth = 1.5; c.stroke();
      TV.roundRect(c, x + 5, y + 5, CW - 10, CH - 10, 4); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = 'rgba(200,245,66,.5)'; c.beginPath(); c.arc(x + CW / 2, y + CH / 2, 9, 0, 7); c.fill();
      return;
    }
    c.fillStyle = hl ? '#fff9d6' : '#fff'; c.fill(); c.strokeStyle = hl ? '#ffb000' : '#14181c'; c.lineWidth = hl ? 3 : 1.5; c.stroke();
    var col = red(cd) ? '#e03131' : '#14181c';
    c.fillStyle = col; c.font = '700 19px Fredoka, system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(RANKS[cd.r], x + 5, y + 4);
    suitPath(c, cd.s, x + CW - 13, y + 14, 7); c.fill();
    suitPath(c, cd.s, x + CW / 2, y + CH / 2 + 10, cd.r > 10 ? 13 : 16); c.fill();
    if (cd.r > 10) { c.font = '800 15px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(RANKS[cd.r], x + CW / 2, y + CH - 22); }
  }
  function canTab(cd, pile) { if (!pile.length) return cd.r === 13; var t = pile[pile.length - 1]; return t.up && red(t) !== red(cd) && t.r === cd.r + 1; }
  function canFound(cd, f) { if (!f.length) return cd.r === 1; var t = f[f.length - 1]; return t.s === cd.s && t.r + 1 === cd.r; }
  function source(from) { return from.t === 'w' ? waste : from.t === 'f' ? found[from.i] : tab[from.i]; }
  function doMove(g, from, cards, to) {
    var src = source(from); src.splice(src.length - cards.length, cards.length);
    var dst = to.t === 'f' ? found[to.i] : tab[to.i];
    cards.forEach(function (cd) { dst.push(cd); });
    moves++;
    var pts = 0;
    if (to.t === 'f') { pts += 10; TV.sfx.point(found[to.i].length); g.fx.burst(colX(3 + to.i) + CW / 2, TOPY + CH / 2, ['#ffe14a', '#fff'], 10, 160, { gravity: 0, life: 0.4 }); }
    else { TV.sfx.tap(); if (from.t === 'w') pts += 5; if (from.t === 'f') pts -= 15; }
    if (from.t === 't' && src.length && !src[src.length - 1].up) { src[src.length - 1].up = true; pts += 5; TV.sfx.tone(700, 0.06, 'triangle', 0.15); }
    if (pts) g.setScore(Math.max(0, g.score + pts));
    if (found.every(function (f) { return f.length === 13; })) {
      var secs = (g.time - t0) | 0, bonus = Math.max(0, 1500 - secs * 2) + Math.max(0, 500 - moves * 2);
      g.addScore(bonus); g.fx.text(W / 2, H / 2, 'YOU WIN! +' + bonus, '#ffe14a', 38); TV.sfx.power(); winAnim = 1;
      setTimeout(function () { g.over('You win!'); }, 2200);
    }
  }
  function autoTarget(cards, from) {
    var cd = cards[0];
    if (cards.length === 1) for (var f = 0; f < 4; f++) if (from.t !== 'f' && canFound(cd, found[f])) return { t: 'f', i: f };
    for (var i = 0; i < 7; i++) if (!(from.t === 't' && from.i === i) && tab[i].length && canTab(cd, tab[i])) return { t: 't', i: i };
    if (cd.r === 13 && !(from.t === 't' && tab[from.i].length === cards.length)) for (var j = 0; j < 7; j++) if (!tab[j].length) return { t: 't', i: j };
    return null;
  }
  function hit(x, y) {
    if (y >= TOPY && y <= TOPY + CH) {
      if (x >= colX(0) && x <= colX(0) + CW) return { t: 's' };
      if (x >= colX(1) && x <= colX(1) + CW + 20 && waste.length) return { t: 'w', idx: waste.length - 1 };
      for (var f = 0; f < 4; f++) if (x >= colX(3 + f) && x <= colX(3 + f) + CW && found[f].length) return { t: 'f', i: f, idx: found[f].length - 1 };
      return null;
    }
    for (var i = 0; i < 7; i++) {
      if (x < colX(i) || x > colX(i) + CW) continue;
      var ys = offsets(tab[i]);
      for (var k = tab[i].length - 1; k >= 0; k--) if (y >= ys[k] && y <= ys[k] + CH) return tab[i][k].up ? { t: 't', i: i, idx: k } : null;
    }
    return null;
  }
  function cardPos(from, idx) {
    if (from.t === 'w') return { x: colX(1) + Math.min(2, waste.length - 1) * 0 , y: TOPY };
    if (from.t === 'f') return { x: colX(3 + from.i), y: TOPY };
    return { x: colX(from.i), y: offsets(tab[from.i])[idx] };
  }
  function drawStock(g) {
    if (stock.length) { var cd = stock.pop(); cd.up = true; waste.push(cd); TV.sfx.tone(500, 0.04, 'sine', 0.12); }
    else if (waste.length) { stock = waste.reverse().map(function (cd) { cd.up = false; return cd; }); waste = []; g.setScore(Math.max(0, g.score - 20)); TV.sfx.tone(300, 0.1, 'sine', 0.15); }
  }
  TV.createGame({
    slug: 'solitaire', title: 'Solitaire', width: W, height: H,
    help: 'Classic Klondike, draw one.<br>Build down in alternating colors; move Aces to the top and build up by suit.<br>Tap a card to auto-move it, or drag it.',
    reset: function (g) { deal(); t0 = g.time; },
    onPress: function (g, x, y) {
      if (y < 44 && x > W - 120) { g.over('Game over'); return; }
      var h = hit(x, y); if (!h) return;
      if (h.t === 's') { drawStock(g); return; }
      var src = source(h), cards = src.slice(h.idx), p = cardPos(h, h.idx);
      drag = { from: { t: h.t, i: h.i }, cards: cards, ox: x - p.x, oy: y - p.y, x: x, y: y, sx: x, sy: y, moved: false };
    },
    onMove: function (g, x, y) { if (drag) { drag.x = x; drag.y = y; if (Math.abs(x - drag.sx) + Math.abs(y - drag.sy) > 8) drag.moved = true; } },
    onRelease: function (g, x, y) {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.moved) { var t = autoTarget(d.cards, d.from); if (t) doMove(g, d.from, d.cards, t); else TV.sfx.tone(180, 0.06, 'sine', 0.1); return; }
      var cx = d.x - d.ox + CW / 2, cy = d.y - d.oy + CH / 2, cd = d.cards[0];
      if (cy < TY - 10 && d.cards.length === 1) {
        for (var f = 0; f < 4; f++) if (Math.abs(cx - (colX(3 + f) + CW / 2)) < CW * 0.8 && canFound(cd, found[f]) && !(d.from.t === 'f' && d.from.i === f)) return doMove(g, d.from, d.cards, { t: 'f', i: f });
      }
      var best = -1, bd = 1e9;
      for (var i = 0; i < 7; i++) { var dx = Math.abs(cx - (colX(i) + CW / 2)); if (dx < bd) { bd = dx; best = i; } }
      if (bd < CW && !(d.from.t === 't' && d.from.i === best) && canTab(cd, tab[best])) return doMove(g, d.from, d.cards, { t: 't', i: best });
      TV.sfx.tone(180, 0.06, 'sine', 0.1);
    },
    update: function (g, dt) {
      // Auto-finish once everything is face up and the stock is empty.
      if (winAnim || drag || stock.length || waste.length || tab.some(function (p) { return p.some(function (c) { return !c.up; }); })) return;
      autoT -= dt; if (autoT > 0) return; autoT = 0.08;
      for (var i = 0; i < 7; i++) { var p = tab[i]; if (!p.length) continue; var cd = p[p.length - 1]; for (var f = 0; f < 4; f++) if (canFound(cd, found[f])) { doMove(g, { t: 't', i: i }, [cd], { t: 'f', i: f }); return; } }
    },
    idle: function (g, dt) { winAnim = Math.max(0, winAnim - dt * 0.4); },
    draw: function (g, c) {
      var bg = c.createRadialGradient(W / 2, H * 0.4, 50, W / 2, H / 2, H * 0.8); bg.addColorStop(0, '#1f8a55'); bg.addColorStop(1, '#0d4a2c');
      c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.textBaseline = 'middle'; c.font = '700 16px Fredoka, system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = 'rgba(255,255,255,.85)';
      var secs = g.state === 'play' ? (g.time - t0) | 0 : 0;
      c.fillText('Moves ' + moves + '  ·  ' + ((secs / 60) | 0) + ':' + ('0' + secs % 60).slice(-2), X0, 26);
      TV.roundRect(c, W - 116, 10, 104, 32, 10); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Give up', W - 64, 27);
      var slot = function (x, y, lbl) { TV.roundRect(c, x, y, CW, CH, 7); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2; c.stroke(); if (lbl) { c.fillStyle = 'rgba(255,255,255,.3)'; c.font = '700 22px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(lbl, x + CW / 2, y + CH / 2); } };
      slot(colX(0), TOPY, stock.length ? '' : '↻'); if (stock.length) drawCard(c, { up: false }, colX(0), TOPY);
      if (stock.length > 1) { c.fillStyle = '#fff'; c.font = '700 12px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(stock.length, colX(0) + CW / 2, TOPY + CH + 10); }
      slot(colX(1), TOPY);
      var dragging = function (cd) { return drag && drag.moved && drag.cards.indexOf(cd) >= 0; };
      for (var w = Math.max(0, waste.length - 2); w < waste.length; w++) if (!dragging(waste[w])) drawCard(c, waste[w], colX(1), TOPY);
      for (var f = 0; f < 4; f++) {
        slot(colX(3 + f), TOPY, 'A'); var fp = found[f];
        if (fp.length > 1 && dragging(fp[fp.length - 1])) drawCard(c, fp[fp.length - 2], colX(3 + f), TOPY);
        else if (fp.length && !dragging(fp[fp.length - 1])) drawCard(c, fp[fp.length - 1], colX(3 + f), TOPY);
        if (winAnim && fp.length) { c.save(); c.translate(colX(3 + f) + CW / 2, TOPY + CH / 2 + Math.sin(g.time * 8 + f) * 8 * winAnim); c.restore(); }
      }
      for (var i = 0; i < 7; i++) {
        slot(colX(i), TY); var ys = offsets(tab[i]);
        tab[i].forEach(function (cd, k) { if (!dragging(cd)) drawCard(c, cd, colX(i), ys[k]); });
      }
      if (drag && drag.moved) drag.cards.forEach(function (cd, k) { drawCard(c, cd, drag.x - drag.ox, drag.y - drag.oy + k * 26, true); });
    }
  });
})();
