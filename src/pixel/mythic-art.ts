// Míticos em pixel (ordem final, fase 2; `docs/M3-miticos.md`). Desenho em código, pixel a pixel, na paleta do jogo, com luz do
// noroeste e contorno escuro como os bichos de terra. Forma tirada só do texto dos contos (Lovecraft; *Moby Dick*; Tennyson).
// Os 10 quadros dos bichos: parado, andar (4), poder (`eat`), correr (2), atacar e sumir (`dead`).
import { hex, type Rgb } from './palette';
import { h3, Img } from './raster';
import type { BeastFrame } from './beasts';

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const tones = (...c: string[]): Rgb[] => c.map(hex);
const WATER: Rgb = hex('#163e6a'), FOAM: Rgb = hex('#eef6f8'), FOAM2: Rgb = hex('#c6dce4');

/** Elipse cheia com 4 tons (escuro → claro), clara no alto à esquerda. */
function ell(img: Img, cx: number, cy: number, rx: number, ry: number, t: readonly Rgb[], skip?: (x: number, y: number) => boolean): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1 || (skip && skip(x, y))) continue;
    const l = -0.55 * nx - 0.75 * ny + (1 - d) * 0.3;
    img.set(x, y, t[l > 0.55 ? 3 : l > 0.1 ? 2 : l > -0.4 ? 1 : 0] as Rgb);
  }
}

/** Traço grosso que afina (tentáculo, braço, rabo), por uma lista de pontos. */
function limb(img: Img, pts: readonly (readonly [number, number])[], w0: number, w1: number, t: readonly Rgb[]): void {
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1] as readonly [number, number], b = pts[i] as readonly [number, number]; total += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as readonly [number, number], b = pts[i] as readonly [number, number], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l * 2));
    for (let k = 0; k <= n; k++) {
      const u = k / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, w = w0 + (w1 - w0) * ((run + l * u) / (total || 1));
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (dx * dx + dy * dy > w * w + 0.3) continue;
        const l2 = -0.6 * dx - 0.8 * dy;
        img.set(x + dx, y + dy, t[l2 > w * 0.4 ? 2 : l2 < -w * 0.4 ? 0 : 1] as Rgb);
      }
    }
    run += l;
  }
}

/** Curva ondulada de um tentáculo, da base (x, y) na direção `ang`, com `n` passos. */
function curl(x: number, y: number, ang: number, n: number, step: number, wave: number, phase: number): [number, number][] {
  const out: [number, number][] = [[x, y]];
  for (let i = 1; i <= n; i++) {
    const a = ang + Math.sin(i * 0.7 + phase) * wave * (i / n);
    x += Math.cos(a) * step; y += Math.sin(a) * step;
    out.push([x, y]);
  }
  return out;
}

function outline(src: Img, c: Rgb): Img {
  const o = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    if (src.filled(x, y)) { o.set(x, y, src.get(x, y)); continue; }
    if (src.filled(x - 1, y) || src.filled(x + 1, y) || src.filled(x, y - 1) || src.filled(x, y + 1)) o.set(x, y, c);
  }
  return o;
}

/** Sumir: os pixels somem num pontilhado que cresce de baixo para cima e o que fica clareia. */
function vanish(img: Img, k: number, toward: Rgb): void {
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (!img.filled(x, y)) continue;
    const cut = k * (0.6 + 0.6 * (y / img.h));
    if (h3(x, y, 11) < cut) img.set(x, y, [0, 0, 0], 0); else img.set(x, y, mix(img.get(x, y), toward, k * 0.55));
  }
}

/** Água em volta de quem fica meio submerso: anel de espuma na linha d'água e o corpo de baixo tingido. */
function waterline(img: Img, y0: number, x0: number, x1: number, f: number): void {
  for (let y = y0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.filled(x, y)) img.set(x, y, mix(img.get(x, y), WATER, Math.min(0.75, 0.35 + (y - y0) * 0.08)));
  for (let x = x0; x <= x1; x++) if ((x + f) % 3 !== 0) img.set(x, y0 + ((x + f) % 5 === 0 ? 1 : 0), (x + f) % 2 ? FOAM : FOAM2);
}

interface Pose { k: number; walk: boolean; run: boolean; power: boolean; attack: boolean; gone: boolean }
function pose(f: BeastFrame): Pose {
  const k = f.startsWith('walk') ? Number(f.slice(4)) - 1 : f === 'run1' ? 0 : f === 'run2' ? 2 : 0;
  return { k, walk: f.startsWith('walk'), run: f.startsWith('run'), power: f === 'eat', attack: f === 'attack', gone: f === 'dead' };
}
const bob = (p: Pose): number => (p.walk || p.run ? [0, -1, 0, 1][p.k % 4] as number : 0);

// ——— Cthulhu: "cabeça polposa e tentaculada sobre um corpo escamoso e grotesco, com asas rudimentares" (*O Chamado de Cthulhu*).
// Sai do mar até a cintura: cabeça de polvo com a barba de tentáculos, olhos que brilham, asas estreitas nas costas.
function cthulhu(p: Pose): Img {
  const img = new Img(84, 76), G = tones('#24382c', '#33503d', '#4a6d50', '#6e9268'), W = tones('#1c2a22', '#2a3d30', '#3b5442', '#557259');
  const y = 30 + bob(p) - (p.power ? 3 : 0), cx = 42;
  // Asas estreitas, de morcego, abertas atrás (mais abertas no poder e no ataque).
  const span = p.power || p.attack ? 1.25 : 1;
  for (const s of [-1, 1]) {
    const tip: [number, number] = [cx + s * 34 * span, y - 22 - (p.power ? 4 : 0)];
    limb(img, [[cx + s * 8, y + 4], [cx + s * 20 * span, y - 14], tip], 2.2, 0.8, W);
    for (let r = 0; r < 4; r++) limb(img, [[cx + s * 8, y + 6], [cx + s * (14 + r * 5) * span, y + 2 - r * 4], tip], 0.7, 0.5, W);
    for (let yy = y - 20; yy < y + 10; yy++) for (let xx = 0; xx < img.w; xx++) {
      const u = (xx - cx) * s;
      if (u < 8 || u > 34 * span) continue;
      const top = y - 14 - (u - 8) * 0.35, bot = y + 6 - (u - 8) * 0.55 + Math.sin(u * 0.5) * 2;
      if (yy > top && yy < bot && !img.filled(xx, yy)) img.set(xx, yy, mix(W[1] as Rgb, W[0] as Rgb, (u / 34) * 0.6));
    }
  }
  // Ombros e corpo escamoso.
  ell(img, cx, y + 16, 15, 12, G);
  for (let yy = y + 8; yy < y + 28; yy += 3) for (let xx = cx - 13; xx < cx + 13; xx += 4) if (img.filled(xx, yy)) img.set(xx + ((yy / 3) % 2 ? 2 : 0), yy, G[0] as Rgb);
  // Braços com garras: no ataque um deles sobe.
  limb(img, [[cx - 13, y + 12], [cx - 22, y + 22], [cx - 24, y + (p.attack ? 4 : 32)]], 3, 2, G);
  limb(img, [[cx + 13, y + 12], [cx + 22, y + 22], [cx + 24 + (p.attack ? 6 : 0), y + (p.attack ? 2 : 32)]], 3, 2, G);
  // Cabeça de polvo, alta e mole.
  ell(img, cx, y - 2, 11, 13, G);
  // Barba de tentáculos que ondula.
  for (let t = 0; t < 7; t++) {
    const bx = cx - 7 + t * 2.3, ph = t * 1.3 + p.k * 1.1 + (p.attack ? 2 : 0);
    limb(img, curl(bx, y + 6, Math.PI / 2 + (t - 3) * 0.12, 7, 1.6, 0.8, ph), 1.6, 0.6, G);
  }
  // Olhos: brilho amarelo (no poder, mais forte e com halo).
  const eye: Rgb = p.power ? hex('#fff36a') : hex('#e0c341');
  for (const s of [-1, 1]) { img.set(cx + s * 4, y - 1, eye); img.set(cx + s * 4 + 1, y - 1, eye); if (p.power) { img.set(cx + s * 4, y - 2, hex('#fffbd0')); img.set(cx + s * 5, y, hex('#b8a03a')); } }
  waterline(img, y + 22, cx - 28, cx + 28, p.k);
  if (p.power) for (let k = 0; k < 18; k++) img.set(cx - 30 + k * 3.4, y + 21 - (k % 2), FOAM);
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, cx, img.h - 1, '#0e1712');
}

// ——— Dagon e os Abissais: "vasto, como Polifemo... braços escamosos" (*Dagon*); os de Innsmouth: cinza-esverdeados, barriga branca,
// olhos que não fecham, guelras, pés e mãos de membrana (*A Sombra sobre Innsmouth*). O grande no meio, três pequenos em volta.
function dagon(p: Pose): Img {
  const img = new Img(80, 64), G = tones('#2c3b36', '#3e5650', '#5a7a6c', '#86a491'), B = hex('#cfd8c6');
  const y = 22 + bob(p), cx = 40;
  const fishman = (x: number, yy: number, s: number, ph: number, raise: boolean): void => {
    ell(img, x, yy + 7 * s, 5 * s, 7 * s, G);
    for (let k = -2; k <= 2; k++) img.set(x + k * s, yy + 9 * s, B);
    ell(img, x + 1 * s, yy - 1 * s, 4 * s, 3.6 * s, G);
    img.set(x + 3 * s, yy - 2 * s, hex('#e8e2a8')); img.set(x + 3 * s, yy - 1.5 * s, hex('#101410'));
    for (let g = 0; g < 2; g++) img.set(x - 1 * s, yy + (1 + g) * s, G[0] as Rgb);
    limb(img, [[x - 4 * s, yy + 4 * s], [x - 7 * s, yy + (raise ? -2 : 9) * s]], 1.2 * s, 0.9 * s, G);
    limb(img, [[x + 4 * s, yy + 4 * s], [x + 7 * s + Math.sin(ph) * s, yy + (raise ? -3 : 9) * s]], 1.2 * s, 0.9 * s, G);
    // Barbatana no alto da cabeça e das costas.
    for (let k = 0; k < 4 * s; k++) img.set(x - 1 * s + k * 0.5, yy - 4 * s - (k % 2), G[1] as Rgb);
  };
  fishman(cx, y, 2.2, p.k, p.attack || p.power);
  const small: [number, number][] = [[12, 38], [66, 36], [26, 48]];
  small.forEach(([x, yy], i) => fishman(x + (p.walk ? [0, 1, 0, -1][(p.k + i) % 4] as number : 0), yy + bob(p), 1, p.k + i, p.attack && i === 1));
  waterline(img, 50, 4, 76, p.k);
  if (p.power) for (let k = 0; k < 14; k++) { const x = 8 + h3(k, 1, 3) * 64, yy = 52 + h3(k, 2, 3) * 8; img.set(x, yy, hex('#c2d6e0')); img.set(x + 1, yy, hex('#8fb2c6')); }
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, cx, img.h - 1, '#101a16');
}

// ——— Shoggoth: "um amontoado informe de bolhas protoplásmicas, levemente luminoso, com miríades de olhos temporários que se formam
// e se desfazem como pústulas de luz esverdeada" (*Nas Montanhas da Loucura*). Preto furta-cor, rola para a frente.
function shoggoth(p: Pose): Img {
  const img = new Img(72, 52), K = tones('#0d0f12', '#1a1d24', '#2a2f3a', '#47505e');
  const cx = 34 + (p.run ? 2 : 0), base = 46, ph = p.k * 1.4 + (p.attack ? 3 : 0);
  const blobs = 11;
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI, r = 7 + h3(i, 1, 21) * 7 + Math.sin(ph + i) * 1.5;
    const x = cx + Math.cos(a + Math.PI) * 18 * (0.7 + h3(i, 2, 21) * 0.4), y = base - 10 - Math.sin(a) * 14 + h3(i, 3, 21) * 4;
    ell(img, x, y, r, r * 0.85, K);
  }
  ell(img, cx, base - 12, 22, 13, K);
  // Bolha que salta para a frente no ataque.
  if (p.attack) ell(img, cx + 26, base - 10, 8, 7, K);
  // Furta-cor: um brilho roxo-verde no alto das bolhas.
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.filled(x, y) && h3(x, y, 23) < 0.06) img.set(x, y, h3(x, y, 24) < 0.5 ? hex('#4c3d6a') : hex('#2f5b52'));
  // Olhos verdes que aparecem e somem (outro sorteio por quadro); no poder, muitos.
  const eyes = p.power ? 22 : 9;
  for (let e = 0; e < eyes; e++) {
    const x = cx - 24 + h3(e, p.k + (p.power ? 7 : 0), 25) * 48, y = base - 24 + h3(e, p.k + 3, 26) * 20;
    if (!img.filled(x, y)) continue;
    img.set(x, y, hex('#9cff6a')); img.set(x + 1, y, hex('#5ec43c'));
  }
  // Rastro de lodo no chão.
  for (let x = cx - 26; x < cx + 20; x++) if (h3(x, 1, 27) < 0.7) img.set(x, base + 1 + (x % 3 === 0 ? 1 : 0), hex('#1a2a22'));
  if (p.gone) vanish(img, 0.6, hex('#2f3a36'));
  return finish(img, cx, base + 2, '#050607');
}

// ——— Coisas Antigas: corpo em barril com sulcos, asas de membrana que se dobram em leque, cabeça em estrela de cinco pontas num pescoço,
// tentáculos embaixo (*Nas Montanhas da Loucura*). Cinza-escuro e esverdeado; três juntas, construindo.
function elder(p: Pose): Img {
  const img = new Img(76, 50), G = tones('#2d3430', '#414b44', '#5d6a5f', '#8a9886');
  const one = (x: number, base: number, s: number, ph: number, wing: boolean): void => {
    // Asas em leque (abertas no poder/ataque).
    if (wing) for (const sd of [-1, 1]) for (let r = 0; r < 4; r++) limb(img, [[x, base - 12 * s], [x + sd * (6 + r * 2) * s, base - (16 + r * 2) * s]], 0.8 * s, 0.6 * s, tones('#4a3f52', '#5b4e66', '#74678a'));
    ell(img, x, base - 8 * s, 3.4 * s, 7 * s, G);
    for (let k = -1; k <= 1; k++) for (let yy = base - 14 * s; yy < base - 2 * s; yy++) img.set(x + k * 1.6 * s, yy, G[0] as Rgb);
    // Pescoço e estrela.
    limb(img, [[x, base - 15 * s], [x + Math.sin(ph) * s, base - 18 * s]], 0.8 * s, 0.7 * s, G);
    for (let a = 0; a < 5; a++) { const an = (a / 5) * Math.PI * 2 + ph * 0.2; limb(img, [[x + Math.sin(ph) * s, base - 19 * s], [x + Math.sin(ph) * s + Math.cos(an) * 3 * s, base - 19 * s + Math.sin(an) * 2.4 * s]], 0.8 * s, 0.4 * s, G); }
    img.set(x + Math.sin(ph) * s, base - 19 * s, hex('#c8463a'));
    // Tentáculos-pés.
    for (let t = 0; t < 5; t++) limb(img, curl(x - 2 * s + t * s, base - 1 * s, Math.PI / 2 + (t - 2) * 0.35, 3, 1.2 * s, 0.6, ph + t), 0.7 * s, 0.4 * s, G);
  };
  const ph = p.k * 1.2;
  one(18, 46 + bob(p), 1.6, ph, p.power || p.attack);
  one(40, 44 - bob(p), 1.9, ph + 1, p.power || p.attack);
  one(62, 46 + bob(p), 1.5, ph + 2, p.power);
  // No poder, um bloco de pedra ciclópico sendo assentado.
  if (p.power) for (let y = 40; y < 48; y++) for (let x = 47; x < 58; x++) img.set(x, y, (x === 47 || y === 40) ? hex('#a59b86') : y === 47 || x === 57 ? hex('#5f584c') : hex('#857c6a'));
  if (p.gone) vanish(img, 0.55, hex('#c8d4dc'));
  return finish(img, 40, img.h - 1, '#121614');
}

// ——— Mi-Go: "coisas rosadas, de uns cinco pés, de corpo de crustáceo com grandes pares de barbatanas dorsais ou asas de membrana e
// vários pares de membros articulados, e um elipsoide enrolado, coberto de antenas curtíssimas, onde seria a cabeça"
// (*Um Sussurro nas Trevas*). Voam em bando; a cabeça muda de cor quando falam (no poder).
function migo(p: Pose): Img {
  const img = new Img(70, 52), P = tones('#7a3e4a', '#a35866', '#c77d86', '#e6aab0');
  const one = (x: number, y: number, s: number, ph: number): void => {
    const flap = Math.sin(ph * 1.6) > 0 ? 1 : -1;
    for (const sd of [-1, 1]) for (let yy = 0; yy < 8 * s; yy++) for (let xx = 0; xx < 9 * s; xx++) {
      const u = xx / (9 * s), v = yy / (8 * s);
      if (v > 1 - u * 0.8 || v < (flap > 0 ? 0 : 0.2) * u) continue;
      img.set(x + sd * (2 * s + xx), y - 2 * s - yy * (flap > 0 ? 1 : 0.5), mix(hex('#9c7a8c'), hex('#5f4a5c'), u));
    }
    ell(img, x, y + 1 * s, 3.2 * s, 5 * s, P);
    for (let yy = -3; yy <= 5; yy += 2) img.set(x, y + yy * s, P[0] as Rgb);
    // Membros articulados pendentes.
    for (let l = 0; l < 3; l++) { limb(img, [[x - 1 * s + l * s, y + 5 * s], [x - 2 * s + l * 2 * s, y + 8 * s], [x - 1 * s + l * 2.2 * s, y + 11 * s]], 0.6 * s, 0.4 * s, P); }
    // Cabeça: elipsoide enrolado com antenas.
    const hc: Rgb = p.power ? (h3(ph | 0, x | 0, 31) < 0.5 ? hex('#7fd0ff') : hex('#ffd46a')) : hex('#d9b6a0');
    ell(img, x + 1 * s, y - 5 * s, 2.6 * s, 2 * s, [mix(hc, hex('#000000'), 0.4), mix(hc, hex('#000000'), 0.2), hc, mix(hc, hex('#ffffff'), 0.4)]);
    for (let a = 0; a < 7; a++) img.set(x + 1 * s + Math.cos(a) * 3 * s, y - 5 * s + Math.sin(a) * 2.4 * s, hex('#f0d8c8'));
  };
  const ph = p.k;
  one(18, 22 + (ph % 2), 1.4, ph);
  one(46, 16 - (ph % 2), 1.6, ph + 1);
  one(54, 36 + (ph % 2), 1.2, ph + 2);
  // No ataque, um bicho pequeno levado nas garras.
  if (p.attack) ell(img, 46, 34, 3, 2, tones('#5a4632', '#6e563e', '#8a6e50', '#a8896a'));
  if (p.gone) vanish(img, 0.6, hex('#e6dde4'));
  return finish(img, 36, img.h - 1, '#2a1218');
}

// ——— A Cor que Caiu do Espaço: "não era cor nenhuma do nosso espectro"; brilha nos poços e nas plantas, que ficam quebradiças e cinza;
// no fim sobe para o céu numa coluna (*A Cor que Caiu do Espaço*). Uma mancha de luz que muda a cada quadro, sem forma de bicho.
function colour(p: Pose): Img {
  const img = new Img(56, 72), cx = 28, base = 66;
  const C = [hex('#d06cff'), hex('#9ee6ff'), hex('#ff7ad1'), hex('#c8ff9a'), hex('#f4f0ff')];
  const col = p.power || p.gone ? 1 : 0;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const dx = (x - cx) / 22, dy = (y - base + 8) / 9, ground = dx * dx + dy * dy;
    const colX = Math.abs(x - cx) / (5 + (base - y) * 0.05), up = y < base - 6 && col && colX < 1;
    if (ground > 1 && !up) continue;
    const r = h3(x >> 1, y >> 1, 41 + p.k * 7 + (p.attack ? 13 : 0));
    if (!up && r < ground * 0.75) continue;
    if (up && r < colX * 0.8 + (p.gone ? (base - y) / img.h * 0.6 : 0)) continue;
    img.set(x, y, C[Math.floor(h3(x, y, 43 + p.k) * C.length)] as Rgb, up ? 200 : 255);
  }
  // Raios no ataque: fios de luz que saem para os lados, rentes ao chão.
  if (p.attack) for (const s of [-1, 1]) for (let k = 0; k < 20; k++) img.set(cx + s * (8 + k), base - 7 + Math.round(Math.sin(k * 0.8) * 1.5), C[k % C.length] as Rgb);
  if (p.gone) vanish(img, 0.35, hex('#ffffff'));
  img.ax = cx; img.ay = base;
  return img;
}

// ——— Nyarlathotep: "veio do Egito... moreno, esguio e sinistro... parecia um Faraó"; anda de terra em terra e onde passa vem a ruína
// (*Nyarlathotep*, 1920). Alto como três homens, túnica escura, ouro no peito e na coroa; atrás dele a sombra se arrasta.
function nyarlathotep(p: Pose): Img {
  const img = new Img(40, 64), R = tones('#140e16', '#221828', '#34263c', '#4c3a58'), S = tones('#4a2e1e', '#6a4430', '#8a5c40', '#a87452'), Au = tones('#7a5a18', '#a8801e', '#d8aa36', '#f4d470');
  const cx = 20, base = 62, sw = p.walk ? [0, 1, 0, -1][p.k] as number : 0;
  // Túnica longa em trapézio.
  for (let y = 24; y < base; y++) {
    const half = 4 + (y - 24) * 0.22;
    for (let x = Math.round(cx - half + sw * (y - 24) / 38); x <= Math.round(cx + half + sw * (y - 24) / 38); x++) {
      const l = (cx - x) / half;
      img.set(x, y, R[l > 0.5 ? 3 : l > 0 ? 2 : l > -0.5 ? 1 : 0] as Rgb);
    }
  }
  // Faixa de ouro no peito e na cintura.
  for (let x = cx - 4; x <= cx + 4; x++) { img.set(x, 26, Au[2] as Rgb); img.set(x, 34, Au[1] as Rgb); }
  // Braços: no ataque e no poder, um deles se ergue com a mão aberta.
  limb(img, [[cx - 5, 27], [cx - 7, 36], [cx - 7, 44]], 1.6, 1.2, R);
  if (p.attack || p.power) limb(img, [[cx + 5, 27], [cx + 9, 20], [cx + 11, 12]], 1.6, 1.2, R); else limb(img, [[cx + 5, 27], [cx + 7, 36], [cx + 7, 44]], 1.6, 1.2, R);
  img.set(cx + (p.attack || p.power ? 11 : 7), p.attack || p.power ? 11 : 45, S[2] as Rgb);
  // Cabeça morena e a coroa alta de Faraó.
  ell(img, cx, 20, 3.4, 4, S);
  for (let y = 9; y < 17; y++) for (let x = cx - 3 + Math.round((17 - y) * 0.15); x <= cx + 3 - Math.round((17 - y) * 0.15); x++) img.set(x, y, Au[y % 3 === 0 ? 1 : 2] as Rgb);
  img.set(cx - 1, 20, hex('#f0e6c0')); img.set(cx + 1, 20, hex('#f0e6c0'));
  // Poder: um brilho pálido nas mãos e no ar em volta ("maravilhas" que ele mostra).
  if (p.power) for (let k = 0; k < 24; k++) { const a = k * 0.7, r = 6 + (k % 5) * 2; img.set(cx + 11 + Math.cos(a) * r * 0.6, 11 + Math.sin(a) * r * 0.4, k % 2 ? hex('#d8c8ff') : hex('#ffffff')); }
  if (p.gone) vanish(img, 0.6, hex('#140e16'));
  return finish(img, cx, base, '#07050a');
}

// ——— Yog-Sothoth: "um amontoado de globos furta-cor" (*Através dos Portões da Chave de Prata*); a cria invisível de Dunwich anda e
// esmaga, e só se veem os rastros enormes e as árvores tombando (*O Horror de Dunwich*). Globos que se juntam e se soltam.
function yogSothoth(p: Pose): Img {
  const img = new Img(64, 64), cx = 32, cy = 30;
  const C = ['#b48cff', '#7ad6ff', '#ffd27a', '#ff8ab4', '#9cffc8'].map(hex);
  const n = p.power ? 16 : 11, spread = p.attack ? 1.3 : p.gone ? 1.6 : 1;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + p.k * 0.35, r = (6 + (i % 4) * 5) * spread, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8 + bob(p);
    const rad = 3 + h3(i, 1, 51) * 4, c = C[i % C.length] as Rgb;
    ell(img, x, y, rad, rad, [mix(c, hex('#1a1030'), 0.55), mix(c, hex('#1a1030'), 0.3), c, mix(c, hex('#ffffff'), 0.55)]);
    img.set(x - rad * 0.4, y - rad * 0.4, hex('#ffffff'));
  }
  // Pegadas enormes da cria invisível no chão (o rastro do andar).
  if (p.walk || p.run || p.attack) for (let s = 0; s < 3; s++) {
    const fx = 10 + s * 18 + p.k * 2, fy = 58 - (s % 2) * 3;
    for (let y = -2; y <= 2; y++) for (let x = -4; x <= 4; x++) if ((x * x) / 16 + (y * y) / 4 <= 1) img.set(fx + x, fy + y, hex('#3a2e22'));
  }
  if (p.gone) vanish(img, 0.5, hex('#ffffff'));
  return finish(img, cx, 62, '#120a1e');
}

// ——— Azathoth: "o caos nuclear... que borbulha e blasfema no centro de todo o infinito", ao som fino e monótono de flautas
// (*A Busca Onírica por Kadath Desconhecida*). Aqui, um rasgo no chão onde o caos ferve, com faíscas de todas as cores.
function azathoth(p: Pose): Img {
  const img = new Img(80, 56), cx = 40, cy = 34;
  const C = ['#0b0612', '#1d0f2a', '#3a1450', '#6a1a6a', '#b0306a', '#ff6a3a', '#ffe06a'].map(hex);
  const R = p.power ? 30 : p.attack ? 27 : 24;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const dx = (x - cx) / R, dy = (y - cy) / (R * 0.55), d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const swirl = Math.sin(a * 3 + d * 7 - p.k * 1.3) * 0.5 + 0.5, edge = 1 + 0.18 * Math.sin(a * 5 + p.k);
    if (d > edge) continue;
    const t = Math.max(0, Math.min(6, Math.floor((1 - d / edge) * 4 + swirl * 2.6 + h3(x, y, 61 + p.k) * 0.8)));
    img.set(x, y, C[t] as Rgb);
  }
  // Faíscas soltas e bolhas que estouram na borda.
  for (let k = 0; k < (p.power ? 30 : 14); k++) { const a = h3(k, p.k, 63) * 6.283, r = R * (0.9 + h3(k, 2, 63) * 0.5); img.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55 - h3(k, 3, 63) * 8, C[4 + (k % 3)] as Rgb); }
  if (p.gone) vanish(img, 0.55, hex('#000000'));
  return finish(img, cx, 52, '#050208');
}

// ——— Dragão (novo desenho): grande, quatro patas, asas de couro abertas, pescoço e rabo longos, escamas vermelho-escuras e barriga ocre;
// o poder é o sopro de fogo.
function dragon(p: Pose): Img {
  const img = new Img(92, 60), R = tones('#4a1414', '#6e2018', '#943222', '#bf5230'), O = tones('#8a5a24', '#b07a34', '#cf9a4a', '#e8bf72'), W = tones('#3a1212', '#561a16', '#78261e', '#9a3a28');
  const base = 54, cx = 40, k = p.k, lift = p.run ? -3 : 0;
  // Asa de trás (mais escura) e da frente, batendo no correr.
  const up = p.run ? (k % 2 ? 14 : -4) : p.power || p.attack ? 10 : 4;
  for (const [ox, t] of [[-4, W.map((c) => mix(c, hex('#000000'), 0.25))], [4, W]] as const) {
    const root: [number, number] = [cx + ox, base - 22 + lift], tip: [number, number] = [cx + ox - 6, base - 46 - up + lift];
    limb(img, [root, [cx + ox + 10, base - 38 - up * 0.6 + lift], tip], 1.6, 0.8, t);
    for (let yy = base - 50; yy < base - 18; yy++) for (let xx = cx - 30; xx < cx + 24; xx++) {
      const u = (xx - (cx + ox - 22)) / 40, top = base - 38 - up * 0.6 + lift + (u - 0.6) * (u - 0.6) * 30, bot = base - 22 + lift - Math.abs(Math.sin(u * 9)) * 4;
      if (u < 0 || u > 1 || yy < top || yy > bot || img.filled(xx, yy)) continue;
      img.set(xx, yy, mix(t[1] as Rgb, t[0] as Rgb, 1 - u));
    }
  }
  // Rabo longo que ondula, terminando em ponta.
  limb(img, curl(cx - 14, base - 16 + lift, Math.PI - 0.2, 12, 2.6, 0.5, k * 0.9), 4, 1, R);
  // Corpo e barriga.
  ell(img, cx, base - 16 + lift, 16, 8, R);
  for (let x = cx - 12; x <= cx + 12; x++) img.set(x, base - 10 + lift, O[1] as Rgb);
  // Patas (andar alterna).
  const legs: [number, number][] = [[cx - 10, 0], [cx - 5, 2], [cx + 7, 1], [cx + 12, 3]];
  legs.forEach(([x, ph]) => { const sw = p.walk || p.run ? Math.round(Math.sin((k + ph) * 1.57) * 3) : 0; limb(img, [[x, base - 12 + lift], [x + sw, base - 4 + lift], [x + sw + 2, base - 1]], 2.2, 1.6, R); });
  // Pescoço em S e cabeça com chifres.
  const hx = cx + 30, hy = base - 30 + lift + (p.attack ? 6 : 0);
  limb(img, [[cx + 12, base - 20 + lift], [cx + 20, base - 30 + lift], [hx - 4, hy]], 4, 2.6, R);
  ell(img, hx, hy, 6, 3.6, R);
  limb(img, [[hx - 3, hy - 3], [hx - 7, hy - 8]], 1, 0.5, tones('#c8bca0', '#e0d6bc', '#f4ecd8'));
  img.set(hx + 2, hy - 1, hex('#ffd23a'));
  for (let i = 0; i < 4; i++) img.set(hx - 4 + i * 2, hy - 4, R[3] as Rgb);
  // Fogo (poder) ou bocada (ataque).
  if (p.power) for (let i = 0; i < 26; i++) { const t = i / 26, x = hx + 6 + i * 0.9, y = hy + 1 + Math.sin(i * 1.3) * t * 4; for (let w = 0; w < 1 + t * 3; w++) img.set(x, y + w - t * 1.5, t < 0.3 ? hex('#fff2a0') : t < 0.65 ? hex('#ffb03a') : hex('#e2502a')); }
  if (p.attack) for (let i = 0; i < 4; i++) img.set(hx + 5, hy + i - 1, i % 2 ? hex('#f4ecd8') : hex('#2a0a0a'));
  if (p.gone) vanish(img, 0.55, hex('#3a3634'));
  return finish(img, cx, base, '#1a0606');
}

// ——— Kraken (novo desenho): "abaixo dos trovões do mar raso, muito fundo... dorme o kraken" (Tennyson, *The Kraken*). Manto enorme
// sob a água e braços que saem e se enrolam; no ataque, os braços sobem e agarram.
function kraken(p: Pose): Img {
  const img = new Img(96, 64), K = tones('#3e1426', '#5a1e36', '#7c2c48', '#a2465e');
  const cx = 48, y = 40 + bob(p);
  ell(img, cx, y, 20, 11, K);
  for (let k = 0; k < 6; k++) img.set(cx - 10 + k * 4, y - 5 + (k % 2), K[3] as Rgb);
  img.set(cx + 10, y - 3, hex('#f0d24a')); img.set(cx + 11, y - 3, hex('#101010'));
  const arms = 8;
  for (let a = 0; a < arms; a++) {
    const side = a < arms / 2 ? -1 : 1, i = a % (arms / 2), raise = p.attack || (p.power && i % 2 === 0);
    const ang = raise ? -Math.PI / 2 + side * (0.3 + i * 0.22) : (side < 0 ? Math.PI : 0) + side * (i - 1.5) * 0.25;
    limb(img, curl(cx + side * (10 + i * 2), y + 2, ang, raise ? 12 : 10, 2.4, raise ? 1.2 : 0.9, a + p.k * 0.8), 2.4, 0.6, K);
  }
  waterline(img, y - 2, 4, 92, p.k);
  if (p.power) for (let k = 0; k < 30; k++) { const a = k * 0.4, r = 26 + (k % 3) * 4; img.set(cx + Math.cos(a) * r, y + 4 + Math.sin(a) * r * 0.3, k % 2 ? FOAM : FOAM2); }
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, cx, img.h - 1, '#1a0610');
}

// ——— Baleia branca (novo desenho): o cachalote branco de *Moby Dick* — "testa enrugada como neve", corcova branca, o corpo marcado de
// cicatrizes e arpões velhos cravados. Meio fora d'água; no ataque, a cabeça sobe e a boca abre; no poder, a cauda bate e levanta espuma.
function whiteWhale(p: Pose): Img {
  const img = new Img(96, 44), Wt = tones('#9aa6ae', '#c2ccd2', '#dfe6ea', '#f6f9fa');
  const y = 26 + bob(p), x0 = 18, len = 64, lift = p.attack ? -4 : 0;
  for (let u = 0; u < len; u++) {
    const t = u / (len - 1);
    let w = 9 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (t > 0.55 ? 1 : 0.6 + t * 0.7);
    if (t > 0.7) w = 9;
    const cy = y + (t > 0.7 ? lift * (t - 0.7) / 0.3 : 0);
    for (let v = -Math.ceil(w); v <= Math.ceil(w); v++) {
      if (Math.abs(v) > w) continue;
      const l = -v / w;
      img.set(x0 + u, cy + v, Wt[l > 0.5 ? 3 : l > 0 ? 2 : l > -0.5 ? 1 : 0] as Rgb);
    }
  }
  // Corcova, rugas da testa e cicatrizes.
  ell(img, x0 + 26, y - 9, 5, 3, Wt);
  for (let k = 0; k < 5; k++) for (let i = 0; i < 4; i++) img.set(x0 + len - 12 + i, y - 7 + k * 2 + lift, Wt[1] as Rgb);
  for (let k = 0; k < 7; k++) { const sx = x0 + 10 + h3(k, 1, 71) * 40, sy = y - 4 + h3(k, 2, 71) * 6; for (let i = 0; i < 4; i++) img.set(sx + i, sy + (i % 2), hex('#8a8f92')); }
  // Arpões velhos cravados, com a corda.
  for (const [hx, ang] of [[x0 + 22, -0.9], [x0 + 34, -1.2], [x0 + 46, -0.7]] as const) for (let i = 0; i < 9; i++) img.set(hx + Math.cos(ang) * i * 0.6, y - 7 + Math.sin(ang) * i, i < 2 ? hex('#5a5a5a') : hex('#6e5434'));
  img.set(x0 + len - 6, y - 1 + lift, hex('#101418'));
  // Boca aberta no ataque (dentes do queixo).
  if (p.attack) for (let i = 0; i < 12; i++) { img.set(x0 + len - 14 + i, y + 5, hex('#2a0e10')); if (i % 2) img.set(x0 + len - 14 + i, y + 4, FOAM); }
  // Cauda em Y; no poder ela bate (sobe) e espirra.
  const ty = y + (p.power ? -8 : p.walk ? [2, 0, -2, 0][p.k] as number : 0);
  limb(img, [[x0, y], [x0 - 8, ty]], 3, 1.6, Wt);
  for (const s of [-1, 1]) limb(img, [[x0 - 8, ty], [x0 - 14, ty + s * 7]], 2, 0.8, Wt);
  if (p.power) for (let k = 0; k < 20; k++) img.set(x0 - 18 + h3(k, 1, 73) * 16, ty - 4 - h3(k, 2, 73) * 10, k % 2 ? FOAM : FOAM2);
  waterline(img, y + 3, x0 - 16, x0 + len + 2, p.k);
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, x0 + len / 2, img.h - 1, '#3a4248');
}

function finish(img: Img, ax: number, ay: number, line: string): Img {
  const o = outline(img, hex(line));
  o.ax = Math.round(ax); o.ay = Math.round(ay);
  return o;
}

const DRAW: Readonly<Record<string, (p: Pose) => Img>> = {
  dragao: dragon, kraken, baleiaBranca: whiteWhale, cthulhu, dagon, shoggoth, coisasAntigas: elder, migo, cor: colour, nyarlathotep, yogSothoth, azathoth,
};

const cache = new Map<string, Img>();

/** Desenho de um mítico num quadro (o filhote é o mesmo: míticos não nascem). */
export function mythicFrame(id: string, f: BeastFrame): Img {
  const key = `${id}:${f}`;
  let img = cache.get(key);
  if (!img) { img = (DRAW[id] as (p: Pose) => Img)(pose(f)); cache.set(key, img); }
  return img;
}

export function hasMythic(id: string): boolean { return id in DRAW; }
