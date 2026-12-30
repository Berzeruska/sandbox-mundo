import type { Rgb } from './palette';

/**
 * Imagem de pixel de arte em memória (RGBA), com o pé do objeto marcado: (`ax`, `ay`) é o ponto que encosta no chão.
 * Tudo aqui é lógica pura: roda no ajudante e na página, e os testes conferem os tamanhos.
 */
export class Img {
  readonly d: Uint8ClampedArray;
  ax = 0;
  ay = 0;
  constructor(readonly w: number, readonly h: number) {
    this.d = new Uint8ClampedArray(w * h * 4);
  }

  set(x: number, y: number, c: Rgb, a = 255): void {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const o = (y * this.w + x) * 4;
    this.d[o] = c[0]; this.d[o + 1] = c[1]; this.d[o + 2] = c[2]; this.d[o + 3] = a;
  }

  /** Só pinta onde já há cor. */
  tint(x: number, y: number, c: Rgb): void {
    if (this.filled(x, y)) this.set(x, y, c);
  }

  filled(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
    return (this.d[(y * this.w + x) * 4 + 3] as number) > 0;
  }

  get(x: number, y: number): Rgb {
    const o = (y * this.w + x) * 4;
    return [this.d[o] as number, this.d[o + 1] as number, this.d[o + 2] as number];
  }

  clear(x: number, y: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[(y * this.w + x) * 4 + 3] = 0;
  }

  rect(x0: number, y0: number, w: number, h: number, c: Rgb): void {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.set(x, y, c);
  }

  /** Linha de 1 pixel (Bresenham). */
  line(x0: number, y0: number, x1: number, y1: number, c: Rgb): void {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }

  /** Espelha na horizontal (o bicho virado para a esquerda). */
  flipped(): Img {
    const o = new Img(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const a = (y * this.w + x) * 4, b = (y * this.w + (this.w - 1 - x)) * 4;
      for (let k = 0; k < 4; k++) o.d[b + k] = this.d[a + k] as number;
    }
    o.ax = this.w - 1 - this.ax; o.ay = this.ay;
    return o;
  }

  /** Cópia reduzida pelo vizinho mais perto (filhote, muda). */
  scaled(k: number): Img {
    const w = Math.max(1, Math.round(this.w * k)), h = Math.max(1, Math.round(this.h * k));
    const o = new Img(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx = Math.min(this.w - 1, Math.floor((x + 0.5) / k)), sy = Math.min(this.h - 1, Math.floor((y + 0.5) / k));
      const a = (sy * this.w + sx) * 4, b = (y * w + x) * 4;
      for (let c = 0; c < 4; c++) o.d[b + c] = this.d[a + c] as number;
    }
    o.ax = Math.round(this.ax * k); o.ay = h - 1 - Math.round((this.h - 1 - this.ay) * k);
    return o;
  }

  /** Quantos pixels têm cor. */
  count(): number {
    let n = 0;
    for (let i = 3; i < this.d.length; i += 4) if ((this.d[i] as number) > 0) n++;
    return n;
  }

  /** Cor média dos pixels pintados (para o mapa de longe). */
  average(): [number, number, number] {
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < this.d.length; i += 4) {
      if ((this.d[i + 3] as number) === 0) continue;
      r += this.d[i] as number; g += this.d[i + 1] as number; b += this.d[i + 2] as number; n++;
    }
    return n ? [r / n, g / n, b / n] : [0, 0, 0];
  }

  /** Caixa dos pixels pintados: largura e altura de verdade do desenho. */
  bounds(): { x0: number; y0: number; x1: number; y1: number } {
    let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.filled(x, y)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return { x0, y0, x1, y1 };
  }
}

/** Sorteio determinístico para os desenhos (mesmo desenho sempre). */
export function rng(seed: number): () => number {
  let s = (seed | 0) ^ 0x5bd1e995;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Número em [0, 1) por posição (mesmo da maquete: `src/maquete/hash.ts`). */
export function h3(x: number, y: number, z: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 2654435761);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
