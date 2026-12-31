// Relevo pintado na vista de perto (ordem final, item 8): uma serra ligada e campos de dunas, como sombra de pixel sobre o chão.
// Funções puras do lugar (células finas da face) e da altura da célula; nada de estado. Números em `RELIEF` (`src/data/visual.ts`).
import { RELIEF } from '../data/visual';
import { vnoise } from './fields';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number): number => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * Altura da serra (0 a ~1,75) num ponto. Ruído de crista (1 − |ruído|): as cristas formam linhas ligadas que se ramificam, em vez de
 * cones soltos. A maior escala segue torta por um ruído largo, para a serra não sair em grade.
 */
export function ridge(X: number, Z: number, face: number): number {
  const W = RELIEF.ridgeWaves, K = RELIEF.ridgeWeights, f = face * 17;
  const wx = X + vnoise(X * 0.02, Z * 0.02, 901 + f) * 9, wz = Z + vnoise(X * 0.02, Z * 0.02, 903 + f) * 9;
  let e = 0;
  for (let o = 0; o < W.length; o++) {
    const r = 1 - Math.abs(vnoise(wx / (W[o] as number), wz / (W[o] as number), 911 + o * 7 + f));
    e += r * r * (K[o] as number) * (o === 0 ? 1 : 0.5 + 0.5 * e);
  }
  return e;
}

/** Quanto do lugar é serra (0 a 1), pela altura da célula em metros. */
export function ridgeWeight(heightM: number): number { return smooth(RELIEF.ridgeFrom, RELIEF.ridgeFull, heightM); }

/**
 * Tom da duna num pixel (−2 a 1): crista clara e fina, sombra funda logo atrás dela (sotavento) e mais rala em seguida; a encosta de
 * vento fica no tom da areia. Duas famílias de onda fixa (1× e 1,8×), tortas e ligadas, que se quebram em lombas de tamanhos variados.
 */
export function duneTone(X: number, Z: number, face: number, dither: number): number {
  const F = DF;
  duneFields(X, Z, face, F, 0);
  return duneToneFrom(X, Z, F[0] as number, F[1] as number, F[2] as number, dither);
}
const DF = new Float32Array(3);

/** Duna: altura 0 a 1 num ponto (perfil de vento: sobe devagar, cai de repente). Para quem precisar da forma, não do tom. */
export function dune(X: number, Z: number, face: number): number {
  const f = face * 13, cover = vnoise(X * 0.012, Z * 0.012, 931 + f) * 0.5 + 0.5;
  const field = smooth(1 - RELIEF.duneCover - 0.1, 1 - RELIEF.duneCover + 0.15, cover);
  if (field <= 0) return 0;
  const warp = vnoise(X * 0.02, Z * 0.02, 941 + f) * 8 + vnoise(X * 0.07, Z * 0.07, 943 + f) * 2;
  const p = (X * 0.85 + Z * 0.35 + warp) / RELIEF.duneWave, s = p - Math.floor(p);
  return (s < 0.72 ? s / 0.72 : (1 - s) / 0.28) * field;
}

/**
 * As partes lisas da duna num ponto (para a grade da treliça): distorção da fase e altura da lomba das duas famílias (grande e pequena).
 * As pequenas enchem o campo; as grandes passam por cima delas em faixas, e as duas se ligam (as cristas compartilham a distorção).
 */
export function duneFields(X: number, Z: number, face: number, out: Float32Array, o: number): void {
  const f = face * 13, cover = vnoise(X * 0.012, Z * 0.012, 931 + f) * 0.5 + 0.5;
  const field = smooth(1 - RELIEF.duneCover - 0.1, 1 - RELIEF.duneCover + 0.15, cover);
  out[o] = vnoise(X * 0.018, Z * 0.018, 941 + f) * 12 + vnoise(X * 0.06, Z * 0.06, 943 + f) * 2.5;
  out[o + 1] = field <= 0 ? 0 : field * smooth(-0.1, 0.35, vnoise(X * 0.02, Z * 0.02, 937 + f)) * clamp01(0.4 + 0.9 * vnoise(X * 0.05 - Z * 0.07, Z * 0.05 + X * 0.04, 950 + f));
  out[o + 2] = field <= 0 ? 0 : field * clamp01(0.75 + 0.6 * vnoise(X * 0.035 - Z * 0.06, Z * 0.035 + X * 0.03, 947 + f));
}

function tone(s: number, along: number, dither: number): number {
  const lee = 0.08 + 0.16 * along;
  if (s > 0.68 && s <= 0.72) return 1;
  if (s > 0.72 && s < 0.72 + lee * 0.45) return -2;
  if (s >= 0.72 + lee * 0.45 && s < 0.72 + lee + (dither - 0.5) * 0.03) return -1;
  return 0;
}

/** Tom da duna a partir das partes lisas (interpoladas) e do ponto: a fase fina é por pixel, e a crista sai nítida. A grande cobre a pequena. */
export function duneToneFrom(X: number, Z: number, warp: number, bigAlong: number, smallAlong: number, dither: number): number {
  const base = X * 0.85 + Z * 0.35 + warp;
  // A família grande corre noutra direção (a cristas se cruzam e formam rede, como no campo de dunas de verdade).
  if (bigAlong > 0.2 + dither * 0.08) {
    const p = (X * 0.45 - Z * 0.8 + warp * 1.3) / (RELIEF.duneWave * 1.9) + 0.37, s = p - Math.floor(p), t = tone(s, bigAlong, dither);
    if (t !== 0 || s > 0.45) return t;
  }
  if (smallAlong >= 0.06 + dither * 0.06) {
    const p = base / RELIEF.duneWave, s = p - Math.floor(p), t = tone(s, smallAlong * 0.8, dither);
    if (t !== 0) return t;
    // Luz na parte alta da face de vento das dunas pequenas (volume).
    if (s > 0.5 && s <= 0.68 && smallAlong > 0.5 && dither > 0.35) return 1;
  }
  // Ondulação miúda entre as dunas (marcas de vento): só uma linha de sombra rala, para o chão não ficar liso.
  const pr = (X * 0.8 + Z * 0.5 + warp * 0.6) / (RELIEF.duneWave * 0.32), sr = pr - Math.floor(pr);
  return sr > 0.82 && sr < 0.9 && dither > 0.3 ? -1 : 0;
}

/** Tom pela inclinação já medida (gx, gz: subida por célula fina em x e z). */
export function shadeFromGrad(gx: number, gz: number, gain: number, dither: number): number {
  const lit = ((gx + gz) / 2) * gain + (dither - 0.5) * 0.08;
  return lit > 0.09 ? 1 : lit < -0.2 ? -2 : lit < -0.06 ? -1 : 0;
}

/**
 * Tom do relevo num pixel: −2 (sombra funda), −1 (sombra), 0 (sem mudança), 1 (encosta na luz). `e(X, Z)` é a altura; a luz vem do noroeste.
 * O limiar sorteia por bloco de 2 px (`dither` de 0 a 1), e a fronteira entre tons sai pontilhada, como no resto do chão.
 */
export function shadeStep(e: (x: number, z: number) => number, X: number, Z: number, gain: number, dither: number): number {
  const d = 0.35;
  const gx = e(X + d, Z) - e(X - d, Z), gz = e(X, Z + d) - e(X, Z - d);
  // A encosta que sobe para o sudeste olha para o noroeste, de onde vem a luz.
  const lit = ((gx + gz) / (2 * d)) * gain + (dither - 0.5) * 0.08;
  return lit > 0.09 ? 1 : lit < -0.2 ? -2 : lit < -0.06 ? -1 : 0;
}
