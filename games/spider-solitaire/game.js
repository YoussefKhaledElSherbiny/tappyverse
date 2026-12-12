/* Spider Solitaire: 1, 2 or 4 suits, 10 columns, build K->A runs in one suit to clear them. */
(function () {
  'use strict';
  var C = TV.cards, T = TV.T, AR = document.documentElement.lang === 'ar';
  var nSuits = TV.store.get('sp_suits', 1);
  var deck, st, hist = [], t, s, L = {}, busy = false;
  var SUITSETS = { 1: [0], 2: [0, 1], 4: [0, 1, 2, 3] };
  function suitLabel(n) { return AR ? (n === 1 ? 'لون واحد' : n === 2 ? 'لونان' : '4 ألوان') : n + (n === 1 ? ' suit' : ' suits'); }

  s = TV.shell({
    slug: 'spider-solitaire', title: 'Spider Solitaire', cls: 'felt', stats: ['time', 'moves', 'score'], hints: 3, label: true,
    statKey: function () { return 's' + nSuits; },
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: function () { s.newGame(); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { s.useHint(hint); } },
      { id: 'opt', icon: 'settings', label: suitLabel(nSuits), title: AR ? 'الصعوبة' : 'Difficulty', onClick: options }
    ],
    onNew: function () { deal(); }, onUndo: undo, onResize: layout, onSave: save,
    onKey: function (k) { if (k === ' ' || k === 'd' || k === 'D') { dealRow(); return true; } return false; }
  });
  s.syncHint();
  build();
  t = C.table(s.board, { pick: pick, tap: tap, drop: drop, slotTap: function (id) { if (id === 'stock') dealRow(); } });
  t.make(deck);

  function build() { deck = C.deck(8 / nSuits, SUITSETS[nSuits]); }
  function options() {
    s.dismissable = true;
    s.modal({
      title: AR ? 'الصعوبة' : 'Difficulty',
      body: '<p>' + (AR ? 'لون واحد للمبتدئين، لونان للتحدي، و4 ألوان للخبراء.' : '1 suit is great for beginners, 2 suits is a real challenge, 4 suits is for experts.') + '</p>',
      buttons: [1, 2, 4].map(function (n) { return { label: suitLabel(n), primary: n === nSuits, onClick: function () { setSuits(n); } }; })
    });
  }
  function setSuits(n) {
    if (n === nSuits) return; nSuits = n; TV.store.set('sp_suits', n); s.btn.opt.querySelector('span').textContent = suitLabel(n);
    build(); t.make(deck); s.newGame(true);
  }

  function card(id) { return deck[id]; }
  function deal(seed) {
    seed = seed || (Math.floor(Math.random() * 999999) + 1);
    var order = TV.shuffle(deck.map(function (c) { return c.id; }), TV.rng(seed));
    deck.forEach(function (c) { c.up = false; });
    st = { seed: seed, tab: [[], [], [], [], [], [], [], [], [], []], stock: [], done: [], score: 500, moves: 0 };
    var k = 0;
    for (var i = 0; i < 54; i++) st.tab[i % 10].push(order[k++]);
    st.tab.forEach(function (p) { card(p[p.length - 1]).up = true; });
    st.stock = order.slice(k);
    hist = []; s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s._dirty = false;
    s.label((AR ? 'توزيعة #' : 'Deal #') + seed); sync(); layout(); dealAnim();
  }
  function snap() { return JSON.stringify({ st: st, up: deck.map(function (c) { return c.up ? 1 : 0; }) }); }
  function restore(j) { var o = JSON.parse(j); st = o.st; o.up.forEach(function (u, i) { deck[i].up = !!u; }); }
  function push() { hist.push(snap()); if (hist.length > 300) hist.shift(); }
  function undo() { if (!hist.length || busy) return; restore(hist.pop()); st.moves++; st.score--; TV.sfx.flip(); sync(); layout(); }
  function sync() { s.set('moves', st.moves); s.set('score', st.score); }
  function save() { if (st && s._dirty && st.done.length < 8) TV.store.set('sp_save', { j: snap(), t: s.timer.get(), n: nSuits }); else TV.store.set('sp_save', null); }
  function top(p) { return p.length ? card(p[p.length - 1]) : null; }
  function colOf(c) { for (var i = 0; i < 10; i++) { var k = st.tab[i].indexOf(c.id); if (k >= 0) return { i: i, k: k }; } return null; }

  // a run that can be moved: same suit, each one rank lower
  function runFrom(i, k) {
    var p = st.tab[i]; if (!card(p[k]).up) return null;
    for (var j = k + 1; j < p.length; j++) { var a = card(p[j - 1]), b = card(p[j]); if (b.suit !== a.suit || b.rank !== a.rank - 1) return null; }
    return p.slice(k).map(card);
  }
  function canPut(c, i) { var tp = top(st.tab[i]); return !tp || (tp.up && tp.rank === c.rank + 1); }

  function pick(c) { if (busy) return null; var w = colOf(c); return w ? runFrom(w.i, w.k) : null; }
  function move(stack, i) {
    var w = colOf(stack[0]); push();
    var ids = st.tab[w.i].splice(w.k, stack.length);
    Array.prototype.push.apply(st.tab[i], ids);
    var tp = top(st.tab[w.i]); if (tp && !tp.up) { tp.up = true; TV.sfx.flip(); }
    st.moves++; st.score--; s.dirty(); TV.sfx.place();
    collect(i); sync(); layout(); check();
  }
  function tap(c) {
    if (busy) return;
    var w = colOf(c);
    if (!w) { if (st.stock.indexOf(c.id) >= 0) dealRow(); return; }
    var stack = runFrom(w.i, w.k); if (!stack) { t.mark([c], 'nope', 400); TV.sfx.bad(); return; }
    // best target: same suit on top, then any suit, then an empty column
    var best = -1, score = -1;
    for (var i = 0; i < 10; i++) {
      if (i === w.i || !canPut(c, i)) continue;
      var tp = top(st.tab[i]), sc = !tp ? (w.k === 0 ? -1 : 1) : tp.suit === c.suit ? 3 : 2;
      if (sc > score) { score = sc; best = i; }
    }
    if (best >= 0 && score >= 0) return move(stack, best);
    t.mark(stack, 'nope', 400); TV.sfx.bad();
  }
  function drop(stack, cx) {
    if (busy) return false;
    var bestI = -1, bestD = 1e9;
    for (var i = 0; i < 10; i++) { var d = Math.abs(L.col(i) + t.cw / 2 - cx); if (d < bestD) { bestD = d; bestI = i; } }
    var w = colOf(stack[0]);
    if (bestD < t.cw && bestI !== w.i && canPut(stack[0], bestI)) { move(stack, bestI); return true; }
    return false;
  }
  function dealRow() {
    if (busy || !st.stock.length) return;
    if (st.tab.some(function (p) { return !p.length; })) { s.toast(AR ? 'املأ كل الأعمدة الفارغة قبل التوزيع.' : 'Fill every empty column before dealing.'); return; }
    push();
    for (var i = 0; i < 10; i++) { var id = st.stock.pop(); card(id).up = true; st.tab[i].push(id); }
    st.moves++; s.dirty(); TV.sfx.flip();
    for (i = 0; i < 10; i++) collect(i);
    sync(); layout(); check();
  }
  // remove a finished K..A run of one suit
  function collect(i) {
    var p = st.tab[i]; if (p.length < 13) return;
    var r = runFrom(i, p.length - 13); if (!r || r[0].rank !== 13) return;
    var ids = p.splice(p.length - 13, 13); st.done.push(ids); st.score += 100; TV.sfx.clear();
    var tp = top(p); if (tp && !tp.up) tp.up = true;
  }
  function check() { if (st.done.length === 8) { TV.store.set('sp_save', null); s.win({ moves: st.moves, score: st.score }); } }

  function findMove() {
    var best = null, bs = -1;
    for (var i = 0; i < 10; i++) {
      var p = st.tab[i]; if (!p.length) continue;
      var k = p.length - 1; while (k > 0 && runFrom(i, k - 1)) k--;
      var c = card(p[k]); if (!c.up) continue;
      for (var j = 0; j < 10; j++) {
        if (j === i || !st.tab[j].length || !canPut(c, j)) continue;
        var tp = top(st.tab[j]), sc = (tp.suit === c.suit ? 4 : 1) + (k > 0 && !card(p[k - 1]).up ? 2 : 0) + (k === 0 ? 2 : 0);
        if (k > 0 && card(p[k - 1]).up && card(p[k - 1]).rank === c.rank + 1 && card(p[k - 1]).suit === c.suit) continue;
        if (sc > bs) { bs = sc; best = { from: p.slice(k).map(card), to: tp }; }
      }
    }
    return best;
  }
  function hint() {
    var m = findMove();
    if (m) { t.mark(m.from, 'hint'); t.mark([m.to], 'hint-to'); return; }
    if (st.stock.length) { s.toast(AR ? 'لا توجد حركات. وزّع صفًا جديدًا.' : 'No moves left. Deal a new row.'); t.mark([card(st.stock[st.stock.length - 1])], 'hint'); }
    else s.toast(AR ? 'لا توجد حركات. جرّب التراجع.' : 'No moves left. Try undo.');
  }

  function layout() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var gap = Math.max(3, Math.min(12, W * 0.01));
    var cw = Math.min((W - gap * 11) / 10, 100, (H - gap * 3) / 1.4 / 3.2);
    t.size(cw); cw = t.cw;
    var x0 = (W - (cw * 10 + gap * 9)) / 2;
    L.col = function (i) { return x0 + i * (cw + gap); };
    var y0 = gap, tabY = y0 + t.ch + gap * 1.5;
    t.slot('stock', L.col(9), y0, '');
    for (var i = 0; i < 10; i++) t.slot('t' + i, L.col(i), tabY, '');
    if (!st) return;
    var z = 1, rows = Math.ceil(st.stock.length / 10);
    st.stock.forEach(function (id, k) { var g = Math.floor(k / 10); t.place(card(id), L.col(9) - (rows - 1 - g) * Math.min(14, cw * 0.18), y0, z++); });
    st.done.forEach(function (run, d) { run.forEach(function (id) { var c = card(id); c.up = true; t.place(c, L.col(0) + d * Math.min(cw * 0.3, 24), y0, z++); }); });
    var avail = H - tabY - gap;
    st.tab.forEach(function (p, ci) {
      var down = 0, upc = 0; p.forEach(function (id) { if (card(id).up) upc++; else down++; });
      var dOff = t.ch * 0.1, uOff = t.ch * 0.26;
      var need = down * dOff + Math.max(0, upc - 1) * uOff + t.ch;
      if (need > avail) { var k = (avail - t.ch) / Math.max(1, down * dOff + Math.max(0, upc - 1) * uOff); dOff *= k; uOff *= k; }
      var y = tabY;
      p.forEach(function (id) { var c = card(id); t.place(c, L.col(ci), y, 200 + z++); y += c.up ? uOff : dOff; });
    });
  }
  function dealAnim() {
    var all = []; st.tab.forEach(function (p) { p.forEach(function (id) { all.push(card(id)); }); });
    var sx = L.col(9), sy = 8;
    all.forEach(function (c) { c._t = [c.x, c.y, c.z]; t.place(c, sx, sy, c.z, false); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      st.tab.forEach(function (p, ci) { p.forEach(function (id, k) { var c = card(id); t.place(c, c._t[0], c._t[1], c._t[2], true, (k * 10 + ci) * 9); }); });
      setTimeout(function () { all.forEach(function (c) { c.el.style.transitionDelay = ''; }); }, 900);
    }); });
  }

  var sv = TV.store.get('sp_save', null);
  if (sv && sv.n === nSuits) {
    try { restore(sv.j); s.label((AR ? 'توزيعة #' : 'Deal #') + st.seed); sync(); s._dirty = true; s._counted = true; s.timer.reset(); s.timer.add(sv.t); layout(); }
    catch (e) { deal(); }
  } else deal();
})();
