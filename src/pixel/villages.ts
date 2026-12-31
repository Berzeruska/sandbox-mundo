/**
 * Povos na vista de perto (M4), como nos vídeos: cabanas de palha em volta da fogueira, o estandarte do país, a cerca de estacas
 * na chefia, tendas de couro no bando nômade e gente pequena andando entre as casas, a fogueira e os campos.
 * Só desenho: a simulação está em `src/world/people.ts`. O lugar das casas e o caminho de cada pessoa saem do id (fixos).
 */
import { PEOPLE, type AtlasRect } from './atlas';
import { BANNER_HUES, FIRE_FRAMES, HUTS, PERSON_FRAMES, PERSON_LOOKS, TENTS } from './people-art';
import { h3 } from './raster';
import { SPRITE_FLOATS, type SpriteList } from './renderer';
import type { ViewCamera } from '../render/view-camera';

export interface VillageView { id: number; x: number; z: number; pop: number; stage: number; fire: boolean; hue: number }

/** Células finas (16 px de arte cada) entre a fogueira e as casas. */
const RING = 3.4;
/** Uma casa para cada tantos moradores, até o máximo. */
const PER_HUT = 30, MAX_HUTS = 7, MAX_WALKERS = 16;

interface Piece { sx: number; sy: number; r: AtlasRect; flip: boolean }

export class PixelVillages {
  list: VillageView[] = [];
  private p = { x: 0, y: 0 };
  private pieces: Piece[] = [];

  constructor(private rects: readonly AtlasRect[]) {}

  set(list: VillageView[]): void { this.list = list; }

  /** Onde fica a casa `k` da aldeia (células finas a partir da fogueira). */
  static hutAt(id: number, k: number): [number, number] {
    // Em volta do terreiro, numa elipse dentro da paliçada (as casas olham para o meio).
    const a = (k / MAX_HUTS) * Math.PI * 2 + h3(id, 1, 301) * 6.28, j = h3(id, k, 303) * 0.6;
    return [Math.cos(a) * (RING * 1.25 + j), Math.sin(a) * (RING + j) - 0.6];
  }

  update(clock: number, cam: ViewCamera, sprites: SpriteList): void {
    const out = this.pieces;
    out.length = 0;
    for (const v of this.list) {
      cam.chartToScreen(v.x, v.z, this.p);
      if (this.p.x < -600 || this.p.y < -600 || this.p.x > cam.width + 600 || this.p.y > cam.height + 600) continue;
      const at = (dx: number, dz: number): { x: number; y: number } => { cam.chartToScreen(v.x + dx, v.z + dz, this.p); return { x: Math.round(this.p.x), y: Math.round(this.p.y) }; };
      const add = (dx: number, dz: number, idx: number, flip = false): void => { const q = at(dx, dz); out.push({ sx: q.x, sy: q.y, r: this.rects[idx] as AtlasRect, flip }); };
      const band = v.stage === 0;
      // Casas (ou tendas do bando): quantas a gente pede.
      const homes = band ? Math.min(4, Math.max(1, Math.round(v.pop / 15))) : Math.min(MAX_HUTS, Math.max(2, Math.round(v.pop / PER_HUT)));
      const spots: [number, number][] = [];
      for (let k = 0; k < homes; k++) {
        const [dx, dz] = PixelVillages.hutAt(v.id, k), sc = band ? 0.45 : 1;
        spots.push([dx * sc, dz * sc]);
        add(dx * sc, dz * sc, band ? PEOPLE.tent + ((v.id + k) % TENTS) : PEOPLE.hut + ((v.id + k) % HUTS));
      }
      if (v.fire) add(0, 0, PEOPLE.fire + (Math.floor(clock * 7 + v.id) % FIRE_FRAMES));
      if (!band) {
        add(3.6, 1.4, PEOPLE.logs);
        // O estandarte fica junto da fogueira, no meio do terreiro (o centro da aldeia).
        if (v.hue >= 0) add(-1.3, -0.5, PEOPLE.banner + (Math.round(v.hue / (360 / BANNER_HUES)) % BANNER_HUES));
      }
      // Chefia: paliçada de estacas fechando a aldeia (com uma abertura).
      // Chefia: paliçada retangular (como o vídeo) fechando o terreiro, com a porteira embaixo; trechos de 1,5 célula fina (24 px).
      if (v.stage >= 2) {
        // O terreiro tem ~1,5 célula (6 células finas) para cada lado: a paliçada fecha ali e a lavoura fica do lado de fora.
        const RX = 5.8, RZ = 5.0, step = 1.5;
        for (let x = -RX; x <= RX + 0.01; x += step) { add(x, -RZ, PEOPLE.fence); if (Math.abs(x) > 1.6) add(x, RZ, PEOPLE.fence); }
        add(0, RZ, PEOPLE.gate);
        for (let z = -RZ + 1.2; z < RZ; z += 2) { add(-RX - 0.4, z, PEOPLE.fenceSide); add(RX + 0.4, z, PEOPLE.fenceSide); }
      }
      // Gente andando: da porta de uma casa para a fogueira ou para os campos e de volta; uns param e trabalham.
      const walkers = Math.min(MAX_WALKERS, Math.max(2, Math.round(v.pop / 12)));
      for (let i = 0; i < walkers; i++) {
        const look = Math.floor(h3(v.id, i, 307) * PERSON_LOOKS), period = 9 + h3(v.id, i, 309) * 8, t = (clock / period + h3(v.id, i, 311)) % 1;
        const home = spots[i % spots.length] as [number, number];
        // Um em cada três fica em volta da fogueira (de pé ou indo e vindo devagar).
        if (v.fire && i % 3 === 0) {
          const a = h3(v.id, i, 323) * 6.28 + clock * 0.05, r = 1.4 + h3(v.id, i, 325) * 0.5;
          add(Math.cos(a) * r * 1.3, Math.sin(a) * r + 0.4, PEOPLE.person + look * PERSON_FRAMES + (Math.floor(clock * 1.5 + i) % 4 === 0 ? 3 : 0), Math.cos(a) > 0);
          continue;
        }
        const far = h3(v.id, i, 313) < 0.4 ? [home[0] * 2.1 + (h3(v.id, i, 315) - 0.5) * 8, home[1] * 2.1 + (h3(v.id, i, 317) - 0.5) * 6] : [(h3(v.id, i, 319) - 0.5) * 3, (h3(v.id, i, 321) - 0.5) * 3];
        // Ida (0–0,4), parada trabalhando (0,4–0,6), volta (0,6–1).
        const u = t < 0.4 ? t / 0.4 : t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4, moving = t < 0.4 || t >= 0.6;
        const dx = home[0] + ((far[0] as number) - home[0]) * u, dz = home[1] + 1.2 + ((far[1] as number) - home[1] - 1.2) * u;
        const step = Math.floor(clock * 6 + i) % 2;
        const frame = moving ? 1 + step : (Math.floor(clock * 2 + i) % 2 ? 3 : 0);
        const goingRight = ((far[0] as number) - home[0]) * (t < 0.5 ? 1 : -1) > 0;
        add(dx, dz, PEOPLE.person + look * PERSON_FRAMES + frame, !goingRight);
      }
    }
    // De trás para a frente (quem está mais embaixo na tela fica por cima).
    out.sort((a, b) => a.sy - b.sy || a.sx - b.sx);
    for (const q of out) this.push(sprites, q.sx, q.sy, q.r, q.flip);
  }

  private push(list: SpriteList, sx: number, sy: number, r: AtlasRect, flip: boolean): void {
    if ((list.count + 1) * SPRITE_FLOATS > list.data.length) { const n = new Float32Array(list.data.length * 2); n.set(list.data); (list as { data: Float32Array }).data = n; }
    const d = list.data, o = list.count * SPRITE_FLOATS;
    d[o] = sx; d[o + 1] = sy; d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = r.w; d[o + 5] = r.h; d[o + 6] = r.ax; d[o + 7] = r.ay; d[o + 8] = flip ? 1 : 0; d[o + 9] = 1;
    list.count++;
  }
}
