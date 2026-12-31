/**
 * Povos (M4, `docs/M4-especificacao.md`): bandos nômades que aprendem o fogo, viram aldeias, lavram, caçam, domesticam,
 * adoecem, cortam mata, mineram, trocam e se juntam em países. Simulação pura, passo por ano, com semente própria.
 * Os números estão em `src/data/people.ts` (faixas em `docs/calibrar.md`).
 */
import { createRng, type Rng } from '../core/rng';
import { TICKS_PER_YEAR } from '../core/time';
import { PEOPLE as P } from '../data/people';
import { Biome as B } from './biomes';
import { CellState, type Ground } from './disasters/ground';
import { BLOCK, type Ecology } from './ecology';
import { depositSize, depositType, isRevealed, packDeposit, Resource, REVEALED_BIT } from './resources';
import { founders, drift, mix, newPool, type GenePool } from './genetics';
import { Names } from './names';
import { Wars, type WarHost } from './war';
import { Tech } from './tech';
import { WAR } from '../data/war';
import { Polity, type NationStats, type PolityEvent } from './polity';
import { GENETICS } from '../data/genetics';
import { SPECIES, isSeaSpecies } from './species';
import type { WorldState } from './state';

/** 0 bando nômade, 1 aldeia, 2 chefia. */
export const Stage = { Band: 0, Village: 1, Chiefdom: 2 } as const;
export type Stage = (typeof Stage)[keyof typeof Stage];
export const STAGE_NAMES = ['bando nômade', 'aldeia', 'chefia'] as const;

export interface Settlement {
  id: number;
  /** Célula do meio (a fogueira). */
  cell: number;
  pop: number;
  stage: Stage;
  fire: boolean;
  /** Anos seguidos com fartura (para assentar). */
  good: number;
  /** Ano em que assentou (-1 nômade). */
  settled: number;
  /** Campos lavrados (células). */
  fields: number[];
  /** Lado do terreiro onde a lavoura começa (0 oeste, 1 leste, 2 norte, 3 sul), escolhido na primeira roça. */
  side?: number;
  /** Espécie domesticada (-1 nenhuma) e anos de contato com a caça. */
  herd: number;
  contact: number;
  metal: number;
  wealth: number;
  /** País (0 nenhum). */
  nation: number;
  /** Fração da comida do último ano (0–1+). */
  fed: number;
  born: number;
  /** Não procura lugar para fundar outra antes deste ano (a última busca não achou: o mundo em volta está cheio). */
  wait?: number;
  /** Nome (da tradição do povo; o bando ganha nome quando assenta) e a tradição dos nomes (M5). */
  name: string;
  tradition: number;
  /** Banco de genes do povo (M5, `src/world/genetics.ts`). */
  genes: GenePool;
  /** Reconstrução depois da guerra (M7): cresce mais rápido até este ano. */
  rebuild?: number;
}

export interface Nation { id: number; name: string; capital: number; hue: number; born: number }
export interface Route { a: number; b: number; cells: number[]; sea: boolean }

export type PeopleEventKind = 'fogo' | 'aldeia' | 'lavoura' | 'rebanho' | 'fome' | 'epidemia' | 'fundacao' | 'pais' | 'jazida' | 'rota' | 'fim';
export interface PeopleEvent { kind: PeopleEventKind; cell: number; year: number; note: string }

/** Quanto uma célula lavrada rende pelo bioma (o mundo real: pradaria e mata temperada derrubada rendem mais). */
const FARM: readonly number[] = (() => {
  const c = new Array<number>(16).fill(0);
  c[B.Grassland] = 1; c[B.TemperateForest] = 0.9; c[B.Savanna] = 0.7; c[B.Steppe] = 0.6; c[B.TropicalForest] = 0.6; c[B.Swamp] = 0.5;
  c[B.Taiga] = 0.35; c[B.Mountain] = 0.25; c[B.Tundra] = 0.1; c[B.HotDesert] = 0.1; c[B.ColdDesert] = 0.08; c[B.Beach] = 0.1;
  return c;
})();
/** Espécies que a gente caça em terra e pesca no mar (sem os míticos). */
const LAND_GAME: readonly number[] = SPECIES.map((_, i) => i).filter((i) => !SPECIES[i]?.mythic && !isSeaSpecies(i));
const SEA_GAME: readonly number[] = SPECIES.map((_, i) => i).filter((i) => !SPECIES[i]?.mythic && isSeaSpecies(i));
/** Anos que um campo/trilha/chão de aldeia fica marcado sem ninguém renovar. */
const MARK_YEARS = 12;
/** Troca, política, corte de mata e marcas no chão: a cada tantos anos. */
const PERIOD = 5;
/** Anos até tentar de novo achar lugar para um povo novo, depois de não achar. */
const SPLIT_RETRY = 20;

export class People {
  settlements: Settlement[] = [];
  nations: Nation[] = [];
  routes: Route[] = [];
  private nextId = 1;
  private gene: Rng;
  private nextNation = 1;
  private readonly rng: Rng;
  private readonly fireBlocks = new Set<number>();
  private readonly routeKeys = new Set<string>();
  /** Blocos com gente neste ano (um povo por bloco): quem nasce ou anda no ano entra aqui na hora. */
  private taken = new Set<number>();
  year = 0;

  /** Nomes e política (M5): sementes próprias, para o M4 continuar igual. */
  readonly names: Names;
  readonly polity: Polity;
  /** Eventos da política desde a última vez (o núcleo leva para a Crônica). */
  polityEvents: PolityEvent[] = [];
  /** Guerra (M6, `src/world/war.ts`): semente própria. */
  readonly wars: Wars;
  /** Tecnologia militar (M7, `src/world/tech.ts`). */
  readonly tech = new Tech();

  constructor(private world: WorldState, private eco: Ecology, private ground: Ground | null, start = true) {
    this.rng = createRng((world.params.seed ^ 0x9e0b1e5) >>> 0);
    this.gene = createRng((world.params.seed ^ 0x6e3e7a1) >>> 0);
    this.names = new Names(createRng((world.params.seed ^ 0x4a3e5d1) >>> 0));
    this.polity = new Polity(createRng((world.params.seed ^ 0x7011c5) >>> 0), this.names);
    this.wars = new Wars(createRng((world.params.seed ^ 0x3a51e7) >>> 0));
    if (start) this.seedBands();
  }

  get total(): number { let n = 0; for (const s of this.settlements) n += s.pop; return n; }

  /** Onde dá para viver: terra, clima ameno, água doce perto, comida. 0 = não dá. */
  habitability(b: number): number {
    const w = this.world, c = this.eco.centerCell(b);
    if (w.isWater(c) || w.ice[c]) return 0;
    const t = w.temperature[c] as number, wd = w.waterDistance[c] as number, biome = w.biome[c] as number;
    if (biome === B.SnowyPeak || biome === B.Ice) return 0;
    const temp = t < -5 || t > 38 ? 0 : t < 5 ? (t + 5) / 10 : t > 30 ? (38 - t) / 8 : 1;
    const water = wd <= 2 ? 1 : wd <= 6 ? 0.6 : wd <= 12 ? 0.25 : 0.05;
    const food = 0.15 + (this.eco.plant[b] as number) + 0.6 * (FARM[biome] as number);
    return temp * water * food;
  }

  /** Começo: poucos focos nos melhores lugares, longe uns dos outros (como a saída de poucos lugares para o mundo). */
  private seedBands(): void {
    const list: [number, number][] = [];
    for (let b = 0; b < this.eco.blocks; b++) { const h = this.habitability(b); if (h > 0.5) list.push([h * (0.6 + 0.4 * this.rng.next()), b]); }
    list.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const chosen: number[] = [];
    for (const [, b] of list) {
      if (chosen.length >= P.startBands) break;
      if (chosen.every((o) => this.blockDistance(o, b) >= P.startSpacing * this.world.params.n / BLOCK)) chosen.push(b);
    }
    for (const b of chosen) this.found(this.eco.centerCell(b), P.bandSize, 0);
  }

  /** Células cuja jazida mudou (revelada ou gasta): a cor do globo muda; o núcleo tira daqui e repinta. */
  repaint: number[] = [];

  /** Células que os povos usam (para acompanhar as placas): o meio de cada povo, os campos e as trilhas. */
  cells(): number[] {
    const out: number[] = [];
    for (const s of this.settlements) { out.push(s.cell); for (const c of s.fields) out.push(c); }
    for (const r of this.routes) for (const c of r.cells) out.push(c);
    for (const c of this.wars.cells()) out.push(c);
    return out;
  }

  /** As placas andaram: cada célula dos povos vai para onde a crosta dela foi; o povo cuja crosta sumiu (subducção) acaba. */
  remap(moved: ReadonlyMap<number, number>): void {
    this.settlements = this.settlements.filter((s) => {
      const to = moved.get(s.cell);
      if (to === undefined) return false;
      s.cell = to;
      s.fields = s.fields.map((c) => moved.get(c) ?? -1).filter((c) => c >= 0);
      return true;
    });
    for (const r of this.routes) r.cells = r.cells.map((c) => moved.get(c) ?? -1).filter((c) => c >= 0);
    this.wars.remap(moved);
    this.rings.clear();
    this.cleanNations();
  }

  /** Distância aproximada em blocos (pelo ângulo entre os meios). */
  blockDistance(a: number, b: number): number {
    const pos = this.world.grid.positions, ca = this.eco.centerCell(a), cb = this.eco.centerCell(b);
    const dot = (pos[ca * 3] as number) * (pos[cb * 3] as number) + (pos[ca * 3 + 1] as number) * (pos[cb * 3 + 1] as number) + (pos[ca * 3 + 2] as number) * (pos[cb * 3 + 2] as number);
    const ang = Math.acos(Math.max(-1, Math.min(1, dot)));
    // Uma face do cubo cobre ~π/2 em n células.
    return ang / (Math.PI / 2) * (this.world.params.n / BLOCK);
  }

  /** Um povo novo (deus põe um bando, ou uma aldeia manda gente). */
  found(cell: number, pop: number, year: number, stage: Stage = Stage.Band, fire = false): Settlement | null {
    if (this.world.isWater(cell)) return null;
    const tradition = this.names.tradition();
    const s: Settlement = { id: this.nextId++, cell, pop, stage, fire, good: 0, settled: stage === Stage.Band ? -1 : year, fields: [], herd: -1, contact: 0, metal: 0, wealth: 0, nation: 0, fed: 1, born: year, name: stage === Stage.Band ? '' : this.names.city(tradition), tradition, genes: newPool(this.gene) };
    this.settlements.push(s);
    return s;
  }

  /** Deus tira gente num raio: mata a fração `share` dos povos daquelas células. */
  smite(cells: readonly number[], share = 1): number {
    const set = new Set(cells);
    let dead = 0;
    for (const s of this.settlements) if (set.has(s.cell)) { const d = s.pop * share; s.pop -= d; dead += d; }
    this.settlements = this.settlements.filter((s) => s.pop >= 1);
    return dead;
  }

  /** Deus concede o próximo estágio ao povo mais perto da célula (ignora os requisitos). */
  grant(cell: number, year: number): Settlement | null {
    const s = this.nearest(cell);
    if (!s) return null;
    if (!s.fire) s.fire = true;
    else if (s.stage === Stage.Band) this.settle(s, year);
    // Povo de um país: a concessão sobe o regime do país (M5).
    else if (s.nation) this.polity.grant(s.nation, year, s.cell, this.polityEvents);
    else if (s.stage === Stage.Village) { s.stage = Stage.Chiefdom; this.makeNation(s, year); }
    this.syncNames();
    return s;
  }

  /** O bando assenta: vira aldeia e ganha nome de cidade da tradição dele. */
  private settle(s: Settlement, year: number): void {
    s.stage = Stage.Village; s.settled = year;
    if (!s.name) s.name = this.names.city(s.tradition);
  }

  /** O nome de cada país segue o regime ("Reino de X"). */
  private syncNames(): void {
    for (const n of this.nations) { const st = this.polity.states.get(n.id); if (st) n.name = this.polity.title(st); }
  }

  nearest(cell: number): Settlement | null {
    const b = this.eco.blockOf(cell);
    let best: Settlement | null = null, d = Infinity;
    for (const s of this.settlements) { const e = this.blockDistance(b, this.eco.blockOf(s.cell)); if (e < d) { d = e; best = s; } }
    return d <= 3 ? best : null;
  }

  /** Incêndios do ano (células): ensinam o fogo a quem estiver perto. */
  noteFires(cells: readonly number[]): void { for (const c of cells) this.fireBlocks.add(this.eco.blockOf(c)); }

  /** Fim do ano. */
  step(year: number): PeopleEvent[] {
    this.year = year;
    const out: PeopleEvent[] = [];
    const fires = [...this.fireBlocks];
    this.fireBlocks.clear();
    const born: Settlement[] = [];
    this.taken = new Set(this.settlements.map((s) => this.eco.blockOf(s.cell)));
    for (const s of this.settlements) this.live(s, year, fires, out, born);
    this.settlements.push(...born);
    const before = this.settlements.length;
    for (const s of this.settlements) if (s.pop < 2) out.push({ kind: 'fim', cell: s.cell, year, note: `um ${STAGE_NAMES[s.stage]} acabou` });
    this.settlements = this.settlements.filter((s) => s.pop >= 2);
    if (this.settlements.length !== before) this.cleanNations();
    // Troca, política e marcas no chão mudam devagar: a cada PERIOD anos (o custo do ano fica baixo em 12 mil anos de jogo).
    if (year % PERIOD === 0) { this.trade(year, out); this.politics(year, out); }
    // Genes: deriva a cada PERIOD anos, cada povo no seu ano.
    for (const s of this.settlements) if ((year + s.id) % PERIOD === 0) drift(s.genes, s.pop, PERIOD, this.gene);
    this.govern(year, out);
    if (this.nations.length) this.tech.step(year, this.host());
    if (this.nations.length > 1 || this.wars.wars.length) {
      this.wars.step(year, this.host());
      this.settlements = this.settlements.filter((s) => s.pop >= 2);
      this.cleanNations();
      this.syncNames();
    }
    this.markGround(year);
    return out;
  }

  private live(s: Settlement, year: number, fires: number[], out: PeopleEvent[], born: Settlement[]): void {
    const eco = this.eco, b = eco.blockOf(s.cell), w = this.world;
    // Fogo: perto de um incêndio (até o de raio) o bando pega um graveto; ou descobre sozinho, raramente.
    if (!s.fire && (fires.some((f) => this.blockDistance(f, b) <= P.fireReach) || this.rng.next() < P.fireChance)) {
      s.fire = true;
      out.push({ kind: 'fogo', cell: s.cell, year, note: 'Piromania: um bando dominou o fogo' });
    }
    // Comida: coleta, caça, lavoura e rebanho.
    const need = s.pop;
    let food = Math.min(need * P.gatherShare, (eco.plant[b] as number) * P.gather);
    food += this.hunt(s, b, need - food, false);
    // Pesca: quem está na costa pesca (mais com fogo e barco, que vem com a aldeia).
    if ((w.waterDistance[s.cell] as number) <= 2) food += this.hunt(s, b, Math.min(need - food, s.pop * P.fish * (s.stage ? 1.5 : 1)), true);
    for (const c of s.fields) food += P.farmYield * (FARM[w.biome[c] as number] as number) * (this.ground?.state[c] === CellState.Fertile ? 1.5 : 1);
    if (s.herd >= 0) food += P.herdYield * Math.min(1, eco.blockPopulation(s.herd, b) / 5 + 0.3);
    // O país mexe na comida (sistema econômico, imposto, competência do líder; M5).
    if (s.nation) food *= this.polity.foodMul(s.nation) * this.wars.foodMul(s.nation);
    s.fed = food / Math.max(1, need);
    // Crescer com fartura, morrer de fome na falta.
    if (s.fed >= 0.9) s.good++; else s.good = 0;
    if (s.fed >= 1) s.pop *= 1 + P.growth * Math.min(1.5, s.fed);
    else {
      const dead = s.pop * P.starve * (1 - s.fed);
      s.pop -= dead;
      if (s.fed < 0.5 && s.pop > 20) out.push({ kind: 'fome', cell: s.cell, year, note: `fome: morreram ${Math.round(dead)}` });
    }
    // Doença: gente junta sem água boa.
    const wd = w.waterDistance[s.cell] as number;
    if (s.pop > P.crowdFrom) s.pop -= (s.pop - P.crowdFrom) * P.disease * (wd > 3 ? 3 : 1) * s.pop / P.crowdFrom;
    if (s.pop > P.splitAt * 0.8 && this.rng.next() < P.plagueChance * (wd > 3 ? 2 : 1)) {
      const dead = s.pop * P.plague;
      s.pop -= dead;
      out.push({ kind: 'epidemia', cell: s.cell, year, note: `epidemia: morreram ${Math.round(dead)}` });
    }
    if (s.stage === Stage.Band) this.wander(s, b, year, out);
    else this.settledLife(s, b, year, out);
    // Aldeia cheia manda gente fundar outra por perto.
    if ((s.wait ?? 0) > year) return;
    if (s.stage !== Stage.Band && s.pop > P.splitAt) {
      const to = this.spot(b, P.splitReach);
      if (to < 0) s.wait = year + SPLIT_RETRY;
      if (to >= 0) {
        const go = s.pop * P.splitShare;
        s.pop -= go;
        const n: Settlement = { id: this.nextId++, cell: eco.centerCell(to), pop: go, stage: Stage.Village, fire: true, good: 0, settled: year, fields: [], herd: s.herd, contact: 0, metal: 0, wealth: 0, nation: 0, fed: 1, born: year, name: this.names.city(s.tradition), tradition: s.tradition, genes: founders(s.genes, go, this.gene) };
        born.push(n);
        out.push({ kind: 'fundacao', cell: n.cell, year, note: 'gente de uma aldeia fundou outra' });
      }
    } else if (s.stage === Stage.Band && s.pop > P.bandSize * P.bandSplit && s.fed < 1.05) {
      // Bando grande se divide e o outro vai embora (é assim que o mundo vai sendo ocupado antes das aldeias).
      const to = this.spot(b, P.splitReach * 2);
      if (to < 0) s.wait = year + SPLIT_RETRY;
      if (to >= 0) { const go = s.pop / 2; s.pop -= go; born.push({ ...s, id: this.nextId++, cell: eco.centerCell(to), pop: go, fields: [], good: 0, born: year, genes: founders(s.genes, go, this.gene) }); }
    }
  }

  /** Caça: tira dos bichos de terra do bloco (sem passar do refúgio). Devolve a comida. */
  private hunt(s: Settlement, b: number, want: number, sea: boolean): number {
    if (want <= 0) return 0;
    const eco = this.eco, B = eco.blocks, reach = sea ? want : s.pop * P.hunt * (s.fire ? P.fireHunt : 1);
    let avail = 0;
    const game = sea ? SEA_GAME : LAND_GAME;
    for (const sp of game) {
      const info = SPECIES[sp];
      if (!info) continue;
      const n = eco.pop[sp * B + b] as number, k = eco.cap[sp * B + b] as number;
      if (n > 0.2 * k) avail += (n - 0.2 * k) * info.meat * P.meatFeeds;
    }
    const take = Math.min(want, reach, avail * 0.5);
    if (take <= 0) return 0;
    const share = take / avail;
    let biggest = -1, most = 0;
    for (const sp of game) {
      const info = SPECIES[sp];
      if (!info) continue;
      const i = sp * B + b, n = eco.pop[i] as number, k = eco.cap[i] as number;
      if (n > 0.2 * k) { const t = (n - 0.2 * k) * share; eco.pop[i] = n - t; if (info.tame && t * info.meat > most) { most = t * info.meat; biggest = sp; } }
    }
    // Domesticação: a mesma caça perto da aldeia, ano após ano, vira rebanho.
    if (!sea && s.stage !== Stage.Band && s.herd < 0 && biggest >= 0) {
      s.contact++;
      if (s.contact >= P.tameYears) s.herd = biggest;
    }
    return take;
  }

  /** Bando nômade: segue a comida para o bloco vizinho melhor; com fogo e fartura, assenta. */
  private wander(s: Settlement, b: number, year: number, out: PeopleEvent[]): void {
    if (s.fire && s.good >= P.settleYears && this.habitability(b) > 0.4) {
      this.settle(s, year);
      out.push({ kind: 'aldeia', cell: s.cell, year, note: `um bando assentou e fundou ${s.name}` });
      return;
    }
    if (s.fed >= 1.1) return;
    let best = b, score = this.habitability(b) * (0.5 + 0.5 * Math.min(1, s.fed));
    for (let d = 0; d < 4; d++) {
      const nb = this.eco.neighbor(b, d), h = this.habitability(nb) * (0.9 + 0.2 * this.rng.next());
      if (h > score && !this.taken.has(nb)) { score = h; best = nb; }
    }
    if (best !== b) { this.taken.delete(b); this.taken.add(best); s.cell = this.eco.centerCell(best); }
  }

  private settledLife(s: Settlement, b: number, year: number, out: PeopleEvent[]): void {
    const w = this.world, g = this.ground, eco = this.eco;
    // Lavoura depois de uns anos parados; campos nas células boas em volta.
    if (year - s.settled >= P.farmAfter && s.fields.length < P.farmMax && this.rng.next() < P.farmGrow) {
      const c = this.fieldCell(s);
      if (c >= 0) {
        if (!s.fields.length) out.push({ kind: 'lavoura', cell: s.cell, year, note: 'uma aldeia começou a lavrar' });
        s.fields.push(c);
        eco.touch(b);
      }
    }
    // Madeira: a aldeia corta a mata em volta (a floresta recua; o chão sem mata seca).
    // Derrubada: algumas células de mata madura por vez (as mais fechadas primeiro), não um pouco de tudo todo ano.
    if (g && (year + s.id) % PERIOD === 0) {
      let left = Math.min(4, Math.round(s.pop * P.wood * PERIOD + this.rng.next() * 0.5));
      if (left > 0) {
        const ring = this.ring(s.cell, 3).filter((c) => (g.cover[c] as number) > 0.5 && !w.isWater(c)).sort((a, c) => (g.cover[c] as number) - (g.cover[a] as number) || a - c);
        for (const c of ring) { if (left-- <= 0) break; g.damage(c, 0.85); }
        if (ring.length) eco.touch(b);
      }
    }
    // Mineração: jazida revelada no território dá metal e se gasta; cavar pode revelar uma escondida (até petróleo). A cada PERIOD anos.
    if ((year + s.id) % PERIOD === 0) for (const c of this.ring(s.cell, 4)) {
      const d = w.deposit[c] as number;
      // Cava-se em terra (no mar não há como antes da técnica do M7).
      if (!d || w.isWater(c)) continue;
      const t = depositType(d);
      if (!isRevealed(d)) {
        if (this.rng.next() < (P.dig * PERIOD) / 8) { w.deposit[c] = d | REVEALED_BIT; this.repaint.push(c); out.push({ kind: 'jazida', cell: c, year, note: `cavando, acharam ${t === Resource.Oil ? 'petróleo' : 'uma jazida'}` }); }
        continue;
      }
      if (t === Resource.Oil || t === Resource.Uranium) continue;
      s.metal += P.mine * PERIOD;
      s.wealth += P.mine * PERIOD * (t === Resource.Gold || t === Resource.Silver ? 3 : 1);
      if (this.rng.next() < 0.004 * PERIOD) {
        const size = depositSize(d);
        w.deposit[c] = size > 1 ? packDeposit(t, (size - 1) as 1 | 2, true) : 0;
        this.repaint.push(c);
      }
      break;
    }
  }

  /**
   * A próxima célula a lavrar (como o trigal do vídeo: um retângulo cheio encostado no terreiro). Cada lado do terreiro tem um
   * lote de 3 × 5 células; a aldeia começa pelo lado de terra melhor e enche coluna por coluna, de dentro para fora; cheio, passa
   * ao lado oposto e depois aos outros. Água, gelo e terra ruim ficam de fora.
   */
  private fieldCell(s: Settlement): number {
    const w = this.world, n = w.params.n, taken = new Set(s.fields);
    const face = Math.floor(s.cell / (n * n)), rest = s.cell - face * n * n, x0 = rest % n, y0 = Math.floor(rest / n);
    const at = (side: number, d: number, t: number): number => {
      const x = side === 0 ? x0 - d : side === 1 ? x0 + d : x0 + t, y = side === 2 ? y0 - d : side === 3 ? y0 + d : y0 + t;
      return x < 0 || y < 0 || x >= n || y >= n ? -1 : face * n * n + y * n + x;
    };
    const good = (c: number): boolean => c >= 0 && !w.isWater(c) && !w.ice[c] && (FARM[w.biome[c] as number] as number) > 0.15;
    if (s.side === undefined) {
      let best = 0, score = -1;
      for (let side = 0; side < 4; side++) {
        let v = 0;
        for (let d = 3; d <= 5; d++) for (let t = -2; t <= 2; t++) { const c = at(side, d, t); if (good(c)) v += (FARM[w.biome[c] as number] as number) * (w.waterDistance[c] as number <= 3 ? 1.2 : 1); }
        if (v > score) { score = v; best = side; }
      }
      s.side = best;
    }
    const first = s.side;
    for (const side of [first, first ^ 1, (first + 2) % 4, (first + 2) % 4 ^ 1]) {
      for (let d = 3; d <= 5; d++) for (let t = -2; t <= 2; t++) { const c = at(side, d, t); if (good(c) && !taken.has(c)) return c; }
    }
    return -1;
  }

  /** Células a até `r` passos (losango na grade da face). Guardadas: a aldeia não sai do lugar. */
  private rings = new Map<number, number[]>();
  ring(cell: number, r: number): number[] {
    const key = cell * 8 + r, hit = this.rings.get(key);
    if (hit) return hit;
    if (this.rings.size > 20_000) this.rings.clear();
    const got = this.ringOf(cell, r);
    this.rings.set(key, got);
    return got;
  }
  /** Quadrado de (2r+1)² células em volta, na face da célula (o terreiro da aldeia; não passa da aresta da face). */
  square(cell: number, r: number): number[] {
    const n = this.world.params.n, face = Math.floor(cell / (n * n)), rest = cell - face * n * n, x0 = rest % n, y0 = Math.floor(rest / n), out: number[] = [];
    for (let y = Math.max(0, y0 - r); y <= Math.min(n - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(n - 1, x0 + r); x++) out.push(face * n * n + y * n + x);
    return out;
  }

  private ringOf(cell: number, r: number): number[] {
    const nbs = this.world.grid.neighbors, out = [cell], seen = new Set(out);
    let front = [cell];
    for (let k = 0; k < r; k++) {
      const next: number[] = [];
      for (const c of front) for (let d = 0; d < 4; d++) { const j = nbs[c * 4 + d] as number; if (!seen.has(j)) { seen.add(j); next.push(j); out.push(j); } }
      front = next;
    }
    return out;
  }

  /** Um bloco livre e habitável a até `reach` blocos. -1 se não há. */
  private spot(b: number, reach: number): number {
    const taken = this.taken;
    let best = -1, score = 0.15;
    let front = [b];
    const seen = new Set(front);
    for (let k = 0; k < reach; k++) {
      const next: number[] = [];
      for (const q of front) for (let d = 0; d < 4; d++) {
        const n = this.eco.neighbor(q, d);
        if (seen.has(n)) continue;
        seen.add(n); next.push(n);
        if (taken.has(n) || k < 1) continue;
        const h = this.habitability(n) * (0.8 + 0.4 * this.rng.next());
        if (h > score) { score = h; best = n; }
      }
      front = next;
    }
    if (best >= 0) taken.add(best);
    return best;
  }

  /** Comércio: aldeias perto trocam o que sobra; a troca abre uma trilha que fica no mapa. */
  /** Cosseno do ângulo de `blocks` blocos (comparar produtos escalares é bem mais barato que o arco). */
  private cosOf(blocks: number): number { return Math.cos((blocks / (this.world.params.n / BLOCK)) * (Math.PI / 2)); }
  private dot(a: number, b: number): number {
    const pos = this.world.grid.positions;
    return (pos[a * 3] as number) * (pos[b * 3] as number) + (pos[a * 3 + 1] as number) * (pos[b * 3 + 1] as number) + (pos[a * 3 + 2] as number) * (pos[b * 3 + 2] as number);
  }

  private trade(year: number, out: PeopleEvent[]): void {
    const set = this.settlements.filter((s) => s.stage !== Stage.Band), reach = this.cosOf(P.tradeReach);
    for (let i = 0; i < set.length; i++) {
      const a = set[i] as Settlement;
      let best: Settlement | null = null, bd = reach;
      for (let j = 0; j < set.length; j++) {
        if (i === j) continue;
        const o = set[j] as Settlement, d = this.dot(a.cell, o.cell);
        if (d > bd) { bd = d; best = o; }
      }
      if (!best) continue;
      // Quem tem mais metal ou comida dá; os dois ganham.
      const gain = PERIOD * 0.05 * Math.min(a.pop, best.pop) / 100;
      a.wealth += gain * (a.nation ? this.polity.wealthMul(a.nation) : 1); best.wealth += gain * (best.nation ? this.polity.wealthMul(best.nation) : 1);
      // Quem troca também casa: os bancos de genes se misturam um pouco (M5).
      mix(a.genes, best.genes, GENETICS.tradeMix); mix(best.genes, a.genes, GENETICS.tradeMix);
      const key = a.id < best.id ? `${a.id}-${best.id}` : `${best.id}-${a.id}`;
      if (this.routeKeys.has(key)) continue;
      const path = this.path(a.cell, best.cell);
      if (!path) continue;
      this.routeKeys.add(key);
      this.routes.push({ a: Math.min(a.id, best.id), b: Math.max(a.id, best.id), cells: path.cells, sea: path.sea });
      out.push({ kind: 'rota', cell: a.cell, year, note: path.sea ? 'uma rota de barco ligou duas aldeias' : 'uma trilha ligou duas aldeias' });
    }
  }

  /** Caminho de célula em célula, sempre para o vizinho mais perto do destino; prefere terra baixa. Mar no meio: rota de barco. */
  private path(from: number, to: number): { cells: number[]; sea: boolean } | null {
    const w = this.world, pos = w.grid.positions, nbs = w.grid.neighbors, cells = [from];
    const tx = pos[to * 3] as number, ty = pos[to * 3 + 1] as number, tz = pos[to * 3 + 2] as number;
    const dist = (c: number): number => { const dx = (pos[c * 3] as number) - tx, dy = (pos[c * 3 + 1] as number) - ty, dz = (pos[c * 3 + 2] as number) - tz; return dx * dx + dy * dy + dz * dz; };
    let c = from, sea = false;
    const seen = new Set(cells);
    for (let k = 0; k < 400 && c !== to; k++) {
      let best = -1, bs = Infinity;
      for (let d = 0; d < 4; d++) {
        const j = nbs[c * 4 + d] as number;
        if (seen.has(j)) continue;
        const climb = Math.max(0, w.heightAboveSea(j) - w.heightAboveSea(c));
        const s = dist(j) * (1 + climb / 800) * (w.isWater(j) ? 1.6 : 1);
        if (s < bs) { bs = s; best = j; }
      }
      if (best < 0) return null;
      c = best; seen.add(c); cells.push(c);
      if (w.isWater(c)) sea = true;
    }
    return c === to ? { cells, sea } : null;
  }

  /** Chefias juntam as aldeias em volta num país; país cheio não cresce (o resto funda outro). */
  private politics(year: number, out: PeopleEvent[]): void {
    for (const s of this.settlements) {
      if (s.stage === Stage.Village && s.pop >= P.chiefAt && s.metal + s.wealth > 5) { s.stage = Stage.Chiefdom; if (!s.nation) this.makeNation(s, year, out); }
    }
    const count = new Map<number, number>(), byId = new Map<number, Settlement>(), reach = this.cosOf(P.nationReach);
    for (const s of this.settlements) { byId.set(s.id, s); if (s.nation) count.set(s.nation, (count.get(s.nation) ?? 0) + 1); }
    for (const s of this.settlements) {
      if (s.nation || s.stage === Stage.Band) continue;
      let best: Nation | null = null, bd = reach;
      for (const n of this.nations) {
        const cap = byId.get(n.capital);
        if (!cap || (count.get(n.id) ?? 0) >= P.nationMax) continue;
        const d = this.dot(s.cell, cap.cell);
        if (d > bd) { bd = d; best = n; }
      }
      if (best) { s.nation = best.id; count.set(best.id, (count.get(best.id) ?? 0) + 1); }
    }
  }

  /** A chefia funda um país: o nome vem da capital (tradição dela) e o regime começa na chefia (M5). */
  private makeNation(s: Settlement, year: number, out?: PeopleEvent[]): void {
    if (!s.name) s.name = this.names.city(s.tradition);
    const nation: Nation = { id: this.nextNation++, name: s.name, capital: s.id, hue: (this.nextNation * 137.5) % 360, born: year };
    this.nations.push(nation);
    s.nation = nation.id;
    const st = this.polity.create(nation.id, s.name, s.tradition, year, s.genes);
    nation.name = this.polity.title(st);
    out?.push({ kind: 'pais', cell: s.cell, year, note: `nasceu ${nation.name} (tradição ${this.names.label(s.tradition)}), com ${st.leader.name} no comando` });
  }

  /** O que a guerra lê dos povos (M6). */
  private host(): WarHost { return { world: this.world, eco: this.eco, polity: this.polity, settlements: this.settlements, nations: this.nations, nationMax: P.nationMax, tech: this.tech, routes: this.routes }; }

  /** A política de cada país (M5): números do país para a `Polity`, e o pedido de fundar aldeia volta para cá. */
  private govern(year: number, out: PeopleEvent[]): void {
    if (!this.nations.length) return;
    const stats = new Map<number, NationStats & { fedSum: number }>(), byId = new Map<number, Settlement>();
    for (const s of this.settlements) byId.set(s.id, s);
    const plague = new Set(out.filter((e) => e.kind === 'epidemia').map((e) => e.cell));
    for (const n of this.nations) {
      const cap = byId.get(n.capital);
      if (cap) stats.set(n.id, { pop: 0, villages: 0, wealth: 0, fed: 0, fedSum: 0, plague: false, capitalCell: cap.cell, pool: cap.genes });
    }
    for (const s of this.settlements) {
      const t = s.nation ? stats.get(s.nation) : undefined;
      if (!t) continue;
      t.pop += s.pop; t.villages++; t.wealth += s.wealth + s.metal; t.fedSum += s.fed * s.pop;
      if (plague.has(s.cell)) t.plague = true;
    }
    for (const t of stats.values()) t.fed = t.pop ? t.fedSum / t.pop : 1;
    this.polity.step(year, stats, this.polityEvents);
    // O líder mandou fundar: a capital manda gente para um lugar livre perto.
    for (const st of this.polity.states.values()) {
      if (!st.found) continue;
      st.found = false;
      const n = this.nations.find((x) => x.id === st.nation), cap = n ? byId.get(n.capital) : undefined;
      // País cheio (no máximo `nationMax` aldeias): a aldeia nova nasce livre (pode fundar outro país depois).
      const full = (stats.get(st.nation)?.villages ?? 0) >= P.nationMax;
      if (!cap || cap.pop < 60) continue;
      const to = this.spot(this.eco.blockOf(cap.cell), P.splitReach);
      if (to < 0) continue;
      const go = cap.pop * 0.2;
      cap.pop -= go;
      const v: Settlement = { id: this.nextId++, cell: this.eco.centerCell(to), pop: go, stage: Stage.Village, fire: true, good: 0, settled: year, fields: [], herd: cap.herd, contact: 0, metal: 0, wealth: 0, nation: cap.nation, fed: 1, born: year, name: this.names.city(cap.tradition), tradition: cap.tradition, genes: founders(cap.genes, go, this.gene) };
      if (full) v.nation = 0;
      else { const t = stats.get(st.nation); if (t) t.villages++; }
      this.settlements.push(v);
      out.push({ kind: 'fundacao', cell: v.cell, year, note: `${st.leader.name} mandou fundar ${v.name}` });
    }
    this.syncNames();
  }

  /** País cuja capital sumiu (ou foi tomada na guerra) passa a capital para a maior aldeia dele; sem aldeias, acaba. */
  cleanNations(): void {
    const alive = new Map<number, Settlement>();
    for (const s of this.settlements) alive.set(s.id, s);
    this.nations = this.nations.filter((n) => {
      if (alive.get(n.capital)?.nation === n.id) return true;
      const members = this.settlements.filter((s) => s.nation === n.id).sort((a, b) => b.pop - a.pop || a.id - b.id);
      if (!members.length) { this.polity.remove(n.id); return false; }
      n.capital = (members[0] as Settlement).id;
      return true;
    });
    // Trilha cujas pontas acabaram deixa de ser renovada e some com o tempo.
    this.routes = this.routes.filter((r) => alive.has(r.a) && alive.has(r.b));
    this.routeKeys.clear();
    for (const r of this.routes) this.routeKeys.add(`${r.a}-${r.b}`);
  }

  /** Marcas no chão (renovadas a cada ano enquanto há gente): chão batido da aldeia, campos e trilhas. */
  private markGround(year: number): void {
    const g = this.ground;
    if (!g) return;
    const tick = year * TICKS_PER_YEAR;
    for (const s of this.settlements) {
      // Cada povo renova as marcas dele a cada PERIOD anos (as marcas duram MARK_YEARS): o chão não é reescrito todo ano.
      if (s.stage === Stage.Band || (year + s.id) % PERIOD !== 0) continue;
      // O terreiro e os campos não têm mato (as árvores saem para as casas e a lavoura).
      for (const c of this.square(s.cell, 2)) if (!this.world.isWater(c)) { g.setState(c, CellState.Village, tick, MARK_YEARS, TICKS_PER_YEAR); g.damage(c, 1); }
      for (const c of s.fields) { g.setState(c, CellState.Field, tick, MARK_YEARS, TICKS_PER_YEAR); g.damage(c, 1); }
    }
    // Trincheiras em uso (M6): a terra revirada fica sem mato; abandonada, a marca vence e o mato volta (`trenchGrown` anos).
    for (const t of this.wars.trenches) {
      if (year - t.last > 1) continue;
      for (const c of this.wars.footprint(this.host(), t)) { g.setState(c, CellState.Trench, tick, WAR.trenchGrown, TICKS_PER_YEAR); g.damage(c, 1); }
    }
    if (year % (PERIOD * 2) !== 0) return;
    for (const r of this.routes) for (const c of r.cells) if (!this.world.isWater(c) && (!g.state[c] || g.state[c] === CellState.Road)) g.setState(c, CellState.Road, tick, MARK_YEARS * 2, TICKS_PER_YEAR);
  }
}
