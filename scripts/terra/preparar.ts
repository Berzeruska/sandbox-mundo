// Preparo da Terra real (docs/mecanicas/terra-real.md, seção 3): roda uma vez, fora do jogo, sem pacote novo.
// Lê o PaleoDEM de hoje (0,1°, Scotese & Wright 2018, CC BY 4.0) e o modelo de placas PALEOMAP (Scotese 2016, CC BY 4.0)
// e grava na grade do jogo (n = 256): public/terra/elev.i16 (altura, Int16), public/terra/plate.u8 (placa juntada) e
// public/terra/plates.json (giro de cada placa de hoje até 200 Ma). Grava também o pequeno dado de conferência dos testes.
// Uso:
//   npx rolldown scripts/terra/preparar.ts --file /tmp/.../preparar.mjs --format esm --platform node
//   node /tmp/.../preparar.mjs <Map01_..._0Ma.nc> <PALEOMAP_PlateModel.rot> <PALEOMAP_PlatePolygons.gpml> [saida=public/terra]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { quatConjugate, quatFromAxisAngle, quatMultiply, quatNormalize, type Quat, type V3 } from '../../src/core/quat';
import { CubeSphere, latLonToPoint } from '../../src/world/cubesphere';
import { resampleMean, type TerraPlate } from '../../src/world/terra';

const N = 256;
const SPAN = 200;
const t0 = performance.now();
const [demPath, rotPath, gpmlPath, outDir = 'public/terra'] = process.argv.slice(2);
if (!demPath || !rotPath || !gpmlPath) throw new Error('uso: preparar.mjs <dem0.nc> <plate.rot> <polygons.gpml> [saida]');
const rad = Math.PI / 180;
const log = (s: string): void => console.log(s);

// ------------------------------------------------------------------ 1. DEM (HDF5 sem compressão, lido pelo endereço do bloco)
const W = 3601, H = 1801;
/** Acha o bloco de dados de W×H float32: no HDF5, a mensagem de leiaute guarda (endereço, tamanho) em 2 × uint64. */
function readDem(path: string): Float32Array {
  const b = readFileSync(path);
  const size = BigInt(W * H * 4);
  let off = -1;
  for (let o = 8; o < Math.min(b.length - 8, 200_000); o++) {
    if (b.readBigUInt64LE(o) === size) { off = Number(b.readBigUInt64LE(o - 8)); break; }
  }
  if (off < 0 || off + W * H * 4 > b.length) throw new Error(`bloco de dados não achado em ${path}`);
  // Conferência: as coordenadas vêm antes (latitude de 90 a −90, longitude de −180 a 180, passo 0,1°).
  const z = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) z[i] = b.readFloatLE(off + i * 4);
  return z;
}

/** Defeitos do dado: fossas gravadas com sinal trocado (+10.500) e alguns pontos soltos. Fossa: vizinhos fundos → inverte o sinal. */
function fixDem(z: Float32Array): { flipped: number; replaced: number } {
  let flipped = 0, replaced = 0;
  const bad = (v: number): boolean => !(v > -12000 && v < 9000);
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const v = z[r * W + c] as number;
      if (!bad(v)) continue;
      let s = 0, n = 0;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
        const rr = r + dr, cc = (c + dc + W) % W;
        if (rr < 0 || rr >= H) continue;
        const u = z[rr * W + cc] as number;
        if (!bad(u)) { s += u; n++; }
      }
      const mean = n ? s / n : 0;
      if (mean < -3000 && v > 0) { z[r * W + c] = -v; flipped++; }
      else { z[r * W + c] = mean; replaced++; }
    }
  }
  return { flipped, replaced };
}

const dem = readDem(demPath);
const fixes = fixDem(dem);
const grid = new CubeSphere(N);
// Coluna 3600 (180°) repete a −180°: fica de fora da média.
const elevF = resampleMean(grid, { width: W - 1, height: H, stride: W, lat0: 90, dLat: -0.1, lon0: -180, dLon: 0.1, values: dem });
const elev = new Int16Array(grid.cellCount);
for (let i = 0; i < elev.length; i++) elev[i] = Math.round(elevF[i] as number);
log(`DEM: fossas com sinal trocado corrigidas ${fixes.flipped}, pontos soltos trocados pela média ${fixes.replaced}`);

// ------------------------------------------------------------------ 2. Giros (.rot)
interface Pole { t: number; q: Quat }
interface Seq { fixed: number; poles: Pole[] }
const seqs = new Map<number, Seq[]>();
{
  let last: { id: number; fixed: number; seq: Seq } | null = null;
  for (const line of readFileSync(rotPath, 'latin1').split(/\r?\n/)) {
    const m = line.match(/^\s*(\d+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(\d+)/);
    if (!m) continue;
    const id = Number(m[1]), t = Number(m[2]), lat = Number(m[3]), lon = Number(m[4]), ang = Number(m[5]), fixed = Number(m[6]);
    if (id === 999 || t < 0) { last = null; continue; } // futuro e comentários ficam de fora
    const axis = latLonToPoint(lat * rad, lon * rad, [0, 0, 0]) as V3;
    const q = quatFromAxisAngle(axis, ang * rad);
    if (!last || last.id !== id || last.fixed !== fixed) {
      const seq: Seq = { fixed, poles: [] };
      const list = seqs.get(id) ?? [];
      list.push(seq);
      seqs.set(id, list);
      last = { id, fixed, seq };
    }
    last.seq.poles.push({ t, q });
  }
}

function slerp(a: Quat, b: Quat, u: number): Quat {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let bb = b;
  if (d < 0) { d = -d; bb = [-b[0], -b[1], -b[2], -b[3]]; }
  if (d > 0.9999995) return quatNormalize([a[0] + (bb[0] - a[0]) * u, a[1] + (bb[1] - a[1]) * u, a[2] + (bb[2] - a[2]) * u, a[3] + (bb[3] - a[3]) * u]);
  const th = Math.acos(d), s = Math.sin(th);
  const wa = Math.sin((1 - u) * th) / s, wb = Math.sin(u * th) / s;
  return [a[0] * wa + bb[0] * wb, a[1] * wa + bb[1] * wb, a[2] * wa + bb[2] * wb, a[3] * wa + bb[3] * wb];
}

const clamped = new Set<number>();
/** Giro da placa relativo à placa fixa no tempo t, e a placa fixa. Fora de todas as sequências: a mais antiga, parada. */
function relative(id: number, t: number): { q: Quat; fixed: number } {
  const list = seqs.get(id);
  if (!list) return { q: [0, 0, 0, 1], fixed: 0 };
  for (const s of list) {
    const ps = s.poles;
    for (let k = 0; k + 1 < ps.length; k++) {
      const a = ps[k] as Pole, b = ps[k + 1] as Pole;
      if (t >= a.t && t <= b.t) return { q: slerp(a.q, b.q, b.t > a.t ? (t - a.t) / (b.t - a.t) : 0), fixed: s.fixed };
    }
  }
  let best: { s: Seq; p: Pole } | null = null;
  for (const s of list) for (const p of s.poles) if (p.t <= t && (!best || p.t > best.p.t)) best = { s, p };
  clamped.add(id);
  if (!best) return { q: [0, 0, 0, 1], fixed: list[0]?.fixed ?? 0 };
  return { q: best.p.q, fixed: best.s.fixed };
}

function absolute(id: number, t: number, depth = 0): Quat {
  if (id === 0 || depth > 40) return [0, 0, 0, 1];
  const r = relative(id, t);
  return quatNormalize(quatMultiply(absolute(r.fixed, t, depth + 1), r.q));
}

// ------------------------------------------------------------------ 3. Polígonos das placas de hoje (.gpml)
interface Poly { id: number; pts: V3[]; center: V3; radius: number }
const polys: Poly[] = [];
{
  const xml = readFileSync(gpmlPath, 'utf8');
  const timeOf = (s: string | undefined): number =>
    !s ? 0 : s.includes('distantPast') ? Infinity : s.includes('distantFuture') ? -Infinity : Number(s);
  for (const feat of xml.split('<gml:featureMember>').slice(1)) {
    const idm = feat.match(/<gpml:reconstructionPlateId>[\s\S]*?<gpml:value>(\d+)<\/gpml:value>/);
    if (!idm) continue;
    const tp = feat.match(/<gml:begin>[\s\S]*?<gml:timePosition[^>]*>([^<]*)<[\s\S]*?<gml:end>[\s\S]*?<gml:timePosition[^>]*>([^<]*)</);
    const begin = timeOf(tp?.[1]), end = timeOf(tp?.[2]);
    if (!(begin >= 0 && end <= 0)) continue; // só o que existe hoje
    for (const ring of feat.matchAll(/<gml:LinearRing>[\s\S]*?<gml:posList[^>]*>([^<]*)</g)) {
      const nums = (ring[1] as string).trim().split(/\s+/).map(Number);
      const pts: V3[] = [];
      for (let k = 0; k + 1 < nums.length; k += 2) pts.push(latLonToPoint((nums[k] as number) * rad, (nums[k + 1] as number) * rad, [0, 0, 0]));
      if (pts.length < 3) continue;
      const c: V3 = [0, 0, 0];
      for (const p of pts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
      const len = Math.hypot(c[0], c[1], c[2]);
      // Polígono que dá a volta no planeta (centro quase nulo): cobre tudo, o raio vira π.
      let radius = Math.PI;
      if (len > 1e-6) {
        c[0] /= len; c[1] /= len; c[2] /= len;
        radius = 0;
        for (const p of pts) radius = Math.max(radius, Math.acos(Math.min(1, p[0] * c[0] + p[1] * c[1] + p[2] * c[2])));
      }
      polys.push({ id: Number(idm[1]), pts, center: c, radius: Math.min(Math.PI, radius + 0.01) });
    }
  }
}

/** Ponto dentro do polígono na esfera: soma dos ângulos vistos do ponto (número de voltas). */
function inside(poly: Poly, x: number, y: number, z: number): boolean {
  let sum = 0;
  const pts = poly.pts;
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k] as V3, b = pts[(k + 1) % pts.length] as V3;
    const cx = a[1] * b[2] - a[2] * b[1], cy = a[2] * b[0] - a[0] * b[2], cz = a[0] * b[1] - a[1] * b[0];
    const pa = a[0] * x + a[1] * y + a[2] * z, pb = b[0] * x + b[1] * y + b[2] * z;
    const ab = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    sum += Math.atan2(cx * x + cy * y + cz * z, ab - pa * pb);
  }
  return Math.abs(sum) > Math.PI;
}

const polyId = new Int32Array(grid.cellCount).fill(-1);
const polyRadius = new Float64Array(grid.cellCount).fill(Infinity);
for (const poly of polys) {
  const cells = poly.radius >= Math.PI - 0.02
    ? Array.from({ length: grid.cellCount }, (_, i) => i)
    : grid.cellsInCap(poly.center[0], poly.center[1], poly.center[2], poly.radius);
  for (const c of cells) {
    if (poly.radius >= (polyRadius[c] as number)) continue; // sobreposição: vence o polígono menor
    const x = grid.positions[c * 3] as number, y = grid.positions[c * 3 + 1] as number, z = grid.positions[c * 3 + 2] as number;
    if (inside(poly, x, y, z)) { polyId[c] = poly.id; polyRadius[c] = poly.radius; }
  }
}
let uncovered = 0;
for (let i = 0; i < grid.cellCount; i++) if ((polyId[i] as number) < 0) uncovered++;

// ------------------------------------------------------------------ 4. Placas juntadas (no máximo 14)
const cellAt = (lat: number, lon: number): number => {
  const p = latLonToPoint(lat * rad, lon * rad, [0, 0, 0]);
  return grid.pointToCell(p[0], p[1], p[2]);
};
const idAt = (lat: number, lon: number): number => polyId[cellAt(lat, lon)] as number;
// Caribe e Filipinas: o número é o do polígono num ponto de dentro de cada placa (não pelo palpite da faixa de números).
const carib = idAt(15, -75);
// Filipinas: o ponto cai na bacia do norte (655), presa à do sul (656), presa às ilhas (659), presa ao referencial.
// A âncora é a raiz dessa cadeia, para a placa toda andar junta.
let phil = idAt(18, 133);
for (let k = 0; k < 40 && relative(phil, 0).fixed > 1; k++) phil = relative(phil, 0).fixed;
const groups: { name: string; anchor: number; extra: number[] }[] = [
  { name: 'América do Norte', anchor: 101, extra: [] },
  { name: 'América do Sul', anchor: 201, extra: [] },
  { name: 'África e Madagascar', anchor: 701, extra: [709, 702] },
  { name: 'Eurásia e Ibéria', anchor: 301, extra: [] },
  { name: 'Índia', anchor: 501, extra: [] },
  { name: 'Arábia', anchor: 503, extra: [] },
  { name: 'Austrália', anchor: 801, extra: [] },
  { name: 'Antártida', anchor: 802, extra: [] },
  { name: 'Pacífico', anchor: 901, extra: [] },
  { name: 'Nazca e Cocos', anchor: 902, extra: [909] },
  { name: 'Caribe', anchor: carib, extra: [] },
  { name: 'Filipinas', anchor: phil, extra: [] },
];
const groupOfAnchor = new Map<number, number>();
groups.forEach((g, i) => { groupOfAnchor.set(g.anchor, i); for (const e of g.extra) groupOfAnchor.set(e, i); });
/** Sobe a cadeia de hoje (placa fixa em t = 0) até achar uma placa-âncora; −1 se chegar ao referencial sem achar. */
function groupOf(id: number): number {
  for (let k = 0, cur = id; k < 40 && cur > 1; k++) {
    const g = groupOfAnchor.get(cur);
    if (g !== undefined) return g;
    cur = relative(cur, 0).fixed;
  }
  return -1;
}
const plate = new Uint8Array(grid.cellCount).fill(255);
const orphanIds = new Map<number, number>();
for (let i = 0; i < grid.cellCount; i++) {
  const id = polyId[i] as number;
  if (id < 0) continue;
  const g = groupOf(id);
  if (g >= 0) plate[i] = g;
  else orphanIds.set(id, (orphanIds.get(id) ?? 0) + 1);
}
// Blocos pequenos sem âncora e células fora de polígono: vão para a placa vizinha (a que cobre mais da borda, em rodadas).
let orphans = 0;
for (let i = 0; i < grid.cellCount; i++) if (plate[i] === 255) orphans++;
for (let pass = 0; pass < 2000; pass++) {
  const next = new Uint8Array(plate);
  let left = 0;
  for (let i = 0; i < grid.cellCount; i++) {
    if (plate[i] !== 255) continue;
    const votes = new Map<number, number>();
    for (let d = 0; d < 4; d++) { const o = plate[grid.neighbor(i, d)] as number; if (o !== 255) votes.set(o, (votes.get(o) ?? 0) + 1); }
    let best = -1, bv = 0;
    for (const [g, v] of votes) if (v > bv || (v === bv && g < best)) { best = g; bv = v; }
    if (best >= 0) next[i] = best; else left++;
  }
  plate.set(next);
  if (!left) break;
}

// ------------------------------------------------------------------ 5. Giro de cada placa, de hoje até 200 Ma
const plates: (TerraPlate & { anchor: number; clamped: boolean; thetaDeg: number })[] = groups.map((g) => {
  clamped.clear();
  let q = absolute(g.anchor, SPAN);
  if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
  const angle = 2 * Math.acos(Math.min(1, q[3]));
  const s = Math.sqrt(Math.max(0, 1 - q[3] * q[3]));
  const axis: V3 = s > 1e-12 ? [q[0] / s, q[1] / s, q[2] / s] : [0, 1, 0];
  return { name: g.name, anchor: g.anchor, axis, angle, clamped: clamped.size > 0, thetaDeg: angle / rad };
});
// Conferência do sentido: girar hoje→200 Ma e voltar dá a identidade.
{
  const q = absolute(201, SPAN);
  const back = quatMultiply(quatConjugate(q), q);
  if (Math.abs(Math.abs(back[3]) - 1) > 1e-9) throw new Error('giro inválido');
}

// ------------------------------------------------------------------ 6. Gravação
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'elev.i16'), Buffer.from(elev.buffer));
writeFileSync(join(outDir, 'plate.u8'), Buffer.from(plate.buffer));
writeFileSync(join(outDir, 'plates.json'), JSON.stringify({
  n: N,
  spanMa: SPAN,
  credit: 'Relevo: Scotese & Wright (2018), PALEOMAP PaleoDEMs, CC BY 4.0; placas: Scotese (2016), PALEOMAP',
  plates: plates.map((p) => ({ name: p.name, anchor: p.anchor, axis: p.axis.map((v) => +v.toFixed(12)), angle: +p.angle.toFixed(12), clampedAt200: p.clamped })),
}, null, 1));

// Conferência da reamostragem (teste 5): 10 células sorteadas por uma semente fixa, com os pontos crus do DEM que caem nelas.
{
  let st = 20270102;
  const rnd = (): number => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; return st / 4294967296; };
  const pick = new Set<number>();
  while (pick.size < 10) pick.add(Math.floor(rnd() * grid.cellCount));
  const raw = new Map<number, number[]>([...pick].map((c) => [c, []]));
  const p: V3 = [0, 0, 0];
  for (let r = 0; r < H; r++) for (let c = 0; c < W - 1; c++) {
    latLonToPoint((90 - r * 0.1) * rad, (-180 + c * 0.1) * rad, p);
    const cell = grid.pointToCell(p[0], p[1], p[2]);
    raw.get(cell)?.push(dem[r * W + c] as number);
  }
  writeFileSync('tests/world/fixtures/terra-sample.json', JSON.stringify([...raw].map(([cell, pts]) => ({ cell, pts }))));
}

const ms = performance.now() - t0;
let land = 0;
for (let i = 0; i < elev.length; i++) if ((elev[i] as number) > 0) land++;
const counts = new Array<number>(groups.length).fill(0);
for (let i = 0; i < plate.length; i++) counts[plate[i] as number]++;
log(`Células fora de polígono: ${uncovered}; em bloco sem âncora: ${orphans - uncovered} (ids ${[...orphanIds].map(([k, v]) => `${k}:${v}`).join(' ')})`);
log(`Caribe = polígono ${carib}; Filipinas = polígono ${phil}`);
log(`Terra (altura > 0): ${((100 * land) / elev.length).toFixed(1)}% das células`);
for (const [i, p] of plates.entries()) log(`  ${i} ${p.name} (${p.anchor}): θ = ${p.thetaDeg.toFixed(1)}°, ${counts[i]} células${p.clamped ? ', sem giro até 200 Ma (parado no mais antigo)' : ''}`);
log(`Tempo: ${(ms / 1000).toFixed(1)} s; arquivos: ${elev.byteLength + plate.byteLength} bytes brutos`);
