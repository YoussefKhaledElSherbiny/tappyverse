// Monetization & analytics settings, all in one place. Fill these in, then run `node tools/build.js`.
// Anything left empty is simply left out of the pages, so it's safe to deploy as-is.
module.exports = {
  // The site's public address, used for canonical links, the sitemap, share cards and embed codes.
  // Switch to 'https://tappyverse.me' once you own the domain (and add the CNAME file, see README).
  siteUrl: 'https://tappyverse.me',

  // Google AdSense publisher ID, e.g. 'ca-pub-1234567890123456'.
  // Setting it adds the AdSense script to every page, turns on H5 Games Ads
  // (interstitials between plays + a start ad) and writes ads.txt for you.
  adsenseClient: 'ca-pub-6219945373173770',

  // Display ad unit IDs (the numeric data-ad-slot values from AdSense → Ads → By ad unit).
  // Leave one empty to keep that slot hidden. Auto ads also work with no units at all.
  adSlots: {
    'home-banner': '9813232525',   // homepage, under the games grid (responsive)
    'game-below': '9482205821',    // under every game (responsive)
    'game-sidebar': '9502241334',  // next to every game (300x250)
    'category-banner': '6357203243' // category pages (responsive)
  },

  // Minimum time between H5 interstitials. AdSense paces them anyway; '30s' to '60s' is typical.
  adFrequency: '45s',

  // Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'. Tracks game_start, game_over and share events.
  ga4: 'G-76P7EYXH2T',

  // Optional tip jar / supporter link (Ko-fi, Buy Me a Coffee, Patreon…). Shown in the footer and on About.
  tipUrl: '',
  tipLabel: 'Buy us a coffee'
};
