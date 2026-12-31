/**
 * Nomes (M5, `docs/07-cronica-nomes.md`): cada país tem uma tradição; cidades e pessoas tiram nomes da lista dela, em ordem sorteada,
 * sem repetir no mundo. Acabou a lista, o gerador junta sílabas típicas da tradição. Tudo pelo gerador com semente.
 */
import type { Rng } from '../core/rng';
import { TRADITIONS, type Tradition } from '../data/names';

export class Names {
  private cities: string[][];
  private people: string[][];
  private used = new Set<string>();

  constructor(private rng: Rng) {
    this.cities = TRADITIONS.map((t) => shuffle([...t.cities], rng));
    this.people = TRADITIONS.map((t) => shuffle([...t.people], rng));
  }

  /** Uma tradição para um país novo. */
  tradition(): number {
    return this.rng.int(0, TRADITIONS.length - 1);
  }

  label(tradition: number): string {
    return (TRADITIONS[tradition] as Tradition).label;
  }

  /** Nome de cidade da tradição (da lista; depois gerado), único no mundo. */
  city(tradition: number): string {
    const list = this.cities[tradition] as string[];
    while (list.length) {
      const n = list.pop() as string;
      if (!this.used.has(n)) { this.used.add(n); return n; }
    }
    for (let k = 0; k < 40; k++) {
      const n = this.make(tradition);
      if (!this.used.has(n)) { this.used.add(n); return n; }
    }
    const n = `${this.make(tradition)} ${this.used.size}`;
    this.used.add(n);
    return n;
  }

  /** Nome de pessoa da tradição (pode repetir: vira "Marco II"). */
  person(tradition: number, count: Map<string, number>): string {
    const list = this.people[tradition] as string[];
    const base = list.length && this.rng.next() < 0.75 ? (list[this.rng.int(0, list.length - 1)] as string) : this.make(tradition);
    const k = (count.get(base) ?? 0) + 1;
    count.set(base, k);
    return k === 1 ? base : `${base} ${roman(k)}`;
  }

  /** Nome gerado pelas sílabas da tradição. */
  make(tradition: number): string {
    const t = TRADITIONS[tradition] as Tradition, r = this.rng;
    const mid = r.next() < 0.5 ? (t.middle[r.int(0, t.middle.length - 1)] as string) : '';
    const n = (t.start[r.int(0, t.start.length - 1)] as string) + mid + (t.end[r.int(0, t.end.length - 1)] as string);
    return n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
  }
}

export function roman(n: number): string {
  const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of map) while (n >= v) { s += r; n -= v; }
  return s;
}

function shuffle<T>(a: T[], rng: Rng): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = rng.int(0, i), t = a[i] as T; a[i] = a[j] as T; a[j] = t; }
  return a;
}
