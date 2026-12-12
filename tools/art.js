// Code-drawn cover art for every game (400x300 SVG). Text is converted to paths so it looks the same everywhere.
const G = require('./glyphs.json');
function text(str, x, y, size, fill, opts = {}) {
  const k = size / G.upm; let w = 0;
  for (const c of str) w += (G.g[c] || G.g['x']).a;
  let ox = opts.anchor === 'middle' ? -w / 2 : opts.anchor === 'end' ? -w : 0, d = '';
  let cx = ox;
  for (const c of str) { const g = G.g[c] || G.g['x']; if (c !== ' ') d += `<path transform="translate(${cx} 0)" d="${g.d}"/>`; cx += g.a; }
  const st = opts.stroke ? ` stroke="${opts.stroke}" stroke-width="${(opts.sw || 6) / k}" stroke-linejoin="round" paint-order="stroke"` : '';
  return `<g transform="translate(${x} ${y}) rotate(${opts.rot || 0}) scale(${k})" fill="${fill}"${st}${opts.opacity ? ` opacity="${opts.opacity}"` : ''}>${d}</g>`;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);
function sparkle(x, y, s, fill = '#fff', op = 1) { return `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10C1.2-3 3-1.2 10 0 3 1.2 1.2 3 0 10-1.2 3-3 1.2-10 0-3-1.2-1.2-3 0-10Z" fill="${fill}" opacity="${op}"/>`; }
function stars(n, w, h, maxY, cols = ['#fff']) { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${R(0, w).toFixed(0)}" cy="${R(0, maxY).toFixed(0)}" r="${R(.7, 1.8).toFixed(1)}" fill="${cols[i % cols.length]}" opacity="${R(.4, 1).toFixed(2)}"/>`; return s; }
function bokeh(n, cols, rmin = 6, rmax = 26, op = .18) { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${R(0, 400).toFixed(0)}" cy="${R(0, 300).toFixed(0)}" r="${R(rmin, rmax).toFixed(0)}" fill="${cols[i % cols.length]}" opacity="${R(op * .5, op).toFixed(2)}"/>`; return s; }
const DEFS = `<radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".38"/></filter><filter id="gw" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter><filter id="gw2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>`;
const FINISH = `<rect width="400" height="300" fill="url(#gl)"/><rect width="400" height="300" fill="url(#vg)"/><rect x="1.5" y="1.5" width="397" height="297" rx="18" fill="none" stroke="#14181c" stroke-width="3"/>`;
const wrap = (defs, body) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}${defs}</defs>${body}${FINISH}</svg>`;
const lg = (id, stops, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map((s, i) => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</linearGradient>`;
const cloud = (x, y, s, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><g fill="#cfe9ff"><circle cx="0" cy="8" r="20"/><circle cx="28" cy="2" r="26"/><circle cx="58" cy="10" r="19"/><rect x="-12" y="8" width="84" height="20" rx="10"/></g><g fill="#fff"><circle cx="0" cy="3" r="20"/><circle cx="28" cy="-4" r="26"/><circle cx="58" cy="5" r="19"/><rect x="-12" y="2" width="84" height="20" rx="10"/></g></g>`;

const art = {};

art['sky-hopper'] = () => { seed = 11; return wrap(
  lg('sk', [[0, '#1e90ff'], [.55, '#7fd8ff'], [1, '#ffe8b5']]) + lg('p', [[0, '#1f8a3a'], [.3, '#8ce99a'], [.6, '#40c057'], [1, '#2b8a3e']], 1, 0) +
  lg('gr', [[0, '#7bd957'], [1, '#4aa83a']]) + lg('sand', [[0, '#f0cf88'], [1, '#d9a85a']]) +
  `<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff9c4"/><stop offset=".5" stop-color="#ffe066" stop-opacity=".9"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient>`,
  `<rect width="400" height="300" fill="url(#sk)"/>
<circle cx="318" cy="70" r="92" fill="url(#sun)"/><circle cx="318" cy="70" r="34" fill="#fff6b0"/>
<g stroke="#fff" stroke-opacity=".22" stroke-width="10" stroke-linecap="round"><path d="M318 -10v30M318 120v30M238 70h30M368 70h30M262 14l22 22M352 104l22 22M374 14l-22 22M284 104l-22 22"/></g>
${cloud(30, 56, 1.1, .95)}${cloud(215, 130, .7, .8)}${cloud(300, 24, .55, .7)}
<path d="M0 235 Q60 170 130 215 T260 205 T400 220 V300H0Z" fill="#9fe0a8"/>
<path d="M0 255 Q80 205 170 245 T330 235 T400 250 V300H0Z" fill="#6fcf7c"/>
<g filter="url(#sh)"><rect x="236" y="-4" width="64" height="96" fill="url(#p)"/><rect x="229" y="72" width="78" height="26" rx="6" fill="url(#p)" stroke="#237a35" stroke-width="3"/>
<rect x="236" y="196" width="64" height="100" fill="url(#p)"/><rect x="229" y="190" width="78" height="26" rx="6" fill="url(#p)" stroke="#237a35" stroke-width="3"/></g>
<rect x="244" y="-4" width="8" height="76" fill="#fff" opacity=".35"/><rect x="244" y="218" width="8" height="78" fill="#fff" opacity=".35"/>
<rect y="268" width="400" height="32" fill="url(#sand)"/><rect y="262" width="400" height="14" fill="url(#gr)"/><path d="M0 276h400" stroke="#3b8f2c" stroke-width="3" opacity=".5"/>
<g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".65"><path d="M62 150h34M48 164h40M70 178h26"/></g>
<g transform="translate(150 150) rotate(-14)" filter="url(#sh)"><path d="M-30 4 L-48 -8 L-44 14Z" fill="#ff8c1a"/><ellipse rx="38" ry="32" fill="#ffd43b"/><ellipse cx="-4" cy="-14" rx="26" ry="12" fill="#fff" opacity=".35"/><ellipse cx="4" cy="14" rx="24" ry="14" fill="#fff0a8"/>
<path d="M30-4 L56 6 L30 16Z" fill="#ff8c1a"/><path d="M30 8 L52 7 L30 16Z" fill="#e8590c" opacity=".6"/><circle cx="16" cy="-12" r="13" fill="#fff"/><circle cx="20" cy="-11" r="6.5" fill="#1d1d2b"/><circle cx="22" cy="-13" r="2.2" fill="#fff"/><circle cx="26" cy="6" r="6" fill="#ff7a8a" opacity=".55"/>
<path d="M-8 4 Q-30 -6 -34 14 Q-14 22 4 12Z" fill="#ffb000" stroke="#e08a00" stroke-width="2"/></g>
${sparkle(112, 120, 1.3)}${sparkle(205, 188, 1)}${sparkle(48, 214, .9)}${sparkle(350, 160, .8, '#fff7b0')}
<g><circle cx="196" cy="106" r="13" fill="#ffd43b" stroke="#e8a900" stroke-width="3"/><rect x="193" y="99" width="6" height="14" rx="2" fill="#e8a900"/></g>
${text('+1', 186, 78, 24, '#fff', { stroke: '#1b6fd1', sw: 5, anchor: 'middle', rot: -6 })}`); };

art['number-merge'] = () => { seed = 23;
  const tile = (x, y, n, c1, c2, fs) => `<g filter="url(#sh)"><rect x="${x}" y="${y}" width="76" height="76" rx="14" fill="url(#${c1})"/><rect x="${x + 3}" y="${y + 3}" width="70" height="34" rx="11" fill="#fff" opacity=".22"/>${text(String(n), x + 38, y + 38 + fs * .36, fs, '#fff', { anchor: 'middle', stroke: c2, sw: 4 })}</g>`;
  return wrap(lg('bg', [[0, '#f7faf8'], [.55, '#e8f1ec'], [1, '#dce8e2']], 0, 1) + lg('t64', [[0, '#ff7aa8'], [1, '#f0245f']]) + lg('t128', [[0, '#ff7a6a'], [1, '#ff4d3a']]) + lg('t8', [[0, '#ffc78a'], [1, '#ff8a3d']]) + lg('t2048', [[0, '#5af0c0'], [1, '#00a89a']]) + lg('t32', [[0, '#7fd0ff'], [1, '#2850ff']]) + lg('t4', [[0, '#ffe58a'], [1, '#fcc419']]) +
    `<radialGradient id="hl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8f542" stop-opacity=".35"/><stop offset="1" stop-color="#c8f542" stop-opacity="0"/></radialGradient>`,
  `<rect width="400" height="300" fill="url(#bg)"/>${bokeh(8, ['#ff4d3a', '#2850ff', '#00a89a', '#c8f542'], 8, 28, .14)}
<circle cx="200" cy="150" r="120" fill="url(#hl)" opacity=".45"/>
<rect x="76" y="34" width="248" height="236" rx="26" fill="#dce4df" stroke="#14181c" stroke-width="3" filter="url(#sh)"/>
<g opacity=".25" fill="#fff"><rect x="90" y="48" width="94" height="94" rx="14"/><rect x="216" y="48" width="94" height="94" rx="14"/><rect x="90" y="162" width="94" height="94" rx="14"/><rect x="216" y="162" width="94" height="94" rx="14"/></g>
${tile(95, 53, 64, 't64', '#c2255c', 40).replace(/width="76" height="76"/, 'width="84" height="84"').replace('width="70" height="34"', 'width="78" height="38"')}
${tile(221, 53, 128, 't128', '#b83224', 32).replace(/width="76" height="76"/, 'width="84" height="84"').replace('width="70" height="34"', 'width="78" height="38"')}
${tile(95, 167, 8, 't8', '#c2540a', 44).replace(/width="76" height="76"/, 'width="84" height="84"').replace('width="70" height="34"', 'width="78" height="38"')}
<circle cx="263" cy="209" r="58" fill="#5af0c0" opacity=".45" filter="url(#gw)"/>
${tile(221, 167, 2048, 't2048', '#087f5b', 30).replace(/width="76" height="76"/, 'width="84" height="84"').replace('width="70" height="34"', 'width="78" height="38"')}
${sparkle(300, 160, 1.6, '#fff')}${sparkle(84, 30, 1.2, '#ffe066')}${sparkle(350, 70, 1.4, '#ff9ec8')}${sparkle(40, 220, 1, '#7ee8ff')}${sparkle(364, 246, 1.1, '#ffe066')}
<g><path d="M347 120l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd43b" stroke="#e8a900" stroke-width="2" stroke-linejoin="round"/></g>
<g fill="#ff4fa3"><rect x="40" y="90" width="10" height="5" rx="2" transform="rotate(30 45 92)"/><rect x="354" y="200" width="10" height="5" rx="2" transform="rotate(-40 359 202)"/></g><g fill="#29d8ff"><rect x="30" y="140" width="9" height="5" rx="2" transform="rotate(-20)"/><rect x="368" y="40" width="9" height="5" rx="2" transform="rotate(50 372 42)"/></g>`); };

art['neon-dash'] = () => { seed = 31;
  let sky = ''; for (let i = 0; i < 14; i++) { const x = i * 30 - 4, h = R(14, 52); sky += `<rect x="${x}" y="${150 - h}" width="${R(22, 34).toFixed(0)}" height="${h + 20}" fill="#1a0b4a"/>`; for (let k = 0; k < 6; k++) if (rnd() > .5) sky += `<rect x="${x + R(4, 18).toFixed(0)}" y="${(150 - h + 8 + k * 14).toFixed(0)}" width="4" height="6" fill="${rnd() > .5 ? '#ff4fd8' : '#29d8ff'}" opacity=".8"/>`; }
  let grid = ''; for (let i = -10; i <= 10; i++) grid += `<path d="M200 168L${200 + i * 70} 300"/>`; for (let j = 0; j < 7; j++) grid += `<path d="M0 ${(172 + Math.pow(j / 6, 2) * 130).toFixed(0)}H400"/>`;
  return wrap(lg('sk', [[0, '#0b0330'], [.5, '#4a1a8a'], [1, '#ff5ec4']]) + lg('sun', [[0, '#ffe066'], [.5, '#ff7a59'], [1, '#ff2e97']]) + lg('fl', [[0, '#2a0b57'], [1, '#07001f']]) +
  `<clipPath id="sc"><circle cx="200" cy="112" r="64"/></clipPath>`,
  `<rect width="400" height="300" fill="url(#sk)"/>${stars(60, 400, 300, 120, ['#fff', '#9ae6ff', '#ffb3f0'])}
<circle cx="200" cy="112" r="86" fill="#ff2e97" opacity=".4" filter="url(#gw)"/><g clip-path="url(#sc)"><rect x="130" y="42" width="140" height="140" fill="url(#sun)"/>${[0, 1, 2, 3, 4].map(i => `<rect x="130" y="${100 + i * 13}" width="140" height="${3 + i * 1.6}" fill="#4a1a8a"/>`).join('')}</g>
<path d="M0 150L50 112 90 150 140 120 190 150H0Z" fill="#2c0f66" opacity=".9"/><path d="M210 150L270 106 320 150 360 125 400 150Z" fill="#2c0f66" opacity=".9"/>
${sky}<rect y="150" width="400" height="150" fill="url(#fl)"/>
<g stroke="#ff4fd8" stroke-width="1.6" opacity=".9" fill="none">${grid}</g><path d="M0 168H400" stroke="#ff4fd8" stroke-width="3"/><path d="M0 168H400" stroke="#ff4fd8" stroke-width="9" opacity=".35" filter="url(#gw2)"/>
<g stroke="#29d8ff" stroke-linecap="round"><path d="M40 232h60" stroke-width="3" opacity=".25"/><path d="M20 244h90" stroke-width="3" opacity=".18"/></g>
<g fill="#ff2e97" stroke="#ffd0ee" stroke-width="2" stroke-linejoin="round"><path d="M290 238l15-42 15 42z" opacity=".95"/><path d="M322 238l12-32 12 32z"/></g><path d="M290 238l15-42 15 42zM322 238l12-32 12 32z" fill="none" stroke="#ff2e97" stroke-width="6" opacity=".5" filter="url(#gw2)"/>
<g fill="#ffd43b" stroke="#fff3a0" stroke-width="2"><circle cx="228" cy="124" r="9"/><circle cx="256" cy="106" r="9"/><circle cx="284" cy="116" r="9"/></g><g fill="#ffd43b" opacity=".5" filter="url(#gw2)"><circle cx="228" cy="124" r="11"/><circle cx="256" cy="106" r="11"/><circle cx="284" cy="116" r="11"/></g>
<g transform="translate(140 196) rotate(-12)"><rect x="-90" y="2" width="82" height="8" rx="4" fill="#29d8ff" opacity=".28"/><rect x="-70" y="16" width="62" height="8" rx="4" fill="#29d8ff" opacity=".2"/><rect x="-26" y="-26" width="52" height="52" rx="10" fill="#29d8ff" opacity=".6" filter="url(#gw)"/><g filter="url(#sh)"><rect x="-26" y="-26" width="52" height="52" rx="10" fill="#0b1e3d" stroke="#5ee9ff" stroke-width="4"/><rect x="-18" y="-18" width="36" height="36" rx="6" fill="#0f3a66"/><rect x="-12" y="-10" width="9" height="14" rx="3" fill="#aef2ff"/><rect x="5" y="-10" width="9" height="14" rx="3" fill="#aef2ff"/><rect x="-8" y="10" width="16" height="4" rx="2" fill="#aef2ff" opacity=".8"/></g></g>
${sparkle(60, 70, 1.2, '#9ae6ff')}${sparkle(350, 60, 1, '#ffb3f0')}${sparkle(176, 224, .9, '#fff')}`); };

art['brick-blitz'] = () => { seed = 41;
  const cols = [['#ff6b81', '#e03150'], ['#ffa94d', '#f76707'], ['#ffe066', '#f5b800'], ['#69db7c', '#2f9e44'], ['#4dabf7', '#1c7ed6']];
  let b = ''; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { if ((r === 3 && c === 2) || (r === 2 && c === 4) || (r === 4 && c === 5) || (r === 1 && c === 3)) continue; const x = 26 + c * 51, y = 28 + r * 24; b += `<g><rect x="${x}" y="${y}" width="46" height="19" rx="5" fill="url(#b${r})"/><rect x="${x + 2}" y="${y + 2}" width="42" height="6" rx="3" fill="#fff" opacity=".35"/></g>`; }
  return wrap(cols.map((c, i) => lg('b' + i, [[0, c[0]], [1, c[1]]])).join('') + lg('bg', [[0, '#14181c'], [.55, '#0d2226'], [1, '#004a44']]) + lg('pd', [[0, '#6ee8dc'], [1, '#00a89a']]) + `<radialGradient id="ball" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe14a"/></radialGradient>`,
  `<rect width="400" height="300" fill="url(#bg)"/>${stars(35, 400, 300, 300, ['#f7faf8', '#00a89a', '#c8f542'])}<circle cx="200" cy="260" r="140" fill="#00a89a" opacity=".12" filter="url(#gw)"/>
<g filter="url(#sh)">${b}</g>
<g fill="#ffd43b">${[[158, 86], [176, 100], [230, 94], [146, 100], [236, 112]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${R(1.5, 3).toFixed(1)}"/>`).join('')}</g>
<g stroke="#ffe066" stroke-linecap="round" opacity=".7"><path d="M262 214L228 176" stroke-width="12" opacity=".15"/><path d="M262 214L244 192" stroke-width="7" opacity=".3"/></g>
<circle cx="204" cy="162" r="22" fill="#ffd43b" opacity=".6" filter="url(#gw)"/><circle cx="204" cy="162" r="11" fill="url(#ball)"/>
<g opacity=".5"><circle cx="216" cy="178" r="8" fill="#ffd43b"/><circle cx="226" cy="192" r="6" fill="#ffd43b"/><circle cx="234" cy="203" r="4" fill="#ffd43b"/></g>
<g filter="url(#sh)"><rect x="122" y="252" width="132" height="16" rx="8" fill="url(#pd)"/><rect x="128" y="254" width="120" height="5" rx="2.5" fill="#fff" opacity=".6"/></g><rect x="118" y="250" width="140" height="20" rx="10" fill="#29d8ff" opacity=".5" filter="url(#gw)"/>
<g filter="url(#sh)"><rect x="296" y="196" width="48" height="22" rx="11" fill="#ff4fa3"/><rect x="299" y="198" width="42" height="8" rx="4" fill="#fff" opacity=".35"/>${text('x2', 320, 214, 15, '#fff', { anchor: 'middle' })}</g>
<g filter="url(#sh)"><rect x="52" y="190" width="42" height="22" rx="11" fill="#22c3e6"/><rect x="55" y="192" width="36" height="8" rx="4" fill="#fff" opacity=".35"/>${text('M', 73, 208, 15, '#fff', { anchor: 'middle' })}</g>
${sparkle(262, 118, 1.6)}${sparkle(112, 120, 1.1, '#ffe066')}${sparkle(350, 100, 1, '#9ae6ff')}`); };

art['snake-rush'] = () => { seed = 53;
  const pts = [[96, 214], [140, 214], [184, 214], [226, 206], [236, 168], [240, 128], [276, 114], [318, 112]];
  const path = 'M70 216H190Q232 216 234 176V138Q236 112 270 112H314';
  return wrap(lg('bg', [[0, '#2f8f4e'], [1, '#14532d']], 1, 1) + lg('sn', [[0, '#a9f58a'], [.5, '#4cd964'], [1, '#1f9d3f']]) + `<radialGradient id="ap" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".5" stop-color="#f03e3e"/><stop offset="1" stop-color="#a61e1e"/></radialGradient>
<pattern id="ck" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#fff" opacity=".0"/><rect width="25" height="25" fill="#fff" opacity=".06"/><rect x="25" y="25" width="25" height="25" fill="#fff" opacity=".06"/></pattern>`,
  `<rect width="400" height="300" fill="url(#bg)"/><rect width="400" height="300" fill="url(#ck)"/>${bokeh(8, ['#b2f2bb', '#fff3bf'], 10, 36, .1)}
<path d="${path}" fill="none" stroke="#0b3b1c" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" opacity=".35" transform="translate(0 8)"/>
<path d="${path}" fill="none" stroke="#1f9d3f" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${path}" fill="none" stroke="url(#sn)" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${path}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -8)" stroke-dasharray="1 0"/>
<path d="${path}" fill="none" stroke="#1b7f37" stroke-width="30" stroke-linecap="butt" stroke-dasharray="3 21" opacity=".6"/>
<g transform="translate(318 112)"><path d="M26 0h26M52 0l9-6M52 0l9 6" stroke="#ff3b5c" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse rx="26" ry="23" fill="url(#sn)" stroke="#1f9d3f" stroke-width="3"/><circle cx="6" cy="-12" r="9" fill="#fff"/><circle cx="6" cy="12" r="9" fill="#fff"/><circle cx="9" cy="-12" r="4.5" fill="#111"/><circle cx="9" cy="12" r="4.5" fill="#111"/><circle cx="10.5" cy="-13.5" r="1.5" fill="#fff"/><circle cx="10.5" cy="10.5" r="1.5" fill="#fff"/></g>
<circle cx="354" cy="196" r="30" fill="#ff5d5d" opacity=".5" filter="url(#gw)"/><g transform="translate(354 198)" filter="url(#sh)"><path d="M0-18Q4-30 14-32Q12-22 0-18Z" fill="#40c057" stroke="#2b8a3e" stroke-width="1.5"/><path d="M0-18v-6" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M0-16C-10-24-24-18-24-2 -24 14-12 24 0 20 12 24 24 14 24-2 24-18 10-24 0-16Z" fill="url(#ap)"/><ellipse cx="-10" cy="-6" rx="5" ry="8" fill="#fff" opacity=".5" transform="rotate(20 -10 -6)"/></g>
<g filter="url(#sh)"><path transform="translate(70 66) scale(1.9)" d="M0-14l4 9 10 1-7.5 6.5 2.5 10-9-5.5-9 5.5 2.5-10L-14-4l10-1z" fill="#ffd43b" stroke="#e8a900" stroke-width="1.5" stroke-linejoin="round"/></g>
${sparkle(110, 50, 1.2, '#fff')}${sparkle(380, 150, 1, '#fff3bf')}${sparkle(30, 150, .9, '#b2f2bb')}${sparkle(310, 246, 1.1, '#fff')}
${text('+10', 354, 150, 20, '#fff', { stroke: '#2b8a3e', sw: 4, anchor: 'middle', rot: -8 })}`); };

art['color-rush'] = () => { seed = 61;
  const btn = (x, y, id, hi) => `<g filter="url(#sh)"><rect x="${x}" y="${y}" width="150" height="62" rx="18" fill="url(#${id})"/><rect x="${x + 6}" y="${y + 5}" width="138" height="22" rx="11" fill="#fff" opacity=".3"/></g>`;
  return wrap(lg('bg', [[0, '#f7faf8'], [.55, '#e8f1ec'], [1, '#dce8e2']], 0, 1) + lg('rd', [[0, '#ff7a8a'], [1, '#ff4d3a']]) + lg('bl', [[0, '#6a8cff'], [1, '#2850ff']]) + lg('gn', [[0, '#7be08f'], [1, '#2f9e44']]) + lg('yl', [[0, '#ffe680'], [1, '#ffe14a']]) + lg('wash', [[0, '#2850ff'], [1, '#00a89a']], 1, 0),
  `<rect width="400" height="300" fill="url(#bg)"/><rect width="400" height="300" fill="url(#wash)" opacity=".08"/>${bokeh(10, ['#ff4d3a', '#2850ff', '#00a89a', '#c8f542'], 6, 24, .12)}
<g filter="url(#sh)"><rect x="40" y="26" width="320" height="108" rx="26" fill="#fff" stroke="#14181c" stroke-width="3"/><rect x="40" y="26" width="320" height="40" rx="26" fill="#f0f5f2"/></g>
${text('RED', 200, 108, 74, '#2850ff', { anchor: 'middle', stroke: '#14181c', sw: 0 })}
<rect x="62" y="116" width="276" height="9" rx="4.5" fill="rgba(20,24,28,.1)"/><rect x="62" y="116" width="186" height="9" rx="4.5" fill="#00a89a"/><circle cx="248" cy="120.5" r="7" fill="#fff" stroke="#14181c" stroke-width="3"/>
${btn(46, 152, 'rd')}${btn(204, 152, 'bl')}${btn(46, 224, 'gn')}${btn(204, 224, 'yl')}
<rect x="200" y="148" width="158" height="70" rx="22" fill="none" stroke="#fff" stroke-width="5" opacity=".95"/>
<g transform="translate(318 214) rotate(-12)" filter="url(#sh)"><path d="M0 0L0 32 8 25 14 38 21 35 15 22 26 21Z" fill="#ffe14a" stroke="#14181c" stroke-width="2.5" stroke-linejoin="round"/></g>
${sparkle(20, 140, 1.4, '#ffe066')}${sparkle(382, 100, 1.2, '#fff')}${sparkle(190, 198, 1, '#fff')}${sparkle(380, 270, 1.2, '#ff9ec8')}${sparkle(24, 280, 1, '#9ae6ff')}
<g><rect x="372" y="50" width="12" height="6" rx="3" fill="#ffd43b" transform="rotate(30 378 53)"/><rect x="18" y="80" width="12" height="6" rx="3" fill="#ff4fa3" transform="rotate(-30 24 83)"/><rect x="380" y="190" width="10" height="5" rx="2" fill="#29d8ff" transform="rotate(60 385 192)"/></g>`); };

art['stack-tower'] = () => { seed = 71;
  const blk = (x, y, w, h, hue, d = 16) => `<g><path d="M${x} ${y}h${w}v${h}h-${w}z" fill="hsl(${hue},78%,54%)"/><path d="M${x} ${y}l${d} -${d}h${w}l-${d} ${d}z" fill="hsl(${hue},80%,72%)"/><path d="M${x + w} ${y}l${d} -${d}v${h}l-${d} ${d}z" fill="hsl(${hue},78%,38%)"/><rect x="${x + 4}" y="${y + 3}" width="${w - 8}" height="5" rx="2.5" fill="#fff" opacity=".25"/></g>`;
  const cb = [[120, 262, 150, 190], [128, 232, 140, 215], [128, 202, 138, 240], [138, 172, 122, 265], [140, 142, 114, 290]];
  let skyl = ''; for (let i = 0; i < 12; i++) { const x = i * 36 - 8, h = R(30, 90); skyl += `<rect x="${x}" y="${300 - h}" width="${R(22, 34).toFixed(0)}" height="${h}" fill="#2a1060" opacity=".7"/>`; }
  return wrap(lg('sk', [[0, '#1d1260'], [.5, '#9a3ca8'], [1, '#ff9a6b']]) + `<radialGradient id="sn2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#ffb36b" stop-opacity=".6"/><stop offset="1" stop-color="#ff7a59" stop-opacity="0"/></radialGradient>`,
  `<rect width="400" height="300" fill="url(#sk)"/>${stars(40, 400, 300, 140)}<circle cx="86" cy="190" r="120" fill="url(#sn2)"/><circle cx="86" cy="190" r="34" fill="#ffe2a8"/>${skyl}
<g filter="url(#sh)">${cb.map(b => blk(b[0], b[1], b[2], 30, b[3])).join('')}</g>
<g transform="translate(300 156) rotate(24)" opacity=".95">${blk(0, 0, 36, 28, 320, 10)}</g>
<g filter="url(#sh)">${blk(176, 96, 114, 30, 330)}</g>
<path d="M200 56v26m-10-10l10 10 10-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
${text('PERFECT!', 150, 60, 26, '#ffe066', { anchor: 'middle', stroke: '#8a1f6b', sw: 6, rot: -8 })}
<ellipse cx="206" cy="146" rx="80" ry="10" fill="#fff" opacity=".35" filter="url(#gw2)"/>
${sparkle(300, 120, 1.5)}${sparkle(100, 130, 1.2, '#ffe066')}${sparkle(330, 220, 1.1, '#fff')}${sparkle(60, 60, 1, '#ffd0ee')}${sparkle(268, 96, 1, '#ffe066')}
<rect y="288" width="400" height="12" fill="#1a0b44"/>`); };

art['block-pop'] = () => { seed = 81;
  const C = [['#ff8a7a', '#d63a2a'], ['#ffd76a', '#e09a00'], ['#7be08f', '#2a9a4a'], ['#7aa6ff', '#2350d0'], ['#d9a1ff', '#8a3fd0'], ['#6ff0e2', '#00968a']];
  const blk = (x, y, ci, s = 30) => `<g><rect x="${x}" y="${y}" width="${s - 3}" height="${s - 3}" rx="6" fill="${C[ci][1]}"/><rect x="${x}" y="${y}" width="${s - 3}" height="${s - 7}" rx="6" fill="${C[ci][0]}"/><rect x="${x + 5}" y="${y + 4}" width="${s - 13}" height="5" rx="2.5" fill="#fff" opacity=".45"/></g>`;
  let b = ''; const L = ['33..10..', '332.10.4', '.22.1144', '5....4..', '55.3....', '000000..', '.1.2..55', '11222.5.'];
  L.forEach((row, r) => [...row].forEach((ch, c) => { b += ch === '.' ? `<rect x="${92 + c * 27}" y="${36 + r * 27}" width="24" height="24" rx="5" fill="#fff" opacity=".07"/>` : blk(92 + c * 27, 36 + r * 27, +ch, 27); }));
  return wrap(lg('bg', [[0, '#3a2a80'], [1, '#14102e']]), `<rect width="400" height="300" fill="url(#bg)"/>${bokeh(9, ['#ff6b5a', '#ffc94a', '#4f8bff', '#c77dff'], 8, 30, .16)}
<rect x="84" y="28" width="232" height="232" rx="16" fill="#000" opacity=".32"/><g filter="url(#sh)">${b}</g>
<rect x="92" y="171" width="216" height="24" rx="6" fill="#fff" opacity=".35" filter="url(#gw2)"/>
<g transform="translate(320 196) rotate(12)" filter="url(#sh)">${blk(0, 0, 3, 34)}${blk(31, 0, 3, 34)}${blk(31, 31, 3, 34)}</g>
<g transform="translate(22 186) rotate(-10)" filter="url(#sh)">${blk(0, 0, 4, 30)}${blk(0, 27, 4, 30)}${blk(27, 27, 4, 30)}</g>
${text('COMBO', 200, 290, 30, '#ffe066', { anchor: 'middle', stroke: '#8a1f6b', sw: 6, rot: -4 })}
${sparkle(330, 60, 1.5)}${sparkle(60, 80, 1.2, '#ffe066')}${sparkle(300, 180, 1, '#fff')}${sparkle(40, 150, .9, '#d9a1ff')}`); };

art['sudoku'] = () => { seed = 91;
  const g = [[5, 3, 0, 0, 7, 0, 0, 0, 0], [6, 0, 0, 1, 9, 5, 0, 0, 0], [0, 9, 8, 0, 0, 0, 0, 6, 0], [8, 0, 0, 0, 6, 0, 0, 0, 3], [4, 0, 0, 8, 0, 3, 0, 0, 1], [7, 0, 0, 0, 2, 0, 0, 0, 6]];
  let cells = '', S = 30, X = 65, Y = 22;
  g.forEach((row, r) => row.forEach((v, c) => {
    const hl = r === 2 || c === 4; cells += `<rect x="${X + c * S}" y="${Y + r * S}" width="${S}" height="${S}" fill="${r === 2 && c === 4 ? '#ffe14a' : hl ? '#e6eefc' : '#fff'}"/>`;
    if (v) cells += text(String(v), X + c * S + S / 2, Y + r * S + S / 2 + 8, 22, r === 4 && c === 3 ? '#2850ff' : '#14181c', { anchor: 'middle' });
  }));
  let lines = ''; for (let k = 0; k <= 9; k++) lines += `<path d="M${X + k * S} ${Y}V${Y + 6 * S}" stroke="#14181c" stroke-width="${k % 3 ? 1 : 3}" opacity="${k % 3 ? .3 : 1}"/>`;
  for (let k = 0; k <= 6; k++) lines += `<path d="M${X} ${Y + k * S}H${X + 9 * S}" stroke="#14181c" stroke-width="${k % 3 ? 1 : 3}" opacity="${k % 3 ? .3 : 1}"/>`;
  return wrap(lg('bg', [[0, '#f4f1ea'], [1, '#e3dccb']]), `<rect width="400" height="300" fill="url(#bg)"/>${bokeh(8, ['#2850ff', '#ffe14a', '#00a89a'], 10, 30, .12)}
<g filter="url(#sh)"><rect x="${X}" y="${Y}" width="${9 * S}" height="${6 * S}" fill="#fff"/>${cells}${lines}</g>
<rect x="${X}" y="${Y + 6 * S - 30}" width="${9 * S}" height="40" fill="url(#bg)" opacity=".0"/>
<g filter="url(#sh)">${[1, 2, 3, 4, 5].map((n, i) => `<rect x="${78 + i * 50}" y="222" width="42" height="52" rx="10" fill="${n === 4 ? '#c8f542' : '#fff'}" stroke="#14181c" stroke-width="3"/>${text(String(n), 99 + i * 50, 258, 28, '#2850ff', { anchor: 'middle' })}`).join('')}</g>
<g transform="translate(330 236) rotate(-25)" filter="url(#sh)"><rect x="-6" y="-46" width="12" height="70" rx="3" fill="#ffb000" stroke="#14181c" stroke-width="2.5"/><path d="M-6 24l6 14 6-14z" fill="#f2d2a0" stroke="#14181c" stroke-width="2.5" stroke-linejoin="round"/><rect x="-6" y="-52" width="12" height="10" rx="3" fill="#ff6fae" stroke="#14181c" stroke-width="2.5"/></g>
${sparkle(355, 60, 1.4, '#ffd43b')}${sparkle(30, 200, 1.1, '#2850ff', .6)}${sparkle(370, 150, .9, '#00a89a', .7)}`); };

art['mine-hunt'] = () => { seed = 101;
  const S = 36, X = 20, Y = 20; let t = '';
  const open = ['....11', '...12x', '..12..', '.12...', '.1....', '11....', ''];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 10; c++) {
    const row = open[r] || '', ch = c < row.length ? row[c] : null, chk = (r + c) % 2;
    if (ch !== null && ch !== 'x') { t += `<rect x="${X + c * S}" y="${Y + r * S}" width="${S}" height="${S}" fill="${chk ? '#e9d8b4' : '#f2e3c2'}"/>`; if (ch !== '.') t += text(ch, X + c * S + S / 2, Y + r * S + S / 2 + 8, 24, ch === '1' ? '#2850ff' : '#2f9e44', { anchor: 'middle' }); }
    else t += `<rect x="${X + c * S}" y="${Y + r * S}" width="${S}" height="${S}" fill="${chk ? '#7ccf5a' : '#8bd966'}"/><rect x="${X + c * S}" y="${Y + r * S}" width="${S}" height="4" fill="#fff" opacity=".2"/>`;
  }
  const flag = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-14" width="4" height="28" fill="#5a3b1c"/><path d="M2-14L20-6 2 2Z" fill="#ff4d3a" stroke="#b02a1c" stroke-width="1.5"/></g>`;
  return wrap(lg('bg', [[0, '#3d6b3a'], [1, '#1f3d22']]), `<rect width="400" height="300" fill="url(#bg)"/><g filter="url(#sh)">${t}</g>
${flag(X + 5 * S + 16, Y + 1 * S + 18)}${flag(X + 6 * S + 16, Y + 2 * S + 18)}
<g transform="translate(300 210)" filter="url(#sh)"><circle r="52" fill="#ffb000" opacity=".4" filter="url(#gw)"/><circle r="30" fill="#14181c"/><g stroke="#14181c" stroke-width="8" stroke-linecap="round"><path d="M-44 0H44M0-44V44M-31-31L31 31M31-31L-31 31"/></g><circle cx="-10" cy="-10" r="8" fill="#fff" opacity=".8"/></g>
${flag(110, 236, 2.2)}
${sparkle(370, 40, 1.3, '#ffe066')}${sparkle(250, 140, 1.1, '#fff')}${sparkle(40, 60, 1, '#fff')}`); };

art['memory-flip'] = () => { seed = 111;
  const card = (x, y, rot, face, inner) => `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#sh)"><rect x="-34" y="-44" width="68" height="88" rx="12" fill="${face ? '#fff' : '#2850ff'}" stroke="#14181c" stroke-width="3"/>${face ? inner : `<circle r="16" fill="#fff" opacity=".25"/>${text('?', 0, 10, 28, '#c8f542', { anchor: 'middle' })}`}</g>`;
  const star = '<path d="M0-22l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z" fill="#ffb000"/>';
  const heart = '<path d="M0 20C-28 2-20-22 0-10 20-22 28 2 0 20Z" fill="#ff4d3a"/>';
  return wrap(lg('bg', [[0, '#ffe8d6'], [1, '#ffb59a']]), `<rect width="400" height="300" fill="url(#bg)"/>${bokeh(10, ['#ff4d3a', '#2850ff', '#ffb000'], 10, 30, .14)}
${card(70, 90, -8, false)}${card(150, 84, 4, true, star)}${card(230, 92, -3, false)}${card(312, 86, 7, true, heart)}
${card(90, 206, 5, true, heart)}${card(172, 212, -6, false)}${card(252, 204, 3, true, star)}${card(330, 210, -5, false)}
<path d="M150 136Q200 170 252 158" fill="none" stroke="#14181c" stroke-width="3" stroke-dasharray="6 6"/>
${text('MATCH!', 200, 30, 26, '#fff', { anchor: 'middle', stroke: '#ff4d3a', sw: 6, rot: -3 })}
${sparkle(200, 150, 1.4, '#ffe066')}${sparkle(370, 140, 1.1, '#fff')}${sparkle(28, 150, 1, '#fff')}`); };

art['orbit-blaster'] = () => { seed = 121;
  return wrap(lg('bg', [[0, '#05021a'], [.6, '#1b0a3d'], [1, '#3a0d63']]) + `<radialGradient id="pl" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ff9ae6"/><stop offset="1" stop-color="#7c3aed"/></radialGradient>`,
  `<rect width="400" height="300" fill="url(#bg)"/>${stars(80, 400, 300, 300, ['#fff', '#9ae6ff', '#ffb3f0'])}
<circle cx="330" cy="70" r="70" fill="#ff4fd8" opacity=".25" filter="url(#gw)"/><circle cx="330" cy="70" r="46" fill="url(#pl)"/><ellipse cx="330" cy="72" rx="76" ry="14" fill="none" stroke="#ffd0ee" stroke-width="4" opacity=".7" transform="rotate(-14 330 72)"/>
<g fill="#8a7a66" filter="url(#sh)"><path d="M70 60l22-8 18 10 4 20-16 14-22-2-10-16z"/><path d="M250 150l14-6 12 8 2 14-12 8-14-2-6-12z"/></g>
<g transform="translate(150 150)" filter="url(#sh)"><path d="M0 16L16-10 0-4-16-10Z" fill="#ff4fd8"/><rect x="-3" y="-2" width="6" height="6" fill="#fff"/></g>
<g fill="#c8f542"><rect x="196" y="120" width="5" height="18" rx="2"/><rect x="196" y="160" width="5" height="18" rx="2"/><rect x="176" y="150" width="5" height="18" rx="2" transform="rotate(-14 178 158)"/><rect x="216" y="150" width="5" height="18" rx="2" transform="rotate(14 218 158)"/></g>
<g transform="translate(200 242)" filter="url(#sh)"><path d="M-9 26L0 50 9 26Z" fill="#ff8a3d"/><path d="M-5 26L0 40 5 26Z" fill="#ffe14a"/><path d="M0-34L28 26 0 16-28 26Z" fill="#29d8ff" stroke="#0b6f8a" stroke-width="2"/><ellipse cy="-4" rx="7" ry="13" fill="#fff"/></g>
<circle cx="200" cy="242" r="56" fill="#29d8ff" opacity=".18" filter="url(#gw)"/>
${text('WAVE 5', 80, 270, 26, '#ffe066', { anchor: 'middle', stroke: '#7c3aed', sw: 6, rot: -6 })}
${sparkle(110, 140, 1.3)}${sparkle(300, 220, 1.1, '#ffb3f0')}${sparkle(40, 220, 1, '#9ae6ff')}`); };

art['solitaire'] = () => { seed = 131;
  const heart = (x, y, r, f) => `<path d="M${x} ${y + r}C${x - r * 1.6} ${y - r * .1} ${x - r * .6} ${y - r * 1.3} ${x} ${y - r * .4}C${x + r * .6} ${y - r * 1.3} ${x + r * 1.6} ${y - r * .1} ${x} ${y + r}Z" fill="${f}"/>`;
  const spade = (x, y, r, f) => `<path d="M${x} ${y - r}C${x + r * 1.6} ${y + r * .1} ${x + r * .6} ${y + r * 1.1} ${x} ${y + r * .35}C${x - r * .6} ${y + r * 1.1} ${x - r * 1.6} ${y + r * .1} ${x} ${y - r}ZM${x} ${y + r * .2}L${x + r * .35} ${y + r}H${x - r * .35}Z" fill="${f}"/>`;
  const diam = (x, y, r, f) => `<path d="M${x} ${y - r}L${x + r * .75} ${y}L${x} ${y + r}L${x - r * .75} ${y}Z" fill="${f}"/>`;
  const card = (x, y, rot, rk, suit, col) => `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#sh)"><rect x="-38" y="-54" width="76" height="108" rx="9" fill="#fff" stroke="#14181c" stroke-width="2.5"/>${text(rk, -30, -30, 22, col)}${suit(0, 8, 20, col)}</g>`;
  const back = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#sh)"><rect x="-38" y="-54" width="76" height="108" rx="9" fill="#2850ff" stroke="#14181c" stroke-width="2.5"/><rect x="-31" y="-47" width="62" height="94" rx="5" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><circle r="12" fill="#c8f542" opacity=".6"/></g>`;
  return wrap(`<radialGradient id="fl" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#2aa66a"/><stop offset="1" stop-color="#0b4428"/></radialGradient>`, `<rect width="400" height="300" fill="url(#fl)"/>${bokeh(6, ['#fff'], 20, 50, .05)}
${back(70, 92, -6)}${back(76, 96, -2)}
${card(300, 90, 8, 'A', spade, '#14181c')}${card(160, 112, -4, 'K', heart, '#e03131')}${card(178, 150, 2, 'Q', spade, '#14181c')}${card(196, 190, -3, 'J', diam, '#e03131')}
${card(330, 214, -10, 'A', heart, '#e03131')}
${sparkle(250, 50, 1.4, '#ffe066')}${sparkle(370, 140, 1.1, '#fff')}${sparkle(40, 220, 1, '#fff')}`); };

art['four-in-a-row'] = () => { seed = 141;
  let holes = '', discs = '';
  const B = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 2, 0, 0, 0], [0, 0, 1, 2, 0, 0, 0], [0, 1, 2, 1, 0, 0, 0], [1, 2, 2, 1, 0, 2, 0], [1, 2, 1, 1, 2, 1, 0]];
  const S = 38, X = 67, Y = 50;
  B.forEach((row, r) => row.forEach((v, c) => { const cx = X + c * S + S / 2, cy = Y + r * S + S / 2; holes += `<circle cx="${cx}" cy="${cy}" r="15" fill="#0d1433"/>`; if (v) discs += `<circle cx="${cx}" cy="${cy}" r="15" fill="${v === 1 ? '#ff4d3a' : '#ffd43b'}"/><circle cx="${cx}" cy="${cy}" r="10" fill="${v === 1 ? '#c92a1a' : '#e0a800'}"/><circle cx="${cx - 5}" cy="${cy - 5}" r="3.5" fill="#fff" opacity=".4"/>`; }));
  return wrap(lg('bg', [[0, '#2a3f9a'], [1, '#0d1433']]), `<rect width="400" height="300" fill="url(#bg)"/>${stars(30, 400, 300, 300)}
<g filter="url(#sh)"><rect x="${X - 10}" y="${Y - 10}" width="${7 * S + 20}" height="${6 * S + 20}" rx="16" fill="#2850ff" stroke="#14181c" stroke-width="3"/>${holes}${discs}</g>
<path d="M${X + 0.5 * S} ${Y + 5.5 * S}L${X + 3.5 * S} ${Y + 2.5 * S}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>
<g transform="translate(${X + 4.5 * S} 26)" filter="url(#sh)"><circle r="16" fill="#ff4d3a"/><circle r="10" fill="#c92a1a"/></g>
<path d="M${X + 4.5 * S} 46v10m-6-6 6 6 6-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
${sparkle(40, 60, 1.3, '#ffe066')}${sparkle(370, 230, 1.1, '#fff')}${sparkle(360, 60, 1, '#ffd43b')}`); };

art['daily-word'] = () => { seed = 151;
  const C = { 2: '#2fd27a', 1: '#ffc93d', 0: '#3a3660' };
  const row = (y, w, st, rot = 0) => w.split('').map((ch, i) => `<g transform="translate(${92 + i * 46} ${y}) rotate(${rot})" filter="url(#sh)"><rect x="-20" y="-20" width="40" height="40" rx="8" fill="${st == null ? '#221d44' : C[st[i]]}" stroke="${st == null ? '#6b62b0' : 'none'}" stroke-width="2"/>${text(ch, 0, 11, 28, st && st[i] === 1 ? '#2a1d00' : '#fff', { anchor: 'middle' })}</g>`).join('');
  return wrap(lg('bg', [[0, '#2a2266'], [1, '#0f0b2a']]), `<rect width="400" height="300" fill="url(#bg)"/>${stars(30, 400, 300, 300, ['#fff', '#c6ff3d'])}
${row(70, 'CRANE', [0, 1, 0, 0, 2])}${row(122, 'SHORE', [0, 0, 1, 2, 2])}${row(174, 'ROUTE', [2, 2, 2, 2, 2])}
${row(226, '     ', null)}
${text('DAILY', 322, 268, 26, '#c6ff3d', { anchor: 'middle', stroke: '#14122a', sw: 6, rot: -8 })}
${sparkle(355, 60, 1.4, '#ffe066')}${sparkle(40, 140, 1.1, '#fff')}${sparkle(360, 180, 1, '#2fd27a')}`); };

art['tile-match'] = () => { seed = 161;
  const T = ['#ffe3e0', '#fff6c9', '#efe2ff', '#e4f8d6', '#dcf4ff'];
  const ico = [
    '<circle r="11" fill="#e8384f"/><path d="M0-11c2-6 6-8 9-8" stroke="#5a3" stroke-width="3" fill="none"/>',
    '<path d="M0-13l3.8 8 8.7 1.2-6.3 6 1.6 8.6L0 6.6-7.8 10.8l1.6-8.6-6.3-6 8.7-1.2z" fill="#ffb000"/>',
    '<g fill="#8e44ad"><circle cx="-5" cy="-5" r="5"/><circle cx="5" cy="-5" r="5"/><circle cy="3" r="5"/><circle cx="-5" cy="3" r="5"/><circle cx="5" cy="3" r="5"/><circle cy="10" r="5"/></g>',
    '<path d="M-12 4a12 12 0 0 1 24 0z" fill="#e8384f"/><circle cx="-4" cy="-2" r="2.5" fill="#fff"/><circle cx="5" cy="0" r="2" fill="#fff"/><rect x="-4" y="4" width="8" height="9" rx="3" fill="#f3e6dc"/>',
    '<path d="M0-13l11 13-11 13-11-13z" fill="#3d9bff"/><path d="M0-13l5 13-5 13" fill="#9fd0ff"/>'];
  const tile = (x, y, k, dim) => `<g transform="translate(${x} ${y})" filter="url(#sh)"><rect x="-24" y="-22" width="48" height="54" rx="9" fill="#7a5b3a"/><rect x="-24" y="-27" width="48" height="54" rx="9" fill="${T[k]}" stroke="#5a4128" stroke-width="1.5"/><g transform="translate(0 0)">${ico[k]}</g>${dim ? '<rect x="-24" y="-27" width="48" height="54" rx="9" fill="#0a1e19" opacity=".5"/>' : ''}</g>`;
  let b = '';
  [[110, 70, 2, 1], [160, 70, 3, 1], [210, 70, 4, 1], [260, 70, 0, 1], [135, 100, 1, 0], [185, 100, 0, 0], [235, 100, 2, 0], [110, 130, 4, 1], [285, 130, 3, 1], [160, 160, 3, 0], [210, 160, 1, 0], [260, 160, 4, 0]].forEach(t => b += tile(...t));
  let tray = `<rect x="70" y="214" width="260" height="66" rx="14" fill="#000" opacity=".35"/>`;
  [0, 0, 1, 1].forEach((k, i) => tray += tile(108 + i * 54, 250, k, 0));
  return wrap(lg('bg', [[0, '#2b8a6e'], [1, '#0f3a31']]), `<rect width="400" height="300" fill="url(#bg)"/>${bokeh(8, ['#fff'], 14, 40, .07)}${b}${tray}
${text('x3', 345, 70, 30, '#ffe066', { anchor: 'middle', stroke: '#14181c', sw: 6, rot: 10 })}${sparkle(40, 60, 1.3, '#ffe066')}${sparkle(360, 200, 1.1, '#fff')}`); };

art['bubble-pop'] = () => { seed = 171;
  const COL = ['#ff4d6d', '#ffc93d', '#2fd27a', '#3d9bff', '#b06bff'];
  const bub = (x, y, c, r = 19) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#b${c})"/><circle cx="${x - r * .35}" cy="${y - r * .4}" r="${r * .25}" fill="#fff" opacity=".8"/></g>`;
  let defs = COL.map((c, i) => `<radialGradient id="b${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".7"/></radialGradient>`).join('');
  let b = '';
  const L = [[0, 0, 1, 1, 3, 3, 4, 4, 2, 2], [0, 1, 1, 3, 3, 4, 2, 2, 0], [2, 2, 0, 0, 4, 1, 1, 3, 3, 0], [4, 2, 0, 3, 1, 1, 0, 3]];
  L.forEach((row, r) => row.forEach((c, i) => { b += bub(20 + i * 40 + (r % 2 ? 20 : 0) + (r === 3 ? 40 : 0), 20 + r * 34, c); }));
  return wrap(lg('bg', [[0, '#2a3d9a'], [1, '#0b1030']]) + defs, `<rect width="400" height="300" fill="url(#bg)"/>${b}
<g fill="#fff" opacity=".6"><circle cx="200" cy="246" r="3"/><circle cx="212" cy="222" r="3"/><circle cx="224" cy="198" r="3"/><circle cx="236" cy="174" r="3"/><circle cx="248" cy="150" r="3"/></g>
<path d="M150 300a50 50 0 0 1 100 0z" fill="#2d3a85"/>${bub(200, 268, 1, 22)}
${bub(266, 128, 3)}${bub(300, 170, 0, 14)}${bub(330, 150, 4, 10)}
${text('POP!', 300, 236, 34, '#ffe066', { anchor: 'middle', stroke: '#ff4d6d', sw: 7, rot: -10 })}${sparkle(80, 200, 1.3, '#fff')}${sparkle(360, 250, 1, '#ffe066')}`); };

art['water-sort'] = () => { seed = 181;
  const P = ['#ff4d6d', '#3d9bff', '#2fd27a', '#ffc93d', '#b06bff'];
  const tube = (x, y, cols, lift) => { const h = 150; y -= lift ? 22 : 0; let fill = cols.map((c, k) => `<rect x="${x}" y="${y + h - 6 - (k + 1) * 34}" width="44" height="35" fill="${P[c]}"/>`).join('');
    const path = `M${x} ${y}V${y + h - 22}a22 22 0 0 0 44 0V${y}`;
    return `<g filter="url(#sh)"><clipPath id="t${x}"><path d="${path}"/></clipPath><g clip-path="url(#t${x})"><rect x="${x}" y="${y}" width="44" height="${h}" fill="#fff" opacity=".08"/>${fill}<rect x="${x + 7}" y="${y + 8}" width="6" height="${h - 30}" fill="#fff" opacity=".22"/></g><path d="${path}" fill="none" stroke="${lift ? '#c6ff3d' : '#fff'}" stroke-opacity="${lift ? 1 : .6}" stroke-width="3"/><rect x="${x - 5}" y="${y - 6}" width="54" height="8" rx="4" fill="${lift ? '#c6ff3d' : '#fff'}" opacity="${lift ? 1 : .6}"/></g>`; };
  return wrap(lg('bg', [[0, '#3a2a7a'], [1, '#0c0a20']]), `<rect width="400" height="300" fill="url(#bg)"/>${bokeh(8, ['#b06bff', '#3d9bff'], 12, 40, .15)}
${tube(40, 110, [0, 1, 0, 2])}${tube(104, 110, [3, 3, 1, 1], true)}${tube(168, 110, [2, 2, 2])}${tube(232, 110, [4, 0, 3])}${tube(296, 110, [4, 4, 4, 4])}
<path d="M126 82Q170 30 190 116" stroke="#3d9bff" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M308 84l7 7 13-14" stroke="#c6ff3d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${text('SORT!', 330, 50, 28, '#ffe066', { anchor: 'middle', stroke: '#14122a', sw: 6, rot: 8 })}
${sparkle(60, 60, 1.3, '#ffe066')}${sparkle(370, 250, 1, '#fff')}`); };

module.exports = art;
