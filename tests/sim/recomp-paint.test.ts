import { describe, expect, it } from 'vitest';
import { Tool } from '../../src/input/tools';
import { SimulationCore } from '../../src/sim/core';
import type { FromWorker } from '../../src/sim/protocol';
import { DisasterKind } from '../../src/world/disasters';

/** Impressão digital do estado do mundo que a simulação lê (sem as cores) e, à parte, as cores. */
function fingerprint(core: SimulationCore) {
  let h = 2166136261 >>> 0;
  const mix = (v: number) => { h = Math.imul(h ^ (v | 0), 16777619) >>> 0; };
  const f = new Float64Array(1), u = new Uint32Array(f.buffer);
  const arr = (a: ArrayLike<number>) => { for (let i = 0; i < a.length; i++) { f[0] = a[i] as number; mix(u[0] as number); mix(u[1] as number); } };
  const w = core.world!;
  for (const k of ['elevation', 'temperature', 'precipitation', 'biome', 'ice', 'plate', 'crust', 'boundary', 'waterDistance', 'deposit', 'iceMode'] as const) arr(w[k]);
  const d = core.disasters!, g = d.ground as unknown as Record<string, ArrayLike<number>> & { active: Set<number>; rockCells: Set<number>; due: Map<number, number[]> };
  for (const k of ['cover', 'state', 'start', 'until', 'level', 'rock']) arr(g[k] as ArrayLike<number>);
  arr([...g.active]);
  arr([...g.rockCells]);
  for (const [k, v] of g.due) { mix(k); arr(v); }
  const pp = core.people!;
  const text = JSON.stringify({ s: pp.settlements, r: pp.routes, n: pp.nations, w: pp.wars.wars, a: pp.wars.armies, t: pp.wars.trenches, v: d.volcanoes, c: d.craters, m: d.marks, f: (d as unknown as { faults: unknown }).faults, tick: core.clock.tick, sea: w.seaLevel, off: w.climateOffset });
  for (let i = 0; i < text.length; i++) mix(text.charCodeAt(i));
  return { state: h >>> 0, colors: core.colors.slice() };
}

/**
 * Placas a 100%, povos, pinceladas no meio da espera de cada recomposição e um meteoro gigante (inverno de
 * impacto). Um passo por volta do laço; enquanto o relógio espera o trabalho em pedaços, a volta roda sem
 * tempo. As ações entram depois do passo em que caem, igual nos dois jeitos.
 */
function run(budget: number) {
  let now = 0;
  const kinds: string[] = [];
  const snaps: FromWorker[] = [];
  const core = new SimulationCore((m: FromWorker) => { if (m.type === 'recomposed') kinds.push(m.type); if (m.type === 'maqueteSnapshot') snaps.push(m); }, () => now);
  core.commitBudgetMs = budget;
  core.handle({ type: 'newWorld', seedText: 'terra', n: 64 });
  core.handle({ type: 'plateRate', rate: 1 });
  const w = core.world!, pos = w.grid.positions;
  const land = [...Array(w.cellCount).keys()].filter((c) => !w.isWater(c));
  const at = (c: number): [number, number, number] => [pos[c * 3] as number, pos[c * 3 + 1] as number, pos[c * 3 + 2] as number];
  core.handle({ type: 'people', op: 'place', point: at(land[0] as number), radius: 0 });
  core.handle({ type: 'speed', speed: 20 });
  let winter = 0, held = 0;
  while (core.clock.tick < 3600) {
    const before = core.clock.tick;
    if (core.holding) { held++; core.advance(0); continue; }
    // O passo que esperou o trabalho ficou devido: roda sem tempo novo (um passo por volta, sempre).
    const dt = core.clock.backlog >= 1 ? 1e-9 : 1 / 240;
    now += dt * 1000;
    core.advance(dt);
    const k = core.clock.tick;
    if (k === before) continue;
    if (k % 30 === 0) core.handle({ type: 'brush', tool: k % 60 ? Tool.Raise : Tool.Lower, point: at(land[(k * 131) % land.length] as number), radius: 3, dt: 0.3 });
    if (k === 100) core.handle({ type: 'disaster', kind: DisasterKind.Meteor, point: at(land[Math.floor(land.length / 2)] as number), strength: 4 });
    // Racha a cada ~50 anos: mais recomposições do que a deriva sozinha daria num mundo pequeno.
    if (k % 600 === 0) core.handle({ type: 'forceRupture' });
    if (k === 2000) core.handle({ type: 'maqueteSnapshot', id: 1 });
    if (k % 160 === 0) core.handle({ type: 'disaster', kind: DisasterKind.Fire, point: at(land[(k * 17) % land.length] as number) });
    winter = Math.max(winter, (core as unknown as { impacts: unknown[] }).impacts.length);
  }
  return { ...fingerprint(core), recomposed: kinds.length, winter, held, snaps };
}

describe('recomposição e inverno de impacto em pedaços, com o relógio esperando (0.1b)', () => {
  it('mesma semente → mesmo estado e mesmas cores, de uma vez ou um pedaço por volta do laço', () => {
    const whole = run(Infinity), sliced = run(0);
    // O cenário exercita o que vai em pedaços: várias recomposições e o inverno do meteoro gigante.
    expect(whole.recomposed).toBeGreaterThanOrEqual(3);
    expect(whole.winter).toBeGreaterThan(0);
    expect(whole.held).toBe(0);
    expect(sliced.held).toBeGreaterThan(20);
    expect(sliced.state).toBe(whole.state);
    expect(sliced.recomposed).toBe(whole.recomposed);
    expect(sliced.colors).toEqual(whole.colors);
    // A cópia para a maquete, em pedaços com o relógio esperando, é a mesma.
    expect(whole.snaps.length).toBe(1);
    expect(sliced.snaps).toEqual(whole.snaps);
  }, 120000);
});
