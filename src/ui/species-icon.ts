import { ANIMALS, animalModel } from '../maquete/animals';
import { MODEL_FLOATS } from '../maquete/models';
import { animalArt, hasLandArt } from '../pixel/animals';
import { peopleArt, PERSON_FRAMES } from '../pixel/people-art';
import { SPECIES_COUNT } from '../world/species';
import { Img } from '../pixel/raster';

/**
 * Ícone de cada espécie para o cartão "Vida" e para o globo: o mesmo desenho em pixel do bicho no jogo (quadro parado), ampliado em
 * número inteiro sem suavizar. Bichos do mar e míticos ainda não têm desenho em pixel (esperam a validação da folha da T3) e usam o
 * modelo antigo visto de lado até lá.
 */
/** Ícone dos humanos: duas pessoas lado a lado. */
function humanArt(): Img {
  const a = peopleArt(), p1 = a.list[a.person] as Img, p2 = a.list[a.person + 9 * PERSON_FRAMES] as Img;
  const img = new Img(p1.w * 2, p1.h);
  for (const [src, ox] of [[p1, 0], [p2, p1.w - 1]] as const) for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const o = (y * src.w + x) * 4; if ((src.d[o + 3] as number) > 0) img.set(ox + x, y, [src.d[o] as number, src.d[o + 1] as number, src.d[o + 2] as number]); }
  return img;
}

function pixelIcon(c: HTMLCanvasElement, species: number, size: number): void {
  const img = species === SPECIES_COUNT ? humanArt() : animalArt(species, 'idle', false), g = c.getContext('2d');
  if (!g) return;
  const k = Math.max(1, Math.floor((size - 4) / Math.max(img.w, img.h)));
  const ox = Math.floor((size - img.w * k) / 2), oy = Math.floor((size - img.h * k) / 2);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const o = (y * img.w + x) * 4;
    if ((img.d[o + 3] as number) < 128) continue;
    g.fillStyle = `rgb(${img.d[o] as number},${img.d[o + 1] as number},${img.d[o + 2] as number})`;
    g.fillRect(ox + x * k, oy + y * k, k, k);
  }
}

const cache = new Map<number, HTMLCanvasElement>();

export function speciesIcon(species: number, size = 56): HTMLCanvasElement {
  const key = species * 1000 + size;
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = size; c.height = size;
  if (species === SPECIES_COUNT || hasLandArt(species)) { pixelIcon(c, species, size); cache.set(key, c); return c; }
  const m = animalModel(ANIMALS[species] as (typeof ANIMALS)[number], 'idle');
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let o = 0; o < m.length; o += MODEL_FLOATS) { x0 = Math.min(x0, m[o] as number); x1 = Math.max(x1, m[o] as number); y0 = Math.min(y0, m[o + 1] as number); y1 = Math.max(y1, m[o + 1] as number); }
  const k = (size - 6) / Math.max(x1 - x0, y1 - y0, 0.001), ox = (size - (x1 - x0) * k) / 2 - x0 * k, oy = size - (size - (y1 - y0) * k) / 2 + y0 * k;
  const tris: { z: number; o: number }[] = [];
  for (let o = 0; o < m.length; o += MODEL_FLOATS * 3) tris.push({ z: ((m[o + 2] as number) + (m[o + 12] as number) + (m[o + 22] as number)) / 3, o });
  tris.sort((a, b) => a.z - b.z);
  const g = c.getContext('2d');
  if (g) for (const t of tris) {
    const o = t.o, shade = 0.72 + 0.28 * Math.max(0, m[o + 5] as number) + 0.12 * (m[o + 4] as number);
    const ch = (i: number): number => Math.max(0, Math.min(255, Math.round((m[o + 6 + i] as number) * shade * 255)));
    g.fillStyle = `rgb(${ch(0)},${ch(1)},${ch(2)})`;
    g.beginPath();
    for (let v = 0; v < 3; v++) { const px = ox + (m[o + v * 10] as number) * k, py = oy - (m[o + v * 10 + 1] as number) * k; if (v) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath();
    g.fill();
  }
  cache.set(key, c);
  return c;
}
