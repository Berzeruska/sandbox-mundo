import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { buildKeyIndex, cellKey, keyIndex, keyIndexOf } from '../../src/world/cell-keys';
import { CellState, Ground } from '../../src/world/disasters/ground';

/** Composição sintética: poucas placas, referências repetidas e algumas -1 (crosta nova sem referência). */
function composition(n: number, seed: number) {
  const rng = createRng(seed);
  const plate = new Uint8Array(n), ref = new Int32Array(n);
  for (let c = 0; c < n; c++) {
    plate[c] = Math.floor(rng.next() * 4);
    const r = rng.next();
    ref[c] = r < 0.1 ? -1 : r < 0.3 ? n - 1 : Math.floor(rng.next() * n);
  }
  return { plate, ref };
}

describe('índice das identidades (placa, referência) → células (0.1b)', () => {
  it('dá a mesma menor célula e a mesma lista crescente que a varredura do mundo, com referência -1 e chaves repetidas', () => {
    const n = 500;
    const { plate, ref } = composition(n, 7);
    const head = new Int32Array(n), next = new Int32Array(n);
    buildKeyIndex(plate, ref, head, next);
    const fast = keyIndex(plate, ref, head, next);
    const slow = keyIndexOf((c) => cellKey(plate, ref, n, c), n);
    // Todas as chaves possíveis, inclusive a de referência -1 (placa × n − 1), que cai no mesmo balde de n − 1.
    for (let p = 0; p < 5; p++) {
      for (let r = -1; r < n; r++) {
        const key = p * n + r;
        expect(fast.first(key)).toBe(slow.first(key));
        const a: number[] = [], b: number[] = [];
        fast.each(key, (c) => a.push(c));
        slow.each(key, (c) => b.push(c));
        expect(a).toEqual(b);
      }
    }
    expect(fast.first(-1)).toBe(slow.first(-1));
  });
});

/** O `Ground.remap` de antes de 0.1b (varria o mundo com um `Map`), copiado como referência. */
function remapBefore(g: Ground, oldKey: (c: number) => number, newKey: (c: number) => number, cellCount: number, track: Iterable<number>): Map<number, number> {
  const x = g as unknown as { active: Set<number>; rockCells: Set<number>; cover: Float32Array; state: Uint8Array; start: Int32Array; until: Int32Array; level: Uint8Array; rock: Uint8Array; due: Map<number, number[]> };
  const moving = new Set<number>([...x.active, ...x.rockCells]);
  const byKey = new Map<number, number>();
  const tracked = new Map<number, number>();
  for (const c of track) if (!moving.has(c)) tracked.set(oldKey(c), c);
  const snap = new Map<number, number[]>();
  for (const c of moving) {
    byKey.set(oldKey(c), c);
    snap.set(c, [x.cover[c]!, x.state[c]!, x.start[c]!, x.until[c]!, x.level[c]!, x.rock[c]!]);
    x.cover[c] = 1; x.state[c] = 0; x.rock[c] = 0;
  }
  x.active.clear();
  x.rockCells.clear();
  const moved = new Map<number, number>();
  for (let c = 0; c < cellCount; c++) {
    const key = newKey(c);
    const t = tracked.get(key);
    if (t !== undefined && !moved.has(t)) moved.set(t, c);
    const from = byKey.get(key);
    if (from === undefined || moved.has(from)) continue;
    const v = snap.get(from)!;
    moved.set(from, c);
    [x.cover[c], x.state[c], x.start[c], x.until[c], x.level[c], x.rock[c]] = v as [number, number, number, number, number, number];
    if (v[5]) x.rockCells.add(c);
    if (v[1] || v[0]! < 1) x.active.add(c);
    if (v[1]) { const list = x.due.get(v[3]!); if (list) list.push(c); else x.due.set(v[3]!, [c]); }
  }
  return moved;
}

function groundOf(n: number, seed: number): Ground {
  const rng = createRng(seed);
  const g = new Ground(n);
  for (let k = 0; k < n / 5; k++) {
    const c = Math.floor(rng.next() * n), r = rng.next();
    if (r < 0.4) g.setState(c, CellState.Burned, Math.floor(rng.next() * 50), 1 + Math.floor(rng.next() * 5), 12, rng.next());
    else if (r < 0.8) g.damage(c, rng.next());
    else g.setRock(c, 1 + Math.floor(rng.next() * 254));
  }
  return g;
}

function dump(g: Ground) {
  const x = g as unknown as { active: Set<number>; rockCells: Set<number>; due: Map<number, number[]> };
  return { cover: [...g.cover], state: [...g.state], start: [...g.start], until: [...g.until], level: [...g.level], rock: [...g.rock], active: [...x.active], rockCells: [...x.rockCells], due: [...x.due] };
}

describe('chão andando com a placa pelo índice (0.1b)', () => {
  it('mesmo chão, mesma ordem das listas e mesmas células movidas que a varredura de antes', () => {
    for (const seed of [1, 2, 3]) {
      const n = 600;
      // Depois: a maioria das identidades de antes em outras células (as placas andaram), e algumas novas.
      const before = composition(n, seed), fresh = composition(n, seed + 100);
      const after = { plate: new Uint8Array(n), ref: new Int32Array(n) };
      for (let c = 0; c < n; c++) {
        const from = c % 9 === 0 ? -1 : (c * 7 + seed) % n;
        after.plate[c] = from < 0 ? (fresh.plate[c] as number) : (before.plate[from] as number);
        after.ref[c] = from < 0 ? (fresh.ref[c] as number) : (before.ref[from] as number);
      }
      const oldKey = (c: number) => cellKey(before.plate, before.ref, n, c);
      const newKey = (c: number) => cellKey(after.plate, after.ref, n, c);
      const track = Array.from({ length: 80 }, (_, k) => (k * 37 + seed) % n);
      const a = groundOf(n, seed), b = groundOf(n, seed);
      const ref = remapBefore(a, oldKey, newKey, n, track);
      const head = new Int32Array(n), next = new Int32Array(n);
      buildKeyIndex(after.plate, after.ref, head, next);
      const got = b.remap(oldKey, keyIndex(after.plate, after.ref, head, next), track);
      expect(got.size).toBeGreaterThan(50);
      expect([...got]).toEqual([...ref]);
      expect(dump(b)).toEqual(dump(a));
    }
  });
});
