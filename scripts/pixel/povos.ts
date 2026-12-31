// Folha dos povos (M4): gente, cabanas, tendas, fogueira, estandarte, cerca e lenha. Uso: node povos.mjs saida.png escala
import type { Img } from '../../src/pixel/raster';
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { peopleArt } from '../../src/pixel/people-art';

const out = process.argv[2] ?? 'povos.png', K = Number(process.argv[3] ?? 4);
const a = peopleArt();
const sel = [...Array(20).keys()].map((i) => a.person + i * 8 * 4 % (a.hut - a.person)).concat([1, 2, 3].map((f) => a.person + f), [0, 1, 2, 3].map((i) => a.hut + i), [a.tent, a.tent + 1, a.fire, a.fire + 1, a.fire + 2, a.banner, a.banner + 4, a.banner + 8, a.fence, a.fenceSide, a.gate, a.logs]);
const W0 = 230, items: { i: number; x: number; y: number }[] = [];
let x = 2, y = 2, row = 0;
for (const i of sel) { const m = a.list[i] as Img; if (x + m.w > W0) { x = 2; y += row + 3; row = 0; } items.push({ i, x, y }); x += m.w + 3; row = Math.max(row, m.h); }
const H0 = y + row + 2, W = W0 * K, H = H0 * K, px = new Uint8Array(W * H * 3);
for (let q = 0; q < W * H; q++) { px[q * 3] = 118; px[q * 3 + 1] = 134; px[q * 3 + 2] = 70; }
for (const it of items) {
  const m = a.list[it.i] as Img;
  for (let yy = 0; yy < m.h; yy++) for (let xx = 0; xx < m.w; xx++) {
    const o = (yy * m.w + xx) * 4;
    if ((m.d[o + 3] as number) < 100) continue;
    for (let p = 0; p < K; p++) for (let b = 0; b < K; b++) { const q = (((it.y + yy) * K + p) * W + (it.x + xx) * K + b) * 3; px[q] = m.d[o] as number; px[q + 1] = m.d[o + 1] as number; px[q + 2] = m.d[o + 2] as number; }
  }
}
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let r = 0; r < H; r++) { raw[r * (W * 3 + 1)] = 0; Buffer.from(px.buffer, r * W * 3, W * 3).copy(raw, r * (W * 3 + 1) + 1); }
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b: Buffer): number => { let c = -1; for (const v of b) c = (crcT[(c ^ v) & 255] as number) ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t: string, d: Buffer): Buffer => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(out, W, H);
