/* Klondike Solitaire: draw 1 or 3, drag or tap, undo, hints, auto-finish, numbered deals, resume. */
(function () {
  'use strict';
  var C = TV.cards, T = TV.T, AR = document.documentElement.lang === 'ar';
  var drawN = TV.store.get('kl_draw', 1);
  var st, hist = [], t, s, L = {}, busy = false;
  var deck = C.deck(1);

  s = TV.shell({
    slug: 'solitaire', title: 'Solitaire', cls: 'felt', stats: ['time', 'moves', 'score'], hints: 3, label: true,
    statKey: function () { return 'd' + drawN; },
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: function () { s.newGame(); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { s.useHint(hint); } },
      { id: 'opt', icon: 'settings', label: AR ? 'سحب ' + drawN : 'Draw ' + drawN, title: AR ? 'طريقة السحب' : 'Draw mode', onClick: options }
    ],
    onNew: function (seed) { deal(seed); }, onUndo: undo, onResize: layout, onSave: save,
    onKey: function (k) { if (k === ' ' || k === 'd' || k === 'D') { draw(); return true; } return false; }
  });
  s.syncHint();
  t = C.table(s.board, { pick: pick, tap: tap, drop: drop, slotTap: function (id) { if (id === 'stock') draw(); } });
  t.make(deck);

  function options() {
    s.dismissable = true;
    s.modal({
      title: AR ? 'طريقة السحب' : 'Draw mode', body: '<p>' + (AR ? 'سحب ورقة واحدة أسهل. سحب ثلاث أوراق هو التحدي الكلاسيكي.' : 'Draw 1 is easier and more relaxing. Draw 3 is the classic challenge.') + '</p>',
      buttons: [{ label: AR ? 'سحب 1' : 'Draw 1', primary: drawN === 1, onClick: function () { setDraw(1); } }, { label: AR ? 'سحب 3' : 'Draw 3', primary: drawN === 3, onClick: function () { setDraw(3); } }]
    });
  }
  function setDraw(n) {
    if (n === drawN) return; drawN = n; TV.store.set('kl_draw', n);
    s.btn.opt.querySelector('span').textContent = AR ? 'سحب ' + n : 'Draw ' + n; s.newGame(true);
  }

  /* ---------- state ---------- */
  function card(id) { return deck[id]; }
  function deal(seed) {
    seed = seed || (Math.floor(Math.random() * 999999) + 1);
    var order = TV.shuffle(deck.map(function (c) { return c.id; }), TV.rng(seed));
    st = { seed: seed, stock: [], waste: [], found: [[], [], [], []], tab: [[], [], [], [], [], [], []], score: 0, moves: 0, passes: 0 };
    deck.forEach(function (c) { c.up = false; });
    var k = 0;
    for (var col = 0; col < 7; col++) for (var r = col; r < 7; r++) st.tab[r].push(order[k++]);
    for (var i = 0; i < 7; i++) card(st.tab[i][st.tab[i].length - 1]).up = true;
    st.stock = order.slice(k).reverse();
    hist = []; s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s._dirty = false;
    s.label((AR ? 'توزيعة #' : 'Deal #') + seed);
    sync(); dealAnim();
  }
  function snap() { return JSON.stringify({ st: st, up: deck.map(function (c) { return c.up ? 1 : 0; }) }); }
  function restore(j) { var o = JSON.parse(j); st = o.st; o.up.forEach(function (u, i) { deck[i].up = !!u; }); }
  function push() { hist.push(snap()); if (hist.length > 300) hist.shift(); }
  function undo() {
    if (!hist.length || busy) return; restore(hist.pop()); st.moves++; st.score = Math.max(0, st.score - 2); TV.sfx.flip(); sync(); layout();
  }
  function sync() { s.set('moves', st.moves); s.set('score', st.score); }
  function save() { if (st && s._dirty && !won()) TV.store.set('kl_save', { j: snap(), t: s.timer.get(), d: drawN }); else TV.store.set('kl_save', null); }

  function top(p) { return p.length ? card(p[p.length - 1]) : null; }
  function where(c) {
    if (st.waste.length && st.waste[st.waste.length - 1] === c.id) return { p: 'waste' };
    for (var f = 0; f < 4; f++) if (st.found[f].indexOf(c.id) >= 0) return { p: 'found', i: f, top: st.found[f][st.found[f].length - 1] === c.id };
    for (var i = 0; i < 7; i++) { var k = st.tab[i].indexOf(c.id); if (k >= 0) return { p: 'tab', i: i, k: k }; }
    if (st.stock.indexOf(c.id) >= 0) return { p: 'stock' };
    return { p: 'waste-under' };
  }
  function canFound(c, f) { var tp = top(st.found[f]); return tp ? tp.suit === c.suit && c.rank === tp.rank + 1 : c.rank === 1; }
  function canTab(c, i) { var tp = top(st.tab[i]); return tp ? tp.up && C.red(tp) !== C.red(c) && c.rank === tp.rank - 1 : c.rank === 13; }
  function foundFor(c) { for (var f = 0; f < 4; f++) if (canFound(c, f)) return f; return -1; }

  /* ---------- moves ---------- */
  function pick(c) {
    if (busy) return null; var w = where(c);
    if (w.p === 'tab' && c.up) return st.tab[w.i].slice(w.k).map(card);
    if (w.p === 'waste') return [c];
    if (w.p === 'found' && w.top) return [c];
    return null;
  }
  function remove(w, n) {
    if (w.p === 'waste') return [st.waste.pop()];
    if (w.p === 'found') return [st.found[w.i].pop()];
    return st.tab[w.i].splice(st.tab[w.i].length - n, n);
  }
  function move(cards, to, i) {
    var c = cards[0], w = where(c);
    push();
    var ids = remove(w, cards.length);
    if (to === 'found') { st.found[i].push(ids[0]); st.score += w.p === 'found' ? 0 : 10; }
    else { Array.prototype.push.apply(st.tab[i], ids); if (w.p === 'waste') st.score += 5; if (w.p === 'found') st.score = Math.max(0, st.score - 15); }
    if (w.p === 'tab') { var tp = top(st.tab[w.i]); if (tp && !tp.up) { tp.up = true; st.score += 5; TV.sfx.flip(); } }
    st.moves++; s.dirty(); sync(); TV.sfx.place(); layout();
    check();
  }
  function tap(c) {
    if (busy) return;
    var w = where(c);
    if (w.p === 'stock') return draw();
    var stack = pick(c); if (!stack) return;
    if (stack.length === 1 && w.p !== 'found') { var f = foundFor(c); if (f >= 0) return move(stack, 'found', f); }
    // best tableau target: a non-empty column first, then an empty one (kings only, and never pointlessly)
    var best = -1;
    for (var i = 0; i < 7; i++) {
      if (w.p === 'tab' && w.i === i) continue;
      if (!canTab(c, i)) continue;
      if (!st.tab[i].length && w.p === 'tab' && w.k === 0) continue;
      if (best < 0 || (st.tab[best].length === 0 && st.tab[i].length)) best = i;
    }
    if (best >= 0) return move(stack, 'tab', best);
    t.mark(stack, 'nope', 400); TV.sfx.bad();
  }
  function drop(stack, cx, cy) {
    if (busy) return false;
    var c = stack[0];
    if (cy < L.tabY - L.gap / 2) {
      for (var f = 0; f < 4; f++) { var fx = L.col(3 + f); if (cx > fx - L.gap && cx < fx + t.cw + L.gap && stack.length === 1 && canFound(c, f)) { move(stack, 'found', f); return true; } }
      return false;
    }
    var bestI = -1, bestD = 1e9;
    for (var i = 0; i < 7; i++) { var d = Math.abs(L.col(i) + t.cw / 2 - cx); if (d < bestD) { bestD = d; bestI = i; } }
    if (bestD < t.cw * 0.9 && canTab(c, bestI) && where(c).i !== bestI) { move(stack, 'tab', bestI); return true; }
    return false;
  }
  function draw() {
    if (busy) return;
    push();
    if (!st.stock.length) {
      if (!st.waste.length) { hist.pop(); return; }
      st.stock = st.waste.reverse(); st.waste = []; st.stock.forEach(function (id) { card(id).up = false; }); st.passes++;
      if (drawN === 1 && st.passes > 1) st.score = Math.max(0, st.score - 20);
    } else {
      for (var n = 0; n < drawN && st.stock.length; n++) { var id = st.stock.pop(); card(id).up = true; st.waste.push(id); }
    }
    st.moves++; s.dirty(); sync(); TV.sfx.flip(); layout(); check();
  }

  function won() { return st && st.found.every(function (f) { return f.length === 13; }); }
  function check() {
    if (won()) { busy = false; s.win({ moves: st.moves, score: st.score + Math.max(0, 700 - Math.floor(s.timer.get())) }); TV.store.set('kl_save', null); return; }
    // all cards face up and nothing left to draw: offer to finish automatically
    var ready = !st.stock.length && !st.waste.length && st.tab.every(function (p) { return p.every(function (id) { return card(id).up; }); });
    if (ready && !busy) autoFinish();
  }
  function autoFinish() {
    busy = true;
    (function step() {
      if (won()) { busy = false; check(); return; }
      var moved = false;
      for (var i = 0; i < 7 && !moved; i++) { var c = top(st.tab[i]); if (c) { var f = foundFor(c); if (f >= 0) { st.found[f].push(st.tab[i].pop()); st.score += 10; st.moves++; moved = true; } } }
      if (!moved) { busy = false; return; }
      sync(); TV.sfx.place(); layout(); setTimeout(step, 90);
    })();
  }

  /* ---------- hints ---------- */
  function findMove() {
    var w = top(st.waste);
    for (var i = 0; i < 7; i++) { var c = top(st.tab[i]); if (c && c.up && foundFor(c) >= 0) return { from: [c], to: 'found' }; }
    if (w && foundFor(w) >= 0) return { from: [w], to: 'found' };
    for (i = 0; i < 7; i++) {
      var p = st.tab[i], k = p.findIndex(function (id) { return card(id).up; }); if (k < 0) continue;
      var c0 = card(p[k]);
      for (var j = 0; j < 7; j++) if (j !== i && canTab(c0, j) && (k > 0 || st.tab[j].length)) return { from: p.slice(k).map(card), to: 'tab', i: j };
    }
    if (w) for (j = 0; j < 7; j++) if (canTab(w, j)) return { from: [w], to: 'tab', i: j };
    return null;
  }
  function hint() {
    var m = findMove();
    if (!m) { if (st.stock.length || st.waste.length) { s.toast(T.noHint); var sl = t.slots.querySelector('[data-slot="stock"]'); if (st.stock.length) t.mark([top(st.stock)], 'hint'); else if (sl) { sl.classList.add('hint'); setTimeout(function () { sl.classList.remove('hint'); }, 900); } } else s.toast(AR ? 'لا توجد حركات. ابدأ لعبة جديدة.' : 'No moves left. Try a new deal.'); return; }
    t.mark(m.from, 'hint');
    var tgt = m.to === 'found' ? null : top(st.tab[m.i]); if (tgt) t.mark([tgt], 'hint-to');
  }

  /* ---------- layout ---------- */
  function layout() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var gap = Math.max(4, Math.min(14, W * 0.012));
    var cw = Math.min((W - gap * 8) / 7, 118, (H - gap * 3) / 1.4 / 3.4);
    t.size(cw); cw = t.cw;
    var x0 = (W - (cw * 7 + gap * 6)) / 2;
    L.gap = gap; L.col = function (i) { return x0 + i * (cw + gap); };
    var y0 = gap; L.tabY = y0 + t.ch + gap * 1.6;
    t.slot('stock', L.col(0), y0, '<span>↻</span>');
    for (var f = 0; f < 4; f++) t.slot('f' + f, L.col(3 + f), y0, '<span>A</span>');
    for (var i = 0; i < 7; i++) t.slot('t' + i, L.col(i), L.tabY, '<span>K</span>');
    if (!st) return;
    var z = 1;
    st.stock.forEach(function (id, k) { t.place(card(id), L.col(0) - Math.min(k, 8) * 0.0, y0, z++); });
    var wl = st.waste.length, fan = drawN === 3 ? Math.min(cw * 0.32, 26) : 0;
    st.waste.forEach(function (id, k) { var off = drawN === 3 ? Math.max(0, k - (wl - 3)) : 0; t.place(card(id), L.col(1) + off * fan, y0, z++); });
    st.found.forEach(function (p, fi) { p.forEach(function (id) { t.place(card(id), L.col(3 + fi), y0, z++); }); });
    var avail = H - L.tabY - gap;
    st.tab.forEach(function (p, ci) {
      var down = 0, upc = 0; p.forEach(function (id) { if (card(id).up) upc++; else down++; });
      var dOff = t.ch * 0.13, uOff = t.ch * 0.27;
      var need = down * dOff + Math.max(0, upc - 1) * uOff + t.ch;
      if (need > avail) { var k = (avail - t.ch) / Math.max(1, down * dOff + Math.max(0, upc - 1) * uOff); dOff *= k; uOff *= k; }
      var y = L.tabY;
      p.forEach(function (id) { var c = card(id); t.place(c, L.col(ci), y, 100 + z++); y += c.up ? uOff : dOff; });
    });
  }
  function dealAnim() {
    layout(); if (!L.col) return;
    var all = [], y0 = L.gap;
    st.tab.forEach(function (p) { p.forEach(function (id) { all.push(card(id)); }); });
    all.forEach(function (c) { c._tx = c.x; c._ty = c.y; c._tz = c.z; t.place(c, L.col(0), y0, c.z, false); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var n = 0; st.tab.forEach(function (p, ci) { p.forEach(function (id, k) { var c = card(id); t.place(c, c._tx, c._ty, c._tz, true, (k * 7 + ci) * 14); n++; }); });
      setTimeout(function () { all.forEach(function (c) { c.el.style.transitionDelay = ''; }); }, 900);
    }); });
  }

  /* ---------- start: resume an unfinished game, or deal ---------- */
  var sv = TV.store.get('kl_save', null);
  if (sv && sv.d === drawN) {
    try { restore(sv.j); s.label((AR ? 'توزيعة #' : 'Deal #') + st.seed); sync(); s._dirty = true; s._counted = true; s.timer.reset(); s.timer.add(sv.t); layout(); }
    catch (e) { deal(); }
  } else deal();
})();
