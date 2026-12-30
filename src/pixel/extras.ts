import { Biome } from '../world/biomes';
import { RESOURCE_INFO } from '../world/resources';
import { vnoise } from './fields';
import { ASH, BASALT, DIRT, FOAM, GROUND, hex, mix, SHADOW_MUL, WATER_DEEP, WATER_SHALLOW, WATER_SHORE, type Rgb } from './palette';
import { plantArt } from './plants';
import { Img, rng } from './raster';

/**
 * O que os vídeos de referência não mostram (T3 do bloco pixel 2D), desenhado em código no mesmo estilo: mesma grade de pixel, chão pontilhado
 * em 3 ou 4 tons, objetos de frente e um pouco de cima, luz do alto à esquerda, sombra para a direita e para baixo, sem contorno preto.
 * Cada cena é um quadro de 160 × 100 pixels de arte. **Só para a folha de validação:** nada daqui entra no jogo antes do usuário aprovar (T7).
 */
export const SCENE_W = 160, SCENE_H = 100;

const T = (...h: string[]): Rgb[] => h.map(hex);
const SMOKE = T('#56564a', '#696e61', '#869287');
const ROCK = T('#5c564d', '#736c61', '#8a8275', '#a09888');
const SNOW = T('#d5e0e6', '#e3ebee', '#eef5f8', '#f8fcfd');
const ICE = T('#b9d3df', '#c9dfe8', '#d8e8ef', '#e6f1f5');
const CREVASSE = T('#3f6f8f', '#5f8fae', '#86b0c8');
const LAVA_HOT = T('#ffe36a', '#ffb02e', '#f4741c', '#c8401a', '#7a2616');
const SAND = GROUND[Biome.HotDesert] as readonly Rgb[];

/** Chão pontilhado: um tom por pixel, com variação larga, como o chão do jogo. */
function ground(img: Img, tones: readonly Rgb[], seed: number, x0 = 0, y0 = 0, w = img.w, h = img.h): void {
  const r = rng(seed), n = tones.length;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const low = vnoise(x * 0.06, y * 0.06, seed) * 0.5 + 0.5;
    img.set(x, y, tones[Math.max(0, Math.min(n - 1, Math.floor((r() * 0.8 + low * 0.5 + 0.1) * n)))] as Rgb);
  }
}

/** Cola um desenho pelo pé. */
function put(dst: Img, src: Img, fx: number, fy: number, flip = false): void {
  const s = flip ? src.flipped() : src;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const o = (y * s.w + x) * 4;
    if ((s.d[o + 3] as number) < 128) continue;
    dst.set(fx - s.ax + x, fy - s.ay + y, [s.d[o] as number, s.d[o + 1] as number, s.d[o + 2] as number]);
  }
}

/** Sombra: escurece o chão numa mancha deslocada para a direita e para baixo. */
function shadow(img: Img, cx: number, cy: number, rx: number, ry: number, seed = 1): void {
  const r = rng(seed);
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy > 1 + (r() - 0.5) * 0.25 || x < 0 || y < 0 || x >= img.w || y >= img.h) continue;
    const c = img.get(x, y);
    img.set(x, y, [c[0] * (SHADOW_MUL[0] as number), c[1] * (SHADOW_MUL[1] as number), c[2] * (SHADOW_MUL[2] as number)]);
  }
}

/** Mancha de formato irregular (borda com ruído), pintada por uma função de cor. */
function blob(img: Img, cx: number, cy: number, rx: number, ry: number, seed: number, paint: (x: number, y: number, nx: number, ny: number) => Rgb | null, rough = 0.35): void {
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1 + vnoise(x * 0.35, y * 0.35, seed) * rough) continue;
    const c = paint(x, y, nx, ny);
    if (c) img.set(x, y, c);
  }
}

/** Fumaça em blocos (como a dos vídeos de guerra): bolas em 3 tons, claro em cima à esquerda. */
function smoke(img: Img, cx: number, cy: number, size: number, seed: number): void {
  const r = rng(seed);
  for (let k = 0; k < 7; k++) {
    const bx = cx + (r() - 0.5) * size * 1.6, by = cy - k * size * 0.45 + (r() - 0.5) * size * 0.4, rr = size * (0.45 + r() * 0.35) * (1 + k * 0.08);
    blob(img, bx, by, rr, rr * 0.85, seed + k, (_x, _y, nx, ny) => {
      const l = -0.5 * nx - 0.8 * ny;
      return SMOKE[l > 0.25 ? 2 : l > -0.35 ? 1 : 0] as Rgb;
    }, 0.4);
  }
}

// ---------------------------------------------------------------------------------------------

/** Rocha grande de frente: massa clara à esquerda e em cima, escura à direita, neve no topo. */
function peak(img: Img, cx: number, base: number, w: number, h: number, seed: number, snowLine: number): void {
  const r = rng(seed);
  const top = base - h;
  for (let y = top; y <= base; y++) {
    const t = (y - top) / h;
    const half = (w / 2) * Math.min(1, 0.12 + t * 1.05) * (0.9 + vnoise(y * 0.3, seed, seed) * 0.15);
    const sk = (r() - 0.5) * 1.2;
    for (let x = Math.round(cx - half + sk); x <= cx + half + sk; x++) {
      const nx = (x - cx) / Math.max(1, half);
      const ridge = Math.sin(x * 0.9 + seed) * 0.15 + vnoise(x * 0.4, y * 0.4, seed) * 0.25;
      let k = nx < -0.15 ? 3 : nx < 0.25 ? 2 : nx < 0.7 ? 1 : 0;
      k = Math.max(0, Math.min(3, Math.round(k + ridge * 2)));
      const snowy = t < snowLine + vnoise(x * 0.5, y * 0.2, seed + 3) * 0.12;
      img.set(x, y, (snowy ? SNOW[Math.max(0, k)] : ROCK[k]) as Rgb);
    }
  }
}

export function snowyMountain(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, GROUND[Biome.Mountain] as readonly Rgb[], 11);
  // Manchas de neve no chão, mais perto do pé.
  for (const [x, y, rx] of [[20, 20, 14], [130, 18, 18], [80, 90, 22], [150, 70, 10]] as const) blob(img, x, y, rx, rx * 0.55, x + y, () => SNOW[1 + ((x + y) % 2)] as Rgb);
  shadow(img, 92, 78, 46, 10, 3);
  peak(img, 62, 76, 70, 58, 21, 0.38);
  peak(img, 104, 82, 54, 44, 22, 0.33);
  peak(img, 36, 86, 34, 24, 23, 0.25);
  const pine = plantArt('snowPine', 'adult', 0), small = plantArt('snowPine', 'young', 1);
  for (const [x, y] of [[12, 52], [24, 60], [140, 50], [150, 58], [132, 92], [146, 96], [10, 96]] as const) { shadow(img, x + 3, y + 1, 5, 2, x); put(img, y > 80 ? small : pine, x, y); }
  return img;
}

/** Degraus e penhascos: o planalto em cima, a face de pedra de frente, a sombra no pé. */
export function cliffs(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  const grass = GROUND[Biome.Grassland] as readonly Rgb[];
  ground(img, grass, 31);
  const edge = (x: number, step: number): number => 34 + step * 34 + Math.round(vnoise(x * 0.08, step, 33) * 5 + Math.sin(x * 0.05 + step) * 3);
  for (let step = 0; step < 2; step++) {
    const faceH = step === 0 ? 11 : 8;
    for (let x = 0; x < SCENE_W; x++) {
      const e = edge(x, step);
      // Borda de cima um pouco mais clara (grama pegando luz).
      img.set(x, e - 1, mix(img.get(x, e - 1), hex('#a3b878'), 0.5));
      for (let y = e; y < e + faceH; y++) {
        const t = (y - e) / faceH, stripe = vnoise(x * 0.5, y * 0.15, 34 + step) > 0.15 ? 1 : 0;
        img.set(x, y, ROCK[Math.max(0, Math.min(3, Math.round(2.6 - t * 2.2) - stripe))] as Rgb);
      }
      // Sombra no chão de baixo, para a direita e para baixo.
      for (let y = e + faceH; y < e + faceH + 4; y++) { const c = img.get(x, y); img.set(x, y, [c[0] * 0.7, c[1] * 0.74, c[2] * 0.84]); }
    }
  }
  const r = rng(35), rock = plantArt('rock', 'adult', 0), boulder = plantArt('boulder', 'adult', 1);
  for (let k = 0; k < 7; k++) { const x = 8 + r() * 144, step = k % 2, y = edge(Math.round(x), step) + (step === 0 ? 11 : 8) + 3 + r() * 6; shadow(img, x + 2, y, 3, 1.5, k); put(img, k % 3 ? rock : boulder, Math.round(x), Math.round(y)); }
  const tree = plantArt('oak', 'adult', 0);
  for (const [x, y] of [[20, 24], [118, 20], [70, 60], [140, 58], [40, 96]] as const) { shadow(img, x + 6, y + 1, 9, 3, x); put(img, tree, x, y); }
  return img;
}

export function volcano(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, ASH, 41);
  blob(img, 80, 74, 70, 24, 42, (x, y) => BASALT[(x * 7 + y * 13) % 3] as Rgb, 0.3);
  shadow(img, 92, 80, 44, 9, 43);
  // O cone: basalto, claro à esquerda; a boca no topo com lava.
  const cx = 74, base = 78, top = 30;
  for (let y = top; y <= base; y++) {
    const t = (y - top) / (base - top), half = 9 + t * 40;
    for (let x = Math.round(cx - half); x <= cx + half; x++) {
      const nx = (x - cx) / half, k = nx < -0.3 ? 2 : nx < 0.35 ? 1 : 0;
      const tone = vnoise(x * 0.4, y * 0.4, 44) > 0.3 ? Math.min(2, k + 1) : k;
      img.set(x, y, mix(BASALT[tone] as Rgb, hex('#6d5f55'), nx < -0.3 ? 0.35 : 0.15));
    }
  }
  for (let x = cx - 9; x <= cx + 9; x++) for (let y = top - 2; y <= top + 3; y++) {
    const d = ((x - cx) / 9) ** 2 + ((y - top - 0.5) / 2.6) ** 2;
    if (d < 1) img.set(x, y, LAVA_HOT[d < 0.25 ? 0 : d < 0.55 ? 1 : 2] as Rgb);
  }
  // Rios de lava: miolo claro, borda escura de crosta.
  const flows: [number, number, number][][] = [[[cx - 3, top + 3, 0], [cx - 12, 50, 0], [cx - 18, 64, 0], [cx - 32, 80, 0], [cx - 50, 92, 0]], [[cx + 4, top + 3, 0], [cx + 10, 48, 0], [cx + 20, 62, 0], [cx + 26, 76, 0], [cx + 40, 88, 0], [cx + 62, 94, 0]]];
  for (const f of flows) for (let i = 0; i + 1 < f.length; i++) {
    const a = f[i] as [number, number, number], b = f[i + 1] as [number, number, number], steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    for (let s = 0; s <= steps; s++) {
      const x = a[0] + ((b[0] - a[0]) * s) / steps, y = a[1] + ((b[1] - a[1]) * s) / steps, w = 1.2 + (y - top) * 0.04;
      for (let dx = -w - 1; dx <= w + 1; dx++) img.set(Math.round(x + dx), Math.round(y), (Math.abs(dx) > w ? LAVA_HOT[4] : Math.abs(dx) < w * 0.45 ? LAVA_HOT[1] : LAVA_HOT[2]) as Rgb);
    }
  }
  smoke(img, cx + 4, top - 6, 9, 45);
  smoke(img, cx + 14, top - 20, 8, 46);
  return img;
}

export function tsunami(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, WATER_DEEP, 51, 0, 0, SCENE_W, 40);
  ground(img, GROUND[Biome.Grassland] as readonly Rgb[], 52, 0, 40, SCENE_W, 60);
  const front = (x: number): number => 40 + Math.round(Math.sin(x * 0.045) * 6 + vnoise(x * 0.1, 0, 53) * 3);
  const r = rng(54);
  for (let x = 0; x < SCENE_W; x++) {
    const f = front(x);
    // Atrás da frente, água alta mais clara; a parede da onda de frente; a espuma na crista.
    for (let y = f - 14; y < f - 4; y++) img.set(x, y, (WATER_SHALLOW[(x + y) % 3] as Rgb));
    for (let y = f - 4; y < f + 3; y++) img.set(x, y, mix(hex('#1b557f'), hex('#2a7fae'), (y - f + 4) / 7));
    for (let y = f - 6; y < f - 3; y++) if (r() < 0.85) img.set(x, y, FOAM[r() < 0.5 ? 0 : 1] as Rgb);
    if (r() < 0.5) img.set(x, f - 7, hex('#eef8fa'));
    // Água de enchente na frente da onda, cobrindo a terra.
    for (let y = f + 3; y < f + 3 + 8 + Math.round(vnoise(x * 0.12, 1, 55) * 4); y++) img.set(x, y, mix(img.get(x, y), WATER_SHORE[0] as Rgb, 0.7));
  }
  // Respingos.
  for (let k = 0; k < 90; k++) { const x = r() * SCENE_W, y = front(Math.floor(x)) - 8 - r() * 8; img.set(Math.round(x), Math.round(y), hex(r() < 0.5 ? '#f4fbfc' : '#c6e6ee')); }
  const tree = plantArt('oak', 'adult', 1), palm = plantArt('palm', 'adult', 0);
  for (const [x, y] of [[20, 80], [60, 92], [110, 84], [148, 96], [90, 70]] as const) { shadow(img, x + 6, y + 1, 9, 3, x); put(img, x % 3 ? tree : palm, x, y); }
  return img;
}

export function earthquake(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, GROUND[Biome.Grassland] as readonly Rgb[], 61);
  const r = rng(62);
  // Rachaduras em zigue-zague: miolo escuro, borda clara de um lado e sombra do outro.
  const crack = (x0: number, y0: number, len: number, ang: number, width: number, depth: number): void => {
    let x = x0, y = y0;
    const dirAng = ang;
    for (let i = 0; i < len; i++) {
      ang += (r() - 0.5) * 0.9 + (dirAng - ang) * 0.25;
      x += Math.cos(ang); y += Math.sin(ang) * 0.8;
      for (let k = -width; k <= width; k++) img.set(Math.round(x), Math.round(y + k), hex(k === 0 ? '#1f1c16' : '#3a332a'));
      img.set(Math.round(x), Math.round(y - width - 1), mix(img.get(Math.round(x), Math.round(y - width - 1)), hex('#b8c890'), 0.5));
      const c = img.get(Math.round(x), Math.round(y + width + 1));
      img.set(Math.round(x), Math.round(y + width + 1), [c[0] * 0.7, c[1] * 0.72, c[2] * 0.8]);
      if (depth > 0 && r() < 0.025) crack(x, y, len / 3, ang + (r() < 0.5 ? 1 : -1), Math.max(0, width - 1), depth - 1);
    }
  };
  crack(2, 46, 170, 0.1, 1, 2);
  // Poeira levantada pela rachadura.
  for (let k = 0; k < 9; k++) { const x = 10 + r() * 140, y = 40 + r() * 14; blob(img, x, y, 5 + r() * 4, 3 + r() * 2, k + 63, (px, py) => ((px + py) % 2 ? hex('#cbbf98') : null), 0.5); }
  const tree = plantArt('oak', 'adult', 0), rock = plantArt('boulder', 'adult', 0);
  for (const [x, y] of [[24, 30], [100, 26], [140, 84], [60, 90], [12, 84]] as const) { shadow(img, x + 6, y + 1, 9, 3, x); put(img, tree, x, y); }
  shadow(img, 82, 63, 4, 2, 7); put(img, rock, 80, 62);
  return img;
}

export function meteor(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, GROUND[Biome.Savanna] as readonly Rgb[], 71);
  const r = rng(72);
  // Cratera como nos vídeos de guerra: terra revirada em volta, borda clara, fundo escuro.
  const cx = 112, cy = 64;
  blob(img, cx, cy, 30, 20, 73, (x, y) => (DIRT[(x * 3 + y * 7) % 3] as Rgb), 0.45);
  blob(img, cx, cy, 20, 13, 74, (_x, _y, nx, ny) => (-0.6 * nx - 0.8 * ny > 0.55 ? hex('#8a7a58') : -0.6 * nx - 0.8 * ny < -0.5 ? hex('#2b241a') : hex('#3a3122')), 0.25);
  blob(img, cx + 1, cy + 1, 11, 7, 75, () => hex('#1d1914'), 0.3);
  for (let k = 0; k < 140; k++) { const a = r() * 6.28, d = 22 + r() * 22; img.set(Math.round(cx + Math.cos(a) * d * 1.3), Math.round(cy + Math.sin(a) * d * 0.8), DIRT[k % 3] as Rgb); }
  // Brasas no fundo e uma árvore queimada na borda.
  for (let k = 0; k < 10; k++) img.set(Math.round(cx - 6 + r() * 12), Math.round(cy - 3 + r() * 6), LAVA_HOT[1 + (k % 2)] as Rgb);
  put(img, plantArt('acacia', 'burned', 0), 78, 74);
  // A rocha caindo, com rastro de fogo e fumaça.
  const mx = 40, my = 30;
  for (let i = 0; i < 34; i++) {
    const x = mx - i * 0.9, y = my - i * 0.75, w = Math.max(0.5, 3.2 - i * 0.08);
    for (let k = -w; k <= w; k++) {
      const c = i < 6 ? LAVA_HOT[0] : i < 14 ? LAVA_HOT[1] : i < 22 ? LAVA_HOT[2] : SMOKE[(i + Math.round(k)) % 3];
      if (r() < 0.85 - i * 0.012) img.set(Math.round(x + k * 0.6), Math.round(y - k * 0.7), c as Rgb);
    }
  }
  blob(img, mx + 1, my + 1, 3.4, 3, 76, (_x, _y, nx, ny) => (-0.6 * nx - 0.8 * ny > 0.3 ? hex('#6b5a4c') : hex('#3b332e')), 0.2);
  shadow(img, mx + 40, my + 46, 4, 1.5, 77);
  return img;
}

export function hurricane(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, WATER_DEEP, 81);
  const cx = 80, cy = 50;
  const cloud = (x: number, y: number): number => {
    const dx = x - cx, dy = (y - cy) * 1.25, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d < 5) return 0;
    const arm = Math.sin(a * 2 + d * 0.11) * 0.5 + 0.5;
    const fall = Math.max(0, 1 - d / 62);
    return Math.min(1, (arm * 0.75 + 0.35) * fall * 1.6 + vnoise(x * 0.12, y * 0.12, 82) * 0.18);
  };
  // Sombra das nuvens no mar: o mesmo desenho, deslocado para a direita e para baixo.
  for (let y = 0; y < SCENE_H; y++) for (let x = 0; x < SCENE_W; x++) if (cloud(x - 5, y - 4) > 0.45) { const c = img.get(x, y); img.set(x, y, [c[0] * 0.72, c[1] * 0.76, c[2] * 0.84]); }
  const tones = T('#9fa8ad', '#c3cacd', '#dde3e5', '#f1f4f5');
  for (let y = 0; y < SCENE_H; y++) for (let x = 0; x < SCENE_W; x++) {
    const v = cloud(x, y);
    if (v <= 0.45) continue;
    const l = v + (vnoise(x * 0.3, y * 0.3, 83) * 0.15) - ((x - cx) * 0.004 + (y - cy) * 0.006);
    img.set(x, y, tones[l > 0.95 ? 3 : l > 0.78 ? 2 : l > 0.6 ? 1 : 0] as Rgb);
  }
  return img;
}

export function sandstorm(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, SAND, 91);
  const cactus = plantArt('cactusTall', 'adult', 0), shrub = plantArt('desertShrub', 'adult', 0);
  for (const [x, y] of [[20, 40], [50, 80], [96, 30], [130, 70], [150, 96]] as const) { shadow(img, x + 3, y + 1, 4, 2, x); put(img, x % 2 ? cactus : shrub, x, y); }
  const dust = T('#c48d52', '#d9a86a', '#e8c48f');
  const r = rng(92);
  // Parede de poeira vindo da direita, mais densa atrás, em pontilhado (pixel de arte não tem meio-tom).
  for (let y = 0; y < SCENE_H; y++) for (let x = 0; x < SCENE_W; x++) {
    const wall = (x - 50 - Math.sin(y * 0.08) * 10 - vnoise(x * 0.04, y * 0.04, 93) * 18) / 70;
    const dens = Math.max(0, Math.min(1, wall)) + vnoise(x * 0.09 + y * 0.02, y * 0.09, 94) * 0.2;
    if (r() < dens) img.set(x, y, dust[dens > 0.8 ? 0 : dens > 0.5 ? 1 : 2] as Rgb);
  }
  return img;
}

export function glacier(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, WATER_DEEP, 101, 0, 70, SCENE_W, 30);
  const edge = (x: number): number => 68 + Math.round(vnoise(x * 0.07, 0, 102) * 5);
  ground(img, ICE, 103, 0, 0, SCENE_W, 70);
  const r = rng(104);
  // Fendas em azul, mais fundas no meio.
  for (let k = 0; k < 9; k++) {
    let x = 8 + r() * 144, y = 6 + r() * 50;
    const ang = 0.25 + (r() - 0.5) * 0.4, len = 14 + r() * 18;
    for (let i = 0; i < len; i++) {
      x += Math.cos(ang); y += Math.sin(ang) * 0.5 + (r() - 0.5) * 0.6;
      const mid = 1 - Math.abs(i / len - 0.5) * 2;
      img.set(Math.round(x), Math.round(y), CREVASSE[mid > 0.5 ? 0 : 1] as Rgb);
      if (mid > 0.3) img.set(Math.round(x), Math.round(y) + 1, CREVASSE[2] as Rgb);
      img.set(Math.round(x), Math.round(y) - 1, SNOW[3] as Rgb);
    }
  }
  // Frente da geleira: paredão de gelo de frente, com listras, e blocos soltos no mar.
  for (let x = 0; x < SCENE_W; x++) {
    const e = edge(x);
    for (let y = e; y < e + 7; y++) img.set(x, y, (vnoise(x * 0.6, y * 0.2, 105) > 0.1 ? hex('#9cc2d4') : hex('#b9d6e3')));
    img.set(x, e + 7, hex('#6d9bb6'));
    for (let y = e + 8; y < e + 11; y++) { const c = img.get(x, y); img.set(x, y, [c[0] * 0.75, c[1] * 0.8, c[2] * 0.88]); }
  }
  for (let k = 0; k < 8; k++) { const x = 10 + r() * 140, y = 84 + r() * 12; blob(img, x, y, 3 + r() * 3, 2, k + 106, (_px, _py, nx, ny) => (-0.5 * nx - 0.8 * ny > 0 ? ICE[3] : ICE[1]) as Rgb, 0.2); shadow(img, x + 3, y + 2, 3, 1, k); }
  return img;
}

export function dunes(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, SAND, 111);
  const crest = T('#efdcaa', '#e8d39c'), lee = T('#c3a874', '#b99f6c'), ripple = hex('#cdb582');
  // Cristas em meia-lua: lado do vento claro, lado de trás em sombra, ondinhas na areia.
  for (let k = 0; k < 6; k++) {
    const cx = 18 + (k % 3) * 56 + (k > 2 ? 26 : 0), cy = 22 + Math.floor(k / 3) * 46, w = 26;
    for (let i = -w; i <= w; i++) {
      const x = cx + i, t = i / w, y = Math.round(cy - (1 - t * t) * 9 + t * 3);
      img.set(x, y, crest[0] as Rgb); img.set(x, y + 1, crest[1] as Rgb);
      const sh = Math.round((1 - t * t) * 7);
      for (let d = 2; d < 2 + sh; d++) img.set(x, y + d, lee[d < 4 ? 0 : 1] as Rgb);
    }
  }
  for (let y = 2; y < SCENE_H; y += 4) for (let x = (y * 3) % 7; x < SCENE_W; x += 7) if (vnoise(x * 0.1, y * 0.1, 112) > -0.1) { img.set(x, y, ripple); img.set(x + 1, y, ripple); }
  return img;
}

/** Afloramento de minério: pedras da cor da rocha com veios e pontos da cor do minério. */
function outcrop(img: Img, cx: number, cy: number, ore: Rgb, seed: number, kind: 'vein' | 'spots' | 'block' | 'crust'): void {
  const r = rng(seed), oreD = mix(ore, [0, 0, 0], 0.35), oreL = mix(ore, [255, 255, 255], 0.35);
  for (let k = 0; k < 4; k++) {
    const x = cx + (r() - 0.5) * 18, y = cy + (r() - 0.5) * 8, rx = 3 + r() * 3.5, ry = rx * 0.7;
    shadow(img, x + 2, y + 2, rx, ry * 0.6, seed + k);
    blob(img, x, y, rx, ry, seed + k * 7, (px, py, nx, ny) => {
      const l = -0.6 * nx - 0.8 * ny;
      if (kind === 'block') return (l > 0.3 ? oreL : l < -0.4 ? oreD : ore);
      if (kind === 'crust' && ny < -0.1) return (l > 0.2 ? oreL : ore);
      const v = kind === 'vein' ? Math.abs(Math.sin(px * 0.9 + py * 1.7 + seed)) < 0.22 : ((px * 7 + py * 13 + seed) % 5) === 0;
      if (v) return (l > 0.2 ? oreL : ore);
      return ROCK[l > 0.35 ? 3 : l > -0.1 ? 2 : l > -0.5 ? 1 : 0] as Rgb;
    }, 0.25);
  }
}

/** As jazidas que aparecem na superfície, uma por grupo de pedras. */
export const DEPOSIT_ORDER = ['Ferro', 'Cobre', 'Ouro', 'Prata', 'Estanho', 'Alumínio (bauxita)', 'Manganês', 'Cromo', 'Nióbio', 'Terras raras', 'Lítio', 'Carvão', 'Urânio', 'Potássio', 'Nitratos', 'Sal', 'Enxofre'];
export function deposits(): Img {
  const img = new Img(SCENE_W * 2, SCENE_H);
  ground(img, GROUND[Biome.Mountain] as readonly Rgb[], 121);
  const kinds: Partial<Record<string, 'vein' | 'spots' | 'block' | 'crust'>> = { Ferro: 'crust', 'Alumínio (bauxita)': 'block', Carvão: 'block', Sal: 'block', Enxofre: 'crust', Nitratos: 'crust', Potássio: 'block', Ouro: 'spots', Prata: 'spots', 'Terras raras': 'spots', Lítio: 'vein', Urânio: 'vein' };
  DEPOSIT_ORDER.forEach((name, i) => {
    const info = RESOURCE_INFO.find((q) => q.name === name);
    if (!info) return;
    const col = i % 6, row = Math.floor(i / 6);
    outcrop(img, 28 + col * 53, 20 + row * 32, info.color, 130 + i, kinds[name] ?? 'vein');
  });
  return img;
}

export function oil(): Img {
  const img = new Img(SCENE_W, SCENE_H);
  ground(img, SAND, 141);
  const r = rng(142);
  // Chão manchado em volta, a poça preta com brilho furta-cor, e bolhas no meio.
  blob(img, 70, 54, 46, 26, 143, (x, y) => mix(img.get(x, y), hex('#5a5040'), 0.55), 0.5);
  blob(img, 70, 54, 32, 18, 144, (_x, _y, nx, ny) => {
    const l = -0.5 * nx - 0.8 * ny;
    if (l > 0.55 && r() < 0.45) return T('#3a3550', '#2f4a4a', '#4a3a3a')[Math.floor(r() * 3)] as Rgb;
    return hex(l > 0.1 ? '#23232a' : '#141416');
  }, 0.35);
  for (let k = 0; k < 6; k++) { const x = 60 + r() * 22, y = 48 + r() * 10; img.set(Math.round(x), Math.round(y), hex('#4b4b58')); img.set(Math.round(x) + 1, Math.round(y), hex('#2c2c34')); }
  blob(img, 128, 30, 12, 7, 145, (_x, _y, nx, ny) => hex(-0.5 * nx - 0.8 * ny > 0.4 ? '#2a2a33' : '#141416'), 0.4);
  const shrub = plantArt('desertShrub', 'dry', 1), cactus = plantArt('cactusLow', 'adult', 0);
  for (const [x, y] of [[20, 20], [140, 80], [24, 90], [110, 92]] as const) { shadow(img, x + 3, y + 1, 4, 2, x); put(img, x % 3 ? shrub : cactus, x, y); }
  return img;
}

// ---- Bichos do mar e míticos: vistos de cima, metade debaixo d'água (a água por cima clareia e azula o corpo). ----

function underwater(img: Img, x: number, y: number, c: Rgb, depth: number): void {
  img.set(x, y, mix(c, WATER_DEEP[0] as Rgb, depth));
}

/** Corpo alongado visto de cima, com rabo; a parte de cima clara à esquerda. */
function body(img: Img, cx: number, cy: number, len: number, wid: number, ang: number, tones: readonly Rgb[], depth: number, tail: 'fluke' | 'fin' | 'none', seed: number): void {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let v = -wid - 1; v <= wid + 1; v++) for (let u = -len / 2 - 6; u <= len / 2 + 1; u++) {
    const t = (u + len / 2) / len;
    let w = wid * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (t > 0.6 ? 1 : 0.7 + t * 0.5);
    let inTail = false;
    if (u < -len / 2) {
      const k = -len / 2 - u;
      if (tail === 'fluke') { w = k > 3 ? Math.min(wid * 1.1, (k - 2) * 1.4) : 1; inTail = Math.abs(v) <= w && (k < 3 || Math.abs(v) > 1); }
      else if (tail === 'fin') { w = k * 0.9; inTail = Math.abs(v) <= w && k < 5; }
      if (!inTail) continue;
    } else if (Math.abs(v) > w) continue;
    const x = Math.round(cx + u * ca - v * sa), y = Math.round(cy + u * sa + v * ca);
    const l = -v / Math.max(1, wid) * 0.8 + (vnoise(u * 0.4, v * 0.4, seed) * 0.3);
    underwater(img, x, y, tones[l > 0.45 ? 3 : l > 0 ? 2 : l > -0.5 ? 1 : 0] as Rgb, depth);
  }
}

export function seaAnimals(): Img {
  const img = new Img(SCENE_W * 2, SCENE_H);
  ground(img, WATER_DEEP, 151);
  const r = rng(152);
  // Cardume: muitos peixinhos de dorso escuro, todos na mesma direção.
  for (let k = 0; k < 34; k++) {
    const x = 16 + r() * 34, y = 20 + r() * 26 + Math.sin(x * 0.2) * 3;
    underwater(img, Math.round(x), Math.round(y), hex('#9fb8c4'), 0.25); underwater(img, Math.round(x) + 1, Math.round(y), hex('#5f7f90'), 0.25); underwater(img, Math.round(x) - 1, Math.round(y), hex('#c9dce3'), 0.35);
  }
  // Baleia (com o esguicho), cachalote (cabeça quadrada), tubarão (barbatana de fora), lula e lula-gigante.
  body(img, 96, 34, 42, 6, -0.15, T('#2d3c4c', '#3d5062', '#566b7d', '#7790a2'), 0.25, 'fluke', 153);
  for (let k = 0; k < 14; k++) img.set(Math.round(112 + (r() - 0.5) * 4), Math.round(26 - k * 0.7), hex(k > 8 ? '#cfe7ee' : '#f4fbfc'));
  body(img, 92, 76, 40, 5.5, 0.1, T('#3a3430', '#4d4540', '#625853', '#7a6f68'), 0.25, 'fluke', 154);
  for (let v = -5; v <= 5; v++) for (let u = 16; u <= 21; u++) underwater(img, Math.round(92 + u * Math.cos(0.1) - v * Math.sin(0.1)), Math.round(76 + u * Math.sin(0.1) + v * Math.cos(0.1)), hex(v < -1 ? '#6a5f58' : '#4d4540'), 0.2);
  body(img, 170, 30, 22, 3.2, 0.3, T('#4d5a63', '#66737c', '#808c94', '#a4aeb4'), 0.3, 'fin', 155);
  for (let k = 0; k < 4; k++) img.set(170 - 1, 28 - k, hex(k > 1 ? '#6f7c85' : '#4d5a63'));
  for (let k = -3; k <= 3; k++) img.set(170 + k, 33 + Math.abs(k) % 2, FOAM[1] as Rgb);
  const squid = (cx: number, cy: number, s: number, tones: readonly Rgb[], seed: number): void => {
    body(img, cx, cy, 14 * s, 3.2 * s, -1.2, tones, 0.3, 'none', seed);
    for (let a = 0; a < 8; a++) {
      let x = cx - Math.cos(-1.2) * 7 * s, y = cy - Math.sin(-1.2) * 7 * s;
      const ang = -1.2 + Math.PI + (a - 3.5) * 0.18;
      for (let i = 0; i < 9 * s; i++) { x += Math.cos(ang + Math.sin(i * 0.5 + a) * 0.4); y += Math.sin(ang + Math.sin(i * 0.5 + a) * 0.4); underwater(img, Math.round(x), Math.round(y), tones[1] as Rgb, 0.35); }
    }
  };
  squid(220, 30, 1, T('#8a5a62', '#a46e76', '#bd858b', '#d6a0a4'), 156);
  squid(250, 62, 2, T('#6b1f22', '#8a2c2c', '#a83a36', '#c4574b'), 157);
  return img;
}

export function mythics(): Img {
  const img = new Img(SCENE_W * 2, SCENE_H);
  ground(img, GROUND[Biome.Mountain] as readonly Rgb[], 161, 0, 0, 120, SCENE_H);
  ground(img, WATER_DEEP, 162, 120, 0, SCENE_W * 2 - 120, SCENE_H);
  for (let y = 0; y < SCENE_H; y++) for (let d = 0; d < 3; d++) img.set(120 + d, y, FOAM[d % 2] as Rgb);
  // Dragão de lado, de asas abertas, com sombra no chão.
  const red = T('#5a1a1a', '#7d2420', '#a2352a', '#c95a3a'), belly = hex('#d8a25a'), cx = 58, cy = 60;
  shadow(img, cx + 10, cy + 22, 26, 4, 163);
  for (let i = 0; i < 26; i++) { const x = cx - 13 + i, w = 5 - Math.abs(i - 12) * 0.25; for (let v = -w; v <= w; v++) img.set(x, Math.round(cy + v), (v > w - 2 ? belly : red[v < -w + 2 ? 3 : 2]) as Rgb); }
  for (let i = 0; i < 16; i++) { img.set(cx - 13 - i, Math.round(cy + 2 + Math.sin(i * 0.4) * 2), red[1] as Rgb); img.set(cx - 13 - i, Math.round(cy + 3 + Math.sin(i * 0.4) * 2), red[0] as Rgb); }
  for (let i = 0; i < 9; i++) for (let v = -2; v <= 2; v++) img.set(cx + 13 + i, Math.round(cy - 4 - i * 0.7 + v), red[v < 0 ? 3 : 2] as Rgb);
  for (let v = -2; v <= 2; v++) for (let u = 0; u < 7; u++) img.set(cx + 22 + u, cy - 11 + v + (u > 4 ? 1 : 0), red[v < 0 ? 3 : 1] as Rgb);
  img.set(cx + 26, cy - 12, hex('#ffd23c'));
  // Asas de membrana: ossos do ombro até as pontas, a pele entre eles em dois tons, recortada entre um osso e outro.
  for (const side of [-1, 1]) {
    const sx = cx + (side < 0 ? -1 : 5), sy = cy - 4, tips: [number, number][] = side < 0 ? [[-26, -26], [-30, -14], [-24, -4]] : [[18, -30], [26, -20], [24, -9]];
    for (let y = sy - 32; y <= sy; y++) for (let x = sx - 32; x <= sx + 28; x++) {
      const dx = x - sx, dy = y - sy;
      // Ângulo do pixel entre o primeiro e o último osso, e o raio até a borda recortada.
      const t0 = tips[0] as [number, number], t2 = tips[2] as [number, number];
      const a = Math.atan2(dy, dx), a0 = Math.atan2(t0[1], t0[0]), a2 = Math.atan2(t2[1], t2[0]);
      const lo = Math.min(a0, a2), hi = Math.max(a0, a2);
      if (a < lo || a > hi) continue;
      const f = (a - lo) / (hi - lo), seg = f * 2, k = Math.min(1, Math.floor(seg)), t = seg - k;
      const A = tips[side < 0 ? (k === 0 ? 2 : 1) : k] as [number, number], B = tips[side < 0 ? (k === 0 ? 1 : 0) : k + 1] as [number, number];
      const reach = Math.hypot(A[0], A[1]) * (1 - t) + Math.hypot(B[0], B[1]) * t - Math.sin(t * Math.PI) * 6;
      if (Math.hypot(dx, dy) > reach) continue;
      img.set(x, y, (dy < -18 ? red[2] : red[1]) as Rgb);
    }
    for (const [tx, ty] of tips) img.line(sx, sy, sx + tx, sy + ty, red[0] as Rgb);
  }
  for (const lx of [cx - 8, cx - 4, cx + 6, cx + 10]) for (let k = 0; k < 6; k++) img.set(lx, cy + 4 + k, red[0] as Rgb);
  // Kraken: tentáculos saindo da água, com ventosas claras e espuma onde furam.
  const kr = T('#3b1630', '#56203f', '#73304f', '#94485f'), r = rng(164);
  for (let a = 0; a < 6; a++) {
    let x = 160 + a * 9, y = 70 + (a % 2) * 8;
    for (let k = -3; k <= 3; k++) img.set(x + k, y + 2, FOAM[(k + 3) % 2] as Rgb);
    for (let i = 0; i < 30; i++) {
      const w = Math.max(0.5, 3 - i * 0.09);
      x += Math.sin(i * 0.25 + a) * 0.9; y -= 1.4;
      for (let v = -w; v <= w; v++) img.set(Math.round(x + v), Math.round(y), (v < -w * 0.3 ? kr[3] : v > w * 0.3 ? kr[0] : kr[2]) as Rgb);
      if (i % 4 === 2) img.set(Math.round(x + w), Math.round(y), hex('#d9a3b0'));
    }
  }
  blob(img, 186, 84, 16, 7, 165, (_x, _y, nx, ny) => mix(kr[-0.6 * nx - 0.8 * ny > 0.2 ? 2 : 1] as Rgb, WATER_DEEP[0] as Rgb, 0.4), 0.3);
  // Baleia branca, com cicatrizes.
  body(img, 280, 40, 50, 6.5, 0.2, T('#b9c3c7', '#d3dadc', '#e6ebec', '#f6f8f8'), 0.12, 'fluke', 166);
  for (let k = 0; k < 6; k++) { const x = 268 + r() * 26, y = 36 + r() * 8; img.set(Math.round(x), Math.round(y), hex('#8f9aa0')); img.set(Math.round(x) + 1, Math.round(y) + 1, hex('#8f9aa0')); }
  return img;
}

/** As cenas da folha, na ordem, com o nome que vai embaixo de cada uma. */
export const SCENES: readonly { name: string; draw: () => Img }[] = [
  { name: 'Montanha com neve', draw: snowyMountain },
  { name: 'Degraus e penhascos', draw: cliffs },
  { name: 'Vulcão e lava', draw: volcano },
  { name: 'Tsunami', draw: tsunami },
  { name: 'Terremoto', draw: earthquake },
  { name: 'Meteoro e cratera', draw: meteor },
  { name: 'Furacão (de cima, sobre o mar)', draw: hurricane },
  { name: 'Tempestade de areia', draw: sandstorm },
  { name: 'Geleira', draw: glacier },
  { name: 'Dunas', draw: dunes },
  { name: 'Petróleo visível', draw: oil },
  { name: 'Jazidas na superfície', draw: deposits },
  { name: 'Bichos do mar', draw: seaAnimals },
  { name: 'Míticos: dragão, kraken, baleia branca', draw: mythics },
];
