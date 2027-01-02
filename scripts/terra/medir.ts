// Medição preliminar da Terra real em Node (docs/mecanicas/terra-real.md, seção 8, medidas 2, 3, 4, 7 e 8).
// Não é a medição do notebook no jogo: mede a função pura `terraMap` no processo principal, sem o ajudante.
// Uso:
//   npx rolldown scripts/terra/medir.ts --file /tmp/.../medir.mjs --format esm --platform node
//   node /tmp/.../medir.mjs <pasta com Map01/Map16/Map29/Map43 .nc> [saida das imagens=docs/testes/terra-real]
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { CubeSphere, latLonToPoint } from '../../src/world/cubesphere';
import {
  resampleMean, terraHash, terraMap, terraStepsToStop, terraThetaMax, TerraCell, type TerraData, type TerraMap, type TerraPlate,
} from '../../src/world/terra';

const [demDir, imgDir = 'docs/testes/terra-real'] = process.argv.slice(2);
if (!demDir) throw new Error('uso: medir.mjs <pasta dos .nc> [pasta das imagens]');
const rad = Math.PI / 180;
const mem0 = process.memoryUsage().rss;
const grid = new CubeSphere(256);
const elevation = new Int16Array(new Uint8Array(readFileSync('public/terra/elev.i16')).buffer);
const plate = new Uint8Array(readFileSync('public/terra/plate.u8'));
const meta = JSON.parse(readFileSync('public/terra/plates.json', 'utf8')) as { plates: (TerraPlate & { anchor: number; clampedAt200: boolean })[] };
const data: TerraData = { elevation, plate, plates: meta.plates };

// ---------------- PaleoDEMs de conferência na grade do jogo
const W = 3601, H = 1801;
function readDem(path: string): Float32Array {
  const b = readFileSync(path);
  const size = BigInt(W * H * 4);
  let off = -1;
  for (let o = 8; o < 200_000; o++) if (b.readBigUInt64LE(o) === size) { off = Number(b.readBigUInt64LE(o - 8)); break; }
  const z = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { const v = b.readFloatLE(off + i * 4); z[i] = v > 9000 ? -v : v; }
  return z;
}
const files = readdirSync(demDir);
const paleo = new Map<number, Float32Array>();
for (const age of [200, 130, 65, 0]) {
  const f = files.find((x) => x.endsWith(`_${age}Ma.nc`));
  if (!f) continue;
  paleo.set(age, resampleMean(grid, { width: W - 1, height: H, stride: W, lat0: 90, dLat: -0.1, lon0: -180, dLon: 0.1, values: readDem(join(demDir, f)) }));
}

// ---------------- medidas
const out: string[] = [];
const log = (s: string): void => { out.push(s); console.log(s); };
const thetaMax = terraThetaMax(data.plates);
log(`θmax = ${(thetaMax / rad).toFixed(1)}° (${data.plates.map((p) => `${p.name} ${(p.angle / rad).toFixed(1)}°${p.clampedAt200 ? '*' : ''}`).join('; ')})`);
const cont = data.plates.filter((p) => !['Pacífico', 'Nazca e Cocos', 'Caribe', 'Filipinas'].includes(p.name));
log(`θmax só das placas com continente = ${(terraThetaMax(cont) / rad).toFixed(1)}°`);
for (const rate of [1, 0.25]) {
  const steps = terraStepsToStop(rate, thetaMax);
  log(`Placas ${rate * 100}%: ${steps} passos até parar, ${(steps / 12).toFixed(0)} anos, ~${Math.round(steps / 877)} recomposições; no Máx (~190 passos/s) ${(steps / 190 / 60).toFixed(1)} min, a 4× (48/s) ${(steps / 48 / 60).toFixed(1)} min`);
}

const land = (e: ArrayLike<number>, i: number): boolean => (e[i] as number) > 0;
function compare(m: TerraMap, ref: Float32Array | ArrayLike<number>): { agree: number; iou: number } {
  let agree = 0, inter = 0, union = 0;
  for (let i = 0; i < grid.cellCount; i++) {
    const a = land(m.elevation, i), b = land(ref, i);
    if (a === b) agree++;
    if (a && b) inter++;
    if (a || b) union++;
  }
  return { agree: agree / grid.cellCount, iou: inter / union };
}
let totalCont = 0;
for (let i = 0; i < grid.cellCount; i++) if ((elevation[i] as number) > -1000) totalCont++;

const times: number[] = [];
const maps = new Map<number, TerraMap>();
const ps = [0, 0.25, 0.35, 0.5, 0.675, 0.75, 1];
for (const p of ps) {
  const t = performance.now();
  const m = terraMap(grid, data, p);
  times.push(performance.now() - t);
  maps.set(p, m);
  const k = [0, 0, 0, 0];
  let vis = 0;
  for (let i = 0; i < grid.cellCount; i++) { k[m.kind[i] as number]!++; if (m.kind[i] === TerraCell.Continent) vis++; }
  const f = (v: number): string => `${((100 * v) / grid.cellCount).toFixed(2)}%`;
  const age = Math.round((1 - p) * 200);
  const ref = paleo.get(age);
  const cmp = ref ? compare(m, ref) : null;
  log(`p=${p} (${age} Ma): continente ${f(k[0]!)}, fundo de hoje ${f(k[1]!)}, fenda ${f(k[2]!)}, oceano antigo ${f(k[3]!)}; ` +
    `crosta continental visível ${((100 * vis) / totalCont).toFixed(2)}% da total` +
    (cmp ? `; contra o PaleoDEM de ${age} Ma: terra/mar igual em ${(100 * cmp.agree).toFixed(1)}% das células, terra em comum (IoU) ${(100 * cmp.iou).toFixed(1)}%` : ''));
}
for (let r = 0; r < 20; r++) { const t = performance.now(); terraMap(grid, data, (r + 0.5) / 20); times.push(performance.now() - t); }
const sorted = [...times].sort((a, b) => a - b);
const q = (f: number): number => sorted[Math.min(sorted.length - 1, Math.floor(f * sorted.length))] as number;
log(`terraMap (Node, processo principal, ${times.length} rodadas): p50 ${q(0.5).toFixed(0)} ms, p95 ${q(0.95).toFixed(0)} ms, pior ${sorted[sorted.length - 1]!.toFixed(0)} ms`);

// Chegada: p = 1 contra o mapa de hoje.
const m1 = maps.get(1)!;
let same = 0, holes = 0;
for (let i = 0; i < grid.cellCount; i++) { if (m1.elevation[i] === elevation[i]) same++; if (m1.owner[i] < 0) holes++; }
log(`Chegada (p = 1): altura igual à de hoje em ${((100 * same) / grid.cellCount).toFixed(3)}% das células; descobertas ${holes}`);
const h1 = terraHash(terraMap(grid, data, 0.5)), h2 = terraHash(terraMap(grid, data, 0.5));
log(`Mesma entrada: hash em p = 0,5 ${h1.toString(16)} e ${h2.toString(16)} (${h1 === h2 ? 'igual' : 'DIFERENTE'}); a semente não entra no mapa`);

// Sentido dos giros: Nordeste do Brasil (Natal) contra o Golfo da Guiné (Camarões) em p = 0.
{
  const P = data.plates;
  const rot = (pl: number, lat: number, lon: number): number[] => {
    const p = P[pl]!;
    const v = latLonToPoint(lat * rad, lon * rad, [0, 0, 0]);
    const [x, y, z] = p.axis;
    const a = p.angle, c = Math.cos(a), s = Math.sin(a), d = x * v[0] + y * v[1] + z * v[2];
    return [0, 1, 2].map((k) => v[k]! * c + [y * v[2] - z * v[1], z * v[0] - x * v[2], x * v[1] - y * v[0]][k]! * s + [x, y, z][k]! * d * (1 - c));
  };
  const a = rot(1, -5.8, -35.2), b = rot(2, 3.9, 9.6);
  const ang = Math.acos(a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!) / rad;
  log(`Natal (Am. do Sul) e Douala (África) em 200 Ma: ${ang.toFixed(1)}° de distância (hoje: 41,4°); deve ficar perto (< 10°)`);
}
// Referencial: os PaleoDEMs podem estar noutro giro global (a longitude do paleomagnetismo é livre). Procura o giro em torno
// do eixo norte-sul que mais aproxima p = 0 do PaleoDEM de 200 Ma.
{
  const m0 = maps.get(0)!, ref = paleo.get(200);
  if (ref) {
    let best = { shift: 0, iou: 0 };
    for (let shift = -90; shift <= 90; shift += 5) {
      const c = Math.cos(shift * rad), s = Math.sin(shift * rad);
      let inter = 0, union = 0;
      for (let i = 0; i < grid.cellCount; i++) {
        const x = grid.positions[i * 3]!, y = grid.positions[i * 3 + 1]!, z = grid.positions[i * 3 + 2]!;
        const j = grid.pointToCell(x * c - z * s, y, x * s + z * c);
        const a = (m0.elevation[j] as number) > 0, b = (ref[i] as number) > 0;
        if (a && b) inter++;
        if (a || b) union++;
      }
      if (inter / union > best.iou) best = { shift, iou: inter / union };
    }
    log(`p = 0 girado ${best.shift}° em longitude: terra em comum com o PaleoDEM de 200 Ma sobe para ${(100 * best.iou).toFixed(1)}%`);
  }
}
// Perto da chegada: células descobertas e quantas mudam de altura no último trecho (a borda dos continentes).
{
  const m1 = maps.get(1)!;
  for (const p of [0.9, 0.99, 0.999]) {
    const m = terraMap(grid, data, p);
    let holes = 0, changed = 0, slope = 0;
    for (let i = 0; i < grid.cellCount; i++) {
      if (m.owner[i]! < 0) holes++;
      if (Math.abs(m.elevation[i]! - m1.elevation[i]!) > 100) changed++;
    }
    for (let i = 0; i < grid.cellCount; i++) if (m.owner[i]! < 0 && elevation[i]! > -2500 && elevation[i]! <= -1000) slope++;
    log(`p=${p}: descobertas ${((100 * holes) / grid.cellCount).toFixed(2)}% (${holes}; ${slope} delas são talude de hoje entre −1.000 e −2.500 m); ` +
      `mudam mais de 100 m até p = 1: ${((100 * changed) / grid.cellCount).toFixed(2)}%`);
  }
  let l0 = 0, lr = 0;
  const m0 = maps.get(0)!, ref = paleo.get(200);
  for (let i = 0; i < grid.cellCount; i++) { if (m0.elevation[i]! > 0) l0++; if (ref && ref[i]! > 0) lr++; }
  log(`Terra (> 0 m) em p = 0: ${((100 * l0) / grid.cellCount).toFixed(1)}%; no PaleoDEM de 200 Ma: ${((100 * lr) / grid.cellCount).toFixed(1)}%`);
}
log(`Memória (RSS do Node) com a grade, os dados, 4 PaleoDEMs e ${maps.size} mapas: +${((process.memoryUsage().rss - mem0) / 1e6).toFixed(0)} MB`);

// ---------------- imagens (medida 8): mapa em p à esquerda, PaleoDEM à direita, 720 × 360 cada
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array): number => { let c = 0xffffffff; for (const v of b) c = (crcT[(c ^ v) & 255] as number) ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(w: number, h: number, rgb: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  const chunk = (type: string, d: Buffer): Buffer => {
    const len = Buffer.alloc(4); len.writeUInt32BE(d.length);
    const td = Buffer.concat([Buffer.from(type), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const hdr = Buffer.alloc(13); hdr.writeUInt32BE(w, 0); hdr.writeUInt32BE(h, 4); hdr[8] = 8; hdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function color(e: number, kind: number): [number, number, number] {
  if (kind === TerraCell.Rift) return [220, 60, 50];
  if (kind === TerraCell.OldOcean) return [20, 30, 80];
  if (e <= 0) { const t = Math.min(1, -e / 6000); return [Math.round(60 - 40 * t), Math.round(140 - 90 * t), Math.round(210 - 90 * t)]; }
  const t = Math.min(1, e / 4000);
  return [Math.round(80 + 120 * t), Math.round(150 - 30 * t), Math.round(60 + 30 * t)];
}
const IW = 720, IH = 360;
mkdirSync(imgDir, { recursive: true });
const v: [number, number, number] = [0, 0, 0];
for (const [p, age] of [[0, 200], [0.35, 130], [0.675, 65], [1, 0]] as const) {
  const m = maps.get(p)!;
  const ref = paleo.get(age);
  const rgb = new Uint8Array(IW * 2 * IH * 3);
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    latLonToPoint((90 - (y + 0.5) / 2) * rad, (-180 + (x + 0.5) / 2) * rad, v);
    const c = grid.pointToCell(v[0], v[1], v[2]);
    const a = color(m.elevation[c] as number, m.kind[c] as number);
    const b = ref ? color(ref[c] as number, 0) : [0, 0, 0];
    rgb.set(a, (y * IW * 2 + x) * 3);
    rgb.set(b, (y * IW * 2 + IW + x) * 3);
  }
  writeFileSync(join(imgDir, `p${String(p).replace('.', '_')}-vs-${age}Ma.png`), png(IW * 2, IH, rgb));
}
writeFileSync(join(imgDir, 'medidas.txt'), out.join('\n') + '\n');
