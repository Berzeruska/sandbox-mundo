import { quatFromAxisAngle, type Quat, type V3 } from '../core/quat';
import {
  TERRA_ABYSSAL_EXTRA,
  TERRA_AGE_FULL_MA,
  TERRA_BRAKE,
  TERRA_CONTINENT_MIN,
  TERRA_OLD_OCEAN,
  TERRA_RIDGE_DEPTH,
  TERRA_RIFT_RADIUS,
  TERRA_SPAN_MA,
} from '../data/terra';
import { latLonToPoint, type CubeSphere } from './cubesphere';
import { MAX_PLATE_RATE } from './tectonics';

/**
 * Terra real (teste, `docs/mecanicas/terra-real.md`, seções 4 e 7): funções puras, sem semente e sem relógio.
 * O mundo é montado de trás para a frente: cada placa de hoje gira de volta até a Pangeia. O progresso `p` vai de
 * 0 (200 Ma) a 1 (hoje); o giro que falta a cada placa é `(1 − p)·θᵢ`, e o mapa em `p` sai só de `p` (seção 4).
 */

/** Uma placa juntada: giro total de hoje até 200 Ma (eixo unitário nas coordenadas do jogo e ângulo em radianos). */
export interface TerraPlate {
  name: string;
  axis: V3;
  angle: number;
}

/** O mapa de hoje na grade do jogo: altura (m) e placa de cada célula. */
export interface TerraData {
  elevation: ArrayLike<number>;
  plate: ArrayLike<number>;
  plates: readonly TerraPlate[];
}

/** O que há em cada célula no mapa em `p`. */
export const TerraCell = { Continent: 0, Seafloor: 1, Rift: 2, OldOcean: 3 } as const;
export type TerraCell = (typeof TerraCell)[keyof typeof TerraCell];

export interface TerraMap {
  elevation: Float32Array;
  /** Placa dona da célula; −1 = descoberta (fenda ou oceano antigo, no referencial do mundo). */
  owner: Int8Array;
  kind: Uint8Array;
}

// ---------------------------------------------------------------- progresso e velocidade

/**
 * Progresso `p` a partir do caminho andado `s` (em unidades da velocidade constante; 1 = o caminho todo sem freio).
 * Até 0,9, p = s. No freio, a velocidade é v₀·√(resto / 0,1), e esse trecho leva o dobro (s de 0,9 a 1,1). Em s ≥ 1,1, p = 1 exato.
 */
export function terraProgressFromPath(s: number): number {
  const start = 1 - TERRA_BRAKE;
  if (s <= start) return Math.max(0, s);
  const end = 1 + TERRA_BRAKE;
  if (s >= end) return 1;
  const u = 1 - (s - start) / (2 * TERRA_BRAKE);
  return 1 - TERRA_BRAKE * u * u;
}

/** Velocidade relativa (dp/ds, de 1 a 0) no caminho `s`. Em s ≥ 1,1 é exatamente 0. */
export function terraSpeed(s: number): number {
  const start = 1 - TERRA_BRAKE;
  if (s <= start) return 1;
  const end = 1 + TERRA_BRAKE;
  if (s >= end) return 0;
  return 1 - (s - start) / (2 * TERRA_BRAKE);
}

/** Maior giro entre as placas (rad). */
export function terraThetaMax(plates: readonly TerraPlate[]): number {
  let m = 0;
  for (const pl of plates) m = Math.max(m, Math.abs(pl.angle));
  return m;
}

/** Quanto o caminho `s` anda num passo com o controle "Placas" em `rate` (0–1): a placa mais rápida anda `MAX_PLATE_RATE·rate` rad. */
export function terraPathStep(rate: number, thetaMax: number): number {
  return thetaMax > 0 ? (Math.max(0, rate) * MAX_PLATE_RATE) / thetaMax : 0;
}

/** Progresso depois de `step` passos com ritmo constante `rate`. */
export function terraProgress(step: number, rate: number, thetaMax: number): number {
  return terraProgressFromPath(step * terraPathStep(rate, thetaMax));
}

/** Passos até parar (p = 1 e velocidade 0) com ritmo constante. */
export function terraStepsToStop(rate: number, thetaMax: number): number {
  const ds = terraPathStep(rate, thetaMax);
  return ds > 0 ? Math.ceil((1 + TERRA_BRAKE) / ds) : Infinity;
}

/** Distância ao mapa de hoje: o maior ângulo que falta, `max ᵢ (1 − p)·θᵢ` (rad). Mede o giro, não a costa. */
export function terraDistance(p: number, plates: readonly TerraPlate[]): number {
  return (1 - Math.min(1, Math.max(0, p))) * terraThetaMax(plates);
}

/** Giro da placa em `p` (de hoje até a posição em p). Em p = 1 o ângulo é 0 e o giro é a identidade exata. */
export function terraPlateRotation(plate: TerraPlate, p: number): Quat {
  return quatFromAxisAngle(plate.axis, (1 - p) * plate.angle);
}

// ---------------------------------------------------------------- fundo do mar

/** f(t): profundidade do fundo do mar com `t` Ma (a curva do jogo, `oceanDepthAt`, em Ma). */
export function seafloorDepth(ageMa: number): number {
  return TERRA_RIDGE_DEPTH - TERRA_ABYSSAL_EXTRA * Math.sqrt(Math.min(1, Math.max(0, ageMa) / TERRA_AGE_FULL_MA));
}

/**
 * Idade do fundo de hoje a partir da altura (opção ii da seção 4: a curva f invertida, sem dado novo).
 * Limite conhecido: fundo mais fundo que −5.000 m sai todo com 80 Ma, e o mais raso que −2.500 m, com 0 Ma.
 */
export function seafloorAgeFromDepth(h: number): number {
  if (h >= TERRA_RIDGE_DEPTH) return 0;
  const r = Math.min(1, (TERRA_RIDGE_DEPTH - h) / TERRA_ABYSSAL_EXTRA);
  return TERRA_AGE_FULL_MA * r * r;
}

// ---------------------------------------------------------------- mapa em p

/** Resumo (FNV-1a) da altura e do dono de cada célula: mesma entrada, mesmo número. */
export function terraHash(map: TerraMap): number {
  let h = 0x811c9dc5;
  const bytes = new Uint8Array(map.elevation.buffer, map.elevation.byteOffset, map.elevation.byteLength);
  for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ (bytes[i] as number), 0x01000193);
  for (let i = 0; i < map.owner.length; i++) h = Math.imul(h ^ ((map.owner[i] as number) & 0xff), 0x01000193);
  return h >>> 0;
}

function rotationMatrix(q: Quat): Float64Array {
  const [x, y, z, w] = q;
  return Float64Array.of(
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  );
}

/**
 * O mapa em `p` pela regra da seção 4: para cada célula do jogo e cada placa, a célula de hoje que o giro da placa põe ali.
 * Continental vence fundo do mar; entre continentais, a mais alta; entre fundos, o mais novo; empate, a placa de menor número.
 * Célula sem candidata: fenda (duas placas a ≤ 3 células) ou oceano antigo. Nada é apagado: o mapa é função só de `p`.
 */
export function terraMap(grid: CubeSphere, data: TerraData, p: number): TerraMap {
  const count = grid.cellCount;
  const pos = grid.positions;
  const remaining = (1 - p) * TERRA_SPAN_MA;
  const elevation = new Float32Array(count);
  const owner = new Int8Array(count).fill(-1);
  const kind = new Uint8Array(count);
  const score = new Float64Array(count).fill(-Infinity);
  const elev = data.elevation;
  const plateOf = data.plate;

  for (let pi = 0; pi < data.plates.length; pi++) {
    const plate = data.plates[pi] as TerraPlate;
    const q = terraPlateRotation(plate, p);
    const identity = q[0] === 0 && q[1] === 0 && q[2] === 0;
    // Giro inverso: da célula do jogo em p de volta à célula de hoje (transposta da matriz do giro).
    const m = rotationMatrix(q);
    for (let c = 0; c < count; c++) {
      let s = c;
      if (!identity) {
        const x = pos[c * 3] as number, y = pos[c * 3 + 1] as number, z = pos[c * 3 + 2] as number;
        s = grid.pointToCell(
          (m[0] as number) * x + (m[3] as number) * y + (m[6] as number) * z,
          (m[1] as number) * x + (m[4] as number) * y + (m[7] as number) * z,
          (m[2] as number) * x + (m[5] as number) * y + (m[8] as number) * z,
        );
      }
      if (plateOf[s] !== pi) continue;
      const h = elev[s] as number;
      let sc: number, e: number, k: TerraCell;
      if (h > TERRA_CONTINENT_MIN) {
        // Continental: sempre existe; vence o mar; entre duas, a mais alta (colisão vira montanha).
        sc = 1e6 + h;
        e = h;
        k = TerraCell.Continent;
      } else {
        const age = seafloorAgeFromDepth(h);
        if (age < remaining) continue; // o fundo mais novo ainda não nasceu
        const tau = age - remaining;
        // Entre fundos, o mais novo fica por cima (o mais velho afunda).
        sc = -tau;
        e = h + seafloorDepth(tau) - seafloorDepth(age);
        k = TerraCell.Seafloor;
      }
      // Empate: fica a placa de menor número (a que chegou primeiro no laço).
      if (sc > (score[c] as number)) {
        score[c] = sc;
        elevation[c] = e;
        owner[c] = pi;
        kind[c] = k;
      }
    }
  }

  // Células descobertas: as placas a ≤ 3 células (duas primeiras diferentes), por propagação em 3 rodadas.
  let a = new Int8Array(owner);
  let b = new Int8Array(count).fill(-1);
  const nb = grid.neighbors;
  for (let round = 0; round < TERRA_RIFT_RADIUS; round++) {
    const na = new Int8Array(a);
    const nbb = new Int8Array(b);
    for (let c = 0; c < count; c++) {
      let x = na[c] as number, y = nbb[c] as number;
      if (y >= 0) continue;
      for (let d = 0; d < 4 && y < 0; d++) {
        const o = nb[c * 4 + d] as number;
        for (const v of [a[o] as number, b[o] as number]) {
          if (v < 0) continue;
          if (x < 0) x = v;
          else if (v !== x && y < 0) y = v;
        }
      }
      na[c] = x;
      nbb[c] = y;
    }
    a = na;
    b = nbb;
  }
  for (let c = 0; c < count; c++) {
    if ((owner[c] as number) >= 0) continue;
    const rift = (b[c] as number) >= 0;
    elevation[c] = rift ? TERRA_RIDGE_DEPTH : TERRA_OLD_OCEAN;
    kind[c] = rift ? TerraCell.Rift : TerraCell.OldOcean;
  }
  return { elevation, owner, kind };
}

// ---------------------------------------------------------------- reamostragem (usada pelo script de preparo)

/** Uma grade de latitude e longitude (graus), em linhas: `values[row * stride + col]`, com `width` colunas usadas. */
export interface LatLonGrid {
  width: number;
  height: number;
  stride: number;
  lat0: number;
  dLat: number;
  lon0: number;
  dLon: number;
  values: ArrayLike<number>;
}

/**
 * Altura de cada célula do jogo = média dos pontos da grade que caem nela (seção 7, teste 5). Célula sem ponto
 * nenhum (só com grade grossa) fica com a média das vizinhas que têm.
 */
export function resampleMean(grid: CubeSphere, src: LatLonGrid): Float32Array {
  const sum = new Float64Array(grid.cellCount);
  const cnt = new Uint32Array(grid.cellCount);
  const p: V3 = [0, 0, 0];
  const rad = Math.PI / 180;
  for (let r = 0; r < src.height; r++) {
    const lat = (src.lat0 + r * src.dLat) * rad;
    for (let c = 0; c < src.width; c++) {
      latLonToPoint(lat, (src.lon0 + c * src.dLon) * rad, p);
      const cell = grid.pointToCell(p[0], p[1], p[2]);
      sum[cell] = (sum[cell] as number) + (src.values[r * src.stride + c] as number);
      cnt[cell] = (cnt[cell] as number) + 1;
    }
  }
  const out = new Float32Array(grid.cellCount);
  const empty: number[] = [];
  for (let i = 0; i < out.length; i++) {
    if (cnt[i]) out[i] = (sum[i] as number) / (cnt[i] as number);
    else empty.push(i);
  }
  for (let pass = 0; empty.length && pass < 64; pass++) {
    for (let k = empty.length - 1; k >= 0; k--) {
      const i = empty[k] as number;
      let s = 0, n = 0;
      for (let d = 0; d < 4; d++) {
        const o = grid.neighbor(i, d);
        if (cnt[o]) { s += out[o] as number; n++; }
      }
      if (n) { out[i] = s / n; cnt[i] = 1; empty.splice(k, 1); }
    }
  }
  return out;
}
