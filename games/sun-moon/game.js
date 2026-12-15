/* Sun & Moon: fill the grid with suns and moons. No more than two of the same side by side in a row or column, and every row and column holds as many suns as moons. One shared puzzle a day, with a unique solution. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var TXT = AR ? { daily: 'لغز اليوم', practice: 'تدريب', size: 'المقاس', done: 'حُلّ اللغز!', share: 'مشاركة', copied: 'تم النسخ!', next: 'لغز جديد بعد', again: 'لغز تدريب', start: 'اضغط خانة لتضع شمسًا ثم قمرًا. لا ثلاثة متشابهة متجاورة، وعدد الشموس يساوي عدد الأقمار في كل صف وعمود.', streak: 'السلسلة', stars: 'النجوم', hintTxt: 'تم كشف خانة صحيحة', fixTxt: 'تم تصحيح خانة خاطئة', three: 'ثلاثة متشابهة متجاورة', many: 'عدد زائد في صف أو عمود', sun: 'شمس', moon: 'قمر', empty: 'فارغة', given: 'ثابتة', left: 'خانات متبقية' }
    : { daily: 'Daily', practice: 'Practice', size: 'Size', done: 'Puzzle solved!', share: 'Share', copied: 'Copied to clipboard', next: 'Next puzzle in', again: 'Practice puzzle', start: 'Tap a square for a sun, again for a moon. No three alike in a line, and every row and column has as many suns as moons.', streak: 'Streak', stars: 'Stars', hintTxt: 'A correct square was revealed', fixTxt: 'A wrong square was corrected', three: 'Three alike in a line', many: 'Too many of one kind in a line', sun: 'sun', moon: 'moon', empty: 'empty', given: 'fixed', left: 'squares left' };
  var SIZES = [6, 8, 10];

  /* ---------- puzzle logic (0 = sun, 1 = moon, -1 = empty) ---------- */
  function line(n, k, row) { var a = []; for (var j = 0; j < n; j++) a.push(row ? k * n + j : j * n + k); return a; }
  function lines(n) { var L = []; for (var k = 0; k < n; k++) { L.push(line(n, k, true)); L.push(line(n, k, false)); } return L; }
  // Fill forced squares; returns false on a contradiction.
  function propagate(g, n, L) {
    var changed = true, h = n / 2;
    while (changed) {
      changed = false;
      for (var li = 0; li < L.length; li++) {
        var c = L[li], cnt = [0, 0], i, v;
        for (i = 0; i < n; i++) { v = g[c[i]]; if (v >= 0) cnt[v]++; }
        if (cnt[0] > h || cnt[1] > h) return false;
        for (i = 0; i < n; i++) {
          if (g[c[i]] >= 0) continue;
          var f = -1;
          if (i >= 2 && g[c[i - 1]] >= 0 && g[c[i - 1]] === g[c[i - 2]]) f = 1 - g[c[i - 1]];
          if (i <= n - 3 && g[c[i + 1]] >= 0 && g[c[i + 1]] === g[c[i + 2]]) { if (f >= 0 && f !== 1 - g[c[i + 1]]) return false; f = 1 - g[c[i + 1]]; }
          if (i >= 1 && i <= n - 2 && g[c[i - 1]] >= 0 && g[c[i - 1]] === g[c[i + 1]]) { if (f >= 0 && f !== 1 - g[c[i - 1]]) return false; f = 1 - g[c[i - 1]]; }
          if (f < 0) { if (cnt[0] === h) f = 1; else if (cnt[1] === h) f = 0; }
          if (f >= 0) { g[c[i]] = f; cnt[f]++; changed = true; if (cnt[f] > h) return false; }
        }
        for (i = 2; i < n; i++) if (g[c[i]] >= 0 && g[c[i]] === g[c[i - 1]] && g[c[i]] === g[c[i - 2]]) return false;
      }
    }
    return true;
  }
  // Count solutions up to `max`; the first one found goes in out.
  function count(g0, n, L, max, out) {
    var g = g0.slice(); if (!propagate(g, n, L)) return 0;
    var e = g.indexOf(-1);
    if (e < 0) { if (out && !out.s) out.s = g; return 1; }
    var tot = 0;
    for (var v = 0; v < 2 && tot < max; v++) { var h = g.slice(); h[e] = v; tot += count(h, n, L, max - tot, out); }
    return tot;
  }
  function makeSolution(rnd, n, L) {
    for (;;) {
      var g = new Array(n * n).fill(-1), ok = fill(g, 0);
      if (ok) return g;
    }
    function fill(g, i) {
      if (i === n * n) return true;
      if (g[i] >= 0) return fill(g, i + 1);
      var first = rnd() < 0.5 ? 0 : 1;
      for (var t = 0; t < 2; t++) {
        var h = g.slice(); h[i] = t ? 1 - first : first;
        if (propagate(h, n, L)) { if (fill(h, i + 1)) { for (var k = 0; k < g.length; k++) g[k] = h[k]; return true; } }
      }
      return false;
    }
  }
  function makePuzzle(rnd, n) {
    var L = lines(n), sol = makeSolution(rnd, n, L), g = sol.slice(), cells = [], i;
    for (i = 0; i < n * n; i++) cells.push(i);
    for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = cells[i]; cells[i] = cells[j]; cells[j] = x; }
    for (i = 0; i < cells.length; i++) { var k = cells[i], v = g[k]; g[k] = -1; if (!logical(g, n, L)) g[k] = v; }
    return { g: g, sol: sol };
  }
  // Solvable by reasoning alone: the rules above, plus "if this square were a sun, a line would break, so it is a moon".
  function logical(g0, n, L) {
    var g = g0.slice(); if (!propagate(g, n, L)) return false;
    for (;;) {
      var e = g.indexOf(-1); if (e < 0) return true;
      var moved = false;
      for (var i = 0; i < g.length && !moved; i++) {
        if (g[i] >= 0) continue;
        for (var v = 0; v < 2; v++) { var h = g.slice(); h[i] = v; if (!propagate(h, n, L)) { g[i] = 1 - v; if (!propagate(g, n, L)) return false; moved = true; break; } }
      }
      if (!moved) return false;
    }
  }
  function errors(g, n) {
    var bad = {}, L = lines(n), h = n / 2, why = '';
    L.forEach(function (c) {
      var cnt = [0, 0], i;
      for (i = 0; i < n; i++) if (g[c[i]] >= 0) cnt[g[c[i]]]++;
      for (var v = 0; v < 2; v++) if (cnt[v] > h) { why = why || 'many'; for (i = 0; i < n; i++) if (g[c[i]] === v) bad[c[i]] = 1; }
      for (i = 2; i < n; i++) if (g[c[i]] >= 0 && g[c[i]] === g[c[i - 1]] && g[c[i]] === g[c[i - 2]]) { why = 'three'; bad[c[i]] = bad[c[i - 1]] = bad[c[i - 2]] = 1; }
    });
    return { bad: bad, why: why };
  }
  function stars(h) { return h === 0 ? 3 : h === 1 ? 2 : 1; }

  /* ---------- shell ---------- */
  var G, wrap, gridEl, cells = [], infoEl, busy = false;
  var s = TV.shell({
    slug: 'sun-moon', title: 'Sun & Moon', cls: 'sm', stats: ['time'], label: true, noConfirm: true, hints: 3,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  var sizeB = s.addBtn({ id: 'size', icon: 'grid', label: TXT.size + ' 6', onClick: function () { var i = SIZES.indexOf(TV.store.get('sm_size', 6)); TV.store.set('sm_size', SIZES[(i + 1) % SIZES.length]); syncSize(); s.newGame(true, 'practice'); } });
  function syncSize() { sizeB.querySelector('span').textContent = TXT.size + ' ' + TV.store.get('sm_size', 6); }
  syncSize();
  wrap = TV.el('div', 'sm-wrap'); infoEl = TV.el('p', 'sm-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  function build() {
    var n = G.n; wrap.innerHTML = ''; cells = [];
    gridEl = TV.el('div', 'sm-grid'); gridEl.style.setProperty('--n', n);
    for (var i = 0; i < n * n; i++) {
      var b = TV.el('button', 'sm-cell' + (G.fixed[i] ? ' fixed' : '')); b.type = 'button'; b.dataset.i = i;
      gridEl.appendChild(b); cells.push(b);
    }
    wrap.appendChild(gridEl); fit();
  }
  function begin(m) {
    var day = TV.dayNum(), P, n;
    if (m === 'daily') {
      var sv = TV.store.get('sm_daily', null);
      if (sv && sv.day === day) G = sv;
      else { n = day % 3 === 0 ? 8 : 6; P = makePuzzle(TV.rng(day * 6151 + 29), n); G = fresh(P, n, true, day); }
    } else { n = TV.store.get('sm_size', 6); P = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), n); G = fresh(P, n, false); }
    s.hintsLeft = Math.max(0, 3 - G.hints); s.syncHint(); s._dirty = G.hist.length > 0; s._counted = s._dirty;
    s.timer.reset(); s.timer.add(G.secs || 0); if (!G.done && G.hist.length) s.timer.start();
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) + ' · ' + G.n + '×' + G.n : TXT.practice + ' ' + G.n + '×' + G.n);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    build(); paint(); save();
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function fresh(P, n, daily, day) { return { daily: daily, day: day, n: n, g: P.g.slice(), fixed: P.g.map(function (v) { return v >= 0 ? 1 : 0; }), sol: P.sol, hist: [], hints: 0, secs: 0, done: false }; }
  function paint() {
    var er = errors(G.g, G.n), left = 0;
    for (var i = 0; i < cells.length; i++) {
      var v = G.g[i]; if (v < 0) left++;
      cells[i].className = 'sm-cell' + (G.fixed[i] ? ' fixed' : '') + (v === 0 ? ' sun' : v === 1 ? ' moon' : '') + (er.bad[i] ? ' bad' : '') + (G.flash === i ? ' flash' : '');
      cells[i].textContent = v === 0 ? '☀' : v === 1 ? '☾' : '';
      cells[i].setAttribute('aria-label', (AR ? 'خانة ' : 'Square ') + (i % G.n + 1) + ',' + ((i / G.n | 0) + 1) + ': ' + (v === 0 ? TXT.sun : v === 1 ? TXT.moon : TXT.empty) + (G.fixed[i] ? ' (' + TXT.given + ')' : ''));
    }
    gridEl.classList.toggle('done', G.done);
    infoEl.textContent = G.done ? TXT.done : er.why ? (er.why === 'three' ? TXT.three : TXT.many) : G.hist.length ? left + ' ' + TXT.left : TXT.start;
    infoEl.classList.toggle('warn', !!er.why && !G.done);
  }
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('.sm-cell'); if (!b || !G || G.done || busy) return;
    var i = +b.dataset.i; if (G.fixed[i]) { TV.sfx.flip(); return; }
    set(i, G.g[i] === -1 ? 0 : G.g[i] === 0 ? 1 : -1);
  });
  function set(i, v) {
    G.hist.push([i, G.g[i]]); G.g[i] = v; G.flash = -1;
    if (!s.timer.running()) s.timer.start();
    s.dirty(); TV.sfx.click(); paint(); save();
    if (G.g.indexOf(-1) < 0 && !errors(G.g, G.n).why) finish();
  }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; var h = G.hist.pop(); G.g[h[0]] = h[1]; G.flash = -1; TV.sfx.flip(); paint(); save(); }
  function hint() {
    var wrong = [], empty = [], i;
    for (i = 0; i < G.g.length; i++) { if (G.g[i] >= 0 && G.g[i] !== G.sol[i]) wrong.push(i); else if (G.g[i] < 0) empty.push(i); }
    var pick = wrong.length ? wrong : empty; if (!pick.length) return;
    i = pick[Math.floor(Math.random() * pick.length)];
    G.hist.push([i, G.g[i]]); G.g[i] = G.sol[i]; G.fixed[i] = 1; G.hints++; G.flash = i;
    s.toast(wrong.length ? TXT.fixTxt : TXT.hintTxt); paint(); save();
    if (G.g.indexOf(-1) < 0 && !errors(G.g, G.n).why) finish();
  }
  function finish() {
    G.done = true; busy = true; s.timer.stop(); G.secs = s.timer.get(); save();
    if (G.daily) { var st = TV.store.get('sm_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('sm_streak', st); }
    s.recordWin(G.secs, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('sm_streak', { n: 0 }), n = stars(G.hints);
    var body = '<p class="ps-stars" aria-label="' + n + ' ' + TXT.stars + '">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></p>' +
      '<div class="gs-winrow"><div><span>' + T.time + '</span><b>' + TV.fmtTime(G.secs) + '</b></div><div><span>' + T.hint + '</span><b>' + G.hints + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '🌗', title: TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var n = stars(G.hints);
    var txt = 'Tappyverse Sun & Moon #' + (G.day - 20801) + ' (' + G.n + '×' + G.n + ')\n' + '⭐'.repeat(n) + ' ' + TV.fmtTime(G.secs) + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : '') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/sun-moon/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (G) { if (!G.done) G.secs = s.timer.get(); TV.store.set(G.daily ? 'sm_daily' : 'sm_prac', G); } }
  window.addEventListener('pagehide', save);
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var gap = G.n > 8 ? 3 : 4, c = Math.floor(Math.max(26, Math.min((W - 32 - (G.n - 1) * gap) / G.n, (H - 70 - (G.n - 1) * gap) / G.n, 64)));
    wrap.style.setProperty('--c', c + 'px'); wrap.style.setProperty('--gap', gap + 'px');
  }
  TV.SM = { makePuzzle: makePuzzle, count: count, lines: lines, errors: errors };
  begin('daily');
})();
