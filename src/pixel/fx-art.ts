import { vnoise } from './fields';
import { hex, type Rgb } from './palette';
import { Img, rng } from './raster';

/**
 * Desenhos dos efeitos da vista de perto (T6), no estilo dos vídeos de guerra: fumaça em bolas de 3 tons cinza-esverdeados (claro em cima à
 * esquerda), clarão branco e amarelo com anel laranja, chama em 3 quadros, poeira de terra, cascalho, brasa, a rocha do meteoro e o raio.
 * O sumiço é por pontilhado (o desenho de sprite descarta pixels), nunca por meio-tom.
 */
const SMOKE = ['#56564a', '#696e61', '#869287'].map(hex);
const DUST = ['#8a7c5c', '#a29372', '#bcae8a'].map(hex);
const FIRE = ['#fff1a0', '#ffd23c', '#ffa22a', '#f06a1c', '#b83a16'].map(hex);
/** Fumaça dos vídeos de guerra: cinza-esverdeada, mais escura logo depois do estouro. */
const HAZE = ['#6a6e64', '#80857a', '#999d90'].map(hex);
const HAZE_DARK = ['#3c3d37', '#4d4f47', '#5f6158'].map(hex);
const GLOW = ['#e0602a', '#f39a3c', '#ffd27a'].map(hex);

export const PUFF_SIZES = [5, 8, 12, 17, 24, 32] as const;
export const DUST_SIZES = [6, 10, 15] as const;
export const FLASH_SIZES = [10, 20, 32, 44] as const;
export const FLAME_FRAMES = 3;

/** Bola de fumaça (ou poeira): borda com ruído, luz de cima à esquerda, pé embaixo no meio. */
function puff(d: number, tones: readonly Rgb[], seed: number): Img {
  const img = new Img(d, d), r = d / 2;
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const nx = (x + 0.5 - r) / r, ny = (y + 0.5 - r) / r, q = nx * nx + ny * ny;
    // Três bolinhas coladas dão o contorno de nuvem dos vídeos.
    const lump = Math.min(q, ((nx + 0.45) ** 2 + (ny - 0.2) ** 2) * 1.9, ((nx - 0.4) ** 2 + (ny - 0.25) ** 2) * 1.9);
    if (lump > 1 + vnoise(x * 0.55, y * 0.55, seed) * 0.35) continue;
    const l = -0.55 * nx - 0.8 * ny + vnoise(x * 0.4, y * 0.4, seed + 5) * 0.3;
    img.set(x, y, tones[l > 0.35 ? 2 : l > -0.3 ? 1 : 0] as Rgb);
  }
  img.ax = Math.floor(r); img.ay = d - 1;
  return img;
}

/** Clarão da explosão: miolo branco, amarelo, anel laranja pontilhado na borda. */
function flash(d: number, seed: number): Img {
  const img = new Img(d, d), r = d / 2, rand = rng(seed);
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const q = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r + vnoise(x * 0.5, y * 0.5, seed) * 0.18;
    if (q > 1) continue;
    if (q > 0.82 && rand() < 0.45) continue;
    img.set(x, y, FIRE[q < 0.35 ? 0 : q < 0.6 ? 1 : q < 0.8 ? 2 : 3] as Rgb);
  }
  img.ax = Math.floor(r); img.ay = Math.floor(r);
  return img;
}

/** Chama de pé, 5 × 9, em 3 quadros que tremulam. */
function flame(frame: number): Img {
  const img = new Img(5, 9);
  const shape = [[0, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 1], [0, 1, 1, 1, 0], [0, 0, 1, 1, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 0]].reverse();
  const tips = [[2, 7], [1, 6], [3, 8]][frame] as number[];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) {
    let on = (shape[y] as number[])[x] === 1;
    if (y >= 6) on = x === (tips[0] as number) + (y === 8 ? frame - 1 : 0) || (y < (tips[1] as number) && x === 2);
    if (!on) continue;
    const core = Math.abs(x - 2) <= (y < 3 ? 1 : 0) && y < 5;
    img.set(x, 8 - y, FIRE[core ? (y < 2 ? 1 : 0) : y > 5 ? 3 : y > 3 ? 2 : 3] as Rgb);
  }
  img.ax = 2; img.ay = 8;
  return img;
}

function dot(w: number, h: number, c: Rgb, c2?: Rgb): Img {
  const img = new Img(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.set(x, y, c2 && y === 0 && x === 0 ? c2 : c);
  img.ax = w >> 1; img.ay = h - 1;
  return img;
}

/** Rocha do meteoro, em brasa. */
function rock(): Img {
  const img = new Img(6, 6);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
    const q = Math.hypot(x - 2.5, y - 2.5);
    if (q > 2.9) continue;
    img.set(x, y, hex(q < 1.2 ? '#ffd23c' : x + y < 5 ? '#8a6a50' : '#3b2e26'));
  }
  img.ax = 3; img.ay = 5;
  return img;
}

/** Raio: zigue-zague branco de 1 pixel com brilho azulado, do alto da tela até o chão (pé embaixo). */
function bolt(seed: number): Img {
  const H = 72, img = new Img(15, H), r = rng(seed);
  let x = 7;
  for (let y = 0; y < H; y++) {
    if (y % 3 === 0) x = Math.max(2, Math.min(12, x + Math.round((r() - 0.5) * 4)));
    img.set(x, y, hex('#ffffff'));
    img.set(x + 1, y, hex('#b9d6ff'));
    if (y > 20 && y < 40 && y % 9 === 0) for (let k = 1; k < 6; k++) img.set(x - k, y + k, hex('#dbe9ff'));
  }
  img.ax = x; img.ay = H - 1;
  return img;
}

export const HAZE_SIZES = [10, 16, 24, 34, 46, 60] as const;
export const CHIP_SIZES = [2, 3, 4, 5] as const;

/**
 * Fumaça difusa (ordem final, item 3): mancha meio transparente, de borda que se desfaz em degraus de transparência por blocos de 2 × 2
 * (continua pixel de arte, sem borrão liso). Desenhada por cima de tudo, com mistura: muitas camadas juntas cobrem a cena.
 */
function haze(d: number, tones: readonly Rgb[], seed: number, strength = 1): Img {
  const img = new Img(d, d), r = d / 2;
  const steps = [0.22, 0.38, 0.55, 0.7].map((a) => Math.round(a * 255 * strength));
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const bx = x >> 1, by = y >> 1;
    const nx = (bx * 2 + 1 - r) / r, ny = (by * 2 + 1 - r) / r;
    const q = Math.hypot(nx, ny * 1.08) + vnoise(bx * 0.45, by * 0.45, seed) * 0.32;
    if (q > 1) continue;
    const k = q < 0.35 ? 3 : q < 0.6 ? 2 : q < 0.82 ? 1 : 0;
    const l = -0.5 * nx - 0.7 * ny + vnoise(bx * 0.6, by * 0.6, seed + 3) * 0.35;
    img.set(x, y, tones[l > 0.3 ? 2 : l > -0.25 ? 1 : 0] as Rgb, steps[k]);
  }
  img.ax = Math.floor(r); img.ay = Math.floor(r);
  return img;
}

/** Torrão de terra quadrado, escuro, com 1 pixel mais claro no canto de cima. */
function chip(w: number): Img {
  const img = new Img(w, w), a = hex('#2e251b'), b = hex('#4a3c2a'), c = hex('#5f5038');
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) img.set(x, y, x === 0 && y === 0 ? c : (x + y) % 3 === 0 ? b : a);
  img.ax = w >> 1; img.ay = w - 1;
  return img;
}

export interface FxArt { list: Img[]; puff: number; dust: number; flash: number; flame: number; debris: number; ember: number; rock: number; bolt: number; haze: number; hazeDark: number; glow: number; chip: number; spark: number }

/** Todos os desenhos de efeito, na ordem dos índices (a partir de 0; o atlas soma a base). */
export function fxArt(): FxArt {
  const list: Img[] = [];
  const at = (imgs: Img[]): number => { const i = list.length; list.push(...imgs); return i; };
  return {
    puff: at(PUFF_SIZES.map((d, i) => puff(d, SMOKE, 300 + i))),
    dust: at(DUST_SIZES.map((d, i) => puff(d, DUST, 320 + i))),
    flash: at(FLASH_SIZES.map((d, i) => flash(d, 340 + i))),
    flame: at([0, 1, 2].map(flame)),
    debris: at([dot(2, 2, hex('#4c4229'), hex('#6b5c3a'))]),
    ember: at([dot(1, 1, hex('#ffb02e'))]),
    rock: at([rock()]),
    bolt: at([bolt(361), bolt(362)]),
    haze: at(HAZE_SIZES.map((d, i) => haze(d, HAZE, 380 + i))),
    hazeDark: at(HAZE_SIZES.map((d, i) => haze(d, HAZE_DARK, 390 + i, 1.15))),
    glow: at(HAZE_SIZES.map((d, i) => haze(d, GLOW, 400 + i, 1.3))),
    chip: at(CHIP_SIZES.map(chip)),
    spark: at([dot(1, 1, hex('#f4f1e8'))]),
    list,
  };
}
