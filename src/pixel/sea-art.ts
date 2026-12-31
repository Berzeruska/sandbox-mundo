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
  baleia: { len: 34, half: 4.5, back: ['#3a5068', '#4f6c8a', '#6f8eab', '#a6c0d4'].map(hex), belly: hex('#c8d4dc'), tail: 'fluke', spout: true },
  cachalote: { len: 30, half: 4.2, back: ['#4a3f38', '#62544a', '#806e60', '#a89382'].map(hex), belly: hex('#b8aa9c'), tail: 'fluke', square: true, spout: true },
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
  const o = outline(img, hex('#1b2a36'));
  o.ax = 11; o.ay = 11;
  return o;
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
  // Pedúnculo afinando, depois as duas pás em "Y" abrindo para trás (baleias) ou a meia-lua cheia (tubarão).
  const neck = Math.round(tailLen * 0.45);
  if (L.tail === 'fluke' || L.tail === 'fin') {
    for (let k = 1; k <= neck; k++) img.set(tx - k, ty, mix(L.back[1] as Rgb, WATER, 0.3));
    const span = L.tail === 'fluke' ? Math.max(2, Math.round(half * 1.1)) : Math.max(2, Math.round(half * 1.3));
    for (let v = -span; v <= span; v++) {
      const back = Math.round(Math.abs(v) * (L.tail === 'fluke' ? 0.8 : 0.9)), x1 = tx - neck - back, w2 = Math.max(1, Math.round((tailLen - neck) * (1 - Math.abs(v) / (span + 1))));
      for (let i = 0; i < w2; i++) img.set(x1 - i + (L.tail === 'fin' ? Math.round(Math.abs(v) * 0.4) : 0), ty + v, mix(L.back[Math.abs(v) < span / 2 ? 1 : 0] as Rgb, WATER, 0.25));
    }
  }
  // Braços da lula: saem de trás, ondulando; no bote, vão para a frente.
  if (L.arms) for (let a = 0; a < L.arms[0]; a++) {
    let x = f === 'attack' ? x0 + len : x0, y = mid + (a - (L.arms[0] - 1) / 2) * (1.6 * s + 0.4);
    const dir = f === 'attack' ? 1 : -1, spread = (a - (L.arms[0] - 1) / 2) * 0.22;
    for (let i = 0; i < armLen * (a % 2 ? 0.8 : 1); i++) {
      x += dir; y += spread + Math.sin(i * 0.55 + a + P.sway * 2) * 0.35;
      img.set(Math.round(x), Math.round(y), mix(L.back[i % 3 === 0 ? 2 : 1] as Rgb, WATER, 0.4));
    }
  }
  // Barbatana de cima, inteira fora d'água.
  if (L.fin && !dead) { const fx = x0 + Math.round(len * 0.55); for (let k = 0; k < Math.round(L.fin * s) + 1; k++) for (let i = 0; i <= Math.max(0, Math.round((L.fin * s - k) * 0.6)); i++) img.set(fx + i, Math.round(mid - half) - k, L.back[k > 1 ? 1 : 0] as Rgb); }
  // Esguicho (baleias paradas ou comendo); espuma no nado rápido e no bote.
  if (L.spout && !dead && (f === 'idle' || f === 'eat')) { const sx = x0 + Math.round(len * 0.78); for (let k = 0; k < 6 * s + 2; k++) img.set(sx + (k % 2), Math.round(mid - half) - 1 - k, k > 3 ? FOAM2 : FOAM); }
  // Esteira de espuma atrás do rabo no nado rápido e no bote (fora do corpo).
  if (P.foam) for (let k = 0; k < 6; k++) img.set(x0 - tailLen - 1 - k, Math.round(mid) + (k % 2 ? 1 : -1) * Math.round(k * 0.4), k % 2 ? FOAM2 : FOAM);
  // Boca aberta no bote: uma cunha escura na ponta da frente.
  if (f === 'attack' || f === 'eat') { const mx = x0 + len - 1; for (let k = 0; k < Math.max(2, Math.round(len * 0.14)); k++) for (let v = 0; v <= Math.round(k * 0.5); v++) img.set(mx - k, Math.round(mid + half * 0.15) + v, hex('#2a0e10')); if (f === 'attack') for (let k = 1; k < Math.round(len * 0.14); k += 2) img.set(mx - k, Math.round(mid + half * 0.15), FOAM); }
  const out = outline(img, mix(L.back[0] as Rgb, hex('#0a0d12'), 0.55));
  if (dead) flip(out, Math.round(mid));
  out.ax = x0 + Math.round(len / 2); out.ay = H - 1;
  return out;
}

/** Contorno escuro de 1 pixel em volta do bicho (como os de terra), para destacar da água. */
function outline(src: Img, c: Rgb): Img {
  const o = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    if (src.filled(x, y)) { o.set(x, y, src.get(x, y)); continue; }
    if (src.filled(x - 1, y) || src.filled(x + 1, y) || src.filled(x, y - 1) || src.filled(x, y + 1)) o.set(x, y, c);
  }
  return o;
}

/** Morto: de barriga para cima (espelho vertical em torno da linha do corpo). */
function flip(img: Img, mid: number): void {
  const copy = new Img(img.w, img.h);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.filled(x, y)) copy.set(x, y, img.get(x, y));
  img.d.fill(0);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (copy.filled(x, y)) img.set(x, 2 * mid - y, copy.get(x, y));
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
