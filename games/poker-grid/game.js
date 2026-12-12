/* Poker Grid: 25 cards on a 5x5 grid. Swap cards to make poker hands in all 5 rows and 5 columns, with a limited number of swaps.
   Daily deal is the same for everyone; practice deals are random. */
(function () {
  'use strict';
  var C = TV.cards, T = TV.T, AR = document.documentElement.lang === 'ar';
  var SWAPS = 12;
  var HANDS = AR ? ['لا شيء', 'زوج', 'زوجان', 'ثلاثة', 'متتالية', 'لون', 'فل هاوس', 'أربعة', 'متتالية لون', 'رويال'] : ['Nothing', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush'];
  var SHORT = AR ? HANDS : ['—', 'Pair', '2 Pair', 'Trips', 'Straight', 'Flush', 'Full', 'Quads', 'Str Flush', 'Royal'];
  var PTS = [0, 2, 5, 10, 15, 20, 25, 50, 75, 100];
  var TXT = AR ? { daily: 'تحدي اليوم', practice: 'تدريب', swaps: 'تبديلات', done: 'إنهاء', best: 'أفضل', share: 'مشاركة', copied: 'تم النسخ!', final: 'النتيجة النهائية', chart: 'قيمة اليدين', next: 'شبكة جديدة بعد', again: 'شبكة تدريب', doneQ: 'إنهاء الجولة الآن؟', doneB: 'لا يزال لديك تبديلات. ستُحسب نتيجتك الحالية.', keep: 'متابعة', perfect: 'مذهل!' }
    : { daily: 'Daily', practice: 'Practice', swaps: 'Swaps', done: 'Finish', best: 'Best', share: 'Share', copied: 'Copied to clipboard', final: 'Final score', chart: 'Hand values', next: 'Next grid in', again: 'Practice grid', doneQ: 'Finish this round?', doneB: 'You still have swaps left. Your current score will count.', keep: 'Keep going', perfect: 'Outstanding!' };

  function evalHand(cs) {
    var ranks = cs.map(function (c) { return c.rank === 1 ? 14 : c.rank; }).sort(function (a, b) { return a - b; });
    var flush = cs.every(function (c) { return c.suit === cs[0].suit; });
    var uniq = ranks.filter(function (r, i) { return ranks.indexOf(r) === i; });
    var straight = uniq.length === 5 && (ranks[4] - ranks[0] === 4 || ranks.join() === '2,3,4,5,14');
    var cnt = {}; ranks.forEach(function (r) { cnt[r] = (cnt[r] || 0) + 1; });
    var c = Object.keys(cnt).map(function (k) { return cnt[k]; }).sort(function (a, b) { return b - a; });
    if (straight && flush) return ranks[0] === 10 ? 9 : 8;
    if (c[0] === 4) return 7;
    if (c[0] === 3 && c[1] === 2) return 6;
    if (flush) return 5;
    if (straight) return 4;
    if (c[0] === 3) return 3;
    if (c[0] === 2 && c[1] === 2) return 2;
    if (c[0] === 2) return 1;
    return 0;
  }
  var G, s, cells = [], rowL = [], colL = [], sel = -1;
  var deck = C.deck(1);

  s = TV.shell({
    slug: 'poker-grid', title: 'Poker Grid', cls: 'pg', stats: ['score', 'swaps'], noTime: true, label: true, noConfirm: true, hints: 2,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } },
      { id: 'done', icon: 'flag', label: TXT.done, primary: true, onClick: finishAsk }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save
  });
  s.root.querySelector('[data-k="score"]').previousSibling.textContent = AR ? 'النقاط' : 'Score';
  s.root.querySelector('[data-k="swaps"]').previousSibling.textContent = TXT.swaps;
  var wrap = TV.el('div', 'pg-wrap'), grid = TV.el('div', 'pg-grid ct');
  wrap.appendChild(grid); s.board.appendChild(wrap);
  for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
    if (r < 5 && c < 5) { var e = TV.el('div', 'card up pg-c'); e.dataset.i = r * 5 + c; grid.appendChild(e); cells.push(e); }
    else if (r < 5) { var l = TV.el('div', 'pg-l row'); grid.appendChild(l); rowL.push(l); }
    else if (c < 5) { var l2 = TV.el('div', 'pg-l col'); grid.appendChild(l2); colL.push(l2); }
    else grid.appendChild(TV.el('div', 'pg-tot'));
  }
  var tot = grid.querySelector('.pg-tot');
  grid.addEventListener('click', function (ev) { var e = ev.target.closest('.pg-c'); if (e) tap(+e.dataset.i); });

  function begin(mode) {
    var day = TV.dayNum();
    if (mode === 'daily') {
      var sv = TV.store.get('pg_daily', null);
      G = sv && sv.day === day ? sv : null;
      if (!G) { var o = TV.shuffle(deck.map(function (x) { return x.id; }), TV.rng(day * 7919 + 13)).slice(0, 25); G = { daily: true, day: day, g: o, left: SWAPS, h: [], done: false }; }
    } else {
      var sp = TV.store.get('pg_prac', null);
      G = sp && !sp.done && mode !== 'fresh' && !G ? sp : { daily: false, g: TV.shuffle(deck.map(function (x) { return x.id; })).slice(0, 25), left: SWAPS, h: [], done: false };
      if (G.done) G = { daily: false, g: TV.shuffle(deck.map(function (x) { return x.id; })).slice(0, 25), left: SWAPS, h: [], done: false };
    }
    sel = -1; s.hintsLeft = 2; s.syncHint(); s._dirty = !!G.h.length; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20799) : TXT.practice);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    paint(true);
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function lines() {
    var out = { rows: [], cols: [] };
    for (var i = 0; i < 5; i++) {
      var row = [], col = [];
      for (var j = 0; j < 5; j++) { row.push(deck[G.g[i * 5 + j]]); col.push(deck[G.g[j * 5 + i]]); }
      out.rows.push(evalHand(row)); out.cols.push(evalHand(col));
    }
    return out;
  }
  function total(Ls) { Ls = Ls || lines(); return Ls.rows.concat(Ls.cols).reduce(function (a, h) { return a + PTS[h]; }, 0); }
  function paint(fresh) {
    var Ls = lines(), sc = total(Ls);
    cells.forEach(function (e, i) {
      var cd = deck[G.g[i]];
      if (e._id !== cd.id) { e.innerHTML = '<div class="cf">' + C.face(cd) + '</div>'; e._id = cd.id; e.className = 'card up pg-c ' + (C.red(cd) ? 'red' : 'blk'); }
      e.classList.toggle('sel', i === sel); e.classList.toggle('in', !!fresh);
      if (fresh) e.style.animationDelay = i * 18 + 'ms';
    });
    Ls.rows.forEach(function (h, i) { rowL[i].innerHTML = '<b>' + PTS[h] + '</b><span>' + SHORT[h] + '</span>'; rowL[i].className = 'pg-l row h' + h; });
    Ls.cols.forEach(function (h, i) { colL[i].innerHTML = '<b>' + PTS[h] + '</b><span>' + SHORT[h] + '</span>'; colL[i].className = 'pg-l col h' + h; });
    tot.innerHTML = '<b>' + sc + '</b>';
    s.set('score', sc); s.set('swaps', G.left);
    s.btn.done.disabled = G.done;
    grid.classList.toggle('over', G.done);
  }
  function tap(i) {
    if (G.done) return;
    if (sel < 0) { sel = i; TV.sfx.click(); paint(); return; }
    if (sel === i) { sel = -1; paint(); return; }
    var before = total(), a = sel; sel = -1;
    swap(a, i); G.h.push([a, i]); G.left--; s.dirty();
    var after = total();
    if (after > before) TV.sfx.good(); else TV.sfx.place();
    [a, i].forEach(function (k) { cells[k].classList.remove('pop'); void cells[k].offsetWidth; cells[k].classList.add('pop'); });
    paint();
    if (after > before) s.toast('+' + (after - before));
    if (G.left <= 0) setTimeout(finish, 500);
  }
  function swap(a, b) { var t = G.g[a]; G.g[a] = G.g[b]; G.g[b] = t; }
  function undo() { if (!G || G.done || !G.h.length) return; var h = G.h.pop(); swap(h[0], h[1]); G.left++; sel = -1; TV.sfx.flip(); paint(); }
  // hint: the single swap that raises the score the most
  function hint() {
    var base = total(), best = null, bv = base;
    for (var a = 0; a < 25; a++) for (var b = a + 1; b < 25; b++) { swap(a, b); var v = total(); swap(a, b); if (v > bv) { bv = v; best = [a, b]; } }
    if (!best) { s.toast(AR ? 'لا يوجد تبديل واحد يرفع النتيجة.' : 'No single swap improves your score.'); return; }
    best.forEach(function (k) { cells[k].classList.add('hint'); setTimeout(function () { cells[k].classList.remove('hint'); }, 1600); });
    s.toast('+' + (bv - base));
  }
  function finishAsk() {
    if (!G || G.done) return;
    if (G.left > 0) s.modal({ title: TXT.doneQ, body: '<p>' + TXT.doneB + '</p>', buttons: [{ label: TXT.keep }, { label: TXT.done, primary: true, onClick: finish }] });
    else finish();
  }
  function finish() {
    if (G.done) return;
    G.done = true; sel = -1; var sc = total();
    var key = G.daily ? 'pg_best_daily' : 'pg_best';
    var best = TV.store.get(key, 0); if (sc > best) TV.store.set(key, sc);
    if (G.daily) {
      var st = TV.store.get('pg_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : 1; st.d = G.day; TV.store.set('pg_streak', st);
    }
    paint(); save(); TV.sfx.win(); s.confetti && s.confetti();
    TV.track('game_win', { game: 'poker-grid', score: sc, daily: G.daily });
    setTimeout(result, 700);
  }
  function emoji(h) { return h >= 6 ? '🟪' : h >= 4 ? '🟩' : h >= 2 ? '🟨' : h === 1 ? '🟧' : '⬜'; }
  function result() {
    var Ls = lines(), sc = total(Ls), best = TV.store.get(G.daily ? 'pg_best_daily' : 'pg_best', 0), st = TV.store.get('pg_streak', { n: 0 });
    var counts = {}; Ls.rows.concat(Ls.cols).forEach(function (h) { if (h) counts[h] = (counts[h] || 0) + 1; });
    var list = Object.keys(counts).sort(function (a, b) { return b - a; }).map(function (h) { return '<li><span>' + HANDS[h] + (counts[h] > 1 ? ' ×' + counts[h] : '') + '</span><b>' + PTS[h] * counts[h] + '</b></li>'; }).join('');
    var body = '<div class="gs-winrow"><div><span>' + TXT.final + '</span><b>' + sc + '</b></div><div><span>' + TXT.best + '</span><b>' + best + '</b></div>' + (G.daily ? '<div><span>' + (AR ? 'السلسلة' : 'Streak') + '</span><b>' + st.n + '</b></div>' : '') + '</div><ul class="pg-res">' + list + '</ul>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'fresh'); } }] : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'fresh'); } }];
    s.dismissable = true;
    var d = s.modal({ icon: sc >= 150 ? '🏆' : '🃏', title: sc >= 150 ? TXT.perfect : TXT.final + ': ' + sc, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); var x = Math.floor((m - n) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var Ls = lines(), rows = Ls.rows.map(emoji).join('');
    var txt = 'Tappyverse Poker Grid #' + (G.day - 20799) + ': ' + total(Ls) + ' pts (' + (SWAPS - G.left) + '/' + SWAPS + ' swaps)\nRows ' + rows + '\nCols ' + Ls.cols.map(emoji).join('') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/poker-grid/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (!G) return; TV.store.set(G.daily ? 'pg_daily' : 'pg_prac', G); }
  function fit() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    // grid is 5 cards + a label column (0.9 card) wide, 5 cards (x1.4) + a label row tall
    var cw = Math.min((W - 24) / 6.3, (H - 24) / (5 * 1.4 + 0.9) , 104);
    grid.style.setProperty('--cw', cw + 'px'); grid.style.setProperty('--ch', cw * 1.4 + 'px');
    grid.classList.toggle('compact', cw < 74); grid.classList.toggle('tiny', cw < 50);
  }
  fit();
  begin(TV.store.get('pg_daily', {}).day === TV.dayNum() && TV.store.get('pg_daily', {}).done && /practice/.test(location.hash) ? 'practice' : 'daily');
})();
