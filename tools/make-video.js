// Records a short gameplay preview video of a game for portals (CrazyGames asks for landscape + portrait MP4, max 20 s).
// Usage: node tools/make-video.js <slug>   -> dist/videos/<slug>-landscape.mp4 and <slug>-portrait.mp4
// Needs Edge/Chrome and ffmpeg. The game is driven by a small per-game script (PLAYERS below).
const fs = require('fs'), path = require('path'), os = require('os'), { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const slug = process.argv[2] || 'poker-grid';
const bin = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(b => fs.existsSync(b));
const OUT = path.join(ROOT, 'dist/videos'); fs.mkdirSync(OUT, { recursive: true });
const SECONDS = 16;

// In-page autoplay: each returns a promise that plays for roughly SECONDS.
const PLAYERS = {
  'poker-grid': `(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms));
    const hintBtn = [...document.querySelectorAll('.gs-btn')].find(b => /Hint/.test(b.textContent));
    await w(1200);
    for (let n = 0; n < 6; n++) {
      TV.current.hintsLeft = 9; TV.current.syncHint && TV.current.syncHint();
      hintBtn.click(); await w(700);
      const h = [...document.querySelectorAll('.pg-c.hint')]; if (h.length < 2) break;
      h[0].click(); await w(500); h[1].click(); await w(1100);
    }
  })()`
};

async function record(mode, W, H) {
  const port = 9300 + Math.floor(Math.random() * 500);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tvrec-'));
  const page = 'file:///' + path.join(ROOT, 'dist/crazygames', slug, 'index.html').replace(/\\/g, '/');
  const proc = spawn(bin, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--hide-scrollbars', '--mute-audio', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find(t => t.type === 'page')) break; } catch (e) {} await new Promise(r => setTimeout(r, 200)); }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pending = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d.result); delete pending[d.id]; } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  await send('Page.navigate', { url: page });
  await new Promise(r => setTimeout(r, 2500));
  const frames = path.join(prof, 'f'); fs.mkdirSync(frames);
  send('Runtime.evaluate', { expression: PLAYERS[slug], awaitPromise: true });
  const t0 = Date.now(), stamps = [];
  while (Date.now() - t0 < SECONDS * 1000) {
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
    const f = path.join(frames, String(stamps.length).padStart(5, '0') + '.jpg');
    fs.writeFileSync(f, Buffer.from(r.data, 'base64')); stamps.push([f, Date.now()]);
  }
  ws.close(); proc.kill();
  // Concat list with real frame durations, so playback speed matches the recording.
  let list = '';
  stamps.forEach(([f, t], i) => { const next = stamps[i + 1] ? stamps[i + 1][1] : t + 66; list += `file '${f.replace(/\\/g, '/')}'\nduration ${((next - t) / 1000).toFixed(3)}\n`; });
  list += `file '${stamps[stamps.length - 1][0].replace(/\\/g, '/')}'\n`;
  const lf = path.join(prof, 'list.txt'); fs.writeFileSync(lf, list);
  const out = path.join(OUT, `${slug}-${mode}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lf, '-vf', `fps=30,scale=${W * 1.5}:${H * 1.5},format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-an', '-movflags', '+faststart', out]);
  fs.rmSync(prof, { recursive: true, force: true });
  console.log(`${out}: ${stamps.length} frames, ~${(stamps.length / SECONDS).toFixed(1)} fps`);
}

(async () => { const only = process.argv[3]; if (only !== 'portrait') await record('landscape', 1280, 720); if (only !== 'landscape') await record('portrait', 720, 1080); })();
