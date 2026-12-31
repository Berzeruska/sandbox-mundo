import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { Class, Philosophy, POLITICS as PP, Regime, REGIMES, Trait } from '../../src/data/politics';
import { Gene, newPool, type GenePool } from '../../src/world/genetics';
import { Names } from '../../src/world/names';
import { Polity, type NationStats, type PolityEvent, type PolityState } from '../../src/world/polity';

// Política e mente (M5, `docs/M5-especificacao.md`): o critério vem da especificação e da tabela de regras, não do número que deu.
function make(seed = 3): { p: Polity; st: PolityState; pool: GenePool } {
  const rng = createRng(seed), p = new Polity(createRng(seed + 1), new Names(createRng(seed + 2))), pool = newPool(rng);
  return { p, st: p.create(1, 'Atenas', 1, 0, pool), pool };
}
const stats = (pool: GenePool, o: Partial<NationStats> = {}): Map<number, NationStats> => new Map([[1, { pop: 100, villages: 1, wealth: 0, fed: 1.1, plague: false, capitalCell: 7, pool, ...o }]]);

describe('política (M5)', () => {
  it('o país nasce chefia, com líder e chefe do exército com nome, filosofia e traços', () => {
    const { p, st } = make();
    expect(st.regime).toBe(Regime.Chiefdom);
    expect(p.title(st)).toBe('Chefia de Atenas');
    for (const L of [st.leader, st.chief]) {
      expect(L.name.length).toBeGreaterThan(1);
      expect(L.traits.length).toBe(6);
      for (const t of L.traits) { expect(t).toBeGreaterThanOrEqual(0); expect(t).toBeLessThanOrEqual(1); }
    }
  });

  it('sobe de regime sozinho quando cumpre os requisitos da tabela, e não antes', () => {
    const a = make(), need = REGIMES[Regime.Chiefdom]!;
    const ok = stats(a.pool, { pop: need.needPop * 2, villages: need.needVillages + 1, wealth: need.needWealth * 2 });
    const out: PolityEvent[] = [];
    for (let y = 1; y <= need.needYears + 40 && a.st.regime === Regime.Chiefdom; y++) a.p.step(y, ok, out);
    expect(a.st.regime).toBe(Regime.Feudal);
    expect(out.some((e) => e.kind === 'regime')).toBe(true);
    const b = make(), poor = stats(b.pool, { pop: need.needPop / 2, villages: 1, wealth: 0 });
    for (let y = 1; y <= 400; y++) b.p.step(y, poor, []);
    expect(b.st.regime).toBe(Regime.Chiefdom);
  });

  it('concessão divina sobe o regime sem requisito; da monarquia vai para um estado moderno', () => {
    const { p, st } = make(), out: PolityEvent[] = [];
    for (const want of [Regime.Feudal, Regime.Kingdom, Regime.Monarchy]) { expect(p.grant(1, 10, 7, out)).toBe(true); expect(st.regime).toBe(want); }
    expect(p.grant(1, 11, 7, out)).toBe(true);
    expect([Regime.Republic, Regime.Constitutional, Regime.OneParty]).toContain(st.regime);
    expect(p.title(st)).not.toContain('X');
  });

  it('golpe pela regra: militar insatisfeito, legitimidade baixa e polarização alta → ditadura, e o chefe do exército assume', () => {
    let hit = 0;
    for (let k = 0; k < 40; k++) {
      const { p, st, pool } = make(10 + k);
      st.regime = Regime.Kingdom as Regime; st.sat[Class.Military] = 0.1; st.sat[Class.Workers] = 0.9; st.legitimacy = 10; st.polarization = 0.5; st.chief.traits[Trait.Honor] = 0;
      const chief = st.chief.name, out: PolityEvent[] = [];
      for (let i = 0; i < 60 && st.regime === Regime.Kingdom; i++) p.transitions(st, stats(pool).get(1)!, 100, 7, out);
      if (st.regime === Regime.Dictatorship) { hit++; expect(st.leader.name).toBe(chief); expect(out[0]!.kind).toBe('golpe'); }
    }
    expect(hit).toBeGreaterThan(30);
  });

  it('sem as condições não há golpe nem revolução', () => {
    const { p, st, pool } = make();
    st.regime = Regime.Monarchy; st.sat = [0.8, 0.8, 0.8, 0.8]; st.legitimacy = 80; st.polarization = 0.1; st.inequality = 0.2;
    const out: PolityEvent[] = [];
    for (let i = 0; i < 500; i++) p.transitions(st, stats(pool).get(1)!, 100, 7, out);
    expect(out.filter((e) => e.kind === 'golpe' || e.kind === 'revolucao').length).toBe(0);
  });

  it('revolução pela regra: operários insatisfeitos, legitimidade baixa e desigualdade alta; o desfecho é da tabela', () => {
    const ends = new Set<number>();
    for (let k = 0; k < 60; k++) {
      const { p, st, pool } = make(100 + k);
      st.regime = Regime.Kingdom as Regime; st.sat[Class.Workers] = 0.1; st.sat[Class.Military] = 0.9; st.legitimacy = 10; st.inequality = 0.8; st.polarization = 0.1;
      const out: PolityEvent[] = [];
      for (let i = 0; i < 80 && st.regime === Regime.Kingdom; i++) p.transitions(st, stats(pool).get(1)!, 100, 7, out);
      if (out[0]?.kind === 'revolucao') ends.add(st.regime);
    }
    expect(ends.size).toBeGreaterThanOrEqual(2);
    for (const r of ends) expect([Regime.Republic, Regime.OneParty, Regime.Dictatorship, Regime.Monarchy]).toContain(r);
  });

  it('o líder decide pela utilidade: o cruel e maquiavélico reprime bem mais que o honrado idealista e liberal', () => {
    const count = (cruel: boolean): number => {
      const { p, st, pool } = make(5);
      st.legitimacy = 30;
      const L = st.leader;
      L.philosophy = cruel ? Philosophy.Machiavellian : Philosophy.Idealist;
      L.traits[Trait.Cruelty] = cruel ? 1 : 0; L.traits[Trait.Honor] = cruel ? 0 : 1; L.ideology[0] = cruel ? 0.1 : 0.9;
      let n = 0;
      for (let i = 0; i < 400; i++) if (p.decide(st, stats(pool).get(1)!) === 3) n++;
      return n;
    };
    expect(count(true)).toBeGreaterThan(count(false) * 3 + 20);
  });

  it('fome derruba a legitimidade; fartura sustenta', () => {
    const a = make(7), b = make(7);
    for (let y = 1; y <= 200; y++) { a.p.step(y, stats(a.pool, { fed: 0.5 }), []); b.p.step(y, stats(b.pool, { fed: 1.2 }), []); }
    expect(a.st.legitimacy).toBeLessThan(b.st.legitimacy - 5);
    expect(a.st.sat[Class.Workers]!).toBeLessThan(b.st.sat[Class.Workers]!);
  });

  it('a competência do líder vem um pouco dos genes de capacidade e nada da cor da pele', () => {
    const mean = (skin: number, cap: number): number => {
      const { p, st } = make(9), pool = newPool(createRng(1));
      pool[Gene.SkinA] = skin; pool[Gene.SkinB] = skin;
      for (const g of [Gene.Strength, Gene.War, Gene.Leadership, Gene.Intellect]) pool[g] = cap;
      let s = 0;
      for (let i = 0; i < 3000; i++) s += p.makeLeader(st, 0, pool).traits[Trait.Competence]!;
      return s / 3000;
    };
    expect(Math.abs(mean(0.02, 0.5) - mean(0.98, 0.5))).toBeLessThan(0.02);
    expect(mean(0.5, 0.95)).toBeGreaterThan(mean(0.5, 0.05) + 0.15);
  });

  it('as regras de golpe, revolução e reforma estão na tabela de dados (ajustáveis)', () => {
    expect(PP.coupChance).toBeGreaterThan(0);
    expect(PP.revoChance).toBeGreaterThan(0);
    expect(PP.reformYears).toBeGreaterThan(0);
  });
});
