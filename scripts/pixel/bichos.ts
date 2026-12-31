// Folha de conferência dos bichos desenhados em grade (`src/pixel/beasts.ts`): cada espécie numa linha, todos os quadros,
// sobre o chão da savana, ampliada K vezes sem suavizar. Grava PNG.
// Uso: npx rolldown scripts/pixel/bichos.ts --file /tmp/b.mjs --format esm --platform node && node /tmp/b.mjs <saida.png> [K] [espécies,...]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { BEAST_FRAMES, beastFrame as landFrame, BEAST_IDS as LAND_IDS } from '../../src/pixel/beasts';
import { hasSea, seaFrame } from '../../src/pixel/sea-art';
import { hasMythic, mythicFrame } from '../../src/pixel/mythic-art';
const BEAST_IDS = [...LAND_IDS, 'cardume', 'baleia', 'cachalote', 'tubarao', 'lula', 'lulaGigante', 'dragao', 'kraken', 'baleiaBranca', 'cthulhu', 'dagon', 'shoggoth', 'coisasAntigas', 'migo', 'cor', 'nyarlathotep', 'yogSothoth', 'azathoth'];
const beastFrame = (id: string, f: (typeof BEAST_FRAMES)[number], baby: boolean) => (hasMythic(id) ? mythicFrame(id, f) : hasSea(id) ? seaFrame(id, f, baby) : landFrame(id, f, baby));
import type { Img } from '../../src/pixel/raster';

const out = process.argv[2] ?? 'bichos.png', K = Number(process.argv[3] ?? 6);
const only = process.argv[4] ? process.argv[4].split(',') : null;
const crcTable = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array): number => { let c = 0xffffffff; for (const v of b) c = (crcTable[(c ^ v) & 255] as number) ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(w: number, h: number, rgba: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (type: string, data: Buffer): Buffer => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const ids = BEAST_IDS.filter((id) => !only || only.includes(id));
const frames: { id: string; f: string; baby: boolean }[][] = ids.map((id) => [
  ...BEAST_FRAMES.map((f) => ({ id, f, baby: false })),
  ...(['idle', 'walk1', 'walk2', 'dead'] as const).map((f) => ({ id, f, baby: true })),
]);
const cell = 34, cols = BEAST_FRAMES.length + 4;
const big = ids.some((id) => beastFrame(id, 'idle', false).w > 30) ? 46 : cell;
const W = cols * big, H = ids.length * big;
const art = new Uint8Array(W * H * 4);
const ground = [[191, 179, 128], [182, 172, 121], [195, 184, 131]];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const g = ground[(x * 7 + y * 13 + ((x * y) % 5)) % 3] as number[], o = (y * W + x) * 4;
  art[o] = g[0] as number; art[o + 1] = g[1] as number; art[o + 2] = g[2] as number; art[o + 3] = 255;
}
frames.forEach((row, r) => row.forEach((e, c) => {
  const img: Img = beastFrame(e.id, e.f as never, e.baby);
  const ox = c * big + Math.floor(big / 2) - img.ax, oy = r * big + big - 6 - img.ay;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const i = (y * img.w + x) * 4;
    if ((img.d[i + 3] as number) === 0) continue;
    const o = ((oy + y) * W + ox + x) * 4;
    art[o] = img.d[i] as number; art[o + 1] = img.d[i + 1] as number; art[o + 2] = img.d[i + 2] as number;
  }
  // sombra de 1 pixel sob as patas
  for (let x = -Math.floor(img.w / 2) + 1; x < Math.ceil(img.w / 2) - 1; x++) {
    const o = ((oy + img.ay + 1) * W + ox + img.ax + x) * 4;
    art[o] = 124; art[o + 1] = 125; art[o + 2] = 107;
  }
}));
const BW = W * K, BH = H * K, out2 = new Uint8Array(BW * BH * 4);
for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
  const i = ((Math.floor(y / K) * W + Math.floor(x / K)) * 4), o = (y * BW + x) * 4;
  out2[o] = art[i] as number; out2[o + 1] = art[i + 1] as number; out2[o + 2] = art[i + 2] as number; out2[o + 3] = 255;
}
writeFileSync(out, png(BW, BH, out2));
console.log(ids.join(','), BW, 'x', BH);
