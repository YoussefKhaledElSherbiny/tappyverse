/* Tappyverse site UI: mobile menu, continue playing, today's date on daily cards, offline cache. */
(function () {
  'use strict';
  var AR = document.documentElement.lang === 'ar';
  var root = document.currentScript ? new URL('../../', document.currentScript.src).href : '/';
  function get(k, d) { try { var v = localStorage.getItem('tv_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }

  var menu = document.getElementById('menu'), nav = document.getElementById('nav');
  if (menu && nav) {
    menu.addEventListener('click', function () { var o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
  }

  // Continue playing: games opened before, newest first (the game shell keeps this list).
  var sec = document.getElementById('recent'), row = document.getElementById('recent-row');
  if (sec && row && window.TV_GAMES) {
    var byS = {}; window.TV_GAMES.forEach(function (g) { byS[g.s] = g; });
    var list = get('recent', []).filter(function (s) { return byS[s]; }).slice(0, 6);
    if (list.length) {
      list.forEach(function (s) {
        var a = document.createElement('a'); a.href = root + (AR ? 'ar/' : '') + 'games/' + s + '/';
        a.innerHTML = '<img src="' + root + 'assets/img/thumbs/' + s + '.svg?v=2" alt="" width="56" height="42"><span></span>';
        a.lastChild.textContent = byS[s].t; row.appendChild(a);
      });
      sec.hidden = false;
    }
  }

  var dd = document.querySelector('[data-dday]');
  if (dd) try { dd.textContent = new Date().toLocaleDateString(AR ? 'ar' : undefined, { weekday: 'long', month: 'long', day: 'numeric' }); } catch (e) {}

  // Today's puzzle number on the home daily cards, using the same day count as the games (local midnight).
  var dnum = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  [].forEach.call(document.querySelectorAll('[data-off]'), function (el) { el.textContent += ' · #' + (dnum - +el.getAttribute('data-off')); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(root + 'sw.js').catch(function () {});
})();
