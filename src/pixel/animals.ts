import { hex, type Rgb } from './palette';
import { Img } from './raster';
import { SPECIES_IDS, type SpeciesId } from '../world/species';

/**
 * Bichos em pixel de arte, de lado e levemente do alto (`docs/M3-estilo.md`): o cervo do vídeo tem ~9×9.
 * Cada espécie é montada em código a partir de partes (corpo, pescoço, cabeça, pernas, cauda, chifres, orelhas), com 3 a 4 tons:
 * dorso mais claro em cima, barriga e pernas mais escuras, sem contorno preto. Todos olham para a direita; o desenho espelha para a esquerda.
 */
export const FRAMES = ['idle', 'walkA', 'walkB', 'eat', 'dead'] as const;
export type Frame = (typeof FRAMES)[number];

interface Look {
  len: number; depth: number; leg: number; legW?: number;
  neck: number; neckUp?: number; headW: number; headH: number; snout?: number;
  tail?: 'thin' | 'tuft' | 'bushy' | 'short' | 'long' | 'curl' | 'none';
  horns?: 'lyre' | 'antler' | 'palm' | 'curve' | 'short' | 'none';
  ears?: 'small' | 'tall' | 'big' | 'round' | 'none';
  hump?: [number, number];
  mane?: string; trunk?: boolean; tusk?: boolean;
  pattern?: 'stripes' | 'spots' | 'none';
  top: string; main: string; under: string; legC: string; dark: string; accent?: string;
}

/** As espécies de terra (as do mar e as míticas entram pela folha da T3). */
export const LOOKS: Partial<Record<SpeciesId, Look>> = {
  antilope: { len: 6, depth: 3, leg: 3, neck: 2, headW: 3, headH: 2, snout: 1, tail: 'short', horns: 'lyre', ears: 'small', top: '#9b5a2c', main: '#b8733d', under: '#ead7b5', legC: '#9a6236', dark: '#2a1c12' },
  cervo: { len: 6, depth: 3, leg: 3, neck: 2, headW: 3, headH: 2, snout: 1, tail: 'short', horns: 'antler', ears: 'small', top: '#7d5233', main: '#946540', under: '#d8c3a0', legC: '#6e4a30', dark: '#24180f' },
  rena: { len: 7, depth: 3, leg: 3, neck: 2, headW: 3, headH: 2, snout: 1, tail: 'short', horns: 'antler', ears: 'small', top: '#8a7a68', main: '#a09080', under: '#ece4d4', legC: '#6f6254', dark: '#2a241e', accent: '#e9e1d2' },
  alce: { len: 9, depth: 4, leg: 5, neck: 2, neckUp: 1, headW: 4, headH: 3, snout: 2, tail: 'short', horns: 'palm', ears: 'small', hump: [6, 1], top: '#3f2c20', main: '#56392a', under: '#5f4532', legC: '#7a6450', dark: '#1a120c', accent: '#c4ad86' },
  zebra: { len: 8, depth: 4, leg: 4, neck: 3, headW: 3, headH: 2, snout: 2, tail: 'tuft', ears: 'small', mane: '#242120', pattern: 'stripes', top: '#f0eee8', main: '#e6e4dd', under: '#d6d4cc', legC: '#e6e4dd', dark: '#242120' },
  elefante: { len: 13, depth: 7, leg: 5, legW: 2, neck: 0, headW: 5, headH: 5, snout: 0, tail: 'thin', ears: 'big', trunk: true, tusk: true, top: '#9a968f', main: '#86827c', under: '#6e6a65', legC: '#77736d', dark: '#3c3a37', accent: '#f1ead6' },
  leao: { len: 8, depth: 3, leg: 3, neck: 0, headW: 3, headH: 3, snout: 1, tail: 'tuft', ears: 'round', mane: '#7a4a22', top: '#c8964f', main: '#d3a25c', under: '#e2c288', legC: '#c08c4a', dark: '#2a1a0e' },
  lebre: { len: 6, depth: 3, leg: 1, neck: 0, headW: 3, headH: 2, snout: 0, tail: 'short', ears: 'tall', top: '#8f7a62', main: '#a48e74', under: '#e3d7c4', legC: '#8a755d', dark: '#2a2018', accent: '#f2ece0' },
  lobo: { len: 7, depth: 3, leg: 3, neck: 1, headW: 3, headH: 2, snout: 2, tail: 'bushy', ears: 'small', top: '#4f4c48', main: '#6e6a64', under: '#b9b2a6', legC: '#625e58', dark: '#1d1b19' },
  loboArtico: { len: 7, depth: 3, leg: 3, neck: 1, headW: 3, headH: 2, snout: 2, tail: 'bushy', ears: 'small', top: '#dcd8cf', main: '#ebe8e1', under: '#cfcac0', legC: '#d8d4cb', dark: '#2a2826' },
  javali: { len: 7, depth: 4, leg: 2, neck: 0, headW: 3, headH: 3, snout: 2, tail: 'thin', ears: 'small', tusk: true, mane: '#2f241c', top: '#3f3128', main: '#54433a', under: '#5e4d43', legC: '#3a2d25', dark: '#18120e', accent: '#e8e0cc' },
  urso: { len: 9, depth: 5, leg: 3, legW: 2, neck: 0, headW: 4, headH: 3, snout: 1, tail: 'none', ears: 'round', hump: [6, 1], top: '#4d3423', main: '#5f412c', under: '#4a3122', legC: '#45301f', dark: '#1a110b' },
  bisao: { len: 10, depth: 5, leg: 3, legW: 2, neck: 0, headW: 3, headH: 4, snout: 0, tail: 'tuft', horns: 'short', ears: 'none', hump: [7, 2], mane: '#2c1d13', top: '#4a3020', main: '#5b3c28', under: '#4a3121', legC: '#3b2719', dark: '#150e09', accent: '#d8d0c0' },
  capivara: { len: 6, depth: 4, leg: 1, neck: 0, headW: 3, headH: 3, snout: 1, tail: 'none', ears: 'round', top: '#7a5a3c', main: '#8d6a48', under: '#7d5d40', legC: '#6a4d33', dark: '#21170e' },
  macaco: { len: 4, depth: 3, leg: 2, neck: 0, headW: 3, headH: 3, snout: 0, tail: 'curl', ears: 'round', top: '#5a4130', main: '#6e5039', under: '#c6a684', legC: '#5a4130', dark: '#1e140d', accent: '#d9b893' },
  onca: { len: 8, depth: 3, leg: 3, neck: 0, headW: 3, headH: 3, snout: 1, tail: 'long', ears: 'round', pattern: 'spots', top: '#d39a44', main: '#dda650', under: '#efdcb2', legC: '#cf963f', dark: '#2a1a0c' },
  jacare: { len: 10, depth: 2, leg: 1, neck: 0, headW: 4, headH: 2, snout: 3, tail: 'long', ears: 'none', top: '#4f5a33', main: '#5e6b3c', under: '#a6a27a', legC: '#4a5530', dark: '#1c2012' },
  camelo: { len: 8, depth: 4, leg: 5, neck: 4, neckUp: 2, headW: 3, headH: 2, snout: 2, tail: 'thin', ears: 'small', hump: [4, 3], top: '#c49a62', main: '#b88d56', under: '#d4b383', legC: '#ab8250', dark: '#2a1e10' },
  cabra: { len: 6, depth: 3, leg: 3, neck: 1, headW: 3, headH: 2, snout: 1, tail: 'short', horns: 'curve', ears: 'small', top: '#d8d0c0', main: '#c9c0ae', under: '#e8e2d6', legC: '#a89f8e', dark: '#2a2620', accent: '#3c3730' },
};

const shade = (c: Rgb, k: number): Rgb => [Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k)];

interface Colors { top: Rgb; main: Rgb; under: Rgb; leg: Rgb; dark: Rgb; accent: Rgb; mane: Rgb | null }

function colorsOf(l: Look): Colors {
  return { top: hex(l.top), main: hex(l.main), under: hex(l.under), leg: hex(l.legC), dark: hex(l.dark), accent: hex(l.accent ?? l.under), mane: l.mane ? hex(l.mane) : null };
}

/**
 * Monta um quadro do bicho, de lado, olhando para a direita. O pé fica embaixo do meio do corpo.
 * Coordenadas de trabalho: x do traseiro (0) para a frente; `ground` é a linha do chão.
 */
function quad(l: Look, frame: Frame): Img {
  const W = 48, H = 40, img = new Img(W, H), c = colorsOf(l);
  const lw = l.legW ?? 1, dead = frame === 'dead';
  const ground = H - 4;
  const ox = 10;
  const y0 = dead ? ground - l.depth : ground - l.leg - l.depth;
  const x0 = ox, x1 = ox + l.len - 1;
  // Pernas: duas de trás e duas da frente; as do outro lado do corpo são mais escuras.
  const legX = [x0 + 1, x0 + 1 + lw + (l.len > 8 ? 1 : 0), x1 - 1 - lw - (l.len > 8 ? 1 : 0), x1 - lw + 1];
  const farLeg = shade(c.leg, 0.78);
  const drawLeg = (x: number, far: boolean, swing: number): void => {
    const col = far ? farLeg : c.leg;
    if (dead) {
      // Deitado de lado: as pernas esticam para a frente, rente ao chão.
      for (let i = 0; i < l.leg + 1; i++) img.set(x + i, ground - 1 + Math.min(1, Math.floor(i / 2)), far ? farLeg : c.leg);
      return;
    }
    for (let k = 0; k < lw; k++) for (let i = 0; i < l.leg; i++) {
      const low = i >= Math.ceil(l.leg / 2);
      img.set(x + k + (low ? swing : 0), y0 + l.depth + i, i === l.leg - 1 && l.leg > 2 ? shade(col, 0.55) : col);
    }
  };
  const swings: Record<Frame, readonly number[]> = { idle: [0, 0, 0, 0], walkA: [1, -1, -1, 1], walkB: [-1, 1, 1, -1], eat: [0, 0, 0, 0], dead: [0, 0, 0, 0] };
  const sw = swings[frame];
  drawLeg(legX[1] as number, true, sw[1] as number);
  drawLeg(legX[3] as number, true, sw[3] as number);
  // Cauda.
  const tailY = y0 + 1;
  switch (l.tail) {
    case 'thin': img.line(x0 - 1, tailY, x0 - 1, tailY + 2, c.top); break;
    case 'tuft': img.line(x0 - 1, tailY, x0 - 1, tailY + 2, c.main); img.set(x0 - 1, tailY + 3, c.mane ?? c.dark); break;
    case 'bushy': img.line(x0 - 1, tailY, x0 - 2, tailY + 2, c.main); img.set(x0 - 2, tailY + 3, c.under); img.set(x0 - 1, tailY + 1, c.top); break;
    case 'short': img.set(x0 - 1, tailY, c.top); break;
    case 'long': img.line(x0 - 1, tailY, x0 - 4, tailY + 1, c.main); img.set(x0 - 4, tailY + 1, c.dark); break;
    case 'curl': img.line(x0 - 1, tailY + 1, x0 - 3, tailY - 1, c.main); img.line(x0 - 3, tailY - 1, x0 - 3, tailY - 3, c.main); img.set(x0 - 2, tailY - 3, c.main); break;
    default: break;
  }
  // Corpo: dorso claro, barriga mais escura ou clara, cantos arredondados.
  for (let y = y0; y < y0 + l.depth; y++) for (let x = x0; x <= x1; x++) {
    const r = y - y0, corner = (x === x0 || x === x1) && (r === 0 || (r === l.depth - 1 && l.depth > 2));
    if (corner) continue;
    img.set(x, y, r === 0 ? c.top : r === l.depth - 1 && l.depth > 2 ? c.under : c.main);
  }
  if (l.hump) {
    const [hx, hh] = l.hump;
    for (let i = 1; i <= hh; i++) for (let x = x0 + hx - 2 + i; x <= x0 + hx + 2 - i; x++) img.set(x, y0 - i, c.top);
  }
  if (l.pattern === 'stripes') for (let x = x0 + 1; x <= x1; x += 2) for (let y = y0; y < y0 + l.depth - 1; y++) if (img.filled(x, y) && !(y === y0 + l.depth - 2 && x % 4 === 1)) img.set(x, y, c.dark);
  if (l.pattern === 'spots') for (let x = x0 + 1; x < x1; x += 2) img.set(x, y0 + 1 + (x % 3 === 0 ? 0 : 1), c.dark);
  drawLeg(legX[0] as number, false, sw[0] as number);
  drawLeg(legX[2] as number, false, sw[2] as number);
  if (l.pattern === 'stripes' && !dead) for (const x of [legX[0], legX[2]] as number[]) img.set(x, y0 + l.depth + 1, c.dark);
  // Pescoço e cabeça: de pé, a cabeça fica no alto, à frente; comendo, desce até o chão; morto, deitada.
  const eat = frame === 'eat';
  let hx: number, hy: number;
  if (dead) { hx = x1 + 1; hy = ground - l.headH; }
  else if (eat) { hx = x1 + Math.max(1, l.neck - 1); hy = ground - l.headH; }
  else { hx = x1 - 1 + Math.max(0, l.neck - 1); hy = y0 - (l.neck > 0 ? l.neck + (l.neckUp ?? 0) - 1 : 0) - (l.neck > 0 ? 1 : 0); if (l.neck === 0) hy = y0 - 1; }
  if (l.neck > 0) {
    const nx0 = x1 - 1, ny0 = y0 + 1;
    for (let w = 0; w < 2; w++) img.line(nx0 + w, ny0, hx + w, hy + l.headH - 1, w === 0 ? c.main : c.top);
  }
  if (c.mane) {
    const mane = c.mane;
    if (l.neck > 0 && !dead) img.line(x1 - 1, y0, hx, hy, mane);
    else if (!dead) for (let y = hy - 1; y <= hy + l.headH; y++) for (let x = hx - 1; x <= hx + 1; x++) img.set(x, y, mane);
  }
  if (l.ears === 'big') for (let y = hy; y < hy + l.headH + 1; y++) for (let x = hx - 2; x <= hx; x++) img.set(x, y, shade(c.main, 0.8));
  for (let y = hy; y < hy + l.headH; y++) for (let x = hx; x < hx + l.headW; x++) img.set(x, y, y === hy ? c.top : c.main);
  const snout = l.snout ?? 0;
  for (let i = 0; i < snout; i++) img.set(hx + l.headW + i, hy + l.headH - 1, i === snout - 1 ? shade(c.main, 0.85) : c.main);
  if (snout > 1) img.set(hx + l.headW + snout - 1, hy + l.headH - 1, c.dark);
  if (!dead) img.set(hx + l.headW - 1, hy + (l.headH > 2 ? 1 : 0), c.dark);
  if (l.trunk) {
    const tx = hx + l.headW, bottom = eat ? ground : hy + l.headH + 3;
    img.line(tx, hy + 1, tx, bottom, c.main);
    img.set(tx - 1, bottom, c.main);
    if (l.tusk) img.set(tx - 1, hy + l.headH - 1, c.accent);
  } else if (l.tusk) img.set(hx + l.headW + snout - 1, hy + l.headH, c.accent);
  if (!dead) {
    switch (l.ears) {
      case 'small': img.set(hx, hy - 1, c.top); break;
      case 'round': img.set(hx, hy - 1, c.main); break;
      case 'tall': img.line(hx, hy - 1, hx, hy - 3, c.main); img.line(hx + 1, hy - 1, hx + 1, hy - 3, c.top); img.set(hx + 1, hy - 3, c.dark); break;
      default: break;
    }
    const hc = l.accent && l.horns === 'palm' ? c.accent : hex('#3a2c20');
    switch (l.horns) {
      case 'lyre': img.set(hx + 1, hy - 1, hc); img.set(hx + 1, hy - 2, hc); img.set(hx + 2, hy - 3, hc); img.set(hx, hy - 3, hc); break;
      case 'antler': img.line(hx + 1, hy - 1, hx + 1, hy - 3, hc); img.set(hx, hy - 3, hc); img.set(hx + 2, hy - 2, hc); img.set(hx + 2, hy - 4, hc); img.set(hx - 1, hy - 4, hc); break;
      case 'palm': img.rect(hx - 1, hy - 3, 4, 2, hc); img.set(hx - 2, hy - 4, hc); img.set(hx + 3, hy - 4, hc); img.set(hx + 1, hy - 1, hc); break;
      case 'curve': img.set(hx + 1, hy - 1, c.accent); img.set(hx, hy - 2, c.accent); img.set(hx - 1, hy - 2, c.accent); img.set(hx - 2, hy - 1, c.accent); break;
      case 'short': img.set(hx + 1, hy - 1, c.accent); img.set(hx + 2, hy - 1, c.accent); break;
      default: break;
    }
  }
  return crop(img, x0 + Math.floor(l.len / 2), ground - 1);
}

/** Águia: voa em volta; dois quadros de asa e um pousado. */
function eagle(frame: Frame): Img {
  const img = new Img(20, 14), b = hex('#4a3524'), w = hex('#f2efe6'), y = hex('#e0b23a'), d = hex('#2e2117');
  const g = 11;
  if (frame === 'dead') { img.rect(4, g - 1, 6, 2, b); img.set(10, g - 1, w); img.set(11, g - 1, y); return crop(img, 7, g); }
  const up = frame === 'walkA' || frame === 'idle';
  img.rect(7, 5, 5, 3, b);
  img.rect(12, 4, 2, 2, w); img.set(14, 5, y); img.set(5, 6, b); img.set(5, 7, w); img.set(6, 7, w);
  if (up) { img.line(8, 5, 3, 1, b); img.line(9, 5, 5, 1, d); img.line(11, 5, 16, 1, b); img.line(10, 5, 14, 1, d); }
  else { img.line(8, 6, 2, 9, b); img.line(9, 7, 4, 9, d); img.line(11, 6, 17, 9, b); img.line(10, 7, 15, 9, d); }
  return crop(img, 9, 11);
}

function crop(img: Img, ax: number, ay: number): Img {
  const b = img.bounds();
  const x0 = Math.min(b.x0, ax), x1 = Math.max(b.x1, ax), y0 = b.y0, y1 = Math.max(b.y1, ay);
  const o = new Img(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const a = (y * img.w + x) * 4, t = ((y - y0) * o.w + (x - x0)) * 4;
    for (let k = 0; k < 4; k++) o.d[t + k] = img.d[a + k] as number;
  }
  o.ax = ax - x0; o.ay = ay - y0;
  return o;
}

/** Espécies com desenho de terra (as outras ficam para a folha da T3). */
export function hasLandArt(species: number): boolean {
  const id = SPECIES_IDS[species] as SpeciesId;
  return id === 'aguia' || LOOKS[id] !== undefined;
}

/** Um quadro de uma espécie, adulto ou filhote (o filhote é o mesmo bicho com ~60% do tamanho). */
export function animalArt(species: number, frame: Frame, baby: boolean): Img {
  const id = SPECIES_IDS[species] as SpeciesId;
  const look = LOOKS[id];
  const img = id === 'aguia' ? eagle(frame) : look ? quad(baby ? babyLook(look) : look, frame) : quad(LOOKS.cervo as Look, frame);
  return img;
}

/** Filhote: corpo e pernas menores, cabeça proporcionalmente maior, sem chifres. */
function babyLook(l: Look): Look {
  const k = 0.62;
  const b: Look = { ...l, len: Math.max(3, Math.round(l.len * k)), depth: Math.max(2, Math.round(l.depth * k)), leg: Math.max(1, Math.round(l.leg * k)), legW: 1, neck: Math.max(0, Math.round(l.neck * k)), neckUp: 0, headW: Math.max(2, l.headW - 1), headH: Math.max(2, l.headH - 1), snout: Math.max(0, (l.snout ?? 0) - 1), horns: 'none', tusk: false };
  if (l.hump) b.hump = [Math.round(l.hump[0] * k), Math.max(1, l.hump[1] - 1)];
  // Filhote de leão ainda não tem juba.
  if (l.ears === 'round' && l.mane) delete b.mane;
  return b;
}
