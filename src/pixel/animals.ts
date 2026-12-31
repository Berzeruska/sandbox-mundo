import { BEAST_FRAMES, beastFrame, hasBeast, type BeastFrame } from './beasts';
import type { Img } from './raster';
import { SPECIES_IDS } from '../world/species';
import { hasSea, seaFrame } from './sea-art';
import { hasMythic, mythicFrame } from './mythic-art';

/**
 * Ponte entre o número da espécie e o desenho dela (`src/pixel/beasts.ts`, grades pixel a pixel). Os quadros, em ordem:
 * parado, andar (4), comer, correr (2), atacar e morto; o filhote tem desenho próprio.
 */
export const FRAMES = BEAST_FRAMES;
export type Frame = BeastFrame;
export const FRAME = Object.fromEntries(BEAST_FRAMES.map((f, i) => [f, i])) as Record<BeastFrame, number>;

/** Espécies com desenho em pixel. */
export function hasLandArt(species: number): boolean {
  const id = SPECIES_IDS[species];
  return id !== undefined && (hasMythic(id) || hasBeast(id) || hasSea(id));
}

/** Um quadro de uma espécie, adulto ou filhote. */
export function animalArt(species: number, frame: Frame, baby: boolean): Img {
  const id = SPECIES_IDS[species] as string;
  return hasMythic(id) ? mythicFrame(id, frame) : hasSea(id) ? seaFrame(id, frame, baby) : beastFrame(id, frame, baby);
}
