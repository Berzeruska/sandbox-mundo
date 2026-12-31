/**
 * Estações e noite de perto (M8, `docs/M8-especificacao.md`; decidido pelos vídeos: o do tanque mostra a mesma ponte no outono, no
 * inverno com neve e de noite). Só a cor da tela muda (`grade` do `renderer.ts`); a simulação não muda com isto.
 *
 * - Estações pelo mês do jogo e pelo hemisfério: outono (set–nov no norte) com as copas laranja e marrons, inverno (dez–fev) com neve onde
 *   é frio. Perto do equador não há outono nem neve; a neve só de 38° para cima.
 * - Noite num ciclo de tempo real (`NIGHT.cycle` segundos): o dia do mundo passa rápido demais (12 passos por ano) para se ver.
 */
export const NIGHT = { cycle: 240, from: 0.6, to: 0.9, fade: 0.07, strength: 0.9 } as const;
const DEG = Math.PI / 180;

const smooth = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Quanto o mês `m` (0 = jan, com fração) está perto do mês `peak`, numa volta de 12 (1 no pico, 0 a `width` meses dele). */
function bump(m: number, peak: number, width: number): number {
  const d = Math.abs(((m - peak + 18) % 12 + 12) % 12 - 6);
  return smooth(width, 0, d);
}

/** [outono, inverno, noite] de 0 a 1 para o mês `month` (0–12, com fração), a latitude `lat` (radianos) e o tempo real `seconds`. */
export function seasonGrade(month: number, lat: number, seconds: number, on = true): [number, number, number] {
  if (!on) return [0, 0, 0];
  const m = lat >= 0 ? month : month + 6, a = Math.abs(lat);
  const autumn = bump(m, 9.5, 1.8) * smooth(20 * DEG, 35 * DEG, a);
  const winter = bump(m, 0.5, 1.8) * smooth(38 * DEG, 50 * DEG, a);
  const p = ((seconds / NIGHT.cycle) % 1 + 1) % 1;
  const night = (smooth(NIGHT.from - NIGHT.fade, NIGHT.from, p) - smooth(NIGHT.to, NIGHT.to + NIGHT.fade, p)) * NIGHT.strength;
  return [autumn, winter, Math.max(0, night)];
}
