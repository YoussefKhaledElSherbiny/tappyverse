// Renders favicon.svg to the PWA PNG icons (192 / 512) with headless Edge/Chrome (transparent corners).
// Usage: node tools/make-icons.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const bin = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(b => fs.existsSync(b));
if (!bin) { console.error('No Edge/Chrome found.'); process.exit(1); }
const svg = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8');
const tmp = path.join(__dirname, '.icon-tmp.html');
for (const n of [192, 512]) {
  fs.writeFileSync(tmp, `<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{width:${n}px;height:${n}px;display:block}</style></head><body>${svg}</body></html>`);
  const out = path.join(ROOT, `assets/img/icon-${n}.png`);
  execFileSync(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', '--force-device-scale-factor=1', `--window-size=${n},${n}`, '--screenshot=' + out, 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log('Wrote', out);
}
fs.unlinkSync(tmp);
