/* Tile Shift: slide the numbered tiles into order 1 to 8. One shared board a day, with an exact par: the fewest slides that solve it. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var TXT = AR ? { daily: 'لوحة اليوم', practice: 'تدريب', par: 'المعدل', done: 'رتّبت الأرقام!', perfect: 'حل مثالي!', share: 'مشاركة', copied: 'تم النسخ!', next: 'لوحة جديدة بعد', again: 'لوحة تدريب', start: 'اضغط مربعًا بجوار الفراغ لتحريكه. رتّب الأرقام من 1 إلى 8.', streak: 'السلسلة', stars: 'النجوم', hintTxt: 'حرّك المربع المحدد بإطار', left: 'أقل عدد متبقٍّ من الحركات: ', level: 'الصعوبة', lv: ['سهل', 'متوسط', 'صعب'] }
    : { daily: 'Daily', practice: 'Practice', par: 'Par', done: 'Tiles in order!', perfect: 'Perfect solve!', share: 'Share', copied: 'Copied to clipboard', next: 'Next board in', again: 'Practice board', start: 'Tap a tile next to the gap to slide it. Put the numbers in order from 1 to 8.', streak: 'Streak', stars: 'Stars', hintTxt: 'Slide the outlined tile', left: 'Fewest slides left: ', level: 'Level', lv: ['Easy', 'Medium', 'Hard'] };
  var LV = [[8, 13], [14, 19], [20, 26]];

  /* ---------- exact distances for all 181,440 boards (breadth-first search from the solved board) ---------- */
  var FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
  function rank(p) { var r = 0; for (var i = 0; i < 9; i++) { var c = 0; for (var j = i + 1; j < 9; j++) if (p[j] < p[i]) c++; r += c * FACT[8 - i]; } return r; }
  var NB = [[1, 3], [0, 2, 4], [1, 5], [0, 4, 6], [1, 3, 5, 7], [2, 4, 8], [3, 7], [4, 6, 8], [5, 7]];
  var DIST = null;
  function table() {
    if (DIST) return DIST;
    DIST = new Uint8Array(362880).fill(255);
    var goal = [1, 2, 3, 4, 5, 6, 7, 8, 0], q = [goal], d = 0, r0 = rank(goal); DIST[r0] = 0;
    while (q.length) {
      var nq = []; d++;
      for (var a = 0; a < q.length; a++) {
        var p = q[a], z = p.indexOf(0);
        for (var b = 0; b < NB[z].length; b++) {
          var t = NB[z][b], n = p.slice(); n[z] = n[t]; n[t] = 0;
          var r = rank(n); if (DIST[r] === 255) { DIST[r] = d; nq.push(n); }
        }
      }
      q = nq;
    }
    return DIST;
  }
  function dist(p) { return table()[rank(p)]; }
  function makePuzzle(rnd, lv) {
    var lo = LV[lv][0], hi = LV[lv][1], p, d;
    for (var tries = 0; tries < 5000; tries++) {
      p = [1, 2, 3, 4, 5, 6, 7, 8, 0]; var z = 8, prev = -1, L = lo + Math.floor(rnd() * hi * 2);
      for (var k = 0; k < L; k++) { var o = NB[z].filter(function (x) { return x !== prev; }), t = o[Math.floor(rnd() * o.length)]; p[z] = p[t]; p[t] = 0; prev = z; z = t; }
      d = dist(p); if (d >= lo && d <= hi) break;
    }
    return { p: p, par: d };
  }
  function stars(moves, par) { return moves <= par ? 3 : moves <= par + Math.max(4, Math.ceil(par * 0.5)) ? 2 : 1; }

  /* ---------- shell ---------- */
  var G, wrap, boardEl, tiles = {}, infoEl, busy = false, hintAt = -1;
  var s = TV.shell({
    slug: 'tile-shift', title: 'Tile Shift', cls: 'ts', stats: ['moves', 'par'], label: true, noConfirm: true, hints: 3, noTime: true,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  var lvB = s.addBtn({ id: 'level', icon: 'grid', label: TXT.lv[1], onClick: function () { TV.store.set('ts_lv', (TV.store.get('ts_lv', 1) + 1) % 3); syncLv(); s.newGame(true, 'practice'); } });
  function syncLv() { lvB.querySelector('span').textContent = TXT.lv[TV.store.get('ts_lv', 1)]; }
  syncLv();
  s.root.querySelector('[data-k="par"]').previousSibling.textContent = TXT.par;
  wrap = TV.el('div', 'ts-wrap'); infoEl = TV.el('p', 'ts-info', TXT.start);
  s.board.appendChild(wrap); s.board.appendChild(infoEl);

  function build() {
    wrap.innerHTML = ''; tiles = {};
    boardEl = TV.el('div', 'ts-board');
    for (var v = 1; v <= 8; v++) { var b = TV.el('button', 'ts-tile', String(v)); b.type = 'button'; b.dataset.v = v; boardEl.appendChild(b); tiles[v] = b; }
    wrap.appendChild(boardEl); fit();
  }
  function begin(m) {
    var day = TV.dayNum(), P;
    if (m === 'daily') {
      var sv = TV.store.get('ts_daily', null);
      if (sv && sv.day === day) G = sv;
      else { var rd = TV.rng(day * 7919 + 5); P = makePuzzle(rd, day % 3 === 0 ? 2 : 1); G = fresh(P, true, day); }
    } else { P = makePuzzle(TV.rng(Math.floor(Math.random() * 1e9)), TV.store.get('ts_lv', 1)); G = fresh(P, false); }
    hintAt = -1;
    s.hintsLeft = 3; s.syncHint(); s._dirty = G.moves > 0; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20801) : TXT.practice + ' · ' + TXT.lv[TV.store.get('ts_lv', 1)]);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    build(); paint();
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function fresh(P, daily, day) { return { daily: daily, day: day, p: P.p.slice(), hist: [], moves: 0, hints: 0, par: P.par, done: false }; }
  function paint() {
    for (var i = 0; i < 9; i++) {
      var v = G.p[i]; if (!v) continue;
      var t = tiles[v]; t.style.setProperty('--x', i % 3); t.style.setProperty('--y', (i / 3) | 0);
      t.classList.toggle('home', v === i + 1); t.classList.toggle('hint', i === hintAt);
      t.setAttribute('aria-label', (AR ? 'مربع ' : 'Tile ') + v);
    }
    boardEl.classList.toggle('done', G.done);
    s.set('moves', G.moves); s.set('par', G.par);
    infoEl.textContent = G.done ? (G.moves <= G.par ? TXT.perfect : TXT.done) : G.moves ? TXT.left + dist(G.p) : TXT.start;
  }
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('.ts-tile'); if (!b || !G || G.done || busy) return;
    slide(G.p.indexOf(+b.dataset.v));
  });
  function slide(i) {
    var z = G.p.indexOf(0); if (NB[z].indexOf(i) < 0) { TV.sfx.click(); return; }
    G.p[z] = G.p[i]; G.p[i] = 0; G.hist.push(z); G.moves++; hintAt = -1;
    s.dirty(); TV.sfx.place(); paint(); save();
    if (dist(G.p) === 0) finish();
  }
  function undo() { if (busy || !G || G.done || !G.hist.length) return; var t = G.hist.pop(), z = G.p.indexOf(0); G.p[z] = G.p[t]; G.p[t] = 0; G.moves--; hintAt = -1; TV.sfx.flip(); paint(); save(); }
  function hint() {
    var z = G.p.indexOf(0), d = dist(G.p);
    for (var k = 0; k < NB[z].length; k++) { var t = NB[z][k], n = G.p.slice(); n[z] = n[t]; n[t] = 0; if (dist(n) === d - 1) { hintAt = t; break; } }
    G.hints++; s.toast(TXT.hintTxt); paint(); save();
  }
  function finish() {
    G.done = true; busy = true; hintAt = -1; save();
    if (G.daily) { var st = TV.store.get('ts_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : st.d === G.day ? st.n : 1; st.d = G.day; TV.store.set('ts_streak', st); }
    s.recordWin(0, null); TV.sfx.win(); s.confetti();
    setTimeout(function () { busy = false; paint(); result(); }, 900);
  }
  function result() {
    var st = TV.store.get('ts_streak', { n: 0 }), n = stars(G.moves, G.par);
    var body = '<p class="ps-stars" aria-label="' + n + ' ' + TXT.stars + '">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></p>' +
      '<div class="gs-winrow"><div><span>' + T.moves + '</span><b>' + G.moves + '</b></div><div><span>' + TXT.par + '</span><b>' + G.par + '</b></div>' +
      (G.daily ? '<div><span>' + TXT.streak + '</span><b>' + st.n + '</b></div>' : '<div><span>' + T.hint + '</span><b>' + G.hints + '</b></div>') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }]
      : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ cls: 'win', icon: '🧩', title: G.moves <= G.par ? TXT.perfect : TXT.done, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var nw = new Date(), m = new Date(nw); m.setHours(24, 0, 0, 0); var x = Math.floor((m - nw) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var n = stars(G.moves, G.par), diff = G.moves - G.par;
    var txt = 'Tappyverse Tile Shift #' + (G.day - 20801) + '\n' + '⭐'.repeat(n) + ' ' + G.moves + ' slides (par ' + G.par + (diff > 0 ? ', +' + diff : '') + ')' + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : '') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/tile-shift/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (G) TV.store.set(G.daily ? 'ts_daily' : 'ts_prac', G); }
  function fit() {
    if (!G) return;
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    var c = Math.floor(Math.max(60, Math.min((W - 44) / 3, (H - 80) / 3, 120)));
    wrap.style.setProperty('--c', c + 'px');
  }
  begin('daily');
})();
