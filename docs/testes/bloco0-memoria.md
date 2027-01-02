# Bloco 0, tarefa 0.2: memória do jogo

Meta: **memória do jogo ≤ 400 MB** (CLAUDE.md, regra 6). Se a medida oficial passar disso, **PARADA obrigatória** (regra 11), com a causa
em `docs/bugs.md` (O-1). O crescimento ao longo dos séculos vai para a fila (Q13).

## Situação: **só PRELIMINAR, com a MÁQUINA OCUPADA** (Firefox do usuário aberto). Não vale como oficial.
A rodada oficial fica com o coordenador, com a máquina livre (comando abaixo). Esta rodada só prova que o roteiro funciona.

## Como a medição funciona (`scripts/firefox/memoria.mjs`)
- O que se mede é a **memória do processo que roda a página do jogo**. Os ajudantes (workers) rodam dentro desse mesmo processo,
  então a medida é "página + ajudantes", sem o resto do Firefox. O roteiro pergunta ao próprio Firefox qual é esse processo, no
  contexto de sistema (`wd.mjs` com `system: true`, que usa o `--allow-system-access` do geckodriver). Com isolamento entre origens,
  o tipo do processo é `withCoopCoep`.
- Antes de cada medida o jogo fica pausado e a **coleta de lixo é forçada**. O roteiro usa o `minimizeMemoryUsage`, o mesmo do botão
  "Minimize memory usage" do about:memory, que chega aos processos filhos e aos workers. Ele repete a coleta até duas leituras seguidas
  ficarem a menos de 2% uma da outra (até 5 vezes). A tabela traz também a leitura de antes da coleta.
- **Número da meta:** PSS do processo do jogo, em `/proc/<pid>/smaps_rollup`. Vem ao lado do USS (só a memória própria do processo).
  Com outro Firefox aberto, o PSS divide as bibliotecas com ele e lê um pouco baixo.
- **Repartição:** vem dos relatores de memória do Firefox (o "explicit" do about:memory). `página` é a janela do jogo, com o DOM e o
  JavaScript da tela, e `workers` são os ajudantes. A linha "WebGL (fora)" soma a memória de WebGL e de texturas que o Firefox
  informa. Ela fica fora do número da meta: nesta máquina não há processo próprio de GPU, e essa memória fica no processo principal.
  O processo principal e o Firefox inteiro aparecem só para comparar com o número antigo (1.242 MB sem pessoas, que era o Firefox inteiro).
- **Situações, numa página só:**
  1. mundo novo, visto de longe;
  2. de perto na aldeia, com a maquete e o pixel carregados, depois de 20 s em 1×;
  3. de novo longe, em blocos de séculos no Máx com placas a 100%: 4 de 1.000 anos na rodada oficial, 1 de 250 na curta.
     É o caso do `bugs.md`.

## Como rodar
- **Oficial (coordenador, máquina livre):** `sh scripts/firefox/passo-oficial.sh`. Roda a 0.1a e a 0.2 com um build só e com o Firefox
  do usuário fechado uma vez só. A memória dá cerca de 10 min a mais. A saída fica em `docs/testes/bloco0-memoria/oficial.{md,json}`.
  Se uma parte falhar, a outra roda assim mesmo e o script sai com erro no fim.
- Só a memória: `SO_MEMORIA=1 sh scripts/firefox/passo-oficial.sh`. Prova curta com o Firefox aberto: `PRELIMINAR=1 CURTO=1 SO_MEMORIA=1 …`.

## Resultado preliminar (2027-01-02, máquina ocupada, rodada curta, 2ª rodada)

| situação | ano | jogo PSS | jogo USS | antes da coleta | coletas | página | workers | sem classe | WebGL (fora) | principal | Firefox inteiro |
|---|---|---|---|---|---|---|---|---|---|---|---|
| mundo novo, longe | 5 | **268 MB** | 257 | 488 | 3 | 41 | 196 | 87 | 50 | 370 | 754 |
| de perto na aldeia | 6 | **293 MB** | 282 | 320 | 6 | 42 | 196 | 95 | 58 | 397 | 800 |
| depois de 277 anos no Máx, placas 100% | 286 | **371 MB** | 360 | 617 | 2 | 47 | 238 | 99 | 67 | 403 | 877 |

Arquivos: `docs/testes/bloco0-memoria/preliminar.{md,json}`, com todas as leituras de cada coleta. A coleta convergiu nas três situações.
A 1ª rodada, do mesmo jeito mas ainda sem a espera de 5 s depois da pausa, deu 273, 290 e 350 MB.

**Leitura (preliminar):**
- Nas três situações o jogo ficou **abaixo de 400 MB**. A coleta forçada pesa muito: tirou de 27 a 246 MB.
- De perto, a maquete e o pixel somam cerca de 25 MB.
- **No bloco de séculos o jogo cresceu 78 MB (293 → 371) em 277 anos**, mesmo depois da coleta. Os workers respondem por 42 MB disso,
  a página por 5 e o "sem classe" por 4. Um bloco só não separa o aquecimento da geologia (a primeira recomposição, os primeiros
  resultados) de um crescimento contínuo. Os 4 blocos de 1.000 anos da rodada oficial mostram qual dos dois é.
- O processo principal (onde fica a WebGL) subiu 370 → 403 MB, fora do número da meta. Isso explica parte dos +342 MB do Firefox inteiro
  no `bugs.md`.
- **Quais linhas decidem a parada:** pela tabela do bloco 0, "número medido ≤ 400 MB", e o crescimento em séculos vai para a fila (Q13 = a).
  Então "mundo novo" e "de perto" decidem a PARADA, e os blocos de séculos servem de diagnóstico para a fila. Se um bloco de séculos
  passar de 400 MB, quem decide se isso também é parada é o coordenador ou o usuário: o texto não diz.
- Os "dados do jogo" que o jogo soma sozinho (o campo `memoryMb`) foram de 56 para 106 MB. Pela leitura do código, isso não é
  crescimento: a parte da geologia só entra na conta quando chega o primeiro resultado dela (antes era 0).
- Os registros que a leitura do código achou sem teto são pequenos: kB, não dezenas de MB. Eles não explicam o crescimento.

## Registros que crescem (leitura do código) e o teste de teto
Teste: `tests/world/registros-teto.test.ts`. Usa passos sintéticos, empurra cada registro bem além do teto e confere o teto do código.
Cada teste foi conferido falhando com o teto tirado (os 8).

| registro | onde | teto | estado |
|---|---|---|---|
| Crônica, entradas | `src/world/chronicle.ts` | 6.000 | **consertado.** O resumo da década entrava sem corte, e o `add` tirava uma entrada por vez, então a lista passava do teto (+1 por década). Agora o corte vale para os dois. |
| Crônica, novas para a tela | `chronicle.ts` (`fresh`) | esvaziada a cada aviso | testado |
| marcas de impacto | `src/world/disasters/index.ts` | `MAX_MARKS` = 512 | já tinha; testado |
| crateras de meteoro | `disasters/meteor.ts` | `MAX_CRATERS` = 256 | já tinha; testado |
| tempestades de areia | `disasters/sandstorm.ts` | `MAX_SANDSTORMS` = 4 | já tinha; testado |
| jazidas formadas na deriva | `src/world/resources.ts` | `FORMED_KEEP` = 256 + contagem total | **teto posto**. A lista só servia para contar; o número das estatísticas continua certo. |
| braços de rifte que falharam | `src/world/tectonics.ts` | `FAILED_ARMS_KEEP` = 64 + contagem total | **teto posto** (mesmo caso) |
| tensão e paz entre países | `src/world/war.ts` | pares de país vivo | **teto posto**. O par em que um país acabou sai do mapa. Os números de país só sobem (`nextNation++`, `people.ts`) e não voltam, então o jogo não muda. |
| frentes de jazida | `resources.ts` (`fronts`) | limitado | a chave é par de placas × tipo, e as placas têm teto (`MAX_PLATE_IDS`) |
| fogo, tentativas por célula | `disasters/fire.ts` (`tries`) | limitado | a chave é a célula |
| anéis de busca das aldeias | `src/world/people.ts` (`rings`) | 20.000 | já tinha (limpa ao passar) |
| blocos ocupados por aldeia | `people.ts` (`taken`) | limitado | é refeito a partir das aldeias vivas |

**Sem teto, só anotados** (mudam o jogo ou não são da área do programador):
- `ChroniclePanel.entries` (`src/ui/chronicle-panel.ts`): a tela guarda uma cópia da Crônica sem o teto de 6.000. É da interface:
  o conserto é cortar do mesmo jeito.
- `buildMs` e `uploadMs` (`src/pixel/world.ts`): um número por pedaço do pixel montado, para sempre. São poucos kB, mas não têm teto
  (pasta do desenho).
- Vulcões (`disasters/index.ts`): não há teto em número, só o espaçamento mínimo entre eles e a saída junto com a crosta que afunda.
  Pôr um corte mudaria o jogo.
- Nomes já usados (`src/world/names.ts`, `used`): cresce com cada nome de aldeia, país e pessoa, para nenhum nome se repetir. Só cresce
  com pessoas. Cortar deixaria nomes se repetirem: muda o jogo.
- Pinceladas guardadas para refazer (`brushLog`, `src/sim/core.ts`): são cortadas a cada resultado da geologia. Se não chega resultado,
  elas crescem com as pinceladas do jogador, não com os séculos. Cortar mudaria o relevo.
