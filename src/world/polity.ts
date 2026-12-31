/**
 * Política e mente (M5, `docs/M5-especificacao.md`): para cada país, o regime, o sistema econômico, a ideologia (6 eixos), as 4 classes
 * sociais, a legitimidade, o líder e o chefe do exército com traços e filosofia. A cada `POLITICS.period` anos: as classes avaliam o
 * país, a legitimidade anda, as ideias andam, o líder escolhe uma ação por utilidade, e as regras da tabela (`src/data/politics.ts`)
 * decidem golpe, revolução, reforma, restauração e a subida automática de regime. Só simulação: nada de tela aqui.
 */
import type { Rng } from '../core/rng';
import {
  Action, ACTIONS, AXIS_COUNT, Class, CLASS_WEIGHT, ECONOMIES, Economy, PHILOSOPHIES, Philosophy, POLITICS as P, Regime, REGIMES,
  Trait, TRANSITIONS, type TransitionRule,
} from '../data/politics';
import { GENETICS } from '../data/genetics';
import { draw, type GenePool } from './genetics';
import type { Names } from './names';

export interface Leader {
  name: string;
  born: number;
  philosophy: Philosophy;
  /** Traços 0–1 na ordem de `TRAITS`. */
  traits: number[];
  /** Posição nos 6 eixos (0–1). */
  ideology: number[];
  female: boolean;
}

/** O que o país é hoje (os povos do M4 mandam os números; a política devolve os efeitos). */
export interface NationStats { pop: number; villages: number; wealth: number; fed: number; plague: boolean; capitalCell: number; pool: GenePool }

export interface PolityState {
  nation: number;
  /** Nome curto (da capital) e a tradição dos nomes. */
  base: string;
  tradition: number;
  regime: Regime;
  since: number;
  economy: Economy;
  ideology: number[];
  /** Ideologia e satisfação (0–1) de cada classe. */
  classIdeo: number[][];
  sat: number[];
  legitimacy: number;
  polarization: number;
  inequality: number;
  /** Imposto e liberdade (0–1), mexidos pelas ações do líder. */
  tax: number;
  freedom: number;
  /** Recursos do exército (0–1). */
  army: number;
  prosperYears: number;
  leader: Leader;
  chief: Leader;
  names: Map<string, number>;
  /** Anos de fome seguidos (fed < 0,9). */
  hunger: number;
  /** Pedido de fundar aldeia (o povo do M4 atende). */
  found: boolean;
  philosophy: boolean;
}

export type PolityEventKind = 'regime' | 'golpe' | 'revolucao' | 'reforma' | 'restauracao' | 'lider' | 'morte' | 'socrates' | 'acao' | 'crise';
export interface PolityEvent { kind: PolityEventKind; nation: number; year: number; cell: number; who: string[]; text: string }

export class Polity {
  states = new Map<number, PolityState>();
  /** O primeiro "Sócrates" do mundo tem o nome do evento; os outros são "um filósofo". */
  private socrates = false;

  constructor(private rng: Rng, private names: Names) {}

  /** País novo (chefia do M4): regime chefia, economia tradicional, ideologia do povo, líder sorteado do banco de genes. */
  create(nation: number, base: string, tradition: number, year: number, pool: GenePool): PolityState {
    const r = this.rng, ideo = Array.from({ length: AXIS_COUNT }, () => 0.2 + r.next() * 0.3);
    // Chefias começam autoritárias, coletivas, tradicionais e religiosas (o mundo real antigo), com variação.
    ideo[1] = 0.25 + r.next() * 0.2; ideo[3] = 0.15 + r.next() * 0.2; ideo[4] = 0.1 + r.next() * 0.2;
    const names = new Map<string, number>();
    const st: PolityState = {
      nation, base, tradition, regime: Regime.Chiefdom, since: year, economy: Economy.Traditional, ideology: ideo,
      classIdeo: [0, 1, 2, 3].map((k) => ideo.map((v, a) => clamp(v + (k === Class.Culture && a === 3 ? 0.15 : k === Class.Military && a === 5 ? -0.15 : 0) + (r.next() - 0.5) * 0.1))),
      sat: [0.6, 0.6, 0.6, 0.6], legitimacy: 60, polarization: 0, inequality: 0.2, tax: 0.3, freedom: 0.3, army: 0.3, prosperYears: 0,
      leader: null as unknown as Leader, chief: null as unknown as Leader, names, hunger: 0, found: false, philosophy: false,
    };
    st.leader = this.makeLeader(st, year, pool);
    st.chief = this.makeLeader(st, year, pool, true);
    this.states.set(nation, st);
    return st;
  }

  remove(nation: number): void { this.states.delete(nation); }

  title(st: PolityState): string {
    return (REGIMES[st.regime] as (typeof REGIMES)[number]).title.replace('X', st.base);
  }

  /** Multiplicadores que o país dá à comida e à riqueza dos povos dele (sistema econômico, imposto, crise). */
  foodMul(nation: number): number {
    const st = this.states.get(nation);
    if (!st) return 1;
    return (ECONOMIES[st.economy] as (typeof ECONOMIES)[number]).food * (1 - st.tax * 0.1) * (0.9 + (st.leader.traits[Trait.Competence] as number) * 0.2);
  }
  wealthMul(nation: number): number {
    const st = this.states.get(nation);
    return st ? (ECONOMIES[st.economy] as (typeof ECONOMIES)[number]).wealth : 1;
  }

  /** Concessão divina: o país sobe de regime sem requisito. Da monarquia, a ideologia escolhe o estado moderno. */
  grant(nation: number, year: number, cell: number, out: PolityEvent[]): boolean {
    const st = this.states.get(nation);
    if (!st) return false;
    const info = REGIMES[st.regime] as (typeof REGIMES)[number];
    let to: Regime | null = info.next;
    if (to === null && st.regime === Regime.Monarchy) to = (st.ideology[0] as number) > 0.5 ? Regime.Republic : (st.ideology[1] as number) < 0.4 ? Regime.OneParty : Regime.Constitutional;
    if (to === null) return false;
    this.change(st, to, year, cell, 'regime', `por graça dos deuses, ${st.base} virou ${this.title({ ...st, regime: to })}`, out);
    return true;
  }

  /** Um passo da política de todos os países (chame a cada ano; cada país age no ano dele do período). */
  step(year: number, stats: Map<number, NationStats>, out: PolityEvent[]): void {
    for (const st of this.states.values()) {
      const s = stats.get(st.nation);
      if (!s) continue;
      st.hunger = s.fed < 0.9 ? st.hunger + 1 : 0;
      if ((year + st.nation) % P.period !== 0) continue;
      this.period(st, s, year, out);
    }
  }

  private period(st: PolityState, s: NationStats, year: number, out: PolityEvent[]): void {
    const r = this.rng, eco = ECONOMIES[st.economy] as (typeof ECONOMIES)[number], reg = REGIMES[st.regime] as (typeof REGIMES)[number];
    const L = st.leader, cell = s.capitalCell;
    // Desigualdade: o sistema econômico, o imposto e a crueldade do líder.
    st.inequality = clamp(eco.inequality * 0.8 + st.tax * 0.15 + (L.traits[Trait.Cruelty] as number) * 0.1 - st.freedom * 0.05);
    const fed = Math.min(1.2, s.fed);
    // Satisfação das classes pelo que cada uma quer.
    const align = (k: number): number => 1 - dist(st.classIdeo[k] as number[], L.ideology) * 1.6;
    st.sat[Class.Workers] = clamp(Math.min(1, fed) * 0.3 + (1 - st.tax) * 0.3 + (1 - st.inequality) * 0.35 - (1 - st.freedom) * 0.1 + align(Class.Workers) * 0.15 - (s.plague ? 0.15 : 0));
    st.sat[Class.Culture] = clamp(st.freedom * 0.4 + eco.innovation * 0.25 + align(Class.Culture) * 0.35);
    st.sat[Class.Politics] = clamp((st.legitimacy / 100) * 0.4 + st.tax * 0.3 + reg.stability * 0.15 + align(Class.Politics) * 0.15);
    st.sat[Class.Military] = clamp(st.army * 0.55 + (L.traits[Trait.Nationalism] as number) * 0.2 + align(Class.Military) * 0.25);
    // Polarização: distância média entre as classes.
    let pol = 0, pairs = 0;
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { pol += dist(st.classIdeo[a] as number[], st.classIdeo[b] as number[]); pairs++; }
    st.polarization = pol / pairs;
    // Legitimidade: classes satisfeitas, estabilidade do regime e da economia, contra polarização, fome e crueldade.
    let sat = 0;
    for (let k = 0; k < 4; k++) sat += (st.sat[k] as number) * (CLASS_WEIGHT[k] as number);
    const target = clamp(sat * 1.1 + reg.stability * 0.05 + eco.stability * 0.05 - st.polarization * 0.6 - (st.hunger > 2 ? 0.15 : 0) - (L.traits[Trait.Cruelty] as number) * 0.08, 0, 1) * 100;
    st.legitimacy += Math.max(-P.legitStep, Math.min(P.legitStep, target - st.legitimacy));
    st.prosperYears = fed >= 1 && st.legitimacy > 55 ? st.prosperYears + P.period : 0;
    // As ideias andam: a elite cultural puxa para a liberdade e o progresso; a fome puxa os operários para a autoridade e o coletivo;
    // os militares para o nacionalismo e o militarismo; o país vai para a média das classes; o líder segue um pouco o país.
    const f = P.ideaFlow;
    nudge(st.classIdeo[Class.Culture] as number[], [0.75, 0.7, 0.65, 0.85, 0.7, 0.65], f * (0.5 + eco.innovation));
    // Os operários: com fome, para a autoridade e o coletivo; com desigualdade, para o coletivo (quanto mais desigual, mais longe da elite).
    const ineq = st.inequality;
    nudge(st.classIdeo[Class.Workers] as number[], fed < 0.9 ? [0.2, 0.15, 0.3, 0.4, 0.3, 0.4] : [0.5 - ineq * 0.3, 0.55 - ineq * 0.5, 0.35, 0.45, 0.35, 0.55], f * (fed < 0.9 ? 2 : 1));
    nudge(st.classIdeo[Class.Military] as number[], [0.25, 0.4, 0.15, 0.35, 0.4, 0.1], f);
    nudge(st.classIdeo[Class.Politics] as number[], st.ideology, f);
    const mean = st.ideology.map((_, a) => { let v = 0; for (let k = 0; k < 4; k++) v += ((st.classIdeo[k] as number[])[a] as number) * (CLASS_WEIGHT[k] as number); return v; });
    nudge(st.ideology, mean, f * 2);
    if (L.philosophy === Philosophy.Pragmatic) nudge(L.ideology, st.ideology, f * 3);
    // Crise econômica (tabela): tira legitimidade e riqueza.
    if (r.next() < eco.crisis * (P.period / 10)) {
      st.legitimacy -= 10;
      out.push({ kind: 'crise', nation: st.nation, year, cell, who: [this.title(st)], text: `crise ${st.economy === Economy.Planned ? 'de escassez' : 'econômica'} em ${this.title(st)}` });
    }
    // A liberdade volta devagar para o que o país pensa (a repressão não dura sem esforço).
    st.freedom = clamp(st.freedom + ((st.ideology[0] as number) - st.freedom) * 0.05);
    // O exército gasta: sem reforço, os recursos dele caem.
    st.army = clamp(st.army - 0.04);
    // O líder decide (utilidade).
    const act = this.decide(st, s);
    this.apply(st, act, year, cell, out);
    // Regras de transição e subida automática.
    if (!this.transitions(st, s, year, cell, out)) this.advance(st, s, year, cell, out);
    this.philosophers(st, year, cell, out);
    // Idade: líder e chefe morrem de velhice (chance cresce depois dos 60).
    for (const who of ['leader', 'chief'] as const) {
      const p = st[who], age = year - p.born;
      if (age > P.leaderMaxAge || (age > 60 && r.next() < ((age - 60) / 25) * (P.period / 10))) {
        const old = p.name;
        st[who] = this.makeLeader(st, year, s.pool, who === 'chief');
        if (who === 'leader') out.push({ kind: 'morte', nation: st.nation, year, cell, who: [old, st.leader.name, this.title(st)], text: `morreu ${old}, que governava ${this.title(st)}; ${this.successionText(st)} ${st.leader.name} (${PHILOSOPHIES[st.leader.philosophy]})` });
      }
    }
  }

  private successionText(st: PolityState): string {
    const s = (REGIMES[st.regime] as (typeof REGIMES)[number]).succession;
    return s === 'heir' ? 'o herdeiro é' : s === 'election' ? 'foi eleito' : s === 'council' ? 'o conselho escolheu' : 'tomou o lugar';
  }

  /** IA por utilidade: cada ação recebe uma nota pelos traços, pela filosofia e pela situação, mais ruído semeado; a maior vence. */
  decide(st: PolityState, s: NationStats): Action {
    const L = st.leader, t = L.traits, phil = L.philosophy, r = this.rng;
    const workers = st.sat[Class.Workers] as number, military = st.sat[Class.Military] as number, legit = st.legitimacy / 100;
    const liberty = L.ideology[0] as number, progress = L.ideology[3] as number, militarist = 1 - (L.ideology[5] as number);
    const crisis = 1 - legit, hungry = s.fed < 0.9 ? 1 : 0;
    const u = new Array<number>(8).fill(0);
    u[Action.TaxDown] = (1 - workers) * 0.8 + hungry * 0.4 + st.tax * 0.5 - (t[Trait.Ambition] as number) * 0.3;
    u[Action.TaxUp] = (t[Trait.Ambition] as number) * 0.5 + (1 - st.army) * 0.2 - (1 - workers) * 0.6 - hungry * 0.5 - st.tax * 0.8;
    u[Action.Reform] = progress * 0.6 + crisis * 0.3 + (phil === Philosophy.Idealist ? 0.2 : 0) - (t[Trait.Risk] as number) * 0.3;
    u[Action.Repress] = crisis * 0.5 + (t[Trait.Cruelty] as number) * 0.6 - liberty * 0.5 - (t[Trait.Honor] as number) * 0.3 + (phil === Philosophy.Machiavellian ? 0.35 : 0);
    u[Action.Open] = liberty * 0.6 + (1 - (st.sat[Class.Culture] as number)) * 0.3 - (t[Trait.Cruelty] as number) * 0.3 - (phil === Philosophy.Machiavellian ? 0.2 : 0);
    u[Action.Found] = (t[Trait.Ambition] as number) * 0.4 + (t[Trait.Nationalism] as number) * 0.2 + (s.fed > 1 ? 0.3 : -0.2) - (t[Trait.Risk] as number) * 0.2;
    u[Action.Feast] = crisis * 0.4 + (1 - workers) * 0.3 + (s.wealth > 50 ? 0.2 : -0.3) - (phil === Philosophy.Stoic ? 0.2 : 0);
    u[Action.Army] = militarist * 0.4 + (1 - military) * 0.5 + (t[Trait.Nationalism] as number) * 0.2 - st.army * 0.5 + (phil === Philosophy.Machiavellian ? 0.15 : 0);
    // O utilitarista pesa mais o ganho calculado (a satisfação total); o estoico mexe menos (quer manter); o pragmático segue a crise.
    if (phil === Philosophy.Utilitarian) { u[Action.TaxDown] = (u[Action.TaxDown] as number) + ((1 - workers) * 0.3); u[Action.Feast] = (u[Action.Feast] as number) + (crisis * 0.2); }
    if (phil === Philosophy.Stoic) for (let k = 0; k < 8; k++) u[k] = (u[k] as number) * (0.8);
    if (phil === Philosophy.Pragmatic) { u[Action.Repress] = (u[Action.Repress] as number) + (crisis * 0.2); u[Action.Open] = (u[Action.Open] as number) + ((1 - crisis) * 0.2); }
    let best = 0, bv = -Infinity;
    for (let k = 0; k < 8; k++) { const v = (u[k] as number) + (r.next() - 0.5) * P.noise * 2; if (v > bv) { bv = v; best = k; } }
    return best as Action;
  }

  private apply(st: PolityState, act: Action, year: number, cell: number, out: PolityEvent[]): void {
    switch (act) {
      case Action.TaxDown: st.tax = clamp(st.tax - 0.08); break;
      case Action.TaxUp: st.tax = clamp(st.tax + 0.08); st.army = clamp(st.army + 0.03); break;
      case Action.Reform: {
        // Troca o sistema econômico pelo que combina com a ideologia do líder e o regime.
        const lib = st.leader.ideology[0] as number, ind = st.leader.ideology[1] as number;
        const next = st.regime <= Regime.Feudal ? Economy.Feudal : st.regime <= Regime.Monarchy ? Economy.Mercantile : ind > 0.6 ? Economy.Market : ind < 0.35 ? Economy.Planned : lib > 0.5 ? Economy.Mixed : Economy.Mercantile;
        if (next !== st.economy) { st.economy = next; out.push({ kind: 'acao', nation: st.nation, year, cell, who: [st.leader.name, this.title(st)], text: `${st.leader.name} reformou a economia de ${this.title(st)}: agora ${(ECONOMIES[next] as (typeof ECONOMIES)[number]).name}` }); return; }
        break;
      }
      case Action.Repress: st.freedom = clamp(st.freedom - 0.1); st.legitimacy -= 2; for (const k of [0, 1, 2, 3]) st.sat[k] = clamp((st.sat[k] as number) - 0.03); break;
      case Action.Open: st.freedom = clamp(st.freedom + 0.1); break;
      case Action.Found: st.found = true; break;
      case Action.Feast: st.legitimacy += 3; break;
      case Action.Army: st.army = clamp(st.army + 0.1); st.tax = clamp(st.tax + 0.03); break;
    }
    if (this.rng.next() < 0.05) out.push({ kind: 'acao', nation: st.nation, year, cell, who: [st.leader.name, this.title(st)], text: `${st.leader.name} ${ACTIONS[act]} em ${this.title(st)}` });
  }

  /** Golpe, revolução, reforma e restauração pelas regras da tabela. Devolve se o regime mudou. */
  transitions(st: PolityState, s: NationStats, year: number, cell: number, out: PolityEvent[]): boolean {
    const r = this.rng, workers = st.sat[Class.Workers] as number, military = st.sat[Class.Military] as number;
    const can = (name: TransitionRule['name']): TransitionRule | null => { const t = TRANSITIONS.find((x) => x.name === name); return t && t.from.includes(st.regime) ? t : null; };
    const pick = (t: TransitionRule): Regime => {
      let sum = 0;
      for (const o of t.outcomes) sum += weightFor(st, o.to, o.weight);
      let x = r.next() * sum;
      for (const o of t.outcomes) { x -= weightFor(st, o.to, o.weight); if (x <= 0) return o.to; }
      return (t.outcomes[t.outcomes.length - 1] as { to: Regime }).to;
    };
    let t = can('golpe');
    if (t && military < P.coupMilitary && st.legitimacy < P.coupLegit && st.polarization > P.coupPolar && r.next() < P.coupChance * (1 - (st.chief.traits[Trait.Honor] as number) * 0.5)) {
      const chief = st.chief.name, old = st.leader.name;
      st.leader = st.chief; st.chief = this.makeLeader(st, year, s.pool, true);
      this.change(st, Regime.Dictatorship, year, cell, 'golpe', `golpe militar: o chefe do exército ${chief} derrubou ${old} e tomou ${st.base}`, out, [chief, old], false);
      st.army = clamp(st.army + 0.2); st.freedom = clamp(st.freedom - 0.2);
      return true;
    }
    t = can('revolucao');
    if (t && workers < P.revoWorkers && st.legitimacy < P.revoLegit && st.inequality > P.revoInequality && r.next() < P.revoChance * (st.hunger > 1 ? 2 : 1)) {
      const to = pick(t), old = st.leader.name;
      const moderate = to === Regime.Republic || to === Regime.Monarchy;
      st.leader = this.makeLeader(st, year, s.pool);
      if (to === Regime.Republic) st.leader.ideology[0] = clamp(0.65 + this.rng.next() * 0.2);
      this.change(st, to, year, cell, 'revolucao', `revolução em ${st.base}: caiu ${old}; a facção ${moderate ? 'moderada' : 'radical'} venceu e ${st.leader.name} governa a ${this.title({ ...st, regime: to })}`, out, [old, st.leader.name], false);
      st.tax = clamp(st.tax - 0.15); st.freedom = clamp(st.freedom + (to === Regime.Republic ? 0.25 : -0.1));
      return true;
    }
    t = can('reforma');
    if (t && st.prosperYears >= P.reformYears && st.polarization < P.reformPolar && (st.ideology[0] as number) > 0.4) {
      const to = pick(t);
      this.change(st, to, year, cell, 'reforma', `reforma pacífica: ${st.base} virou ${this.title({ ...st, regime: to })} sem sangue`, out);
      st.prosperYears = 0;
      return true;
    }
    t = can('restauracao');
    if (t && st.legitimacy < 25 && (st.ideology[3] as number) < 0.35 && r.next() < 0.08) {
      this.change(st, Regime.Monarchy, year, cell, 'restauracao', `restauração: a monarquia volta a ${st.base}`, out);
      return true;
    }
    return false;
  }

  /** Sobe de estágio pelos requisitos (gente, aldeias, riqueza, anos e legitimidade). */
  private advance(st: PolityState, s: NationStats, year: number, cell: number, out: PolityEvent[]): void {
    const info = REGIMES[st.regime] as (typeof REGIMES)[number];
    if (info.next === null) return;
    if (s.pop >= info.needPop && s.villages >= info.needVillages && s.wealth >= info.needWealth && year - st.since >= info.needYears && st.legitimacy >= info.needLegit) {
      this.change(st, info.next, year, cell, 'regime', `${st.base} cresceu: agora é ${this.title({ ...st, regime: info.next })}`, out);
    }
  }

  /** "Ora, temos um Sócrates aqui" (`docs/07-cronica-nomes.md`): um questionador é executado; dois discípulos escrevem os livros-base. */
  private philosophers(st: PolityState, year: number, cell: number, out: PolityEvent[]): void {
    if (st.philosophy || st.regime < Regime.Kingdom || (st.sat[Class.Culture] as number) < 0.45 || this.rng.next() > P.socratesChance * P.period) return;
    const pool = new Map(st.names), a = this.names.person(st.tradition, pool), b = this.names.person(st.tradition, pool), c = this.names.person(st.tradition, pool);
    st.philosophy = true;
    const first = !this.socrates;
    this.socrates = true;
    nudge(st.classIdeo[Class.Culture] as number[], [0.7, 0.6, 0.6, 1, 0.8, 0.6], 0.15);
    out.push({ kind: 'socrates', nation: st.nation, year, cell, who: [a, b, c, this.title(st)], text: `${first ? '"Ora, temos um Sócrates aqui": ' : ''}${a} fazia perguntas demais e foi executado em ${this.title(st)}; os discípulos ${b} e ${c} escreveram os livros que fundaram a filosofia desse povo` });
  }

  private change(st: PolityState, to: Regime, year: number, cell: number, kind: PolityEventKind, text: string, out: PolityEvent[], who: string[] = [], newEconomy = true): void {
    st.regime = to; st.since = year;
    if (newEconomy) st.economy = to <= Regime.Chiefdom ? Economy.Traditional : to <= Regime.Kingdom ? Economy.Feudal : to === Regime.Monarchy ? Economy.Mercantile : to === Regime.OneParty ? Economy.Planned : to === Regime.Republic ? Economy.Market : to === Regime.Constitutional ? Economy.Mixed : st.economy;
    else if (to === Regime.OneParty) st.economy = Economy.Planned;
    st.legitimacy = Math.max(st.legitimacy, kind === 'golpe' ? 35 : 50);
    out.push({ kind, nation: st.nation, year, cell, who: [...who, this.title(st)], text });
  }

  /** Líder ou chefe sorteado: o nome da tradição, a filosofia, os traços (um pouco dos genes de capacidade do povo; nada da cor). */
  makeLeader(st: PolityState, year: number, pool: GenePool, chief = false): Leader {
    const r = this.rng, person = draw(pool, r), g = GENETICS.leaderGenes;
    const traits = Array.from({ length: 6 }, () => r.next());
    // Competência: liderança e intelecto; ambição: liderança; o chefe do exército: guerra e força. A cor (pool[SkinA/B]) não entra.
    const lead = person.capability[2], intel = person.capability[3], war = person.capability[1], str = person.capability[0];
    traits[Trait.Competence] = clamp((traits[Trait.Competence] as number) * (1 - g) + (chief ? (war + str) / 2 : (lead + intel) / 2) * g);
    traits[Trait.Ambition] = clamp((traits[Trait.Ambition] as number) * (1 - g) + lead * g);
    const ideology = st.ideology.map((v) => clamp(v + (r.next() - 0.5) * 0.4));
    if (chief) { ideology[5] = clamp((ideology[5] as number) - 0.2); ideology[2] = clamp((ideology[2] as number) - 0.15); }
    return { name: this.names.person(st.tradition, st.names), born: year - P.leaderAge + r.int(-8, 8), philosophy: r.int(0, PHILOSOPHIES.length - 1) as Philosophy, traits, ideology, female: person.female };
  }
}

function weightFor(st: PolityState, to: Regime, w: number): number {
  // Ideologia muda o desfecho: liberdade favorece república; autoridade favorece ditadura e partido único; tradição, a monarquia.
  const lib = st.ideology[0] as number, col = 1 - (st.ideology[1] as number), trad = 1 - (st.ideology[3] as number);
  return w * (to === Regime.Republic || to === Regime.Constitutional ? 0.5 + lib : to === Regime.OneParty ? 0.5 + col * (1 - lib) : to === Regime.Dictatorship ? 0.5 + (1 - lib) : 0.5 + trad);
}

function dist(a: readonly number[], b: readonly number[]): number {
  let s = 0;
  for (let k = 0; k < a.length; k++) s += Math.abs((a[k] as number) - (b[k] as number));
  return s / a.length;
}

function nudge(a: number[], to: readonly number[], f: number): void {
  for (let k = 0; k < a.length; k++) a[k] = clamp((a[k] as number) + ((to[k] as number) - (a[k] as number)) * f);
}

function clamp(v: number, lo = 0, hi = 1): number {
  return v < lo ? lo : v > hi ? hi : v;
}
