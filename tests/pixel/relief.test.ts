import { describe, expect, it } from 'vitest';
import { dune, duneTone, ridge, ridgeWeight, shadeStep } from '../../src/pixel/relief';
import { RELIEF } from '../../src/data/visual';

describe('relevo de perto (ordem final, item 8)', () => {
  it('a serra só aparece nas terras altas', () => {
    expect(ridgeWeight(RELIEF.ridgeFrom - 1)).toBe(0);
    expect(ridgeWeight(RELIEF.ridgeFull + 1)).toBe(1);
  });

  it('as cristas da serra são ligadas: a crista alta continua de um ponto ao vizinho', () => {
    // Em cada ponto alto (crista), algum vizinho a 1 célula fina também é alto: a crista é linha, não pico solto.
    let tops = 0, linked = 0;
    for (let x = 0; x < 200; x += 2) for (let z = 0; z < 200; z += 2) {
      const e = ridge(x, z, 0);
      if (e < 1.2) continue;
      tops++;
      let best = 0;
      for (let a = 0; a < 16; a++) best = Math.max(best, ridge(x + Math.cos(a * 0.39), z + Math.sin(a * 0.39), 0));
      if (best > 1.1) linked++;
    }
    expect(tops).toBeGreaterThan(50);
    expect(linked / tops).toBeGreaterThan(0.95);
  });

  it('a duna sobe devagar contra o vento e cai de repente do outro lado', () => {
    // A encosta de sotavento é mais íngreme: a inclinação forte típica (90º percentil) da descida passa a da subida.
    const up: number[] = [], down: number[] = [];
    for (let z = 0; z < 400; z += 7) for (let x = 0; x < 400; x += 0.25) { const d = dune(x + 0.25, z, 0) - dune(x, z, 0); if (d > 0.002) up.push(d); else if (d < -0.002) down.push(-d); }
    const p90 = (a: number[]): number => a.sort((u, v) => u - v)[Math.floor(a.length * 0.9)] as number;
    expect(up.length).toBeGreaterThan(100);
    expect(p90(down)).toBeGreaterThan(p90(up) * 1.5);
  });

  it('a duna tem crista clara e, logo depois dela no sentido do vento, a sombra funda', () => {
    // Andando no sentido do vento (+x), toda crista (1) é seguida, em até 4 células finas, por sombra (−2), e não o contrário.
    let crests = 0, shadowAfter = 0;
    for (let z = 0; z < 600; z += 9) for (let x = 0; x < 600; x += 0.25) {
      if (duneTone(x, z, 0, 0.5) !== 1 || duneTone(x - 0.25, z, 0, 0.5) === 1) continue;
      crests++;
      for (let d = 0.25; d < 4; d += 0.25) if (duneTone(x + d, z, 0, 0.5) === -2) { shadowAfter++; break; }
    }
    expect(crests).toBeGreaterThan(30);
    expect(shadowAfter / crests).toBeGreaterThan(0.8);
  });

  it('a encosta virada para o noroeste fica clara e a do sudeste escura', () => {
    expect(shadeStep((x, z) => (x + z) * 0.5, 10, 10, 1, 0.5)).toBe(1);
    expect(shadeStep((x, z) => -(x + z) * 0.5, 10, 10, 1, 0.5)).toBe(-2);
    expect(shadeStep(() => 3, 10, 10, 1, 0.5)).toBe(0);
  });
});
