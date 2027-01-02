/**
 * Índice "identidade da célula → células" de uma composição das placas (tarefa 0.1b da fatia).
 *
 * A identidade de uma célula é a chave `placa × cellCount + ponto de referência` (a mesma conta que o
 * relógio sempre usou para o chão, os vulcões, os povos e as pinceladas andarem com a placa). Antes, ao
 * aplicar uma recomposição, o relógio varria as ~393 mil células procurando cada chave num `Map` (até
 * ~150 ms no notebook). O índice é puro (só depende da placa e da referência de cada célula da composição
 * nova): o motor da geologia o monta no ajudante, junto com a entrega, e o relógio só consulta.
 *
 * Formato: listas encadeadas por balde (`chave mod cellCount`), cada lista em ordem crescente de célula.
 * `head[b]` = primeira célula do balde b (-1: vazio); `next[c]` = próxima célula do mesmo balde (-1: fim).
 * A chave inteira é conferida ao andar a lista (referência -1 cai no balde cellCount − 1, como na conta
 * antiga, que não separava os dois casos).
 */

/** Chave da célula `c` (placa e ponto de referência). */
export function cellKey(plate: ArrayLike<number>, ref: ArrayLike<number>, n: number, c: number): number {
  return (plate[c] as number) * n + (ref[c] as number);
}

function bucketOf(key: number, n: number): number {
  const b = key % n;
  return b < 0 ? b + n : b;
}

/** Monta o índice em `head`/`next` (cada um com cellCount posições). */
export function buildKeyIndex(plate: ArrayLike<number>, ref: ArrayLike<number>, head: Int32Array, next: Int32Array): void {
  const n = head.length;
  head.fill(-1);
  // De trás para a frente: cada célula entra no começo da lista, que fica em ordem crescente.
  for (let c = n - 1; c >= 0; c--) {
    const b = bucketOf(cellKey(plate, ref, n, c), n);
    next[c] = head[b] as number;
    head[b] = c;
  }
}

/** Consulta ao índice de uma composição. */
export interface KeyIndex {
  /** Menor célula com esta chave (-1: nenhuma). */
  first(key: number): number;
  /** Todas as células com esta chave, em ordem crescente. */
  each(key: number, visit: (c: number) => void): void;
}

export function keyIndex(plate: ArrayLike<number>, ref: ArrayLike<number>, head: Int32Array, next: Int32Array): KeyIndex {
  const n = head.length;
  return {
    first(key) {
      for (let c = head[bucketOf(key, n)] as number; c >= 0; c = next[c] as number) if (cellKey(plate, ref, n, c) === key) return c;
      return -1;
    },
    each(key, visit) {
      for (let c = head[bucketOf(key, n)] as number; c >= 0; c = next[c] as number) if (cellKey(plate, ref, n, c) === key) visit(c);
    },
  };
}

/** Índice montado na hora a partir de uma função de chave (testes e mundos sem motor): mesma resposta. */
export function keyIndexOf(key: (c: number) => number, cellCount: number): KeyIndex {
  const byKey = new Map<number, number[]>();
  for (let c = 0; c < cellCount; c++) {
    const k = key(c);
    const list = byKey.get(k);
    if (list) list.push(c);
    else byKey.set(k, [c]);
  }
  return {
    first: (k) => byKey.get(k)?.[0] ?? -1,
    each: (k, visit) => { for (const c of byKey.get(k) ?? []) visit(c); },
  };
}
