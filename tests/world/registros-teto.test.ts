import { describe, expect, it } from 'vitest';
import { seedFrom } from '../../src/core/rng';
import { pushCapped } from '../../src/core/capped';
import { createWorld } from '../../src/world/create';
import { Chronicle } from '../../src/world/chronicle';
import { cellPoint, DisasterKind, Disasters, MAX_MARKS } from '../../src/world/disasters';
import { ENTRY_TICKS, MAX_CRATERS } from '../../src/world/disasters/meteor';
import { canStartSandstorm, MAX_SANDSTORMS } from '../../src/world/disasters/sandstorm';
import { DepositFormation, FORMED_KEEP, Resource } from '../../src/world/resources';
import { FAILED_ARMS_KEEP, Tectonics } from '../../src/world/tectonics';
import { pruneDeadPairs } from '../../src/world/war';

/**
 * Tarefa 0.2 da fatia: todo registro que cresce com os séculos tem teto. Cada teste empurra bem além do teto, com passos
 * sintéticos (sem relógio real), e confere o teto declarado no código.
 */
const worldOf = (n = 32) => createWorld({ seedText: 'terra', seed: seedFrom('terra'), n, seaLevel: 0, landFraction: 0.3 });
const landCells = (w: ReturnType<typeof worldOf>): number[] => {
  const out: number[] = [];
  for (let c = 0; c < w.cellCount; c++) if (!w.isWater(c)) out.push(c);
  return out;
};

describe('registros com teto (0.2)', () => {
  it('pushCapped guarda só as últimas `max` entradas, na ordem', () => {
    const list: number[] = [];
    for (let k = 0; k < 1000; k++) pushCapped(list, k, 10);
    expect(list).toEqual([990, 991, 992, 993, 994, 995, 996, 997, 998, 999]);
  });

  it('Crônica: entradas ficam no teto e as novas saem para a tela a cada vez', () => {
    const c = new Chronicle(50);
    for (let y = 0; y < 3000; y++) {
      c.add(y, y % 3 ? 'desastre' : 'acao', -1, [], `fato ${y}`);
      c.note(y, 'aldeia', -1);
      if (y % 7 === 0) c.takeFresh();
    }
    expect(c.entries.length).toBeLessThanOrEqual(50);
    c.takeFresh();
    expect(c.fresh).toHaveLength(0);
    expect(new Chronicle().max).toBe(6000);
  });

  it('marcas de impacto no chão: no máximo MAX_MARKS', () => {
    const w = worldOf();
    const d = new Disasters(w);
    const land = landCells(w);
    for (let k = 0; k < MAX_MARKS * 3; k++) d.addMark(land[k % land.length] as number, 1, k);
    expect(d.marks.length).toBe(MAX_MARKS);
  });

  it('crateras de meteoro: no máximo MAX_CRATERS', () => {
    const w = worldOf(64);
    const d = new Disasters(w);
    const land = landCells(w);
    const n = MAX_CRATERS + 80, step = Math.max(1, Math.floor(land.length / n));
    for (let k = 0; k < n; k++) d.trigger(DisasterKind.Meteor, cellPoint(w, land[(k * step) % land.length] as number), 0, 1);
    for (let t = 1; t <= ENTRY_TICKS + 40; t++) d.step(t, 0);
    expect(d.craters.length).toBeLessThanOrEqual(MAX_CRATERS);
  }, 60_000);

  it('tempestades de areia ao mesmo tempo: no máximo MAX_SANDSTORMS', () => {
    const w = worldOf(128);
    const d = new Disasters(w);
    d.frequency = 0;
    const starts: number[] = [];
    for (let c = 0; c < w.cellCount; c++) if (canStartSandstorm(w, d.ground, c)) starts.push(c);
    expect(starts.length).toBeGreaterThan(MAX_SANDSTORMS * 4);
    let most = 0;
    for (let k = 0; k < MAX_SANDSTORMS * 4; k++) {
      d.trigger(DisasterKind.Sandstorm, cellPoint(w, starts[Math.floor((k * starts.length) / (MAX_SANDSTORMS * 4))] as number), 0);
      most = Math.max(most, d.dustViews().length);
    }
    expect(most).toBeLessThanOrEqual(MAX_SANDSTORMS);
  }, 60_000);

  it('jazidas formadas: a lista fica no teto e a contagem total continua', () => {
    const f = new DepositFormation(1);
    for (let k = 0; k < FORMED_KEEP * 3; k++) f.record({ type: Resource.Gold, kind: 'arco', cells: 1 });
    expect(f.formed.length).toBe(FORMED_KEEP);
    expect(f.formedCount).toBe(FORMED_KEEP * 3);
  });

  it('braços de rifte que falharam: a lista fica no teto e a contagem do ciclo continua', () => {
    const t = new Tectonics(worldOf(16));
    for (let k = 0; k < FAILED_ARMS_KEEP * 4; k++) t.recordFailedArm(k, k + 1);
    expect(t.failedArms.length).toBe(FAILED_ARMS_KEEP);
    expect(t.cycle.failedArms).toBe(FAILED_ARMS_KEEP * 4);
  });

  it('tensão e paz entre países: pares com país que acabou saem; os vivos ficam', () => {
    const m = new Map<string, number>();
    // 100 anos de países nascendo e acabando (números sempre novos); em cada ano vivem só os 5 mais novos.
    for (let y = 0; y < 100; y++) {
      const alive = new Set([y, y + 1, y + 2, y + 3, y + 4]);
      for (const a of alive) for (const b of alive) if (a < b) m.set(`${a}-${b}`, y);
      pruneDeadPairs(m, alive);
      expect(m.size).toBeLessThanOrEqual(10);
    }
    expect(m.get('99-103')).toBe(99);
    expect(m.has('0-1')).toBe(false);
  });
});
