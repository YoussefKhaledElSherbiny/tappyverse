// Renders many HTML pages to PNG through one headless Edge/Chrome session (DevTools protocol).
// Much faster than launching the browser once per image. No npm packages needed (Node 22+).
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const BROWSERS = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'];

async function openRenderer(width = 1200, height = 630) {
  const bin = BROWSERS.find(b => fs.existsSync(b));
  if (!bin) throw new Error('No Edge or Chrome found');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'og-render-'));
  const proc = spawn(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const t = setTimeout(() => rej(new Error('Browser did not start')), 20000);
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); res(m[1]); } });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const wait = new Map(), events = [];
  ws.onmessage = m => {
    const j = JSON.parse(m.data);
    if (j.id && wait.has(j.id)) { const w = wait.get(j.id); wait.delete(j.id); j.error ? w.rej(new Error(j.error.message)) : w.res(j.result); }
    else if (j.method) events.forEach(f => f(j));
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
  const tmp = path.join(profile, 'card.html');

  async function render(html, outFile) {
    fs.writeFileSync(tmp, html);
    const loaded = new Promise(res => { const f = e => { if (e.method === 'Page.loadEventFired' && e.sessionId === sessionId) { events.splice(events.indexOf(f), 1); res(); } }; events.push(f); });
    await send('Page.navigate', { url: 'file:///' + tmp.replace(/\\/g, '/') }, sessionId);
    await loaded;
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => 1)', awaitPromise: true }, sessionId);
    const jpg = /\.jpe?g$/i.test(outFile);
    const { data } = await send('Page.captureScreenshot', { format: jpg ? 'jpeg' : 'png', ...(jpg ? { quality: 82 } : {}), clip: { x: 0, y: 0, width, height, scale: 1 } }, sessionId);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, Buffer.from(data, 'base64'));
  }
  // same as render, but keeps transparent areas transparent (for icons)
  async function renderTransparent(html, outFile) {
    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }, sessionId);
    try { await render(html, outFile); } finally { await send('Emulation.setDefaultBackgroundColorOverride', {}, sessionId); }
  }
  // Screenshot part of a real page: the first element matching one of opts.selectors (else the top of the page).
  // Returns a PNG buffer. Ads, analytics and other outside requests are blocked so they never appear.
  let netOn = false;
  async function shoot(url, opts = {}) {
    const vw = opts.width || 1000, vh = opts.height || 1400, maxH = opts.maxH || 900;
    if (!netOn) { await send('Network.enable', {}, sessionId); await send('Network.setBlockedURLs', { urls: ['*googlesyndication*', '*googletagmanager*', '*google-analytics*', '*doubleclick*', '*adservice*', '*fundingchoices*', '*googleadservices*', '*cloudflareinsights*', '*clarity.ms*'] }, sessionId); netOn = true; }
    await send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: opts.scale || 1, mobile: false }, sessionId);
    try {
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: opts.scheme || 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] }, sessionId);
      const loaded = new Promise(res => { const f = e => { if (e.method === 'Page.loadEventFired' && e.sessionId === sessionId) { events.splice(events.indexOf(f), 1); res(); } }; events.push(f); });
      await send('Page.navigate', { url }, sessionId);
      await Promise.race([loaded, new Promise(r => setTimeout(r, 15000))]);
      const js = `(async () => {
        localStorage.setItem('consent', 'denied');
        const st = document.createElement('style'); st.textContent = ${JSON.stringify((opts.css || '') + '*{animation:none!important;transition:none!important;caret-color:transparent!important}ins.adsbygoogle,.ad,.ads,.ad-slot,[id*=consent],[class*=consent],[class*=cookie]{display:none!important}')}; document.head.appendChild(st);
        await document.fonts.ready; await new Promise(r => setTimeout(r, ${opts.settle || 250}));
        const sels = ${JSON.stringify(opts.selectors || [])};
        let el = null; for (const q of sels) { el = document.querySelector(q); if (el && el.getBoundingClientRect().height > 60) break; el = null; }
        const r = el ? el.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
        return JSON.stringify({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, found: !!el });
      })()`;
      const { result } = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }, sessionId);
      const b = JSON.parse(result.value), pad = opts.pad == null ? 0 : opts.pad;
      const clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: Math.min(vw, b.w + pad * 2), height: Math.min(maxH, Math.max(b.h + pad * 2, opts.minH || 0)), scale: 1 };
      const { data } = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true }, sessionId);
      return { png: Buffer.from(data, 'base64'), found: b.found, width: clip.width, height: clip.height };
    } finally { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId); }
  }
  async function close() {
    try { await send('Browser.close'); } catch {}
    ws.close(); setTimeout(() => { try { proc.kill(); } catch {} try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }, 500);
  }
  return { render, renderTransparent, shoot, close };
}

// The shared card design: headline on one side, the real page in a browser frame on the other.
// o = { brand: { name, mark (svg), accent, ink, muted, bg, tint, font (css font-face src or ''), family },
//       eyebrow, title, desc, url (shown in the address bar), foot, shot (PNG buffer), rtl }
function productCard(o) {
  const b = o.brand, rtl = !!o.rtl, L = (o.title || '').length;
  const size = L <= 18 ? 60 : L <= 34 ? 52 : L <= 50 ? 46 : L <= 70 ? 40 : 36;
  const e = x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const side = rtl ? 'right' : 'left', far = rtl ? 'left' : 'right';
  const shot = o.shot ? 'data:image/png;base64,' + o.shot.toString('base64') : '';
  return `<!DOCTYPE html><html dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
${b.font ? `@font-face{font-family:Brand;src:url(${b.font});font-weight:100 900}` : ''}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:${b.bg};font-family:${b.font ? 'Brand,' : ''}${b.family || '"Segoe UI",system-ui,sans-serif'};color:${b.ink};-webkit-font-smoothing:antialiased}
.fx{position:absolute;inset:0;background:radial-gradient(640px 520px at ${rtl ? '22%' : '78%'} 62%,${b.tint},transparent 72%)}
.grid{position:absolute;inset:0;background-image:radial-gradient(${b.ink}1c 1.2px,transparent 1.2px);background-size:22px 22px;-webkit-mask-image:radial-gradient(560px 460px at ${rtl ? '22%' : '78%'} 55%,#000,transparent 75%)}
.txt{position:absolute;${side}:68px;top:62px;bottom:58px;width:452px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:12px;font-size:25px;font-weight:700;letter-spacing:-.02em}.brand svg{width:40px;height:40px;flex:none}
.mid{margin:auto 0}
.eb{font-size:16px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:${b.accent};margin-bottom:16px}
h1{font-size:${size}px;line-height:1.06;font-weight:780;letter-spacing:-.035em;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
p{margin-top:18px;font-size:21px;line-height:1.45;color:${b.muted};display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.foot{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:600;color:${b.muted}}.foot i{width:8px;height:8px;border-radius:50%;background:${b.accent}}
.frame{position:absolute;${side}:566px;top:84px;width:594px;height:600px;background:${b.page || "#fff"};border-radius:16px;overflow:hidden;box-shadow:0 50px 90px -30px rgba(15,23,20,.38),0 18px 36px -18px rgba(15,23,20,.18),0 0 0 1px rgba(15,23,20,.08)}
.bar{height:42px;display:flex;align-items:center;gap:7px;padding:0 16px;background:#f7f7f8;border-bottom:1px solid #e8e8eb;direction:ltr}
.bar b{width:11px;height:11px;border-radius:50%;background:#dcdde1}
.addr{margin-left:18px;height:26px;width:330px;border-radius:7px;background:#ececef;display:flex;align-items:center;gap:7px;padding:0 11px;font:500 13px "Segoe UI",sans-serif;color:#6b6f78;white-space:nowrap;overflow:hidden}
.addr svg{flex:none}
.shot{display:block;width:100%;height:auto}
.none{height:100%;background:linear-gradient(160deg,${b.tint},#fff)}
</style></head><body><div class="fx"></div><div class="grid"></div>
<div class="txt"><div class="brand">${b.mark}<span translate="no">${e(b.name)}</span></div>
<div class="mid">${o.eyebrow ? `<div class="eb">${e(o.eyebrow)}</div>` : ''}<h1>${e(o.title)}</h1>${o.desc ? `<p>${e(o.desc)}</p>` : ''}</div>
<div class="foot"><i></i><span>${e(o.foot || '')}</span></div></div>
<div class="frame"><div class="bar"><b></b><b></b><b></b><div class="addr"><svg width="11" height="12" viewBox="0 0 11 12"><rect x="1" y="5" width="9" height="7" rx="1.6" fill="#8a8e97"/><path d="M3 5V3.6a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="#8a8e97" stroke-width="1.5"/></svg>${e(o.url)}</div></div>
${shot ? `<img class="shot" src="${shot}">` : '<div class="none"></div>'}</div></body></html>`;
}

// Stable content hash, so cards are only re-rendered when their text or artwork changes
const crypto = require('crypto');
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
// Finds artwork saved from Grok: <dir>/<name>.png|.jpg|.jpeg|.webp
function findArt(dir, name) {
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) { const f = path.join(dir, name + ext); if (fs.existsSync(f)) return f; }
  return null;
}
// Serves a built site folder on 127.0.0.1 (random port) so pages load with their real CSS and scripts.
function serveDir(root) {
  const http = require('http');
  const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.txt': 'text/plain' };
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    let f = path.join(root, p);
    if (!f.startsWith(path.resolve(root))) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f = f + '.html';
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ url: 'http://127.0.0.1:' + srv.address().port, close: () => srv.close() })));
}
const fileUrl = f => 'file:///' + f.replace(/\\/g, '/');
const artStamp = f => f ? f + ':' + fs.statSync(f).size + ':' + fs.statSync(f).mtimeMs : 'none';
module.exports = { openRenderer, serveDir, productCard, hash, findArt, fileUrl, artStamp };
