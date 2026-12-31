/**
 * Guerra na vista de perto (M6): os exércitos viram soldados um por um (um desenhado para cada tantos do número), em fileiras viradas
 * para o inimigo, marchando, parados na trincheira ou atirando (clarão no cano); caídos entre as linhas na batalha. As trincheiras são
 * desenhos de chão (de pé na tela, como as crateras), com a vala de lado para o inimigo e o mato conforme a idade.
 * Só desenho: a simulação está em `src/world/war.ts`. O lugar de cada soldado sai do id do exército (fixo).
 */
import { WAR, type AtlasRect } from './atlas';
import { h3 } from './raster';
import { SPRITE_FLOATS, type SpriteList } from './renderer';
import { soldierIndex, TRENCH_ANGLES, trenchIndex } from './war-art';
import type { ViewCamera } from '../render/view-camera';

export interface ArmyView {
  /** Célula do exército (para achar a água em volta nos pedaços). */
  cell: number;
  id: number; x: number; z: number; hue: number; soldiers: number;
  fighting: boolean; trench: boolean; retreat: boolean;
  /** Para onde olha (o inimigo mais perto), no plano; sem inimigo, o próprio lugar. */
  fx: number; fz: number;
}
export interface TrenchView { id: number; x: number; z: number; fx: number; fz: number; stage: number }

/** Um soldado desenhado para cada tantos do número; no máximo tantos por exército. */
const PER_SOLDIER = 20, MAX_SOLDIERS = 48;
/** Meio comprimento da vala em células finas (o desenho tem 170 pixels de arte, 16 por célula). */
const TRENCH_HALF = 4.6;
/** Meio comprimento da vala no desenho (pixels de arte; `src/pixel/war-art.ts`). */
const TRENCH_ART = 85;

interface Piece { sx: number; sy: number; r: AtlasRect; flip: boolean }

export class PixelArmies {
  armies: ArmyView[] = [];
  trenches: TrenchView[] = [];
  private p = { x: 0, y: 0 };
  private q = { x: 0, y: 0 };
  private pieces: Piece[] = [];
  /** Água a (dx, dz) células finas do plano a partir da célula? (Quem dá é o mundo em pixel; sem ele, nunca.) */
  water: (cell: number, dx: number, dz: number) => boolean = () => false;

  constructor(private rects: readonly AtlasRect[]) {}

  set(armies: ArmyView[], trenches: TrenchView[]): void { this.armies = armies; this.trenches = trenches; }

  /** O eixo da vala na tela: de lado para o inimigo. Devolve o ângulo (0–180°) em passos do desenho. */
  private axis(cam: ViewCamera, x: number, z: number, fx: number, fz: number): number {
    cam.chartToScreen(x, z, this.p); cam.chartToScreen(fx, fz, this.q);
    const dx = this.q.x - this.p.x, dy = this.q.y - this.p.y;
    if (Math.abs(dx) + Math.abs(dy) < 1e-6) return 0;
    const a = Math.atan2(dy, dx) + Math.PI / 2;
    return ((Math.round((a / Math.PI) * TRENCH_ANGLES) % TRENCH_ANGLES) + TRENCH_ANGLES) % TRENCH_ANGLES;
  }

  /** A trincheira em que o exército está (a mais perto, até 3 células finas). */
  private trenchAt(x: number, z: number): TrenchView | null {
    let best: TrenchView | null = null, bd = 9;
    for (const t of this.trenches) { const d = (t.x - x) ** 2 + (t.z - z) ** 2; if (d < bd) { bd = d; best = t; } }
    return best;
  }

  /** As trincheiras como desenhos de chão (por baixo das crateras e das plantas). */
  trenchDecals(cam: ViewCamera, L: SpriteList): void {
    for (const t of this.trenches) {
      cam.chartToScreen(t.x, t.z, this.p);
      const sx = Math.round(this.p.x), sy = Math.round(this.p.y);
      if (sx < -500 || sy < -400 || sx > cam.width + 500 || sy > cam.height + 400) continue;
      const k = this.axis(cam, t.x, t.z, t.fx, t.fz);
      push(L, sx, sy, this.rects[WAR.trench + trenchIndex(k, t.stage)] as AtlasRect, false);
    }
  }

  update(clock: number, cam: ViewCamera, sprites: SpriteList): void {
    const out = this.pieces;
    out.length = 0;
    for (const a of this.armies) {
      cam.chartToScreen(a.x, a.z, this.p);
      if (this.p.x < -400 || this.p.y < -400 || this.p.x > cam.width + 400 || this.p.y > cam.height + 400) continue;
      // Direção do inimigo no plano (unitária) e o lado (perpendicular).
      let ux = a.fx - a.x, uz = a.fz - a.z;
      const len = Math.hypot(ux, uz);
      if (len < 1e-6) { ux = 0; uz = -1; } else { ux /= len; uz /= len; }
      if (a.retreat) { ux = -ux; uz = -uz; }
      const vx = -uz, vz = ux;
      cam.chartToScreen(a.x + ux, a.z + uz, this.q);
      const faceLeft = this.q.x < this.p.x;
      const n = Math.max(3, Math.min(MAX_SOLDIERS, Math.round(a.soldiers / PER_SOLDIER)));
      const at = (dx: number, dz: number): { x: number; y: number } => { cam.chartToScreen(a.x + dx, a.z + dz, this.p); return { x: Math.round(this.p.x), y: Math.round(this.p.y) }; };
      const add = (dx: number, dz: number, frame: number, flip: boolean): void => {
        const s = at(dx, dz);
        out.push({ sx: s.x, sy: s.y, r: this.rects[WAR.soldier + soldierIndex(a.hue < 0 ? 0 : a.hue, frame)] as AtlasRect, flip });
      };
      // Na trincheira: os soldados vão ao longo da vala no mesmo ângulo do desenho dela (na tela), um pouco atrás do meio.
      const tr = a.trench ? this.trenchAt(a.x, a.z) : null;
      if (tr) {
        const k = this.axis(cam, tr.x, tr.z, tr.fx, tr.fz), th = (k * Math.PI) / TRENCH_ANGLES, s = cam.frame().s;
        cam.chartToScreen(tr.x, tr.z, this.p);
        const ox = this.p.x, oy = this.p.y, c = Math.cos(th), sn = Math.sin(th), front = c >= 0 ? 1 : -1;
        // A parede de tiro é o lado da vala virado para o inimigo (na tela).
        cam.chartToScreen(tr.fx, tr.fz, this.q);
        const toward = ((this.q.x - ox) * -sn + (this.q.y - oy) * c) * front >= 0 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          // Espaço desigual: uns juntos, outros com vão; um em cada cinco lugares fica vazio.
          if (h3(a.id, i, 525) < 0.2) continue;
          const u = ((i + 0.5 + (h3(a.id, i, 521) - 0.5) * 1.1) / n - 0.5) * TRENCH_ART * 1.7;
          const v = (toward * 3 + (h3(a.id, i, 523) - 0.5) * 2) * front;
          // Os ombros na linha do meio da vala (o resto do corpo fica abaixo da borda).
          const sx = Math.round(ox + (u * c - v * sn) * s), sy = Math.round(oy + (u * sn + v * c) * s) + Math.round(2 * s);
          // Parado, uns de fuzil apontado e outros não; atirando, cada um no seu tempo.
          let frame = h3(a.id, i, 527) < 0.35 ? 6 : 5;
          if (a.fighting) {
            const t = (clock * (0.5 + h3(a.id, i, 529) * 0.7) + h3(a.id, i, 507)) % 1;
            frame = t < 0.35 ? 6 : 5;
            if (t < 0.06) out.push({ sx: sx + Math.round((faceLeft ? -11 : 11) * s), sy: sy - Math.round(3 * s), r: this.rects[WAR.muzzle] as AtlasRect, flip: faceLeft });
          }
          out.push({ sx, sy, r: this.rects[WAR.soldier + soldierIndex(a.hue < 0 ? 0 : a.hue, frame)] as AtlasRect, flip: faceLeft });
        }
        continue;
      }
      const cols = a.trench ? n : Math.ceil(Math.sqrt(n * 2.5)), rows = Math.ceil(n / cols);
      for (let i = 0; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        // Na trincheira, espalhados ao longo da vala; fora dela, em fileiras (a da frente para o inimigo).
        const side = a.trench ? ((c + 0.5) / cols - 0.5) * 2 * TRENCH_HALF * 0.9 : (c - (cols - 1) / 2) * 0.75 + (h3(a.id, i, 501) - 0.5) * 0.3;
        const back = a.trench ? (h3(a.id, i, 503) - 0.5) * 0.25 : -r * 0.9 + (h3(a.id, i, 505) - 0.5) * 0.3 + (rows - 1) * 0.45;
        let dx = vx * side + ux * back, dz = vz * side + uz * back;
        let frame = 0;
        if (a.fighting) {
          // Atirando em tempos desencontrados; o clarão sai do cano por um instante.
          const t = (clock * 0.8 + h3(a.id, i, 507)) % 1;
          frame = t < 0.35 ? 3 : 0;
          if (t < 0.06) {
            const s = at(dx + ux * 0.55, dz + uz * 0.55);
            out.push({ sx: s.x + Math.round((faceLeft ? -10 : 10) * cam.frame().s), sy: s.y - Math.round(7 * cam.frame().s), r: this.rects[WAR.muzzle] as AtlasRect, flip: faceLeft });
          }
        } else if (!a.trench) {
          // Marchando: andam juntos para a frente (o passo é só desenho; quem anda de verdade é o exército).
          frame = 1 + (Math.floor(clock * 5 + i * 0.5) % 2);
          const sway = Math.sin(clock * 2 + i) * 0.08;
          dx += vx * sway; dz += vz * sway;
        }
        // Ninguém fica de pé na água: quem cairia no rio vai para trás da linha, onde houver chão.
        if (this.water(a.cell, dx, dz)) {
          let moved = false;
          for (let t = 1; t <= 4 && !moved; t++) for (const sg of [1, -1]) {
            const nx = dx - ux * t * 0.8 + vx * sg * t * 0.4, nz = dz - uz * t * 0.8 + vz * sg * t * 0.4;
            if (!this.water(a.cell, nx, nz)) { dx = nx; dz = nz; moved = true; break; }
          }
          if (!moved) continue;
        }
        add(dx, dz, frame, faceLeft);
      }
      // Caídos na batalha: na frente da linha, fixos pelo id.
      if (a.fighting) for (let k = 0; k < Math.min(6, Math.ceil(n / 6)); k++) {
        const f = 1.2 + h3(a.id, k, 511) * 2.2, s = (h3(a.id, k, 513) - 0.5) * cols * 0.75;
        if (!this.water(a.cell, ux * f + vx * s, uz * f + vz * s)) add(ux * f + vx * s, uz * f + vz * s, 4, h3(a.id, k, 515) < 0.5);
      }
    }
    out.sort((a, b) => a.sy - b.sy || a.sx - b.sx);
    for (const q of out) push(sprites, q.sx, q.sy, q.r, q.flip);
  }
}

function push(list: SpriteList, sx: number, sy: number, r: AtlasRect, flip: boolean): void {
  if ((list.count + 1) * SPRITE_FLOATS > list.data.length) { const n = new Float32Array(list.data.length * 2); n.set(list.data); (list as { data: Float32Array }).data = n; }
  const d = list.data, o = list.count * SPRITE_FLOATS;
  d[o] = sx; d[o + 1] = sy; d[o + 2] = r.x; d[o + 3] = r.y; d[o + 4] = r.w; d[o + 5] = r.h; d[o + 6] = r.ax; d[o + 7] = r.ay; d[o + 8] = flip ? 1 : 0; d[o + 9] = 1;
  list.count++;
}
