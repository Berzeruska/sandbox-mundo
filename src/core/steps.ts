/**
 * Trabalho em fatias (tarefa 0.1b da fatia): uma conta longa vira um gerador que para (`yield`) a cada
 * pedaço. O relógio roda os pedaços em várias voltas do laço, com o tempo do mundo parado no meio, e o
 * resultado é o mesmo de rodar tudo de uma vez (`drain`).
 */
export type Steps<T = void> = Generator<void, T, void>;

/** Células por pedaço: no notebook, ~2–6 ms das contas por célula mais caras (cores, gelo e bioma). */
export const STEP_CELLS = 4096;

/** Roda até o fim, sem parar. */
export function drain<T>(g: Steps<T>): T {
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
