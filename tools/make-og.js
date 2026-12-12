// Renders 1200x630 social share images (assets/img/og/<slug>.png) with headless Edge/Chrome.
// Usage: node tools/make-og.js          -> only games missing an image
//        node tools/make-og.js --all    -> redo every game
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const games = require('./catalog.js');
const all = process.argv.includes('--all');
const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
];
const bin = BROWSERS.find(b => fs.existsSync(b));
if (!bin) { console.error('No Edge/Chrome found.'); process.exit(1); }
const logo = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tmp = path.join(ROOT, 'tools', '.og-tmp.html');
let n = 0;
for (const g of games) {
  const out = path.join(ROOT, 'assets/img/og', g.slug + '.png');
  if (!all && fs.existsSync(out)) continue;
  const thumb = fs.readFileSync(path.join(ROOT, 'assets/img/thumbs', g.slug + '.svg'), 'utf8');
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{font-family:'Segoe UI',Arial,sans-serif;color:#141826;background:radial-gradient(700px 500px at 0% 0%,#e4e9ff,transparent 60%),radial-gradient(700px 500px at 100% 100%,#ffe9dc,transparent 60%),#f6f7fb;display:flex;align-items:center;gap:52px;padding:0 60px;box-sizing:border-box}
.art{width:600px;height:450px;border-radius:28px;overflow:hidden;flex:none;box-shadow:0 30px 60px -20px rgba(20,24,60,.45)}.art svg{width:100%;height:100%;display:block}
.brand{display:flex;align-items:center;gap:14px;font-weight:700;font-size:30px}.brand svg{width:52px;height:52px}
h1{font-size:72px;line-height:1;margin:22px 0 18px;font-weight:800;letter-spacing:-2px}
p{font-size:28px;line-height:1.3;margin:0 0 34px;color:#5d6475;font-weight:500}
.cta{display:inline-block;background:#3355ff;color:#fff;font-weight:700;font-size:30px;padding:14px 34px;border-radius:18px}
</style></head><body><div class="art">${thumb}</div><div><div class="brand">${logo}Tappyverse</div><h1>${esc(g.title)}</h1><p>${esc(g.tagline)}</p><span class="cta">&#9654; Play free</span></div></body></html>`);
  execFileSync(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', '--screenshot=' + out, 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log('OG', g.slug); n++;
}
// Homepage share card: --home
if (process.argv.includes('--home')) {
  const picks = ['solitaire', 'mahjong', 'sudoku', 'chess', 'poker-grid', 'block-puzzle'];
  const th = picks.map(sl => `<div class="t">${fs.readFileSync(path.join(ROOT, 'assets/img/thumbs', sl + '.svg'), 'utf8')}</div>`).join('');
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{font-family:'Segoe UI',Arial,sans-serif;color:#141826;background:radial-gradient(700px 500px at 100% 0%,#e4e9ff,transparent 60%),radial-gradient(600px 400px at 0% 100%,#ffe9dc,transparent 60%),#f6f7fb;display:flex;align-items:center;padding:0 60px;box-sizing:border-box;gap:40px}
.copy{width:470px;flex:none}.brand{display:flex;align-items:center;gap:14px;font-weight:700;font-size:34px}.brand svg{width:60px;height:60px}
h1{font-size:64px;line-height:1.02;margin:26px 0 18px;font-weight:800;letter-spacing:-2px}p{font-size:27px;color:#5d6475;margin:0 0 30px;font-weight:500}
.cta{display:inline-block;background:#3355ff;color:#fff;font-weight:700;font-size:30px;padding:14px 32px;border-radius:18px}
.grid{display:grid;grid-template-columns:repeat(3,200px);gap:16px;transform:rotate(-6deg)}.t{width:200px;height:150px;border-radius:16px;overflow:hidden;box-shadow:0 20px 40px -14px rgba(20,24,60,.5)}.t svg{width:100%;height:100%;display:block}
.t:nth-child(even){transform:translateY(30px)}
</style></head><body><div class="copy"><div class="brand">${logo}Tappyverse</div><h1>The games you love, beautifully made.</h1><p>Solitaire, Mahjong, Sudoku, Chess and daily puzzles. Free, no download.</p><span class="cta">&#9654; Play free</span></div><div class="grid">${th}</div></body></html>`);
  execFileSync(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', '--screenshot=' + path.join(ROOT, 'assets/img/og/home.png'), 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log('OG home');
}
if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
console.log(n ? `Rendered ${n} image(s).` : 'All OG images exist (use --all to redo).');
