// Builds upload-ready zips of every game for game portals.
//   node tools/package.js            -> dist/crazygames/<slug>.zip and dist/gamedistribution/<slug>.zip
// Each zip is a standalone game: index.html at the root, the portal's ad SDK wired into the engine
// (start/between-plays ads + rewarded "Continue"), and no links out to other sites (portal rule).
// GameDistribution needs a Game ID per game: create the game in their dashboard, put the ID in
// tools/portals.json as { "gamedistribution": { "<slug>": "<game id>" } }, then run this again.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const games = require('./catalog.js');
const DIST = path.join(ROOT, 'dist');
const cfgPath = path.join(__dirname, 'portals.json');
const PCFG = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const SDK = {
  crazygames: () => `<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
<script>
(function () {
  var sdk = null, last = null;
  function send(e) { try { if (e === 'start') sdk.game.gameplayStart(); else sdk.game.gameplayStop(); } catch (x) {} }
  // Events that happen before the SDK is ready are remembered and sent once it is.
  try { if (window.CrazyGames && CrazyGames.SDK) CrazyGames.SDK.init().then(function () { sdk = CrazyGames.SDK; try { sdk.game.loadingStop(); } catch (e) {} if (last) send(last); }).catch(function () {}); } catch (e) {}
  window.TV_PORTAL = {
    name: 'crazygames',
    interstitial: function (done) { if (!sdk) return done(); try { sdk.ad.requestAd('midgame', { adStarted: function () {}, adFinished: done, adError: function () { done(); } }); } catch (e) { done(); } },
    // If no ad can be shown (e.g. CrazyGames' Basic Launch, which has no ads), the player still gets the continue.
    rewarded: function (ok, fail) { if (!sdk) return ok(); try { sdk.ad.requestAd('rewarded', { adStarted: function () {}, adFinished: ok, adError: function () { ok(); } }); } catch (e) { ok(); } },
    event: function (e) { last = e; if (sdk) send(e); }
  };
})();
</script>`,
  gamedistribution: (g) => {
    const id = (PCFG.gamedistribution || {})[g.slug] || 'PASTE_GAMEDISTRIBUTION_GAME_ID';
    return `<script>
(function () {
  var pending = null, rewarded = false;
  function finish() { var f = pending; pending = null; if (f) f(); }
  window.GD_OPTIONS = {
    gameId: '${id}',
    onEvent: function (ev) {
      if (ev.name === 'SDK_REWARDED_WATCH_COMPLETE') rewarded = true;
      if (ev.name === 'SDK_GAME_START') finish();
    }
  };
  (function (d, s, i) { var js, f = d.getElementsByTagName(s)[0]; if (d.getElementById(i)) return; js = d.createElement(s); js.id = i; js.src = 'https://html5.api.gamedistribution.com/main.min.js'; f.parentNode.insertBefore(js, f); })(document, 'script', 'gamedistribution-jssdk');
  function ready() { return typeof window.gdsdk !== 'undefined' && window.gdsdk.showAd; }
  window.TV_PORTAL = {
    name: 'gamedistribution',
    interstitial: function (done) { if (!ready()) return done(); pending = done; try { window.gdsdk.showAd().catch(finish); } catch (e) { finish(); } setTimeout(finish, 60000); },
    rewarded: function (ok, fail) {
      if (!ready()) return ok(); rewarded = false;
      pending = function () { rewarded ? ok() : fail(); };
      try { window.gdsdk.showAd('rewarded').catch(function () { pending = null; fail(); }); } catch (e) { pending = null; fail(); }
    }
  };
})();
</script>`;
  }
};

function page(g, portal) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<title>${esc(g.title)}</title>
<link rel="stylesheet" href="game.css">
<style>:root{--brand:#3355ff;--text:#141826;--muted:#5d6475;--line:#e5e8ef;--font:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}html,body{margin:0;height:100%;background:#f6f7fb;overflow:hidden}#game-root{position:fixed;inset:0}#game-root .gs{border-radius:0;border:0}</style>
</head>
<body>
<div id="game-root"></div>
${SDK[portal](g)}
<script src="play.js"></script>
${(g.libs || []).map(l => `<script src="${l}.js"></script>\n`).join('')}<script src="game.js"></script>
</body>
</html>
`;
}

function copy(src, dst) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }
fs.rmSync(DIST, { recursive: true, force: true });
for (const portal of Object.keys(SDK)) {
  for (const g of games) {
    const dir = path.join(DIST, portal, g.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), page(g, portal));
    // Flat layout: every file at the top level, so a portal's "select files" upload works as well as a folder or zip.
    copy(path.join(ROOT, 'games', g.slug, 'game.js'), path.join(dir, 'game.js'));
    copy(path.join(ROOT, 'assets/js/play.js'), path.join(dir, 'play.js'));
    (g.libs || []).forEach(l => copy(path.join(ROOT, 'assets/js', l + '.js'), path.join(dir, l + '.js')));
    copy(path.join(ROOT, 'assets/css/game.css'), path.join(dir, 'game.css'));
    copy(path.join(ROOT, 'assets/img/thumbs', g.slug + '.svg'), path.join(dir, 'cover.svg'));
  }
}
// Zip each game folder (index.html at the zip root).
execFileSync('python', ['-c', `
import os, zipfile, sys
root = sys.argv[1]
for portal in os.listdir(root):
    pdir = os.path.join(root, portal)
    for slug in os.listdir(pdir):
        src = os.path.join(pdir, slug)
        if not os.path.isdir(src): continue
        with zipfile.ZipFile(os.path.join(pdir, slug + '.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
            for base, _, files in os.walk(src):
                for f in files:
                    full = os.path.join(base, f)
                    z.write(full, os.path.relpath(full, src).replace(os.sep, '/'))
`, DIST], { stdio: 'inherit' });
const missing = games.filter(g => !(PCFG.gamedistribution || {})[g.slug]).length;
console.log(`Packaged ${games.length} games for ${Object.keys(SDK).join(' + ')} in dist/.` + (missing ? ` ${missing} GameDistribution zips still need a Game ID (tools/portals.json).` : ''));
