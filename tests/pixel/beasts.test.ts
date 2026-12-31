import { describe, expect, it } from 'vitest';
import { BEAST_FRAMES, BEAST_IDS, beastFrame } from '../../src/pixel/beasts';
import { gridImg, pieces } from '../../src/pixel/sprite-grid';
import { SPECIES, isSeaSpecies } from '../../src/world/species';

describe('bichos desenhados em grade', () => {
  it('todo quadro de todo bicho, adulto e filhote, é uma peça só (cabeça, pernas e cauda ligadas ao corpo)', () => {
    const bad: string[] = [];
    for (const id of BEAST_IDS) for (const f of BEAST_FRAMES) for (const baby of [false, true]) {
      const n = pieces(beastFrame(id, f, baby));
      if (n !== 1) bad.push(`${id} ${f}${baby ? ' filhote' : ''}: ${n} peças`);
    }
    expect(bad).toEqual([]);
  });

  it('toda espécie de terra que não é mítica tem desenho', () => {
    const land = SPECIES.map((s, i) => ({ s, i })).filter(({ s, i }) => !s.mythic && !isSeaSpecies(i)).map(({ s }) => s.id);
    expect(land.filter((id) => !(BEAST_IDS as string[]).includes(id))).toEqual([]);
  });

  it('o filhote é menor que o adulto e o morto fica deitado (mais baixo que de pé)', () => {
    for (const id of BEAST_IDS) {
      const a = beastFrame(id, 'idle', false), b = beastFrame(id, 'idle', true), d = beastFrame(id, 'dead', false);
      expect(b.count(), id).toBeLessThan(a.count());
      if (id !== 'aguia' && id !== 'jacare') expect(d.h, id).toBeLessThan(a.h);
    }
  });

  it('os quatro passos do andar não são todos iguais', () => {
    for (const id of BEAST_IDS) {
      const keys = new Set((['walk1', 'walk2', 'walk3', 'walk4'] as const).map((f) => Array.from(beastFrame(id, f, false).d).join(',')));
      expect(keys.size, id).toBeGreaterThan(1);
    }
  });

  it('a grade recusa letra fora da paleta e conta peças soltas', () => {
    expect(() => gridImg(['ax'], { a: '#000000' })).toThrow();
    expect(pieces(gridImg(['a.a'], { a: '#000000' }))).toBe(2);
    expect(pieces(gridImg(['a.', '.a'], { a: '#000000' }))).toBe(1);
  });
});
