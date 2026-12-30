import { chunkKey, DETAIL } from '../maquete/chart';
import { computeHydro, neighborTable, type Hydro } from '../maquete/rivers';
import { CHUNK, paintChunk, paintFarFace } from './paint';
import type { CoarseWorld } from './fields';

/**
 * Ajudantes da vista de perto: um pinta os pedaços pedidos (`build`), outro o mapa fino do globo (`far`), para um não atrasar o outro.
 * Com o relógio andando, a cópia do mundo chega uma vez por segundo; só o que mudou é refeito.
 */
export type ToPixelWorker =
  | { type: 'world'; world: CoarseWorld; id: number; role: 'chunks' | 'far' }
  | { type: 'build'; key: number; face: number; cx: number; cz: number; level: number; gen: number };

export type FromPixelWorker =
  | { type: 'chunk'; key: number; level: number; gen: number; ms: number; size: number; rgba: Uint8Array; plants: Float32Array; mask: Uint8Array; flames: Float32Array }
  | { type: 'changed'; keys: number[]; id: number }
  /** Linhas `y0` a `y1` da face, 1024 de largura, RGBA. */
  | { type: 'far'; face: number; y0: number; y1: number; rgba: Uint8Array; ms: number };

let world: CoarseWorld | null = null;
let hydro: Hydro | null = null;
let neighbors: Int32Array | null = null;
let hydroAt = -Infinity;
let farDone = false;
const scope = self as unknown as { postMessage(m: FromPixelWorker, t?: Transferable[]): void; onmessage: (e: MessageEvent<ToPixelWorker>) => void };

/** Células que mudaram entre duas cópias. */
function changedCells(a: CoarseWorld, b: CoarseWorld): number[] {
  const out: number[] = [];
  const count = a.height.length;
  for (let c = 0; c < count; c++) {
    const o = c * 4;
    if (a.height[c] === b.height[c] && a.state[c] === b.state[c] && a.ice[c] === b.ice[c] && a.rgba[o + 3] === b.rgba[o + 3] && a.volcano[c] === b.volcano[c] && Math.abs((a.cover[c] as number) - (b.cover[c] as number)) < 8) continue;
    out.push(c);
  }
  return out;
}

/** Pedaços que enxergam uma célula (a borda de um pedaço enxerga 3 células grandes de fora). */
function chunksOf(n: number, cells: readonly number[]): number[] {
  const keys = new Set<number>(), per = (n * DETAIL) / CHUNK, cc = CHUNK / DETAIL;
  for (const c of cells) {
    const face = Math.floor(c / (n * n)), rest = c - face * n * n, x = rest % n, z = n - 1 - Math.floor(rest / n);
    for (const dz of [-3, 0, 3]) for (const dx of [-3, 0, 3]) {
      const px = x + dx, pz = z + dz;
      if (px < 0 || pz < 0 || px >= n || pz >= n) continue;
      const cx = Math.floor(px / cc), cz = Math.floor(pz / cc);
      if (cx < per && cz < per) keys.add(chunkKey(face, cx, cz));
    }
  }
  return [...keys];
}

let role: 'chunks' | 'far' = 'chunks';
let pendingFar: Map<number, [number, number]> = new Map();
let farTimer: ReturnType<typeof setTimeout> | null = null;

function paintFar(face: number, y0: number, y1: number): void {
  if (!world) return;
  const N = world.n * DETAIL, t0 = performance.now();
  void N;
  const rgba = paintFarFace(world, hydro, face, y0, y1);
  scope.postMessage({ type: 'far', face, y0, y1, rgba, ms: performance.now() - t0 }, [rgba.buffer]);
}

function flushFar(): void {
  farTimer = null;
  const list = [...pendingFar.entries()];
  pendingFar = new Map();
  for (const [face, [y0, y1]] of list) paintFar(face, y0, y1);
}

scope.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'world') {
    role = m.role;
    const n = m.world.n;
    const sameHeight = world !== null && world.n === n && world.height.every((h, i) => h === m.world.height[i]);
    const now = performance.now();
    if (!hydro || (!sameHeight && now - hydroAt > 3000)) {
      hydroAt = now;
      neighbors ??= neighborTable(n);
      hydro = computeHydro(n, m.world.height, m.world.rgba, m.world.ice, neighbors);
    }
    const old = world && world.n === n ? world : null;
    world = m.world;
    if (role === 'chunks') {
      if (old) { const keys = chunksOf(n, changedCells(old, m.world)); if (keys.length) scope.postMessage({ type: 'changed', keys, id: m.id }); }
      return;
    }
    // Mapa do globo: inteiro na primeira vez; depois, só as linhas das células mudadas (no máximo a cada 2 s).
    if (!old || !farDone || !sameHeight) {
      farDone = true;
      for (let f = 0; f < 6; f++) paintFar(f, 0, n * DETAIL);
      return;
    }
    for (const c of changedCells(old, m.world)) {
      const face = Math.floor(c / (n * n)), y = Math.floor((c - face * n * n) / n);
      const a = Math.max(0, (y - 2) * DETAIL), b = Math.min(n * DETAIL, (y + 3) * DETAIL);
      const cur = pendingFar.get(face);
      pendingFar.set(face, cur ? [Math.min(cur[0], a), Math.max(cur[1], b)] : [a, b]);
    }
    if (pendingFar.size && !farTimer) farTimer = setTimeout(flushFar, 2000);
    return;
  }
  if (!world) return;
  const t0 = performance.now();
  const c = paintChunk(world, hydro, m.face, m.cx, m.cz, m.level);
  scope.postMessage({ type: 'chunk', key: m.key, level: m.level, gen: m.gen, ms: performance.now() - t0, size: c.size, rgba: c.rgba, plants: c.plants, mask: c.mask, flames: c.flames }, [c.rgba.buffer, c.plants.buffer, c.mask.buffer, c.flames.buffer] as ArrayBuffer[]);
};
