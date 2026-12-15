// Code-drawn cover art for every game (400x300 SVG, no text, no external fonts).
const SUIT = {
  s: 'M0-11C-4-5-11-2-11 3c0 4 4 6 8 4-1 2-2 4-4 5h14c-2-1-3-3-4-5 4 2 8 0 8-4 0-5-7-8-11-14z',
  h: 'M0 10C-7 4-11 0-11-5c0-4 3-6 6-6 2 0 4 1 5 3 1-2 3-3 5-3 3 0 6 2 6 6 0 5-4 9-11 15z',
  d: 'M0-12 9 0 0 12-9 0z',
  c: 'M0-12a5 5 0 0 0-4 8 5 5 0 1 0 3 8l-2 7h6l-2-7a5 5 0 1 0 3-8 5 5 0 0 0-4-8z'
};
const RED = '#d0222e', INK = '#161a26';
function bg(a, b, id = 'b') { return `<defs><radialGradient id="${id}" cx=".5" cy=".15" r="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".3"/></filter></defs><rect width="400" height="300" fill="url(#${id})"/>`; }
const wrap = s => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
// a playing card: x,y = center, rotation, rank label, suit key
function card(x, y, rot, rank, su, w = 96) {
  const h = w * 1.4, col = su === 'h' || su === 'd' ? RED : INK, k = w / 96;
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#sh)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${8 * k}" fill="#fff" stroke="#d9dce4"/>` +
    `<text x="${-w / 2 + 9 * k}" y="${-h / 2 + 25 * k}" font-family="Georgia,serif" font-weight="700" font-size="${22 * k}" fill="${col}">${rank}</text>` +
    `<path transform="translate(${-w / 2 + 16 * k} ${-h / 2 + 40 * k}) scale(${0.62 * k})" d="${SUIT[su]}" fill="${col}"/>` +
    `<path transform="scale(${2.3 * k})" d="${SUIT[su]}" fill="${col}"/></g>`;
}
function back(x, y, rot, w = 96, c1 = '#3b5bdb', c2 = '#5a77ee') {
  const h = w * 1.4;
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#sh)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="#fff"/><rect x="${-w / 2 + 6}" y="${-h / 2 + 6}" width="${w - 12}" height="${h - 12}" rx="5" fill="${c1}"/><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w - 24}" height="${h - 24}" rx="4" fill="none" stroke="${c2}" stroke-width="2"/><path d="M0 -22 16 0 0 22 -16 0z" fill="${c2}"/></g>`;
}
function tile(x, y, glyph, col, w = 54) {
  const h = w * 1.3;
  return `<g transform="translate(${x} ${y})"><rect x="5" y="6" width="${w}" height="${h}" rx="8" fill="#a8925f"/><rect width="${w}" height="${h}" rx="8" fill="#fffaf0" stroke="#cdbb8f"/><text x="${w / 2}" y="${h * 0.68}" text-anchor="middle" font-size="${w * 0.58}" font-weight="700" fill="${col}" font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',serif">${glyph}</text></g>`;
}
module.exports = {
  solitaire: () => wrap(bg('#3aa16c', '#135e3a') + back(110, 165, -14) + card(170, 155, -5, 'K', 's') + card(232, 150, 5, 'Q', 'h') + card(292, 160, 14, 'A', 'd')),
  'spider-solitaire': () => wrap(bg('#2f7f5a', '#123f2c') + [0, 1, 2, 3, 4].map(i => card(110 + i * 45, 100 + i * 24, 0, ['K', 'Q', 'J', '10', '9'][i], 's', 82)).join('') +
    `<g stroke="#ffffff" stroke-opacity=".35" stroke-width="1.5" fill="none"><path d="M300 0v60"/><circle cx="300" cy="70" r="10" fill="#161a26" stroke="none"/><path d="M290 64l-14-8M290 72l-16 0M310 64l14-8M310 72l16 0M292 78l-12 10M308 78l12 10"/></g>`),
  freecell: () => wrap(bg('#2a9a62', '#0f5134') + [0, 1, 2, 3].map(i => `<rect x="${44 + i * 82}" y="26" width="68" height="94" rx="8" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-dasharray="7 6"/>`).join('') +
    card(78, 74, 0, 'A', 'c', 68) + card(160, 74, 0, '7', 'h', 68) + card(140, 210, -6, '9', 'd') + card(210, 205, 0, '8', 's') + card(280, 210, 6, '7', 'h')),
  mahjong: () => wrap(bg('#f7efe0', '#e3d3b2') + tile(70, 150, '發', '#15803d') + tile(132, 150, '中', '#c0262d') + tile(194, 150, '東', '#1f2937') + tile(256, 150, '萬', '#c0262d') +
    tile(101, 85, '北', '#1f2937') + tile(163, 85, '中', '#c0262d') + tile(225, 85, '南', '#1f2937') + tile(163, 20, '發', '#15803d') + tile(300, 210, '西', '#1f2937', 46) + tile(26, 210, '萬', '#c0262d', 46)),
  sudoku: () => {
    const d = [[5, 3, 0, 0, 7, 0, 0, 0, 0], [6, 0, 0, 1, 9, 5, 0, 0, 0], [0, 9, 8, 0, 0, 0, 0, 6, 0], [8, 0, 0, 0, 6, 0, 0, 0, 3], [4, 0, 0, 8, 0, 3, 0, 0, 1], [7, 0, 0, 0, 2, 0, 0, 0, 6], [0, 6, 0, 0, 0, 0, 2, 8, 0], [0, 0, 0, 4, 1, 9, 0, 0, 5], [0, 0, 0, 0, 8, 0, 0, 7, 9]];
    let g = '', x0 = 92, y0 = 22, c = 28.4;
    d.forEach((r, i) => r.forEach((v, j) => { if (i === 4 && j === 4) g += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" fill="#c9d5ff"/>`; if (v) g += `<text x="${x0 + j * c + c / 2}" y="${y0 + i * c + c * 0.74}" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="${(i + j) % 5 === 0 ? '#3355ff' : '#1d2233'}">${v}</text>`; }));
    for (let k = 0; k <= 9; k++) { const sw = k % 3 ? 1 : 2.6, col = k % 3 ? '#d6dbe6' : '#1d2233'; g += `<path d="M${x0} ${y0 + k * c}h${9 * c}M${x0 + k * c} ${y0}v${9 * c}" stroke="${col}" stroke-width="${sw}"/>`; }
    return wrap(bg('#eef2ff', '#c9d3f8') + `<rect x="${x0 - 6}" y="${y0 - 6}" width="${9 * c + 12}" height="${9 * c + 12}" rx="12" fill="#fff" filter="url(#sh)"/>` + g);
  },
  'block-puzzle': () => {
    const C = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#748ffc', '#da77f2'];
    let g = '', x0 = 104, y0 = 14, c = 34;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const on = (i >= 5 && (j + i) % 4 !== 0) || (j === 0 && i > 2) || (i === 4 && j > 4);
      g += `<rect x="${x0 + j * c + 2}" y="${y0 + i * c + 2}" width="${c - 4}" height="${c - 4}" rx="6" fill="${on ? C[(i * 3 + j) % C.length] : '#2c3354'}"/>` + (on ? `<rect x="${x0 + j * c + 4}" y="${y0 + i * c + 4}" width="${c - 8}" height="5" rx="2.5" fill="#fff" opacity=".35"/>` : '');
    }
    return wrap(bg('#7b61ff', '#3b2a9c') + `<rect x="${x0 - 6}" y="${y0 - 6}" width="${8 * c + 12}" height="${8 * c + 12}" rx="14" fill="#1f2540" filter="url(#sh)"/>` + g +
      `<g transform="translate(24 120)" filter="url(#sh)"><rect width="30" height="30" rx="6" fill="#ffd43b"/><rect y="32" width="30" height="30" rx="6" fill="#ffd43b"/><rect x="32" y="32" width="30" height="30" rx="6" fill="#ffd43b"/></g>` +
      `<g transform="translate(320 90)" filter="url(#sh)"><rect width="30" height="30" rx="6" fill="#38d9a9"/><rect x="32" width="30" height="30" rx="6" fill="#38d9a9"/><rect y="32" width="30" height="30" rx="6" fill="#38d9a9"/><rect x="32" y="32" width="30" height="30" rx="6" fill="#38d9a9"/></g>`);
  },
  'daily-word': () => {
    const rows = [['C', 'R', 'A', 'N', 'E', 'bbybb'], ['S', 'L', 'A', 'T', 'E', 'bbgbg'], ['P', 'L', 'A', 'C', 'E', 'ggggg']];
    let g = ''; const s = 52, gap = 8, x0 = (400 - (5 * s + 4 * gap)) / 2;
    rows.forEach((r, i) => { for (let j = 0; j < 5; j++) { const st = r[5][j], f = st === 'g' ? '#16a36a' : st === 'y' ? '#e9b10f' : '#8a91a3'; g += `<rect x="${x0 + j * (s + gap)}" y="${52 + i * (s + gap)}" width="${s}" height="${s}" rx="9" fill="${f}" filter="url(#sh)"/><text x="${x0 + j * (s + gap) + s / 2}" y="${52 + i * (s + gap) + s * 0.7}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="27" fill="#fff">${r[j]}</text>`; } });
    return wrap(bg('#e9fbf2', '#bfe9d3') + g);
  },
  'poker-grid': () => {
    const cs = [['A', 's'], ['K', 's'], ['Q', 's'], ['J', 's'], ['10', 's'], ['7', 'h'], ['7', 'd'], ['7', 'c'], ['3', 'h'], ['3', 's'], ['9', 'd'], ['5', 'd'], ['2', 'd'], ['K', 'd'], ['8', 'd']];
    let g = ''; cs.forEach((c, i) => { const r = Math.floor(i / 5), k = i % 5; g += card(72 + k * 64, 62 + r * 88, 0, c[0], c[1], 58); });
    return wrap(bg('#2e5fb8', '#12274f') + g + '<rect x="30" y="20" width="340" height="86" rx="12" fill="none" stroke="#ffd34d" stroke-width="4"/>');
  },
  'number-crunch': () => {
    const t = (x, n) => `<g transform="translate(${x} 178)" filter="url(#sh)"><rect width="66" height="66" rx="16" fill="#fff"/><text x="33" y="46" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="32" fill="#1b1f2e">${n}</text></g>`;
    return wrap(bg('#fff1e6', '#ffd0ad') + '<g filter="url(#sh)"><rect x="130" y="36" width="140" height="104" rx="22" fill="#1b1f2e"/></g><text x="200" y="64" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="13" letter-spacing="2" fill="#ffb38a">TARGET</text><text x="200" y="124" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="56" fill="#fff">24</text>' +
      t(48, 8) + t(130, 3) + t(212, 6) + t(294, 2) + '<g font-family="Arial,sans-serif" font-weight="800" font-size="26" fill="#c2410c" text-anchor="middle"><text x="70" y="282">+</text><text x="150" y="282">−</text><text x="250" y="282">×</text><text x="330" y="282">÷</text></g>');
  },
  'hidden-pixels': () => {
    const P = ['0011111100','0111111110','1101111011','1111111111','1111111111','1011111101','1100000011','0111111110','0011111100','0000000000'];
    let g = ''; const c = 22, x0 = 112, y0 = 34;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) g += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c - 2}" height="${c - 2}" rx="3" fill="${P[i][j] === '1' ? '#2a3350' : '#e9edf7'}"/>`;
    const cl = ['2','4','2 2','6','6'].map((t, i) => `<text x="${x0 - 12}" y="${y0 + 15 + i * c}" text-anchor="end" font-size="13" font-weight="800" fill="#4a5578">${t}</text>`).join('');
    return wrap(bg('#eef2fb', '#cfd8ee') + `<g filter="url(#sh)"><rect x="${x0 - 8}" y="${y0 - 8}" width="${10 * c + 14}" height="${10 * c + 14}" rx="14" fill="#fff"/></g>` + g + cl);
  },
  'pipe-turn': () => {
    const M = [[6,10,14,12,0],[5,6,15,13,4],[3,11,13,7,9],[6,12,5,3,12],[1,3,11,10,9]];
    const c = 48, x0 = 80, y0 = 30; let g = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const m = M[i][j], x = x0 + j * c, y = y0 + i * c, cx = x + c / 2, cy = y + c / 2, lit = (i + j) % 3 !== 2;
      g += `<rect x="${x + 2}" y="${y + 2}" width="${c - 4}" height="${c - 4}" rx="7" fill="${i === 2 && j === 2 ? '#1f4f73' : '#26384b'}"/>`;
      const col = lit ? '#3fb6ff' : '#6b7f95', p = [];
      if (m & 1) p.push(`M${cx} ${cy}V${y + 2}`); if (m & 2) p.push(`M${cx} ${cy}H${x + c - 2}`); if (m & 4) p.push(`M${cx} ${cy}V${y + c - 2}`); if (m & 8) p.push(`M${cx} ${cy}H${x + 2}`);
      if (p.length) g += `<path d="${p.join('')}" stroke="${col}" stroke-width="11" fill="none"/><circle cx="${cx}" cy="${cy}" r="6" fill="${i === 2 && j === 2 ? '#ffd23f' : col}"/>`;
    }
    return wrap(bg('#e8f3fb', '#c4dcef') + `<g filter="url(#sh)"><rect x="${x0 - 6}" y="${y0 - 6}" width="${5 * c + 12}" height="${5 * c + 12}" rx="14" fill="#1d2b3a"/></g>` + g);
  },
  'star-grid': () => {
    const R = [[2,2,2,2,1,0],[2,2,1,1,1,0],[2,2,2,1,3,0],[4,2,2,2,3,3],[4,2,5,5,5,5],[5,5,5,5,5,5]], S = [5,3,1,4,0,2];
    const C = ['#ffd6d6','#ffe6bf','#fff3b0','#d6f5d0','#cdeefa','#d9dcff'], c = 38, x0 = 86, y0 = 36; let g = '';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      g += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" fill="${C[R[i][j]]}" stroke="#2a2f45" stroke-opacity=".2"/>`;
      if (S[i] === j) g += `<text x="${x0 + j * c + c / 2}" y="${y0 + i * c + c * .72}" text-anchor="middle" font-size="26" font-weight="700" fill="#e0a100">★</text>`;
    }
    return wrap(bg('#fff6e6', '#f3dcb4') + `<g filter="url(#sh)"><rect x="${x0 - 5}" y="${y0 - 5}" width="${6 * c + 10}" height="${6 * c + 10}" rx="12" fill="#2a2f45"/></g>` + g);
  },
  'sun-moon': () => {
    const L = [[0,1,1,0,1,0],[1,0,0,1,0,1],[0,1,0,1,1,0],[1,0,1,0,0,1],[0,0,1,1,0,1],[1,1,0,0,1,0]], c = 40, x0 = 80, y0 = 30; let g = '';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = x0 + j * c, y = y0 + i * c, sun = !L[i][j]; g += `<rect x="${x + 3}" y="${y + 3}" width="${c - 6}" height="${c - 6}" rx="8" fill="${sun ? '#ffb627' : '#5b6cf0'}"/>` + (sun ? `<circle cx="${x + c / 2}" cy="${y + c / 2}" r="8" fill="#fff3c4"/>` : `<circle cx="${x + c / 2}" cy="${y + c / 2}" r="9" fill="#e9ecff"/><circle cx="${x + c / 2 + 5}" cy="${y + c / 2 - 3}" r="8" fill="#5b6cf0"/>`); }
    return wrap(bg('#fff4e0', '#f2d7a8') + `<g filter="url(#sh)"><rect x="${x0 - 8}" y="${y0 - 8}" width="${6 * c + 16}" height="${6 * c + 16}" rx="16" fill="#24304f"/></g>` + g);
  },
  'tube-sort': () => {
    const C = ['#e5484d', '#3b82f6', '#22c55e', '#f5b301'], T = [[0, 1, 0, 2], [1, 1, 3, 2], [3, 0, 2, 3], [], [0, 2, 3, 1]], w = 50, gap = 22, x0 = 200 - (T.length * w + (T.length - 1) * gap) / 2, yb = 250; let g = '';
    T.forEach((t, i) => { const x = x0 + i * (w + gap); g += `<path d="M${x} ${yb - 190}v175a${w / 2} ${w / 2} 0 0 0 ${w} 0v-175" fill="#ffffffaa" stroke="#9aa6c7" stroke-width="4"/>`;
      t.forEach((c, k) => { g += `<circle cx="${x + w / 2}" cy="${yb - 18 - k * 44}" r="19" fill="${C[c]}"/>`; }); });
    return wrap(bg('#f1ecff', '#d9ccfb') + g);
  },
  'tile-shift': () => {
    const P = [1, 2, 3, 4, 0, 6, 7, 5, 8], c = 74, x0 = 89, y0 = 39; let g = '';
    P.forEach((v, i) => { if (!v) return; const x = x0 + (i % 3) * c, y = y0 + Math.floor(i / 3) * c, home = v === i + 1;
      g += `<rect x="${x + 4}" y="${y + 4}" width="${c - 8}" height="${c - 8}" rx="12" fill="${home ? '#5eead4' : '#f4efe3'}"/><text x="${x + c / 2}" y="${y + c / 2 + 12}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="32" fill="#0f3d3e">${v}</text>`; });
    return wrap(bg('#e6fbf6', '#b7ece0') + `<g filter="url(#sh)"><rect x="${x0 - 8}" y="${y0 - 8}" width="${3 * c + 16}" height="${3 * c + 16}" rx="16" fill="#0f3d3e"/></g>` + g);
  },
  'glow-grid': () => {
    const L = [[1,1,0,1,1],[1,0,0,0,1],[0,0,1,0,0],[1,0,0,0,1],[1,1,0,1,1]], c = 46, x0 = 92, y0 = 32; let g = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g += `<rect x="${x0 + j * c + 3}" y="${y0 + i * c + 3}" width="${c - 6}" height="${c - 6}" rx="8" fill="${L[i][j] ? '#ffd84d' : '#2d2856'}"/>`;
    return wrap(bg('#ecebff', '#cfcaf7') + `<g filter="url(#sh)"><rect x="${x0 - 8}" y="${y0 - 8}" width="${5 * c + 16}" height="${5 * c + 16}" rx="16" fill="#1b1838"/></g>` + g);
  },
  'paint-spill': () => {
    const C = ['#e5484d', '#ff9f1a', '#ffd23f', '#2fbf71', '#3b82f6', '#9b5de5'];
    let g = '', r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const n = 8, c = 26, x0 = 96, y0 = 30;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const own = i + j < 6 - (i * j) % 3; g += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" fill="${own ? C[5] : C[Math.floor(rnd() * 5)]}"/>`; }
    return wrap(bg('#f5f0ff', '#dccdfa') + `<g filter="url(#sh)"><rect x="${x0 - 6}" y="${y0 - 6}" width="${n * c + 12}" height="${n * c + 12}" rx="14" fill="#fff"/></g>` + g + C.map((k, i) => `<circle cx="${100 + i * 40}" cy="270" r="11" stroke="#fff" stroke-width="3" fill="${k}"/>`).join(''));
  },
  chess: () => {
    let g = '', c = 44, x0 = 24, y0 = -40;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) g += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" fill="${(i + j) % 2 ? '#b98a5e' : '#eedfc4'}"/>`;
    const K = '<path d="M10.5 39.5h24v-4h-24z"/><path d="M12.5 35.5c-1.5-5 .5-10 4-12.5-4.5-3-4-9.5 1-10.5 3-.6 5 1.8 5 4.5 0-2.7 2-5.1 5-4.5 5 1 5.5 7.5 1 10.5 3.5 2.5 5.5 7.5 4 12.5z"/><path d="M22.5 3.5v9M18.5 7.5h8" fill="none" stroke-width="2.2"/>';
    const N = '<path d="M10.5 39.5h24v-4h-24z"/><path d="M14 35.5c0-6.5 3-9.5 7-13-3.5.5-6 2.5-8 3.5-2 1-3.5-1-2.5-3 2.5-5.5 6.5-9.5 10.5-11.5l1.5-4 3 3.5c6 1.5 9 7.5 9 13.5 0 5-1 9-2.5 11z"/>';
    const piece = (d, x, y, s, white) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${white ? '#fffdf8' : '#2c2a30'}" stroke="${white ? '#2a2620' : '#141217'}" stroke-width="1.5" stroke-linejoin="round" filter="url(#sh)">${d}</g>`;
    return wrap(`<defs><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".35"/></filter><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a1a" stop-opacity="0"/><stop offset="1" stop-color="#3a2a1a" stop-opacity=".45"/></linearGradient></defs>` + g + '<rect width="400" height="300" fill="url(#fade)"/>' +
      piece(K, 92, 60, 4.6, true) + piece(N, 205, 92, 3.9, false));
  }
};
