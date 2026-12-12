/* Daily Word: guess the hidden 5-letter word in 6 tries. One shared word a day, plus unlimited practice. */
(function () {
  'use strict';
  var T = TV.T, AR = document.documentElement.lang === 'ar';
  var WORDS = 'about above actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter amber amuse angel anger angle angry apple apply arena argue arise armor aroma arrow aside asset audio avoid awake award aware awful bacon badge baker basic basin batch beach beard beast begin being belly bench berry birth black blade blame bland blank blast blaze bleak blend bless blind blink block blond blood bloom blown board boast bonus boost booth bound brain brake brand brave bread break breed brick bride brief bring brisk broad broke brook broom brown brush buddy build built bunch burst cabin cable camel candy canoe cargo carry catch cause cedar chain chair chalk champ charm chart chase cheap check cheek cheer chess chest chief child chill china choir chord chunk cider cigar civic claim clamp clash class clean clear clerk click cliff climb cling clock close cloth cloud clown coach coast cocoa color comet comic coral couch count court cover crack craft crane crash crate crawl crazy cream creek crest crisp crowd crown crude crumb crush crust cubic curve cycle daily dairy daisy dance dealt death decay delay delta dense depth diary dirty disco ditch diver dizzy dodge doubt dough draft drain drama drank dream dress dried drift drill drink drive drone drown eager eagle early earth easel eaten eight elbow elder elect elite empty enemy enjoy enter entry equal error erupt essay event every exact exist extra fable faint fairy faith false fancy feast fence ferry fetch fever fiber field fiery fifth fifty fight final first flame flash flask fleet flesh flick fling float flock flood floor flour fluid flute focus foggy force forge forth forty forum found frame frank fraud fresh fried frock frost froze fruit fudge fully funny fuzzy gamer gauge ghost giant given glass gleam glide globe gloom glory glove going goose grace grade grain grand grant grape graph grasp grass grave gravy great greed green greet grill grind groan group grove growl grown guard guess guest guide guilt habit happy harsh haste hatch haunt haven heart heavy hedge hello hippo hobby honey honor horse hotel hound house hover human humid humor hurry ideal image index inner input irony issue ivory jelly jewel joint jolly judge juice juicy jumbo karma kayak knife knock known label labor lance large laser later laugh layer learn lemon level light lilac limit linen liver llama local lodge logic loose lover lower loyal lucky lunar lunch lying magic major maker mango maple march marsh match mayor medal media melon mercy merit merry metal meter midst might minor minty mirth model moist money month moose moral motor mount mouse mouth movie muddy mural music nacho naive nerve never night ninja noble noise north novel nurse nylon ocean offer often olive onion opera orbit order organ other otter ought outer owner oxide paint panda panel panic paper party pasta paste patch pause peace peach pearl pedal penny perch phase phone photo piano piece pilot pinch pizza place plain plane plank plant plate plaza plead pluck plumb plume plump point polar porch pound power press price pride prime print prize probe proof proud prune pulse punch pupil puppy purse queen quest quick quiet quilt quirk quota quote radar radio rainy raise rally ranch range rapid raven reach react ready realm rebel refer relax relay reply rhyme rider ridge rifle right rigid rinse risky rival river roast robin robot rocky rodeo rogue roost rough round route royal rugby ruler rumor rural rusty saint salad salon salsa sandy sauce scale scarf scary scene scent scoop scope score scout scrap screw scrub seize sense serve seven shade shake shall shape share shark sharp sheep sheet shelf shell shift shine shiny shirt shock shore short shout shrub shrug sight silly since siren skate skill skirt skull slate sleep slice slide slope smart smell smile smoke snack snake sneak solar solid solve sonic sorry sound south space spare spark speak spear speed spell spend spice spicy spike spill spine spoon sport spray squad stack staff stage stain stair stake stamp stand stare start state steak steam steel steep stern stick still sting stock stone stool storm story stove straw strip stuck study stuff style sugar suite sunny super surge swamp swarm sweat sweep sweet swept swift swing sword syrup table taken tango taste teach teeth tempo tense tenth thank theme there thick thief thing think third thorn those three threw throw thumb tiger tight timer toast today token topic torch total touch tough towel tower toxic trace track trade trail train trait treat trend trial tribe trick tried troop truck truly trunk trust truth tulip tumor tuner twice twist ultra uncle under union unity until upper upset urban usage usual vague valid value vapor vault venue verse video vigor villa vinyl viola viral virus visit vital vivid vocal voice voter wagon waist waste watch water weary weave wedge weird whale wheat wheel where while whirl white whole widen width witch woman world worry worth would wound woven wrist write wrong yacht yeast yield young youth zebra zesty'.split(' ');
  var DICT = {}; WORDS.forEach(function (w) { DICT[w] = 1; });
  var ROWS = 6, LEN = 5;
  var G, s, tiles = [], keyEls = {}, busy = false;
  var L = AR ? { daily: 'كلمة اليوم', practice: 'تدريب', notWord: 'ليست كلمة', short: 'أحرف غير كافية', share: 'مشاركة', copied: 'تم النسخ!', answer: 'الكلمة كانت', next: 'كلمة جديدة بعد', solved: 'أحسنت!', guess: 'محاولات', dist: 'توزيع المحاولات', played: 'لعبت', wins: 'نسبة الفوز', streak: 'السلسلة', maxs: 'أطول سلسلة', practiceQ: 'العب كلمة تدريب' }
    : { daily: 'Daily', practice: 'Practice', notWord: 'Not a word', short: 'Not enough letters', share: 'Share', copied: 'Copied to clipboard', answer: 'The word was', next: 'Next word in', solved: 'Solved!', guess: 'guesses', dist: 'Guess distribution', played: 'Played', wins: 'Win %', streak: 'Streak', maxs: 'Max streak', practiceQ: 'Play a practice word' };
  var PRAISE = AR ? ['عبقري!', 'رائع!', 'ممتاز!', 'جميل!', 'جيد!', 'في اللحظة الأخيرة!'] : ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];

  s = TV.shell({
    slug: 'daily-word', title: 'Daily Word', cls: 'dw', stats: [], label: true, noTime: true, noConfirm: true,
    buttons: [
      { id: 'daily', icon: 'daily', label: L.daily, onClick: function () { begin('daily'); } },
      { id: 'practice', icon: 'shuffle', label: L.practice, onClick: function () { s.newGame(true, 'practice'); } },
      { id: 'stats', icon: 'settings', label: AR ? 'الإحصاءات' : 'Stats', onClick: showStats }
    ],
    onNew: function (m) { begin(m || 'practice'); }, onSave: save, onKey: onKey, onResize: fit
  });
  s.btn.stats.querySelector('svg').outerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>';
  var wrap = TV.el('div', 'dw-wrap'), board = TV.el('div', 'dw-grid'), kb = TV.el('div', 'dw-kb');
  wrap.appendChild(board); wrap.appendChild(kb); s.board.appendChild(wrap);
  for (var r = 0; r < ROWS; r++) { var row = TV.el('div', 'dw-row'); tiles.push([]); for (var c = 0; c < LEN; c++) { var t = TV.el('div', 'dw-t'); row.appendChild(t); tiles[r].push(t); } board.appendChild(row); }
  ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'].forEach(function (line) {
    var row = TV.el('div', 'dw-kr');
    line.split('').forEach(function (ch) {
      var k = TV.el('button', 'dw-k' + (ch === '>' || ch === '<' ? ' wide' : ''), ch === '>' ? (AR ? 'إدخال' : 'Enter') : ch === '<' ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M17 9l-6 6M11 9l6 6"/></svg>' : ch);
      k.type = 'button'; k.dataset.k = ch; row.appendChild(k); if (ch !== '>' && ch !== '<') keyEls[ch] = k;
    });
    kb.appendChild(row);
  });
  kb.addEventListener('click', function (e) { var k = e.target.closest('.dw-k'); if (!k) return; press(k.dataset.k === '>' ? 'Enter' : k.dataset.k === '<' ? 'Backspace' : k.dataset.k); k.blur(); });

  function dailyWord(day) { var idx = TV.shuffle(WORDS.map(function (_, i) { return i; }), TV.rng(20260101))[day % WORDS.length]; return WORDS[idx]; }
  function begin(mode) {
    if (mode === 'daily') {
      var day = TV.dayNum(), sv = TV.store.get('dw_daily', null);
      if (sv && sv.day === day) G = sv; else G = { mode: 'daily', day: day, ans: dailyWord(day), rows: [], cur: '', done: false, won: false };
    } else {
      var sp = TV.store.get('dw_prac', null);
      G = sp && !sp.done && mode !== 'fresh' && !G ? sp : { mode: 'practice', ans: WORDS[Math.floor(Math.random() * WORDS.length)], rows: [], cur: '', done: false, won: false };
      if (G.done) G = { mode: 'practice', ans: WORDS[Math.floor(Math.random() * WORDS.length)], rows: [], cur: '', done: false, won: false };
    }
    s.label(G.mode === 'daily' ? L.daily + ' #' + (G.day - 20799) : L.practice);
    s.btn.daily.classList.toggle('on', G.mode === 'daily'); s.btn.practice.classList.toggle('on', G.mode === 'practice');
    paint(true);
    if (G.done && G.mode === 'daily') setTimeout(showStats, 400);
  }
  function score(guess, ans) {
    var res = ['b', 'b', 'b', 'b', 'b'], left = {};
    for (var i = 0; i < LEN; i++) { if (guess[i] === ans[i]) res[i] = 'g'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
    for (i = 0; i < LEN; i++) if (res[i] !== 'g' && left[guess[i]]) { res[i] = 'y'; left[guess[i]]--; }
    return res;
  }
  function paint(fresh) {
    var keyState = {};
    for (var r = 0; r < ROWS; r++) {
      var w = G.rows[r], sc = w ? score(w, G.ans) : null;
      for (var c = 0; c < LEN; c++) {
        var t = tiles[r][c], ch = w ? w[c] : r === G.rows.length ? (G.cur[c] || '') : '';
        t.textContent = ch; t.className = 'dw-t' + (ch ? ' f' : '') + (sc ? ' ' + sc[c] : '');
        if (sc) { var prev = keyState[ch]; if (sc[c] === 'g' || (sc[c] === 'y' && prev !== 'g') || !prev) keyState[ch] = sc[c] === 'b' && prev ? prev : sc[c]; }
      }
    }
    Object.keys(keyEls).forEach(function (ch) { keyEls[ch].className = 'dw-k' + (keyState[ch] ? ' ' + keyState[ch] : ''); });
    void fresh;
  }
  function onKey(k) {
    if (k === 'Enter' || k === 'Backspace' || /^[a-zA-Z]$/.test(k)) { press(k.length === 1 ? k.toLowerCase() : k); return true; }
    return false;
  }
  function press(k) {
    if (!G || G.done || busy) return;
    if (k === 'Backspace') { G.cur = G.cur.slice(0, -1); paint(); return; }
    if (k === 'Enter') return submit();
    if (G.cur.length < LEN && /^[a-z]$/.test(k)) {
      G.cur += k; paint(); var t = tiles[G.rows.length][G.cur.length - 1]; t.classList.add('pop'); TV.sfx.click();
      if (G.mode === 'daily' || G.rows.length) s.dirty();
    }
  }
  function shake(msg) {
    s.toast(msg); var row = board.children[G.rows.length]; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); TV.sfx.bad();
  }
  // accept list words, and other real-looking words (needs a vowel, no triple letters)
  function plausible(w) { return DICT[w] || (/[aeiouy]/.test(w) && !/(.)\1\1/.test(w) && !/[^aeiouy]{4}/.test(w.replace(/^(sch|str|spr|scr|spl|thr|chr|shr)/, 'x'))); }
  function submit() {
    if (G.cur.length < LEN) return shake(L.short);
    if (!plausible(G.cur)) return shake(L.notWord);
    s.dirty();
    var w = G.cur, rIdx = G.rows.length, sc = score(w, G.ans); G.rows.push(w); G.cur = ''; busy = true;
    tiles[rIdx].forEach(function (t, c) {
      setTimeout(function () { t.classList.add('flip'); setTimeout(function () { t.className = 'dw-t f ' + sc[c] + ' flip2'; TV.sfx.flip(); }, 180); }, c * 260);
    });
    setTimeout(function () {
      busy = false; paint();
      if (w === G.ans) { G.done = G.won = true; finish(); }
      else if (G.rows.length >= ROWS) { G.done = true; finish(); }
      save();
    }, LEN * 260 + 260);
  }
  function stats() { return TV.store.get('dw_stats', { p: 0, w: 0, s: 0, m: 0, d: [0, 0, 0, 0, 0, 0], last: -1 }); }
  function finish() {
    if (G.mode === 'daily') {
      var st = stats(); st.p++;
      if (G.won) { st.w++; st.d[G.rows.length - 1]++; st.s = st.last === G.day - 1 ? st.s + 1 : 1; st.m = Math.max(st.m, st.s); } else st.s = 0;
      st.last = G.day; TV.store.set('dw_stats', st);
    }
    if (G.won) {
      TV.sfx.win(); s.confetti && s.confetti();
      tiles[G.rows.length - 1].forEach(function (t, c) { setTimeout(function () { t.classList.add('dance'); }, c * 90); });
      s.toast(PRAISE[G.rows.length - 1]);
    } else s.toast(L.answer + ' ' + G.ans.toUpperCase());
    if (G.mode === 'daily') TV.track && TV.track('game_win', { game: 'daily-word', won: G.won, guesses: G.rows.length });
    setTimeout(function () { G.mode === 'daily' ? showStats() : practiceDone(); }, 1500);
  }
  function practiceDone() {
    s.modal({ icon: G.won ? '🎉' : '📖', title: G.won ? PRAISE[G.rows.length - 1] : L.answer + ' ' + G.ans.toUpperCase(), body: G.won ? '<p>' + G.rows.length + '/6 ' + L.guess + '</p>' : '',
      buttons: [{ label: L.daily, onClick: function () { begin('daily'); } }, { label: L.practiceQ, primary: true, onClick: function () { s.newGame(true, 'fresh'); } }] });
  }
  function grid() { return G.rows.map(function (w) { return score(w, G.ans).map(function (x) { return x === 'g' ? '🟩' : x === 'y' ? '🟨' : '⬜'; }).join(''); }).join('\n'); }
  function showStats() {
    var st = stats(), mx = Math.max.apply(null, st.d.concat([1]));
    var dist = st.d.map(function (n, i) { var me = G && G.mode === 'daily' && G.won && G.rows.length === i + 1; return '<div class="dw-bar"><span>' + (i + 1) + '</span><i style="width:' + Math.max(8, n / mx * 100) + '%"' + (me ? ' class="me"' : '') + '>' + n + '</i></div>'; }).join('');
    var body = '<div class="gs-statgrid"><div><b>' + st.p + '</b><span>' + L.played + '</span></div><div><b>' + (st.p ? Math.round(st.w / st.p * 100) : 0) + '</b><span>' + L.wins + '</span></div><div><b>' + st.s + '</b><span>' + L.streak + '</span></div><div><b>' + st.m + '</b><span>' + L.maxs + '</span></div></div>' +
      '<h3 class="dw-h3">' + L.dist + '</h3><div class="dw-dist">' + dist + '</div>';
    var doneToday = G && G.mode === 'daily' && G.done;
    if (doneToday) body += '<p class="dw-next">' + L.next + ' <b data-cd></b></p>';
    var btns = [];
    if (doneToday) btns.push({ label: L.share, primary: true, keep: true, onClick: share });
    btns.push({ label: L.practiceQ, primary: !doneToday, onClick: function () { s.newGame(true, 'fresh'); } });
    s.dismissable = true;
    var d = s.modal({ title: AR ? 'الإحصاءات' : 'Statistics', body: body, buttons: btns });
    var cd = d.querySelector('[data-cd]');
    if (cd) { var tick = function () { if (!document.body.contains(cd)) return clearInterval(iv); var n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); var sec = Math.floor((m - n) / 1000); cd.textContent = Math.floor(sec / 3600) + ':' + ('0' + Math.floor(sec % 3600 / 60)).slice(-2) + ':' + ('0' + sec % 60).slice(-2); }; tick(); var iv = setInterval(tick, 1000); }
  }
  function share() {
    var txt = 'Tappyverse Daily Word #' + (G.day - 20799) + ' ' + (G.won ? G.rows.length : 'X') + '/6\n\n' + grid() + (window.TV_PORTAL ? '' : '\n\nhttps://tappyverse.me/games/daily-word/');
    var done = function () { s.toast(L.copied); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
    else { fallbackCopy(txt); done(); }
  }
  function fallbackCopy(txt) { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function save() { if (!G) return; if (G.mode === 'daily') TV.store.set('dw_daily', G); else TV.store.set('dw_prac', G); }
  function fit() {
    var Wd = s.board.clientWidth, H = s.board.clientHeight; if (!Wd || !H) return;
    var kbH = Math.min(200, H * 0.32), tile = Math.min((Wd - 40) / 5.4, (H - kbH - 40) / 6.5, 66);
    wrap.style.setProperty('--t', Math.max(30, tile) + 'px'); wrap.style.setProperty('--kh', Math.max(40, Math.min(58, kbH / 3.4)) + 'px');
  }
  fit();
  begin(TV.store.get('dw_daily', {}).day === TV.dayNum() && TV.store.get('dw_daily', {}).done && /practice/.test(location.hash) ? 'practice' : 'daily');
})();
