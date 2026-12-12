/* Number Crunch: combine four numbers with + − × ÷ to hit the target. Five rounds a day, against the clock. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var ROUNDS = 5;
  var TXT = AR ? { daily: 'تحدي اليوم', practice: 'تدريب', round: 'الجولة', target: 'الهدف', reset: 'إعادة', solved: 'أحسنت!', allDone: 'أنهيت تحدي اليوم!', time: 'الوقت', hints: 'تلميحات', share: 'مشاركة', copied: 'تم النسخ!', next: 'تحدٍّ جديد بعد', again: 'جولات تدريب', pick: 'اختر رقمًا ثم عملية ثم رقمًا آخر.', div: 'القسمة يجب أن تعطي عددًا صحيحًا.', neg: 'النتيجة يجب أن تكون موجبة.', close: 'قريب! جرّب ترتيبًا آخر.', skip: 'تخطي' }
    : { daily: 'Daily', practice: 'Practice', round: 'Round', target: 'Target', reset: 'Reset', solved: 'Solved!', allDone: 'Daily challenge complete!', time: 'Time', hints: 'Hints', share: 'Share', copied: 'Copied to clipboard', next: 'Next challenge in', again: 'Practice rounds', pick: 'Pick a number, an operation, then another number.', div: 'Division has to come out even.', neg: 'Results must stay positive.', close: 'So close! Try another order.', skip: 'Skip' };
  var OPS = ['+', '−', '×', '÷'];
  function apply(a, b, op) { if (op === 0) return a + b; if (op === 1) return a - b; if (op === 2) return a * b; return b && a % b === 0 ? a / b : NaN; }
  // every way to reach each value using all numbers: returns {value: [first steps]} (step = [i, j, op])
  function solve(nums, target) {
    var found = null;
    (function go(ns, first) {
      if (found) return;
      if (ns.length === 1) { if (ns[0] === target) found = first; return; }
      for (var i = 0; i < ns.length; i++) for (var j = 0; j < ns.length; j++) {
        if (i === j) continue;
        for (var op = 0; op < 4; op++) {
          if ((op === 0 || op === 2) && i > j) continue;
          var v = apply(ns[i], ns[j], op); if (!(v > 0) || v !== Math.floor(v)) continue;
          var rest = ns.filter(function (_, k) { return k !== i && k !== j; }); rest.push(v);
          go(rest, first || [ns[i], ns[j], op]);
          if (found) return;
        }
      }
    })(nums, null);
    return found;
  }
  function reachable(nums) {
    var out = {};
    (function go(ns) {
      if (ns.length === 1) { out[ns[0]] = (out[ns[0]] || 0) + 1; return; }
      for (var i = 0; i < ns.length; i++) for (var j = 0; j < ns.length; j++) {
        if (i === j) continue;
        for (var op = 0; op < 4; op++) {
          if ((op === 0 || op === 2) && i > j) continue;
          var v = apply(ns[i], ns[j], op); if (!(v > 0) || v !== Math.floor(v)) continue;
          var rest = ns.filter(function (_, k) { return k !== i && k !== j; }); rest.push(v); go(rest);
        }
      }
    })(nums);
    return out;
  }
  // Round 1 is always 24; later rounds pick rarer targets in a wider range.
  function makeRounds(rnd) {
    var out = [];
    for (var r = 0; r < ROUNDS; r++) {
      for (var tries = 0; tries < 200; tries++) {
        var hi = [9, 10, 12, 13, 15][r], nums = [0, 0, 0, 0].map(function () { return 1 + Math.floor(rnd() * hi); });
        var reach = reachable(nums), target;
        if (r === 0) { if (!reach[24]) continue; target = 24; }
        else {
          var lo = [0, 10, 20, 30, 40][r], top = [0, 60, 99, 150, 250][r];
          var cands = Object.keys(reach).map(Number).filter(function (v) { return v >= lo && v <= top && nums.indexOf(v) < 0; });
          if (!cands.length) continue;
          cands.sort(function (a, b) { return reach[a] - reach[b]; });
          var pool = cands.slice(0, Math.max(1, Math.ceil(cands.length * (r >= 3 ? 0.25 : 0.5))));
          target = pool[Math.floor(rnd() * pool.length)];
        }
        out.push({ nums: nums, target: target }); break;
      }
    }
    return out;
  }

  var G, s, tilesEl, targetEl, opsEl, dotsEl, selA = -1, selOp = -1, busy = false;
  s = TV.shell({
    slug: 'number-crunch', title: 'Number Crunch', cls: 'nc', stats: ['time', 'round'], label: true, noConfirm: true, hints: 3,
    statKey: function () { return G && G.daily ? 'daily' : 'practice'; },
    buttons: [
      { id: 'daily', icon: 'daily', label: TXT.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: TXT.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'reset', icon: 'new', label: TXT.reset, onClick: resetRound },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (G && !G.done) s.useHint(hint); } }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onUndo: undo, onResize: fit, onSave: save, onKey: key
  });
  s.root.querySelector('[data-k="round"]').previousSibling.textContent = TXT.round;
  var wrap = TV.el('div', 'nc-wrap');
  dotsEl = TV.el('div', 'nc-dots'); targetEl = TV.el('div', 'nc-target'); tilesEl = TV.el('div', 'nc-tiles'); opsEl = TV.el('div', 'nc-ops');
  [dotsEl, targetEl, tilesEl, opsEl].forEach(function (e) { wrap.appendChild(e); }); s.board.appendChild(wrap);
  OPS.forEach(function (o, i) { var b = TV.el('button', 'nc-op', o); b.type = 'button'; b.dataset.op = i; opsEl.appendChild(b); });
  opsEl.addEventListener('click', function (e) { var b = e.target.closest('.nc-op'); if (b) pickOp(+b.dataset.op); });
  tilesEl.addEventListener('click', function (e) { var b = e.target.closest('.nc-t'); if (b) pickTile(+b.dataset.i); });

  function begin(mode) {
    var day = TV.dayNum();
    if (mode === 'daily') {
      var sv = TV.store.get('nc_daily', null);
      G = sv && sv.day === day ? sv : { daily: true, day: day, rounds: makeRounds(TV.rng(day * 104729 + 7)), r: 0, cur: null, hist: [], hints: 0, t: 0, done: false, res: [] };
    } else G = { daily: false, rounds: makeRounds(TV.rng(Math.floor(Math.random() * 1e9))), r: 0, cur: null, hist: [], hints: 0, t: 0, done: false, res: [] };
    if (!G.cur && !G.done) G.cur = G.rounds[G.r].nums.slice();
    selA = selOp = -1; s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s.timer.add(G.t || 0); s._dirty = !!G.t; s._counted = s._dirty;
    s.label(G.daily ? TXT.daily + ' #' + (G.day - 20799) : TXT.practice);
    s.btn.daily.classList.toggle('on', G.daily); s.btn.practice.classList.toggle('on', !G.daily);
    paint(true);
    if (G.done && G.daily) setTimeout(result, 300);
  }
  function paint(fresh) {
    var R = G.rounds[Math.min(G.r, ROUNDS - 1)];
    dotsEl.innerHTML = G.rounds.map(function (_, i) { return '<i class="' + (i < G.r || G.done ? (G.res[i] === 'skip' ? 'sk' : 'ok') : i === G.r ? 'on' : '') + '"></i>'; }).join('');
    targetEl.innerHTML = '<span>' + TXT.target + '</span><b>' + R.target + '</b>';
    if (fresh) { targetEl.classList.remove('in'); void targetEl.offsetWidth; targetEl.classList.add('in'); }
    tilesEl.innerHTML = '';
    (G.cur || []).forEach(function (v, i) {
      if (v == null) return;
      var b = TV.el('button', 'nc-t' + (i === selA ? ' sel' : '') + (fresh ? ' in' : ''), '' + v); b.type = 'button'; b.dataset.i = i;
      if (fresh) b.style.animationDelay = i * 60 + 'ms';
      tilesEl.appendChild(b);
    });
    opsEl.querySelectorAll('.nc-op').forEach(function (b, i) { b.classList.toggle('sel', i === selOp); b.disabled = selA < 0; });
    s.set('round', Math.min(G.r + 1, ROUNDS) + '/' + ROUNDS);
  }
  function pickTile(i) {
    if (busy || G.done) return;
    if (selA < 0 || selOp < 0) { selA = selA === i ? -1 : i; selOp = -1; TV.sfx.click(); paint(); return; }
    if (i === selA) { selA = -1; selOp = -1; paint(); return; }
    var a = G.cur[selA], b = G.cur[i], v = apply(a, b, selOp);
    if (selOp === 3 && !(v > 0)) { s.toast(TXT.div); TV.sfx.bad(); return; }
    if (!(v > 0)) { s.toast(TXT.neg); TV.sfx.bad(); return; }
    G.hist.push(G.cur.slice()); s.dirty();
    G.cur[i] = v; G.cur[selA] = null; selA = i; selOp = -1; TV.sfx.place();
    paint();
    var el = tilesEl.querySelector('[data-i="' + i + '"]'); if (el) el.classList.add('pop');
    var left = G.cur.filter(function (x) { return x != null; });
    if (left.length === 1) {
      if (left[0] === G.rounds[G.r].target) solved(); else { s.toast(TXT.close); TV.sfx.bad(); el && el.classList.add('bad'); }
    }
  }
  function pickOp(op) { if (busy || G.done || selA < 0) return; selOp = selOp === op ? -1 : op; TV.sfx.click(); paint(); }
  function key(k) {
    var m = { '+': 0, '-': 1, '*': 2, 'x': 2, '/': 3 }[k];
    if (m != null) { pickOp(m); return true; }
    if (/^[1-4]$/.test(k)) { var vis = [].slice.call(tilesEl.children); if (vis[+k - 1]) pickTile(+vis[+k - 1].dataset.i); return true; }
    if (k === 'Escape') { selA = selOp = -1; paint(); return true; }
    return false;
  }
  function undo() { if (busy || G.done || !G.hist.length) return; G.cur = G.hist.pop(); selA = selOp = -1; TV.sfx.flip(); paint(); }
  function resetRound() { if (busy || G.done || !G.hist.length) return; G.cur = G.hist[0]; G.hist = []; selA = selOp = -1; TV.sfx.flip(); paint(); }
  function solved() {
    busy = true; G.res[G.r] = 'ok'; TV.sfx.good(); s.toast(TXT.solved);
    targetEl.classList.add('win');
    setTimeout(function () { targetEl.classList.remove('win'); nextRound(); }, 900);
  }
  function nextRound() {
    busy = false; G.r++; G.hist = []; selA = selOp = -1;
    if (G.r >= ROUNDS) return finish();
    G.cur = G.rounds[G.r].nums.slice(); paint(true); save();
  }
  function hint() {
    // continue from the current position if it can still reach the target, otherwise from the start
    var cur = G.cur.filter(function (x) { return x != null; }), tgt = G.rounds[G.r].target, step = solve(cur, tgt);
    if (!step) { G.cur = G.rounds[G.r].nums.slice(); G.hist = []; cur = G.cur.slice(); step = solve(cur, tgt); paint(); }
    if (!step) return;
    G.hints++;
    var ia = G.cur.indexOf(step[0]), ib = -1; for (var k = 0; k < G.cur.length; k++) if (k !== ia && G.cur[k] === step[1]) { ib = k; break; }
    s.toast(step[0] + ' ' + OPS[step[2]] + ' ' + step[1] + ' = ' + apply(step[0], step[1], step[2]));
    [ia, ib].forEach(function (i) { var e = tilesEl.querySelector('[data-i="' + i + '"]'); if (e) { e.classList.add('hint'); setTimeout(function () { e.classList.remove('hint'); }, 1500); } });
  }
  function finish() {
    G.done = true; G.t = s.timer.get(); s.timer.stop(); paint(); save();
    var key2 = G.daily ? 'nc_best_daily' : 'nc_best'; var best = TV.store.get(key2, 0);
    if (!best || G.t < best) TV.store.set(key2, G.t);
    if (G.daily) { var st = TV.store.get('nc_streak', { d: -1, n: 0 }); st.n = st.d === G.day - 1 ? st.n + 1 : 1; st.d = G.day; TV.store.set('nc_streak', st); }
    TV.sfx.win(); s.confetti && s.confetti(); s.recordWin && s.recordWin(G.t, 0);
    TV.track('game_win', { game: 'number-crunch', seconds: Math.round(G.t), daily: G.daily });
    setTimeout(result, 600);
  }
  function result() {
    var best = TV.store.get(G.daily ? 'nc_best_daily' : 'nc_best', 0), st = TV.store.get('nc_streak', { n: 0 });
    var body = '<div class="gs-winrow"><div><span>' + TXT.time + '</span><b>' + TV.fmtTime(G.t) + '</b></div><div><span>' + T.best + '</span><b>' + TV.fmtTime(best) + '</b></div><div><span>' + TXT.hints + '</span><b>' + G.hints + '</b></div>' + (G.daily ? '<div><span>' + (AR ? 'السلسلة' : 'Streak') + '</span><b>' + st.n + '</b></div>' : '') + '</div>';
    if (G.daily) body += '<p class="dw-next">' + TXT.next + ' <b data-cd></b></p>';
    var btns = G.daily ? [{ label: TXT.share, primary: true, keep: true, onClick: share }, { label: TXT.again, onClick: function () { s.newGame(true, 'practice'); } }] : [{ label: TXT.daily, onClick: function () { begin('daily'); } }, { label: TXT.again, primary: true, onClick: function () { s.newGame(true, 'practice'); } }];
    s.dismissable = true;
    var d = s.modal({ icon: '🧮', title: G.daily ? TXT.allDone : TXT.solved, body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var iv = setInterval(tick, 1000); tick(); }
    function tick() { if (!document.body.contains(cd)) return clearInterval(iv); var n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); var x = Math.floor((m - n) / 1000); cd.textContent = Math.floor(x / 3600) + ':' + ('0' + Math.floor(x % 3600 / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  }
  function share() {
    var txt = 'Tappyverse Number Crunch #' + (G.day - 20799) + '\n' + G.res.map(function (x) { return x === 'ok' ? '🟩' : '⬜'; }).join('') + ' ' + TV.fmtTime(G.t) + (G.hints ? ' · ' + G.hints + ' hint' + (G.hints > 1 ? 's' : '') : ' · no hints') + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/number-crunch/');
    var ok = function () { s.toast(TXT.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, ok); else ok();
  }
  function save() { if (!G) return; G.t = G.done ? G.t : s.timer.get(); TV.store.set(G.daily ? 'nc_daily' : 'nc_prac', G); }
  function fit() { var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return; wrap.style.setProperty('--u', Math.max(54, Math.min(W / 5.2, H / 5.6, 120)) + 'px'); }
  fit();
  begin('daily');
})();
