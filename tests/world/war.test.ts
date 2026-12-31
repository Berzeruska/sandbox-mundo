import { describe, expect, it } from 'vitest';
import { createRng, seedFrom } from '../../src/core/rng';
import { Doctrine, DOCTRINES, WAR as W } from '../../src/data/war';
import { createWorld } from '../../src/world/create';
import { Ground } from '../../src/world/disasters/ground';
import { Ecology } from '../../src/world/ecology';
import { newPool } from '../../src/world/genetics';
import { Names } from '../../src/world/names';
import { People, type Nation, type Settlement } from '../../src/world/people';
import { Polity } from '../../src/world/polity';
import { Wars, type Army, type WarHost } from '../../src/world/war';
import { Tech } from '../../src/world/tech';
import { Era } from '../../src/data/tech';
import { Biome } from '../../src/world/biomes';

// Guerra (M6, `docs/M6-especificacao.md`): o critério vem da especificação (tensão, batalha pela força relativa, trincheira na frente
// parada, defesa maior na trincheira, conquista, paz pela moral, doutrina pelo terreno), não do número que deu.
const world = createWorld({ seedText: 'guerra', seed: seedFrom('guerra'), n: 32, seaLevel: 0, landFraction: 0.6 });
const land: number[] = [];
for (let c = 0; c < world.cellCount; c++) if (!world.isWater(c)) land.push(c);

function host(): WarHost & { polity: Polity } {
  const polity = new Polity(createRng(5), new Names(createRng(6)));
  const pool = newPool(createRng(7));
  const g = new Ground(world.cellCount), eco = new Ecology(world, g);
  const a = land[0] as number, b = land[3] as number;
  const mk = (id: number, cell: number, nation: number, pop: number): Settlement => ({ id, cell, pop, stage: 1, fire: true, good: 0, settled: 0, fields: [], herd: -1, contact: 0, metal: 0, wealth: 0, nation, fed: 1, born: 0, name: `P${id}`, tradition: 0, genes: pool });
  const settlements = [mk(1, a, 1, 400), mk(2, b, 2, 400)];
  const nations: Nation[] = [{ id: 1, name: 'A', capital: 1, hue: 0, born: 0 }, { id: 2, name: 'B', capital: 2, hue: 180, born: 0 }];
  polity.create(1, 'A', 0, 0, pool); polity.create(2, 'B', 0, 0, pool);
  return { world, eco, polity, settlements, nations, nationMax: 10, tech: new Tech() };
}

/** Uma célula de terra com terra em volta (6 passos), para a vala caber sem água. */
function inland(): number {
  // Terra firme num raio de 10 passos (as duas linhas e a vala cabem).
  const g = world.grid;
  for (const c of land) {
    const seen = new Set([c]); let front = [c], ok = true;
    for (let k = 0; k < 10 && ok; k++) { const next: number[] = []; for (const x of front) for (let d = 0; d < 4; d++) { const nb = g.neighbors[x * 4 + d] as number; if (seen.has(nb)) continue; seen.add(nb); if (world.isWater(nb)) ok = false; next.push(nb); } front = next; }
    if (ok) return c;
  }
  throw new Error('sem terra');
}

/** A célula `k` passos numa direção (a terra de ninguém entre as linhas). */
const away = (c: number, k: number): number => { for (let i = 0; i < k; i++) c = world.grid.neighbors[c * 4] as number; return c; };

const army = (o: Partial<Army>): Army => ({ id: 1, nation: 1, war: 1, cell: land[0] as number, soldiers: 100, morale: 1, supply: 1, general: 'G', doctrine: Doctrine.Mass, still: 0, trench: -1, fighting: false, retreat: false, siege: 0, target: -1, ...o });

describe('guerra (M6)', () => {
  it('líderes belicosos e ambiciosos de países vizinhos acabam declarando guerra; pacifistas não', () => {
    const hawk = host(), dove = host();
    for (const [h, t, peace] of [[hawk, 1, 0], [dove, 0, 1]] as const) for (const st of h.polity.states.values()) {
      st.leader.traits[3] = t; st.leader.traits[1] = t; st.ideology[5] = peace;
    }
    const wa = new Wars(createRng(1)), wb = new Wars(createRng(1));
    for (let y = 1; y <= 400; y++) { wa.step(y, hawk); wb.step(y, dove); }
    expect(wa.events.some((e) => e.kind === 'guerra')).toBe(true);
    expect(wb.events.some((e) => e.kind === 'guerra')).toBe(false);
  });

  it('a declaração tira soldados da gente dos povos (mobilização) e forma um exército para cada lado', () => {
    const h = host(), w = new Wars(createRng(2));
    const before = h.settlements.reduce((t, s) => t + s.pop, 0);
    (w as unknown as { declare: (a: number, b: number, y: number, h: WarHost, c: Map<number, Settlement>) => void }).declare(1, 2, 1, h, new Map(h.settlements.map((s) => [s.nation, s])));
    expect(w.armies.length).toBe(2);
    const soldiers = w.armies.reduce((t, a) => t + a.soldiers, 0), after = h.settlements.reduce((t, s) => t + s.pop, 0);
    expect(soldiers).toBeCloseTo(before * W.mobilize, 5);
    expect(after + soldiers).toBeCloseTo(before, 5);
  });

  it('na batalha o lado mais forte (número × moral × suprimento) perde menos; na trincheira o defensor perde menos que fora dela', () => {
    const h = host(), war = { id: 1, a: 1, b: 2, since: 0, morale: [1, 1] as [number, number], dead: [0, 0] as [number, number], taken: [0, 0] as [number, number] };
    const battle = (x: Army, y: Army): void => (new Wars(createRng(3)) as unknown as { battle: (w: typeof war, a: Army, b: Army, y: number, h: WarHost) => void }).battle(war, x, y, 1, h);
    const big = army({ id: 1, soldiers: 300 }), small = army({ id: 2, nation: 2, soldiers: 100 });
    battle(big, small);
    expect(300 - big.soldiers).toBeLessThan(100 - small.soldiers);
    const open = army({ id: 4, nation: 2, soldiers: 100, still: 1 }), dug = army({ id: 6, nation: 2, soldiers: 100, still: 1, trench: 9 });
    battle(army({ id: 3, soldiers: 100 }), open);
    battle(army({ id: 5, soldiers: 100 }), dug);
    expect(100 - dug.soldiers).toBeLessThan(100 - open.soldiers);
  });

  it('frente parada por `trenchYears` anos a partir da época industrial (M7) vira trincheira (e a artilharia deixa crateras)', () => {
    const h = host();
    for (const n of [1, 2]) h.tech.states.set(n, { era: Era.Industrial, points: 0, have: new Set() });
    const w = new Wars(createRng(4)), war = { id: 1, a: 1, b: 2, since: 0, morale: [1, 1] as [number, number], dead: [0, 0] as [number, number], taken: [0, 0] as [number, number] };
    // Longe das aldeias (não se cava no terreiro) e em terra firme (nem no rio).
    const spot = inland(), far = land[land.length - 1] as number;
    for (const s of h.settlements) s.cell = far;
    const a = army({ id: 1, soldiers: 1e5, cell: spot }), b = army({ id: 2, nation: 2, soldiers: 1e5, cell: away(spot, 6) });
    const battle = (w as unknown as { battle: (w: typeof war, a: Army, b: Army, y: number, h: WarHost) => void }).battle.bind(w);
    for (let y = 1; y <= W.trenchYears; y++) { a.morale = b.morale = 1; battle(war, a, b, y, h); }
    expect(w.trenches.length).toBeGreaterThan(0);
    expect(a.trench).toBeGreaterThanOrEqual(0);
    expect(w.craters.length).toBeGreaterThan(0);
    // A vala: fora d'água, longe das aldeias e a pelo menos `noMansLand` células do inimigo.
    const g = world.grid, P = g.positions, cos = (x: number, y: number): number => (P[x * 3] as number) * (P[y * 3] as number) + (P[x * 3 + 1] as number) * (P[y * 3 + 1] as number) + (P[x * 3 + 2] as number) * (P[y * 3 + 2] as number);
    for (const t of w.trenches) {
      expect(w.footprint(h, t, 0, true).length).toBe(0);
      for (const s of h.settlements) expect(cos(s.cell, t.cell)).toBeLessThan(Math.cos(g.cellAngle * W.trenchClear));
      expect(cos(t.cell, t.foe)).toBeLessThan(Math.cos(g.cellAngle * W.noMansLand));
    }
    // Antes da época industrial não há trincheira.
    const h2 = host(), w2 = new Wars(createRng(4)), a2 = army({ id: 1, soldiers: 1e5 }), b2 = army({ id: 2, nation: 2, soldiers: 1e5 });
    const battle2 = (w2 as unknown as { battle: (w: typeof war, a: Army, b: Army, y: number, h: WarHost) => void }).battle.bind(w2);
    for (let y = 1; y <= W.trenchYears * 3; y++) { a2.morale = b2.morale = 1; battle2(war, a2, b2, y, h2); }
    expect(w2.trenches.length).toBe(0);
  });

  it('a doutrina vem do terreno de casa e da cultura: mata dá emboscada, serra dá defesa, militarismo com honra dá ataque a todo custo', () => {
    const h = host(), w = new Wars(createRng(5));
    const st = { ideology: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5], leader: { traits: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5] } };
    const at = (b: number): Settlement => { const c = land.find((x) => world.biome[x] === b); return { ...h.settlements[0] as Settlement, cell: c ?? -1 }; };
    const forest = land.some((x) => world.biome[x] === Biome.TemperateForest || world.biome[x] === Biome.TropicalForest);
    if (forest) { const c = land.find((x) => world.biome[x] === Biome.TemperateForest || world.biome[x] === Biome.TropicalForest) as number; expect(w.doctrine({ ...h.settlements[0] as Settlement, cell: c }, st, 2, h)).toBe(Doctrine.Ambush); }
    const mount = at(Biome.Mountain);
    if (mount.cell >= 0) expect(w.doctrine(mount, st, 2, h)).toBe(Doctrine.Mountain);
    expect(w.doctrine(h.settlements[0] as Settlement, { ideology: [0.5, 0.5, 0.5, 0.5, 0.5, 0], leader: { traits: [0.5, 0.5, 0.5, 0.5, 1, 0.5] } }, 2, h)).toBe(Doctrine.AllCost);
    // A tabela: a emboscada é mais forte na mata que no aberto; o assalto em massa, o contrário.
    const amb = DOCTRINES[Doctrine.Ambush]!, mass = DOCTRINES[Doctrine.Mass]!;
    expect(amb.forest).toBeGreaterThan(amb.open);
    expect(mass.open).toBeGreaterThan(mass.forest);
  });

  it('povo cercado sem defesa cai e muda de país; moral nacional baixa leva à paz e o perdedor perde legitimidade', () => {
    const h = host(), w = new Wars(createRng(6));
    (w as unknown as { declare: (a: number, b: number, y: number, h: WarHost, c: Map<number, Settlement>) => void }).declare(1, 2, 1, h, new Map(h.settlements.map((s) => [s.nation, s])));
    // O exército do país 2 some; o do 1 está em cima do povo 2.
    w.armies = w.armies.filter((a) => a.nation === 1);
    const A = w.armies[0] as Army;
    A.cell = (h.settlements[1] as Settlement).cell; A.soldiers = 1000;
    const legit = h.polity.states.get(2)!.legitimacy;
    let year = 2;
    for (; year < 2 + W.siegeYears + 2; year++) w.step(year, h);
    expect((h.settlements[1] as Settlement).nation).toBe(1);
    expect(w.events.some((e) => e.kind === 'conquista')).toBe(true);
    // Sem povos, o país 2 sai das guerras; com o país ainda vivo, a moral baixa faz pedir paz.
    const h2 = host(), w2 = new Wars(createRng(7));
    (w2 as unknown as { declare: (a: number, b: number, y: number, h: WarHost, c: Map<number, Settlement>) => void }).declare(1, 2, 1, h2, new Map(h2.settlements.map((s) => [s.nation, s])));
    (w2.wars[0] as { morale: [number, number] }).morale = [1, 0];
    const L2 = h2.polity.states.get(2)!.legitimacy;
    w2.step(2, h2);
    expect(w2.wars.length).toBe(0);
    expect(w2.events.some((e) => e.kind === 'paz')).toBe(true);
    expect(h2.polity.states.get(2)!.legitimacy).toBeLessThan(L2);
    expect(legit).toBeGreaterThanOrEqual(0);
  });

  it('1500 anos de povos: guerras começam e acabam (nenhuma passa de `maxYears`), há conquistas e o mundo não se extingue', { timeout: 120_000 }, () => {
    const w = createWorld({ seedText: 'terra', seed: seedFrom('terra'), n: 128, seaLevel: 0, landFraction: 0.3 }), g = new Ground(w.cellCount), e = new Ecology(w, g);
    for (let t = 0; t < 40 * 12; t++) e.step(t);
    const p = new People(w, e, g);
    let maxLen = 0, atWarYears = 0, nationYears = 0;
    for (let y = 40; y < 1540; y++) {
      let fires: number[] = [];
      for (let t = y * 12; t < (y + 1) * 12; t++) { const r = e.step(t); if (r) fires = r.fires; }
      g.year(w); p.noteFires(fires); p.step(y);
      for (const war of p.wars.wars) maxLen = Math.max(maxLen, y - war.since);
      nationYears += p.nations.length;
      atWarYears += p.nations.filter((n) => p.wars.atWar(n.id)).length;
    }
    const kinds = new Set(p.wars.events.map((x) => x.kind));
    expect(kinds.has('guerra')).toBe(true);
    expect(kinds.has('paz')).toBe(true);
    expect(kinds.has('conquista')).toBe(true);
    expect(maxLen).toBeLessThanOrEqual(W.maxYears);
    // Guerra não é permanente e total: os países passam boa parte do tempo em paz.
    expect(atWarYears / nationYears).toBeLessThan(0.6);
    expect(p.total).toBeGreaterThan(1000);
    expect(p.nations.length).toBeGreaterThan(2);
  });
});
