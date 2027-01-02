import { describe, expect, it } from 'vitest';
import { advanceBattle, Battle, battleSlice, MAX_STEPS } from '../../src/sim/battle';

// Bloco 0.4 da fatia; teste 3.7 das 200 mil (`docs/testes/200mil-criterios.md` no branch teste-200mil), trazido para cá.
const run = (slice: number): Battle => {
  const b = new Battle(1000, 3);
  let calls = 0;
  while (!b.done && calls++ < MAX_STEPS * 2) advanceBattle(b, slice);
  return b;
};

describe('batalha com relógio à parte (0.4)', () => {
  it('de perto, de longe em 1× e no máximo interno dão o mesmo resultado', () => {
    const near = run(battleSlice('near'));
    const far = run(battleSlice('far'));
    const max = run(battleSlice('far', true));
    expect(far.result()).toBe(near.result());
    expect(max.result()).toBe(near.result());
  });

  it('fatias irregulares também dão o mesmo resultado (o relógio só muda quando a batalha avança)', () => {
    const whole = run(MAX_STEPS);
    const b = new Battle(1000, 3);
    const pattern = [1, 7, 30, 2, 120, 5];
    for (let k = 0; !b.done; k++) advanceBattle(b, pattern[k % pattern.length]!);
    expect(b.result()).toBe(whole.result());
  });

  it('mesma semente, mesmo resultado; termina com vencedor; outra semente muda', () => {
    const a = run(MAX_STEPS), b = run(MAX_STEPS);
    expect(a.result()).toBe(b.result());
    expect(a.winner).toBeGreaterThanOrEqual(0);
    expect(a.steps).toBeLessThan(MAX_STEPS);
    const c = new Battle(1000, 4);
    advanceBattle(c, MAX_STEPS);
    expect(c.result()).not.toBe(a.result());
  });

  it('advanceBattle para quando a batalha acaba e conta os passos rodados', () => {
    const b = new Battle(1000, 3);
    const ran = advanceBattle(b, MAX_STEPS + 50);
    expect(ran).toBe(b.steps);
    expect(advanceBattle(b, 10)).toBe(0);
  });
});
