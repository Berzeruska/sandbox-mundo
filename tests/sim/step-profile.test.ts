import { describe, expect, it } from 'vitest';
import { FREQUENCIES } from '../../src/world/disasters';
import { landCenter, SimulationCore } from '../../src/sim/core';
import type { FromWorker } from '../../src/sim/protocol';
import { PARTS, stat, StepProfiler, summarize } from '../../src/sim/step-profile';

/**
 * Medição do passo por parte (0.1a da fatia). Regra 12: nenhum teste usa o relógio real. O medidor recebe um
 * relógio sintético; o tempo medido nunca é critério de aprovação, só a conta e o "medir não muda o mundo".
 */

/** Relógio sintético: anda `step` ms a cada leitura. */
function fakeClock(step = 0.25) {
  let t = 0;
  return () => (t += step);
}

describe('medidor do passo por parte', () => {
  it('tempo exclusivo com pilha: a parte de dentro não conta na de fora, e a soma dá o passo inteiro', () => {
    let t = 0;
    const p = new StepProfiler(() => t, 16);
    p.beginLoop();
    t = 1; // 1 ms de volta do laço antes do passo
    p.beginStep(7);
    t = 3; // 2 ms de resto do passo
    p.enter('ecology');
    t = 8; // 5 ms de ecologia
    p.enter('disasterApply');
    t = 12; // 4 ms dos efeitos de desastre dentro da ecologia
    p.leave();
    t = 13; // mais 1 ms de ecologia
    p.leave();
    t = 14;
    p.endStep();
    t = 16;
    p.endLoop(1);
    const s = summarize(p);
    const part = (id: string) => s.stepParts.find((x) => x.id === id)?.all.worst ?? 0;
    expect(s.steps).toBe(1);
    expect(s.stepTotal.worst).toBe(13);
    expect(part('ecology')).toBe(6);
    expect(part('disasterApply')).toBe(4);
    expect(part('rest')).toBe(3);
    expect(s.worstSteps[0]).toMatchObject({ tick: 7, total: 13 });
    expect(s.worstSteps[0]?.parts[0]).toEqual({ id: 'ecology', ms: 6 });
    // A volta do laço: 16 ms no total, 13 dentro do passo, 3 de resto.
    expect(s.loopTotal.worst).toBe(16);
    expect(s.loopParts.find((x) => x.id === 'loopRest')?.all.worst).toBe(3);
  });

  it('passo acima de 16 ms entra na contagem, com a parte que mais pesou', () => {
    let t = 0;
    const p = new StepProfiler(() => t, 16);
    for (let k = 0; k < 3; k++) {
      p.beginStep(k);
      p.enter(k === 1 ? 'recomp' : 'ecology');
      t += k === 1 ? 20 : 2;
      p.leave();
      p.endStep();
    }
    const s = summarize(p);
    expect(s.slowSteps).toBe(1);
    expect(s.slowByPart).toEqual([{ id: 'recomp', count: 1 }]);
    expect(s.worstSteps[0]?.tick).toBe(1);
  });

  it('média, p95 e pior', () => {
    const v = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(stat(v)).toEqual({ n: 100, mean: 50.5, p95: 95, worst: 100 });
    expect(stat([])).toEqual({ n: 0, mean: 0, p95: 0, worst: 0 });
  });

  it('cheio, não guarda mais passos, só conta os que ficaram de fora', () => {
    const p = new StepProfiler(fakeClock(), 2);
    for (let k = 0; k < 5; k++) { p.beginStep(k); p.endStep(); }
    expect(p.steps).toBe(2);
    expect(p.droppedSteps).toBe(3);
    expect([...p.stepTicks]).toEqual([0, 1]);
  });

  it('fora de um passo, de uma volta ou de uma mensagem, entrar e sair não faz nada', () => {
    const p = new StepProfiler(fakeClock(), 4);
    p.enter('ecology');
    p.leave();
    expect(summarize(p).steps).toBe(0);
  });

  it('as partes têm nomes únicos', () => {
    expect(new Set(PARTS.map(([id]) => id)).size).toBe(PARTS.length);
  });
});

/**
 * Um mundo com placas no máximo, desastres "Muitos" e uma aldeia, andando 20× em voltas de 1/4 s (60 passos):
 * `loops` voltas, ou (com `loops` < 0) até 10 voltas depois da primeira recomposição aparecer.
 */
function run(profile: boolean, loops: number) {
  const inbox: FromWorker[] = [];
  let now = 0;
  const core = new SimulationCore((m) => inbox.push(m), () => now);
  if (profile) core.profiler = new StepProfiler(fakeClock(), 100_000);
  core.handle({ type: 'newWorld', seedText: 'medir', n: 32 });
  core.handle({ type: 'plateRate', rate: 1 });
  core.handle({ type: 'disasterFrequency', level: FREQUENCIES.length - 1 });
  core.handle({ type: 'people', op: 'place', point: landCenter(core.world!), radius: 0 });
  core.handle({ type: 'speed', speed: 20 });
  let done = 0, until = loops >= 0 ? loops : 2000;
  while (done < until) {
    now += 250;
    core.advance(0.25);
    done++;
    if (loops < 0 && until === 2000 && inbox.some((m) => m.type === 'recomposed')) until = done + 10;
  }
  return { core, inbox, loops: done };
}

describe('medir não muda a simulação', () => {
  it('mesma semente → mesmas mensagens e mesmo mundo, com e sem o medidor', () => {
    const plain = run(false, -1);
    const LOOPS = plain.loops;
    const measured = run(true, LOOPS);
    const s = summarize(measured.core.profiler!);
    // A medição pegou as partes que interessam (senão a igualdade não provaria nada).
    const ran = (id: string) => s.stepParts.find((x) => x.id === id)?.ran.n ?? 0;
    expect(s.steps).toBe(LOOPS * 60);
    expect(s.applied.recompose).toBeGreaterThan(0);
    for (const id of ['engine', 'ecology', 'disasters', 'people', 'peoplePost', 'chronicle', 'post']) expect(ran(id), id).toBeGreaterThan(0);
    // A recomposição aplicada roda antes do passo, na volta do laço, com o relógio esperando (0.1b).
    expect(s.loopParts.find((x) => x.id === 'recompCopy')?.ran.n ?? 0).toBeGreaterThan(0);
    expect(measured.core.people!.settlements.length).toBeGreaterThan(0);
    // O mundo é o mesmo.
    const a = plain.core, b = measured.core;
    expect(b.clock.tick).toBe(a.clock.tick);
    for (const k of ['elevation', 'crust', 'plate', 'temperature', 'precipitation', 'biome', 'ice', 'deposit'] as const) expect(b.world![k], k).toEqual(a.world![k]);
    expect(b.world!.seaLevel).toBe(a.world!.seaLevel);
    expect(b.colors).toEqual(a.colors);
    expect(b.ecology!.snapshot()).toEqual(a.ecology!.snapshot());
    expect(b.ecology!.totals).toEqual(a.ecology!.totals);
    expect(b.disasters!.ground.cover).toEqual(a.disasters!.ground.cover);
    expect(b.disasters!.marks).toEqual(a.disasters!.marks);
    expect(b.people!.settlements).toEqual(a.people!.settlements);
    expect(b.chronicle.takeFresh()).toEqual(a.chronicle.takeFresh());
    // E a tela recebeu exatamente as mesmas mensagens, na mesma ordem.
    expect(measured.inbox.length).toBe(plain.inbox.length);
    expect(measured.inbox).toEqual(plain.inbox);
  });

  it('cada passo medido: a soma das partes dá o passo inteiro; cada volta: partes + passos = volta inteira', () => {
    const { core } = run(true, 10);
    const p = core.profiler!;
    const NP = PARTS.length, W = NP + 1, LW = NP + 3;
    expect(p.steps).toBeGreaterThan(0);
    for (let i = 0; i < p.steps; i++) {
      let sum = 0;
      for (let k = 0; k < NP; k++) sum += p.stepRows[i * W + k] as number;
      expect(sum).toBeCloseTo(p.stepRows[i * W + NP] as number, 2);
    }
    expect(p.loops).toBe(10);
    for (let i = 0; i < p.loops; i++) {
      let sum = p.loopRows[i * LW + NP + 2] as number; // tempo dentro dos passos
      for (let k = 0; k < NP; k++) sum += p.loopRows[i * LW + k] as number;
      expect(sum).toBeCloseTo(p.loopRows[i * LW + NP] as number, 1);
      expect(p.loopRows[i * LW + NP + 1]).toBe(60); // 20× em 1/4 s
    }
  });
});
