/**
 * Povos em pixel (M4), no estilo dos vídeos: gente pequena de roupa colorida, cabana de palha vista de cima com a parede de madeira
 * e a porta na frente (janela acesa), tenda de couro do bando nômade, fogueira, estandarte do país, cerca de estacas e lenha.
 * Desenho nosso, pixel a pixel, com contorno escuro e luz do noroeste como os bichos.
 */
import { hex, type Rgb } from './palette';
import { h3, Img } from './raster';

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const OUT = hex('#2a1e14');

function outline(img: Img, c: Rgb = OUT): void {
  const w = img.w, h = img.h, src = Uint8Array.from(img.d), on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && (src[(y * w + x) * 4 + 3] as number) > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) img.set(x, y, c);
}

/** Tons de pele (do mais claro ao mais escuro, como no mundo real) e cores de roupa tingida. */
const SKIN: readonly Rgb[] = ['#f1c9a5', '#d9a47a', '#b97c52', '#8d5a36', '#5e3a22'].map(hex);
const CLOTH: readonly Rgb[] = ['#b8463a', '#3f6fae', '#d8b04a', '#6a9a48', '#8a5aa6', '#e0e0d8', '#a26a3a', '#4a8a8a'].map(hex);
export const PERSON_LOOKS = SKIN.length * CLOTH.length;

/** Pessoa vista de cima e de lado (6 × 11): cabeça, tronco com a roupa, pernas que andam (quadro 0 parado, 1 e 2 andando, 3 trabalhando). */
function person(look: number, f: number): Img {
  const img = new Img(8, 13), skin = SKIN[look % SKIN.length] as Rgb, cloth = CLOTH[Math.floor(look / SKIN.length) % CLOTH.length] as Rgb;
  const hair = h3(look, 1, 91) < 0.5 ? hex('#2a1c12') : hex('#5a3a1e'), dark = mix(cloth, hex('#000000'), 0.35), lit = mix(cloth, hex('#ffffff'), 0.25);
  const pants = hex('#4a3a2a');
  // Cabeça 3×3 com cabelo em cima.
  for (let y = 1; y <= 3; y++) for (let x = 3; x <= 5; x++) img.set(x, y, y === 1 ? hair : x === 3 ? skin : mix(skin, hex('#000000'), x === 5 ? 0.15 : 0));
  img.set(4, 1, hair); img.set(5, 1, hair);
  // Tronco 4×4.
  for (let y = 4; y <= 7; y++) for (let x = 2; x <= 5; x++) img.set(x, y, x === 2 ? lit : x === 5 ? dark : cloth);
  // Braços (o trabalho levanta um).
  img.set(1, 5 - (f === 3 ? 2 : 0), skin); img.set(6, f === 1 ? 6 : 5, skin);
  if (f === 3) { img.set(1, 2, hex('#7a5a3a')); img.set(1, 1, hex('#9a9a9a')); }
  // Pernas.
  const leg = f === 1 ? [2, 0] : f === 2 ? [0, 2] : [1, 1];
  for (let y = 8; y <= 10; y++) { img.set(3, y + (y === 10 ? -1 + (leg[0] as number) / 2 : 0), pants); img.set(4, y + (y === 10 ? -1 + (leg[1] as number) / 2 : 0), pants); }
  outline(img);
  img.ax = 4; img.ay = 12;
  return img;
}

/** Cabana de palha vista de cima (como nos vídeos): telhado de quatro águas dourado com a cumeeira, beiral escuro, parede de toras na frente com porta e janela acesa. */
function hut(v: number): Img {
  const W = 46 + (v % 2) * 6, H = 50, img = new Img(W + 8, H + 6);
  const straw = ['#d9b25a', '#c69a44', '#e8c870', '#a87c32'].map(hex), wall = hex('#7a5232'), wallDark = hex('#553620'), door = hex('#3a2414'), glow = hex('#ffb84a');
  const roofH = 34, x0 = 2, x1 = W + 2, wallY = roofH + 2;
  // Telhado: quatro águas; a luz vem do noroeste (água da esquerda e de cima mais clara).
  for (let y = 2; y < roofH + 2; y++) for (let x = x0; x < x1; x++) {
    const u = (x - x0) / (x1 - x0), t = (y - 2) / roofH;
    const side = u < t * 0.5 ? 0 : u > 1 - t * 0.5 ? 2 : t < 0.5 ? 1 : 3;
    const base = side === 0 ? straw[2] : side === 1 ? straw[0] : side === 2 ? straw[3] : straw[1];
    // Palha em fiapos: riscos que descem pela água.
    const streak = h3(x, Math.floor(y / 3), 97 + v) < 0.22 ? -0.18 : h3(x, y, 99 + v) < 0.08 ? 0.15 : 0;
    img.set(x, y, mix(base as Rgb, streak < 0 ? hex('#6a4a1e') : hex('#fff0b0'), Math.abs(streak)));
  }
  // Cumeeira e espigões.
  for (let x = x0 + 12; x < x1 - 12; x++) img.set(x, 2 + roofH / 2, straw[3] as Rgb);
  for (let k = 0; k < 13; k++) { img.set(x0 + 12 - k * 0.9, 2 + roofH / 2 - k * 1.3, straw[3] as Rgb); img.set(x0 + 12 - k * 0.9, 2 + roofH / 2 + k * 1.3, straw[3] as Rgb); img.set(x1 - 12 + k * 0.9, 2 + roofH / 2 - k * 1.3, straw[3] as Rgb); img.set(x1 - 12 + k * 0.9, 2 + roofH / 2 + k * 1.3, straw[3] as Rgb); }
  // Beiral (franja escura embaixo do telhado).
  for (let x = x0; x < x1; x++) img.set(x, roofH + 1, h3(x, 1, 101) < 0.5 ? hex('#8a6428') : hex('#6e4c1c'));
  // Parede de toras na frente, com porta e janela acesa.
  for (let y = wallY; y < wallY + 11; y++) for (let x = x0 + 2; x < x1 - 2; x++) img.set(x, y, (y - wallY) % 3 === 2 ? wallDark : x < x0 + 4 ? mix(wall, hex('#ffffff'), 0.12) : wall);
  const dx = Math.floor((x0 + x1) / 2) - 3 + (v % 3) * 4;
  for (let y = wallY + 2; y < wallY + 11; y++) for (let x = dx; x < dx + 6; x++) img.set(x, y, x === dx ? wallDark : door);
  for (const wx of [x0 + 6, x1 - 11]) if (Math.abs(wx - dx) > 7) for (let y = wallY + 3; y < wallY + 6; y++) for (let x = wx; x < wx + 4; x++) img.set(x, y, y === wallY + 3 ? mix(glow, hex('#ffffff'), 0.3) : glow);
  outline(img);
  img.ax = Math.floor(img.w / 2); img.ay = wallY + 11;
  return img;
}

/** Tenda de couro do bando (cone de peles com as varas aparecendo em cima). */
function tent(v: number): Img {
  const img = new Img(22, 22), hide = ['#c8a070', '#a88050', '#8a6438'].map(hex);
  for (let y = 5; y < 20; y++) { const half = (y - 5) * 0.62 + 1; for (let x = Math.round(11 - half); x <= Math.round(11 + half); x++) img.set(x, y, hide[x < 10 ? 0 : x > 12 ? 2 : 1] as Rgb); }
  for (let y = 13; y < 20; y++) for (let x = 10; x <= 12; x++) img.set(x, y, hex('#3a2414'));
  for (let k = 0; k < 4; k++) { img.set(10 - k * 0.5, 4 - k, hex('#5a3a1e')); img.set(12 + k * 0.5, 4 - k, hex('#5a3a1e')); }
  if (v) for (let y = 8; y < 18; y += 3) img.set(8 + (y % 2), y, hex('#d84a2a'));
  outline(img);
  img.ax = 11; img.ay = 20;
  return img;
}

/** Fogueira com pedras em volta (3 quadros de chama). */
function campfire(f: number): Img {
  const img = new Img(16, 18), stone = hex('#9a968e');
  // Anel de pedras (duas fileiras) em volta da fogueira.
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; for (const r of [6, 6.8]) img.set(8 + Math.cos(a) * r, 13 + Math.sin(a) * r * 0.45, Math.sin(a) < 0 ? stone : mix(stone, hex('#000000'), 0.35)); }
  for (let k = -3; k <= 3; k++) img.set(8 + k, 13 + (k % 2), hex('#5a3a1e'));
  const fl = ['#ffe07a', '#ffa83a', '#e8582a'].map(hex);
  for (let y = 4; y < 13; y++) {
    const t = (y - 4) / 9, half = 0.5 + t * 2.6 + Math.sin(y * 1.7 + f * 2.1) * 0.6;
    for (let x = Math.round(8 - half); x <= Math.round(8 + half); x++) img.set(x + ((f + y) % 3 === 0 ? 1 : 0), y, fl[Math.abs(x - 8) < half * 0.4 && t > 0.3 ? 0 : t < 0.35 ? 2 : 1] as Rgb);
  }
  if (f === 1) img.set(6, 2, fl[1] as Rgb);
  if (f === 2) img.set(10, 1, fl[2] as Rgb);
  img.ax = 8; img.ay = 14;
  return img;
}

/** Estandarte do país num mastro: pano da cor do país com um losango claro (como o estandarte dos vídeos). */
function banner(hue: number): Img {
  const img = new Img(14, 34), pole = hex('#5a3a1e');
  for (let y = 2; y < 32; y++) img.set(7, y, pole);
  img.set(6, 2, pole); img.set(8, 2, pole);
  const base = hsl(hue, 0.55, 0.42), light = hsl(hue, 0.5, 0.72);
  for (let y = 4; y < 22; y++) for (let x = 3; x <= 11; x++) {
    if (y > 18 && Math.abs(x - 7) < y - 18) continue;
    img.set(x, y, x === 3 ? mix(base, hex('#ffffff'), 0.15) : x === 11 ? mix(base, hex('#000000'), 0.25) : base);
  }
  for (let k = 0; k <= 3; k++) for (const [dx, dy] of [[k, 3 - k], [-k, 3 - k], [k, k - 3], [-k, k - 3]] as const) img.set(7 + dx, 12 + dy, light);
  outline(img);
  img.ax = 7; img.ay = 32;
  return img;
}

/** Paliçada (vista de frente): estacas altas e pontudas, madeira clara em cima, sombra embaixo, duas travessas. 24 px por trecho. */
function fence(): Img {
  const img = new Img(26, 24);
  for (let x = 1; x < 25; x += 3) {
    const h = 20 + (x % 2);
    for (let y = 24 - h; y < 23; y++) img.set(x, y, y < 24 - h + 2 ? hex('#d0a26a') : hex('#a8784a'));
    for (let y = 24 - h + 1; y < 23; y++) img.set(x + 1, y, y > 18 ? hex('#5a3a1e') : hex('#7e5230'));
    img.set(x + 0.5, 24 - h - 1, hex('#e0b880'));
  }
  for (let x = 1; x < 26; x++) { img.set(x, 9, hex('#5a3a1e')); img.set(x, 16, hex('#5a3a1e')); }
  outline(img);
  img.ax = 13; img.ay = 23;
  return img;
}

/** Paliçada vista do lado (os trechos que descem pela tela): estacas pontudas claras uma atrás da outra, sombra à direita. */
function fenceSide(): Img {
  const img = new Img(10, 36);
  for (let y = 2; y < 34; y += 4) {
    for (let x = 2; x <= 6; x++) for (let k = 0; k < 3; k++) img.set(x, y + k, x <= 3 ? hex('#d0a26a') : x === 6 ? hex('#5a3a1e') : hex('#a8784a'));
    img.set(4, y - 1, hex('#e0b880'));
  }
  outline(img);
  img.ax = 4; img.ay = 34;
  return img;
}

/** Porteira da paliçada: dois mourões e a abertura. */
function gate(): Img {
  const img = new Img(30, 30);
  for (const x0 of [2, 24]) for (let x = x0; x < x0 + 4; x++) for (let y = 2; y < 29; y++) img.set(x, y, x === x0 ? hex('#d0a26a') : x === x0 + 3 ? hex('#5a3a1e') : hex('#a8784a'));
  for (let x = 2; x < 28; x++) { img.set(x, 3, hex('#7e5230')); img.set(x, 4, hex('#5a3a1e')); }
  outline(img);
  img.ax = 15; img.ay = 28;
  return img;
}

/** Monte de lenha / toras empilhadas. */
function logs(): Img {
  const img = new Img(16, 10);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { const cx = 4 + k * 4 + r * 2, cy = 7 - r * 2.5; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) img.set(cx + a, cy + b, a + b < 0 ? hex('#c89a62') : hex('#8a5a32')); img.set(cx, cy, hex('#e0c090')); }
  outline(img);
  img.ax = 8; img.ay = 9;
  return img;
}

function hsl(h: number, s: number, l: number): Rgb {
  const k = (n: number): number => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number): number => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return [f(0), f(8), f(4)];
}

/** Matizes dos estandartes (os países escolhem o mais perto). */
export const BANNER_HUES = 12;

export interface PeopleArt { list: Img[]; person: number; hut: number; tent: number; fire: number; banner: number; fence: number; fenceSide: number; gate: number; logs: number }
export const PERSON_FRAMES = 4, HUTS = 4, TENTS = 2, FIRE_FRAMES = 3;

export function peopleArt(): PeopleArt {
  const list: Img[] = [];
  const at = (): number => list.length;
  const person0 = at();
  for (let l = 0; l < PERSON_LOOKS; l++) for (let f = 0; f < PERSON_FRAMES; f++) list.push(person(l, f));
  const hut0 = at();
  for (let v = 0; v < HUTS; v++) list.push(hut(v));
  const tent0 = at();
  for (let v = 0; v < TENTS; v++) list.push(tent(v));
  const fire0 = at();
  for (let f = 0; f < FIRE_FRAMES; f++) list.push(campfire(f));
  const banner0 = at();
  for (let h = 0; h < BANNER_HUES; h++) list.push(banner((h * 360) / BANNER_HUES));
  const fence0 = at();
  list.push(fence());
  const side0 = at();
  list.push(fenceSide());
  const gate0 = at();
  list.push(gate());
  const logs0 = at();
  list.push(logs());
  return { list, person: person0, hut: hut0, tent: tent0, fire: fire0, banner: banner0, fence: fence0, fenceSide: side0, gate: gate0, logs: logs0 };
}
