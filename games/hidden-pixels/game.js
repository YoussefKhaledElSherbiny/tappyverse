/* Hidden Pixels: a picture-logic puzzle. Number clues say how many filled squares run together in each row and column. One shared puzzle a day. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var TXT = AR ? { daily: 'لغز اليوم', practice: 'تدريب', size: 'المقاس', fill: 'تلوين', cross: 'علامة ×', done: 'اكتملت الصورة!', share: 'مشاركة', copied: 'تم النسخ!', next: 'لغز جديد بعد', again: 'لغز تدريب', clear: 'مسح', start: 'الأرقام تخبرك بمجموعات المربعات الملوّنة في كل صف وعمود.', hintFix: 'تم تصحيح مربع', hintShow: 'تم كشف مربع', streak: 'السلسلة', hints: 'التلميحات' }
    : { daily: 'Daily', practice: 'Practice', size: 'Size', fill: 'Fill', cross: 'Mark ×', done: 'Picture complete!', share: 'Share', copied: 'Copied to clipboard', next: 'Next puzzle in', again: 'Practice puzzle', clear: 'Clear', start: 'The numbers tell you the runs of filled squares in each row and column.', hintFix: 'Fixed a square', hintShow: 'Revealed a square', streak: 'Streak', hints: 'Hints' };
  var SIZES = [5, 10, 15];

  /* ---------- puzzle logic ---------- */
  function runs(line) { var r = [], n = 0; for (var i = 0; i < line.length; i++) { if (line[i] === 1) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r; }
  function rowOf(g, n, y) { return g.slice(y * n, y * n + n); }
  function colOf(g, n, x) { var c = []; for (var y = 0; y < n; y++) c.push(g[y * n + x]); return c; }
  function clues(sol, n) { var R = [], C = []; for (var i = 0; i < n; i++) { R.push(runs(rowOf(sol, n, i))); C.push(runs(colOf(sol, n, i))); } return { R: R, C: C }; }
  // All placements of the clue runs that agree with what is known (-1 unknown, 0 empty, 1 filled); returns the cells common to every placement.
  function solveLine(known, cl) {
    var n = known.length, can1 = new Array(n).fill(false), can0 = new Array(n).fill(false), cur = new Array(n), any = false;
    function place(k, pos) {
      if (k === cl.length) {
        for (var i = pos; i < n; i++) { if (known[i] === 1) return; }
        for (i = pos; i < n; i++) cur[i] = 0;
        any = true; for (i = 0; i < n; i++) { if (cur[i]) can1[i] = true; else can0[i] = true; } return;
      }
      var len = cl[k], rest = 0; for (var j = k + 1; j < cl.length; j++) rest += cl[j] + 1;
      for (var s = pos; s + len + rest <= n; s++) {
        var ok = true;
        for (i = pos; i < s; i++) if (known[i] === 1) { ok = false; break; }
        if (!ok) break;
        for (i = s; i < s + len; i++) if (known[i] === 0) { ok = false; break; }
        if (ok && s + len < n && known[s + len] === 1) ok = false;
        if (!ok) continue;
        for (i = pos; i < s; i++) cur[i] = 0;
        for (i = s; i < s + len; i++) cur[i] = 1;
        if (s + len < n) cur[s + len] = 0;
        place(k + 1, s + len + 1);
      }
    }
    place(0, 0);
    if (!any) return null;
    return known.map(function (v, i) { return can1[i] && !can0[i] ? 1 : can0[i] && !can1[i] ? 0 : -1; });
  }
  // True when line-by-line logic alone fills in the whole picture, so the puzzle has one answer and never needs guessing.
  function logicSolvable(cl, n) {
    var g = new Array(n * n).fill(-1), changed = true;
    while (changed) {
      changed = false;
      for (var y = 0; y < n; y++) { var r = solveLine(rowOf(g, n, y), cl.R[y]); if (!r) return false; for (var x = 0; x < n; x++) if (g[y * n + x] !== r[x]) { g[y * n + x] = r[x]; changed = true; } }
      for (x = 0; x < n; x++) { var c = solveLine(colOf(g, n, x), cl.C[x]); if (!c) return false; for (y = 0; y < n; y++) if (g[y * n + x] !== c[y]) { g[y * n + x] = c[y]; changed = true; } }
    }
    return g.indexOf(-1) < 0;
  }
  function makePuzzle(rnd, n) {
    for (var t = 0; t < 400; t++) {
      var d = 0.52 + rnd() * 0.12, sol = [];
      for (var i = 0; i < n * n; i++) sol.push(rnd() < d ? 1 : 0);
      var cl = clues(sol, n);
      if (logicSolvable(cl, n)) return { sol: sol, cl: cl };
    }
    var full = new Array(n * n).fill(1); return { sol: full, cl: clues(full, n) };
  }
  function lineOk(g, n, cl, isRow, i) { var a = runs(isRow ? rowOf(g, n, i) : colOf(g, n, i)), b = cl[isRow ? 'R' : 'C'][i]; return a.join(',') === b.join(','); }
  function solved(g, n, cl) { for (var i = 0; i < n; i++) if (!lineOk(g, n, cl, true, i) || !lineOk(g, n, cl, false, i)) return false; return true; }

  /* ---------- shell ---------- */
  var G, wrap, gridEl, cells = [], rowCl = [], colCl = [], infoEl, mode = 1, busy = false, drag = null;
  var s = TV.shell({
    slug: 'hidden-pixels', title: 'Hidden Pixels', cls: 'hp', stats: ['time'], label: true, noConfirm: true, hints: 3,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'mode', icon: 'pencil', label: TXT.fill, onClick: toggleMode },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save, onKey: key
  });
  var sizeB = s.addBtn({ id: 'size', icon: 'grid', label: TXT.size + ' 10', onClick: function () { var i = SIZES.indexOf(TV.store.get('hp_size', 10)); TV.store.set('hp_size', SIZES[(i + 1) % SIZES.length]); syncSize(); s.newGame(true, 'practice'); } });
  function syncSize() { sizeB.querySelector('span').textContent = TXT.size + ' ' + TV.store.get('hp_size', 10); }
  syncSize();
  wrap = TV.el('div', 'hp-wrap'); infoEl = TV.el('p', 'hp-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  function build() {
    var n = G.n; wrap.innerHTML = ''; cells = []; rowCl = []; colCl = [];
    gridEl = TV.el('div', 'hp-grid'); gridEl.style.setProperty('--n', n);
    gridEl.appendChild(TV.el('div', 'hp-corner'));
    for (var x = 0; x < n; x++) { var c = TV.el('div', 'hp-cc' + (x % 5 === 4 && x < n - 1 ? ' b5' : ''), G.cl.C[x].length ? G.cl.C[x].map(function (v) { return '<b>' + v + '</b>'; }).join('') : '<b>0</b>'); gridEl.appendChild(c); colCl.push(c); }
    for (var y = 0; y < n; y++) {
      var r = TV.el('div', 'hp-rc' + (y % 5 === 4 && y < n - 1 ? ' b5' : ''), G.cl.R[y].length ? G.cl.R[y].map(function (v) { return '<b>' + v + '</b>'; }).join('') : '<b>0</b>'); gridEl.appendChild(r); rowCl.push(r);
      for (x = 0; x < n; x++) {
        var e = TV.el('div', 'hp-cell' + (x % 5 === 4 && x < n - 1 ? ' r5' : '') + (y % 5 === 4 && y < n - 1 ? ' d5' : ''));
        e.dataset.i = y * n + x; gridEl.appendChild(e); cells.push(e);
      }
    }
    wrap.appendChild(gridEl); fit();
  }
  function begin(m) {
    var day = TV.dayNum();
    if (m === 'daily') {
      var sv = TV.store.get('hp_daily', null);
      if (sv && sv.day === day) G = sv;
      else { var p = makePuzzle(TV.rng(day * 104729 + 7), 10); G = { daily: true, day: day, n: 10, sol: p.sol, cl: p.cl, g: new Array(100).fill(0), hist: [], hints: 0, secs: 0, done: false }; }
    } else {
      var n = TV.store.get('hp_size', 10), q = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), n);
      G = { daily: false, n: n, sol: q.sol, cl: q.cl, g: new Array(n * n).fill(0), hist: [], hints: 0, secs: 0, done: false };
    }
    s.timer.reset(); s.timer.add(G.secs || 0);
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.hist.length > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice + ' ' + G.n + '×' + G.n);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    build(); paint();
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function paint() {
    var n = G.n, f = G.g.map(function (v) { return v === 1 ? 1 : 0; });
    for (var i = 0; i < cells.length; i++) { cells[i].classList.toggle('on', G.g[i] === 1); cells[i].classList.toggle('x', G.g[i] === 2); }
    for (i = 0; i < n; i++) { rowCl[i].classList.toggle('ok', lineOk(f, n, G.cl, true, i)); colCl[i].classList.toggle('ok', lineOk(f, n, G.cl, false, i)); }
    gridEl.classList.toggle('done', G.done);
    var filled = f.reduce(function (a, b) { return a + b; }, 0), need = G.sol.reduce(function (a, b) { return a + b; }, 0);
    infoEl.textContent = G.done ? TXT.done : G.hist.length ? filled + ' / ' + need : TXT.start;
  }
  function setCell(i, v) { if (G.g[i] === v) return false; G.g[i] = v; return true; }
  function cellAt(e) { var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.classList && t.classList.contains('hp-cell') ? +t.dataset.i : -1; }
  wrap.addEventListener('pointerdown', function (e) {
    if (!G || G.done || busy) return;
    var i = cellAt(e); if (i < 0) return; e.preventDefault();
    var m = e.button === 2 ? 2 : mode, cur = G.g[i], target = cur === m ? 0 : m;
    G.hist.push(G.g.slice()); if (G.hist.length > 60) G.hist.shift();
    drag = { target: target, m: m, start: i, axis: null, changed: false };
    if (setCell(i, target)) { drag.changed = true; target === 1 ? TV.sfx.place() : TV.sfx.flip(); }
    s.dirty(); paint();
  });
  wrap.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('pointermove', function (e) {
    if (!drag || !G) return;
    var i = cellAt(e); if (i < 0) return;
    var n = G.n, sx = drag.start % n, sy = (drag.start / n) | 0, x = i % n, y = (i / n) | 0;
    if (!drag.axis) { if (x !== sx) drag.axis = 'x'; else if (y !== sy) drag.axis = 'y'; else return; }
    var j = drag.axis === 'x' ? sy * n + x : y * n + sx;
    if (G.g[j] !== drag.target && (drag.target === 0 ? G.g[j] === drag.m : G.g[j] === 0)) { G.g[j] = drag.target; drag.changed = true; TV.sfx.click(); paint(); }
  });
  window.addEventListener('pointerup', function () {
    if (!drag) return; var d = drag; drag = null;
    if (!d.changed) G.hist.pop();
    save(); check();
  });
  function check() { var f = G.g.map(function (v) { return v === 1 ? 1 : 0; }); if (solved(f, G.n, G.cl)) finish(); }
  function toggleMode() { mode = mode === 1 ? 2 : 1; var b = s.btn.mode; b.querySelector('span').textContent = mode === 1 ? TXT.fill : TXT.cross; b.classList.toggle('on', mode === 2); }
  function key(k) { if (s.isOpen && s.isOpen()) return false; if (k === 'x' || k === 'X') { toggleMode(); return true; } return false; }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; G.g = G.hist.pop(); TV.sfx.flip(); paint(); save(); }
  function hint() {
    var n = G.n, wrong = [], open = [];
    for (var i = 0; i < n * n; i++) {
      var want = G.sol[i] ? 1 : 2;
      if (G.g[i] === 1 && !G.sol[i] || G.g[i] === 2 && G.sol[i]) wrong.push(i);
      else if (G.g[i] !== want && G.sol[i]) open.push(i);
    }
    var pickFrom = wrong.length ? wrong : open; if (!pickFrom.length) return;
    var j = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    G.hist.push(G.g.slice()); G.g[j] = G.sol[j] ? 1 : 2; G.hints++; s.dirty();
    s.toast(wrong.length ? TXT.hintFix : TXT.hintShow);
    cells[j].classList.add('hint'); setTimeout(function () { cells[j].classList.remove('hint'); }, 1600);
    paint(); save(); check();
  }
  function finish() {
    G.done = true; busy = true; s.timer.stop(); G.secs = s.timer.get(); save();
    for (var i = 0; i < G.g.length; i++) if (G.g[i] === 2) G.g[i] = 0;
    if (G.daily) { var st = TV.store.get('hp_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('hp_streak', st); }
    s.recordWin(G.secs, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(); save(); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('hp_streak', { n: 0 });
    var body = '<div class="gs-winrow"><div><span>' + T.time + '</span><b>' + TV.fmtTime(G.secs || 0) + '</b></div><div><span>' + TXT.hints + '</span><b>' + G.hints + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '<div><span>' + TXT.size + '</span><b>' + G.n + '×' + G.n + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '🖼️', title: TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var txt = 'Tappyverse Hidden Pixels #' + (G.day - 20801) + '\n🖼️ ' + TV.fmtTime(G.secs || 0) + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : ' · no hints') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/hidden-pixels/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (!G) return; if (!G.done) G.secs = s.timer.get(); TV.store.set(G.daily ? 'hp_daily' : 'hp_prac', G); }
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var maxR = 0, maxC = 0; G.cl.R.forEach(function (r) { maxR = Math.max(maxR, r.length || 1); }); G.cl.C.forEach(function (c) { maxC = Math.max(maxC, c.length || 1); });
    var c = Math.floor(Math.max(16, Math.min((W - 16) / (G.n + maxR * 0.62), (H - 56) / (G.n + maxC * 0.72), 44)));
    wrap.style.setProperty('--c', c + 'px');
  }
  window.addEventListener('beforeunload', save);
  begin('daily');
})();
