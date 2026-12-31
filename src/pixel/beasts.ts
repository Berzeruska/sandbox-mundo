import { ART, type Beast } from './beasts-art';
import { gridImg, stack, type Grid } from './sprite-grid';
import type { Img } from './raster';

/**
 * Bichos de terra desenhados pixel a pixel (ordem final do usuário, 2026-12-30). De lado, olhando para a direita, vistos
 * levemente do alto como nos vídeos; o desenho espelha para a esquerda. Sem contorno preto: a forma sai dos tons.
 * Letras comuns: o = mais escuro (olho, casco, nariz), d = escuro (dorso, perna do outro lado), m = cor do corpo,
 * l = luz (em cima), u = claro (barriga, focinho), k = chifre; cada bicho tem a sua paleta.
 * Cada quadro é a grade inteira ou o corpo empilhado com as pernas daquele passo.
 */
export const BEAST_FRAMES = ['idle', 'walk1', 'walk2', 'walk3', 'walk4', 'eat', 'run1', 'run2', 'attack', 'dead'] as const;
export type BeastFrame = (typeof BEAST_FRAMES)[number];

const BEASTS: Readonly<Record<string, Beast>> = ART;
export type BeastId = keyof typeof ART;
export const BEAST_IDS = Object.keys(ART) as BeastId[];

function grid(b: Beast, f: BeastFrame): Grid {
  switch (f) {
    case 'idle': return stack(b.body, b.legs.idle);
    case 'walk1': case 'walk2': case 'walk3': case 'walk4': { const i = Number(f.slice(4)) - 1; return stack(b.walkBody?.[i] ?? b.body, b.legs.walk[i] as Grid); }
    case 'eat': return b.eat;
    case 'run1': case 'run2': return stack(b.runBody ?? b.body, b.legs.run[Number(f.slice(3)) - 1] as Grid);
    case 'attack': return b.attack;
    case 'dead': return b.dead;
  }
}

function babyGrid(b: Beast, f: BeastFrame): Grid {
  const y = b.baby;
  if (f === 'dead') return y.dead;
  const walk = f === 'walk1' || f === 'walk3' || f === 'run1' ? 1 : f === 'walk2' || f === 'walk4' || f === 'run2' ? 2 : 0;
  return stack(y.body, y.legs[walk] as Grid);
}

const cache = new Map<string, Img>();
/** Um quadro de um bicho; o filhote é desenhado à parte (cabeça grande, pernas curtas), não encolhido. */
export function beastFrame(id: string, f: BeastFrame, baby: boolean): Img {
  const key = `${id}:${f}:${baby ? 1 : 0}`;
  let img = cache.get(key);
  if (img) return img;
  const b = BEASTS[id];
  if (!b) throw new Error(`bicho sem desenho: ${id}`);
  const g = baby ? babyGrid(b, f) : grid(b, f);
  img = gridImg(g, b.pal, [baby ? b.baby.foot : b.foot, g.length - 1]);
  cache.set(key, img);
  return img;
}

export function hasBeast(id: string): boolean { return id in BEASTS; }
