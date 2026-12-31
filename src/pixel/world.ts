import { chunkKey, CHUNK_CELLS, DETAIL, finePoint, type Place } from './chart';
import type { GlobeRenderer } from '../render/globe-renderer';
import type { ViewCamera } from '../render/view-camera';
import { buildAtlas, craterSprite, SHADOW_BASE, type AtlasRect } from './atlas';
import { craterPart, CRATER_SHAPES, MARK_FIELDS } from './crater';
import type { CoarseWorld } from './fields';
import { PixelFx } from './fx';
import { PixelHerds } from './herds';
import { PixelVillages } from './villages';
import { PixelArmies } from './armies';
import { h3 } from './raster';
import { PixelRenderer, SPRITE_FLOATS, type ChunkDraw, type GpuChunk, type SpriteList } from './renderer';
import type { FromPixelWorker, ToPixelWorker } from './worker';

/**
 * Pedaços da vista de perto (`docs/M3-estilo.md`): pede aos ajudantes os que a câmera enxerga, no nível do zoom, sobe os que chegam e solta os que ficaram longe.
 * Também cuida do mapa fino do globo (a passagem de longe) e dos bichos.
 */
type Arrived = Extract<FromPixelWorker, { type: 'chunk' }>;

/** De perto: nível 0 (1 pixel de arte por texel); de 0,5 para baixo, nível 1 (2 por texel); de 0,35 para baixo, nível 2 (4 por texel, ~1 pixel de tela). */
export const LEVEL1_BELOW = 0.5, LEVEL2_BELOW = 0.35;
/** Os pedaços aparecem por cima do globo entre estes `s` (abaixo, só o globo com o mapa fino e os pontinhos). */
export const CHUNK_FADE: readonly [number, number] = [0.2, 0.26];
/** Plantas pequenas (capim, flor, musgo) só a partir deste `s`. */
const SMALL_PLANTS = 0.4;
/** Ajudantes que pintam pedaços (o mapa fino tem o seu). */
const CHUNK_WORKERS = 3;
/** Memória de vídeo dos pedaços guardados, no máximo. */
const GPU_BUDGET = 160 * 1024 * 1024;
const MAX_VISIBLE = 420;

interface Entry {
  key: number; face: number; cx: number; cz: number;
  gpu: GpuChunk;
  /** Nível pedido e ainda não chegado (−1 nenhum). */
  asking: number;
  /** Níveis que já chegaram com o mundo atual. */
  fresh: boolean[];
  used: number;
  mask: Uint8Array | null;
  /** Os 4 cantos na esfera (x, y, z), na ordem 00, 10, 01, 11. */
  sph: Float32Array;
  /** Onde o pedaço ficou no mapa plano da última vez que foi visto. */
  place: Place | null;
}


const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class PixelWorld {
  renderer: PixelRenderer;
  private atlasData: ReturnType<typeof buildAtlas>;
  readonly animals: PixelHerds;
  /** Aldeias e bandos (M4). */
  readonly villages: PixelVillages;
  readonly armies: PixelArmies;
  /** Fogo, fumaça e explosão em pixel chegam na T6; até lá os desastres de perto são os do globo. */
  /** Fogo, fumaça e explosões da vista de perto (T6). */
  readonly fx: PixelFx;
  private rects: AtlasRect[];
  private workers: Worker[] = [];
  private farWorker: Worker;
  private next = 0;
  private hasWorld = false;
  private n = 0;
  private worldId = 0;
  private gen = 1;
  private entries = new Map<number, Entry>();
  private arrived: Arrived[] = [];
  private inFlight = 0;
  private lifeBlocks = 0;
  private frameNo = 0;
  private visible: ChunkDraw[] = [];
  private corners = new Map<number, Float32Array>();
  private rot = new Float32Array(9);
  private rebuilding = new Set<number>();
  private farRows = 0;
  private farLosses = -1;
  private lastWorld: CoarseWorld | null = null;
  buildMs: number[] = [];
  uploadMs: number[] = [];
  /** Falta pedaço na tela (o globo continua desenhado por baixo). */
  holes = 0;

  constructor(gl: WebGL2RenderingContext, private globe: GlobeRenderer) {
    this.renderer = new PixelRenderer(gl);
    const atlas = buildAtlas();
    this.atlasData = atlas;
    this.rects = atlas.rects;
    this.renderer.setAtlas(atlas);
    this.animals = new PixelHerds(this.rects);
    this.villages = new PixelVillages(this.rects);
    this.armies = new PixelArmies(this.rects);
    this.armies.water = (cell, dx, dz) => this.waterNear(cell, dx, dz);
    this.fx = new PixelFx(this.rects);
    const onMessage = (e: MessageEvent<FromPixelWorker>): void => {
      const m = e.data;
      if (m.type === 'changed') {
        for (const k of m.keys) { const en = this.entries.get(k); if (en) en.fresh = [false, false, false]; }
        return;
      }
      if (m.type === 'far') return;
      this.inFlight--;
      if (m.gen !== this.gen) return;
      this.arrived.push(m);
      this.buildMs.push(m.ms);
    };
    for (let i = 0; i < CHUNK_WORKERS; i++) {
      const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = onMessage;
      w.onerror = (e) => { console.error('Ajudante da vista de perto:', e.message); };
      this.workers.push(w);
    }
    this.farWorker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    this.farWorker.onmessage = (e: MessageEvent<FromPixelWorker>) => {
      const m = e.data;
      if (m.type !== 'far') return;
      this.globe.setFarRows(m.face, m.y0, m.y1, this.n * DETAIL, m.rgba);
      this.farRows += m.y1 - m.y0;
      if (this.farRows >= 6 * this.n * DETAIL) this.globe.farFaces = 6;
    };
    this.farWorker.onerror = (e) => { console.error('Ajudante do mapa fino:', e.message); };
  }

  /** Cópia nova do mundo. `fresh`: outro planeta, tudo sai. */
  setWorld(world: CoarseWorld, fresh: boolean, life: Uint16Array = new Uint16Array(0), lifeBlocks = 0): void {
    this.animals.setLife(life, lifeBlocks);
    this.lifeBlocks = lifeBlocks;
    if (fresh || world.n !== this.n) {
      this.gen++;
      this.arrived = [];
      for (const e of this.entries.values()) this.renderer.deleteChunk(e.gpu);
      this.entries.clear();
      this.animals.clear();
      this.fx.clear();
      this.farRows = 0;
      this.globe.farFaces = 0;
    }
    this.n = world.n;
    this.hasWorld = true;
    this.worldId++;
    this.lastWorld = world;
    this.farLosses = this.globe.contextLosses;
    const msg = (role: 'chunks' | 'far'): ToPixelWorker => ({ type: 'world', world, id: this.worldId, role });
    for (const w of this.workers) w.postMessage(msg('chunks'));
    this.farWorker.postMessage(msg('far'));
  }

  get ready(): boolean { return this.hasWorld; }

  /** Marca tudo à vista para refazer (medição da recomposição). */
  rebuildAll(): void {
    this.rebuilding.clear();
    for (const d of this.visible) { const e = this.entries.get(d.c.key); if (e) { e.fresh = [false, false, false]; this.rebuilding.add(e.key); } }
  }
  get pendingRebuild(): number { return this.rebuilding.size; }
  /** Pedaços à vista que ainda não chegaram. */
  get pendingCount(): number { return this.holes; }

  /** Quanto a vista de perto cobre por cima do globo (0 = só o globo). */
  alpha(cam: ViewCamera): number { return smooth(CHUNK_FADE[0], CHUNK_FADE[1], cam.frame().s); }

  /** A vista de perto cobre a tela toda: o globo não precisa ser desenhado por baixo. */
  covers(cam: ViewCamera): boolean { return this.alpha(cam) >= 1 && this.holes === 0 && this.visible.length > 0; }

  /** Quanto o globo mostra o mapa fino, os pontinhos e sem luz (passagem de longe). */
  globeMix(cam: ViewCamera): { mix: number; dots: number; flat: number } {
    const s = cam.frame().s;
    if (this.globe.farFaces < 6) return { mix: 0, dots: 0, flat: 0 };
    return { mix: smooth(0.03, 0.08, s), dots: smooth(0.08, 0.15, s), flat: smooth(0.06, 0.2, s) };
  }

  private entry(key: number, face: number, cx: number, cz: number): Entry {
    let e = this.entries.get(key);
    if (e) return e;
    const N = this.n * DETAIL, sphere = new Float32Array(9 * 9 * 3), p: [number, number, number] = [0, 0, 0];
    const ox = cx * CHUNK_CELLS, oz = cz * CHUNK_CELLS;
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
      const X = ox + (i / 8) * CHUNK_CELLS, Z = oz + (j / 8) * CHUNK_CELLS;
      finePoint(face, X, N - Z, N, p);
      const l = Math.hypot(p[0], p[1], p[2]), k = (j * 9 + i) * 3;
      sphere[k] = p[0] / l; sphere[k + 1] = p[1] / l; sphere[k + 2] = p[2] / l;
    }
    const sph = new Float32Array(12);
    [0, 8, 72, 80].forEach((v, k) => sph.set(sphere.subarray(v * 3, v * 3 + 3), k * 3));
    e = { key, face, cx, cz, gpu: this.renderer.newChunk(key, ox, oz, sphere), asking: -1, fresh: [false, false, false], used: 0, mask: null, sph, place: null };
    this.entries.set(key, e);
    return e;
  }

  /** A cada quadro: o que está à vista, o que pedir, o que subir, o que soltar. */
  update(cam: ViewCamera, budgetMs: number): void {
    if (!this.hasWorld) return;
    this.frameNo++;
    if (this.globe.contextLosses !== this.farLosses && this.lastWorld) {
      // A GPU reiniciou: tudo o que estava nela sumiu, inclusive os programas.
      this.entries.clear();
      this.renderer = new PixelRenderer(this.renderer.gl);
      this.renderer.setAtlas(this.atlasData);
      this.setWorld(this.lastWorld, true);
    }
    const F = cam.frame(), a = this.alpha(cam);
    this.visible = [];
    this.holes = 0;
    if (a <= 0) { this.animals.clear(); this.flush(budgetMs); return; }
    const level = F.s >= LEVEL1_BELOW ? 0 : F.s >= LEVEL2_BELOW ? 1 : 2;
    // Retângulo do mapa à vista: cantos da tela no mapa plano e, na passagem, na esfera.
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    const add = (X: number, Z: number): void => { x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z); };
    for (const [sx, sy] of [[0, 0], [cam.width, 0], [0, cam.height], [cam.width, cam.height]] as const) {
      const p = cam.screenToFlat(sx, sy);
      add(p.X, p.Z);
      if (F.t > 0) {
        const q = cam.pick(sx, sy), c = q ? cam.planeOf(q) : null;
        if (c) add(c.x, c.z);
      }
    }
    const pad = F.t > 0 ? 1 : 0;
    const px0 = Math.floor(x0 / CHUNK_CELLS) - pad, px1 = Math.floor(x1 / CHUNK_CELLS) + pad, pz0 = Math.floor(z0 / CHUNK_CELLS) - pad, pz1 = Math.floor(z1 / CHUNK_CELLS) + pad;
    const cxm = F.X0 / CHUNK_CELLS, czm = F.Z0 / CHUNK_CELLS;
    const want: { e: Entry; d: number; draw: ChunkDraw }[] = [];
    const per = (this.n * DETAIL) / CHUNK_CELLS;
    const flatP = { x: 0, y: 0 }, R = cam.rotationMatrix(this.rot), rad = cam.radius(), ccx = cam.centerX(), ccy = cam.centerY();
    for (let pz = pz0; pz <= pz1; pz++) for (let pxx = px0; pxx <= px1; pxx++) {
      const c = cam.chunkAt(pxx, pz);
      if (c.cx < 0 || c.cz < 0 || c.cx >= per || c.cz >= per || (c.face === F.chart && (pxx < 0 || pz < 0 || pxx >= per || pz >= per))) { this.holes++; continue; }
      const e = this.entry(c.key, c.face, c.cx, c.cz);
      e.used = this.frameNo;
      // Quanto cada canto já saiu do mapa plano (curvatura da passagem), para as plantas acompanharem o chão.
      let corner = this.corners.get(c.key);
      if (!corner) { corner = new Float32Array(8); this.corners.set(c.key, corner); }
      if (F.t > 0) {
        // Esfera: o mesmo que o chão faz no desenho (rotação da câmera e raio), sem refazer a conta da face.
        const pl = c.place;
        for (let k = 0; k < 4; k++) {
          const lx = e.cx * CHUNK_CELLS + (k & 1) * CHUNK_CELLS, lz = e.cz * CHUNK_CELLS + (k >> 1) * CHUNK_CELLS;
          cam.flatToScreen(pl[0] + pl[2] * lx + pl[3] * lz, pl[1] - pl[3] * lx + pl[2] * lz, flatP);
          const x = e.sph[k * 3] as number, y = e.sph[k * 3 + 1] as number, z = e.sph[k * 3 + 2] as number;
          const vx = (R[0] as number) * x + (R[1] as number) * y + (R[2] as number) * z, vy = (R[3] as number) * x + (R[4] as number) * y + (R[5] as number) * z;
          corner[k * 2] = (ccx + vx * rad - flatP.x) * F.t;
          corner[k * 2 + 1] = (ccy - vy * rad - flatP.y) * F.t;
        }
      } else corner.fill(0);
      const has = e.gpu.tex[level] ? level : [0, 1, 2].find((l) => e.gpu.tex[l]) ?? -1;
      if (has < 0) this.holes++;
      e.place = c.place;
      this.fx.setPlace(e.key, c.place);
      want.push({ e, d: Math.hypot(pxx + 0.5 - cxm, pz + 0.5 - czm), draw: { c: e.gpu, level: has < 0 ? level : has, place: c.place, corner } });
    }
    want.sort((p, q) => p.d - q.d);
    if (want.length > MAX_VISIBLE) want.length = MAX_VISIBLE;
    this.visible = want.map((w) => w.draw);
    // Pede o que falta (do centro para fora), até 3 por ajudante na fila.
    for (const w of want) {
      if (this.inFlight >= this.workers.length * 3) break;
      const e = w.e;
      if (e.asking >= 0 || (e.gpu.tex[level] && e.fresh[level])) continue;
      e.asking = level;
      this.inFlight++;
      const msg: ToPixelWorker = { type: 'build', key: e.key, face: e.face, cx: e.cx, cz: e.cz, level, gen: this.gen };
      (this.workers[this.next++ % this.workers.length] as Worker).postMessage(msg);
    }
    // Bichos: só nos pedaços à vista de perto.
    const lifeOn = F.s >= 0.3;
    const keep = new Set<number>();
    if (lifeOn) for (const w of want) {
      const e = w.e;
      if (!e.mask) continue;
      keep.add(e.key);
      const nb = this.lifeBlocks;
      const block = nb && e.cx >= 0 && e.cz >= 0 && e.cx < nb && e.cz < nb ? e.face * nb * nb + (nb - 1 - e.cz) * nb + e.cx : -1;
      if (!this.animals.has(e.key)) this.animals.setChunk(e.key, block, e.mask, w.draw.place, [e.cx * CHUNK_CELLS, e.cz * CHUNK_CELLS]);
      else this.animals.setPlace(e.key, w.draw.place);
    }
    for (const k of [...this.animals.keys()]) if (!keep.has(k)) this.animals.removeChunk(k);
    this.flush(budgetMs);
    this.evict();
  }

  /** Sobe o que chegou, dentro do tempo do quadro. */
  private flush(budgetMs: number): void {
    const t0 = performance.now();
    while (this.arrived.length && performance.now() - t0 < budgetMs) {
      const m = this.arrived.shift() as Arrived;
      const e = this.entries.get(m.key);
      if (!e) continue;
      const u0 = performance.now();
      if (e.asking === m.level) e.asking = -1;
      this.renderer.setTexture(e.gpu, m.level, m.size, m.rgba);
      e.fresh[m.level] = true;
      // As outras texturas ficaram velhas: saem (a nova vale para todos os zooms até a outra chegar).
      for (let l = 0; l < 3; l++) if (l !== m.level && e.gpu.tex[l] && !e.fresh[l]) this.renderer.dropTexture(e.gpu, l);
      this.setPlants(e, m.plants);
      e.mask = m.mask;
      if (e.place) this.fx.setFlames(e.key, m.flames, e.place);
      this.animals.setMask(e.key, m.mask);
      this.rebuilding.delete(e.key);
      this.uploadMs.push(performance.now() - u0);
    }
  }

  private setPlants(e: Entry, raw: Float32Array): void {
    const big = raw[0] as number, count = (raw.length - 1) / 3;
    const plants = new Float32Array(count * SPRITE_FLOATS), shadows = new Float32Array(big * SPRITE_FLOATS);
    let ns = 0;
    for (let i = 0; i < count; i++) {
      const x = raw[1 + i * 3] as number, y = raw[2 + i * 3] as number, id = raw[3 + i * 3] as number;
      const r = this.rects[id] as AtlasRect, o = i * SPRITE_FLOATS;
      // Metade das plantas espelhada: o mesmo desenho não se repete igualzinho.
      const flip = h3(x + e.cx * 977, y + e.cz * 613, e.face) < 0.5 ? 1 : 0;
      plants[o] = x; plants[o + 1] = y; plants[o + 2] = r.x; plants[o + 3] = r.y; plants[o + 4] = r.w; plants[o + 5] = r.h; plants[o + 6] = r.ax; plants[o + 7] = r.ay; plants[o + 8] = flip; plants[o + 9] = 1;
      if (i < big) {
        const sr = this.rects[SHADOW_BASE + id] as AtlasRect, q = ns * SPRITE_FLOATS;
        shadows[q] = x; shadows[q + 1] = y; shadows[q + 2] = sr.x; shadows[q + 3] = sr.y; shadows[q + 4] = sr.w; shadows[q + 5] = sr.h; shadows[q + 6] = sr.ax; shadows[q + 7] = sr.ay; shadows[q + 8] = 0; shadows[q + 9] = 1;
        ns++;
      }
    }
    this.renderer.setPlants(e.gpu, plants, big, shadows.subarray(0, ns * SPRITE_FLOATS));
  }

  /** Solta os mais antigos fora da vista quando a memória de vídeo passa do limite. */
  private evict(): void {
    if (this.renderer.stats.gpuBytes < GPU_BUDGET) return;
    const old = [...this.entries.values()].filter((e) => e.used !== this.frameNo).sort((a, b) => a.used - b.used);
    for (const e of old) {
      if (this.renderer.stats.gpuBytes < GPU_BUDGET * 0.85) break;
      this.renderer.deleteChunk(e.gpu);
      this.entries.delete(e.key);
      this.corners.delete(e.key);
      this.animals.removeChunk(e.key);
      this.fx.removeChunk(e.key);
    }
  }

  /** O vento da tempestade mais perto, para os bichos (a T6 liga ao vento de verdade). */
  wind: [number, number, number] = [0, 0, 0];

  draw(cam: ViewCamera, width: number, height: number, time: number, paused: boolean): void {
    const a = this.alpha(cam);
    if (a <= 0) return;
    const F = cam.frame();
    this.fx.update(time, paused, cam, this.wind);
    // Os aviões (M7) vão na camada de cima, com a fumaça e o clarão (por cima das casas e da paliçada).
    if (F.s >= 0.3) { this.animals.update(time, paused, cam, this.wind); this.villages.update(time, cam, this.animals.sprites); this.armies.update(time, cam, this.animals.sprites, this.fx.sprites, this.fx.haze); }
    else { this.animals.sprites.count = 0; this.animals.shadows.count = 0; }
    this.craterDecals(cam);
    this.renderer.draw(cam, width, height, this.visible, a, F.s < SMALL_PLANTS, this.animals.sprites, this.animals.shadows, this.fx.sprites, this.decals, this.fx.haze);
  }

  /** Desenhos de chão (crateras): de pé na tela, por cima do chão e por baixo das sombras e das plantas. */
  readonly decals: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 256), count: 0 };
  private decalP = { x: 0, y: 0 };
  private craterDecals(cam: ViewCamera): void {
    const L = this.decals, m = this.lastWorld?.marks, F = cam.frame();
    L.count = 0;
    // Crateras antes e trincheiras por cima: a vala continua legível mesmo onde um impacto antigo caiu (no vídeo as crateras nunca a cortam).
    if (m && m.length && F.t <= 0.05) this.markDecals(cam, m);
    if (F.t <= 0.05) this.armies.trenchDecals(cam, L);
    // A luz do fogo no chão vem por último (por cima das crateras, por baixo das plantas).
    const G = this.fx.lights;
    if (G.count) {
      if ((L.count + G.count) * SPRITE_FLOATS > L.data.length) { const d = new Float32Array((L.count + G.count) * SPRITE_FLOATS * 2); d.set(L.data); (L as { data: Float32Array }).data = d; }
      L.data.set(G.data.subarray(0, G.count * SPRITE_FLOATS), L.count * SPRITE_FLOATS);
      L.count += G.count;
    }
  }

  private markDecals(cam: ViewCamera, m: Int32Array): void {
    const L = this.decals;
    const n = this.n, nn = n * n;
    const spots: number[] = [];
    for (let i = 0; i + MARK_FIELDS <= m.length; i += MARK_FIELDS) {
      const c = m[i] as number, face = Math.floor(c / nn), rest = c - face * nn;
      const X = ((rest % n) + 0.5) * DETAIL, Z = (n - 1 - Math.floor(rest / n) + 0.5) * DETAIL;
      const e = this.entries.get(chunkKey(face, Math.floor(X / CHUNK_CELLS), Math.floor(Z / CHUNK_CELLS)));
      if (!e || !e.place || e.used !== this.frameNo) continue;
      const p = e.place;
      cam.chartToScreen(p[0] + p[2] * X + p[3] * Z, p[1] - p[3] * X + p[2] * Z, this.decalP);
      const sx = Math.round(this.decalP.x), sy = Math.round(this.decalP.y);
      if (sx < -500 || sy < -400 || sx > cam.width + 500 || sy > cam.height + 400) continue;
      const size = m[i + 1] as number, shape = ((m[i + 2] as number) >>> 0) % CRATER_SHAPES;
      spots.push(sx, sy, craterSprite(size, shape, 0), craterSprite(size, shape, craterPart({ wet: m[i + 3] === 1, snow: m[i + 4] === 1 })));
    }
    // A terra revirada de todas primeiro, depois os buracos: a cratera nova cobre a velha, e a terra de uma não tapa o buraco da outra.
    for (const pass of [2, 3]) for (let k = 0; k < spots.length; k += 4) {
      const r = this.rects[spots[k + pass] as number] as AtlasRect;
      if ((L.count + 1) * SPRITE_FLOATS > L.data.length) { const d = new Float32Array(L.data.length * 2); d.set(L.data); (L as { data: Float32Array }).data = d; }
      const o = L.count * SPRITE_FLOATS, d = L.data;
      d[o] = spots[k] as number; d[o + 1] = spots[k + 1] as number; d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = r.w; d[o + 5] = r.h; d[o + 6] = r.ax; d[o + 7] = r.ay; d[o + 8] = 0; d[o + 9] = 1;
      L.count++;
    }
  }

  /**
   * Há água a (dx, dz) células finas do plano a partir do meio da célula `cell`? Lê a máscara dos bichos do pedaço (2 = mar, 4 = rio ou lago fundo,
   * 3 = alagado), girando o passo do plano para a face pelo lugar do pedaço. Pedaço que não está pronto: sem água.
   */
  waterNear(cell: number, dx: number, dz: number): boolean {
    const n = this.n, nn = n * n, face = Math.floor(cell / nn), rest = cell - face * nn;
    const X0 = ((rest % n) + 0.5) * DETAIL, Z0 = (n - 1 - Math.floor(rest / n) + 0.5) * DETAIL;
    const e0 = this.entries.get(chunkKey(face, Math.floor(X0 / CHUNK_CELLS), Math.floor(Z0 / CHUNK_CELLS)));
    if (!e0 || !e0.place) return false;
    const p = e0.place, X = X0 + (p[2] * dx - p[3] * dz), Z = Z0 + (p[3] * dx + p[2] * dz);
    const cx = Math.floor(X / CHUNK_CELLS), cz = Math.floor(Z / CHUNK_CELLS), e = this.entries.get(chunkKey(face, cx, cz));
    if (!e || !e.mask) return false;
    const G = CHUNK_CELLS + 1, i = Math.round(X - cx * CHUNK_CELLS), j = Math.round(Z - cz * CHUNK_CELLS);
    if (i < 0 || j < 0 || i >= G || j >= G) return false;
    return (e.mask[j * G + i] as number) >= 2;
  }

  /** Quantos pedaços guardados (medição). */
  get chunkCount(): number { return this.entries.size; }
  get gpuBytes(): number { return this.renderer.stats.gpuBytes; }
}
