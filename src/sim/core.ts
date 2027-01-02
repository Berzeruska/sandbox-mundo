import { seedFrom } from '../core/rng';
import { CRATER_ART } from '../data/visual';
import { maxSpeedQuota } from '../core/geologic-time';
import { CellState } from '../world/disasters/ground';
import { Ecology, type EcologyYear } from '../world/ecology';
import { People, type PeopleEvent } from '../world/people';
import { Chronicle } from '../world/chronicle';
import { ECONOMIES, PHILOSOPHIES, REGIMES } from '../data/politics';
import { Clock, holdsSpeedChange, MAQUETE_PACE, TICKS_PER_YEAR, type Speed } from '../core/time';
import { applyBrush, applyTerrainDeltas, RAISE_RATE } from '../input/tools';
import { buildColors, colorCacheBytes, forgetResourceHalo, NO_LAYERS, tintStress, withRing, type Layers } from '../render/colors';
import { dirtyRects } from '../render/dirty';
import { applyClimateOffsetSteps, climateCacheBytes, type ImpactWinter, climateOffsetAt, CONTROL_APPLY_STEP, impactCooling, CONTROL_MAX, CONTROL_MIN, glideToward, updateWaterDistanceSteps, updateClimateSteps } from '../world/climate';
import type { CellPool } from '../world/cell-pool';
import { createWorld, WORLD_STAGES } from '../world/create';
import { DEFAULT_FREQUENCY, DISASTER_NAMES, DisasterKind, Disasters, FREQUENCIES, type DisasterOutcome } from '../world/disasters';
import { meteorFallTicks } from '../world/disasters/meteor';
import { WAR } from '../data/war';
import { Era, TECH } from '../data/tech';
import { Tool } from '../input/tools';
import { DEFAULT_PLATE_RATE, type Tectonics } from '../world/tectonics';
import { CONTINENTAL_DEPTH, Crust } from '../world/plates';
import { REVEALED_BIT } from '../world/resources';
import { CubeSphere, type Vec3 } from '../world/cubesphere';
import { archipelagoReached } from '../world/generation';
import type { WorldKind, WorldState } from '../world/state';
import { emptyWork, type WorkCounters } from '../ui/benchmark';
import { LIFE_MAP_BLOCKS, LIFE_MAP_FLOATS, LIFE_MYTHIC_FLOATS, makePatches, PEOPLE_FLOATS, ARMY_FLOATS, TRENCH_FLOATS, STORM_FLOATS, transferables, type FromWorker, type NationView, type Patch, type ToWorker } from './protocol';

/** De quantos em quantos anos a camada "Ver tensão" é repintada (a tensão sobe devagar). */
const STRESS_REFRESH_YEARS = 2;
import {
  APPLY_DELAY_TICKS,
  COMPOSED_FIELDS,
  driftStep,
  GeologyEngine,
  worldArrays,
  type BrushDelta,
  type GeologyBuffers,
  type GeologyCommand,
  type GeologyEvent,
  type GeologyInit,
  type GeologyResult,
  type GeologySlot,
  type GeologyStats,
} from './geology';
import { packPlates } from './plates-pack';
import { keyIndex } from '../world/cell-keys';
import type { PartId, StepProfiler } from './step-profile';
import { STEP_CELLS, type Steps } from '../core/steps';

export type Post = (msg: FromWorker, transfer: ArrayBuffer[]) => void;

/**
 * Intervalo mínimo entre mensagens de relógio à tela (ms). A data a 20× muda 240 vezes por segundo,
 * ninguém lê tão rápido; e o desenho das placas adianta os ângulos sozinho entre uma mensagem e
 * outra. Menos mensagens = menos trabalho na thread principal (o celular-alvo só tem 2 núcleos fortes).
 */
export const CLOCK_POST_MS = 100;

/** Etapas da geração vistas pelo jogador e o peso aproximado de cada uma no tempo total. */
export const GENERATION_STAGES: readonly { name: string; weight: number }[] = [
  { name: 'grade', weight: 0.08 },
  ...WORLD_STAGES.map((name) => ({
    name,
    weight: name === 'terreno' ? 0.5 : name === 'clima' ? 0.18 : name === 'placas' ? 0.12 : 0.02,
  })),
  { name: 'cores', weight: 0.08 },
];

/** Fração total concluída, dada a etapa atual e quanto dela já foi feito. */
export function overallProgress(stage: string, fraction: number): number {
  let done = 0;
  for (const s of GENERATION_STAGES) {
    if (s.name === stage) return Math.min(1, done + s.weight * fraction);
    done += s.weight;
  }
  return done;
}

/**
 * Ligação com o motor da geologia (correção 2). No próprio relógio (`LocalGeology`: testes, ou
 * página sem memória compartilhada) ou no ajudante 2 (`worker.ts`). O resultado é o mesmo.
 */
export interface GeologyPort {
  /** Começa um mundo novo no motor. As respostas chegam por `SimulationCore.onGeology*`. */
  start(init: GeologyInit, grid: CubeSphere): void;
  send(cmd: GeologyCommand): void;
  /** Divide com o motor o trabalho por célula da geração (só no ajudante, com memória compartilhada). */
  readonly pool?: CellPool;
  /** Larga o mundo atual na hora (antes de gerar outro): para de trabalhar e solta a memória. */
  stop(): void;
  /** true: o relógio avisa o motor a cada passo (no próprio relógio); false: uma vez por laço. */
  readonly perTick: boolean;
  /** Bytes do motor que não estão no mundo do relógio (para o painel Dados). */
  readonly bytes: number;
}

/** Motor da geologia rodando no próprio relógio (síncrono). */
export class LocalGeology implements GeologyPort {
  readonly perTick = true;
  engine: GeologyEngine | null = null;

  constructor(
    private core: SimulationCore,
    private now: () => number,
  ) {}

  start(init: GeologyInit, grid: CubeSphere): void {
    this.engine = new GeologyEngine(init, grid, (event) => this.core.onGeologyEvent(event), this.now);
    this.core.onGeologyBuffers(this.engine.buffers);
  }

  send(cmd: GeologyCommand): void {
    this.engine?.receive(cmd);
  }

  stop(): void {
    this.engine = null;
  }

  get bytes(): number {
    return this.engine?.bytes ?? 0;
  }
}

/** Composição que o jogador vê: ângulos e velocidades das placas e a deriva naquele momento. */
interface ShownComposition {
  angles: number[];
  speeds: number[];
  drift: number;
}

/**
 * O "cérebro" que roda dentro do Web Worker: guarda o mundo e o relógio, responde a comandos e
 * avisa a thread principal do que mudou. Não sabe que está num worker (recebe mensagens por
 * `handle` e responde por `post`), por isso é testado direto no Vitest.
 *
 * A geologia pesada (recomposição, clima e cores do mundo todo) fica no motor (`geology.ts`); o
 * relógio aplica cada recomposição APPLY_DELAY_TICKS passos depois e nunca passa disso à frente do
 * motor.
 */
export class SimulationCore {
  world: WorldState | null = null;
  colors: Uint8Array = new Uint8Array(0);
  readonly clock = new Clock();
  /** Camadas opcionais ligadas no menu (ex.: "Ver placas"). */
  layers: Layers = NO_LAYERS;
  plateRate = DEFAULT_PLATE_RATE;
  /** Controle de temperatura global aplicado (°C, T7), somado ao ciclo glacial. */
  climateControl = 0;
  /** O que o jogador escolheu (o aplicado anda até ele aos poucos) e onde a caminhada está. */
  climateTarget = 0;
  private climateGlide = 0;
  /** Tempo da última recomposição com clima e cores (ms), para o painel Dados. */
  private geologyMs = 0;
  /** Contadores acumulados de trabalho (para o "Medir desempenho"). */
  readonly work: WorkCounters = emptyWork();
  private grid: CubeSphere | null = null;
  private lastPostedTick = -1;
  private lastPostedOffset = 0;
  private lastPostedAt = -Infinity;
  private ticksWindow = { since: 0, ticks: 0, rate: 0 };
  readonly geology: GeologyPort;
  /** Mundo atual (descarta respostas atrasadas do motor sobre um mundo anterior). */
  private worldId = 0;
  private buffers: GeologyBuffers | null = null;
  /** Passo até onde o motor já andou, e recomposições prontas esperando a vez de aparecer. */
  private engineTick = 0;
  private pending: GeologyResult[] = [];
  /** Ponto do referencial da placa que cada célula mostra (para as pinceladas chegarem às placas). */
  private cellRef: Int32Array = new Int32Array(0);
  /** Pinceladas desde a última recomposição aplicada: valem de novo sobre a composição seguinte. */
  private brushLog: { tick: number; delta: BrushDelta }[] = [];
  /** Desastres do mundo atual (T8–T12) e o nível de frequência escolhido (vale para os mundos novos). */
  disasters: Disasters | null = null;
  /** Ecologia em números (M3): anda no relógio, depois dos desastres. */
  ecology: Ecology | null = null;
  people: People | null = null;
  /** Crônica do mundo (M5). */
  chronicle = new Chronicle();
  private firstFire = false;
  /** Aquecimento pelo carbono (M7, °C), aplicado ao clima como o frio de impacto ao contrário; o último meio grau avisado. */
  private warming = 0;
  private warmingNoted = 0;
  private pangea = false;
  private disasterFrequency = DEFAULT_FREQUENCY;
  private stressBuf = new Float32Array(0);
  /** Células com aparência nova esperando a repintura do fim do laço. */
  private pendingPaint = new Set<number>();
  /** Relevo mudado pelos desastres esperando a repintura do fim do laço, cada um com o seu aviso à tela. */
  private regionQueue: { cells: number[]; deposits: boolean; msg: FromWorker | null }[] = [];
  /**
   * Trabalho em pedaços antes de um passo (0.1b): aplicar as entregas do motor, o inverno de impacto e a
   * prévia do clima. Enquanto ele roda, o relógio espera (nenhum passo no meio); cada volta do laço gasta
   * até `commitBudgetMs` nele. O estado é o mesmo com qualquer orçamento (teste em recomp-paint.test.ts).
   */
  private job: Steps | null = null;
  /** Passo para o qual o trabalho em andamento prepara (-1: só uma prévia do clima). */
  private jobFor = -1;
  /** Último passo cujo trabalho de antes já acabou. */
  private preDoneFor = -1;
  /** Outros trabalhos em pedaços pedidos por mensagem (cópia para a maquete), na ordem. */
  private extraJobs: Steps[] = [];
  /** Prévia do clima pedida (passo dela), para o próximo trabalho. */
  private previewWanted: number | null = null;
  /** O trabalho em andamento aplica uma recomposição? E desde quando (para medir a espera do relógio). */
  private jobRecomposes = false;
  private jobStart = 0;
  /** Parte medida do pedaço em andamento. */
  private jobPart: PartId = 'recomp';
  /** Começo da volta do laço (o orçamento do trabalho conta daqui). */
  private turnStart = 0;
  /** Tempo de cada volta do laço para o trabalho em pedaços (ms); Infinity = de uma vez, como antes. */
  commitBudgetMs = COMMIT_BUDGET_MS;

  /** Há trabalho em pedaços pela metade (o relógio espera por ele)? */
  get holding(): boolean {
    return this.job !== null;
  }
  /**
   * Invernos de impacto (meteoro gigante, C12). Só o relógio cuida deles (E6): o motor entrega o clima
   * APPLY_DELAY_TICKS passos depois, tarde demais para um inverno de 30 anos; o relógio soma o frio por
   * cima de cada resultado e o acompanha a cada CONTROL_APPLY_STEP °C (como o controle de temperatura).
   */
  private impacts: ImpactWinter[] = [];
  /** Frio de impacto que o mundo do relógio mostra agora (°C). */
  private shownCooling = 0;
  /** Passo do último clima refeito pelo inverno de impacto. */
  private impactPreviewTick = -Infinity;
  private impactPreviewedThisLoop = false;
  /** Quantos furacões a tela está mostrando, e de que passo. */
  private stormsShown = 0;
  private stormsTick = -1;
  /** Deriva no relógio (a mesma soma da tectônica) e a composição mostrada, para os ângulos. */
  private drift = 0;
  /** Velocidade escolhida esperando a rocha cair, e desde quando. */
  private heldSpeed: Speed | null = null;
  private heldSince: number | null = null;
  private speedWaitMs = 0;
  private shown: ShownComposition = { angles: [], speeds: [], drift: 0 };
  private platesMoving = false;
  private stats: GeologyStats | null = null;
  /** Desde quando o relógio está parado esperando o motor (0: não está). */
  private waitingSince = 0;
  /** Fração de passo que sobrou do ritmo do Máx (`maxSpeedQuota`). */
  private paceCarry = 0;
  /** Mundo arquipélago que ainda não chegou ao desenho de ilhas. */
  private archipelagoPending = false;
  /**
   * Medição do passo por parte (0.1a da fatia). Só mede, com relógio próprio; null = desligada (o jogo normal).
   * Ligada pelo worker só no build de medição (`VITE_MEDIR=1`).
   */
  profiler: StepProfiler | null = null;

  constructor(
    private post: Post,
    private now: () => number = () => performance.now(),
    geology?: (core: SimulationCore) => GeologyPort,
  ) {
    this.geology = geology ? geology(this) : new LocalGeology(this, now);
  }

  /** A tectônica do motor no próprio relógio (testes); no ajudante, null. */
  get tectonics(): Tectonics | null {
    return this.geology instanceof LocalGeology ? (this.geology.engine?.tectonics ?? null) : null;
  }

  private send(msg: FromWorker): void {
    const p = this.profiler;
    p?.enter('post');
    this.post(msg, transferables(msg));
    p?.leave();
  }

  /**
   * Cópia do chão para a maquete. Só leitura: nenhum passo do mundo muda por causa disso. Em pedaços com o
   * relógio esperando (0.1b): a cópia é toda do mesmo passo.
   */
  private *maqueteSnapshotSteps(id: number): Steps {
    const world = this.world;
    if (!world) return;
    this.jobPart = 'loopRest';
    const count = world.cellCount;
    const height = new Int16Array(count), cover = new Uint8Array(count), state = new Uint8Array(count), deposit = new Uint8Array(count), ice = new Uint8Array(count), temp = new Int8Array(count), volcano = new Uint8Array(count);
    const ground = this.disasters?.ground;
    for (let c = 0; c < count; c++) {
      height[c] = Math.max(-32000, Math.min(32000, Math.round(world.heightAboveSea(c))));
      cover[c] = ground ? Math.round((ground.cover[c] as number) * 255) : 255;
      state[c] = ground ? (ground.state[c] as number) : 0;
      temp[c] = Math.max(-127, Math.min(127, Math.round(world.temperature[c] as number)));
      if (c % (STEP_CELLS * 4) === STEP_CELLS * 4 - 1) yield;
    }
    deposit.set(world.deposit);
    ice.set(world.ice);
    for (const v of this.disasters?.volcanoes ?? []) if (!v.extinct) volcano[v.cell] = v.awake ? 2 : 1;
    const life = this.ecology ? this.ecology.snapshot() : new Uint16Array(0);
    // Marcas de impacto (célula, tamanho, semente, água, neve): a chuva enche o fundo depois de um ano onde chove o bastante.
    const list = this.disasters?.marks ?? [], marks = new Int32Array(list.length * 5);
    list.forEach((k, i) => {
      const wet = this.clock.tick - k.tick > TICKS_PER_YEAR * CRATER_ART.wetYears && (world.precipitation[k.cell] as number) >= 400 && !world.ice[k.cell];
      const snow = !!world.ice[k.cell] || (world.temperature[k.cell] as number) < -2;
      marks.set([k.cell, k.size, k.seed | 0, wet ? 1 : 0, snow ? 1 : 0], i * 5);
    });
    this.send({ type: 'maqueteSnapshot', id, seedText: world.params.seedText, height, cover, state, deposit, ice, temp, volcano, life, lifeBlocks: this.ecology?.nb ?? 0, marks });
  }

  handle(msg: ToWorker): void {
    const p = this.profiler;
    p?.beginMessage();
    // Mensagem no meio de um trabalho em pedaços: ele termina antes (o mundo não fica pela metade). O mundo
    // novo descarta tudo; velocidade e ritmo não leem o mundo.
    if (msg.type !== 'newWorld' && msg.type !== 'speed' && msg.type !== 'pace' && msg.type !== 'resetWorst') this.finishJob();
    this.handleMessage(msg);
    p?.endMessage(msg.type);
  }

  private handleMessage(msg: ToWorker): void {
    switch (msg.type) {
      case 'newWorld':
        this.newWorld(msg.seedText, msg.n, msg.kind);
        break;
      case 'brush':
        this.brush(msg);
        break;
      case 'plateRate':
        this.plateRate = Math.max(0, Math.min(1, msg.rate));
        if (this.world) this.geology.send({ type: 'rate', world: this.worldId, tick: this.clock.tick, rate: this.plateRate });
        break;
      case 'layers':
        this.setLayers(msg.layers);
        break;
      case 'disaster':
        if (this.world && this.disasters) {
          this.applyDisasters(this.disasters.trigger(msg.kind, msg.point, this.clock.tick, msg.strength));
          this.flushPaint(Infinity);
        }
        break;
      case 'life':
        this.lifeCommand(msg);
        break;
      case 'people':
        this.peopleCommand(msg);
        break;
      case 'lifeMap':
        this.lifeMap(msg.species);
        break;
      case 'disasterFrequency':
        this.disasterFrequency = Math.max(0, Math.min(FREQUENCIES.length - 1, Math.round(msg.level)));
        if (this.disasters) this.disasters.frequency = this.disasterFrequency;
        break;
      case 'climateControl':
        this.climateTarget = Math.max(CONTROL_MIN, Math.min(CONTROL_MAX, msg.control));
        if (!this.world) this.climateControl = this.climateGlide = this.climateTarget;
        break;
      case 'pace':
        this.clock.pace = Math.max(MAQUETE_PACE, Math.min(1, msg.pace));
        break;
      case 'speed':
        // A velocidade espera a rocha que está caindo (T8): o botão já mostra a escolha, o mundo não muda.
        if (holdsSpeedChange(this.clock.speed, msg.speed, this.disasters?.fallingUntil() ?? -1, this.clock.tick)) {
          this.heldSpeed = msg.speed;
          this.heldSince ??= this.now();
        } else {
          this.clock.speed = msg.speed;
          this.heldSpeed = null;
          this.heldSince = null;
        }
        this.postClock(true);
        break;
      case 'query':
        this.query(msg.id, msg.point);
        break;
      case 'maqueteSnapshot':
        // Vira trabalho em pedaços nas próximas voltas do laço (o relógio espera por ele).
        if (this.world) this.extraJobs.push(this.maqueteSnapshotSteps(msg.id));
        break;
      case 'resetWorst':
        this.work.worstGeology = 0;
        break;
      case 'forceRupture':
        // Racha no passo atual; o mundo rachado aparece APPLY_DELAY_TICKS passos depois.
        // No próximo passo: o atual já rodou e o motor pode já ter dito ao relógio que terminou ele
        // (uma recomposição com o passo atual chegaria tarde demais para um ajudante atrasado).
        if (this.world) this.geology.send({ type: 'rupture', world: this.worldId, tick: this.clock.tick + 1 });
        break;
    }
  }

  private newWorld(seedText: string, n: number, kind: WorldKind = 'standard'): void {
    const t0 = this.now();
    const stagesMs: Record<string, number> = {};
    let current = '';
    let mark = t0;
    const stage = (name: string, fraction = 0): void => {
      if (name !== current) {
        const t = this.now();
        if (current) stagesMs[current] = t - mark;
        current = name;
        mark = t;
      }
      this.send({ type: 'progress', stage: name, fraction: overallProgress(name, fraction) });
    };
    // Solta o mundo antigo antes de gerar o novo: no celular, ter os dois na memória ao mesmo
    // tempo força o coletor de lixo e deixa a geração bem mais lenta.
    this.world = null;
    this.disasters = null;
    this.geology.stop();
    this.buffers = null;
    this.colors = new Uint8Array(0);
    this.worldId++;
    this.pending = [];
    this.job = null;
    this.jobFor = -1;
    this.preDoneFor = -1;
    this.previewWanted = null;
    this.extraJobs = [];
    this.pendingPaint.clear();
    this.regionQueue = [];
    this.impacts = [];
    this.impactPreviewTick = -Infinity;
    this.shownCooling = 0;
    this.brushLog = [];
    this.engineTick = 0;
    this.stats = null;
    stage('grade');
    if (!this.grid || this.grid.n !== n) this.grid = new CubeSphere(n);
    const world = createWorld({ seedText, seed: seedFrom(seedText), n, seaLevel: 0, landFraction: 0.3, kind }, this.grid, stage, this.geology.pool);
    this.archipelagoPending = kind === 'archipelago';
    stage('cores');
    this.world = world;
    this.disasters = new Disasters(world);
    this.disasters.frequency = this.disasterFrequency;
    this.ecology = null;
    this.people = null;
    // Cones dos vulcões do começo (R7): fazem parte do mundo que nasce (antes das cores e do motor).
    for (const t of this.disasters.takeInitialTerrain()) applyTerrainDeltas(world, t.cells, t.deltas);
    this.colors = new Uint8Array(world.cellCount * 4);
    buildColors(world, this.colors, undefined, this.layers, this.disasters.ground);
    // A vida nasce com o mundo pronto (relevo dos vulcões e biomas já no lugar).
    this.ecology = new Ecology(world, this.disasters.ground);
    // Os povos (M4) nascem com a vida: poucos bandos nos melhores lugares.
    this.people = new People(world, this.ecology, this.disasters.ground);
    this.chronicle = new Chronicle();
    this.firstFire = false;
    this.warming = 0;
    this.warmingNoted = 0;
    this.pangea = false;
    this.cellRef = new Int32Array(world.cellCount);
    for (let c = 0; c < world.cellCount; c++) this.cellRef[c] = c;
    stagesMs[current] = this.now() - mark;
    const generationMs = this.now() - t0;
    this.clock.tick = 0;
    this.drift = 0;
    // Mundo novo já nasce com a temperatura escolhida (sem caminhada).
    this.climateControl = this.climateGlide = this.climateTarget;
    this.platesMoving = false;
    const motion = world.plates.map((p) => {
      const speed = Math.hypot(p.omega[0], p.omega[1], p.omega[2]);
      const axis: Vec3 = speed > 0 ? [p.omega[0] / speed, p.omega[1] / speed, p.omega[2] / speed] : [0, 1, 0];
      return { axis, speed, center: [p.center[0], p.center[1], p.center[2]] as Vec3 };
    });
    this.shown = { angles: motion.map(() => 0), speeds: motion.map((m) => m.speed), drift: 0 };
    // O motor da geologia começa com o mundo recém-gerado; a tectônica nasce no primeiro passo
    // com placas ligadas.
    this.geology.start(
      { world: this.worldId, params: world.params, plates: world.plates, arrays: worldArrays(world), rate: this.plateRate, layers: this.layers, climateControl: this.climateControl },
      this.grid,
    );
    this.send({
      type: 'world',
      info: {
        n,
        cellCount: world.cellCount,
        seedText,
        seed: world.params.seed,
        kind,
        generationMs,
        stagesMs,
        helperShare: this.geology.pool?.helperShare ?? 0,
        landCenter: landCenter(world),
        plates: motion,
      },
      // Cópia: o worker continua com as próprias cores; a cópia vai transferida.
      colors: this.colors.slice(),
      plateCells: packPlates(world),
      deposits: world.deposit.slice(),
    });
    this.postClock(true);
  }

  /** O motor informou onde estão os buffers do mundo atual. */
  onGeologyBuffers(buffers: GeologyBuffers): void {
    if (buffers.world === this.worldId) this.buffers = buffers;
  }

  /** Resposta do motor: andou até um passo, ou terminou uma recomposição. */
  onGeologyEvent(event: GeologyEvent): void {
    if (event.type === 'error') throw new Error(event.message);
    if (event.type === 'progress') {
      if (event.world === this.worldId) this.engineTick = Math.max(this.engineTick, event.tick);
      return;
    }
    if (event.result.world === this.worldId) {
      this.pending.push(event.result);
      const r = event.result;
      this.profiler?.noteHelper({ kind: r.kind === 'climate' ? 'clima' : 'recomposição', platesMs: r.platesMs, climateMs: r.climateMs, colorsMs: r.colorsMs });
    }
  }

  private brush(msg: Extract<ToWorker, { type: 'brush' }>): void {
    const t0 = this.now();
    const done = this.stroke(msg.tool, msg.point, msg.radius, msg.dt);
    if (!done) return;
    const brushMs = this.now() - t0;
    this.send(done.revealed ? { type: 'patch', patches: done.patches, brushMs, deposits: done.revealed } : { type: 'patch', patches: done.patches, brushMs });
  }

  /**
   * Uma pincelada (do jogador ou de um desastre, ex.: erupção que ergue o terreno): muda o mundo, grava
   * na placa e devolve os remendos de cor (e as jazidas, se revelou petróleo).
   */
  private stroke(tool: Tool, point: Vec3, radius: number, dt: number): { patches: Patch[]; revealed: Uint8Array | null } | null {
    const world = this.world;
    if (!world) return null;
    const { region, revealed } = applyBrush(world, tool, point, radius, dt);
    return this.commitRegion(world, region, revealed);
  }

  /** Pincelada de um desastre (ex.: erupção que ergue o terreno): sem pintar; devolve o que repintar. */
  private strokeQuiet(tool: Tool, point: Vec3, radius: number, dt: number): { painted: number[]; revealed: boolean } | null {
    const world = this.world;
    if (!world) return null;
    const { region, revealed } = applyBrush(world, tool, point, radius, dt);
    return this.recordRegion(world, region, revealed);
  }

  /** Relevo mudado por um desastre, sem pintar (a repintura vai para o fim da volta, `flushPaint`). */
  private terrainQuiet(cells: readonly number[], deltas: readonly number[], local = false): { painted: number[]; revealed: boolean } | null {
    const world = this.world;
    if (!world || !cells.length) return null;
    const { region, revealed } = applyTerrainDeltas(world, cells, deltas, local);
    return this.recordRegion(world, region, revealed);
  }

  /** O que uma mudança de relevo faz depois de aplicada: crosta, registro na placa, motor e cores. */
  private commitRegion(world: WorldState, region: number[], revealed: number[]): { patches: Patch[]; revealed: Uint8Array | null } {
    const { painted } = this.recordRegion(world, region, revealed);
    this.paint(painted);
    const patches = makePatches(this.colors, world.params.n, dirtyRects(world.grid, painted));
    // Petróleo revelado: a tela recebe as jazidas de novo (raro: só quando o Rebaixar acha petróleo).
    return { patches, revealed: revealed.length ? world.deposit.slice() : null };
  }

  /** A parte de `commitRegion` que muda o mundo (crosta, registro na placa, motor); devolve o anel a repintar. */
  private recordRegion(world: WorldState, region: number[], revealed: number[]): { painted: number[]; revealed: boolean } {
    const revealedSet = new Set(revealed);
    // A pincelada fica gravada na placa: anda junto quando ela se mover. Vai para o motor com o passo
    // em que aconteceu e fica guardada até a próxima recomposição aparecer (que ainda não a tem).
    const count = region.length;
    const delta: BrushDelta = {
      cells: Int32Array.from(region),
      plate: new Uint8Array(count),
      ref: new Int32Array(count),
      elevation: new Float32Array(count),
      crust: new Uint8Array(count),
      iceMode: new Uint8Array(count),
      reveal: new Uint8Array(count),
    };
    for (let k = 0; k < count; k++) {
      const c = region[k] as number;
      world.crust[c] = world.heightAboveBase(c) > CONTINENTAL_DEPTH ? Crust.Continental : Crust.Oceanic;
      delta.plate[k] = world.plate[c] as number;
      delta.ref[k] = this.cellRef[c] as number;
      delta.elevation[k] = world.elevation[c] as number;
      delta.crust[k] = world.crust[c] as number;
      delta.iceMode[k] = world.iceMode[c] as number;
      delta.reveal[k] = revealedSet.has(c) ? 1 : 0;
    }
    this.brushLog.push({ tick: this.clock.tick, delta });
    this.geology.send({ type: 'brush', world: this.worldId, tick: this.clock.tick, delta });
    return { painted: withRing(world.grid, region), revealed: revealed.length > 0 };
  }

  /** Repinta as células dadas (com a vegetação e os estados dos desastres, e a camada de tensão). */
  private paint(cells: readonly number[]): void {
    const world = this.world;
    if (!world) return;
    buildColors(world, this.colors, cells, this.layers, this.disasters?.ground);
    if (this.layers.stress && !this.layers.resources) this.tintStressCells(cells);
  }

  /** Camada "Ver tensão" (T11): as células de fronteira nas cores da tensão do trecho delas. */
  private tintStressCells(cells?: Iterable<number>): void {
    const world = this.world;
    if (!world || !this.disasters) return;
    if (this.stressBuf.length !== world.cellCount) this.stressBuf = new Float32Array(world.cellCount);
    this.disasters.stressMap(this.stressBuf);
    const all = cells ?? world.boundary.keys();
    for (const c of all) if (world.boundary[c]) tintStress(this.colors, c, this.stressBuf[c] as number);
  }

  /** Tensão mudou (ela sobe todo ano): repinta as fronteiras com a camada ligada. */
  private refreshStress(): void {
    const world = this.world;
    if (!world || !this.layers.stress || this.layers.resources) return;
    const p = this.profiler;
    p?.enter('stress');
    this.refreshStressCells(world);
    p?.leave();
  }

  private refreshStressCells(world: WorldState): void {
    const cells: number[] = [];
    for (let c = 0; c < world.cellCount; c++) if (world.boundary[c]) cells.push(c);
    this.paint(cells);
    // Seca e volta da vegetação mudam aos poucos: a tela troca a cor suavemente (B3). Fogo, lava e o resto valem na hora.
    const ground = this.disasters?.ground;
    const slow: number[] = [], now: number[] = [];
    for (const c of cells) {
      const st = ground ? (ground.state[c] as number) : 0;
      if (st === CellState.Heat || st === CellState.None) slow.push(c); else now.push(c);
    }
    if (slow.length) this.send({ type: 'patch', patches: makePatches(this.colors, world.params.n, dirtyRects(world.grid, slow)), brushMs: -1, fade: true });
    if (now.length) this.send({ type: 'patch', patches: makePatches(this.colors, world.params.n, dirtyRects(world.grid, now)), brushMs: -1 });
  }

  /** Aplica o que os desastres fizeram: relevo erguido, marcas novas ou vencidas, e avisa a tela. */
  private applyDisasters(o: DisasterOutcome): void {
    const world = this.world;
    if (!world) return;
    const p = this.profiler;
    p?.enter('disasterApply');
    this.applyDisastersTo(world, o);
    p?.leave();
  }

  private applyDisastersTo(world: WorldState, o: DisasterOutcome): void {
    // O relevo e o gelo mudam já; a repintura deles vai para o fim da volta do laço, junto com o aviso (0.1b).
    const painted: number[] = [];
    let deposits = false;
    for (const u of o.uplifts) {
      const done = this.strokeQuiet(Tool.Raise, u.point, u.radius, u.meters / RAISE_RATE);
      if (!done) continue;
      painted.push(...done.painted);
      deposits ||= done.revealed;
    }
    for (const t of o.terrain) {
      const done = this.terrainQuiet(t.cells, t.deltas, t.local);
      if (done) painted.push(...done.painted);
    }
    // Meteoro gigante: o planeta esfria por um tempo, chegando aos poucos (o relógio acompanha, E6).
    for (const w of o.winters) this.impacts.push({ tick: this.clock.tick, amount: w.amount, years: w.years });
    // Gelo derretido (ou voltando ao clima): muda o modo do gelo e grava na placa como o pincel de gelo.
    for (const ice of o.ice) {
      for (const c of ice.cells) world.iceMode[c] = ice.mode;
      // Só o gelo muda (relevo igual): clima refeito em volta de cada célula (F4).
      const done = this.terrainQuiet(ice.cells, ice.cells.map(() => 0), true);
      if (done) painted.push(...done.painted);
    }
    // A aparência das células (fogo andando, onda, vegetação voltando) é repintada uma vez por laço do
    // relógio, juntando os passos: a 20× seriam 240 mensagens por segundo (`flushPaint`).
    for (const c of o.marked) this.pendingPaint.add(c);
    const entry: { cells: number[]; deposits: boolean; msg: FromWorker | null } = { cells: painted, deposits, msg: null };
    if (painted.length) this.regionQueue.push(entry);
    for (const e of o.events) {
      // Fogo de raio, de lava ou de meteoro ensina o fogo a quem está perto (a "Piromania", M4).
      if (this.people && (e.kind === DisasterKind.Fire || e.kind === DisasterKind.Volcano || e.kind === DisasterKind.Meteor)) this.people.noteFires([world.grid.pointToCellOf(e.point)]);
      if (e.impactTick !== undefined) e.fallDone = this.clock.backlog / Math.max(1, e.impactTick - e.tick);
      // Desastre grande entra na Crônica.
      if (e.notable) this.chronicle.add(this.ecology?.year ?? 0, 'desastre', world.grid.pointToCellOf(e.point), [DISASTER_NAMES[e.kind]], `${e.label}${e.manual ? ', pela mão de deus' : ''}`);
    }
    // Depois do remendo com a cratera: a tela recebe os dois juntos e o impacto cai no mesmo quadro.
    if (o.events.length || o.impacts.length) {
      entry.msg = { type: 'disasters', events: o.events, impacts: o.impacts };
      if (!painted.length) this.regionQueue.push(entry);
    }
  }

  /** Manda à tela onde estão os furacões (enquanto houver algum, e uma vez quando o último acaba). */
  private postStorms(): void {
    const views = [...(this.disasters?.stormViews() ?? []).map((v) => ({ ...v, kind: 0 })), ...(this.disasters?.dustViews() ?? []).map((v) => ({ ...v, kind: 1 }))];
    if (!views.length && !this.stormsShown) return;
    // Pausado e sem nada novo: nada a mandar.
    if (views.length === this.stormsShown && this.clock.tick === this.stormsTick) return;
    this.stormsShown = views.length;
    this.stormsTick = this.clock.tick;
    const data = new Float32Array(views.length * STORM_FLOATS);
    views.forEach((v, k) => data.set([v.id, v.point[0], v.point[1], v.point[2], v.radius, v.power, v.kind], k * STORM_FLOATS));
    this.post({ type: 'storms', storms: data }, [data.buffer as ArrayBuffer]);
  }

  /**
   * Repinta e manda as células que os desastres mudaram desde a última vez: primeiro o relevo dos desastres,
   * em ordem e cada um com o seu aviso; depois as marcas, em pedaços. Só cores (0.1b): com a volta do laço
   * passando de `budget` ms (contados do começo dela), o resto fica para a próxima volta.
   */
  private flushPaint(budget = PAINT_BUDGET_MS): void {
    this.postStorms();
    const world = this.world;
    if (!world) return;
    const n = world.params.n;
    while (this.regionQueue.length) {
      const e = this.regionQueue.shift() as { cells: number[]; deposits: boolean; msg: FromWorker | null };
      if (e.cells.length) {
        this.paint(e.cells);
        const patches = makePatches(this.colors, n, dirtyRects(world.grid, e.cells));
        this.send(e.deposits ? { type: 'patch', patches, brushMs: -1, deposits: world.deposit.slice() } : { type: 'patch', patches, brushMs: -1 });
      }
      if (e.msg) this.send(e.msg);
      if (this.now() - this.turnStart >= budget) return;
    }
    const ground = this.disasters?.ground;
    while (this.pendingPaint.size) {
      const cells: number[] = [];
      for (const c of this.pendingPaint) {
        cells.push(c);
        if (cells.length >= STEP_CELLS) break;
      }
      for (const c of cells) this.pendingPaint.delete(c);
      this.paint(cells);
      // Seca e volta da vegetação mudam aos poucos: a tela troca a cor suavemente (B3). Fogo, lava e o resto valem na hora.
      const slow: number[] = [], now: number[] = [];
      for (const c of cells) {
        const st = ground ? (ground.state[c] as number) : 0;
        if (st === CellState.Heat || st === CellState.None) slow.push(c); else now.push(c);
      }
      if (slow.length) this.send({ type: 'patch', patches: makePatches(this.colors, n, dirtyRects(world.grid, slow)), brushMs: -1, fade: true });
      if (now.length) this.send({ type: 'patch', patches: makePatches(this.colors, n, dirtyRects(world.grid, now)), brushMs: -1 });
      if (this.now() - this.turnStart >= budget) return;
    }
  }

  /** Repinta o mundo todo e manda as 6 faces como remendos (brushMs -1: não é pincelada). */
  private sendAllColors(): void {
    const world = this.world;
    if (!world) return;
    buildColors(world, this.colors, undefined, this.layers, this.disasters?.ground);
    if (this.layers.stress && !this.layers.resources) this.tintStressCells();
    const n = world.params.n;
    const faces = [0, 1, 2, 3, 4, 5].map((face) => ({ face, x0: 0, y0: 0, x1: n - 1, y1: n - 1 }));
    this.send({ type: 'patch', patches: makePatches(this.colors, n, faces), brushMs: -1 });
  }

  /**
   * A recomposição feita no passo `r.tick` aparece no passo `tick`: copia o mundo do motor, refaz por cima
   * as pinceladas que vieram depois dela e manda tudo à tela. Em pedaços (0.1b): o relógio fica parado
   * enquanto isto roda (`canStep`), nenhum passo acontece no meio, e o estado é o mesmo de uma vez só.
   */
  private *applyResultSteps(r: GeologyResult, tick: number): Steps {
    const world = this.world;
    const buffers = this.buffers;
    if (!world || !buffers) return;
    this.profiler?.noteApplied(r.kind === 'climate' ? 'climate' : 'recompose');
    const t0 = this.now();
    const before = r.kind === 'climate' ? this.colors.slice() : null;
    // O chão dos desastres e os vulcões andam com a crosta: guarda a identidade das células de antes.
    const ground = this.disasters?.ground;
    const moveGround = !before && !!ground && (ground.active.size > 0 || ground.rockCells.size > 0);
    const oldPlate = moveGround ? world.plate.slice() : null;
    const oldRef = moveGround ? this.cellRef.slice() : null;
    const slot = buffers.slots[r.slot];
    if (!slot) return;
    this.jobPart = 'recompCopy';
    for (const k of COMPOSED_FIELDS) world[k].set(slot.arrays[k] as never);
    forgetResourceHalo(world);
    this.colors.set(slot.colors);
    this.cellRef.set(slot.cellRef);
    world.climateOffset = r.climateOffset;
    world.seaLevel = r.seaLevel;
    yield;
    this.jobPart = 'recompClimate';
    // O motor fez este clima com o controle de temperatura que valia lá atrás (o resultado aparece
    // APPLY_DELAY_TICKS depois); se a tela já mostra outro valor (a prévia do controle), ela é reaplicada
    // por cima. Sem isso o mundo voltava para a temperatura antiga e a "animação reiniciava" (C2).
    const cooling = impactCooling(tick, this.impacts) - this.warming;
    // O motor não tem o frio de impacto: durante o inverno, ele vai por cima aqui.
    const reapply = r.control !== this.climateControl || cooling > 0;
    // As cores do motor batem com o clima dele: reaplicando por cima, só as células que mudaram de bioma
    // ou gelo (e o anel) são repintadas, como na prévia (B1, teste da adf001ea; antes o mundo todo, ~60 ms).
    const marks = reapply ? new Uint8Array(world.cellCount) : null;
    const seaMoved = marks ? yield* applyClimateOffsetSteps(world, climateOffsetAt(tick, this.climateControl), cooling, marks) : false;
    this.shownCooling = cooling;
    // Do mesmo jeito, as cores foram pintadas com as visões que valiam lá atrás: se o jogador ligou ou
    // desligou uma visão no meio, repinta com as de agora (senão a visão "desligava sozinha", E9/E5).
    const fullPaint = seaMoved || !sameLayers(r.layers, this.layers);
    const climateCells = !fullPaint && marks ? expandMarks(world.grid, marks) : null;
    this.brushLog = this.brushLog.filter((b) => b.tick >= r.tick);
    let brushed: number[] | null = null;
    if (!before) {
      world.plates = r.plates;
      this.jobPart = 'recompRemap';
      if (oldPlate && oldRef && this.disasters) {
        const n = world.cellCount;
        const cellRef = this.cellRef;
        const moved = yield* this.disasters.remapSteps(
          (c) => (oldPlate[c] as number) * n + (oldRef[c] as number),
          keyIndex(world.plate, cellRef, slot.keyHead, slot.keyNext),
          this.people?.cells() ?? [],
        );
        yield;
        // Os povos vão junto com o chão deles (M4): a aldeia, os campos e as trilhas andam com a placa.
        this.people?.remap(moved);
      }
      this.ecology?.worldMoved();
      this.shown = { angles: r.angles, speeds: r.motion.map((m) => m.speed), drift: r.drift };
      this.platesMoving = true;
      yield;
    }
    this.jobPart = 'recompBrushes';
    if (this.brushLog.length) brushed = withRing(world.grid, yield* this.replayBrushesSteps(world, slot));
    // A vaga do motor fica livre só agora: as pinceladas leem o índice dela (0.1b).
    this.geology.send({ type: 'consumed', world: this.worldId, index: r.index });
    if (!before) {
      yield;
      // Fronteiras novas para a tensão (usa o sorteio).
      this.jobPart = 'recompOverlay';
      this.disasters?.onRecompose();
      this.checkArchipelago(world, tick);
    }
    yield;
    // As cores (clima por cima, pinceladas, marcas, tensão): a simulação não as lê.
    this.jobPart = 'recompPaint';
    if (fullPaint) yield* this.paintSteps(world, null);
    else if (climateCells) yield* this.paintSteps(world, climateCells);
    if (brushed) yield* this.paintSteps(world, brushed);
    yield* this.overlaySteps(world);
    if (before) {
      // Só o clima mudou: a tela recebe só os pedaços com cor nova (gelo e biomas que andaram).
      const changed = yield* this.changedSteps(world, before);
      if (changed.length) this.send({ type: 'patch', patches: makePatches(this.colors, world.params.n, dirtyRects(world.grid, changed)), brushMs: -1, fade: true });
      this.work.climateUpdates++;
      this.work.climateUpdateMs += r.climateMs + r.colorsMs;
      return;
    }
    this.jobPart = 'recompPatches';
    const n = world.params.n;
    // Uma face por pedaço (as cores não mudam no meio: o relógio espera e a repintura não roda).
    const patches: Patch[] = [];
    for (let face = 0; face < 6; face++) {
      patches.push(...makePatches(this.colors, n, [{ face, x0: 0, y0: 0, x1: n - 1, y1: n - 1 }]));
      yield;
    }
    this.send({ type: 'recomposed', patches, plateCells: r.plateCells, angles: r.angles, plates: r.motion, deposits: world.deposit.slice() });
    const w = this.work;
    w.plates += r.platesMs;
    w.climate += r.climateMs;
    w.colors += r.colorsMs;
    const applyMs = this.now() - t0;
    w.send += applyMs;
    w.recompositions++;
    this.geologyMs = r.platesMs + r.climateMs + r.colorsMs + applyMs;
    w.worstGeology = Math.max(w.worstGeology, this.geologyMs);
    this.stats = r.stats;
  }

  /** Repinta as células dadas (null: o mundo todo, com a tensão), em pedaços. */
  private *paintSteps(world: WorldState, cells: readonly number[] | null): Steps {
    const ground = this.disasters?.ground;
    const count = cells ? cells.length : world.cellCount;
    for (let from = 0; from < count; from += STEP_CELLS) {
      const to = Math.min(count, from + STEP_CELLS);
      if (cells) buildColors(world, this.colors, cells.slice(from, to), this.layers, ground);
      else buildColors(world, this.colors, range(from, to), this.layers, ground);
      yield;
    }
    if (!cells && this.layers.stress && !this.layers.resources) this.tintStressCells();
  }

  /**
   * Vegetação e estados dos desastres e camada de tensão por cima das cores do mundo todo vindas do
   * ajudante (que não tem o chão): repinta só as células com algo (sem mandar), em pedaços.
   */
  private *overlaySteps(world: WorldState): Steps {
    const ground = this.disasters?.ground;
    if (ground && ground.active.size) yield* this.paintSteps(world, [...ground.active]);
    // A rocha dos vulcões também (o ajudante pinta sem ela).
    if (ground && ground.rockCells.size) yield* this.paintSteps(world, [...ground.rockCells]);
    if (this.layers.stress && !this.layers.resources) this.tintStressCells();
  }

  /** Células com cor diferente da cópia `before` (do mundo todo), em pedaços. */
  private *changedSteps(world: WorldState, before: Uint8Array): Steps<number[]> {
    const changed: number[] = [];
    for (let from = 0; from < world.cellCount; from += STEP_CELLS * 8) {
      const to = Math.min(world.cellCount, from + STEP_CELLS * 8);
      for (let c = from; c < to; c++) {
        const o = c * 4;
        if (before[o] !== this.colors[o] || before[o + 1] !== this.colors[o + 1] || before[o + 2] !== this.colors[o + 2] || before[o + 3] !== this.colors[o + 3]) changed.push(c);
      }
      yield;
    }
    return changed;
  }

  /**
   * Arquipélago: chegou ao desenho de ilhas, as placas desligam sozinhas, uma vez (decisão do usuário,
   * 2026-11-04). Se o jogador ligar de novo, elas andam: o jogo não desliga outra vez.
   */
  private checkArchipelago(world: WorldState, tick: number): void {
    if (!this.archipelagoPending || !archipelagoReached(world)) return;
    this.archipelagoPending = false;
    this.plateRate = 0;
    this.geology.send({ type: 'rate', world: this.worldId, tick, rate: 0 });
    this.send({ type: 'platesStopped' });
  }

  /**
   * Pinceladas feitas depois da recomposição que acabou de aparecer: valem de novo sobre ela. Devolve as
   * células mexidas (quem chama pinta o anel delas).
   */
  private *replayBrushesSteps(world: WorldState, slot: GeologySlot): Steps<number[]> {
    const n = world.cellCount;
    const shown = new Map<number, { elevation: number; crust: number; reveal: number }>();
    const region = new Set<number>();
    let done = 0;
    for (const { delta } of this.brushLog) {
      for (let k = 0; k < delta.cells.length; k++) {
        const key = (delta.plate[k] as number) * n + (delta.ref[k] as number);
        const reveal = (delta.reveal[k] as number) | (shown.get(key)?.reveal ?? 0);
        shown.set(key, { elevation: delta.elevation[k] as number, crust: delta.crust[k] as number, reveal });
        world.iceMode[delta.cells[k] as number] = delta.iceMode[k] as number;
        region.add(delta.cells[k] as number);
      }
      done += delta.cells.length;
      if (done >= STEP_CELLS) { done = 0; yield; }
    }
    // As células da composição nova que mostram cada ponto pincelado, pelo índice do ajudante (0.1b), em
    // ordem crescente como na varredura do mundo inteiro que havia aqui.
    const index = keyIndex(world.plate, this.cellRef, slot.keyHead, slot.keyNext);
    const hits: number[] = [];
    for (const key of shown.keys()) index.each(key, (c) => { if ((this.cellRef[c] as number) >= 0) hits.push(c); });
    hits.sort((a, b) => a - b);
    yield;
    let done2 = 0;
    for (const c of hits) {
      if (++done2 % STEP_CELLS === 0) yield;
      const hit = shown.get((world.plate[c] as number) * n + (this.cellRef[c] as number)) as { elevation: number; crust: number; reveal: number };
      world.elevation[c] = hit.elevation;
      world.crust[c] = hit.crust;
      if (hit.reveal && world.deposit[c]) world.deposit[c] = (world.deposit[c] as number) | REVEALED_BIT;
      region.add(c);
    }
    const cells = [...region];
    yield;
    yield* updateWaterDistanceSteps(world, cells);
    yield;
    yield* updateClimateSteps(world, cells);
    return cells;
  }

  /** Anda o controle aplicado rumo ao escolhido (tempo real, também pausado) e refaz o clima a cada degrau. */
  private glideClimate(dt: number): void {
    if (!this.world || this.climateGlide === this.climateTarget) return;
    this.climateGlide = glideToward(this.climateGlide, this.climateTarget, Math.min(dt, 0.25));
    if (Math.abs(this.climateGlide - this.climateControl) >= CONTROL_APPLY_STEP || this.climateGlide === this.climateTarget) {
      this.setClimateControl(this.climateGlide);
    }
  }

  /**
   * Controle de temperatura global (T7): vale a partir do passo atual no motor; a tela vê já uma prévia
   * feita aqui (o resultado do motor chega depois e é o mesmo cálculo).
   */
  private setClimateControl(control: number): void {
    this.climateControl = control;
    if (!this.world) return;
    this.geology.send({ type: 'climate', world: this.worldId, tick: this.clock.tick, control: this.climateControl });
    this.previewClimate(this.clock.tick);
  }

  /** Inverno de impacto: refaz o clima a cada CONTROL_APPLY_STEP °C de frio a mais ou a menos. */
  private *followImpactsSteps(tick: number): Steps {
    if (!this.impacts.length) return;
    this.jobPart = 'impacts';
    const cooling = impactCooling(tick, this.impacts) - this.warming;
    // No máximo uma vez a cada IMPACT_PREVIEW_TICKS passos e uma por volta do relógio (B1, teste da
    // adf001ea): com vários gigantes juntos o frio anda meio grau por passo; em 20× (ou numa volta que
    // corre muitos passos para alcançar o tempo) eram vários climas refeitos de uma vez, ~50 ms cada, e a
    // data travava ~1 s. A tela mostra um resultado por volta, então o resto ficava sem ser visto.
    const due = tick - this.impactPreviewTick >= IMPACT_PREVIEW_TICKS && !this.impactPreviewedThisLoop;
    if ((due && Math.abs(cooling - this.shownCooling) >= CONTROL_APPLY_STEP) || (cooling === -this.warming && this.shownCooling !== -this.warming)) {
      this.impactPreviewTick = tick;
      this.impactPreviewedThisLoop = true;
      yield* this.previewClimateSteps(tick);
    }
    // Inverno que acabou sai da lista. Acabou o último: o resto de frio (centésimos de grau da rampa de
    // volta) sai também, senão ficava para sempre (B2, teste da adf001ea).
    this.impacts = this.impacts.filter((i) => tick - i.tick < i.years * TICKS_PER_YEAR);
    if (!this.impacts.length && this.shownCooling !== -this.warming) yield* this.previewClimateSteps(tick);
  }

  /**
   * Pede a prévia do clima do passo `tick` (controle, aquecimento): roda como trabalho em pedaços antes do
   * próximo passo (ou no começo da próxima volta do laço), com o relógio parado (0.1b).
   */
  private previewClimate(tick: number): void {
    if (this.world) this.previewWanted = tick;
  }

  /** Clima do passo `tick` (controle + frio de impacto) feito aqui; só as cores novas vão para a tela. */
  private *previewClimateSteps(tick: number): Steps {
    const world = this.world;
    if (!world) return;
    this.jobPart = 'impacts';
    this.shownCooling = impactCooling(tick, this.impacts) - this.warming;
    // Com o mesmo nível do mar, só as células que mudaram de bioma ou gelo (e o anel em volta) e o mar
    // congelado são repintados; mudando o mar, o mundo todo (B1, teste da adf001ea).
    const marks = new Uint8Array(world.cellCount);
    const seaMoved = yield* applyClimateOffsetSteps(world, climateOffsetAt(tick, this.climateControl), this.shownCooling, marks);
    const cells = seaMoved ? null : expandMarks(world.grid, marks);
    yield;
    this.jobPart = 'impactPaint';
    // Só os pedaços com cor nova vão para a tela (a cada meio grau, quase todo o mundo fica igual).
    let changed: number[] = [];
    if (cells) {
      const before = new Uint8Array(cells.length * 4);
      cells.forEach((c, k) => before.set(this.colors.subarray(c * 4, c * 4 + 4), k * 4));
      yield* this.paintSteps(world, cells);
      if (this.layers.stress && !this.layers.resources) this.tintStressCells(cells);
      cells.forEach((c, k) => {
        const o = c * 4;
        const q = k * 4;
        if (before[q] !== this.colors[o] || before[q + 1] !== this.colors[o + 1] || before[q + 2] !== this.colors[o + 2] || before[q + 3] !== this.colors[o + 3]) changed.push(c);
      });
    } else {
      const before = this.colors.slice();
      yield* this.paintSteps(world, null);
      changed = yield* this.changedSteps(world, before);
    }
    if (changed.length) this.send({ type: 'patch', patches: makePatches(this.colors, world.params.n, dirtyRects(world.grid, changed)), brushMs: -1, fade: true });
  }

  /** O que roda antes do passo `tick`, com o relógio parado: as entregas do motor que vencem e o inverno. */
  private *preStepSteps(tick: number): Steps {
    while (this.pending.length && (this.pending[0] as GeologyResult).tick + APPLY_DELAY_TICKS <= tick) {
      yield* this.applyResultSteps(this.pending.shift() as GeologyResult, tick);
    }
    yield* this.followImpactsSteps(tick);
  }

  /**
   * Roda o trabalho em pedaços até acabar ou até o orçamento da volta do laço (`commitBudgetMs`, contado
   * do começo da volta) passar; pelo menos um pedaço por chamada. true: acabou.
   */
  private runJob(budget = this.commitBudgetMs): boolean {
    const p = this.profiler;
    while (this.job) {
      p?.enter(this.jobPart);
      const r = this.job.next();
      p?.leave();
      if (r.done) {
        this.job = null;
        if (this.jobFor >= 0) this.preDoneFor = this.jobFor;
        if (this.jobRecomposes) p?.noteHold(this.now() - this.jobStart);
        return true;
      }
      if (this.now() - this.turnStart >= budget) return false;
    }
    return true;
  }

  /** Começa o próximo trabalho: a prévia pedida (do passo dela) e, se `next` foi dado, o que vem antes dele. */
  private startJob(next: number | null): boolean {
    const extra = this.extraJobs.shift();
    this.jobRecomposes = false;
    if (extra) {
      this.job = extra;
      this.jobFor = -1;
      return true;
    }
    if (this.previewWanted !== null) {
      const tick = this.previewWanted;
      this.previewWanted = null;
      this.job = this.previewClimateSteps(tick);
      this.jobFor = -1;
      return true;
    }
    if (next === null) return false;
    this.jobRecomposes = this.pending.length > 0 && (this.pending[0] as GeologyResult).tick + APPLY_DELAY_TICKS <= next && (this.pending[0] as GeologyResult).kind === 'recompose';
    this.jobStart = this.now();
    this.job = this.preStepSteps(next);
    this.jobFor = next;
    return true;
  }

  /** O passo `next` pode rodar? Antes, o trabalho dele (e a prévia pedida) em pedaços; falta: o relógio espera. */
  private readyFor(next: number): boolean {
    while (this.preDoneFor !== next) {
      if (!this.job) this.startJob(next);
      if (!this.runJob()) return false;
    }
    return true;
  }

  /** Termina já o trabalho em andamento (mensagem que lê ou muda o mundo chegou no meio). */
  private finishJob(): void {
    while (this.job || this.previewWanted !== null || this.extraJobs.length) {
      if (!this.job) this.startJob(null);
      this.runJob(Infinity);
    }
  }

  /** Liga/desliga camadas: repinta o mundo todo e manda as 6 faces como remendos. */
  private setLayers(layers: Layers): void {
    this.layers = layers;
    if (this.world) this.geology.send({ type: 'layers', world: this.worldId, layers });
    this.sendAllColors();
  }

  private query(id: number, point: Vec3): void {
    const world = this.world;
    if (!world) return;
    const c = world.grid.pointToCell(point[0], point[1], point[2]);
    this.send({
      type: 'query',
      id,
      cell: {
        elevation: world.elevation[c] as number,
        biome: world.biome[c] as number,
        water: world.isWater(c),
        ice: world.ice[c] === 1,
        deposit: depositNear(world, c),
        cover: this.disasters?.ground.cover[c] ?? 1,
        state: this.disasters?.ground.state[c] ?? 0,
        level: this.disasters?.ground.levelOf(c) ?? 0,
      },
    });
  }

  /** Memória aproximada da simulação (bytes): mundo, grade, caches, cores e o motor da geologia. */
  memoryBytes(): number {
    const caches = this.grid ? climateCacheBytes(this.grid) + colorCacheBytes(this.grid) : 0;
    const ground = this.disasters?.ground.bytes ?? 0;
    return typedBytes(this.world) + typedBytes(this.grid) + caches + this.colors.byteLength + this.cellRef.byteLength + this.geology.bytes + ground + (this.ecology?.bytes ?? 0) + (this.people?.settlements.length ?? 0) * 200;
  }

  /** Avança o relógio pelo tempo real `dt` (segundos). Chamado pelo laço do worker. */
  advance(dt: number): void {
    const p = this.profiler;
    p?.beginLoop();
    this.turnStart = this.now();
    this.impactPreviewedThisLoop = false;
    p?.enter('glide');
    this.glideClimate(dt);
    p?.leave();
    // O trabalho em pedaços anda também com o relógio parado (pausa), e a prévia pedida começa já.
    if (this.world && (this.job || this.previewWanted !== null || this.extraJobs.length)) {
      if (!this.job) this.startJob(null);
      this.runJob();
    }
    const start = this.now();
    let blocked = false;
    // Máx com o motor no ajudante: o relógio freia conforme a folga acaba, em vez de correr até o limite e
    // ficar parado esperando (não muda o mundo: só quantos passos andam por segundo real).
    let quota = Infinity;
    if (this.clock.speed === 'max' && !this.geology.perTick) {
      const pace = maxSpeedQuota(this.clock.tick - this.engineTick, dt, this.paceCarry);
      quota = pace.quota;
      this.paceCarry = pace.carry;
    }
    if (this.heldSpeed !== null && (this.disasters?.fallingUntil() ?? -1) <= this.clock.tick) {
      this.clock.speed = this.heldSpeed;
      this.heldSpeed = null;
      this.speedWaitMs = this.heldSince === null ? 0 : this.now() - this.heldSince;
      this.heldSince = null;
    }
    if (this.disasters && this.clock.speed !== 0) this.disasters.meteorFall = meteorFallTicks(this.clock.speed, this.ticksWindow.rate);
    const firstTick = this.clock.tick;
    const ran = this.clock.advance(
      dt,
      (tick) => this.stepTick(tick),
      this.now,
      // Nunca mais que APPLY_DELAY_TICKS passos à frente do motor: assim toda recomposição que
      // deve aparecer já chegou. Se o motor atrasar, o relógio espera (o resultado não muda).
      (next) => {
        if (next - firstTick > quota) return false;
        const ok = !this.world || next <= this.engineTick + APPLY_DELAY_TICKS;
        if (!ok) blocked = true;
        // O que vem antes do passo (entregas do motor, inverno), em pedaços: faltando, o relógio espera.
        return ok && (!this.world || this.readyFor(next));
      },
    );
    // Tempo parado esperando o motor (para o "Medir desempenho": o celular acompanha?).
    if (ran > 0 && this.waitingSince) {
      this.work.waitMs += start - this.waitingSince;
      this.waitingSince = 0;
    }
    if (blocked && !this.waitingSince) this.waitingSince = this.now();
    p?.enter('advanceSend');
    if (ran && this.world && !this.geology.perTick) this.geology.send({ type: 'advance', world: this.worldId, tick: this.clock.tick });
    p?.leave();
    // Com trabalho pela metade, a tela não recebe repintura (o mundo não aparece meio movido).
    p?.enter('flushPaint');
    if (!this.job) this.flushPaint();
    p?.leave();
    const w = this.ticksWindow;
    const t = this.now();
    if (!w.since) w.since = t;
    w.ticks += ran;
    this.work.ticks += ran;
    this.work.ms += t - start;
    if (t - w.since >= 500) {
      w.rate = (w.ticks * 1000) / (t - w.since);
      w.ticks = 0;
      w.since = t;
    }
    p?.enter('postClock');
    this.postClock(false);
    p?.leave();
    p?.endLoop(ran);
  }

  private stepTick(tick: number): void {
    if (!this.world) return;
    const p = this.profiler;
    p?.beginStep(tick);
    this.stepWorld(tick);
    p?.endStep();
  }

  private stepWorld(tick: number): void {
    const p = this.profiler;
    if (this.plateRate > 0) {
      this.drift += driftStep(this.plateRate);
      this.platesMoving = true;
    }
    if (this.geology.perTick) {
      p?.enter('engine');
      this.geology.send({ type: 'advance', world: this.worldId, tick });
      p?.leave();
    }
    // As entregas do motor e o inverno deste passo já rodaram antes dele (`readyFor`, em pedaços).
    if (this.disasters) {
      p?.enter('disasters');
      const o = this.disasters.step(tick, this.plateRate);
      if (o) this.applyDisasters(o);
      p?.leave();
      if (tick % (STRESS_REFRESH_YEARS * TICKS_PER_YEAR) === 0) this.refreshStress();
    }
    if (this.ecology) {
      p?.enter('ecology');
      const year = this.ecology.step(tick);
      p?.leave();
      if (year) {
        // O dragão põe fogo onde caça (E7): entra como um incêndio comum, no passo em que o ano fecha.
        if (this.disasters && this.world) {
          p?.enter('disasters');
          const pos = this.world.grid.positions;
          for (const c of year.fires) this.applyDisasters(this.disasters.trigger(DisasterKind.Fire, [pos[c * 3] as number, pos[c * 3 + 1] as number, pos[c * 3 + 2] as number], tick, 1));
          // Os poderes dos míticos (Cthulhu, Azathoth) entram como desastres comuns.
          for (const s of year.strikes) this.applyDisasters(this.disasters.trigger(s.kind as DisasterKind, [pos[s.cell * 3] as number, pos[s.cell * 3 + 1] as number, pos[s.cell * 3 + 2] as number], tick, s.power));
          p?.leave();
        }
        p?.enter('lifePost');
        this.postLife(year);
        p?.leave();
        if (this.people) {
          p?.enter('people');
          this.people.noteFires(year.fires);
          const events = this.people.step(this.ecology.year);
          p?.leave();
          p?.enter('peoplePost');
          this.postPeople(events);
          p?.leave();
          // As marcas dos povos no chão (terreiro, lavoura, trilha) entram na repintura deste mesmo passo, não no próximo.
          if (this.disasters) for (const c of this.disasters.ground.takeChanged()) this.pendingPaint.add(c);
          for (const c of this.people.repaint) this.pendingPaint.add(c);
          this.people.repaint.length = 0;
        }
      }
    }
  }

  /** Poder de deus sobre os povos. */
  private peopleCommand(msg: Extract<ToWorker, { type: 'people' }>): void {
    const pp = this.people, world = this.world;
    if (!pp || !world) return;
    const cell = world.grid.pointToCellOf(msg.point), year = this.ecology?.year ?? 0;
    if (msg.op === 'place') pp.found(cell, 30, year);
    else if (msg.op === 'grant') pp.grant(cell, year);
    else pp.smite(world.grid.cellsInCap(msg.point[0], msg.point[1], msg.point[2], msg.radius));
    this.postPeople([]);
  }

  /** Fim do ano dos povos: povoados, países e avisos para a tela. */
  private postPeople(events: PeopleEvent[]): void {
    const pp = this.people, world = this.world;
    if (!pp || !world) return;
    const pos = world.grid.positions, point = (c: number): Vec3 => [pos[c * 3] as number, pos[c * 3 + 1] as number, pos[c * 3 + 2] as number];
    const list = pp.settlements, out = new Float32Array(list.length * PEOPLE_FLOATS);
    list.forEach((s, i) => { const p = point(s.cell); out.set([s.id, p[0], p[1], p[2], s.pop, s.stage, s.fire ? 1 : 0, s.nation, s.herd, s.fields.length, s.genes[0] as number, s.genes[1] as number], i * PEOPLE_FLOATS); });
    this.profiler?.enter('chronicle');
    this.chronicleFrom(events);
    this.profiler?.leave();
    const pol = pp.polity;
    const nations: NationView[] = pp.nations.map((n) => {
      const st = pol.states.get(n.id);
      return {
        id: n.id, name: n.name, hue: n.hue, capital: n.capital,
        regime: st ? (REGIMES[st.regime] as (typeof REGIMES)[number]).name : 'chefia', leader: st?.leader.name ?? '', philosophy: st ? PHILOSOPHIES[st.leader.philosophy] as string : '',
        chief: st?.chief.name ?? '', legitimacy: st ? Math.round(st.legitimacy) : 0, economy: st ? (ECONOMIES[st.economy] as (typeof ECONOMIES)[number]).name : '',
        tradition: st ? pp.names.label(st.tradition) : '', classes: st ? st.sat.slice() : [], polarization: st?.polarization ?? 0,
      };
    });
    this.profiler?.enter('chronicle');
    const fresh = this.chronicle.takeFresh();
    this.profiler?.leave();
    const chron = fresh.map((e) => ({ id: e.id, year: e.year, kind: e.kind, point: e.cell >= 0 ? point(e.cell) : null, who: e.who, text: e.text }));
    // Guerra (M6): exércitos (peças com posição e número) e trincheiras (com o lado do inimigo e o estágio do mato).
    const W = pp.wars, armies = new Float32Array(W.armies.length * ARMY_FLOATS), trenches = new Float32Array(W.trenches.length * TRENCH_FLOATS);
    W.armies.forEach((a, i) => { const p = point(a.cell); armies.set([a.id, p[0], p[1], p[2], a.nation, a.soldiers, (a.fighting ? 1 : 0) | (a.trench >= 0 ? 2 : 0) | (a.retreat ? 4 : 0) | (pp.tech.era(a.nation) >= Era.Mechanized ? 8 : 0) | (pp.tech.era(a.nation) >= Era.Air ? 16 : 0), a.doctrine, a.morale, a.cell], i * ARMY_FLOATS); });
    W.trenches.forEach((t, i) => {
      const p = point(t.cell), f = point(t.foe), age = pp.year - t.last, used = W.armies.some((a) => a.trench === t.id);
      trenches.set([t.id, p[0], p[1], p[2], f[0], f[1], f[2], used || age < WAR.trenchFresh ? 0 : age < WAR.trenchGrown ? 1 : 2], i * TRENCH_FLOATS);
    });
    const wars = W.wars.map((w) => ({ a: w.a, b: w.b, since: w.since }));
    this.send({ type: 'people', year: pp.year, total: pp.total, settlements: out, nations, armies, trenches, wars, events: events.map((e) => ({ kind: e.kind, point: point(e.cell), year: e.year, note: e.note })), chronicle: chron });
  }

  /** A Crônica (M5): os eventos dos povos e da política do ano entram nela (os menores no resumo da década). */
  private chronicleFrom(events: PeopleEvent[]): void {
    const pp = this.people, ch = this.chronicle;
    if (!pp) return;
    for (const e of events) {
      if (e.kind === 'fogo' && !this.firstFire) { this.firstFire = true; ch.add(e.year, 'piromania', e.cell, [], 'Piromania: pela primeira vez um bando pegou um graveto de um incêndio e dominou o fogo'); continue; }
      if (e.kind === 'pais') { ch.add(e.year, 'pais', e.cell, [e.note.replace(/^nasceu /, '').replace(/ \(.*$/, '')], e.note.charAt(0).toUpperCase() + e.note.slice(1)); continue; }
      const big = (e.kind === 'fome' || e.kind === 'epidemia') && Number(/(\d+)/.exec(e.note)?.[1] ?? 0) >= 150;
      if (big) ch.add(e.year, e.kind as 'fome' | 'epidemia', e.cell, [], e.note.charAt(0).toUpperCase() + e.note.slice(1));
      else if (e.kind === 'aldeia' || e.kind === 'fundacao') ch.note(e.year, 'aldeia', e.cell);
      else if (e.kind === 'rota' || e.kind === 'jazida' || e.kind === 'lavoura' || e.kind === 'rebanho' || e.kind === 'fogo' || e.kind === 'fome' || e.kind === 'epidemia' || e.kind === 'fim') ch.note(e.year, e.kind, e.cell);
    }
    for (const e of pp.polityEvents) {
      const kind = e.kind === 'crise' ? 'acao' : e.kind;
      ch.add(e.year, kind, e.cell, e.who, e.text.charAt(0).toUpperCase() + e.text.slice(1));
    }
    pp.polityEvents.length = 0;
    // Guerra (M6): tudo entra; batalhas só as grandes (a guerra já sorteia poucas).
    for (const e of pp.wars.events) ch.add(e.year, e.kind, e.cell, e.who, e.text.charAt(0).toUpperCase() + e.text.slice(1));
    pp.wars.events.length = 0;
    // As crateras da artilharia ficam no chão, como as do meteoro; as bombas (M7) deixam crateras grandes e fogo na mata em volta.
    for (const c of pp.wars.craters) this.disasters?.addMark(c, WAR.craterSize, this.clock.tick);
    pp.wars.craters.length = 0;
    for (const c of pp.wars.bigCraters) this.disasters?.addMark(c, TECH.bombSize, this.clock.tick);
    for (const c of pp.wars.bombs) this.disasters?.warFire(c, this.clock.tick);
    // Épocas militares e o aquecimento (M7).
    for (const e of pp.tech.events) ch.add(e.year, e.kind, e.cell, e.who, e.text.charAt(0).toUpperCase() + e.text.slice(1));
    pp.tech.events.length = 0;
    const warm = Math.floor(pp.tech.warming * 2) / 2;
    if (warm > this.warmingNoted) { this.warmingNoted = warm; ch.add(pp.year, 'aquecimento', -1, [], `O carvão e o petróleo queimados esquentaram o mundo: +${warm.toLocaleString('pt-BR')} °C na média`); }
    if (Math.abs(pp.tech.warming - this.warming) >= CONTROL_APPLY_STEP) { this.warming = pp.tech.warming; this.previewClimate(this.clock.tick); }
  }

  /** Poder de deus sobre as criaturas: vale no passo em que chega, como os desastres do jogador. */
  private lifeCommand(msg: Extract<ToWorker, { type: 'life' }>): void {
    const eco = this.ecology, world = this.world;
    if (!eco || !world) return;
    if (msg.op === 'trait') eco.setTrait(msg.species, msg.trait, msg.value);
    else if (msg.op === 'place') eco.place(msg.species, world.grid.pointToCellOf(msg.point), msg.count);
    else eco.kill(world.grid.cellsInCap(msg.point[0], msg.point[1], msg.point[2], msg.radius), msg.species);
    this.postLife({ events: [], fires: [], strikes: [] });
  }

  /** Onde a espécie vive: os blocos com mais indivíduos (só leitura). */
  private lifeMap(species: number): void {
    const eco = this.ecology, world = this.world;
    if (!eco || !world || species < 0 || species >= eco.totals.length) return;
    const list: [number, number][] = [];
    for (let b = 0; b < eco.blocks; b++) { const n = eco.blockPopulation(species, b); if (n >= 0.5) list.push([n, b]); }
    list.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const top = list.slice(0, LIFE_MAP_BLOCKS), points = new Float32Array(top.length * LIFE_MAP_FLOATS), pos = world.grid.positions;
    top.forEach(([n, b], i) => { const c = eco.centerCell(b); points.set([pos[c * 3] as number, pos[c * 3 + 1] as number, pos[c * 3 + 2] as number, n], i * LIFE_MAP_FLOATS); });
    this.send({ type: 'lifeMap', species, points });
  }

  /** Fim do ano da ecologia: totais, avisos e míticos para a tela. */
  private postLife(year: EcologyYear): void {
    const eco = this.ecology, world = this.world;
    if (!eco || !world) return;
    const point = (cell: number): Vec3 => [world.grid.positions[cell * 3] as number, world.grid.positions[cell * 3 + 1] as number, world.grid.positions[cell * 3 + 2] as number];
    const mythics = new Float32Array(eco.mythics.length * LIFE_MYTHIC_FLOATS);
    eco.mythics.forEach((m, i) => { const p = point(m.cell); mythics.set([m.id, m.species, p[0], p[1], p[2]], i * LIFE_MYTHIC_FLOATS); });
    this.send({ type: 'life', year: eco.year, totals: Float32Array.from(eco.totals), events: year.events.map((e) => ({ kind: e.kind, species: e.species, point: point(e.cell), year: e.year, ...(e.note ? { note: e.note } : {}) })), mythics, traits: eco.traits.slice() });
  }

  /** Ângulo atual de cada placa (para o desenho), a partir da composição mostrada. */
  private currentAngles(): number[] {
    if (!this.platesMoving) return [];
    const { angles, speeds, drift } = this.shown;
    return angles.map((a, p) => a + (speeds[p] as number) * (this.drift - drift));
  }

  /**
   * O laço do relógio precisa rodar? Só com mundo e tempo correndo; parado, o worker dorme até a
   * próxima mensagem (não acorda 60 vezes por segundo à toa num núcleo que a tela quer usar).
   */
  /**
   * O laço do relógio tem o que fazer: tempo correndo, ou o controle de temperatura deslizando (anda em
   * tempo real também pausado; antes o worker dormia pausado e o clima pulava todo ao soltar, B4).
   */
  get running(): boolean {
    // Trabalho em pedaços pendente (ex.: a cópia para a maquete pedida com o jogo pausado) também mantém o laço.
    return this.world !== null && (this.clock.speed !== 0 || this.climateGlide !== this.climateTarget || this.job !== null || this.extraJobs.length > 0 || this.previewWanted !== null);
  }

  /**
   * Avisa o relógio quando o calendário mudou, no máximo a cada CLOCK_POST_MS (`force`: já, ex.:
   * mudou a velocidade ou nasceu um mundo).
   */
  private postClock(force: boolean): void {
    // Pausado com a temperatura deslizando, o calendário não muda mas o clima sim (linha "clima" do Dados).
    const offset = this.world?.climateOffset ?? 0;
    if (!force && this.clock.tick === this.lastPostedTick && offset === this.lastPostedOffset) return;
    const t = this.now();
    if (!force && t - this.lastPostedAt < CLOCK_POST_MS) return;
    this.lastPostedAt = t;
    this.lastPostedTick = this.clock.tick;
    this.lastPostedOffset = offset;
    this.work.clockMessages++;
    const s = this.stats;
    if (s) {
      this.work.welds = s.welds;
      this.work.fragments = s.fragments;
      this.work.ruptures = s.ruptures;
      // A primeira ruptura do supercontinente entra na Crônica com nome próprio (`docs/07-cronica-nomes.md`).
      if (s.ruptures > 0 && !this.pangea) { this.pangea = true; this.chronicle.add(this.ecology?.year ?? 0, 'pangeia', -1, [], 'Fim da Pangeia: o supercontinente se partiu e os pedaços começaram a se afastar'); }
      this.work.supercontinents = s.supercontinents;
      this.work.cyclePhase = s.cyclePhase;
    }
    this.send({
      type: 'clock',
      tick: this.clock.tick,
      speed: this.heldSpeed ?? this.clock.speed,
      speedWaitMs: this.speedWaitMs,
      ticksPerSecond: this.ticksWindow.rate,
      geologyMs: this.geologyMs,
      memoryMb: this.memoryBytes() / 1e6,
      angles: this.currentAngles(),
      work: { ...this.work },
      climate: this.world ? { offset: this.world.climateOffset, seaLevel: this.world.seaLevel } : { offset: 0, seaLevel: 0 },
    });
  }
}

export { packPlates };

function sameLayers(a: Layers, b: Layers): boolean {
  return a.plates === b.plates && a.biomes === b.biomes && a.resources === b.resources && a.resourceMask === b.resourceMask && a.stress === b.stress;
}

/** Bytes dos arrays tipados de um objeto (só os campos próprios, um nível). */
function typedBytes(obj: object | null | undefined): number {
  if (!obj) return 0;
  let total = 0;
  for (const v of Object.values(obj)) if (ArrayBuffer.isView(v)) total += v.byteLength;
  return total;
}

/**
 * Jazida na célula tocada ou, se não houver, numa vizinha (o dedo não acerta uma célula de perto
 * nem com as placas andando entre recomposições). 0 = nenhuma.
 */
export function depositNear(world: WorldState, c: number): number {
  if (world.deposit[c]) return world.deposit[c] as number;
  const { neighbors } = world.grid;
  for (let d = 0; d < 4; d++) {
    const j = neighbors[c * 4 + d] as number;
    if (world.deposit[j]) return world.deposit[j] as number;
  }
  return 0;
}

/** Direção média da terra firme: onde a câmera começa olhando. */
export function landCenter(world: WorldState): Vec3 {
  const { positions } = world.grid;
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < world.cellCount; i++) {
    if (world.isWater(i)) continue;
    x += positions[i * 3] as number;
    y += positions[i * 3 + 1] as number;
    z += positions[i * 3 + 2] as number;
  }
  const len = Math.hypot(x, y, z);
  return len > 1e-9 ? [x / len, y / len, z / len] : [0, 0, 1];
}

/** Passos mínimos entre dois climas refeitos pelo inverno de impacto (em 20×, um por quadro). */
export const IMPACT_PREVIEW_TICKS = 4;

/**
 * Tempo de cada volta do laço para o trabalho em pedaços antes de um passo (ms; 0.1b): a recomposição
 * aplicada e o inverno de impacto. Com ~8 ms, a volta fica abaixo de 16 ms e o relógio espera umas
 * poucas voltas por recomposição (o mundo não muda: só quando ela aparece).
 */
export const COMMIT_BUDGET_MS = 8;

/**
 * Até onde a volta do laço (ms, do começo dela) aceita repintura dos desastres (0.1b): passando, o resto das
 * células vai na próxima volta (só cores; ~1 quadro depois).
 */
export const PAINT_BUDGET_MS = 12;

/** Células de `from` a `to` − 1. */
function range(from: number, to: number): number[] {
  const out = new Array<number>(to - from);
  for (let i = from; i < to; i++) out[i - from] = i;
  return out;
}

/**
 * Células marcadas por `shiftClimate` para repintar: 1 = só ela; 2 = ela, o anel 3×3 na face e as 4
 * vizinhas da grade (os cantos do bioma e a borda do gelo das vizinhas dependem dela). Sem `Set`: no
 * inverno de impacto são dezenas de milhares de células por degrau.
 */
export function expandMarks(grid: CubeSphere, marks: Uint8Array): number[] {
  const n = grid.n;
  const nb = grid.neighbors;
  const out = new Uint8Array(marks.length);
  let c = 0;
  for (let face = 0; face < 6; face++) {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++, c++) {
        const m = marks[c];
        if (!m) continue;
        out[c] = 1;
        if (m < 2) continue;
        const x0 = x > 0 ? -1 : 0;
        const x1 = x < n - 1 ? 1 : 0;
        if (y > 0) for (let dx = x0; dx <= x1; dx++) out[c - n + dx] = 1;
        for (let dx = x0; dx <= x1; dx++) out[c + dx] = 1;
        if (y < n - 1) for (let dx = x0; dx <= x1; dx++) out[c + n + dx] = 1;
        const o = c * 4;
        out[nb[o] as number] = 1;
        out[nb[o + 1] as number] = 1;
        out[nb[o + 2] as number] = 1;
        out[nb[o + 3] as number] = 1;
      }
    }
  }
  const cells: number[] = [];
  for (let k = 0; k < out.length; k++) if (out[k]) cells.push(k);
  return cells;
}
