// Amostra do chão REAL do jogo para a folha de aprovação dos sprites (`receber.py --chao`).
// Pinta um pedaço da vista de perto com o próprio `paintChunk` de `src/pixel/paint.ts` (nível 0: 1 pixel de arte por pixel),
// num mundo de um bioma só, plano e sem rio. As plantas saem do banco real (`plantBank`), com a sombra delas, coladas pelo pé.
// Uso:
//   npx rolldown scripts/sprites/chao.ts --file <tmp>/chao.mjs --format esm --platform node
//   node <tmp>/chao.mjs <saida.png> [bioma] [--sem-plantas]
// Bioma: nome de `src/world/biomes.ts` (padrão TemperateForest, onde vive o cervo).
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Biome } from '../../src/world/biomes';
import { paintChunk, plantBank, shadowArt, CHUNK } from '../../src/pixel/paint';
import { DETAIL } from '../../src/pixel/chart';
import { SHADOW_MUL } from '../../src/pixel/palette';
import type { CoarseWorld } from '../../src/pixel/fields';

const args = process.argv.slice(2);
const out = args[0] ?? 'chao.png';
const name = args.find((a, i) => i > 0 && !a.startsWith('--')) ?? 'TemperateForest';
const withPlants = !args.includes('--sem-plantas');
const biome = (Biome as Record<string, number>)[name];
if (biome === undefined) throw new Error(`bioma desconhecido: ${name} (use um de ${Object.keys(Biome).join(', ')})`);

// Mundo uniforme: n células grandes por face, todas do mesmo bioma, altura de terra firme, temperatura amena.
const n = 32, cells = 6 * n * n;
const world: CoarseWorld = {
  n,
  height: new Int16Array(cells).fill(300),
  rgba: new Uint8Array(cells * 4),
  cover: new Uint8Array(cells).fill(160),
  state: new Uint8Array(cells),
  deposit: new Uint8Array(cells),
  ice: new Uint8Array(cells),
  temp: new Int8Array(cells).fill(biome === Biome.Ice || biome === Biome.SnowyPeak || biome === Biome.Tundra ? -10 : 15),
  volcano: new Uint8Array(cells),
};
for (let c = 0; c < cells; c++) world.rgba[c * 4 + 3] = 0xf0 | biome;

// Um pedaço no meio da face 0.
const mid = Math.floor((n * DETAIL) / CHUNK / 2);
const chunk = paintChunk(world, null, 0, mid, mid, 0);
const S = chunk.size, px = chunk.rgba;

if (withPlants) {
  const bank = plantBank(), list = chunk.plants, big = list[0] as number;
  const items: [number, number, number][] = [];
  for (let i = 1; i + 2 < list.length; i += 3) items.push([list[i] as number, list[i + 1] as number, list[i + 2] as number]);
  void big;
  items.sort((a, b) => a[1] - b[1]); // ordem do pé: quem está mais embaixo fica na frente
  for (const [x, y, idx] of items) {
    const s = bank.shadow[idx];
    if (s) {
      const sh = shadowArt(s, Math.floor(x * 7 + y));
      for (let j = 0; j < sh.h; j++) for (let i = 0; i < sh.w; i++) {
        if ((sh.d[(j * sh.w + i) * 4 + 3] as number) < 128) continue;
        const X = Math.round(x) - sh.ax + i, Y = Math.round(y) - sh.ay + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const o = (Y * S + X) * 4;
        for (let k = 0; k < 3; k++) px[o + k] = Math.round((px[o + k] as number) * (SHADOW_MUL[k] as number));
      }
    }
    const art = bank.art[idx];
    if (!art) continue;
    for (let j = 0; j < art.h; j++) for (let i = 0; i < art.w; i++) {
      const a = (j * art.w + i) * 4;
      if ((art.d[a + 3] as number) < 128) continue;
      const X = Math.round(x) - art.ax + i, Y = Math.round(y) - art.ay + j;
      if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
      const o = (Y * S + X) * 4;
      px[o] = art.d[a] as number; px[o + 1] = art.d[a + 1] as number; px[o + 2] = art.d[a + 2] as number; px[o + 3] = 255;
    }
  }
}
for (let i = 3; i < px.length; i += 4) px[i] = 255;

const crcTable = new Uint32Array(256).map((_, k) => { let c = k; for (let b = 0; b < 8; b++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array): number => { let c = 0xffffffff; for (const v of b) c = (crcTable[(c ^ v) & 255] as number) ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(w: number, h: number, rgba: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const part = (type: string, data: Buffer): Buffer => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ihdr), part('IDAT', deflateSync(raw)), part('IEND', Buffer.alloc(0))]);
}
writeFileSync(out, png(S, S, px));
console.log(out, `${S}x${S}`, name, withPlants ? 'com plantas' : 'sem plantas');
