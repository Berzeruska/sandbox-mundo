/**
 * Protótipo do teste das 200 mil pessoas (branch descartável `teste-200mil`; critérios em
 * `docs/testes/200mil-criterios.md`). Pessoas em arrays tipados, uma coluna por dado, sem objeto por pessoa.
 * Nível 1 (todos): o ano de cada pessoa repartido nos 12 passos do mês. Nível 3 (notáveis): 1% com história.
 * Sem desenho. Toda sorte vem do gerador com semente.
 */
import { createRng, type Rng } from '../../core/rng';

export const VILLAGE_SIZE = 200;
export const NOTABLE_EVENTS = 64;
const F_ALIVE = 1;
const F_NOTABLE = 2;

export const enum Ev { Born = 1, Married = 2, Child = 3, Belief = 4, Death = 5 }

export class People {
  readonly cap: number;
  readonly slots: number;
  count = 0;
  year = 0;
  births = 0;
  deaths = 0;
  readonly rng: Rng;
  // Colunas (bytes por pessoa: ver `bytesPerSlot`).
  readonly age: Uint8Array;
  readonly sex: Uint8Array;
  readonly nation: Uint8Array;
  readonly village: Uint16Array;
  readonly hunger: Uint8Array;
  readonly health: Uint8Array;
  readonly belief: Uint8Array;
  readonly job: Uint8Array;
  readonly flags: Uint8Array;
  readonly mood: Int8Array;
  readonly spouse: Int32Array;
  readonly mother: Int32Array;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly notable: Int32Array; // índice na tabela de notáveis, ou -1
  private free: Int32Array;
  private freeTop = 0;
  // Aldeias
  readonly villages: number;
  readonly food: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly vPop: Int32Array;
  readonly vBelief: Int32Array; // contagem por crença (4 crenças)
  readonly waitM: Int32Array; // solteiro esperando par, por aldeia
  readonly waitF: Int32Array;
  // Notáveis: história em anel
  readonly notables: number;
  readonly history: Int32Array; // 4 ints por fato: ano, tipo, outra pessoa, lugar
  readonly histLen: Uint8Array;
  private notableFree: Int32Array;
  private notableTop = 0;

  constructor(cap: number, seed: number) {
    this.cap = cap;
    this.slots = Math.ceil(cap * 1.05) + 16;
    this.rng = createRng(seed);
    const n = this.slots;
    this.age = new Uint8Array(n); this.sex = new Uint8Array(n); this.nation = new Uint8Array(n);
    this.village = new Uint16Array(n); this.hunger = new Uint8Array(n); this.health = new Uint8Array(n);
    this.belief = new Uint8Array(n); this.job = new Uint8Array(n); this.flags = new Uint8Array(n);
    this.mood = new Int8Array(n); this.spouse = new Int32Array(n).fill(-1); this.mother = new Int32Array(n).fill(-1);
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.notable = new Int32Array(n).fill(-1);
    this.free = new Int32Array(n);
    for (let i = n - 1; i >= 0; i--) this.free[this.freeTop++] = i;
    this.villages = Math.max(2, Math.ceil(cap / VILLAGE_SIZE));
    const v = this.villages;
    this.food = new Float32Array(v); this.vx = new Float32Array(v); this.vy = new Float32Array(v);
    this.vPop = new Int32Array(v); this.vBelief = new Int32Array(v * 4);
    this.waitM = new Int32Array(v).fill(-1); this.waitF = new Int32Array(v).fill(-1);
    this.notables = Math.ceil(this.slots / 100) + 8;
    this.history = new Int32Array(this.notables * NOTABLE_EVENTS * 4);
    this.histLen = new Uint8Array(this.notables);
    this.notableFree = new Int32Array(this.notables);
    for (let i = this.notables - 1; i >= 0; i--) this.notableFree[this.notableTop++] = i;
    const r = this.rng;
    for (let k = 0; k < v; k++) {
      this.vx[k] = r.range(0, 4000); this.vy[k] = r.range(0, 4000); this.food[k] = VILLAGE_SIZE;
    }
    for (let i = 0; i < cap; i++) {
      const k = Math.floor((i / cap) * v);
      this.spawn(k, r.int(0, 70), -1);
    }
  }

  /** Bytes guardados (arrays tipados), para explicar a medição de memória. */
  get bytes(): number {
    let b = 0;
    for (const a of [this.age, this.sex, this.nation, this.village, this.hunger, this.health, this.belief, this.job, this.flags, this.mood,
      this.spouse, this.mother, this.x, this.y, this.notable, this.free, this.food, this.vx, this.vy, this.vPop, this.vBelief,
      this.waitM, this.waitF, this.history, this.histLen, this.notableFree]) b += a.byteLength;
    return b;
  }

  private spawn(k: number, age: number, mother: number): number {
    if (this.freeTop === 0) return -1;
    const i = this.free[--this.freeTop] as number;
    const r = this.rng;
    this.age[i] = age; this.sex[i] = r.uint32() & 1; this.nation[i] = k < this.villages / 2 ? 0 : 1;
    this.village[i] = k; this.hunger[i] = 0; this.health[i] = 200; this.job[i] = r.uint32() % 6;
    const b = mother >= 0 ? (this.belief[mother] as number) : r.uint32() & 3;
    this.belief[i] = b; this.mood[i] = 0; this.spouse[i] = -1; this.mother[i] = mother;
    this.x[i] = (this.vx[k] as number) + r.range(-20, 20); this.y[i] = (this.vy[k] as number) + r.range(-20, 20);
    let flags = F_ALIVE;
    if (this.notableTop > 0 && r.next() < 0.01) {
      const nb = this.notableFree[--this.notableTop] as number;
      this.notable[i] = nb; this.histLen[nb] = 0; flags |= F_NOTABLE;
    }
    this.flags[i] = flags;
    this.vPop[k] = (this.vPop[k] as number) + 1; this.vBelief[k * 4 + b] = (this.vBelief[k * 4 + b] as number) + 1;
    this.count++;
    if (flags & F_NOTABLE) this.record(i, Ev.Born, mother, k);
    return i;
  }

  private record(i: number, type: Ev, other: number, place: number): void {
    const nb = this.notable[i] as number;
    if (nb < 0) return;
    const len = this.histLen[nb] as number;
    const slot = len < NOTABLE_EVENTS ? len : (this.year % NOTABLE_EVENTS);
    const o = (nb * NOTABLE_EVENTS + slot) * 4;
    this.history[o] = this.year; this.history[o + 1] = type; this.history[o + 2] = other; this.history[o + 3] = place;
    if (len < NOTABLE_EVENTS) this.histLen[nb] = len + 1;
  }

  private kill(i: number): void {
    const k = this.village[i] as number;
    this.record(i, Ev.Death, -1, k);
    const s = this.spouse[i] as number;
    if (s >= 0) this.spouse[s] = -1;
    if (this.waitM[k] === i) this.waitM[k] = -1;
    if (this.waitF[k] === i) this.waitF[k] = -1;
    const nb = this.notable[i] as number;
    if (nb >= 0) { this.notableFree[this.notableTop++] = nb; this.notable[i] = -1; }
    this.flags[i] = 0;
    this.vPop[k] = (this.vPop[k] as number) - 1; { const bi = k * 4 + (this.belief[i] as number); this.vBelief[bi] = (this.vBelief[bi] as number) - 1; }
    this.free[this.freeTop++] = i;
    this.count--; this.deaths++;
  }

  /** Um passo mensal: faz o ano de 1/12 das pessoas (a fatia `month` de 0 a 11). */
  stepMonth(month: number): void {
    const n = this.slots;
    const from = Math.floor((n * month) / 12);
    const to = Math.floor((n * (month + 1)) / 12);
    if (month === 0) {
      this.year++;
      // Colheita das aldeias: produção vem do trabalho do ano anterior (já somado em `food`).
    }
    const r = this.rng;
    const age = this.age, flags = this.flags, village = this.village, food = this.food, hunger = this.hunger;
    for (let i = from; i < to; i++) {
      const f = flags[i] as number;
      if (!(f & F_ALIVE)) continue;
      const k = village[i] as number;
      const a = (age[i] as number) + 1;
      age[i] = a > 255 ? 255 : a;
      // Come
      const fk = (food[k] as number) - 1;
      if (fk < 0) { hunger[i] = Math.min(255, (hunger[i] as number) + 1); this.mood[i] = Math.max(-100, (this.mood[i] as number) - 10); }
      else { food[k] = fk; hunger[i] = 0; }
      // Trabalha (adulto produz; o ofício muda o quanto)
      if (a >= 12 && a < 65) food[k] = (food[k] as number) + 1.6 + (this.job[i] as number) * 0.08;
      // Morre (idade, fome, doença)
      const pDeath = (a < 5 ? 0.02 : a < 50 ? 0.006 : 0.006 + (a - 50) * 0.004) + (hunger[i] as number) * 0.15;
      if (r.next() < pDeath) { this.kill(i); continue; }
      // Casa
      if (a >= 16 && this.spouse[i] === -1) {
        const male = this.sex[i] === 1;
        const other = male ? (this.waitF[k] as number) : (this.waitM[k] as number);
        if (other >= 0 && other !== i && flags[other] && this.spouse[other] === -1) {
          this.spouse[i] = other; this.spouse[other] = i;
          if (male) this.waitF[k] = -1; else this.waitM[k] = -1;
          this.record(i, Ev.Married, other, k); this.record(other, Ev.Married, i, k);
        } else if (male) this.waitM[k] = i; else this.waitF[k] = i;
      }
      // Tem filho (mulher casada, 16 a 45; o teto segura os nascimentos)
      if (this.sex[i] === 0 && a >= 16 && a <= 45 && (this.spouse[i] as number) >= 0 && this.count < this.cap && r.next() < 0.28) {
        const c = this.spawn(k, 0, i);
        if (c >= 0) { this.births++; this.record(i, Ev.Child, c, k); }
      }
      // Crê: pode adotar a crença mais comum da aldeia
      if (r.next() < 0.02) {
        let best = 0;
        for (let b = 1; b < 4; b++) if ((this.vBelief[k * 4 + b] as number) > (this.vBelief[k * 4 + best] as number)) best = b;
        const old = this.belief[i] as number;
        if (best !== old) {
          this.vBelief[k * 4 + old] = (this.vBelief[k * 4 + old] as number) - 1; this.vBelief[k * 4 + best] = (this.vBelief[k * 4 + best] as number) + 1; this.belief[i] = best;
          this.record(i, Ev.Belief, best, k);
        }
      }
    }
  }

  /** Resumo determinístico (para o teste: mesma semente, mesmo mundo). */
  digest(): number {
    let h = 0;
    for (let i = 0; i < this.slots; i++) {
      if (!this.flags[i]) continue;
      h = (Math.imul(h, 31) + (this.age[i] as number) * 7 + (this.belief[i] as number) + (this.spouse[i] as number)) | 0;
    }
    return (h ^ this.count ^ (this.births << 8)) >>> 0;
  }
}

/** Nível 2: rotina diária de quem está na tela (casa → trabalho → comida → casa). */
export class Screen {
  readonly n: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly state: Uint8Array;
  readonly hx: Float32Array; readonly hy: Float32Array;
  readonly wx: Float32Array; readonly wy: Float32Array;
  private rng: Rng;
  step = 0;
  constructor(n: number, seed: number) {
    this.n = n;
    this.rng = createRng(seed);
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.state = new Uint8Array(n);
    this.hx = new Float32Array(n); this.hy = new Float32Array(n); this.wx = new Float32Array(n); this.wy = new Float32Array(n);
    const r = this.rng;
    for (let i = 0; i < n; i++) {
      this.hx[i] = this.x[i] = r.range(0, 300); this.hy[i] = this.y[i] = r.range(0, 300);
      this.wx[i] = r.range(0, 300); this.wy[i] = r.range(0, 300);
    }
  }
  /** Um passo de 1/10 s de tela (1 dia por segundo: 10 passos por dia). */
  tick(): void {
    const phase = this.step % 10;
    this.step++;
    for (let i = 0; i < this.n; i++) {
      const goal = phase < 2 ? 0 : phase < 6 ? 1 : phase < 7 ? 2 : 0;
      const tx = goal === 1 ? (this.wx[i] as number) : goal === 2 ? 150 : (this.hx[i] as number);
      const ty = goal === 1 ? (this.wy[i] as number) : goal === 2 ? 150 : (this.hy[i] as number);
      const dx = tx - (this.x[i] as number), dy = ty - (this.y[i] as number);
      const d = Math.hypot(dx, dy);
      const sp = 6 + (this.rng.next() - 0.5);
      if (d > sp) { this.x[i] = (this.x[i] as number) + (dx / d) * sp; this.y[i] = (this.y[i] as number) + (dy / d) * sp; this.state[i] = goal + 1; }
      else this.state[i] = 0;
    }
  }
}
