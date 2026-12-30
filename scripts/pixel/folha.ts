// Folha de validação da T3 (bloco pixel 2D): desenha as cenas de `src/pixel/extras.ts` e grava cada uma como PNG,
// ampliada 3× sem suavizar. A montagem com os nomes é feita por `folha.py`.
// Uso: npx rolldown scripts/pixel/folha.ts --file /tmp/folha.mjs --format esm --platform node && node /tmp/folha.mjs <pasta>
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { SCENES } from '../../src/pixel/extras';

const out = process.argv[2] ?? 'folha';
mkdirSync(out, { recursive: true });
const crcTable = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array): number => { let c = 0xffffffff; for (const v of b) c = (crcTable[(c ^ v) & 255] as number) ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(w: number, h: number, rgba: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (type: string, data: Buffer): Buffer => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const K = 3;
SCENES.forEach((s, i) => {
  const img = s.draw(), W = img.w * K, H = img.h * K, big = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = ((Math.floor(y / K) * img.w + Math.floor(x / K)) * 4), p = (y * W + x) * 4;
    big[p] = img.d[o] as number; big[p + 1] = img.d[o + 1] as number; big[p + 2] = img.d[o + 2] as number; big[p + 3] = 255;
  }
  writeFileSync(`${out}/${String(i + 1).padStart(2, '0')}.png`, png(W, H, big));
});
writeFileSync(`${out}/nomes.json`, JSON.stringify(SCENES.map((s) => s.name)));
console.log(SCENES.length, 'cenas');
