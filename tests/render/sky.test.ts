import { describe, expect, it } from 'vitest';
import { MOON, moonPosition } from '../../src/render/sky';

// Lua (M8): órbita circular em volta do planeta, fora dele, voltando ao mesmo lugar a cada volta.
describe('lua', () => {
  it('fica sempre a `orbit` raios do centro e volta ao lugar depois de uma volta', () => {
    for (let t = 0; t < MOON.seconds; t += 7) expect(Math.hypot(...moonPosition(t))).toBeCloseTo(MOON.orbit, 6);
    const a = moonPosition(3), b = moonPosition(3 + MOON.seconds);
    for (let k = 0; k < 3; k++) expect(b[k]).toBeCloseTo(a[k] as number, 6);
    expect(MOON.orbit - MOON.radius).toBeGreaterThan(1);
  });
});
