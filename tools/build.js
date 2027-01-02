// Generates the static site from tools/catalog.js (+ catalog-ar.js). Output is committed; GitHub Pages needs no build step.
// Usage: node tools/build.js
const fs = require('fs'), path = require('path');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ROOT = path.join(__dirname, '..');
const CFG = require('./config.js');
const SITE = (CFG.siteUrl || 'https://tappyverse.me').replace(/\/$/, '');
const NAME = 'Tappyverse';
const EMAIL = 'youssefsherbiny199@gmail.com';
const games = require('./catalog.js');
const AR = require('./catalog-ar.js');
const GUIDES = require('./guides.js'), GUIDES_AR = require('./guides-ar.js'), CAT_GUIDE = require('./cat-guides.js');
const ARTICLES = require('./articles.js');
const CLIENT = (CFG.adsenseClient || '').trim();
const BUILD = Date.now().toString(36);
const year = new Date().getFullYear(), updated = new Date().toISOString().slice(0, 10);

const CATS = {
  Cards: { slug: 'card-games', h1: 'Free Card Games', title: 'Free Card Games Online: Solitaire, Spider, FreeCell', intro: 'The best-loved solo card games, free in your browser: Klondike Solitaire, Spider Solitaire and FreeCell. Smooth drag and drop, unlimited undo, hints and automatic saving on phone, tablet and PC.' },
  Puzzle: { slug: 'puzzle-games', h1: 'Free Puzzle Games', title: 'Free Puzzle Games Online: Sudoku, Mahjong, Block Puzzle', intro: 'Puzzles that keep your mind sharp: Sudoku in four levels with a daily puzzle, Mahjong Solitaire, Block Puzzle and the Daily Word. No download, no sign-up.' },
  Board: { slug: 'board-games', h1: 'Free Board Games', title: 'Free Board Games Online: Chess vs Computer', intro: 'Classic board games against the computer, right in your browser. Play chess at five levels, from a friendly beginner to a master that thinks several moves ahead.' }
};
const catUrl = (c, ar) => `${ar ? '/ar' : ''}/${CATS[c].slug}/`;
const catN = c => games.filter(g => g.cat === c).length;
const gm = s => games.find(g => g.slug === s);
const A = g => Object.assign({}, g, AR.games[g.slug]);
const acat = c => AR.cats[c].name;

// Auto ads only. In-game ad breaks (H5 Games Ads) need a separate approval after AdSense approves the site.
const ADS_HEAD = CLIENT ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}" crossorigin="anonymous"></script>
` : '';
// Consent Mode v2: in the EEA, UK and Switzerland nothing is stored until the visitor answers Google's consent message.
const CONSENT_REGIONS = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'];
const CONSENT_HEAD = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:${JSON.stringify(CONSENT_REGIONS)}});gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});</script>
`;
// AdSense does not allow ads on pages without real content, so these pages load no ad code.
const NO_ADS = /\/(404|contact|privacy|terms)\.html$/;
const GA_HEAD = CFG.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${CFG.ga4}"></script>
<script>gtag('js',new Date());gtag('config','${CFG.ga4}');</script>
` : '';
function adSlot(name, cls) {
  const id = (CFG.adSlots || {})[name];
  const ins = CLIENT && id ? `<ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${id}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script>` : '';
  return ins ? `<div class="ad-slot ${cls}" data-ad-slot="${name}"><span>Advertisement</span>${ins}</div>` : '';
}
// Root-relative links become relative, so the site works on a domain, a sub-path or from disk.
const rel = (p, s) => { if (!p.endsWith('.html')) return s; const pre = '../'.repeat(p.split('/').length - 1); return s.replace(/(href|src|action)="\/(?!\/)/g, `$1="${pre}`).replace(/(href|action)=""/g, `$1="${pre || './'}"`); };
const w = (p, s) => { s = rel(p, s); fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };

const LOGO = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f6bff"/><stop offset="1" stop-color="#2a3fe0"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="16" fill="url(#lg)"/><path d="M26 19v26a2 2 0 0 0 3 1.7l20-13a2 2 0 0 0 0-3.4l-20-13A2 2 0 0 0 26 19z" fill="#fff"/><circle cx="48" cy="48" r="7" fill="#ff7a45"/></svg>`;
w('favicon.svg', LOGO.replace(' aria-hidden="true"', ''));
const art = require('./art.js');
games.forEach(g => w(`assets/img/thumbs/${g.slug}.svg`, art[g.slug]()));

const ICON = {
  Cards: '<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/><path d="M9 11.5c-1.2-1.4-3 0-2 1.3L9 15l2-2.2c1-1.3-.8-2.7-2-1.3z"/>',
  Puzzle: '<path d="M9 3h3a2 2 0 1 1 4 0h3v5a2 2 0 1 0 0 4v7h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 0 0-4V3z"/>',
  Board: '<path d="M9 20h6M10 17h4l1-6h-6zM12 11V7M10 5h4M12 3v4"/>',
  daily: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  article: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>', shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------- shared page parts ---------- */
const hreflang = alt => alt ? `<link rel="alternate" hreflang="en" href="${SITE}${alt}">\n<link rel="alternate" hreflang="ar" href="${SITE}/ar${alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE}${alt}">\n` : '';
// Titles over 60 characters get cut off in search results: drop the least useful part first.
const fitTitle = t => [t, t.replace(', No Download', ''), t.replace(', No Download', '').replace(` | ${NAME}`, '')].find(x => x.length <= 60) || t.replace(` | ${NAME}`, '');
const fitDesc = d => {
  d = String(d || '').replace(/\s+/g, ' ').trim();
  if (d.length <= 158) return d;
  const cut = d.slice(0, 155), dot = cut.lastIndexOf('.');
  return dot >= 95 ? cut.slice(0, dot + 1) : cut.replace(/\s\S*$/, '') + '…';
};
function head({ title, desc, url, image, extra = '', kind = '', lang = 'en', alt = '', game = false, robots = '' }) {
  title = fitTitle(title);
  desc = fitDesc(desc);
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${robots ? `<meta name="robots" content="${robots}">\n` : ''}<meta name="theme-color" content="#f6f7fb">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_US'}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800${lang === 'ar' ? '&family=IBM+Plex+Sans+Arabic:wght@500;600;700' : ''}&display=swap" rel="stylesheet">
${hreflang(alt)}<link rel="stylesheet" href="/assets/css/site.css?v=${BUILD}">
${game ? `<link rel="stylesheet" href="/assets/css/game.css?v=${BUILD}">\n` : ''}${kind === 'embed' ? '' : CONSENT_HEAD + (NO_ADS.test(url) ? '' : ADS_HEAD) + GA_HEAD}${extra}</head>
<body${kind ? ` class="${kind}"` : ''}>
`;
}
const L = ar => ar ? {
  home: '/ar/', cats: 'الأقسام', daily: 'تحديات اليوم', all: 'كل الألعاب', lang: 'English', play: 'العب الآن', menu: 'القائمة', free: 'مجانًا · بدون تحميل',
  about: 'من نحن', contact: 'اتصل بنا', privacy: 'الخصوصية', foot: 'ألعاب كلاسيكية مصممة بعناية، مجانية في متصفحك. بدون تحميل وبدون تسجيل.', more: 'ألعاب أخرى', top: '↑ للأعلى'
} : {
  home: '/', cats: 'Categories', daily: 'Daily challenges', all: 'All games', lang: 'العربية', play: 'Play now', menu: 'Menu', free: 'Free · No download',
  about: 'About', contact: 'Contact', privacy: 'Privacy', foot: 'Classic games, beautifully made and free in your browser. No downloads, no sign-ups.', more: 'More games', top: '↑ Back to top'
};
const cname = (c, ar) => ar ? acat(c) : ({ Cards: 'Card games', Puzzle: 'Puzzles', Board: 'Board games' })[c];
function header(active, ar, alt = '/') {
  const t = L(ar);
  return `<header class="top"><div class="wrap top-in">
<a class="logo" href="${t.home}" aria-label="${NAME} home">${LOGO}<span>Tappyverse</span></a>
<nav class="nav" id="nav" aria-label="Main">
${Object.keys(CATS).map(c => `<a href="${catUrl(c, ar)}"${active === c ? ' aria-current="page"' : ''}>${ic(c)}${cname(c, ar)}</a>`).join('')}
<a href="${t.home}#daily">${ic('daily')}${ar ? 'اليومي' : 'Daily'}</a>
<a href="${ar ? '/ar' : ''}/articles/"${active === 'articles' ? ' aria-current="page"' : ''}>${ic('article')}${ar ? 'مقالات' : 'Articles'}</a>
</nav>
<a class="lang" href="${ar ? alt : '/ar' + alt}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}" aria-label="${t.lang}">${ic('globe')}<span>${t.lang}</span></a>
<button type="button" class="menu" id="menu" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}">${ic('menu')}</button>
</div></header>
`;
}
function footer(ar) {
  const t = L(ar), g = ar ? '/ar' : '';
  return `<footer class="foot"><div class="wrap foot-grid">
<div><a class="logo" href="${t.home}">${LOGO}<span>Tappyverse</span></a><p>${t.foot}</p></div>
${Object.keys(CATS).map(c => `<div><h2 class="fh">${cname(c, ar)}</h2>${games.filter(x => x.cat === c).map(x => `<a href="${g}/games/${x.slug}/">${esc(ar ? A(x).title : x.title)}</a>`).join('')}</div>`).join('')}
<div><h2 class="fh">${NAME}</h2><a href="${g}/articles/">${ar ? 'المقالات' : 'Articles'}</a><a href="/about.html">${t.about}</a><a href="/contact.html">${t.contact}</a><a href="/privacy.html">${t.privacy}</a><a href="/terms.html">${ar ? 'الشروط' : 'Terms'}</a><a href="${ar ? '/' : '/ar/'}">${t.lang}</a></div>
<div><h2 class="fh">${ar ? 'من مواقعنا الأخرى' : 'From our other sites'}</h2><a href="https://bottomlinecalc.com${g}/">${ar ? 'Bottom Line: حاسبات المال والزكاة' : 'Bottom Line: money and tax calculators'}</a><a href="https://deskwebtools.com${g}/">${ar ? 'DeskWebTools: أدوات مجانية أونلاين' : 'DeskWebTools: free online tools'}</a></div>
</div><div class="wrap foot-bot"><span>&copy; ${year} ${NAME}</span><a href="#top">${t.top}</a></div></footer>
<script src="/assets/js/site.js?v=${BUILD}" defer></script>
</body>
</html>
`;
}
function card(g, ar, big) {
  const a = ar ? A(g) : g, pre = ar ? '/ar' : '';
  return `<a class="gcard${big ? ' big' : ''}" href="${pre}/games/${g.slug}/" style="--c:${g.acc}" data-slug="${g.slug}">
<div class="gthumb"><img src="/assets/img/thumbs/${g.slug}.svg?v=${BUILD}" alt="${esc(a.title)}" width="400" height="300" loading="lazy">${g.badge && !ar ? `<span class="badge">${g.badge}</span>` : ''}<span class="gplay">${ic('play')}</span></div>
<div class="gmeta"><h3>${esc(a.title)}</h3><p>${esc(a.tagline)}</p><span class="gcat">${cname(g.cat, ar)}</span></div></a>`;
}
const order = ['solitaire', 'mahjong', 'sudoku', 'poker-grid', 'spider-solitaire', 'chess', 'number-crunch', 'paint-spill', 'hidden-pixels', 'pipe-turn', 'star-grid', 'glow-grid', 'tile-shift', 'tube-sort', 'sun-moon', 'block-puzzle', 'freecell', 'daily-word'].map(gm).filter(Boolean).concat(games.filter(g => !['solitaire', 'mahjong', 'sudoku', 'poker-grid', 'spider-solitaire', 'chess', 'number-crunch', 'paint-spill', 'hidden-pixels', 'pipe-turn', 'star-grid', 'glow-grid', 'tile-shift', 'tube-sort', 'sun-moon', 'block-puzzle', 'freecell', 'daily-word'].includes(g.slug)));

/* ---------- article links, used on the homepage, game pages and guides ---------- */
const artUrl = (a, ar) => `${ar ? '/ar' : ''}/articles/${a.slug}/`;
const articleCard = (a, ar) => { const x = a[ar ? 'ar' : 'en']; return `<a class="cat" href="${artUrl(a, ar)}"><b>${esc(x.h1)}</b><span>${esc(x.short)}</span></a>`; };
const articleLinks = (slug, ar) => ARTICLES.filter(a => a.game === slug).map(a => `<p class="guide-link"><a href="${artUrl(a, ar)}">${esc(a[ar ? 'ar' : 'en'].h1)} ${ar ? '←' : '→'}</a></p>\n`).join('');

/* ---------- homepage (en + ar) ---------- */
function homePage(ar) {
  const pre = ar ? '/ar' : '', t = L(ar), T = x => ar ? A(x).title : x.title;
  const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE + pre + '/', inLanguage: ar ? 'ar' : 'en' };
  const hero = ar ? { k: 'ألعاب كلاسيكية · مجانية', h: 'ألعابك المفضلة،<br>مصنوعة بإتقان.', p: 'سوليتير، ماهجونغ، سودوكو، الشطرنج وغيرها. تعمل فورًا على أي جهاز، وتحفظ تقدّمك تلقائيًا.' }
    : { k: 'Classic games · Free forever', h: 'The games you love,<br>beautifully made.', p: 'Solitaire, Mahjong, Sudoku, Chess and more. They start instantly on any device and remember where you left off.' };
  const sol = gm('solitaire'), mj = gm('mahjong');
  return head({
    lang: ar ? 'ar' : 'en', alt: '/',
    title: ar ? `${NAME} — سوليتير، ماهجونغ، سودوكو وشطرنج مجانًا أونلاين` : `${NAME} — Free Solitaire, Mahjong, Sudoku & Chess`,
    desc: ar ? 'العب سوليتير، سوليتير العنكبوت، فري سيل، ماهجونغ، سودوكو، الشطرنج ضد الكمبيوتر وكلمة اليوم مجانًا في المتصفح. بدون تحميل وبدون تسجيل.' : 'Play Solitaire, Spider Solitaire, FreeCell, Mahjong, Sudoku, Chess vs computer, Block Puzzle and a Daily Word game free in your browser. No download, no sign-up, works on phone and PC.',
    url: SITE + pre + '/', image: SITE + '/assets/img/og/home.png',
    extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n<script>window.TV_GAMES=${JSON.stringify(games.map(g => ({ s: g.slug, t: T(g), c: g.acc })))}</script>\n`
  }) + header('home', ar) + `<main id="top">
<section class="hero"><div class="wrap hero-in">
<div class="hero-copy"><span class="kicker">${hero.k}</span><h1>${hero.h}</h1><p>${hero.p}</p>
<div class="hero-cta"><a class="btn primary" href="${pre}/games/solitaire/">${ic('play')} ${ar ? 'العب سوليتير' : 'Play Solitaire'}</a><a class="btn" href="#daily">${ic('daily')} ${ar ? 'تحديات اليوم' : "Today's puzzles"}</a></div>
<ul class="hero-pts"><li>${ic('bolt')}${ar ? 'تبدأ فورًا' : 'Instant play'}</li><li>${ic('save')}${ar ? 'حفظ تلقائي' : 'Auto-save'}</li><li>${ic('shield')}${ar ? 'بدون حساب' : 'No account'}</li></ul></div>
<div class="hero-art"><a href="${pre}/games/${mj.slug}/" class="ha ha1" aria-label="${esc(ar ? A(mj).title : mj.title)}"><img src="/assets/img/thumbs/${mj.slug}.svg?v=${BUILD}" alt="" width="400" height="300"></a><a href="${pre}/games/${sol.slug}/" class="ha ha2" aria-label="${esc(ar ? A(sol).title : sol.title)}"><img src="/assets/img/thumbs/${sol.slug}.svg?v=${BUILD}" alt="" width="400" height="300"></a><a href="${pre}/games/chess/" class="ha ha3" aria-label="${esc(ar ? A(gm('chess')).title : 'Chess')}"><img src="/assets/img/thumbs/chess.svg?v=${BUILD}" alt="" width="400" height="300"></a></div>
</div></section>
<div class="wrap">
<section class="sec" id="recent" hidden><div class="sec-h"><h2>${ar ? 'تابع اللعب' : 'Continue playing'}</h2></div><div class="recent" id="recent-row"></div></section>
<section class="sec"><div class="sec-h"><h2>${ar ? 'الأكثر لعبًا' : 'Popular games'}</h2></div>
<div class="grid feat">${order.slice(0, 2).map(g => card(g, ar, true)).join('')}</div>
<div class="grid">${order.slice(2).map(g => card(g, ar)).join('')}</div></section>
${adSlot('home-banner', 'ad-wide')}
<section class="sec" id="daily"><div class="sec-h"><h2>${ar ? 'ألغاز اليوم' : 'Today’s daily puzzles'}</h2><p>${ar ? 'لغز جديد كل يوم، نفسه لكل اللاعبين.' : 'A new puzzle every day, the same for everyone.'}</p></div>
<div class="daily">
<a class="dcard" href="${pre}/games/daily-word/" style="--c:#16a36a"><img src="/assets/img/thumbs/daily-word.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20799" data-dday>${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('daily-word')))}</h3><p>${ar ? 'ست محاولات لكلمة واحدة.' : 'Six tries. One word.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/sudoku/#daily" style="--c:#3355ff"><img src="/assets/img/thumbs/sudoku.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker">${ar ? 'اليوم' : 'Today'}</span><h3>${ar ? 'سودوكو اليوم' : 'Daily Sudoku'}</h3><p>${ar ? 'لغز جديد كل صباح.' : 'A fresh grid every morning.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/poker-grid/" style="--c:#1d4ed8"><img src="/assets/img/thumbs/poker-grid.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20799">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('poker-grid')))}</h3><p>${ar ? '12 تبديلًا. أعلى نتيجة ممكنة.' : '12 swaps. Make every hand count.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/number-crunch/" style="--c:#ea580c"><img src="/assets/img/thumbs/number-crunch.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20799">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('number-crunch')))}</h3><p>${ar ? 'خمس جولات ضد الساعة.' : 'Five rounds against the clock.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/paint-spill/" style="--c:#7c3aed"><img src="/assets/img/thumbs/paint-spill.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('paint-spill')))}</h3><p>${ar ? 'لوّن اللوحة كلها. تغلّب على المعدل.' : 'Fill the board. Beat par.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/hidden-pixels/" style="--c:#0f766e"><img src="/assets/img/thumbs/hidden-pixels.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('hidden-pixels')))}</h3><p>${ar ? 'اكشف الصورة المخفية بأدلة الأرقام.' : 'Reveal the hidden picture from the number clues.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/pipe-turn/" style="--c:#0369a1"><img src="/assets/img/thumbs/pipe-turn.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('pipe-turn')))}</h3><p>${ar ? 'أدر الأنابيب حتى يصل الماء إلى كل مربع.' : 'Turn the pipes until water reaches every tile.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/star-grid/" style="--c:#b45309"><img src="/assets/img/thumbs/star-grid.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('star-grid')))}</h3><p>${ar ? 'نجمة في كل صف وعمود ومنطقة.' : 'One star in every row, column and region.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/glow-grid/" style="--c:#4338ca"><img src="/assets/img/thumbs/glow-grid.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('glow-grid')))}</h3><p>${ar ? 'أضئ كل المربعات بأقل عدد من الضغطات.' : 'Light up every tile in as few taps as you can.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/tile-shift/" style="--c:#0f766e"><img src="/assets/img/thumbs/tile-shift.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('tile-shift')))}</h3><p>${ar ? 'رتّب الأرقام من 1 إلى 8 بأقل عدد من الحركات.' : 'Slide the numbers into order in the fewest moves.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/tube-sort/" style="--c:#7c3aed"><img src="/assets/img/thumbs/tube-sort.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('tube-sort')))}</h3><p>${ar ? 'رتّب الألوان في الأنابيب بأقل عدد من الحركات.' : 'Sort the coloured balls into tubes in the fewest pours.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
<a class="dcard" href="${pre}/games/sun-moon/" style="--c:#d97706"><img src="/assets/img/thumbs/sun-moon.svg?v=${BUILD}" alt="" width="400" height="300" loading="lazy"><div><span class="kicker" data-off="20801">${ar ? 'اليوم' : 'Today'}</span><h3>${esc(T(gm('sun-moon')))}</h3><p>${ar ? 'املأ الشبكة بالشموس والأقمار بالمنطق وحده.' : 'Fill the grid with suns and moons using logic alone.'}</p><span class="btn sm">${ar ? 'العب' : 'Play'}</span></div></a>
</div></section>
<section class="sec"><div class="sec-h"><h2>${ar ? 'اختبارات ومقالات' : 'Tests and articles'}</h2><p><a href="${pre}/articles/">${ar ? 'كل المقالات ←' : 'All articles →'}</a></p></div><div class="cats">${ARTICLES.slice(0, 3).map(a => articleCard(a, ar)).join('')}</div></section>
<section class="sec"><div class="sec-h"><h2>${t.cats}</h2></div><div class="cats">${Object.keys(CATS).map(c => `<a class="cat" href="${catUrl(c, ar)}"><span class="cat-ic">${ic(c)}</span><b>${cname(c, ar)}</b><span>${games.filter(g => g.cat === c).map(T).join(' · ')}</span></a>`).join('')}</div></section>
<section class="seo">${ar ? `<h2>ألعاب كلاسيكية مجانية أونلاين</h2><p>${NAME} يجمع أشهر الألعاب الكلاسيكية في نسخ حديثة ونظيفة: <a href="/ar/games/solitaire/">سوليتير</a>، <a href="/ar/games/spider-solitaire/">سوليتير العنكبوت</a>، <a href="/ar/games/freecell/">فري سيل</a>، <a href="/ar/games/mahjong/">ماهجونغ</a>، <a href="/ar/games/sudoku/">سودوكو</a>، <a href="/ar/games/block-puzzle/">لعبة البلوكات</a>، <a href="/ar/games/daily-word/">كلمة اليوم</a> و<a href="/ar/games/chess/">الشطرنج</a>. كلها مجانية وتعمل على الموبايل والكمبيوتر.</p>`
  : `<h2>Free classic games, made properly</h2><p>${NAME} brings the world's favorite casual games together in clean, modern versions: <a href="/games/solitaire/">Klondike Solitaire</a>, <a href="/games/spider-solitaire/">Spider Solitaire</a> and <a href="/games/freecell/">FreeCell</a> for card players, <a href="/games/mahjong/">Mahjong Solitaire</a>, <a href="/games/sudoku/">Sudoku</a> and <a href="/games/block-puzzle/">Block Puzzle</a> for puzzle fans, a <a href="/games/daily-word/">Daily Word</a> game, and <a href="/games/chess/">Chess against the computer</a>. Every game has undo, hints, statistics and automatic saving.</p><h2>Play anywhere, no download</h2><p>All games run in the browser on iPhone, Android, tablets, Chromebooks and computers, and work offline once opened. There are no accounts and nothing to install. Your progress and statistics stay on your device.</p>`}</section>
</div></main>
` + footer(ar);
}
w('index.html', homePage(false));
w('ar/index.html', homePage(true));

/* ---------- game pages ---------- */
function faqs(g, ar) {
  if (ar && AR.games[g.slug] && AR.games[g.slug].faq) return AR.games[g.slug].faq;
  if (ar) return [[`هل ${g.title} مجانية؟`, `نعم. ${g.title} مجانية بالكامل على ${NAME} وتعمل من المتصفح بدون تحميل أو حساب.`], [`هل أقدر ألعب ${g.title} على الموبايل؟`, 'نعم. تعمل على آيفون وأندرويد والتابلت والكمبيوتر.'], ['هل تُحفظ لعبتي؟', 'نعم. تُحفظ اللعبة والإحصاءات تلقائيًا على جهازك، فتكمل من حيث توقفت.']];
  // Only each game's own questions: the generic free/phone/saved answers were the same on every page.
  return g.faq;
}
function scripts(g) { return `<script src="/assets/js/play.js?v=${BUILD}"></script>\n${(g.libs || []).map(l => `<script src="/assets/js/${l}.js?v=${BUILD}"></script>\n`).join('')}<script src="/games/${g.slug}/game.js?v=${BUILD}"></script>\n`; }
function gamePage(g0, ar) {
  const g = ar ? A(g0) : g0, pre = ar ? '/ar' : '', url = `${SITE}${pre}/games/${g.slug}/`;
  const dailies = order.filter(x => x.slug !== g.slug && /daily/i.test(x.badge || ''));
  const related = order.filter(x => x.slug !== g.slug).sort((a, b) => (b.cat === g.cat) - (a.cat === g.cat)).slice(0, 4);
  const faq = faqs(g, ar);
  const lds = [
    { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, description: g.desc, url, genre: g0.cat, gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any', inLanguage: ar ? 'ar' : 'en', image: `${SITE}/assets/img/og/${g.slug}.png`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: NAME } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: ar ? 'الرئيسية' : 'Home', item: SITE + pre + '/' }, { '@type': 'ListItem', position: 2, name: cname(g0.cat, ar), item: SITE + catUrl(g0.cat, ar) }, { '@type': 'ListItem', position: 3, name: g.title, item: url }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }
  ];
  const title = ar ? `${g.title} — العب مجانًا أونلاين | ${NAME}` : `${g0.long || g.title} — Play Free Online, No Download | ${NAME}`;
  const desc = ar ? `العب ${g.title} مجانًا. ${g.tagline} تعمل على الموبايل والكمبيوتر بدون تحميل.` : `Play ${g0.long || g.title} free online. ${g.tagline} Undo, hints and auto-save. Works on mobile and desktop.`;
  return head({ lang: ar ? 'ar' : 'en', alt: `/games/${g.slug}/`, title, desc, url, image: `${SITE}/assets/img/og/${g.slug}.png`, game: true, kind: 'gpage',
    extra: lds.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>\n`).join('') }) + header(g0.cat, ar, `/games/${g.slug}/`) + `<main id="top">
<section id="play" class="play" style="--c:${g.acc}"><div id="game-root"></div></section>
<div class="wrap">
<div class="g-head"><nav class="crumbs"><a href="${pre}/">${ar ? 'الرئيسية' : 'Home'}</a><span>›</span><a href="${catUrl(g0.cat, ar)}">${cname(g0.cat, ar)}</a></nav>
<h1>${esc(g.title)}</h1><p class="lede">${esc(g.tagline)}</p></div>
${adSlot('game-below', 'ad-wide')}
<div class="g-body">
<article class="g-text">
<h2>${ar ? 'عن اللعبة' : `About ${esc(g0.long || g.title)}`}</h2><p>${esc(g.desc)}</p>
<h2>${ar ? 'طريقة اللعب' : `How to play ${esc(g.title)}`}</h2><ol class="steps">${g.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
<h2>${ar ? 'نصائح' : 'Tips to win more'}</h2><ul class="tips">${g.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
${GUIDES[g.slug] ? `<p class="guide-link"><a href="${pre}/games/${g.slug}/guide/">${ar ? `الدليل الكامل: قواعد ${esc(g.title)} واستراتيجية الفوز` : `Full guide: ${esc(g0.long || g.title)} rules and strategy`} →</a></p>\n` : ''}${articleLinks(g.slug, ar)}<h2>${ar ? 'أسئلة شائعة' : 'Frequently asked questions'}</h2><div class="faq">${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}</div>
</article>
<aside class="g-side"><h2>${ar ? 'ألعاب مشابهة' : 'You may also like'}</h2>${related.map(r => { const a = ar ? A(r) : r; return `<a class="mini" href="${pre}/games/${r.slug}/"><img src="/assets/img/thumbs/${r.slug}.svg?v=${BUILD}" alt="" width="96" height="72" loading="lazy"><div><b>${esc(a.title)}</b><span>${esc(a.tagline)}</span></div></a>`; }).join('')}${dailies.length ? `<h2>${ar ? 'ألغاز يومية أخرى' : 'More daily puzzles'}</h2>${dailies.map(r => { const a = ar ? A(r) : r; return `<a class="mini" href="${pre}/games/${r.slug}/${r.slug === 'sudoku' ? '#daily' : ''}"><img src="/assets/img/thumbs/${r.slug}.svg?v=${BUILD}" alt="" width="96" height="72" loading="lazy"><div><b>${esc(a.title)}</b><span>${esc(a.tagline)}</span></div></a>`; }).join('')}` : ''}${adSlot('game-sidebar', 'ad-side')}</aside>
</div>
<section class="sec"><div class="sec-h"><h2>${L(ar).more}</h2></div><div class="grid">${order.filter(x => x.slug !== g.slug && !related.includes(x)).sort((a, b) => (b.cat === g.cat) - (a.cat === g.cat)).slice(0, 6).map(x => card(x, ar)).join('')}</div></section>
</div></main>
${scripts(g0)}` + footer(ar);
}
games.forEach(g => {
  w(`games/${g.slug}/index.html`, gamePage(g, false));
  w(`ar/games/${g.slug}/index.html`, gamePage(g, true));
  // Embeddable player for other sites (no ads: they only pay on our own pages). Links point back here.
  w(`games/${g.slug}/embed.html`, head({ title: `${g.title} — ${NAME}`, desc: `Play ${g.title} free. ${g.tagline}`, url: `${SITE}/games/${g.slug}/`, image: `${SITE}/assets/img/og/${g.slug}.png`, kind: 'embed', game: true, robots: 'noindex, follow' }) +
    `<a class="embed-link" href="${SITE}/games/${g.slug}/" target="_blank" rel="noopener">${LOGO}<span>${esc(g.title)} · ${SITE.replace(/^https?:\/\//, '')}</span></a>\n<section id="play" class="play embed-play"><div id="game-root"></div></section>\n${scripts(g)}</body>\n</html>\n`);
});

/* ---------- how-to-play guides: /games/<slug>/guide/ ---------- */
function guideTitle(name, ar) {
  const opts = ar ? [`كيف تلعب ${name}: القواعد والاستراتيجية | ${NAME}`, `كيف تلعب ${name} | ${NAME}`]
    : [`How to Play ${name}: Rules & Strategy | ${NAME}`, `How to Play ${name}: Rules & Tips | ${NAME}`, `${name} Rules & Strategy | ${NAME}`, `How to Play ${name}`];
  return opts.find(t => t.length <= 60) || opts[opts.length - 1];
}
function guidePage(g0, ar) {
  const G = (ar ? GUIDES_AR : GUIDES)[g0.slug], g = ar ? A(g0) : g0, pre = ar ? '/ar' : '', url = `${SITE}${pre}/games/${g0.slug}/guide/`;
  const title = guideTitle(G.name, ar);
  const desc = (ar ? `دليل ${G.name}: ` : `${G.name} guide: `) + G.intro.replace(/\s+/g, ' ').slice(0, 130).replace(/\s\S*$/, '') + '…';
  const list = (tag, items) => `<${tag} class="${tag === 'ol' ? 'steps' : 'tips'}">${items.map(x => `<li>${esc(x)}</li>`).join('')}</${tag}>`;
  const body = G.sections.map(x => `<h2>${esc(x.h)}</h2>${(x.p || []).map(p => `<p>${esc(p)}</p>`).join('')}${x.ol ? list('ol', x.ol) : ''}${x.ul ? list('ul', x.ul) : ''}`).join('\n');
  const others = order.filter(x => x.slug !== g0.slug && GUIDES[x.slug]);
  const lds = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: title.replace(` | ${NAME}`, ''), description: desc, inLanguage: ar ? 'ar' : 'en', url, image: `${SITE}/assets/img/og/${g0.slug}.png`, dateModified: updated, author: { '@type': 'Organization', name: NAME }, publisher: { '@type': 'Organization', name: NAME, logo: { '@type': 'ImageObject', url: `${SITE}/assets/img/icon-512.png` } }, about: { '@type': 'VideoGame', name: g.title, url: `${SITE}${pre}/games/${g0.slug}/` } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: ar ? 'الرئيسية' : 'Home', item: SITE + pre + '/' }, { '@type': 'ListItem', position: 2, name: g.title, item: `${SITE}${pre}/games/${g0.slug}/` }, { '@type': 'ListItem', position: 3, name: ar ? 'الدليل' : 'Guide', item: url }] }
  ];
  return head({ lang: ar ? 'ar' : 'en', alt: `/games/${g0.slug}/guide/`, title, desc, url, image: `${SITE}/assets/img/og/${g0.slug}.png`,
    extra: lds.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>\n`).join('') }) + header(g0.cat, ar, `/games/${g0.slug}/guide/`) + `<main id="top"><div class="wrap">
<div class="g-head"><nav class="crumbs"><a href="${pre}/">${ar ? 'الرئيسية' : 'Home'}</a><span>›</span><a href="${pre}/games/${g0.slug}/">${esc(g.title)}</a></nav>
<h1>${ar ? `كيف تلعب ${esc(G.name)}` : `How to play ${esc(G.name)}`}</h1><p class="lede">${esc(G.intro)}</p>
<p><a class="btn primary" href="${pre}/games/${g0.slug}/" style="background:${g0.acc};border-color:${g0.acc}">${ic('play')} ${ar ? `العب ${esc(g.title)} الآن` : `Play ${esc(g.title)} now`}</a></p></div>
${adSlot('guide-top', 'ad-wide')}
<div class="g-body">
<article class="g-text">
${body}
${articleLinks(g0.slug, ar)}<p class="guide-link"><a href="${pre}/games/${g0.slug}/">${ar ? `العب ${esc(g.title)} مجانًا ←` : `Play ${esc(g.title)} free →`}</a></p>
</article>
<aside class="g-side"><h2>${ar ? 'أدلة أخرى' : 'More guides'}</h2>${others.slice(0, 6).map(r => { const a = ar ? A(r) : r; return `<a class="mini" href="${pre}/games/${r.slug}/guide/"><img src="/assets/img/thumbs/${r.slug}.svg?v=${BUILD}" alt="" width="96" height="72" loading="lazy"><div><b>${esc((ar ? GUIDES_AR : GUIDES)[r.slug].name)}</b><span>${ar ? 'القواعد والاستراتيجية' : 'Rules and strategy'}</span></div></a>`; }).join('')}${adSlot('game-sidebar', 'ad-side')}</aside>
</div>
</div></main>
` + footer(ar);
}
games.filter(g => GUIDES[g.slug] && GUIDES_AR[g.slug]).forEach(g => {
  w(`games/${g.slug}/guide/index.html`, guidePage(g, false));
  w(`ar/games/${g.slug}/guide/index.html`, guidePage(g, true));
});

/* ---------- articles: /articles/ and /articles/<slug>/ ---------- */
function articlePage(a, ar) {
  const x = a[ar ? 'ar' : 'en'], g0 = gm(a.game), g = ar ? A(g0) : g0, pre = ar ? '/ar' : '', url = SITE + artUrl(a, ar), img = `${SITE}/assets/img/og/${a.game}.png`;
  const when = new Date(a.date + 'T12:00:00Z').toLocaleDateString(ar ? 'ar-EG-u-nu-latn' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const lds = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: x.h1, description: x.desc, inLanguage: ar ? 'ar' : 'en', url, mainEntityOfPage: url, image: img, datePublished: a.date, dateModified: a.updated || a.date, author: { '@type': 'Organization', name: NAME, url: SITE + '/about.html' }, publisher: { '@type': 'Organization', name: NAME, logo: { '@type': 'ImageObject', url: `${SITE}/assets/img/icon-512.png` } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: ar ? 'الرئيسية' : 'Home', item: SITE + pre + '/' }, { '@type': 'ListItem', position: 2, name: ar ? 'المقالات' : 'Articles', item: `${SITE}${pre}/articles/` }, { '@type': 'ListItem', position: 3, name: x.h1, item: url }] }
  ];
  const more = ARTICLES.filter(o => o !== a).slice(0, 5);
  return head({ lang: ar ? 'ar' : 'en', alt: artUrl(a), title: `${x.title} | ${NAME}`, desc: x.desc, url, image: img, extra: lds.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>\n`).join('') }) + header('articles', ar, artUrl(a)) + `<main id="top"><div class="wrap">
<div class="g-head"><nav class="crumbs"><a href="${pre}/">${ar ? 'الرئيسية' : 'Home'}</a><span>›</span><a href="${pre}/articles/">${ar ? 'المقالات' : 'Articles'}</a></nav>
<h1>${esc(x.h1)}</h1><p class="lede"><time datetime="${a.date}">${when}</time></p></div>
<div class="g-body">
<article class="g-text">
${x.html}
</article>
<aside class="g-side"><h2>${ar ? 'العب الآن' : 'Play it now'}</h2><a class="mini" href="${pre}/games/${g0.slug}/"><img src="/assets/img/thumbs/${g0.slug}.svg?v=${BUILD}" alt="" width="96" height="72" loading="lazy"><div><b>${esc(g.title)}</b><span>${esc(g.tagline)}</span></div></a>
<h2>${ar ? 'مقالات أخرى' : 'More articles'}</h2>${more.map(o => `<a class="mini" href="${artUrl(o, ar)}"><img src="/assets/img/thumbs/${o.game}.svg?v=${BUILD}" alt="" width="96" height="72" loading="lazy"><div><b>${esc(o[ar ? 'ar' : 'en'].title)}</b></div></a>`).join('')}${adSlot('game-sidebar', 'ad-side')}</aside>
</div>
</div></main>
` + footer(ar);
}
function articleIndex(ar) {
  const pre = ar ? '/ar' : '', url = `${SITE}${pre}/articles/`, h1 = ar ? 'اختبارات ومقالات عن الألعاب' : 'Game Tests and Articles';
  const intro = ar ? 'أسئلة يطرحها اللاعبون فعلًا، نجيب عنها بالاختبار. نكتب برامج تلعب آلاف الألعاب بنفس قواعد ألعابنا، ثم نشرح النتائج بكلام بسيط.' : 'Real questions players ask, answered by testing. We write programs that play thousands of games by the same rules as ours, then explain the results in plain words.';
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url, description: intro, mainEntity: { '@type': 'ItemList', itemListElement: ARTICLES.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + artUrl(a, ar), name: a[ar ? 'ar' : 'en'].h1 })) } };
  return head({ lang: ar ? 'ar' : 'en', alt: '/articles/', title: `${h1} | ${NAME}`, desc: intro, url, image: SITE + '/assets/img/og/home.png', extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` }) + header('articles', ar, '/articles/') + `<main id="top"><div class="wrap">
<section class="cat-hero"><span class="cat-ic">${ic('article')}</span><h1>${h1}</h1><p>${intro}</p></section>
<div class="cats">${ARTICLES.map(a => articleCard(a, ar)).join('')}</div>
<section class="seo">${ar ? `<h2>كيف نختبر ألعابنا ونكتب المقالات؟</h2><p>كل مقال هنا مبني على تجربة عملية بالأرقام لا على التخمين. نكتب برامج محاكاة تطبق نفس قواعد ألعاب ${NAME} بالضبط — مثل توزيع أوراق سوليتير أو حساب كلمات «كلمة اليوم» أو استراتيجيات بوكر جريد — ثم نختبر آلاف الجولات لنعرض لك النسب الحقيقية والأخطاء الشائعة التي تكلفك الفوز.</p><p>إذا كان لديك سؤال عن احتمالات أو استراتيجية أي لعبة على الموقع، أرسله لنا من <a href="/contact.html">صفحة التواصل</a> وسنضعه في قائمة الاختبارات القادمة.</p>` : `<h2>How we test games and write these articles</h2><p>Every article on ${NAME} is backed by real simulations rather than guesswork. We write small test programs that follow the exact rules of our browser games — from dealing thousands of Klondike Solitaire hands to scoring opening guesses in Daily Word and evaluating Poker Grid swaps — and turn the numbers into practical advice you can use on your next game.</p><p>Have a question about odds, rules or strategy for any game we make? Send it through our <a href="/contact.html">contact page</a> and we may test it next.</p>`}</section>
<section class="sec"><div class="sec-h"><h2>${L(ar).all}</h2></div><div class="grid">${order.slice(0, 6).map(g => card(g, ar)).join('')}</div></section>
</div></main>
` + footer(ar);
}
for (const ar of [false, true]) {
  w(`${ar ? 'ar/' : ''}articles/index.html`, articleIndex(ar));
  ARTICLES.forEach(a => w(`${ar ? 'ar/' : ''}articles/${a.slug}/index.html`, articlePage(a, ar)));
}

/* ---------- category pages ---------- */
function catPage(c, ar) {
  const C = ar ? Object.assign({}, CATS[c], AR.cats[c]) : CATS[c], gs = order.filter(g => g.cat === c), others = order.filter(g => g.cat !== c), pre = ar ? '/ar' : '';
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: C.h1, url: SITE + catUrl(c, ar), description: C.intro, mainEntity: { '@type': 'ItemList', itemListElement: gs.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${pre}/games/${g.slug}/`, name: ar ? A(g).title : g.title })) } };
  return head({ lang: ar ? 'ar' : 'en', alt: catUrl(c), title: ar ? `${C.h1} أونلاين | ${NAME}` : `${C.title} | ${NAME}`, desc: C.intro, url: SITE + catUrl(c, ar), image: `${SITE}/assets/img/og/${fs.existsSync(path.join(ROOT, 'assets/img/og/cat-' + CATS[c].slug + '.png')) ? 'cat-' + CATS[c].slug : 'home'}.png`, extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` }) +
    header(c, ar, catUrl(c)) + `<main id="top"><div class="wrap">
<section class="cat-hero"><span class="cat-ic">${ic(c)}</span><h1>${C.h1}</h1><p>${C.intro}</p></section>
<div class="grid">${gs.map(g => card(g, ar)).join('')}</div>
${adSlot('category-banner', 'ad-wide')}
<section class="seo">${gs.map(g => { const a = ar ? A(g) : g; return `<h2><a href="${pre}/games/${g.slug}/">${esc(a.title)}</a></h2><p>${esc(a.desc)}</p>`; }).join('')}${CAT_GUIDE(c, ar)}</section>
<section class="sec"><div class="sec-h"><h2>${L(ar).more}</h2></div><div class="grid">${others.map(g => card(g, ar)).join('')}</div></section>
</div></main>
` + footer(ar);
}
Object.keys(CATS).forEach(c => { w(`${CATS[c].slug}/index.html`, catPage(c, false)); w(`ar/${CATS[c].slug}/index.html`, catPage(c, true)); });

/* ---------- old addresses: send visitors (and search engines) to the closest new page ---------- */
const MOVED = {
  'games/block-pop': 'games/block-puzzle', 'games/number-merge': 'games/block-puzzle', 'games/tile-match': 'games/mahjong', 'games/memory-flip': 'games/mahjong',
  'games/four-in-a-row': 'games/chess', 'games/mine-hunt': 'games/sudoku', 'games/water-sort': 'games/block-puzzle', 'games/bubble-pop': '', 'games/sky-hopper': '',
  'games/brick-blitz': '', 'games/snake-rush': '', 'games/color-rush': '', 'games/stack-tower': '', 'games/neon-dash': '', 'games/orbit-blaster': '',
  'arcade-games': '', 'action-games': '', 'casual-games': '', 'classic-games': 'card-games'
};
function stub(from, to) {
  const target = `${SITE}/${to ? to + '/' : ''}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved | ${NAME}</title><link rel="canonical" href="${target}"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=/${to ? to + '/' : ''}"><script>location.replace('/${to ? to + '/' : ''}'+location.search)</script></head><body><p>This page has moved. <a href="/${to ? to + '/' : ''}">Continue to ${NAME}</a>.</p></body></html>\n`;
}
Object.keys(MOVED).forEach(from => {
  for (const ar of [false, true]) {
    const dir = path.join(ROOT, (ar ? 'ar/' : '') + from);
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    w(`${ar ? 'ar/' : ''}${from}/index.html`, stub(from, (ar ? 'ar' + (MOVED[from] ? '/' : '') : '') + MOVED[from]));
  }
});

/* ---------- static pages ---------- */
function page(file, title, desc, body) {
  w(file, head({ title: `${title} | ${NAME}`, desc, url: `${SITE}/${file}`, image: SITE + '/assets/img/og/home.png' }) + header('', false) + `<main id="top"><div class="wrap"><article class="page">${body}</article></div></main>\n` + footer(false));
}
page('about.html', 'About', `About ${NAME}: an independent studio building free, fast classic card, puzzle and board games for mobile and desktop.`, `
<h1>About ${NAME}</h1>
<p>${NAME} makes the games people actually play every day (Solitaire, Mahjong, Sudoku, Chess and more) and builds them properly: fast to load, comfortable on a phone, and free.</p>
<p>${NAME} is an independent studio based in Egypt. Every game is designed and programmed in-house, from the card shuffling to the daily puzzle generators. We care about clean design, smooth controls, fair deals and small touches like unlimited undo, hints, statistics and automatic saving.</p>
<h2>Your data stays with you</h2>
<p>Your games in progress, statistics and settings are stored on your device in the browser. We don't ask for accounts and nothing is uploaded to us.</p>
<h2>Our games</h2>
<ul>${order.map(g => `<li><a href="/games/${g.slug}/">${esc(g.title)}</a>: ${esc(g.tagline)}</li>`).join('')}</ul>
<h2>How ${NAME} stays free</h2>
<p>Advertising covers hosting and development and keeps every game free for everyone. See our <a href="/privacy.html">Privacy Policy</a> for details.</p>
<h2>Put our games on your site</h2>
<p>Teachers, bloggers and community sites are welcome to embed our games. Use <code>${SITE}/games/&lt;game&gt;/embed.html</code> in an iframe.</p>`);
page('contact.html', 'Contact', `Contact the ${NAME} team with feedback, bug reports, partnership or advertising questions.`, `
<h1>Contact us</h1>
<p>We read every message sent to ${NAME}: bug reports, new game ideas, rule questions, accessibility feedback, partnerships, advertising or privacy requests.</p>
<p><a class="btn primary" href="mailto:${EMAIL}">${EMAIL}</a></p>
<h2>What helps us fix a bug faster</h2>
<ul><li>The game name and exact page address (for example Solitaire or Daily Sudoku).</li><li>What happened versus what you expected to see.</li><li>Your device and browser (such as Android Chrome, iPhone Safari, or Windows Edge).</li><li>A screenshot or game number (like a FreeCell deal #) if available.</li></ul>
<h2>Privacy &amp; response time</h2>
<p>Because ${NAME} does not use accounts and saves your game progress locally in your browser, we never ask for passwords or personal account data. We usually reply within two business days. You can also review our <a href="/privacy.html">Privacy Policy</a>, <a href="/terms.html">Terms of Use</a> and <a href="/about.html">About page</a>.</p>`);
page('privacy.html', 'Privacy Policy', `Privacy Policy for ${NAME}: what data is collected, cookies, advertising and your choices.`, `
<h1>Privacy Policy</h1>
<p><em>Last updated: ${updated}</em></p>
<p>This Privacy Policy explains how ${NAME} ("we", "us") at ${SITE.replace('https://', '')} handles information when you visit our website and play our games.</p>
<h2>Information we collect</h2>
<p>We do not require accounts and we do not ask for your name, email or other personal details to play. Game data such as games in progress, statistics and sound settings is stored only on your own device using your browser's local storage. It is never sent to us, and you can clear it at any time by clearing your browser data.</p>
<p>If you email us, we receive your email address and message and use them only to reply.</p>
<h2>Cookies and advertising</h2>
<p>We use third-party advertising partners, including Google, to show ads. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this and/or other sites on the Internet.</p>
<p>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" rel="nofollow noopener" target="_blank">Google Ads Settings</a>, or opt out of some third-party vendors' use of cookies for personalized advertising at <a href="https://www.aboutads.info/choices/" rel="nofollow noopener" target="_blank">www.aboutads.info</a>. To learn more, see <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener" target="_blank">how Google uses information from sites that use its services</a>.</p>
<p>Visitors in the European Economic Area, the UK and Switzerland are asked for consent before personalized ads or non-essential cookies are used, through Google's certified consent message. Until they answer, Google Consent Mode keeps advertising and analytics cookies switched off.</p>
<h2>Hosting</h2>
<p>Our site is hosted on GitHub Pages, which may log technical data such as IP addresses for security and reliability.</p>
<h2>Analytics</h2>
${CFG.ga4 ? `<p>We use Google Analytics to understand how many people visit and which games they play. Google Analytics uses cookies and collects data such as your approximate location, device and browser. You can opt out with the <a href="https://tools.google.com/dlpage/gaoptout" rel="nofollow noopener" target="_blank">Google Analytics opt-out add-on</a>.</p>` : `<p>We do not currently run a separate analytics product on ${NAME}.</p>`}
<h2>Offline storage</h2>
<p>To load faster and work offline, ${NAME} stores copies of its own pages and game files in your browser (a "service worker" cache). This contains no personal data and you can remove it by clearing site data.</p>
<h2>Children</h2>
<p>Our games are suitable for a general audience. We do not knowingly collect personal information from children under 13. If you believe a child has sent us personal information, contact us and we will delete it.</p>
<h2>Changes</h2>
<p>We may update this policy from time to time. Changes will be posted on this page with a new "last updated" date.</p>
<h2>Contact</h2>
<p>Questions about this policy? Email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`);
page('terms.html', 'Terms of Use', `Terms of Use for ${NAME}: fair use, free-to-play rules, game embedding guidelines, advertising and disclaimers.`, `
<h1>Terms of Use</h1>
<p><em>Last updated: ${updated}</em></p>
<p>These terms apply when you use ${SITE.replace('https://', '')} and the games on it. By using the site you agree to them.</p>
<h2>Free to play</h2>
<p>All games on ${NAME} are free. There are no accounts, purchases or prizes. Scores and statistics are for fun only and have no cash value. Poker Grid uses poker hands only as a scoring puzzle; there is no betting or money of any kind.</p>
<h2>Your use of the site</h2>
<p>You may play the games for personal, non-commercial use. Please don't copy, resell or re-host the games or their code, try to break or overload the site, or use bots to interact with ads or pages.</p>
<h2>Embedding</h2>
<p>You may embed a game on your own website with its <code>embed.html</code> address in an iframe, as long as the link back to ${NAME} stays visible.</p>
<h2>Content and trademarks</h2>
<p>The games, artwork and text on ${NAME} are our own work. Classic games such as Solitaire, Sudoku and Chess are traditional game types; our versions are written from scratch and are not affiliated with any other game publisher.</p>
<h2>Advertising</h2>
<p>The site is paid for by ads from Google and its partners. How ads and cookies work is explained in our <a href="/privacy.html">Privacy Policy</a>.</p>
<h2>No warranty</h2>
<p>We work hard to keep the games running smoothly, but the site is provided "as is" and may sometimes be unavailable. Saved games live in your browser and can be lost if you clear your browser data.</p>
<h2>Changes and contact</h2>
<p>We may update these terms and will post the new version here. Questions? Use our <a href="/contact.html">contact page</a>.</p>`);
w('404.html', head({ title: `Page not found | ${NAME}`, desc: 'This page could not be found.', url: SITE + '/404.html', image: SITE + '/assets/img/og/home.png', robots: 'noindex' }) + header('', false) +
  `<main id="top"><div class="wrap"><article class="page center"><h1>Page not found</h1><p>That page doesn't exist, but there are plenty of games that do.</p><p><a class="btn primary" href="/">${ic('play')} Browse games</a></p></article><div class="grid">${order.slice(0, 4).map(g => card(g, false)).join('')}</div></div></main>\n` + footer(false));

/* ---------- meta files ---------- */
const urls = ['/', ...Object.keys(CATS).map(c => catUrl(c)), ...games.map(g => `/games/${g.slug}/`), '/about.html', '/contact.html', '/privacy.html', '/terms.html',
  '/ar/', ...Object.keys(CATS).map(c => catUrl(c, true)), ...games.map(g => `/ar/games/${g.slug}/`),
  ...games.filter(g => GUIDES[g.slug]).flatMap(g => [`/games/${g.slug}/guide/`, `/ar/games/${g.slug}/guide/`]),
  '/articles/', '/ar/articles/', ...ARTICLES.flatMap(a => [artUrl(a), artUrl(a, true)])];
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${updated}</lastmod><changefreq>${u === '/' || u === '/ar/' ? 'daily' : 'weekly'}</changefreq><priority>${u === '/' ? '1.0' : u.includes('/games/') || u.includes('/articles/') || u === '/ar/' ? '0.9' : u.endsWith('-games/') ? '0.8' : '0.4'}</priority></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
w('manifest.webmanifest', JSON.stringify({
  name: `${NAME} — Classic Games`, short_name: NAME, description: 'Solitaire, Mahjong, Sudoku, Chess and more. Free, instant, offline.',
  start_url: './', scope: './', display: 'standalone', background_color: '#f6f7fb', theme_color: '#f6f7fb', categories: ['games', 'entertainment'],
  icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: 'assets/img/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }],
  shortcuts: order.slice(0, 4).map(g => ({ name: g.title, url: `./games/${g.slug}/`, icons: [{ src: `assets/img/thumbs/${g.slug}.svg`, sizes: 'any', type: 'image/svg+xml' }] }))
}, null, 2));
w('ads.txt', CLIENT ? `google.com, ${CLIENT.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` : '# Set adsenseClient in tools/config.js and rebuild.\n');
const CORE = ['./', `./assets/css/site.css?v=${BUILD}`, `./assets/css/game.css?v=${BUILD}`, `./assets/js/site.js?v=${BUILD}`, `./assets/js/play.js?v=${BUILD}`, `./assets/js/cards.js?v=${BUILD}`, './favicon.svg', './manifest.webmanifest',
  ...games.flatMap(g => [`./games/${g.slug}/`, `./games/${g.slug}/game.js?v=${BUILD}`, `./assets/img/thumbs/${g.slug}.svg`])];
fs.writeFileSync(path.join(ROOT, 'sw.js'), `/* Tappyverse offline cache. Generated by tools/build.js. */
const V = 'tv-${BUILD}';
const CORE = ${JSON.stringify(CORE)};
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./')))); return; }
  e.respondWith(caches.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => m); return m || net; }));
});
`);
w('.nojekyll', '');
console.log('Built', games.length, 'games (+ Arabic),', Object.keys(CATS).length, 'categories,', Object.keys(MOVED).length, 'redirects,', ARTICLES.length, 'articles' + (CLIENT ? ', AdSense ON' : ''));
