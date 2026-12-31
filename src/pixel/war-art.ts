/**
 * Guerra em pixel (M6), no estilo do vídeo de trincheira: a vala comprida de pontas redondas, escura por dentro com as tábuas em pé,
 * a viga de madeira na borda de trás e os sacos de areia claros na da frente, num oval de terra revirada em blocos; com os anos o mato
 * cresce nas bordas e depois cobre tudo. Soldados pequenos de capacete e fuzil, com a farda puxada para a cor do país.
 * Desenho nosso, pixel a pixel (contorno escuro e luz do noroeste, como os povos).
 */
import { hex, type Rgb } from './palette';
import { h3, Img } from './raster';

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const OUT = hex('#1c1610');

/** Ângulos da vala (0 a 180°, em passos iguais) e estágios do mato (0 recém-cavada, 1 mato nas bordas, 2 coberta). */
export const TRENCH_ANGLES = 8, TRENCH_STAGES = 3;
/** Comprimento da vala e semieixos do oval de terra (pixels de arte). */
const LEN = 170, HALF = 9, OVAL_A = 128, OVAL_B = 54, BEAM_W = 4, BAG_W = 6;

const EARTH: readonly Rgb[] = ['#52462f', '#4a3f2a', '#5a4e36', '#433925'].map(hex);
const SPOIL: readonly Rgb[] = ['#6c6046', '#62573f', '#76694d'].map(hex);
const PIT = hex('#1c1912'), PLANK = hex('#3a2e1e'), PLANK_LIT = hex('#4a3b26'), BEAM = hex('#6a5a3c'), BEAM_DARK = hex('#4e4129');
const BAG = hex('#a59b7c'), BAG_DARK = hex('#8f8668'), BAG_LIT = hex('#bdb394');
/** Mato que volta (mais claro e vivo que a grama do chão, como no vídeo) e as pontinhas claras dele. */
const REGROW: readonly Rgb[] = ['#7f9a3a', '#8faa44', '#6f8a30', '#9ab850'].map(hex);
const REGROW_TIP = hex('#d8d890');
/** Coberta (estágio 2): o mato já assentou, um passo mais escuro. */
const SETTLED: readonly Rgb[] = ['#6f8a32', '#7a9238', '#62802c', '#86a040'].map(hex);

/** Um tufo de mato em (x, y)? Tufos de 3 × 3 sorteados por bloco, com a pontinha clara. Devolve a cor ou null. */
function tuft(x: number, y: number, density: number, seed: number, pal: readonly Rgb[] = REGROW): Rgb | null {
  // Blocos de 3 × 3 com o canto deslocado por linha (não forma grade); quase cheios, com a pontinha clara em cima.
  const by = Math.floor(y / 3), bx = Math.floor((x + (by % 2) * 1.5) / 3);
  if (h3(bx, by, seed) >= density || h3(x, y, seed + 3) < 0.12) return null;
  if (y - by * 3 === 0 && h3(x, y, seed + 1) < 0.3) return REGROW_TIP;
  return pal[Math.floor(h3(bx, by, seed + 2) * pal.length)] as Rgb;
}

/**
 * A trincheira inteira num desenho, para o ângulo `k` (eixo comprido em k × 180° / TRENCH_ANGLES, na tela) e o estágio do mato.
 * O meio do desenho é o meio da vala (âncora).
 */
export function trenchArt(k: number, stage: number): Img {
  const th = (k * Math.PI) / TRENCH_ANGLES, c = Math.cos(th), s = Math.sin(th);
  const W = Math.ceil(2 * Math.hypot(OVAL_A * c, OVAL_B * s)) + 8, H = Math.ceil(2 * Math.hypot(OVAL_A * s, OVAL_B * c)) + 8;
  const img = new Img(W, H), cx = W / 2, cy = H / 2;
  // A frente (sacos de areia) é o lado da vala que fica mais embaixo na tela; a viga fica atrás.
  const front = c >= 0 ? 1 : -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = (-dx * s + dy * c) * front + Math.sin(u / 23) * 1.6;
    // Oval de terra com a borda quebrada em blocos de 4 pixels (como o vídeo, que tem a terra em pixels maiores).
    const bx = Math.floor(x / 6), by = Math.floor(y / 6), jag = (h3(bx, by, 801 + k) - 0.5) * 0.08;
    const r = Math.hypot(u / OVAL_A, v / OVAL_B) + jag;
    if (r > 1) continue;
    const edge = Math.max(0, (r - 0.4) / 0.6);
    // Na vala: distância ao eixo, com as pontas redondas.
    const along = Math.max(0, Math.abs(u) - LEN / 2), d = Math.hypot(along, v);
    let col: Rgb | null = null;
    if (d <= HALF + BAG_W) {
      const rim = v < 0 ? BEAM_W : BAG_W;
      if (d > HALF + rim) {
        col = null;
      } else if (d <= HALF) {
        // Fundo escuro com as tábuas em pé (listras ao longo da vala); a parede de trás mostra mais as tábuas.
        const plank = Math.floor((u + LEN) / 6) % 2 === 0, back = v < -HALF + 6;
        col = d > HALF - 1 ? OUT : back ? (plank ? PLANK_LIT : PLANK) : plank ? mix(PIT, PLANK, 0.4) : PIT;
      } else if (v < 0) {
        // Viga de madeira atrás.
        col = d > HALF + BEAM_W - 1 ? OUT : Math.floor((u + LEN) / 14) % 2 ? BEAM : BEAM_DARK;
      } else {
        // Sacos de areia na frente: blocos de 10 com a junta escura e o lado de cima mais claro.
        const q = ((u + LEN) % 10 + 10) % 10, joint = along === 0 && q < 1;
        col = d > HALF + BAG_W - 1 || joint ? OUT : d < HALF + 2 ? BAG_LIT : Math.floor((u + LEN) / 10) % 2 ? BAG_DARK : BAG;
      }
      // O mato volta primeiro na vala e na beirada: tufos claros (estágio 1), depois cobre tudo (estágio 2).
      if (col && stage >= 1) { const t = stage === 1 ? tuft(x, y, 0.6, 821) : d > HALF - 3 ? tuft(x, y, 0.97, 821, SETTLED) : tuft(x, y, 0.75, 821, SETTLED); if (t) col = t; }
    }
    if (!col) {
      // A terra tirada da vala, mais clara junto dela; o resto do oval em blocos de terra revirada.
      const spoil = d < HALF + 9 + h3(Math.floor(x / 3), Math.floor(y / 3), 805) * 4;
      const tone = h3(bx, by, 803 + k);
      col = spoil ? (SPOIL[Math.floor(tone * SPOIL.length)] as Rgb) : (EARTH[Math.floor(tone * EARTH.length)] as Rgb);
      // Pedrinhas e torrões soltos.
      if (h3(x, y, 807) < 0.02) col = mix(col, hex('#2c2418'), 0.6);
      // Junto da vala (3 pixels) o mato vem no estágio 1; o monte só é roído na borda. No estágio 2 o monte some de fora para dentro em manchas.
      if (stage === 1) {
        const t = d < HALF + 9 ? tuft(x, y, 0.55, 831) : edge > 0.85 ? tuft(x, y, (edge - 0.85) * 3, 833) : null;
        if (t) col = t;
      } else if (stage === 2) {
        if (h3(bx, by, 815) < 0.1 + edge * 0.8) continue;
        const t = tuft(x, y, 0.35, 835, SETTLED);
        if (t) col = t;
      }
    }
    img.set(x, y, col);
  }
  img.ax = Math.round(cx); img.ay = Math.round(cy);
  return img;
}

/** Quadros do soldado: 0 parado, 1 e 2 andando, 3 atirando (fuzil para a frente), 4 caído, 5 e 6 dentro da vala (só capacete e ombros; 6 atirando). */
export const SOLDIER_FRAMES = 7, SOLDIER_HUES = 12;

/** Soldado dentro da vala (11 × 7): só capacete e ombros; 6 com o fuzil apontado. */
function inTrench(f: number, helmet: Rgb, skin: Rgb, C_: Rgb, L_: Rgb, D_: Rgb, gun: Rgb): Img {
  // Na vala: o resto do corpo está abaixo da borda. A âncora é a linha dos ombros (fica no meio da vala).
  const img = new Img(11, 7);
  for (let x = 3; x <= 5; x++) img.set(x, 1, helmet);
  for (let x = 2; x <= 6; x++) img.set(x, 2, x === 2 ? mix(helmet, hex('#ffffff'), 0.15) : helmet);
  for (let x = 3; x <= 5; x++) img.set(x, 3, x === 5 ? mix(skin, hex('#000000'), 0.15) : skin);
  for (let x = 2; x <= 6; x++) img.set(x, 4, x === 2 ? L_ : x === 6 ? D_ : C_);
  for (let x = 1; x <= 7; x++) img.set(x, 5, x <= 2 ? L_ : x >= 6 ? D_ : C_);
  if (f === 6) for (let x = 6; x <= 10; x++) img.set(x, 3, gun);
  else { img.set(7, 2, gun); img.set(7, 1, gun); }
  outline(img);
  img.ax = 4; img.ay = 6;
  return img;
}

/** Soldado (8 × 13, caído 13 × 6): capacete, farda oliva puxada para a cor do país, fuzil escuro. */
function soldier(hue: number, f: number): Img {
  const olive = hex('#66714a'), tint = hsl(hue, 0.6, 0.52), cloth = mix(olive, tint, 0.55);
  const dark = mix(cloth, hex('#000000'), 0.35), lit = mix(cloth, hex('#ffffff'), 0.2), helmet = mix(olive, hex('#2a2a20'), 0.4);
  const skin = hex('#c99a72'), gun = hex('#2a2018'), boots = hex('#2e261c');
  if (f === 5 || f === 6) {
    // Na sombra da vala a farda fica apagada (um passo mais escura e menos viva), como no vídeo.
    const shade = mix(mix(cloth, hex('#6a6a60'), 0.4), hex('#000000'), 0.25), shadeLit = mix(shade, hex('#ffffff'), 0.12), shadeDark = mix(shade, hex('#000000'), 0.3);
    return inTrench(f, mix(helmet, hex('#000000'), 0.2), skin, shade, shadeLit, shadeDark, gun);
  }
  if (f === 4) {
    const img = new Img(14, 7);
    for (let x = 3; x <= 9; x++) for (let y = 2; y <= 4; y++) img.set(x, y, y === 2 ? lit : y === 4 ? dark : cloth);
    for (let y = 2; y <= 4; y++) { img.set(10, y, skin); img.set(11, y, helmet); }
    img.set(1, 2, boots); img.set(2, 2, dark); img.set(1, 4, boots); img.set(2, 4, dark);
    for (let x = 4; x <= 11; x++) img.set(x, 5, gun);
    img.set(6, 1, hex('#7a1e18')); img.set(7, 1, hex('#5a1410'));
    outline(img);
    img.ax = 7; img.ay = 5;
    return img;
  }
  const img = new Img(10, 13);
  // Capacete redondo e rosto.
  for (let x = 3; x <= 5; x++) img.set(x, 1, helmet);
  for (let x = 2; x <= 6; x++) img.set(x, 2, x === 2 ? mix(helmet, hex('#ffffff'), 0.15) : helmet);
  for (let x = 3; x <= 5; x++) img.set(x, 3, x === 5 ? mix(skin, hex('#000000'), 0.15) : skin);
  // Tronco.
  for (let y = 4; y <= 7; y++) for (let x = 2; x <= 5; x++) img.set(x, y, x === 2 ? lit : x === 5 ? dark : cloth);
  img.set(3, 6, dark);
  // Fuzil: atravessado no peito; atirando, para a frente com o clarão à parte (efeito da tela).
  if (f === 3) { for (let x = 5; x <= 9; x++) img.set(x, 5, gun); img.set(6, 5, skin); }
  else { img.set(1, 8, gun); img.set(2, 7, gun); img.set(3, 6, gun); img.set(4, 5, gun); img.set(5, 4, gun); img.set(6, 3, gun); img.set(6, 5, skin); }
  // Pernas e botas.
  const leg = f === 1 ? [2, 0] : f === 2 ? [0, 2] : [1, 1];
  for (let y = 8; y <= 10; y++) { img.set(3, y + (y === 10 ? -1 + (leg[0] as number) / 2 : 0), dark); img.set(4, y + (y === 10 ? -1 + (leg[1] as number) / 2 : 0), dark); }
  img.set(3, 10, boots); img.set(4, 10, boots);
  outline(img);
  img.ax = 4; img.ay = 12;
  return img;
}

function hsl(h: number, s: number, l: number): Rgb {
  const k = (n: number): number => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number): number => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return [f(0), f(8), f(4)];
}

function outline(img: Img, c: Rgb = OUT): void {
  const w = img.w, h = img.h, src = Uint8Array.from(img.d), on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && (src[(y * w + x) * 4 + 3] as number) > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) img.set(x, y, c);
}

/** Clarão do tiro: mancha irregular pequena, amarelo no meio, laranja em volta e um fio de fumaça. */
function muzzle(): Img {
  const img = new Img(7, 5), Y = hex('#fff2a0'), O = hex('#f0902a'), S = hex('#9a9488');
  const px: [number, number, Rgb][] = [[3, 2, Y], [2, 2, Y], [4, 2, O], [3, 1, O], [3, 3, O], [1, 2, O], [5, 1, S], [6, 0, S], [5, 3, S]];
  for (const [x, y, c] of px) img.set(x, y, c);
  img.ax = 1; img.ay = 2;
  return img;
}

/**
 * Tanque visto de lado e um pouco de cima, como o do vídeo (36 × 20): casco com camuflagem bege e marrom em manchas, torre com
 * escotilha e cano comprido para a frente (direita), lagarta escura com as rodas claras. Quadros 0 e 1: a lagarta anda.
 */
function tank(f: number): Img {
  const img = new Img(50, 20), CAMO = ['#b8a984', '#7a6440', '#9a8a5c', '#6a6a5a'].map(hex), track = hex('#24201a'), wheel = hex('#a89c80');
  const barrel = hex('#3a3428'), barrelLit = hex('#5a5240');
  // Manchas de 2–3 px em 4 tons (bege, marrom, ocre, cinza).
  const camo = (x: number, y: number): Rgb => CAMO[Math.floor(h3(Math.floor((x + (y % 2)) / 3), Math.floor(y / 2), 901) * CAMO.length)] as Rgb;
  // Lagarta: faixa quase preta com rodas pequenas claras.
  for (let x = 3; x <= 30; x++) for (let y = 14; y <= 17; y++) img.set(x, y, track);
  for (let x = 5 + f; x <= 28; x += 4) { img.set(x, 15, wheel); img.set(x + 1, 15, wheel); img.set(x, 16, mix(wheel, track, 0.4)); img.set(x + 1, 16, mix(wheel, track, 0.4)); }
  // Casco, com o lado de cima mais claro e a frente inclinada.
  for (let y = 8; y <= 13; y++) for (let x = 2 + (y < 10 ? 1 : 0); x <= 31 - (y < 10 ? 2 : 0); x++) img.set(x, y, y === 8 ? mix(camo(x, y), hex('#ffffff'), 0.15) : y === 13 ? mix(camo(x, y), hex('#000000'), 0.35) : camo(x, y));
  // Torre e escotilha.
  for (let y = 3; y <= 8; y++) for (let x = 11; x <= 22; x++) img.set(x, y, y === 3 ? mix(camo(x, y), hex('#ffffff'), 0.15) : camo(x, y));
  for (let x = 14; x <= 16; x++) img.set(x, 4, track);
  // Cano escuro e comprido (passa da frente ~60% do casco), com o contorno do `outline`.
  for (let x = 23; x <= 48; x++) { img.set(x, 5, barrelLit); img.set(x, 6, barrel); }
  img.set(48, 4, barrel); img.set(48, 7, barrel);
  outline(img);
  img.ax = 17; img.ay = 18;
  return img;
}

/**
 * Avião visto de cima (30 × 24): asas retas, fuselagem, cauda e cabine escura, com o lado de cima da luz mais claro e o de baixo mais
 * escuro; a marca do país é um círculo claro com o miolo na cor do país, apagada. `shadow` = a silhueta escura e translúcida.
 */
function plane(hue: number, shadow: boolean): Img {
  const img = new Img(30, 24), body = hex('#6e7656'), lit = hex('#8c9470'), dark = hex('#4e543c'), mark = hsl(hue, 0.35, 0.42), ring = hex('#d8d0b8'), sh = hex('#000000');
  const put = (x: number, y: number, c: Rgb): void => img.set(x, y, shadow ? sh : c);
  for (let x = 13; x <= 16; x++) for (let y = 2; y <= 20; y++) put(x, y, x === 13 ? lit : x === 16 ? dark : body);
  for (let x = 2; x <= 27; x++) for (let y = 7; y <= 10; y++) put(x, y, y === 7 ? lit : y === 10 ? dark : body);
  for (let x = 9; x <= 20; x++) for (let y = 18; y <= 20; y++) put(x, y, y === 18 ? lit : y === 20 ? dark : body);
  put(14, 4, hex('#2a3038')); put(15, 4, hex('#2a3038')); put(14, 5, hex('#2a3038')); put(15, 5, hex('#2a3038'));
  if (!shadow) {
    for (const cx of [6, 23]) { for (const y of [8, 9]) { img.set(cx - 1, y, ring); img.set(cx + 2, y, ring); img.set(cx, y, mark); img.set(cx + 1, y, mark); } for (const y of [7, 10]) { img.set(cx, y, ring); img.set(cx + 1, y, ring); } }
    outline(img);
  }
  img.ax = 14; img.ay = 11;
  return img;
}

export const TANK_FRAMES = 2;

export interface WarArt { list: Img[]; trench: number; soldier: number; muzzle: number; tank: number; plane: number }

export function warArt(): WarArt {
  const list: Img[] = [];
  const trench0 = list.length;
  for (let k = 0; k < TRENCH_ANGLES; k++) for (let s = 0; s < TRENCH_STAGES; s++) list.push(trenchArt(k, s));
  const soldier0 = list.length;
  for (let h = 0; h < SOLDIER_HUES; h++) for (let f = 0; f < SOLDIER_FRAMES; f++) list.push(soldier((h * 360) / SOLDIER_HUES, f));
  const muzzle0 = list.length;
  list.push(muzzle());
  const tank0 = list.length;
  for (let f = 0; f < TANK_FRAMES; f++) list.push(tank(f));
  const plane0 = list.length;
  // Aviões nas cores dos países e a sombra (a última).
  for (let h = 0; h < SOLDIER_HUES; h++) list.push(plane((h * 360) / SOLDIER_HUES, false));
  list.push(plane(0, true));
  return { list, trench: trench0, soldier: soldier0, muzzle: muzzle0, tank: tank0, plane: plane0 };
}

/** Índice no banco do desenho da trincheira (ângulo, estágio) e do soldado (cor, quadro). */
export function trenchIndex(k: number, stage: number): number { return (((k % TRENCH_ANGLES) + TRENCH_ANGLES) % TRENCH_ANGLES) * TRENCH_STAGES + Math.max(0, Math.min(TRENCH_STAGES - 1, stage)); }
/** O avião na cor do país (o mesmo passo de cor dos soldados). */
export function planeIndex(hue: number): number { return Math.round(hue / (360 / SOLDIER_HUES)) % SOLDIER_HUES; }
export function soldierIndex(hue: number, frame: number): number { return (Math.round(hue / (360 / SOLDIER_HUES)) % SOLDIER_HUES) * SOLDIER_FRAMES + frame; }
