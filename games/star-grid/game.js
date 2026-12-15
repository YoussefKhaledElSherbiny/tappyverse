/* Star Grid: place one star in every row, column and coloured region, with no two stars touching. One shared puzzle a day, with exactly one answer. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var TXT = AR ? { daily: 'لغز اليوم', practice: 'تدريب', size: 'المقاس', done: 'كل النجوم في مكانها!', share: 'مشاركة', copied: 'تم النسخ!', next: 'لغز جديد بعد', again: 'لغز تدريب', start: 'ضع نجمة واحدة في كل صف وعمود ومنطقة ملوّنة، ولا تجعل نجمتين تتلامسان.', hintFix: 'تمت إزالة نجمة خاطئة', hintShow: 'تم كشف نجمة', streak: 'السلسلة', hints: 'التلميحات', stars: 'نجوم', clash: 'نجوم متعارضة' }
    : { daily: 'Daily', practice: 'Practice', size: 'Size', done: 'Every star is in place!', share: 'Share', copied: 'Copied to clipboard', next: 'Next puzzle in', again: 'Practice puzzle', start: 'Put one star in every row, column and coloured region. Stars may not touch, even diagonally.', hintFix: 'Removed a wrong star', hintShow: 'Revealed a star', streak: 'Streak', hints: 'Hints', stars: 'stars', clash: 'stars clash' };
  var SIZES = [5, 6, 8];
  var COLORS = ['#ffd6d6', '#ffe6bf', '#fff3b0', '#d6f5d0', '#cdeefa', '#d9dcff', '#f0d6ff', '#e6e1d6'];
  var N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /* ---------- puzzle logic ---------- */
  // Counts solutions (up to lim) by placing one star per row; returns the first one found.
  function count(reg, n, lim) {
    var usedC = new Array(n).fill(false), usedR = new Array(n).fill(false), cnt = 0, sol = null, pos = [];
    (function go(r, prev) {
      if (cnt >= lim) return;
      if (r === n) { cnt++; if (!sol) sol = pos.slice(); return; }
      for (var c = 0; c < n; c++) {
        if (usedC[c] || (prev >= 0 && Math.abs(c - prev) < 2)) continue;
        var g = reg[r * n + c]; if (usedR[g]) continue;
        usedC[c] = usedR[g] = true; pos.push(c); go(r + 1, c); pos.pop(); usedC[c] = usedR[g] = false;
      }
    })(0, -1);
    return { cnt: cnt, sol: sol };
  }
  function placeStars(rnd, n) {
    for (;;) {
      var p = [], used = new Array(n).fill(false), ok = true;
      for (var r = 0; r < n && ok; r++) {
        var opts = [];
        for (var c = 0; c < n; c++) if (!used[c] && (r === 0 || Math.abs(c - p[r - 1]) >= 2)) opts.push(c);
        if (!opts.length) ok = false; else { var k = opts[Math.floor(rnd() * opts.length)]; p.push(k); used[k] = true; }
      }
      if (ok) return p;
    }
  }
  function grow(rnd, n, p) {
    var reg = new Array(n * n).fill(-1), left = n * n - n;
    for (var r = 0; r < n; r++) reg[r * n + p[r]] = r;
    while (left) {
      var i = Math.floor(rnd() * n * n); if (reg[i] >= 0) continue;
      var x = i % n, y = (i / n) | 0, nb = [];
      N4.forEach(function (d) { var X = x + d[0], Y = y + d[1]; if (X >= 0 && Y >= 0 && X < n && Y < n && reg[Y * n + X] >= 0) nb.push(reg[Y * n + X]); });
      if (nb.length) { reg[i] = nb[Math.floor(rnd() * nb.length)]; left--; }
    }
    return reg;
  }
  function connected(reg, n, g) {
    var first = reg.indexOf(g), total = 0; if (first < 0) return false;
    for (var i = 0; i < n * n; i++) if (reg[i] === g) total++;
    var seen = {}, q = [first]; seen[first] = 1;
    for (var h = 0; h < q.length; h++) {
      var x = q[h] % n, y = (q[h] / n) | 0;
      N4.forEach(function (d) { var X = x + d[0], Y = y + d[1], j = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && reg[j] === g && !seen[j]) { seen[j] = 1; q.push(j); } });
    }
    return q.length === total;
  }
  // Grow regions around a hidden star layout, then nudge region borders until that layout is the only answer.
  function makePuzzle(rnd, n) {
    for (var t = 0; t < 300; t++) {
      var p = placeStars(rnd, n), reg = grow(rnd, n, p), star = {};
      for (var r = 0; r < n; r++) star[r * n + p[r]] = 1;
      for (var it = 0; it < 500; it++) {
        var res = count(reg, n, 2);
        if (res.cnt === 1) return { reg: reg, sol: p };
        var cand = [];
        for (r = 0; r < n; r++) { var i = r * n + res.sol[r]; if (!star[i]) cand.push(i); }
        if (!cand.length) break;
        var j = cand[Math.floor(rnd() * cand.length)], x = j % n, y = (j / n) | 0, nb = [];
        N4.forEach(function (d) { var X = x + d[0], Y = y + d[1]; if (X >= 0 && Y >= 0 && X < n && Y < n && reg[Y * n + X] !== reg[j]) nb.push(reg[Y * n + X]); });
        if (!nb.length) continue;
        var old = reg[j]; reg[j] = nb[Math.floor(rnd() * nb.length)];
        if (!connected(reg, n, old)) reg[j] = old;
      }
    }
    return null;
  }
  // Stars that break a rule: two in a row, column or region, or touching.
  function clashes(g, reg, n) {
    var bad = {}, st = [];
    for (var i = 0; i < n * n; i++) if (g[i] === 1) st.push(i);
    for (var a = 0; a < st.length; a++) for (var b = a + 1; b < st.length; b++) {
      var i1 = st[a], i2 = st[b], x1 = i1 % n, y1 = (i1 / n) | 0, x2 = i2 % n, y2 = (i2 / n) | 0;
      if (x1 === x2 || y1 === y2 || reg[i1] === reg[i2] || (Math.abs(x1 - x2) <= 1 && Math.abs(y1 - y2) <= 1)) { bad[i1] = bad[i2] = 1; }
    }
    return { bad: bad, stars: st.length };
  }
  function solved(g, reg, n) { var c = clashes(g, reg, n); return c.stars === n && !Object.keys(c.bad).length; }

  /* ---------- shell ---------- */
  var G, wrap, gridEl, cells = [], infoEl, busy = false;
  var s = TV.shell({
    slug: 'star-grid', title: 'Star Grid', cls: 'sg', stats: ['time'], label: true, noConfirm: true, hints: 3,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  var sizeB = s.addBtn({ id: 'size', icon: 'grid', label: TXT.size + ' 6', onClick: function () { var i = SIZES.indexOf(TV.store.get('sg_size', 6)); TV.store.set('sg_size', SIZES[(i + 1) % SIZES.length]); syncSize(); s.newGame(true, 'practice'); } });
  function syncSize() { sizeB.querySelector('span').textContent = TXT.size + ' ' + TV.store.get('sg_size', 6); }
  syncSize();
  wrap = TV.el('div', 'sg-wrap'); infoEl = TV.el('p', 'sg-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  function build() {
    var n = G.n; wrap.innerHTML = ''; cells = [];
    gridEl = TV.el('div', 'sg-grid'); gridEl.style.setProperty('--n', n);
    for (var i = 0; i < n * n; i++) {
      var x = i % n, y = (i / n) | 0, r = G.reg[i], cls = 'sg-cell';
      if (y === 0 || G.reg[i - n] !== r) cls += ' bt';
      if (x === n - 1 || G.reg[i + 1] !== r) cls += ' br';
      if (y === n - 1 || G.reg[i + n] !== r) cls += ' bb';
      if (x === 0 || G.reg[i - 1] !== r) cls += ' bl';
      var b = TV.el('button', cls); b.type = 'button'; b.dataset.i = i; b.style.background = COLORS[r % COLORS.length];
      b.setAttribute('aria-label', (AR ? 'مربع ' : 'Square ') + (x + 1) + ',' + (y + 1));
      gridEl.appendChild(b); cells.push(b);
    }
    wrap.appendChild(gridEl); fit();
  }
  function begin(m) {
    var day = TV.dayNum(), P;
    if (m === 'daily') {
      var sv = TV.store.get('sg_daily', null);
      if (sv && sv.day === day) G = sv;
      else { P = makePuzzle(TV.rng(day * 6151 + 17), 6); G = fresh(P, 6, true, day); }
    } else { var n = TV.store.get('sg_size', 6); P = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), n); G = fresh(P, n, false); }
    s.timer.reset(); s.timer.add(G.secs || 0);
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.hist.length > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice + ' ' + G.n + '×' + G.n);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    build(); paint();
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function fresh(P, n, daily, day) { return { daily: daily, day: day, n: n, reg: P.reg, sol: P.sol, g: new Array(n * n).fill(0), hist: [], hints: 0, secs: 0, done: false }; }
  function paint() {
    var c = clashes(G.g, G.reg, G.n);
    for (var i = 0; i < cells.length; i++) {
      var v = G.g[i]; cells[i].classList.toggle('star', v === 1); cells[i].classList.toggle('dot', v === 2); cells[i].classList.toggle('bad', !!c.bad[i]);
      cells[i].textContent = v === 1 ? '★' : v === 2 ? '•' : '';
    }
    gridEl.classList.toggle('done', G.done);
    var nb = Object.keys(c.bad).length;
    infoEl.textContent = G.done ? TXT.done : nb ? nb + ' ' + TXT.clash : G.hist.length ? c.stars + ' / ' + G.n + ' ' + TXT.stars : TXT.start;
  }
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('.sg-cell'); if (!b || !G || G.done || busy) return;
    var i = +b.dataset.i, v = G.g[i];
    G.hist.push(G.g.slice()); if (G.hist.length > 80) G.hist.shift();
    G.g[i] = v === 0 ? 2 : v === 2 ? 1 : 0;
    G.g[i] === 1 ? TV.sfx.place() : TV.sfx.flip();
    s.dirty(); paint(); save(); check();
  });
  wrap.addEventListener('contextmenu', function (e) {
    var b = e.target.closest('.sg-cell'); if (!b) return; e.preventDefault(); if (!G || G.done || busy) return;
    var i = +b.dataset.i; G.hist.push(G.g.slice()); G.g[i] = G.g[i] === 1 ? 0 : 1; TV.sfx.place(); s.dirty(); paint(); save(); check();
  });
  function check() { if (solved(G.g, G.reg, G.n)) finish(); }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; G.g = G.hist.pop(); TV.sfx.flip(); paint(); save(); }
  function hint() {
    var n = G.n, wrong = [], open = [];
    for (var r = 0; r < n; r++) for (var x = 0; x < n; x++) {
      var i = r * n + x, isStar = G.sol[r] === x;
      if (G.g[i] === 1 && !isStar) wrong.push(i); else if (isStar && G.g[i] !== 1) open.push(i);
    }
    var from = wrong.length ? wrong : open; if (!from.length) return;
    var j = from[Math.floor(Math.random() * from.length)];
    G.hist.push(G.g.slice()); G.g[j] = wrong.length ? 2 : 1; G.hints++; s.dirty();
    s.toast(wrong.length ? TXT.hintFix : TXT.hintShow);
    cells[j].classList.add('hint'); setTimeout(function () { cells[j].classList.remove('hint'); }, 1600);
    paint(); save(); check();
  }
  function finish() {
    G.done = true; busy = true; s.timer.stop(); G.secs = s.timer.get();
    for (var i = 0; i < G.g.length; i++) if (G.g[i] === 2) G.g[i] = 0;
    save();
    if (G.daily) { var st = TV.store.get('sg_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('sg_streak', st); }
    s.recordWin(G.secs, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('sg_streak', { n: 0 });
    var body = '<div class="gs-winrow"><div><span>' + T.time + '</span><b>' + TV.fmtTime(G.secs || 0) + '</b></div><div><span>' + TXT.hints + '</span><b>' + G.hints + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '<div><span>' + TXT.size + '</span><b>' + G.n + '×' + G.n + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '⭐', title: TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var txt = 'Tappyverse Star Grid #' + (G.day - 20801) + '\n⭐ ' + TV.fmtTime(G.secs || 0) + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : ' · no hints') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/star-grid/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (!G) return; if (!G.done) G.secs = s.timer.get(); TV.store.set(G.daily ? 'sg_daily' : 'sg_prac', G); }
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var c = Math.floor(Math.max(28, Math.min((W - 28) / G.n, (H - 64) / G.n, 64)));
    wrap.style.setProperty('--c', c + 'px');
  }
  window.addEventListener('beforeunload', save);
  begin('daily');
})();
