/* Tappyverse game shell: storage, sound, ads, stats, toolbar, dialogs and timers shared by every game.
   Games call TV.shell({...}) and draw into shell.board (plain DOM, so everything stays crisp at any size). */
(function () {
  'use strict';
  var TV = (window.TV = window.TV || {});
  var PORTAL = window.TV_PORTAL || null;
  var AR = document.documentElement.lang === 'ar';

  /* ---------- storage ---------- */
  TV.store = {
    get: function (k, d) { try { var v = localStorage.getItem('tv_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('tv_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  TV.dayNum = function () { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); };
  // Seeded random numbers, so a deal number or a daily puzzle is the same for everyone.
  TV.rng = function (seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  TV.shuffle = function (a, rnd) { rnd = rnd || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  TV.fmtTime = function (s) { s = Math.floor(s); var m = Math.floor(s / 60), h = Math.floor(m / 60); m = m % 60; var ss = ('0' + (s % 60)).slice(-2); return h ? h + ':' + ('0' + m).slice(-2) + ':' + ss : m + ':' + ss; };
  TV.el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  function track(name, params) { if (typeof window.gtag === 'function') { try { window.gtag('event', name, params || {}); } catch (e) {} } }
  TV.track = track;

  /* ---------- sound (tiny WebAudio blips, no files) ---------- */
  var actx = null, master = null, muted = TV.store.get('muted', false);
  function audio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return actx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    actx = new AC(); master = actx.createGain(); master.gain.value = muted ? 0 : 0.35; master.connect(actx.destination); return actx;
  }
  function tone(f, d, type, v, to, delay) {
    var a = actx; if (!a || muted) return;
    var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(d, v, freq) {
    var a = actx; if (!a || muted) return;
    var n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
    for (var i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 2400; g.gain.value = v || 0.2;
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  document.addEventListener('pointerdown', audio, { capture: true, passive: true });
  TV.sfx = {
    place: function () { noise(0.06, 0.35, 2600); },
    flip: function () { noise(0.05, 0.25, 4200); },
    click: function () { tone(660, 0.05, 'triangle', 0.15); },
    good: function () { tone(784, 0.08, 'sine', 0.2); tone(1175, 0.12, 'sine', 0.16, null, 0.06); },
    clear: function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.14, 'triangle', 0.16, null, i * 0.05); }); },
    bad: function () { tone(220, 0.14, 'triangle', 0.18, 160); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.16, null, i * 0.09); }); }
  };
  TV.isMuted = function () { return muted; };
  TV.setMuted = function (m) { muted = m; TV.store.set('muted', m); if (master) master.gain.value = m ? 0 : 0.35; };

  /* ---------- ads ----------
     Own site: AdSense H5 Games Ads (adBreak) - a start ad, then an interstitial between deals (AdSense paces them).
     Portals (CrazyGames, GameDistribution) set window.TV_PORTAL and get the same calls through their SDK. */
  var adStarted = false, adBusy = false, adPending = null;
  TV.ads = {
    // Between games. done() always runs, ad or not.
    next: function (name, done) {
      done = done || function () {};
      // A second request while an ad break is pending replaces the first, so only the latest new game starts.
      if (adBusy) { adPending = done; return; }
      var run = function () { var d = adPending || done; adPending = null; d(); };
      var type = adStarted ? 'next' : 'start'; adStarted = true;
      if (PORTAL && PORTAL.interstitial) { adBusy = true; var f = false; PORTAL.interstitial(function () { if (f) return; f = true; adBusy = false; run(); }); return; }
      if (!PORTAL || typeof window.adBreak !== 'function') return done(); // own site: no in-game ad breaks
      var fin = false, finish = function () { if (fin) return; fin = true; adBusy = false; run(); };
      adBusy = true;
      try {
        window.adBreak({ type: type, name: name, beforeAd: function () { if (master) master.gain.value = 0; }, afterAd: function () { if (master) master.gain.value = muted ? 0 : 0.35; }, adBreakDone: finish });
      } catch (e) { finish(); }
      setTimeout(finish, 1500); // never block play if the ad library is slow
    },
    // Rewarded: granted() if the player watched; when no ad is available we stay generous and grant anyway.
    reward: function (name, granted, denied) {
      if (PORTAL && PORTAL.rewarded) { var f = false; PORTAL.rewarded(function () { if (f) return; f = true; granted(); }, function () { if (f) return; f = true; granted(); }); return; }
      if (!PORTAL || typeof window.adBreak !== 'function') return granted(); // own site: extra hints are free
      var given = false, offered = false;
      try {
        window.adBreak({
          type: 'reward', name: name,
          beforeAd: function () { if (master) master.gain.value = 0; }, afterAd: function () { if (master) master.gain.value = muted ? 0 : 0.35; },
          beforeReward: function (show) { offered = true; show(); },
          adViewed: function () { given = true; track('reward_viewed', { name: name }); granted(); },
          adDismissed: function () { if (!given && denied) setTimeout(denied, 0); },
          adBreakDone: function () { if (!offered && !given) { given = true; granted(); } }
        });
      } catch (e) { granted(); }
    }
  };

  /* ---------- text ---------- */
  var T = AR ? {
    time: 'الوقت', moves: 'الحركات', score: 'النقاط', newGame: 'لعبة جديدة', undo: 'تراجع', hint: 'تلميح', won: 'فزت!', played: 'لعبت', wins: 'فوز', rate: 'نسبة الفوز', best: 'أفضل وقت', streak: 'سلسلة', again: 'لعبة جديدة', cancel: 'إلغاء', confirmNew: 'بدء لعبة جديدة؟ ستُحتسب هذه اللعبة كخسارة.', start: 'ابدأ', noHint: 'لا توجد حركات مفيدة. جرّب سحب ورقة.', watch: 'شاهد إعلانًا لتحصل على 3 تلميحات', more: 'هل تريد 3 تلميحات أخرى؟', settings: 'الإعدادات', close: 'إغلاق'
  } : {
    time: 'Time', moves: 'Moves', score: 'Score', newGame: 'New game', undo: 'Undo', hint: 'Hint', won: 'You won!', played: 'Played', wins: 'Won', rate: 'Win rate', best: 'Best time', streak: 'Streak', again: 'New game', cancel: 'Cancel', confirmNew: 'Start a new game? This one will count as a loss.', start: 'Start', noHint: 'No helpful moves. Try drawing a card.', watch: 'Watch an ad for 3 more hints', more: 'Want 3 more hints?', settings: 'Settings', close: 'Close'
  };
  TV.T = T;

  var ICON = {
    'new': '<path d="M12 5v14M5 12h14"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    hint: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    mute: '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>',
    full: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    daily: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    erase: '<path d="M20 20H9l-5-5 10-10 7 7-6 6"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
    flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'
  };
  TV.icon = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || '') + '</svg>'; };

  /* ---------- shell ---------- */
  TV.shell = function (o) {
    var root = document.getElementById('game-root');
    root.innerHTML = '';
    root.classList.add('gs', 'gs-' + o.slug);
    if (o.cls) root.classList.add(o.cls);
    var s = { slug: o.slug, opts: o, vals: {}, hintsLeft: o.hints == null ? 99 : o.hints };
    var bar = TV.el('div', 'gs-bar'), stats = TV.el('div', 'gs-stats'), tools = TV.el('div', 'gs-tools');
    (o.stats || []).forEach(function (k) {
      var lbl = T[k] || k, b = TV.el('div', 'gs-stat', '<span>' + lbl + '</span><b data-k="' + k + '">' + (k === 'time' ? '0:00' : '0') + '</b>');
      stats.appendChild(b);
    });
    if (o.label) { var lb = TV.el('div', 'gs-label'); lb.id = 'gs-label'; stats.insertBefore(lb, stats.firstChild); s.labelEl = lb; }
    var btns = {};
    function addBtn(b, where) {
      var el = TV.el('button', 'gs-btn' + (b.primary ? ' primary' : ''), TV.icon(b.icon) + '<span>' + b.label + '</span>');
      el.type = 'button'; el.title = b.title || b.label; el.setAttribute('aria-label', b.title || b.label);
      el.addEventListener('click', function (e) { e.stopPropagation(); audio(); TV.sfx.click(); b.onClick(); });
      (where || tools).appendChild(el); btns[b.id] = el; return el;
    }
    (o.buttons || []).forEach(function (b) { addBtn(b); });
    var util = TV.el('div', 'gs-util');
    var muteB = TV.el('button', 'gs-ic'); muteB.type = 'button';
    function syncMute() { muteB.innerHTML = TV.icon(muted ? 'mute' : 'sound'); muteB.setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); }
    muteB.addEventListener('click', function () { TV.setMuted(!muted); syncMute(); }); syncMute();
    var fsB = TV.el('button', 'gs-ic', TV.icon('full')); fsB.type = 'button'; fsB.setAttribute('aria-label', 'Fullscreen');
    fsB.addEventListener('click', function () {
      var el = document.getElementById('play') || root;
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
    });
    util.appendChild(muteB); if (document.fullscreenEnabled) util.appendChild(fsB);
    bar.appendChild(stats); bar.appendChild(util);
    var board = TV.el('div', 'gs-board'); board.setAttribute('role', 'application'); board.setAttribute('aria-label', o.title);
    var toast = TV.el('div', 'gs-toast'); toast.setAttribute('role', 'status');
    var modal = TV.el('div', 'gs-modal'); modal.hidden = true;
    root.appendChild(bar); root.appendChild(board); root.appendChild(tools); root.appendChild(toast); root.appendChild(modal);
    s.root = root; s.board = board; s.tools = tools; s.btn = btns; s.addBtn = addBtn;

    s.set = function (k, v) { s.vals[k] = v; var e = stats.querySelector('[data-k="' + k + '"]'); if (e) e.textContent = k === 'time' ? TV.fmtTime(v) : v; };
    s.label = function (t) { if (s.labelEl) s.labelEl.textContent = t; };
    var tt = 0;
    s.toast = function (msg, ms) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, ms || 1800); };

    /* dialogs */
    s.modal = function (m) {
      modal.innerHTML = '';
      var card = TV.el('div', 'gs-dialog' + (m.cls ? ' ' + m.cls : ''));
      if (m.icon) card.appendChild(TV.el('div', 'gs-d-icon', m.icon));
      if (m.title) card.appendChild(TV.el('h2', '', m.title));
      if (m.body) card.appendChild(TV.el('div', 'gs-d-body', m.body));
      var acts = TV.el('div', 'gs-d-acts');
      (m.buttons || []).forEach(function (b) {
        var e = TV.el('button', 'gs-d-btn' + (b.primary ? ' primary' : ''), b.label); e.type = 'button';
        e.addEventListener('click', function () { if (!b.keep) s.close(); if (b.onClick) b.onClick(); });
        acts.appendChild(e);
      });
      card.appendChild(acts); modal.appendChild(card); modal.hidden = false;
      requestAnimationFrame(function () { modal.classList.add('show'); var p = acts.querySelector('.primary') || acts.querySelector('button'); if (p) p.focus({ preventScroll: true }); });
      return card;
    };
    s.close = function () { modal.classList.remove('show'); modal.hidden = true; s.dismissable = false; };
    s.isOpen = function () { return !modal.hidden; };
    modal.addEventListener('click', function (e) { if (e.target === modal && s.dismissable) s.close(); });

    /* timer: runs only while playing and visible */
    var tStart = 0, tAcc = 0, running = false;
    s.timer = {
      reset: function () { tAcc = 0; running = false; s.set('time', 0); },
      add: function (sec) { tAcc += sec || 0; s.set('time', s.timer.get()); },
      start: function () { if (!running) { running = true; tStart = performance.now(); } },
      stop: function () { if (running) { tAcc += (performance.now() - tStart) / 1000; running = false; } },
      get: function () { return tAcc + (running ? (performance.now() - tStart) / 1000 : 0); },
      running: function () { return running; }
    };
    setInterval(function () { if (running && o.stats && o.stats.indexOf('time') >= 0) s.set('time', s.timer.get()); }, 500);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { s._wasRunning = running; s.timer.stop(); } else if (s._wasRunning) s.timer.start(); });

    /* stats (per game, kept on this device) */
    var SK = 'stats_' + o.slug + (o.statKey ? '_' + o.statKey() : '');
    s.stats = function () { return TV.store.get('stats_' + o.slug + (o.statKey ? '_' + o.statKey() : ''), { p: 0, w: 0, s: 0, bs: 0, bt: 0, hs: 0 }); };
    s.recordStart = function () { var st = s.stats(); st.p++; st.s = st.cur ? st.s : st.s; TV.store.set(key(), st); s._counted = true; track('game_start', { game: o.slug }); };
    function key() { return 'stats_' + o.slug + (o.statKey ? '_' + o.statKey() : ''); }
    s.recordWin = function (secs, score) {
      var st = s.stats(); st.w++; st.s = (st.s || 0) + 1; st.bs = Math.max(st.bs || 0, st.s);
      var bestT = !st.bt || secs < st.bt; if (bestT) st.bt = Math.round(secs);
      var bestS = score != null && score > (st.hs || 0); if (bestS) st.hs = score;
      TV.store.set(key(), st); s._counted = false; track('game_win', { game: o.slug, seconds: Math.round(secs) });
      return { st: st, bestTime: bestT, bestScore: bestS };
    };
    s.recordLoss = function () { var st = s.stats(); st.s = 0; TV.store.set(key(), st); s._counted = false; };
    s.statsHtml = function (extra) {
      var st = s.stats(), rate = st.p ? Math.round(100 * st.w / st.p) : 0;
      var cells = [[T.played, st.p], [T.wins, st.w], [T.rate, rate + '%'], [T.streak, st.s || 0]];
      if (st.bt && !o.noTime) cells.push([T.best, TV.fmtTime(st.bt)]);
      return (extra || '') + '<div class="gs-statgrid">' + cells.map(function (c) { return '<div><b>' + c[1] + '</b><span>' + c[0] + '</span></div>'; }).join('') + '</div>';
    };

    /* the standard win dialog, with an ad break before the next deal */
    s.win = function (o2) {
      s.timer.stop();
      var secs = s.timer.get(), r = s.recordWin(secs, o2 && o2.score);
      TV.sfx.win(); s.confetti();
      var rows = '<div class="gs-winrow">' + (o.noTime ? '' : '<div><span>' + T.time + '</span><b>' + TV.fmtTime(secs) + (r.bestTime ? ' <em>★</em>' : '') + '</b></div>') +
        (o2 && o2.moves != null ? '<div><span>' + T.moves + '</span><b>' + o2.moves + '</b></div>' : '') +
        (o2 && o2.score != null ? '<div><span>' + T.score + '</span><b>' + o2.score + (r.bestScore ? ' <em>★</em>' : '') + '</b></div>' : '') + '</div>';
      setTimeout(function () {
        s.modal({ cls: 'win', icon: '🏆', title: (o2 && o2.title) || T.won, body: rows + s.statsHtml(o2 && o2.extra), buttons: [{ label: (o2 && o2.next) || T.again, primary: true, onClick: function () { s.newGame(true); } }] });
      }, 900);
    };

    /* new game: counts an unfinished game as a loss, shows an ad between deals */
    s.newGame = function (skipConfirm, arg) {
      var go = function () { if (s._counted && s._dirty) s.recordLoss(); s._dirty = false; TV.ads.next(o.slug + '-new', function () { o.onNew(arg); }); };
      if (!skipConfirm && s._dirty && !o.noConfirm) {
        s.modal({ title: T.newGame, body: '<p>' + T.confirmNew + '</p>', buttons: [{ label: T.cancel }, { label: T.newGame, primary: true, onClick: go }] });
      } else go();
    };
    s.dirty = function () { if (!s._dirty) { s._dirty = true; if (!s._counted) s.recordStart(); } s.timer.start(); };

    /* hints: a few free per game, more for a rewarded ad */
    s.useHint = function (fn) {
      if (s.hintsLeft > 0) { s.hintsLeft--; fn(); s.syncHint(); return; }
      s.modal({ icon: '💡', title: T.hint, body: '<p>' + (PORTAL ? T.watch : T.more) + '</p>', buttons: [{ label: T.cancel }, { label: '▶ ' + T.hint + ' ×3', primary: true, onClick: function () { TV.ads.reward(o.slug + '-hints', function () { s.hintsLeft = 3; s.syncHint(); fn(); s.hintsLeft--; s.syncHint(); }); } }] });
    };
    s.syncHint = function () { var b = btns.hint; if (!b) return; var n = b.querySelector('i') || TV.el('i'); n.textContent = s.hintsLeft > 9 ? '' : s.hintsLeft; if (!n.parentNode) b.appendChild(n); };

    /* confetti (canvas overlay, removed when done) */
    s.confetti = function () {
      var c = TV.el('canvas', 'gs-confetti'), r = root.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = r.width * dpr; c.height = r.height * dpr; root.appendChild(c);
      var x = c.getContext('2d'), P = [], cols = ['#3355ff', '#ff7a45', '#16a36a', '#ffc53d', '#e5484d', '#8e4ec6'];
      for (var i = 0; i < 140; i++) P.push({ x: r.width * (0.2 + Math.random() * 0.6), y: r.height * 0.35, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 11 - 3, s: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[i % cols.length] });
      var t0 = performance.now();
      (function f(now) {
        var t = (now - t0) / 1000; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, r.width, r.height);
        P.forEach(function (p) { p.vy += 0.32; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(0, 1 - t / 2.6); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
        if (t < 2.6) requestAnimationFrame(f); else c.remove();
      })(t0);
    };

    /* size: games lay themselves out from the board's size */
    var lastW = 0, lastH = 0;
    function fit() {
      var w = board.clientWidth, h = board.clientHeight;
      if (w === lastW && h === lastH) return; lastW = w; lastH = h;
      if (o.onResize && w && h) o.onResize(w, h);
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(board); else window.addEventListener('resize', fit);
    document.addEventListener('fullscreenchange', function () { setTimeout(fit, 60); });
    s.fit = function () { lastW = 0; fit(); };

    window.addEventListener('keydown', function (e) {
      var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      if (s.isOpen()) { if (e.key === 'Escape' && s.dismissable) s.close(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && o.onUndo) { e.preventDefault(); o.onUndo(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (o.onKey && o.onKey(e.key, e) !== false) return;
      if ((e.key === 'h' || e.key === 'H') && btns.hint) { btns.hint.click(); }
      else if ((e.key === 'n' || e.key === 'N') && o.onNew) { s.newGame(); }
      else if ((e.key === 'u' || e.key === 'U') && o.onUndo) { o.onUndo(); }
    });
    window.addEventListener('beforeunload', function () { if (o.onSave) o.onSave(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && o.onSave) o.onSave(); });

    // Remember the game for "Continue playing" on the homepage.
    try { var rec = TV.store.get('recent', []).filter(function (x) { return x !== o.slug; }); rec.unshift(o.slug); TV.store.set('recent', rec.slice(0, 8)); } catch (e) {}
    if (PORTAL && PORTAL.event) PORTAL.event('start');
    TV.current = s;
    return s;
  };
})();
