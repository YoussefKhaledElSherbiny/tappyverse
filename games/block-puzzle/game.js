/* Block Puzzle: drag pieces onto an 8x8 board, fill rows or columns to clear them. One rewarded continue per game. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var N = 8;
  var SHAPES = [
    [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
    [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[1, 0], [1, 1], [1, 2], [0, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]], [[2, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [0, 2]],
    [[0, 0], [1, 1]], [[1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]
  ];
  // weights: small and medium pieces are common, the 3x3 and 5-long are rare
  var W = [3, 4, 4, 4, 4, 3, 3, 1.5, 1.5, 4, 1, 3, 3, 3, 3, 1.5, 1.5, 1.5, 1.5, 2.5, 2.5, 2.5, 2.5, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1.5, 1.5];
  var COLORS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#748ffc', '#da77f2', '#f783ac'];

  var grid, tray, score = 0, best = TV.store.get('bp_best', 0), combo = 0, revived = false, s, cells = [], boardEl, trayEl, drag = null, over = false;

  s = TV.shell({
    slug: 'block-puzzle', title: 'Block Puzzle', cls: 'bp', stats: ['score', 'best'], noTime: true, label: false,
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: function () { s.newGame(); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo }
    ],
    onNew: function () { start(); }, onUndo: undo, onResize: fit, onSave: save
  });
  s.root.querySelector('[data-k="best"]').previousSibling.textContent = AR ? 'الأفضل' : 'Best';
  s.set('best', best);
  var wrap = TV.el('div', 'bp-wrap'); boardEl = TV.el('div', 'bp-board'); trayEl = TV.el('div', 'bp-tray');
  var fx = TV.el('div', 'bp-fx');
  wrap.appendChild(boardEl); wrap.appendChild(trayEl); s.board.appendChild(wrap); s.board.appendChild(fx);
  for (var i = 0; i < N * N; i++) { var c = TV.el('div', 'bp-c'); boardEl.appendChild(c); cells.push(c); }
  var hist = null;

  function rndPiece() {
    var tot = W.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * tot;
    for (var k = 0; k < SHAPES.length; k++) { r -= W[k]; if (r <= 0) break; }
    return { s: SHAPES[Math.min(k, SHAPES.length - 1)], c: COLORS[Math.floor(Math.random() * COLORS.length)] };
  }
  function fits(p, x, y) { for (var k = 0; k < p.s.length; k++) { var cx = x + p.s[k][0], cy = y + p.s[k][1]; if (cx < 0 || cy < 0 || cx >= N || cy >= N || grid[cy * N + cx]) return false; } return true; }
  function canPlaceAnywhere(p) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (fits(p, x, y)) return true; return false; }
  // deal 3 pieces; make sure at least one of them fits so the game never ends unfairly at the deal
  function deal() {
    for (var tries = 0; tries < 30; tries++) {
      tray = [rndPiece(), rndPiece(), rndPiece()];
      if (tray.some(canPlaceAnywhere)) break;
    }
    renderTray(true);
  }
  function start() {
    grid = new Array(N * N).fill(null); score = 0; combo = 0; revived = false; over = false; hist = null;
    s.set('score', 0); s._dirty = false; deal(); paint();
  }
  function paint(prev) {
    for (var k = 0; k < N * N; k++) {
      var c = cells[k], v = grid[k];
      c.style.background = v || ''; c.classList.toggle('on', !!v);
      c.classList.remove('pv', 'pvx');
      c.style.removeProperty('--pc');
    }
    if (prev) prev.forEach(function (k) { cells[k].classList.add('pv'); cells[k].style.setProperty('--pc', drag.p.c); });
  }
  function pieceEl(p, unit) {
    var w = 0, h = 0; p.s.forEach(function (q) { w = Math.max(w, q[0] + 1); h = Math.max(h, q[1] + 1); });
    var e = TV.el('div', 'bp-p'); e.style.width = w * unit + 'px'; e.style.height = h * unit + 'px';
    p.s.forEach(function (q) { var b = TV.el('i'); b.style.left = q[0] * unit + 'px'; b.style.top = q[1] * unit + 'px'; b.style.width = b.style.height = unit + 'px'; b.style.background = p.c; e.appendChild(b); });
    e._w = w; e._h = h; return e;
  }
  function renderTray(anim) {
    trayEl.innerHTML = '';
    var unit = Math.max(12, Math.min(28, cellSize() * 0.55));
    tray.forEach(function (p, idx) {
      var slot = TV.el('div', 'bp-slot');
      if (p) {
        var e = pieceEl(p, unit); slot.appendChild(e);
        if (!canPlaceAnywhere(p)) slot.classList.add('dead');
        if (anim) { e.style.animationDelay = idx * 70 + 'ms'; e.classList.add('in'); }
        slot.addEventListener('pointerdown', function (ev) { if (!over) beginDrag(idx, ev); });
      }
      trayEl.appendChild(slot);
    });
  }
  function cellSize() { return boardEl.clientWidth / N; }

  function beginDrag(idx, ev) {
    ev.preventDefault();
    var p = tray[idx], cs = cellSize(), e = pieceEl(p, cs - 2);
    e.classList.add('bp-drag'); document.body.appendChild(e);
    var lift = ev.pointerType === 'touch' ? cs * 2.2 : cs * 0.6;
    drag = { idx: idx, p: p, e: e, lift: lift, id: ev.pointerId, pos: null };
    trayEl.children[idx].classList.add('lifted');
    TV.sfx.click();
    move(ev);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  function move(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    var cs = cellSize(), w = drag.e._w * cs, h = drag.e._h * cs;
    var left = ev.clientX - w / 2, top = ev.clientY - h - drag.lift + h / 2 - (drag.lift > cs ? 0 : 0);
    top = ev.clientY - drag.lift - h / 2;
    drag.e.style.transform = 'translate(' + left + 'px,' + top + 'px)';
    var r = boardEl.getBoundingClientRect();
    var gx = Math.round((left - r.left) / cs), gy = Math.round((top - r.top) / cs);
    if (fits(drag.p, gx, gy)) {
      drag.pos = [gx, gy];
      var pv = drag.p.s.map(function (q) { return (gy + q[1]) * N + gx + q[0]; });
      paint(pv); markLines(pv);
    } else { drag.pos = null; paint(); }
  }
  function linesWith(extra) {
    var g = grid.slice(); extra.forEach(function (k) { g[k] = 1; });
    var rows = [], cols = [];
    for (var y = 0; y < N; y++) { var full = true; for (var x = 0; x < N; x++) if (!g[y * N + x]) { full = false; break; } if (full) rows.push(y); }
    for (x = 0; x < N; x++) { full = true; for (y = 0; y < N; y++) if (!g[y * N + x]) { full = false; break; } if (full) cols.push(x); }
    return { rows: rows, cols: cols };
  }
  function markLines(pv) {
    var L = linesWith(pv);
    L.rows.forEach(function (y) { for (var x = 0; x < N; x++) cells[y * N + x].classList.add('pvx'); });
    L.cols.forEach(function (x) { for (var y = 0; y < N; y++) cells[y * N + x].classList.add('pvx'); });
    if (L.rows.length || L.cols.length) cells.forEach(function (c) { if (c.classList.contains('pvx')) c.style.setProperty('--pc', drag.p.c); });
  }
  function end(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
    var d = drag; drag = null; d.e.remove();
    var slot = trayEl.children[d.idx]; if (slot) slot.classList.remove('lifted');
    paint();
    if (d.pos) place(d.idx, d.pos[0], d.pos[1]);
  }
  function place(idx, x, y) {
    hist = { grid: grid.slice(), tray: tray.slice(), score: score, combo: combo };
    var p = tray[idx];
    p.s.forEach(function (q) { grid[(y + q[1]) * N + x + q[0]] = p.c; });
    tray[idx] = null; s.dirty();
    var gained = p.s.length;
    var L = linesWith([]), n = L.rows.length + L.cols.length;
    TV.sfx.place();
    if (n) {
      combo++;
      var clear = {};
      L.rows.forEach(function (yy) { for (var xx = 0; xx < N; xx++) clear[yy * N + xx] = 1; });
      L.cols.forEach(function (xx) { for (var yy = 0; yy < N; yy++) clear[yy * N + xx] = 1; });
      var pts = n * 10 * n * (1 + (combo - 1) * 0.5);
      gained += Math.round(pts);
      Object.keys(clear).forEach(function (k, j) { var c = cells[k]; c.classList.add('pop'); c.style.animationDelay = (j % N) * 25 + 'ms'; grid[k] = null; });
      setTimeout(function () { cells.forEach(function (c) { c.classList.remove('pop'); c.style.animationDelay = ''; }); paint(); }, 420);
      TV.sfx.clear();
      floatText('+' + Math.round(pts) + (combo > 1 ? ' · ' + (AR ? 'كومبو ×' : 'Combo ×') + combo : '') + (n > 1 ? '' : ''), x, y);
      if (grid.every(function (v) { return !v; })) { gained += 300; setTimeout(function () { floatText(AR ? 'لوحة نظيفة! +300' : 'Board clear! +300', 3, 3); }, 300); }
    } else combo = 0;
    score += gained; s.set('score', score);
    if (score > best) { best = score; TV.store.set('bp_best', best); s.set('best', best); }
    paint();
    if (tray.every(function (q) { return !q; })) deal(); else renderTray(false);
    setTimeout(checkOver, n ? 450 : 50);
  }
  function floatText(txt, x, y) {
    var e = TV.el('div', 'bp-float', txt), cs = cellSize(), r = boardEl.getBoundingClientRect(), br = s.board.getBoundingClientRect();
    e.style.left = (r.left - br.left + (x + 1) * cs) + 'px'; e.style.top = (r.top - br.top + y * cs) + 'px';
    fx.appendChild(e); setTimeout(function () { e.remove(); }, 1100);
  }
  function checkOver() {
    if (over) return;
    var live = tray.filter(Boolean);
    if (live.some(canPlaceAnywhere)) return;
    over = true; TV.sfx.bad();
    var stats = s.stats();
    var buttons = [{ label: T.newGame, primary: revived, onClick: function () { s.recordLoss(); s._dirty = false; s.newGame(true); } }];
    if (!revived) buttons.push({ label: '▶ ' + (AR ? 'تابع' : 'Continue'), primary: true, onClick: function () { TV.ads.reward('block-puzzle-continue', revive, checkOverAgain); } });
    s.modal({ icon: score >= best && score > 0 ? '🏆' : '🧩', title: AR ? 'لا مكان للقطع' : 'No more space', body: '<div class="gs-winrow"><div><span>' + (AR ? 'النتيجة' : 'Score') + '</span><b>' + score + '</b></div><div><span>' + (AR ? 'الأفضل' : 'Best') + '</span><b>' + best + '</b></div></div>' + (!revived ? '<p>' + (window.TV_PORTAL ? (AR ? 'شاهد إعلانًا قصيرًا لتفريغ وسط اللوحة والمتابعة.' : 'Watch a short ad to clear the middle of the board and keep going.') : (AR ? 'يمكنك مرة واحدة في كل لعبة تفريغ وسط اللوحة والمتابعة.' : 'Once per game you can clear the middle of the board and keep going.')) + '</p>' : ''), buttons: buttons });
    void stats;
  }
  function checkOverAgain() { over = false; checkOver(); }
  function revive() {
    revived = true; over = false;
    for (var y = 2; y < 6; y++) for (var x = 2; x < 6; x++) grid[y * N + x] = null;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) if ((y < 2 || y > 5 || x < 2 || x > 5) && Math.random() < 0.25) grid[y * N + x] = null;
    hist = null; TV.sfx.good(); paint(); deal();
  }
  function undo() {
    if (!hist || over) { if (!hist) s.toast(AR ? 'يمكنك التراجع عن حركة واحدة فقط.' : 'You can undo one move.'); return; }
    grid = hist.grid; tray = hist.tray; score = hist.score; combo = hist.combo; hist = null; s.set('score', score); TV.sfx.flip(); paint(); renderTray(false);
  }
  function fit() {
    var Wd = s.board.clientWidth, H = s.board.clientHeight; if (!Wd || !H) return;
    var side = Wd > H * 1.3; wrap.classList.toggle('side', side);
    var b = side ? Math.min(H - 30, (Wd - 60) * 0.62, 560) : Math.min(Wd - 24, H * 0.68, 560);
    wrap.style.setProperty('--b', Math.floor(b / N) * N + 'px');
    if (tray) renderTray(false);
  }
  function save() { if (grid && s._dirty && !over) TV.store.set('bp_save', { g: grid, t: tray, s: score, c: combo, r: revived }); else TV.store.set('bp_save', null); }

  var sv = TV.store.get('bp_save', null);
  if (sv && sv.g) { grid = sv.g; tray = sv.t; score = sv.s; combo = sv.c; revived = sv.r; s.set('score', score); s._dirty = true; s._counted = true; fit(); paint(); renderTray(false); setTimeout(checkOver, 300); }
  else { fit(); start(); }
})();
