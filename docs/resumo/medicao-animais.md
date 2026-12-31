# Medição dos animais (anexo do inventário, 2026-12-31)

Como foram tirados os números da tabela de `docs/resumo/mecanicas.md` §5. O mecanicista só escreve em `docs/`: o teste rodou fora do
repositório (scratchpad) e foi apagado. Está aqui inteiro para o programador guardar como script, se quiser.

- **Semente:** `terra`. **Tamanho do mundo:** N = 256 (o do jogo, `DEFAULT_N` em `src/app.ts`). Fração de terra 0,3, nível do mar 0.
- **Só a ecologia** (`Ecology` sem chão de desastres: `new Ecology(world, null)`), sem povos, sem desastres, sem placas.
- **Anos:** contagem no ano 0 e no ano 200 (200 × 12 passos). Total = soma de `pop` de cada espécie em todos os blocos (unidade da simulação, não bichos desenhados).
- **Atenção:** o teste de 1000 anos (`docs/teste-1000-anos.txt`) usou **N = 128**, o jogo inteiro e 3 sementes; os dois não são comparáveis número a número.
- Rodou com o vitest do projeto apontando a pasta do arquivo: `node_modules/.bin/vitest run --root <pasta do arquivo>` (~2,4 s).

```ts
import * as fs from 'node:fs';
import { it } from 'vitest';
import { seedFrom } from '<repo>/src/core/rng';
import { createWorld } from '<repo>/src/world/create';
import { Ecology } from '<repo>/src/world/ecology';
import { SPECIES } from '<repo>/src/world/species';

it('conta os bichos do mundo', () => {
  const w = createWorld({ seedText: 'terra', seed: seedFrom('terra'), n: 256, seaLevel: 0, landFraction: 0.3 });
  const e = new Ecology(w, null);
  const tot = (): string[] => SPECIES.filter((s) => !s.mythic).map((s, i) => {
    let t = 0;
    for (let b = 0; b < e.blocks; b++) t += e.pop[i * e.blocks + b] as number;
    return `${s.id}=${Math.round(t)}`;
  });
  fs.appendFileSync('out.txt', 'ano0 ' + tot().join(' ') + '\n');
  for (let tick = 0; tick < 200 * 12; tick++) e.step(tick);
  fs.appendFileSync('out.txt', 'ano200 ' + tot().join(' ') + '\n');
}, 600000);
```

O índice `i` do `filter` coincide com o da espécie porque as míticas vêm depois de todas as numeradas em `SPECIES` (`src/world/species.ts`).
