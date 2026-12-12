/* Playing cards for the solitaire games: DOM cards (crisp at any size), pip layouts, drag & drop, tap-to-move. */
(function () {
  'use strict';
  var TV = (window.TV = window.TV || {});
  var SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var PIPS = {
    2: [[.5, .1], [.5, .9]], 3: [[.5, .1], [.5, .5], [.5, .9]],
    4: [[.22, .1], [.78, .1], [.22, .9], [.78, .9]],
    5: [[.22, .1], [.78, .1], [.5, .5], [.22, .9], [.78, .9]],
    6: [[.22, .1], [.78, .1], [.22, .5], [.78, .5], [.22, .9], [.78, .9]],
    7: [[.22, .1], [.78, .1], [.5, .3], [.22, .5], [.78, .5], [.22, .9], [.78, .9]],
    8: [[.22, .1], [.78, .1], [.5, .3], [.22, .5], [.78, .5], [.5, .7], [.22, .9], [.78, .9]],
    9: [[.22, .1], [.78, .1], [.22, .37], [.78, .37], [.5, .5], [.22, .63], [.78, .63], [.22, .9], [.78, .9]],
    10: [[.22, .1], [.78, .1], [.5, .23], [.22, .37], [.78, .37], [.22, .63], [.78, .63], [.5, .77], [.22, .9], [.78, .9]]
  };
  var COURT = { 11: 'J', 12: 'Q', 13: 'K' };
  var CROWN = { 11: '<path d="M8 22h16l-2-9-4 4-2-7-2 7-4-4z"/>', 12: '<path d="M7 22h18l-3-10-4 5-2-8-2 8-4-5z"/><circle cx="16" cy="7" r="1.6"/>', 13: '<path d="M6 22h20l-2-12-5 5-3-9-3 9-5-5z"/><path d="M6 25h20"/>' };

  function faceHtml(c) {
    var s = SUITS[c.suit], r = RANKS[c.rank], h = '<div class="cf-idx tl"><b>' + r + '</b><i>' + s + '</i></div><div class="cf-idx br"><b>' + r + '</b><i>' + s + '</i></div><div class="cf-big"><b>' + r + '</b><i>' + s + '</i></div>';
    if (c.rank === 1) h += '<div class="cf-ace">' + s + '</div>';
    else if (c.rank <= 10) h += '<div class="cf-pips">' + PIPS[c.rank].map(function (p) { return '<span style="left:' + p[0] * 100 + '%;top:' + p[1] * 100 + '%"' + (p[1] > .5 ? ' class="dn"' : '') + '>' + s + '</span>'; }).join('') + '</div>';
    else h += '<div class="cf-court"><svg viewBox="0 0 32 32" aria-hidden="true">' + CROWN[c.rank] + '</svg><b>' + COURT[c.rank] + '</b><i>' + s + '</i></div>';
    return h;
  }

  TV.cards = {
    SUITS: SUITS, RANKS: RANKS, face: faceHtml,
    red: function (c) { return c.suit === 1 || c.suit === 2; },
    name: function (c) { return RANKS[c.rank] + SUITS[c.suit]; },
    // Builds one or more decks. suits: which suits to use (Spider uses 1, 2 or 4).
    deck: function (decks, suits) {
      suits = suits || [0, 1, 2, 3]; var out = [], id = 0;
      for (var d = 0; d < decks; d++) for (var si = 0; si < suits.length; si++) for (var r = 1; r <= 13; r++) out.push({ id: id++, suit: suits[si], rank: r, up: false });
      return out;
    },
    // A table that holds card elements and handles input. g: game callbacks.
    table: function (host, g) {
      var t = { host: host, cards: [], cw: 70, ch: 98, els: {}, g: g };
      var el = TV.el('div', 'ct'); host.appendChild(el); t.el = el;
      t.slots = TV.el('div', 'ct-slots'); el.appendChild(t.slots);

      t.make = function (cards) {
        Object.keys(t.els).forEach(function (k) { t.els[k].remove(); }); t.els = {}; t.cards = cards;
        cards.forEach(function (c) {
          var e = TV.el('div', 'card ' + (TV.cards.red(c) ? 'red' : 'blk'), '<div class="cf">' + faceHtml(c) + '</div><div class="cb"></div>');
          e.dataset.id = c.id; e.setAttribute('aria-label', TV.cards.name(c)); el.appendChild(e); t.els[c.id] = e; c.el = e;
        });
      };
      t.size = function (cw) {
        t.cw = Math.floor(cw); t.ch = Math.floor(cw * 1.4);
        el.style.setProperty('--cw', t.cw + 'px'); el.style.setProperty('--ch', t.ch + 'px');
        el.classList.toggle('compact', t.cw < 74); el.classList.toggle('tiny', t.cw < 50);
      };
      // Place a card. z keeps the stacking order; anim false for instant moves.
      t.place = function (c, x, y, z, anim, delay) {
        var e = c.el; if (!e) return;
        e.classList.toggle('up', !!c.up);
        if (anim === false) e.classList.add('na'); else e.classList.remove('na');
        e.style.transitionDelay = delay ? delay + 'ms' : '';
        e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        e.style.zIndex = z; c.x = x; c.y = y; c.z = z;
      };
      t.slot = function (id, x, y, label) {
        var s = t.slots.querySelector('[data-slot="' + id + '"]');
        if (!s) { s = TV.el('div', 'ct-slot', label || ''); s.dataset.slot = id; t.slots.appendChild(s); s.addEventListener('click', function () { if (g.slotTap) g.slotTap(id); }); }
        s.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        return s;
      };
      t.mark = function (cards, cls, ms) { cards.forEach(function (c) { if (c.el) { c.el.classList.add(cls); setTimeout(function () { c.el.classList.remove(cls); }, ms || 900); } }); };

      /* input: tap to auto-move, drag to move a card or a run */
      var drag = null;
      el.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        var ce = e.target.closest('.card'); if (!ce) return;
        var c = t.cards[+ce.dataset.id]; if (!c) return;
        var stack = g.pick ? g.pick(c) : null;
        drag = { c: c, stack: stack, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
        try { el.setPointerCapture(e.pointerId); } catch (er) {}
      });
      el.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (!drag.moved) {
          if (Math.abs(dx) + Math.abs(dy) < 6 || !drag.stack || !drag.stack.length) return;
          drag.moved = true; drag.base = drag.stack.map(function (c) { return { x: c.x, y: c.y, z: c.z }; });
          drag.stack.forEach(function (c, i) { c.el.classList.add('na', 'drag'); c.el.style.zIndex = 1000 + i; });
        }
        drag.stack.forEach(function (c, i) { var b = drag.base[i]; c.el.style.transform = 'translate(' + (b.x + dx) + 'px,' + (b.y + dy) + 'px)'; });
        drag.dx = dx; drag.dy = dy;
      });
      function up(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null;
        if (!d.moved) { if (g.tap) g.tap(d.c); return; }
        d.stack.forEach(function (c) { c.el.classList.remove('drag'); });
        var lead = d.base[0], cx = lead.x + d.dx + t.cw / 2, cy = lead.y + d.dy + t.ch / 2;
        var ok = g.drop && g.drop(d.stack, cx, cy, lead.x + d.dx, lead.y + d.dy);
        if (!ok) { d.stack.forEach(function (c, i) { var b = d.base[i]; t.place(c, b.x, b.y, b.z, true); }); }
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('dblclick', function (e) { var ce = e.target.closest('.card'); if (ce && g.dbl) g.dbl(t.cards[+ce.dataset.id]); });
      return t;
    }
  };
})();
