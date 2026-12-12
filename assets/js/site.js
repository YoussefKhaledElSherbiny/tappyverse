/* Tappyverse site UI: filter, search, best scores, continue playing, mobile nav. */
(function () {
  'use strict';
  var script = document.currentScript;
  var root = script ? new URL('../../', script.src).href : '/';
  var AR = document.documentElement.lang === 'ar', home = root + (AR ? 'ar/' : '');
  function get(k, d) { try { var v = localStorage.getItem('tv_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }

  document.querySelectorAll('[data-best]').forEach(function (el) {
    var b = get('best_' + el.getAttribute('data-best'), 0);
    if (b > 0) { el.hidden = false; el.textContent = (AR ? 'أعلى نتيجة ' : 'Best ') + b; }
  });

  var rb = document.getElementById('rand-btn');
  if (rb) {
    var list = (rb.getAttribute('data-games') || '').split(',').filter(Boolean);
    rb.addEventListener('click', function (e) {
      if (!list.length) return;
      e.preventDefault();
      var here = location.pathname.replace(/\/$/, '').split('/').pop(), pick;
      do { pick = list[Math.floor(Math.random() * list.length)]; } while (list.length > 1 && pick === here);
      location.href = home + 'games/' + pick + '/' + (location.search.indexOf('ads=preview') >= 0 ? '?ads=preview' : '');
    });
  }

  var menuBtn = document.getElementById('nav-toggle');
  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  var scrim = document.getElementById('scrim'); if (scrim) scrim.addEventListener('click', function () { setNav(false); });
  document.querySelectorAll('.rail a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
    var tg = e.target && e.target.tagName;
    if (e.key === '/' && tg !== 'INPUT' && tg !== 'TEXTAREA') { var qi = document.getElementById('q'); if (qi) { e.preventDefault(); qi.focus(); } }
  });

  // Daily streak (written by the game engine on each day you play).
  var today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  var st = get('streak', { d: 0, n: 0 }), streakAlive = st.n > 0 && today - st.d <= 1;
  var chip = document.getElementById('streak-chip');
  if (chip && streakAlive) { chip.hidden = false; chip.textContent = '\uD83D\uDD25 ' + st.n + (AR ? ' يوم' : ' day' + (st.n > 1 ? 's' : '')); chip.title = st.d === today ? 'Streak kept today!' : 'Play today to keep your streak'; }

  // Install prompt (Android / desktop Chrome & Edge).
  var deferred = null, card = document.getElementById('install-card');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (card) card.hidden = false; });
  var ib = document.getElementById('install-btn');
  if (ib) ib.addEventListener('click', function (e) { e.preventDefault(); if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; if (card) card.hidden = true; }); });

  var grid = document.getElementById('grid');
  var q = document.getElementById('q');
  var cat = 'All';
  var empty = document.getElementById('empty');
  if (empty) empty.setAttribute('aria-live', 'polite');
  function apply() {
    if (!grid) return;
    var term = (q && q.value || '').trim().toLowerCase(), shown = 0;
    grid.querySelectorAll('.card').forEach(function (c) {
      var ok = (cat === 'All' || c.dataset.cat === cat) && (!term || c.dataset.title.indexOf(term) >= 0);
      c.classList.toggle('hidden', !ok); if (ok) shown++;
    });
    if (empty) {
      empty.classList.toggle('hidden', shown > 0);
      empty.setAttribute('aria-hidden', shown > 0 ? 'true' : 'false');
    }
    var cnt = document.getElementById('count'); if (cnt) cnt.textContent = shown + (AR ? ' لعبة' : shown === 1 ? ' game' : ' games');
  }
  if (grid) {
    window.tvFilter = apply;
    document.querySelectorAll('.chip').forEach(function (ch) {
      ch.addEventListener('click', function () {
        document.querySelectorAll('.chip').forEach(function (x) {
          x.classList.remove('on');
          x.setAttribute('aria-selected', 'false');
        });
        ch.classList.add('on');
        ch.setAttribute('aria-selected', 'true');
        cat = ch.dataset.cat; apply();
        if (cat !== 'All') document.getElementById('all').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      ch.setAttribute('aria-selected', ch.classList.contains('on') ? 'true' : 'false');
    });
    if (q) {
      var jumped = false;
      q.addEventListener('input', function () { apply(); if (q.value && !jumped) { jumped = true; document.getElementById('all').scrollIntoView({ behavior: 'smooth', block: 'start' }); } if (!q.value) jumped = false; });
      var m = /[?&]q=([^&]*)/.exec(location.search);
      if (m) { q.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); apply(); }
      q.form.addEventListener('submit', function () { document.getElementById('all').scrollIntoView({ behavior: 'smooth' }); });
    }
    var recent = get('recent', []), row = document.getElementById('recent-row');
    if (recent.length && row) {
      recent.forEach(function (slug) {
        var src = grid.querySelector('.card[data-slug="' + slug + '"]');
        if (src) row.appendChild(src.cloneNode(true));
      });
      if (row.children.length) document.getElementById('recent-sec').classList.remove('hidden');
    }
    // Game of the day: same pick for everyone today, so there's a reason to come back tomorrow.
    var gotd = document.getElementById('gotd'), list = window.TV_GAMES || [];
    if (gotd && list.length) {
      var pick = list[(today * 7 + 3) % list.length], base = gotd.getAttribute('href').replace(/games\/[^/]+\/$/, '');
      gotd.setAttribute('href', base + 'games/' + pick.s + '/');
      gotd.querySelectorAll('.f-bg,.f-art').forEach(function (im) { im.src = im.src.replace(/thumbs\/[^/]+\.svg/, 'thumbs/' + pick.s + '.svg'); });
      document.getElementById('gotd-title').textContent = pick.t;
      document.getElementById('gotd-tag').textContent = pick.g;
      document.getElementById('gotd-cat').textContent = pick.c;
      var src = grid.querySelector('.card[data-slug="' + pick.s + '"]'); if (src) gotd.style.setProperty('--c', src.style.getPropertyValue('--c'));
      var gs = document.getElementById('gotd-streak');
      if (gs && streakAlive) { gs.hidden = false; gs.textContent = '\uD83D\uDD25 ' + (AR ? 'سلسلة ' + st.n + ' يوم' + (st.d === today ? '. رائع!' : '. العب اليوم لتحافظ عليها!') : st.n + '-day streak' + (st.d === today ? '. Nice!' : '. Play today to keep it!')); }
    }
  } else if (q) {
    q.form.addEventListener('submit', function (e) { e.preventDefault(); location.href = home + '?q=' + encodeURIComponent(q.value); });
  }

  // Offline support + faster repeat visits.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register(root + 'sw.js').catch(function () {}); });
  }
})();
