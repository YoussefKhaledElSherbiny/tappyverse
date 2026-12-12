/* Tappyverse mini game engine: loop, scaling, input, audio, particles, shake, high scores. */
(function () {
  'use strict';
  var TV = (window.TV = window.TV || {});
  var SELF = document.currentScript ? document.currentScript.src : '';
  // Game portals (CrazyGames, GameDistribution) set window.TV_PORTAL to route ads through their SDK.
  var PORTAL = window.TV_PORTAL || null;
  // Arabic pages (<html lang="ar">) get Arabic overlay text; the page can also give the game's Arabic title and help.
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? { best: 'أعلى نتيجة', score: 'النتيجة', newBest: 'رقم قياسي جديد!', over: 'انتهت اللعبة', record: 'أفضل نتيجة لك', ad: '\u25B6 شاهد إعلانًا للمتابعة', cont: '\u2764 تابع', again: 'العب مرة أخرى', play: 'العب', share: 'تحدَّ صديقك', next: 'اللعبة التالية', copied: 'تم نسخ الرابط!', scored: function (sc, t) { return 'حققت ' + sc + ' نقطة في ' + t + ' على Tappyverse. هل تقدر تغلبني؟'; } }
    : { best: 'Best', score: 'Score', newBest: 'New Best!', over: 'Game Over', record: 'Personal record', ad: '\u25B6 Watch ad to continue', cont: '\u2764 Continue', again: 'Play Again', play: 'Play', share: 'Challenge a friend', next: 'Up next', copied: 'Link copied!', scored: function (sc, t) { return 'I scored ' + sc + ' in ' + t + ' on Tappyverse. Can you beat it?'; } };
  var artUrl = function (slug) { if (window.TV_ARTURL) return window.TV_ARTURL(slug); try { return new URL('../img/thumbs/' + slug + '.svg', SELF).href; } catch (e) { return ''; } };

  /* ---------- storage ---------- */
  TV.store = {
    get: function (k, d) { try { var v = localStorage.getItem('tv_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('tv_' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- audio ---------- */
  var actx = null, master = null;
  var muted = TV.store.get('muted', false);
  function ensureAudio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return actx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(actx.destination);
    return actx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    var a = actx; if (!a || muted) return;
    var t = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, filterFreq) {
    var a = actx; if (!a || muted) return;
    var len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = a.createBufferSource(); s.buffer = buf;
    var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq || 1200;
    var g = a.createGain(); g.gain.value = vol || 0.3;
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  TV.sfx = {
    tone: tone, noise: noise,
    tap: function () { tone(520, 0.08, 'square', 0.12, 780); },
    flap: function () { tone(380, 0.12, 'triangle', 0.25, 720); },
    jump: function () { tone(300, 0.15, 'square', 0.12, 640); },
    coin: function () { tone(988, 0.07, 'square', 0.12); tone(1319, 0.18, 'square', 0.12, null, 0.07); },
    point: function (n) { var f = 440 * Math.pow(2, ((n || 0) % 12) / 12); tone(f, 0.12, 'triangle', 0.25); tone(f * 1.5, 0.15, 'sine', 0.15, null, 0.05); },
    merge: function (lvl) { var f = 300 + (lvl || 1) * 60; tone(f, 0.1, 'sine', 0.3, f * 1.6); },
    hit: function () { tone(220, 0.09, 'square', 0.15, 110); },
    bounce: function () { tone(660, 0.05, 'sine', 0.2, 500); },
    power: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, 'triangle', 0.2, null, i * 0.06); }); },
    over: function () { tone(400, 0.5, 'sawtooth', 0.15, 80); noise(0.4, 0.25, 800); },
    best: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.18, 'square', 0.1, null, 0.5 + i * 0.09); }); },
    crash: function () { noise(0.3, 0.35, 900); tone(150, 0.3, 'sawtooth', 0.15, 50); }
  };
  TV.isMuted = function () { return muted; };
  TV.setMuted = function (m) { muted = m; TV.store.set('muted', m); if (master) master.gain.value = m ? 0 : 0.5; };

  /* ---------- particles & floating text ---------- */
  function Particles() { this.list = []; this.texts = []; }
  Particles.prototype.burst = function (x, y, color, n, speed, opts) {
    opts = opts || {};
    for (var i = 0; i < (n || 12); i++) {
      var a = Math.random() * Math.PI * 2, s = (speed || 200) * (0.3 + Math.random() * 0.7);
      this.list.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (opts.up || 0),
        life: (opts.life || 0.7) * (0.6 + Math.random() * 0.6), max: 0, size: (opts.size || 5) * (0.5 + Math.random()),
        color: Array.isArray(color) ? color[(Math.random() * color.length) | 0] : color,
        g: opts.gravity === undefined ? 400 : opts.gravity, shape: opts.shape || 'circle', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10
      });
      this.list[this.list.length - 1].max = this.list[this.list.length - 1].life;
    }
  };
  Particles.prototype.text = function (x, y, str, color, size) {
    this.texts.push({ x: x, y: y, str: str, color: color || '#fff', size: size || 28, life: 0.9, max: 0.9 });
  };
  Particles.prototype.update = function (dt) {
    var l = this.list;
    for (var i = l.length - 1; i >= 0; i--) {
      var p = l[i]; p.life -= dt;
      if (p.life <= 0) { l.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.99; p.rot += p.vr * dt;
    }
    for (var j = this.texts.length - 1; j >= 0; j--) {
      var t = this.texts[j]; t.life -= dt; t.y -= 50 * dt;
      if (t.life <= 0) this.texts.splice(j, 1);
    }
  };
  Particles.prototype.draw = function (ctx) {
    for (var i = 0; i < this.list.length; i++) {
      var p = this.list[i], k = p.life / p.max;
      ctx.globalAlpha = Math.min(1, k * 1.5);
      ctx.fillStyle = p.color;
      if (p.shape === 'star') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); var q = p.size * (0.5 + k * 0.7);
        ctx.beginPath(); ctx.moveTo(0, -q * 2); ctx.quadraticCurveTo(0, 0, q * 2, 0); ctx.quadraticCurveTo(0, 0, 0, q * 2); ctx.quadraticCurveTo(0, 0, -q * 2, 0); ctx.quadraticCurveTo(0, 0, 0, -q * 2); ctx.fill(); ctx.restore();
      } else if (p.shape === 'square') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size); ctx.restore();
      } else {
        var r = p.size * (0.4 + k * 0.6);
        ctx.globalAlpha = Math.min(1, k * 1.5) * 0.22;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.7, 0, 6.283); ctx.fill();
        ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (var j = 0; j < this.texts.length; j++) {
      var t = this.texts[j], kk = t.life / t.max, sc = kk > 0.8 ? 1 + (kk - 0.8) * 2.5 : 1;
      ctx.globalAlpha = Math.min(1, kk * 2);
      ctx.font = '800 ' + Math.round(t.size * sc) + 'px Fredoka, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color; ctx.fillText(t.str, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  };
  TV.Particles = Particles;

  /* ---------- helpers ---------- */
  TV.rand = function (a, b) { return a + Math.random() * (b - a); };
  TV.randInt = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  TV.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  TV.lerp = function (a, b, t) { return a + (b - a) * t; };
  TV.roundRect = function (ctx, x, y, w, h, r) {
    if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };

  /* ---------- game runner ---------- */
  TV.createGame = function (def) {
    var wrap = document.getElementById('game-wrap');
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    var W = def.width, H = def.height;
    var hudScore = document.getElementById('hud-score');
    var hudBest = document.getElementById('hud-best');
    var overlay = document.getElementById('overlay');
    var g = {
      W: W, H: H, ctx: ctx, canvas: canvas, state: 'menu', score: 0, time: 0,
      best: TV.store.get('best_' + def.slug, 0), keys: {}, particles: new Particles(),
      shakeAmt: 0, flash: 0, sfx: TV.sfx, overAt: 0, newBest: false, pointer: { x: W / 2, y: H / 2, down: false }
    };
    g.fx = g.particles;
    g.shake = function (a) { g.shakeAmt = Math.max(g.shakeAmt, a); };
    g.setScore = function (s) {
      g.score = s; hudScore.textContent = s;
      hudScore.classList.remove('bump'); void hudScore.offsetWidth; hudScore.classList.add('bump');
    };
    g.addScore = function (n) { g.setScore(g.score + (n || 1)); };
    g.over = function (title) {
      if (g.state !== 'play') return;
      g.state = 'over'; g.overAt = g.time; g.overTitle = title || '';
      TV.sfx.over(); g.shake(14); g.flash = 0.6;
      if (navigator.vibrate) { try { navigator.vibrate(120); } catch (e) {} }
      g.newBest = g.score > g.best;
      if (g.newBest) { g.best = g.score; TV.store.set('best_' + def.slug, g.best); hudBest.textContent = g.best; TV.sfx.best(); }
      var plays = TV.store.get('plays_' + def.slug, 0) + 1; TV.store.set('plays_' + def.slug, plays);
      g.canRevive = !!def.revive && !g.revived && (!def.canRevive || def.canRevive(g));
      g.reviveAd = null;
      if (PORTAL && PORTAL.event) PORTAL.event('stop');
      if (g.canRevive && PORTAL && PORTAL.rewarded) {
        g.reviveAd = function () { pauseForAd(); var fin = false; PORTAL.rewarded(function () { if (fin) return; fin = true; resumeAfterAd(); track('reward_viewed', { game: def.slug }); revive(); }, function () { if (fin) return; fin = true; resumeAfterAd(); }); };
      } else if (g.canRevive && typeof window.adBreak === 'function') {
        // Rewarded ad: only offered when AdSense actually has a reward ad ready.
        g.canRevive = false;
        try {
          window.adBreak({
            type: 'reward', name: def.slug + '-continue',
            beforeAd: function () { adPaused = true; if (master) master.gain.value = 0; },
            afterAd: function () { adPaused = false; last = performance.now(); if (master) master.gain.value = muted ? 0 : 0.5; },
            beforeReward: function (showAdFn) { g.canRevive = true; g.reviveAd = showAdFn; if (g.state === 'over' && overlay.classList.contains('show')) showOverlay('over'); },
            adDismissed: function () { track('reward_dismissed', { game: def.slug }); },
            adViewed: function () { track('reward_viewed', { game: def.slug }); revive(); }
          });
        } catch (e) {}
      }
      setTimeout(function () { if (g.state === 'over') showOverlay('over'); }, 750);
      track('game_over', { game: def.slug, score: g.score, new_best: g.newBest });
    };
    function revive() {
      if (g.state !== 'over') return;
      g.revived = true; g.canRevive = false; g.overTitle = '';
      overlay.classList.remove('show');
      g.state = 'play'; g.particles.list.length = 0;
      def.revive(g);
      if (PORTAL && PORTAL.event) PORTAL.event('start');
      g.fx.text(W / 2, H / 2, 'CONTINUE!', '#c8f542', 40); TV.sfx.power(); g.flash = 0.3;
      track('revive', { game: def.slug, score: g.score });
    }
    function track(name, params) { if (typeof window.gtag === 'function') { try { window.gtag('event', name, params); } catch (e) {} } }
    g.track = track;
    /* H5 Games Ads (AdSense). No-op until the publisher ID is set in tools/config.js. */
    function pauseForAd() { adPaused = true; if (master) master.gain.value = 0; }
    function resumeAfterAd() { adPaused = false; last = performance.now(); if (master) master.gain.value = muted ? 0 : 0.5; }
    function showAd(type, name) {
      if (PORTAL && PORTAL.interstitial) { if (type === 'reward') return; pauseForAd(); var fin = false; PORTAL.interstitial(function () { if (fin) return; fin = true; resumeAfterAd(); }); return; }
      if (typeof window.adBreak !== 'function') return;
      try {
        window.adBreak({
          type: type, name: name,
          beforeAd: function () { adPaused = true; if (master) master.gain.value = 0; },
          afterAd: function () { adPaused = false; last = performance.now(); if (master) master.gain.value = muted ? 0 : 0.5; }
        });
      } catch (e) {}
    }
    var adPaused = false;
    // Interstitial between levels for level-based games (AdSense paces how often one really shows).
    g.adBreak = function (name) { showAd('next', def.slug + '-' + (name || 'level')); };
    hudBest.textContent = g.best;

    var SHARE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v14"/></svg>';
    var PLAY_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
    function showOverlay(kind) {
      if (kind === 'over') {
        overlay.innerHTML =
          '<div class="ov-card pop plain">' +
          '<div class="ov-title">' + (g.overTitle || (g.newBest ? T.newBest : T.over)) + '</div>' +
          '<div class="ov-scores"><div><span>' + T.score + '</span><b>' + g.score + '</b></div><div><span>' + T.best + '</span><b>' + g.best + '</b></div></div>' +
          (g.newBest ? '<div class="ov-badge">' + T.record + '</div>' : '') +
          (g.canRevive ? '<button class="btn btn-continue" id="ov-revive" type="button">' + (g.reviveAd ? T.ad : T.cont) + '</button>' : '') +
          '<button class="btn ' + (g.canRevive ? 'ghost btn-again' : 'btn-play') + '" id="ov-restart">' + PLAY_SVG + ' ' + T.again + '</button>' +
          (PORTAL ? '' : '<div class="ov-row"><button class="btn ghost btn-sm" id="ov-share" type="button">' + SHARE_SVG + ' ' + T.share + '</button></div>') +
          nextHtml() + '</div>';
      } else {
        overlay.innerHTML =
          '<div class="ov-card pop"><div class="ov-art"><img src="' + artUrl(def.slug) + '" alt="" width="400" height="300"></div><div class="ov-title">' + (window.TV_TITLE || def.title) + '</div>' +
          '<div class="ov-help">' + (window.TV_HELP || def.help || '') + '</div>' +
          '<button class="btn btn-play" id="ov-restart">' + PLAY_SVG + ' ' + T.play + '</button>' +
          '<div class="ov-hint">' + T.best + ': ' + g.best + '</div></div>';
      }
      overlay.classList.add('show');
      var b = document.getElementById('ov-restart');
      b.addEventListener('click', function (e) { e.stopPropagation(); start(); });
      var rv = document.getElementById('ov-revive');
      if (rv) rv.addEventListener('click', function (e) { e.stopPropagation(); if (g.reviveAd) { var f = g.reviveAd; g.reviveAd = null; f(); } else revive(); });
      var nx = document.getElementById('ov-next');
      if (nx) nx.addEventListener('click', function () { track('next_game', { from: def.slug, to: nx.getAttribute('data-slug') }); });
      var sh = document.getElementById('ov-share');
      if (sh) sh.addEventListener('click', function (e) { e.stopPropagation(); share(sh); });
    }
    // Cross-promotion: every game over suggests another game (more pages per visit).
    var nextPick = null;
    function nextHtml() {
      var list = window.TV_NEXT || []; if (!list.length || PORTAL) return '';
      if (!nextPick) nextPick = list[Math.floor(Math.random() * list.length)];
      var embed = document.body.classList.contains('embed');
      return '<a class="ov-next" id="ov-next" data-slug="' + nextPick.s + '" href="../' + nextPick.s + '/"' + (embed ? ' target="_blank" rel="noopener"' : '') + '><img src="' + artUrl(nextPick.s) + '" alt="" width="64" height="48"><span><em>' + T.next + '</em><b>' + nextPick.t + '</b></span><i>\u25B6</i></a>';
    }
    function share(btn) {
      var url = location.origin + location.pathname;
      var text = T.scored(g.score, window.TV_TITLE || def.title);
      track('share', { game: def.slug, score: g.score });
      if (navigator.share) { navigator.share({ title: def.title, text: text, url: url }).catch(function () {}); return; }
      var done = function () { btn.textContent = T.copied; };
      if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(done, function () {});
      else { window.prompt('Copy this link:', text + ' ' + url); }
    }
    function start() {
      ensureAudio();
      overlay.classList.remove('show');
      g.state = 'play'; g.newBest = false; g.overTitle = ''; g.revived = false; g.canRevive = false; g.reviveAd = null; nextPick = null; g.setScore(0);
      // H5 Games Ads: a start ad on the first play, then interstitials between plays (AdSense paces them).
      if (!g.started) { g.started = true; showAd('start', def.slug + '-start'); } else showAd('next', def.slug + '-replay');
      track('game_start', { game: def.slug });
      if (PORTAL && PORTAL.event) PORTAL.event('start');
      // Daily streak: playing on consecutive days keeps it going (shown on the homepage too).
      var today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), st = TV.store.get('streak', { d: 0, n: 0 });
      if (st.d !== today) {
        st.n = st.d === today - 1 ? st.n + 1 : 1; st.d = today; TV.store.set('streak', st);
        if (st.n > 1) setTimeout(function () { g.fx.text(W / 2, H * 0.3, '\uD83D\uDD25 ' + st.n + '-day streak!', '#ffe14a', 30); }, 300);
      }
      g.particles.list.length = 0; g.particles.texts.length = 0;
      if (def.reset) def.reset(g);
      TV.sfx.tap();
    }
    g.start = start;

    /* scaling: fixed logical resolution, crisp on high DPR */
    function resize() {
      var r = wrap.getBoundingClientRect();
      var scale = Math.min(r.width / W, r.height / H);
      if (!isFinite(scale) || scale <= 0) scale = 1;
      var cw = Math.floor(W * scale), ch = Math.floor(H * scale);
      canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      g.pxScale = (cw * dpr) / W;
      overlay.style.width = cw + 'px'; overlay.style.height = ch + 'px';
    }
    window.addEventListener('resize', resize);
    resize();

    /* input */
    function toLogical(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
    }
    var downAt = null;
    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault(); ensureAudio();
      var p = toLogical(e); downAt = { x: p.x, y: p.y, t: performance.now() };
      g.pointer.x = p.x; g.pointer.y = p.y; g.pointer.down = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      if (g.state === 'play' && def.onPress) def.onPress(g, p.x, p.y);
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = toLogical(e); g.pointer.x = p.x; g.pointer.y = p.y;
      if (g.state === 'play' && def.onMove) def.onMove(g, p.x, p.y, g.pointer.down);
    });
    function up(e) {
      g.pointer.down = false;
      if (!downAt) return;
      var p = toLogical(e), dx = p.x - downAt.x, dy = p.y - downAt.y;
      if (g.state === 'play') {
        if (def.onSwipe && Math.max(Math.abs(dx), Math.abs(dy)) > 25) {
          def.onSwipe(g, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        }
        if (def.onRelease) def.onRelease(g, p.x, p.y);
      }
      downAt = null;
    }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    var keyMap = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down', ' ': 'action', Enter: 'action', '1': 'k1', '2': 'k2', '3': 'k3', '4': 'k4', '5': 'k5', '6': 'k6', '7': 'k7', '8': 'k8', '9': 'k9', Backspace: 'erase', Delete: 'erase', '0': 'erase', f: 'flag', F: 'flag' };
    window.addEventListener('keydown', function (e) {
      var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Letter games get raw letters (word games), instead of the WASD/F mappings.
      if (def.onChar && g.state === 'play' && /^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); ensureAudio(); def.onChar(g, e.key.toUpperCase()); return; }
      var k = keyMap[e.key]; if (!k) return;
      e.preventDefault(); ensureAudio();
      if (e.repeat) { g.keys[k] = true; return; }
      g.keys[k] = true;
      if (g.state !== 'play') {
        if (k === 'action' && (g.state === 'menu' || g.time - g.overAt > 0.8)) start();
        return;
      }
      if (def.onKey) def.onKey(g, k);
    });
    window.addEventListener('keyup', function (e) { var k = keyMap[e.key]; if (k) g.keys[k] = false; });

    var muteBtn = document.getElementById('btn-mute');
    var ICO_ON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    var ICO_OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
    function syncMute() { muteBtn.innerHTML = muted ? ICO_OFF : ICO_ON; muteBtn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); }
    muteBtn.addEventListener('click', function () { TV.setMuted(!muted); syncMute(); });
    syncMute();
    var fsBtn = document.getElementById('btn-fs');
    if (fsBtn) {
      fsBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>';
      fsBtn.addEventListener('click', function () {
        var el = document.getElementById('stage');
        if (document.fullscreenElement) document.exitFullscreen();
        else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
        setTimeout(resize, 200);
      });
    }
    document.addEventListener('fullscreenchange', function () { setTimeout(resize, 50); });

    var paused = false;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { paused = true; }
      else { paused = false; last = performance.now(); }
    });

    /* loop */
    var vig = null;
    var last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (paused || adPaused) { last = now; return; }
      var dt = Math.min(0.033, (now - last) / 1000); last = now;
      g.time += dt;
      if (g.state === 'play' && def.update) def.update(g, dt);
      if (def.idle) def.idle(g, dt);
      g.particles.update(dt);
      g.shakeAmt *= Math.pow(0.0008, dt); if (g.shakeAmt < 0.3) g.shakeAmt = 0;
      g.flash = Math.max(0, g.flash - dt * 2);

      ctx.setTransform(g.pxScale, 0, 0, g.pxScale, 0, 0);
      ctx.save();
      if (g.shakeAmt) ctx.translate((Math.random() - 0.5) * g.shakeAmt, (Math.random() - 0.5) * g.shakeAmt);
      def.draw(g, ctx);
      g.particles.draw(ctx);
      ctx.restore();
      if (!vig) {
        vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.82);
        vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(20,24,28,0.16)');
      }
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
      if (g.state === 'menu') {
        for (var si = 0; si < 10; si++) {
          var ph = g.time * 0.3 + si * 0.77, sx = (si * 97.3 + Math.sin(ph) * 20) % W, sy = H - ((g.time * 18 + si * 83) % (H + 40)) + 20;
          ctx.globalAlpha = 0.18 + 0.25 * Math.abs(Math.sin(ph * 2));
          ctx.fillStyle = si % 2 ? '#c8f542' : '#ffe14a';
          ctx.beginPath(); ctx.arc(sx, sy, 1.4 + (si % 3) * 0.6, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (g.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (g.flash * 0.5) + ')'; ctx.fillRect(0, 0, W, H); }
    }
    if (def.init) def.init(g);
    if (def.reset) def.reset(g);
    g.state = 'menu';
    showOverlay('menu');
    var plays = TV.store.get('recent', []);
    plays = [def.slug].concat(plays.filter(function (s) { return s !== def.slug; })).slice(0, 8);
    TV.store.set('recent', plays);
    requestAnimationFrame(frame);
    TV.current = g;
    return g;
  };
})();
