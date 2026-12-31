import type { Place } from './chart';
import { vnoise } from './fields';
import type { ViewCamera } from '../render/view-camera';
import { DisasterKind, type DisasterEvent } from '../world/disasters/types';
import { FX, type AtlasRect } from './atlas';
import { CHIP_SIZES, FLASH_SIZES, HAZE_SIZES, PUFF_SIZES, STORM_SIZES } from './fx-art';
import { FX_TUNING } from '../data/visual';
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
const CLOUD_SECONDS = FX_TUNING.impact.smokeSeconds + 2, FLASH_SECONDS = 0.22, FIREBALL_SECONDS = 1.1, DEBRIS_SECONDS = 1.3, VENT_SECONDS = 9, QUAKE_SECONDS = 6, BOLT_SECONDS = 0.35, FIRE_TOUCH_SECONDS = 1.6;
const MAX_FLAMES = 600;

interface Burst { kind: 'impact' | 'bomb' | 'vent' | 'dust' | 'bolt' | 'spark'; point: readonly number[]; t0: number; until: number; seed: number; power: number }
interface Rock { id: number; point: readonly number[] }

export class PixelFx {
  readonly sprites: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 2048), count: 0 };
  /** Fumaça difusa, desenhada por cima de tudo com transparência. */
  readonly haze: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 2048), count: 0 };
  /** Luz do fogo no chão (desenhada junto das marcas de cratera). */
  readonly lights: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 1024), count: 0 };
  /** Clarões do quadro, para irem por último na camada de cima. */
  private flashes: (AtlasRect | number)[] = [];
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
  /** Quantas chamas há nos pedaços carregados (para o som do fogo, M8). */
  get flameCount(): number { let n = 0; for (const f of this.flames.values()) n += f.cells.length / 4; return n; }

  setFlames(key: number, cells: Float32Array, place: Place): void {
    if (cells.length) this.flames.set(key, { cells, place }); else this.flames.delete(key);
  }
  setPlace(key: number, place: Place): void { const f = this.flames.get(key); if (f) f.place = place; }
  removeChunk(key: number): void { this.flames.delete(key); }

  /** Furacões (kind 0) e tempestades de areia (kind 1) que estão no mundo: centro na esfera, raio (na esfera unitária) e força. O app manda a cada quadro. */
  storms: { p: readonly number[]; radius: number; power: number; kind: number }[] = [];
  private sp = [0, 0, 0] as [number, number, number];
  /** Raio da tempestade na tela: o centro e um ponto na borda, levados para a tela. */
  private stormScreen(cam: ViewCamera, p: readonly number[], radius: number): { x: number; y: number; r: number } | null {
    const g = cam.worldToScreen(p as [number, number, number]);
    if (!g.visible) return null;
    const x = p[0] as number, y = p[1] as number, z = p[2] as number;
    // Tangente qualquer (perpendicular ao centro) para achar a borda.
    let tx = -z, ty = 0, tz = x;
    if (Math.abs(x) + Math.abs(z) < 1e-3) { tx = 1; ty = 0; tz = 0; }
    const tl = Math.hypot(tx, ty, tz);
    const q = this.sp;
    q[0] = x + (tx / tl) * radius; q[1] = y + (ty / tl) * radius; q[2] = z + (tz / tl) * radius;
    const ql = Math.hypot(q[0], q[1], q[2]); q[0] /= ql; q[1] /= ql; q[2] /= ql;
    const e = cam.worldToScreen(q);
    return { x: g.x, y: g.y, r: Math.hypot(e.x - g.x, e.y - g.y) };
  }

  /**
   * Furacão visto de cima (item 8): espiral de nuvem com 4 braços que gira; o braço é largo perto do olho e afina e esfiapa na ponta;
   * o olho fica limpo, com uma parede densa em volta; a nuvem faz sombra no chão, deslocada.
   */
  private hurricane(cx: number, cy: number, R: number, s: number, t: number, power: number, seed: number, W: number, H: number): void {
    const big = HAZE_SIZES.length - 1, a0 = t * 0.12 + seed, b = (HAZE_SIZES[big] as number) * s, a = Math.min(1, 0.4 + power);
    const along = Math.min(360, Math.ceil((R * 2.6) / (b * 0.35))), across = Math.min(12, Math.ceil((R * 0.3) / (b * 0.4)));
    const vis = (x: number, y: number): boolean => x > -b && y > -b && x < W + b && y < H + b;
    const shX = R * 0.035 + 8 * s, shY = R * 0.05 + 12 * s;
    for (let pass = 0; pass < 2; pass++) for (let arm = 0; arm < 4; arm++) for (let i = 0; i < along; i++) {
      const v = i / along, u = 0.1 + 0.9 * Math.pow(v, 1.2), r = R * u, th = a0 + arm * Math.PI / 2 - 2.4 * Math.log(u);
      // Largura: cheia perto do olho, fina na ponta; a ponta esfiapa (flocos rareiam e somem).
      const wid = R * 0.3 * (1 - 0.75 * v) * (0.6 + 0.4 * Math.sin(v * 9 + arm));
      const n = Math.max(1, Math.round(across * (1 - 0.7 * v)));
      for (let w = 0; w < n; w++) {
        const k = arm * 99991 + i * 131 + w;
        if (v > 0.75 && h3(seed, k, 5) < (v - 0.75) * 3.2) continue;
        const off = ((w + h3(seed, k, 1)) / n - 0.5) * wid;
        let x = cx + Math.cos(th) * (r + off), y = cy + Math.sin(th) * (r + off) * 0.9;
        const size = Math.max(2, big - Math.floor(h3(seed, k, 3) * 2 + v * 2));
        const edge = 1 - (Math.abs(off) / (wid * 0.5 + 1)) * 0.6;
        const alpha = (1 - 0.3 * v) * a * edge * Math.min(1, (1 - v) * 5);
        if (pass === 0) {
          // Sombra no chão, por baixo e deslocada (a luz vem do noroeste).
          if (w % 2 === 0) { x += shX; y += shY; if (vis(x, y)) this.soft(this.rects[FX.hazeDark + size] as AtlasRect, x, y, alpha * 0.28); }
        } else if (vis(x, y)) this.soft(this.rects[FX.stormHaze + size] as AtlasRect, x, y, alpha);
      }
    }
    // Parede do olho: anel denso, com o olho limpo no meio.
    const ring = Math.min(160, Math.ceil((6.283 * R * 0.1) / (b * 0.3)));
    for (let k = 0; k < ring; k++) {
      const th = a0 * 1.6 + (k / ring) * 6.283, r = R * (0.08 + h3(seed, k, 9) * 0.05), x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r * 0.9;
      if (vis(x, y)) this.soft(this.rects[FX.stormHaze + big] as AtlasRect, x, y, 0.95 * a);
    }
  }

  /** Índice do maior floco de tempestade que cabe em `target` pixels de tela. */
  private stormSize(target: number, s: number): number {
    let k = 2;
    for (let i = 0; i < STORM_SIZES.length; i++) if ((STORM_SIZES[i] as number) * s <= target) k = i;
    return k;
  }

  /**
   * Tempestade de areia (item 8): muralha alta e grossa de areia na frente, de bolhas grandes empilhadas, borda torta e sombra larga no
   * chão à frente; atrás, uma massa densa, quase opaca, que esconde o chão e rala só na cauda. Os flocos crescem com o raio na tela.
   */
  private sandstorm(cx: number, cy: number, R: number, s: number, t: number, power: number, seed: number, wx: number, wy: number, W: number, H: number): void {
    // Sem vento na tela, a tempestade anda para leste-sudeste (nunca fica parada e redonda).
    const wl0 = Math.hypot(wx, wy), wxx = wl0 > 0.05 ? wx : 0.95, wyy = wl0 > 0.05 ? wy : 0.3, wl = Math.hypot(wxx, wyy), dx = wxx / wl, dy = wyy / wl, a = Math.min(1, 0.5 + power), head = Math.atan2(dy, dx);
    const kCore = this.stormSize(R * 0.22, s), bCore = (STORM_SIZES[kCore] as number) * s;
    const kFront = this.stormSize(R * 0.18, s), bFront = (STORM_SIZES[kFront] as number) * s;
    const vis = (x: number, y: number, b: number): boolean => x > -b && y > -b && x < W + b && y < H + b;
    // Borda torta: o raio muda com o ângulo, em duas escalas, e anda devagar.
    const rim = (th: number): number => R * (0.8 + 0.14 * vnoise(Math.cos(th) * 2 + t * 0.05, Math.sin(th) * 2, seed) + 0.08 * vnoise(Math.cos(th) * 6, Math.sin(th) * 6 + t * 0.1, seed + 1));
    const fill = Math.min(3600, Math.ceil((Math.PI * R * R * 0.75) / (bCore * bCore * 0.08)));
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < fill; i++) {
      if (pass === 0 && i % 3 !== 0) continue;
      const ang = h3(seed, i, 1) * 6.283, q = Math.sqrt(h3(seed, i, 2)), lim = rim(ang);
      const run = (t * 25 * s * (0.6 + h3(seed, i, 3))) % (0.25 * R);
      // Alongada no vento: a cauda (contra o vento) estica em rastros; a frente fica curta e densa.
      const ox = Math.cos(ang) * q * lim, oy = Math.sin(ang) * q * lim, al = ox * dx + oy * dy, tail = al < 0 ? 2.4 : 0.75;
      let x = cx + ox + dx * (al * (tail - 1)) + dx * run, y = cy + (oy + dy * (al * (tail - 1)) + dy * run) * 0.8 - h3(seed, i, 5) * R * 0.05;
      // Densa junto da frente, rala na cauda.
      const toward = (Math.cos(ang - head) * q + 1) / 2, alpha = (0.65 + 0.35 * toward) * a;
      const k = Math.max(2, kCore - Math.floor(h3(seed, i, 4) * 2));
      if (pass === 0) { x += R * 0.05; y += R * 0.07; if (vis(x, y, bCore)) this.soft(this.rects[FX.sandDark + k] as AtlasRect, x, y, alpha * 0.35); }
      else if (vis(x, y, bCore)) this.soft(this.rects[FX.sandHaze + k] as AtlasRect, x, y, alpha);
    }
    // Rastros: faixas que saem da traseira (contra o vento) e se desfiam, mostrando para onde a tempestade anda.
    const kTail = Math.max(2, kCore - 2), bTail = (STORM_SIZES[kTail] as number) * s, nx = -dy, ny = dx;
    for (let r = 0; r < 9; r++) {
      const off = (r / 8 - 0.5) * 1.5 * R, along = R * (1.1 + 0.9 * h3(seed, r, 11)), back = rim(head + Math.PI + (r / 8 - 0.5) * 1.6) * 0.85;
      const steps = Math.ceil(along / (bTail * 0.35));
      for (let k = 0; k < steps; k++) {
        const u = k / steps, wob = Math.sin(u * 5 + r + t * 0.4) * bTail * 0.4;
        const x = cx + nx * (off * (1 + u * 0.3) + wob) - dx * (back + u * along) + dx * ((t * 25 * s) % (bTail * 0.35));
        const y = cy + (ny * (off * (1 + u * 0.3) + wob) - dy * (back + u * along)) * 0.8;
        if (vis(x, y, bTail)) this.soft(this.rects[FX.sandHaze + kTail - (u > 0.6 ? 1 : 0)] as AtlasRect, x, y, a * 0.75 * (1 - u) ** 1.5);
      }
    }
    // Frente: faixa grossa na borda virada para o vento, em 3 andares de bolhas (base escura, meio, topo claro que rola), com sombra à frente.
    const front = Math.min(260, Math.ceil((R * 2.6) / (bFront * 0.3))), tall = R * 0.16;
    for (let k = 0; k < front; k++) {
      const th = head + (k / (front - 1) - 0.5) * 2.6, lim = rim(th), fall = Math.cos(th - head);
      if (fall < 0.12) continue;
      const ex = cx + Math.cos(th) * lim, ey = cy + Math.sin(th) * lim * 0.8;
      if (!vis(ex, ey, bFront + tall)) continue;
      this.soft(this.rects[FX.sandDark + kFront] as AtlasRect, ex + dx * R * 0.07, ey + dy * R * 0.07 + R * 0.03, 0.4 * a * fall);
      for (let d = 0; d < 3; d++) for (let tier = 0; tier < 3; tier++) {
        const kk = k * 31 + d * 7 + tier, roll = Math.sin(t * 1.3 + k * 0.6 + tier) * tall * 0.1;
        const size = Math.max(2, kFront - Math.floor(h3(seed, kk, 6) * 2) - (tier === 2 ? 1 : 0));
        const lift = tier * tall * (0.35 + 0.25 * fall) * (0.7 + 0.6 * h3(seed, kk, 8));
        const r = this.rects[FX.sandHaze + size] as AtlasRect;
        this.soft(r, ex - dx * d * bFront * 0.35 + (h3(seed, kk, 7) - 0.5) * bFront * 0.5, ey - dy * d * bFront * 0.35 - lift - roll, 0.92 * a * fall);
      }
    }
  }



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

  /** Bomba (M7): o mesmo clarão, cascalho e nuvem do impacto, no ponto. */
  /** Bomba (M7): bola de fogo que dura ~1 s (clara no miolo, laranja na borda) e fumaça clara e bege, além do cascalho do impacto. */
  explode(point: readonly number[], power = 1): void { this.burst('bomb', point, CLOUD_SECONDS, power); }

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
    this.sprites.count = 0; this.haze.count = 0; this.lights.count = 0;
    this.bursts = this.bursts.filter((b) => t < b.until + 0.5);
    const F = cam.frame(), s = F.s, W = cam.width, H = cam.height;
    // Vento na tela (para onde a fumaça vai), em pixels de arte por segundo.
    const wx = (F.ax * wind[0] + F.bx * wind[1]) / Math.max(1e-6, Math.hypot(F.ax, F.bx)) * (4 + wind[2] * 10);
    const wy = (F.ay * wind[0] + F.by * wind[1]) / Math.max(1e-6, Math.hypot(F.ay, F.by)) * (4 + wind[2] * 10) * 0.5;
    const on = (x: number, y: number, m: number): boolean => x > -m && y > -m && x < W + m && y < H + m;

    // Tremor em curso (para a poeira das fendas): força de 0 a 1 e a idade do tremor mais forte.
    let quake = 0, age0 = 0;
    for (const b of this.bursts) if (b.kind === 'dust') { const u = (t - b.t0) / QUAKE_SECONDS; if (u >= 0 && u < 1 && 1 - u > quake) { quake = Math.min(1, (1 - u) * 1.5) * Math.min(1, (t - b.t0) * 3); age0 = t - b.t0; } }
    // Fogo (ordem final, item 5): chama no capim e subindo pela copa das plantas que queimam; luz laranja em volta; fumaça em camadas.
    let n = 0;
    for (const { cells, place: p } of this.flames.values()) {
      for (let k = 0; k + 3 < cells.length && n < MAX_FLAMES; k += 4) {
        const lx = cells[k] as number, lz = cells[k + 1] as number, lift = cells[k + 2] as number, big = cells[k + 3] === 1, smolder = cells[k + 3] === 2;
        cam.chartToScreen(p[0] + p[2] * lx + p[3] * lz, p[1] - p[3] * lx + p[2] * lz, this.p);
        const sx = this.p.x, sy = this.p.y;
        if (!on(sx, sy, 200 * s)) continue;
        n++;
        const h = h3(Math.round(lx * 7), Math.round(lz * 7 + lift), 9), f = Math.floor(t * 8 + h * 4) % 4;
        if (cells[k + 3] === 4) {
          // Poeira saindo da fenda enquanto o chão treme: plumas irregulares que sobem e o vento leva.
          if (quake <= 0) continue;
          for (let pl = 0; pl < 3; pl++) {
            const ph = (age0 * (0.5 + h * 0.4) + pl / 3 + h) % 1, size = Math.min(HAZE_SIZES.length - 1, 2 + pl + Math.floor(h * 1.5));
            this.soft(this.rects[FX.dustHaze + size] as AtlasRect, sx + (wx * ph * 2 + (h3(k, pl, 2) - 0.5) * 16) * s, sy - (4 + ph * 34) * s + wy * ph * s, quake * (1 - ph) * 0.9);
          }
          continue;
        }
        if (cells[k + 3] === 3) {
          // Parede do tsunami: coluna alta que sobe e desce um pouco, e borrifo branco por cima.
          this.put(this.rects[FX.wave + f + (lift === 1 ? 4 : lift === 2 ? 8 : 0)] as AtlasRect, sx, sy, s, 2 + Math.sin(t * 5 + h * 30) * 2, 1, false, lift === 0 && h > 0.5);
          // Água escura na frente da parede (a sombra dela no mar).
          if (k % 4 === 0) this.soft(this.rects[FX.hazeDark + 3] as AtlasRect, sx, sy + 6 * s, 0.45);
          if (h < 0.18) this.soft(this.rects[FX.stormHaze + 1 + Math.floor(h * 10) % 2] as AtlasRect, sx + wx * 0.3 * s, sy - (30 + h * 40) * s, 0.55);
          continue;
        }
        if (smolder) {
          // Brasa que pisca e fumaça fina, rala, que o vento leva.
          if (Math.sin(t * 3 + h * 40) > 0.3) this.put(this.rects[FX.ember] as AtlasRect, sx, sy, s, 0, 1, false);
          if (h < 0.35) this.smokeColumn(sx, sy, s, t, h * 97, 2, 0.8, wx, wy, 0.35);
          continue;
        }
        // Luz: pontilhado laranja no chão em volta (pixel duro, por baixo das plantas), só nas chamas grandes e em uma de cada quatro pequenas.
        if ((big && k % 8 === 0) || k % 32 === 0) this.ground(this.rects[FX.light + (big ? 1 : 0)] as AtlasRect, sx, sy);
        this.put(this.rects[(big ? FX.blaze : FX.flame) + f] as AtlasRect, sx, sy, s, lift, 1, false, h > 0.5);
        if (k % 12 === 0 || (big && k % 8 === 0)) this.smokeColumn(sx, sy - lift * s, s, t, h * 97, 4, big ? 1.3 : 1, wx, wy, 0.55);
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

    // Tempestades por baixo da fumaça das explosões e por cima de tudo do chão.
    this.storms.forEach((st, i) => {
      const g = this.stormScreen(cam, st.p, st.radius);
      if (!g || g.r < 8 || !on(g.x, g.y, g.r + 200)) return;
      if (st.kind === 0) this.hurricane(g.x, g.y, g.r, s, t, st.power, i * 31 + 7, W, H);
      else this.sandstorm(g.x, g.y, g.r, s, t, st.power, i * 31 + 11, wx, wy, W, H);
    });

    for (const b of this.bursts) {
      const g = cam.worldToScreen(b.point as [number, number, number]);
      if (!g.visible || !on(g.x, g.y, 300 * s)) continue;
      const age = t - b.t0, sx = g.x, sy = g.y;
      if (b.kind === 'impact' || b.kind === 'bomb') this.impact(sx, sy, s, age, b, wx, wy);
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
        // Poeira do terremoto (item 8): camadas de poeira marrom-clara, meio transparentes, que sobem rasteiras ao longo do chão e o vento leva.
        // A poeira sai das fendas (tipo 4 nas chamas dos pedaços); aqui só um sopro baixo no epicentro.
        for (let i = 0; i < 6; i++) {
          const u = Math.min(1, age / QUAKE_SECONDS), k = Math.min(1, age * 2);
          this.soft(this.rects[FX.dustHaze + 2 + (i % 3)] as AtlasRect, sx + (h3(b.seed, i, 1) - 0.5) * 30 * s, sy - k * (6 + u * 14) * s, k * (1 - u) * 0.6);
        }
      } else if (b.kind === 'bolt') {
        this.put(this.rects[FX.bolt + (b.seed & 1)] as AtlasRect, sx, sy, s, 0, age < BOLT_SECONDS * 0.6 ? 1 : 0.5, true);
        this.put(this.rects[FX.flash] as AtlasRect, sx, sy, s, 0, 1 - age / BOLT_SECONDS, true);
      } else {
        for (let i = 0; i < 6; i++) this.put(this.rects[FX.flame + ((Math.floor(t * 9) + i) % 4)] as AtlasRect, sx + (h3(b.seed, i, 1) - 0.5) * 14 * s, sy + (h3(b.seed, i, 2) - 0.5) * 8 * s, s, 0, 1, false);
      }
    }
    for (let i = 0; i + 3 < this.flashes.length; i += 4) this.soft(this.flashes[i] as AtlasRect, this.flashes[i + 1] as number, this.flashes[i + 2] as number, this.flashes[i + 3] as number);
    this.flashes.length = 0;
  }

  /** Coluna de fumaça: camadas meio transparentes que nascem em cima da chama, sobem, crescem, vão com o vento e se desfazem. */
  private smokeColumn(sx: number, sy: number, s: number, t: number, seed: number, count: number, power: number, wx: number, wy: number, fade: number): void {
    const period = 4.5 * power;
    for (let i = 0; i < count; i++) {
      const u = ((t / period + i / count + h3(Math.round(seed), i, 4)) % 1);
      const rise = u * 52 * power, jitter = (h3(Math.round(seed), i, 5) - 0.5) * 6;
      const size = Math.min(HAZE_SIZES.length - 1, Math.floor(u * (power > 1 ? 5.5 : 3.5)));
      const a = fade * (u < 0.12 ? u / 0.12 : 1 - (u - 0.12) / 0.88) * 0.8;
      this.soft(this.rects[(u < 0.5 ? FX.hazeDark : FX.haze) + size] as AtlasRect, sx + (wx * u * period + jitter) * s, sy + (wy * u * period - rise - 6) * s, a);
    }
  }

  /** Desenho de chão (luz do fogo): vai com as marcas de cratera, por baixo das plantas. */
  private ground(r: AtlasRect, sx: number, sy: number): void {
    const L = this.lights;
    if ((L.count + 1) * SPRITE_FLOATS > L.data.length) return;
    const d = L.data, o = L.count * SPRITE_FLOATS;
    d[o] = Math.round(sx); d[o + 1] = Math.round(sy); d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = r.w; d[o + 5] = r.h; d[o + 6] = r.ax; d[o + 7] = r.ay; d[o + 8] = 0; d[o + 9] = 1;
    L.count++;
  }

  /** Fumaça difusa: vai para a lista de cima (meio transparente, na ordem em que vem). `sx, sy` é o meio da mancha na tela. */
  private soft(r: AtlasRect, sx: number, sy: number, alpha: number): void {
    if (alpha <= 0.01) return;
    const L = this.haze;
    if ((L.count + 1) * SPRITE_FLOATS > L.data.length) { const n = new Float32Array(L.data.length * 2); n.set(L.data); (L as { data: Float32Array }).data = n; }
    const d = L.data, o = L.count * SPRITE_FLOATS;
    d[o] = Math.round(sx); d[o + 1] = Math.round(sy); d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = r.w; d[o + 5] = r.h; d[o + 6] = r.ax; d[o + 7] = r.ay; d[o + 8] = 0; d[o + 9] = Math.min(1, alpha);
    L.count++;
  }

  /**
   * O impacto (ordem final, item 3, como no vídeo de guerra): clarão branco-amarelo com borda laranja; jatos de terra escura subindo em colunas
   * de torrões quadrados; estilhaços escuros e pontos brancos voando; e a fumaça, muitas camadas meio transparentes que se abrem, cobrem a cena,
   * andam com o vento e demoram a sumir.
   */
  private impact(sx: number, sy: number, s: number, age: number, b: Burst, wx: number, wy: number): void {
    const P = Math.max(1, b.power), I = FX_TUNING.impact;
    // Fumaça: muitas camadas finas que se somam; as primeiras um pouco mais escuras; o vento a leva aos poucos.
    const n = Math.round(I.smokeLayers * Math.min(2.6, P));
    for (let i = 0; i < n; i++) {
      const born = 0.05 + h3(b.seed, i, 6) * 2.2;
      if (age < born) continue;
      const k = age - born, u = Math.min(1, k / I.smokeSeconds), e = 1 - Math.exp(-k / 3.5);
      // Metade das camadas fica no miolo (nuvem densa por cima da cratera), metade se abre longe.
      const a = h3(b.seed, i, 7) * 6.283, d = (4 + Math.sqrt(h3(b.seed, i, 8)) * I.smokeSpread * P * (i % 2 ? 1 : 0.4)) * e;
      const size = Math.min(HAZE_SIZES.length - 1, Math.floor(1 + h3(b.seed, i, 9) * 2 + e * 3.4));
      // Densa nos primeiros ~10 s (as camadas somam ~0,7 no miolo), depois vai afinando.
      const alpha = Math.min(1, k / 0.5) * (1 - u) * (0.62 + h3(b.seed, i, 10) * 0.3) * (k < 10 ? 1 : 1 - Math.min(0.3, (k - 10) / 30));
      const drift = k * (1 + h3(b.seed, i, 11));
      // Bomba: fumaça clara e bege em bolhas de tons variados (o vídeo do tanque); impacto: a escura do meteoro.
      const tone = b.kind === 'bomb' ? (i % 3 === 0 ? FX.dustHaze : FX.haze) : (k < 6 && i % 2 === 0) || i % 4 === 1 ? FX.hazeDark : FX.haze;
      this.soft(this.rects[tone + size] as AtlasRect,
        sx + (Math.cos(a) * d + wx * drift) * s, sy + (Math.sin(a) * d * 0.6 + wy * drift - e * 22 - 4) * s, alpha);
    }
    // Jatos de terra: muitas colunas largas de torrões que sobem alto e caem em leque.
    if (age < I.jetSeconds) {
      const jets = Math.round(I.jets * Math.min(2, P) * (b.kind === 'bomb' ? 0.3 : 1));
      for (let j = 0; j < jets; j++) {
        const ang = h3(b.seed, j, 41) * 6.283, base = (3 + h3(b.seed, j, 42) * 14) * P, lean = (h3(b.seed, j, 43) - 0.5) * 0.9;
        const bx = sx + Math.cos(ang) * base * s, by = sy + Math.sin(ang) * base * 0.55 * s;
        for (let c = 0; c < 20; c++) {
          const q = j * 32 + c, v = (40 + c * 8 + h3(b.seed, q, 44) * 14) * Math.sqrt(P), lift = v * age - 60 * age * age;
          if (lift < 0) continue;
          const side = (h3(b.seed, q, 46) - 0.5) * 6;
          const white = c % 5 === 4;
          const rect = this.rects[white ? FX.spark : FX.chip + (b.kind === 'bomb' ? 0 : Math.min(CHIP_SIZES.length - 1, Math.floor(h3(b.seed, q, 45) * 4)))] as AtlasRect;
          this.put(rect, bx + (lift * lean + side) * s, by, s, lift, 1, true);
        }
      }
    }
    // Torrões que ficam boiando dentro da fumaça, descendo devagar (como no vídeo).
    if (age > 0.8 && age < 12) for (let i = 0; i < (b.kind === 'bomb' ? 10 : 40); i++) {
      const a = h3(b.seed, i, 51) * 6.283, d = (6 + h3(b.seed, i, 52) * 50) * P, k = age - 0.8;
      const fall = Math.max(0, 40 * (1 - h3(b.seed, i, 53)) - k * 4);
      this.soft(this.rects[FX.chip + (i % 3)] as AtlasRect, sx + (Math.cos(a) * d + wx * k * 0.6) * s, sy + (Math.sin(a) * d * 0.55 - fall + wy * k * 0.6) * s, Math.min(1, (12 - age) / 3) * 0.9);
    }
    // Estilhaços escuros e muitos pontos brancos voando para fora, em leque largo.
    const bomb = b.kind === 'bomb';
    if (age < DEBRIS_SECONDS * 2.4) {
      // Bomba: estilhaços esparsos e pequenos (pontinhos), não a nuvem de torrões do meteoro.
      for (let i = 0; i < (bomb ? 50 : 160); i++) {
        const a = h3(b.seed, i, 1) * 6.283, v = (20 + h3(b.seed, i, 2) * 80) * P, up = 30 + h3(b.seed, i, 3) * 70;
        const lift = up * age - 45 * age * age;
        if (lift < -2) continue;
        const white = i % 5 < 2;
        const rect = this.rects[white ? FX.spark : i % 5 === 2 ? FX.ember : FX.chip + (bomb ? 0 : i % 3)] as AtlasRect;
        this.put(rect, sx + Math.cos(a) * v * age * s, sy + Math.sin(a) * v * 0.55 * age * s, s, Math.max(0, lift), 1, true);
      }
    }
    // Bomba: a bola de fogo fica ~1 s, grande, com o brilho laranja em volta e o miolo claro que encolhe no fim.
    if (b.kind === 'bomb' && age < FIREBALL_SECONDS) {
      const u = age / FIREBALL_SECONDS, grow = u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 2);
      for (let i = 0; i < 6; i++) {
        const a = h3(b.seed, i, 61) * 6.283, d = (6 + h3(b.seed, i, 62) * 10) * P * grow;
        this.soft(this.rects[FX.glow + Math.min(HAZE_SIZES.length - 1, 2 + (i % 3))] as AtlasRect, sx + Math.cos(a) * d * s, sy + (Math.sin(a) * d * 0.6 - 10 * grow) * s, grow * 0.9);
      }
      // Anel de fumaça clara colado na borda: o laranja passa aos poucos para a fumaça.
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283 + h3(b.seed, i, 63), d = (16 + h3(b.seed, i, 64) * 8) * P * Math.min(1, u * 4);
        this.soft(this.rects[(i % 3 === 0 ? FX.dustHaze : FX.haze) + Math.min(HAZE_SIZES.length - 1, 2 + (i % 2))] as AtlasRect, sx + Math.cos(a) * d * s, sy + (Math.sin(a) * d * 0.6 - 8) * s, Math.min(1, u * 5) * 0.75);
      }
      const k = Math.max(0, Math.min(FLASH_SIZES.length - 1, Math.round(grow * (FLASH_SIZES.length - 1))));
      this.flashes.push(this.rects[FX.flash + k] as AtlasRect, sx, sy - Math.round(8 * grow * s), u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3);
      return;
    }
    // O clarão por cima de tudo: branco-amarelo, cresce rápido e some em ~0,35 s.
    if (age < FLASH_SECONDS) {
      const u = age / FLASH_SECONDS, grow = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
      const k = Math.max(0, Math.min(FLASH_SIZES.length - 1, Math.round(grow * (FLASH_SIZES.length - 1) * Math.min(1.4, P))));
      // Na camada de cima, por último: nada laranja por cima do miolo branco.
      const r = this.rects[FX.flash + k] as AtlasRect;
      this.flashes.push(r, sx, sy, u < 0.5 ? 1 : 1 - (u - 0.5) / 0.5);
    }
  }


}
