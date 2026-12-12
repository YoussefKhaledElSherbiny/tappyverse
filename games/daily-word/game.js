(function () {
  var W = 420, H = 700;
  var WORDS = 'about above actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter amber amuse angel anger angle angry apple apply arena argue arise armor aroma arrow aside asset audio avoid awake award aware awful bacon badge baker basic basin batch beach beard beast begin being belly bench berry birth black blade blame bland blank blast blaze bleak blend bless blind blink block blond blood bloom blown board boast bonus boost booth bound brain brake brand brave bread break breed brick bride brief bring brisk broad broke brook broom brown brush buddy build built bunch burst cabin cable camel candy canoe cargo carry catch cause cedar chain chair chalk champ charm chart chase cheap check cheek cheer chess chest chief child chill china choir chord chunk cider cigar civic claim clamp clash class clean clear clerk click cliff climb cling clock close cloth cloud clown coach coast cocoa color comet comic coral couch count court cover crack craft crane crash crate crawl crazy cream creek crest crisp crowd crown crude crumb crush crust cubic curve cycle daily dairy daisy dance dealt death decay delay delta dense depth diary dirty disco ditch diver dizzy dodge doubt dough draft drain drama drank dream dress dried drift drill drink drive drone drown eager eagle early earth easel eaten eight elbow elder elect elite empty enemy enjoy enter entry equal error erupt essay event every exact exist extra fable faint fairy faith false fancy feast fence ferry fetch fever fiber field fiery fifth fifty fight final first flame flash flask fleet flesh flick fling float flock flood floor flour fluid flute focus foggy force forge forth forty forum found frame frank fraud fresh fried frock frost froze fruit fudge fully funny fuzzy gamer gauge ghost giant given glass gleam glide globe gloom glory glove going goose grace grade grain grand grant grape graph grasp grass grave gravy great greed green greet grill grind groan group grove growl grown guard guess guest guide guilt habit happy harsh haste hatch haunt haven heart heavy hedge hello hippo hobby honey honor horse hotel hound house hover human humid humor hurry ideal image index inner input irony issue ivory jelly jewel joint jolly judge juice juicy jumbo karma kayak knife knock known label labor lance large laser later laugh layer learn lemon level light lilac limit linen liver llama local lodge logic loose lover lower loyal lucky lunar lunch lying magic major maker mango maple march marsh match mayor medal media melon mercy merit merry metal meter midst might minor minty mirth model moist money month moose moral motor mount mouse mouth movie muddy mural music nacho naive nerve never night ninja noble noise north novel nurse nylon ocean offer often olive onion opera orbit order organ other otter ought outer owner oxide paint panda panel panic paper party pasta paste patch pause peace peach pearl pedal penny perch phase phone photo piano piece pilot pinch pizza place plain plane plank plant plate plaza plead pluck plumb plume plump point polar porch pound power press price pride prime print prize probe proof proud prune pulse punch pupil puppy purse queen quest quick quiet quilt quirk quota quote radar radio rainy raise rally ranch range rapid raven reach react ready realm rebel refer relax relay reply rhyme rider ridge rifle right rigid rinse risky rival river roast robin robot rocky rodeo rogue roost rough round route royal rugby ruler rumor rural rusty saint salad salon salsa sandy sauce scale scarf scary scene scent scoop scope score scout scrap screw scrub seize sense serve seven shade shake shall shape share shark sharp sheep sheet shelf shell shift shine shiny shirt shock shore short shout shrub shrug sight silly since siren skate skill skirt skull slate sleep slice slide slope smart smell smile smoke snack snake sneak solar solid solve sonic sorry sound south space spare spark speak spear speed spell spend spice spicy spike spill spine spoon sport spray squad stack staff stage stain stair stake stamp stand stare start state steak steam steel steep stern stick still sting stock stone stool storm story stove straw strip stuck study stuff style sugar suite sunny super surge swamp swarm sweat sweep sweet swept swift swing sword syrup table taken tango taste teach teeth tempo tense tenth thank theme there thick thief thing think third thorn those three threw throw thumb tiger tight timer toast today token topic torch total touch tough towel tower toxic trace track trade trail train trait treat trend trial tribe trick tried troop truck truly trunk trust truth tulip tumor tuner twice twist ultra uncle under union unity until upper upset urban usage usual vague valid value vapor vault venue verse video vigor villa vinyl viola viral virus visit vital vivid vocal voice voter wagon waist waste watch water weary weave wedge weird whale wheat wheel where while whirl white whole widen width witch woman world worry worth would wound woven wrist write wrong yacht yeast yield young youth zebra zesty'.split(' ');
  var GX = 49, GY = 84, TS = 58, GAP = 8, ROWS = 6;
  var KROWS = ['QWERTYUIOP', 'ASDFGHJKL', '<ZXCVBNM>'];
  var C_HIT = '#2fd27a', C_NEAR = '#ffc93d', C_MISS = '#34314f', F = 'Fredoka, system-ui, sans-serif';
  var answer, rows, cur, row, keys, lock, words, label, msg, msgT, shake, reveal, hint, keyRects = [];
  function dayNum() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); }
  function dailyWord() { var d = dayNum(); return WORDS[(d * 7919 + 13) % WORDS.length].toUpperCase(); }
  function newWord(first) {
    var dailyDone = TV.store.get('daily_word', 0) === dayNum();
    if (first && !dailyDone) { answer = dailyWord(); label = "Today's word"; }
    else { do { answer = WORDS[(Math.random() * WORDS.length) | 0].toUpperCase(); } while (answer === dailyWord()); label = 'Bonus word ' + (words + 1); }
    rows = []; cur = ''; row = 0; keys = {}; lock = 0; shake = 0; reveal = null; hint = null;
  }
  function score(guess) {
    var res = [0, 0, 0, 0, 0], left = {};
    for (var i = 0; i < 5; i++) { if (guess[i] === answer[i]) res[i] = 2; else left[answer[i]] = (left[answer[i]] || 0) + 1; }
    for (var j = 0; j < 5; j++) if (!res[j] && left[guess[j]]) { res[j] = 1; left[guess[j]]--; }
    return res;
  }
  function say(t) { msg = t; msgT = 1.8; }
  function typeChar(g, ch) {
    if (lock > 0 || reveal) return;
    if (ch === '<') { if (cur.length) { cur = cur.slice(0, -1); TV.sfx.tone(300, 0.04, 'triangle', 0.12); } return; }
    if (ch === '>') { submit(g); return; }
    if (cur.length < 5) { cur += ch; TV.sfx.tone(520 + cur.length * 40, 0.05, 'triangle', 0.14); }
  }
  function submit(g) {
    if (cur.length < 5) { shake = 0.4; say('Need 5 letters'); TV.sfx.hit(); return; }
    var res = score(cur);
    rows.push({ w: cur, r: res, t: 0 }); reveal = rows[rows.length - 1];
    lock = 5 * 0.2 + 0.35; cur = ''; row++;
  }
  function settle(g) {
    var last = rows[rows.length - 1];
    for (var i = 0; i < 5; i++) { var k = last.w[i]; keys[k] = Math.max(keys[k] == null ? -1 : keys[k], last.r[i]); }
    reveal = null;
    var won = last.r.every(function (v) { return v === 2; });
    if (won) {
      var pts = (ROWS + 1 - rows.length) * 50 + words * 20;
      if (label === "Today's word") { TV.store.set('daily_word', dayNum()); pts += 100; }
      words++; g.addScore(pts); TV.sfx.power(); g.flash = 0.25;
      g.fx.burst(W / 2, GY + (rows.length - 0.5) * (TS + GAP), [C_HIT, '#fff', C_NEAR], 30, 260, { gravity: 300, life: 0.9 });
      g.fx.text(W / 2, GY + rows.length * (TS + GAP) - 10, ['Genius!', 'Brilliant!', 'Great!', 'Nice!', 'Solid!', 'Phew!'][rows.length - 1] + ' +' + pts, '#ffe14a', 30);
      lock = 1.7;
      setTimeout(function () { if (g.state === 'play') { if (words % 3 === 0) g.adBreak('word'); newWord(false); } }, 1700);
    } else if (rows.length >= ROWS) {
      g.over('The word was ' + answer);
    } else TV.sfx.tone(last.r.some(function (v) { return v; }) ? 440 : 260, 0.08, 'sine', 0.15);
  }
  TV.createGame({
    slug: 'daily-word', title: 'Daily Word', width: W, height: H,
    help: 'Guess the hidden <b>5-letter word</b> in 6 tries.<br><b style="color:#2fd27a">Green</b> = right spot, <b style="color:#ffc93d">gold</b> = in the word.<br>Solve today’s word, then keep your streak going!',
    canRevive: function () { return rows.length >= ROWS; },
    revive: function (g) {
      rows.pop(); row--; lock = 0; reveal = null;
      var free = []; for (var i = 0; i < 5; i++) { if (!rows.some(function (r) { return r.r[i] === 2; })) free.push(i); }
      var p = free.length ? free[(Math.random() * free.length) | 0] : 0; hint = { i: p, ch: answer[p] };
      say('Hint: letter ' + (p + 1) + ' is ' + answer[p]);
    },
    reset: function () { words = 0; msg = ''; msgT = 0; newWord(true); },
    onChar: function (g, ch) { typeChar(g, ch); },
    onKey: function (g, k) { if (k === 'erase') typeChar(g, '<'); else if (k === 'action') typeChar(g, '>'); },
    onPress: function (g, x, y) {
      for (var i = 0; i < keyRects.length; i++) { var r = keyRects[i]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { r.p = 1; typeChar(g, r.k); return; } }
    },
    update: function (g, dt) {
      if (reveal) { reveal.t += dt; }
      if (lock > 0) { lock -= dt; if (lock <= 0 && reveal) settle(g); }
    },
    idle: function (g, dt) { shake = Math.max(0, shake - dt); msgT = Math.max(0, msgT - dt); keyRects.forEach(function (r) { r.p = Math.max(0, (r.p || 0) - dt * 6); }); },
    draw: function (g, c) {
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1b1640'); bg.addColorStop(1, '#0d0b1e'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '700 15px ' + F; c.fillStyle = label === "Today's word" ? '#c6ff3d' : '#a9a6c4';
      c.fillText((label === "Today's word" ? '☀ ' : '') + label.toUpperCase(), W / 2, 26);
      c.font = '600 13px ' + F; c.fillStyle = '#75729a'; c.fillText('Words solved: ' + words, W / 2, 50);
      for (var r = 0; r < ROWS; r++) {
        var data = rows[r], typing = r === rows.length && !reveal, sx = typing && shake ? Math.sin(shake * 60) * 8 * shake / 0.4 : 0;
        for (var i = 0; i < 5; i++) {
          var x = GX + i * (TS + GAP) + sx, y = GY + r * (TS + GAP), ch = '', st = -1, sc = 1;
          if (data) {
            ch = data.w[i];
            var t0 = i * 0.2, prog = data === reveal ? TV.clamp((data.t - t0) / 0.3, 0, 1) : 1;
            sc = Math.abs(Math.cos(prog * Math.PI)); if (prog > 0.5) st = data.r[i]; else st = -2;
          } else if (typing) { ch = cur[i] || ''; if (!ch && hint && hint.i === i) ch = ''; }
          c.save(); c.translate(x + TS / 2, y + TS / 2); c.scale(1, Math.max(0.02, sc));
          TV.roundRect(c, -TS / 2, -TS / 2, TS, TS, 10);
          if (st >= 0) { c.fillStyle = [C_MISS, C_NEAR, C_HIT][st]; c.fill(); }
          else { c.fillStyle = 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = 2; c.strokeStyle = ch ? '#8b84c9' : 'rgba(255,255,255,.14)'; c.stroke(); }
          if (!ch && typing && hint && hint.i === i) { c.fillStyle = 'rgba(198,255,61,.35)'; c.font = '700 30px ' + F; c.fillText(hint.ch, 0, 2); }
          if (ch) { c.fillStyle = st === 1 ? '#2a1d00' : '#fff'; c.font = '700 32px ' + F; c.fillText(ch, 0, 2); }
          c.restore();
        }
      }
      if (msgT > 0) {
        c.globalAlpha = Math.min(1, msgT * 3); c.font = '700 16px ' + F; var mw = c.measureText(msg).width + 32;
        TV.roundRect(c, W / 2 - mw / 2, GY + ROWS * (TS + GAP) - 2, mw, 30, 15); c.fillStyle = '#f4f2ff'; c.fill();
        c.fillStyle = '#14122a'; c.fillText(msg, W / 2, GY + ROWS * (TS + GAP) + 13); c.globalAlpha = 1;
      }
      keyRects = keyRects.length ? keyRects : (function () {
        var out = [], kw = 35, kh = 52, kg = 6, y0 = 506;
        KROWS.forEach(function (rw, ri) {
          var widths = rw.split('').map(function (k) { return k === '<' || k === '>' ? 56 : kw; });
          var tot = widths.reduce(function (a, b) { return a + b; }, 0) + kg * (rw.length - 1), x = (W - tot) / 2;
          rw.split('').forEach(function (k, ki) { out.push({ k: k, x: x, y: y0 + ri * (kh + 9), w: widths[ki], h: kh, p: 0 }); x += widths[ki] + kg; });
        });
        return out;
      })();
      keyRects.forEach(function (k) {
        var st = keys[k.k], yy = k.y + (k.p || 0) * 3;
        TV.roundRect(c, k.x, yy, k.w, k.h, 8);
        c.fillStyle = st === 2 ? C_HIT : st === 1 ? C_NEAR : st === 0 ? '#1a1830' : '#4a4672'; c.fill();
        c.fillStyle = st === 1 ? '#2a1d00' : st === 0 ? '#5d5a80' : '#fff';
        if (k.k === '<') { c.font = '700 20px ' + F; c.fillText('⌫', k.x + k.w / 2, yy + k.h / 2 + 1); }
        else if (k.k === '>') { c.font = '700 13px ' + F; c.fillText('ENTER', k.x + k.w / 2, yy + k.h / 2 + 1); }
        else { c.font = '700 19px ' + F; c.fillText(k.k, k.x + k.w / 2, yy + k.h / 2 + 1); }
      });
    }
  });
})();
