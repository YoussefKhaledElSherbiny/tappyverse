# Tappyverse — free browser games portal

Static site (plain HTML/CSS/vanilla JS, **no build step needed to host**). Live domain: **https://tappyverse.me**

## What's inside
```
index.html                 Homepage (sticker hero, categories, popular row, all games, search)
games/<slug>/index.html    One page per game (canvas + HUD + ad slots + related games)
games/<slug>/game.js       The game itself
assets/js/engine.js        Shared mini engine: loop, scaling, touch/keyboard, WebAudio SFX, particles, shake, high scores
assets/js/site.js          Filtering/search, best scores, continue playing, mobile nav
assets/css/site.css        Sticker-sheet arcade styling
assets/img/                Thumbnails (SVG), OG share images (PNG), app icons
about.html contact.html privacy.html 404.html
sitemap.xml robots.txt manifest.webmanifest favicon.svg ads.txt .nojekyll
tools/art.js               Code-drawn cover art for every game (SVG paths via glyphs.json)
tools/catalog.js           Game list — single source of truth
tools/build.js             Regenerates HTML pages, sitemap, thumbs, favicon from the catalog
tools/make-icons.js        Regenerates icon-192.png / icon-512.png from the brand mark
tools/make-og.js           Renders 1200x630 share images for games that don't have one (headless Edge/Chrome)
tools/config.js            Monetization settings: AdSense ID, ad unit IDs, GA4, tip-jar link
assets/fonts               Fredoka (SIL OFL) for in-game / thumb lettering
```
Games (14): Sky Hopper, Number Merge, Neon Dash, Brick Blitz, Snake Rush, Color Rush, Stack Tower, Block Pop, Sudoku, Mine Hunt, Memory Flip, Orbit Blaster, Solitaire, Four in a Row.

Also generated: category landing pages (`/puzzle-games/`, `/arcade-games/`, `/action-games/`, `/classic-games/`, `/casual-games/`), an embeddable player per game (`games/<slug>/embed.html`) and an offline service worker (`sw.js`).

UI fonts (Syne + Figtree) load from Google Fonts. Fredoka is embedded for offline thumb text.

## Run locally
```
python -m http.server 8000   # then open http://localhost:8000
```

## Rebuild pages after edits
```
node tools/build.js
node tools/make-icons.js     # after logo changes
node tools/make-og.js        # after adding a game (share image)
```

## Deploy on GitHub Pages (free)
1. Create a public repo `tappyverse` on GitHub (account `YoussefKhaledElSherbiny`) and push this folder to `main`:
   ```
   git remote add origin https://github.com/YoussefKhaledElSherbiny/tappyverse.git
   git push -u origin main
   ```
   (or with GitHub CLI: `gh repo create tappyverse --public --source=. --push`)
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
   CLI alternative: `gh api -X POST repos/YoussefKhaledElSherbiny/tappyverse/pages -f "source[branch]=main" -f "source[path]=/"`
3. The site appears at `https://YoussefKhaledElSherbiny.github.io/tappyverse/` (all links are relative, so it works there too).

### Connect tappyverse.me
The `CNAME` file is in place and `siteUrl` in `tools/config.js` is set to https://tappyverse.me. At the domain's DNS (Namecheap → Domain List → Manage → Advanced DNS) add:
| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | YoussefKhaledElSherbiny.github.io. |

Then in **Settings → Pages** enter `tappyverse.me` as the custom domain and tick **Enforce HTTPS** once the certificate is ready (can take up to an hour).

## Turning on revenue (one file: `tools/config.js`)
The site already has About, Contact and Privacy pages, 18 games and real text content, which AdSense review looks for.
1. Deploy the site on tappyverse.me, then sign up at https://adsense.google.com and add the site. You get a publisher ID like `ca-pub-1234567890123456`.
2. Put it in `tools/config.js` as `adsenseClient`, run `node tools/build.js`, then commit and push. That one step:
   - adds the AdSense script to every page (this also handles site verification),
   - writes `ads.txt` with the correct line,
   - turns on **H5 Games Ads**: a start ad plus interstitials between plays, which is usually the best-paying format for game sites. The engine already pauses and mutes the game during ads.
3. After approval, either turn on **Auto ads** in AdSense (no code needed), or create display units and paste their numeric IDs into `adSlots` (`home-banner`, `game-below`, `game-sidebar`, `category-banner`), then rebuild. Empty slots stay hidden. Add `?ads=preview` to any URL to see where the slots sit.
4. In AdSense → Games, apply for H5 Games Ads if it isn't enabled for your account.
5. For EEA/UK visitors, turn on Google's certified consent message (AdSense → Privacy & messaging).

Optional, in the same file:
- `ga4`: a Google Analytics 4 ID. It tracks `game_start`, `game_over` and `share` events so you can see which games earn their keep. The privacy policy updates itself.
- `tipUrl`: a Ko-fi / Buy Me a Coffee link, shown in the footer and on About.

## Growth features already built in
- **Rewarded "Continue"**: on game over, players can watch a rewarded ad to keep their run (once per run). Rewarded ads usually pay the most per view. Until AdSense is on, or if no reward ad is available, players get one free Continue so the feature still keeps them playing. Interstitials now show when a player restarts, not on top of the score screen.
- **"Up next" cross-promo** on every game-over screen sends players to another game, which means more page views and more ad impressions per visit.
- **Daily streak**: playing on consecutive days builds a streak, shown in-game and on the homepage.
- **Category pages + FAQ / Breadcrumb / ItemList structured data** for long-tail searches like "free sudoku online".
- **Embed codes** on every game page. Each embed links back to tappyverse.me, which builds backlinks. Embeds carry no ads (AdSense only pays on your own domain).
- **"Challenge a friend"** share button on game over (native share sheet on mobile, copies a link on desktop).
- **Game of the day** on the homepage, a reason to come back daily.
- **Offline / installable PWA**: the service worker caches games after the first visit.
- Asset URLs carry a build version (`?v=…`), so a deploy never mixes old and new files.

## More ways to earn (outside this repo)
- **License the games to portals**: CrazyGames, Poki, GameDistribution and GameMonetize pay revenue share for HTML5 games. Each game here is a self-contained `game.js` + `engine.js`, easy to package.
- **Auto ads** in AdSense add anchor and vignette ads on top of the slots here; test whether they raise revenue without hurting play time.
- **Search Console**: submit `sitemap.xml` at https://search.google.com/search-console once the domain is live so Google indexes the new category and game pages quickly.

## Adding a new game
1. Create `games/<slug>/game.js` using `TV.createGame({...})` (see any existing game).
2. Add an entry (title, category, description, controls, tips) to `tools/catalog.js`, a drawer in `tools/art.js` and an accent colour in `ACC` in `tools/build.js`.
3. Optionally add `revive(g)` (and `canRevive(g)`) to the game definition so it supports Continue.
4. Run `node tools/build.js` then `node tools/make-og.js`.
3. Run `node tools/build.js` — homepage, game page, related links, thumbs and sitemap update automatically.
