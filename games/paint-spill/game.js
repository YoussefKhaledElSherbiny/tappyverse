/* Paint Spill: flood the board with one colour in as few moves as you can. One shared board a day, with a par to beat. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var N = 12, K = 6, CELLS = N * N;
  var COLS = ['#e5484d', '#ff9f1a', '#ffd23f', '#2fbf71', '#3b82f6', '#9b5de5'];
  var NAMES = AR ? ['الأحمر', 'البرتقالي', 'الأصفر', 'الأخضر', 'الأزرق', 'البنفسجي'] : ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'];
  var TXT = AR ? { daily: 'تحدي اليوم', practice: 'تدريب', par: 'المعدل', done: 'لوّنت اللوحة كلها!', under: 'أقل من المعدل!', on: 'على المعدل تمامًا', over: 'فوق المعدل', share: 'مشاركة', copied: 'تم النسخ!', next: 'لوحة جديدة بعد', again: 'لوحة تدريب', reset: 'إعادة', pick: 'اختر لونًا لتوسيع البقعة من الزاوية.', hintTxt: 'جرّب ', stars: 'النجوم' }
    : { daily: 'Daily', practice: 'Practice', par: 'Par', done: 'Board filled!', under: 'Under par!', on: 'Right on par', over: 'Over par', share: 'Share', copied: 'Copied to clipboard', next: 'Next board in', again: 'Practice board', reset: 'Reset', pick: 'Pick a colour to grow the spill from the corner.', hintTxt: 'Try ', stars: 'Stars' };

  /* ---------- puzzle logic ---------- */
  function makeBoard(rnd) { var b = []; for (var i = 0; i < CELLS; i++) b.push(Math.floor(rnd() * K)); return b; }
  // Cells joined to the top-left corner through the corner's colour, with their distance (for the ripple).
  function region(b) {
    var c = b[0], dist = new Int16Array(CELLS).fill(-1), q = [0], out = []; dist[0] = 0;
    for (var h = 0; h < q.length; h++) {
      var i = q[h], x = i % N, y = (i / N) | 0; out.push(i);
      var nb = [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, y > 0 ? i - N : -1, y < N - 1 ? i + N : -1];
      for (var k = 0; k < 4; k++) { var j = nb[k]; if (j >= 0 && dist[j] < 0 && b[j] === c) { dist[j] = dist[i] + 1; q.push(j); } }
    }
    return { cells: out, dist: dist };
  }
  function apply(b, c) { var nb = b.slice(), r = region(b).cells; for (var i = 0; i < r.length; i++) nb[r[i]] = c; return nb; }
  function size(b) { return region(b).cells.length; }
  // Greedy player with two moves of look-ahead. Its move count is the day's par; its first choice is the hint.
  function bestMove(b) {
    var best = -1, bs = -1;
    for (var c = 0; c < K; c++) {
      if (c === b[0]) continue;
      var b1 = apply(b, c), s1 = size(b1); if (s1 === size(b)) continue;
      if (s1 === CELLS) return c;
      var s2 = s1;
      for (var d = 0; d < K; d++) { if (d === c) continue; var s = size(apply(b1, d)); if (s > s2) s2 = s; }
      var score = s2 * 1000 + s1;
      if (score > bs) { bs = score; best = c; }
    }
    return best;
  }
  function par(b) { var n = 0; while (size(b) < CELLS && n < 80) { b = apply(b, bestMove(b)); n++; } return n; }
  function stars(moves, p) { return moves <= p ? 3 : moves <= p + 3 ? 2 : 1; }

  /* ---------- shell ---------- */
  var G, cellsEl = [], gridEl, palEl, infoEl, busy = false;
  var s = TV.shell({
    slug: 'paint-spill', title: 'Paint Spill', cls: 'ps', stats: ['moves', 'par'], label: true, noConfirm: true, hints: 3, noTime: true,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'reset', icon: 'new', label: TXT.reset, onClick: reset },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save, onKey: key
  });
  s.root.querySelector('[data-k="par"]').previousSibling.textContent = TXT.par;
  var wrap = TV.el('div', 'ps-wrap');
  gridEl = TV.el('div', 'ps-grid'); palEl = TV.el('div', 'ps-pal'); infoEl = TV.el('p', 'ps-info', TXT.pick);
  for (var i = 0; i < CELLS; i++) { var c = TV.el('div', 'ps-cell'); c.dataset.i = i; gridEl.appendChild(c); cellsEl.push(c); }
  COLS.forEach(function (col, k) {
    var b = TV.el('button', 'ps-sw', '<span>' + (k + 1) + '</span>'); b.type = 'button'; b.dataset.c = k; b.style.setProperty('--sw', col);
    b.setAttribute('aria-label', NAMES[k]); palEl.appendChild(b);
  });
  [gridEl, palEl, infoEl].forEach(function (e) { wrap.appendChild(e); }); s.board.appendChild(wrap);
  palEl.addEventListener('click', function (e) { var b = e.target.closest('.ps-sw'); if (b) pick(+b.dataset.c); });
  gridEl.addEventListener('click', function (e) { var c = e.target.closest('.ps-cell'); if (c && G) pick(G.cur[+c.dataset.i]); });

  function begin(mode) {
    var day = TV.dayNum();
    if (mode === 'daily') {
      var sv = TV.store.get('ps_daily', null);
      if (sv && sv.day === day) G = sv;
      else { var b = makeBoard(TV.rng(day * 7919 + 13)); G = { daily: true, day: day, start: b, cur: b.slice(), hist: [], moves: 0, hints: 0, par: par(b), done: false }; }
    } else { var p = makeBoard(TV.rng(Math.floor(Math.random() * 1e9))); G = { daily: false, start: p, cur: p.slice(), hist: [], moves: 0, hints: 0, par: par(p), done: false }; }
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.moves > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    paint(null); if (G.done && G.daily) setTimeout(result, 300);
  }
  function paint(dist) {
    var own = region(G.cur);
    for (var i = 0; i < CELLS; i++) {
      var e = cellsEl[i], d = dist && dist[i] >= 0 ? dist[i] : 0;
      e.style.transitionDelay = dist ? Math.min(d * 18, 500) + 'ms' : '0ms';
      e.style.backgroundColor = COLS[G.cur[i]];
      e.classList.toggle('own', own.dist[i] >= 0);
    }
    palEl.querySelectorAll('.ps-sw').forEach(function (b, k) { b.classList.toggle('cur', k === G.cur[0]); b.disabled = G.done; });
    s.set('moves', G.moves); s.set('par', G.par);
    infoEl.textContent = G.done ? (G.moves < G.par ? TXT.under : G.moves === G.par ? TXT.on : TXT.over) : G.moves ? own.cells.length + ' / ' + CELLS : TXT.pick;
  }
  function pick(c) {
    if (busy || !G || G.done || c === G.cur[0] || c == null) return;
    var before = size(G.cur), nb = apply(G.cur, c), after = region(nb);
    G.hist.push(G.cur); G.cur = nb; G.moves++; s.dirty();
    after.cells.length > before ? TV.sfx.place() : TV.sfx.flip();
    paint(after.dist); save();
    if (after.cells.length === CELLS) finish();
  }
  function key(k) { if (/^[1-6]$/.test(k)) { pick(+k - 1); return true; } return false; }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; G.cur = G.hist.pop(); G.moves--; TV.sfx.flip(); paint(null); save(); }
  function reset() { if (busy || !G || G.done || !G.hist.length) return; G.cur = G.start.slice(); G.hist = []; G.moves = 0; TV.sfx.flip(); paint(null); save(); }
  function hint() {
    var c = bestMove(G.cur); if (c < 0) return;
    G.hints++; s.toast(TXT.hintTxt + NAMES[c].toLowerCase());
    var b = palEl.querySelector('[data-c="' + c + '"]'); if (b) { b.classList.add('hint'); setTimeout(function () { b.classList.remove('hint'); }, 1600); }
  }
  function finish() {
    G.done = true; busy = true; save();
    var bk = G.daily ? 'ps_best_daily' : 'ps_best', best = TV.store.get(bk, 0);
    if (!best || G.moves < best) TV.store.set(bk, G.moves);
    if (G.daily) { var st = TV.store.get('ps_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('ps_streak', st); }
    s.recordWin && s.recordWin(0, null);
    TV.sfx.win(); s.confetti();
    TV.track('game_win', { game: 'paint-spill', moves: G.moves, par: G.par, daily: G.daily });
    setTimeout(function () { busy = false; paint(null); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('ps_streak', { n: 0 }), n = stars(G.moves, G.par);
    var body = '<p class="ps-stars" aria-label="' + n + ' ' + TXT.stars + '">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></p>' +
      '<div class="gs-winrow"><div><span>' + T.moves + '</span><b>' + G.moves + '</b></div><div><span>' + TXT.par + '</span><b>' + G.par + '</b></div>' +
      (G.daily ? '<div><span>' + (AR ? 'السلسلة' : 'Streak') + '</span><b>' + st.n + '</b></div>' : '<div><span>' + T.hint + '</span><b>' + G.hints + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '🎨', title: G.moves < G.par ? TXT.under : TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var n = stars(G.moves, G.par), diff = G.moves - G.par;
    var txt = 'Tappyverse Paint Spill #' + (G.day - 20801) + '\n' + '⭐'.repeat(n) + ' ' + G.moves + ' moves (par ' + G.par + (diff < 0 ? ', ' + diff : diff > 0 ? ', +' + diff : '') + ')' + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : '') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/paint-spill/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (G) TV.store.set(G.daily ? 'ps_daily' : 'ps_prac', G); }
  function fit() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var c = Math.floor(Math.max(18, Math.min((W - 24) / N, (H - 120) / N, 46)));
    wrap.style.setProperty('--c', c + 'px');
  }
  fit();
  begin('daily');
})();
