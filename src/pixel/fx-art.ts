import { vnoise } from './fields';
import { hex, type Rgb } from './palette';
import { Img, rng } from './raster';
import { gridImg } from './sprite-grid';

/**
 * Desenhos dos efeitos da vista de perto (T6), no estilo dos vídeos de guerra: fumaça em bolas de 3 tons cinza-esverdeados (claro em cima à
 * esquerda), clarão branco e amarelo com anel laranja, chama em 3 quadros, poeira de terra, cascalho, brasa, a rocha do meteoro e o raio.
 * O sumiço é por pontilhado (o desenho de sprite descarta pixels), nunca por meio-tom.
 */
// Do escuro ao claro; o quarto tom é o topo das bolhas, onde bate a luz (pequena do revisor do M7).
const SMOKE = ['#56564a', '#696e61', '#869287', '#a7b0a4'].map(hex);
const DUST = ['#8a7c5c', '#a29372', '#bcae8a'].map(hex);
/** Fumaça dos vídeos de guerra: cinza-esverdeada, mais escura logo depois do estouro. */
const FLASH_TONES = ['#fffdf2', '#fff1a0', '#ffc94a', '#f0782a'].map(hex);
const HAZE = ['#5f5b4e', '#736e60', '#8a8576'].map(hex);
const HAZE_DARK = ['#3e3b32', '#4b473c', '#5a5648'].map(hex);
const DUST_HAZE = ['#7d6c52', '#988664', '#b3a17c'].map(hex);
const SAND_DARK = ['#6e5a3a', '#7f6943', '#8f784e'].map(hex);
const SAND_HAZE = ['#a88a58', '#c2a46c', '#d8bf88'].map(hex);
const STORM_HAZE = ['#7d8790', '#9aa4ac', '#c4ccd2'].map(hex);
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
    img.set(x, y, tones[l > 0.75 && tones.length > 3 ? 3 : l > 0.35 ? 2 : l > -0.3 ? 1 : 0] as Rgb);
  }
  img.ax = Math.floor(r); img.ay = d - 1;
  return img;
}

/** Clarão da explosão: miolo branco, amarelo, anel laranja pontilhado na borda. */
function flash(d: number, seed: number): Img {
  const img = new Img(d, d), r = d / 2, rand = rng(seed);
  // Clarão do vídeo: miolo branco-amarelo grande, só a franja laranja; contorno quebrado em blocos de 2 px.
  void rand;
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const bx = x >> 1, by = y >> 1;
    const q = Math.hypot(bx * 2 + 1 - r, by * 2 + 1 - r) / r + vnoise(bx * 0.7, by * 0.7, seed) * 0.34 - 0.08;
    if (q > 1) continue;
    img.set(x, y, FLASH_TONES[q < 0.5 ? 0 : q < 0.72 ? 1 : q < 0.88 ? 2 : 3] as Rgb);
  }
  img.ax = Math.floor(r); img.ay = Math.floor(r);
  return img;
}

/** Chama pequena (capim), 4 quadros desenhados à mão: a = miolo claro, b = amarelo, c = laranja, d = vermelho escuro. */
const FLAME_GRIDS = [
  ['..d..', '..c..', '.cc..', '.cbc.', 'cbbcd', 'cbabc', '.bab.', '.cbc.'],
  ['.d...', '.c...', '.cc..', '.cbc.', 'dcbbc', 'cbabc', '.bab.', '.cbc.'],
  ['...d.', '...c.', '..cc.', '.cbc.', 'cbbcd', 'cbabc', '.bab.', '.cbc.'],
  ['..c..', '.cc..', '.cbc.', 'dcbc.', 'cbbbc', 'cbabc', '.bab.', '.cbc.'],
];
/** Chama grande, na copa da árvore que queima. */
const BLAZE_GRIDS = [
  ['...d...', '...c..d', '..cc..c', '.cbc.cc', '.cbbcbc', 'cbbabbc', 'cbaabbd', 'cbaaabc', '.cbaab.', '.cbbbc.', '..ccc..'],
  ['.d.....', '.c..d..', '.cc.c..', '.cbccc.', 'dcbbbc.', 'cbbabbc', 'cbaabbc', 'cbaaabc', '.cbaab.', '.cbbbc.', '..ccc..'],
  ['....d..', 'd...c..', 'c..cc..', 'cc.cbc.', 'cbcbbc.', 'cbbabbc', 'dbbaabc', 'cbaaabc', '.baaab.', '.cbbbc.', '..ccc..'],
  ['..d....', '..c..d.', '..cc.c.', '.cbc.c.', '.cbbcbc', 'cbbabbc', 'cbaabbc', 'cbaaabd', '.cbaab.', '.cbbbc.', '..ccc..'],
];
const FLAME_PAL = { a: '#fff1a0', b: '#ffd23c', c: '#f58a24', d: '#b83a16' };
function flame(rows: string[]): Img { return gridImg(rows, FLAME_PAL, [Math.floor((rows[0] as string).length / 2), rows.length - 1]); }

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
/** Flocos das tempestades: os mesmos e mais três grandes, para a nuvem cobrir com a câmera afastada (o desenho não muda de escala sozinho). */
export const STORM_SIZES = [...HAZE_SIZES, 90, 140, 220] as const;
export const CHIP_SIZES = [2, 3, 4, 5] as const;

/**
 * Fumaça difusa (ordem final, item 3): mancha meio transparente, de borda que se desfaz em degraus de transparência por blocos de 2 × 2
 * (continua pixel de arte, sem borrão liso). Desenhada por cima de tudo, com mistura: muitas camadas juntas cobrem a cena.
 */
function haze(d: number, tones: readonly Rgb[], seed: number, strength = 1): Img {
  const img = new Img(d, d), r = d / 2;
  const steps = [0.22, 0.38, 0.55, 0.7].map((a) => Math.min(255, Math.round(a * 255 * strength)));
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

/** Luz do fogo no chão: pontilhado duro de pixel de arte, mais cheio perto (xadrez) e ralo longe (1 em 4). */
function light(r: number): Img {
  const d = r * 2 + 1, img = new Img(d, d), near = hex('#d98a3a'), far = hex('#b8652a');
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const q = Math.hypot((x - r) / r, (y - r) / (r * 0.6));
    if (q > 1) continue;
    if (q < 0.45 ? x % 2 === 0 && y % 2 === 0 : x % 3 === 0 && y % 3 === 0 && (x + y) % 2 === 0) img.set(x, y, q < 0.45 ? near : far);
  }
  img.ax = r; img.ay = r;
  return img;
}

/**
 * Parede do tsunami (item 8): trecho largo (48 px) de onda alta (26 px), face azul-marinho que clareia para cima, crista de espuma
 * contínua que dobra para a frente, borrifo por cima e saia de espuma no pé; 4 quadros. Trechos encostados fazem a parede inteira.
 */
/**
 * Trecho da parede do tsunami. `end`: 0 meio, 1 ponta esquerda, 2 ponta direita (a parede baixa e some no mar).
 * Lábio de espuma que se enrola para a frente com o tubo escuro embaixo, corpo em degradê e saia de espuma ondulada.
 */
function waveWall(f: number, end = 0): Img {
  const W = 48, Hh = 40, img = new Img(W, Hh);
  const foam = hex('#f2f6f6'), foam2 = hex('#c9dde6'), light = hex('#7fb4d6'), mid = hex('#3f7fb2'), dark = hex('#235a8c'), deep = hex('#163e6a'), tube = hex('#10304f');
  for (let x = 0; x < W; x++) {
    // Na ponta, a altura cai em quarto de cosseno até sumir na água.
    const u0 = end === 1 ? x / (W - 1) : end === 2 ? 1 - x / (W - 1) : 1, k = end ? Math.sin((Math.PI / 2) * Math.min(1, u0 * 1.15)) : 1;
    const crest = 4 + Math.round(1.5 * Math.sin((x + f * 3) * 0.13) + 0.8 * Math.sin((x - f * 2) * 0.31));
    const top = Math.round(Hh - 6 - (Hh - 6 - crest) * k), bottom = Hh - 1 - Math.round(1.5 + 1.5 * Math.sin(x * 0.21 + f * 0.9));
    if (top >= bottom - 1) continue;
    const lip = Math.max(1, Math.round(3 * k)), tubeH = Math.max(0, Math.round(3 * k));
    for (let y = top; y <= bottom; y++) {
      const d = y - top, u = (y - top) / Math.max(1, bottom - top);
      let c = u < 0.3 ? light : u < 0.55 ? mid : u < 0.8 ? dark : deep;
      if ((x * 5 + y * 2 + f * 6) % 17 === 0 && u > 0.3 && u < 0.75) c = light;
      if (d < lip) c = d === 0 || (x + f) % 3 ? foam : foam2;
      else if (d < lip + tubeH) c = (x * 3 + f) % 7 === 0 ? foam2 : tube;
      if (y >= bottom - 1) c = (x + y + f) % 3 === 0 ? foam2 : foam;
      img.set(x, y, c);
    }
    // Espuma do lábio caindo para a frente, em gotas.
    if (k > 0.5 && (x * 7 + f * 3) % 5 === 0) img.set(x, top + lip + 1 + ((x + f) % 2), foam);
    if (k > 0.4 && (x * 5 + f * 3) % 7 === 0) img.set(x, top - 1, foam2);
  }
  img.ax = 24; img.ay = Hh - 1;
  return img;
}

/** Torrão de terra quadrado, escuro, com 1 pixel mais claro no canto de cima. */
function chip(w: number): Img {
  const img = new Img(w, w), a = hex('#2e251b'), b = hex('#4a3c2a'), c = hex('#5f5038');
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) img.set(x, y, x === 0 && y === 0 ? c : w > 3 && x === w - 1 && y === w - 1 ? b : a);
  img.ax = w >> 1; img.ay = w - 1;
  return img;
}

export interface FxArt { list: Img[]; puff: number; dust: number; flash: number; flame: number; debris: number; ember: number; rock: number; bolt: number; haze: number; hazeDark: number; blaze: number; light: number; dustHaze: number; sandHaze: number; sandDark: number; stormHaze: number; wave: number; glow: number; chip: number; spark: number }

/** Todos os desenhos de efeito, na ordem dos índices (a partir de 0; o atlas soma a base). */
export function fxArt(): FxArt {
  const list: Img[] = [];
  const at = (imgs: Img[]): number => { const i = list.length; list.push(...imgs); return i; };
  return {
    puff: at(PUFF_SIZES.map((d, i) => puff(d, SMOKE, 300 + i))),
    dust: at(DUST_SIZES.map((d, i) => puff(d, DUST, 320 + i))),
    flash: at(FLASH_SIZES.map((d, i) => flash(d, 340 + i))),
    flame: at(FLAME_GRIDS.map(flame)),
    blaze: at(BLAZE_GRIDS.map(flame)),
    debris: at([dot(2, 2, hex('#4c4229'), hex('#6b5c3a'))]),
    ember: at([dot(1, 1, hex('#ffb02e'))]),
    rock: at([rock()]),
    bolt: at([bolt(361), bolt(362)]),
    haze: at(HAZE_SIZES.map((d, i) => haze(d, HAZE, 380 + i, 1.2))),
    hazeDark: at(HAZE_SIZES.map((d, i) => haze(d, HAZE_DARK, 390 + i, 1.3))),
    glow: at(HAZE_SIZES.map((d, i) => haze(d, GLOW, 400 + i, 1.3))),
    chip: at(CHIP_SIZES.map(chip)),
    light: at([light(9), light(16)]),
    dustHaze: at(HAZE_SIZES.map((d, i) => haze(d, DUST_HAZE, 410 + i, 1.1))),
    sandHaze: at(STORM_SIZES.map((d, i) => haze(d, SAND_HAZE, 420 + i, 1.9))),
    stormHaze: at(STORM_SIZES.map((d, i) => haze(d, STORM_HAZE, 430 + i, 1.7))),
    sandDark: at(STORM_SIZES.map((d, i) => haze(d, SAND_DARK, 440 + i, 1.3))),
    wave: at([0, 1, 2, 3].map((f) => waveWall(f, 0)).concat([0, 1, 2, 3].map((f) => waveWall(f, 1)), [0, 1, 2, 3].map((f) => waveWall(f, 2)))),
    spark: at([dot(1, 1, hex('#f4f1e8'))]),
    list,
  };
}
