import { WAR } from '../../src/data/war';
import { describe, expect, it } from 'vitest';
import { seedFrom } from '../../src/core/rng';
import { PEOPLE as P } from '../../src/data/people';
import { createWorld } from '../../src/world/create';
import { CellState, Ground } from '../../src/world/disasters/ground';
import { Ecology } from '../../src/world/ecology';
import { People, Stage, type PeopleEvent } from '../../src/world/people';
import { isRevealed, packDeposit, Resource } from '../../src/world/resources';
import { SPECIES } from '../../src/world/species';
import type { WorldState } from '../../src/world/state';

// Povos (M4, `docs/M4-especificacao.md`): o critério vem da especificação, não de um número tirado do código.
const N = 128;
function fresh(start = true): { p: People; e: Ecology; g: Ground; w: WorldState } {
  const w = createWorld({ seedText: 'terra', seed: seedFrom('terra'), n: N, seaLevel: 0, landFraction: 0.3 }), g = new Ground(w.cellCount), e = new Ecology(w, g);
  for (let t = 0; t < 40 * 12; t++) e.step(t);
  return { p: new People(w, e, g, start), e, g, w };
}
function run(x: { p: People; e: Ecology; g: Ground; w: WorldState }, from: number, years: number, each?: (ev: PeopleEvent[], y: number) => void): void {
  for (let y = from; y < from + years; y++) {
    let fires: number[] = [];
    for (let t = y * 12; t < (y + 1) * 12; t++) { const r = x.e.step(t); if (r) fires = r.fires; }
    x.g.year(x.w);
    x.p.noteFires(fires);
    const ev = x.p.step(y);
    each?.(ev, y);
  }
}
const goodBlock = (x: { p: People; e: Ecology }): number => {
  let best = 0, bh = 0;
  for (let b = 0; b < x.e.blocks; b++) { const h = x.p.habitability(b); if (h > bh) { bh = h; best = b; } }
  return best;
};

describe('povos (M4)', () => {
  it('começam como poucos bandos nômades, sem fogo, em lugares habitáveis e longe uns dos outros', () => {
    const x = fresh();
    expect(x.p.settlements.length).toBeGreaterThan(1);
    expect(x.p.settlements.length).toBeLessThanOrEqual(P.startBands);
    for (const s of x.p.settlements) {
      expect(s.stage).toBe(Stage.Band);
      expect(s.fire).toBe(false);
      expect(x.w.isWater(s.cell)).toBe(false);
      expect(x.p.habitability(x.e.blockOf(s.cell))).toBeGreaterThan(0);
    }
    const ss = x.p.settlements;
    for (let i = 0; i < ss.length; i++) for (let j = i + 1; j < ss.length; j++) expect(x.p.blockDistance(x.e.blockOf(ss[i]!.cell), x.e.blockOf(ss[j]!.cell))).toBeGreaterThanOrEqual(P.startSpacing * N / 8 - 1e-6);
  });

  it('mesma semente, mesmos povos', () => {
    const a = fresh(), b = fresh();
    run(a, 40, 150); run(b, 40, 150);
    expect(a.p.settlements.map((s) => [s.cell, Math.round(s.pop), s.stage])).toEqual(b.p.settlements.map((s) => [s.cell, Math.round(s.pop), s.stage]));
  });

  it('um incêndio perto ensina o fogo ao bando (a "Piromania"), com aviso', () => {
    const x = fresh(false), b = goodBlock(x), s = x.p.found(x.e.centerCell(b), 30, 40)!;
    x.p.noteFires([s.cell]);
    const ev = x.p.step(40);
    expect(s.fire).toBe(true);
    expect(ev.some((e) => e.kind === 'fogo')).toBe(true);
  });

  it('só o bando com fogo assenta e vira aldeia', () => {
    const x = fresh(false), b = goodBlock(x), cold = x.p.found(x.e.centerCell(b), 30, 40)!;
    let settledWithoutFire = false;
    run(x, 40, 60, () => { if (cold.stage !== Stage.Band && !cold.fire) settledWithoutFire = true; });
    expect(settledWithoutFire).toBe(false);
    const y = fresh(false), hot = y.p.found(y.e.centerCell(goodBlock(y)), 30, 40, Stage.Band, true)!;
    run(y, 40, 80);
    expect(hot.stage).toBeGreaterThanOrEqual(Stage.Village);
  });

  it('a aldeia lavra os campos em volta depois de uns anos parada, e o campo fica marcado no chão', () => {
    const x = fresh(false), v = x.p.found(x.e.centerCell(goodBlock(x)), 60, 40, Stage.Village, true)!;
    run(x, 40, P.farmAfter + 30);
    expect(v.fields.length).toBeGreaterThan(0);
    for (const c of v.fields) expect(x.g.state[c]).toBe(CellState.Field);
  });

  it('fome mata: sem comida nenhuma a gente cai; com fartura cresce', () => {
    const x = fresh(false), b = goodBlock(x), s = x.p.found(x.e.centerCell(b), 100, 40)!;
    // Tira toda a comida do bloco: vegetação e bichos.
    const B = x.e.blocks;
    x.e.plant[b] = 0;
    for (let sp = 0; sp < SPECIES.length; sp++) x.e.pop[sp * B + b] = 0;
    const before = s.pop;
    x.p.step(40);
    expect(s.pop).toBeLessThan(before);
    const y = fresh(false), t = y.p.found(y.e.centerCell(goodBlock(y)), 10, 40, Stage.Band, true)!;
    y.p.step(40);
    expect(t.fed).toBeGreaterThanOrEqual(1);
    expect(t.pop).toBeGreaterThan(10);
  });

  it('a caça humana baixa a presa do bloco', () => {
    const x = fresh(false), b = goodBlock(x), B = x.e.blocks;
    const sum = (): number => { let n = 0; for (let sp = 0; sp < SPECIES.length; sp++) if (!SPECIES[sp]!.mythic) n += x.e.pop[sp * B + b] as number; return n; };
    x.e.plant[b] = 0;
    x.p.found(x.e.centerCell(b), 200, 40, Stage.Band, true);
    const before = sum();
    x.p.step(40);
    expect(sum()).toBeLessThan(before);
  });

  it('a aldeia corta a mata em volta (desmatamento)', () => {
    const x = fresh(false), b = goodBlock(x), v = x.p.found(x.e.centerCell(b), 200, 40, Stage.Village, true)!;
    const ring = x.p.ring(v.cell, 3).filter((c) => !x.w.isWater(c));
    const before = ring.reduce((a, c) => a + (x.g.cover[c] as number), 0);
    for (let y = 40; y < 50; y++) x.p.step(y);
    expect(ring.reduce((a, c) => a + (x.g.cover[c] as number), 0)).toBeLessThan(before);
  });

  it('cavar revela as jazidas escondidas no território (inclusive petróleo), com aviso', () => {
    const x = fresh(false);
    let cell = -1;
    for (let c = 0; c < x.w.cellCount && cell < 0; c++) if (x.w.deposit[c] && !isRevealed(x.w.deposit[c]!) && !x.w.isWater(c)) cell = c;
    expect(cell).toBeGreaterThanOrEqual(0);
    const v = x.p.found(cell, 120, 40, Stage.Village, true)!;
    let found = false;
    for (let y = 40; y < 3000 && !found && x.p.settlements.includes(v); y++) if (x.p.step(y).some((e) => e.kind === 'jazida')) found = true;
    expect(found).toBe(true);
    expect(x.p.ring(cell, 4).some((c) => x.w.deposit[c] && isRevealed(x.w.deposit[c]!))).toBe(true);
  });

  it('jazida de metal revelada dá metal e riqueza à aldeia; petróleo e urânio não (ninguém sabe usar antes do M7)', () => {
    const x = fresh(false), cell = x.e.centerCell(goodBlock(x));
    for (const c of x.p.ring(cell, 4)) x.w.deposit[c] = 0;
    x.w.deposit[cell] = packDeposit(Resource.Iron, 2, true);
    const v = x.p.found(cell, 120, 40, Stage.Village, true)!;
    for (let y = 40; y < 50; y++) x.p.step(y);
    expect(v.metal).toBeGreaterThan(0);
    expect(v.wealth).toBeGreaterThan(0);
    const y = fresh(false), c2 = y.e.centerCell(goodBlock(y));
    for (const c of y.p.ring(c2, 4)) y.w.deposit[c] = 0;
    y.w.deposit[c2] = packDeposit(Resource.Oil, 2, true);
    const o = y.p.found(c2, 120, 40, Stage.Village, true)!;
    for (let k = 40; k < 50; k++) y.p.step(k);
    expect(o.metal).toBe(0);
  });

  it('aldeias perto trocam e ficam ligadas por uma trilha que vai do começo ao fim', () => {
    const x = fresh(false), b = goodBlock(x);
    // A vizinha a dois blocos, numa direção que caia em terra.
    let b2 = -1;
    for (let d = 0; d < 4 && b2 < 0; d++) { const q = x.e.neighbor(x.e.neighbor(b, d), d); if (!x.w.isWater(x.e.centerCell(q))) b2 = q; }
    expect(b2).toBeGreaterThanOrEqual(0);
    const a = x.p.found(x.e.centerCell(b), 100, 40, Stage.Village, true)!;
    const c = x.p.found(x.e.centerCell(b2), 100, 40, Stage.Village, true)!;
    x.p.step(40);
    const r = x.p.routes.find((q) => (q.a === a.id && q.b === c.id) || (q.a === c.id && q.b === a.id));
    expect(r).toBeDefined();
    expect(r!.cells[0]).toBe(a.id < c.id ? a.cell : c.cell);
    expect(r!.cells[r!.cells.length - 1]).toBe(a.id < c.id ? c.cell : a.cell);
  });

  it('em 1000 anos o mundo fica ocupado: vários países, nenhum maior que o limite, gente em várias faces, sem sumir nem parar', () => {
    const x = fresh();
    const pops: number[] = [];
    run(x, 40, 1000, (_e, y) => { if ((y - 40) % 100 === 99) pops.push(x.p.total); });
    expect(x.p.total).toBeGreaterThan(0);
    expect(x.p.nations.length).toBeGreaterThanOrEqual(3);
    const size = new Map<number, number>();
    for (const s of x.p.settlements) if (s.nation) size.set(s.nation, (size.get(s.nation) ?? 0) + 1);
    // O teto do M4 vale para fundar; tomando povos na guerra (M6) o país chega até `conquestMax` vezes ele (docs/revisao-final.md, Fase 5).
    for (const n of size.values()) expect(n).toBeLessThanOrEqual(P.nationMax * WAR.conquestMax);
    expect(new Set(x.p.settlements.map((s) => Math.floor(s.cell / (N * N)))).size).toBeGreaterThanOrEqual(3);
    // Sem extinção em massa: em nenhum século a gente cai para menos da metade do século anterior.
    for (let i = 1; i < pops.length; i++) expect(pops[i]!).toBeGreaterThan(pops[i - 1]! * 0.5);
    expect(x.p.routes.length).toBeGreaterThan(0);
  }, 120_000);

  it('deus concede o próximo estágio: bando sem fogo ganha o fogo, depois vira aldeia, depois chefia com país', () => {
    const x = fresh(false), s = x.p.found(x.e.centerCell(goodBlock(x)), 30, 40)!;
    x.p.grant(s.cell, 40); expect(s.fire).toBe(true);
    x.p.grant(s.cell, 41); expect(s.stage).toBe(Stage.Village);
    x.p.grant(s.cell, 42); expect(s.stage).toBe(Stage.Chiefdom);
    expect(s.nation).toBeGreaterThan(0);
  });

  it('quando as placas andam, a aldeia, os campos e as trilhas vão junto; o povo cuja crosta sumiu acaba', () => {
    const x = fresh(false), b = goodBlock(x), v = x.p.found(x.e.centerCell(b), 100, 40, Stage.Village, true)!, gone = x.p.found(x.e.centerCell(x.e.neighbor(b, 1)), 30, 40)!;
    v.fields = [v.cell + 2, v.cell + 3];
    const moved = new Map<number, number>([[v.cell, v.cell + 1], [v.cell + 2, v.cell + 5], [v.cell + 3, v.cell + 6]]);
    const was = v.cell;
    x.p.remap(moved);
    expect(v.cell).toBe(was + 1);
    expect(v.fields).toEqual([was + 5, was + 6]);
    expect(x.p.settlements.includes(gone)).toBe(false);
  });

  it('o terreiro é o quadrado de 5 × 5 células em volta do meio da aldeia (a lavoura fica fora)', () => {
    const x = fresh(false), v = x.p.found(x.e.centerCell(goodBlock(x)), 60, 40, Stage.Village, true)!;
    run(x, 40, P.farmAfter + 40);
    const yard = x.p.square(v.cell, 2);
    expect(yard.length).toBe(25);
    for (const c of yard) if (!x.w.isWater(c)) expect(x.g.state[c]).toBe(CellState.Village);
    for (const c of v.fields) expect(yard.includes(c)).toBe(false);
  });

  it('deus tira gente no raio', () => {
    const x = fresh(false), s = x.p.found(x.e.centerCell(goodBlock(x)), 50, 40)!;
    x.p.smite([s.cell]);
    expect(x.p.settlements.includes(s)).toBe(false);
  });
});

describe('política, nomes e genética nos povos (M5)', () => {
  it('em 1500 anos os países andam de regime, têm líder e nome pela tradição; sem extinção nem mundo parado', () => {
    const x = fresh();
    const pops: number[] = [];
    run(x, 40, 1500, (_e, y) => { if ((y - 40) % 100 === 99) pops.push(x.p.total); });
    for (let i = 1; i < pops.length; i++) expect(pops[i]!).toBeGreaterThan(pops[i - 1]! * 0.5);
    expect(x.p.nations.length).toBeGreaterThanOrEqual(3);
    const regimes = new Set<number>();
    for (const n of x.p.nations) {
      const st = x.p.polity.states.get(n.id)!;
      expect(st).toBeDefined();
      expect(n.name).toBe(x.p.polity.title(st));
      expect(st.leader.name.length).toBeGreaterThan(1);
      regimes.add(st.regime);
    }
    // Saiu da chefia: algum país chegou pelo menos ao reino feudal.
    expect(Math.max(...regimes)).toBeGreaterThanOrEqual(2);
    // Aldeias têm nome; povos têm banco de genes.
    for (const s of x.p.settlements) { if (s.stage !== Stage.Band) expect(s.name.length).toBeGreaterThan(1); expect(s.genes.length).toBe(7); }
  }, 120_000);

  it('quem sai para fundar outro povo leva o banco de genes de onde veio (parecido, com a deriva dos poucos)', () => {
    const x = fresh(false), v = x.p.found(x.e.centerCell(goodBlock(x)), P.splitAt * 1.5, 40, Stage.Village, true)!;
    v.genes[0] = 0.9; v.genes[1] = 0.9;
    run(x, 40, 30);
    const kids = x.p.settlements.filter((s) => s !== v);
    expect(kids.length).toBeGreaterThan(0);
    for (const k of kids) expect(k.genes[0]!).toBeGreaterThan(0.6);
  });
});

