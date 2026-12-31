// Bichos do mar em pixel (ordem final, item 8: "bichos do mar são a melhor base" da folha; aqui eles vão para o jogo).
// Vistos de lado e de cima, como os de terra, mas metade debaixo d'água: o dorso fica de fora com a cor dele e o resto do corpo
// sai tingido pela água (mais fundo, mais azul). Os mesmos 10 quadros dos bichos de terra: parado, nadar (4), comer, correr (2),
// atacar e morto (de barriga para cima, boiando). Desenho em código, pixel a pixel; nada de imagem de fora.
import { WATER_DEEP } from './palette';
import { Img } from './raster';
import { hex, type Rgb } from './palette';
import type { BeastFrame } from './beasts';

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const WATER = WATER_DEEP[0] as Rgb;
const FOAM: Rgb = hex('#eef6f8'), FOAM2: Rgb = hex('#c6dce4');

interface SeaLook {
  /** Comprimento e meia altura do corpo (pixels). */
  len: number; half: number;
  /** Tons do dorso (escuro → claro) e da barriga. */
  back: readonly Rgb[]; belly: Rgb;
  tail: 'fluke' | 'fin' | 'arms';
  /** Barbatana de cima, para fora d'água (tubarão). */
  fin?: number;
  /** Cabeça quadrada (cachalote). */
  square?: boolean;
  /** Esguicho no parado e no comer (baleias). */
  spout?: boolean;
  /** Braços (lulas): quantos e comprimento. */
  arms?: [number, number];
}

const LOOK: Readonly<Record<string, SeaLook>> = {
  baleia: { len: 34, half: 4.5, back: ['#26323f', '#33445a', '#46596d', '#62788b'].map(hex), belly: hex('#9fb0bb'), tail: 'fluke', spout: true },
  cachalote: { len: 30, half: 4.2, back: ['#2f2925', '#3f3732', '#544a43', '#6c6058'].map(hex), belly: hex('#8a7d74'), tail: 'fluke', square: true, spout: true },
  tubarao: { len: 18, half: 2.6, back: ['#45525b', '#5b6872', '#75828b', '#97a2a9'].map(hex), belly: hex('#d7dde0'), tail: 'fin', fin: 4 },
  lula: { len: 10, half: 2.2, back: ['#8a5a62', '#a46e76', '#bd858b', '#d6a0a4'].map(hex), belly: hex('#e6c2c2'), tail: 'arms', arms: [6, 6] },
  lulaGigante: { len: 20, half: 3.6, back: ['#5e1a1d', '#7f2829', '#9e3633', '#bd5246'].map(hex), belly: hex('#d68a78'), tail: 'arms', arms: [8, 13] },
};

/** Cardume: um bando de peixinhos de dorso escuro, todos para o mesmo lado. */
function school(f: BeastFrame): Img {
  const img = new Img(22, 12), k = f === 'run1' || f === 'run2' ? 2 : f.startsWith('walk') ? Number(f.slice(4)) : 0;
  const pts = [[2, 3], [6, 2], [10, 4], [14, 2], [17, 5], [4, 7], [8, 8], [12, 7], [16, 9], [19, 7], [7, 5], [13, 10]];
  pts.forEach(([x, y], i) => {
    if (f === 'dead' && i % 3 !== 0) return;
    const dx = Math.round(Math.sin(k * 1.6 + i) * 1), dy = Math.round(Math.cos(k * 1.3 + i * 2) * 0.6);
    const px = (x as number) + dx, py = (y as number) + dy;
    const c = f === 'dead' ? hex('#c9d6d8') : hex('#5f7f90');
    img.set(px, py, mix(c, WATER, 0.2)); img.set(px + 1, py, mix(hex('#9fb8c4'), WATER, 0.25)); img.set(px - 1, py, mix(hex('#c9dce3'), WATER, 0.35));
  });
  img.ax = 11; img.ay = 11;
  return img;
}

/** Quanto o rabo vira em cada quadro (−1 a 1) e o bote (quanto o corpo avança). */
function pose(f: BeastFrame): { sway: number; lunge: number; foam: boolean } {
  switch (f) {
    case 'walk1': return { sway: 0.6, lunge: 0, foam: false };
    case 'walk2': return { sway: 0.15, lunge: 0, foam: false };
    case 'walk3': return { sway: -0.6, lunge: 0, foam: false };
    case 'walk4': return { sway: -0.15, lunge: 0, foam: false };
    case 'run1': return { sway: 1, lunge: 0, foam: true };
    case 'run2': return { sway: -1, lunge: 0, foam: true };
    case 'attack': return { sway: 0.3, lunge: 3, foam: true };
    default: return { sway: 0, lunge: 0, foam: false };
  }
}

function seaBody(L: SeaLook, f: BeastFrame, baby: boolean): Img {
  const s = baby ? 0.55 : 1, len = Math.max(6, Math.round(L.len * s)), half = Math.max(1.5, L.half * s);
  const armLen = L.arms ? Math.round(L.arms[1] * s) : 0, tailLen = L.tail === 'arms' ? armLen : Math.round(6 * s);
  const W = len + tailLen + 8, H = Math.ceil(half * 2) + 12, img = new Img(W, H);
  const dead = f === 'dead', P = pose(f), mid = H - 4 - half, x0 = tailLen + 3 + P.lunge;
  // Linha d'água: acima dela o dorso fica com a cor dele; abaixo, tingido. Morto, a barriga clara boia para cima.
  const surface = mid - half * 0.25;
  for (let u = 0; u < len; u++) {
    const t = u / (len - 1);
    let w = half * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (t > 0.55 ? 1 : 0.65 + t * 0.6);
    if (L.square && t > 0.72) w = half * 0.95;
    const bend = P.sway * (1 - t) ** 2 * 2.2;
    for (let v = -Math.ceil(w); v <= Math.ceil(w); v++) {
      if (Math.abs(v) > w + 0.3) continue;
      const y = Math.round(mid + v + bend), x = x0 + u;
      const l = -v / Math.max(1, w);
      let c: Rgb = dead ? (l > -0.2 ? L.belly : mix(L.back[1] as Rgb, L.belly, 0.4)) : l > 0.55 ? (L.back[3] as Rgb) : l > 0.1 ? (L.back[2] as Rgb) : l > -0.45 ? (L.back[1] as Rgb) : (L.back[0] as Rgb);
      if (!dead && v > w * 0.5) c = mix(c, L.belly, 0.35);
      img.set(x, y, y > surface ? mix(c, WATER, Math.min(0.6, 0.25 + (y - surface) * 0.08)) : c);
    }
  }
  // Olho (escuro, perto da ponta da frente).
  if (!dead && len > 8) img.set(x0 + len - Math.max(2, Math.round(len * 0.12)), Math.round(mid - half * 0.25), hex('#101418'));
  // Rabo: nadadeira em leque (baleias) ou em forquilha (tubarão), que balança.
  const tx = x0, ty = Math.round(mid + P.sway * 2.2);
  if (L.tail === 'fluke') for (let k = 1; k <= tailLen; k++) for (let v = -Math.round(k * 0.7) - 1; v <= Math.round(k * 0.7) + 1; v++) {
    if (k < tailLen - 1 && Math.abs(v) > 1) continue;
    img.set(tx - k, ty + v, mix(L.back[1] as Rgb, WATER, 0.45));
  }
  if (L.tail === 'fin') for (let k = 1; k <= tailLen; k++) { img.set(tx - k, ty - Math.round(k * 0.6), mix(L.back[1] as Rgb, WATER, 0.35)); img.set(tx - k, ty + Math.round(k * 0.5), mix(L.back[1] as Rgb, WATER, 0.5)); }
  // Braços da lula: saem de trás, ondulando; no bote, vão para a frente.
  if (L.arms) for (let a = 0; a < L.arms[0]; a++) {
    let x = f === 'attack' ? x0 + len : x0, y = mid + (a - (L.arms[0] - 1) / 2) * 0.6;
    const dir = f === 'attack' ? 1 : -1;
    for (let i = 0; i < armLen; i++) {
      x += dir; y += Math.sin(i * 0.55 + a + P.sway * 2) * 0.55;
      img.set(Math.round(x), Math.round(y), mix(L.back[i % 3 === 0 ? 2 : 1] as Rgb, WATER, 0.4));
    }
  }
  // Barbatana de cima, inteira fora d'água.
  if (L.fin && !dead) { const fx = x0 + Math.round(len * 0.55); for (let k = 0; k < Math.round(L.fin * s) + 1; k++) for (let i = 0; i <= Math.max(0, Math.round((L.fin * s - k) * 0.6)); i++) img.set(fx + i, Math.round(mid - half) - k, L.back[k > 1 ? 1 : 0] as Rgb); }
  // Esguicho (baleias paradas ou comendo); espuma no nado rápido e no bote.
  if (L.spout && !dead && (f === 'idle' || f === 'eat')) { const sx = x0 + Math.round(len * 0.78); for (let k = 0; k < 6 * s + 2; k++) img.set(sx + (k % 2), Math.round(mid - half) - 1 - k, k > 3 ? FOAM2 : FOAM); }
  if (P.foam || dead) for (let k = 0; k < len; k += 2) img.set(x0 + k + (dead ? 0 : 1), Math.round(surface) + 1, (k / 2) % 2 ? FOAM2 : FOAM);
  img.ax = x0 + Math.round(len / 2); img.ay = H - 1;
  return img;
}

const cache = new Map<string, Img>();

/** Desenho de um bicho do mar num quadro (adulto ou filhote). */
export function seaFrame(id: string, f: BeastFrame, baby: boolean): Img {
  const key = `${id}:${f}:${baby ? 1 : 0}`;
  let img = cache.get(key);
  if (img) return img;
  img = id === 'cardume' ? school(f) : seaBody(LOOK[id] as SeaLook, f, baby);
  cache.set(key, img);
  return img;
}

export function hasSea(id: string): boolean { return id === 'cardume' || id in LOOK; }
