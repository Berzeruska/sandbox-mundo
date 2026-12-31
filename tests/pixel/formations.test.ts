import { describe, expect, it } from 'vitest';
import { Biome } from '../../src/world/biomes';
import { CellState } from '../../src/world/disasters/ground';
import { FORMATION, FORMATIONS, pickPlant } from '../../src/pixel/fields';
import { plantArt } from '../../src/pixel/plants';

// Formas do relevo de perto (M8, item 6). Critério do desenho: pilar, morro testemunho e mesa só nos biomas secos (deserto, estepe,
// cerrado); dolina só no calcário; nunca no campo, na trilha ou no terreiro dos povos; o mesmo ponto dá sempre a mesma coisa.
function count(biome: number, limestone: boolean, state = 0): Map<string, number> {
  const out = new Map<string, number>();
  for (let gz = 0; gz < 400; gz++) for (let gx = 0; gx < 400; gx++) {
    const p = pickPlant(0, gx, gz, biome, 1, state, 20, 0, limestone);
    if (p && FORMATIONS.has(p.kind)) out.set(p.kind, (out.get(p.kind) ?? 0) + 1);
  }
  return out;
}

describe('formas do relevo de perto', () => {
  it('pilares, morros e mesas aparecem nos biomas secos e não na mata', () => {
    for (const b of FORMATION.biomes) {
      const c = count(b, false);
      expect((c.get('pillar') ?? 0) + (c.get('butte') ?? 0) + (c.get('mesa') ?? 0)).toBeGreaterThan(0);
      expect(c.get('doline') ?? 0).toBe(0);
    }
    expect(count(Biome.TemperateForest, false).size).toBe(0);
    expect(count(Biome.TropicalForest, false).size).toBe(0);
  });

  it('dolina só no calcário, em qualquer bioma de terra com flora', () => {
    expect(count(Biome.TemperateForest, true).get('doline') ?? 0).toBeGreaterThan(0);
    expect(count(Biome.TemperateForest, false).get('doline') ?? 0).toBe(0);
  });

  it('nada no campo, na trilha, no terreiro e na trincheira dos povos', () => {
    for (const st of [CellState.Field, CellState.Road, CellState.Village, CellState.Trench]) {
      expect(count(Biome.HotDesert, true, st).size).toBe(0);
    }
  });

  it('determinístico e com desenho em todas as variantes', () => {
    expect(pickPlant(2, 37, 91, Biome.Steppe, 1, 0, 20, 0, true)).toEqual(pickPlant(2, 37, 91, Biome.Steppe, 1, 0, 20, 0, true));
    for (const k of FORMATIONS) for (let v = 0; v < 3; v++) {
      const img = plantArt(k, 'adult', v);
      expect(img.w).toBeGreaterThan(10);
      expect(img.bounds().y1).toBeGreaterThan(5);
    }
  });
});
