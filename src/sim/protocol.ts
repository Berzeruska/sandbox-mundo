import type { WorldKind } from '../world/state';
import type { Speed } from '../core/time';
import type { Tool } from '../input/tools';
import type { Layers } from '../render/colors';
import { packRect } from '../render/dirty';
import type { DirtyRect } from '../render/globe-renderer';
import type { Vec3 } from '../world/cubesphere';
import type { DisasterEvent, DisasterKind } from '../world/disasters/types';
import type { WorkCounters } from '../ui/benchmark';

/**
 * Mensagens entre a thread principal (câmera, entrada, interface, desenho) e o Web Worker da
 * simulação (mundo, relógio, geração, clima, pincéis). Os buffers de cor vão "transferidos"
 * (sem cópia).
 */

/** Retângulo de cores alterado de uma face, já empacotado linha após linha. */
export interface Patch extends DirtyRect {
  data: Uint8Array;
}

export interface WorldInfo {
  n: number;
  cellCount: number;
  seedText: string;
  seed: number;
  kind: WorldKind;
  /** Tempo do worker para gerar (ms), por etapa e total. */
  generationMs: number;
  stagesMs: Record<string, number>;
  /** Fração do terreno que o ajudante 2 calculou (0 sem memória compartilhada). */
  helperShare: number;
  /** Direção média da terra firme (para onde a câmera olha ao nascer o mundo). */
  landCenter: Vec3;
  /** Eixo, velocidade relativa e centro inicial de cada placa (para o desenho suave do movimento). */
  plates: PlateMotionInfo[];
}

/**
 * Movimento de uma placa a partir de uma composição: gira em torno de `axis` com a velocidade
 * relativa `speed`; `center` é o centro dela naquela composição. Muda numa solda (D3).
 */
export interface PlateMotionInfo {
  axis: Vec3;
  speed: number;
  center: Vec3;
}

export type ToWorker =
  | { type: 'newWorld'; seedText: string; n: number; kind?: WorldKind }
  | { type: 'brush'; tool: Tool; point: Vec3; radius: number; dt: number }
  | { type: 'speed'; speed: Speed }
  /** Ritmo do tempo em 1× (1 fora da maquete; MAQUETE_PACE dentro dela). */
  | { type: 'pace'; pace: number }
  | { type: 'layers'; layers: Layers }
  | { type: 'plateRate'; rate: number }
  /** Controle de temperatura global (°C, T7). */
  | { type: 'climateControl'; control: number }
  /** Desastre provocado pelo jogador (T8–T11) e nível de frequência dos naturais (índice de FREQUENCIES). */
  | { type: 'disaster'; kind: DisasterKind; point: Vec3; strength?: number }
  | { type: 'disasterFrequency'; level: number }
  /** "Medir desempenho": racha agora o maior bloco soldado (ciclo de Wilson, G2). */
  | { type: 'forceRupture' }
  /** "Medir desempenho": começo de cenário, o "pior" passa a contar daqui. */
  | { type: 'resetWorst' }
  | { type: 'query'; id: number; point: Vec3 }
  /** A maquete pede a altura e o chão de todas as células (cópia transferida; a simulação não muda). */
  | { type: 'maqueteSnapshot'; id: number }
  /** Poderes de deus sobre as criaturas (E6): pôr, matar (num raio, em rad) e mudar uma característica da espécie. `species` < 0 em `kill`: todas. */
  | { type: 'life'; op: 'place'; species: number; point: Vec3; count: number }
  | { type: 'life'; op: 'kill'; species: number; point: Vec3; radius: number }
  | { type: 'life'; op: 'trait'; species: number; trait: number; value: number }
  /** Povos (M4): deus põe um bando, tira gente no raio, ou concede o próximo estágio ao povo tocado. */
  | { type: 'people'; op: 'place' | 'kill' | 'grant'; point: Vec3; radius: number }
  /** Onde a espécie vive: os blocos com mais indivíduos, para os ícones no globo (E9b). */
  | { type: 'lifeMap'; species: number }
  /** Teste de memória compartilhada (correção 2): o worker escreve SHARED_PROBE_VALUE no buffer. */
  | { type: 'sharedProbe'; buffer: SharedArrayBuffer };

/** Valor que o worker grava no teste de memória compartilhada. */
export const SHARED_PROBE_VALUE = 42;

/**
 * Resultado do teste de memória compartilhada, em texto para o painel Dados e o relatório.
 * `isolated`: a página está isolada entre origens (crossOriginIsolated); `available`: existe
 * SharedArrayBuffer; `probe`: o que o worker escreveu foi lido aqui (null = ainda testando).
 */
export function sharedMemoryLabel(isolated: boolean, available: boolean, probe: boolean | null): string {
  if (!isolated) return 'não (página sem isolamento)';
  if (!available) return 'não (navegador sem SharedArrayBuffer)';
  if (probe === null) return 'testando…';
  return probe ? 'sim' : 'não (o simulador não escreveu)';
}

export interface CellQuery {
  elevation: number;
  biome: number;
  water: boolean;
  ice: boolean;
  /** Jazida na célula ou numa vizinha (código de `resources.ts`; 0 = nenhuma). */
  deposit: number;
  /** Vegetação (0–1) e estado da célula depois dos desastres (`CellState`; 0 = nenhum). */
  cover: number;
  state: number;
  /** Intensidade do estado (0–1): calor da seca, profundidade da enchente. */
  level: number;
}

export type FromWorker =
  /** Primeira mensagem do worker: a versão dele (a tela confere com a própria). */
  | { type: 'hello'; version: string }
  /** Erro dentro do worker (em vez de travar em silêncio). */
  | { type: 'error'; message: string; stack?: string }
  | { type: 'world'; info: WorldInfo; colors: Uint8Array; plateCells: Uint8Array; deposits: Uint8Array }
  /** As placas andaram: mundo todo repintado, placa de cada célula, ângulos e jazidas desta composição. */
  | { type: 'recomposed'; patches: Patch[]; plateCells: Uint8Array; angles: number[]; plates: PlateMotionInfo[]; deposits: Uint8Array }
  | { type: 'progress'; stage: string; fraction: number }
  | { type: 'maqueteSnapshot'; id: number; seedText: string; height: Int16Array; cover: Uint8Array; state: Uint8Array; deposit: Uint8Array; ice: Uint8Array; temp: Int8Array; volcano: Uint8Array; life: Uint16Array; lifeBlocks: number; marks: Int32Array }
  /** `deposits`: todas as jazidas, só quando uma pincelada revelou petróleo (T6). */
  /** `fade`: cores mudadas pelo clima, que a tela troca aos poucos (B4). */
  | { type: 'patch'; patches: Patch[]; brushMs: number; deposits?: Uint8Array; fade?: boolean }
  | {
      type: 'clock';
      tick: number;
      speed: Speed;
      /** Quanto a última redução de velocidade esperou a rocha cair (ms). */
      speedWaitMs: number;
      ticksPerSecond: number;
      geologyMs: number;
      memoryMb: number;
      angles: number[];
      work: WorkCounters;
      /** Desvio da temperatura global (°C) e nível do mar (m) mostrados (T7). */
      climate: { offset: number; seaLevel: number };
    }
  | { type: 'query'; id: number; cell: CellQuery }
  /** Desastres que aconteceram neste passo (animação, aviso e lista na tela). */
  | { type: 'disasters'; events: DisasterEvent[]; impacts: number[] }
  /**
   * Furacões, ciclones (R8) e tempestades de areia (C12) andando agora, STORM_FLOATS números por um: id,
   * x, y, z, raio (rad), força (no furacão, com o sinal do giro), tipo (0 furacão, 1 areia).
   */
  | { type: 'storms'; storms: Float32Array }
  /** O arquipélago ficou pronto: as placas desligaram sozinhas (ligar de novo é com o jogador). */
  | { type: 'platesStopped' }
  /**
   * Vida (M3), uma vez por ano de jogo: total do mundo por espécie, avisos (espécie em risco, último indivíduo, extinção, recuperação), a classe mítica
   * (LIFE_MYTHIC_FLOATS números por indivíduo: id, espécie, x, y, z) e as características mudadas por deus.
   */
  | { type: 'life'; year: number; totals: Float32Array; events: LifeEvent[]; mythics: Float32Array; traits: Float32Array }
  /** LIFE_MAP_FLOATS números por bloco: x, y, z do meio do bloco e quantos indivíduos. */
  | { type: 'lifeMap'; species: number; points: Float32Array }
  /**
   * Povos (M4), uma vez por ano: PEOPLE_FLOATS números por povoado (id, x, y, z, gente, estágio, fogo, país, rebanho, campos),
   * os países (id, nome, matiz, id da capital) e os avisos do ano.
   */
  | { type: 'people'; year: number; total: number; settlements: Float32Array; nations: NationView[]; armies: Float32Array; trenches: Float32Array; wars: WarView[]; events: PeopleNews[]; chronicle: ChronicleNews[] }
  | { type: 'sharedProbe'; ok: boolean };

export const STORM_FLOATS = 7;
export const LIFE_MYTHIC_FLOATS = 5;
export const LIFE_MAP_FLOATS = 4;
/** Por povo: id, x, y, z, gente, estágio, fogo, país, rebanho, campos, e a frequência do alelo escuro nos dois genes da pele (M5). */
/** Exército (M6): id, ponto (x, y, z), país, soldados, bandeiras (1 lutando, 2 na trincheira, 4 recuando), doutrina, moral, célula. */
export const ARMY_FLOATS = 10;
/** Trincheira (M6): id, ponto, ponto do inimigo (a vala corre de lado para ele), estágio do mato (0 recém-cavada, 1 mato nas bordas, 2 coberta). */
export const TRENCH_FLOATS = 8;
/** Uma guerra em curso: os dois países e o ano em que começou. */
export interface WarView { a: number; b: number; since: number }

export const PEOPLE_FLOATS = 12;
/** País para a tela (M5): nome do regime, líder, legitimidade, economia, tradição e as classes. */
export interface NationView {
  id: number; name: string; hue: number; capital: number;
  regime: string; leader: string; philosophy: string; chief: string; legitimacy: number; economy: string; tradition: string;
  /** Satisfação das 4 classes (0–1) e polarização (0–1). */
  classes: number[]; polarization: number;
}
/** Uma linha da Crônica (M5), com o ponto do lugar (null: o mundo todo). */
export interface ChronicleNews { id: number; year: number; kind: string; point: Vec3 | null; who: string[]; text: string }
/** Aviso dos povos (fogo, aldeia, país, epidemia…), com o ponto para a câmera. */
export interface PeopleNews { kind: string; point: Vec3; year: number; note: string }
/** Quantos blocos, no máximo, viram ícone no globo. */
export const LIFE_MAP_BLOCKS = 140;
/** Aviso da ecologia, com o ponto do planeta para a câmera ir até lá. */
export interface LifeEvent { kind: 'risco' | 'ultimo' | 'extinta' | 'recuperada' | 'mitico'; species: number; point: Vec3; year: number; note?: string }

/** Empacota os retângulos alterados (cada um no seu próprio buffer, para transferir). */
export function makePatches(colors: Uint8Array, n: number, rects: readonly DirtyRect[]): Patch[] {
  return rects.map((r) => ({ ...r, data: packRect(colors, n, r) }));
}

/** Aplica um remendo na cópia das cores da thread principal. */
export function applyPatch(colors: Uint8Array, n: number, p: Patch): void {
  const w = p.x1 - p.x0 + 1;
  const h = p.y1 - p.y0 + 1;
  const faceStart = p.face * n * n;
  for (let row = 0; row < h; row++) {
    const dst = (faceStart + (p.y0 + row) * n + p.x0) * 4;
    colors.set(p.data.subarray(row * w * 4, (row + 1) * w * 4), dst);
  }
}

/** Buffers de uma mensagem que podem ser transferidos em vez de copiados. */
export function transferables(msg: FromWorker): ArrayBuffer[] {
  if (msg.type === 'maqueteSnapshot') return [msg.height.buffer as ArrayBuffer, msg.cover.buffer as ArrayBuffer, msg.state.buffer as ArrayBuffer, msg.deposit.buffer as ArrayBuffer, msg.ice.buffer as ArrayBuffer, msg.temp.buffer as ArrayBuffer, msg.volcano.buffer as ArrayBuffer, msg.life.buffer as ArrayBuffer, msg.marks.buffer as ArrayBuffer];
  if (msg.type === 'lifeMap') return [msg.points.buffer as ArrayBuffer];
  if (msg.type === 'life') return [msg.totals.buffer as ArrayBuffer, msg.mythics.buffer as ArrayBuffer, msg.traits.buffer as ArrayBuffer];
  if (msg.type === 'world') return [msg.colors.buffer as ArrayBuffer, msg.plateCells.buffer as ArrayBuffer, msg.deposits.buffer as ArrayBuffer];
  if (msg.type === 'patch') {
    const out = msg.patches.map((p) => p.data.buffer as ArrayBuffer);
    if (msg.deposits) out.push(msg.deposits.buffer as ArrayBuffer);
    return out;
  }
  if (msg.type === 'recomposed') {
    return [...msg.patches.map((p) => p.data.buffer as ArrayBuffer), msg.plateCells.buffer as ArrayBuffer, msg.deposits.buffer as ArrayBuffer];
  }
  return [];
}
