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

function makeIconPng(size, maskable = false) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const cx = size / 2;
  const cy = size / 2;
  const outerR = maskable ? size * 0.52 : size * 0.44;
  const circleR = maskable ? size * 0.25 : size * 0.29;
  const dotR = maskable ? size * 0.08 : size * 0.095;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      // Default terracotta background (#C86D3B)
      let r = 200;
      let g = 109;
      let b = 59;
      let a = 255;

      // Soft rounded corner mask for non-maskable icons
      if (!maskable) {
        const corner = size * 0.2;
        const rx = Math.max(0, Math.abs(dx) - (cx - corner));
        const ry = Math.max(0, Math.abs(dy) - (cy - corner));
        if (Math.hypot(rx, ry) > corner) {
          a = 0;
        }
      }

      if (a > 0) {
        // Subtle warm ring
        if (dist <= outerR && dist >= outerR * 0.91) {
          r = 250;
          g = 246;
          b = 240;
        }
        // Cream center medallion
        if (dist <= circleR) {
          r = 250;
          g = 246;
          b = 240;
        }
        // Terracotta inner leaf/quill silhouette
        const qx = dx / circleR;
        const qy = dy / circleR;
        if (dist <= circleR && qx + qy > -0.25 && qx + qy < 0.72 && Math.abs(qx - qy * 0.8) < 0.42) {
          r = 200;
          g = 109;
          b = 59;
        }
        // Golden sun dot top-right of center
        if (Math.hypot(dx - circleR * 0.42, dy + circleR * 0.42) <= dotR) {
          r = 230;
          g = 162;
          b = 60;
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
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
console.log('Generated Dear 2027 PWA PNG icons.');
