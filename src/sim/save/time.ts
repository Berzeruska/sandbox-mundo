import { TICKS_PER_YEAR } from '../../core/time';
import { SECONDS_PER_MONTH } from './format';

/**
 * Tempo do retrato (bloco 0.5): o passo do mundo é 1 mês; o que o relógio já juntou para o próximo passo (a fração do
 * passo, 0 a 1) vira o segundo dentro do mês mais a fração do segundo. Ida e volta exatas para frações da forma k/2.592.000.
 */
export interface MonthTime {
  year: number;
  month: number;
  second: number;
  fraction: number;
}

export function monthTime(tick: number, tickFraction: number): MonthTime {
  if (!(tickFraction >= 0 && tickFraction < 1)) throw new Error(`fração do passo inválida: ${tickFraction}`);
  const s = tickFraction * SECONDS_PER_MONTH;
  const second = Math.min(SECONDS_PER_MONTH - 1, Math.floor(s));
  return { year: Math.floor(tick / TICKS_PER_YEAR), month: tick % TICKS_PER_YEAR, second, fraction: s - second };
}

/** O passo e a fração do passo de volta. */
export function tickOf(t: MonthTime): { tick: number; tickFraction: number } {
  return { tick: t.year * TICKS_PER_YEAR + t.month, tickFraction: (t.second + t.fraction) / SECONDS_PER_MONTH };
}
