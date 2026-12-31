import { describe, expect, it } from 'vitest';
import { buildAtlas, FX } from '../../src/pixel/atlas';
import { fxArt } from '../../src/pixel/fx-art';
import { PixelFx } from '../../src/pixel/fx';
import { SPRITE_FLOATS } from '../../src/pixel/renderer';
import type { ViewCamera } from '../../src/render/view-camera';
import { DisasterKind, type DisasterEvent } from '../../src/world/disasters/types';

/** Câmera falsa: mapa plano 1:1, 4 pixels de tela por pixel de arte, tudo no meio da tela. */
const cam = {
  width: 1920, height: 1080,
  frame: () => ({ s: 4, ax: 1, ay: 0, bx: 0, by: 1 }),
  chartToScreen: (x: number, z: number, out = { x: 0, y: 0 }) => { out.x = 960 + x; out.y = 540 + z; return out; },
  worldToScreen: () => ({ x: 960, y: 540, visible: true }),
} as unknown as ViewCamera;
const calm = [1, 0, 0] as const;
const ev = (kind: DisasterKind, id = 1): DisasterEvent => ({ id, kind, tick: 0, point: [0, 0, 1], magnitude: 1, notable: false, manual: true }) as DisasterEvent;

describe('efeitos da vista de perto (T6)', () => {
  const rects = buildAtlas().rects;

  it('os desenhos de efeito existem e têm pé dentro do desenho', () => {
    const art = fxArt();
    expect(art.list.length).toBeGreaterThan(10);
    for (const img of art.list) {
      expect(img.w * img.h).toBeGreaterThan(0);
      expect(img.ax).toBeGreaterThanOrEqual(0); expect(img.ax).toBeLessThan(img.w);
      expect(img.ay).toBeGreaterThanOrEqual(0); expect(img.ay).toBeLessThan(img.h);
      let filled = 0;
      for (let k = 3; k < img.d.length; k += 4) if ((img.d[k] as number) > 127) filled++;
      expect(filled).toBeGreaterThan(0);
    }
    expect(rects[FX.bolt + 1]).toBeDefined();
  });

  it('o impacto começa pelo clarão; a fumaça é só difusa (meio transparente, nunca bola opaca), demora a sumir e acaba', () => {
    const fx = new PixelFx(rects);
    fx.update(0, false, cam, calm);
    fx.add(ev(DisasterKind.Meteor, 7));
    fx.land(7);
    fx.update(0.05, false, cam, calm);
    const keyOf = (k: number): number => (rects[k] as { x: number }).x * 100000 + (rects[k] as { y: number }).y;
    const flashes = new Set([0, 1, 2, 3].map((k) => keyOf(FX.flash + k)));
    const at = (L: { data: Float32Array }, i: number): number => (L.data[i * SPRITE_FLOATS + 2] as number) * 100000 + (L.data[i * SPRITE_FLOATS + 3] as number);
    // O clarão vai na camada de cima (meio transparente ao sumir), por último.
    expect(Array.from({ length: fx.haze.count }, (_, i) => flashes.has(at(fx.haze, i))).some(Boolean)).toBe(true);
    const puffs = new Set(Array.from({ length: 6 }, (_, k) => keyOf(FX.puff + k)));
    const opaquePuff = (): boolean => Array.from({ length: fx.sprites.count }, (_, i) => puffs.has(at(fx.sprites, i))).some(Boolean);
    const greys = new Set(Array.from({ length: 6 }, (_, k) => [keyOf(FX.haze + k), keyOf(FX.hazeDark + k)]).flat());
    const grey = (): number => Array.from({ length: fx.haze.count }, (_, i) => greys.has(at(fx.haze, i))).filter(Boolean).length;
    // No primeiro instante só há fogo (clarão e bola laranja), ainda sem fumaça cinza.
    expect(grey()).toBe(0);
    fx.update(3, false, cam, calm);
    expect(opaquePuff()).toBe(false);
    expect(grey()).toBeGreaterThan(20);
    // Torrões de terra no começo, e já caídos depois.
    const chips = new Set([0, 1, 2, 3].map((k) => keyOf(FX.chip + k)));
    fx.update(3.4, false, cam, calm);
    const fresh = new PixelFx(rects);
    fresh.update(0, false, cam, calm); fresh.add(ev(DisasterKind.Meteor, 8)); fresh.land(8); fresh.update(0.6, false, cam, calm);
    expect(Array.from({ length: fresh.sprites.count }, (_, i) => chips.has(at(fresh.sprites, i))).some(Boolean)).toBe(true);
    fx.update(12, false, cam, calm);
    expect(fx.haze.count).toBeGreaterThan(0);
    fx.update(60, false, cam, calm);
    expect(fx.sprites.count + fx.haze.count).toBe(0);
    expect(fx.active).toBe(false);
  });

  it('pausar congela: o mesmo quadro sai igual, e o efeito não acaba com o jogo parado', () => {
    const fx = new PixelFx(rects);
    fx.update(0, false, cam, calm);
    fx.add(ev(DisasterKind.Volcano));
    fx.update(2, false, cam, calm);
    const a = fx.sprites.data.slice(0, fx.sprites.count * SPRITE_FLOATS);
    fx.update(60, true, cam, calm);
    const b = fx.sprites.data.slice(0, fx.sprites.count * SPRITE_FLOATS);
    expect(Array.from(b)).toEqual(Array.from(a));
  });

  it('chama nas células que queimam, e some quando o pedaço sai', () => {
    const fx = new PixelFx(rects);
    // Duas chamas de chão (x, z, altura, tamanho).
    fx.setFlames(5, new Float32Array([1, 1, 0, 0, 2, 3, 0, 0]), [0, 0, 1, 0]);
    fx.update(0, false, cam, calm);
    expect(fx.sprites.count).toBeGreaterThanOrEqual(2);
    fx.removeChunk(5);
    fx.update(0.1, false, cam, calm);
    expect(fx.sprites.count).toBe(0);
  });
});
