/**
 * Tecnologia militar (M7, `docs/M7-especificacao.md`): cada país junta pesquisa e sobe de época (antiga → pólvora → industrial →
 * mecanizada → aérea → atômica) se tiver o recurso estratégico no território; os países industriais em diante queimam carbono, e o
 * carbono do mundo aquece o clima até um limite. Simulação pura (a guerra lê a época daqui).
 */
import { ECONOMIES } from '../data/politics';
import { Era, ERAS, TECH as T } from '../data/tech';
import { Gene } from './genetics';
import { depositType } from './resources';
import type { WarHost } from './war';

export interface TechState {
  era: Era; points: number;
  /** Recursos estratégicos que o país tem (no território ou comprados de um parceiro de troca) e os só do território; refeitos a cada 10 anos. */
  have: Set<number>; own?: Set<number>;
}
export interface TechEvent { kind: 'epoca'; year: number; cell: number; who: string[]; text: string }

export class Tech {
  states = new Map<number, TechState>();
  /** Carbono do mundo (energia queimada que ainda não saiu do ar). */
  carbon = 0;
  events: TechEvent[] = [];

  era(nation: number): Era { return this.states.get(nation)?.era ?? Era.Ancient; }

  /** Aquecimento do mundo (°C) pelo carbono, até o limite. */
  get warming(): number { return Math.min(T.maxWarming, this.carbon / T.carbonPerDegree); }

  /** Os tipos de jazida a até `reach` células de alguma aldeia do país. */
  resources(h: WarHost, nation: number): Set<number> {
    const have = new Set<number>(), g = h.world.grid, seen = new Set<number>();
    for (const s of h.settlements) {
      if (s.nation !== nation) continue;
      let front = [s.cell];
      seen.add(s.cell);
      for (let k = 0; k <= T.reach && front.length; k++) {
        const next: number[] = [];
        for (const c of front) {
          const d = depositType(h.world.deposit[c] as number);
          if (d) have.add(d);
          for (let q = 0; q < 4; q++) { const nb = g.neighbors[c * 4 + q] as number; if (!seen.has(nb)) { seen.add(nb); next.push(nb); } }
        }
        front = next;
      }
    }
    return have;
  }

  /** Países ligados a este por uma trilha de comércio entre aldeias. */
  partners(h: WarHost, nation: number): Set<number> {
    const out = new Set<number>(), of = new Map<number, number>();
    for (const s of h.settlements) of.set(s.id, s.nation);
    for (const r of h.routes ?? []) {
      const a = of.get(r.a) ?? 0, b = of.get(r.b) ?? 0;
      if (a === nation && b && b !== nation) out.add(b);
      if (b === nation && a && a !== nation) out.add(a);
    }
    return out;
  }

  /** Falta algum grupo de recursos da época `e` ao país? Devolve o primeiro tipo do grupo que falta (o objetivo de guerra), ou 0. */
  missing(st: TechState, e: number): number {
    const info = ERAS[e];
    if (!info) return 0;
    for (const group of info.resources) if (!group.some((r) => st.have.has(r))) return group[0] as number;
    return 0;
  }

  step(year: number, h: WarHost): void {
    const alive = new Set(h.nations.map((n) => n.id));
    for (const id of [...this.states.keys()]) if (!alive.has(id)) this.states.delete(id);
    let burn = 0;
    for (const n of h.nations) {
      let st = this.states.get(n.id);
      if (!st) { st = { era: Era.Ancient, points: 0, have: new Set() }; this.states.set(n.id, st); }
      const pol = h.polity.states.get(n.id);
      let pop = 0, intellect = 0;
      for (const s of h.settlements) if (s.nation === n.id) { pop += s.pop; intellect += s.pop * (s.genes[Gene.Intellect] as number); }
      if (!pop) continue;
      if ((year + n.id) % 10 === 0 || !st.have.size) { st.own = this.resources(h, n.id); st.have = new Set(st.own); }
      // Importação: o recurso de um país ligado por trilha de comércio também serve (o mundo real compra o que não tem).
      if ((year + n.id) % 10 === 0) for (const partner of this.partners(h, n.id)) for (const r of this.states.get(partner)?.own ?? []) st.have.add(r);
      const innov = pol ? (ECONOMIES[pol.economy] as (typeof ECONOMIES)[number]).innovation : 0.2;
      st.points += pop * innov * (0.5 + intellect / pop) * T.rate;
      const next = ERAS[st.era + 1];
      if (next && st.points >= next.need && !this.missing(st, st.era + 1)) {
        st.era = (st.era + 1) as Era;
        const cap = h.settlements.find((s) => s.id === n.capital);
        this.events.push({ kind: 'epoca', year, cell: cap?.cell ?? -1, who: [n.name], text: `${n.name} entrou na época ${next.name}` });
      }
      burn += pop * (ERAS[st.era] as (typeof ERAS)[number]).carbon;
    }
    this.carbon = Math.max(0, this.carbon * (1 - T.carbonDecay) + burn);
  }
}
