/**
 * Medição do passo do relógio por parte (tarefa 0.1a da fatia, `docs/testes/bloco0-passo-por-parte.md`).
 *
 * Só mede: não muda nada da simulação. O relógio é próprio (injetado), nunca o `now` do núcleo, que decide
 * o orçamento do Máx; assim o mesmo mundo anda igual com e sem medir (teste em `tests/sim/step-profile.test.ts`).
 * Desligado, o núcleo guarda `profiler = null` e cada ponto de medição custa uma checagem de nulo.
 *
 * Tempo EXCLUSIVO com pilha: uma parte dentro de outra (a ecologia que aplica um incêndio, a Crônica dentro
 * do aviso das pessoas) conta só na de dentro. A soma das partes de um passo dá o passo inteiro.
 */

/** Partes medidas. As do passo vêm primeiro; as "fora do passo" são do resto da volta do laço do relógio. */
export const PARTS = [
  ['rest', 'passo: resto (não atribuído)'],
  ['engine', 'motor da geologia dentro do passo (só sem ajudante)'],
  ['recomp', 'recomposição aplicada: resto'],
  ['recompCopy', 'recomposição/clima do motor: cópia dos campos'],
  ['recompClimate', 'recomposição/clima do motor: clima e cores refeitos por cima'],
  ['recompRemap', 'recomposição: chão, vulcões e povos andam com a placa'],
  ['recompBrushes', 'recomposição/clima do motor: pinceladas refeitas'],
  ['recompOverlay', 'recomposição/clima do motor: vegetação, rocha e tensão por cima'],
  ['recompPatches', 'recomposição: remendos das 6 faces'],
  ['recompPaint', 'recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão)'],
  ['climate', 'clima do motor aplicado: resto (cores que mudaram)'],
  ['impacts', 'clima no relógio: inverno de impacto e aquecimento (prévia)'],
  ['impactPaint', 'clima no relógio: cores da prévia'],
  ['disasters', 'desastres: passo e gatilhos'],
  ['disasterApply', 'desastres: efeitos no relevo, gelo e marcas'],
  ['stress', 'tensão repintada'],
  ['ecology', 'ecologia'],
  ['lifePost', 'ecologia: aviso à tela'],
  ['people', 'pessoas, aldeias e guerra de hoje: ano'],
  ['peoplePost', 'pessoas: aviso à tela'],
  ['chronicle', 'Crônica'],
  ['post', 'mensagens à tela (postMessage)'],
  // Fora do passo (mesma volta do laço):
  ['loopRest', 'volta do laço: resto'],
  ['glide', 'volta do laço: controle de temperatura deslizando'],
  ['advanceSend', 'volta do laço: aviso ao ajudante da geologia'],
  ['flushPaint', 'volta do laço: repintura dos desastres'],
  ['postClock', 'volta do laço: aviso do relógio'],
] as const;

export type PartId = (typeof PARTS)[number][0];
const INDEX = new Map<PartId, number>(PARTS.map(([id], i) => [id, i]));
const NP = PARTS.length;
const REST = 0;
const LOOP_REST = INDEX.get('loopRest') as number;

/** Tempo que um resultado do ajudante gastou lá (não trava o passo; só o relógio esperar trava). */
export interface HelperSample {
  kind: string;
  platesMs: number;
  climateMs: number;
  colorsMs: number;
}

/** Onde o relógio está: fora de tudo, numa volta do laço, num passo ou numa mensagem. */
const Frame = { None: 0, Loop: 1, Step: 2, Msg: 3 } as const;
type Frame = (typeof Frame)[keyof typeof Frame];

export class StepProfiler {
  /** Tempos exclusivos por passo: NP colunas + total. */
  readonly stepRows: Float32Array;
  readonly stepTicks: Int32Array;
  steps = 0;
  droppedSteps = 0;
  /** Por volta do laço: NP colunas + total + passos rodados + tempo dentro dos passos. */
  readonly loopRows: Float32Array;
  /** Resultados do ajudante aplicados no passo: recomposições e climas. */
  readonly applied = { recompose: 0, climate: 0 };
  loops = 0;
  droppedLoops = 0;
  /** Mensagens tratadas fora do laço (ex.: pedido da maquete): por tipo, quantas, soma e pior (ms). */
  readonly messages = new Map<string, { count: number; total: number; worst: number }>();
  readonly helper: HelperSample[] = [];
  /** Quanto o relógio esperou (ms, tempo real) o trabalho em pedaços de cada recomposição aplicada (0.1b). */
  readonly holds: number[] = [];

  private frame: Frame = Frame.None;
  private stack: number[] = [];
  private saved: number[] = [];
  private savedFrame: Frame = Frame.None;
  private last = 0;
  private start = 0;
  private loopStart = 0;
  private loopSteps = 0;
  private loopStepMs = 0;
  private readonly step = new Float64Array(NP);
  private readonly loop = new Float64Array(NP);
  private readonly scratch = new Float64Array(NP);

  constructor(
    private readonly now: () => number,
    readonly capacity = 60_000,
  ) {
    this.stepRows = new Float32Array(capacity * (NP + 1));
    this.stepTicks = new Int32Array(capacity);
    this.loopRows = new Float32Array(capacity * (NP + 3));
  }

  reset(): void {
    this.steps = this.loops = this.droppedSteps = this.droppedLoops = 0;
    this.messages.clear();
    this.helper.length = 0;
    this.holds.length = 0;
    this.applied.recompose = this.applied.climate = 0;
  }

  private row(): Float64Array {
    return this.frame === Frame.Step ? this.step : this.frame === Frame.Loop ? this.loop : this.scratch;
  }

  private charge(t: number): void {
    if (this.frame === Frame.None) return;
    const top = this.stack[this.stack.length - 1] as number;
    const r = this.row();
    r[top] = (r[top] as number) + (t - this.last);
    this.last = t;
  }

  /** Entra numa parte (dentro de um passo, de uma volta do laço ou de uma mensagem; fora deles, nada). */
  enter(part: PartId): void {
    if (this.frame === Frame.None) return;
    this.charge(this.now());
    this.stack.push(INDEX.get(part) as number);
  }

  leave(): void {
    if (this.frame === Frame.None || this.stack.length <= 1) return;
    this.charge(this.now());
    this.stack.pop();
  }

  beginLoop(): void {
    if (this.frame !== Frame.None) return;
    const t = this.now();
    this.frame = Frame.Loop;
    this.loop.fill(0);
    this.stack = [LOOP_REST];
    this.loopStart = this.last = t;
    this.loopSteps = 0;
    this.loopStepMs = 0;
  }

  endLoop(ran: number): void {
    if (this.frame !== Frame.Loop) return;
    const t = this.now();
    this.charge(t);
    this.frame = Frame.None;
    if (this.loops >= this.capacity) { this.droppedLoops++; return; }
    const o = this.loops * (NP + 3);
    this.loopRows.set(this.loop, o);
    this.loopRows[o + NP] = t - this.loopStart;
    this.loopRows[o + NP + 1] = ran;
    this.loopRows[o + NP + 2] = this.loopStepMs;
    this.loops++;
  }

  beginStep(tick: number): void {
    const t = this.now();
    this.charge(t);
    this.saved = this.stack;
    this.savedFrame = this.frame;
    this.frame = Frame.Step;
    this.stack = [REST];
    this.step.fill(0);
    this.start = this.last = t;
    if (this.steps < this.capacity) this.stepTicks[this.steps] = tick;
  }

  endStep(): void {
    if (this.frame !== Frame.Step) return;
    const t = this.now();
    this.charge(t);
    const total = t - this.start;
    this.frame = this.savedFrame;
    this.stack = this.saved;
    // O tempo do passo não conta na parte da volta do laço em que ele estava.
    this.last = t;
    this.loopSteps++;
    this.loopStepMs += total;
    if (this.steps >= this.capacity) { this.droppedSteps++; return; }
    const o = this.steps * (NP + 1);
    this.stepRows.set(this.step, o);
    this.stepRows[o + NP] = total;
    this.steps++;
  }

  /** Mensagem tratada fora do laço: mede o total (as partes dela são descartadas). */
  beginMessage(): void {
    if (this.frame !== Frame.None) return;
    this.frame = Frame.Msg;
    this.stack = [REST];
    this.start = this.last = this.now();
  }

  endMessage(type: string): void {
    if (this.frame !== Frame.Msg) return;
    const ms = this.now() - this.start;
    this.frame = Frame.None;
    const m = this.messages.get(type) ?? { count: 0, total: 0, worst: 0 };
    m.count++;
    m.total += ms;
    m.worst = Math.max(m.worst, ms);
    this.messages.set(type, m);
  }

  noteApplied(kind: 'recompose' | 'climate'): void {
    this.applied[kind]++;
  }

  noteHold(ms: number): void {
    if (this.holds.length < this.capacity) this.holds.push(ms);
  }

  noteHelper(s: HelperSample): void {
    if (this.helper.length < this.capacity) this.helper.push(s);
  }
}

/** Média, p95 e pior de uma lista (p95 por posição: o valor em que 95% ficam abaixo ou iguais). */
export interface Stat {
  n: number;
  mean: number;
  p95: number;
  worst: number;
}

export function stat(values: ArrayLike<number>): Stat {
  const n = values.length;
  if (!n) return { n: 0, mean: 0, p95: 0, worst: 0 };
  const a = Float64Array.from(values).sort();
  let sum = 0;
  for (let i = 0; i < n; i++) sum += a[i] as number;
  return { n, mean: sum / n, p95: a[Math.min(n - 1, Math.ceil(0.95 * n) - 1)] as number, worst: a[n - 1] as number };
}

export interface PartSummary {
  id: PartId;
  label: string;
  /** Sobre todos os passos (ou voltas), contando zero onde a parte não rodou. */
  all: Stat;
  /** Só nos passos em que a parte rodou (tempo medido > 0: o relógio do navegador anda em degraus de ~0,02 ms). */
  ran: Stat;
  /** Fração do tempo total. */
  share: number;
}

export interface ProfileSummary {
  steps: number;
  droppedSteps: number;
  stepTotal: Stat;
  stepParts: PartSummary[];
  /** Passos acima do limite da fatia (16 ms) e, para cada um, a parte que mais pesou. */
  slowLimitMs: number;
  slowSteps: number;
  slowByPart: { id: PartId; count: number }[];
  /** Os piores passos, com as partes que mais pesaram em cada um. */
  worstSteps: { tick: number; total: number; parts: { id: PartId; ms: number }[] }[];
  /** Resultados do ajudante aplicados no passo (recomposições e climas). */
  applied: { recompose: number; climate: number };
  loops: number;
  loopTotal: Stat;
  /** A volta do laço sem o tempo dos passos. */
  loopOutside: Stat;
  loopSteps: Stat;
  loopParts: PartSummary[];
  /** Espera do relógio por recomposição aplicada (ms). */
  holds: Stat;
  messages: { type: string; count: number; mean: number; worst: number }[];
  helper: { kind: string; plates: Stat; climate: Stat; colors: Stat }[];
}

const SLOW_MS = 16;

function parts(rows: Float32Array, count: number, width: number, ids: number[]): PartSummary[] {
  let grand = 0;
  const cols = ids.map((p) => {
    const all = new Float64Array(count);
    const ran: number[] = [];
    for (let i = 0; i < count; i++) {
      const v = rows[i * width + p] as number;
      all[i] = v;
      if (v > 0) ran.push(v);
      grand += v;
    }
    return { p, all, ran };
  });
  return cols
    .map(({ p, all, ran }) => {
      const s = stat(all);
      return { id: (PARTS[p] as (typeof PARTS)[number])[0], label: (PARTS[p] as (typeof PARTS)[number])[1], all: s, ran: stat(ran), share: grand > 0 ? (s.mean * count) / grand : 0 };
    })
    .filter((x) => x.ran.n > 0);
}

/** Resume o que foi medido (puro: só lê as linhas guardadas). */
export function summarize(p: StepProfiler, worstCount = 10): ProfileSummary {
  const W = NP + 1;
  const stepIds = PARTS.map((_, i) => i).filter((i) => i < LOOP_REST);
  // Na volta do laço entram todas as partes: as mensagens do aviso do relógio, a prévia do clima no deslizar etc.
  const loopIds = PARTS.map((_, i) => i);
  const totals = new Float64Array(p.steps);
  for (let i = 0; i < p.steps; i++) totals[i] = p.stepRows[i * W + NP] as number;
  const top = (i: number): { id: PartId; ms: number }[] =>
    stepIds
      .map((k) => ({ id: (PARTS[k] as (typeof PARTS)[number])[0], ms: p.stepRows[i * W + k] as number }))
      .filter((x) => x.ms > 0)
      .sort((a, b) => b.ms - a.ms)
      .slice(0, 4);
  const order = Array.from({ length: p.steps }, (_, i) => i).sort((a, b) => (totals[b] as number) - (totals[a] as number));
  const slow = new Map<PartId, number>();
  let slowSteps = 0;
  for (let i = 0; i < p.steps; i++) {
    if ((totals[i] as number) <= SLOW_MS) continue;
    slowSteps++;
    const d = top(i)[0];
    if (d) slow.set(d.id, (slow.get(d.id) ?? 0) + 1);
  }
  const LW = NP + 3;
  const loopTotals = new Float64Array(p.loops), loopSteps = new Float64Array(p.loops), loopOutside = new Float64Array(p.loops);
  for (let i = 0; i < p.loops; i++) {
    loopTotals[i] = p.loopRows[i * LW + NP] as number;
    loopSteps[i] = p.loopRows[i * LW + NP + 1] as number;
    loopOutside[i] = (loopTotals[i] as number) - (p.loopRows[i * LW + NP + 2] as number);
  }
  const kinds = [...new Set(p.helper.map((h) => h.kind))];
  return {
    steps: p.steps,
    droppedSteps: p.droppedSteps,
    stepTotal: stat(totals),
    stepParts: parts(p.stepRows, p.steps, W, stepIds),
    slowLimitMs: SLOW_MS,
    slowSteps,
    slowByPart: [...slow].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count),
    worstSteps: order.slice(0, worstCount).map((i) => ({ tick: p.stepTicks[i] as number, total: totals[i] as number, parts: top(i) })),
    applied: { ...p.applied },
    loops: p.loops,
    loopTotal: stat(loopTotals),
    loopOutside: stat(loopOutside),
    loopSteps: stat(loopSteps),
    loopParts: parts(p.loopRows, p.loops, LW, loopIds),
    holds: stat(p.holds),
    messages: [...p.messages].map(([type, m]) => ({ type, count: m.count, mean: m.total / m.count, worst: m.worst })).sort((a, b) => b.worst - a.worst),
    helper: kinds.map((kind) => {
      const hs = p.helper.filter((h) => h.kind === kind);
      return { kind, plates: stat(hs.map((h) => h.platesMs)), climate: stat(hs.map((h) => h.climateMs)), colors: stat(hs.map((h) => h.colorsMs)) };
    }),
  };
}
