// Rasterize favicon.svg into PWA PNG icons (192 / 512) using pure Node + PNG encoding.
// Usage: node tools/make-icons.js
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const ROOT = path.join(__dirname, '..');

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function pngRGB(w, h, rgba) {
  const rows = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    rows[y * (w * 4 + 1)] = 0;
    rgba.copy(rows, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

function drawIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const set = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; rgba[i + 3] = a;
  };
  const fillRoundRect = (x0, y0, w, h, rad, r, g, b) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x0 + x, py = y0 + y;
      let inside = true;
      if (x < rad && y < rad) inside = (x - rad) ** 2 + (y - rad) ** 2 <= rad * rad;
      else if (x >= w - rad && y < rad) inside = (x - (w - rad - 1)) ** 2 + (y - rad) ** 2 <= rad * rad;
      else if (x < rad && y >= h - rad) inside = (x - rad) ** 2 + (y - (h - rad - 1)) ** 2 <= rad * rad;
      else if (x >= w - rad && y >= h - rad) inside = (x - (w - rad - 1)) ** 2 + (y - (h - rad - 1)) ** 2 <= rad * rad;
      if (inside) set(px, py, r, g, b);
    }
  };
  // transparent outside; coral rounded square like favicon
  const m = Math.round(size * 0.03);
  const rad = Math.round(size * 0.22);
  fillRoundRect(m, m, size - m * 2, size - m * 2, rad, 255, 77, 58); // #ff4d3a
  // white play triangle
  const cx = size * 0.42, cy = size * 0.5, s = size * 0.28;
  for (let y = -s; y <= s; y++) {
    const t = (y + s) / (2 * s);
    const half = s * 0.55 * (1 - Math.abs(2 * t - 1) * 0.15);
    const x0 = cx - s * 0.15;
    for (let x = 0; x <= half * 1.7; x++) {
      const yy = cy + y;
      if (x / (half * 1.7) >= Math.abs(y) / s * 0.92) set(Math.round(x0 + x), Math.round(yy), 255, 255, 255);
    }
  }
  // lime stamp bottom-right
  const bx = Math.round(size * 0.62), by = Math.round(size * 0.62), bw = Math.round(size * 0.22);
  fillRoundRect(bx, by, bw, bw, Math.round(bw * 0.28), 200, 245, 66); // #c8f542
  // ink stroke on stamp
  for (let y = 0; y < bw; y++) for (let x = 0; x < bw; x++) {
    const edge = x < 3 || y < 3 || x >= bw - 3 || y >= bw - 3;
    const corner = (x < bw * 0.28 && y < bw * 0.28 && (x - bw * 0.28) ** 2 + (y - bw * 0.28) ** 2 > (bw * 0.28 - 3) ** 2)
      || (x >= bw * 0.72 && y < bw * 0.28 && (x - bw * 0.72) ** 2 + (y - bw * 0.28) ** 2 > (bw * 0.28 - 3) ** 2)
      || (x < bw * 0.28 && y >= bw * 0.72 && (x - bw * 0.28) ** 2 + (y - bw * 0.72) ** 2 > (bw * 0.28 - 3) ** 2)
      || (x >= bw * 0.72 && y >= bw * 0.72 && (x - bw * 0.72) ** 2 + (y - bw * 0.72) ** 2 > (bw * 0.28 - 3) ** 2);
    if (edge || corner) {
      const px = bx + x, py = by + y;
      // only paint stroke pixels that sit on stamp area
      const i = (py * size + px) * 4;
      if (rgba[i + 1] > 200) set(px, py, 20, 24, 28);
    }
  }
  return pngRGB(size, size, rgba);
}

for (const size of [192, 512]) {
  const out = path.join(ROOT, 'assets', 'img', `icon-${size}.png`);
  fs.writeFileSync(out, drawIcon(size));
  console.log('Wrote', out);
}
