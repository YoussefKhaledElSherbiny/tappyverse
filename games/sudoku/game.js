/* Sudoku: unique-solution puzzles in 4 difficulties, a daily puzzle, notes, mistakes, hints, undo. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var LEVELS = { easy: 40, medium: 32, hard: 27, expert: 23 };
  var LNAME = AR ? { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير', daily: 'تحدي اليوم' } : { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert', daily: 'Daily' };
  var level = TV.store.get('su_level', 'easy');
  var G, hist = [], selIdx = -1, notesOn = false, s, cells = [], pad = [];

  /* ---------- solver / generator ---------- */
  var ROW = [], COL = [], BOX = [], PEERS = [];
  for (var i = 0; i < 81; i++) { ROW[i] = Math.floor(i / 9); COL[i] = i % 9; BOX[i] = Math.floor(ROW[i] / 3) * 3 + Math.floor(COL[i] / 3); }
  for (i = 0; i < 81; i++) { PEERS[i] = []; for (var j = 0; j < 81; j++) if (j !== i && (ROW[j] === ROW[i] || COL[j] === COL[i] || BOX[j] === BOX[i])) PEERS[i].push(j); }
  function solve(g, limit, rnd) {
    var r = [0, 0, 0, 0, 0, 0, 0, 0, 0], c = r.slice(), b = r.slice(), n = 0, out = null;
    for (var k = 0; k < 81; k++) if (g[k]) { var m = 1 << g[k]; r[ROW[k]] |= m; c[COL[k]] |= m; b[BOX[k]] |= m; }
    var a = g.slice();
    (function go() {
      if (n >= limit) return;
      var best = -1, bestMask = 0, bc = 10;
      for (var k = 0; k < 81; k++) if (!a[k]) {
        var used = r[ROW[k]] | c[COL[k]] | b[BOX[k]], cnt = 0;
        for (var v = 1; v <= 9; v++) if (!(used & (1 << v))) cnt++;
        if (cnt < bc) { bc = cnt; best = k; bestMask = used; if (!cnt) return; }
      }
      if (best < 0) { n++; if (!out) out = a.slice(); return; }
      var vals = [1, 2, 3, 4, 5, 6, 7, 8, 9]; if (rnd) TV.shuffle(vals, rnd);
      for (var q = 0; q < 9; q++) {
        var v2 = vals[q], m2 = 1 << v2; if (bestMask & m2) continue;
        a[best] = v2; r[ROW[best]] |= m2; c[COL[best]] |= m2; b[BOX[best]] |= m2;
        go();
        a[best] = 0; r[ROW[best]] &= ~m2; c[COL[best]] &= ~m2; b[BOX[best]] &= ~m2;
        if (n >= limit) return;
      }
    })();
    return { count: n, grid: out };
  }
  function generate(lv, seed) {
    var rnd = TV.rng(seed);
    var full = solve(new Array(81).fill(0), 1, rnd).grid, puz = full.slice();
    var order = TV.shuffle(Array.from({ length: 81 }, function (_, k) { return k; }), rnd), target = LEVELS[lv], filled = 81;
    for (var q = 0; q < 81 && filled > target; q++) {
      var k = order[q], k2 = 80 - k; if (!puz[k]) continue;
      var save1 = puz[k], save2 = puz[k2];
      puz[k] = 0; if (k2 !== k) puz[k2] = 0;
      if (solve(puz, 2).count !== 1) { puz[k] = save1; puz[k2] = save2; } else filled -= (k2 !== k && save2 ? 2 : 1);
    }
    for (q = 0; q < 81 && filled > target; q++) {
      k = order[q]; if (!puz[k]) continue;
      var sv1 = puz[k]; puz[k] = 0;
      if (solve(puz, 2).count !== 1) puz[k] = sv1; else filled--;
    }
    return { puzzle: puz, solution: full };
  }

  /* ---------- shell ---------- */
  s = TV.shell({
    slug: 'sudoku', title: 'Sudoku', cls: 'su', stats: ['time', 'mistakes'], hints: 3, label: true,
    statKey: function () { return G && G.daily ? 'daily' : level; },
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: function () { pickLevel(); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'erase', icon: 'erase', label: AR ? 'مسح' : 'Erase', onClick: function () { input(0); } },
      { id: 'notes', icon: 'pencil', label: AR ? 'ملاحظات' : 'Notes', onClick: function () { setNotes(!notesOn); } },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { s.useHint(hint); } }
    ],
    noConfirm: true,
    onNew: function (arg) { start(arg); }, onUndo: undo, onResize: fit, onSave: save,
    onKey: key
  });
  s.root.querySelector('[data-k="mistakes"]').previousSibling.textContent = AR ? 'أخطاء' : 'Mistakes';
  s.syncHint();
  var wrap = TV.el('div', 'su-wrap'), grid = TV.el('div', 'su-grid'), keys = TV.el('div', 'su-pad');
  wrap.appendChild(grid); wrap.appendChild(keys); s.board.appendChild(wrap);
  for (i = 0; i < 81; i++) {
    var e = TV.el('button', 'su-c', '<b></b><i>' + '<s></s>'.repeat(9) + '</i>'); e.type = 'button'; e.dataset.i = i;
    if (COL[i] % 3 === 2 && COL[i] < 8) e.classList.add('br'); if (ROW[i] % 3 === 2 && ROW[i] < 8) e.classList.add('bb');
    grid.appendChild(e); cells.push(e);
  }
  for (i = 1; i <= 9; i++) { var p = TV.el('button', 'su-k', '<b>' + i + '</b><span></span>'); p.type = 'button'; p.dataset.v = i; keys.appendChild(p); pad.push(p); }
  grid.addEventListener('pointerdown', function (ev) { var c = ev.target.closest('.su-c'); if (c) { select(+c.dataset.i); } });
  keys.addEventListener('click', function (ev) { var k = ev.target.closest('.su-k'); if (k) input(+k.dataset.v); });

  function pickLevel() {
    s.dismissable = true;
    var d = s.modal({ title: AR ? 'لعبة جديدة' : 'New game', body: '<div class="gs-choice">' + ['easy', 'medium', 'hard', 'expert', 'daily'].map(function (l) { return '<button type="button" data-l="' + l + '"' + (l === (G && G.daily ? 'daily' : level) ? ' class="on"' : '') + '>' + (l === 'daily' ? '📅 ' : '') + LNAME[l] + '</button>'; }).join('') + '</div>', buttons: [{ label: T.cancel }] });
    d.querySelectorAll('[data-l]').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.dataset.l; s.close();
        if (l !== 'daily') { level = l; TV.store.set('su_level', l); }
        var go = function () { s.newGame(true, l); };
        if (s._dirty && !won()) { s.modal({ title: T.newGameQ || (AR ? 'بدء لعبة جديدة؟' : 'Start a new game?'), body: '<p>' + (AR ? 'سيضيع تقدمك في هذه اللعبة.' : 'Your progress in this game will be lost.') + '</p>', buttons: [{ label: T.cancel }, { label: T.newGame, primary: true, onClick: go }] }); }
        else go();
      });
    });
  }
  function start(l) {
    l = l || level;
    var daily = l === 'daily', lv = daily ? ['medium', 'hard', 'medium', 'easy', 'hard', 'medium', 'expert'][TV.dayNum() % 7] : l;
    var seed = daily ? 9000 + TV.dayNum() : Math.floor(Math.random() * 1e9) + 1;
    var gen = generate(lv, seed);
    G = { p: gen.puzzle, sol: gen.solution, v: gen.puzzle.slice(), notes: new Array(81).fill(0), lv: lv, daily: daily, day: daily ? TV.dayNum() : 0, mistakes: 0 };
    hist = []; selIdx = -1; s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s._dirty = false;
    s.label(daily ? LNAME.daily + ' · ' + LNAME[lv] : LNAME[lv]); s.set('mistakes', 0);
    paint(true);
  }
  function won() { return G && G.v.every(function (v, k) { return v === G.sol[k]; }); }
  function setNotes(on) { notesOn = on; s.btn.notes.classList.toggle('on', on); keys.classList.toggle('notes', on); }

  function select(k) { selIdx = k; paint(); }
  function key(k, ev) {
    if (k >= '1' && k <= '9') { input(+k); return true; }
    if (k === 'Backspace' || k === 'Delete' || k === '0') { input(0); return true; }
    if (k === 'n' || k === 'N' || k === 'p' || k === 'P') { setNotes(!notesOn); return true; }
    var mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: AR ? 1 : -1, ArrowRight: AR ? -1 : 1 }[k];
    if (mv) { if (ev) ev.preventDefault(); if (selIdx < 0) selIdx = 40; else { var nx = selIdx + mv; if (nx >= 0 && nx < 81 && (Math.abs(mv) === 9 || ROW[nx] === ROW[selIdx])) selIdx = nx; } paint(); return true; }
    return false;
  }
  function push() { hist.push(JSON.stringify([G.v, G.notes])); if (hist.length > 400) hist.shift(); }
  function undo() { if (!hist.length) return; var h = JSON.parse(hist.pop()); G.v = h[0]; G.notes = h[1]; TV.sfx.flip(); paint(); }
  function input(v) {
    if (selIdx < 0 || !G || won()) return;
    var k = selIdx; if (G.p[k]) return;
    if (v === 0) { if (!G.v[k] && !G.notes[k]) return; push(); G.v[k] = 0; G.notes[k] = 0; TV.sfx.click(); paint(); return; }
    if (notesOn && !G.v[k]) { push(); G.notes[k] ^= (1 << v); s.dirty(); TV.sfx.click(); paint(); return; }
    if (G.v[k] === v) return;
    push(); G.v[k] = v; G.notes[k] = 0; s.dirty();
    if (v !== G.sol[k]) {
      G.mistakes++; s.set('mistakes', G.mistakes); TV.sfx.bad(); paint();
      cells[k].classList.add('nope'); setTimeout(function () { cells[k].classList.remove('nope'); }, 400);
      return;
    }
    // clear this number from notes in the row, column and box
    PEERS[k].forEach(function (q) { G.notes[q] &= ~(1 << v); });
    TV.sfx.place(); paint(); flashDone(k);
    if (won()) finish();
  }
  function flashDone(k) {
    var groups = [function (q) { return ROW[q] === ROW[k]; }, function (q) { return COL[q] === COL[k]; }, function (q) { return BOX[q] === BOX[k]; }];
    groups.forEach(function (f) {
      var idx = []; for (var q = 0; q < 81; q++) if (f(q)) idx.push(q);
      if (idx.every(function (q) { return G.v[q] === G.sol[q]; })) idx.forEach(function (q, n) { setTimeout(function () { cells[q].classList.add('wave'); setTimeout(function () { cells[q].classList.remove('wave'); }, 500); }, n * 30); });
    });
  }
  function finish() {
    TV.store.set('su_save', null); selIdx = -1; paint();
    if (G.daily) TV.store.set('su_daily_done', G.day);
    var stars = G.mistakes === 0 ? 3 : G.mistakes <= 2 ? 2 : 1;
    s.win({ title: G.daily ? (AR ? 'أنهيت تحدي اليوم!' : 'Daily puzzle solved!') : null, extra: '<p class="su-stars">' + '★'.repeat(stars) + '<span>' + '★'.repeat(3 - stars) + '</span></p><p>' + LNAME[G.lv] + ' · ' + G.mistakes + ' ' + (AR ? 'أخطاء' : (G.mistakes === 1 ? 'mistake' : 'mistakes')) + '</p>' });
  }
  function hint() {
    if (!G || won()) return;
    var k = selIdx >= 0 && G.v[selIdx] !== G.sol[selIdx] ? selIdx : -1;
    if (k < 0) {
      // pick the empty cell with the fewest candidates
      var best = 99;
      for (var q = 0; q < 81; q++) if (G.v[q] !== G.sol[q]) {
        var used = 0; PEERS[q].forEach(function (p2) { if (G.v[p2] && G.v[p2] === G.sol[p2]) used |= 1 << G.v[p2]; });
        var c = 0; for (var v = 1; v <= 9; v++) if (!(used & (1 << v))) c++;
        if (c < best) { best = c; k = q; }
      }
    }
    if (k < 0) return;
    push(); G.v[k] = G.sol[k]; G.notes[k] = 0; PEERS[k].forEach(function (q2) { G.notes[q2] &= ~(1 << G.sol[k]); });
    selIdx = k; s.dirty(); TV.sfx.good(); paint(); cells[k].classList.add('hinted'); setTimeout(function () { cells[k].classList.remove('hinted'); }, 900);
    flashDone(k); if (won()) finish();
  }
  function paint(fresh) {
    if (!G) return;
    var sv = selIdx >= 0 ? G.v[selIdx] : 0, counts = new Array(10).fill(0);
    for (var k = 0; k < 81; k++) {
      var e = cells[k], v = G.v[k], given = !!G.p[k], wrong = v && v !== G.sol[k];
      if (v && !wrong) counts[v]++;
      e.firstChild.textContent = v || '';
      e.className = 'su-c' + (COL[k] % 3 === 2 && COL[k] < 8 ? ' br' : '') + (ROW[k] % 3 === 2 && ROW[k] < 8 ? ' bb' : '') + (given ? ' given' : v ? ' user' : '') + (wrong ? ' bad' : '') +
        (k === selIdx ? ' sel' : selIdx >= 0 && (ROW[k] === ROW[selIdx] || COL[k] === COL[selIdx] || BOX[k] === BOX[selIdx]) ? ' peer' : '') + (sv && v === sv && k !== selIdx ? ' same' : '') + (fresh ? ' in' : '');
      if (fresh) e.style.animationDelay = (ROW[k] + COL[k]) * 18 + 'ms';
      var ns = e.lastChild.children, nm = v ? 0 : G.notes[k];
      for (var n = 0; n < 9; n++) { ns[n].textContent = nm & (1 << (n + 1)) ? n + 1 : ''; ns[n].className = sv && sv === n + 1 && (nm & (1 << (n + 1))) ? 'hl' : ''; }
    }
    pad.forEach(function (p, n) { var left = 9 - counts[n + 1]; p.lastChild.textContent = left > 0 ? left : ''; p.classList.toggle('done', left <= 0); });
  }
  function fit() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var side = W > H * 1.25; wrap.classList.toggle('side', side);
    var g = side ? Math.min(H - 24, (W - 48) * 0.66, 640) : Math.min(W - 20, H - 110, 640);
    wrap.style.setProperty('--g', Math.max(200, g) + 'px');
  }
  function save() { if (G && s._dirty && !won()) TV.store.set('su_save', { g: G, t: s.timer.get() }); else TV.store.set('su_save', null); }

  var sv = TV.store.get('su_save', null);
  if (sv && sv.g && (!sv.g.daily || sv.g.day === TV.dayNum())) {
    G = sv.g; s.label(G.daily ? LNAME.daily + ' · ' + LNAME[G.lv] : LNAME[G.lv]); s.set('mistakes', G.mistakes); s._dirty = true; s._counted = true; s.timer.reset(); s.timer.add(sv.t); paint(true);
  } else start(/[?&#]daily/.test(location.search + location.hash) && TV.store.get('su_daily_done', -1) !== TV.dayNum() ? 'daily' : level);
  fit();
})();
