/**
 * Modo econômico (M8, ajuste fino pedido em 2026-11-05: o notebook faz barulho com o jogo aberto). Pausado e sem nada mexendo por
 * `ECO_AFTER_MS`, a vista de perto desenha só `ECO_FPS` quadros por segundo; o globo parado já não redesenha.
 */
export const ECO_AFTER_MS = 3000, ECO_FPS = 12;

/** Pular este quadro? `activeAt`: a última vez que algo mexeu (toque, câmera, tempo andando); `drawnAt`: o último quadro desenhado. */
export function ecoSkip(now: number, activeAt: number, drawnAt: number): boolean {
  return now - activeAt > ECO_AFTER_MS && now - drawnAt < 1000 / ECO_FPS;
}
