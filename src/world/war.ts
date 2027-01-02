/**
 * Guerra (M6, `docs/M6-especificacao.md`): tensão entre países vizinhos, declaração, exércitos como peças (posição, soldados, moral,
 * suprimento, general, doutrina), marcha, batalha pela força relativa, cerco e conquista, trincheiras na frente parada, crateras de
 * artilharia, moral nacional e paz. Os soldados saem da gente dos povos e voltam na paz; os mortos não voltam. Simulação pura.
 */
import type { Rng } from '../core/rng';
import { Doctrine, DOCTRINES, WAR as W } from '../data/war';
import { ECONOMIES } from '../data/politics';
import { depositType } from './resources';
import { Biome as B } from './biomes';
import { BLOCK, type Ecology } from './ecology';
import type { Nation, Settlement } from './people';
import type { Polity } from './polity';
import { Era, TECH as T } from '../data/tech';
import type { Tech } from './tech';
import type { WorldState } from './state';
import { computeHydro, neighborTable, RIVER_FLOW } from '../pixel/rivers';

export interface Army {
  id: number;
  nation: number;
  war: number;
  cell: number;
  soldiers: number;
  morale: number;
  supply: number;
  general: string;
  doctrine: Doctrine;
  /** Anos parado em frente ao mesmo inimigo; trincheira em que está (-1 nenhuma). */
  still: number;
  trench: number;
  /** Lutou neste ano (a tela mostra os tiros); recuando. */
  fighting: boolean;
  retreat: boolean;
  /** Anos cercando o mesmo povo e qual. */
  siege: number;
  target: number;
}

export interface War {
  id: number;
  a: number;
  b: number;
  since: number;
  morale: [number, number];
  dead: [number, number];
  /** Povos tomados por cada lado. */
  taken: [number, number];
}

/** Trincheira: célula do meio, a do inimigo (a vala corre de lado para ele), o ano em que foi cavada e o último ano de uso. */
export interface Trench { id: number; nation: number; cell: number; foe: number; born: number; last: number }

export type WarEventKind = 'guerra' | 'batalha' | 'conquista' | 'trincheira' | 'paz' | 'bombardeio' | 'dissuasao';
export interface WarEvent { kind: WarEventKind; year: number; cell: number; who: string[]; text: string }

/** O que a guerra precisa dos povos (sem importar a classe toda). */
export interface WarHost {
  world: WorldState;
  eco: Ecology;
  polity: Polity;
  settlements: Settlement[];
  nations: Nation[];
  nationMax: number;
  /** Épocas militares dos países (M7). */
  tech: Tech;
  /** Trilhas de comércio entre aldeias (ids), para a importação de recursos. */
  routes?: readonly { a: number; b: number }[];
}

/** Tira do mapa as chaves de par `"a-b"` em que um dos dois países não está em `alive`. Lógica pura. */
export function pruneDeadPairs(map: Map<string, number>, alive: ReadonlySet<number>): void {
  for (const key of [...map.keys()]) {
    const dash = key.indexOf('-');
    if (!alive.has(Number(key.slice(0, dash))) || !alive.has(Number(key.slice(dash + 1)))) map.delete(key);
  }
}

export class Wars {
  wars: War[] = [];
  armies: Army[] = [];
  trenches: Trench[] = [];
  /** Crateras de artilharia pedidas neste ano (células); o núcleo as põe no chão como marcas. */
  craters: number[] = [];
  /** Bombas que caíram neste ano (células), com as crateras grandes delas em `bigCraters`; o núcleo põe fogo e a tela, a explosão. */
  bombs: number[] = [];
  bigCraters: number[] = [];
  events: WarEvent[] = [];
  private tension = new Map<string, number>();
  private peaceUntil = new Map<string, number>();
  private nextId = 1;
  /** Rios e lagos (o mesmo cálculo do desenho), refeitos no máximo a cada `wetYears` anos, só quando alguém vai cavar. */
  private wet: Uint8Array | null = null;
  private wetYear = -Infinity;
  private year = 0;

  constructor(private rng: Rng) {}

  /** Comida que a guerra tira dos povos do país (mobilização). */
  foodMul(nation: number): number {
    return this.wars.some((w) => w.a === nation || w.b === nation) ? 1 - W.warFood : 1;
  }

  atWar(nation: number): boolean { return this.wars.some((w) => w.a === nation || w.b === nation); }

  /** Os povos andaram com as placas: exércitos e trincheiras vão junto (quem perdeu a crosta some). */
  remap(moved: ReadonlyMap<number, number>): void {
    this.armies = this.armies.filter((a) => { const to = moved.get(a.cell); if (to === undefined) return false; a.cell = to; return true; });
    this.trenches = this.trenches.filter((t) => { const to = moved.get(t.cell); if (to === undefined) return false; t.cell = to; t.foe = moved.get(t.foe) ?? to; return true; });
  }

  cells(): number[] { return [...this.armies.map((a) => a.cell), ...this.trenches.flatMap((t) => [t.cell, t.foe])]; }

  step(year: number, h: WarHost): void {
    this.year = year;
    this.craters.length = 0;
    this.bombs.length = 0;
    this.bigCraters.length = 0;
    const byNation = new Map<number, Nation>();
    for (const n of h.nations) byNation.set(n.id, n);
    // País que acabou sai das guerras.
    this.wars = this.wars.filter((w) => byNation.has(w.a) && byNation.has(w.b));
    this.armies = this.armies.filter((a) => a.soldiers >= 1 && this.wars.some((w) => w.id === a.war) && byNation.has(a.nation));
    const capitals = new Map<number, Settlement>();
    const byId = new Map<number, Settlement>();
    for (const s of h.settlements) byId.set(s.id, s);
    for (const n of h.nations) { const c = byId.get(n.capital); if (c) capitals.set(n.id, c); }
    // Pares de países que já acabaram saem dos mapas (os números de país não voltam): teto da tarefa 0.2, sem mudar o jogo.
    const alive = new Set(h.nations.map((n) => n.id));
    pruneDeadPairs(this.tension, alive);
    pruneDeadPairs(this.peaceUntil, alive);
    this.tensions(year, h, capitals);
    for (const w of this.wars) this.fight(w, year, h, capitals);
    this.peace(year, h);
    // Reconstrução: crescimento extra (pela riqueza da economia do país) enquanto há comida.
    for (const s of h.settlements) if ((s.rebuild ?? -1) > year && s.fed >= 1) {
      const st = h.polity.states.get(s.nation), wealth = st ? (ECONOMIES[st.economy] as (typeof ECONOMIES)[number]).wealth : 0.6;
      s.pop *= 1 + T.rebuildRate * wealth;
    }
    // Trincheira velha some (o mato já tomou tudo).
    this.trenches = this.trenches.filter((t) => year - t.last < W.trenchGone);
  }

  /** Tensão entre capitais vizinhas; passou do limite com líder ambicioso, guerra. */
  private tensions(year: number, h: WarHost, capitals: Map<number, Settlement>): void {
    const list = [...capitals.entries()], reach = cosOf(h, W.warReach);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const [na, ca] = list[i] as [number, Settlement], [nb, cb] = list[j] as [number, Settlement];
      if (dot(h.world, ca.cell, cb.cell) < reach) continue;
      const key = na < nb ? `${na}-${nb}` : `${nb}-${na}`;
      const sa = h.polity.states.get(na), sb = h.polity.states.get(nb);
      if (!sa || !sb) continue;
      const hawk = (s: typeof sa): number => (s.leader.traits[3] as number) * 0.5 + (1 - (s.leader.ideology[5] as number)) * 0.5;
      let ideo = 0;
      for (let k = 0; k < 6; k++) ideo += Math.abs((sa.ideology[k] as number) - (sb.ideology[k] as number));
      const t = Math.max(0, (this.tension.get(key) ?? 0) + W.tensionRise * (hawk(sa) + hawk(sb) + ideo / 3) - W.tensionDecay);
      this.tension.set(key, t);
      if (t < W.declareAt || (this.peaceUntil.get(key) ?? -1) > year || this.atWar(na) || this.atWar(nb)) continue;
      // Dissuasão (M7): dois países atômicos não entram em guerra; a tensão volta a zero e a Crônica conta que a guerra quase veio.
      if (h.tech.era(na) >= Era.Atomic && h.tech.era(nb) >= Era.Atomic) {
        this.tension.set(key, 0);
        this.peaceUntil.set(key, year + W.cooldown);
        const cap = capitals.get(na);
        this.events.push({ kind: 'dissuasao', year, cell: cap?.cell ?? -1, who: [h.polity.title(sa), h.polity.title(sb)], text: `${h.polity.title(sa)} e ${h.polity.title(sb)} chegaram à beira da guerra, mas as armas atômicas dos dois seguraram` });
        continue;
      }
      // Quem declara é o mais ambicioso; precisa de ambição de verdade.
      const [att, def] = (sa.leader.traits[1] as number) >= (sb.leader.traits[1] as number) ? [na, nb] : [nb, na];
      const amb = h.polity.states.get(att)?.leader.traits[1] as number;
      if (amb < 0.4 || this.rng.next() > 0.3) continue;
      this.declare(att, def, year, h, capitals);
      this.tension.set(key, 0);
    }
  }

  private declare(a: number, b: number, year: number, h: WarHost, capitals: Map<number, Settlement>): void {
    const w: War = { id: this.nextId++, a, b, since: year, morale: [1, 1], dead: [0, 0], taken: [0, 0] };
    this.wars.push(w);
    for (const n of [a, b]) this.raise(w, n, h, capitals);
    const ta = h.polity.states.get(a), tb = h.polity.states.get(b);
    const name = (n: number): string => { const st = h.polity.states.get(n); return st ? h.polity.title(st) : '?'; };
    const cap = capitals.get(a);
    this.events.push({ kind: 'guerra', year, cell: cap?.cell ?? -1, who: [name(a), name(b), ta?.leader.name ?? '', tb?.leader.name ?? ''], text: `${name(a)} declarou guerra a ${name(b)}` });
  }

  /** Forma um exército na capital com a fração mobilizada da gente do país (sai dos povos). */
  private raise(w: War, nation: number, h: WarHost, capitals: Map<number, Settlement>): void {
    const cap = capitals.get(nation), st = h.polity.states.get(nation);
    if (!cap || !st) return;
    const mine = h.settlements.filter((s) => s.nation === nation);
    let soldiers = 0;
    for (const s of mine) { const go = s.pop * W.mobilize; s.pop -= go; soldiers += go; }
    if (soldiers < 5) return;
    this.armies.push({
      id: this.nextId++, nation, war: w.id, cell: cap.cell, soldiers, morale: (DOCTRINES[this.doctrine(cap, st, mine.length, h)] as (typeof DOCTRINES)[number]).morale,
      supply: 1, general: st.chief.name, doctrine: this.doctrine(cap, st, mine.length, h), still: 0, trench: -1, fighting: false, retreat: false, siege: 0, target: -1,
    });
  }

  /** Doutrina pelo terreno de casa e pela cultura (não pertence ao país: muda com ele). */
  doctrine(cap: Settlement, st: { ideology: number[]; leader: { traits: number[] } }, villages: number, h: WarHost): Doctrine {
    const t = terrain(h.world, cap.cell), militarist = 1 - (st.ideology[5] as number), honor = st.leader.traits[4] as number;
    if (militarist > 0.75 && honor > 0.6) return Doctrine.AllCost;
    // Com tanques, a planície e a indústria dão a batalha profunda (M7).
    if (cap.nation && h.tech.era(cap.nation) >= Era.Mechanized && t === 'open' && militarist > 0.4) return Doctrine.Deep;
    if (t === 'forest') return Doctrine.Ambush;
    if (t === 'mountain') return Doctrine.Mountain;
    if (villages >= 8 && militarist < 0.5) return Doctrine.Scorched;
    return Doctrine.Mass;
  }

  private fight(w: War, year: number, h: WarHost, capitals: Map<number, Settlement>): void {
    const sides: [number, number] = [w.a, w.b];
    const contact = cosOf(h, W.contact), siege = cosOf(h, W.siegeReach), engage = cosOf(h, W.engage);
    for (const a of this.armies) { a.fighting = false; }
    for (const a of this.armies.filter((x) => x.war === w.id)) {
      const side: 0 | 1 = a.nation === w.a ? 0 : 1, foe = sides[1 - side] as number;
      // Suprimento: perto de casa é cheio; longe, cai.
      let home = -1;
      for (const s of h.settlements) if (s.nation === a.nation) home = Math.max(home, dot(h.world, a.cell, s.cell));
      const dist = home <= -1 ? W.supplyReach : angleBlocks(h, home);
      a.supply = Math.max(0.25, 1 - dist / W.supplyReach);
      // Inimigo por perto: batalha.
      const enemy = this.armies.filter((e) => e.war === w.id && e.nation === foe).sort((x, y) => dot(h.world, a.cell, y.cell) - dot(h.world, a.cell, x.cell))[0];
      if (enemy && dot(h.world, a.cell, enemy.cell) >= contact) {
        if (a.id < enemy.id) this.battle(w, a, enemy, year, h);
        continue;
      }
      a.still = 0;
      if (a.trench >= 0) a.trench = -1;
      if (a.retreat) {
        const cap = capitals.get(a.nation);
        if (cap) a.cell = this.walk(h, a.cell, cap.cell);
        a.morale = Math.min(1, a.morale + 0.15);
        if (a.morale > 0.6) a.retreat = false;
        continue;
      }
      // Exército inimigo por perto: vai ao encontro dele (as batalhas acontecem no caminho, não só no cerco).
      if (enemy && dot(h.world, a.cell, enemy.cell) >= engage) { a.cell = this.walk(h, a.cell, enemy.cell); a.target = -1; a.siege = 0; continue; }
      // Alvo: o povo inimigo mais perto; se falta ao país um recurso para a próxima época, o povo inimigo que tem ele vale mais (M7).
      const ts = h.tech.states.get(a.nation), want = ts ? h.tech.missing(ts, ts.era + 1) : 0;
      let target: Settlement | null = null, best = -2, bestScore = -2;
      for (const s of h.settlements) if (s.nation === foe) {
        const d = dot(h.world, a.cell, s.cell), score = d + (want && this.hasNear(h, s.cell, want) ? 0.02 : 0);
        if (score > bestScore) { bestScore = score; best = d; target = s; }
      }
      if (!target) continue;
      if (best >= siege) {
        // Cerco: a gente do povo morre e passa fome; sem exército inimigo por perto, cai.
        a.siege = a.target === target.id ? a.siege + 1 : 1;
        a.target = target.id;
        const dead = target.pop * W.siegeLoss;
        target.pop -= dead; w.dead[other(side)] += dead;
        if (a.siege >= W.siegeYears || target.pop < a.soldiers * 0.3) this.conquer(w, a, target, side, year, h);
      } else {
        a.cell = this.walk(h, a.cell, target.cell);
        a.target = -1; a.siege = 0;
      }
    }
    // Bombardeio (M7): o país aéreo bombardeia um povo inimigo perto do exército dele; mata gente e deixa crateras grandes.
    for (const side of [0, 1] as const) {
      const n = sides[side], foe = sides[other(side)] as number;
      if (h.tech.era(n) < Era.Air || this.rng.next() > T.bombChance) continue;
      const army = this.armies.find((x) => x.war === w.id && x.nation === n);
      let tgt: Settlement | null = null, bd = -2;
      for (const s of h.settlements) if (s.nation === foe) { const d = army ? dot(h.world, army.cell, s.cell) : this.rng.next(); if (d > bd) { bd = d; tgt = s; } }
      if (!tgt) continue;
      const dead = tgt.pop * T.bombKill;
      tgt.pop -= dead; w.dead[other(side)] += dead;
      this.bombs.push(tgt.cell);
      for (let k = 0; k < T.bombCraters; k++) this.bigCraters.push(this.scatter(h, tgt.cell, 3));
      const name = (x: number): string => { const st = h.polity.states.get(x); return st ? h.polity.title(st) : '?'; };
      this.events.push({ kind: 'bombardeio', year, cell: tgt.cell, who: [name(n), tgt.name], text: `aviões de ${name(n)} bombardearam ${tgt.name}: ${Math.round(dead)} mortos` });
    }
    // Moral nacional: cai com os mortos (pela gente do país) e os povos perdidos; volta devagar.
    for (const side of [0, 1] as const) {
      const n = sides[side], pop = h.settlements.reduce((t, s) => t + (s.nation === n ? s.pop : 0), 0) + this.armies.reduce((t, a) => t + (a.nation === n ? a.soldiers : 0), 0);
      w.morale[side] = Math.max(0, Math.min(1, w.morale[side] + 0.03 - (w.dead[side] / Math.max(50, pop)) * 0.5 - w.taken[other(side)] * 0.002));
      // Sem exército e com gente: forma outro (a cada 8 anos).
      if (!this.armies.some((a) => a.war === w.id && a.nation === n) && (year - w.since) % 8 === 0) this.raise(w, n, h, capitals);
    }
  }

  private battle(w: War, a: Army, b: Army, year: number, h: WarHost): void {
    const cell = a.cell, t = terrain(h.world, b.cell);
    const power = (x: Army, defending: boolean): number => {
      const d = DOCTRINES[x.doctrine] as (typeof DOCTRINES)[number], st = h.polity.states.get(x.nation);
      const ground = t === 'forest' ? d.forest : t === 'mountain' ? d.mountain : d.open;
      // Tanques (M7): força extra, maior no aberto; contra eles, a trincheira protege bem menos.
      const tanks = h.tech.era(x.nation) >= Era.Mechanized, foeTanks = h.tech.era(x === a ? b.nation : a.nation) >= Era.Mechanized;
      const trench = x.trench >= 0 ? (foeTanks ? 1 + (W.trenchDefense - 1) * T.tankVsTrench : W.trenchDefense) : 1;
      const armor = tanks ? 1 + T.tankPower * (t === 'open' ? 1 : 0.4) : 1;
      return x.soldiers * x.morale * x.supply * ground * (defending ? d.defend : 1) * trench * armor * (0.75 + ((st?.chief.traits[5] as number) ?? 0.5) * 0.5);
    };
    const era = Math.max(h.tech.era(a.nation), h.tech.era(b.nation));
    // Quem está parado na trincheira defende; quem chegou ataca.
    const pa = power(a, a.still > 0), pb = power(b, b.still > 0);
    // Frente entrincheirada dos dois lados: guerra parada, de desgaste (perdas por ano menores, dura mais).
    const static_ = a.trench >= 0 && b.trench >= 0 ? W.trenchLoss : 1;
    const base = W.battleLoss * static_ * (era >= Era.Gunpowder ? T.gunpowder : 1) * Math.min(a.soldiers, b.soldiers) * (0.8 + this.rng.next() * 0.4);
    const la = base * (pb / (pa + pb)) * 2 * (DOCTRINES[a.doctrine] as (typeof DOCTRINES)[number]).losses, lb = base * (pa / (pa + pb)) * 2 * (DOCTRINES[b.doctrine] as (typeof DOCTRINES)[number]).losses;
    const da = Math.min(a.soldiers, la), db = Math.min(b.soldiers, lb);
    a.soldiers -= da; b.soldiers -= db;
    const sa: 0 | 1 = a.nation === w.a ? 0 : 1;
    w.dead[sa] += da; w.dead[other(sa)] += db;
    a.morale = Math.max(0, a.morale - (da / Math.max(1, a.soldiers + da)) * W.moraleHit + 0.02);
    b.morale = Math.max(0, b.morale - (db / Math.max(1, b.soldiers + db)) * W.moraleHit + 0.02);
    a.fighting = b.fighting = true;
    for (const x of [a, b]) if (x.morale < W.retreatMorale) { x.retreat = true; x.still = 0; x.trench = -1; }
    // Frente parada: os dois cavam trincheira (da época industrial em diante, M7).
    if (!a.retreat && !b.retreat) {
      a.still++; b.still++;
      if (era >= Era.Industrial && Math.min(a.still, b.still) >= W.trenchYears) {
        for (const x of [a, b]) if (x.trench < 0) {
          const near = this.trenches.find((tr) => tr.nation === x.nation && dot(h.world, tr.cell, x.cell) > Math.cos(h.world.grid.cellAngle * 3));
          if (near) { x.trench = near.id; x.cell = near.cell; near.last = year; continue; }
          // A vala sai um pouco à frente, para o inimigo, e fora das aldeias (não se cava no terreiro).
          const foe = (x === a ? b : a).cell;
          const spot = this.dig(h, x.cell, foe);
          if (spot < 0) continue;
          x.cell = spot;
          const tr: Trench = { id: this.nextId++, nation: x.nation, cell: x.cell, foe, born: year, last: year };
          this.trenches.push(tr);
          x.trench = tr.id;
          const st = h.polity.states.get(x.nation);
          this.events.push({ kind: 'trincheira', year, cell: x.cell, who: [x.general, st ? h.polity.title(st) : ''], text: `a frente parou: o exército de ${x.general} cavou trincheira` });
        }
      }
      for (const x of [a, b]) if (x.trench >= 0) { const tr = this.trenches.find((t) => t.id === x.trench); if (tr) tr.last = year; }
      // Artilharia: crateras pequenas entre as linhas (ficam no chão).
      // Artilharia: crateras em volta das linhas, nunca dentro de uma vala (no vídeo elas ficam do lado).
      if (era >= Era.Industrial) for (let k = 0; k < W.craters; k++) {
        for (let tries = 0; tries < 6; tries++) {
          const c = this.scatter(h, this.rng.next() < 0.5 ? a.cell : b.cell, 4);
          if (this.trenches.some((t) => this.footprint(h, t, 0.6).includes(c))) continue;
          this.craters.push(c);
          break;
        }
      }
    }
    if (this.rng.next() < 0.08) {
      const na = h.polity.states.get(a.nation), nb = h.polity.states.get(b.nation);
      this.events.push({ kind: 'batalha', year, cell, who: [a.general, b.general], text: `batalha entre ${na ? h.polity.title(na) : '?'} (${a.general}) e ${nb ? h.polity.title(nb) : '?'} (${b.general}): ${Math.round(da + db)} mortos` });
    }
  }

  /** O povo cercado cai: muda de país (se o vencedor já está grande demais, o povo fica livre). */
  private conquer(w: War, a: Army, s: Settlement, side: 0 | 1, year: number, h: WarHost): void {
    const loser = s.nation, count = h.settlements.filter((x) => x.nation === a.nation).length;
    // O teto de aldeias do país (M4) vale para fundar; tomar na guerra pode passar dele até `conquestMax`.
    const name = (n: number): string => { const st = h.polity.states.get(n); return st ? h.polity.title(st) : '?'; };
    const was = name(loser);
    const capital = h.nations.find((n) => n.capital === s.id);
    s.nation = count < h.nationMax * W.conquestMax ? a.nation : 0;
    // A capital tomada: o país perdedor passa a capital adiante (os povos do M4 fazem isso) e perde moral.
    if (capital) w.morale[other(side)] = Math.max(0, w.morale[other(side)] - 0.3);
    w.taken[side]++;
    a.siege = 0; a.target = -1;
    this.events.push({ kind: 'conquista', year, cell: s.cell, who: [s.name, was, name(a.nation), a.general], text: s.nation ? `${a.general} tomou ${s.name} de ${was} para ${name(a.nation)}` : `${s.name} se livrou de ${was} na guerra` });
  }

  /** Paz: moral baixa ou guerra longa. Soldados vivos voltam para casa; o perdedor perde legitimidade. */
  private peace(year: number, h: WarHost): void {
    this.wars = this.wars.filter((w) => {
      const tired = year - w.since >= W.maxYears, lost = w.morale[0] < W.peaceMorale ? 0 : w.morale[1] < W.peaceMorale ? 1 : -1;
      if (lost < 0 && !tired) return true;
      const sides = [w.a, w.b];
      for (const a of this.armies.filter((x) => x.war === w.id)) {
        let best: Settlement | null = null, bd = -2;
        for (const s of h.settlements) if (s.nation === a.nation) { const d = dot(h.world, a.cell, s.cell); if (d > bd) { bd = d; best = s; } }
        if (best) best.pop += a.soldiers;
      }
      this.armies = this.armies.filter((a) => a.war !== w.id);
      // Reconstrução (M7): os povos dos dois lados crescem mais rápido por uns anos.
      for (const s of h.settlements) if (s.nation === w.a || s.nation === w.b) s.rebuild = year + T.rebuildYears;
      const loser = lost >= 0 ? lost : w.taken[0] === w.taken[1] ? -1 : w.taken[0] < w.taken[1] ? 0 : 1;
      const name = (n: number): string => { const st = h.polity.states.get(n); return st ? h.polity.title(st) : '?'; };
      if (loser >= 0) {
        const L = h.polity.states.get(sides[loser] as number), V = h.polity.states.get(sides[1 - loser] as number);
        if (L) L.legitimacy = Math.max(0, L.legitimacy - W.loserLegit);
        if (V) V.legitimacy = Math.min(100, V.legitimacy + W.winnerLegit);
      }
      const key = w.a < w.b ? `${w.a}-${w.b}` : `${w.b}-${w.a}`;
      this.peaceUntil.set(key, year + W.cooldown);
      const dead = Math.round(w.dead[0] + w.dead[1]);
      const cap = h.nations.find((n) => n.id === w.a)?.capital, capCell = h.settlements.find((s) => s.id === cap)?.cell ?? -1;
      this.events.push({ kind: 'paz', year, cell: capCell, who: [name(w.a), name(w.b)], text: loser >= 0 ? `paz: ${name(sides[loser] as number)} pediu paz a ${name(sides[1 - loser] as number)} depois de ${year - w.since} anos e ${dead} mortos` : `paz sem vencedor entre ${name(w.a)} e ${name(w.b)} depois de ${year - w.since} anos e ${dead} mortos` });
      return false;
    });
  }

  /** Anda até `W.march` passos de célula na direção do alvo (pela grade, sem entrar no mar). */
  private walk(h: WarHost, from: number, to: number): number {
    const g = h.world.grid;
    let c = from;
    for (let k = 0; k < W.march; k++) {
      let best = c, bd = dot(h.world, c, to);
      for (let d = 0; d < 4; d++) { const nb = g.neighbors[c * 4 + d] as number; if (h.world.isWater(nb)) continue; const v = dot(h.world, nb, to); if (v > bd) { bd = v; best = nb; } }
      if (best === c) break;
      c = best;
    }
    return c;
  }

  /**
   * Onde cavar: o lugar livre mais perto do exército, para trás (até 3 passos) ou para o inimigo (até 2); sem lugar livre, -1
   * (não cava). Livre: longe das aldeias e sem água no oval da vala.
   */
  private dig(h: WarHost, from: number, foe: number): number {
    const g = h.world.grid, clear = Math.cos(g.cellAngle * W.trenchClear), wet = this.wetCells(h);
    const free = (c: number): boolean => !h.settlements.some((s) => dot(h.world, s.cell, c) > clear) && !this.footprint(h, { id: 0, nation: 0, cell: c, foe, born: 0, last: 0 }, 0.5, true, wet).length;
    const line = (sign: number, steps: number): number[] => {
      const out: number[] = [];
      let c = from;
      for (let k = 0; k < steps; k++) {
        let best = c, bd = sign * dot(h.world, c, foe);
        for (let d = 0; d < 4; d++) { const nb = g.neighbors[c * 4 + d] as number; if (h.world.isWater(nb)) continue; const v = sign * dot(h.world, nb, foe); if (v > bd) { bd = v; best = nb; } }
        if (best === c || best === foe) break;
        c = best; out.push(c);
      }
      return out;
    };
    // Entre as linhas fica a terra de ninguém: a vala não chega a menos de `noMansLand` células do inimigo; de preferência, para trás.
    const gap = Math.cos(g.cellAngle * W.noMansLand), ok = (c: number): boolean => dot(h.world, c, foe) < gap && free(c);
    const back = line(-1, 3), ahead = line(1, 2);
    if (ok(from)) return from;
    for (const c of [...back, ...ahead]) if (ok(c)) return c;
    return -1;
  }

  /**
   * As células da terra revirada da trincheira: um oval comprido de lado para o inimigo (meio eixo `trenchLong` ao longo da vala,
   * `trenchShort` na direção do inimigo, em células), como o desenho.
   */
  footprint(h: WarHost, t: Trench, grow = 0, water = false, wet: Uint8Array | null = null): number[] {
    const g = h.world.grid, p = g.positions, ca = g.cellAngle, out: number[] = [];
    const cx = p[t.cell * 3] as number, cy = p[t.cell * 3 + 1] as number, cz = p[t.cell * 3 + 2] as number;
    // Direção do inimigo no plano tangente.
    let fx = (p[t.foe * 3] as number) - cx, fy = (p[t.foe * 3 + 1] as number) - cy, fz = (p[t.foe * 3 + 2] as number) - cz;
    const k = fx * cx + fy * cy + fz * cz;
    fx -= k * cx; fy -= k * cy; fz -= k * cz;
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
    const seen = new Set<number>([t.cell]), queue = [t.cell];
    while (queue.length) {
      const c = queue.pop() as number;
      const dx = (p[c * 3] as number) - cx, dy = (p[c * 3 + 1] as number) - cy, dz = (p[c * 3 + 2] as number) - cz;
      const across = (dx * fx + dy * fy + dz * fz) / ca, along = Math.sqrt(Math.max(0, (dx * dx + dy * dy + dz * dz) / (ca * ca) - across * across));
      if ((along / (W.trenchLong + grow)) ** 2 + (across / (W.trenchShort + grow)) ** 2 > 1) continue;
      // `water`: só as células de água (para ver se o lugar serve).
      if ((h.world.isWater(c) || (wet !== null && wet[c] === 1)) === water) out.push(c);
      for (let d = 0; d < 4; d++) { const nb = g.neighbors[c * 4 + d] as number; if (!seen.has(nb)) { seen.add(nb); queue.push(nb); } }
    }
    return out;
  }

  /** Células com rio ou lago (1), pelo cálculo de rios do desenho (`src/pixel/rivers.ts`, lógica pura). */
  private wetCells(h: WarHost): Uint8Array {
    if (this.wet && this.year - this.wetYear < W.wetYears && this.wet.length === h.world.cellCount) return this.wet;
    const w = h.world, n = w.params.n, count = w.cellCount;
    const height = new Int16Array(count), rgba = new Uint8Array(count * 4);
    for (let c = 0; c < count; c++) { height[c] = Math.max(-32000, Math.min(32000, Math.round(w.heightAboveSea(c)))); rgba[c * 4 + 3] = (w.biome[c] as number) & 15; }
    const hy = computeHydro(n, height, rgba, w.ice, neighborTable(n));
    const wet = new Uint8Array(count);
    for (let c = 0; c < count; c++) if ((hy.flow[c] as number) >= RIVER_FLOW || hy.lake[c]) wet[c] = 1;
    this.wet = wet; this.wetYear = this.year;
    return wet;
  }

  /** Há jazida do tipo `r` a até 3 passos da célula? */
  private hasNear(h: WarHost, cell: number, r: number): boolean {
    const g = h.world.grid, seen = new Set([cell]);
    let front = [cell];
    for (let k = 0; k <= 3; k++) {
      const next: number[] = [];
      for (const c of front) {
        if (depositType(h.world.deposit[c] as number) === r) return true;
        for (let q = 0; q < 4; q++) { const nb = g.neighbors[c * 4 + q] as number; if (!seen.has(nb)) { seen.add(nb); next.push(nb); } }
      }
      front = next;
    }
    return false;
  }

  /** Uma célula de terra perto (até `r` passos ao acaso). */
  private scatter(h: WarHost, cell: number, r: number): number {
    const g = h.world.grid;
    let c = cell;
    for (let k = 0; k < r; k++) { const nb = g.neighbors[c * 4 + this.rng.int(0, 3)] as number; if (!h.world.isWater(nb)) c = nb; }
    return c;
  }
}

function other(s: 0 | 1): 0 | 1 { return s ? 0 : 1; }

function terrain(w: WorldState, c: number): 'forest' | 'mountain' | 'open' {
  const b = w.biome[c] as number;
  if (b === B.TemperateForest || b === B.TropicalForest || b === B.Taiga || b === B.Swamp) return 'forest';
  if (b === B.Mountain || b === B.SnowyPeak) return 'mountain';
  return 'open';
}

function dot(w: WorldState, a: number, b: number): number {
  const p = w.grid.positions;
  return (p[a * 3] as number) * (p[b * 3] as number) + (p[a * 3 + 1] as number) * (p[b * 3 + 1] as number) + (p[a * 3 + 2] as number) * (p[b * 3 + 2] as number);
}

function cosOf(h: WarHost, blocks: number): number {
  return Math.cos((blocks / (h.world.params.n / BLOCK)) * (Math.PI / 2));
}

function angleBlocks(h: WarHost, d: number): number {
  return (Math.acos(Math.max(-1, Math.min(1, d))) / (Math.PI / 2)) * (h.world.params.n / BLOCK);
}

