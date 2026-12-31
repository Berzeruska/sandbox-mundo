import { Biome } from '../world/biomes';
import { RELIEF } from '../data/visual';
import { paintDeposit } from './deposits';
import { depositType, Resource } from '../world/resources';
import { duneFields, duneToneFrom, ridge, ridgeWeight, shadeFromGrad } from './relief';
import { CellState } from '../world/disasters/ground';
import { DETAIL } from './chart';
import type { Hydro } from './rivers';
import { ART, CellWindow, clusterNoise, FORMATIONS, vnoise, groundStateKind, pickPlant, PLANT_STEP, TREES, type CoarseWorld, type PlantPick } from './fields';
import { ASH, BASALT, BURNED, biomeTones, DIRT, FOAM, GROUND, hex, LAVA, mean, SEA_ICE, WATER_DEEP, WATER_SHALLOW, WATER_SHORE, type Rgb } from './palette';
import { PLANT_KINDS, PLANT_STATES, PLANT_VARIANTS, plantArt, plantShadow, type PlantKind, type PlantState, type ShadowShape } from './plants';
import { h3, Img } from './raster';
import { craterHalf, inCrater, MARK_FIELDS, type CraterMark } from './crater';

/**
 * Pinta um pedaço de 32 × 32 células finas (512 × 512 pixels de arte), nas coordenadas da própria face.
 * Nível 0: pixel por pixel, com as plantas à parte (a página as desenha por cima, na ordem do pé). Níveis 1 e 2: 2 e 4 pixels de arte por texel,
 * com as plantas já pintadas, para longe. Tudo determinístico: mesma posição, mesmos pixels.
 */
export const CHUNK = 32;
export const LEVEL_TEXEL = [1, 2, 4] as const;
/** Células de folga em volta do pedaço: cobre a distorção das divisas (até ±24 finas = 6 células) e o vizinho de 1. */
const MARGIN = 7;
const LSTEP = 0.25;
const PAD = 2.5;

/** Banco dos desenhos de planta, na ordem dos índices (o mesmo nos dois lados). */
export function plantIndex(kind: PlantKind, state: PlantState, variant: number): number {
  return (PLANT_KINDS.indexOf(kind) * PLANT_STATES.length + PLANT_STATES.indexOf(state)) * PLANT_VARIANTS + variant;
}
export const PLANT_COUNT = PLANT_KINDS.length * PLANT_STATES.length * PLANT_VARIANTS;

export interface PlantBank { art: Img[]; shadow: (ShadowShape | null)[]; far: [number, number, number][]; cover: number[] }

let bank: PlantBank | null = null;
/** Desenho da sombra de uma planta: mancha de borda dura, um pouco irregular; âncora no pé da planta (como o desenho dela). */
export function shadowArt(s: ShadowShape, seed: number): Img {
  const rx = s.rx, ry = Math.max(0.6, s.ry);
  const x0 = Math.floor(s.dx - rx) - 1, y0 = Math.floor(s.dy - ry) - 1, w = Math.ceil(2 * rx) + 3, h = Math.ceil(2 * ry) + 3;
  const img = new Img(w, h);
  img.ax = -x0; img.ay = -y0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x0 + x + 0.5 - s.dx) / rx, dy = (y0 + y + 0.5 - s.dy) / ry;
    if (dx * dx + dy * dy <= 1 + (h3(x + seed, y, 7) - 0.5) * 0.3) img.set(x, y, [255, 255, 255]);
  }
  return img;
}

export function plantBank(): PlantBank {
  if (bank) return bank;
  const art: Img[] = [], shadow: (ShadowShape | null)[] = [], far: [number, number, number][] = [], cover: number[] = [];
  for (const k of PLANT_KINDS) for (const s of PLANT_STATES) for (let v = 0; v < PLANT_VARIANTS; v++) {
    const img = plantArt(k, s, v);
    const lying = s === 'fallen' || s === 'stump', w = img.bounds().x1 - img.bounds().x0 + 1;
    art.push(img); shadow.push(lying ? (TREES.has(k) ? { rx: w * 0.5, ry: 1.5, dx: w * 0.5, dy: 1 } : null) : plantShadow(k, img)); far.push(img.average()); cover.push(Math.min(0.95, img.count() / (ART * ART)));
  }
  bank = { art, shadow, far, cover };
  return bank;
}

export interface ChunkPaint {
  level: number;
  size: number;
  rgba: Uint8Array;
  /** Plantas com o pé neste pedaço: [quantas grandes, depois x, y (pixels de arte a partir do canto) e índice do desenho de cada uma; as grandes primeiro]. */
  plants: Float32Array;
  /** Chão de 33 × 33 pontos para os bichos: 0 terra, 1 impedido, 2 água funda, 3 água de enchente. */
  mask: Uint8Array;
  /** Chamas: X, Z (células finas da face), altura acima do chão (pixels de arte) e tamanho (0 chão, 1 planta grande), de 4 em 4. */
  flames: Float32Array;
}

const TONE_CACHE = new Map<number, readonly Rgb[]>();
function stateTones(kind: ReturnType<typeof groundStateKind>): readonly Rgb[] | null {
  switch (kind) {
    case 'burned': return BURNED;
    case 'ash': return ASH;
    case 'lava': return LAVA;
    case 'basalt': return BASALT;
    case 'dirt': return DIRT;
    case 'mud': return MUD;
    default: return null;
  }
}
const MUD = [hex('#6a5a3e'), hex('#615237'), hex('#706043')];
const RUIN = [hex('#5d6259'), hex('#767b70'), hex('#868b7f'), hex('#9da293')], RUIN_JOINT = [hex('#3a3d38')], RUIN_LIT = [hex('#aeb3a4')];
// Povos (M4): trigo maduro dourado (como o campo do vídeo), terra lavrada e a trilha de terra batida.
const WHEAT = [hex('#d8b448'), hex('#e2c25a'), hex('#c9a23c')], WHEAT_DARK = [hex('#a8822c'), hex('#b8922f')], WHEAT_LIT = [hex('#f0d878')], TILLED = [hex('#7a5a36'), hex('#6c4e2e')], PATH = [hex('#b49a6a'), hex('#a88e60'), hex('#bea676')], PATH_EDGE = [hex('#9a8a5a'), hex('#8e8a52')];
const BLIGHT = [hex('#9a9b98'), hex('#8e908d'), hex('#a5a6a2')], BLIGHT_DARK = [hex('#7c7e7c'), hex('#737573')], TRACK = [hex('#4f4535'), hex('#463d2f')];
const ICE_BLUE = [hex('#b3cadb'), hex('#a8c1d4'), hex('#bcd1e0')], CREVASSE = [hex('#55779a'), hex('#4a6c8f')];
const MUD_WET = [hex('#4f4430'), hex('#554a35')];
/** Fenda do terremoto: quase preta, com a beira um pouco mais clara. */
const CRACK = [hex('#231c15'), hex('#2b231a'), hex('#1d1712')];
// Margem de rio: capim verde vivo e uma beira de barro (ordem final, item 7).
const RIVER_BANK = [hex('#5d7a3c'), hex('#567236'), hex('#648243')];
const RIVER_MUD = [hex('#6b6a45'), hex('#625f3e')];
const CHAR = [hex('#2f2a24'), hex('#29251f'), hex('#35302a')];
/** Terra queimada mais clara, oliva e marrom (as manchas de dentro do queimado). */
const SCORCH_OLIVE = [hex('#5c5a3a'), hex('#655a3c'), hex('#575234')], SCORCH_GREY = [hex('#5e5a50'), hex('#57534a')];
const EMBER = [hex('#c2401c'), hex('#e0662a'), hex('#a8341a')];
/** Água parada do pântano: verde-escura, mais funda no meio. */
const BOG = [hex('#3e6259'), hex('#436858'), hex('#3a5c52')], BOG_EDGE = [hex('#4c5a3c'), hex('#526040'), hex('#475537')];
const ROCKY = GROUND[Biome.Mountain] as readonly Rgb[];
const CLIFF = [hex('#4c463f'), hex('#605850'), hex('#7a7065'), hex('#958a7c')], CLIFF_TOP = [hex('#b0a592'), hex('#a39885')];
const BEACH = GROUND[Biome.Beach] as readonly Rgb[];
const SNOW = GROUND[Biome.Ice] as readonly Rgb[];

/** Decoração do chão (tufos, flores, pedrinhas) por bioma: chance por casa de 6 pixels de arte. */
interface Deco { tuft: number; flower: number; pebble: number; light: Rgb; dark: Rgb; flowers: readonly Rgb[] }
const d = (tuft: number, flower: number, pebble: number, light: string, dark: string, flowers: string[] = []): Deco => ({ tuft, flower, pebble, light: hex(light), dark: hex(dark), flowers: flowers.map(hex) });
const DECO: Partial<Record<number, Deco>> = {
  [Biome.Savanna]: d(0.42, 0.008, 0.004, '#d2d08c', '#93975c', ['#e8c23c', '#d8703a', '#f0eee0']),
  [Biome.Grassland]: d(0.45, 0.05, 0.015, '#86a35d', '#4f673d', ['#e8d24a', '#f2f0e6', '#c95a8a', '#d8703a']),
  [Biome.TemperateForest]: d(0.35, 0.02, 0.02, '#71905a', '#455d3b', ['#e8d24a', '#f2f0e6', '#b8322c']),
  [Biome.TropicalForest]: d(0.35, 0.015, 0.008, '#5a7848', '#364b2e', ['#d4483a', '#e8c23c']),
  [Biome.Taiga]: d(0.25, 0.006, 0.03, '#647c57', '#3c5238', ['#f2f0e6']),
  [Biome.Tundra]: d(0.3, 0.012, 0.04, '#a1a888', '#71775f', ['#e8d24a', '#c9a0d8']),
  [Biome.Steppe]: d(0.4, 0.008, 0.02, '#bdb97e', '#878355', ['#e8c23c']),
  [Biome.HotDesert]: d(0.012, 0, 0.02, '#c8b27c', '#a69064'),
  [Biome.ColdDesert]: d(0.02, 0, 0.03, '#c4b8a0', '#8f846f'),
  [Biome.Swamp]: d(0.4, 0.01, 0.008, '#64774f', '#3b4934', ['#f2f0e6']),
  [Biome.Mountain]: d(0.05, 0.002, 0.06, '#9d9586', '#6b6458'),
  [Biome.Beach]: d(0.004, 0, 0.02, '#e9d49a', '#bea773'),
  [Biome.SnowyPeak]: d(0, 0, 0.012, '#d4dee2', '#b8c4ca'),
  [Biome.Ice]: d(0, 0, 0.006, '#d4dee2', '#b8c4ca'),
};
const PEBBLE: readonly Rgb[] = [hex('#a29f97'), hex('#86837c'), hex('#6d6a64')];

/**
 * Distância com sinal até a troca de sinal de `h` (positiva onde h > 0), em unidades de `unit` por passo da grade: chanfro 3-4 em duas
 * passadas (ida e volta), meio passo descontado (a costa fica entre dois pontos).
 */
function chamfer(h: Float32Array, n: number, unit: number): Float32Array {
  const N = n * n, INF = 1e9, dIn = new Float32Array(N), dOut = new Float32Array(N);
  for (let q = 0; q < N; q++) { const land = (h[q] as number) > 0; dIn[q] = land ? INF : 0; dOut[q] = land ? 0 : INF; }
  for (const d of [dIn, dOut]) {
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const q = j * n + i; let v = d[q] as number;
      if (i > 0) v = Math.min(v, (d[q - 1] as number) + 3);
      if (j > 0) { v = Math.min(v, (d[q - n] as number) + 3); if (i > 0) v = Math.min(v, (d[q - n - 1] as number) + 4); if (i < n - 1) v = Math.min(v, (d[q - n + 1] as number) + 4); }
      d[q] = v;
    }
    for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) {
      const q = j * n + i; let v = d[q] as number;
      if (i < n - 1) v = Math.min(v, (d[q + 1] as number) + 3);
      if (j < n - 1) { v = Math.min(v, (d[q + n] as number) + 3); if (i < n - 1) v = Math.min(v, (d[q + n + 1] as number) + 4); if (i > 0) v = Math.min(v, (d[q + n - 1] as number) + 4); }
      d[q] = v;
    }
  }
  const out = new Float32Array(N);
  for (let q = 0; q < N; q++) {
    const land = (h[q] as number) > 0, steps = (land ? (dIn[q] as number) : (dOut[q] as number)) / 3;
    out[q] = (land ? 1 : -1) * Math.max(0, Math.min(1e4, steps) - 0.5) * unit;
  }
  return out;
}

/** Campos na grade auxiliar (de 4 em 4 pixels de arte) em volta do pedaço. */
class Lattice {
  readonly n: number;
  readonly X0: number;
  readonly Z0: number;
  readonly wx: Float32Array;
  readonly wz: Float32Array;
  /** Distância até a água (pixels de arte): positiva em terra, negativa na água. */
  readonly land: Float32Array;
  /** Só o mar: distância até ele (para a praia, que só nasce perto do mar). */
  readonly sea: Float32Array;
  /** Qual água está mais perto: 0 mar, 1 lago, 2 rio. */
  readonly kind: Uint8Array;
  /** Variação larga do tom do chão. */
  readonly low: Float32Array;
  /** Relevo (item 8), na grade e só onde há serra ou deserto quente: altura da serra já pesada, crista para a neve, altura da célula (m) e as partes lisas da duna. */
  readonly rel: Float32Array | null = null;
  /** Distorção das divisas de bioma (`biomeWarp`), na grade: o pixel interpola (eram 6 ruídos por pixel). */
  readonly bw: Float32Array;
  readonly crest: Float32Array | null = null;
  readonly hm: Float32Array | null = null;
  /** Quanto o relevo vale (0 junto da aresta da face do cubo, 1 longe dela). */
  readonly fadeR: Float32Array | null = null;
  /** Inclinação da serra medida em cada ponto da grade (diferença central): o pixel interpola e a sombra segue a curva, sem degraus. */
  readonly gx: Float32Array | null = null;
  readonly gz: Float32Array | null = null;
  readonly dunes: Float32Array | null = null;

  /** Passo da grade (células finas): 0,25 de perto; 0,5 para o nível de longe. */
  constructor(readonly win: CellWindow, ox: number, oz: number, readonly step = LSTEP) {
    const LSTEP = step;
    const n = this.n = Math.round((CHUNK + 2 * PAD) / LSTEP) + 1;
    this.X0 = ox - PAD; this.Z0 = oz - PAD;
    const N = n * n;
    this.wx = new Float32Array(N); this.wz = new Float32Array(N); this.land = new Float32Array(N); this.sea = new Float32Array(N); this.kind = new Uint8Array(N); this.low = new Float32Array(N);
    const hs = new Float32Array(N), lk = new Float32Array(N), w = new Float32Array(2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const q = j * n + i, X = this.X0 + i * LSTEP, Z = this.Z0 + j * LSTEP;
      win.warp(X, Z, w);
      const x = X + (w[0] as number), z = Z + (w[1] as number);
      this.wx[q] = x; this.wz[q] = z;
      hs[q] = win.bilinear(win.h, x, z);
      this.low[q] = vlow(X, Z, win.face);
      lk[q] = win.bilinear(win.lake, x, z);
    }
    const bw = this.bw = new Float32Array(N * 2);
    for (let q = 0; q < N; q++) { win.biomeWarp(this.wx[q] as number, this.wz[q] as number, w); bw[q * 2] = w[0] as number; bw[q * 2 + 1] = w[1] as number; }
    // Relevo: o ruído é calculado aqui, uma vez por ponto da grade (4 px), e o pixel só interpola (era 25 ruídos por pixel).
    let hmax = -1e9, desert = false;
    for (let q = 0; q < win.h.length; q++) { hmax = Math.max(hmax, win.h[q] as number); if (win.biome[q] === Biome.HotDesert) desert = true; }
    if (hmax > RELIEF.ridgeFrom) {
      const rel = this.rel = new Float32Array(N), crest = this.crest = new Float32Array(N), hm = this.hm = new Float32Array(N), fr = this.fadeR = new Float32Array(N);
      for (let q = 0; q < N; q++) {
        const x = this.wx[q] as number, z = this.wz[q] as number;
        const edge = Math.min(x, z, win.fine - x, win.fine - z), fade = Math.max(0, Math.min(1, (edge - 1) / 16));
        const h = win.bspline(win.h, x, z), m = ridgeWeight(h) * fade;
        fr[q] = fade;
        const r = m > 0.01 || h > RELIEF.snowLine - 1800 ? ridge(x, z, win.face) : 0;
        rel[q] = r * m * 1.6; crest[q] = r * fade + 0.7 * (1 - fade); hm[q] = h;
      }
      const gx = this.gx = new Float32Array(N), gz = this.gz = new Float32Array(N);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const q = j * n + i, l = i > 0 ? q - 1 : q, r = i < n - 1 ? q + 1 : q, u = j > 0 ? q - n : q, d = j < n - 1 ? q + n : q;
        gx[q] = ((rel[r] as number) - (rel[l] as number)) / (((r - l) || 1) * LSTEP);
        gz[q] = ((rel[d] as number) - (rel[u] as number)) / ((((d - u) / n) || 1) * LSTEP);
      }
    }
    if (desert) {
      const D = this.dunes = new Float32Array(N * 3);
      for (let q = 0; q < N; q++) duneFields(this.wx[q] as number, this.wz[q] as number, win.face, D, q * 3);
    }
    // Suaviza altura e lago antes de medir (caixa de ~1 célula fina, duas vezes, em linha e coluna): o bilinear das células grossas tem quinas, e a costa, a praia e o lago
    // saíam em serrote e losango (ordem final, item 7).
    const R = Math.max(1, Math.round(1 / LSTEP));
    const blur = (a: Float32Array): void => {
      const t = new Float32Array(N);
      for (let pass = 0; pass < 2; pass++) for (const horiz of [true, false]) {
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          let sum = 0, c = 0;
          for (let k = -R; k <= R; k++) {
            const x = horiz ? i + k : i, y = horiz ? j : j + k;
            if (x < 0 || y < 0 || x >= n || y >= n) continue;
            sum += a[y * n + x] as number; c++;
          }
          t[j * n + i] = sum / c;
        }
        a.set(t);
      }
    };
    blur(hs); blur(lk);
    // Distância com sinal: valor ÷ declive, em pixels de arte.
    const grad = (a: Float32Array, i: number, j: number): number => {
      const q = j * n + i, l = i > 0 ? q - 1 : q, r = i < n - 1 ? q + 1 : q, u = j > 0 ? q - n : q, dn = j < n - 1 ? q + n : q;
      const gx = ((a[r] as number) - (a[l] as number)) / (((r - l) || 1) * LSTEP), gz = ((a[dn] as number) - (a[u] as number)) / ((((dn - u) / n) || 1) * LSTEP);
      return Math.hypot(gx, gz);
    };
    // Distância ao mar de verdade (chanfro em 2 passadas na grade), em pixels de arte: altura ÷ declive formava triângulos na planície
    // costeira (declive quase zero); ela só vale no primeiro passo junto da costa, onde é precisa (ordem final, item 7).
    const cd = chamfer(hs, n, LSTEP * ART);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const q = j * n + i;
      const gs = grad(hs, i, j), near = ((hs[q] as number) / Math.max(1e-3, gs)) * ART, far = cd[q] as number;
      const sea = Math.max(-80, Math.min(80, Math.abs(near) < LSTEP * ART * 1.5 && Math.abs(far) <= LSTEP * ART * 2 ? near : far));
      const gl = grad(lk, i, j), lake = (lk[q] as number) > 0.001 ? Math.max(-80, Math.min(80, ((0.5 - (lk[q] as number)) / Math.max(1e-3, gl)) * ART)) : 80;
      // A distância do rio tem bico (|d|): com a grade de longe, a média entre dois pontos afina o rio; o desconto devolve a largura média.
      const river = Math.max(-80, Math.min(80, win.river(this.X0 + i * LSTEP, this.Z0 + j * LSTEP) * ART - (LSTEP > 0.25 ? 2 : 0)));
      this.sea[q] = sea;
      let best = sea, k = 0;
      if (lake < best) { best = lake; k = 1; }
      if (river < best) { best = river; k = 2; }
      this.land[q] = best; this.kind[q] = k;
    }
  }

  /** Bilinear de um campo num ponto (células finas da face). */
  sample(a: Float32Array, X: number, Z: number): number {
    const LSTEP = this.step;
    const n = this.n, u = (X - this.X0) / LSTEP, v = (Z - this.Z0) / LSTEP;
    const iu = Math.max(0, Math.min(n - 2, Math.floor(u))), iv = Math.max(0, Math.min(n - 2, Math.floor(v)));
    const tu = Math.max(0, Math.min(1, u - iu)), tv = Math.max(0, Math.min(1, v - iv)), q = iv * n + iu;
    return ((a[q] as number) * (1 - tu) + (a[q + 1] as number) * tu) * (1 - tv) + ((a[q + n] as number) * (1 - tu) + (a[q + n + 1] as number) * tu) * tv;
  }

  nearestKind(X: number, Z: number): number {
    const LSTEP = this.step;
    const n = this.n, i = Math.max(0, Math.min(n - 1, Math.round((X - this.X0) / LSTEP))), j = Math.max(0, Math.min(n - 1, Math.round((Z - this.Z0) / LSTEP)));
    return this.kind[j * n + i] as number;
  }
}

/** Cor do chão num pixel de arte (sem decoração nem sombra). Também usada pelo mapa do globo, com `fine` = média dos tons. */
interface GroundPx { r: number; g: number; b: number; water: boolean; biome: number }


/** Valores da grade já interpolados para um pixel (uma conta de índice por pixel, não uma por campo). */
interface Here { land: number; sea: number; wx: number; wz: number; low: number; kind: number; states: boolean; L: Lattice | null; q: number; tu: number; tv: number }


/**
 * Onde o estado da célula (queimado, cinza, lava, terra revirada) acaba, a borda é dobrada por um ruído lento de ~2 células finas: sem isso a
 * mancha do fogo ou da cratera sai em degraus da grade grossa.
 */
const STATE_WARP = 2.2;
/** Chão sem tufo nem flor (queimado, cinza, lava, terra revirada, cratera). */
const NO_DECO = 254;
function stateAt(win: CellWindow, x: number, z: number, ax: number, az: number, face: number): number {
  const dx = vnoise(ax * 0.011, az * 0.011, 501 + face) * STATE_WARP + vnoise(ax * 0.05, az * 0.05, 503) * 0.5;
  const dz = vnoise(ax * 0.011, az * 0.011, 507 + face) * STATE_WARP + vnoise(ax * 0.05, az * 0.05, 509) * 0.5;
  return win.state[win.at(x + dx, z + dz)] as number;
}

/** Um número de 32 bits por pixel: cada byte é um sorteio (tom, deslocamento x e z, e um extra). */
function hash32(x: number, y: number, z: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 2654435761);
  return (h ^ (h >>> 15)) >>> 0;
}

function pick(list: readonly Rgb[], r: number, low: number): Rgb {
  const n = list.length;
  return list[Math.max(0, Math.min(n - 1, Math.floor((r * 0.8 + low * 0.5 + 0.1) * n)))] as Rgb;
}

/** Bioma de um vizinho de terra que não é fundo de cratera nem `skip` (até 5 células, nas 8 direções). */
function aroundBiome(win: CellWindow, q: number, fallback: number, skip = -1): number {
  const S = win.size;
  for (const k of [1, 2, 3, 4, 5]) for (const d of [k, -k, k * S, -k * S, k * (S + 1), -k * (S + 1), k * (S - 1), -k * (S - 1)]) {
    const p = q + d;
    if (p < 0 || p >= win.state.length || win.state[p] === CellState.Impact) continue;
    const b = win.biome[p] as number;
    if (b === skip || b === Biome.ShallowOcean || b === Biome.DeepOcean) continue;
    return b;
  }
  return fallback;
}

/** A terra mais alta nas 8 células em volta (a célula da costa em si costuma ser praia baixa). */
function coastTop(win: CellWindow, q: number): number {
  const S = win.size;
  let m = win.h[q] as number;
  for (const d of [1, -1, S, -S, S + 1, S - 1, -S + 1, -S - 1]) { const p = q + d; if (p >= 0 && p < win.h.length) m = Math.max(m, win.h[p] as number); }
  return m;
}
const BW = new Float32Array(2), CL = new Float32Array(2);
/** A janela tem campo lavrado ou terreiro? (só então cada pixel olha o lote dele.) */
const FIELD_WINDOWS = new WeakMap<CellWindow, boolean>();
function hasFields(win: CellWindow): boolean {
  let v = FIELD_WINDOWS.get(win);
  if (v === undefined) { v = win.state.includes(CellState.Field) || win.state.includes(CellState.Village); FIELD_WINDOWS.set(win, v); }
  return v;
}
function groundAt(H: Here, win: CellWindow, ax: number, az: number, face: number, avg: boolean, out: GroundPx): void {
  const hv = hash32(ax, az, 77 + face);
  const r0 = (hv & 255) / 256, r1 = ((hv >>> 8) & 255) / 256 - 0.5, r2 = ((hv >>> 16) & 255) / 256 - 0.5, r3 = (hv >>> 24) / 256;
  const land = H.land;
  if (land < 0) {
    const kind = H.kind, depth = -land;
    out.water = true; out.biome = Biome.ShallowOcean;
    const q = win.at(H.wx, H.wz);
    let list: readonly Rgb[];
    if (win.ice[q] && kind === 0) list = SEA_ICE;
    else if (depth < 1.6) list = FOAM;
    else if (kind === 0 && depth > 3.4 && depth < 4.4 && h3(ax >> 1, az >> 1, 91) < 0.55) list = FOAM;
    else {
      const jit = r3 * 5 - 2.5;
      const shallow = kind === 0 ? 26 : 14;
      list = depth + jit < 7 ? WATER_SHORE : depth + jit < shallow || kind !== 0 ? WATER_SHALLOW : WATER_DEEP;
    }
    put(out, avg ? meanOf(list) : pick(list, r0, H.low));
    return;
  }
  out.water = false;
  // Limite de bioma pontilhado: cada pixel sorteia um pouco a posição antes de ver de qual célula ele é.
  if (H.L) {
    const B = H.L.bw, k = H.q * 2, kn = (H.q + H.L.n) * 2, tu = H.tu, tv = H.tv;
    BW[0] = ((B[k] as number) * (1 - tu) + (B[k + 2] as number) * tu) * (1 - tv) + ((B[kn] as number) * (1 - tu) + (B[kn + 2] as number) * tu) * tv;
    BW[1] = ((B[k + 1] as number) * (1 - tu) + (B[k + 3] as number) * tu) * (1 - tv) + ((B[kn + 1] as number) * (1 - tu) + (B[kn + 3] as number) * tu) * tv;
  } else win.biomeWarp(H.wx, H.wz, BW);
  const q = win.at(H.wx + (BW[0] as number) + r1 * 0.3, H.wz + (BW[1] as number) + r2 * 0.3);
  let biome = win.biome[q] as number;
  // O fundo da cratera do relevo afunda centenas de metros e o clima dá outro bioma; de perto ele segue o chão em volta.
  if (win.state[q] === CellState.Impact) biome = aroundBiome(win, q, biome);
  // A célula de praia é grande demais (a areia saía em degraus da grade): de perto ela usa o chão de terra vizinho, e a areia vem só da faixa
  // medida a partir do mar, logo abaixo (ordem final, item 7).
  else if (biome === Biome.Beach) biome = aroundBiome(win, q, biome, Biome.Beach);
  // Célula de oceano do lado de terra da costa (a costa ondula e passa da grade): também o chão de terra vizinho, não um bloco de areia.
  if (biome === Biome.ShallowOcean || biome === Biome.DeepOcean) biome = aroundBiome(win, q, Biome.Beach, Biome.Beach);
  // A célula fria que o meteoro descongelou continua branca de perto (no vídeo a cratera fica na neve, com a neve em volta).
  if (win.ice[q] || ((win.state[q] === CellState.Impact || win.state[q] === CellState.Ejecta) && (win.temp[q] as number) < 0)) biome = Biome.Ice;
  out.biome = biome;
  let list: readonly Rgb[] = biomeTones(biome);
  const beachW = biome === Biome.Ice || biome === Biome.SnowyPeak ? 0 : biome === Biome.Swamp || biome === Biome.TropicalForest ? 6 : 14;
  // Penhasco (item 8): costa alta (terra acima de RELIEF.cliffFrom m junto do mar) não tem praia; tem a face de pedra listrada caindo
  // no mar e a borda de cima mais clara, como os degraus da folha.
  const cliff = H.sea < 13 && H.kind === 0 && biome !== Biome.Ice && coastTop(win, q) > RELIEF.cliffFrom;
  if (cliff) {
    const e = H.sea + vnoise(ax * 0.06, az * 0.06, 631 + face) * 1.5;
    if (e < 8.5) { list = CLIFF; out.biome = Biome.Mountain; put(out, avg ? meanOf(list) : (CLIFF[Math.max(0, Math.min(3, Math.round(e * 0.38) - (vnoise(ax * 0.5, az * 0.12, 633) > 0.15 ? 1 : 0)))] as Rgb)); return; }
    if (e < 10) { list = CLIFF_TOP; out.biome = Biome.Mountain; }
  }
  else if (H.sea < beachW * (1 + 0.5 * vnoise(ax * 0.02, az * 0.02, 621 + face)) + r3 * 3 - 1.5) list = biome === Biome.Ice ? SNOW : BEACH;
  else if (H.kind === 2 && biome !== Biome.Ice && land < 9 + r3 * 3 + vnoise(ax * 0.04, az * 0.04, 613) * 8) list = land < 1.5 ? RIVER_MUD : RIVER_BANK;
  else if (land < 2.2 && H.kind !== 0 && biome !== Biome.Ice) list = biome === Biome.Swamp ? MUD : BEACH;
  const state = H.states ? stateAt(win, H.wx, H.wz, ax, az, face) : (win.state[q] as number);
  let st = stateTones(groundStateKind(state));
  // Borda do queimado irregular e pontilhada (revisor do M7): perto da divisa, um ruído grande e um sorteio por bloco de 2 px decidem
  // se o pixel é do queimado ou do chão de fora (nos dois sentidos), para ele se misturar à grama em vez de parecer recortado em bloco.
  if ((st === BURNED || st === ASH || (!st && state !== CellState.Village && state !== CellState.Field && state !== CellState.Trench)) && H.states) {
    // Ruído grande (contorno orgânico, sem canto de bloco) mais o sorteio por bloco de 2 px (pontilhado na beira).
    const jx = vnoise(ax * 0.03, az * 0.03, 97 + face) * 1.4 + (h3(ax >> 1, az >> 1, 93) - 0.5) * 0.9;
    const jz = vnoise(ax * 0.03, az * 0.03, 99 + face) * 1.4 + (h3(ax >> 1, az >> 1, 95) - 0.5) * 0.9;
    const other = stateAt(win, H.wx + jx, H.wz + jz, ax, az, face), ok = groundStateKind(other);
    // Nos dois sentidos: o queimado da beira vira chão de fora, e o chão de fora da beira vira queimado.
    if (st && ok !== 'burned' && ok !== 'ash') st = stateTones(ok);
    else if (!st && (ok === 'burned' || ok === 'ash')) st = stateTones(ok);
  }
  // A cratera de perto é a marca do impacto (`crater.ts`), pintada por cima: o estado da célula do relevo não vira mancha.
  if (st) {
    list = st; out.biome = NO_DECO;
    // Chão queimado: manchas de carvão e de cinza em blocos de 2 px; brasa vermelha solta onde ainda queima.
    if (st === BURNED || st === ASH) {
      const v = vnoise(ax * 0.06, az * 0.06, 83 + face) + (h3(ax >> 1, az >> 1, 87) - 0.5) * 0.12;
      // Carvão só nas manchas mais fundas; no queimado, manchas de terra oliva e capim seco no meio (não uma mancha preta lisa).
      // (o ruído vai de -1 a 1: o carvão fica em ~15% do queimado, a terra oliva em boa parte do resto.)
      // Carvão em salpicos (ruído miúdo, blocos de 2 px), não em placas; o preto forte fica para o fundo das crateras.
      const speck = vnoise(ax * 0.3, az * 0.3, 85 + face);
      if (speck < -0.62) list = CHAR;
      else if (v > 0.7) list = st === ASH ? BURNED : SCORCH_GREY;
      else if (st === BURNED && v > 0.05 && h3(ax >> 1, az >> 1, 91) < 0.7) list = SCORCH_OLIVE;
      if (state === CellState.Burning && h3(ax >> 1, az >> 1, 89) < 0.05) list = EMBER;
    }
  }
  // Míticos (fase 2): a cidade de pedra das Coisas Antigas (blocos enormes, juntas escuras, alguns caídos), o descampado cinza da Cor
  // (chão sem cor, quebradiço) e os rastros da cria de Yog-Sothoth (covas ovais enormes, em fila).
  if (state === CellState.Ruin) {
    // Blocos ciclópicos desiguais: fileiras de altura variada, blocos de largura variada, uns caídos (chão aparece) e uns mais altos (claros).
    const row = Math.floor(az / 11), rh = 8 + Math.floor(h3(row, 3, 701) * 6), v = az - row * 11;
    const off = h3(row, 1, 701) * 20, bx = ax + off, w = 12 + Math.floor(h3(row, 5, 701) * 10), col = Math.floor(bx / w), u = bx - col * w;
    const gone = h3(col, row, 703) < 0.3 || v >= rh, tall = h3(col, row, 705) < 0.35;
    // Canto de cada bloco cortado em diagonal (pedra gasta) e tom próprio por bloco: nada de grade.
    const cut = u + v < 3 || (w - u) + (rh - v) < 4 + Math.floor(h3(col, row, 707) * 4);
    const tone = RUIN[Math.floor(h3(col, row, 709) * 4)] as Rgb;
    if (!gone && !cut) { list = u === 0 || v === 0 ? RUIN_JOINT : (u === 1 || v === 1) ? RUIN_LIT : v === rh - 1 || u === w - 1 ? [RUIN[0] as Rgb] : tall ? [tone, RUIN_LIT[0] as Rgb] : [tone]; out.biome = NO_DECO; }
    else if (h3(ax >> 1, az >> 1, 711) < 0.12) list = RUIN_JOINT;
  } else if (state === CellState.Blight) {
    list = vnoise(ax * 0.08, az * 0.08, 705) + (h3(ax >> 1, az >> 1, 707) - 0.5) * 0.3 > 0.25 ? BLIGHT_DARK : BLIGHT; out.biome = NO_DECO;
  } else if (state === CellState.Tracks) {
    const gx = Math.floor(ax / 40), gz = Math.floor(az / 40), cx = gx * 40 + 20 + (h3(gx, gz, 709) - 0.5) * 12, cz = gz * 40 + 20 + (h3(gx, gz, 711) - 0.5) * 12;
    const d = ((ax - cx) / 13) ** 2 + ((az - cz) / 8) ** 2;
    if (h3(gx, gz, 713) < 0.6 && d < 1) list = d < 0.6 ? TRACK : DIRT;
  }
  // Campo lavrado (como o vídeo): lotes retangulares alinhados à tela, de trigo em fileiras retas, separados por uma trilha de terra.
  // O lote é do campo se o meio dele cai numa célula lavrada (a borda não segue a forma torta da célula).
  // Os lotes seguem a grade das células (dois por célula, 64 × 32 px), sem a distorção do relevo: a lavoura tem a forma do
  // bloco de células lavradas, de bordas retas.
  let tended = false;
  const own = hasFields(win) ? win.state[win.at(ax / ART, az / ART)] as number : 0;
  if (own === CellState.Field || state === CellState.Field) {
    if (own === CellState.Field) {
      const gx = Math.floor(ax / 64), gz = Math.floor(az / 32), u = ax - gx * 64, v = az - gz * 32;
      out.biome = NO_DECO; tended = true;
      if (u < 3 || v < 2) list = u < 2 || v < 1 ? PATH : TILLED;
      else list = (u + (h3(gx, gz, 731) < 0.5 ? 0 : 2)) % 4 === 0 ? WHEAT_DARK : r0 < 0.1 ? WHEAT_LIT : WHEAT;
    } else { list = biomeTones(biome); out.biome = biome; }
  }
  if (state === CellState.Village && own !== CellState.Village && own !== CellState.Field) { list = biomeTones(biome); out.biome = biome; }
  // Trilha entre aldeias: terra batida seguindo a curva lisa das células marcadas, com a beira de capim pisado.
  if (state === CellState.Road && own !== CellState.Field && own !== CellState.Village) {
    const rd = win.bspline(win.road, H.wx, H.wz) + vnoise(ax * 0.05, az * 0.05, 541) * 0.12;
    if (rd > 0.8) { list = PATH; out.biome = NO_DECO; } else if (rd > 0.74 && r0 < 0.6) { list = PATH_EDGE; out.biome = NO_DECO; }
  }
  // Terreiro da aldeia (como no vídeo): clareira de terra batida com tufos de capim pisado, sem mato.
  if (own === CellState.Village) {
    // Terra batida de uma cor só (o chão do bioma não aparece por baixo), com pedrinhas e um tufo de capim de vez em quando.
    // A borda segue a curva lisa das células do terreiro (cantos redondos, beira de capim pisado), sem quina de célula.
    const rd = win.bspline(win.road, ax / ART, az / ART) + vnoise(ax * 0.04, az * 0.04, 549) * 0.1;
    if (rd < 0.62) { list = biomeTones(biome); out.biome = biome; }
    else { list = rd < 0.7 || r0 < 0.1 ? PATH_EDGE : r0 > 0.97 ? biomeTones(biome) : PATH; out.biome = NO_DECO; tended = true; }
  }
  // Rachadura do terremoto: fenda estreita e serrilhada com terra jogada nas beiras; o resto da célula fica com o chão dela (era um bloco de terra).
  if (state === CellState.Crack) {
    // A fenda corre pelo meio da faixa de células rachadas (o bilinear do "é rachada" passa de 0,8 só ali), serrilhada por um ruído curto.
    // Fenda fina e contínua: a linha que liga as células rachadas (como os rios), serrilhada por um ruído curto; afina nas pontas.
    win.crackLine(H.wx + vnoise(ax * 0.12, az * 0.12, 523) * 0.18, H.wz + vnoise(ax * 0.12, az * 0.12, 527) * 0.18, CL);
    const half = (0.05 + 0.13 * (CL[1] as number)) * (0.75 + 0.5 * vnoise(ax * 0.05, az * 0.05, 529));
    if ((CL[0] as number) < half) list = CRACK; else if ((CL[0] as number) < half + 0.1 && r0 > 0.45) list = DIRT; else { list = biomeTones(biome); out.biome = biome; }
  }
  // Deslizamento: terra solta em línguas e manchas, com o chão aparecendo entre elas (era um bloco de terra chapado).
  else if (state === CellState.Slide) {
    // A borda sai da curva lisa do "é deslizamento" com ruído: nada de canto de célula.
    const sl = win.bspline(win.slide, H.wx, H.wz) + vnoise(ax * 0.02, az * 0.02, 509) * 0.25 + vnoise(ax * 0.08, az * 0.08, 511) * 0.1;
    // Pedras e terra soltas espalhadas, não uma mancha: o chão de antes aparece entre elas.
    if (sl > 0.6 && r0 < 0.3) list = ROCKY; else if (sl > 0.75 && r0 < 0.55) list = DIRT; else { list = biomeTones(biome); out.biome = biome; }
  }
  // Lama que o tsunami ou a enchente deixou: barro molhado com manchas mais claras e poças, não uma mancha chapada.
  else if (st === MUD) {
    const v = vnoise(ax * 0.03, az * 0.03, 507 + face) + (r1 * 0.1);
    if (v > 0.45) list = WATER_SHORE; else if (v > 0.3) list = MUD_WET; else if (v < -0.25) list = DIRT;
  }
  // Geleira (gelo de terra): faixas azuladas que descem com o gelo e fendas finas de través, como no gelo de verdade visto de cima.
  else if (!st && biome === Biome.Ice && land > 3) {
    const band = vnoise(ax * 0.004 + face * 17, az * 0.016, 515) + r1 * 0.05;
    const crev = Math.abs(vnoise(ax * 0.012 + face * 17, az * 0.003, 517) + 0.15 * vnoise(ax * 0.05, az * 0.05, 519));
    if (crev < 0.03) list = CREVASSE; else if (band > 0.15) list = ICE_BLUE;
  }
  else if (!st && (biome === Biome.Swamp || biome === Biome.SnowyPeak)) {
    // Pântano: poças de água parada com borda de lama; pico nevado: pedra aparecendo no meio da neve. Manchas largas (ruído de baixa frequência).
    const v = vnoise(ax * 0.018 + face * 37, az * 0.018, 71 + biome) + vnoise(ax * 0.07, az * 0.07, 73) * 0.25 + r1 * 0.04;
    if (biome === Biome.Swamp && v > 0.36) list = v > 0.42 ? BOG : BOG_EDGE;
    else if (biome === Biome.SnowyPeak && vnoise(ax * 0.04 + face * 37, az * 0.04, 79) > 0.55) list = ROCKY;
  }
  // Relevo (item 8): serra ligada nas terras altas e dunas no deserto quente, como sombra em 3 tons; a crista alta da serra leva neve.
  let step = 0, snow = false;
  const Lr = H.L;
  if (Lr && !tended && (!st || state === CellState.Crack) && list !== BEACH && list !== RIVER_BANK && list !== RIVER_MUD && list !== MUD) {
    const q0 = H.q, n = Lr.n, tu = H.tu, tv = H.tv, dith = h3(ax >> 1, az >> 1, 97 + face);
    const rel = Lr.rel, crest = Lr.crest, hmA = Lr.hm, frA = Lr.fadeR, D = Lr.dunes;
    if (rel && crest && hmA && frA && bil(rel, q0, n, tu, tv) > 0.005) {
      // Inclinação da serra: diferença na grade, misturada entre as duas linhas (a sombra muda de 4 em 4 px, com pontilhado na troca).
      step = shadeFromGrad(bil(Lr.gx as Float32Array, q0, n, tu, tv), bil(Lr.gz as Float32Array, q0, n, tu, tv), RELIEF.ridgeGain, dith);
      // Neve só na crista: o vale fica de pedra mesmo nas células de gelo da serra, e a neve desce em línguas pela crista.
      const iced = biome === Biome.Ice || biome === Biome.SnowyPeak, hm = bil(hmA, q0, n, tu, tv);
      // O bônus da célula de gelo some junto da aresta da face (lá a divisa de bioma é reta; a neve não segue essa reta).
      // O bônus do gelo é pequeno: o gelo da simulação segue as faixas de latitude e desenhava listras retas.
      const score = hm + (bil(crest, q0, n, tu, tv) - 1) * 1800 + (dith - 0.5) * 80 + (iced ? 300 * bil(frA, q0, n, tu, tv) : 0);
      // Neve de crista só onde a serra está inteira: antes dela vem a faixa de pedra, e a mata não encosta na neve.
      if (score > RELIEF.snowLine && ridgeWeight(hm) > 0.55) { list = SNOW; snow = true; }
      // Gelo da simulação dentro da serra: abaixo da linha da neve vira pedra (a neve não desce ao lago nem encosta na mata).
      else if (iced) { list = ROCKY; out.biome = Biome.Mountain; }
    } else if (D && biome === Biome.HotDesert) {
      const k = q0 * 3, kn = (q0 + n) * 3;
      const w = ((D[k] as number) * (1 - tu) + (D[k + 3] as number) * tu) * (1 - tv) + ((D[kn] as number) * (1 - tu) + (D[kn + 3] as number) * tu) * tv;
      const big = ((D[k + 1] as number) * (1 - tu) + (D[k + 4] as number) * tu) * (1 - tv) + ((D[kn + 1] as number) * (1 - tu) + (D[kn + 4] as number) * tu) * tv;
      const al = ((D[k + 2] as number) * (1 - tu) + (D[k + 5] as number) * tu) * (1 - tv) + ((D[kn + 2] as number) * (1 - tu) + (D[kn + 5] as number) * tu) * tv;
      const edge = Math.min(H.wx, H.wz, win.fine - H.wx, win.fine - H.wz);
      if (edge > 9) step = duneToneFrom(H.wx, H.wz, w, big, al, dith);
    }
  }
  put(out, avg ? meanOf(list) : pick(list, r0, H.low));
  if (step !== 0) {
    const k = step > 0 ? 1 + RELIEF.shadeLight : step === -1 ? 1 - RELIEF.shadeDark * 0.55 : 1 - RELIEF.shadeDark;
    out.r = Math.min(255, out.r * k * (snow && step < 0 ? 0.9 : 1)); out.g = Math.min(255, out.g * k * (snow && step < 0 ? 0.94 : 1)); out.b = Math.min(255, out.b * k);
  }
}

/** Bilinear na grade da treliça (ponto q0 e os vizinhos de baixo e da direita). */
function bil(a: Float32Array, q0: number, n: number, tu: number, tv: number): number {
  return ((a[q0] as number) * (1 - tu) + (a[q0 + 1] as number) * tu) * (1 - tv) + ((a[q0 + n] as number) * (1 - tu) + (a[q0 + n + 1] as number) * tu) * tv;
}

function meanOf(list: readonly Rgb[]): Rgb {
  const key = list as unknown as number;
  let m = TONE_CACHE.get(key);
  if (!m) { m = [mean(list)]; TONE_CACHE.set(key, m); }
  return m[0] as Rgb;
}
function put(o: GroundPx, c: Rgb): void { o.r = c[0]; o.g = c[1]; o.b = c[2]; }

/** Variação larga do tom (manchas suaves no chão, como no vídeo). */
function vlow(X: number, Z: number, face: number): number {
  const ix = Math.floor(X * 0.5), iz = Math.floor(Z * 0.5), u = X * 0.5 - ix, v = Z * 0.5 - iz;
  const a = h3(ix, iz, 61 + face), b = h3(ix + 1, iz, 61 + face), c = h3(ix, iz + 1, 61 + face), e = h3(ix + 1, iz + 1, 61 + face);
  return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v - 0.5;
}

/** As plantas candidatas numa área (células finas da face), já com o estado do lugar. */
function plantsIn(win: CellWindow, L: Lattice, face: number, X0: number, Z0: number, X1: number, Z1: number): PlantPick[] {
  const out: PlantPick[] = [];
  const g0x = Math.floor(X0 / PLANT_STEP), g1x = Math.ceil(X1 / PLANT_STEP), g0z = Math.floor(Z0 / PLANT_STEP), g1z = Math.ceil(Z1 / PLANT_STEP);
  for (let gz = g0z; gz < g1z; gz++) for (let gx = g0x; gx < g1x; gx++) {
    // A maior parte dos pontos não tem nada: sai cedo, antes de ler o lugar.
    if (h3(gx, gz, 401 + face) > 0.42) continue;
    const cx = (gx + 0.5) * PLANT_STEP, cz = (gz + 0.5) * PLANT_STEP;
    const wx = L.sample(L.wx, cx, cz), wz = L.sample(L.wz, cx, cz);
    win.biomeWarp(wx, wz, BW);
    const q = win.at(wx + (BW[0] as number), wz + (BW[1] as number));
    // Lavoura, terreiro e trilha dos povos vão pela célula sem distorção (como o chão deles): nada de pedra ou mato no trigo.
    const own = win.state[win.at(cx, cz)] as number;
    if (own === CellState.Field || own === CellState.Village || own === CellState.Road || own === CellState.Trench) continue;
    const biome = win.biome[q] as number;
    const dep = win.w.deposit[win.cell[q] as number] as number;
    const p = pickPlant(face, gx, gz, biome, win.cover[q] as number, win.state[q] as number, win.temp[q] as number, clusterNoise(face, cx, cz), dep !== 0 && depositType(dep) === Resource.Limestone);
    if (!p) continue;
    const land = L.sample(L.land, p.x, p.z), sea = L.sample(L.sea, p.x, p.z);
    const tree = TREES.has(p.kind);
    if (land < (FORMATIONS.has(p.kind) ? 12 : tree ? 7 : 3)) continue;
    if (sea < 10 && p.kind !== 'palm' && biome !== Biome.Swamp) continue;
    if (win.ice[q] && p.kind !== 'rock' && p.kind !== 'boulder') continue;
    out.push(p);
  }
  return out;
}

function decorate(rgba: Uint8Array, size: number, t: number, ox: number, oz: number, face: number, biomeOf: Uint8Array): void {
  const cell = 6, n = Math.ceil((CHUNK * ART) / cell);
  const ax0 = Math.round(ox * ART), az0 = Math.round(oz * ART);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const gx = Math.floor(ax0 / cell) + i, gz = Math.floor(az0 / cell) + j;
    const r = h3(gx, gz, 501 + face);
    if (r > 0.6) continue;
    const px = gx * cell + Math.floor(h3(gx, gz, 503) * cell) - ax0, py = gz * cell + Math.floor(h3(gx, gz, 507) * cell) - az0;
    const tx = Math.floor(px / t), ty = Math.floor(py / t);
    if (tx < 1 || ty < 1 || tx >= size - 3 || ty >= size - 3) continue;
    const biome = biomeOf[ty * size + tx] as number;
    const dc = DECO[biome];
    if (!dc || biome === 255) continue;
    const set = (x: number, y: number, c: Rgb): void => {
      const X = Math.floor((px + x) / t), Y = Math.floor((py + y) / t);
      if (X < 0 || Y < 0 || X >= size || Y >= size || biomeOf[Y * size + X] !== biome) return;
      const o = (Y * size + X) * 4;
      rgba[o] = c[0]; rgba[o + 1] = c[1]; rgba[o + 2] = c[2];
    };
    const k = h3(gx, gz, 509);
    if (r < dc.tuft) {
      // Tufo em "V": pontas claras, base escura.
      if (k < 0.4) { set(0, 0, dc.light); set(2, 0, dc.light); set(1, 1, dc.dark); }
      else if (k < 0.7) { set(0, 0, dc.light); set(1, 1, dc.dark); set(2, 1, dc.dark); set(3, 0, dc.light); set(1, 0, dc.dark); }
      else { set(1, 0, dc.light); set(0, 1, dc.dark); set(2, 1, dc.dark); set(1, 1, dc.dark); }
    } else if (r < dc.tuft + dc.flower && dc.flowers.length) {
      const c = dc.flowers[Math.floor(k * dc.flowers.length)] as Rgb;
      set(0, 0, c); set(0, 1, dc.dark);
      if (k > 0.5) { set(2, 1, c); set(2, 2, dc.dark); }
    } else if (r < dc.tuft + dc.flower + dc.pebble) {
      set(0, 0, PEBBLE[0] as Rgb); set(1, 0, PEBBLE[1] as Rgb);
      if (k > 0.5) { set(0, 1, PEBBLE[1] as Rgb); set(1, 1, PEBBLE[2] as Rgb); }
    }
  }
}

/** Um pedaço no nível pedido. */
/** As marcas de impacto que encostam no pedaço (mesma face), em células finas. */
export function marksNear(w: CoarseWorld, face: number, ox: number, oz: number): CraterMark[] {
  const m = w.marks, out: CraterMark[] = [];
  if (!m) return out;
  const n = w.n;
  for (let i = 0; i + MARK_FIELDS <= m.length; i += MARK_FIELDS) {
    const c = m[i] as number, f = Math.floor(c / (n * n));
    if (f !== face) continue;
    const rest = c - f * n * n, X = ((rest % n) + 0.5) * DETAIL, Z = (n - 1 - Math.floor(rest / n) + 0.5) * DETAIL;
    const [a] = craterHalf(m[i + 1] as number), reach = (a * 2.4) / ART;
    if (X + reach < ox || X - reach > ox + CHUNK || Z + reach < oz || Z - reach > oz + CHUNK) continue;
    out.push({ face, X, Z, size: m[i + 1] as number, seed: m[i + 2] as number, wet: m[i + 3] === 1, snow: m[i + 4] === 1 });
  }
  return out;
}

export function paintChunk(w: CoarseWorld, hydro: Hydro | null, face: number, cx: number, cz: number, level: number): ChunkPaint {
  const t = LEVEL_TEXEL[level] as number, size = (CHUNK * ART) / t;
  const ox = cx * CHUNK, oz = cz * CHUNK;
  const win = new CellWindow(w, hydro, face, Math.floor(ox / DETAIL) - MARGIN, Math.floor(oz / DETAIL) - MARGIN, CHUNK / DETAIL + 2 * MARGIN);
  // A janela é larga (pela distorção das divisas), mas só os rios perto do pedaço importam: a busca do rio mais perto fica curta.
  const near = PAD + 6;
  win.rivers = win.rivers.filter((r) => Math.max(r.ax, r.bx) > ox - near && Math.min(r.ax, r.bx) < ox + CHUNK + near && Math.max(r.az, r.bz) > oz - near && Math.min(r.az, r.bz) < oz + CHUNK + near);
  const L = new Lattice(win, ox, oz, level === 2 ? 0.5 : LSTEP);
  const rgba = new Uint8Array(size * size * 4), biomeOf = new Uint8Array(size * size);
  const g: GroundPx = { r: 0, g: 0, b: 0, water: false, biome: 0 };
  // Todos os níveis sorteiam o tom por texel: de longe o pontilhado do chão continua lá, como no vídeo.
  const avg = false;
  const H: Here = { land: 0, sea: 0, wx: 0, wz: 0, low: 0, kind: 0, states: win.state.some((v) => groundStateKind(v) !== null), L, q: 0, tu: 0, tv: 0 }, ln = L.n;
  for (let j = 0; j < size; j++) {
    const v = (oz + ((j + 0.5) * t) / ART - L.Z0) / L.step, iv = Math.min(ln - 2, Math.floor(v)), tv = v - iv;
    for (let i = 0; i < size; i++) {
    const u = (ox + ((i + 0.5) * t) / ART - L.X0) / L.step, iu = Math.min(ln - 2, Math.floor(u)), tu = u - iu;
    const q = iv * ln + iu, w00 = (1 - tu) * (1 - tv), w10 = tu * (1 - tv), w01 = (1 - tu) * tv, w11 = tu * tv;
    H.land = (L.land[q] as number) * w00 + (L.land[q + 1] as number) * w10 + (L.land[q + ln] as number) * w01 + (L.land[q + ln + 1] as number) * w11;
    H.sea = (L.sea[q] as number) * w00 + (L.sea[q + 1] as number) * w10 + (L.sea[q + ln] as number) * w01 + (L.sea[q + ln + 1] as number) * w11;
    H.wx = (L.wx[q] as number) * w00 + (L.wx[q + 1] as number) * w10 + (L.wx[q + ln] as number) * w01 + (L.wx[q + ln + 1] as number) * w11;
    H.wz = (L.wz[q] as number) * w00 + (L.wz[q + 1] as number) * w10 + (L.wz[q + ln] as number) * w01 + (L.wz[q + ln + 1] as number) * w11;
    H.low = (L.low[q] as number) * w00 + (L.low[q + 1] as number) * w10 + (L.low[q + ln] as number) * w01 + (L.low[q + ln + 1] as number) * w11;
    H.kind = L.kind[q + (tv < 0.5 ? 0 : ln) + (tu < 0.5 ? 0 : 1)] as number;
    H.q = q; H.tu = tu; H.tv = tv;
    const ax = Math.floor(ox * ART) + i * t, az = Math.floor(oz * ART) + j * t;
    groundAt(H, win, ax, az, face, avg, g);
    const o = (j * size + i) * 4;
    rgba[o] = g.r; rgba[o + 1] = g.g; rgba[o + 2] = g.b; rgba[o + 3] = 255;
    biomeOf[j * size + i] = g.water ? 255 : g.biome;
    }
  }
  if (t <= 2) decorate(rgba, size, t, ox, oz, face, biomeOf);
  // Jazidas visíveis (item 8): pedras da cor do minério ou a poça de petróleo, pintadas no chão do pedaço.
  const tex = (x: number, y: number): number => { const i = Math.floor(x / t), j = Math.floor(y / t); return i < 0 || j < 0 || i >= size || j >= size ? -1 : j * size + i; };
  const setPx = (x: number, y: number, r: number, gg: number, b: number): void => { const q = tex(x, y); if (q < 0 || biomeOf[q] === 255) return; rgba[q * 4] = r; rgba[q * 4 + 1] = gg; rgba[q * 4 + 2] = b; };
  const getPx = (x: number, y: number): [number, number, number] | null => { const q = tex(x, y); return q < 0 || biomeOf[q] === 255 ? null : [rgba[q * 4] as number, rgba[q * 4 + 1] as number, rgba[q * 4 + 2] as number]; };
  for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
    const c = win.cell[j * win.size + i] as number, code = w.deposit[c] as number;
    if (!code || (win.h[j * win.size + i] as number) <= 0) continue;
    const X = (win.x0 + i) * DETAIL + 2, Z = (win.z0 + j) * DETAIL + 2;
    if (X < ox - 3 || Z < oz - 3 || X > ox + CHUNK + 3 || Z > oz + CHUNK + 3) continue;
    paintDeposit(code, (X - ox) * ART, (Z - oz) * ART, c, setPx, getPx);
  }
  const marks = marksNear(w, face, ox, oz);
  // Plantas: desenhos de pé soltos, em todos os níveis (a página as põe em pé na tela e faz a sombra de todas juntas).
  // Primeiro as grandes: de longe, a página desenha só elas (capim e flor somem antes, já do tamanho de menos de um pixel).
  const B = plantBank();
  const list = plantsIn(win, L, face, ox, oz, ox + CHUNK, oz + CHUNK);
  const big: number[] = [], small: number[] = [], fire: number[] = [];
  for (const p of list) {
    if (p.x < ox || p.x >= ox + CHUNK || p.z < oz || p.z >= oz + CHUNK) continue;
    if (marks.length && inCrater(marks, ART, p.x, p.z)) continue;
    // Chão rasgado pelo terremoto: nada fica de pé dentro da faixa rachada.
    if (win.state[win.at(Math.floor(p.x), Math.floor(p.z))] === CellState.Crack) { win.crackLine(p.x, p.z, CL); if ((CL[0] as number) < 0.45) continue; }
    const id = plantIndex(p.kind, p.state, p.variant);
    // Planta em chamas: o fogo sobe pela copa (2 chamas na altura da planta) e o desenho é o da planta seca e escura.
    if (win.state[win.at(Math.floor(p.x), Math.floor(p.z))] === CellState.Burning) {
      const art = B.art[id] as Img, b = art.bounds(), tall = art.ay - b.y0, wide = TREES.has(p.kind);
      for (let k = 0; k < (wide ? 3 : 1); k++) fire.push(p.x + (h3(id, k, 3) - 0.5) * (b.x1 - b.x0) / ART * 0.6, p.z + 0.01, tall * (0.25 + 0.3 * k + h3(id, k, 4) * 0.15), wide ? 1 : 0);
    }
    (B.shadow[id] ? big : small).push(Math.round((p.x - ox) * ART), Math.round((p.z - oz) * ART), id);
  }
  const plants = new Float32Array(big.length + small.length + 1);
  plants[0] = big.length / 3;
  plants.set(big, 1); plants.set(small, 1 + big.length);
  // Chão dos bichos.
  const G = CHUNK + 1, mask = new Uint8Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const X = ox + i, Z = oz + j, land = L.sample(L.land, X, Z);
    const st = win.state[win.at(X, Z)] as number;
    if (st === CellState.Surge || st === CellState.Flooded || st === CellState.Wave) mask[j * G + i] = 3;
    else if (land < -4 && L.nearestKind(X, Z) === 0) mask[j * G + i] = 2;
    // Rio e lago fundos (M6: os soldados também não pisam): 4; a margem continua 1.
    else if (land < -1) mask[j * G + i] = 4;
    else if (land < 2) mask[j * G + i] = 1;
    // Bicho selvagem não entra na aldeia nem na lavoura (M4).
    else if (st === CellState.Village || st === CellState.Field || st === CellState.Trench) mask[j * G + i] = 1;
  }
  // Fogo rasteiro no capim da célula que queima (as chamas das plantas grandes já vieram acima).
  const flames = fire;
  for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
    if (win.state[j * win.size + i] !== CellState.Burning) continue;
    const c = win.cell[j * win.size + i] as number, X = (win.x0 + i) * DETAIL, Z = (win.z0 + j) * DETAIL;
    for (let k = 0; k < 4; k++) {
      const x = X + 0.4 + h3(c, k, 1) * 3.2, z = Z + 0.4 + h3(c, k, 2) * 3.2;
      if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) flames.push(x, z, 0, 0);
    }
  }
  // Área recém-queimada: brasa e fumaça fina subindo (tamanho 2), uma por célula.
  for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
    if (win.state[j * win.size + i] !== CellState.Burned) continue;
    const c = win.cell[j * win.size + i] as number, x = (win.x0 + i) * DETAIL + 0.5 + h3(c, 5, 1) * 3, z = (win.z0 + j) * DETAIL + 0.5 + h3(c, 5, 2) * 3;
    if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) flames.push(x, z, 0, 2);
  }
  // Terremoto (item 8): cada célula rachada solta poeira enquanto o chão treme (tipo 4; a vista de perto só desenha durante o tremor).
  for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
    if (win.state[j * win.size + i] !== CellState.Crack) continue;
    const c = win.cell[j * win.size + i] as number, X = (win.x0 + i) * DETAIL, Z = (win.z0 + j) * DETAIL;
    for (let k = 0; k < 2; k++) {
      const x = X + 1 + h3(c, k, 8) * 2, z = Z + 1 + h3(c, k, 9) * 2;
      if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) flames.push(x, z, 0, 4);
    }
  }
  // Tsunami (item 8): a faixa da onda que a simulação passa pelo mar vira uma parede d'água alta, de muitas colunas lado a lado (tipo 3).
  for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
    if (win.state[j * win.size + i] !== CellState.Wave) continue;
    // Uma frente só: a célula de onda com outra logo abaixo fica atrás dela e não ganha parede (nada de fileiras empilhadas).
    if (j + 1 < win.size && win.state[(j + 1) * win.size + i] === CellState.Wave) continue;
    const X = (win.x0 + i) * DETAIL, Z = (win.z0 + j) * DETAIL;
    // Ponta da frente (sem onda ao lado, nem na fileira de cima): ganha o trecho que baixa e some no mar.
    const wave = (a: number, b: number): boolean => a >= 0 && b >= 0 && a < win.size && b < win.size && win.state[b * win.size + a] === CellState.Wave;
    const leftEnd = !wave(i - 1, j) && !wave(i - 1, j - 1) && !wave(i - 1, j + 1), rightEnd = !wave(i + 1, j) && !wave(i + 1, j - 1) && !wave(i + 1, j + 1);
    for (let k = 0; k < 8; k++) {
      // Uma fileira só e cerrada, que passa meia célula de cada lado: as células vizinhas da faixa viram uma parede só.
      const x = X - 1 + (k + 0.5) * ((DETAIL + 2) / 8), z = Z + 2, end = k === 0 && leftEnd ? 1 : k === 7 && rightEnd ? 2 : 0;
      if (end && k === 7) { if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) flames.push(x + 0.9, z, 2, 3); continue; }
      if (end && k === 0) { if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) flames.push(x - 0.9, z, 1, 3); continue; }
      if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) flames.push(x, z, 0, 3);
    }
  }
  return { level, size, rgba, plants, mask, flames: new Float32Array(flames) };
}

// ---------------------------------------------------------------------------------------------
// Mapa fino do globo: uma cor por célula fina (1024 × 1024 por face), para a passagem de longe.

/** Cor média de uma célula fina, como o pedaço a mostraria de muito longe: chão, água, rio e a copa das árvores. Devolve as linhas y0 a y1 da face. */
export function paintFarFace(w: CoarseWorld, hydro: Hydro | null, face: number, y0: number, y1: number): Uint8Array {
  const n = w.n, N = n * DETAIL, B = plantBank();
  const win = new CellWindow(w, hydro, face, -2, -2, n + 4);
  const out = new Uint8Array((y1 - y0) * N * 4);
  const wv = new Float32Array(2);
  for (let y = y0; y < y1; y++) {
    const Z = N - (y + 0.5);
    for (let x = 0; x < N; x++) {
      const X = x + 0.5;
      win.warp(X, Z, wv);
      const wx = X + (wv[0] as number), wz = Z + (wv[1] as number);
      const hs = win.bilinear(win.h, wx, wz), lake = win.bilinear(win.lake, wx, wz);
      const q = win.at(wx, wz);
      let c: Rgb;
      const o = ((y - y0) * N + x) * 4;
      if (hs < 0 || lake > 0.5) {
        c = win.ice[q] && lake <= 0.5 ? meanOf(SEA_ICE) : hs > -60 || lake > 0.5 ? meanOf(WATER_SHALLOW) : meanOf(WATER_DEEP);
        out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = 0;
        continue;
      }
      let biome = win.biome[q] as number;
      // Célula de oceano do lado de terra da costa (a costa ondula e passa da grade): também o chão de terra vizinho, não um bloco de areia.
  if (biome === Biome.ShallowOcean || biome === Biome.DeepOcean) biome = aroundBiome(win, q, Biome.Beach, Biome.Beach);
      if (win.ice[q]) biome = Biome.Ice;
      const st = stateTones(groundStateKind(win.state[q] as number));
      c = meanOf(st ?? (hs < 25 && biome !== Biome.Ice ? BEACH : biomeTones(biome)));
      let r = c[0], g = c[1], b = c[2], tree = 0;
      // Árvores: os 4 pontos candidatos da célula.
      for (let k = 0; k < 4; k++) {
        const gx = Math.floor(X / PLANT_STEP) - (k & 1) + 0, gz = Math.floor(Z / PLANT_STEP) - (k >> 1);
        if (h3(gx, gz, 401 + face) > 0.42) continue;
        const cx2 = (gx + 0.5) * PLANT_STEP, cz2 = (gz + 0.5) * PLANT_STEP;
        const p = pickPlant(face, gx, gz, biome, win.cover[q] as number, win.state[q] as number, win.temp[q] as number, clusterNoise(face, cx2, cz2));
        if (!p) continue;
        const id = plantIndex(p.kind, p.state, p.variant), f = B.far[id] as [number, number, number], a = (B.cover[id] as number) * 0.9;
        r += (f[0] - r) * a; g += (f[1] - g) * a; b += (f[2] - b) * a;
        if (TREES.has(p.kind) && p.state !== 'burned') tree += a * 0.28;
      }
      // Alfa: quanto da célula é copa (o globo desenha os pontinhos das árvores com ele; a água fica em 0).
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = Math.round(Math.min(0.85, tree) * 255);
    }
  }
  // Rios por cima, como linhas: cor da água pela parte da célula que o rio cobre.
  const water = meanOf(WATER_SHORE);
  for (const s of win.rivers) {
    const len = Math.hypot(s.bx - s.ax, s.bz - s.az), steps = Math.max(1, Math.ceil(len * 2));
    for (let i = 0; i <= steps; i++) {
      const X = s.ax + ((s.bx - s.ax) * i) / steps, Z = s.az + ((s.bz - s.az) * i) / steps;
      const x = Math.floor(X), y = Math.floor(N - Z);
      if (x < 0 || y < y0 || x >= N || y >= y1) continue;
      const o = ((y - y0) * N + x) * 4, a = Math.min(1, s.half * 1.4 + 0.25);
      out[o] = (out[o] as number) + (water[0] - (out[o] as number)) * a; out[o + 1] = (out[o + 1] as number) + (water[1] - (out[o + 1] as number)) * a; out[o + 2] = (out[o + 2] as number) + (water[2] - (out[o + 2] as number)) * a;
    }
  }
  return out;
}
