import { Chronicle, type ChronicleSnapshot } from '../../world/chronicle';
import type { WorldState } from '../../world/state';

/**
 * Partes do retrato que já existem (bloco 0.5): o planeta (arrays por célula) e a Crônica com as causas.
 * As outras partes (pessoas, aldeias, batalhas em andamento, geradores de sorte) entram com os blocos delas.
 */

/** Arrays do planeta guardados no retrato (tudo o que a simulação tem por célula). */
export const PLANET_FIELDS = [
  'elevation', 'temperature', 'precipitation', 'biome', 'ice', 'iceMode', 'tempNoise', 'rainNoise', 'plate', 'crust', 'boundary',
  'waterDistance', 'deposit',
] as const;
export type PlanetField = (typeof PLANET_FIELDS)[number];

const bytesOf = (a: ArrayBufferView): Uint8Array => new Uint8Array(a.buffer, a.byteOffset, a.byteLength).slice();

export function planetParts(world: WorldState, into = new Map<string, Uint8Array>()): Map<string, Uint8Array> {
  for (const f of PLANET_FIELDS) into.set(`planeta/${f}`, bytesOf(world[f]));
  const num = new Float64Array([world.seaLevel, world.climateOffset]);
  into.set('planeta/escalares', bytesOf(num));
  return into;
}

/** Copia as partes do planeta para um mundo novo de mesma grade. Tamanho diferente é recusado. */
export function restorePlanet(world: WorldState, parts: Map<string, Uint8Array>): void {
  for (const f of PLANET_FIELDS) {
    const src = parts.get(`planeta/${f}`);
    const dst = world[f];
    if (!src || src.length !== dst.byteLength) throw new Error(`parte do planeta faltando ou com tamanho errado: ${f}`);
    new Uint8Array(dst.buffer, dst.byteOffset, dst.byteLength).set(src);
  }
  const esc = parts.get('planeta/escalares');
  if (!esc || esc.length !== 16) throw new Error('parte do planeta faltando: escalares');
  const v = new Float64Array(esc.slice().buffer);
  world.seaLevel = v[0] as number;
  world.climateOffset = v[1] as number;
}

export function chroniclePart(c: Chronicle): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(c.snapshot()));
}

export function restoreChronicle(bytes: Uint8Array, max?: number): Chronicle {
  return Chronicle.fromSnapshot(JSON.parse(new TextDecoder().decode(bytes)) as ChronicleSnapshot, max);
}
