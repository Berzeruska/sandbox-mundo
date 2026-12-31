import { describe, expect, it } from 'vitest';
import { seedFrom } from '../../src/core/rng';
import { createWorld } from '../../src/world/create';
import { Biome } from '../../src/world/biomes';
import { CellState, Ground } from '../../src/world/disasters/ground';
import { Ecology, type EcologyYear } from '../../src/world/ecology';
import { depositType, isRevealed, Resource, RESOURCE_INFO } from '../../src/world/resources';
import { SPECIES, speciesIndex, type SpeciesId } from '../../src/world/species';
import { MYTHIC_POWERS as MP } from '../../src/data/mythics';
import type { WorldState } from '../../src/world/state';

// Poderes dos míticos (`docs/M3-miticos.md`): o critério é o que o conto conta, não um número tirado do código.
const N = 64, TICKS = 12;
let cached: WorldState | null = null;
const world = (): WorldState => (cached ??= createWorld({ seedText: 'terra', seed: seedFrom('terra'), n: N, seaLevel: 0, landFraction: 0.3 }));
function fresh(): { e: Ecology; g: Ground; w: WorldState } {
  const w = world(), g = new Ground(w.cellCount);
  return { e: new Ecology(w, g), g, w };
}
function years(e: Ecology, from: number, n: number, each?: (y: EcologyYear) => void): void {
  for (let t = from * TICKS; t < (from + n) * TICKS; t++) { const y = e.step(t); if (y) each?.(y); }
}
const land = (w: WorldState, c: number): boolean => !w.isWater(c) && !w.ice[c];
function blockWhere(e: Ecology, _w: WorldState, ok: (c: number) => boolean): number {
  for (let b = 0; b < e.blocks; b++) if (ok(e.centerCell(b))) return b;
  throw new Error('sem bloco');
}
const MYTHICS = SPECIES.filter((s) => s.mythic).map((s) => s.id as SpeciesId);

describe('míticos dos contos (fase 2)', () => {
  it('são doze, nenhum nasce sozinho, e cada um posto por deus fica no mundo', () => {
    expect(MYTHICS.length).toBe(12);
    const { e } = fresh();
    years(e, 0, 60);
    for (const id of MYTHICS) expect(e.totals[speciesIndex(id)]).toBe(0);
    expect(e.mythics.length).toBe(0);
  });

  it('Cthulhu se ergue do fundo: agita o mar (tsunami) e avisa', () => {
    const { e, w } = fresh(), b = blockWhere(e, w, (c) => w.biome[c] === Biome.DeepOcean && !w.ice[c]);
    expect(e.place(speciesIndex('cthulhu'), e.centerCell(b), 1)).toBe(1);
    let waves = 0, notes = 0;
    years(e, 40, 80, (y) => { waves += y.strikes.filter((s) => s.kind === 1).length; notes += y.events.filter((v) => v.kind === 'mitico').length; });
    expect(waves).toBeGreaterThan(0);
    expect(notes).toBeGreaterThan(0);
  });

  it('a Cor suga a vida, deixa o descampado cinza e sobe para o céu', () => {
    const { e, g, w } = fresh();
    years(e, 0, 40);
    const b = e.densest(speciesIndex('bisao')), c0 = e.centerCell(b), life0 = e.blockPopulation(speciesIndex('bisao'), b);
    e.place(speciesIndex('cor'), c0, 1);
    years(e, 40, 5);
    expect(e.blockPopulation(speciesIndex('bisao'), b)).toBeLessThan(life0 * 0.5);
    let grey = 0;
    for (let c = 0; c < w.cellCount; c++) if (g.state[c] === CellState.Blight) grey++;
    expect(grey).toBeGreaterThan(0);
    years(e, 45, MP.colourYears);
    expect(e.mythics.some((m) => m.species === speciesIndex('cor'))).toBe(false);
  });

  it('os Mi-Go mineram: revelam jazidas de metal do bloco onde estão', () => {
    const { e, w } = fresh();
    const metal = (c: number): boolean => { const t = depositType(w.deposit[c] as number); return land(w, c) && t !== Resource.None && RESOURCE_INFO[t]?.group === 'metais' && !isRevealed(w.deposit[c] as number); };
    let cell = -1;
    for (let c = 0; c < w.cellCount && cell < 0; c++) if (metal(c)) cell = c;
    expect(cell).toBeGreaterThanOrEqual(0);
    const saved = w.deposit.slice();
    e.place(speciesIndex('migo'), cell, 1);
    // Fica parado num bloco sem caça: o primeiro ano mina onde foi posto.
    years(e, 0, 1);
    let revealed = 0;
    const b = e.blockOf(e.mythics[0]!.cell);
    for (let c = 0; c < w.cellCount; c++) if (e.blockOf(c) === b && (saved[c] as number) !== (w.deposit[c] as number)) revealed++;
    w.deposit.set(saved);
    expect(revealed).toBeGreaterThan(0);
  });

  it('as Coisas Antigas erguem ruína de pedra no frio, e a ruína não some', () => {
    const { e, g, w } = fresh(), b = blockWhere(e, w, (c) => !w.isWater(c) && ((w.ice[c] as number) > 0 || (w.temperature[c] as number) < 0));
    e.place(speciesIndex('coisasAntigas'), e.centerCell(b), 1);
    years(e, 0, 30);
    let ruins = 0;
    for (let c = 0; c < w.cellCount; c++) if (g.state[c] === CellState.Ruin) ruins++;
    expect(ruins).toBeGreaterThan(0);
  });

  it('o Shoggoth devora e cresce', () => {
    const { e } = fresh();
    years(e, 0, 40);
    e.place(speciesIndex('shoggoth'), e.centerCell(e.densest(speciesIndex('bisao'))), 1);
    years(e, 40, 20);
    expect(e.mythics[0]!.size ?? 1).toBeGreaterThan(1);
  });

  it('a cria de Yog-Sothoth anda reto, esmaga e deixa rastros', () => {
    const { e, g, w } = fresh();
    years(e, 0, 40);
    const c0 = e.centerCell(e.densest(speciesIndex('bisao')));
    e.place(speciesIndex('yogSothoth'), c0, 1);
    years(e, 40, 6);
    let tracks = 0;
    for (let c = 0; c < w.cellCount; c++) if (g.state[c] === CellState.Tracks) tracks++;
    expect(tracks).toBeGreaterThan(1);
    expect(e.mythics[0]!.cell).not.toBe(c0);
  });

  it('Azathoth solta desastres em volta e depois o caos se fecha', () => {
    const { e, w } = fresh(), b = blockWhere(e, w, (c) => land(w, c));
    e.place(speciesIndex('azathoth'), e.centerCell(b), 1);
    let strikes = 0;
    years(e, 0, MP.azathothYears + 2, (y) => { strikes += y.strikes.length; });
    expect(strikes).toBeGreaterThanOrEqual(MP.azathothStrikes * MP.azathothYears);
    expect(e.mythics.length).toBe(0);
  });

  it('Dagon traz peixe em fartura ao bloco', () => {
    const fish = speciesIndex('cardume');
    const at = (withDagon: boolean): number => {
      const { e, w } = fresh();
      years(e, 0, 40);
      const b = blockWhere(e, w, (c) => w.biome[c] === Biome.ShallowOcean);
      if (withDagon) e.place(speciesIndex('dagon'), e.centerCell(b), 1);
      years(e, 40, 3);
      return e.blockPopulation(fish, withDagon ? e.blockOf(e.mythics[0]!.cell) : b);
    };
    expect(at(true)).toBeGreaterThan(at(false));
  });

  it('Nyarlathotep vaga de terra em terra', () => {
    const { e, w } = fresh(), b = blockWhere(e, w, (c) => land(w, c));
    e.place(speciesIndex('nyarlathotep'), e.centerCell(b), 1);
    const seen = new Set<number>();
    years(e, 0, 20, () => { seen.add(e.mythics[0]!.cell); });
    expect(seen.size).toBeGreaterThan(2);
  });

  it('mesma semente, mesmos poderes (determinismo)', () => {
    const go = (): string => {
      const { e, g } = fresh();
      years(e, 0, 30);
      for (const id of ['cor', 'yogSothoth', 'azathoth'] as const) e.place(speciesIndex(id), e.centerCell(e.densest(speciesIndex('bisao'))), 1);
      const log: number[] = [];
      years(e, 30, 20, (y) => { for (const s of y.strikes) log.push(s.kind, s.cell); });
      let h = 0;
      for (let c = 0; c < g.state.length; c++) h = (h * 31 + (g.state[c] as number)) | 0;
      return `${log.join(',')}|${h}|${e.mythics.map((m) => m.cell).join(',')}`;
    };
    expect(go()).toBe(go());
  });
});
