/* Pipe Turn: rotate the pipe tiles until water from the centre reaches every tile with no open ends. One shared board a day, with a par to beat. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var TXT = AR ? { daily: 'لوحة اليوم', practice: 'تدريب', size: 'المقاس', par: 'المعدل', done: 'وصل الماء إلى كل الأنابيب!', under: 'أقل من المعدل!', on: 'على المعدل تمامًا', over: 'أعلى من المعدل', share: 'مشاركة', copied: 'تم النسخ!', next: 'لوحة جديدة بعد', again: 'لوحة تدريب', start: 'اضغط أي أنبوب لتديره. أوصل الماء من المنتصف إلى كل الأنابيب.', streak: 'السلسلة', stars: 'النجوم', hintTxt: 'تم تدوير أنبوب إلى مكانه' }
    : { daily: 'Daily', practice: 'Practice', size: 'Size', par: 'Par', done: 'Every pipe is flowing!', under: 'Under par!', on: 'Right on par', over: 'Over par', share: 'Share', copied: 'Copied to clipboard', next: 'Next board in', again: 'Practice board', start: 'Tap a pipe to turn it. Get water from the centre to every pipe.', streak: 'Streak', stars: 'Stars', hintTxt: 'Turned a pipe into place' };
  var SIZES = [5, 7, 9];
  var U = 1, R = 2, D = 4, L = 8, DIRS = [[U, 0, -1, D], [R, 1, 0, L], [D, 0, 1, U], [L, -1, 0, R]];

  /* ---------- puzzle logic ---------- */
  function rot(m) { return ((m << 1) | (m >> 3)) & 15; }
  function rotN(m, k) { for (var i = 0; i < k; i++) m = rot(m); return m; }
  // Fewest clockwise turns that take tile m to target t (or -1).
  function turnsTo(m, t) { for (var k = 0; k < 4; k++) if (rotN(m, k) === t) return k; return -1; }
  // Random spanning tree from the centre: every tile joined, no loops, so exactly one way for water to reach each tile.
  function makeTree(rnd, n) {
    var m = new Array(n * n).fill(0), seen = new Array(n * n).fill(false), c = (n >> 1) * n + (n >> 1), front = [];
    function add(i) { seen[i] = true; var x = i % n, y = (i / n) | 0; DIRS.forEach(function (d) { var nx = x + d[1], ny = y + d[2]; if (nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]) front.push([i, ny * n + nx, d]); }); }
    add(c);
    while (front.length) {
      var k = Math.floor(rnd() * front.length), e = front[k]; front[k] = front[front.length - 1]; front.pop();
      if (seen[e[1]]) continue;
      if (rnd() < 0.35 && front.length > 2) { var k2 = Math.floor(rnd() * front.length), e2 = front[k2]; if (!seen[e2[1]]) { front[k2] = e; e = e2; } }
      if (seen[e[1]]) continue;
      m[e[0]] |= e[2][0]; m[e[1]] |= e[2][3]; add(e[1]);
    }
    return { sol: m, src: c };
  }
  function flow(m, n, src) {
    var lit = new Array(n * n).fill(false), q = [src], open = 0; lit[src] = true;
    for (var h = 0; h < q.length; h++) {
      var i = q[h], x = i % n, y = (i / n) | 0;
      DIRS.forEach(function (d) {
        if (!(m[i] & d[0])) return;
        var nx = x + d[1], ny = y + d[2];
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) { open++; return; }
        var j = ny * n + nx;
        if (!(m[j] & d[3])) { open++; return; }
        if (!lit[j]) { lit[j] = true; q.push(j); }
      });
    }
    return { lit: lit, count: q.length, open: open };
  }
  function makePuzzle(rnd, n) {
    var t = makeTree(rnd, n), cur = [], p = 0;
    for (var tries = 0; tries < 20; tries++) {
      cur = t.sol.map(function (v) { return rotN(v, Math.floor(rnd() * 4)); });
      var f = flow(cur, n, t.src); if (!(f.count === n * n && f.open === 0)) break;
    }
    cur.forEach(function (v, i) { p += turnsTo(v, t.sol[i]); });
    return { sol: t.sol, src: t.src, start: cur, par: p };
  }
  function stars(moves, par) { return moves <= par ? 3 : moves <= par + Math.ceil(par * 0.25) ? 2 : 1; }

  /* ---------- shell ---------- */
  var G, wrap, gridEl, tiles = [], infoEl, busy = false;
  var s = TV.shell({
    slug: 'pipe-turn', title: 'Pipe Turn', cls: 'pt', stats: ['moves', 'par'], label: true, noConfirm: true, hints: 3, noTime: true,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  var sizeB = s.addBtn({ id: 'size', icon: 'grid', label: TXT.size + ' 7', onClick: function () { var i = SIZES.indexOf(TV.store.get('pt_size', 7)); TV.store.set('pt_size', SIZES[(i + 1) % SIZES.length]); syncSize(); s.newGame(true, 'practice'); } });
  function syncSize() { sizeB.querySelector('span').textContent = TXT.size + ' ' + TV.store.get('pt_size', 7); }
  syncSize();
  s.root.querySelector('[data-k="par"]').previousSibling.textContent = TXT.par;
  wrap = TV.el('div', 'pt-wrap'); infoEl = TV.el('p', 'pt-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  var ARM = { 1: 'M50 50V-2', 2: 'M50 50H102', 4: 'M50 50V102', 8: 'M50 50H-2' };
  function svgFor(base) {
    var p = '';
    [1, 2, 4, 8].forEach(function (b) { if (base & b) p += '<path d="' + ARM[b] + '"/>'; });
    var deg = [1, 2, 4, 8].filter(function (b) { return base & b; }).length;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g class="pp">' + p + '</g>' + (deg === 1 ? '<circle class="pe" cx="50" cy="50" r="15"/>' : '<circle class="pj" cx="50" cy="50" r="11"/>') + '</svg>';
  }
  function build() {
    var n = G.n; wrap.innerHTML = ''; tiles = [];
    gridEl = TV.el('div', 'pt-grid'); gridEl.style.setProperty('--n', n);
    for (var i = 0; i < n * n; i++) {
      var b = TV.el('button', 'pt-tile' + (i === G.src ? ' src' : ''), svgFor(G.base[i])); b.type = 'button'; b.dataset.i = i;
      b.setAttribute('aria-label', (AR ? 'أنبوب ' : 'Pipe ') + (i % n + 1) + ',' + ((i / n | 0) + 1));
      gridEl.appendChild(b); tiles.push(b);
    }
    wrap.appendChild(gridEl); fit();
  }
  // Each tile keeps its shape (base) and a turn count; the visible mask is base turned that many times.
  function mask(i) { return rotN(G.base[i], G.turn[i] % 4); }
  function cur() { var m = []; for (var i = 0; i < G.base.length; i++) m.push(mask(i)); return m; }
  function begin(mode) {
    var day = TV.dayNum(), P;
    if (mode === 'daily') {
      var sv = TV.store.get('pt_daily', null);
      if (sv && sv.day === day) { G = sv; }
      else { P = makePuzzle(TV.rng(day * 7727 + 31), 7); G = fresh(P, 7, true, day); }
    } else { var n = TV.store.get('pt_size', 7); P = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), n); G = fresh(P, n, false); }
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.moves > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice + ' ' + G.n + '×' + G.n);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    build(); paint(true);
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function fresh(P, n, daily, day) { return { daily: daily, day: day, n: n, src: P.src, sol: P.sol, base: P.start.slice(), turn: new Array(n * n).fill(0), hist: [], moves: 0, hints: 0, par: P.par, done: false }; }
  function paint(instant) {
    var f = flow(cur(), G.n, G.src);
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      if (instant) t.style.transition = 'none';
      t.firstChild.style.transform = 'rotate(' + G.turn[i] * 90 + 'deg)';
      t.classList.toggle('lit', f.lit[i]);
      if (instant) { void t.offsetWidth; t.style.transition = ''; }
    }
    gridEl.classList.toggle('done', G.done);
    s.set('moves', G.moves); s.set('par', G.par);
    infoEl.textContent = G.done ? (G.moves < G.par ? TXT.under : G.moves === G.par ? TXT.on : TXT.done) : G.moves ? f.count + ' / ' + G.n * G.n : TXT.start;
  }
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('.pt-tile'); if (!b || !G || G.done || busy) return;
    turn(+b.dataset.i, e.shiftKey || e.altKey ? 3 : 1);
  });
  wrap.addEventListener('contextmenu', function (e) { var b = e.target.closest('.pt-tile'); if (!b) return; e.preventDefault(); if (G && !G.done && !busy) turn(+b.dataset.i, 3); });
  function turn(i, k) {
    var base = G.base[i];
    if (rot(base) === base) { TV.sfx.flip(); return; } // a cross looks the same every way
    G.hist.push([i, k]); G.turn[i] += k; G.moves++; s.dirty();
    TV.sfx.click(); paint(false); save();
    var f = flow(cur(), G.n, G.src);
    if (f.count === G.n * G.n && f.open === 0) finish();
  }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; var h = G.hist.pop(); G.turn[h[0]] -= h[1]; G.moves--; TV.sfx.flip(); paint(false); save(); }
  function hint() {
    var wrong = [];
    for (var i = 0; i < G.base.length; i++) if (mask(i) !== G.sol[i]) wrong.push(i);
    if (!wrong.length) return;
    var j = wrong[Math.floor(Math.random() * wrong.length)], k = turnsTo(mask(j), G.sol[j]);
    G.hints++; G.hist.push([j, k]); G.turn[j] += k; G.moves += k; s.dirty(); s.toast(TXT.hintTxt);
    tiles[j].classList.add('hint'); setTimeout(function () { tiles[j].classList.remove('hint'); }, 1600);
    paint(false); save();
    var f = flow(cur(), G.n, G.src); if (f.count === G.n * G.n && f.open === 0) finish();
  }
  function finish() {
    G.done = true; busy = true; save();
    if (G.daily) { var st = TV.store.get('pt_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('pt_streak', st); }
    s.recordWin(0, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(false); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('pt_streak', { n: 0 }), n = stars(G.moves, G.par);
    var body = '<p class="ps-stars" aria-label="' + n + ' ' + TXT.stars + '">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></p>' +
      '<div class="gs-winrow"><div><span>' + T.moves + '</span><b>' + G.moves + '</b></div><div><span>' + TXT.par + '</span><b>' + G.par + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '<div><span>' + T.hint + '</span><b>' + G.hints + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '🚰', title: G.moves < G.par ? TXT.under : TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var n = stars(G.moves, G.par), diff = G.moves - G.par;
    var txt = 'Tappyverse Pipe Turn #' + (G.day - 20801) + '\n' + '⭐'.repeat(n) + ' ' + G.moves + ' turns (par ' + G.par + (diff < 0 ? ', ' + diff : diff > 0 ? ', +' + diff : '') + ')' + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : '') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/pipe-turn/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (G) TV.store.set(G.daily ? 'pt_daily' : 'pt_prac', G); }
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var c = Math.floor(Math.max(28, Math.min((W - 36 - (G.n - 1) * 3) / G.n, (H - 72 - (G.n - 1) * 3) / G.n, 72)));
    wrap.style.setProperty('--c', c + 'px');
  }
  begin('daily');
})();
