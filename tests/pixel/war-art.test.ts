import { describe, expect, it } from 'vitest';
import { planeIndex, soldierIndex, SOLDIER_FRAMES, SOLDIER_HUES, warArt } from '../../src/pixel/war-art';

// Desenhos da guerra (M6/M7): toda cor de país (matiz de 0 a 360, com fração) cai num desenho que existe.
describe('desenhos da guerra', () => {
  it('a cor do país, com fração, sempre dá um soldado e um avião desenhados', () => {
    const A = warArt();
    for (let h = 0; h < 360; h += 7.3) {
      const p = planeIndex(h);
      expect(Number.isInteger(p)).toBe(true);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(SOLDIER_HUES);
      expect(A.list[A.plane + p]).toBeDefined();
      for (let f = 0; f < SOLDIER_FRAMES; f++) expect(A.list[A.soldier + soldierIndex(h, f)]).toBeDefined();
    }
    // A sombra do avião vem depois das cores, e os quadros do tanque existem.
    expect(A.list[A.plane + SOLDIER_HUES]).toBeDefined();
    expect(A.list[A.tank + 1]).toBeDefined();
  });
});
