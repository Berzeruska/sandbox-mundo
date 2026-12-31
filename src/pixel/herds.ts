import { SPECIES, SPECIES_COUNT, SPECIES_IDS, type SpeciesInfo } from '../world/species';
import { h3 } from './raster';
import { FRAME, hasLandArt } from './animals';
import { animalSprite, BAR, STAIN, type AtlasRect } from './atlas';
import { SPRITE_FLOATS, type SpriteList } from './renderer';
import type { Place } from './chart';
import type { ViewCamera } from '../render/view-camera';

/**
 * Os indivíduos da vista de perto (E5, a mesma regra da maquete): cada pedaço mostra a população do bloco dele na ecologia (`src/world/ecology.ts`).
 * Quando o número do bloco sobe, nasce um filhote (pequeno, e cresce); quando desce, um morre. Se há caçador no pedaço, ele corre atrás da presa, ela foge,
 * cai, e ele come ao lado. Sangue leve (E8): uma mancha pequena e escura debaixo de quem foi caçado, que some com o corpo.
 * Desenho: de lado, virado para onde anda; dois quadros de passo, comendo, morto; sombra em linha sob as patas.
 */
interface Member {
  species: number; x: number; z: number; yaw: number; heading: number;
  /** 0 parado, 1 andando, 2 fugindo, 3 comendo, 4 morto, 5 caçando. */
  state: number; until: number; seed: number; phase: number; gait: number;
  born: number; died: number; blood: boolean; other: Member | null;
  /** Último lado para onde olhou na tela (1 direita, -1 esquerda). */
  face: number;
}
interface Herd { key: number; block: number; members: Member[]; mask: Uint8Array; nextSync: number; filled: boolean; place: Place; origin: [number, number] }
export interface MythicView { id: number; species: number; x: number; z: number }
export interface AnimalHandle { herd: number; member: Member }

/** Susto do impacto (item 4): raio em que os bichos morrem e em que fogem, em células finas por unidade de força. */
const SHOCK_KILL = 4, SHOCK_FLEE = 16;
/** O que o impacto faz com um bicho a `d` células finas dele: morre, foge ou nada. */
export function shockOutcome(d: number, power: number): 'die' | 'flee' | null {
  return d < SHOCK_KILL * power ? 'die' : d <= SHOCK_FLEE * power ? 'flee' : null;
}
const GRID = 33;
const SPEED: Partial<Record<string, number>> = { elefante: 0.7, lebre: 1.1, jacare: 0.35, urso: 0.55, aguia: 2.4 };
const GRAZERS = new Set(['rena', 'lebre', 'cervo', 'alce', 'bisao', 'antilope', 'zebra', 'elefante', 'capivara', 'camelo', 'cabra', 'javali', 'macaco', 'urso']);
const SWIM = new Set(['cardume', 'baleia', 'cachalote', 'tubarao', 'lula', 'lulaGigante', 'kraken', 'baleiaBranca', 'cthulhu', 'dagon']);
/** Mítico na tela: anda até o lugar novo que a simulação deu, de vez em quando ataca ou usa o poder, e some devagar quando deus tira. */
interface MythicShown { id: number; species: number; x: number; z: number; tx: number; tz: number; face: number; phase: number; seen: number; gone: number }
/** Quanto tempo (s) dura sumir, e de quanto em quanto tempo vem o ataque e o poder (com duração). */
export const MYTHIC_VANISH = 3, MYTHIC_ATTACK: readonly [number, number] = [9, 1.1], MYTHIC_POWER: readonly [number, number] = [15, 1.8];

/** Quadro do mítico pelo tempo (função pura, para o teste): sumindo, poder, ataque, andando ou parado. */
export function mythicFrameAt(t: number, walking: boolean, phase: number, gone: boolean, seed: number): number {
  if (gone) return FRAME.dead;
  const pa = (t + seed * 3.1) % MYTHIC_POWER[0], at = (t + seed * 5.3) % MYTHIC_ATTACK[0];
  if (pa < MYTHIC_POWER[1]) return FRAME.eat;
  if (!walking && at < MYTHIC_ATTACK[1]) return FRAME.attack;
  if (walking) return FRAME.walk1 + (Math.floor(((phase / (2 * Math.PI)) % 1 + 1) % 1 * 4) % 4);
  return FRAME.idle;
}
export const BODY_SECONDS = 26, FADE_SECONDS = 4, GROW_SECONDS = 8;
const SYNC_SECONDS = 1.4, MAX_LAND = 18, MAX_SEA = 5, SCHOOL = 9;
const SIZE_TRAIT = 0, SPEED_TRAIT = 3, TRAIT_COUNT = 5;
const CARDUME = SPECIES_IDS.indexOf('cardume');

/** Quantos indivíduos o pedaço mostra para um número do bloco (a fração vira um a mais em parte dos blocos, sempre os mesmos). */
export function shownCount(population: number, block: number, species: number, sea: boolean): number {
  const n = species === CARDUME ? population / SCHOOL : population;
  return Math.min(sea ? MAX_SEA : MAX_LAND, Math.floor(n + h3(block, species, 911)));
}

/** Quadro do desenho para o estado do bicho: o passo (4 quadros) e a corrida (2) seguem a fase da pata. */
function frameOf(a: Member): number {
  if (a.state === 4) return FRAME.dead;
  const v = a.other;
  if (a.state === 5 && v && Math.hypot(v.x - a.x, v.z - a.z) < 1.8) return FRAME.attack;
  if (a.state === 3 && a.gait < 0.3) return FRAME.eat;
  if (a.gait <= 0.3) return FRAME.idle;
  const t = ((a.phase / (2 * Math.PI)) % 1 + 1) % 1;
  if (a.state === 2 || a.state === 5 || a.state === 6) return t < 0.5 ? FRAME.run1 : FRAME.run2;
  return FRAME.walk1 + Math.min(3, Math.floor(t * 4));
}

export class PixelHerds {
  private herds = new Map<number, Herd>();
  private last = 0;
  private frozenFor = 0;
  private clock = 0;
  count = 0;
  private life: Uint16Array = new Uint16Array(0);
  private lifeBlocks = 0;
  private traits: Float32Array = new Float32Array(0);
  mythics: MythicView[] = [];
  private shown = new Map<number, MythicShown>();
  readonly sprites: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 1024), count: 0 };
  readonly shadows: SpriteList = { data: new Float32Array(SPRITE_FLOATS * 1024), count: 0 };
  private p = { x: 0, y: 0 };

  constructor(private rects: readonly AtlasRect[]) {}

  setLife(life: Uint16Array, blocksPerSide: number): void { this.life = life; this.lifeBlocks = blocksPerSide; }
  setTraits(traits: Float32Array): void { this.traits = traits; }
  setMythics(list: MythicView[]): void { this.mythics = list; }

  /** Pedaço à vista, com o bloco da ecologia dele, o chão dos bichos e o lugar no mapa. */
  setChunk(key: number, block: number, mask: Uint8Array, place: Place, origin: [number, number]): void {
    const old = this.herds.get(key);
    if (old) { old.mask = mask; old.place = place; return; }
    this.herds.set(key, { key, block, members: [], mask, nextSync: 0, filled: false, place, origin });
  }
  setMask(key: number, mask: Uint8Array): void { const h = this.herds.get(key); if (h) h.mask = mask; }
  setPlace(key: number, place: Place): void { const h = this.herds.get(key); if (h) h.place = place; }
  has(key: number): boolean { return this.herds.has(key); }
  keys(): IterableIterator<number> { return this.herds.keys(); }
  removeChunk(key: number): void { this.herds.delete(key); }
  clear(): void { this.herds.clear(); }

  private walkable(h: Herd, x: number, z: number, swims: boolean, flies: boolean): boolean {
    if (!(x > 0.4 && z > 0.4 && x < GRID - 1.4 && z < GRID - 1.4)) return false;
    if (flies) return true;
    const m = h.mask[Math.round(z) * GRID + Math.round(x)] as number;
    return swims ? m === 2 : m === 0;
  }

  private sync(h: Herd): void {
    const B = 6 * this.lifeBlocks * this.lifeBlocks, first = !h.filled;
    if (!B || h.block < 0 || h.block >= B) return;
    h.filled = true;
    for (let s = 0; s < SPECIES_COUNT; s++) {
      const info = SPECIES[s] as SpeciesInfo;
      // Do mar e míticos: desenho na folha da T3, ainda não no jogo.
      if (info.mythic || !hasLandArt(s)) continue;
      const name = info.id, swims = SWIM.has(name), flies = name === 'aguia';
      const target = shownCount((this.life[s * B + h.block] as number) / 16, h.block, s, swims);
      const alive = h.members.filter((m) => m.species === s && m.state !== 4);
      if (alive.length < target) {
        const add = first ? target - alive.length : 1;
        for (let k = 0; k < add; k++) {
          const near = alive.length ? alive[Math.floor(h3(h.key, this.clock * 7 + k, s) * alive.length)] as Member : null;
          for (let attempt = 0; attempt < 14; attempt++) {
            const r1 = h3(h.key + k * 13, s * 31 + attempt, Math.floor(this.clock * 3) + 5), r2 = h3(h.key + k * 17, s * 37 + attempt, Math.floor(this.clock * 3) + 9);
            const x = near ? near.x + (r1 - 0.5) * 5 : 1 + r1 * (GRID - 3), z = near ? near.z + (r2 - 0.5) * 5 : 1 + r2 * (GRID - 3);
            if (!this.walkable(h, x, z, swims, flies)) continue;
            const m: Member = { species: s, x, z, yaw: r1 * 6.283, heading: r1 * 6.283, state: 0, until: this.clock + r2 * 3, seed: r1 * 9973 + r2 * 31, phase: r2 * 6, gait: 0, born: first ? -1e9 : this.clock, died: 0, blood: false, other: null, face: r1 < 0.5 ? 1 : -1 };
            h.members.push(m); alive.push(m);
            break;
          }
        }
      } else if (alive.length > target) {
        const victim = alive.find((m) => m.other === null) ?? (alive[0] as Member);
        if (victim.state === 2 && victim.other) continue;
        const hunter = swims || flies ? undefined : h.members.find((m) => m.state !== 4 && m.state !== 5 && m.other === null && (SPECIES[m.species] as SpeciesInfo).prey.includes(info.id) && Math.hypot(m.x - victim.x, m.z - victim.z) < 26);
        if (hunter) { hunter.state = 5; hunter.other = victim; hunter.until = this.clock + 9; victim.state = 2; victim.other = hunter; victim.until = this.clock + 9; }
        else this.die(victim, false);
      }
    }
  }

  /** Impactos à espera de virar susto (ponto na esfera e força): no próximo quadro, quem está perto morre e quem está em volta foge. */
  private shocks: { p: readonly number[]; power: number }[] = [];
  /**
   * Item 4 da ordem final: o impacto age nos bichos que se veem. Até `SHOCK_KILL` células finas × força eles morrem na hora (com
   * sangue); até `SHOCK_FLEE` × força fogem correndo para longe do ponto por alguns segundos. A conta da simulação (E4) já tira e
   * espalha a população do bloco; isto é o que o jogador vê no instante.
   */
  shock(p: readonly number[], power: number): void { this.shocks.push({ p, power }); }

  private applyShocks(cam: ViewCamera): void {
    for (const sh of this.shocks) {
      const c = cam.planeOf(sh.p);
      if (!c) continue;
      for (const h of this.herds.values()) for (const a of h.members) {
        if (a.state === 4) continue;
        const q = this.chartOf(h, a), dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz);
        const o = shockOutcome(d, sh.power);
        if (o === 'die') { this.die(a, true); continue; }
        if (o === null) continue;
        // Direção para longe, do mapa para as coordenadas do pedaço (o mapa gira de 90° em 90°).
        const P = h.place, lx = P[2] * dx - P[3] * dz, lz = P[3] * dx + P[2] * dz;
        a.state = 6; a.other = null; a.heading = Math.atan2(-lz, lx); a.yaw = a.heading - 0.3; a.until = this.clock + 4 + h3(a.seed, 3, 1) * 3;
      }
    }
    this.shocks.length = 0;
  }

  private die(m: Member, blood: boolean): void { m.state = 4; m.died = this.clock; m.blood = blood; m.other = null; }

  private chartOf(h: Herd, m: Member): { x: number; z: number } {
    const lx = m.x + h.origin[0], lz = m.z + h.origin[1], p = h.place;
    return { x: p[0] + p[2] * lx + p[3] * lz, z: p[1] - p[3] * lx + p[2] * lz };
  }

  /** Indivíduo mais perto de um ponto do mapa (para acompanhar com a câmera). */
  pick(wx: number, wz: number, radius: number): AnimalHandle | null {
    let best: AnimalHandle | null = null, bestD = radius;
    for (const h of this.herds.values()) for (const m of h.members) {
      if (m.state === 4) continue;
      const p = this.chartOf(h, m), d = Math.hypot(p.x - wx, p.z - wz);
      if (d < bestD) { bestD = d; best = { herd: h.key, member: m }; }
    }
    return best;
  }

  where(a: AnimalHandle): { x: number; z: number; species: number } | null {
    const h = this.herds.get(a.herd);
    if (!h || a.member.state === 4 || !h.members.includes(a.member)) return null;
    return { ...this.chartOf(h, a.member), species: a.member.species };
  }

  private push(list: SpriteList, sx: number, sy: number, r: AtlasRect, flip: boolean, fade: number, w = r.w, hgt = r.h, ax = r.ax, ay = r.ay): void {
    if ((list.count + 1) * SPRITE_FLOATS > list.data.length) { const n = new Float32Array(list.data.length * 2); n.set(list.data); (list as { data: Float32Array }).data = n; }
    const d = list.data, o = list.count * SPRITE_FLOATS;
    d[o] = sx; d[o + 1] = sy; d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = w; d[o + 5] = hgt; d[o + 6] = ax; d[o + 7] = ay; d[o + 8] = flip ? 1 : 0; d[o + 9] = fade;
    list.count++;
  }

  /** Os míticos que deus pôs: andam (devagar, pesados) até onde a ecologia os levou; ao ser tirados, somem no lugar. */
  private drawMythics(clock: number, dt: number, cam: ViewCamera): void {
    const live = new Set<number>();
    for (const m of this.mythics) {
      live.add(m.id);
      let v = this.shown.get(m.id);
      if (!v) { v = { id: m.id, species: m.species, x: m.x, z: m.z, tx: m.x, tz: m.z, face: 1, phase: 0, seen: clock, gone: -1 }; this.shown.set(m.id, v); }
      v.tx = m.x; v.tz = m.z; v.gone = -1;
    }
    const F = cam.frame(), s = F.s;
    for (const v of this.shown.values()) {
      if (!live.has(v.id) && v.gone < 0) v.gone = clock;
      if (v.gone >= 0 && clock - v.gone > MYTHIC_VANISH) { this.shown.delete(v.id); continue; }
      const dx = v.tx - v.x, dz = v.tz - v.z, d = Math.hypot(dx, dz), walking = v.gone < 0 && d > 0.3;
      // Longe demais (a câmera pulou ou o ano andou muito): aparece direto lá.
      if (d > 40) { v.x = v.tx; v.z = v.tz; }
      else if (walking && dt > 0) { const step = Math.min(d, dt * Math.max(1.4, d * 0.4)); v.x += (dx / d) * step; v.z += (dz / d) * step; v.phase += dt * 4; }
      cam.chartToScreen(v.x, v.z, this.p);
      const sx = Math.round(this.p.x), sy = Math.round(this.p.y);
      if (sx < -200 || sy < -200 || sx > cam.width + 200 || sy > cam.height + 200) continue;
      if (walking) { cam.chartToScreen(v.x + dx / Math.max(d, 1e-3), v.z + dz / Math.max(d, 1e-3), this.p); if (Math.abs(this.p.x - sx) > 0.5) v.face = this.p.x > sx ? 1 : -1; }
      const frame = mythicFrameAt(clock - v.seen, walking, v.phase, v.gone >= 0, v.id);
      const r = this.rects[animalSprite(v.species, frame, false)] as AtlasRect;
      const fade = v.gone >= 0 ? Math.max(0, 1 - (clock - v.gone) / MYTHIC_VANISH) : Math.min(1, (clock - v.seen) / 1.5);
      const name = (SPECIES[v.species] as SpeciesInfo).id;
      if (!SWIM.has(name) && name !== 'cor' && name !== 'azathoth') this.push(this.shadows, sx + Math.round(s), sy, this.rects[BAR] as AtlasRect, false, fade, Math.max(2, r.w - 6), 1, r.ax - 3, 0);
      this.push(this.sprites, sx, sy - (name === 'migo' || name === 'yogSothoth' ? 14 * s : 0), r, v.face < 0, fade);
    }
  }

  update(time: number, paused: boolean, cam: ViewCamera, wind: readonly [number, number, number]): void {
    const dt = paused ? 0 : Math.min(0.1, Math.max(0, time - this.last));
    if (paused) this.frozenFor += Math.max(0, time - this.last);
    this.last = time;
    const clock = time - this.frozenFor;
    this.clock = clock;
    this.sprites.count = 0; this.shadows.count = 0;
    const T = this.traits, F = cam.frame(), s = F.s;
    if (this.shocks.length) this.applyShocks(cam);
    let total = 0;
    for (const h of this.herds.values()) {
      if ((!paused || !h.filled) && clock >= h.nextSync) { this.sync(h); h.nextSync = clock + SYNC_SECONDS * (0.8 + h3(h.key, 3, 5) * 0.4); }
      let removed = false;
      for (const a of h.members) {
        const name = (SPECIES[a.species] as SpeciesInfo).id, swims = SWIM.has(name), flies = name === 'aguia';
        const speed = (SPEED[name] ?? 0.8) * (T.length ? (T[a.species * TRAIT_COUNT + SPEED_TRAIT] as number) : 1);
        let run = 1;
        if (a.state === 4) {
          if (clock - a.died > BODY_SECONDS) { removed = true; a.died = -1; continue; }
        } else if (a.state === 5 && a.other) {
          const v = a.other, d = Math.hypot(v.x - a.x, v.z - a.z);
          a.heading = Math.atan2(-(v.z - a.z), v.x - a.x);
          run = 2.4;
          if (d < 0.9 || clock > a.until || v.state === 4) {
            if (v.state !== 4) this.die(v, true);
            a.state = 3; a.other = null; a.until = clock + 7;
          }
        } else if (a.state === 2 && a.other) {
          const p = a.other;
          a.heading = Math.atan2(a.z - p.z, a.x - p.x) + Math.sin(clock * 2 + a.seed) * 0.5;
          run = 1.9;
          if (p.state !== 5 || clock > a.until) { a.state = 0; a.other = null; }
        } else if (a.state === 6) {
          // Fugindo do impacto: corre reto para longe, desviando do que não dá para pisar.
          run = 2.3;
          if (clock > a.until) a.state = 0;
        } else if (clock > a.until) {
          a.seed = h3(Math.floor(a.seed) + 1, a.species, 7) * 99991;
          const r = (a.seed % 1000) / 1000;
          a.state = swims || flies ? 1 : GRAZERS.has(name) ? (r < 0.3 ? 1 : r < 0.72 ? 3 : 0) : r < 0.45 ? 1 : 0;
          a.until = clock + 2.5 + ((a.seed % 500) / 100);
          if (a.state === 1) a.heading = a.yaw + ((a.seed % 700) / 700 - 0.5) * 1.8;
        }
        if (a.state !== 4) {
          const dy = Math.atan2(Math.sin(a.heading - a.yaw), Math.cos(a.heading - a.yaw));
          a.yaw += dy * Math.min(1, dt * (run > 1 ? 5 : 2.4));
          const moving = a.state === 1 || a.state === 2 || a.state === 5 || a.state === 6;
          a.gait += ((moving ? 1 : 0) - a.gait) * Math.min(1, dt * 5);
          if (a.gait > 0.02 && dt > 0) {
            const v = speed * a.gait * run;
            a.phase += dt * (5 + 3 * speed) * (run > 1 ? 1.5 : 1);
            const nx = a.x + Math.cos(a.yaw) * v * dt, nz = a.z - Math.sin(a.yaw) * v * dt;
            if (this.walkable(h, nx, nz, swims, flies)) { a.x = nx; a.z = nz; } else a.heading = a.yaw + 2.2;
          }
          if (!swims && !flies && wind[2] > 0.5 && dt > 0) {
            const c = h.place[2], sn = h.place[3], lwx = c * wind[0] - sn * wind[1], lwz = sn * wind[0] + c * wind[1];
            a.x = Math.max(0.3, Math.min(GRID - 1.3, a.x + lwx * wind[2] * dt * 2.5));
            a.z = Math.max(0.3, Math.min(GRID - 1.3, a.z + lwz * wind[2] * dt * 2.5));
          }
          if (!swims && !flies && (h.mask[Math.round(a.z) * GRID + Math.round(a.x)] as number) === 3) this.die(a, false);
          if (flies && dt > 0) a.heading += dt * 0.5;
        }
        // Na tela: para que lado ele anda (o mapa pode estar girado de 90° em 90°).
        const c = this.chartOf(h, a);
        cam.chartToScreen(c.x, c.z, this.p);
        const sx = this.p.x, sy = this.p.y;
        if (sx < -60 || sy < -60 || sx > cam.width + 60 || sy > cam.height + 60) { total++; continue; }
        if (a.state !== 4 && a.gait > 0.2) {
          const dxl = Math.cos(a.yaw), dzl = -Math.sin(a.yaw), p = h.place;
          const dX = p[2] * dxl + p[3] * dzl, dZ = -p[3] * dxl + p[2] * dzl;
          const screenDx = F.ax * dX + F.bx * dZ;
          if (Math.abs(screenDx) > 0.15 * s * 16) a.face = screenDx > 0 ? 1 : -1;
        }
        const grown = (clock - a.born) / GROW_SECONDS;
        const baby = grown < 0.75;
        const fade = a.state === 4 ? Math.max(0, Math.min(1, (BODY_SECONDS - (clock - a.died)) / FADE_SECONDS)) : 1;
        const frame = frameOf(a);
        const size = T.length ? (T[a.species * TRAIT_COUNT + SIZE_TRAIT] as number) : 1;
        void size;
        const r = this.rects[animalSprite(a.species, frame, baby)] as AtlasRect;
        // A águia voa: sombra no chão, desenho mais acima.
        const lift = flies ? 18 * s : 0;
        const fx = Math.round(sx), fy = Math.round(sy);
        if (!swims) { const w = Math.max(2, r.w - 2); this.push(this.shadows, fx + Math.round(((flies ? 6 : 0) + 1) * s), fy, this.rects[BAR] as AtlasRect, false, 1, w, 1, r.ax, 0); }
        if (a.state === 4 && a.blood) {
          const st = this.rects[STAIN] as AtlasRect, grow = Math.min(1, (clock - a.died) / 3);
          if (grow > 0.2) this.push(this.sprites, fx, fy - 0.5 * s, st, a.face < 0, fade * grow);
        }
        this.push(this.sprites, fx, fy - lift, r, a.face < 0, fade);
        total++;
      }
      if (removed) h.members = h.members.filter((m) => m.died !== -1);
    }
    this.drawMythics(clock, dt, cam);
    this.count = total;
  }
}
