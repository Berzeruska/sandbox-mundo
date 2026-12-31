import { describe, expect, it } from 'vitest';
import { falloff, Sound } from '../../src/audio/sound';

// Som (M8): mais alto quanto mais perto do centro da tela e da câmera; sem contexto de áudio (antes do primeiro toque), nada quebra.
describe('som', () => {
  it('o volume cai com a distância do centro e é menor de longe', () => {
    expect(falloff(1, 1)).toBeCloseTo(1, 6);
    expect(falloff(Math.cos(0.1), 1)).toBeLessThan(falloff(1, 1));
    expect(falloff(Math.cos(0.5), 1)).toBe(0);
    expect(falloff(1, 0)).toBeLessThan(falloff(1, 1));
    expect(falloff(1, 0)).toBeGreaterThan(0);
  });

  it('antes do primeiro toque (sem áudio), tocar e atualizar não fazem nada nem quebram', () => {
    const s = new Sound();
    expect(() => { s.boom(1, 1); s.thunder(1); s.update({ near: 1, fire: 1, battle: 1, tanks: 1 }, 1000); s.setVolume(2); s.setEnabled(false); }).not.toThrow();
    expect(s.volume).toBe(1);
  });
});
