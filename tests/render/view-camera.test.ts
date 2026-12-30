import { describe, expect, it } from 'vitest';
import { latLonToPoint } from '../../src/world/cubesphere';
import { MAX_ART_SCALE, NEAR_SCALE, ViewCamera } from '../../src/render/view-camera';

const make = (lat = 0.4, lon = 1.1) => {
  const c = new ViewCamera();
  c.setViewport(1920, 1080);
  c.setCellAngle(Math.PI / 2 / 256);
  c.lookAt(latLonToPoint(lat, lon));
  return c;
};

describe('câmera da vista de perto (pixel 2D)', () => {
  it('chega no tamanho pedido de pixel de arte e vai até 8 pixels de tela por pixel de arte', () => {
    const c = make();
    c.setArtScale(4);
    expect(c.artScale()).toBeCloseTo(4, 3);
    c.setArtScale(100);
    expect(c.artScale()).toBeLessThanOrEqual(MAX_ART_SCALE + 1e-6);
    expect(c.artScale()).toBeGreaterThan(MAX_ART_SCALE * 0.97);
  });

  it('de perto não há giro: a grade do mapa fica alinhada com a tela, de 90° em 90°', () => {
    for (const [lat, lon] of [[0.4, 1.1], [-0.9, 2.5], [1.2, -0.3], [0.05, 0.78]] as const) {
      const c = make(lat, lon);
      c.setArtScale(2);
      const F = c.frame();
      expect(Math.min(Math.abs(F.ax), Math.abs(F.ay))).toBeLessThan(1e-9);
      expect(Math.hypot(F.ax, F.ay)).toBeCloseTo(2 * 16, 6);
    }
  });

  it('tela → mapa → tela volta ao mesmo pixel', () => {
    const c = make();
    c.setArtScale(1.5);
    for (const [x, y] of [[0, 0], [1919, 1079], [300, 800]] as const) {
      const p = c.screenToFlat(x, y), s = c.flatToScreen(p.X, p.Z);
      expect(s.x).toBeCloseTo(x, 6);
      expect(s.y).toBeCloseTo(y, 6);
    }
  });

  it('arrastar de perto leva o ponto do dedo junto e não muda o zoom', () => {
    const c = make();
    c.setArtScale(3);
    const a = c.screenToFlat(900, 500);
    c.drag(900, 500, 700, 450);
    const b = c.flatToScreen(a.X, a.Z);
    expect(b.x).toBeCloseTo(700, 1);
    expect(b.y).toBeCloseTo(450, 1);
    expect(c.artScale()).toBeCloseTo(3, 2);
  });

  it('o zoom de perto deixa parado o ponto sob o cursor', () => {
    const c = make();
    c.setArtScale(1);
    const a = c.screenToFlat(1500, 300);
    c.zoomAt(1500, 300, 2);
    const b = c.flatToScreen(a.X, a.Z);
    expect(c.artScale()).toBeCloseTo(2, 2);
    expect(b.x).toBeCloseTo(1500, 0);
    expect(b.y).toBeCloseTo(300, 0);
  });

  it('a passagem é contínua: abaixo do limite de perto o mapa já está sobre a esfera', () => {
    const c = make();
    c.setArtScale(NEAR_SCALE * 0.9);
    expect(c.frame().t).toBe(1);
    c.setArtScale(0.6);
    expect(c.frame().t).toBe(0);
    c.setArtScale(0.35);
    const t = c.frame().t;
    expect(t).toBeGreaterThan(0);
    expect(t).toBeLessThan(1);
    // O ponto do centro é o mesmo no mapa plano e na esfera.
    const F = c.frame(), p = c.chartToScreen(F.X0, F.Z0);
    expect(p.x).toBeCloseTo(960, 3);
    expect(p.y).toBeCloseTo(540, 3);
  });

  it('o mapa plano não espelha a esfera (mesmo lado em volta do centro)', () => {
    const c = make();
    c.setArtScale(0.6);
    const F = c.frame();
    const flat = c.flatToScreen(F.X0 + 3, F.Z0 + 5);
    const sph = c.worldToScreen(c.chartPoint(F.X0 + 3, F.Z0 + 5));
    // Com t = 0, worldToScreen já usa o mapa plano: compara com a projeção da esfera da câmera do globo.
    expect(Math.hypot(flat.x - sph.x, flat.y - sph.y)).toBeLessThan(1);
  });
});
