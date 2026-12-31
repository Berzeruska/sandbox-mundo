// Folha dos míticos: uma linha por criatura, os 10 quadros, com espaço para os grandes. Uso: node miticos.mjs saida.png escala
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { BEAST_FRAMES } from '../../src/pixel/beasts';
import { mythicFrame } from '../../src/pixel/mythic-art';

const out = process.argv[2] ?? 'miticos.png', K = Number(process.argv[3] ?? 3);
const ids = (process.argv[4] ?? 'dragao,kraken,baleiaBranca,cthulhu,dagon,shoggoth,coisasAntigas,migo,cor,nyarlathotep,yogSothoth,azathoth').split(',');
const CW = 100, CH = 82, W = CW * BEAST_FRAMES.length * K, H = CH * ids.length * K, px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) { const y = Math.floor(i / W); px[i * 3] = 196; px[i * 3 + 1] = 184; px[i * 3 + 2] = 128; if (Math.floor(y / K) % CH === CH - 2) { px[i * 3] = 150; px[i * 3 + 1] = 140; px[i * 3 + 2] = 96; } }
ids.forEach((id, r) => BEAST_FRAMES.forEach((f, c) => {
  const img = mythicFrame(id, f), ox = c * CW + Math.round(CW / 2 - img.ax), oy = r * CH + (CH - 2) - img.ay;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const o = (y * img.w + x) * 4;
    if ((img.d[o + 3] as number) < 100) continue;
    for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) {
      const X = (ox + x) * K + b, Y = (oy + y) * K + a;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const q = (Y * W + X) * 3; px[q] = img.d[o] as number; px[q + 1] = img.d[o + 1] as number; px[q + 2] = img.d[o + 2] as number;
    }
  }
}));
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1); }
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b: Buffer): number => { let c = -1; for (const v of b) c = (crcT[(c ^ v) & 255] as number) ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t: string, d: Buffer): Buffer => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(out, W, H);
