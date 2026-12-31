import { CRATER_ART } from '../data/visual';
import { hex, type Rgb } from './palette';
import { h3, Img } from './raster';
import { vnoise } from './fields';

/**
 * Cratera de impacto da vista de perto (ordem final, item 2): cada impacto é um objeto com centro, tamanho e forma próprios, pintado por
 * cima do chão do pedaço, como nos vídeos de guerra. Oval irregular de cantos quebrados (um polígono de 8 a 11 lados com raios sorteados),
 * borda contínua de ~3 pixels de arte, três anéis por dentro que escurecem até o centro, terra revirada em manchas e respingos em volta.
 * O desenho fica solto (como as plantas), de pé na tela. Na neve a borda é creme; no resto, barro claro. Com chuva, o fundo junta água escura. Crateras podem se sobrepor: a mais nova fica por cima.
 * Lógica pura (roda no ajudante; os testes conferem tamanho e anéis).
 */
export interface CraterMark {
  /** Centro em células finas da face (X, Z) e a face. */
  face: number; X: number; Z: number;
  /** Tamanho do meteoro (1 a 4). */
  size: number;
  seed: number;
  wet: boolean;
  snow: boolean;
}

/** Campos por marca no vetor que a simulação manda: célula, tamanho, semente, água, neve. */
export const MARK_FIELDS = 5;

const RINGS: readonly Rgb[] = CRATER_ART.rings.map(hex);
const TURNED: readonly Rgb[] = CRATER_ART.turned.map(hex);
const RIM_SNOW = hex(CRATER_ART.rimSnow), RIM = hex(CRATER_ART.rim), SPLAT = hex(CRATER_ART.splatter);
const WATER: readonly Rgb[] = CRATER_ART.water.map(hex);

/** Meia largura e meia altura da cratera (pixels de arte) para o tamanho do meteoro. */
export function craterHalf(size: number): [number, number] {
  const a = CRATER_ART.halfWidth[Math.max(0, Math.min(4, size))] as number;
  return [a, Math.round(a * CRATER_ART.aspect)];
}

/** Os raios do polígono (relativos a 1) sorteados pela semente: a borda sai em retas com cantos, como no vídeo. */
function polygon(seed: number): Float32Array {
  const n = 8 + Math.floor(h3(seed, 1, 3) * 4), r = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) r[i] = 0.82 + h3(seed, i, 7) * 0.26;
  r[n] = r[0] as number;
  return r;
}

/** Distância relativa ao contorno (1 = na borda) de um ponto (dx, dz) em pixels de arte, com o centro um pouco acima (o fundo do vídeo). */
function rho(poly: Float32Array, a: number, b: number, dx: number, dz: number, lift: number): number {
  const x = dx / a, z = (dz + lift * b) / b;
  const ang = Math.atan2(z, x), n = poly.length - 1;
  const f = ((ang / (2 * Math.PI)) + 1) % 1 * n, i = Math.floor(f), t = f - i;
  const R = (poly[i] as number) * (1 - t) + (poly[i + 1] as number) * t;
  return Math.hypot(x, z) / R;
}

/** Formas sorteadas por tamanho: cada marca usa uma delas (pela semente). */
export const CRATER_SHAPES = 4;
/** Desenhos por (tamanho, forma): a terra revirada em volta e o buraco em 4 jeitos (seco, com água, na neve seco, na neve com água). */
export const CRATER_PARTS = 5;

/**
 * Um desenho de cratera, de pé na tela (o chão do pedaço pode vir girado; o desenho solto não). `part` 0: terra revirada e respingos em volta
 * (o meio fica vazio); 1 a 4: o buraco, com `snow` e `wet` tirados de `part - 1` (bit 1 neve, bit 0 água). O pé do desenho é o centro.
 */
export function craterArt(size: number, shape: number, part: number): Img {
  const [a, b] = craterHalf(size), seed = 9001 + size * 131 + shape * 17, poly = polygon(seed);
  const reach = part === 0 ? 2.1 : 1.0, W = Math.ceil(2 * a * reach) + 2, H = Math.ceil(2 * b * reach) + 2;
  const img = new Img(W, H), cx = W / 2, cz = H / 2;
  const snow = part > 0 && ((part - 1) & 2) !== 0, wet = part > 0 && ((part - 1) & 1) !== 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - cx, dz = y + 0.5 - cz, r = rho(poly, a, b, dx, dz, 0);
    let c: Rgb | null = null;
    if (part === 0) {
      if (r < 0.96) continue;
      // Faixa contínua de terra revirada logo fora da borda, de largura que varia com o ângulo (manchas dos dois tons em blocos de 2 px);
      // depois, respingos soltos de tamanhos variados, cada vez mais raros.
      const out = (r - 1) * Math.min(a, b * 1.4), ang = Math.atan2(dz / b, dx / a) / (2 * Math.PI) + 0.5;
      const band = CRATER_ART.turnedBand[0] + CRATER_ART.turnedBand[1] * vnoise(ang * 9, 0.5, seed + 5);
      if (out < band) c = TURNED[vnoise((x >> 1) * 0.6, (y >> 1) * 0.6, seed + 13) < 0.5 ? 0 : 1] as Rgb;
      else {
        const far = (out - band) / Math.max(1, (reach - 1) * a - band);
        for (const g of [3, 2, 1]) {
          if (h3(Math.floor(x / g), Math.floor(y / g), seed + 17 + g) < (0.1 / g) * (1 - far) ** 2) { c = TURNED[g === 1 ? 1 : 0] as Rgb; break; }
        }
        if (!c && h3(x, y, seed + 19) < 0.012 * (1 - far)) c = SPLAT;
      }
    } else {
      if (r >= 1) continue;
      // Borda de ~3 pixels medida em pixels (não em fração), para não engrossar nas crateras grandes.
      const edge = (1 - r) * Math.min(a, b * 1.4);
      if (edge < CRATER_ART.rimWidth) c = snow ? RIM_SNOW : RIM;
      else {
        const k = rho(poly, a, b, dx, dz, CRATER_ART.centerLift) + (h3(x, y, seed + 23) - 0.5) * 0.06;
        if (wet && k < CRATER_ART.waterReach) c = WATER[h3(x >> 1, y, seed + 29) < 0.12 ? 1 : 0] as Rgb;
        else c = RINGS[k < 0.28 ? 2 : k < 0.62 ? 1 : 0] as Rgb;
      }
    }
    if (c) img.set(x, y, c);
  }
  img.ax = Math.floor(cx); img.ay = Math.floor(cz);
  return img;
}

/** Qual desenho do buraco serve para a marca. */
export function craterPart(m: Pick<CraterMark, 'snow' | 'wet'>): number { return 1 + (m.snow ? 2 : 0) + (m.wet ? 1 : 0); }

/** Uma planta em (X, Z) células finas cai dentro de alguma cratera (ou da borda revirada perto dela)? Ela some. */
export function inCrater(marks: readonly CraterMark[], art: number, X: number, Z: number): boolean {
  for (const m of marks) {
    const [a, b] = craterHalf(m.size);
    const dx = (X - m.X) * art, dz = (Z - m.Z) * art;
    if ((dx / a) ** 2 + (dz / b) ** 2 < 1.5) return true;
  }
  return false;
}
