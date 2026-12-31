import { hex, type Rgb } from './palette';
import { Img } from './raster';

/**
 * Desenho pixel a pixel (ordem final do usuário, 2026-12-30): cada sprite é uma grade de letras, uma letra por pixel de arte,
 * e cada letra é uma cor da paleta do desenho. `.` e espaço são vazios. Nada de retângulo, bola ou cone por fórmula.
 * O pé do desenho (`ax`, `ay`) é o meio da última linha, salvo se a grade marcar outro com `anchor`.
 */
export type Palette = Readonly<Record<string, string>>;
export type Grid = readonly string[];

const cache = new Map<string, Rgb>();
function color(s: string): Rgb {
  let c = cache.get(s);
  if (!c) { c = hex(s); cache.set(s, c); }
  return c;
}

/** Converte uma grade em imagem. Letra fora da paleta é erro (pega digitação errada no desenho). */
export function gridImg(rows: Grid, pal: Palette, anchor?: readonly [number, number]): Img {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const img = new Img(w, h);
  for (let y = 0; y < h; y++) {
    const r = rows[y] as string;
    for (let x = 0; x < r.length; x++) {
      const ch = r[x] as string;
      if (ch === '.' || ch === ' ') continue;
      const v = pal[ch];
      if (v === undefined) throw new Error(`letra "${ch}" fora da paleta (linha ${y}: ${r})`);
      img.set(x, y, color(v));
    }
  }
  img.ax = anchor ? anchor[0] : Math.floor(w / 2);
  img.ay = anchor ? anchor[1] : h - 1;
  return img;
}

/** Junta grades de cima para baixo (corpo em cima, pernas embaixo), alinhadas à esquerda. */
export function stack(...parts: Grid[]): string[] {
  return parts.flat();
}

/** Desloca uma grade: `dx` colunas para a direita, `dy` linhas para baixo (linhas novas vazias). */
export function shift(rows: Grid, dx: number, dy = 0): string[] {
  const w = Math.max(...rows.map((r) => r.length));
  const pad = '.'.repeat(Math.abs(dx));
  const out = rows.map((r) => (dx >= 0 ? pad + r : r.slice(-dx)).padEnd(w + Math.max(0, dx), '.'));
  for (let i = 0; i < dy; i++) out.unshift('.'.repeat(w + Math.max(0, dx)));
  return out;
}

/**
 * Peças de um desenho: quantos grupos de pixels cheios, contando como vizinhos os 8 em volta.
 * O teste de bicho exige 1 em todo quadro (corpo sempre ligado: cabeça, pernas e cauda presas ao tronco).
 */
export function pieces(img: Img): number {
  const seen = new Uint8Array(img.w * img.h);
  let n = 0;
  const stackXY: number[] = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (!img.filled(x, y) || seen[y * img.w + x]) continue;
    n++;
    stackXY.push(x, y); seen[y * img.w + x] = 1;
    while (stackXY.length) {
      const cy = stackXY.pop() as number, cx = stackXY.pop() as number;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= img.w || ny >= img.h) continue;
        if (!img.filled(nx, ny) || seen[ny * img.w + nx]) continue;
        seen[ny * img.w + nx] = 1; stackXY.push(nx, ny);
      }
    }
  }
  return n;
}
