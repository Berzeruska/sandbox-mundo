import type { WorldKind } from '../world/state';
import type { Speed } from '../core/time';
import type { Tool } from '../input/tools';
import type { Layers } from '../render/colors';
import type { Vec3 } from '../world/cubesphere';
import type { WorkCounters } from '../ui/benchmark';
import type { DisasterEvent, DisasterKind } from '../world/disasters/types';
import { SHARED_PROBE_VALUE, sharedMemoryLabel, type CellQuery, type FromWorker, type Patch, type PlateMotionInfo, type ToWorker, type WorldInfo } from './protocol';

export interface SimEvents {
  onWorld(info: WorldInfo, colors: Uint8Array, plateCells: Uint8Array, deposits: Uint8Array): void;
  onRecomposed(patches: Patch[], plateCells: Uint8Array, angles: number[], plates: PlateMotionInfo[], deposits: Uint8Array): void;
  onProgress(stage: string, fraction: number): void;
  /** `deposits`: todas as jazidas, só quando a pincelada revelou petróleo. */
  onPatch(patches: Patch[], brushMs: number, deposits?: Uint8Array, fade?: boolean): void;
  /** Erro no worker, no protocolo ou versão diferente (`versionMismatch`). */
  onError(message: string, versionMismatch?: boolean): void;
  /** Qualquer mensagem do worker (para o vigia de "sem resposta"). */
  onAlive?(): void;
  onClock(
    tick: number,
    speed: Speed,
    ticksPerSecond: number,
    geologyMs: number,
    memoryMb: number,
    angles: number[],
    work: WorkCounters,
    climate: { offset: number; seaLevel: number },
  ): void;
  /** Desastres que aconteceram (T8–T12). */
  onDisasters?(events: DisasterEvent[], impacts: number[]): void;
  onPlatesStopped?(): void;
  /** Furacões andando (R8): STORM_FLOATS números por furacão (ver protocol.ts). */
  onStorms?(storms: Float32Array): void;
  /** Vida, uma vez por ano de jogo (M3). */
  onLife?(life: Extract<FromWorker, { type: 'life' }>): void;
  onLifeMap?(species: number, points: Float32Array): void;
  /** Povos, uma vez por ano (M4). */
  onPeople?(people: Extract<FromWorker, { type: 'people' }>): void;
}

/**
 * Lado da thread principal: cria o worker, manda comandos e entrega as respostas.
 * Pinceladas são agrupadas: enquanto o worker processa uma, as seguintes acumulam o tempo e a
 * posição mais recente, para nunca formar fila (a tela segue fluida com pincel grande).
 */
export type MaqueteSnapshot = Extract<FromWorker, { type: 'maqueteSnapshot' }>;

export class SimClient {
  private worker: Worker;
  private brushInFlight = false;
  private pendingBrush: { tool: Tool; point: Vec3; radius: number; dt: number } | null = null;
  private queries = new Map<number, (cell: CellQuery) => void>();
  private nextQuery = 1;
  private sharedBuffer: SharedArrayBuffer | null = null;
  private sharedProbe: boolean | null = null;
  /** Tempo tratando mensagens do worker (ms, acumulado): o "Medir desempenho" desconta por quadro. */
  receiveMs = 0;

  /** Última espera da velocidade pela rocha (ms). */
  speedWaitMs = 0;
  private snapshots = new Map<number, (s: MaqueteSnapshot) => void>();

  constructor(private events: SimEvents) {
    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e: MessageEvent<FromWorker>) => {
      this.events.onAlive?.();
      const start = performance.now();
      try {
        this.receive(e.data);
      } catch (err) {
        // Erro na tela ao tratar uma mensagem (ex.: a GPU recusou o desenho): aparece, não trava.
        this.events.onError(err instanceof Error ? `${err.name}: ${err.message}` : String(err));
      }
      this.receiveMs += performance.now() - start;
    };
    this.worker.onerror = (e) => {
      e.preventDefault();
      this.events.onError(`Erro ao carregar ou rodar o simulador: ${e.message || 'sem detalhes'}`);
    };
    this.worker.onmessageerror = () => this.events.onError('Mensagem do simulador ilegível (versões diferentes?)', true);
    this.probeSharedMemory();
  }

  /**
   * Teste de portão da correção 2: a tela e o worker conseguem usar a mesma memória? Só com a página
   * isolada entre origens (cabeçalhos postos pelo service worker) o navegador libera isso.
   */
  private probeSharedMemory(): void {
    if (!globalThis.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined') return;
    this.sharedBuffer = new SharedArrayBuffer(4);
    this.send({ type: 'sharedProbe', buffer: this.sharedBuffer });
  }

  /** "sim", "não (motivo)" ou "testando…", para o painel Dados e o relatório. */
  get sharedMemory(): string {
    return sharedMemoryLabel(globalThis.crossOriginIsolated === true, typeof SharedArrayBuffer !== 'undefined', this.sharedProbe);
  }

  private send(msg: ToWorker): void {
    this.worker.postMessage(msg);
  }

  newWorld(seedText: string, n: number, kind: WorldKind = 'standard'): void {
    this.pendingBrush = null;
    this.send({ type: 'newWorld', seedText, n, kind });
  }

  /** Controle "Placas": 0 congela a geologia, 1 é o máximo. */
  setPlateRate(rate: number): void {
    this.send({ type: 'plateRate', rate });
  }

  forceRupture(): void {
    this.send({ type: 'forceRupture' });
  }

  /** "Medir desempenho": o pior tempo de recomposição passa a contar a partir de agora. */
  resetWorst(): void {
    this.send({ type: 'resetWorst' });
  }

  setLayers(layers: Layers): void {
    this.send({ type: 'layers', layers });
  }

  /** Controle de temperatura global (°C, T7). */
  setClimateControl(control: number): void {
    this.send({ type: 'climateControl', control });
  }

  /** Provoca um desastre no ponto (T8–T11). */
  /** Poder de deus sobre as criaturas, ou pedido do mapa de uma espécie (M3). */
  life(cmd: Extract<ToWorker, { type: 'life' | 'lifeMap' | 'people' }>): void {
    this.send(cmd);
  }

  triggerDisaster(kind: DisasterKind, point: Vec3, strength?: number): void {
    this.send(strength === undefined ? { type: 'disaster', kind, point } : { type: 'disaster', kind, point, strength });
  }

  /** Nível de frequência dos desastres naturais (índice de FREQUENCIES). */
  setDisasterFrequency(level: number): void {
    this.send({ type: 'disasterFrequency', level });
  }

  setSpeed(speed: Speed): void {
    this.send({ type: 'speed', speed });
  }

  setPace(pace: number): void {
    this.send({ type: 'pace', pace });
  }

  brush(tool: Tool, point: Vec3, radius: number, dt: number): void {
    if (this.brushInFlight) {
      const prev = this.pendingBrush;
      this.pendingBrush = { tool, point, radius, dt: (prev && prev.tool === tool ? prev.dt : 0) + dt };
      return;
    }
    this.brushInFlight = true;
    this.send({ type: 'brush', tool, point, radius, dt });
  }

  /** Pergunta ao worker o que há num ponto do planeta (usado pela depuração e pelos testes). */
  query(point: Vec3): Promise<CellQuery> {
    const id = this.nextQuery++;
    return new Promise((resolve) => {
      this.queries.set(id, resolve);
      this.send({ type: 'query', id, point });
    });
  }

  /** O chão de todas as células, para a maquete. */
  maqueteSnapshot(): Promise<MaqueteSnapshot> {
    const id = this.nextQuery++;
    return new Promise((resolve) => {
      this.snapshots.set(id, resolve);
      this.send({ type: 'maqueteSnapshot', id });
    });
  }

  private receive(msg: FromWorker): void {
    switch (msg.type) {
      case 'maqueteSnapshot': {
        const done = this.snapshots.get(msg.id);
        this.snapshots.delete(msg.id);
        done?.(msg);
        break;
      }
      case 'hello':
        if (msg.version !== __BUILD_ID__) {
          this.events.onError(`Versões diferentes: tela ${__BUILD_ID__}, simulador ${msg.version}`, true);
        }
        break;
      case 'error':
        this.events.onError(msg.stack?.includes(msg.message) ? msg.stack : msg.message + (msg.stack ? `\n\n${msg.stack}` : ''));
        break;
      case 'world':
        this.brushInFlight = false;
        this.events.onWorld(msg.info, msg.colors, msg.plateCells, msg.deposits);
        break;
      case 'recomposed':
        this.events.onRecomposed(msg.patches, msg.plateCells, msg.angles, msg.plates, msg.deposits);
        break;
      case 'progress':
        this.events.onProgress(msg.stage, msg.fraction);
        break;
      case 'patch':
        this.events.onPatch(msg.patches, msg.brushMs, msg.deposits, msg.fade);
        // Só a resposta de uma pincelada libera a próxima (repintura de camada tem brushMs < 0).
        if (msg.brushMs < 0) break;
        this.brushInFlight = false;
        if (this.pendingBrush) {
          const b = this.pendingBrush;
          this.pendingBrush = null;
          this.brush(b.tool, b.point, b.radius, b.dt);
        }
        break;
      case 'clock':
        this.speedWaitMs = msg.speedWaitMs;
        this.events.onClock(msg.tick, msg.speed, msg.ticksPerSecond, msg.geologyMs, msg.memoryMb, msg.angles, msg.work, msg.climate);
        break;
      case 'query':
        this.queries.get(msg.id)?.(msg.cell);
        this.queries.delete(msg.id);
        break;
      case 'storms':
        this.events.onStorms?.(msg.storms);
        break;
      case 'platesStopped':
        this.events.onPlatesStopped?.();
        break;
      case 'disasters':
        this.events.onDisasters?.(msg.events, msg.impacts);
        break;
      case 'life':
        this.events.onLife?.(msg);
        break;
      case 'lifeMap':
        this.events.onLifeMap?.(msg.species, msg.points);
        break;
      case 'people':
        this.events.onPeople?.(msg);
        break;
      case 'sharedProbe':
        this.sharedProbe = msg.ok && !!this.sharedBuffer && Atomics.load(new Int32Array(this.sharedBuffer), 0) === SHARED_PROBE_VALUE;
        break;
    }
  }
}
