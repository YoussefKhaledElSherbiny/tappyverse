// Renders portal cover images for every game into dist/covers/<slug>/ with headless Edge/Chrome.
// Sizes: CrazyGames 1920x1080, 800x1200, 800x800; GameDistribution 512x512, 512x384, 200x120.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const games = require('./catalog.js');
const BROWSERS = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const bin = BROWSERS.find(b => fs.existsSync(b));
if (!bin) { console.error('No Edge/Chrome found.'); process.exit(1); }
const SIZES = [[1920, 1080], [800, 1200], [800, 800], [512, 512], [512, 384], [200, 120]];
const tmp = path.join(__dirname, '.portal-tmp.html');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const only = process.argv[2];
for (const g of games) {
  if (only && g.slug !== only) continue;
  const svg = fs.readFileSync(path.join(ROOT, 'assets/img/thumbs', g.slug + '.svg'), 'utf8');
  const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
  const out = path.join(ROOT, 'dist/covers', g.slug); fs.mkdirSync(out, { recursive: true });
  for (const [w, h] of SIZES) {
    const small = w <= 512, ratio = w / h;
    // The art is 4:3. Fill the frame with a blurred copy and place the sharp art (plus the title on bigger sizes) on top.
    const tall = ratio < 1;
    const artW = small ? (Math.abs(ratio - 4 / 3) < 0.02 ? w : Math.min(w, h * 4 / 3)) : tall ? w * 0.9 : Math.min(w * 0.62, h * 0.8 * 4 / 3);
    const title = small ? '' : `<div class="t" style="font-size:${Math.round(Math.min(w, h) * (tall ? 0.11 : 0.1))}px">${esc(g.title)}</div>`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../assets/css/fonts.css"><style>
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:#0c0b14}
.bg{position:absolute;inset:-60px;background:url(${uri}) center/cover;filter:blur(${Math.round(Math.max(w, h) / 40)}px) brightness(.7) saturate(1.3)}
.wrap{position:absolute;inset:0;display:flex;flex-direction:${tall ? 'column' : 'row'};align-items:center;justify-content:center;gap:${Math.round(Math.min(w, h) * 0.05)}px}
.wrap.solo{gap:0}
img{width:${Math.round(artW)}px;aspect-ratio:4/3;border-radius:${small ? 0 : Math.round(artW * 0.04)}px;box-shadow:${small ? 'none' : '0 30px 80px rgba(0,0,0,.55)'}}
.t{font-family:Fredoka,Arial,sans-serif;font-weight:700;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.6);line-height:1;text-align:center;${tall ? '' : 'max-width:' + Math.round(w * 0.3) + 'px'}}
</style></head><body><div class="bg"></div><div class="wrap${title ? '' : ' solo'}"><img src="${uri}">${title}</div></body></html>`;
    fs.writeFileSync(tmp, html);
    execFileSync(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${w},${h}`, '--screenshot=' + path.join(out, `${w}x${h}.png`), 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  }
  console.log('covers', g.slug);
}
if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
