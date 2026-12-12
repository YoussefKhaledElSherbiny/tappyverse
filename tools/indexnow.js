// Tell Bing, Yandex and other IndexNow search engines about every page in sitemap.xml.
// Usage (after the site is deployed): node tools/indexnow.js
const fs = require('fs'), path = require('path'), https = require('https');
const ROOT = path.join(__dirname, '..');
const key = fs.readdirSync(ROOT).find(f => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
const urls = [...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const body = JSON.stringify({ host: 'tappyverse.me', key, keyLocation: `https://tappyverse.me/${key}.txt`, urlList: urls });
const req = https.request({ host: 'api.indexnow.org', path: '/indexnow', method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) } },
  res => { console.log(`IndexNow: ${res.statusCode} for ${urls.length} URLs`); res.resume(); });
req.on('error', e => console.error(e.message)); req.end(body);
