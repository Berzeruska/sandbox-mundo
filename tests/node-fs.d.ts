// Tipo mínimo do `node:fs` para os testes lerem os dados de `public/` (o tsconfig do jogo não carrega os tipos do Node).
declare module 'node:fs' {
  export function readFileSync(path: string): Uint8Array;
  export function readFileSync(path: string, encoding: 'utf8'): string;
}
