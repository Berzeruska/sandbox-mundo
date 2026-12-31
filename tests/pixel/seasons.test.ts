import { describe, expect, it } from 'vitest';
import { NIGHT, seasonGrade } from '../../src/pixel/seasons';

// Estações e noite (M8): o critério vem do desenho (outono em set–nov no norte e mar–mai no sul, neve no inverno só longe do equador,
// nada nos trópicos; noite numa parte do ciclo de tempo real; desligado não muda nada).
const DEG = Math.PI / 180, noon = 0;
describe('estações e noite', () => {
  it('outono no norte em outubro e no sul em abril; nenhum no equador', () => {
    expect(seasonGrade(9.5, 50 * DEG, noon)[0]).toBeCloseTo(1, 5);
    expect(seasonGrade(3.5, -50 * DEG, noon)[0]).toBeCloseTo(1, 5);
    expect(seasonGrade(3.5, 50 * DEG, noon)[0]).toBe(0);
    expect(seasonGrade(9.5, 5 * DEG, noon)[0]).toBe(0);
  });

  it('neve no inverno só longe do equador, e nunca no verão', () => {
    expect(seasonGrade(0.5, 55 * DEG, noon)[1]).toBeCloseTo(1, 5);
    expect(seasonGrade(0.5, 30 * DEG, noon)[1]).toBe(0);
    expect(seasonGrade(6.5, 55 * DEG, noon)[1]).toBe(0);
    expect(seasonGrade(6.5, -55 * DEG, noon)[1]).toBeCloseTo(1, 5);
  });

  it('a noite vem numa parte do ciclo e passa; desligado, tudo zero', () => {
    const mid = ((NIGHT.from + NIGHT.to) / 2) * NIGHT.cycle;
    expect(seasonGrade(6, 0, mid)[2]).toBeCloseTo(NIGHT.strength, 5);
    expect(seasonGrade(6, 0, 0.2 * NIGHT.cycle)[2]).toBe(0);
    expect(seasonGrade(6, 0, mid + NIGHT.cycle)[2]).toBeCloseTo(NIGHT.strength, 5);
    expect(seasonGrade(9.5, 50 * DEG, mid, false)).toEqual([0, 0, 0]);
  });
});
