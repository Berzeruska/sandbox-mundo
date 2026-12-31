import { Biome } from '../world/biomes';
import { CellState } from '../world/disasters/ground';
import { coarseIndex, DETAIL } from './chart';
import { RIVER_FLOW, type Hydro } from './rivers';
import { h3 } from './raster';
import type { PlantKind } from './plants';

/**
 * Da grade grande do mundo para o pixel de arte (`docs/M3-estilo.md`, escala: 1 célula fina = 16 × 16 pixels de arte).
 * Uma janela de células grandes (com folga em volta, atravessando as arestas do cubo) dá: costa e limites ondulados, bioma, rios em curva,
 * lagos e o sorteio das plantas. Mesma posição, mesmo resultado: o pedaço de perto, o de longe e o mapa do globo saem da mesma conta.
 */
export const ART = 16;

/** O chão de todas as células grandes, copiado da simulação. */
export interface CoarseWorld {
  n: number;
  height: Int16Array;
  /** Cor do globo; o bioma está nos 4 bits baixos do alfa. */
  rgba: Uint8Array;
  cover: Uint8Array;
  state: Uint8Array;
  deposit: Uint8Array;
  ice: Uint8Array;
  temp: Int8Array;
  volcano: Uint8Array;
  /** Marcas de impacto, `MARK_FIELDS` números cada (`src/pixel/crater.ts`). */
  marks?: Int32Array;
}

/** Ruído de valor em 2D, suave, em [-1, 1]. */
export function vnoise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x), iz = Math.floor(z), u = x - ix, v = z - iz;
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = h3(ix, iz, seed), b = h3(ix + 1, iz, seed), c = h3(ix, iz + 1, seed), d = h3(ix + 1, iz + 1, seed);
  return 2 * ((a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv) - 1;
}

export interface RiverSeg { ax: number; az: number; bx: number; bz: number; half: number }

/**
 * Janela de células grandes em volta de um pedaço (ou de uma face inteira, para o mapa do globo).
 * Coordenadas: `X`, `Z` finos da face (Z = N − y). Célula grande (i, j) ocupa [4i, 4i + 4) × [4j, 4j + 4).
 */
export class CellWindow {
  readonly size: number;
  readonly cell: Int32Array;
  readonly h: Float32Array;
  readonly biome: Uint8Array;
  readonly cover: Float32Array;
  readonly state: Uint8Array;
  readonly ice: Uint8Array;
  readonly temp: Int8Array;
  readonly lake: Float32Array;
  /** 1 nas células rachadas pelo terremoto: o bilinear disso dá a linha do meio da faixa rachada, onde a fenda passa. */
  readonly crack: Float32Array;
  /** 1 nas células de deslizamento. */
  readonly slide: Float32Array;
  /** Trilha e chão batido dos povos (M4): 1 na célula, a curva lisa dá o caminho. */
  readonly road: Float32Array;
  readonly fine: number;
  rivers: RiverSeg[] = [];

  constructor(readonly w: CoarseWorld, readonly hydro: Hydro | null, readonly face: number, readonly x0: number, readonly z0: number, size: number, withRivers = true) {
    this.size = size;
    const n = w.n, k = size * size;
    this.fine = n * DETAIL;
    this.cell = new Int32Array(k); this.h = new Float32Array(k); this.biome = new Uint8Array(k); this.cover = new Float32Array(k);
    this.state = new Uint8Array(k); this.ice = new Uint8Array(k); this.temp = new Int8Array(k); this.lake = new Float32Array(k); this.crack = new Float32Array(k); this.slide = new Float32Array(k); this.road = new Float32Array(k);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const c = coarseIndex(n, face, x0 + i, n - 1 - (z0 + j)), q = j * size + i;
      this.cell[q] = c;
      this.h[q] = w.height[c] as number;
      this.biome[q] = (w.rgba[c * 4 + 3] as number) & 15;
      this.cover[q] = (w.cover[c] as number) / 255;
      this.state[q] = w.state[c] as number;
      this.ice[q] = w.ice[c] as number;
      this.temp[q] = w.temp[c] as number;
      this.lake[q] = hydro && hydro.lake[c] && !w.ice[c] ? 1 : 0;
      this.crack[q] = w.state[c] === CellState.Crack ? 1 : 0;
      this.slide[q] = w.state[c] === CellState.Slide ? 1 : 0;
      this.road[q] = w.state[c] === CellState.Road || w.state[c] === CellState.Village ? 1 : 0;
    }
    if (withRivers) this.rivers = riverSegments(this);
  }

  /** Índice na janela da célula grande sob (X, Z), presa à borda. */
  at(X: number, Z: number): number {
    const i = Math.max(0, Math.min(this.size - 1, Math.floor(X / DETAIL) - this.x0)), j = Math.max(0, Math.min(this.size - 1, Math.floor(Z / DETAIL) - this.z0));
    return j * this.size + i;
  }

  /**
   * Campo das células por spline cúbica (B-spline uniforma, 4 × 4 células): lisa até a curvatura, sem as quinas do bilinear nos centros
   * das células (o sombreado do relevo desenhava a grade grossa com elas). Aproxima: os picos ficam um pouco mais baixos.
   */
  bspline(a: Float32Array, X: number, Z: number): number {
    const u = X / DETAIL - 0.5 - this.x0, v = Z / DETAIL - 0.5 - this.z0, s = this.size;
    const iu = Math.floor(u), iv = Math.floor(v), tu = u - iu, tv = v - iv;
    const B = (t: number, k: number): number => k === 0 ? (1 - t) ** 3 / 6 : k === 1 ? (3 * t ** 3 - 6 * t * t + 4) / 6 : k === 2 ? (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6 : t ** 3 / 6;
    let sum = 0;
    for (let j = 0; j < 4; j++) {
      const y = Math.max(0, Math.min(s - 1, iv - 1 + j)), bv = B(tv, j);
      for (let i = 0; i < 4; i++) sum += (a[y * s + Math.max(0, Math.min(s - 1, iu - 1 + i))] as number) * B(tu, i) * bv;
    }
    return sum;
  }

  /** Campo das células, bilinear entre os centros. */
  private cracks: Map<number, number[]> | null = null;
  /**
   * Distância (células finas) até a linha da fenda e a largura dela ali. A linha liga o centro de cada célula rachada às vizinhas
   * rachadas (diagonal só sem o caminho reto), com um cotovelo torto no meio de cada trecho; célula rachada sozinha não tem fenda, e
   * na ponta (célula com uma vizinha só) a largura afina até zero.
   */
  crackLine(X: number, Z: number, out: Float32Array): void {
    const S = this.size;
    if (!this.cracks) {
      const m = new Map<number, number[]>(), deg = new Uint8Array(S * S);
      const is = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < S && j < S && this.crack[j * S + i] === 1;
      // Árvore sem laços: liga primeiro pelas diagonais (a fenda segue a direção geral, sem escada de 90°) e só depois pelos lados,
      // quando as duas células ainda não estão ligadas (o que sobra vira ramo curto).
      const segs: [number, number][] = [], root = new Int32Array(S * S).map((_, i) => i);
      const find = (x: number): number => { while (root[x] !== x) { root[x] = root[root[x] as number] as number; x = root[x] as number; } return x; };
      for (const diag of [true, false]) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        if (!is(i, j)) continue;
        for (const [di, dj] of diag ? [[1, 1], [-1, 1]] : [[1, 0], [0, 1]]) {
          const a = j * S + i, b = (j + (dj as number)) * S + i + (di as number);
          if (!is(i + (di as number), j + (dj as number))) continue;
          const ra = find(a), rb = find(b);
          if (ra === rb) continue;
          root[ra] = rb; segs.push([a, b]);
        }
      }
      for (const [a, b] of segs) { deg[a] = (deg[a] as number) + 1; deg[b] = (deg[b] as number) + 1; }
      const cx = (q: number): number => (this.x0 + (q % S) + 0.5) * DETAIL, cz = (q: number): number => (this.z0 + Math.floor(q / S) + 0.5) * DETAIL;
      for (const [a, b] of segs) {
        const ax = cx(a), az = cz(a), bx = cx(b), bz = cz(b), ca = this.cell[a] as number, cb = this.cell[b] as number;
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), k = (h3(ca + cb, 3, 41) - 0.5) * 0.6 * l;
        const mx = (ax + bx) / 2 - (dz / l) * k, mz = (az + bz) / 2 + (dx / l) * k;
        // [x1, z1, x2, z2, largura1, largura2] em dois pedaços (cotovelo no meio).
        const wa = deg[a] === 1 ? 0 : 1, wb = deg[b] === 1 ? 0 : 1;
        const rec = [ax, az, mx, mz, wa, 1, mx, mz, bx, bz, 1, wb];
        for (const q of [a, b]) { let L = m.get(q); if (!L) m.set(q, (L = [])); L.push(...rec); }
      }
      this.cracks = m;
    }
    let best = 1e9, wid = 0;
    const q0 = this.at(X, Z), i0 = q0 % S, j0 = Math.floor(q0 / S);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = i0 + di, j = j0 + dj;
      if (i < 0 || j < 0 || i >= S || j >= S) continue;
      const L = this.cracks.get(j * S + i);
      if (!L) continue;
      for (let o = 0; o < L.length; o += 6) {
        const x1 = L[o] as number, z1 = L[o + 1] as number, ex = (L[o + 2] as number) - x1, ez = (L[o + 3] as number) - z1;
        const t = Math.max(0, Math.min(1, ((X - x1) * ex + (Z - z1) * ez) / (ex * ex + ez * ez || 1)));
        const d = Math.hypot(X - x1 - ex * t, Z - z1 - ez * t);
        if (d < best) { best = d; wid = (L[o + 4] as number) * (1 - t) + (L[o + 5] as number) * t; }
      }
    }
    out[0] = best; out[1] = wid;
  }

  bilinear(a: Float32Array, X: number, Z: number): number {
    const u = X / DETAIL - 0.5 - this.x0, v = Z / DETAIL - 0.5 - this.z0, s = this.size;
    const iu = Math.max(0, Math.min(s - 2, Math.floor(u))), iv = Math.max(0, Math.min(s - 2, Math.floor(v)));
    const tu = Math.max(0, Math.min(1, u - iu)), tv = Math.max(0, Math.min(1, v - iv)), q = iv * s + iu;
    return ((a[q] as number) * (1 - tu) + (a[q + 1] as number) * tu) * (1 - tv) + ((a[q + s] as number) * (1 - tu) + (a[q + s + 1] as number) * tu) * tv;
  }

  /**
   * Quanto a costa e os limites ondulam no ponto, em células finas. Perto das arestas da face a ondulação some: dos dois lados da aresta o desenho é o mesmo.
   */
  warp(X: number, Z: number, out: Float32Array): void {
    // A ondulação só some no último ~1 célula antes da aresta (antes eram 3 células: as divisas ali saíam retas).
    const edge = Math.min(X, Z, this.fine - X, this.fine - Z), fade = Math.max(0, Math.min(1, edge / 3));
    const f = this.face * 7;
    out[0] = (vnoise(X * 0.085, Z * 0.085, 11 + f) * 3.4 + vnoise(X * 0.29, Z * 0.29, 13 + f) * 0.9) * fade;
    out[1] = (vnoise(X * 0.085, Z * 0.085, 17 + f) * 3.4 + vnoise(X * 0.29, Z * 0.29, 19 + f) * 0.9) * fade;
  }

  /**
   * Ondulação extra só para ler o bioma (ordem final, item 7): ±1,5 célula grande em ondas largas, para a divisa não seguir a grade das células.
   * Some perto da aresta da face como a outra.
   */
  biomeWarp(X: number, Z: number, out: Float32Array): void {
    const edge = Math.min(X, Z, this.fine - X, this.fine - Z), fade = Math.max(0, Math.min(1, edge / 3)), f = this.face * 7;
    // Três oitavas: a larga (±16 finas = 4 células, onda de ~60) desfaz as divisas retas de muitas células que o mapa da simulação tem
    // (deserto contra estepe, ordem final item 7); as outras dão o recorte miúdo.
    out[0] = (vnoise(X * 0.016, Z * 0.016, 41 + f) * 16 + vnoise(X * 0.045, Z * 0.045, 23 + f) * 6 + vnoise(X * 0.16, Z * 0.16, 29 + f) * 1.6) * fade;
    out[1] = (vnoise(X * 0.016, Z * 0.016, 43 + f) * 16 + vnoise(X * 0.045, Z * 0.045, 31 + f) * 6 + vnoise(X * 0.16, Z * 0.16, 37 + f) * 1.6) * fade;
  }

  /** Distância (em células finas) até o rio mais perto menos a meia-largura: negativa dentro do rio. */
  river(X0: number, Z0: number): number {
    // Meandro: o ponto anda um pouco por um ruído antes de medir, e o trecho reto vira curva (ordem final, item 7).
    const X = X0 + vnoise(X0 * 0.16, Z0 * 0.16, 617) * 1.1 + vnoise(X0 * 0.4, Z0 * 0.4, 623) * 0.35, Z = Z0 + vnoise(X0 * 0.16, Z0 * 0.16, 619) * 1.1 + vnoise(X0 * 0.4, Z0 * 0.4, 627) * 0.35;
    let best = 99;
    for (const s of this.rivers) {
      const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1;
      if (X < Math.min(s.ax, s.bx) - 3 || X > Math.max(s.ax, s.bx) + 3 || Z < Math.min(s.az, s.bz) - 3 || Z > Math.max(s.az, s.bz) + 3) continue;
      const t = Math.max(0, Math.min(1, ((X - s.ax) * dx + (Z - s.az) * dz) / l2));
      // Largura que varia ao longo do rio (ordem final, item 7): ±55% em ondas de ~8 células finas.
      const d = Math.hypot(X - (s.ax + dx * t), Z - (s.az + dz * t)) - s.half * (1 + 0.55 * vnoise(X * 0.13, Z * 0.13, 611));
      if (d < best) best = d;
    }
    return best;
  }
}

/** Largura do rio na tela de perto: fino como no vídeo, mais largo onde junta mais água. */
export function riverHalf(flow: number): number {
  return Math.max(0.28, Math.min(1.1, 0.12 + Math.sqrt(flow) * 0.03));
}

/** Trechos de rio da janela, em curva: cada nó anda para o meio do caminho entre o de cima e o de baixo (como na maquete, `src/maquete/world-fields.ts`). */
function riverSegments(win: CellWindow): RiverSeg[] {
  const out: RiverSeg[] = [], hydro = win.hydro;
  if (!hydro) return out;
  const n = win.w.n, S = win.size, K = S * S;
  const nodeX = new Float32Array(K), nodeZ = new Float32Array(K);
  for (let q = 0; q < K; q++) {
    const c = win.cell[q] as number, rest = c % (n * n), x = rest % n, y = Math.floor(rest / n);
    const edge = x === 0 || y === 0 || x === n - 1 || y === n - 1;
    nodeX[q] = (win.x0 + (q % S) + 0.5) * DETAIL + (edge ? 0 : (h3(c, 5, 7) - 0.5) * 2.6);
    nodeZ[q] = (win.z0 + Math.floor(q / S) + 0.5) * DETAIL + (edge ? 0 : (h3(c, 6, 9) - 0.5) * 2.6);
  }
  const flowOf = (q: number): number => hydro.flow[win.cell[q] as number] as number;
  const down = new Int32Array(K).fill(-1), up = new Int32Array(K).fill(-1);
  for (let q = 0; q < K; q++) {
    const p = hydro.parent[win.cell[q] as number] as number, i = q % S;
    if (p < 0) continue;
    if (i + 1 < S && win.cell[q + 1] === p) down[q] = q + 1;
    else if (i > 0 && win.cell[q - 1] === p) down[q] = q - 1;
    else if (q + S < K && win.cell[q + S] === p) down[q] = q + S;
    else if (q - S >= 0 && win.cell[q - S] === p) down[q] = q - S;
  }
  for (let q = 0; q < K; q++) {
    const d = down[q] as number;
    if (d >= 0 && flowOf(q) >= RIVER_FLOW && ((up[d] as number) < 0 || flowOf(q) > flowOf(up[d] as number))) up[d] = q;
  }
  for (let pass = 0; pass < 2; pass++) {
    const ox = nodeX.slice(), oz = nodeZ.slice();
    for (let q = 0; q < K; q++) {
      const a = up[q] as number, b = down[q] as number;
      if (a < 0 || b < 0 || flowOf(q) < RIVER_FLOW) continue;
      const c = win.cell[q] as number, rest = c % (n * n), x = rest % n, y = Math.floor(rest / n);
      if (x === 0 || y === 0 || x === n - 1 || y === n - 1) continue;
      nodeX[q] = ((ox[a] as number) + 2 * (ox[q] as number) + (ox[b] as number)) / 4;
      nodeZ[q] = ((oz[a] as number) + 2 * (oz[q] as number) + (oz[b] as number)) / 4;
    }
  }
  for (let q = 0; q < K; q++) {
    const c = win.cell[q] as number, flow = hydro.flow[c] as number;
    if (flow < RIVER_FLOW || (win.w.height[c] as number) <= 0 || (win.w.ice[c] as number) || (hydro.lake[c] as number)) continue;
    const p = down[q] as number;
    if (p < 0) continue;
    const half = riverHalf(flow);
    const cx = nodeX[q] as number, cz = nodeZ[q] as number, px = nodeX[p] as number, pz = nodeZ[p] as number;
    const m0x = (cx + px) / 2, m0z = (cz + pz) / 2;
    // Nascente (sem rio acima): afina até um fio em 3 trechos; foz (o de baixo é mar): abre em boca larga, sem espinho na costa (item 7).
    if ((up[q] as number) < 0) {
      for (let k = 0; k < 3; k++) out.push({ ax: cx + (m0x - cx) * k / 3, az: cz + (m0z - cz) * k / 3, bx: cx + (m0x - cx) * (k + 1) / 3, bz: cz + (m0z - cz) * (k + 1) / 3, half: half * (0.25 + 0.25 * k) });
    } else out.push({ ax: cx, az: cz, bx: m0x, bz: m0z, half });
    const pp = down[p] as number, mouth = (win.w.height[win.cell[p] as number] as number) <= 0;
    if (pp < 0 || mouth) { out.push({ ax: m0x, az: m0z, bx: px, bz: pz, half: mouth ? half * 1.3 : half }); continue; }
    const m1x = (px + (nodeX[pp] as number)) / 2, m1z = (pz + (nodeZ[pp] as number)) / 2;
    let qx = m0x, qz = m0z;
    for (let t = 1; t <= 5; t++) {
      const u = t / 5, v = 1 - u;
      const rx = v * v * m0x + 2 * v * u * px + u * u * m1x, rz = v * v * m0z + 2 * v * u * pz + u * u * m1z;
      out.push({ ax: qx, az: qz, bx: rx, bz: rz, half });
      qx = rx; qz = rz;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Plantas: um ponto candidato a cada 8 pixels de arte (meia célula fina); cada bioma sorteia o que nasce.

export const PLANT_STEP = 0.5;

interface Entry { kind: PlantKind; chance: number; cluster: number }
const e = (kind: PlantKind, chance: number, cluster = 0): Entry => ({ kind, chance, cluster });

/** Por bioma: chance por ponto candidato; `cluster` junta em matas (0 = espalhado). */
export const FLORA: Partial<Record<number, readonly Entry[]>> = {
  [Biome.Savanna]: [e('acacia', 0.016, 0.5), e('baobab', 0.0014), e('shrub', 0.012, 0.3), e('berryShrub', 0.004, 0.3), e('savannaGrass', 0.045), e('rock', 0.002)],
  [Biome.Grassland]: [e('midTree', 0.008, 0.6), e('oak', 0.004, 0.6), e('shrub', 0.03, 0.3), e('berryShrub', 0.006, 0.3), e('tallGrass', 0.05), e('flowers', 0.025), e('rock', 0.006)],
  [Biome.TemperateForest]: [e('oak', 0.09, 0.45), e('midTree', 0.11, 0.45), e('shrub', 0.04), e('berryShrub', 0.012), e('tallGrass', 0.02), e('flowers', 0.01), e('rock', 0.006)],
  [Biome.TropicalForest]: [e('tropical', 0.2, 0.3), e('midTree', 0.06, 0.3), e('palm', 0.012), e('shrub', 0.08), e('berryShrub', 0.01)],
  [Biome.Taiga]: [e('pine', 0.24, 0.45), e('shrub', 0.02), e('moss', 0.03), e('rock', 0.012), e('boulder', 0.003)],
  [Biome.Tundra]: [e('tundraShrub', 0.04, 0.3), e('moss', 0.06), e('rock', 0.012), e('boulder', 0.003)],
  [Biome.Steppe]: [e('desertShrub', 0.02, 0.3), e('savannaGrass', 0.05), e('rock', 0.008)],
  [Biome.HotDesert]: [e('cactusTall', 0.003), e('cactusLow', 0.004), e('desertShrub', 0.006), e('sandRock', 0.008)],
  [Biome.ColdDesert]: [e('sandRock', 0.008), e('desertShrub', 0.01), e('rock', 0.004)],
  [Biome.Swamp]: [e('mangrove', 0.05, 0.4), e('reedClump', 0.08), e('shrub', 0.03)],
  [Biome.Mountain]: [e('pine', 0.04, 0.5), e('rock', 0.03), e('boulder', 0.01), e('shrub', 0.02)],
  [Biome.Beach]: [e('palm', 0.003)],
  [Biome.SnowyPeak]: [e('boulder', 0.012, 0.4), e('rock', 0.02, 0.4)],
};

const ROCKS = new Set<PlantKind>(['rock', 'sandRock', 'boulder', 'pillar', 'butte', 'mesa', 'doline']);
/** Formas do relevo (M8): grandes, ficam longe da água e não deixam árvore em cima. */
export const FORMATIONS = new Set<PlantKind>(['pillar', 'butte', 'mesa', 'doline']);

/**
 * Formas do relevo de perto (M8, item 6): nos desertos, cerrados e estepes, pilares de arenito, morros testemunho e mesas aparecem em
 * campos (manchas de ruído largo: um lugar tem várias, a maior parte não tem nenhuma); no calcário, dolinas. Chance por ponto candidato.
 */
export const FORMATION = {
  /** Biomas secos com pedra à mostra. */
  biomes: [Biome.HotDesert, Biome.ColdDesert, Biome.Steppe, Biome.Savanna] as readonly number[],
  /** Ruído largo (escala em células finas) e o limiar dele para ser campo de formas. */
  scale: 0.018, threshold: 0.3,
  pillar: 0.006, butte: 0.0025, mesa: 0.0009,
  /** Grade dos morros e mesas (pontos de planta, x e z): a mesa mais larga tem ~16 × 7 pontos; o ponto anda dentro da casa. */
  lattice: [26, 14] as readonly [number, number],
  /** Dolinas no calcário (qualquer bioma de terra sem gelo). */
  doline: 0.005,
} as const;
export const TREES = new Set<PlantKind>(['acacia', 'baobab', 'pine', 'snowPine', 'oak', 'midTree', 'tropical', 'palm', 'mangrove', 'cactusTall']);

export type PlantStateName = 'adult' | 'young' | 'dry' | 'burned' | 'fallen' | 'stump';

/** Estado da planta pelo estado da célula (o fogo deixa queimada) e um sorteio. Null: não há planta (lava, cratera, água). */
export function plantStateOf(cell: number, cover: number, r: number): PlantStateName | null {
  if (cell === CellState.Burning || cell === CellState.Burned || cell === CellState.Ash) return 'burned';
  // Onde o impacto passou, a árvore caiu, quebrou ou queimou (a planta pequena some: `pickPlant`).
  if (cell === CellState.Impact || cell === CellState.Ejecta) return r < 0.4 ? 'fallen' : r < 0.7 ? 'stump' : 'burned';
  if (cell === CellState.Lava || cell === CellState.Basalt || cell === CellState.Surge || cell === CellState.Flooded || cell === CellState.Lake || cell === CellState.Wave || cell === CellState.Meltwater) return null;
  if (cell === CellState.Heat) return r < 0.6 ? 'dry' : null;
  if (cover < 0.55) return r < cover ? 'young' : null;
  return r < 0.12 ? 'young' : r < 0.14 ? 'dry' : 'adult';
}

export interface PlantPick { kind: PlantKind; state: PlantStateName; variant: number; x: number; z: number }

/**
 * O que nasce no ponto candidato (gx, gz) da face (posição em células finas, com sorteio dentro da meia célula), ou null.
 * `biomeAt`, `coverAt`, `stateAt`, `tempAt` e `clusterAt` vêm de quem chama (o pedaço ou o mapa do globo), com a mesma ondulação da costa.
 */
export function pickPlant(face: number, gx: number, gz: number, biome: number, cover: number, state: number, temp: number, cluster: number, limestone = false): PlantPick | null {
  const list = FLORA[biome];
  if (!list) return null;
  // Campo, trilha e terreiro dos povos (M4): sem árvore, mato nem pedra.
  if (state === CellState.Field || state === CellState.Road || state === CellState.Village || state === CellState.Trench) return null;
  const r = h3(gx, gz, 401 + face);
  const form = formationAt(face, gx, gz, biome, limestone, r);
  if (form) return form;
  let edge = 0;
  for (const it of list) {
    const rock = ROCKS.has(it.kind);
    const inside = it.cluster > 0 ? Math.max(0.15, Math.min(1.9, 1 + cluster * it.cluster * 2.4)) : 1;
    edge += it.chance * inside * (rock ? 1 : Math.max(0.55, cover));
    if (r >= edge) continue;
    const rs = h3(gx, gz, 409 + face);
    const st: PlantStateName | null = rock ? 'adult' : plantStateOf(state, cover, rs);
    if (!st) return null;
    const kind: PlantKind = it.kind === 'pine' && temp < -7 ? 'snowPine' : it.kind;
    if ((st === 'fallen' || st === 'stump') && !TREES.has(kind)) return null;
    const x = (gx + 0.15 + h3(gx, gz, 413 + face) * 0.7) * PLANT_STEP, z = (gz + 0.15 + h3(gx, gz, 419 + face) * 0.7) * PLANT_STEP;
    return { kind, state: rock && st !== 'adult' ? 'adult' : st, variant: Math.floor(h3(gx, gz, 421 + face) * 3), x, z };
  }
  return null;
}

/** A forma do relevo no ponto candidato, se houver (o mesmo sorteio `r` das plantas: onde há forma não há planta). */
function formationAt(face: number, gx: number, gz: number, biome: number, limestone: boolean, r: number): PlantPick | null {
  let kind: PlantKind | null = null;
  if (limestone && r < FORMATION.doline) kind = 'doline';
  else if (FORMATION.biomes.includes(biome)) {
    const zone = vnoise(gx * PLANT_STEP * FORMATION.scale, gz * PLANT_STEP * FORMATION.scale, 1601 + face);
    if (zone > FORMATION.threshold) {
      const k = Math.min(1, (zone - FORMATION.threshold) / 0.3);
      // Morro e mesa só nos nós de uma grade larga (`FORMATION.lattice` pontos): não se sobrepõem nem grudam um no outro.
      // O ponto de cada casa da grade é sorteado no miolo dela (15–85%): sem fila nem coluna à vista, e com folga entre vizinhas.
      const [lx, lz] = FORMATION.lattice, area = lx * lz;
      const ix = Math.floor(gx / lx), iz = Math.floor(gz / lz);
      const node = gx - ix * lx === Math.floor(lx * (0.15 + 0.7 * h3(ix, iz, 1611 + face))) && gz - iz * lz === Math.floor(lz * (0.15 + 0.7 * h3(ix, iz, 1613 + face)));
      if (node && r < FORMATION.mesa * area * k) kind = 'mesa';
      else if (node && r < (FORMATION.mesa + FORMATION.butte) * area * k) kind = 'butte';
      else if (!node && r < FORMATION.pillar * k) kind = 'pillar';
    }
  }
  if (!kind) return null;
  const x = (gx + 0.15 + h3(gx, gz, 413 + face) * 0.7) * PLANT_STEP, z = (gz + 0.15 + h3(gx, gz, 419 + face) * 0.7) * PLANT_STEP;
  return { kind, state: 'adult', variant: Math.floor(h3(gx, gz, 421 + face) * 3), x, z };
}

/** Mancha que junta as árvores em matas: ruído largo, em [-1, 1]. */
export function clusterNoise(face: number, X: number, Z: number): number {
  return vnoise(X * 0.07, Z * 0.07, 431 + face) * 0.75 + vnoise(X * 0.21, Z * 0.21, 433 + face) * 0.25;
}

/** Estados de célula que trocam a cor do chão. */
export function groundStateKind(state: number): 'burned' | 'ash' | 'lava' | 'basalt' | 'dirt' | 'flood' | 'mud' | null {
  switch (state) {
    case CellState.Burning: case CellState.Burned: return 'burned';
    case CellState.Ash: return 'ash';
    case CellState.Lava: return 'lava';
    case CellState.Basalt: return 'basalt';
    // Impacto e entulho: a marca da cratera (`crater.ts`) traz a terra revirada; a célula não vira mancha.
    case CellState.Slide: case CellState.Crack: return 'dirt';
    case CellState.Flooded: case CellState.Surge: case CellState.Wave: case CellState.Meltwater: case CellState.Lake: return 'flood';
    case CellState.Mud: case CellState.Outwash: return 'mud';
    default: return null;
  }
}
