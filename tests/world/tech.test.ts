import { describe, expect, it } from 'vitest';
import { createRng, seedFrom } from '../../src/core/rng';
import { Era, ERAS, TECH as T } from '../../src/data/tech';
import { Doctrine, WAR as W } from '../../src/data/war';
import { createWorld } from '../../src/world/create';
import { Ground } from '../../src/world/disasters/ground';
import { Ecology } from '../../src/world/ecology';
import { newPool } from '../../src/world/genetics';
import { Names } from '../../src/world/names';
import { People, type Nation, type Settlement } from '../../src/world/people';
import { Polity } from '../../src/world/polity';
import { packDeposit, Resource } from '../../src/world/resources';
import { Tech } from '../../src/world/tech';
import { Wars, type Army, type WarHost } from '../../src/world/war';

// Tecnologia militar (M7, `docs/M7-especificacao.md`): o critério vem da especificação (época pela pesquisa e só com o recurso; tanque
// tira o bônus da trincheira; bomba mata e deixa cratera; atômicos não brigam; aquecimento com limite; reconstrução), não do número que deu.
const world = createWorld({ seedText: 'tecnologia', seed: seedFrom('tecnologia'), n: 32, seaLevel: 0, landFraction: 0.6 });
const land: number[] = [];
for (let c = 0; c < world.cellCount; c++) if (!world.isWater(c)) land.push(c);

function host(): WarHost & { polity: Polity } {
  world.deposit.fill(0);
  const polity = new Polity(createRng(5), new Names(createRng(6)));
  const pool = newPool(createRng(7));
  const g = new Ground(world.cellCount), eco = new Ecology(world, g);
  const mk = (id: number, cell: number, nation: number, pop: number): Settlement => ({ id, cell, pop, stage: 1, fire: true, good: 0, settled: 0, fields: [], herd: -1, contact: 0, metal: 0, wealth: 0, nation, fed: 1, born: 0, name: `P${id}`, tradition: 0, genes: pool });
  const settlements = [mk(1, land[0] as number, 1, 400), mk(2, land[3] as number, 2, 400)];
  const nations: Nation[] = [{ id: 1, name: 'A', capital: 1, hue: 0, born: 0 }, { id: 2, name: 'B', capital: 2, hue: 180, born: 0 }];
  polity.create(1, 'A', 0, 0, pool); polity.create(2, 'B', 0, 0, pool);
  return { world, eco, polity, settlements, nations, nationMax: 10, tech: new Tech() };
}
const army = (o: Partial<Army>): Army => ({ id: 1, nation: 1, war: 1, cell: land[0] as number, soldiers: 100, morale: 1, supply: 1, general: 'G', doctrine: Doctrine.Mass, still: 1, trench: -1, fighting: false, retreat: false, siege: 0, target: -1, ...o });
const war = () => ({ id: 1, a: 1, b: 2, since: 0, morale: [1, 1] as [number, number], dead: [0, 0] as [number, number], taken: [0, 0] as [number, number] });
type Battle = (w: ReturnType<typeof war>, a: Army, b: Army, y: number, h: WarHost) => void;

describe('tecnologia militar (M7)', () => {
  it('a época sobe com a pesquisa só se o país tem o recurso estratégico dela (no território ou de um parceiro de troca)', () => {
    const h = host(), t = new Tech();
    // Pesquisa de sobra para a pólvora, mas sem enxofre, nitrato nem ferro: fica na época antiga.
    t.states.set(1, { era: Era.Ancient, points: (ERAS[Era.Gunpowder]?.need ?? 0) * 2, have: new Set() });
    for (let y = 1; y <= 20; y++) t.step(y, h);
    expect(t.era(1)).toBe(Era.Ancient);
    // Com enxofre perto da aldeia: sobe e a Crônica conta.
    world.deposit[land[0] as number] = packDeposit(Resource.Sulfur, 1, true);
    for (let y = 21; y <= 40; y++) t.step(y, h);
    expect(t.era(1)).toBe(Era.Gunpowder);
    expect(t.events.some((e) => e.kind === 'epoca')).toBe(true);
    // O parceiro de troca (país 2, ligado por trilha) compra o enxofre do país 1.
    const h2 = { ...h, routes: [{ a: 1, b: 2 }] }, t2 = new Tech();
    t2.states.set(2, { era: Era.Ancient, points: (ERAS[Era.Gunpowder]?.need ?? 0) * 2, have: new Set() });
    world.deposit.fill(0);
    world.deposit[land[0] as number] = packDeposit(Resource.Sulfur, 1, true);
    // O povo do país 2 longe do enxofre (fora do alcance): só pela troca.
    (h.settlements[1] as Settlement).cell = land[land.length - 1] as number;
    expect(t2.resources(h2, 2).has(Resource.Sulfur)).toBe(false);
    t2.states.set(1, { era: Era.Ancient, points: 0, have: new Set() });
    for (let y = 1; y <= 40; y++) t2.step(y, h2);
    expect(t2.era(2)).toBe(Era.Gunpowder);
  });

  it('o recurso que falta para a próxima época é o objetivo: `missing` devolve o tipo do grupo que falta', () => {
    const t = new Tech();
    expect(t.missing({ era: Era.Industrial, points: 0, have: new Set() }, Era.Mechanized)).toBe(Resource.Oil);
    expect(t.missing({ era: Era.Industrial, points: 0, have: new Set([Resource.Oil]) }, Era.Mechanized)).toBe(0);
    expect(t.missing({ era: Era.Mechanized, points: 0, have: new Set([Resource.Oil]) }, Era.Air)).toBe(Resource.Bauxite);
  });

  it('contra tanques a trincheira protege bem menos: o entrincheirado perde mais contra um país mecanizado', () => {
    const run = (tanks: boolean): number => {
      const h = host();
      h.tech.states.set(1, { era: tanks ? Era.Mechanized : Era.Industrial, points: 0, have: new Set() });
      h.tech.states.set(2, { era: Era.Industrial, points: 0, have: new Set() });
      const dug = army({ id: 2, nation: 2, trench: 9 });
      (new Wars(createRng(3)) as unknown as { battle: Battle }).battle(war(), army({ id: 1 }), dug, 1, h);
      return 100 - dug.soldiers;
    };
    expect(run(true)).toBeGreaterThan(run(false) * 1.3);
  });

  it('o país aéreo em guerra bombardeia: o povo inimigo perde gente, ficam crateras grandes e a Crônica conta', () => {
    const h = host(), w = new Wars(createRng(8));
    h.tech.states.set(1, { era: Era.Air, points: 0, have: new Set() });
    (w as unknown as { declare: (a: number, b: number, y: number, h: WarHost, c: Map<number, Settlement>) => void }).declare(1, 2, 1, h, new Map(h.settlements.map((s) => [s.nation, s])));
    let bombed = 0;
    for (let y = 2; y < 2 + 30 && w.wars.length; y++) { w.step(y, h); if (w.bombs.length) { bombed++; expect(w.bigCraters.length).toBe(w.bombs.length * T.bombCraters); } }
    expect(bombed).toBeGreaterThan(0);
    expect(w.events.some((e) => e.kind === 'bombardeio' && e.text.includes('mortos'))).toBe(true);
  });

  it('dissuasão: dois países atômicos não entram em guerra, por mais que a tensão suba', () => {
    const h = host(), w = new Wars(createRng(1));
    for (const st of h.polity.states.values()) { st.leader.traits[3] = 1; st.leader.traits[1] = 1; st.ideology[5] = 0; }
    for (const n of [1, 2]) h.tech.states.set(n, { era: Era.Atomic, points: 0, have: new Set() });
    for (let y = 1; y <= 400; y++) w.step(y, h);
    expect(w.events.some((e) => e.kind === 'guerra')).toBe(false);
    expect(w.events.some((e) => e.kind === 'dissuasao')).toBe(true);
  });

  it('o carbono aquece o mundo, mas no máximo `maxWarming` graus; sem queima, o carbono sai do ar', () => {
    const t = new Tech();
    t.carbon = T.carbonPerDegree * 100;
    expect(t.warming).toBe(T.maxWarming);
    t.carbon = T.carbonPerDegree;
    expect(t.warming).toBeCloseTo(1, 5);
    const h = host();
    h.settlements.length = 0;
    const before = t.carbon;
    t.step(1, h);
    expect(t.carbon).toBeLessThan(before);
  });

  it('reconstrução: depois da paz os povos dos dois lados crescem mais rápido por `rebuildYears` anos', () => {
    const h = host(), w = new Wars(createRng(6));
    (w as unknown as { declare: (a: number, b: number, y: number, h: WarHost, c: Map<number, Settlement>) => void }).declare(1, 2, 1, h, new Map(h.settlements.map((s) => [s.nation, s])));
    (w.wars[0] as { morale: [number, number] }).morale = [1, 0];
    w.step(2, h);
    expect(w.wars.length).toBe(0);
    for (const s of h.settlements) expect(s.rebuild).toBe(2 + T.rebuildYears);
    const pop = (h.settlements[0] as Settlement).pop;
    w.step(3, h);
    expect((h.settlements[0] as Settlement).pop).toBeGreaterThan(pop);
  });

  it('1000 anos de povos com a tecnologia: épocas sobem, o aquecimento fica no limite e o mundo não se autodestrói', { timeout: 120_000 }, () => {
    const w = createWorld({ seedText: 'terra', seed: seedFrom('terra'), n: 128, seaLevel: 0, landFraction: 0.3 }), g = new Ground(w.cellCount), e = new Ecology(w, g);
    for (let t = 0; t < 40 * 12; t++) e.step(t);
    const p = new People(w, e, g);
    let minPop = Infinity;
    for (let y = 40; y < 1040; y++) {
      let fires: number[] = [];
      for (let t = y * 12; t < (y + 1) * 12; t++) { const r = e.step(t); if (r) fires = r.fires; }
      g.year(w); p.noteFires(fires); p.step(y);
      if (y > 300) minPop = Math.min(minPop, p.total);
    }
    expect(Math.max(...[...p.tech.states.values()].map((s) => s.era))).toBeGreaterThanOrEqual(Era.Gunpowder);
    expect(p.tech.warming).toBeLessThanOrEqual(T.maxWarming);
    expect(minPop).toBeGreaterThan(1000);
    expect(p.nations.length).toBeGreaterThan(2);
    expect(W.maxYears).toBeGreaterThan(0);
  });
});
