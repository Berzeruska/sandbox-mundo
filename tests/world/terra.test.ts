import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CubeSphere, latLonToPoint } from '../../src/world/cubesphere';
import {
  resampleMean,
  seafloorAgeFromDepth,
  seafloorDepth,
  TerraCell,
  terraDistance,
  terraHash,
  terraMap,
  terraPathStep,
  terraPlateRotation,
  terraProgress,
  terraProgressFromPath,
  terraSpeed,
  terraStepsToStop,
  terraThetaMax,
  type TerraData,
  type TerraPlate,
} from '../../src/world/terra';
import { TERRA_BRAKE, TERRA_RIDGE_DEPTH, TERRA_SPAN_MA } from '../../src/data/terra';

// Terra real (docs/mecanicas/terra-real.md, seção 7). Os dados vêm de public/terra (gerados por scripts/terra/preparar.ts).
const grid = new CubeSphere(256);
const elevation = new Int16Array(new Uint8Array(readFileSync('public/terra/elev.i16')).buffer);
const plate = new Uint8Array(readFileSync('public/terra/plate.u8'));
const plates = (JSON.parse(readFileSync('public/terra/plates.json', 'utf8')) as { plates: TerraPlate[] }).plates;
const data: TerraData = { elevation, plate, plates };
const thetaMax = terraThetaMax(plates);
const rad = Math.PI / 180;
const cellAt = (lat: number, lon: number): number => {
  const p = latLonToPoint(lat * rad, lon * rad);
  return grid.pointToCell(p[0], p[1], p[2]);
};

describe('terra: progresso e velocidade (teste 1)', () => {
  it('p não desce, chega a 1 num passo finito e depois a velocidade é exatamente 0', () => {
    const stop = terraStepsToStop(1, thetaMax);
    expect(Number.isFinite(stop)).toBe(true);
    const ds = terraPathStep(1, thetaMax);
    let prev = 0;
    for (let step = 0; step <= stop + 1000; step += 97) {
      const p = terraProgress(step, 1, thetaMax);
      expect(p).toBeGreaterThanOrEqual(prev);
      prev = p;
    }
    expect(terraProgress(stop, 1, thetaMax)).toBe(1);
    expect(terraProgress(stop - 1, 1, thetaMax)).toBeLessThan(1);
    expect(terraSpeed(stop * ds)).toBe(0);
    expect(terraSpeed((stop + 5000) * ds)).toBe(0);
  });

  it('no freio, a velocidade é √(resto / 0,1) e o freio dobra o tempo dos últimos 10%', () => {
    for (const s of [0.95, 1, 1.05, 1.09]) {
      const rest = 1 - terraProgressFromPath(s);
      expect(terraSpeed(s)).toBeCloseTo(Math.sqrt(rest / TERRA_BRAKE), 12);
    }
    expect(terraSpeed(0.5)).toBe(1);
    expect(terraProgressFromPath(1 + TERRA_BRAKE)).toBe(1);
    expect(terraProgressFromPath(1 + TERRA_BRAKE - 1e-6)).toBeLessThan(1);
  });

  it('com as placas paradas (ritmo 0), p não anda', () => {
    expect(terraProgress(1e6, 0, thetaMax)).toBe(0);
    expect(terraStepsToStop(0, thetaMax)).toBe(Infinity);
  });
});

describe('terra: distância ao mapa de hoje (teste 2)', () => {
  it('cai a cada passo com ritmo > 0 até chegar a 0', () => {
    const stop = terraStepsToStop(0.25, thetaMax);
    let prev = Infinity;
    for (let step = 0; step < stop; step += Math.ceil(stop / 5000)) {
      const d = terraDistance(terraProgress(step, 0.25, thetaMax), plates);
      expect(d).toBeLessThan(prev);
      prev = d;
    }
    expect(terraDistance(terraProgress(stop, 0.25, thetaMax), plates)).toBe(0);
  });
});

describe('terra: p = 1 é o mapa de hoje (teste 3)', () => {
  it('o giro de cada placa é a identidade', () => {
    for (const pl of plates) {
      const q = terraPlateRotation(pl, 1);
      expect(Math.abs(q[0]) + Math.abs(q[1]) + Math.abs(q[2]) + Math.abs(q[3] - 1)).toBeLessThan(1e-9);
    }
  });

  it('a altura e a terra são as de hoje célula por célula, sem célula descoberta', () => {
    const m = terraMap(grid, data, 1);
    let diff = 0, holes = 0;
    for (let i = 0; i < grid.cellCount; i++) {
      if (m.elevation[i] !== elevation[i]) diff++;
      if ((m.owner[i] as number) < 0) holes++;
      if (m.owner[i] !== plate[i]) diff++;
    }
    expect(diff).toBe(0);
    expect(holes).toBe(0);
  });
});

describe('terra: mesma entrada, mesmo mundo (teste 4 e 5b)', () => {
  it('duas rodadas dão o mesmo resumo em p = 0, 0,5 e 1', () => {
    for (const p of [0, 0.5, 1]) expect(terraHash(terraMap(grid, data, p))).toBe(terraHash(terraMap(grid, data, p)));
  });

});

describe('terra: leitura do arquivo (teste 5)', () => {
  it('a fração de terra fica em 29% ± 2', () => {
    let land = 0;
    for (let i = 0; i < elevation.length; i++) if ((elevation[i] as number) > 0) land++;
    expect(land / elevation.length).toBeGreaterThan(0.27);
    expect(land / elevation.length).toBeLessThan(0.31);
  });

  it('a altura da célula é a média dos pontos de 0,1° que caem nela (10 células sorteadas, ± 1 m)', () => {
    const sample = JSON.parse(readFileSync('tests/world/fixtures/terra-sample.json', 'utf8')) as { cell: number; pts: number[] }[];
    expect(sample.length).toBe(10);
    for (const { cell, pts } of sample) {
      expect(pts.length).toBeGreaterThan(0);
      const mean = pts.reduce((a, b) => a + b, 0) / pts.length;
      expect(Math.abs((elevation[cell] as number) - mean)).toBeLessThanOrEqual(1);
    }
  });

  it('a reamostragem tira a média numa grade sintética', () => {
    const g = new CubeSphere(4);
    const values = new Float32Array(360 * 181);
    for (let r = 0; r < 181; r++) for (let c = 0; c < 360; c++) values[r * 360 + c] = r * 1000 + c;
    const out = resampleMean(g, { width: 360, height: 181, stride: 360, lat0: 90, dLat: -1, lon0: -180, dLon: 1, values });
    const sum = new Float64Array(g.cellCount), cnt = new Float64Array(g.cellCount);
    for (let r = 0; r < 181; r++) for (let c = 0; c < 360; c++) {
      const p = latLonToPoint((90 - r) * rad, (-180 + c) * rad);
      const i = g.pointToCell(p[0], p[1], p[2]);
      sum[i]! += values[r * 360 + c]!;
      cnt[i]!++;
    }
    let bad = 0;
    for (let i = 0; i < g.cellCount; i++) if (Math.abs(out[i]! - sum[i]! / cnt[i]!) > 0.5) bad++;
    expect(bad).toBe(0);
  });

  const peak = (lat: number, lon: number, sign: 1 | -1): { cell: number; h: number; ring: number } => {
    // A célula mais funda (ou mais alta) a ≤ 2 células do ponto, e a média das 8 vizinhas dela.
    const start = cellAt(lat, lon);
    const near = new Set([start]);
    for (let k = 0; k < 2; k++) for (const c of [...near]) for (let d = 0; d < 4; d++) near.add(grid.neighbor(c, d));
    let best = start;
    for (const c of near) if (sign * (elevation[c] as number) > sign * (elevation[best] as number)) best = c;
    const ring = new Set<number>();
    for (let d = 0; d < 4; d++) ring.add(grid.neighbor(best, d));
    for (const d of [0, 1]) { const o = grid.neighbor(best, d); ring.add(grid.neighbor(o, 2)); ring.add(grid.neighbor(o, 3)); }
    ring.delete(best);
    const vals = [...ring].map((c) => elevation[c] as number);
    return { cell: best, h: elevation[best] as number, ring: vals.reduce((a, b) => a + b, 0) / vals.length };
  };

  it('a Fossa das Marianas fica abaixo das vizinhas e abaixo de −5.000 m', () => {
    const t = peak(11.35, 142.2, -1);
    expect(t.h).toBeLessThan(t.ring);
    expect(t.h).toBeLessThan(-5000);
  });

  it('o Everest fica acima das vizinhas e acima de 4.000 m', () => {
    const t = peak(27.99, 86.93, 1);
    expect(t.h).toBeGreaterThan(t.ring);
    expect(t.h).toBeGreaterThan(4000);
  });

  it('nenhuma placa passa de 14', () => {
    expect(plates.length).toBeLessThanOrEqual(14);
    let bad = 0;
    for (let i = 0; i < plate.length; i++) if ((plate[i] as number) >= plates.length) bad++;
    expect(bad).toBe(0);
  });
});

describe('terra: regra do mapa em p (teste 5b)', () => {
  const maps = new Map([0, 0.25, 0.5, 0.75, 1].map((p) => [p, terraMap(grid, data, p)]));

  it('cada célula tem um dono só (placa válida ou descoberta), com o tipo coerente', () => {
    let bad = 0;
    for (const m of maps.values()) {
      for (let i = 0; i < grid.cellCount; i++) {
        const o = m.owner[i] as number, k = m.kind[i] as number;
        if (!(o >= -1 && o < plates.length)) bad++;
        if ((o < 0) !== (k === TerraCell.Rift || k === TerraCell.OldOcean)) bad++;
      }
    }
    expect(bad).toBe(0);
  });

  it('em p = 0 não aparece nenhum fundo do mar de hoje', () => {
    const m = maps.get(0)!;
    let sea = 0;
    for (let i = 0; i < grid.cellCount; i++) if (m.kind[i] === TerraCell.Seafloor) sea++;
    expect(sea).toBe(0);
  });

  it('em p = 1 não há célula descoberta e o fundo é o de hoje', () => {
    const m = maps.get(1)!;
    let bad = 0;
    for (let i = 0; i < grid.cellCount; i++) {
      if ((m.owner[i] as number) < 0) bad++;
      if (m.kind[i] === TerraCell.Seafloor && m.elevation[i] !== elevation[i]) bad++;
    }
    expect(bad).toBe(0);
  });

  it('um fundo com idade a(s) = T(p) sai na dorsal, a −2.500 m ± 1', () => {
    // Grade pequena, uma placa parada: a célula de −3.750 m tem 20 Ma; em T(p) = 20 Ma ela acaba de nascer.
    const g = new CubeSphere(4);
    const h = -3750;
    const age = seafloorAgeFromDepth(h);
    expect(seafloorDepth(age)).toBeCloseTo(h, 6);
    const e = new Float32Array(g.cellCount).fill(h);
    const d: TerraData = { elevation: e, plate: new Uint8Array(g.cellCount), plates: [{ name: 'x', axis: [0, 1, 0], angle: 0.3 }] };
    const m = terraMap(g, d, 1 - age / TERRA_SPAN_MA);
    let seen = 0, bad = 0;
    for (let i = 0; i < g.cellCount; i++) {
      if (m.kind[i] !== TerraCell.Seafloor) continue;
      seen++;
      if (Math.abs((m.elevation[i] as number) - TERRA_RIDGE_DEPTH) > 1) bad++;
    }
    expect(bad).toBe(0);
    expect(seen).toBeGreaterThan(0);
  });

  it('nada é destruído: os dados de hoje não mudam e a crosta continental toda volta em p = 1', () => {
    const before = terraHash({ elevation: new Float32Array(elevation), owner: new Int8Array(plate), kind: new Uint8Array(0) });
    terraMap(grid, data, 0.3);
    expect(terraHash({ elevation: new Float32Array(elevation), owner: new Int8Array(plate), kind: new Uint8Array(0) })).toBe(before);
    let cont = 0, vis = 0;
    const m = maps.get(1)!;
    for (let i = 0; i < grid.cellCount; i++) {
      if ((elevation[i] as number) > -1000) cont++;
      if (m.kind[i] === TerraCell.Continent) vis++;
    }
    expect(vis).toBe(cont);
  });
});
