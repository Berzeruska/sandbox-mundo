import { describe, expect, it } from 'vitest';
import { People } from '../../src/sim/t200k/people';
import { Battle } from '../../src/sim/t200k/battle';

describe('teste das 200 mil (protótipo)', () => {
  it('mesma semente, mesmas pessoas; a população fica perto do teto', () => {
    const run = () => { const p = new People(5000, 7); for (let m = 0; m < 12 * 30; m++) p.stepMonth(m % 12); return p; };
    const a = run(), b = run();
    expect(a.digest()).toBe(b.digest());
    expect(a.count).toBeLessThanOrEqual(5000);
    expect(a.count).toBeGreaterThan(4000);
    expect(a.births).toBeGreaterThan(0);
  });
  it('batalha: mesma semente, mesmo resultado, em fatias ou de uma vez; termina', () => {
    const whole = new Battle(1000, 3);
    while (!whole.done) whole.step();
    const sliced = new Battle(1000, 3);
    while (!sliced.done) for (let k = 0; k < 7 && !sliced.done; k++) sliced.step();
    expect(sliced.result()).toBe(whole.result());
    expect(whole.winner).toBeGreaterThanOrEqual(0);
  });
});
