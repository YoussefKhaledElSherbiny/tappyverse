/* Glow Grid: tapping a tile flips it and the tiles beside it. Light up the whole board in as few taps as you can. One shared board a day, with a par to beat. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var TXT = AR ? { daily: 'لوحة اليوم', practice: 'تدريب', size: 'المقاس', par: 'المعدل', done: 'أضاءت اللوحة كلها!', under: 'أقل من المعدل!', on: 'على المعدل تمامًا', share: 'مشاركة', copied: 'تم النسخ!', next: 'لوحة جديدة بعد', again: 'لوحة تدريب', start: 'اضغط مربعًا ليتبدل هو والمربعات المجاورة له. أضئ كل المربعات.', streak: 'السلسلة', stars: 'النجوم', hintTxt: 'المربع المضيء بالإطار جزء من أقصر حل', lit: 'مضاء' }
    : { daily: 'Daily', practice: 'Practice', size: 'Size', par: 'Par', done: 'The whole board is glowing!', under: 'Under par!', on: 'Right on par', share: 'Share', copied: 'Copied to clipboard', next: 'Next board in', again: 'Practice board', start: 'Tap a tile to flip it and the tiles next to it. Light up every tile.', streak: 'Streak', stars: 'Stars', hintTxt: 'The outlined tile is part of a shortest solution', lit: 'lit' };
  var SIZES = [4, 5, 6];

  /* ---------- puzzle logic ---------- */
  function press(g, n, i) {
    var x = i % n, y = (i / n) | 0;
    g[i] ^= 1;
    if (x > 0) g[i - 1] ^= 1; if (x < n - 1) g[i + 1] ^= 1;
    if (y > 0) g[i - n] ^= 1; if (y < n - 1) g[i + n] ^= 1;
  }
  // Fewest taps that light every tile, found by solving the board as equations mod 2 and trying every free choice.
  function solve(g, n) {
    var N = n * n, rows = [], i, j, k;
    for (i = 0; i < N; i++) {
      var r = new Array(N + 1).fill(0), x = i % n, y = (i / n) | 0;
      r[i] = 1; if (x > 0) r[i - 1] = 1; if (x < n - 1) r[i + 1] = 1; if (y > 0) r[i - n] = 1; if (y < n - 1) r[i + n] = 1;
      r[N] = 1 - g[i]; rows.push(r);
    }
    var piv = [], row = 0;
    for (var col = 0; col < N && row < N; col++) {
      var p = -1; for (i = row; i < N; i++) if (rows[i][col]) { p = i; break; }
      if (p < 0) continue;
      var t = rows[p]; rows[p] = rows[row]; rows[row] = t;
      for (i = 0; i < N; i++) if (i !== row && rows[i][col]) for (k = col; k <= N; k++) rows[i][k] ^= rows[row][k];
      piv.push(col); row++;
    }
    for (i = row; i < N; i++) if (rows[i][N]) return null;
    var isPiv = {}; piv.forEach(function (c) { isPiv[c] = 1; });
    var free = []; for (j = 0; j < N; j++) if (!isPiv[j]) free.push(j);
    var best = null;
    for (var m = 0; m < (1 << free.length); m++) {
      var s = new Array(N).fill(0);
      free.forEach(function (f, b) { s[f] = (m >> b) & 1; });
      for (i = 0; i < piv.length; i++) { var v = rows[i][N]; free.forEach(function (f) { if (rows[i][f] && s[f]) v ^= 1; }); s[piv[i]] = v; }
      var c = s.reduce(function (a, b) { return a + b; }, 0);
      if (!best || c < best.c) best = { s: s, c: c };
    }
    return best;
  }
  function makePuzzle(rnd, n) {
    var want = (n === 4 ? 4 : n === 5 ? 7 : 10) + Math.floor(rnd() * 4);
    for (var t = 0; t < 200; t++) {
      var g = new Array(n * n).fill(1), cells = [];
      for (var i = 0; i < n * n; i++) cells.push(i);
      for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = cells[i]; cells[i] = cells[j]; cells[j] = x; }
      for (i = 0; i < want; i++) press(g, n, cells[i]);
      var sol = solve(g, n);
      if (sol && sol.c >= want - 1 && g.indexOf(0) >= 0) return { g: g, par: sol.c };
    }
    return { g: g, par: solve(g, n).c };
  }
  function stars(moves, par) { return moves <= par ? 3 : moves <= par + Math.ceil(par * 0.5) ? 2 : 1; }

  /* ---------- shell ---------- */
  var G, wrap, gridEl, tiles = [], infoEl, busy = false, hintAt = -1;
  var s = TV.shell({
    slug: 'glow-grid', title: 'Glow Grid', cls: 'gg', stats: ['moves', 'par'], label: true, noConfirm: true, hints: 3, noTime: true,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  var sizeB = s.addBtn({ id: 'size', icon: 'grid', label: TXT.size + ' 5', onClick: function () { var i = SIZES.indexOf(TV.store.get('gg_size', 5)); TV.store.set('gg_size', SIZES[(i + 1) % SIZES.length]); syncSize(); s.newGame(true, 'practice'); } });
  function syncSize() { sizeB.querySelector('span').textContent = TXT.size + ' ' + TV.store.get('gg_size', 5); }
  syncSize();
  s.root.querySelector('[data-k="par"]').previousSibling.textContent = TXT.par;
  wrap = TV.el('div', 'gg-wrap'); infoEl = TV.el('p', 'gg-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  function build() {
    var n = G.n; wrap.innerHTML = ''; tiles = [];
    gridEl = TV.el('div', 'gg-grid'); gridEl.style.setProperty('--n', n);
    for (var i = 0; i < n * n; i++) {
      var b = TV.el('button', 'gg-tile'); b.type = 'button'; b.dataset.i = i;
      gridEl.appendChild(b); tiles.push(b);
    }
    wrap.appendChild(gridEl); fit();
  }
  function begin(m) {
    var day = TV.dayNum(), P;
    if (m === 'daily') {
      var sv = TV.store.get('gg_daily', null);
      if (sv && sv.day === day) G = sv;
      else { P = makePuzzle(TV.rng(day * 3253 + 11), 5); G = fresh(P, 5, true, day); }
    } else { var n = TV.store.get('gg_size', 5); P = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), n); G = fresh(P, n, false); }
    hintAt = -1;
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.moves > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice + ' ' + G.n + '×' + G.n);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    build(); paint();
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function fresh(P, n, daily, day) { return { daily: daily, day: day, n: n, g: P.g.slice(), hist: [], moves: 0, hints: 0, par: P.par, done: false }; }
  function paint() {
    var on = 0;
    for (var i = 0; i < tiles.length; i++) {
      var v = G.g[i]; on += v; tiles[i].classList.toggle('on', !!v); tiles[i].classList.toggle('hint', i === hintAt);
      tiles[i].setAttribute('aria-label', (AR ? 'مربع ' : 'Tile ') + (i % G.n + 1) + ',' + ((i / G.n | 0) + 1) + (v ? ' ' + TXT.lit : ''));
    }
    gridEl.classList.toggle('done', G.done);
    s.set('moves', G.moves); s.set('par', G.par);
    infoEl.textContent = G.done ? (G.moves < G.par ? TXT.under : G.moves === G.par ? TXT.on : TXT.done) : G.moves ? on + ' / ' + G.n * G.n : TXT.start;
  }
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('.gg-tile'); if (!b || !G || G.done || busy) return;
    tap(+b.dataset.i);
  });
  function tap(i) {
    press(G.g, G.n, i); G.hist.push(i); G.moves++; if (i === hintAt) hintAt = -1;
    s.dirty(); TV.sfx.click(); paint(); save();
    if (G.g.indexOf(0) < 0) finish();
  }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; var i = G.hist.pop(); press(G.g, G.n, i); G.moves--; hintAt = -1; TV.sfx.flip(); paint(); save(); }
  function hint() {
    var sol = solve(G.g, G.n); if (!sol) return;
    var opts = []; sol.s.forEach(function (v, i) { if (v) opts.push(i); });
    if (!opts.length) return;
    hintAt = opts[Math.floor(Math.random() * opts.length)]; G.hints++;
    s.toast(TXT.hintTxt); paint(); save();
  }
  function finish() {
    G.done = true; busy = true; hintAt = -1; save();
    if (G.daily) { var st = TV.store.get('gg_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('gg_streak', st); }
    s.recordWin(0, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('gg_streak', { n: 0 }), n = stars(G.moves, G.par);
    var body = '<p class="ps-stars" aria-label="' + n + ' ' + TXT.stars + '">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></p>' +
      '<div class="gs-winrow"><div><span>' + T.moves + '</span><b>' + G.moves + '</b></div><div><span>' + TXT.par + '</span><b>' + G.par + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '<div><span>' + T.hint + '</span><b>' + G.hints + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '💡', title: G.moves < G.par ? TXT.under : TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var n = stars(G.moves, G.par), diff = G.moves - G.par;
    var txt = 'Tappyverse Glow Grid #' + (G.day - 20801) + '\n' + '⭐'.repeat(n) + ' ' + G.moves + ' taps (par ' + G.par + (diff > 0 ? ', +' + diff : '') + ')' + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : '') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/glow-grid/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (G) TV.store.set(G.daily ? 'gg_daily' : 'gg_prac', G); }
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var c = Math.floor(Math.max(36, Math.min((W - 40 - (G.n - 1) * 6) / G.n, (H - 76 - (G.n - 1) * 6) / G.n, 84)));
    wrap.style.setProperty('--c', c + 'px');
  }
  begin('daily');
})();
