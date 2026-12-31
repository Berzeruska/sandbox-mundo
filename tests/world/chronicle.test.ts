import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { TRADITIONS } from '../../src/data/names';
import { Chronicle } from '../../src/world/chronicle';
import { Names, roman } from '../../src/world/names';

// Crônica e nomes (M5, `docs/07-cronica-nomes.md`).
describe('crônica (M5)', () => {
  it('guarda os eventos com ano, tipo, lugar, envolvidos e a linha', () => {
    const c = new Chronicle();
    const e = c.add(320, 'golpe', 77, ['Ciro', 'Reino de Susa'], 'golpe militar em Susa');
    expect(e).toMatchObject({ year: 320, kind: 'golpe', cell: 77, who: ['Ciro', 'Reino de Susa'] });
    expect(c.entries.length).toBe(1);
  });

  it('eventos menores viram um resumo por década', () => {
    const c = new Chronicle();
    for (let i = 0; i < 12; i++) c.note(341, 'aldeia', 5);
    c.note(345, 'rota', 6);
    c.add(352, 'regime', 5, [], 'x');
    const d = c.entries.find((e) => e.kind === 'decada')!;
    expect(d.year).toBe(340);
    expect(d.text).toContain('12 aldeias fundadas');
    expect(d.text).toContain('1 trilha aberta');
  });

  it('busca por nome (sem acento e sem caixa), filtro por tipo e por ano', () => {
    const c = new Chronicle();
    c.add(10, 'pais', 1, ['República de Atenas'], 'nasceu a República de Atenas');
    c.add(50, 'golpe', 2, ['Esparta'], 'golpe em Esparta');
    c.add(90, 'golpe', 3, ['Tebas'], 'golpe em Tebas');
    expect(c.query({ text: 'republica' }).length).toBe(1);
    expect(c.query({ text: 'ATENAS' }).length).toBe(1);
    expect(c.query({ kind: 'golpe' }).length).toBe(2);
    expect(c.query({ kind: 'golpe', from: 60 }).map((e) => e.who[0])).toEqual(['Tebas']);
    expect(c.query({ from: 20, to: 60 }).length).toBe(1);
  });

  it('tem teto: passando dele, saem primeiro as decisões e os resumos', () => {
    const c = new Chronicle(10);
    c.add(1, 'pais', 1, [], 'país');
    for (let i = 0; i < 20; i++) c.add(2 + i, 'acao', 1, [], 'decisão');
    expect(c.entries.length).toBe(10);
    expect(c.entries.some((e) => e.kind === 'pais')).toBe(true);
  });
});

describe('nomes (M5)', () => {
  it('cidades vêm da lista da tradição, sem repetir; acabou a lista, o gerador continua', () => {
    const n = new Names(createRng(1)), t = 0, list = new Set(TRADITIONS[t]!.cities), got = new Set<string>();
    for (let i = 0; i < list.size; i++) { const c = n.city(t); expect(list.has(c)).toBe(true); got.add(c); }
    expect(got.size).toBe(list.size);
    for (let i = 0; i < 30; i++) { const c = n.city(t); expect(got.has(c)).toBe(false); got.add(c); expect(c.length).toBeGreaterThan(2); }
  });

  it('pessoa com nome repetido no país ganha número romano', () => {
    const n = new Names(createRng(2)), count = new Map<string, number>(), seen: string[] = [];
    for (let i = 0; i < 60; i++) seen.push(n.person(1, count));
    expect(seen.some((s) => / [IVX]+$/.test(s))).toBe(true);
    expect(roman(4)).toBe('IV');
    expect(roman(14)).toBe('XIV');
  });

  it('mesma semente, mesmos nomes', () => {
    const a = new Names(createRng(9)), b = new Names(createRng(9));
    for (let i = 0; i < 20; i++) expect(a.city(3)).toBe(b.city(3));
  });
});
