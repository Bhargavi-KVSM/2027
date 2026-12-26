import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function blend(bg, fg, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [
    Math.round(lerp(bg[0], fg[0], a)),
    Math.round(lerp(bg[1], fg[1], a)),
    Math.round(lerp(bg[2], fg[2], a)),
  ];
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/**
 * Generates crisp "Open Journal + Golden Sun" PNG icons for Dear 2027.
 */
function makeIconPng(size, maskable = false) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const scale = maskable ? 0.78 : 0.92;
  const cx = size / 2;
  const cy = size / 2;

  const rays = [
    [0, -0.57, 0, -0.47],
    [-0.31, -0.46, -0.24, -0.38],
    [0.31, -0.46, 0.24, -0.38],
    [-0.48, -0.22, -0.39, -0.18],
    [0.48, -0.22, 0.39, -0.18],
  ];

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;

      // Soft rounded-square mask for non-maskable icons
      let alpha = 255;
      if (!maskable) {
        const corner = size * 0.22;
        const rx = Math.max(0, Math.abs(dx) - (cx - corner));
        const ry = Math.max(0, Math.abs(dy) - (cy - corner));
        if (Math.hypot(rx, ry) > corner) alpha = 0;
      }

      if (alpha === 0) {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
        continue;
      }

      // Normalized coordinates centered at icon center (-1..1)
      const nx = (dx / (size * 0.5)) / scale;
      const ny = (dy / (size * 0.5)) / scale;

      // Background warm terracotta diagonal gradient (#D47A45 -> #A85128)
      const gradT = (x + y) / (size * 2);
      let color = [
        Math.round(lerp(212, 168, gradT)),
        Math.round(lerp(122, 81, gradT)),
        Math.round(lerp(69, 40, gradT)),
      ];

      // Subtle golden sun halo
      const sunCx = 0;
      const sunCy = -0.06;
      const sunDist = Math.hypot(nx - sunCx, ny - sunCy);
      if (sunDist < 0.48) {
        color = blend(color, [255, 212, 121], 0.16 * (1 - sunDist / 0.48));
      }

      // Delicate sun rays
      for (const [x1, y1, x2, y2] of rays) {
        if (distToSegment(nx, ny, x1, y1, x2, y2) <= 0.024) {
          color = [255, 214, 125];
        }
      }

      // Rising golden sun circle
      if (sunDist <= 0.29) {
        const st = (ny - (sunCy - 0.29)) / 0.58;
        color = [
          Math.round(lerp(255, 230, st)),
          Math.round(lerp(214, 162, st)),
          Math.round(lerp(125, 60, st)),
        ];
      }

      // Open Journal geometry (dark espresso cover + cream left page + oatmeal right page)
      const ax = Math.abs(nx);
      if (ax <= 0.62) {
        const t = ax / 0.62;
        const pageTop = 0.14 - 0.09 * Math.sin(t * Math.PI * 0.85);
        const pageBottom = 0.47 - 0.09 * Math.sin(t * Math.PI * 0.85);
        const coverTop = pageTop + 0.05;
        const coverBottom = pageBottom + 0.09;

        // Leather cover
        if (ny >= coverTop && ny <= coverBottom && ax <= 0.61) {
          color = [59, 47, 47];
        }

        // Cream pages
        if (ny >= pageTop && ny <= pageBottom && ax >= 0.015 && ax <= 0.55) {
          color = nx < 0 ? [250, 246, 240] : [243, 236, 225];
          // Delicate horizontal writing lines on each page
          const relY = ny - pageTop;
          if (ax >= 0.11 && ax <= 0.45 && (Math.abs(relY - 0.12) < 0.012 || Math.abs(relY - 0.22) < 0.012)) {
            color = blend(color, [200, 109, 59], 0.35);
          }
        }

        // Center spine crease
        if (ax < 0.016 && ny >= pageTop && ny <= pageBottom + 0.04) {
          color = [59, 47, 47];
        }
      }

      raw[idx] = color[0];
      raw[idx + 1] = color[1];
      raw[idx + 2] = color[2];
      raw[idx + 3] = alpha;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

fs.writeFileSync(path.join(outDir, 'icon-192.png'), makeIconPng(192, false));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), makeIconPng(512, false));
fs.writeFileSync(path.join(outDir, 'icon-maskable-512.png'), makeIconPng(512, true));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), makeIconPng(180, true));
console.log('Generated Open Journal + Golden Sun PNG icons for Dear 2027.');
