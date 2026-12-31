import { describe, expect, it } from 'vitest';
import { ECO_AFTER_MS, ECO_FPS, ecoSkip } from '../../src/render/eco';

// Modo econômico (M8): com algo mexendo, todo quadro sai; parado por mais de ECO_AFTER_MS, sai um a cada 1000/ECO_FPS ms.
describe('modo econômico', () => {
  it('mexendo, nunca pula; parado, desenha só ECO_FPS quadros por segundo', () => {
    expect(ecoSkip(1000, 900, 990)).toBe(false);
    const t0 = 10_000, active = t0 - ECO_AFTER_MS - 1;
    let drawn = t0, frames = 0;
    for (let t = t0; t < t0 + 1000; t += 1000 / 60) if (!ecoSkip(t, active, drawn)) { drawn = t; frames++; }
    expect(frames).toBeLessThanOrEqual(ECO_FPS + 1);
    expect(frames).toBeGreaterThanOrEqual(ECO_FPS - 2);
  });
});
