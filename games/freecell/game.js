/* FreeCell: the classic numbered deals (same as Windows), 4 free cells, smart moves, auto-play to foundations. */
(function () {
  'use strict';
  var C = TV.cards, T = TV.T, AR = document.documentElement.lang === 'ar';
  var deck = C.deck(1), st, hist = [], t, s, L = {}, busy = false;

  s = TV.shell({
    slug: 'freecell', title: 'FreeCell', cls: 'felt', stats: ['time', 'moves'], hints: 3, label: true,
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: function () { s.newGame(); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { s.useHint(hint); } },
      { id: 'pick', icon: 'daily', label: AR ? 'اختر رقمًا' : 'Game #', title: AR ? 'اختر رقم اللعبة' : 'Choose a game number', onClick: choose }
    ],
    onNew: function (n) { deal(n); }, onUndo: undo, onResize: layout, onSave: save
  });
  s.syncHint();
  t = C.table(s.board, { pick: pick, tap: tap, drop: drop });
  t.make(deck);

  function choose() {
    s.dismissable = true;
    var card0 = s.modal({
      title: AR ? 'اختر رقم اللعبة' : 'Choose a game', body: '<p>' + (AR ? 'كل رقم من 1 إلى 32000 هو نفس توزيعة ويندوز الشهيرة.' : 'Games 1 to 32000 are the same famous deals as Windows FreeCell.') + '</p><input class="gs-input" type="number" min="1" max="32000" inputmode="numeric" placeholder="1 – 32000">',
      buttons: [{ label: T.cancel }, { label: AR ? 'العب' : 'Play', primary: true, onClick: function () { var v = parseInt(card0.querySelector('input').value, 10); if (v >= 1 && v <= 32000) s.newGame(true, v); } }]
    });
    var inp = card0.querySelector('input'); inp.value = st ? st.seed : ''; setTimeout(function () { inp.focus(); inp.select(); }, 50);
  }

  function card(id) { return deck[id]; }
  // Microsoft's deal generator, so "Game #617" here is the same as everywhere else.
  function msDeal(n) {
    var seed = n, rnd = function () { seed = (seed * 214013 + 2531011) & 0x7fffffff; return seed >> 16; };
    var ms = []; for (var i = 0; i < 52; i++) ms.push(i);
    var cols = [[], [], [], [], [], [], [], []], SM = [3, 2, 1, 0];
    for (i = 0; i < 52; i++) {
      var left = 52 - i, j = rnd() % left, c = ms[j]; ms[j] = ms[left - 1];
      var rank = Math.floor(c / 4) + 1, suit = SM[c % 4];
      cols[i % 8].push(suit * 13 + rank - 1);
    }
    return cols;
  }
  function deal(n) {
    n = n || (1 + Math.floor(Math.random() * 32000));
    deck.forEach(function (c) { c.up = true; });
    st = { seed: n, tab: msDeal(n), cells: [null, null, null, null], found: [[], [], [], []], moves: 0 };
    hist = []; s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s._dirty = false;
    s.label((AR ? 'لعبة #' : 'Game #') + n); sync(); layout(); dealAnim();
  }
  function snap() { return JSON.stringify(st); }
  function push() { hist.push(snap()); if (hist.length > 400) hist.shift(); }
  function undo() { if (!hist.length || busy) return; st = JSON.parse(hist.pop()); st.moves++; TV.sfx.flip(); sync(); layout(); }
  function sync() { s.set('moves', st.moves); }
  function save() { if (st && s._dirty && !won()) TV.store.set('fc_save', { j: snap(), t: s.timer.get() }); else TV.store.set('fc_save', null); }
  function top(p) { return p.length ? card(p[p.length - 1]) : null; }
  function where(c) {
    for (var i = 0; i < 8; i++) { var k = st.tab[i].indexOf(c.id); if (k >= 0) return { p: 'tab', i: i, k: k }; }
    for (i = 0; i < 4; i++) if (st.cells[i] === c.id) return { p: 'cell', i: i };
    for (i = 0; i < 4; i++) if (st.found[i].indexOf(c.id) >= 0) return { p: 'found', i: i, top: top(st.found[i]) === c };
    return null;
  }
  function canFound(c, f) { var tp = top(st.found[f]); return tp ? tp.suit === c.suit && c.rank === tp.rank + 1 : c.rank === 1; }
  function foundFor(c) { for (var f = 0; f < 4; f++) if (canFound(c, f)) return f; return -1; }
  function canTab(c, i) { var tp = top(st.tab[i]); return !tp || (C.red(tp) !== C.red(c) && tp.rank === c.rank + 1); }
  function freeCells() { return st.cells.filter(function (x) { return x == null; }).length; }
  function emptyCols(except) { var n = 0; for (var i = 0; i < 8; i++) if (!st.tab[i].length && i !== except) n++; return n; }
  function maxMove(toEmpty) { return (freeCells() + 1) * Math.pow(2, emptyCols() - (toEmpty ? 1 : 0)); }
  function runFrom(i, k) {
    var p = st.tab[i];
    for (var j = k + 1; j < p.length; j++) { var a = card(p[j - 1]), b = card(p[j]); if (C.red(a) === C.red(b) || b.rank !== a.rank - 1) return null; }
    return p.slice(k).map(card);
  }

  function pick(c) {
    if (busy) return null; var w = where(c); if (!w) return null;
    if (w.p === 'tab') return runFrom(w.i, w.k);
    if (w.p === 'cell') return [c];
    if (w.p === 'found' && w.top) return [c];
    return null;
  }
  function take(w, n) {
    if (w.p === 'cell') { var id = st.cells[w.i]; st.cells[w.i] = null; return [id]; }
    if (w.p === 'found') return [st.found[w.i].pop()];
    return st.tab[w.i].splice(st.tab[w.i].length - n, n);
  }
  function move(stack, to, i, quiet) {
    var w = where(stack[0]); push();
    var ids = take(w, stack.length);
    if (to === 'found') st.found[i].push(ids[0]);
    else if (to === 'cell') st.cells[i] = ids[0];
    else Array.prototype.push.apply(st.tab[i], ids);
    st.moves++; s.dirty(); if (!quiet) TV.sfx.place();
    layout(); setTimeout(autoPlay, 160);
  }
  function tryTab(stack, i) {
    var c = stack[0], w = where(c);
    if (w.p === 'tab' && w.i === i) return false;
    if (!canTab(c, i)) return false;
    if (stack.length > maxMove(!st.tab[i].length)) { s.toast(AR ? 'لا توجد خانات حرة كافية لنقل كل هذه الأوراق.' : 'Not enough free cells to move that many cards.'); return false; }
    move(stack, 'tab', i); return true;
  }
  function tap(c) {
    if (busy) return;
    var stack = pick(c); if (!stack) { t.mark([c], 'nope', 400); TV.sfx.bad(); return; }
    var w = where(c);
    if (stack.length === 1 && w.p !== 'found') { var f = foundFor(c); if (f >= 0) return move(stack, 'found', f); }
    for (var i = 0; i < 8; i++) if (st.tab[i].length && canTab(c, i) && !(w.p === 'tab' && w.i === i) && stack.length <= maxMove(false)) return move(stack, 'tab', i);
    if (stack.length === 1 && w.p !== 'cell') { var fc = st.cells.indexOf(null); if (fc >= 0) return move(stack, 'cell', fc); }
    if (!(w.p === 'tab' && w.k === 0)) for (i = 0; i < 8; i++) if (!st.tab[i].length && stack.length <= maxMove(true)) return move(stack, 'tab', i);
    t.mark(stack, 'nope', 400); TV.sfx.bad();
  }
  function drop(stack, cx, cy) {
    if (busy) return false;
    var c = stack[0];
    if (cy < L.tabY - L.gap / 2) {
      var col = Math.round((cx - t.cw / 2 - L.x0) / (t.cw + L.gap)); col = Math.max(0, Math.min(7, col));
      if (col < 4) { if (stack.length === 1 && st.cells[col] == null) { move(stack, 'cell', col); return true; } return false; }
      if (stack.length === 1 && canFound(c, col - 4)) { move(stack, 'found', col - 4); return true; }
      var f = foundFor(c); if (stack.length === 1 && f >= 0) { move(stack, 'found', f); return true; }
      return false;
    }
    var bi = -1, bd = 1e9;
    for (var i = 0; i < 8; i++) { var d = Math.abs(L.col(i) + t.cw / 2 - cx); if (d < bd) { bd = d; bi = i; } }
    return bd < t.cw && tryTab(stack, bi);
  }
  // send cards to the foundations when nothing could ever need them again
  function safe(c) {
    if (c.rank <= 2) return true;
    var need = [0, 1, 2, 3].filter(function (sx) { return (sx === 1 || sx === 2) !== C.red(c); });
    return need.every(function (sx) { var f = st.found.find(function (p) { return p.length && card(p[0]).suit === sx; }); return f && f.length >= c.rank - 1; });
  }
  function autoPlay() {
    if (busy) return;
    var srcs = [];
    st.cells.forEach(function (id) { if (id != null) srcs.push(card(id)); });
    st.tab.forEach(function (p) { if (p.length) srcs.push(top(p)); });
    for (var i = 0; i < srcs.length; i++) {
      var c = srcs[i], f = foundFor(c);
      if (f >= 0 && safe(c)) { var w = where(c); take(w, 1); st.found[f].push(c.id); st.moves++; sync(); TV.sfx.place(); layout(); setTimeout(autoPlay, 110); return; }
    }
    sync(); check();
  }
  function won() { return st && st.found.every(function (p) { return p.length === 13; }); }
  function check() { if (won()) { TV.store.set('fc_save', null); s.win({ moves: st.moves, extra: '<p>' + (AR ? 'لعبة #' : 'Game #') + st.seed + '</p>' }); } }

  function hint() {
    var srcs = [];
    st.tab.forEach(function (p, i) { if (!p.length) return; var k = p.length - 1; while (k > 0 && runFrom(i, k - 1)) k--; srcs.push({ st: runFrom(i, k), w: { i: i, k: k } }); });
    st.cells.forEach(function (id) { if (id != null) srcs.push({ st: [card(id)] }); });
    for (var a = 0; a < srcs.length; a++) { var c = srcs[a].st[srcs[a].st.length - 1]; if (foundFor(c) >= 0) { t.mark([c], 'hint'); return; } }
    for (a = 0; a < srcs.length; a++) {
      var stck = srcs[a].st;
      for (var off = 0; off < stck.length; off++) {
        var sub = stck.slice(off), c0 = sub[0];
        for (var i = 0; i < 8; i++) if (st.tab[i].length && canTab(c0, i) && sub.length <= maxMove(false) && !(srcs[a].w && srcs[a].w.i === i)) { t.mark(sub, 'hint'); t.mark([top(st.tab[i])], 'hint-to'); return; }
      }
    }
    if (freeCells()) { s.toast(AR ? 'جرّب نقل ورقة إلى خانة حرة.' : 'Try moving a card to a free cell.'); return; }
    s.toast(AR ? 'لا توجد حركات. جرّب التراجع.' : 'No moves left. Try undo.');
  }

  function layout() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var gap = Math.max(4, Math.min(14, W * 0.012));
    var cw = Math.min((W - gap * 9) / 8, 110, (H - gap * 3) / 1.4 / 3.6);
    t.size(cw); cw = t.cw;
    L.gap = gap; L.x0 = (W - (cw * 8 + gap * 7)) / 2;
    L.col = function (i) { return L.x0 + i * (cw + gap); };
    var y0 = gap; L.tabY = y0 + t.ch + gap * 1.6;
    for (var i = 0; i < 4; i++) { t.slot('c' + i, L.col(i), y0, ''); t.slot('f' + i, L.col(4 + i), y0, '<span>A</span>'); }
    for (i = 0; i < 8; i++) t.slot('t' + i, L.col(i), L.tabY, '');
    if (!st) return;
    var z = 1;
    st.cells.forEach(function (id, i) { if (id != null) t.place(card(id), L.col(i), y0, 500 + i); });
    st.found.forEach(function (p, f) { p.forEach(function (id) { t.place(card(id), L.col(4 + f), y0, z++); }); });
    var avail = H - L.tabY - gap;
    st.tab.forEach(function (p, ci) {
      var off = t.ch * 0.27; if (p.length > 1 && (p.length - 1) * off + t.ch > avail) off = (avail - t.ch) / (p.length - 1);
      p.forEach(function (id, k) { t.place(card(id), L.col(ci), L.tabY + k * off, 100 + z++); });
    });
  }
  function dealAnim() {
    var all = []; st.tab.forEach(function (p) { p.forEach(function (id) { all.push(card(id)); }); });
    var cx = s.board.clientWidth / 2 - t.cw / 2, cy = s.board.clientHeight - t.ch - 10;
    all.forEach(function (c) { c._t = [c.x, c.y, c.z]; t.place(c, cx, cy, c.z, false); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      st.tab.forEach(function (p, ci) { p.forEach(function (id, k) { var c = card(id); t.place(c, c._t[0], c._t[1], c._t[2], true, (k * 8 + ci) * 10); }); });
      setTimeout(function () { all.forEach(function (c) { c.el.style.transitionDelay = ''; }); }, 900);
    }); });
  }

  var sv = TV.store.get('fc_save', null);
  if (sv) { try { st = JSON.parse(sv.j); deck.forEach(function (c) { c.up = true; }); s.label((AR ? 'لعبة #' : 'Game #') + st.seed); sync(); s._dirty = true; s._counted = true; s.timer.reset(); s.timer.add(sv.t); layout(); } catch (e) { deal(); } }
  else deal();
})();
