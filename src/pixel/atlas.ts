import { SPECIES_COUNT } from '../world/species';
import { animalArt, FRAMES, hasLandArt, type Frame } from './animals';
import { fxArt } from './fx-art';
import { craterArt, CRATER_PARTS, CRATER_SHAPES } from './crater';
import { PLANT_COUNT, plantBank, shadowArt } from './paint';
import { warArt } from './war-art';
import { peopleArt } from './people-art';
import { Img } from './raster';

/**
 * Todos os desenhos num atlas só (pixel de arte). Índices: plantas (os mesmos de `plantIndex`), sombras das plantas, bichos por espécie, quadro e idade,
 * a mancha de sangue e uma barra branca (sombra dos bichos). O espelho (bicho virado para a esquerda) é feito no desenho, não no atlas.
 * Três níveis: 1, 2 e 4 pixels de arte por texel. De longe, a página lê o nível menor: cada pixel de tela vira a mistura certa, sem cintilar.
 */
export interface AtlasRect { x: number; y: number; w: number; h: number; ax: number; ay: number }
export interface Atlas { width: number; height: number; levels: Uint8Array[]; rects: AtlasRect[] }

export const SHADOW_BASE = PLANT_COUNT;
export const ANIMAL_BASE = 2 * PLANT_COUNT;
export const STAIN = ANIMAL_BASE + SPECIES_COUNT * FRAMES.length * 2;
export const BAR = STAIN + 1;
/** Efeitos (T6): fumaça, poeira, clarão, chama, cascalho, brasa, rocha e raio. Índices de `FX` já somam a base. */
export const FX_BASE = BAR + 1;
const FX_ART = fxArt();
export const FX = { puff: FX_BASE + FX_ART.puff, dust: FX_BASE + FX_ART.dust, flash: FX_BASE + FX_ART.flash, flame: FX_BASE + FX_ART.flame, blaze: FX_BASE + FX_ART.blaze, debris: FX_BASE + FX_ART.debris, ember: FX_BASE + FX_ART.ember, rock: FX_BASE + FX_ART.rock, bolt: FX_BASE + FX_ART.bolt, haze: FX_BASE + FX_ART.haze, hazeDark: FX_BASE + FX_ART.hazeDark, glow: FX_BASE + FX_ART.glow, chip: FX_BASE + FX_ART.chip, light: FX_BASE + FX_ART.light, dustHaze: FX_BASE + FX_ART.dustHaze, sandHaze: FX_BASE + FX_ART.sandHaze, sandDark: FX_BASE + FX_ART.sandDark, stormHaze: FX_BASE + FX_ART.stormHaze, wave: FX_BASE + FX_ART.wave, spark: FX_BASE + FX_ART.spark } as const;
export const ATLAS_LEVELS = 3;
/** Crateras (ordem final, item 2): por tamanho 1 a 4, forma e parte (`craterArt`). */
export const CRATER_BASE = FX_BASE + FX_ART.list.length;
export function craterSprite(size: number, shape: number, part: number): number {
  return CRATER_BASE + ((Math.max(1, Math.min(4, size)) - 1) * CRATER_SHAPES + shape) * CRATER_PARTS + part;
}

/** Povos (M4): gente, cabanas, tendas, fogueira, estandartes, cerca e lenha, depois das crateras. */
export const PEOPLE_BASE = CRATER_BASE + 4 * CRATER_SHAPES * CRATER_PARTS;
const PEOPLE_ART = peopleArt();
export const PEOPLE = { person: PEOPLE_BASE + PEOPLE_ART.person, hut: PEOPLE_BASE + PEOPLE_ART.hut, tent: PEOPLE_BASE + PEOPLE_ART.tent, fire: PEOPLE_BASE + PEOPLE_ART.fire, banner: PEOPLE_BASE + PEOPLE_ART.banner, fence: PEOPLE_BASE + PEOPLE_ART.fence, fenceSide: PEOPLE_BASE + PEOPLE_ART.fenceSide, gate: PEOPLE_BASE + PEOPLE_ART.gate, logs: PEOPLE_BASE + PEOPLE_ART.logs } as const;

/** Guerra (M6): trincheiras e soldados, depois dos povos. */
export const WAR_BASE = PEOPLE_BASE + PEOPLE_ART.list.length;
const WAR_ART = warArt();
export const WAR = { trench: WAR_BASE + WAR_ART.trench, soldier: WAR_BASE + WAR_ART.soldier, muzzle: WAR_BASE + WAR_ART.muzzle, tank: WAR_BASE + WAR_ART.tank, plane: WAR_BASE + WAR_ART.plane } as const;

export function animalSprite(species: number, frame: number, baby: boolean): number {
  return ANIMAL_BASE + (species * FRAMES.length + frame) * 2 + (baby ? 1 : 0);
}

/** Mancha de sangue leve (E8), desenhada em código: vermelho escuro, sem pedaços. */
function stain(): Img {
  const img = new Img(7, 3);
  const px: [number, number, number, number, number][] = [[1, 0, 92, 22, 20], [2, 0, 110, 26, 22], [3, 0, 92, 22, 20], [0, 1, 80, 18, 16], [1, 1, 110, 26, 22], [2, 1, 128, 30, 26], [3, 1, 110, 26, 22], [4, 1, 92, 22, 20], [5, 1, 80, 18, 16], [2, 2, 80, 18, 16], [3, 2, 92, 22, 20], [4, 2, 80, 18, 16]];
  for (const [x, y, r, g, b] of px) img.set(x, y, [r, g, b]);
  img.ax = 3; img.ay = 1;
  return img;
}

function bar(): Img {
  const img = new Img(48, 1);
  for (let x = 0; x < 48; x++) img.set(x, 0, [255, 255, 255]);
  return img;
}

/** Nível seguinte: cor média dos pixels cheios de cada 2 × 2; cheio se pelo menos 2 dos 4 são. */
function half(src: Uint8Array, w: number, h: number): Uint8Array {
  const W = w >> 1, H = h >> 1, out = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0, soft = false;
    for (let k = 0; k < 4; k++) {
      const o = ((2 * y + (k >> 1)) * w + 2 * x + (k & 1)) * 4, al = src[o + 3] as number;
      if (al === 0) continue;
      if (al < 255) soft = true;
      r += (src[o] as number) * al; g += (src[o + 1] as number) * al; b += (src[o + 2] as number) * al; a += al; n++;
    }
    // Desenho cheio: cheio se pelo menos 2 dos 4 são. Fumaça (meio transparente): a transparência média.
    if (!a || (!soft && n < 2)) continue;
    const o = (y * W + x) * 4;
    out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = soft ? a / 4 : 255;
  }
  return out;
}

export function buildAtlas(): Atlas {
  const B = plantBank();
  const imgs: (Img | null)[] = [...B.art];
  B.shadow.forEach((s, i) => imgs.push(s ? shadowArt(s, i) : null));
  for (let s = 0; s < SPECIES_COUNT; s++) for (let f = 0; f < FRAMES.length; f++) for (const baby of [false, true]) imgs.push(hasLandArt(s) ? animalArt(s, FRAMES[f] as Frame, baby) : null);
  imgs.push(stain(), bar(), ...FX_ART.list);
  for (let z = 1; z <= 4; z++) for (let k = 0; k < CRATER_SHAPES; k++) for (let p = 0; p < CRATER_PARTS; p++) imgs.push(craterArt(z, k, p));
  imgs.push(...PEOPLE_ART.list);
  imgs.push(...WAR_ART.list);
  // Prateleiras, do mais alto para o mais baixo; tudo começa em múltiplo de 4 (os níveis menores caem certinho).
  const order = imgs.map((img, i) => ({ img, i })).filter((e) => e.img).sort((a, b) => (b.img as Img).h - (a.img as Img).h);
  const W = 1024, up = (v: number): number => Math.ceil(v / 4) * 4;
  const rects: AtlasRect[] = imgs.map(() => ({ x: 0, y: 0, w: 1, h: 1, ax: 0, ay: 0 }));
  let x = 0, y = 0, row = 0;
  for (const { img, i } of order) {
    const m = img as Img;
    if (x + m.w > W) { x = 0; y += up(row + 1); row = 0; }
    rects[i] = { x, y, w: m.w, h: m.h, ax: m.ax, ay: m.ay };
    x += up(m.w + 1); row = Math.max(row, m.h);
  }
  const H = 1 << Math.ceil(Math.log2(y + up(row + 1)));
  const data = new Uint8Array(W * H * 4);
  for (const { img, i } of order) {
    const m = img as Img, r = rects[i] as AtlasRect;
    for (let yy = 0; yy < m.h; yy++) data.set(m.d.subarray(yy * m.w * 4, (yy + 1) * m.w * 4), ((r.y + yy) * W + r.x) * 4);
  }
  const levels: Uint8Array[] = [data];
  for (let l = 1; l < ATLAS_LEVELS; l++) levels.push(half(levels[l - 1] as Uint8Array, W >> (l - 1), H >> (l - 1)));
  return { width: W, height: H, levels, rects };
}
