import { describe, expect, it } from 'vitest';
import { Biome } from '../../src/world/biomes';
import { CHUNK, paintChunk, paintFarFace, PLANT_COUNT } from '../../src/pixel/paint';
import { buildAtlas, ATLAS_LEVELS, BAR } from '../../src/pixel/atlas';
import { ART, type CoarseWorld } from '../../src/pixel/fields';
import { WATER_DEEP } from '../../src/pixel/palette';

/** Mundo pequeno (n = 16): metade de cima de cada face é savana, a de baixo é mar fundo. */
function world(): CoarseWorld {
  const n = 16, cells = 6 * n * n;
  const w: CoarseWorld = { n, height: new Int16Array(cells), rgba: new Uint8Array(cells * 4), cover: new Uint8Array(cells), state: new Uint8Array(cells), deposit: new Uint8Array(cells), ice: new Uint8Array(cells), temp: new Int8Array(cells), volcano: new Uint8Array(cells) };
  for (let c = 0; c < cells; c++) {
    const y = Math.floor((c % (n * n)) / n), land = y >= n / 2;
    w.height[c] = land ? 300 : -2000;
    w.rgba[c * 4 + 3] = land ? Biome.Savanna : Biome.DeepOcean;
    w.cover[c] = land ? 120 : 0;
    w.temp[c] = 24;
  }
  return w;
}

describe('pintura dos pedaços em pixel', () => {
  it('é determinística: o mesmo pedaço sai igual, pixel por pixel', () => {
    const w = world();
    const a = paintChunk(w, null, 0, 0, 0, 0), b = paintChunk(w, null, 0, 0, 0, 0);
    expect(a.size).toBe(CHUNK * ART);
    expect(a.rgba.every((v, i) => v === b.rgba[i])).toBe(true);
    expect(Array.from(a.plants)).toEqual(Array.from(b.plants));
  });

  it('nível 1 tem 2 pixels de arte por texel', () => {
    expect(paintChunk(world(), null, 0, 1, 1, 1).size).toBe((CHUNK * ART) / 2);
  });

  it('plantas ficam dentro do pedaço, só em terra, com índice válido, as grandes primeiro', () => {
    const w = world();
    // Pedaço (0, 0): Z de 0 a 32 = y fino de 64 a 32, a metade de terra (y grosso ≥ 8).
    const p = paintChunk(w, null, 0, 0, 0, 0);
    const big = p.plants[0] as number, count = (p.plants.length - 1) / 3;
    expect(count).toBeGreaterThan(0);
    expect(big).toBeLessThanOrEqual(count);
    for (let i = 0; i < count; i++) {
      const x = p.plants[1 + i * 3] as number, y = p.plants[2 + i * 3] as number, id = p.plants[3 + i * 3] as number;
      expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(CHUNK * ART);
      expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThan(CHUNK * ART);
      expect(id).toBeGreaterThanOrEqual(0); expect(id).toBeLessThan(PLANT_COUNT);
    }
  });

  it('mar fundo sai na cor do fundo do mar e os bichos não pisam nele', () => {
    const w = world();
    // Pedaço (0, 1): Z de 32 a 64 = y fino de 32 a 0, todo mar.
    const p = paintChunk(w, null, 0, 0, 1, 0), o = (256 * p.size + 256) * 4;
    expect(WATER_DEEP.some((c) => c[0] === p.rgba[o] && c[1] === p.rgba[o + 1] && c[2] === p.rgba[o + 2])).toBe(true);
    expect(p.mask[16 * 33 + 16]).toBe(2);
    expect((p.plants.length - 1) / 3).toBe(0);
  });

  it('mapa fino do globo: uma cor por célula fina, água sem copa (alfa 0)', () => {
    const w = world(), N = w.n * 4;
    const rows = paintFarFace(w, null, 0, 0, N);
    expect(rows.length).toBe(N * N * 4);
    expect(rows[(2 * N + 10) * 4 + 3]).toBe(0);
  });
});

describe('atlas dos desenhos', () => {
  it('todos os recortes cabem, começam em múltiplo de 4 e não se sobrepõem', () => {
    const a = buildAtlas();
    expect(a.levels.length).toBe(ATLAS_LEVELS);
    expect(a.levels[1]!.length).toBe((a.width >> 1) * (a.height >> 1) * 4);
    const used = a.rects.filter((r, i) => i === BAR || r.w > 1 || r.h > 1);
    for (const r of used) {
      expect(r.x % 4).toBe(0); expect(r.y % 4).toBe(0);
      expect(r.x + r.w).toBeLessThanOrEqual(a.width); expect(r.y + r.h).toBeLessThanOrEqual(a.height);
    }
    // Mesma conta de antes (cada par), só que varrendo da esquerda para a direita: o par que não encosta em x nem é olhado.
    const byX = [...used].sort((p, q) => p.x - q.x);
    let overlaps = 0;
    for (let i = 0; i < byX.length; i++) for (let j = i + 1; j < byX.length && byX[j]!.x < byX[i]!.x + byX[i]!.w; j++) {
      const p = byX[i]!, q = byX[j]!;
      if (p.y < q.y + q.h && q.y < p.y + p.h) overlaps++;
    }
    expect(overlaps).toBe(0);
  });
});
