// Jazidas na superfície, de perto (ordem final, item 8: "jazidas são a melhor base" da folha; aqui elas vão para o chão do jogo).
// Cada célula com jazida visível ganha um grupo de pedras da cor do minério (veio, pintas, bloco ou crosta, pelo tipo), com
// sombra e luz do noroeste; o petróleo já descoberto vira uma poça preta com brilho furta-cor e o chão manchado em volta.
// Pintado direto no chão do pedaço (pixel a pixel), na escala do nível de detalhe.
import { depositSize, depositType, isHiddenOil, Resource, RESOURCE_INFO } from '../world/resources';
import { vnoise } from './fields';
import { h3 } from './raster';

type Kind = 'vein' | 'spots' | 'block' | 'crust';
const KIND: Partial<Record<number, Kind>> = {
  [Resource.Iron]: 'crust', [Resource.Bauxite]: 'block', [Resource.Coal]: 'block', [Resource.Salt]: 'block', [Resource.Sulfur]: 'crust',
  [Resource.Nitrates]: 'crust', [Resource.Potash]: 'block', [Resource.Gold]: 'spots', [Resource.Silver]: 'spots', [Resource.RareEarths]: 'spots',
  [Resource.Lithium]: 'vein', [Resource.Uranium]: 'vein', [Resource.Limestone]: 'block',
};
const ROCK = [[92, 86, 77], [115, 108, 97], [138, 130, 117], [160, 152, 136]] as const;

/**
 * Pinta a jazida `code` com centro em (cx, cz) pixels de arte do pedaço. `set(x, y, r, g, b)` recebe pixels de arte (o chamador
 * divide pelo tamanho do texel); `get` devolve a cor que já está lá (para a sombra e a mancha).
 */
export function paintDeposit(code: number, cx: number, cz: number, seed: number, set: (x: number, y: number, r: number, g: number, b: number) => void, get: (x: number, y: number) => [number, number, number] | null): void {
  const type = depositType(code);
  if (type === Resource.None || isHiddenOil(code)) return;
  const info = RESOURCE_INFO[type];
  if (!info) return;
  const size = depositSize(code) + 1;
  if (type === Resource.Oil) { oilPool(cx, cz, size, seed, set, get); return; }
  const ore = info.color, kind = KIND[type] ?? 'vein';
  const dark = ore.map((v) => Math.round(v * 0.62)) as unknown as [number, number, number], lite = ore.map((v) => Math.round(v + (255 - v) * 0.35)) as unknown as [number, number, number];
  for (let k = 0; k < 2 + size; k++) {
    const x0 = cx + (h3(seed, k, 1) - 0.5) * 34, y0 = cz + (h3(seed, k, 2) - 0.5) * 22, rx = 3 + h3(seed, k, 3) * 3.5 + size * 0.6, ry = rx * 0.7;
    // Sombra no chão, para baixo e para a direita.
    for (let y = -Math.ceil(ry) - 1; y <= Math.ceil(ry) + 3; y++) for (let x = -Math.ceil(rx) - 1; x <= Math.ceil(rx) + 3; x++) {
      const nx = (x - 2) / rx, ny = (y - 2) / (ry * 0.6);
      if (nx * nx + ny * ny > 1) continue;
      const c = get(Math.round(x0 + x), Math.round(y0 + y));
      if (c) set(Math.round(x0 + x), Math.round(y0 + y), c[0] * 0.7, c[1] * 0.7, c[2] * 0.7);
    }
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
      const nx = x / rx, ny = y / ry, q = Math.hypot(nx, ny) + vnoise(x * 0.4 + seed, y * 0.4 + k, 61) * 0.25;
      if (q > 1) continue;
      const l = -0.6 * nx - 0.8 * ny, px = Math.round(x0 + x), py = Math.round(y0 + y);
      let c: readonly number[] = ROCK[l > 0.35 ? 3 : l > -0.1 ? 2 : l > -0.5 ? 1 : 0] as readonly number[];
      const v = kind === 'block' ? true : kind === 'crust' ? ny < -0.1 : kind === 'vein' ? Math.abs(Math.sin(px * 0.9 + py * 1.7 + seed)) < 0.22 : h3(px, py, seed) < 0.2;
      if (v) c = l > 0.3 ? lite : l < -0.4 ? dark : ore;
      set(px, py, c[0] as number, c[1] as number, c[2] as number);
    }
  }
}

function oilPool(cx: number, cz: number, size: number, seed: number, set: (x: number, y: number, r: number, g: number, b: number) => void, get: (x: number, y: number) => [number, number, number] | null): void {
  const R = 12 + size * 5;
  for (let y = -R; y <= R; y++) for (let x = -Math.round(R * 1.6); x <= Math.round(R * 1.6); x++) {
    const nx = x / (R * 1.6), ny = y / R, q = Math.hypot(nx, ny) + vnoise(x * 0.12 + seed, y * 0.12, 63) * 0.3;
    const px = Math.round(cx + x), py = Math.round(cz + y);
    if (q > 1.25) continue;
    const c = get(px, py);
    if (!c) continue;
    // Chão manchado em volta; poça preta no meio, com o brilho furta-cor no lado da luz.
    if (q > 0.78) { set(px, py, c[0] * 0.55 + 36, c[1] * 0.55 + 32, c[2] * 0.55 + 26); continue; }
    const l = -0.5 * nx - 0.8 * ny;
    if (l > 0.45 && h3(px, py, seed) < 0.4) { const k = h3(px, py, seed + 1); set(px, py, k < 0.33 ? 58 : k < 0.66 ? 47 : 74, k < 0.33 ? 53 : k < 0.66 ? 74 : 58, k < 0.33 ? 80 : k < 0.66 ? 74 : 58); }
    else set(px, py, l > 0.1 ? 35 : 20, l > 0.1 ? 35 : 20, l > 0.1 ? 42 : 22);
  }
}
