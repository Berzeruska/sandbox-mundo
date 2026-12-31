import { hex, type Rgb } from './palette';
import { Img, rng } from './raster';

/**
 * Plantas em pixel de arte, desenhadas em código (`docs/M3-estilo.md`, item 6): copas em massas, 3 ou 4 tons, luz em cima e escuro embaixo,
 * sem contorno. Tamanhos do vídeo: acácia ~32×27, pinheiro ~18×34. Cada espécie tem 4 estados (muda, adulta, seca e queimada) e algumas variantes.
 */
export const PLANT_KINDS = ['acacia', 'baobab', 'pine', 'snowPine', 'oak', 'midTree', 'tropical', 'palm', 'mangrove', 'cactusTall', 'cactusLow', 'shrub', 'berryShrub', 'desertShrub', 'tundraShrub', 'moss', 'tallGrass', 'flowers', 'savannaGrass', 'reedClump', 'rock', 'sandRock', 'boulder', 'pillar', 'butte', 'mesa', 'doline'] as const;
export type PlantKind = (typeof PLANT_KINDS)[number];
/** `fallen`: árvore derrubada pelo impacto, deitada com a copa seca; `stump`: toco quebrado (ordem final, item 4). */
export const PLANT_STATES = ['adult', 'young', 'dry', 'burned', 'fallen', 'stump'] as const;
export type PlantState = (typeof PLANT_STATES)[number];
export const PLANT_VARIANTS = 3;

const T = (...s: string[]): Rgb[] => s.map(hex);
const TRUNK = T('#4a3428', '#5e4434', '#6e5240');
const CHAR = T('#262321', '#34302c', '#45403a');
const DRY = T('#6b5832', '#86703f', '#a08a50', '#b7a163');

interface Blob { cx: number; cy: number; rx: number; ry: number }

/**
 * Copa em massas: cada massa é uma elipse irregular com luz vinda de cima e da esquerda. As massas de baixo cobrem as de cima,
 * e a borda de cima delas fica clara contra o escuro da de trás: é o andar das copas do vídeo.
 */
function canopy(img: Img, blobs: readonly Blob[], tones: readonly Rgb[], seed: number, rough = 0.32): void {
  const r = rng(seed);
  const order = [...blobs].sort((a, b) => a.cy - b.cy);
  const owner = new Int16Array(img.w * img.h).fill(-1);
  const jag = new Float32Array(img.w * img.h);
  for (let i = 0; i < jag.length; i++) jag[i] = r();
  order.forEach((b, i) => {
    for (let y = Math.floor(b.cy - b.ry - 1); y <= Math.ceil(b.cy + b.ry + 1); y++) for (let x = Math.floor(b.cx - b.rx - 1); x <= Math.ceil(b.cx + b.rx + 1); x++) {
      if (x < 0 || y < 0 || x >= img.w || y >= img.h) continue;
      const dx = (x + 0.5 - b.cx) / b.rx, dy = (y + 0.5 - b.cy) / b.ry;
      if (dx * dx + dy * dy < 1 + ((jag[y * img.w + x] as number) - 0.5) * rough * 2) owner[y * img.w + x] = i;
    }
  });
  const n = tones.length;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const i = owner[y * img.w + x] as number;
    if (i < 0) continue;
    const b = order[i] as Blob;
    const nx = (x + 0.5 - b.cx) / b.rx, ny = (y + 0.5 - b.cy) / b.ry;
    let light = -0.42 * nx - 0.9 * ny + ((jag[y * img.w + x] as number) - 0.5) * 0.3;
    // Embaixo de uma massa da frente, a de trás fica na sombra dela.
    const below = y + 1 < img.h ? (owner[(y + 1) * img.w + x] as number) : -1;
    if (below > i) light -= 0.5;
    if (below < 0) light -= 0.45;
    const k = Math.max(0, Math.min(n - 1, Math.floor((light + 0.95) / 1.9 * n)));
    img.set(x, y, tones[k] as Rgb);
  }
}

function trunk(img: Img, x: number, y0: number, y1: number, w: number, tones: readonly Rgb[] = TRUNK): void {
  for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) img.set(x + i, y, (i === 0 ? tones[2] : i === w - 1 ? tones[0] : tones[1]) as Rgb);
}

function newPlant(w: number, h: number, ax: number): Img {
  const img = new Img(w, h);
  img.ax = ax; img.ay = h - 1;
  return img;
}

/** Copa da espécie no estado dado: seca troca os tons; queimada tira a copa. */
function leaves(state: PlantState, tones: readonly Rgb[]): readonly Rgb[] {
  return state === 'dry' ? DRY : tones;
}

function acacia(state: PlantState, v: number, s: number): Img {
  const W = Math.round(32 * s), H = Math.round(27 * s), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(101 + v * 7), cx = W / 2 + (r() - 0.5) * 2 * s;
  const top = 1 * s, trunkTop = 12 * s;
  const tr = state === 'burned' ? CHAR : TRUNK;
  // Tronco curto e grosso; por baixo da copa, os galhos abrem em leque (como no vídeo).
  trunk(img, Math.floor(cx) - 1, Math.round(trunkTop + 3 * s), H - 1, Math.max(2, Math.round(3 * s)), tr);
  const fork = Math.round(trunkTop + 4 * s);
  img.line(cx - 1, fork, cx - 9 * s, trunkTop, tr[0] as Rgb);
  img.line(cx + 1, fork, cx + 8 * s, trunkTop, tr[0] as Rgb);
  img.line(cx - 1, fork + 1, cx - 5 * s, trunkTop + 1, tr[1] as Rgb);
  img.line(cx, fork - 1, cx + 3 * s, trunkTop, tr[1] as Rgb);
  img.line(cx, fork, cx - 1 * s, trunkTop, tr[0] as Rgb);
  if (state === 'burned') {
    img.line(cx - 9 * s, trunkTop, cx - 12 * s, trunkTop - 3 * s, tr[0] as Rgb);
    img.line(cx + 8 * s, trunkTop, cx + 11 * s, trunkTop - 3 * s, tr[0] as Rgb);
    return img;
  }
  // Copa larga e chata, em camadas: claro em cima, escuro embaixo.
  const blobs: Blob[] = [
    { cx: cx + (r() - 0.5) * 3 * s, cy: top + 2.8 * s, rx: (8.5 + r() * 2) * s, ry: 2.6 * s },
    { cx: cx - 7 * s, cy: top + 5.6 * s, rx: (7.5 + r() * 1.5) * s, ry: 3.2 * s },
    { cx: cx + 7.5 * s, cy: top + 5.4 * s, rx: (7.5 + r() * 1.5) * s, ry: 3.2 * s },
    { cx: cx + (r() - 0.5) * 2 * s, cy: top + 8.4 * s, rx: (13.5 + r()) * s, ry: 3 * s },
  ];
  canopy(img, blobs, leaves(state, T('#3c3c22', '#55552c', '#6b6b33', '#8e8a42', '#a29c50')), 103 + v * 11, 0.24);
  return img;
}

function baobab(state: PlantState, v: number, s: number): Img {
  const W = Math.round(26 * s), H = Math.round(32 * s), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(201 + v * 5), cx = W / 2;
  const bark = state === 'burned' ? CHAR : T('#6f5f52', '#837262', '#988676');
  // Tronco grosso que afina para cima.
  for (let y = Math.round(10 * s); y < H; y++) {
    const t = (y - 10 * s) / (H - 10 * s), half = (2 + 3.6 * Math.pow(t, 0.7)) * s;
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const u = (x - (cx - half)) / (2 * half);
      img.set(x, y, (u < 0.28 ? bark[2] : u > 0.75 ? bark[0] : bark[1]) as Rgb);
    }
  }
  for (const [dx, dy] of [[-7, -3], [-3, -5], [3, -5], [7, -2]] as const) img.line(cx, 11 * s, cx + dx * s, (11 + dy) * s, bark[0] as Rgb);
  if (state === 'burned') return img;
  canopy(img, [
    { cx: cx - 7 * s, cy: 5.5 * s, rx: 4.5 * s, ry: 2.6 * s },
    { cx: cx + 1 * s, cy: 4 * s, rx: 5 * s, ry: 2.8 * s },
    { cx: cx + 7.5 * s, cy: 6.5 * s, rx: 4.2 * s, ry: 2.4 * s },
    { cx: cx + (r() - 0.5) * 3 * s, cy: 7.5 * s, rx: 6 * s, ry: 2.2 * s },
  ], leaves(state, T('#55663a', '#6f8145', '#8c9b55', '#a3ae66')), 207 + v, 0.3);
  return img;
}

function pine(state: PlantState, v: number, s: number, snow: boolean): Img {
  const W = Math.round(18 * s) | 1, H = Math.round(34 * s), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(301 + v * 13), cx = Math.floor(W / 2) + 0.5;
  const bottom = Math.round(29 * s), tiers = 5;
  const tr = state === 'burned' ? CHAR : TRUNK;
  trunk(img, Math.floor(cx) - 1, bottom - 2, H - 1, 2, tr);
  if (state === 'burned') {
    trunk(img, Math.floor(cx) - 1, Math.round(2 * s), bottom, 2, tr);
    for (let t = 1; t < tiers; t++) {
      const y = Math.round(2 * s + (t / tiers) * (bottom - 2 * s));
      const len = 1.5 + t * 1.2 * s;
      img.line(cx - 1, y, cx - 1 - len, y + 1 + t * 0.4, tr[0] as Rgb);
      img.line(cx, y + 1, cx + len, y + 2 + t * 0.4, tr[0] as Rgb);
    }
    return img;
  }
  const tones = leaves(state, T('#1b2f27', '#223a30', '#2e4738', '#3b533f', '#4b6650'));
  const n = tones.length;
  const jag = rng(305 + v);
  for (let y = 0; y < bottom; y++) {
    const g = y / bottom, tierPos = (g * tiers) % 1, tier = Math.floor(g * tiers);
    const base = (1 + g * 7.6) * s, half = Math.max(0.6, base * (0.5 + 0.5 * tierPos) + (jag() - 0.5) * 1.1);
    for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
      const dx = (x + 0.5 - cx) / half;
      if (Math.abs(dx) > 1) continue;
      let light = -0.75 * dx + (0.5 - tierPos) * 0.7 + (r() - 0.5) * 0.6;
      if (tierPos > 0.8) light -= 0.6;
      const k = Math.max(0, Math.min(n - 1, Math.floor((light + 1.1) / 2.2 * n)));
      img.set(x, y, tones[k] as Rgb);
      if (snow && state !== 'dry' && tierPos < 0.28 + jag() * 0.12 && dx < 0.55 && y > 0) img.set(x, y, (tier % 2 ? hex('#e6eef1') : hex('#f2f8fa')));
    }
  }
  return img;
}

function roundTree(state: PlantState, v: number, s: number, W0: number, H0: number, tones: readonly Rgb[], seed: number): Img {
  const W = Math.round(W0 * s), H = Math.round(H0 * s), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(seed + v * 17), cx = W / 2 + (r() - 0.5) * 2 * s;
  const tr = state === 'burned' ? CHAR : TRUNK;
  const crown = H0 * 0.62 * s;
  trunk(img, Math.floor(cx) - 1, Math.round(crown - 3 * s), H - 1, Math.max(2, Math.round(3 * s)), tr);
  img.line(cx, crown, cx - W * 0.22, crown - 5 * s, tr[0] as Rgb);
  img.line(cx, crown, cx + W * 0.24, crown - 6 * s, tr[0] as Rgb);
  if (state === 'burned') { img.line(cx, crown - 2, cx, 3 * s, tr[0] as Rgb); return img; }
  const R = W0 * 0.42 * s, cy = crown * 0.55;
  const blobs: Blob[] = [];
  const count = 6 + Math.floor(r() * 3);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + r(), d = R * (0.35 + r() * 0.35);
    blobs.push({ cx: cx + Math.cos(a) * d, cy: cy + Math.sin(a) * d * 0.75, rx: R * (0.45 + r() * 0.2), ry: R * (0.42 + r() * 0.18) });
  }
  blobs.push({ cx, cy, rx: R * 0.7, ry: R * 0.65 });
  canopy(img, blobs, leaves(state, tones), seed + v * 31, 0.3);
  return img;
}

function palm(state: PlantState, v: number, s: number): Img {
  const W = Math.round(18 * s), H = Math.round(26 * s), img = newPlant(W, H, Math.round(W * 0.45));
  const r = rng(401 + v * 3), bend = (r() - 0.3) * 3 * s;
  const bark = state === 'burned' ? CHAR : T('#6e5a40', '#8a7350', '#a38b62');
  let top = { x: 0, y: 0 };
  for (let y = H - 1; y > 6 * s; y--) {
    const t = (H - 1 - y) / (H - 7 * s), x = W * 0.45 + bend * t * t;
    img.set(x, y, (y % 3 === 0 ? bark[0] : bark[1]) as Rgb);
    img.set(x + 1, y, (y % 3 === 0 ? bark[1] : bark[2]) as Rgb);
    top = { x, y };
  }
  if (state === 'burned') return img;
  const fr = leaves(state, T('#365f2a', '#4b7c36', '#62983f', '#7fb04d'));
  const fronds: readonly (readonly [number, number])[] = [[-1, -0.25], [-0.8, 0.45], [-0.3, -0.85], [0.35, -0.8], [0.85, 0.4], [1, -0.2], [0.1, 0.6]];
  for (const [fx, fy] of fronds) {
    const len = (6 + r() * 2.5) * s;
    for (let i = 0; i <= len; i++) {
      const t = i / len, x = top.x + 1 + fx * i, y = top.y + fy * i * 0.6 + t * t * 4 * s;
      const k = t < 0.3 ? 3 : t < 0.65 ? 2 : 1;
      img.set(x, y, fr[k] as Rgb);
      if (t > 0.15 && t < 0.85) img.set(x, y + 1, fr[k - 1] as Rgb);
    }
  }
  img.rect(Math.round(top.x), Math.round(top.y) - 1, 2, 2, fr[2] as Rgb);
  return img;
}

function mangrove(state: PlantState, v: number, s: number): Img {
  const img = roundTree(state, v, s, 20, 22, T('#26402a', '#335536', '#456b43', '#5a8150'), 501);
  const r = rng(511 + v), base = img.h - 1, cx = img.ax;
  // Raízes em arco, acima da água.
  for (let i = -2; i <= 2; i++) img.line(cx + i * 0.6, base - 5 * s, cx + i * 2.4 * s + (r() - 0.5), base, TRUNK[0] as Rgb);
  return img;
}

function cactus(state: PlantState, v: number, s: number, tall: boolean): Img {
  const W = Math.round((tall ? 9 : 7) * s) | 1, H = Math.round((tall ? 15 : 6) * s), img = newPlant(W, H, Math.floor(W / 2));
  const g = state === 'burned' ? CHAR : state === 'dry' ? T('#6f6a40', '#878152', '#9e9763') : T('#3f6b3c', '#548548', '#6c9e57');
  const cx = Math.floor(W / 2);
  if (!tall) {
    for (let y = 1; y < H; y++) for (let x = cx - 2; x <= cx + 2; x++) if (!(y === 1 && Math.abs(x - cx) === 2)) img.set(x, y, (x < cx ? g[2] : x > cx ? g[0] : g[1]) as Rgb);
    img.set(cx, 0, hex('#d8a6c0'));
    return img;
  }
  for (let y = 0; y < H; y++) { img.set(cx - 1, y, g[2] as Rgb); img.set(cx, y, g[1] as Rgb); img.set(cx + 1, y, g[0] as Rgb); }
  img.clear(cx - 1, 0); img.clear(cx + 1, 0);
  const arm = (dir: number, y: number, up: number): void => {
    for (let i = 1; i <= 3; i++) img.set(cx + dir * (1 + i), y, g[1] as Rgb);
    for (let i = 0; i < up; i++) { img.set(cx + dir * 4, y - i, g[dir < 0 ? 2 : 0] as Rgb); img.set(cx + dir * 3, y - i - 1, g[1] as Rgb); }
  };
  arm(-1, Math.round(8 * s) + (v % 2), 4);
  arm(1, Math.round(6 * s) + (v % 3), 3);
  return img;
}

function bush(state: PlantState, v: number, s: number, W0: number, H0: number, tones: readonly Rgb[], seed: number, berries = false): Img {
  const W = Math.max(3, Math.round(W0 * s)), H = Math.max(3, Math.round(H0 * s)), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(seed + v * 7);
  if (state === 'burned') {
    for (let i = 0; i < 4; i++) img.line(W / 2, H - 1, W / 2 + (r() - 0.5) * W, H - 1 - r() * H * 0.8, CHAR[i % 2] as Rgb);
    return img;
  }
  canopy(img, [
    { cx: W * 0.32, cy: H * 0.6, rx: W * 0.32, ry: H * 0.42 },
    { cx: W * 0.66, cy: H * 0.58, rx: W * 0.33, ry: H * 0.44 },
    { cx: W * 0.5, cy: H * 0.42, rx: W * 0.34, ry: H * 0.4 },
  ], leaves(state, tones), seed + v, 0.35);
  if (berries && state === 'adult') for (let i = 0; i < 3 + v; i++) img.tint(Math.floor(r() * W), Math.floor(r() * H * 0.8), i % 2 ? hex('#b8322c') : hex('#d4483a'));
  return img;
}

function grassTuft(state: PlantState, v: number, s: number, tones: readonly Rgb[], seed: number, tall: number): Img {
  const W = Math.max(3, Math.round(7 * s)), H = Math.max(3, Math.round(tall * s)), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(seed + v * 5), t = state === 'burned' ? CHAR : leaves(state, tones);
  const blades = 4 + Math.floor(r() * 3);
  for (let i = 0; i < blades; i++) {
    const x0 = W / 2 + (r() - 0.5) * 2, lean = (i / (blades - 1) - 0.5) * W * 0.9, len = H * (0.55 + r() * 0.45);
    img.line(x0, H - 1, x0 + lean, H - len, t[1 + (i % (t.length - 1))] as Rgb);
  }
  img.set(W / 2, H - 1, t[0] as Rgb);
  return img;
}

function flowers(state: PlantState, v: number, s: number): Img {
  const img = grassTuft(state, v, s, T('#3d6430', '#4f7b3a', '#679446'), 701, 5);
  if (state !== 'adult' && state !== 'young') return img;
  const r = rng(707 + v), petals = [hex('#e8d24a'), hex('#e07a3c'), hex('#f2f0e6'), hex('#c95a8a')];
  for (let i = 0; i < 3; i++) img.set(1 + Math.floor(r() * (img.w - 2)), Math.floor(r() * 2), petals[(v + i) % petals.length] as Rgb);
  return img;
}

function reeds(state: PlantState, v: number, s: number): Img {
  const W = Math.max(3, Math.round(7 * s)), H = Math.max(4, Math.round(10 * s)), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(801 + v), t = state === 'burned' ? CHAR : leaves(state, T('#4c6234', '#5f7a3e', '#78924c'));
  for (let i = 0; i < 5; i++) {
    const x = 1 + Math.floor(r() * (W - 2)), top = Math.floor(r() * H * 0.4);
    img.line(x, H - 1, x + (r() - 0.5) * 1.5, top, t[i % t.length] as Rgb);
    if (state === 'adult' && i % 2 === 0) { img.set(x, top, hex('#6a4a2c')); img.set(x, top + 1, hex('#7d5733')); }
  }
  return img;
}

function rock(v: number, s: number, tones: readonly Rgb[], W0: number, H0: number, seed: number): Img {
  const W = Math.max(3, Math.round(W0 * s)), H = Math.max(2, Math.round(H0 * s)), img = newPlant(W, H, Math.floor(W / 2));
  const r = rng(seed + v * 3);
  const cx = W / 2, cy = H * 0.62, rx = W / 2, ry = H * 0.62;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy > 1 + (r() - 0.5) * 0.35) continue;
    const light = -0.5 * dx - 0.9 * dy + (r() - 0.5) * 0.3;
    img.set(x, y, tones[Math.max(0, Math.min(tones.length - 1, Math.floor((light + 1) / 2 * tones.length)))] as Rgb);
  }
  return img;
}

/**
 * Formas do relevo de perto (M8, `docs/M8-especificacao.md` item 6; inspiradas nas paisagens da lista do usuário, desenho nosso):
 * pilar de arenito, morro testemunho e mesa (camadas de rocha em faixas, luz da esquerda, topo plano visto de cima) e a dolina do
 * carste (funil no chão). `SANDSTONE`: do escuro ao claro.
 */
const SANDSTONE = T('#5e3a2a', '#7a4a32', '#9a5e3c', '#b8764a', '#cf9460', '#e0b07a');
const CAP = T('#8c7a4e', '#a38f5c', '#b9a56c');

/**
 * Contorno recortado: para cada ângulo, quanto o raio encolhe ou cresce (lóbulos e ombros, sem elipse perfeita). Mesmo valor para o
 * topo e para a parede embaixo dele, para o paredão seguir o recorte do topo.
 */
function lobes(v: number, seed: number): (u: number) => number {
  const r = rng(seed + v * 7), a = r() * 6.28, b = r() * 6.28, c = r() * 6.28, k = 0.1 + r() * 0.08;
  return (u) => 1 + k * Math.sin(u * 6.28 * 1.5 + a) + 0.07 * Math.sin(u * 6.28 * 3 + b) + 0.04 * Math.sin(u * 6.28 * 7 + c);
}

/**
 * Paredão em camadas entre y0 e y1. `half(y)` é a meia largura e `edge(u)` o recorte (u de 0 na esquerda a 1 na direita). Faixas de
 * espessura variada, quebradas em trechos; reentrâncias (sulcos verticais escuros) e saliências claras; luz da esquerda.
 */
function cliff(img: Img, cx: number, y0: number, y1: number, half: (y: number) => number, edge: (u: number) => number, seed: number): void {
  const r = rng(seed);
  // Faixas: espessura de 2 a 5 linhas, cada uma com um tom de base.
  const bandOf = new Int8Array(y1 - y0 + 2);
  for (let y = y0, b = 0; y <= y1 + 1; b++) { const t = 2 + Math.floor(r() * 4), tone = r() < 0.35 ? -1 : r() < 0.3 ? 1 : 0; for (let k = 0; k < t && y <= y1 + 1; k++, y++) bandOf[y - y0] = k === t - 1 ? tone - 1 : tone; }
  // Sulcos verticais: posições (0–1) e largura.
  const grooves = Array.from({ length: 2 + Math.floor(r() * 6) }, () => ({ u: 0.06 + r() * 0.88, w: 0.008 + r() * 0.04, top: r() * 0.7 }));
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0), hw = half(y);
    // O recorte do lado esquerdo e do direito acompanha o do topo.
    // Ombros: a beira entra e sai um pouco de uma linha para outra.
    const left = cx - hw * edge(0.25) - 1.6 * Math.sin(y * 0.41 + seed) - 0.8 * Math.sin(y * 1.3 + seed * 2), right = cx + hw * edge(0.75) + 1.6 * Math.sin(y * 0.37 + seed * 3) + 0.8 * Math.cos(y * 1.1 + seed);
    for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
      if (x < 0 || x >= img.w) continue;
      const u = (x + 0.5 - left) / Math.max(1, right - left);
      let k = 4 - Math.floor(u * 3.4) + (bandOf[y - y0] as number);
      // Faixa quebrada: um trecho dela puxa um tom.
      if (((x * 7 + (y >> 1) * 13 + seed) % 23) < 3) k += 1;
      for (const g of grooves) if (Math.abs(u - g.u) < g.w && t > g.top) k -= 2;
      if (r() < 0.08) k -= 1;
      if (x === Math.floor(left)) k = 5;
      if (x >= Math.ceil(right) - 1) k = 0;
      img.set(x, y, SANDSTONE[Math.max(0, Math.min(5, k))] as Rgb);
    }
  }
}
/** Topo plano visto de cima, com o contorno em lóbulos: capim seco, pontos de mato e a beira clara (luz) ou escura. */
function cap(img: Img, cx: number, cy: number, rx: number, ry: number, edge: (u: number) => number, seed: number): void {
  const r = rng(seed);
  for (let y = Math.floor(cy - ry * 1.3); y <= Math.ceil(cy + ry * 1.3); y++) for (let x = Math.floor(cx - rx * 1.3); x <= Math.ceil(cx + rx * 1.3); x++) {
    if (x < 0 || y < 0 || x >= img.w || y >= img.h) continue;
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    const u = (Math.atan2(dy, dx) / 6.283 + 1.25) % 1; // 0,25 na esquerda, 0,75 na direita
    const d = Math.sqrt(dx * dx + dy * dy) / edge(u);
    if (d > 1 + (r() - 0.5) * 0.08) continue;
    if (d > 0.84) { img.set(x, y, SANDSTONE[dx < -0.2 ? 5 : dy > 0.3 ? 2 : 3] as Rgb); continue; }
    img.set(x, y, (r() < 0.09 ? hex('#5f6a38') : CAP[Math.max(0, Math.min(2, Math.floor((1 - dy) * 1.2 - dx * 0.5 + r() * 0.7)))]) as Rgb);
  }
}
/** Pé de entulho em leque embaixo do paredão, com blocos caídos espalhados. */
function talus(img: Img, cx: number, y0: number, y1: number, hw0: number, hw1: number, seed: number, blocks = 0): void {
  const r = rng(seed);
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0), hw = hw0 + (hw1 - hw0) * t;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      if (x < 0 || x >= img.w || r() < t * 0.6) continue;
      const u = (x - (cx - hw)) / Math.max(1, 2 * hw);
      img.set(x, y, SANDSTONE[Math.max(1, Math.min(4, 3 - Math.floor(u * 2.5) + (r() < 0.3 ? -1 : 0)))] as Rgb);
    }
  }
  for (let b = 0; b < blocks; b++) {
    const bx = cx + (r() * 2 - 1) * hw1 * 0.95, by = y0 + 2 + r() * (y1 - y0 - 2), w = 2 + Math.floor(r() * 3), h = 2 + Math.floor(r() * 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = Math.round(bx) + x, py = Math.round(by) - y;
      if (px < 0 || py < 0 || px >= img.w || py >= img.h) continue;
      img.set(px, py, SANDSTONE[y === h - 1 ? (x === 0 ? 5 : 4) : x === w - 1 ? 1 : 2] as Rgb);
    }
  }
}

function pillar(v: number): Img {
  const H = 34 + v * 12, W = 19, img = newPlant(W, H, 9), cx = 9, flat = () => 1;
  // Afina para cima, com gomos de largura variada (camadas mais duras ficam mais largas).
  const r = rng(1231 + v), knots = Array.from({ length: 8 }, () => r());
  const half = (y: number): number => { const t = y / H, k = knots[Math.floor(t * 7.99)] as number; return 2.2 + 2.4 * t + (k - 0.5) * 1.6; };
  cliff(img, cx, 5, H - 6, half, flat, 1201 + v);
  cap(img, cx, 4, 3.4 + r(), 2.4, lobes(v, 1241), 1211 + v);
  talus(img, cx, H - 6, H - 1, 5, 8.5, 1221 + v, 2);
  return img;
}
function butte(v: number): Img {
  const W = 70 + v * 8, H = 50, cx = W / 2, img = newPlant(W, H, Math.floor(cx)), edge = lobes(v, 1331);
  cliff(img, cx, 12, H - 11, (y) => W * 0.29 + (y - 12) * 0.16, edge, 1301 + v);
  cap(img, cx, 8.5, W * 0.3, 8, edge, 1311 + v);
  talus(img, cx, H - 11, H - 1, W * 0.3, W * 0.47, 1321 + v, 5);
  return img;
}
function mesa(v: number): Img {
  const W = 124 + v * 12, H = 56, cx = W / 2, img = newPlant(W, H, Math.floor(cx)), edge = lobes(v, 1431);
  cliff(img, cx, 18, H - 11, (y) => W * 0.4 + (y - 18) * 0.12, edge, 1401 + v);
  cap(img, cx, 11, W * 0.41, 12, edge, 1411 + v);
  talus(img, cx, H - 11, H - 1, W * 0.41, W * 0.49, 1421 + v, 9);
  return img;
}
/** Dolina: funil no chão do calcário, borda de capim claro e o fundo escuro (às vezes com água). */
function doline(v: number): Img {
  const W = 34 + v * 6, H = 20 + v * 3, img = newPlant(W, H, Math.floor(W / 2)), r = rng(1501 + v);
  const tones = T('#2e3326', '#3f4632', '#55603f', '#6f7b50', '#8a9561', '#a3ab76');
  const water = v === 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - W / 2) / (W / 2), dy = (y + 0.5 - H / 2) / (H / 2), d = Math.sqrt(dx * dx + dy * dy) + (r() - 0.5) * 0.12;
    if (d > 1) continue;
    // Funil: a encosta de cima fica na sombra, a de baixo pega luz; o fundo é o mais escuro.
    let k = Math.floor(d * 5.2 + dy * 1.4);
    if (d < 0.3 && water) { img.set(x, y, (d < 0.18 ? hex('#2c4a5e') : hex('#3a6177')) as Rgb); continue; }
    if (r() < 0.1) k -= 1;
    img.set(x, y, tones[Math.max(0, Math.min(5, k))] as Rgb);
  }
  return img;
}

/** O desenho de uma planta (ou pedra) num estado. A muda é a mesma espécie com cerca de metade do tamanho. */
export function plantArt(kind: PlantKind, state: PlantState, v: number): Img {
  if (state === 'fallen') return fallen(plantArt(kind, 'dry', v));
  if (state === 'stump') return stump(plantArt(kind, 'burned', v));
  const s = state === 'young' ? 0.55 : 1;
  switch (kind) {
    case 'acacia': return acacia(state, v, s);
    case 'baobab': return baobab(state, v, s);
    case 'pine': return pine(state, v, s, false);
    case 'snowPine': return pine(state, v, s, true);
    case 'oak': return roundTree(state, v, s, 24, 26, T('#2c4a26', '#3c5e30', '#4e753b', '#64894a'), 601);
    case 'midTree': return roundTree(state, v, s, 18, 22, T('#33532b', '#466c36', '#5a8343', '#71984f'), 611);
    case 'tropical': return roundTree(state, v, s, 26, 28, T('#22361f', '#293e29', '#355033', '#45663d'), 621);
    case 'palm': return palm(state, v, s);
    case 'mangrove': return mangrove(state, v, s);
    case 'cactusTall': return cactus(state, v, s, true);
    case 'cactusLow': return cactus(state, v, s, false);
    case 'shrub': return bush(state, v, s, 9, 7, T('#3b5a2d', '#4e7038', '#638845', '#789c51'), 901);
    case 'berryShrub': return bush(state, v, s, 9, 7, T('#3b5a2d', '#4e7038', '#638845', '#789c51'), 911, true);
    case 'desertShrub': return bush(state, v, s, 8, 5, T('#5f5f39', '#77764a', '#8f8d5a', '#a4a06a'), 921);
    case 'tundraShrub': return bush(state, v, s, 8, 5, T('#535a40', '#666e4e', '#7b845f', '#8f9870'), 931);
    case 'moss': return bush(state, v, s, 7, 3, T('#4a5e38', '#5c7344', '#6f8850'), 941);
    case 'tallGrass': return grassTuft(state, v, s, T('#3d6430', '#4f7b3a', '#679446', '#7da552'), 951, 7);
    case 'flowers': return flowers(state, v, s);
    case 'savannaGrass': return grassTuft(state, v, s, T('#8d8550', '#a69e5e', '#c0b86f', '#d3cc84'), 961, 6);
    case 'reedClump': return reeds(state, v, s);
    case 'rock': return rock(v, state === 'young' ? 0.7 : 1, T('#5c5b58', '#767570', '#8f8d87', '#a8a59d'), 7, 5, 971);
    case 'sandRock': return rock(v, state === 'young' ? 0.7 : 1, T('#8a6a48', '#a3805a', '#bb986d', '#cfae80'), 8, 5, 981);
    case 'boulder': return rock(v, 1, T('#57564f', '#6f6d66', '#89877e', '#a29f95'), 13, 9, 991);
    case 'pillar': return pillar(v);
    case 'butte': return butte(v);
    case 'mesa': return mesa(v);
    case 'doline': return doline(v);
  }
}

/** Sombra de cada desenho no chão: largura da mancha em relação ao desenho e quanto ela desce. */
export interface ShadowShape { rx: number; ry: number; dx: number; dy: number }

/** A árvore deitada: o desenho girado 90° (a copa para a direita), com o pé do tronco à esquerda, no chão. */
function fallen(src: Img): Img {
  const b = src.bounds(), w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
  const o = new Img(h, w);
  for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) {
    if (!src.filled(x, y)) continue;
    // (x, y) → coluna = distância do pé (de baixo para cima vira da esquerda para a direita), linha = x.
    const c = src.get(x, y);
    o.set(b.y1 - y, x - b.x0, c);
  }
  o.ax = 0; o.ay = Math.min(w - 1, src.ax - b.x0 + 1);
  return o;
}

/** O toco: só a parte de baixo do tronco queimado, quebrada em ponta. */
function stump(src: Img): Img {
  const b = src.bounds(), keep = Math.min(6, b.y1 - b.y0 + 1), w = b.x1 - b.x0 + 1;
  const o = new Img(w, keep);
  for (let y = 0; y < keep; y++) for (let x = 0; x < w; x++) {
    const sx = b.x0 + x, sy = b.y1 - keep + 1 + y;
    if (!src.filled(sx, sy)) continue;
    if (y === 0 && (x + sy) % 2 === 0) continue;
    o.set(x, y, src.get(sx, sy));
  }
  o.ax = src.ax - b.x0; o.ay = keep - 1;
  return o;
}

export function plantShadow(kind: PlantKind, img: Img): ShadowShape | null {
  const b = img.bounds(), w = b.x1 - b.x0 + 1;
  if (w <= 0) return null;
  switch (kind) {
    case 'pine': case 'snowPine': return { rx: w * 0.5, ry: w * 0.32, dx: w * 0.32, dy: w * 0.12 };
    case 'acacia': case 'baobab': case 'oak': case 'midTree': case 'tropical': case 'mangrove': return { rx: w * 0.46, ry: w * 0.26, dx: w * 0.3, dy: w * 0.08 };
    case 'palm': return { rx: w * 0.4, ry: w * 0.22, dx: w * 0.35, dy: w * 0.05 };
    case 'cactusTall': return { rx: w * 0.45, ry: 1.6, dx: w * 0.5, dy: 1 };
    case 'moss': case 'flowers': case 'savannaGrass': case 'tallGrass': case 'reedClump': case 'doline': return null;
    case 'pillar': return { rx: w * 0.6, ry: w * 0.3, dx: w * 0.9, dy: 0.5 };
    case 'butte': case 'mesa': return { rx: w * 0.5, ry: w * 0.14, dx: w * 0.18, dy: 0.5 };
    default: return { rx: w * 0.5, ry: Math.max(1, w * 0.22), dx: w * 0.25, dy: 0.5 };
  }
}
