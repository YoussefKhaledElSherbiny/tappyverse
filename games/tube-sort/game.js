/* Tube Sort: pour coloured balls between tubes until every tube holds one colour. One shared board a day, with an exact par. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar', CAP = 4;
  var TXT = AR ? { daily: 'لوحة اليوم', practice: 'تدريب', par: 'المعدل', done: 'رتّبت كل الألوان!', perfect: 'حل مثالي!', share: 'مشاركة', copied: 'تم النسخ!', next: 'لوحة جديدة بعد', again: 'لوحة تدريب', start: 'اضغط أنبوبًا ثم أنبوبًا آخر لتصب الكرات العلوية. اجعل كل أنبوب بلون واحد.', streak: 'السلسلة', stars: 'النجوم', hintTxt: 'صُبّ من الأنبوب المحدد إلى الأنبوب المضيء', left: 'أقل عدد متبقٍّ من الحركات: ', stuck: 'لا يوجد حل من هنا. تراجع خطوة أو أكثر.', lv: ['سهل', 'متوسط', 'صعب', 'خبير'], tube: 'أنبوب', empty: 'فارغ' }
    : { daily: 'Daily', practice: 'Practice', par: 'Par', done: 'All colours sorted!', perfect: 'Perfect solve!', share: 'Share', copied: 'Copied to clipboard', next: 'Next board in', again: 'Practice board', start: 'Tap a tube, then another tube to pour the top balls. Make every tube one colour.', streak: 'Streak', stars: 'Stars', hintTxt: 'Pour from the lifted tube into the glowing one', left: 'Fewest moves left: ', stuck: 'No solution from here. Undo a move or two.', lv: ['Easy', 'Medium', 'Hard', 'Expert'], tube: 'Tube', empty: 'empty' };
  var COL = ['#e5484d', '#3b82f6', '#22c55e', '#f5b301', '#a855f7', '#f97316', '#14b8a6'];
  var SYM = ['●', '▲', '■', '◆', '★', '✚', '⬣'];
  var CN = AR ? ['أحمر', 'أزرق', 'أخضر', 'أصفر', 'بنفسجي', 'برتقالي', 'فيروزي'] : ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'teal'];
  var LVC = [4, 5, 6, 7];

  /* ---------- logic ---------- */
  function key(t) { return t.map(function (x) { return x.join(''); }).sort().join('|'); }
  function topRun(a) { var c = a[a.length - 1], n = 0; for (var k = a.length - 1; k >= 0 && a[k] === c; k--) n++; return n; }
  function canPour(t, i, j) {
    var a = t[i], b = t[j]; if (i === j || !a.length || b.length >= CAP) return 0;
    var c = a[a.length - 1]; if (b.length && b[b.length - 1] !== c) return 0;
    return Math.min(topRun(a), CAP - b.length);
  }
  function moves(t) {
    var out = [];
    for (var i = 0; i < t.length; i++) for (var j = 0; j < t.length; j++) {
      var n = canPour(t, i, j); if (!n) continue;
      if (!t[j].length && topRun(t[i]) === t[i].length) continue; // moving a one-colour tube into an empty one changes nothing
      out.push([i, j, n]);
    }
    return out;
  }
  function apply(t, m) { var u = t.map(function (x) { return x.slice(); }); for (var k = 0; k < m[2]; k++) u[m[1]].push(u[m[0]].pop()); return u; }
  function solved(t) { return t.every(function (x) { return !x.length || (x.length === CAP && x.every(function (y) { return y === x[0]; })); }); }
  // Breadth-first search: the true fewest pours, and the first pour of one shortest solution.
  function solve(t, limit) {
    limit = limit || 2000000;
    if (solved(t)) return { d: 0, first: null };
    var seen = {}; seen[key(t)] = 1; var q = [[t, null]], d = 0, size = 1;
    while (q.length) {
      var nq = []; d++;
      for (var a = 0; a < q.length; a++) {
        var ms = moves(q[a][0]);
        for (var b = 0; b < ms.length; b++) {
          var u = apply(q[a][0], ms[b]), k = key(u); if (seen[k]) continue;
          var first = q[a][1] || ms[b];
          if (solved(u)) return { d: d, first: first };
          seen[k] = 1; size++; nq.push([u, first]);
          if (size > limit) return null;
        }
      }
      q = nq;
    }
    return { d: -1, first: null };
  }
  function makePuzzle(rnd, n) {
    for (var tries = 0; tries < 50; tries++) {
      var balls = []; for (var c = 0; c < n; c++) for (var k = 0; k < CAP; k++) balls.push(c);
      for (var i = balls.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = balls[i]; balls[i] = balls[j]; balls[j] = x; }
      var t = []; for (c = 0; c < n; c++) t.push(balls.slice(c * CAP, c * CAP + CAP)); t.push([], []);
      if (t.some(function (a) { return a.length && a.every(function (y) { return y === a[0]; }); })) continue;
      var s = solve(t); if (s && s.d > 0) return { t: t, par: s.d };
    }
    return null;
  }
  function stars(m, par) { return m <= par ? 3 : m <= par + Math.max(3, Math.ceil(par * 0.3)) ? 2 : 1; }

  /* ---------- shell ---------- */
  var G, wrap, boardEl, infoEl, sel = -1, hint = null, busy = false;
  var s = TV.shell({
    slug: 'tube-sort', title: 'Tube Sort', cls: 'tsrt', stats: ['moves', 'par'], label: true, noConfirm: true, hints: 3, noTime: true,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(doHint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  var lvB = s.addBtn({ id: 'level', icon: 'grid', label: TXT.lv[1], onClick: function () { TV.store.set('tsrt_lv', (TV.store.get('tsrt_lv', 1) + 1) % 4); syncLv(); s.newGame(true, 'practice'); } });
  function syncLv() { lvB.querySelector('span').textContent = TXT.lv[TV.store.get('tsrt_lv', 1)]; }
  syncLv();
  s.root.querySelector('[data-k="par"]').previousSibling.textContent = TXT.par;
  wrap = TV.el('div', 'tsrt-wrap'); infoEl = TV.el('p', 'tsrt-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  function begin(m) {
    var day = TV.dayNum(), P;
    if (m === 'daily') {
      var sv = TV.store.get('tsrt_daily', null);
      if (sv && sv.day === day) G = sv;
      else { P = makePuzzle(TV.rng(day * 4129 + 3), 6); G = fresh(P, true, day); }
    } else { P = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), LVC[TV.store.get('tsrt_lv', 1)]); G = fresh(P, false); }
    sel = -1; hint = null;
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.moves > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice + ' · ' + TXT.lv[TV.store.get('tsrt_lv', 1)]);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    paint(); fit();
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function fresh(P, daily, day) { return { daily: daily, day: day, t: P.t.map(function (x) { return x.slice(); }), hist: [], moves: 0, hints: 0, par: P.par, done: false }; }
  function paint() {
    var h = '';
    G.t.forEach(function (a, i) {
      var full = a.length === CAP && a.every(function (y) { return y === a[0]; });
      var cls = 'tsrt-tube' + (i === sel ? ' sel' : '') + (hint && hint[0] === i ? ' hfrom' : '') + (hint && hint[1] === i ? ' hto' : '') + (full ? ' full' : '');
      var lab = TXT.tube + ' ' + (i + 1) + ': ' + (a.length ? a.map(function (c) { return CN[c]; }).join(', ') : TXT.empty);
      h += '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="' + lab + '">';
      for (var k = CAP - 1; k >= 0; k--) h += k < a.length ? '<span class="tsrt-ball" style="--b:' + COL[a[k]] + '">' + SYM[a[k]] + '</span>' : '<span class="tsrt-slot"></span>';
      h += '</button>';
    });
    if (!boardEl) { boardEl = TV.el('div', 'tsrt-board'); wrap.appendChild(boardEl); }
    boardEl.innerHTML = h; boardEl.classList.toggle('done', G.done);
    s.set('moves', G.moves); s.set('par', G.par);
    if (G.done) infoEl.textContent = G.moves <= G.par ? TXT.perfect : TXT.done;
    else if (!G.moves) infoEl.textContent = TXT.start;
    else { var r = solve(G.t, 300000); infoEl.textContent = !r ? '' : r.d < 0 ? TXT.stuck : TXT.left + r.d; }
    fit();
  }
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('.tsrt-tube'); if (!b || !G || G.done || busy) return;
    var i = +b.dataset.i;
    if (sel < 0) { if (G.t[i].length) { sel = i; TV.sfx.click(); paint(); } return; }
    if (sel === i) { sel = -1; paint(); return; }
    var n = canPour(G.t, sel, i);
    if (!n) { sel = G.t[i].length ? i : -1; TV.sfx.click(); paint(); return; }
    G.hist.push([sel, i, n]); G.t = apply(G.t, [sel, i, n]); G.moves++; sel = -1; hint = null;
    s.dirty(); TV.sfx.place(); paint(); save();
    if (solved(G.t)) finish();
  });
  function undo() {
    if (busy || !G || G.done || !G.hist.length) return;
    var m = G.hist.pop(); G.t = apply(G.t, [m[1], m[0], m[2]]); G.moves--; sel = -1; hint = null; TV.sfx.flip(); paint(); save();
  }
  function doHint() {
    var r = solve(G.t); if (!r || !r.first) { s.toast(TXT.stuck); return; }
    hint = r.first; sel = -1; G.hints++; s.toast(TXT.hintTxt); paint(); save();
  }
  function finish() {
    G.done = true; busy = true; save();
    if (G.daily) { var st = TV.store.get('tsrt_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('tsrt_streak', st); }
    s.recordWin(0, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('tsrt_streak', { n: 0 }), n = stars(G.moves, G.par);
    var body = '<p class="ps-stars" aria-label="' + n + ' ' + TXT.stars + '">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></p>' +
      '<div class="gs-winrow"><div><span>' + T.moves + '</span><b>' + G.moves + '</b></div><div><span>' + TXT.par + '</span><b>' + G.par + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '<div><span>' + T.hint + '</span><b>' + G.hints + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '🧪', title: G.moves <= G.par ? TXT.perfect : TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var n = stars(G.moves, G.par), diff = G.moves - G.par;
    var txt = 'Tappyverse Tube Sort #' + (G.day - 20801) + '\n' + '⭐'.repeat(n) + ' ' + G.moves + ' pours (par ' + G.par + (diff > 0 ? ', +' + diff : '') + ')' + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : '') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/tube-sort/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (G) TV.store.set(G.daily ? 'tsrt_daily' : 'tsrt_prac', G); }
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var n = G.t.length, rows = n > 6 && W < 600 ? 2 : 1, per = Math.ceil(n / rows);
    var bw = Math.floor(Math.max(24, Math.min((W - 24 - per * 10) / per - 8, (H - 70 - rows * 30) / rows / CAP - 6, 46)));
    wrap.style.setProperty('--ball', bw + 'px'); wrap.style.setProperty('--per', per);
  }
  begin('daily');
})();
