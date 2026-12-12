/* Chess vs computer: full rules (castling, en passant, promotion, all draws), 5 levels, undo, hints, resume. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var level = TV.store.get('ch_level', 2), side = TV.store.get('ch_side', 'w');
  var LV = AR ? ['', 'مبتدئ', 'هاوٍ', 'متوسط', 'قوي', 'أستاذ'] : ['', 'Beginner', 'Casual', 'Club', 'Strong', 'Master'];
  var TXT = AR ? { you: 'دورك', think: 'الكمبيوتر يفكر…', white: 'الأبيض', black: 'الأسود', random: 'عشوائي', mateWin: 'كش مات! فزت', mateLoss: 'كش مات', lossBody: 'فاز الكمبيوتر هذه المرة. تراجع وجرّب خطة أخرى، أو ابدأ من جديد.', draw: 'تعادل', stale: 'لا توجد حركات قانونية (جمود).', rep: 'تكرر الوضع ثلاث مرات.', fifty: 'قاعدة الخمسين حركة.', mat: 'لا توجد قطع كافية للكش مات.', play: 'العب', level: 'المستوى', color: 'العب بـ', promote: 'رقِّ البيدق إلى', check: 'كش!', resign: 'استسلام' }
    : { you: 'Your move', think: 'Computer is thinking…', white: 'White', black: 'Black', random: 'Random', mateWin: 'Checkmate! You win', mateLoss: 'Checkmate', lossBody: 'The computer won this one. Take back a move and try another plan, or start over.', draw: 'Draw', stale: 'Stalemate: no legal moves.', rep: 'The same position happened three times.', fifty: '50 moves without a capture or pawn move.', mat: 'Not enough pieces left to checkmate.', play: 'Play', level: 'Level', color: 'Play as', promote: 'Promote pawn to', check: 'Check!', resign: 'Resign' };

  /* ---------- rules (10x12 mailbox) ---------- */
  var B = new Array(120), turn = 'w', castle = 15, ep = 0, half = 0, kpos = { w: 95, b: 25 }, hist = [], keys = [], moveLog = [];
  var KN = [-21, -19, -12, -8, 8, 12, 19, 21], KG = [-11, -10, -9, -1, 1, 9, 10, 11], BI = [-11, -9, 9, 11], RO = [-10, -1, 1, 10];
  function idx(r, f) { return 21 + r * 10 + f; }
  function row(i) { return Math.floor((i - 21) / 10); }
  function fil(i) { return (i - 21) % 10; }
  function col(p) { return p === '.' || p === 'x' || !p ? 0 : (p < 'a' ? 'w' : 'b'); }
  function reset() {
    for (var i = 0; i < 120; i++) B[i] = 'x';
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'.split('/').forEach(function (line, r) {
      var f = 0; line.split('').forEach(function (ch) { if (/\d/.test(ch)) for (var k = 0; k < +ch; k++) B[idx(r, f++)] = '.'; else B[idx(r, f++)] = ch; });
    });
    turn = 'w'; castle = 15; ep = 0; half = 0; kpos = { w: 95, b: 25 }; hist = []; moveLog = []; keys = [key()];
  }
  function key() { return B.slice(21, 99).join('') + turn + castle + ep; }
  function attacked(sq, by) {
    var w = by === 'w', d, t, q;
    if (w) { if (B[sq + 9] === 'P' || B[sq + 11] === 'P') return true; } else if (B[sq - 9] === 'p' || B[sq - 11] === 'p') return true;
    var n = w ? 'N' : 'n', k = w ? 'K' : 'k', b = w ? 'B' : 'b', r = w ? 'R' : 'r', qu = w ? 'Q' : 'q';
    for (d = 0; d < 8; d++) { if (B[sq + KN[d]] === n) return true; if (B[sq + KG[d]] === k) return true; }
    for (d = 0; d < 4; d++) { t = sq + BI[d]; while (B[t] === '.') t += BI[d]; q = B[t]; if (q === b || q === qu) return true; }
    for (d = 0; d < 4; d++) { t = sq + RO[d]; while (B[t] === '.') t += RO[d]; q = B[t]; if (q === r || q === qu) return true; }
    return false;
  }
  function inCheck(c) { return attacked(kpos[c], c === 'w' ? 'b' : 'w'); }
  function gen(c, caps) {
    var mv = [], opp = c === 'w' ? 'b' : 'w', dir = c === 'w' ? -10 : 10, sr = c === 'w' ? 6 : 1, pr = c === 'w' ? 0 : 7;
    function add(f, t, fl) {
      var cp = B[t];
      if (B[f].toUpperCase() === 'P' && row(t) === pr) (caps ? ['q'] : ['q', 'n', 'r', 'b']).forEach(function (x) { mv.push({ f: f, t: t, p: B[f], c: cp, pr: c === 'w' ? x.toUpperCase() : x }); });
      else mv.push({ f: f, t: t, p: B[f], c: cp, fl: fl });
    }
    for (var i = 21; i < 99; i++) {
      var p = B[i]; if (col(p) !== c) continue;
      var u = p.toUpperCase(), d, t, q;
      if (u === 'P') {
        t = i + dir;
        if (B[t] === '.') { if (!caps || row(t) === pr) add(i, t); if (!caps && row(i) === sr && B[t + dir] === '.') mv.push({ f: i, t: t + dir, p: p, c: '.', fl: '2' }); }
        for (var s2 = -1; s2 <= 1; s2 += 2) { var t2 = i + dir + s2; if (col(B[t2]) === opp) add(i, t2); else if (t2 === ep && ep) mv.push({ f: i, t: t2, p: p, c: c === 'w' ? 'p' : 'P', fl: 'ep' }); }
      } else if (u === 'N' || u === 'K') {
        var D = u === 'N' ? KN : KG;
        for (d = 0; d < 8; d++) { t = i + D[d]; q = B[t]; if (q === 'x' || col(q) === c || (caps && q === '.')) continue; mv.push({ f: i, t: t, p: p, c: q }); }
        if (u === 'K' && !caps) {
          if (c === 'w' && i === 95 && !attacked(95, 'b')) {
            if ((castle & 1) && B[96] === '.' && B[97] === '.' && B[98] === 'R' && !attacked(96, 'b') && !attacked(97, 'b')) mv.push({ f: 95, t: 97, p: p, c: '.', fl: 'O' });
            if ((castle & 2) && B[94] === '.' && B[93] === '.' && B[92] === '.' && B[91] === 'R' && !attacked(94, 'b') && !attacked(93, 'b')) mv.push({ f: 95, t: 93, p: p, c: '.', fl: 'O' });
          }
          if (c === 'b' && i === 25 && !attacked(25, 'w')) {
            if ((castle & 4) && B[26] === '.' && B[27] === '.' && B[28] === 'r' && !attacked(26, 'w') && !attacked(27, 'w')) mv.push({ f: 25, t: 27, p: p, c: '.', fl: 'O' });
            if ((castle & 8) && B[24] === '.' && B[23] === '.' && B[22] === '.' && B[21] === 'r' && !attacked(24, 'w') && !attacked(23, 'w')) mv.push({ f: 25, t: 23, p: p, c: '.', fl: 'O' });
          }
        }
      } else {
        var DS = u === 'B' ? BI : u === 'R' ? RO : KG;
        for (d = 0; d < DS.length; d++) { t = i + DS[d]; while ((q = B[t]) !== 'x') { if (q === '.') { if (!caps) mv.push({ f: i, t: t, p: p, c: q }); } else { if (col(q) === opp) mv.push({ f: i, t: t, p: p, c: q }); break; } t += DS[d]; } }
      }
    }
    return mv;
  }
  var ROOK = { 97: [98, 96, 'R'], 93: [91, 94, 'R'], 27: [28, 26, 'r'], 23: [21, 24, 'r'] };
  function make(m) {
    hist.push([m, castle, ep, half]);
    B[m.t] = m.pr || m.p; B[m.f] = '.';
    if (m.fl === 'ep') B[m.t + (m.p === 'P' ? 10 : -10)] = '.';
    if (m.fl === 'O') { var rk = ROOK[m.t]; B[rk[1]] = rk[2]; B[rk[0]] = '.'; }
    if (m.p === 'K') kpos.w = m.t; else if (m.p === 'k') kpos.b = m.t;
    ep = m.fl === '2' ? (m.f + m.t) / 2 : 0;
    if (m.p === 'K') castle &= ~3; if (m.p === 'k') castle &= ~12;
    if (m.f === 98 || m.t === 98) castle &= ~1; if (m.f === 91 || m.t === 91) castle &= ~2; if (m.f === 28 || m.t === 28) castle &= ~4; if (m.f === 21 || m.t === 21) castle &= ~8;
    half = (m.p === 'P' || m.p === 'p' || m.c !== '.') ? 0 : half + 1;
    turn = turn === 'w' ? 'b' : 'w';
  }
  function unmake() {
    var h = hist.pop(), m = h[0];
    B[m.f] = m.p; B[m.t] = m.fl === 'ep' ? '.' : m.c;
    if (m.fl === 'ep') B[m.t + (m.p === 'P' ? 10 : -10)] = m.c;
    if (m.fl === 'O') { var rk = ROOK[m.t]; B[rk[0]] = rk[2]; B[rk[1]] = '.'; }
    if (m.p === 'K') kpos.w = m.f; else if (m.p === 'k') kpos.b = m.f;
    castle = h[1]; ep = h[2]; half = h[3]; turn = turn === 'w' ? 'b' : 'w';
  }
  function legal(c) { var out = []; gen(c).forEach(function (m) { make(m); if (!attacked(kpos[c], turn)) out.push(m); unmake(); }); return out; }
  function insufficient() {
    var minors = 0, other = 0;
    for (var i = 21; i < 99; i++) { var u = B[i].toUpperCase(); if (u === 'N' || u === 'B') minors++; else if (u === 'P' || u === 'R' || u === 'Q') other++; }
    return !other && minors <= 1;
  }

  /* ---------- engine ---------- */
  var VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  var PST = {
    P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    E: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  function evaluate() {
    var sc = 0, mat = 0;
    for (var i = 21; i < 99; i++) {
      var p = B[i]; if (p === '.' || p === 'x') continue;
      var u = p.toUpperCase(), r = row(i), f = fil(i);
      if (u !== 'K') { if (u !== 'P') mat += VAL[u]; var v = VAL[u] + PST[u][(p === u ? r : 7 - r) * 8 + f]; sc += p === u ? v : -v; }
    }
    var kt = mat <= 2600 ? PST.E : PST.K;
    sc += kt[row(kpos.w) * 8 + fil(kpos.w)] - kt[(7 - row(kpos.b)) * 8 + fil(kpos.b)];
    return turn === 'w' ? sc : -sc;
  }
  var nodes = 0, deadline = 0, stop = false, rootBest = null, MATE = 100000;
  function order(mv, pv) {
    mv.forEach(function (m) { m.o = (pv && m.f === pv.f && m.t === pv.t ? 1e6 : 0) + (m.c !== '.' ? 10 * VAL[m.c.toUpperCase()] - VAL[m.p.toUpperCase()] + 1000 : 0) + (m.pr ? 800 : 0); });
    mv.sort(function (a, b) { return b.o - a.o; });
  }
  function quiesce(a, b, qd) {
    if ((++nodes & 2047) === 0 && Date.now() > deadline) stop = true;
    var stand = evaluate(); if (stand >= b) return b; if (stand > a) a = stand;
    if (qd > 6) return a;
    var me = turn, mv = gen(turn, true); order(mv);
    for (var i = 0; i < mv.length; i++) {
      make(mv[i]); if (attacked(kpos[me], turn)) { unmake(); continue; }
      var sc = -quiesce(-b, -a, qd + 1); unmake();
      if (stop) return 0;
      if (sc >= b) return b; if (sc > a) a = sc;
    }
    return a;
  }
  function search(depth, a, b, ply, pv) {
    if ((++nodes & 2047) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    if (ply && half >= 100) return 0;
    if (depth <= 0) return quiesce(a, b, 0);
    var me = turn, mv = gen(turn), any = false, chk = inCheck(me); order(mv, ply === 0 ? pv : null);
    if (chk) depth++;
    for (var i = 0; i < mv.length; i++) {
      make(mv[i]); if (attacked(kpos[me], turn)) { unmake(); continue; }
      any = true; var sc = -search(depth - 1, -b, -a, ply + 1); unmake();
      if (stop) return 0;
      if (sc > a) { a = sc; if (!ply) rootBest = mv[i]; }
      if (a >= b) break;
    }
    if (!any) return chk ? -MATE + ply : 0;
    return a;
  }
  // levels: depth, time limit (ms), randomness (centipawns)
  var LEVELS = [null, [1, 400, 160], [2, 700, 60], [3, 1200, 15], [4, 1800, 0], [6, 2800, 0]];
  function think(lvl) {
    var L = LEVELS[lvl], me = turn, moves = legal(me);
    if (!moves.length) return null;
    nodes = 0; stop = false; deadline = Date.now() + L[1];
    if (L[2]) {
      // weaker levels: score each move, add noise, pick the best of the noisy scores
      var best = null, bs = -Infinity;
      moves.forEach(function (m) { make(m); var sc = -search(L[0] - 1, -MATE - 1, MATE + 1, 1); unmake(); sc += (Math.random() - 0.5) * 2 * L[2]; if (sc > bs) { bs = sc; best = m; } });
      return best;
    }
    var bestM = moves[0];
    for (var d = 1; d <= L[0]; d++) {
      rootBest = null; search(d, -MATE - 1, MATE + 1, 0, bestM);
      if (stop) break; if (rootBest) bestM = rootBest;
    }
    return bestM;
  }

  /* ---------- pieces (drawn here) ---------- */
  var SH = {
    p: '<circle cx="22.5" cy="13" r="5.5"/><path d="M16.5 21.5h12l-2 3c3.5 3 5 7 5 11h-18c0-4 1.5-8 5-11z"/><path d="M11 39.5h23v-4H11z"/>',
    r: '<path d="M10.5 39.5h24v-4h-24z"/><path d="M13.5 35.5l1.5-17h15l1.5 17z"/><path d="M12 11v7.5h21V11h-4.5v3h-3.5v-3h-5v3h-3.5v-3z"/><path class="d" d="M15 18.5h15"/>',
    n: '<path d="M10.5 39.5h24v-4h-24z"/><path d="M14 35.5c0-6.5 3-9.5 7-13-3.5.5-6 2.5-8 3.5-2 1-3.5-1-2.5-3 2.5-5.5 6.5-9.5 10.5-11.5l1.5-4 3 3.5c6 1.5 9 7.5 9 13.5 0 5-1 9-2.5 11z"/><circle class="e" cx="19" cy="15.5" r="1.4"/>',
    b: '<path d="M10.5 39.5h24v-4h-24z"/><path d="M15 35.5c1-4 3-6 3-8.5h9c0 2.5 2 4.5 3 8.5z"/><path d="M22.5 9c-5.5 4-8.5 9-7 14 1 3 3.5 4 7 4s6-1 7-4c1.5-5-1.5-10-7-14z"/><circle cx="22.5" cy="7" r="2.6"/><path class="d" d="M22.5 14v7M19 17.5h7"/>',
    q: '<path d="M10.5 39.5h24v-4h-24z"/><path d="M12.5 35.5c0-3 .8-5 2-7L10 15l7.5 8.5L19.5 11l3 11.5 3-11.5 2 12.5L35 15l-4.5 13.5c1.2 2 2 4 2 7z"/><circle cx="10" cy="13.5" r="2.3"/><circle cx="19.5" cy="9.5" r="2.3"/><circle cx="25.5" cy="9.5" r="2.3"/><circle cx="35" cy="13.5" r="2.3"/><path class="d" d="M14.5 29h16"/>',
    k: '<path d="M10.5 39.5h24v-4h-24z"/><path d="M12.5 35.5c-1.5-5 .5-10 4-12.5-4.5-3-4-9.5 1-10.5 3-.6 5 1.8 5 4.5 0-2.7 2-5.1 5-4.5 5 1 5.5 7.5 1 10.5 3.5 2.5 5.5 7.5 4 12.5z"/><path class="x" d="M22.5 3.5v9M18.5 7.5h8"/><path class="d" d="M14.5 29h16"/>'
  };
  function pieceSvg(p) { var w = p < 'a'; return '<svg viewBox="0 0 45 45" class="pc ' + (w ? 'pw' : 'pb') + '">' + SH[p.toLowerCase()] + '</svg>'; }

  /* ---------- shell and board ---------- */
  var s = TV.shell({
    slug: 'chess', title: 'Chess', cls: 'chs', stats: ['time', 'moves'], hints: 3, label: true,
    statKey: function () { return 'L' + level; },
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: setup },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { if (!thinking && turn === side && !over) s.useHint(hint); } }
    ],
    noConfirm: true,
    onNew: function (o) { start(o); }, onUndo: undo, onResize: fit, onSave: save
  });
  s.syncHint();
  var wrap = TV.el('div', 'ch-wrap'), boardEl = TV.el('div', 'ch-board'), sqLayer = TV.el('div', 'ch-sqs'), pcLayer = TV.el('div', 'ch-pcs');
  boardEl.appendChild(sqLayer); boardEl.appendChild(pcLayer); wrap.appendChild(boardEl); s.board.appendChild(wrap);
  var sqEls = {}, sel = 0, targets = [], last = null, thinking = false, over = false, legalNow = [], hintMove = null;
  for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) { var e = TV.el('div', 'ch-sq ' + ((r + f) % 2 ? 'dk' : 'lt')); sqLayer.appendChild(e); }

  function disp(i) { var r = row(i), f = fil(i); return side === 'w' ? [r, f] : [7 - r, 7 - f]; }
  function fromDisp(r, f) { return side === 'w' ? idx(r, f) : idx(7 - r, 7 - f); }
  function render(anim) {
    var sqs = sqLayer.children, chk = !over || true ? (inCheck(turn) ? kpos[turn] : 0) : 0;
    for (var dr = 0; dr < 8; dr++) for (var df = 0; df < 8; df++) {
      var i = fromDisp(dr, df), e = sqs[dr * 8 + df], cls = 'ch-sq ' + ((dr + df) % 2 ? 'dk' : 'lt');
      if (last && (i === last.f || i === last.t)) cls += ' last';
      if (i === sel) cls += ' sel';
      if (i === chk) cls += ' chk';
      if (hintMove && (i === hintMove.f || i === hintMove.t)) cls += ' hint';
      var tg = targets.filter(function (m) { return m.t === i; })[0];
      if (tg) cls += tg.c !== '.' || tg.fl === 'ep' ? ' cap' : ' dot';
      e.className = cls;
      var lab = '';
      if (df === 0) lab += '<span class="rk">' + (8 - row(i)) + '</span>';
      if (dr === 7) lab += '<span class="fl">' + 'abcdefgh'[fil(i)] + '</span>';
      if (e._lab !== lab) { e.innerHTML = lab; e._lab = lab; }
    }
    pcLayer.innerHTML = '';
    for (var i2 = 21; i2 < 99; i2++) {
      var p = B[i2]; if (p === '.' || p === 'x') continue;
      var d = disp(i2), pe = TV.el('div', 'ch-p', pieceSvg(p)); pe.dataset.i = i2;
      pe.style.transform = 'translate(' + d[1] * 100 + '%,' + d[0] * 100 + '%)';
      if (anim && last && i2 === last.t) { var d0 = disp(last.f); pe.style.transition = 'none'; pe.style.transform = 'translate(' + d0[1] * 100 + '%,' + d0[0] * 100 + '%)'; (function (el, dd) { requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transition = ''; el.style.transform = 'translate(' + dd[1] * 100 + '%,' + dd[0] * 100 + '%)'; }); }); })(pe, d); }
      pcLayer.appendChild(pe);
    }
    s.set('moves', Math.ceil(moveLog.length / 2));
    if (!over) s.label(thinking ? TXT.think : (turn === side ? TXT.you : '') + ' · ' + LV[level]);
  }

  /* input: tap a piece then a square, or drag */
  var dragS = null;
  boardEl.addEventListener('pointerdown', function (ev) {
    if (thinking || over || turn !== side || s.isOpen()) return;
    var rc = boardEl.getBoundingClientRect(), sz = rc.width / 8;
    var df = Math.floor((ev.clientX - rc.left) / sz), dr = Math.floor((ev.clientY - rc.top) / sz); if (df < 0 || df > 7 || dr < 0 || dr > 7) return;
    var i = fromDisp(dr, df);
    if (sel && targets.some(function (m) { return m.t === i; })) { tryMove(sel, i); return; }
    if (col(B[i]) === side) {
      sel = i; targets = legalNow.filter(function (m) { return m.f === i; }); hintMove = null; render(); TV.sfx.click();
      var pe = pcLayer.querySelector('[data-i="' + i + '"]');
      if (pe) { dragS = { i: i, el: pe, x0: ev.clientX, y0: ev.clientY, sz: sz, rc: rc, moved: false, id: ev.pointerId }; boardEl.setPointerCapture(ev.pointerId); }
    } else { sel = 0; targets = []; render(); }
  });
  boardEl.addEventListener('pointermove', function (ev) {
    if (!dragS || ev.pointerId !== dragS.id) return;
    var dx = ev.clientX - dragS.x0, dy = ev.clientY - dragS.y0;
    if (!dragS.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    dragS.moved = true; dragS.el.classList.add('drag');
    var d = disp(dragS.i); dragS.el.style.transition = 'none';
    dragS.el.style.transform = 'translate(calc(' + d[1] * 100 + '% + ' + dx + 'px),calc(' + d[0] * 100 + '% + ' + dy + 'px)) scale(1.12)';
  });
  function endDrag(ev) {
    if (!dragS || ev.pointerId !== dragS.id) return;
    var ds = dragS; dragS = null;
    if (!ds.moved) return;
    var df = Math.floor((ev.clientX - ds.rc.left) / ds.sz), dr = Math.floor((ev.clientY - ds.rc.top) / ds.sz);
    var t = df >= 0 && df < 8 && dr >= 0 && dr < 8 ? fromDisp(dr, df) : 0;
    if (t && targets.some(function (m) { return m.t === t; })) tryMove(ds.i, t, true); else render();
  }
  boardEl.addEventListener('pointerup', endDrag); boardEl.addEventListener('pointercancel', endDrag);

  function tryMove(fr, to, noAnim) {
    var ms = legalNow.filter(function (m) { return m.f === fr && m.t === to; });
    if (!ms.length) return;
    if (ms.length > 1) {
      // promotion
      var d = s.modal({ title: TXT.promote, body: '<div class="ch-promo">' + ['q', 'r', 'b', 'n'].map(function (x) { var pp = side === 'w' ? x.toUpperCase() : x; return '<button type="button" data-p="' + pp + '">' + pieceSvg(pp) + '</button>'; }).join('') + '</div>', buttons: [{ label: T.cancel, onClick: function () { sel = 0; targets = []; render(); } }] });
      d.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { s.close(); play(ms.filter(function (m) { return m.pr === b.dataset.p; })[0], true); }); });
      return;
    }
    play(ms[0], !noAnim);
  }
  function san(m) { return 'abcdefgh'[fil(m.f)] + (8 - row(m.f)) + 'abcdefgh'[fil(m.t)] + (8 - row(m.t)) + (m.pr ? m.pr.toLowerCase() : ''); }
  function play(m, anim) {
    make(m); moveLog.push(san(m)); keys.push(key()); last = m; sel = 0; targets = []; hintMove = null;
    s.dirty();
    if (m.c !== '.') TV.sfx.clear(); else TV.sfx.place();
    legalNow = legal(turn);
    render(anim);
    if (inCheck(turn) && legalNow.length) s.toast(TXT.check);
    if (checkEnd()) return;
    if (turn !== side) computer();
  }
  function computer() {
    thinking = true; render();
    setTimeout(function () {
      var t0 = Date.now(), m = think(level);
      var wait = Math.max(0, 350 - (Date.now() - t0));
      setTimeout(function () { thinking = false; if (m && !over) play(m, true); else render(); }, wait);
    }, 60);
  }
  function checkEnd() {
    var reason = null, winner = null;
    if (!legalNow.length) { if (inCheck(turn)) winner = turn === 'w' ? 'b' : 'w'; else reason = TXT.stale; }
    else if (half >= 100) reason = TXT.fifty;
    else if (insufficient()) reason = TXT.mat;
    else { var k = keys[keys.length - 1], n = 0; keys.forEach(function (x) { if (x === k) n++; }); if (n >= 3) reason = TXT.rep; }
    if (!winner && !reason) return false;
    over = true; TV.store.set('ch_save', null); render();
    if (winner === side) { s.label(TXT.mateWin); s.win({ title: TXT.mateWin, moves: Math.ceil(moveLog.length / 2), extra: '<p>' + TXT.level + ': ' + LV[level] + '</p>' }); }
    else if (winner) { s.label(TXT.mateLoss); TV.sfx.bad(); s.recordLoss(); s.modal({ icon: '♚', title: TXT.mateLoss, body: '<p>' + TXT.lossBody + '</p>', buttons: [{ label: T.undo, onClick: undo }, { label: T.newGame, primary: true, onClick: setup }] }); }
    else { s.label(TXT.draw); s._counted = false; s._dirty = false; s.modal({ icon: '🤝', title: TXT.draw, body: '<p>' + reason + '</p>', buttons: [{ label: T.undo, onClick: undo }, { label: T.newGame, primary: true, onClick: setup }] }); }
    return true;
  }
  function undo() {
    if (thinking || !moveLog.length) return;
    var n = turn === side ? 2 : 1; if (moveLog.length < n) n = moveLog.length;
    if (side === 'b' && moveLog.length - n < 1) n = moveLog.length - 1; // keep the computer's first move
    if (n <= 0) return;
    for (var k = 0; k < n; k++) { unmake(); moveLog.pop(); keys.pop(); }
    over = false; sel = 0; targets = []; hintMove = null; last = hist.length ? hist[hist.length - 1][0] : null;
    legalNow = legal(turn); TV.sfx.flip(); render();
    if (turn !== side) computer();
  }
  function hint() {
    thinking = true; s.label(TXT.think);
    setTimeout(function () { var m = think(Math.max(3, Math.min(4, level + 1))); thinking = false; hintMove = m; render(); }, 40);
  }
  function setup() {
    s.dismissable = true;
    var d = s.modal({
      title: T.newGame,
      body: '<p class="ch-h">' + TXT.color + '</p><div class="ch-seg" data-g="side">' + [['w', TXT.white], ['b', TXT.black], ['r', TXT.random]].map(function (x) { return '<button type="button" data-v="' + x[0] + '"' + (x[0] === side ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' +
        '<p class="ch-h">' + TXT.level + '</p><div class="ch-seg lv" data-g="lv">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-v="' + n + '"' + (n === level ? ' class="on"' : '') + '><b>' + n + '</b><span>' + LV[n] + '</span></button>'; }).join('') + '</div>',
      buttons: [{ label: T.cancel }, { label: TXT.play, primary: true, onClick: function () {
        var sv = d.querySelector('[data-g="side"] .on').dataset.v, lv = +d.querySelector('[data-g="lv"] .on').dataset.v;
        level = lv; TV.store.set('ch_level', lv);
        if (sv !== 'r') TV.store.set('ch_side', sv);
        if (s._dirty && !over && s._counted) s.recordLoss();
        s._dirty = false; s.newGame(true, { side: sv === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : sv });
      } }]
    });
    d.querySelectorAll('.ch-seg').forEach(function (g) { g.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }); });
  }
  function start(o) {
    if (o && o.side) side = o.side;
    reset(); over = false; thinking = false; sel = 0; targets = []; last = null; hintMove = null;
    s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s._dirty = false;
    legalNow = legal(turn); render();
    if (turn !== side) computer();
  }
  function fit() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H) return;
    boardEl.style.setProperty('--bs', Math.floor(Math.min(W - 20, H - 20, 720) / 8) * 8 + 'px');
  }
  function save() { if (moveLog.length && !over && s._dirty) TV.store.set('ch_save', { m: moveLog, side: side, lv: level, t: s.timer.get() }); else TV.store.set('ch_save', null); }
  function loadSave(sv) {
    side = sv.side; level = sv.lv; reset();
    sv.m.forEach(function (u) { var m = legal(turn).filter(function (x) { return san(x) === u; })[0]; if (!m) throw new Error('bad save'); make(m); moveLog.push(u); keys.push(key()); last = m; });
    legalNow = legal(turn); s._dirty = true; s._counted = true; s.timer.reset(); s.timer.add(sv.t); render();
    if (turn !== side) computer();
  }
  fit();
  var saved = TV.store.get('ch_save', null);
  if (saved && saved.m) { try { loadSave(saved); } catch (e) { start(); } } else start();
  TV.chessPerft = function (d) { function p(n) { if (!n) return 1; var c = 0, me = turn; gen(turn).forEach(function (m) { make(m); if (!attacked(kpos[me], turn)) c += p(n - 1); unmake(); }); return c; } return p(d); };
})();
