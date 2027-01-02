/**
 * Registro com teto (tarefa 0.2 da fatia): listas que só crescem com os séculos guardam as `max` entradas mais novas; a contagem
 * total fica à parte, com quem usa a lista. Lógica pura, sem relógio.
 */
export function pushCapped<T>(list: T[], item: T, max: number): void {
  list.push(item);
  if (list.length > max) list.splice(0, list.length - max);
}
