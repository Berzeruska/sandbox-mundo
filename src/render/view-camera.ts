import { quatFromAxisAngle, quatFromBasis, quatIdentity, quatMultiply, quatNormalize, type Quat, type V3 } from '../core/quat';
import { chartChunk, chartPointToSphere, DETAIL, fineToChart, pointToFine, type ChartChunk } from '../maquete/chart';
import { ART } from '../pixel/fields';
import { Camera } from './camera';

/**
 * A câmera única do jogo (`docs/M3-estilo.md`, itens 1 e 9). O estado é sempre o do globo (orientação e zoom); dele sai, a cada quadro,
 * a vista de perto em pixel 2D: o mapa plano da face do centro (`chart`), o ponto do centro nele e `s`, quantos pixels de tela vale um pixel de arte.
 *
 * - De perto (s ≥ 0,5) o mapa é plano, sem perspectiva, sem giro e sem inclinação: o eixo da grade fica alinhado com a tela, de 90° em 90°.
 * - De 0,5 a 0,2 o mapa plano vai se curvando até ficar exatamente sobre a esfera; abaixo de 0,2 é o globo.
 * Nada corta nem troca de tela: o zoom é contínuo.
 */
/** Zoom máximo: 1 pixel de arte = 8 pixels de tela. */
export const MAX_ART_SCALE = 8;
/** Abaixo deste `s` os comandos são os do globo (girar a esfera); acima, os do mapa plano. */
export const NEAR_SCALE = 0.2;
/** Onde o mapa plano começa a se curvar e onde termina sobre a esfera. */
export const MORPH_FLAT = 0.5, MORPH_SPHERE = 0.2;
/** A vida de perto: a partir daqui os bichos aparecem e o tempo anda no ritmo de perto. */
export const LIFE_SCALE = 0.3;

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** O que a vista de perto precisa saber neste quadro. */
export interface PixelFrame {
  chart: number;
  X0: number;
  Z0: number;
  /** Pixels de tela por pixel de arte. */
  s: number;
  /** Quarto de volta do mapa na tela (0 a 3). */
  q: number;
  /** 0 = mapa plano; 1 = sobre a esfera. */
  t: number;
  /** Tela por célula fina, no mapa plano: eixo X e eixo Z do mapa. */
  ax: number; ay: number; bx: number; by: number;
}

export class ViewCamera extends Camera {
  /** Quantas vezes o jogador arrastou (quem acompanha um animal solta a câmera quando muda). */
  userDrags = 0;
  private cache: PixelFrame | null = null;
  private cacheKey = new Float64Array(8);

  constructor() {
    super();
    // 8 pixels de tela por pixel de arte = 8 × 16 × 4 pixels por célula do globo.
    // A célula fina não tem o mesmo tamanho em toda a face (até ~1,4× do centro para a borda): o zoom do globo deixa folga e quem limita é `s`.
    this.maxCellPixels = MAX_ART_SCALE * ART * DETAIL * 1.5;
  }

  private fineSize(): number { return Math.round(Math.PI / 2 / this.cellAngle) * DETAIL; }
  get coarseN(): number { return Math.round(Math.PI / 2 / this.cellAngle); }

  /** A vista de perto deste quadro (calculada uma vez por orientação e zoom). */
  frame(): PixelFrame {
    const o = this.orientation, k0 = this.cacheKey;
    if (this.cache && k0[0] === o[0] && k0[1] === o[1] && k0[2] === o[2] && k0[3] === o[3] && k0[4] === this.zoom && k0[5] === this.width && k0[6] === this.height && k0[7] === this.cellAngle) return this.cache;
    k0[0] = o[0] as number; k0[1] = o[1] as number; k0[2] = o[2] as number; k0[3] = o[3] as number; k0[4] = this.zoom; k0[5] = this.width; k0[6] = this.height; k0[7] = this.cellAngle;
    const size = this.fineSize(), p = super.centerPoint(), f = pointToFine(p, size);
    const chart = f.face, X0 = f.x, Z0 = size - f.y;
    const e = 0.25, R = this.radius();
    const a = chartPointToSphere(chart, X0, Z0, size), bx = chartPointToSphere(chart, X0 + e, Z0, size), bz = chartPointToSphere(chart, X0, Z0 + e, size);
    const va = this.worldToView(a as V3), vx = this.worldToView(bx as V3), vz = this.worldToView(bz as V3);
    // Tela por célula fina, na esfera (y para baixo).
    const sxx = ((vx[0] - va[0]) / e) * R, sxy = (-(vx[1] - va[1]) / e) * R, szx = ((vz[0] - va[0]) / e) * R, szy = (-(vz[1] - va[1]) / e) * R;
    const s = Math.sqrt(Math.abs(sxx * szy - sxy * szx)) / ART;
    const ang = Math.atan2(sxy, sxx), q = ((Math.round(ang / (Math.PI / 2)) % 4) + 4) % 4;
    const k = s * ART, c = [1, 0, -1, 0][q] as number, sn = [0, 1, 0, -1][q] as number;
    // Para que lado o eixo Z do mapa vai na tela, visto com o X para a direita (o mesmo da esfera: o mapa plano não espelha).
    const hand = sxx * szy - sxy * szx >= 0 ? 1 : -1;
    this.cache = { chart, X0, Z0, s, q, t: smooth(MORPH_FLAT, MORPH_SPHERE, s), ax: k * c, ay: k * sn, bx: -k * sn * hand, by: k * c * hand };
    return this.cache;
  }

  /** Pixels de tela por pixel de arte agora. */
  artScale(): number { return this.frame().s; }

  /** Põe o zoom para `s` pixels de tela por pixel de arte aqui (a grade muda um pouco de tamanho pela face: acerta em poucas voltas). */
  setArtScale(target: number): void {
    target = Math.min(MAX_ART_SCALE, target);
    for (let k = 0; k < 4; k++) {
      const now = this.frame().s;
      if (now <= 0) return;
      this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, (this.zoom * target) / now));
      this.cache = null;
    }
    this.alignRoll(1);
  }

  /** De perto: os comandos andam no mapa plano. */
  get near(): boolean { return this.frame().s >= NEAR_SCALE; }

  /** Vida de perto à vista (bichos desenhados, ritmo de um mês por segundo). */
  get lifeNear(): boolean { return this.frame().s >= LIFE_SCALE; }

  /** Quanto o globo tem de ser endireitado para a grade ficar alinhada com a tela (radianos). */
  private rollError(): number {
    const size = this.fineSize(), p = super.centerPoint(), f = pointToFine(p, size), e = 0.25;
    const a = chartPointToSphere(f.face, f.x, size - f.y, size), b = chartPointToSphere(f.face, f.x + e, size - f.y, size);
    const va = this.worldToView(a as V3), vb = this.worldToView(b as V3);
    const ang = Math.atan2(-(vb[1] - va[1]), vb[0] - va[0]);
    const q = Math.round(ang / (Math.PI / 2)) * (Math.PI / 2);
    return ang - q;
  }

  /** Gira em volta do centro da tela para a grade ficar alinhada (fração `amount` do que falta). */
  private alignRoll(amount: number): void {
    const err = this.rollError();
    if (Math.abs(err) < 1e-7) return;
    // Girar a vista no sentido anti-horário na tela gira o eixo da grade no sentido horário.
    this.orientation = quatNormalize(quatMultiply(this.orientation, quatFromAxisAngle([0, 0, 1], -err * amount)));
    this.cache = null;
  }

  /** Põe o centro da tela no ponto (X, Z) do mapa, com `s` pixels de tela por pixel de arte, mantendo o "para cima" da tela. */
  private setNear(chart: number, X: number, Z: number, s: number): void {
    const size = this.fineSize(), p = chartPointToSphere(chart, X, Z, size) as V3;
    const l = Math.hypot(p[0], p[1], p[2]), z: V3 = [p[0] / l, p[1] / l, p[2] / l];
    const up0 = this.viewToWorld([0, 1, 0]), k = up0[0] * z[0] + up0[1] * z[1] + up0[2] * z[2];
    let u: V3 = [up0[0] - z[0] * k, up0[1] - z[1] * k, up0[2] - z[2] * k];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = ul < 1e-9 ? [0, 1, 0] : [u[0] / ul, u[1] / ul, u[2] / ul];
    const r: V3 = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]];
    this.orientation = quatFromBasis(r, u, z);
    this.cache = null;
    this.alignRoll(1);
    // O zoom que dá esse `s` aqui (a grade não tem o mesmo tamanho em toda a face).
    const now = this.frame().s;
    if (now > 0) this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, (this.zoom * s) / now));
    this.cache = null;
  }

  // ---- Mapa plano ↔ tela ----

  /** Ponto do mapa (células finas) → tela, no mapa plano. */
  flatToScreen(X: number, Z: number, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
    const F = this.frame(), dx = X - F.X0, dz = Z - F.Z0;
    out.x = this.centerX() + F.ax * dx + F.bx * dz;
    out.y = this.centerY() + F.ay * dx + F.by * dz;
    return out;
  }

  /** Tela → ponto do mapa, no mapa plano. */
  screenToFlat(sx: number, sy: number): { X: number; Z: number } {
    const F = this.frame(), dx = sx - this.centerX(), dy = sy - this.centerY();
    const det = F.ax * F.by - F.bx * F.ay;
    return { X: F.X0 + (F.by * dx - F.bx * dy) / det, Z: F.Z0 + (-F.ay * dx + F.ax * dy) / det };
  }

  /** Ponto do mapa → tela, com a curvatura da passagem (o mesmo que o desenho faz). */
  chartToScreen(X: number, Z: number, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
    const F = this.frame();
    this.flatToScreen(X, Z, out);
    if (F.t <= 0) return out;
    const sp = super.worldToScreen(chartPointToSphere(F.chart, X, Z, this.fineSize()) as V3);
    out.x += (sp.x - out.x) * F.t; out.y += (sp.y - out.y) * F.t;
    return out;
  }

  /** Ponto do planeta → mapa da face do centro; null se a face dele não encosta na do centro. */
  planeOf(p: readonly number[]): { x: number; z: number } | null {
    const size = this.fineSize(), q = pointToFine(p, size), c = fineToChart(this.frame().chart, q.face, q.x, q.y, size);
    return c ? { x: c.X, z: c.Z } : null;
  }

  /** O pedaço na posição do mapa. */
  chunkAt(pcx: number, pcz: number): ChartChunk {
    return chartChunk(this.frame().chart, pcx, pcz, this.coarseN);
  }

  chartPoint(X: number, Z: number): V3 {
    return chartPointToSphere(this.frame().chart, X, Z, this.fineSize()) as V3;
  }

  /** Segue um ponto do mapa (acompanhar um animal): o centro anda uma fração até ele. */
  follow(X: number, Z: number, k: number): void {
    const F = this.frame();
    this.setNear(F.chart, F.X0 + (X - F.X0) * k, F.Z0 + (Z - F.Z0) * k, F.s);
  }

  // ---- Os mesmos comandos do globo, valendo de perto ----

  override cellPixels(): number {
    return this.near ? this.frame().s * ART * DETAIL : super.cellPixels();
  }

  override drag(fromX: number, fromY: number, toX: number, toY: number): Quat {
    if (!this.near) return super.drag(fromX, fromY, toX, toY);
    const F = this.frame(), a = this.screenToFlat(fromX, fromY), b = this.screenToFlat(toX, toY);
    this.userDrags++;
    this.setNear(F.chart, F.X0 + a.X - b.X, F.Z0 + a.Z - b.Z, F.s);
    return quatIdentity();
  }

  override zoomAt(sx: number, sy: number, factor: number): void {
    if (this.zoomLocked) return;
    const F = this.frame();
    const next = Math.min(MAX_ART_SCALE, F.s * factor);
    if (!this.near || next < NEAR_SCALE) { super.zoomAt(sx, sy, factor); this.cache = null; return; }
    // O ponto sob o dedo fica parado.
    const P = this.screenToFlat(sx, sy), k = F.s / next;
    const X = P.X + (F.X0 - P.X) * k, Z = P.Z + (F.Z0 - P.Z) * k;
    this.setNear(F.chart, X, Z, next);
  }

  override turnView(amount: number): boolean {
    if (!this.near) return false;
    const cx = this.centerX(), cy = this.centerY();
    this.drag(cx, cy, cx - amount * this.width * 0.55, cy);
    return true;
  }

  override pick(sx: number, sy: number): V3 | null {
    const F = this.frame();
    if (F.t >= 0.5) return super.pick(sx, sy);
    const P = this.screenToFlat(sx, sy);
    return this.chartPoint(P.X, P.Z);
  }

  override worldToScreen(p: V3): { x: number; y: number; visible: boolean } {
    const F = this.frame();
    const sphere = super.worldToScreen(p);
    if (F.t >= 1 || !sphere.visible) return sphere;
    const c = this.planeOf(p);
    if (!c) return sphere;
    const flat = this.flatToScreen(c.x, c.z);
    return { x: flat.x + (sphere.x - flat.x) * F.t, y: flat.y + (sphere.y - flat.y) * F.t, visible: true };
  }

  override setOrientation(q: Quat): void {
    super.setOrientation(q);
    this.cache = null;
  }

  override update(dt: number): boolean {
    let moved = false;
    if (!this.near) moved = super.update(dt);
    else this.stopSpin();
    // Chegando perto, o globo se endireita aos poucos: ao virar mapa plano, a grade já está alinhada com a tela.
    const s = this.frame().s;
    if (s > 0.06) {
      const err = Math.abs(this.rollError());
      if (err > 1e-5) { this.alignRoll(Math.min(1, dt * 6 * smooth(0.06, NEAR_SCALE, s) + (s >= NEAR_SCALE ? 1 : 0))); moved = true; }
    }
    return moved;
  }
}
