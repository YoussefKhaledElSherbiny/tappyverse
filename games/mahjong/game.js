/* Mahjong Solitaire: match free pairs to clear the board. Every deal is generated so it can be solved. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var layoutName = TV.store.get('mj_layout', 'turtle');

  /* ---------- layouts (x, y in tile units, halves allowed; z = layer) ---------- */
  function rect(x0, x1, y0, y1, z, out) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) out.push([x, y, z]); return out; }
  var LAYOUTS = {
    easy: function () { var o = []; rect(0, 7, 0, 5, 0, o); rect(2, 5, 1, 4, 1, o); rect(3, 4, 2, 3, 2, o); rect(3, 4, 2, 3, 3, o); return o; },
    pyramid: function () { var o = []; rect(0, 9, 0, 7, 0, o); rect(1, 8, 1, 6, 1, o); rect(3, 6, 2, 5, 2, o); rect(4, 5, 3, 4, 3, o); return o; },
    turtle: function () {
      var o = [], rows = [[0, 11], [2, 9], [1, 10], [0, 11], [0, 11], [1, 10], [2, 9], [0, 11]];
      rows.forEach(function (r, y) { for (var x = r[0]; x <= r[1]; x++) o.push([x, y, 0]); });
      o.push([-1, 3.5, 0], [12, 3.5, 0], [13, 3.5, 0]);
      rect(3, 8, 1, 6, 1, o); rect(4, 7, 2, 5, 2, o); rect(5, 6, 3, 4, 3, o); o.push([5.5, 3.5, 4]);
      return o;
    }
  };
  var NAMES = { easy: AR ? 'سهل' : 'Easy', pyramid: AR ? 'الهرم' : 'Pyramid', turtle: AR ? 'السلحفاة' : 'Turtle' };

  /* ---------- tile faces ---------- */
  var KINDS = []; // {g: group, n: number, m: match key}
  ['d', 'b', 'c'].forEach(function (g) { for (var n = 1; n <= 9; n++) KINDS.push({ g: g, n: n, m: g + n }); });
  ['E', 'S', 'W', 'N'].forEach(function (w) { KINDS.push({ g: 'w', n: w, m: 'w' + w }); });
  ['R', 'G', 'Wh'].forEach(function (d) { KINDS.push({ g: 'r', n: d, m: 'r' + d }); });
  var FLOWERS = ['🌸', '🌼', '🌺', '🌻'], SEASONS = ['🌱', '☀️', '🍂', '❄️'];
  var DOTS = { 1: [[20, 26]], 2: [[20, 14], [20, 38]], 3: [[10, 10], [20, 26], [30, 42]], 4: [[12, 15], [28, 15], [12, 37], [28, 37]], 5: [[11, 12], [29, 12], [20, 26], [11, 40], [29, 40]], 6: [[12, 10], [28, 10], [12, 26], [28, 26], [12, 42], [28, 42]], 7: [[9, 8], [20, 13], [31, 18], [12, 31], [28, 31], [12, 44], [28, 44]], 8: [[12, 8], [28, 8], [12, 20], [28, 20], [12, 32], [28, 32], [12, 44], [28, 44]], 9: [[9, 10], [20, 10], [31, 10], [9, 26], [20, 26], [31, 26], [9, 42], [20, 42], [31, 42]] };
  var CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'], WIND = { E: '東', S: '南', W: '西', N: '北' };
  var DOTC = ['#1e6fd9', '#16a34a', '#dc2626'];
  function svg(inner) { return '<svg viewBox="0 0 40 52" aria-hidden="true">' + inner + '</svg>'; }
  function faceSvg(k) {
    if (k.g === 'd') {
      var r = k.n === 1 ? 13 : k.n <= 4 ? 7 : k.n <= 6 ? 6.2 : 5.4;
      return svg(DOTS[k.n].map(function (p, i) { var c = DOTC[k.n === 1 ? 2 : i % 3]; return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + (k.n === 1 ? 3 : 2.2) + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r * 0.42 + '" fill="' + c + '"/>'; }).join(''));
    }
    if (k.g === 'b') {
      if (k.n === 1) return svg('<path d="M20 8c-6 6-8 14-6 22 1 5 5 9 6 14 1-5 5-9 6-14 2-8 0-16-6-22z" fill="#16a34a"/><circle cx="20" cy="20" r="3" fill="#fff"/><path d="M20 30v14" stroke="#b45309" stroke-width="2"/>');
      return svg(DOTS[k.n].map(function (p, i) { var c = (k.n === 9 && i % 3 === 1) || (k.n === 5 && i === 2) ? '#dc2626' : '#15803d'; return '<rect x="' + (p[0] - 2.6) + '" y="' + (p[1] - 6.5) + '" width="5.2" height="13" rx="2.6" fill="' + c + '"/><path d="M' + (p[0] - 2.6) + ' ' + p[1] + 'h5.2" stroke="#fff" stroke-width="1"/>'; }).join(''));
    }
    if (k.g === 'c') return svg('<text x="20" y="21" text-anchor="middle" font-size="17" font-weight="700" fill="#1f2937">' + CN[k.n] + '</text><text x="20" y="45" text-anchor="middle" font-size="19" font-weight="700" fill="#c0262d">萬</text>');
    if (k.g === 'w') return svg('<text x="20" y="35" text-anchor="middle" font-size="26" font-weight="700" fill="#1f2937">' + WIND[k.n] + '</text><text x="35" y="11" text-anchor="end" font-size="8" font-weight="700" fill="#6b7280">' + k.n + '</text>');
    if (k.g === 'r') {
      if (k.n === 'Wh') return svg('<rect x="8" y="9" width="24" height="34" rx="3" fill="none" stroke="#1e6fd9" stroke-width="3"/><rect x="13" y="14" width="14" height="24" rx="2" fill="none" stroke="#1e6fd9" stroke-width="1.5"/>');
      return svg('<text x="20" y="36" text-anchor="middle" font-size="27" font-weight="700" fill="' + (k.n === 'R' ? '#c0262d' : '#15803d') + '">' + (k.n === 'R' ? '中' : '發') + '</text>');
    }
    return svg('<text x="20" y="34" text-anchor="middle" font-size="22">' + k.e + '</text><text x="35" y="11" text-anchor="end" font-size="8" font-weight="700" fill="#6b7280">' + k.i + '</text>');
  }
  // 144 faces: 34 kinds x 4, plus 4 flowers and 4 seasons (any flower matches any flower)
  function facePairs(nPairs, rnd) {
    var pairs = [];
    KINDS.forEach(function (k) { pairs.push([k, k], [k, k]); });
    var fl = FLOWERS.map(function (e, i) { return { g: 'f', e: e, i: i + 1, m: 'flower' }; }), se = SEASONS.map(function (e, i) { return { g: 's', e: e, i: i + 1, m: 'season' }; });
    pairs.push([fl[0], fl[1]], [fl[2], fl[3]], [se[0], se[1]], [se[2], se[3]]);
    TV.shuffle(pairs, rnd);
    return pairs.slice(0, nPairs);
  }

  /* ---------- rules ---------- */
  var tiles = [], hist = [], sel = null, s, board, tw, th, dep, portrait = false, busy = false, seed = 0;
  function overlaps(a, b) { return Math.abs(a.x - b.x) < 0.99 && Math.abs(a.y - b.y) < 0.99; }
  function isFree(t, set) {
    set = set || tiles; var left = false, right = false;
    for (var i = 0; i < set.length; i++) {
      var o = set[i]; if (o === t || o.gone) continue;
      if (o.z === t.z + 1 && overlaps(o, t)) return false;
      if (o.z === t.z && Math.abs(o.y - t.y) < 0.99) { var dx = o.x - t.x; if (dx > -1.01 && dx < -0.99) left = true; if (dx > 0.99 && dx < 1.01) right = true; }
    }
    return !left || !right;
  }
  function match(a, b) { return a !== b && a.k.m === b.k.m; }
  // Assign faces by simulating removals: pairs are always removed from free positions, so playing in reverse wins.
  function assign(pos, faces, rnd) {
    for (var attempt = 0; attempt < 60; attempt++) {
      var live = pos.map(function (p) { return { x: p.x, y: p.y, z: p.z, ref: p, gone: false }; }), ok = true;
      for (var n = 0; n < faces.length; n++) {
        var free = live.filter(function (t) { return !t.gone && isFree(t, live); });
        if (free.length < 2) { ok = false; break; }
        TV.shuffle(free, rnd);
        // prefer removing high tiles first, so the board does not end with an impossible stack
        free.sort(function (a, b) { return b.z - a.z; });
        var a = free[0], b = free[1 + Math.floor(rnd() * Math.min(free.length - 1, 4))];
        a.gone = b.gone = true; a.ref.k = faces[n][0]; b.ref.k = faces[n][1];
      }
      if (ok) return true;
    }
    return false;
  }

  s = TV.shell({
    slug: 'mahjong', title: 'Mahjong Solitaire', cls: 'mj', stats: ['time', 'tiles'], hints: 3, label: true,
    statKey: function () { return layoutName; },
    buttons: [
      { id: 'new', icon: 'new', label: T.newGame, onClick: function () { s.newGame(); } },
      { id: 'undo', icon: 'undo', label: T.undo, onClick: undo },
      { id: 'hint', icon: 'hint', label: T.hint, onClick: function () { s.useHint(hint); } },
      { id: 'shuffle', icon: 'shuffle', label: AR ? 'خلط' : 'Shuffle', onClick: function () { reshuffle(true); } },
      { id: 'opt', icon: 'settings', label: NAMES[layoutName], title: AR ? 'الشكل' : 'Layout', onClick: options }
    ],
    onNew: function () { deal(); }, onUndo: undo, onResize: render, onSave: save
  });
  s.root.querySelector('[data-k="tiles"]').previousSibling.textContent = AR ? 'البلاطات' : 'Tiles';
  s.syncHint();
  board = TV.el('div', 'mj-board'); s.board.appendChild(board);
  board.addEventListener('click', function (e) { var el = e.target.closest('.mj-t'); if (el) tap(tiles[+el.dataset.i]); else clearSel(); });

  function options() {
    s.dismissable = true;
    s.modal({ title: AR ? 'اختر الشكل' : 'Choose a layout', body: '<p>' + (AR ? 'سهل للعبة سريعة، والسلحفاة هي الشكل الكلاسيكي بـ 144 بلاطة.' : 'Easy is a quick game. Turtle is the classic 144-tile layout.') + '</p>',
      buttons: ['easy', 'pyramid', 'turtle'].map(function (n) { return { label: NAMES[n], primary: n === layoutName, onClick: function () { if (n !== layoutName) { layoutName = n; TV.store.set('mj_layout', n); s.btn.opt.querySelector('span').textContent = NAMES[n]; s.newGame(true); } } }; }) });
  }

  function deal() {
    seed = Math.floor(Math.random() * 1e9) + 1; var rnd = TV.rng(seed);
    portrait = s.board.clientHeight > s.board.clientWidth * 1.15;
    var raw = LAYOUTS[layoutName]();
    tiles = raw.map(function (p, i) { return { i: i, x: portrait ? p[1] : p[0], y: portrait ? p[0] : p[1], z: p[2], gone: false }; });
    assign(tiles, facePairs(tiles.length / 2, rnd), rnd);
    hist = []; sel = null; s.hintsLeft = 3; s.syncHint(); s.timer.reset(); s._dirty = false;
    s.label(NAMES[layoutName]); build(); render(); sync();
  }
  function build() {
    board.innerHTML = '';
    tiles.forEach(function (t) {
      var e = TV.el('div', 'mj-t', '<div class="mj-f">' + faceSvg(t.k) + '</div>'); e.dataset.i = t.i; t.el = e;
      e.style.zIndex = t.z * 1000 + Math.round(t.y * 2) * 30 + Math.round(t.x * 2) + 10; board.appendChild(e);
    });
  }
  function render() {
    var W = s.board.clientWidth, H = s.board.clientHeight; if (!W || !H || !tiles.length) return;
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, maxZ = 0;
    tiles.forEach(function (t) { minX = Math.min(minX, t.x); maxX = Math.max(maxX, t.x); minY = Math.min(minY, t.y); maxY = Math.max(maxY, t.y); maxZ = Math.max(maxZ, t.z); });
    var cols = maxX - minX + 1, rows = maxY - minY + 1, pad = 14;
    tw = Math.min((W - pad * 2) / (cols + maxZ * 0.12 + 0.1), (H - pad * 2) / (rows * 1.3 + maxZ * 0.12 + 0.1), 74);
    th = tw * 1.3; dep = tw * 0.12;
    var bw = cols * tw + maxZ * dep, bh = rows * th + maxZ * dep;
    var ox = (W - bw) / 2 + maxZ * dep - minX * tw, oy = (H - bh) / 2 + maxZ * dep - minY * th;
    board.style.setProperty('--tw', tw + 'px'); board.style.setProperty('--th', th + 'px'); board.style.setProperty('--dep', Math.max(2, dep * 0.9) + 'px');
    tiles.forEach(function (t) {
      t.el.style.transform = 'translate(' + (ox + t.x * tw - t.z * dep) + 'px,' + (oy + t.y * th - t.z * dep) + 'px)';
      t.el.classList.toggle('gone', t.gone);
    });
    paintFree();
  }
  function paintFree() { tiles.forEach(function (t) { if (!t.gone) t.el.classList.toggle('blocked', !isFree(t)); }); }
  function sync() { s.set('tiles', tiles.filter(function (t) { return !t.gone; }).length); }
  function clearSel() { if (sel) sel.el.classList.remove('sel'); sel = null; }

  function tap(t) {
    if (busy || t.gone) return;
    if (!isFree(t)) { t.el.classList.add('nope'); setTimeout(function () { t.el.classList.remove('nope'); }, 350); TV.sfx.bad(); return; }
    if (!sel) { sel = t; t.el.classList.add('sel'); TV.sfx.click(); return; }
    if (sel === t) { clearSel(); return; }
    if (match(sel, t)) {
      var a = sel; clearSel(); a.gone = t.gone = true; hist.push([a.i, t.i]);
      s.dirty(); TV.sfx.good(); sync();
      [a, t].forEach(function (x) { x.el.classList.add('pop'); });
      setTimeout(function () { [a, t].forEach(function (x) { x.el.classList.remove('pop'); x.el.classList.add('gone'); }); paintFree(); after(); }, 230);
    } else { clearSel(); sel = t; t.el.classList.add('sel'); TV.sfx.click(); }
  }
  function after() {
    var left = tiles.filter(function (t) { return !t.gone; });
    if (!left.length) { TV.store.set('mj_save', null); s.win({ extra: '<p>' + NAMES[layoutName] + '</p>' }); return; }
    if (!findPair()) {
      s.modal({ icon: '🀄', title: AR ? 'لا توجد أزواج حرة' : 'No more moves', body: '<p>' + (AR ? 'اخلط البلاطات المتبقية للمتابعة، أو تراجع.' : 'Shuffle the remaining tiles to keep going, or undo.') + '</p>',
        buttons: [{ label: T.undo, onClick: undo }, { label: AR ? 'خلط' : 'Shuffle', primary: true, onClick: function () { reshuffle(false); } }] });
    }
  }
  function findPair() {
    var free = tiles.filter(function (t) { return !t.gone && isFree(t); });
    for (var i = 0; i < free.length; i++) for (var j = i + 1; j < free.length; j++) if (match(free[i], free[j])) return [free[i], free[j]];
    return null;
  }
  function hint() {
    var p = findPair(); if (!p) { s.toast(AR ? 'لا توجد أزواج. جرّب الخلط.' : 'No pairs. Try a shuffle.'); return; }
    p.forEach(function (t) { t.el.classList.add('hint'); setTimeout(function () { t.el.classList.remove('hint'); }, 1300); });
  }
  function undo() {
    if (busy || !hist.length) return; clearSel();
    var h = hist.pop(); h.forEach(function (i) { tiles[i].gone = false; tiles[i].el.classList.remove('gone'); });
    TV.sfx.flip(); paintFree(); sync();
  }
  // Re-deal the faces still on the board into a solvable arrangement.
  function reshuffle(ask) {
    var left = tiles.filter(function (t) { return !t.gone; }); if (!left.length) return;
    var go = function () {
      var faces = left.map(function (t) { return t.k; }), byKey = {}, pairs = [];
      faces.forEach(function (k) { (byKey[k.m] = byKey[k.m] || []).push(k); });
      Object.keys(byKey).forEach(function (m) { var a = byKey[m]; for (var i = 0; i + 1 < a.length; i += 2) pairs.push([a[i], a[i + 1]]); });
      var rnd = TV.rng(Math.floor(Math.random() * 1e9));
      if (!assign(left, TV.shuffle(pairs, rnd), rnd)) { s.toast(AR ? 'تعذّر الخلط. جرّب التراجع.' : "Couldn't shuffle. Try undo."); return; }
      left.forEach(function (t) { t.el.querySelector('.mj-f').innerHTML = faceSvg(t.k); t.el.classList.add('flash'); setTimeout(function () { t.el.classList.remove('flash'); }, 500); });
      clearSel(); hist = []; s.dirty(); TV.sfx.flip(); paintFree();
    };
    if (ask && findPair()) { s.useHint(go); } else go();
  }
  function save() {
    if (!tiles.length || !s._dirty || tiles.every(function (t) { return t.gone; })) { TV.store.set('mj_save', null); return; }
    TV.store.set('mj_save', { l: layoutName, p: portrait, t: s.timer.get(), h: hist, tiles: tiles.map(function (t) { return [t.x, t.y, t.z, t.gone ? 1 : 0, t.k.m, t.k.e || '', t.k.i || 0]; }) });
  }
  function load(sv) {
    var byM = {}; KINDS.forEach(function (k) { byM[k.m] = k; });
    tiles = sv.tiles.map(function (a, i) { var k = byM[a[4]] || { g: a[4] === 'flower' ? 'f' : 's', e: a[5], i: a[6], m: a[4] }; return { i: i, x: a[0], y: a[1], z: a[2], gone: !!a[3], k: k }; });
    layoutName = sv.l; portrait = sv.p; hist = sv.h || []; s.label(NAMES[layoutName]); s.btn.opt.querySelector('span').textContent = NAMES[layoutName];
    build(); render(); sync(); s._dirty = true; s._counted = true; s.timer.reset(); s.timer.add(sv.t);
  }
  var sv = TV.store.get('mj_save', null);
  if (sv && sv.tiles) { try { load(sv); } catch (e) { deal(); } } else deal();
})();
