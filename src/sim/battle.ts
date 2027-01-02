/**
 * Batalha com relógio à parte (fatia, bloco 0.4; veio de `t200k/battle.ts` do branch `teste-200mil`, O-3).
 * Estrutura, ainda sem os soldados do jogo: a batalha de teste monta 1.000 soldados de formação fixa.
 * Cada soldado escolhe alvo pela grade espacial, anda e ataca; um acerto mata (`guerra.md` §4.8). Moral simples:
 * foge quando o lado perdeu muito. Um passo de combate = 1 s de batalha.
 *
 * **Relógio à parte:** a batalha não anda com o passo do mundo (1 mês). Quem chama decide quantos passos de combate
 * rodam por vez (`battleSlice`): de perto, poucos; de longe, mais; no máximo interno, tudo de uma vez. O resultado
 * depende só da semente e do total de passos, nunca do tamanho das fatias: o relógio muda quando a batalha avança,
 * nunca o resultado. Sem relógio real.
 */
import { createRng, type Rng } from '../core/rng';

/** Armas medievais: alcance (m), chance curta, chance longa, ataques por minuto de jogo. */
const WEAPONS = [
  { range: 1.5, near: 0.25, far: 0.25, perMin: 2 }, // lança/espada
  { range: 120, near: 0.12, far: 0.04, perMin: 4 }, // arco
  { range: 90, near: 0.18, far: 0.06, perMin: 1 }, // besta
] as const;
const CELL = 8;
const SIZE = 64; // grade de 64×64 células de 8 m (512 m de campo)
const SPEED = 1.3; // m por segundo de jogo
const FLEE_LOSS = 0.4;
export const MAX_STEPS = 3000;

/** Como a batalha está sendo vista. */
export type BattleView = 'near' | 'far';

/**
 * Passos de combate por chamada do relógio [proposta técnica; a escala de tempo da batalha ainda está em aberto]:
 * de perto, 1 s de batalha por chamada (para ver cada golpe); de longe em 1×, 30 s; no máximo interno, a batalha inteira.
 */
export const BATTLE_SLICE = { near: 1, far: 30 } as const;

/** Quantos passos de combate rodar nesta chamada. `max` = o máximo interno (a batalha toda numa chamada). */
export function battleSlice(view: BattleView, max = false): number {
  return max ? MAX_STEPS : BATTLE_SLICE[view];
}

/** Roda até `steps` passos de combate (para antes se a batalha acabar). Devolve quantos rodou. */
export function advanceBattle(b: Battle, steps: number): number {
  let k = 0;
  while (k < steps && !b.done) { b.step(); k++; }
  return k;
}

export class Battle {
  readonly n: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly side: Uint8Array;
  readonly weapon: Uint8Array;
  /** 0 morto, 1 lutando, 2 fugindo */
  readonly state: Uint8Array;
  private target: Int32Array;
  private cooldown: Float32Array;
  private head: Int32Array;
  private next: Int32Array;
  private rng: Rng;
  readonly alive = [0, 0];
  readonly fighting = [0, 0];
  readonly start: number[];
  steps = 0;
  winner = -1;
  private readonly cx = [0, 0];
  private readonly cy = [0, 0];

  constructor(n: number, seed: number) {
    this.n = n;
    this.rng = createRng(seed);
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.side = new Uint8Array(n); this.weapon = new Uint8Array(n);
    this.state = new Uint8Array(n); this.target = new Int32Array(n).fill(-1); this.cooldown = new Float32Array(n);
    this.head = new Int32Array(SIZE * SIZE); this.next = new Int32Array(n);
    const r = this.rng;
    const half = n >> 1;
    for (let i = 0; i < n; i++) {
      const s = i < half ? 0 : 1;
      const j = s ? i - half : i;
      this.side[i] = s;
      this.weapon[i] = j % 10 < 6 ? 0 : j % 10 < 9 ? 1 : 2;
      const row = Math.floor(j / 50), col = j % 50;
      // Formações frente a frente, a ~150 m; arqueiros atrás.
      const back = this.weapon[i] === 0 ? 0 : 12;
      this.x[i] = 130 + col * 5 + r.range(-0.5, 0.5);
      this.y[i] = s ? 330 + row * 2.5 + back : 180 - row * 2.5 - back;
      this.state[i] = 1;
      this.cooldown[i] = r.range(0, 30);
    }
    this.alive[0] = this.fighting[0] = half;
    this.alive[1] = this.fighting[1] = n - half;
    this.start = [half, n - half];
  }

  get done(): boolean {
    return this.winner >= 0 || this.steps >= MAX_STEPS;
  }

  private rebuild(): void {
    this.head.fill(-1);
    const sx = [0, 0], sy = [0, 0], sn = [0, 0];
    for (let i = 0; i < this.n; i++) {
      if (this.state[i] !== 1) continue;
      const s = this.side[i] as number;
      sx[s] = (sx[s] as number) + (this.x[i] as number); sy[s] = (sy[s] as number) + (this.y[i] as number); sn[s] = (sn[s] as number) + 1;
    }
    for (let s = 0; s < 2; s++) if (sn[s]) { this.cx[s] = (sx[s] as number) / (sn[s] as number); this.cy[s] = (sy[s] as number) / (sn[s] as number); }
    for (let i = 0; i < this.n; i++) {
      if (this.state[i] !== 1) continue;
      const c = this.cellOf(i);
      this.next[i] = this.head[c] as number;
      this.head[c] = i;
    }
  }

  private cellOf(i: number): number {
    const cx = Math.min(SIZE - 1, Math.max(0, Math.floor((this.x[i] as number) / CELL)));
    const cy = Math.min(SIZE - 1, Math.max(0, Math.floor((this.y[i] as number) / CELL)));
    return cy * SIZE + cx;
  }

  /** Inimigo lutando mais perto, procurando em anéis da grade até `maxRing`. */
  private nearest(i: number, maxRing: number): number {
    const s = this.side[i];
    const px = this.x[i] as number, py = this.y[i] as number;
    const cx = Math.min(SIZE - 1, Math.max(0, Math.floor(px / CELL)));
    const cy = Math.min(SIZE - 1, Math.max(0, Math.floor(py / CELL)));
    let best = -1, bd = Infinity;
    for (let ring = 0; ring <= maxRing; ring++) {
      for (let dy = -ring; dy <= ring; dy++) {
        const yy = cy + dy;
        if (yy < 0 || yy >= SIZE) continue;
        const edge = dy === -ring || dy === ring;
        for (let dx = -ring; dx <= ring; dx += edge ? 1 : 2 * ring || 1) {
          const xx = cx + dx;
          if (xx < 0 || xx >= SIZE) continue;
          for (let j = this.head[yy * SIZE + xx] as number; j >= 0; j = this.next[j] as number) {
            if (this.side[j] === s) continue;
            const d = ((this.x[j] as number) - px) ** 2 + ((this.y[j] as number) - py) ** 2;
            if (d < bd) { bd = d; best = j; }
          }
        }
      }
      if (best >= 0 && ring * CELL >= Math.sqrt(bd)) break;
    }
    return best;
  }

  /** Um passo de combate (1 s de jogo). */
  step(): void {
    if (this.done) return;
    this.steps++;
    this.rebuild();
    const r = this.rng;
    for (let i = 0; i < this.n; i++) {
      const st = this.state[i];
      if (st === 0) continue;
      const s = this.side[i] as number;
      if (st === 2) { this.y[i] = (this.y[i] as number) + (s ? SPEED * 1.5 : -SPEED * 1.5); continue; }
      // Moral: lado que perdeu muito pode fugir.
      if (1 - (this.alive[s] as number) / (this.start[s] as number) > FLEE_LOSS && r.next() < 0.05) {
        this.state[i] = 2; this.fighting[s] = (this.fighting[s] as number) - 1; continue;
      }
      let t = this.target[i] as number;
      if (t < 0 || this.state[t] !== 1 || (this.steps & 7) === 0) { t = this.nearest(i, 6); this.target[i] = t; }
      if (t < 0) {
        // Ninguém por perto: marcha para o centro do outro lado.
        const o = 1 - s;
        const dx = (this.cx[o] as number) - (this.x[i] as number), dy = (this.cy[o] as number) - (this.y[i] as number);
        const d = Math.hypot(dx, dy) || 1;
        this.x[i] = (this.x[i] as number) + (dx / d) * SPEED; this.y[i] = (this.y[i] as number) + (dy / d) * SPEED;
        continue;
      }
      const w = WEAPONS[this.weapon[i] as number] as (typeof WEAPONS)[number];
      const dx = (this.x[t] as number) - (this.x[i] as number), dy = (this.y[t] as number) - (this.y[i] as number);
      const d = Math.hypot(dx, dy);
      if (d > w.range) { this.x[i] = (this.x[i] as number) + (dx / d) * SPEED; this.y[i] = (this.y[i] as number) + (dy / d) * SPEED; continue; }
      const cd = (this.cooldown[i] as number) - 1;
      if (cd > 0) { this.cooldown[i] = cd; continue; }
      this.cooldown[i] = 60 / w.perMin;
      const chance = d <= w.range / 3 ? w.near : w.far;
      if (r.next() < chance) {
        const ts = this.side[t] as number;
        this.state[t] = 0; this.alive[ts] = (this.alive[ts] as number) - 1; this.fighting[ts] = (this.fighting[ts] as number) - 1;
      }
    }
    for (let s = 0; s < 2; s++) if ((this.fighting[s] as number) < (this.start[s] as number) * 0.1) this.winner = 1 - s;
  }

  /** Resultado comparável (de perto × de longe, mesma semente). */
  result(): string {
    return `${this.winner}:${this.alive[0]}:${this.alive[1]}:${this.steps}`;
  }
}
