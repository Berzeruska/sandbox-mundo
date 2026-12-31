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
function waterline(img: Img, y0: number, x0: number, x1: number, f: number, deep = 0.75): void {
  for (let y = y0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.filled(x, y)) img.set(x, y, mix(img.get(x, y), WATER, Math.min(deep, 0.35 + (y - y0) * 0.12)));
  for (let x = x0; x <= x1; x++) if ((x + f) % 3 !== 0) img.set(x, y0 + ((x + f) % 5 === 0 ? 1 : 0), (x + f) % 2 ? FOAM : FOAM2);
}

interface Pose { k: number; walk: boolean; run: boolean; power: boolean; attack: boolean; gone: boolean }
function pose(f: BeastFrame): Pose {
  const k = f.startsWith('walk') ? Number(f.slice(4)) - 1 : f === 'run1' ? 0 : f === 'run2' ? 2 : 0;
  return { k, walk: f.startsWith('walk'), run: f.startsWith('run'), power: f === 'eat', attack: f === 'attack', gone: f === 'dead' };
}
const bob = (p: Pose): number => (p.walk || p.run ? [0, -1, 0, 1][p.k % 4] as number : 0);

// ——— Cthulhu: "cabeça polposa e tentaculada sobre um corpo escamoso e grotesco, com asas rudimentares estreitas" (*O Chamado de Cthulhu*).
// Sai do mar até a cintura: cabeça de polvo com tentáculos pendendo do rosto, olhos que brilham, abas estreitas de asa nas costas.
function cthulhu(p: Pose): Img {
  const img = new Img(72, 76), G = tones('#24382c', '#33503d', '#4a6d50', '#6e9268'), W = tones('#1c2a22', '#2a3d30', '#3b5442', '#557259');
  const y = 30 + bob(p) - (p.power ? 3 : 0), cx = 36;
  // Asas rudimentares: abas estreitas e curtas, pouco mais largas que os ombros (abrem um pouco no poder e no ataque).
  const span = p.power || p.attack ? 1.3 : 1;
  for (const s of [-1, 1]) {
    const tip: [number, number] = [cx + s * 21 * span, y - 14 - (p.power ? 3 : 0)];
    limb(img, [[cx + s * 9, y + 6], [cx + s * 15 * span, y - 6], tip], 1.6, 0.7, W);
    for (let yy = y - 13; yy < y + 8; yy++) for (let xx = 0; xx < img.w; xx++) {
      const u = (xx - cx) * s;
      if (u < 9 || u > 21 * span) continue;
      const top = y - 6 - (u - 9) * 0.6, bot = y + 7 - (u - 9) * 0.9 + Math.sin(u * 0.9) * 1.5;
      if (yy > top && yy < bot && !img.filled(xx, yy)) img.set(xx, yy, mix(W[1] as Rgb, W[0] as Rgb, ((u - 9) / 12) * 0.6));
    }
  }
  // Tronco escamoso: escama em xadrez de meia-lua, clara em cima, escura embaixo.
  ell(img, cx, y + 16, 14, 12, G);
  for (let yy = y + 7; yy < y + 28; yy += 2) for (let xx = cx - 13 + ((yy >> 1) % 2) * 2; xx < cx + 13; xx += 4) if (img.filled(xx, yy) && img.filled(xx + 1, yy)) { img.set(xx, yy, G[0] as Rgb); img.set(xx + 1, yy - 1, G[3] as Rgb); }
  // Braços com garras: no ataque um deles sobe.
  limb(img, [[cx - 12, y + 12], [cx - 20, y + 22], [cx - 22, y + (p.attack ? 4 : 32)]], 3, 2, G);
  limb(img, [[cx + 12, y + 12], [cx + 20, y + 22], [cx + 22 + (p.attack ? 5 : 0), y + (p.attack ? 2 : 32)]], 3, 2, G);
  for (const [gx, gy] of [[cx - 22, y + (p.attack ? 4 : 32)], [cx + 22 + (p.attack ? 5 : 0), y + (p.attack ? 2 : 32)]] as const) for (let k = -1; k <= 1; k++) img.set(gx + k * 1.5, gy + (p.attack ? -2 : 2), hex('#c8c0a0'));
  // Cabeça de polvo, alta e mole, com dobras.
  ell(img, cx, y - 3, 10, 12, G);
  for (let k = 0; k < 3; k++) for (let xx = cx - 6; xx <= cx + 6; xx++) if ((xx + k) % 3 === 0) img.set(xx, y - 10 + k * 3, G[1] as Rgb);
  // Tentáculos do rosto: seis, grossos e separados, que pendem e ondulam até o peito.
  for (let t = 0; t < 6; t++) {
    const bx = cx - 6.5 + t * 2.6, ph = t * 1.4 + p.k * 1.1 + (p.attack ? 2 : 0);
    limb(img, curl(bx, y + 4, Math.PI / 2 + (t - 2.5) * 0.16, 7, 1.9, 0.9, ph), 1.6, 0.7, [G[0] as Rgb, G[2] as Rgb, G[3] as Rgb]);
  }
  // Olhos: brilho amarelo (no poder, mais forte e com halo).
  const eye: Rgb = p.power ? hex('#fff36a') : hex('#e0c341');
  for (const s of [-1, 1]) { img.set(cx + s * 4, y - 2, eye); img.set(cx + s * 4 + 1, y - 2, eye); if (p.power) { img.set(cx + s * 4, y - 3, hex('#fffbd0')); img.set(cx + s * 5, y - 1, hex('#b8a03a')); } }
  waterline(img, y + 22, cx - 26, cx + 26, p.k);
  if (p.power) for (let k = 0; k < 16; k++) img.set(cx - 27 + k * 3.4, y + 21 - (k % 2), FOAM);
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, cx, img.h - 1, '#0e1712');
}

// ——— Dagon e os Abissais: "vasto, como Polifemo... braços escamosos" (*Dagon*); os de Innsmouth: cinza-esverdeados, barriga branca,
// olhos saltados que não fecham, guelras no pescoço, mãos e pés de membrana (*A Sombra sobre Innsmouth*). O grande no meio, três em volta.
function dagon(p: Pose): Img {
  const img = new Img(84, 66), G = tones('#2a3a33', '#3c564b', '#58796a', '#84a38f'), B = hex('#cfd8c6'), EYE = hex('#e8e6b0'), PUP = hex('#0c100c');
  const y = 22 + bob(p), cx = 40;
  const fishman = (x: number, yy: number, s: number, ph: number, raise: boolean): void => {
    // Corpo curvado e escamoso, barriga clara.
    ell(img, x, yy + 7 * s, 4.2 * s, 7 * s, G);
    for (let v = 2; v < 14; v += 2) for (let u = -4; u <= 4; u += 3) { const px = x + (u + ((v / 2) % 2) * 1.5) * s * 0.9, py = yy + (v + 1) * s * 0.9; if (img.filled(px, py)) img.set(px, py, G[0] as Rgb); }
    for (let k = -2; k <= 2; k++) img.set(x + k * s, yy + 11 * s, B);
    // Cabeça de peixe: achatada, comprida para a frente, boca larga e escura.
    ell(img, x + 1.5 * s, yy - 0.5 * s, 4.8 * s, 3.2 * s, G);
    for (let k = 0; k < 4 * s; k++) img.set(x + 2 * s + k, yy + 1.4 * s, hex('#1a1e1a'));
    // Olhos saltados (2–3 px claros) dos dois lados.
    const er = Math.max(1, Math.round(1.1 * s));
    for (const ex of [x + 3.5 * s, x - 0.5 * s]) { for (let a = -er; a <= er; a++) for (let b = -er; b <= er; b++) if (a * a + b * b <= er * er) img.set(ex + a, yy - 2.6 * s + b, EYE); img.set(ex + 0.5, yy - 2.6 * s, PUP); }
    // Guelras: três riscos escuros no pescoço.
    for (let g = 0; g < 3; g++) for (let k = 0; k < 2 * s; k++) img.set(x - 2 * s + g * s, yy + 2.6 * s + k * 0.5, G[0] as Rgb);
    // Crista/barbatana da cabeça às costas, com raios.
    for (let k = 0; k < 9 * s; k++) { const fx = x - 1 * s + k * 0.35, fy = yy - 3.6 * s + k * 0.9; for (let h = 0; h < 2 * s * (1 - k / (9 * s)) + 1; h++) img.set(fx - h, fy, k % 3 ? G[1] as Rgb : G[3] as Rgb); }
    // Braços de membrana (no ataque e no poder, sobem).
    limb(img, [[x - 4 * s, yy + 5 * s], [x - 7 * s, yy + (raise ? -2 : 9) * s]], 1.2 * s, 0.9 * s, G);
    limb(img, [[x + 4 * s, yy + 5 * s], [x + 7 * s + Math.sin(ph) * s, yy + (raise ? -3 : 9) * s]], 1.2 * s, 0.9 * s, G);
    // Mãos de membrana: três dedos abertos com a pele entre eles.
    for (const [hx, hy] of [[x - 7 * s, yy + (raise ? -2 : 9) * s], [x + 7 * s + Math.sin(ph) * s, yy + (raise ? -3 : 9) * s]] as const) {
      for (let f = -1; f <= 1; f++) limb(img, [[hx, hy], [hx + f * 1.6 * s, hy + (raise ? -2.2 : 2.2) * s]], 0.45 * s, 0.3 * s, [G[0] as Rgb, G[2] as Rgb, G[3] as Rgb]);
      for (let k = 0; k < 2 * s; k++) for (let f = -1; f <= 1; f++) img.set(hx + f * k * 0.6, hy + (raise ? -k : k) * 0.8, mix(G[2] as Rgb, hex('#a8c8b0'), 0.4));
    }
  };
  fishman(cx, y, 2.2, p.k, p.attack || p.power);
  const small: [number, number][] = [[11, 32], [69, 30], [24, 42]];
  small.forEach(([x, yy], i) => fishman(x + (p.walk ? [0, 1, 0, -1][(p.k + i) % 4] as number : 0), yy + bob(p), 1.6, p.k + i, (p.attack && i === 1) || i === 2));
  // Linha d'água na cintura: daí para baixo o corpo some no mar.
  waterline(img, 40, 2, 82, p.k, 0.85);
  if (p.power) for (let k = 0; k < 14; k++) { const x = 8 + h3(k, 1, 3) * 64, yy = 54 + h3(k, 2, 3) * 8; img.set(x, yy, hex('#c2d6e0')); img.set(x + 1, yy, hex('#8fb2c6')); }
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, cx, img.h - 1, '#101a16');
}

// ——— Shoggoth: "um amontoado informe de bolhas protoplásmicas, levemente luminoso, com miríades de olhos temporários que se formam
// e se desfazem como pústulas de luz esverdeada" (*Nas Montanhas da Loucura*). Preto úmido e furta-cor, borda que ferve a cada quadro.
function shoggoth(p: Pose): Img {
  const img = new Img(74, 56), K = tones('#0c0e12', '#1a1e26', '#2c323e', '#4a5464');
  const cx = 35 + (p.run ? 2 : 0), base = 50, ph = p.k * 1.7 + (p.attack ? 3 : 0) + (p.power ? 5 : 0);
  ell(img, cx, base - 12, 21, 12, K);
  // Bolhas grandes e pequenas que mudam de lugar e de tamanho a cada quadro: a borda nunca é lisa.
  for (let i = 0; i < 22; i++) {
    const a = h3(i, 1, 21) * Math.PI * 1.15 - 0.07, rr = 2.5 + h3(i, 2, 21) * 6 + Math.sin(ph + i * 1.7) * 1.8;
    const dist = 0.75 + 0.3 * h3(i, 3, 21);
    const x = cx - Math.cos(a) * 22 * dist, y = base - 10 - Math.sin(a) * 17 * dist + Math.cos(ph * 0.7 + i) * 1.5;
    ell(img, x, y, rr, rr * 0.9, K);
    // Brilho úmido no alto de cada bolha.
    img.set(x - rr * 0.4, y - rr * 0.5, hex('#7d8aa0')); if (rr > 4) img.set(x - rr * 0.4 + 1, y - rr * 0.5, hex('#5c6880'));
  }
  if (p.attack) { ell(img, cx + 27, base - 11, 8, 7, K); img.set(cx + 25, base - 15, hex('#7d8aa0')); }
  // Furta-cor: manchas roxas e verdes no corpo.
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.filled(x, y) && h3(x >> 1, y >> 1, 23 + p.k) < 0.07) img.set(x, y, h3(x, y, 24) < 0.5 ? hex('#4c3d6a') : hex('#2f5b52'));
  // Olhos verdes de 2 × 2 com pupila, que abrem e fecham (outro sorteio por quadro); no poder, muitos.
  const eyes = p.power ? 18 : 8;
  for (let e = 0; e < eyes; e++) {
    const x = Math.round(cx - 20 + h3(e, p.k + (p.power ? 7 : 0), 25) * 40), y = Math.round(base - 22 + h3(e, p.k + 3, 26) * 16);
    if (!img.filled(x, y) || !img.filled(x + 1, y + 1)) continue;
    const open = h3(e, p.k, 28) < 0.75;
    img.set(x, y, hex('#b6ff7a')); img.set(x + 1, y, hex('#7ee04c'));
    if (open) { img.set(x, y + 1, hex('#7ee04c')); img.set(x + 1, y + 1, hex('#1a3a10')); }
  }
  for (let x = cx - 26; x < cx + 22; x++) if (h3(x, 1, 27) < 0.7) img.set(x, base + 1 + (x % 3 === 0 ? 1 : 0), hex('#1f3a2c'));
  if (p.gone) vanish(img, 0.6, hex('#2f3a36'));
  return finish(img, cx, base + 2, '#050607');
}

// ——— Coisas Antigas: corpo em barril com sulcos, asas de membrana que se dobram em leque, cabeça em estrela de cinco pontas num pescoço,
// tentáculos embaixo (*Nas Montanhas da Loucura*). Cinza-escuro e esverdeado; três juntas, construindo.
function elder(p: Pose): Img {
  const img = new Img(84, 56), G = tones('#2e3540', '#45505e', '#64717f', '#8e9aa6'), M = tones('#3d3346', '#54465f', '#6e5f7c', '#8f80a0');
  const one = (x: number, base: number, s: number, ph: number, open: boolean): void => {
    // Asas: dobradas, um leque fechado de membrana colado ao lado do barril; abertas, leque de membrana com nervuras.
    if (!open) for (const sd of [-1, 1]) for (let yy = 0; yy < 10 * s; yy++) { const w = 0.6 * s + yy * 0.22; for (let k = 0; k < w; k++) img.set(x + sd * (3.2 * s + k), base - 14 * s + yy, (yy + Math.round(k)) % 3 === 0 ? M[0] as Rgb : M[k > w - 1 ? 2 : 1] as Rgb); }
    if (open) for (const sd of [-1, 1]) {
      const n = 5, len = 9 * s;
      for (let r = 0; r < n; r++) {
        const ang = -Math.PI / 2 + sd * (0.35 + r * 0.28);
        const tip: [number, number] = [x + sd * 2 * s + Math.cos(ang) * len, base - 11 * s + Math.sin(ang) * len];
        if (r > 0) { // membrana entre duas nervuras
          const pa = -Math.PI / 2 + sd * (0.35 + (r - 1) * 0.28);
          for (let k = 0; k <= len; k++) for (let q = 0; q <= 4; q++) { const t = q / 4, an = pa + (ang - pa) * t; img.set(x + sd * 2 * s + Math.cos(an) * k, base - 11 * s + Math.sin(an) * k, M[1 + ((k + q) % 2)] as Rgb); }
        }
        limb(img, [[x + sd * 2 * s, base - 11 * s], tip], 0.5 * s, 0.4 * s, [M[0] as Rgb, M[0] as Rgb, M[3] as Rgb]);
      }
    }
    // Barril com sulcos.
    ell(img, x, base - 8 * s, 3.4 * s, 7 * s, G);
    // Faixas de través no barril (como aros), não nervuras de cacto.
    for (let k = 0; k < 3; k++) for (let xx = -3; xx <= 3; xx++) img.set(x + xx * s, base - (4 + k * 4) * s, G[1] as Rgb);
    // Pescoço e estrela de cinco pontas (com o olho vermelho no meio).
    limb(img, [[x, base - 15 * s], [x + Math.sin(ph) * s, base - 18 * s]], 0.8 * s, 0.7 * s, G);
    for (let a = 0; a < 5; a++) { const an = (a / 5) * Math.PI * 2 + ph * 0.2; const tx = x + Math.sin(ph) * s + Math.cos(an) * 3.8 * s, ty = base - 19 * s + Math.sin(an) * 3 * s; limb(img, [[x + Math.sin(ph) * s, base - 19 * s], [tx, ty]], 1.2 * s, 0.7 * s, tones('#5a3e4a', '#7a5462', '#9c7282')); img.set(tx, ty, hex('#f0e07a')); }
    
    // Tentáculos-pés.
    for (let t = 0; t < 5; t++) limb(img, curl(x - 2 * s + t * s, base - 2 * s, Math.PI / 2 + (t - 2) * 0.55, 4, 1.3 * s, 0.9, ph + t), 0.8 * s, 0.35 * s, G);
  };
  const ph = p.k * 1.2, open = p.power || p.attack;
  one(18, 48 + bob(p), 1.6, ph, open);
  one(40, 46 - bob(p), 1.9, ph + 1, open);
  one(62, 48 + bob(p), 1.5, ph + 2, p.power);
  if (p.gone) vanish(img, 0.55, hex('#c8d4dc'));
  return finish(img, 40, img.h - 1, '#121614');
}

// ——— Mi-Go: "coisas rosadas, de uns cinco pés, de corpo de crustáceo com grandes pares de barbatanas dorsais ou asas de membrana e
// vários pares de membros articulados, e um elipsoide enrolado, coberto de antenas curtíssimas, onde seria a cabeça"
// (*Um Sussurro nas Trevas*). Voam em bando; a cabeça muda de cor quando falam (no poder).
function migo(p: Pose): Img {
  const img = new Img(74, 56), P = tones('#7a3e4a', '#a35866', '#c77d86', '#e6aab0'), J = hex('#5a2a34');
  const one = (x: number, y: number, s: number, ph: number): void => {
    const flap = Math.sin(ph * 1.6) > 0 ? 1 : -1;
    // Asas de membrana (um par grande, nas costas).
    // Duas asas de membrana separadas, abertas para os lados (com nervuras), que batem.
    for (const sd of [-1, 1]) {
      const root: [number, number] = [x + sd * 3 * s, y - 1 * s], tip: [number, number] = [x + sd * 12 * s, y - (flap > 0 ? 7 : 1) * s], low: [number, number] = [x + sd * 9 * s, y + 3 * s];
      for (let k = 0; k <= 12; k++) for (let q = 0; q <= 12; q++) { const a = k / 12, b = (q / 12) * (1 - a); img.set(root[0] + (tip[0] - root[0]) * a + (low[0] - root[0]) * b, root[1] + (tip[1] - root[1]) * a + (low[1] - root[1]) * b, q % 4 === 0 ? hex('#5f4a5c') : mix(hex('#a888a0'), hex('#6a5468'), a)); }
      limb(img, [root, tip], 0.5 * s, 0.3 * s, [hex('#4a3848'), hex('#4a3848'), hex('#7a6070')]);
    }
    // Corpo de crustáceo em placas: segmentos com junta escura entre eles.
    for (let seg = 0; seg < 4; seg++) { ell(img, x, y + (seg * 2.6 - 2) * s, (3.2 - seg * 0.35) * s, 1.6 * s, P); for (let k = -3; k <= 3; k++) img.set(x + k * s * 0.8, y + (seg * 2.6 - 0.6) * s, J); }
    // Três pares de patas finas articuladas: coxa, joelho dobrado, canela.
    for (let l = 0; l < 3; l++) for (const sd of [-1, 1]) {
      const hx = x + sd * 2.2 * s, hy = y + (l * 2.4) * s, kx = hx + sd * 3 * s, ky = hy + 1.5 * s + Math.sin(ph + l) * s * 0.5, fx = kx - sd * 0.8 * s, fy = ky + 3.4 * s;
      limb(img, [[hx, hy], [kx, ky]], 0.5 * s, 0.4 * s, P); limb(img, [[kx, ky], [fx, fy]], 0.4 * s, 0.3 * s, P); img.set(kx, ky, J);
    }
    // Cabeça: elipsoide grande, com dobras (como um cérebro) e antenas curtas em volta.
    const hc: Rgb = p.power ? (h3(ph | 0, x | 0, 31) < 0.5 ? hex('#7fd0ff') : hex('#ffd46a')) : hex('#b8a8c8');
    const hx = x + 0.5 * s, hy = y - 6.5 * s, rx = 3.8 * s, ry = 3 * s;
    ell(img, hx, hy, rx, ry, [mix(hc, hex('#000000'), 0.45), mix(hc, hex('#000000'), 0.22), hc, mix(hc, hex('#ffffff'), 0.4)]);
    for (let a = 0; a < 3; a++) for (let t = -1; t <= 1; t += 0.25) img.set(hx + t * rx * 0.8, hy - ry * 0.5 + a * ry * 0.5 + Math.sin(t * 6 + a) * 0.6, mix(hc, hex('#000000'), 0.4));
    for (let a = 0; a < 10; a++) { const an = (a / 10) * Math.PI * 2; img.set(hx + Math.cos(an) * (rx + 1), hy + Math.sin(an) * (ry + 1), hex('#f0d8c8')); }
  };
  const ph = p.k;
  one(18, 24 + (ph % 2), 1.4, ph);
  one(48, 17 - (ph % 2), 1.6, ph + 1);
  one(56, 38 + (ph % 2), 1.2, ph + 2);
  if (p.attack) ell(img, 48, 38, 3, 2, tones('#5a4632', '#6e563e', '#8a6e50', '#a8896a'));
  if (p.gone) vanish(img, 0.6, hex('#e6dde4'));
  return finish(img, 37, img.h - 1, '#2a1218');
}

// ——— A Cor que Caiu do Espaço: "não era cor nenhuma do nosso espectro"; brilha nos poços e nas plantas, que ficam quebradiças e cinza;
// no fim sobe para o céu numa coluna (*A Cor que Caiu do Espaço*). Uma luz sem forma de bicho: núcleo que ofusca, halo que pulsa e tinge
// o chão em volta, e uma névoa que sobe.
function colour(p: Pose): Img {
  const img = new Img(76, 80), cx = 38, base = 72;
  const pulse = [0, 0.15, 0.3, 0.15][p.k % 4] as number + (p.power ? 0.35 : 0) + (p.attack ? 0.2 : 0);
  const C = [hex('#e98aff'), hex('#b2f2ff'), hex('#ff9ade'), hex('#f6ffd0')];
  const col = p.power || p.gone;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const dx = (x - cx) / (30 + pulse * 6), dy = (y - base + 7) / (11 + pulse * 2), d = Math.hypot(dx, dy);
    const colX = Math.abs(x - cx) / (5 + (base - y) * 0.06), up = y < base - 6 && col && colX < 1;
    if (d > 1 && !up) continue;
    let c: Rgb, a = 255;
    if (up) {
      if (h3(x >> 1, y >> 1, 41 + p.k) < colX * 0.7 + (p.gone ? ((base - y) / img.h) * 0.6 : 0)) continue;
      c = mix(C[(x + y + p.k) % 4] as Rgb, hex('#ffffff'), 0.4); a = 210;
    } else if (d < 0.22) { c = hex('#ffffff'); }
    else if (d < 0.45) { c = mix(C[Math.floor(h3(x, y, 43 + p.k) * 4)] as Rgb, hex('#ffffff'), 0.55); }
    else {
      // Halo: tinge o chão (pontilhado que fica mais ralo para fora, como luz).
      if (h3(x, y, 47 + p.k) > (1 - d) * 1.4) continue;
      c = C[Math.floor(h3(x, y, 45) * 4)] as Rgb; a = 150;
    }
    img.set(x, y, c, a);
  }
  if (p.attack) for (const s of [-1, 1]) for (let k = 0; k < 22; k++) img.set(cx + s * (10 + k), base - 7 + Math.round(Math.sin(k * 0.8) * 1.5), C[k % 4] as Rgb);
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
// esmaga, e só se veem os rastros enormes (*O Horror de Dunwich*). Muitos globos de tamanhos variados, encavalados, cada um com o reflexo
// que muda de matiz de um quadro para o outro e o brilho de vidro.
function yogSothoth(p: Pose): Img {
  const img = new Img(68, 66), cx = 34, cy = 30;
  const n = p.power ? 22 : 17, spread = p.attack ? 1.3 : p.gone ? 1.6 : 1;
  const hue = (t: number): Rgb => { const k = ((t % 1) + 1) % 1 * 6, i = Math.floor(k), f = k - i, q = 1 - f; const v = [[1, f, 0], [q, 1, 0], [0, 1, f], [0, q, 1], [f, 0, 1], [1, 0, q]][i] as number[]; return [Math.round(110 + 140 * (v[0] as number)), Math.round(110 + 140 * (v[1] as number)), Math.round(120 + 135 * (v[2] as number))]; };
  const order = [...Array(n).keys()].sort((a, b) => h3(a, 9, 51) - h3(b, 9, 51));
  for (const i of order) {
    const a = i * 2.4 + p.k * 0.35, r = (3 + (i % 5) * 3.6) * spread, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8 + bob(p);
    const rad = 2.2 + h3(i, 1, 51) * 5.5;
    for (let yy = Math.floor(y - rad); yy <= Math.ceil(y + rad); yy++) for (let xx = Math.floor(x - rad); xx <= Math.ceil(x + rad); xx++) {
      const nx = (xx - x) / rad, ny = (yy - y) / rad, d = nx * nx + ny * ny;
      if (d > 1) continue;
      // Furta-cor: o matiz gira pela superfície do globo e anda com o quadro; borda mais escura, centro mais claro.
      const c = hue(h3(i, 2, 51) + nx * 0.35 + ny * 0.25 + p.k * 0.12);
      img.set(xx, yy, mix(c, hex('#1a1030'), d * 0.5));
    }
    img.set(x - rad * 0.4, y - rad * 0.45, hex('#ffffff')); if (rad > 4) img.set(x - rad * 0.4 + 1, y - rad * 0.45, hex('#e8f0ff'));
  }
  if (p.walk || p.run || p.attack) for (let s = 0; s < 3; s++) {
    const fx = 10 + s * 18 + p.k * 2, fy = 60 - (s % 2) * 3;
    for (let y = -2; y <= 2; y++) for (let x = -4; x <= 4; x++) if ((x * x) / 16 + (y * y) / 4 <= 1) img.set(fx + x, fy + y, hex('#3a2e22'));
  }
  if (p.gone) vanish(img, 0.5, hex('#ffffff'));
  return finish(img, cx, 64, '#120a1e');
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

// ——— Kraken (novo desenho): "abaixo dos trovões do mar raso, muito fundo... dorme o kraken" (Tennyson, *The Kraken*). Uma lula colossal:
// o manto em ponta sai da água com o olho enorme, e os braços — afinando, com ventosas — rompem a superfície em alturas diferentes e se enrolam.
function kraken(p: Pose): Img {
  const img = new Img(104, 76), K = tones('#3e1426', '#5a1e36', '#7c2c48', '#a2465e'), S = hex('#f0d0d0');
  const cx = 52, y = 52 + bob(p), up = p.attack ? 1.5 : p.power ? 1.25 : 1;
  // Oito braços de alturas e curvas diferentes, afinando até a ponta enrolada, com ventosas claras do lado de dentro.
  const arms: [number, number, number][] = [[-30, 14, -1], [-20, 22, -1], [-11, 17, 1], [-38, 9, 1], [26, 20, 1], [36, 12, -1], [16, 15, -1], [44, 8, 1]];
  arms.forEach(([dx, h, curlDir], a) => {
    const base = cx + dx, pts: [number, number][] = [], H = h * up, wob = Math.sin(p.k * 1.3 + a) * 2;
    for (let t = 0; t <= 14; t++) { const u = t / 14; pts.push([base + Math.sin(u * 2.2 + a) * 3 + wob * u, y - 1 - u * H]); }
    // Ponta enrolada.
    let [x, yy] = pts[pts.length - 1] as [number, number];
    for (let t = 0; t < 7; t++) { const an = -Math.PI / 2 + curlDir * t * 0.75; x += Math.cos(an) * 1.4; yy += Math.sin(an) * 1.4; pts.push([x, yy]); }
    limb(img, pts, 2.8, 0.5, K);
    for (let t = 2; t < 13; t += 2) { const q = pts[t] as [number, number]; img.set(q[0] + curlDir, q[1], S); }
  });
  // Manto em ponta, de pé, saindo da água; olho enorme amarelo de pupila escura; barbatana na ponta.
  for (let yy = y - 26; yy <= y + 2; yy++) {
    const t = (yy - (y - 26)) / 28, half = 3 + t * 11;
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const l = (cx - x) / half - (1 - t) * 0.3; img.set(x, yy, K[l > 0.45 ? 3 : l > 0 ? 2 : l > -0.5 ? 1 : 0] as Rgb); }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) img.set(cx + s * (3 + k * 0.6), y - 26 + k, K[2] as Rgb);
  for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) if ((a * a) / 9 + (b * b) / 4 <= 1) img.set(cx + 4 + a, y - 8 + b, hex('#f0d24a'));
  for (let b = -1; b <= 1; b++) img.set(cx + 5, y - 8 + b, hex('#101010'));
  img.set(cx + 3, y - 9, hex('#fffbe0'));
  waterline(img, y + 1, 2, 102, p.k);
  if (p.power) for (let k = 0; k < 30; k++) { const an = k * 0.4, r = 28 + (k % 3) * 4; img.set(cx + Math.cos(an) * r, y + 5 + Math.sin(an) * r * 0.25, k % 2 ? FOAM : FOAM2); }
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, cx, img.h - 1, '#1a0610');
}

// ——— Baleia branca (novo desenho): o cachalote branco de *Moby Dick* — cabeça enorme e quadrada, "testa enrugada como neve", corcova
// branca, cicatrizes e arpões velhos cravados com as cordas penduradas. Meio afundada: a linha d'água corta o corpo no meio e a parte de
// baixo some no mar. No parado, o esguicho em leque; no ataque, a cabeça sobe e a mandíbula estreita abre; no poder, a cauda bate.
function whiteWhale(p: Pose): Img {
  const img = new Img(100, 46), Wt = tones('#9aa6ae', '#c2ccd2', '#dfe6ea', '#f6f9fa');
  const y = 30 + bob(p), x0 = 22, len = 62, lift = p.attack ? -4 : 0;
  for (let u = 0; u < len; u++) {
    const t = u / (len - 1);
    // Perfil: afina devagar até o rabo (sem gargalo), corcova a 40%, testa alta e redonda na frente.
    let top = 1.5 + 6.5 * Math.sin(Math.min(1, t / 0.7) * Math.PI / 2) + (t > 0.34 && t < 0.46 ? Math.sin(((t - 0.34) / 0.12) * Math.PI) * 1.6 : 0);
    if (t > 0.93) top *= Math.sqrt(Math.max(0, 1 - ((t - 0.93) / 0.07) ** 2) * 0.6 + 0.4);
    const bot = 2 + 5 * Math.sin(Math.min(1, t / 0.6) * Math.PI / 2), cy = y + (t > 0.62 ? lift * (t - 0.62) / 0.38 : 0);
    for (let v = -Math.ceil(top); v <= Math.ceil(bot); v++) {
      if (v < -top || v > bot) continue;
      const l = v < 0 ? -v / top : -v / bot;
      img.set(x0 + u, cy + v, Wt[l > 0.55 ? 3 : l > 0.1 ? 2 : l > -0.5 ? 1 : 0] as Rgb);
    }
  }
  for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) img.set(x0 + len - 12 + i, y - 6 + k * 2 + lift, Wt[1] as Rgb);
  for (let k = 0; k < 6; k++) { const sx = x0 + 8 + h3(k, 1, 71) * 36, sy = y - 3 + h3(k, 2, 71) * 2; for (let i = 0; i < 4; i++) img.set(sx + i, sy + (i % 2), hex('#8a8f92')); }
  // Olho (2 px escuros) acima da boca e a mandíbula estreita e clara, separada da cabeça por uma linha escura.
  const ex = x0 + len - 16, ey = Math.round(y - 1 + lift * 0.4);
  img.set(ex, ey, hex('#101418')); img.set(ex + 1, ey, hex('#101418'));
  const open = p.attack ? 3 : 0;
  for (let i = 0; i < 20; i++) { const jx = x0 + len - 22 + i, jy = Math.round(y + 1 + lift * 0.4 + open * (i / 20)); img.set(jx, jy, hex('#4a545a')); img.set(jx, jy + 1, Wt[2] as Rgb); }
  if (p.attack) for (let i = 2; i < 20; i += 2) img.set(x0 + len - 22 + i, Math.round(y + lift * 0.4), FOAM);
  for (const [hx, hy, bend] of [[x0 + 20, y - 6, 1], [x0 + 30, y - 8, -1], [x0 + 40, y - 7, 1]] as const) {
    for (let i = 0; i < 5; i++) img.set(hx - i * 0.5 + (i > 2 ? bend : 0), hy - i, hex('#5e4a30'));
    for (let i = 0; i < 6; i++) img.set(hx - 2 - i * 0.5, hy - 3 + i, hex('#b0a078'));
  }
  // Esguicho em leque (gotas), curto, saindo do alto da cabeça para a frente.
  if (f0(p)) for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + 0.35 + (k % 5 - 2) * 0.25, r = 3 + (k / 14) * 7; img.set(x0 + len - 6 + Math.cos(a) * r, y - 8 + Math.sin(a) * r, k % 3 ? FOAM : FOAM2); }
  const ty = y + (p.power ? -8 : p.walk ? [2, 0, -2, 0][p.k] as number : 0);
  limb(img, [[x0, y - 1], [x0 - 8, ty - 1]], 2.6, 1.4, Wt);
  for (const s of [-1, 1]) limb(img, [[x0 - 8, ty - 1], [x0 - 14, ty - 1 + s * 6]], 2, 0.8, Wt);
  if (p.power) for (let k = 0; k < 20; k++) img.set(x0 - 18 + h3(k, 1, 73) * 16, ty - 4 - h3(k, 2, 73) * 10, k % 2 ? FOAM : FOAM2);
  waterline(img, y, x0 - 16, x0 + len + 2, p.k, 0.88);
  if (p.gone) vanish(img, 0.55, WATER);
  return finish(img, x0 + len / 2, img.h - 1, '#3a4248');
}
const f0 = (p: Pose): boolean => !p.walk && !p.run && !p.attack && !p.power && !p.gone;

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
