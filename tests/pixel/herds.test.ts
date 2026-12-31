import { describe, expect, it } from 'vitest';
import { shockOutcome, shownCount } from '../../src/pixel/herds';
import { SPECIES_IDS } from '../../src/world/species';

describe('indivíduos pelos números (E5)', () => {
  it('o pedaço mostra a população do bloco: sem ninguém, ninguém; a fração vira um a mais em parte dos blocos; há teto', () => {
    expect(shownCount(0, 7, 3, false)).toBe(0);
    expect(shownCount(5, 7, 3, false)).toBe(5);
    let extra = 0;
    for (let b = 0; b < 400; b++) { const n = shownCount(2.5, b, 3, false); expect(n === 2 || n === 3).toBe(true); if (n === 3) extra++; }
    expect(extra).toBeGreaterThan(120);
    expect(extra).toBeLessThan(280);
    expect(shownCount(900, 1, 3, false)).toBeLessThanOrEqual(18);
    // Um desenho de cardume já são vários peixes.
    expect(shownCount(27, 2, SPECIES_IDS.indexOf('cardume'), true)).toBeLessThanOrEqual(4);
  });

  it('o impacto mata os bichos de perto e espanta os de volta; longe, nada; impacto maior alcança mais longe (item 4)', () => {
    expect(shockOutcome(1, 1)).toBe('die');
    expect(shockOutcome(10, 1)).toBe('flee');
    expect(shockOutcome(40, 1)).toBeNull();
    expect(shockOutcome(10, 3)).toBe('die');
    expect(shockOutcome(40, 3)).toBe('flee');
  });
});
