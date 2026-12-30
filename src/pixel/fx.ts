import type { Place } from '../maquete/chart';
import type { ViewCamera } from '../render/view-camera';
import { DisasterKind, type DisasterEvent } from '../world/disasters/types';
import { FX, type AtlasRect } from './atlas';
import { DUST_SIZES, FLASH_SIZES, PUFF_SIZES } from './fx-art';
import { h3 } from './raster';
import { SPRITE_FLOATS, type SpriteList } from './renderer';

/**
 * Efeitos da vista de perto (T6), no estilo dos vídeos de guerra: chama nas células que queimam e fumaça subindo e indo com o vento; na queda
 * do meteoro, rocha em brasa com rastro e, no impacto, clarão, cascalho voando, brasas e uma nuvem de fumaça que se abre, sobe e some em
 * pontilhado; coluna de fumaça e brasas no vulcão; poeira no terremoto; raio. A cratera, o chão queimado e a árvore queimada vêm do estado do
 * mundo (o pintor dos pedaços), não daqui.
 *
 * Só desenho: nada aqui muda a simulação. Cada partícula é uma conta do tempo desde o começo do efeito, com sorteio fixo por índice
 * (`h3`): não há estado por partícula, e pausar congela tudo no lugar.
 */
const CLOUD_SECONDS = 11, FLASH_SECONDS = 0.6, DEBRIS_SECONDS = 1.3, VENT_SECONDS = 9, QUAKE_SECONDS = 3.2, BOLT_SECONDS = 0.35, FIRE_TOUCH_SECONDS = 1.6;
const MAX_FLAMES = 600;

interface Burst { kind: 'impact' | 'vent' | 'dust' | 'bolt' | 'spark'; point: readonly number[]; t0: number; until: number; seed: number; power: number }
interface Rock { id: number; point: readonly number[] }

export class PixelFx {
  readonly sprites: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 2048), count: 0 };
  private flames = new Map<number, { cells: Float32Array; place: Place }>();
  private bursts: Burst[] = [];
  private rocks: Rock[] = [];
  private last = 0;
  private frozenFor = 0;
  private clock = 0;
  private seed = 1;
  private p = { x: 0, y: 0 };
  /** Quanto da queda do meteoro `id` já passou (0 a 1), dado pelo efeito do globo, que acompanha o passo da simulação. */
  meteorProgress: (id: number) => number | undefined = () => undefined;

  constructor(private rects: readonly AtlasRect[]) {}

  get active(): boolean { return this.flames.size > 0 || this.bursts.length > 0 || this.rocks.length > 0; }

  setFlames(key: number, cells: Float32Array, place: Place): void {
    if (cells.length) this.flames.set(key, { cells, place }); else this.flames.delete(key);
  }
  setPlace(key: number, place: Place): void { const f = this.flames.get(key); if (f) f.place = place; }
  removeChunk(key: number): void { this.flames.delete(key); }
  clear(): void { this.flames.clear(); this.bursts = []; this.rocks = []; }

  /** Resposta no toque do jogador, antes de a simulação responder. */
  action(kind: number, point: readonly number[]): void {
    if (kind === DisasterKind.Volcano) this.burst('vent', point, VENT_SECONDS * 0.7, 1);
    if (kind === DisasterKind.Fire) this.burst('spark', point, FIRE_TOUCH_SECONDS, 1);
    if (kind === DisasterKind.Quake) this.burst('dust', point, QUAKE_SECONDS, 1);
  }

  add(e: DisasterEvent): void {
    if (e.kind === DisasterKind.Meteor) this.rocks.push({ id: e.id, point: e.point });
    if (e.kind === DisasterKind.Volcano) this.burst('vent', e.point, VENT_SECONDS, Math.max(1, e.magnitude / 3));
    if (e.kind === DisasterKind.Quake) this.burst('dust', e.point, QUAKE_SECONDS, Math.max(1, e.magnitude - 5));
    if (e.kind === DisasterKind.Lightning) this.burst('bolt', e.point, BOLT_SECONDS, 1);
  }

  /** A rocha bateu: clarão, cascalho e a nuvem. */
  land(id: number, power = 1): void {
    const i = this.rocks.findIndex((r) => r.id === id);
    if (i < 0) return;
    const r = this.rocks[i] as Rock;
    this.rocks.splice(i, 1);
    this.burst('impact', r.point, CLOUD_SECONDS, power);
  }

  private burst(kind: Burst['kind'], point: readonly number[], seconds: number, power: number): void {
    this.bursts.push({ kind, point, t0: this.clock, until: this.clock + seconds, seed: this.seed++, power });
    if (this.bursts.length > 40) this.bursts.shift();
  }

  /**
   * Põe um desenho na lista. `sx, sy`: ponto do chão na tela; `lift`: quanto acima do chão (pixels de arte); `top`: na frente de tudo
   * (fumaça, clarão), senão ordenado pelo pé como as plantas e os bichos.
   */
  private put(r: AtlasRect, sx: number, sy: number, s: number, lift: number, fade: number, top: boolean, flip = false): void {
    const L = this.sprites;
    if ((L.count + 1) * SPRITE_FLOATS > L.data.length) { const n = new Float32Array(L.data.length * 2); n.set(L.data); (L as { data: Float32Array }).data = n; }
    const K = top ? Math.ceil(4000 / s) : 0, d = L.data, o = L.count * SPRITE_FLOATS;
    d[o] = Math.round(sx); d[o + 1] = Math.round(sy) + K * s;
    d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = r.w; d[o + 5] = r.h; d[o + 6] = r.ax; d[o + 7] = r.ay + K + Math.round(lift);
    d[o + 8] = flip ? 1 : 0; d[o + 9] = Math.max(0, Math.min(1, fade));
    L.count++;
  }

  private puff(size: number): AtlasRect { return this.rects[FX.puff + Math.max(0, Math.min(PUFF_SIZES.length - 1, size))] as AtlasRect; }

  update(time: number, paused: boolean, cam: ViewCamera, wind: readonly [number, number, number]): void {
    if (paused) this.frozenFor += Math.max(0, time - this.last);
    this.last = time;
    const t = time - this.frozenFor;
    this.clock = t;
    this.sprites.count = 0;
    this.bursts = this.bursts.filter((b) => t < b.until + 0.5);
    const F = cam.frame(), s = F.s, W = cam.width, H = cam.height;
    // Vento na tela (para onde a fumaça vai), em pixels de arte por segundo.
    const wx = (F.ax * wind[0] + F.bx * wind[1]) / Math.max(1e-6, Math.hypot(F.ax, F.bx)) * (4 + wind[2] * 10);
    const wy = (F.ay * wind[0] + F.by * wind[1]) / Math.max(1e-6, Math.hypot(F.ay, F.by)) * (4 + wind[2] * 10) * 0.5;
    const on = (x: number, y: number, m: number): boolean => x > -m && y > -m && x < W + m && y < H + m;

    // Fogo: uma chama por ponto que queima; um em cada três solta fumaça.
    let n = 0;
    for (const { cells, place: p } of this.flames.values()) {
      for (let k = 0; k + 1 < cells.length && n < MAX_FLAMES; k += 2) {
        const lx = cells[k] as number, lz = cells[k + 1] as number;
        cam.chartToScreen(p[0] + p[2] * lx + p[3] * lz, p[1] - p[3] * lx + p[2] * lz, this.p);
        const sx = this.p.x, sy = this.p.y;
        if (!on(sx, sy, 200 * s)) continue;
        n++;
        const h = h3(Math.round(lx * 7), Math.round(lz * 7), 9);
        this.put(this.rects[FX.flame + (Math.floor(t * 9 + h * 3) % 3)] as AtlasRect, sx, sy, s, 0, 1, false, h > 0.5);
        if (k % 6 === 0) this.smokeColumn(sx, sy, s, t, h * 97, 3, 1, wx, wy, 0.5);
      }
    }

    // Meteoro caindo: a rocha vem do alto à esquerda, com fogo e fumaça atrás.
    for (const r of this.rocks) {
      const u = this.meteorProgress(r.id);
      if (u === undefined) continue;
      const g = cam.worldToScreen(r.point as [number, number, number]);
      if (!g.visible) continue;
      const fall = (1 - Math.min(1, u)) * 160;
      const rx = g.x - fall * 0.9 * s, ry = g.y;
      this.put(this.rects[FX.rock] as AtlasRect, rx, ry, s, fall * 0.75, 1, true);
      for (let i = 1; i < 14; i++) {
        const back = i * 3.2, a = 1 - i / 14;
        const rect = i < 4 ? (this.rects[FX.flash] as AtlasRect) : this.puff(i < 8 ? 0 : 1);
        this.put(rect, rx - back * 0.9 * s, ry, s, fall * 0.75 + back * 0.75, i < 4 ? a : a * 0.9, true);
      }
    }

    for (const b of this.bursts) {
      const g = cam.worldToScreen(b.point as [number, number, number]);
      if (!g.visible || !on(g.x, g.y, 300 * s)) continue;
      const age = t - b.t0, sx = g.x, sy = g.y;
      if (b.kind === 'impact') this.impact(sx, sy, s, age, b, wx, wy);
      else if (b.kind === 'vent') {
        const end = Math.max(0, Math.min(1, (b.until - t) / 2));
        for (let c = 0; c < 3; c++) this.smokeColumn(sx + (c - 1) * 5 * s, sy, s, t, b.seed * 13 + c, 9, b.power * 1.6, wx, wy, end);
        // Brasas jogadas para cima e caindo.
        for (let i = 0; i < 14; i++) {
          const life = 1.4, ph = ((t * 0.9 + h3(b.seed, i, 1)) % 1) * life, a = h3(b.seed, i, 2) * 6.283;
          const v = 18 + h3(b.seed, i, 3) * 26;
          this.put(this.rects[FX.ember] as AtlasRect, sx + Math.cos(a) * v * 0.5 * ph * s, sy + Math.sin(a) * v * 0.2 * ph * s, s, 6 + v * ph - 22 * ph * ph, end * (1 - ph / life), true);
        }
      } else if (b.kind === 'dust') {
        for (let i = 0; i < 18 * Math.min(3, b.power); i++) {
          const a = h3(b.seed, i, 1) * 6.283, d = 10 + h3(b.seed, i, 2) * 50 * b.power, u = Math.min(1, age / QUAKE_SECONDS);
          const rect = this.rects[FX.dust + Math.min(DUST_SIZES.length - 1, Math.floor(u * 3 + h3(b.seed, i, 3)))] as AtlasRect;
          this.put(rect, sx + Math.cos(a) * d * (0.6 + u * 0.4) * s, sy + Math.sin(a) * d * 0.5 * (0.6 + u * 0.4) * s, s, u * 6, 1 - u, true);
        }
      } else if (b.kind === 'bolt') {
        this.put(this.rects[FX.bolt + (b.seed & 1)] as AtlasRect, sx, sy, s, 0, age < BOLT_SECONDS * 0.6 ? 1 : 0.5, true);
        this.put(this.rects[FX.flash] as AtlasRect, sx, sy, s, 0, 1 - age / BOLT_SECONDS, true);
      } else {
        for (let i = 0; i < 6; i++) this.put(this.rects[FX.flame + ((Math.floor(t * 9) + i) % 3)] as AtlasRect, sx + (h3(b.seed, i, 1) - 0.5) * 14 * s, sy + (h3(b.seed, i, 2) - 0.5) * 8 * s, s, 0, 1, false);
      }
    }
  }

  /** Coluna de fumaça: `count` bolas que nascem no chão, sobem, crescem, vão com o vento e somem em pontilhado. */
  private smokeColumn(sx: number, sy: number, s: number, t: number, seed: number, count: number, power: number, wx: number, wy: number, fade: number): void {
    const period = 3.2 * power;
    for (let i = 0; i < count; i++) {
      const u = ((t / period + i / count + h3(Math.round(seed), i, 4)) % 1);
      const rise = u * 46 * power, jitter = (h3(Math.round(seed), i, 5) - 0.5) * 6;
      const size = Math.floor(u * (power > 1 ? 5 : 3.2));
      this.put(this.puff(size), sx + (wx * u * period + jitter) * s, sy + wy * u * period * s, s, rise + 4, fade * (u < 0.1 ? u * 10 : 1.15 - u), true);
    }
  }

  /** O impacto: clarão nos primeiros décimos, cascalho e brasas no primeiro segundo e a nuvem que se abre por 11 s. */
  private impact(sx: number, sy: number, s: number, age: number, b: Burst, wx: number, wy: number): void {
    const P = Math.max(1, b.power);
    // A nuvem: nasce do clarão a partir de 0,15 s, bolas pequenas que crescem, se abrem do centro, sobem devagar e somem em pontilhado.
    const n = Math.round(34 * Math.min(2.5, P));
    for (let i = 0; i < n; i++) {
      const born = 0.15 + h3(b.seed, i, 6) * 0.6;
      if (age < born) continue;
      const u = Math.min(1, (age - born) / CLOUD_SECONDS), e = 1 - (1 - u) ** 3, g = Math.min(1, (age - born) / 0.8);
      const a = h3(b.seed, i, 7) * 6.283, d = (3 + Math.sqrt(h3(b.seed, i, 8)) * 70 * P) * (0.12 + e * 0.88);
      const size = Math.floor((1 + h3(b.seed, i, 9) * 2.5) * g + e * 2.2 + 0.5);
      const fade = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55;
      this.put(this.puff(size), sx + (Math.cos(a) * d + wx * u * 6) * s, sy + (Math.sin(a) * d * 0.55 + wy * u * 6) * s, s, 2 + e * 20 + Math.sin(a) * 4 * e, fade, true);
    }
    // Cascalho e brasas, por cima da fumaça nova.
    if (age < DEBRIS_SECONDS) {
      for (let i = 0; i < 60; i++) {
        const a = h3(b.seed, i, 1) * 6.283, v = (16 + h3(b.seed, i, 2) * 46) * P, up = 24 + h3(b.seed, i, 3) * 44;
        const lift = up * age - 62 * age * age;
        if (lift < -2) continue;
        const rect = this.rects[i % 3 === 0 ? FX.ember : FX.debris] as AtlasRect;
        this.put(rect, sx + Math.cos(a) * v * age * s, sy + Math.sin(a) * v * 0.55 * age * s, s, Math.max(0, lift), 1, true);
      }
    }
    // O clarão por cima de tudo: cresce rápido e encolhe; só some em pontilhado no fim.
    if (age < FLASH_SECONDS) {
      const u = age / FLASH_SECONDS, grow = u < 0.3 ? u / 0.3 : 1 - (u - 0.3) / 0.7;
      const k = Math.max(0, Math.min(FLASH_SIZES.length - 1, Math.round(grow * (FLASH_SIZES.length - 1) * Math.min(1.4, P))));
      this.put(this.rects[FX.flash + k] as AtlasRect, sx, sy, s, 0, u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, true);
    }
  }

}
