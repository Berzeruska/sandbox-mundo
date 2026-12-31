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

/** Duna: altura 0 a 1 num ponto do deserto. Perfil de vento (sobe devagar, cai de repente), cristas tortas e ligadas, de tamanhos variados. */
export function dune(X: number, Z: number, face: number): number {
  const f = face * 13, cover = vnoise(X * 0.012, Z * 0.012, 931 + f) * 0.5 + 0.5;
  const field = smooth(1 - RELIEF.duneCover - 0.1, 1 - RELIEF.duneCover + 0.15, cover);
  if (field <= 0) return 0;
  const size = 0.55 + 0.9 * (vnoise(X * 0.025, Z * 0.025, 937 + f) * 0.5 + 0.5);
  const p = (X * 0.85 + Z * 0.35 + vnoise(X * 0.02, Z * 0.02, 941 + f) * 14 + vnoise(X * 0.07, Z * 0.07, 943 + f) * 3) / (RELIEF.duneWave * size);
  const s = p - Math.floor(p);
  const prof = s < 0.72 ? s / 0.72 : (1 - s) / 0.28;
  // Ao longo da crista a altura varia: a duna se quebra em lombas ligadas, não em faixas iguais.
  const along = clamp01(0.5 + 0.75 * vnoise(X * 0.05 - Z * 0.09, Z * 0.05 + X * 0.04, 947 + f));
  return prof * field * along * size;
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
