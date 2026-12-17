// Renders the 1200x630 sharing images in assets/img/og/: <game>.png for every game, home.png and
// cat-<category>.png. Each one shows the page's heading next to a real screenshot of that page
// (the game itself for game pages), taken from the built site.
// Usage: node tools/make-og.js          -> only images whose page changed
//        node tools/make-og.js --all    -> redo every image
'use strict';
const fs = require('fs'), path = require('path');
const { openRenderer, serveDir, productCard, hash } = require('./og-render');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets/img/og');
const MANIFEST = path.join(__dirname, 'og-manifest.json');
const games = require('./catalog.js');
const all = process.argv.includes('--all');
const man = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const DESIGN = 'product-v1';
const BRAND = { name: 'Tappyverse', mark: fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8'), accent: '#3355ff', ink: '#141826', muted: '#5d6475', bg: '#f6f7fb', page: '#f4f5f9', tint: '#dfe5ff', family: '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif' };
const KIND = { Cards: 'Card game', Puzzle: 'Puzzle game', Board: 'Board game' };
const CATS = { Cards: ['card-games', 'Free card games', 'Solitaire, Spider and FreeCell, free in your browser.'], Puzzle: ['puzzle-games', 'Free puzzle games', 'Sudoku, Mahjong, Block Puzzle and a new daily puzzle every day.'], Board: ['board-games', 'Free board games', 'Chess against the computer at five levels.'] };
const FOOT = 'Free · No download · No sign-up';

const jobs = games.map(g => ({ file: g.slug + '.png', path: `/games/${g.slug}/`, sel: ['#game-root'], eyebrow: KIND[g.cat] || 'Game', title: g.title, desc: g.tagline }));
jobs.push({ file: 'home.png', path: '/', sel: ['.hero'], eyebrow: 'Free online games', title: 'Classic games, free in your browser', desc: 'Solitaire, Mahjong, Sudoku, Chess and new daily puzzles every day. Nothing to install.' });
for (const [c, [slug, title, desc]] of Object.entries(CATS)) jobs.push({ file: `cat-${slug}.png`, path: `/${slug}/`, sel: ['.cat-hero + .grid', '.grid', 'main'], eyebrow: `${games.filter(g => g.cat === c).length} free games`, title, desc });

(async () => {
  const todo = jobs.filter(j => {
    const f = path.join(ROOT, j.path, 'index.html');
    j.h = hash(DESIGN + JSON.stringify(j) + (fs.existsSync(f) ? hash(fs.readFileSync(f, 'utf8')) : ''));
    return all || !fs.existsSync(path.join(OUT, j.file)) || man[j.file] !== j.h;
  });
  if (!todo.length) return console.log('All sharing images are up to date (use --all to redo).');
  const srv = await serveDir(ROOT), r = await openRenderer(1200, 630);
  try {
    for (const j of todo) {
      const s = await r.shoot(srv.url + j.path, { width: 1000, height: 820, selectors: j.sel.concat('main'), maxH: 900, minH: 760, pad: 12, settle: 1500 });
      await r.render(productCard({ brand: BRAND, shot: s.png, eyebrow: j.eyebrow, title: j.title, desc: j.desc, url: 'tappyverse.me' + (j.path === '/' ? '' : j.path), foot: FOOT }), path.join(OUT, j.file));
      man[j.file] = j.h; console.log('OG', j.file);
    }
  } finally { fs.writeFileSync(MANIFEST, JSON.stringify(man, null, 1)); await r.close(); srv.close(); }
  console.log(`Rendered ${todo.length} image(s).`);
})().catch(e => { console.error(e); process.exit(1); });
