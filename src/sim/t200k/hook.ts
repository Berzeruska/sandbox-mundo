/**
 * Lado do worker do teste das 200 mil (branch descartável). A página conversa por um BroadcastChannel,
 * sem mexer no protocolo do jogo. Mede: custo das pessoas por ano, pior passo do relógio, pior volta do laço,
 * batalha de longe (fatias ≤ 4 ms dentro do passo) e de perto (10 passos por segundo, posições para a tela).
 */
import { Battle } from './battle';
import { Screen } from './people';

let chan: BroadcastChannel = null as unknown as BroadcastChannel;
/** O ano de todos roda no ajudante "vida e sociedade"; o relógio só manda até que passo ir. */
let life: BroadcastChannel | null = null;
let helperReady = false;
let helperStats: Record<string, number> = { count: 0, year: 0, bytes: 0 };
let lastTick = 0;
let sentTick = 0;
let peopleN = 0;
let screen: Screen | null = null;
let far: Battle | null = null;
let near: Battle | null = null;
let nearTimer: ReturnType<typeof setInterval> | null = null;
const SLICE_MS = 4;

const st = {
  worstTick: 0, ticks: 0, worstLoop: 0,
  farMs: 0, farWorstSlice: 0, farResult: '', farDone: false, farStarted: 0, farEnded: 0,
  nearMs: [] as number[], nearResult: '', screenMs: [] as number[],
};

function resetStats(): void {
  st.worstTick = 0; st.ticks = 0; st.worstLoop = 0;
  st.nearMs = []; st.screenMs = [];
}

/** Liga o canal (só no worker: nos testes do Node o núcleo roda sem ele). */
export function t200kInit(): void {
  chan = new BroadcastChannel('t200k');
  chan.onmessage = onMsg;
}

function onMsg(e: MessageEvent): void {
  const m = e.data as { cmd: string; people?: number; screen?: number; seed?: number; mode?: string };
  if (m.cmd === 'config') {
    if (m.people && !helperReady) {
      peopleN = m.people;
      if (!life) {
        life = new BroadcastChannel('t200k-life');
        life.onmessage = (ev: MessageEvent<Record<string, number>>) => { if (ev.data.type as unknown === 'stats') { helperStats = ev.data; helperReady = true; } };
      }
      life.postMessage({ type: 'init', n: m.people, first: lastTick + 1 });
      sentTick = lastTick;
      return; // o "ack" só sai quando o ajudante responder
    }
    if (!screen && m.screen) screen = new Screen(m.screen, 2027);
    chan.postMessage({ type: 'ack', people: peopleN, screen: screen?.n ?? 0 });
  } else if (m.cmd === 'reset') { resetStats(); life?.postMessage({ type: 'reset' }); }
  else if (m.cmd === 'stats') {
    chan.postMessage({ type: 'stats', ...st, ...helperStats, worstTick: st.worstTick, worstLoop: st.worstLoop, clockTick: lastTick });
  } else if (m.cmd === 'far') {
    far = new Battle(1000, m.seed ?? 3);
    st.farMs = 0; st.farWorstSlice = 0; st.farResult = ''; st.farDone = false; st.farStarted = performance.now(); st.farEnded = 0;
  } else if (m.cmd === 'near') {
    near = new Battle(1000, m.seed ?? 3);
    st.nearMs = []; st.nearResult = '';
    if (nearTimer) clearInterval(nearTimer);
    nearTimer = setInterval(nearStep, 100);
  } else if (m.cmd === 'screenOn') {
    if (nearTimer) clearInterval(nearTimer);
    nearTimer = setInterval(nearStep, 100);
  }
}

/** 10 vezes por segundo de tela: um passo de combate de perto e um passo da rotina de quem está na tela. */
function nearStep(): void {
  if (screen) {
    const t = performance.now();
    screen.tick();
    st.screenMs.push(performance.now() - t);
  }
  if (near) {
    const t = performance.now();
    near.step();
    st.nearMs.push(performance.now() - t);
    const b = near;
    chan.postMessage({ type: 'pos', x: b.x, y: b.y, state: b.state, side: b.side });
    if (b.done) { st.nearResult = b.result(); near = null; }
  } else if (screen) chan.postMessage({ type: 'pos', x: screen.x, y: screen.y, state: screen.state, side: null });
  if (!near && !screen && nearTimer) { clearInterval(nearTimer); nearTimer = null; }
}

/** Chamado pelo núcleo a cada passo do relógio, em volta do passo inteiro do mundo. */
export function t200kTick(tick: number, stepWorld: () => void): void {
  const t0 = performance.now();
  stepWorld();
  lastTick = tick;
  if (far && !st.farDone) {
    const t = performance.now();
    // Uma fatia: passos até 4 ms, sem começar um passo que passaria do limite (pelo custo do último).
    let lastStep: number;
    do {
      const s0 = performance.now();
      far.step();
      lastStep = performance.now() - s0;
    } while (!far.done && performance.now() - t + lastStep <= SLICE_MS);
    const d = performance.now() - t;
    st.farMs += d;
    if (d > st.farWorstSlice) st.farWorstSlice = d;
    if (far.done) { st.farDone = true; st.farResult = far.result(); st.farEnded = performance.now(); far = null; }
  }
  const d = performance.now() - t0;
  st.ticks++;
  if (d > st.worstTick) st.worstTick = d;
}

/** Pior volta do laço do relógio (um `advance` inteiro). */
export function t200kLoop(ms: number): void {
  if (ms > st.worstLoop) st.worstLoop = ms;
  if (life && helperReady && lastTick > sentTick) { life.postMessage({ type: 'upto', upto: lastTick }); sentTick = lastTick; }
}
