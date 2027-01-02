import { describe, expect, it } from 'vitest';
import { seedFrom } from '../../../src/core/rng';
import { Chronicle, causeLines } from '../../../src/world/chronicle';
import { createWorld } from '../../../src/world/create';
import { WorldState, type WorldParams } from '../../../src/world/state';
import { decodeSnapshot, encodeSnapshot, SAVE_VERSION, SaveError, SECONDS_PER_MONTH, type SaveHeader, type Snapshot } from '../../../src/sim/save/format';
import { chroniclePart, planetParts, restoreChronicle, restorePlanet } from '../../../src/sim/save/parts';
import { monthTime, tickOf } from '../../../src/sim/save/time';

// Fatia, bloco 0.5 (`docs/mecanicas/salvar.md`): ida e volta byte a byte do retrato não vazio e do vazio.
const params: WorldParams = { seedText: 'retrato', seed: seedFrom('retrato'), n: 16, seaLevel: 0, landFraction: 0.3 };

function header(tick: number, tickFraction: number): SaveHeader {
  const t = monthTime(tick, tickFraction);
  return {
    game: 'teste', name: 'Vau, ano 341', savedAt: '2027-01-02T12:00:00.000Z', ...t,
    seedText: params.seedText, seed: params.seed, kind: 'standard', speed: '1', eraCap: 2,
  };
}

function fullSnapshot(): { snap: Snapshot; world: WorldState; chronicle: Chronicle } {
  const world = createWorld(params);
  world.climateOffset = -1.25;
  const chronicle = new Chronicle();
  const a = chronicle.add(340, 'guerra', 12, ['Alto', 'Vau'], 'Alto declarou guerra a Vau', {
    trigger: 'Tensão de Alto com Vau chegou a 1,0 (crise)', choice: 'Guerra aberta valia 6,7; golpe limitado 5,1',
  });
  chronicle.add(341, 'batalha', 13, ['Alto', 'Vau'], 'Batalha do Vau', { trigger: 'Exército de Alto chegou ao Vau', from: a.id });
  chronicle.add(341, 'desastre', 40, ['enchente'], 'Enchente no rio', {
    trigger: 'Chuva de 3 meses acima de 2×', choice: 'O rio passou da margem', outside: 'Pela mão de deus',
  });
  chronicle.note(341, 'aldeia', 5);
  chronicle.add(352, 'paz', -1, ['Alto', 'Vau'], 'Paz entre Alto e Vau', null);
  const parts = planetParts(world);
  parts.set('cronica', chroniclePart(chronicle));
  // Relógio no meio do mês: metade do passo 4.093 (ano 341, mês 1) mais um pedaço de segundo.
  const snap: Snapshot = { version: SAVE_VERSION, header: header(4093, (1_296_000 + 0.375) / SECONDS_PER_MONTH), parts };
  return { snap, world, chronicle };
}

describe('retrato (0.5)', () => {
  it('ida e volta byte a byte de um retrato não vazio (semente fixa, 3+ fatos com causa, meio do mês)', () => {
    const { snap, world, chronicle } = fullSnapshot();
    const bytes = encodeSnapshot(snap);
    const back = decodeSnapshot(bytes);
    // Carregar num mundo novo e salvar de novo dá os mesmos bytes.
    const fresh = new WorldState(params);
    restorePlanet(fresh, back.parts);
    const c2 = restoreChronicle(back.parts.get('cronica')!);
    const parts = planetParts(fresh);
    parts.set('cronica', chroniclePart(c2));
    const again = encodeSnapshot({ version: back.version, header: back.header, parts });
    expect(again).toEqual(bytes);
    // O mundo carregado é o mesmo.
    expect(fresh.elevation).toEqual(world.elevation);
    expect(fresh.climateOffset).toBe(-1.25);
    expect(c2.entries).toEqual(chronicle.entries);
    expect(c2.entries.filter((e) => e.cause).length).toBeGreaterThanOrEqual(3);
    expect(causeLines(c2.entries[2]!)).toEqual(['Chuva de 3 meses acima de 2×', 'O rio passou da margem', 'Pela mão de deus']);
    expect(causeLines(c2.entries.at(-1)!)).toEqual(['causa não registrada']);
    expect(c2.entries[1]!.cause!.from).toBe(c2.entries[0]!.id);
    // A Crônica carregada continua igual: a década em aberto fecha com o mesmo resumo.
    chronicle.add(360, 'lider', -1, [], 'x');
    c2.add(360, 'lider', -1, [], 'x');
    expect(c2.entries).toEqual(chronicle.entries);
  });

  it('carregar volta ao mesmo segundo do mês', () => {
    const { snap } = fullSnapshot();
    const h = decodeSnapshot(encodeSnapshot(snap)).header;
    expect([h.year, h.month, h.second, h.fraction]).toEqual([341, 1, 1_296_000, 0.375]);
    expect(tickOf(h)).toEqual({ tick: 4093, tickFraction: (1_296_000 + 0.375) / SECONDS_PER_MONTH });
  });

  it('ida e volta do retrato vazio', () => {
    const snap: Snapshot = { version: SAVE_VERSION, header: header(0, 0), parts: new Map() };
    const bytes = encodeSnapshot(snap);
    const back = decodeSnapshot(bytes);
    expect(back.parts.size).toBe(0);
    expect(back.header).toEqual(snap.header);
    expect(encodeSnapshot(back)).toEqual(bytes);
  });

  it('a ordem das partes não muda os bytes', () => {
    const { snap } = fullSnapshot();
    const reversed = new Map([...snap.parts].reverse());
    expect(encodeSnapshot({ ...snap, parts: reversed })).toEqual(encodeSnapshot(snap));
  });

  it('recusa arquivo corrompido, de outra versão, ou que não é retrato, sem carregar pela metade', () => {
    const { snap } = fullSnapshot();
    const bytes = encodeSnapshot(snap);
    const bad = bytes.slice();
    bad[100] = (bad[100]! + 1) & 255;
    expect(() => decodeSnapshot(bad)).toThrow(/corrompido/);
    expect(() => decodeSnapshot(bytes.slice(0, bytes.length - 1))).toThrow(SaveError);
    expect(() => decodeSnapshot(encodeSnapshot({ ...snap, version: SAVE_VERSION + 1 }))).toThrow(/mais nova/);
    expect(() => decodeSnapshot(encodeSnapshot({ ...snap, version: 0 }))).toThrow(/antiga/);
    expect(() => decodeSnapshot(new Uint8Array(40))).toThrow(/não é um retrato/);
  });

  it('o tempo dentro do mês fica entre 0 e 2.591.999', () => {
    expect(monthTime(0, 0).second).toBe(0);
    expect(monthTime(0, 1 - 1e-12).second).toBe(SECONDS_PER_MONTH - 1);
    expect(() => monthTime(0, 1)).toThrow();
    const h = header(5, 0);
    expect(() => encodeSnapshot({ version: SAVE_VERSION, header: { ...h, second: SECONDS_PER_MONTH }, parts: new Map() })).toThrow(SaveError);
  });
});
