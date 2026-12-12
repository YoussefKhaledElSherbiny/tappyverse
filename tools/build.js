// Generates the static pages from tools/catalog.js. Output is committed, so GitHub Pages needs no build step.
// Usage: node tools/build.js
const fs = require('fs'), path = require('path');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ROOT = path.join(__dirname, '..');
const CFG0 = require('./config.js');
const SITE = (CFG0.siteUrl || 'https://tappyverse.me').replace(/\/$/, '');
const NAME = 'Tappyverse';
const EMAIL = 'youssefsherbiny199@gmail.com';
const games = require('./catalog.js');
const CFG = require('./config.js');
const CLIENT = (CFG.adsenseClient || '').trim();
const CATS = {
  Puzzle: { slug: 'puzzle-games', h1: 'Free Puzzle Games', title: 'Free Puzzle Games Online \u2014 No Download', intro: 'Brain teasers you can play right now: Sudoku, block puzzles, minesweeper-style logic, number merging and color reaction challenges. Every puzzle runs in your browser on phone, tablet or PC, with no sign-up and no download.' },
  Arcade: { slug: 'arcade-games', h1: 'Free Arcade Games', title: 'Free Arcade Games Online \u2014 Play Instantly', intro: 'Classic arcade action rebuilt for the browser: one-tap flyers, brick breakers and snake games. Quick to learn, hard to master, and made for chasing high scores in short sessions.' },
  Action: { slug: 'action-games', h1: 'Free Action Games', title: 'Free Action Games Online \u2014 Fast Browser Games', intro: 'Fast reflex games that start in a tap: endless runners and space shooters with power-ups, boss waves and near-miss bonuses. They work on mobile and desktop.' },
  Classic: { slug: 'classic-games', h1: 'Free Classic Games', title: 'Free Classic Games Online \u2014 Solitaire, Four in a Row', intro: 'Timeless card and board games, free in your browser: Klondike Solitaire and Four in a Row against a computer that gets smarter every round. No download, no account, and they work on any device.' },
  Casual: { slug: 'casual-games', h1: 'Free Casual Games', title: 'Free Casual Games Online \u2014 Relaxing & Quick', intro: 'Easy-going games for a coffee break: tower stacking, memory card matching and more. Simple controls, satisfying feedback, and you can stop anytime.' }
};
const catUrl = c => `/${CATS[c].slug}/`;
const ADS_HEAD = CLIENT ? `<script async data-ad-client="${CLIENT}" data-ad-frequency-hint="${CFG.adFrequency || '45s'}" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}" crossorigin="anonymous"></script>
<script>window.adsbygoogle=window.adsbygoogle||[];var adBreak=adConfig=function(o){adsbygoogle.push(o);};adConfig({preloadAdBreaks:'on',sound:'on'});</script>
` : `<!-- ADS: set adsenseClient in tools/config.js and rebuild to enable AdSense + H5 Games Ads. -->
`;
const GA_HEAD = CFG.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${CFG.ga4}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${CFG.ga4}');</script>
` : '';
function adSlot(name, cls) {
  const id = (CFG.adSlots || {})[name];
  const big = cls === 'ad-300';
  const ins = CLIENT && id ? `<ins class="adsbygoogle" style="display:block${big ? ';width:300px;height:250px' : ''}" data-ad-client="${CLIENT}" data-ad-slot="${id}"${big ? '' : ' data-ad-format="auto" data-full-width-responsive="true"'}></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script>` : '';
  return `<div class="ad-slot ${cls}" data-ad-slot="${name}">${ins}</div>`;
}
const TIP = CFG.tipUrl ? `<a class="tip" href="${esc(CFG.tipUrl)}" target="_blank" rel="noopener">\u2615 ${esc(CFG.tipLabel || 'Support us')}</a>` : '';
const year = new Date().getFullYear();
const BUILD = Date.now().toString(36); // cache-buster so a deploy never mixes old and new assets
// Root-relative links are rewritten to relative ones so the site works on a custom domain, a /repo/ sub-path, or from disk.
const rel = (p, s) => { if (!p.endsWith('.html')) return s; const pre = '../'.repeat(p.split('/').length - 1); return s.replace(/(href|src|action)="\/(?!\/)/g, `$1="${pre}`).replace(/(href|action)=""/g, `$1="${pre || './'}"`); };
const w = (p, s) => { s = rel(p, s); fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };

const LOGO = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#ff4d3a" stroke="#14181c" stroke-width="4"/><path d="M26 18.5v27a2.2 2.2 0 0 0 3.4 1.85l20.5-13.5a2.2 2.2 0 0 0 0-3.7L29.4 16.65A2.2 2.2 0 0 0 26 18.5z" fill="#fff"/><rect x="42" y="42" width="14" height="14" rx="4" fill="#c8f542" stroke="#14181c" stroke-width="3"/></svg>`;
w('favicon.svg', LOGO.replace(' aria-hidden="true"', ''));
// Cover art is drawn in code (tools/art.js); Fredoka stays embedded for in-game thumb text.
const art = require('./art.js');
games.forEach(g => { g.svg = art[g.slug](); w(`assets/img/thumbs/${g.slug}.svg`, g.svg); });
const ACC = { 'daily-word': '#2fd27a', 'tile-match': '#2b8a6e', 'bubble-pop': '#3d9bff', 'water-sort': '#b06bff', 'solitaire': '#1f8a55', 'four-in-a-row': '#e8590c', 'block-pop': '#7c5cff', 'sudoku': '#3b5bdb', 'mine-hunt': '#5c940d', 'memory-flip': '#ff6fae', 'orbit-blaster': '#c03dd6', 'sky-hopper': '#3a9bff', 'number-merge': '#ff5c39', 'neon-dash': '#2850ff', 'brick-blitz': '#00a89a', 'snake-rush': '#3dbe5a', 'color-rush': '#ffe14a', 'stack-tower': '#ff6b4a' };
games.forEach(g => { g.acc = ACC[g.slug] || '#ff4d3a'; });
const font64 = fs.readFileSync(path.join(ROOT, 'assets/fonts/Fredoka-latin.woff2')).toString('base64');
fs.writeFileSync(path.join(ROOT, 'assets/css/fonts.css'), `/* Fredoka kept for game thumb art; Bricolage Grotesque + Plus Jakarta Sans load via <link> in the page head. */\n@font-face{font-family:'Fredoka';font-style:normal;font-weight:300 700;font-display:swap;src:url(data:font/woff2;base64,${font64}) format('woff2')}\n`);

const ICON = {
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  new: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  popular: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z"/>',
  recent: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  all: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  Puzzle: '<path d="M9 3h3a2 2 0 1 1 4 0h3v5a2 2 0 1 0 0 4v7h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 0 0-4V3z"/>',
  Arcade: '<rect x="3" y="14" width="18" height="7" rx="2"/><path d="M12 14V9"/><circle cx="12" cy="6" r="3"/><path d="M16.5 17.5h.01M7 17.5h3"/>',
  Action: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  Classic: '<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/><path d="M9 11.5c-1.2-1.4-3 0-2 1.3L9 15l2-2.2c1-1.3-.8-2.7-2-1.3z"/>',
  Casual: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  privacy: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01" stroke-width="3.2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'
};
const ic = (k, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${ICON[k]}</svg>`;
const CATC = { Puzzle: '#8b6cff', Arcade: '#3ddcff', Action: '#ff5a4e', Classic: '#2fd27a', Casual: '#ff5fb4' };
const catN = c => games.filter(g => g.cat === c).length;

// alt: the page's path without the language prefix, for pages that exist in English and Arabic (hreflang links).
const hreflang = alt => alt ? `<link rel="alternate" hreflang="en" href="${SITE}${alt}">\n<link rel="alternate" hreflang="ar" href="${SITE}/ar${alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE}${alt}">\n` : '';
function head({ title, desc, url, image, extra = '', kind = '', lang = 'en', alt = '' }) {
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0c0b14">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_US'}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/img/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@500;600;700;800${lang === 'ar' ? '&family=Cairo:wght@700;800&family=IBM+Plex+Sans+Arabic:wght@500;600;700' : ''}&display=swap" rel="stylesheet">
${hreflang(alt)}
<link rel="stylesheet" href="/assets/css/fonts.css?v=${BUILD}">
<link rel="stylesheet" href="/assets/css/site.css?v=${BUILD}">
${kind === 'embed' ? '<meta name="robots" content="noindex, follow">\n' : ADS_HEAD + GA_HEAD}${extra}</head>
<body${kind === 'embed' ? ' class="embed"' : ''}>
${kind === 'embed' ? '' : `<script>if(/[?&]ads=preview/.test(location.search))document.documentElement.classList.add('ads-preview');</script>`}`;
}
function header(active, alt = '/') {
  const link = (href, key, label, extra = '') => `<a href="${href}"${active === key ? ' class="active" aria-current="page"' : ''}>${ic(key)}<span>${label}</span>${extra}</a>`;
  return `<header class="topbar">
<button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">${ic('menu')}</button>
<a class="logo" href="/" aria-label="${NAME} home">${LOGO}<span><b>Tappy</b>verse</span></a>
<form class="search" action="/" role="search" onsubmit="if(window.tvFilter){event.preventDefault();}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" name="q" id="q" placeholder="Search ${games.length} free games…" aria-label="Search games" autocomplete="off"><kbd>/</kbd></form>
<span class="streak-chip" id="streak-chip" hidden></span>
<a class="lang-link" href="/ar${alt}" hreflang="ar" lang="ar">العربية</a>
<a class="rand" id="rand-btn" href="/#all" data-games="${games.map(g => g.slug).join(',')}" aria-label="Play a random game" title="Surprise me!">${ic('dice')}<span>Random game</span></a>
</header>
<div class="shell">
<nav class="rail nav" id="site-nav" aria-label="Main">
${link('/', 'home', 'Home')}${link('/#popular', 'popular', 'Popular')}${link('/#new', 'new', 'New games')}${link('/#recent-sec', 'recent', 'Recently played')}${link('/#all', 'all', 'All games', `<em>${games.length}</em>`)}
<h4>Categories</h4>
${Object.keys(CATS).map(c => link(catUrl(c), c, c, `<em>${catN(c)}</em>`)).join('')}
<h4>${NAME}</h4>
${link('/about.html', 'about', 'About')}${link('/contact.html', 'contact', 'Contact')}${link('/privacy.html', 'privacy', 'Privacy')}${link(`/ar${alt}`, 'globe', 'العربية')}
<div class="rail-card" id="install-card" hidden><b>Install ${NAME}</b><p>One-tap games from your home screen, even offline.</p><a href="#" id="install-btn">Install app</a></div>
</nav>
<div class="content">`;
}
function footer() {
  return `<footer class="site-footer"><div class="f-grid">
<div class="f-brand"><a class="logo" href="/">${LOGO}<span><b>Tappy</b>verse</span></a><p>Free browser games that start instantly. No downloads, no sign-ups, just fun on any device.</p>${TIP}</div>
<div class="f-col"><h4>Popular</h4>${popular.slice(0, 7).map(g => `<a href="/games/${g.slug}/">${esc(g.title)}</a>`).join('')}</div>
<div class="f-col"><h4>Categories</h4>${Object.keys(CATS).map(c => `<a href="${catUrl(c)}">${c} games</a>`).join('')}<a href="/#new">New games</a></div>
<div class="f-col"><h4>${NAME}</h4><a href="/">All games</a><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/privacy.html">Privacy Policy</a><a href="/sitemap.xml">Sitemap</a></div>
</div><div class="f-bottom"><span>&copy; ${year} ${NAME}. Handmade for players everywhere.</span><a href="#top" class="totop" aria-label="Back to top">↑ Back to top</a></div></footer>
</div></div>
<div class="scrim" id="scrim"></div>
</body>
</html>
`;
}
const PLAY = `<svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`;
function card(g, rank) {
  return `<a class="card" style="--c:${g.acc}" href="/games/${g.slug}/" data-cat="${g.cat}" data-slug="${g.slug}" data-title="${esc(g.title.toLowerCase() + ' ' + g.cat.toLowerCase() + ' ' + g.tagline.toLowerCase())}">
<div class="thumb">${g.badge ? `<span class="badge ${g.badge}">${g.badge}</span>` : ''}${rank ? `<span class="rank">${rank}</span>` : ''}<img src="/assets/img/thumbs/${g.slug}.svg" alt="${esc(g.title)} game thumbnail" width="400" height="300" loading="lazy"><div class="play-ic"><span>${PLAY}</span></div><span class="pill best" data-best="${g.slug}" hidden></span></div>
<div class="meta"><h3>${esc(g.title)}</h3><p>${esc(g.tagline)}</p></div></a>`;
}
const gm = s => games.find(g => g.slug === s);

/* ---------- homepage ---------- */
const popular = ['daily-word', 'solitaire', 'bubble-pop', 'tile-match', 'block-pop', 'water-sort', 'sudoku', 'number-merge', 'four-in-a-row', 'brick-blitz'].map(gm);
const fresh = games.filter(g => g.badge === 'New').reverse();
const cats = ['All', ...Object.keys(CATS)];
const catCount = c => c === 'All' ? games.length : catN(c);
const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE + '/', description: 'Free online browser games', potentialAction: { '@type': 'SearchAction', target: SITE + '/?q={search_term_string}', 'query-input': 'required name=search_term_string' } };
const feat = popular[0];
w('index.html', head({
  title: `${NAME} — Free Online Games, Play Instantly in Your Browser`,
  desc: `Play ${games.length} free online games on ${NAME}: a daily word game, Solitaire, Bubble Pop, Sudoku, tile match and water sort puzzles, arcade and action games that run instantly in your browser on phone, tablet or PC. No downloads, no sign-up.`,
  url: SITE + '/', image: SITE + '/assets/img/og/home.png', alt: '/',
  extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n<script>window.TV_GAMES=${JSON.stringify(games.map(g => ({ s: g.slug, t: g.title, g: g.tagline, c: g.cat })))}</script>\n`
}) + header('home') + `
<main id="top">
<h1 class="sr-only">${NAME}: free online games you can play instantly</h1>
<section class="spotlight" aria-label="Featured">
  <a class="feature" id="gotd" href="/games/${feat.slug}/" style="--c:${feat.acc}">
    <img class="f-bg" src="/assets/img/thumbs/${feat.slug}.svg" alt="" width="400" height="300"><img class="f-art" src="/assets/img/thumbs/${feat.slug}.svg" alt="" width="400" height="300">
    <div class="f-copy"><span class="kicker">Game of the day</span><h2 id="gotd-title">${esc(feat.title)}</h2><p id="gotd-tag">${esc(feat.tagline)}</p>
    <div class="f-actions"><span class="btn">${PLAY} Play now</span><span class="pill" id="gotd-cat">${feat.cat}</span></div><span class="f-streak" id="gotd-streak" hidden></span></div>
  </a>
  <div class="trending"><h2>Trending now <span>this week</span></h2>
  ${popular.slice(1, 5).map((g, i) => `<a class="tr-item" href="/games/${g.slug}/"><b class="n">${i + 1}</b><img src="/assets/img/thumbs/${g.slug}.svg" alt="" width="84" height="63" loading="lazy"><div><strong>${esc(g.title)}</strong><span>${g.cat}</span></div><span class="go">${PLAY}</span></a>`).join('')}
  </div>
</section>

<nav class="cat-strip" aria-label="Game categories">${Object.keys(CATS).map(c => `<a class="cat-chip" style="--c:${CATC[c]}" href="${catUrl(c)}">${ic(c)}<div><b>${c}</b><span>${catN(c)} games</span></div></a>`).join('')}</nav>

<section class="sec hidden" id="recent-sec"><div class="sec-head"><h2>Continue playing</h2></div><div class="row" id="recent-row"></div></section>

<section class="sec" id="popular"><div class="sec-head"><h2>Popular right now</h2><a href="#all">See all →</a></div>
<div class="row big">${popular.map((g, i) => card(g, i + 1)).join('\n')}</div></section>

<section class="sec" id="new"><div class="sec-head"><h2>Fresh drops</h2><a href="#all">All games →</a></div>
<div class="row">${fresh.map(g => card(g)).join('\n')}</div></section>

${adSlot('home-banner', 'ad-banner')}

${Object.keys(CATS).filter(c => catN(c) >= 2).map(c => `<section class="sec"><div class="sec-head"><h2>${c} games</h2><a href="${catUrl(c)}">See all ${catN(c)} →</a></div>
<div class="row">${games.filter(g => g.cat === c).map(g => card(g)).join('\n')}</div></section>`).join('\n')}

<section class="sec" id="all"><div class="sec-head all-head"><h2>All games <span class="pill" id="count">${games.length} games</span></h2>
<div class="chips" role="tablist" aria-label="Filter by category">${cats.map((c, i) => `<button class="chip${i ? '' : ' on'}" data-cat="${c}" role="tab">${c} <em>${catCount(c)}</em></button>`).join('')}</div></div>
<div class="grid" id="grid">${games.map(g => card(g)).join('\n')}</div>
<div class="empty hidden" id="empty">No games match your search. Try another word!</div></section>

<section class="about-strip">
  <div class="perk"><i>${ic('bolt')}</i><b>Starts in a tap</b><p>No downloads, no accounts. Every game loads in seconds on phone, tablet or PC.</p></div>
  <div class="perk"><i>${ic('trophy')}</i><b>Beat your best</b><p>High scores and daily streaks are saved on your device, so you can come back and top them.</p></div>
  <div class="perk"><i>${ic('wifi')}</i><b>Works offline</b><p>Install ${NAME} to your home screen and games you've opened keep working without a connection.</p></div>
</section>

<section class="seo-text"><h2>Free online games you can play right now</h2>
<p>${NAME} is a growing collection of original HTML5 games: quick <a href="/arcade-games/">arcade games</a> like <a href="/games/bubble-pop/">Bubble Pop</a>, <a href="/games/sky-hopper/">Sky Hopper</a> and <a href="/games/brick-blitz/">Brick Blitz</a>, <a href="/puzzle-games/">puzzle games</a> like <a href="/games/daily-word/">Daily Word</a>, <a href="/games/tile-match/">Tile Match</a>, <a href="/games/water-sort/">Water Sort</a>, <a href="/games/sudoku/">Sudoku</a>, <a href="/games/block-pop/">Block Pop</a>, <a href="/games/mine-hunt/">Mine Hunt</a> and <a href="/games/number-merge/">Number Merge</a>, fast <a href="/action-games/">action games</a> like <a href="/games/neon-dash/">Neon Dash</a> and <a href="/games/orbit-blaster/">Orbit Blaster</a>, plus <a href="/classic-games/">classic games</a> like <a href="/games/solitaire/">Solitaire</a> and <a href="/games/four-in-a-row/">Four in a Row</a>. Every game is built for short, fun sessions: a coffee break, a commute, or a quick high-score battle with friends.</p>
<h2>Play on any device, even offline</h2>
<p>All games are free and run instantly on iPhone, Android, tablets, Chromebooks and desktop browsers. Add ${NAME} to your home screen and games you've opened keep working without a connection. Your best scores are saved on your device.</p></section>
</main>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footer());


/* ---------- game pages ---------- */
function faqs(g) {
  const how = g.controls.map(c => c.replace(' \u2014 ', ' to ')).join('; ');
  return [
    [`Is ${g.title} free to play?`, `Yes. ${g.title} is completely free on ${NAME}. It runs in your web browser with no download, no account and no in-app purchases.`],
    [`How do you play ${g.title}?`, `${how}. ${g.tips[0]}`],
    [`Can I play ${g.title} on my phone or tablet?`, `Yes. ${g.title} works in the browser on iPhone, iPad, Android phones and tablets, Chromebooks and desktop computers. Use the fullscreen button for the best view on small screens.`],
    [`Does ${g.title} save my high score?`, `Yes. Your best score is saved automatically on your device, so you can come back any time and try to beat it. Nothing is uploaded and no sign-up is needed.`],
    [`Can I play ${g.title} offline?`, `Once you've opened ${g.title}, ${NAME} keeps a copy on your device so it can keep working without an internet connection. You can also add ${NAME} to your home screen like an app.`]
  ];
}

games.forEach((g) => {
  const related = games.filter(x => x.slug !== g.slug).sort((a, b) => (b.cat === g.cat) - (a.cat === g.cat)).slice(0, 4);
  const more = games.filter(x => x.slug !== g.slug);
  const landscape = g.w > g.h;
  const faq = faqs(g);
  const iw = landscape ? Math.min(g.w, 800) : Math.round(g.w * Math.min(1, 640 / g.h)), ih = Math.round(iw * g.h / g.w) + 56;
  const embedCode = `<iframe src="${SITE}/games/${g.slug}/embed.html" width="${iw}" height="${ih}" style="border:0;max-width:100%" allow="fullscreen; autoplay" loading="lazy" title="${g.title}"></iframe>\n<p><a href="${SITE}/games/${g.slug}/">Play ${g.title}</a> free on <a href="${SITE}/">${NAME}</a></p>`;
  const crumbLd = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: `${g.cat} games`, item: SITE + catUrl(g.cat) }, { '@type': 'ListItem', position: 3, name: g.title, item: `${SITE}/games/${g.slug}/` }] };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) };
  const gld = { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, description: g.desc, url: `${SITE}/games/${g.slug}/`, genre: g.cat, gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: NAME } };
  w(`games/${g.slug}/index.html`, head({
    title: `${g.title} \u2014 Play Free Online | ${NAME}`,
    desc: `Play ${g.title} free online. ${g.tagline} Works on mobile and desktop, no download needed.`,
    url: `${SITE}/games/${g.slug}/`, image: `${SITE}/assets/img/og/${g.slug}.png`, alt: `/games/${g.slug}/`,
    extra: `<script type="application/ld+json">${JSON.stringify(gld)}</script>\n<script type="application/ld+json">${JSON.stringify(crumbLd)}</script>\n<script type="application/ld+json">${JSON.stringify(faqLd)}</script>\n`
  }) + header(g.cat, `/games/${g.slug}/`) + `
<main id="top" style="--c:${g.acc}">
<div class="crumbs"><a href="/">Home</a> \u203A <a href="${catUrl(g.cat)}">${g.cat} games</a> \u203A ${esc(g.title)}</div>
<div class="game-layout">
  <div>
    <section id="stage">
      <img class="ambient" src="/assets/img/thumbs/${g.slug}.svg" alt="" width="400" height="300">
      <div class="stage-bar"><img class="sb-ic" src="/assets/img/thumbs/${g.slug}.svg" alt="" width="40" height="40"><div class="sb-t"><h1>${esc(g.title)}</h1><span>${g.cat}</span></div>
        <div class="hud"><div><span>Score</span><b id="hud-score">0</b></div><div><span>Best</span><b id="hud-best">0</b></div></div>
        <button class="ibtn" id="btn-mute" aria-label="Mute" type="button"></button><button class="ibtn" id="btn-fs" aria-label="Fullscreen" type="button"></button>
      </div>
      <div id="game-wrap"${landscape ? ' class="landscape"' : ''}><canvas id="game" width="${g.w}" height="${g.h}" aria-label="${esc(g.title)} game"></canvas><div id="overlay"></div></div>
    </section>
    <div class="controls" aria-label="Controls"><span class="c-h">Controls</span>${g.controls.map(c => { const p = c.split(' \u2014 '); return `<span class="ctl"><span class="k">${esc(p[0])}</span>${p[1] ? `<span class="a">${esc(p[1])}</span>` : ''}</span>`; }).join('')}</div>
    ${adSlot('game-below', 'ad-banner')}
    <section class="info">
      <h2>About ${esc(g.title)}</h2>
      <p>${esc(g.desc)}</p>
      <div class="info-cols">
        <div><h2>How to play</h2><ul>${g.controls.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
        <div><h2>Pro tips</h2><ol class="tips">${g.tips.map(c => `<li>${esc(c)}</li>`).join('')}</ol></div>
      </div>
    </section>
    <section class="info faq"><h2>${esc(g.title)} FAQ</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}</section>
    <details class="info embed-box"><summary>Add ${esc(g.title)} to your website (free)</summary><p>Run a blog, school page or fan site? Paste this code to embed ${esc(g.title)}. It's free, responsive and works on mobile.</p><textarea readonly rows="4" onclick="this.select()" aria-label="Embed code">${esc(embedCode)}</textarea><button type="button" class="btn btn-sm" onclick="var t=this.previousElementSibling;t.select();navigator.clipboard&&navigator.clipboard.writeText(t.value);this.textContent='Copied!'">Copy code</button></details>
  </div>
  <aside>
    ${adSlot('game-sidebar', 'ad-300')}
    <div class="side-box"><h2>More games like this</h2><div class="mini-list">${related.map(r => `
      <a class="mini" style="--c:${r.acc}" href="/games/${r.slug}/"><img src="/assets/img/thumbs/${r.slug}.svg" alt="${esc(r.title)}" width="86" height="64" loading="lazy"><div><b>${esc(r.title)}</b><span>${r.cat}</span></div><i>\u25B6</i></a>`).join('')}
    </div></div>
  </aside>
</div>
<section class="sec"><div class="sec-head"><h2>Play next</h2><a href="/">All games \u2192</a></div>
<div class="row">${more.map(x => card(x)).join('\n')}</div></section>
</main>
<script>window.TV_NEXT=${JSON.stringify(related.map(r => ({ s: r.slug, t: r.title })))}</script>
<script src="/assets/js/engine.js?v=${BUILD}"></script>
<script src="/games/${g.slug}/game.js?v=${BUILD}"></script>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footer());

  // Embeddable player for other sites: no ads (AdSense only serves on your own domain), every link points home for backlinks.
  w(`games/${g.slug}/embed.html`, head({
    title: `${g.title} \u2014 ${NAME}`, desc: `Play ${g.title} free. ${g.tagline}`,
    url: `${SITE}/games/${g.slug}/`, image: `${SITE}/assets/img/og/${g.slug}.png`, kind: 'embed'
  }) + `
<section id="stage" style="--c:${g.acc}">
  <div class="stage-bar"><a class="sb-home" href="${SITE}/games/${g.slug}/" target="_blank" rel="noopener" aria-label="Open ${esc(g.title)} on ${NAME}">${LOGO}</a><div class="sb-t"><h1>${esc(g.title)}</h1><a href="${SITE}/" target="_blank" rel="noopener">More free games at ${SITE.replace(/^https?:\/\//, "")} \u2197</a></div>
    <div class="hud"><div><span>Score</span><b id="hud-score">0</b></div><div><span>Best</span><b id="hud-best">0</b></div></div>
    <button class="ibtn" id="btn-mute" aria-label="Mute" type="button"></button><button class="ibtn" id="btn-fs" aria-label="Fullscreen" type="button"></button>
  </div>
  <div id="game-wrap"${landscape ? ' class="landscape"' : ''}><canvas id="game" width="${g.w}" height="${g.h}" aria-label="${esc(g.title)} game"></canvas><div id="overlay"></div></div>
</section>
<script>window.TV_NEXT=${JSON.stringify(related.map(r => ({ s: r.slug, t: r.title })))}</script>
<script src="/assets/js/engine.js?v=${BUILD}"></script>
<script src="/games/${g.slug}/game.js?v=${BUILD}"></script>
</body>
</html>
`);
});

/* ---------- category pages ---------- */
Object.keys(CATS).forEach(c => {
  const C = CATS[c], gs = games.filter(g => g.cat === c), others = games.filter(g => g.cat !== c);
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: C.h1, url: SITE + catUrl(c), description: C.intro, mainEntity: { '@type': 'ItemList', itemListElement: gs.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/games/${g.slug}/`, name: g.title })) } };
  w(`${C.slug}/index.html`, head({
    title: `${C.title} | ${NAME}`, desc: `${C.intro.split('. ')[0]}. ${gs.length} free ${c.toLowerCase()} games, no download.`,
    url: SITE + catUrl(c), image: `${SITE}/assets/img/og/home.png`, alt: catUrl(c),
    extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`
  }) + header(c, catUrl(c)) + `
<main id="top">
<div class="crumbs"><a href="/">Home</a> \u203A ${c} games</div>
<section class="cat-hero" style="--c:${CATC[c]}"><div class="ct-art">${gs.slice(0, 3).map(g => `<img src="/assets/img/thumbs/${g.slug}.svg" alt="" width="400" height="300">`).join('')}</div><span class="kicker">${gs.length} free games</span><h1>${C.h1}</h1><p>${C.intro}</p>
<div class="chips">${Object.keys(CATS).map(k => `<a class="chip${k === c ? ' on' : ''}" href="${catUrl(k)}">${k} <em>${games.filter(g => g.cat === k).length}</em></a>`).join('')}</div></section>
<div class="grid">${gs.map(g => card(g)).join('\n')}</div>
${adSlot('category-banner', 'ad-banner')}
<section class="seo-text"><h2>About our ${c.toLowerCase()} games</h2>${gs.map(g => `<p><a href="/games/${g.slug}/">${esc(g.title)}</a>: ${esc(g.desc)}</p>`).join('')}</section>
<section class="sec"><div class="sec-head"><h2>More games to try</h2><a href="/">All games \u2192</a></div>
<div class="row">${others.map(g => card(g)).join('\n')}</div></section>
</main>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footer());
});

/* ---------- static pages ---------- */
function page(file, title, desc, body, active) {
  w(file, head({ title: `${title} | ${NAME}`, desc, url: `${SITE}/${file}`, image: SITE + '/assets/img/og/home.png' }) + header(active || '') + `\n<main id="top"><article class="page">${body}</article></main>\n<script src="/assets/js/site.js?v=${BUILD}" defer></script>\n` + footer());
}
const updated = new Date().toISOString().slice(0, 10);
page('about.html', 'About', `About ${NAME}: free, original browser games made for quick fun on any device.`, `
<h1>About ${NAME}</h1>
<p>${NAME} is an independent pocket arcade: tiny original games that start in a tap, on any device, for free. No downloads, no accounts, no waiting.</p>
<p>Every game is built in-house with HTML5 canvas and WebAudio. We care about tight controls, readable feedback and sessions you can finish on a coffee break.</p>
<h2>How scores work</h2>
<p>Your high scores, mute preference and recently played list stay on <em>your</em> device in the browser. Nothing is uploaded to us. Clear site data anytime to reset.</p>
<h2>What you'll find here</h2>
<ul>${games.map(g => `<li><a href="/games/${g.slug}/">${esc(g.title)}</a> — ${esc(g.tagline)}</li>`).join('')}</ul>
<p>New games land regularly. Ideas or bugs? Use the <a href="/contact.html">contact page</a>.</p>
<h2>How ${NAME} stays free</h2>
<p>Advertising may appear to cover hosting and development. Ads keep every game free for everyone. Details live in our <a href="/privacy.html">Privacy Policy</a>.</p>${CFG.tipUrl ? `<p>Enjoying the games? You can also <a href="${esc(CFG.tipUrl)}" target="_blank" rel="noopener">support ${NAME} directly</a>. Every tip helps fund new games.</p>` : ''}
<h2>Put our games on your site</h2>
<p>Every game page has a free embed code. Teachers, bloggers and fan sites are welcome to add our games to their pages.</p>
`, 'about');
page('contact.html', 'Contact', `Contact the ${NAME} team with feedback, bug reports, partnership or advertising questions.`, `
<h1>Contact us</h1>
<p>We read every message — bugs, game ideas, partnerships, advertising or privacy questions.</p>
<p><a class="btn" href="mailto:${EMAIL}" style="text-decoration:none">${EMAIL}</a></p>
<h2>What helps us reply faster</h2>
<ul><li>Game name and what went wrong</li><li>Device and browser (Android Chrome, iPhone Safari, desktop Edge\u2026)</li><li>A screenshot if you can grab one</li></ul>
<p>Typical reply time: within 2 business days.</p>
`, 'contact');
page('privacy.html', 'Privacy Policy', `Privacy Policy for ${NAME}: what data is collected, cookies, advertising and your choices.`, `
<h1>Privacy Policy</h1>
<p><em>Last updated: ${updated}</em></p>
<p>This Privacy Policy explains how ${NAME} ("we", "us") at ${SITE.replace('https://', '')} handles information when you visit our website and play our games.</p>
<h2>Information we collect</h2>
<p>We do not require accounts and we do not ask for your name, email or other personal details to play. Game data such as high scores, sound settings and recently played games is stored only on your own device using your browser's local storage. It is never sent to us, and you can clear it at any time by clearing your browser data.</p>
<p>If you email us, we receive your email address and message and use them only to reply.</p>
<h2>Cookies and advertising</h2>
<p>We may use third-party advertising partners, including Google, to show ads. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this and/or other sites on the Internet.</p>
<p>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" rel="nofollow noopener" target="_blank">Google Ads Settings</a>, or opt out of some third-party vendors' use of cookies for personalized advertising at <a href="https://www.aboutads.info/choices/" rel="nofollow noopener" target="_blank">www.aboutads.info</a>. To learn more, see <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener" target="_blank">how Google uses information from sites that use its services</a>.</p>
<p>Visitors in the European Economic Area, the UK and Switzerland will be asked for consent before personalized ads or non-essential cookies are used, through a certified consent management platform.</p>
<h2>Hosting</h2>
<p>Our site is hosted on GitHub Pages, which may log technical data such as IP addresses for security and reliability.</p>
<h2>Analytics</h2>
${CFG.ga4 ? `<p>We use Google Analytics to understand how many people visit and which games they play (for example, page views and when a game starts or ends). Google Analytics uses cookies and collects data such as your approximate location, device and browser. We do not send names, emails or other directly identifying information. Learn more in <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener" target="_blank">how Google uses data</a>, or opt out with the <a href="https://tools.google.com/dlpage/gaoptout" rel="nofollow noopener" target="_blank">Google Analytics opt-out add-on</a>.</p>` : `<p>We do not currently run a separate analytics product on ${NAME}.</p>`}
<h2>Offline storage</h2>
<p>To load faster and work offline, ${NAME} stores copies of its own pages and game files in your browser (a "service worker" cache). This contains no personal data and you can remove it by clearing site data.</p>
<h2>Children</h2>
<p>Our games are suitable for a general audience. We do not knowingly collect personal information from children under 13. If you believe a child has sent us personal information, contact us and we will delete it.</p>
<h2>Changes</h2>
<p>We may update this policy from time to time. Changes will be posted on this page with a new "last updated" date.</p>
<h2>Contact</h2>
<p>Questions about this policy? Email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
`);
w('404.html', head({ title: `Page not found | ${NAME}`, desc: 'This page could not be found.', url: SITE + '/404.html', image: SITE + '/assets/img/og/home.png' }) + header('') + `
<main id="top"><article class="page" style="text-align:center"><h1>Game over</h1><p>We couldn't find that page. Let's get you back to the fun.</p><p><a class="btn" href="/" style="text-decoration:none">${PLAY} Play games</a></p></article>
<section class="sec"><div class="sec-head"><h2>Popular games</h2></div><div class="grid">${popular.slice(0, 4).map(g => card(g)).join('\n')}</div></section></main>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footer());

/* ---------- Arabic pages (/ar/) ---------- */
const AR = require('./catalog-ar.js');
const A = g => Object.assign({}, g, AR.games[g.slug]);
const acat = c => AR.cats[c].name;
const arCatUrl = c => `/ar/${CATS[c].slug}/`;
const ARN = n => n; // numbers stay as digits
function headerAr(active, alt = '/') {
  const link = (href, key, label, extra = '') => `<a href="${href}"${active === key ? ' class="active" aria-current="page"' : ''}>${ic(key)}<span>${label}</span>${extra}</a>`;
  return `<header class="topbar">
<button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="القائمة">${ic('menu')}</button>
<a class="logo" href="/ar/" aria-label="${NAME}">${LOGO}<span><b>Tappy</b>verse</span></a>
<form class="search" action="/ar/" role="search" onsubmit="if(window.tvFilter){event.preventDefault();}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" name="q" id="q" placeholder="ابحث في ${games.length} لعبة مجانية…" aria-label="ابحث عن لعبة" autocomplete="off"><kbd>/</kbd></form>
<span class="streak-chip" id="streak-chip" hidden></span>
<a class="lang-link" href="${alt}" hreflang="en" lang="en">English</a>
<a class="rand" id="rand-btn" href="/ar/#all" data-games="${games.map(g => g.slug).join(',')}" aria-label="لعبة عشوائية" title="فاجئني!">${ic('dice')}<span>لعبة عشوائية</span></a>
</header>
<div class="shell">
<nav class="rail nav" id="site-nav" aria-label="القائمة الرئيسية">
${link('/ar/', 'home', 'الرئيسية')}${link('/ar/#popular', 'popular', 'الأكثر لعبًا')}${link('/ar/#new', 'new', 'ألعاب جديدة')}${link('/ar/#recent-sec', 'recent', 'لعبتها مؤخرًا')}${link('/ar/#all', 'all', 'كل الألعاب', `<em>${games.length}</em>`)}
<h4>الأقسام</h4>
${Object.keys(CATS).map(c => link(arCatUrl(c), c, acat(c), `<em>${catN(c)}</em>`)).join('')}
<h4>${NAME}</h4>
${link('/about.html', 'about', 'من نحن')}${link('/contact.html', 'contact', 'اتصل بنا')}${link('/privacy.html', 'privacy', 'الخصوصية')}${link(alt, 'globe', 'English')}
<div class="rail-card" id="install-card" hidden><b>ثبّت ${NAME}</b><p>ألعاب بلمسة واحدة من شاشتك الرئيسية، حتى بدون إنترنت.</p><a href="#" id="install-btn">تثبيت التطبيق</a></div>
</nav>
<div class="content">`;
}
function footerAr() {
  return `<footer class="site-footer"><div class="f-grid">
<div class="f-brand"><a class="logo" href="/ar/">${LOGO}<span><b>Tappy</b>verse</span></a><p>ألعاب متصفح مجانية تبدأ فورًا. بدون تحميل وبدون تسجيل، على أي جهاز.</p></div>
<div class="f-col"><h4>الأكثر لعبًا</h4>${popular.slice(0, 7).map(g => `<a href="/ar/games/${g.slug}/">${esc(A(g).title)}</a>`).join('')}</div>
<div class="f-col"><h4>الأقسام</h4>${Object.keys(CATS).map(c => `<a href="${arCatUrl(c)}">ألعاب ${acat(c)}</a>`).join('')}</div>
<div class="f-col"><h4>${NAME}</h4><a href="/ar/">كل الألعاب</a><a href="/">English</a><a href="/about.html">من نحن</a><a href="/contact.html">اتصل بنا</a><a href="/privacy.html">سياسة الخصوصية</a></div>
</div><div class="f-bottom"><span>&copy; ${year} ${NAME}</span><a href="#top" class="totop">↑ للأعلى</a></div></footer>
</div></div>
<div class="scrim" id="scrim"></div>
</body>
</html>
`;
}
function cardAr(g0, rank) {
  const g = A(g0);
  return `<a class="card" style="--c:${g.acc}" href="/ar/games/${g.slug}/" data-cat="${g.cat}" data-slug="${g.slug}" data-title="${esc(g.title + ' ' + g0.title.toLowerCase() + ' ' + acat(g.cat) + ' ' + g.tagline)}">
<div class="thumb">${rank ? `<span class="rank">${rank}</span>` : ''}<img src="/assets/img/thumbs/${g.slug}.svg" alt="${esc(g.title)}" width="400" height="300" loading="lazy"><div class="play-ic"><span>${PLAY}</span></div><span class="pill best" data-best="${g.slug}" hidden></span></div>
<div class="meta"><h3>${esc(g.title)}</h3><p>${esc(g.tagline)}</p></div></a>`;
}
{
  const featA = A(feat);
  w('ar/index.html', head({
    lang: 'ar', alt: '/',
    title: `${NAME} — ألعاب أونلاين مجانية تلعبها فورًا من المتصفح`,
    desc: `العب ${games.length} لعبة مجانية على ${NAME}: كلمة اليوم، سوليتير، تفجير الفقاعات، سودوكو، مطابقة البلاط وترتيب الماء، وألعاب أركيد وأكشن تعمل فورًا على الموبايل والكمبيوتر. بدون تحميل وبدون تسجيل.`,
    url: SITE + '/ar/', image: SITE + '/assets/img/og/home.png',
    extra: `<script>window.TV_GAMES=${JSON.stringify(games.map(g => { const a = A(g); return { s: g.slug, t: a.title, g: a.tagline, c: acat(g.cat) }; }))}</script>\n`
  }) + headerAr('home', '/') + `
<main id="top">
<h1 class="sr-only">${NAME}: ألعاب أونلاين مجانية</h1>
<section class="spotlight" aria-label="لعبة مميزة">
  <a class="feature" id="gotd" href="/ar/games/${feat.slug}/" style="--c:${feat.acc}">
    <img class="f-bg" src="/assets/img/thumbs/${feat.slug}.svg" alt="" width="400" height="300"><img class="f-art" src="/assets/img/thumbs/${feat.slug}.svg" alt="" width="400" height="300">
    <div class="f-copy"><span class="kicker">لعبة اليوم</span><h2 id="gotd-title">${esc(featA.title)}</h2><p id="gotd-tag">${esc(featA.tagline)}</p>
    <div class="f-actions"><span class="btn">${PLAY} العب الآن</span><span class="pill" id="gotd-cat">${acat(feat.cat)}</span></div><span class="f-streak" id="gotd-streak" hidden></span></div>
  </a>
  <div class="trending"><h2>الأكثر رواجًا <span>هذا الأسبوع</span></h2>
  ${popular.slice(1, 5).map((g, i) => `<a class="tr-item" href="/ar/games/${g.slug}/"><b class="n">${i + 1}</b><img src="/assets/img/thumbs/${g.slug}.svg" alt="" width="84" height="63" loading="lazy"><div><strong>${esc(A(g).title)}</strong><span>${acat(g.cat)}</span></div><span class="go">${PLAY}</span></a>`).join('')}
  </div>
</section>
<nav class="cat-strip" aria-label="الأقسام">${Object.keys(CATS).map(c => `<a class="cat-chip" style="--c:${CATC[c]}" href="${arCatUrl(c)}">${ic(c)}<div><b>${acat(c)}</b><span>${catN(c)} ألعاب</span></div></a>`).join('')}</nav>
<section class="sec hidden" id="recent-sec"><div class="sec-head"><h2>تابع اللعب</h2></div><div class="row" id="recent-row"></div></section>
<section class="sec" id="popular"><div class="sec-head"><h2>الأكثر لعبًا الآن</h2><a href="#all">عرض الكل ←</a></div>
<div class="row big">${popular.map((g, i) => cardAr(g, i + 1)).join('\n')}</div></section>
<section class="sec" id="new"><div class="sec-head"><h2>ألعاب جديدة</h2><a href="#all">كل الألعاب ←</a></div>
<div class="row">${fresh.map(g => cardAr(g)).join('\n')}</div></section>
${adSlot('home-banner', 'ad-banner')}
${Object.keys(CATS).filter(c => catN(c) >= 2).map(c => `<section class="sec"><div class="sec-head"><h2>ألعاب ${acat(c)}</h2><a href="${arCatUrl(c)}">عرض الكل (${catN(c)}) ←</a></div>
<div class="row">${games.filter(g => g.cat === c).map(g => cardAr(g)).join('\n')}</div></section>`).join('\n')}
<section class="sec" id="all"><div class="sec-head all-head"><h2>كل الألعاب <span class="pill" id="count">${games.length} لعبة</span></h2>
<div class="chips" role="tablist" aria-label="تصفية حسب القسم">${cats.map((c, i) => `<button class="chip${i ? '' : ' on'}" data-cat="${c}" role="tab">${c === 'All' ? 'الكل' : acat(c)} <em>${catCount(c)}</em></button>`).join('')}</div></div>
<div class="grid" id="grid">${games.map(g => cardAr(g)).join('\n')}</div>
<div class="empty hidden" id="empty">لا توجد ألعاب بهذا الاسم. جرّب كلمة أخرى!</div></section>
<section class="about-strip">
  <div class="perk"><i>${ic('bolt')}</i><b>تبدأ بلمسة</b><p>بدون تحميل وبدون حسابات. كل لعبة تفتح في ثوانٍ على الموبايل أو التابلت أو الكمبيوتر.</p></div>
  <div class="perk"><i>${ic('trophy')}</i><b>اكسر رقمك القياسي</b><p>أعلى النتائج وسلسلة الأيام تُحفظ على جهازك، فارجع في أي وقت وحاول تتخطاها.</p></div>
  <div class="perk"><i>${ic('wifi')}</i><b>تعمل بدون إنترنت</b><p>ثبّت ${NAME} على شاشتك الرئيسية، والألعاب التي فتحتها تعمل حتى بدون اتصال.</p></div>
</section>
<section class="seo-text"><h2>ألعاب أونلاين مجانية تلعبها الآن</h2>
<p>${NAME} مجموعة متنامية من ألعاب HTML5 الأصلية: <a href="/ar/arcade-games/">ألعاب أركيد</a> سريعة مثل <a href="/ar/games/bubble-pop/">تفجير الفقاعات</a> و<a href="/ar/games/sky-hopper/">الطائر القافز</a>، و<a href="/ar/puzzle-games/">ألعاب ألغاز</a> مثل <a href="/ar/games/daily-word/">كلمة اليوم</a> و<a href="/ar/games/water-sort/">ترتيب الماء</a> و<a href="/ar/games/sudoku/">سودوكو</a>، و<a href="/ar/classic-games/">ألعاب كلاسيكية</a> مثل <a href="/ar/games/solitaire/">سوليتير</a> و<a href="/ar/games/four-in-a-row/">أربعة في صف</a>. كل الألعاب مجانية وتعمل على آيفون وأندرويد والكمبيوتر.</p></section>
</main>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footerAr());

  const faqAr = g => [
    [`هل ${g.title} مجانية؟`, `نعم. ${g.title} مجانية بالكامل على ${NAME}، وتعمل من المتصفح بدون تحميل أو حساب أو مشتريات داخل اللعبة.`],
    [`كيف ألعب ${g.title}؟`, g.controls.map(c => c.replace(' \u2014 ', ': ')).join('، ') + '.'],
    [`هل أقدر ألعب ${g.title} على الموبايل؟`, `نعم. تعمل على آيفون وأندرويد والتابلت والكمبيوتر. استخدم زر ملء الشاشة لأفضل تجربة على الشاشات الصغيرة.`],
    [`هل تُحفظ أعلى نتيجة لي؟`, `نعم. أعلى نتيجة تُحفظ تلقائيًا على جهازك، ولا يتم رفع أي بيانات ولا تحتاج تسجيل.`]
  ];
  games.forEach(g0 => {
    const g = A(g0);
    const related = games.filter(x => x.slug !== g.slug).sort((a, b) => (b.cat === g.cat) - (a.cat === g.cat)).slice(0, 4);
    const landscape = g.w > g.h, faq = faqAr(g);
    const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'ar', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) };
    w(`ar/games/${g.slug}/index.html`, head({
      lang: 'ar', alt: `/games/${g.slug}/`,
      title: `${g.title} (${g0.title}) — العب مجانًا أونلاين | ${NAME}`,
      desc: `العب ${g.title} مجانًا أونلاين. ${g.tagline} تعمل على الموبايل والكمبيوتر بدون تحميل.`,
      url: `${SITE}/ar/games/${g.slug}/`, image: `${SITE}/assets/img/og/${g.slug}.png`,
      extra: `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>\n`
    }) + headerAr(g.cat, `/games/${g.slug}/`) + `
<main id="top" style="--c:${g.acc}">
<div class="crumbs"><a href="/ar/">الرئيسية</a> \u2039 <a href="${arCatUrl(g.cat)}">ألعاب ${acat(g.cat)}</a> \u2039 ${esc(g.title)}</div>
<div class="game-layout">
  <div>
    <section id="stage">
      <img class="ambient" src="/assets/img/thumbs/${g.slug}.svg" alt="" width="400" height="300">
      <div class="stage-bar"><img class="sb-ic" src="/assets/img/thumbs/${g.slug}.svg" alt="" width="40" height="40"><div class="sb-t"><h1>${esc(g.title)}</h1><span>${acat(g.cat)}</span></div>
        <div class="hud"><div><span>النتيجة</span><b id="hud-score">0</b></div><div><span>الأعلى</span><b id="hud-best">0</b></div></div>
        <button class="ibtn" id="btn-mute" aria-label="كتم الصوت" type="button"></button><button class="ibtn" id="btn-fs" aria-label="ملء الشاشة" type="button"></button>
      </div>
      <div id="game-wrap"${landscape ? ' class="landscape"' : ''}><canvas id="game" width="${g.w}" height="${g.h}" aria-label="${esc(g.title)}"></canvas><div id="overlay"></div></div>
    </section>
    <div class="controls" aria-label="التحكم"><span class="c-h">التحكم</span>${g.controls.map(c => { const p = c.split(' \u2014 '); return `<span class="ctl"><span class="k">${esc(p[0])}</span>${p[1] ? `<span class="a">${esc(p[1])}</span>` : ''}</span>`; }).join('')}</div>
    ${adSlot('game-below', 'ad-banner')}
    <section class="info"><h2>عن ${esc(g.title)}</h2><p>${esc(g.desc)}</p>
      <h2>طريقة اللعب</h2><ul>${g.controls.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>
    <section class="info faq"><h2>أسئلة شائعة عن ${esc(g.title)}</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}</section>
  </div>
  <aside>
    ${adSlot('game-sidebar', 'ad-300')}
    <div class="side-box"><h2>ألعاب مشابهة</h2><div class="mini-list">${related.map(r => `
      <a class="mini" style="--c:${r.acc}" href="/ar/games/${r.slug}/"><img src="/assets/img/thumbs/${r.slug}.svg" alt="${esc(A(r).title)}" width="86" height="64" loading="lazy"><div><b>${esc(A(r).title)}</b><span>${acat(r.cat)}</span></div><i>\u25C0</i></a>`).join('')}
    </div></div>
  </aside>
</div>
<section class="sec"><div class="sec-head"><h2>العب بعدها</h2><a href="/ar/">كل الألعاب \u2190</a></div>
<div class="row">${games.filter(x => x.slug !== g.slug).map(x => cardAr(x)).join('\n')}</div></section>
</main>
<script>window.TV_TITLE=${JSON.stringify(g.title)};window.TV_HELP=${JSON.stringify(esc(g.tagline))};window.TV_NEXT=${JSON.stringify(related.map(r => ({ s: r.slug, t: A(r).title })))}</script>
<script src="/assets/js/engine.js?v=${BUILD}"></script>
<script src="/games/${g.slug}/game.js?v=${BUILD}"></script>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footerAr());
  });

  Object.keys(CATS).forEach(c => {
    const C = AR.cats[c], gs = games.filter(g => g.cat === c), others = games.filter(g => g.cat !== c);
    w(`ar/${CATS[c].slug}/index.html`, head({
      lang: 'ar', alt: catUrl(c),
      title: `${C.h1} أونلاين — بدون تحميل | ${NAME}`, desc: `${C.intro.split('. ')[0]}. ${gs.length} ألعاب مجانية.`,
      url: SITE + arCatUrl(c), image: `${SITE}/assets/img/og/home.png`
    }) + headerAr(c, catUrl(c)) + `
<main id="top">
<div class="crumbs"><a href="/ar/">الرئيسية</a> \u2039 ألعاب ${C.name}</div>
<section class="cat-hero" style="--c:${CATC[c]}"><div class="ct-art">${gs.slice(0, 3).map(g => `<img src="/assets/img/thumbs/${g.slug}.svg" alt="" width="400" height="300">`).join('')}</div><span class="kicker">${gs.length} ألعاب مجانية</span><h1>${C.h1}</h1><p>${C.intro}</p>
<div class="chips">${Object.keys(CATS).map(k => `<a class="chip${k === c ? ' on' : ''}" href="${arCatUrl(k)}">${acat(k)} <em>${catN(k)}</em></a>`).join('')}</div></section>
<div class="grid">${gs.map(g => cardAr(g)).join('\n')}</div>
${adSlot('category-banner', 'ad-banner')}
<section class="seo-text"><h2>عن ألعاب ${C.name}</h2>${gs.map(g => `<p><a href="/ar/games/${g.slug}/">${esc(A(g).title)}</a>: ${esc(A(g).desc)}</p>`).join('')}</section>
<section class="sec"><div class="sec-head"><h2>ألعاب أخرى</h2><a href="/ar/">كل الألعاب \u2190</a></div>
<div class="row">${others.map(g => cardAr(g)).join('\n')}</div></section>
</main>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
` + footerAr());
  });
}

/* ---------- meta files ---------- */
const urls = ['/', ...Object.keys(CATS).map(catUrl), ...games.map(g => `/games/${g.slug}/`), '/about.html', '/contact.html', '/privacy.html'];
urls.push('/ar/', ...Object.keys(CATS).map(arCatUrl), ...games.map(g => `/ar/games/${g.slug}/`));
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${updated}</lastmod><changefreq>${u === '/' || u === '/ar/' ? 'daily' : 'weekly'}</changefreq><priority>${u === '/' ? '1.0' : u === '/ar/' || u.includes('/games/') ? '0.9' : u.endsWith('-games/') ? '0.8' : '0.4'}</priority></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
w('manifest.webmanifest', JSON.stringify({
  name: `${NAME} — Free Online Games`, short_name: NAME, description: 'Tiny original browser games. Instant play, no downloads.',
  start_url: './', scope: './', display: 'standalone', background_color: '#0c0b14', theme_color: '#0c0b14',
  categories: ['games', 'entertainment'],
  icons: [
    { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    { src: 'assets/img/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }
  ],
  shortcuts: games.slice(0, 3).map(g => ({ name: g.title, short_name: g.title, url: `./games/${g.slug}/`, icons: [{ src: `assets/img/thumbs/${g.slug}.svg`, sizes: 'any', type: 'image/svg+xml' }] }))
}, null, 2));
w('ads.txt', CLIENT ? `google.com, ${CLIENT.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` : `# ads.txt for ${SITE.replace('https://', '')}\n# Set adsenseClient in tools/config.js and run node tools/build.js; this file is then written for you.\n`);
const CORE = ['./', './about.html', `./assets/css/site.css?v=${BUILD}`, `./assets/css/fonts.css?v=${BUILD}`, `./assets/js/site.js?v=${BUILD}`, `./assets/js/engine.js?v=${BUILD}`, './favicon.svg', './manifest.webmanifest', './assets/img/icon-192.png',
  ...Object.keys(CATS).map(c => `./${CATS[c].slug}/`), ...games.flatMap(g => [`./games/${g.slug}/`, `./games/${g.slug}/game.js?v=${BUILD}`, `./assets/img/thumbs/${g.slug}.svg`])];
fs.writeFileSync(path.join(ROOT, 'sw.js'), `/* Tappyverse offline cache. Generated by tools/build.js. */
const V = 'tv-${BUILD}';
const CORE = ${JSON.stringify(CORE)};
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => m); return m || net; }));
});
`);
w('.nojekyll', '');
console.log('Built', games.length, 'game pages,', Object.keys(CATS).length, 'category pages' + (CLIENT ? ', AdSense ON (' + CLIENT + ')' : ', AdSense off (set tools/config.js)') + (CFG.ga4 ? ', GA4 ON' : ''));
