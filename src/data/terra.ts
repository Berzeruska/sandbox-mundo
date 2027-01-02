/**
 * Números da Terra real (`docs/mecanicas/terra-real.md`, seção 4). [proposta] do mecanicista, em teste no branch `teste-terra`.
 */

/** Idade da Pangeia: o progresso `p = 0` corresponde a 200 milhões de anos atrás. */
export const TERRA_SPAN_MA = 200;

/** Parte final do caminho com freio (10%): a velocidade cai como √(resto / 0,1) e chega a 0 num passo finito. */
export const TERRA_BRAKE = 0.1;

/** Crosta continental: altura de hoje acima de −1.000 m (inclui a plataforma). */
export const TERRA_CONTINENT_MIN = -1000;

/** Curva de profundidade do fundo do mar em Ma: f(t) = −2.500 − 2.500·√(min(1, t / 80)). */
export const TERRA_RIDGE_DEPTH = -2500;
export const TERRA_ABYSSAL_EXTRA = 2500;
export const TERRA_AGE_FULL_MA = 80;

/** Célula descoberta com crosta de duas placas a até 3 células vira fenda (dorsal); senão, oceano antigo. */
export const TERRA_RIFT_RADIUS = 3;
export const TERRA_OLD_OCEAN = TERRA_RIDGE_DEPTH - TERRA_ABYSSAL_EXTRA;

/** Crédito exigido pela licença CC BY 4.0 dos dados. */
export const TERRA_CREDIT =
  'Relevo: Scotese & Wright (2018), PALEOMAP PaleoDEMs, CC BY 4.0; placas: Scotese (2016), PALEOMAP';
