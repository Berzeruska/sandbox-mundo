# Estado atual

Atualizado em **2027-01-01**. Branch **`rumo-novo`** (o `main` não recebe nada). Índice de tudo: **`docs/CEREBRO.md`**.
A versão longa antiga está em `docs/arquivo/estado-atual-ate-2027-01-01.md` (só consulta).

## Agora: noite de trabalho contínuo (até 8h de 2/jan) — fila e relatório em `docs/resumo/relatorio-noite-2027-01-02.md`
- Especificação: `docs/fatia-especificacao.md` (3ª versão, aprovada; seção 4, "Bloco 0").
- Tarefas: 0.1a medir qual parte faz o passo lento → 0.1b consertar só o que a fatia sente → 0.2 memória do jogo (> 400 MB = parada)
  → 0.3 relógio novo (pausa, 1×, 2×, 4×; ritmo pela distância) → 0.4 relógio da batalha (`src/sim/battle.ts`) → 0.5 formato de salvar e causa.
- **Feito:** 0.1a (medidor e script; preliminar: pior passo 56–206 ms, culpa da recomposição aplicada e dos desastres no relevo;
  `docs/testes/bloco0-passo-por-parte.md`). Oficial (0.1a + 0.2): `sh scripts/firefox/passo-oficial.sh` (~35 min, máquina livre).
- **Feito:** 0.2 (medição de memória e tetos; preliminar 268–371 MB; `docs/testes/bloco0-memoria.md`).
- **Próximo:** 0.1b (recomposição das placas, desastres no relevo, clima e o que passar de 16 ms; Terra real com placas andando), 0.3, 0.4, 0.5.
- **Medições oficiais** (0.1a e 0.2) juntas, com a máquina livre: pedir ao usuário para fechar o Firefox **uma vez só**.
- **Fim do bloco 0:** prévia (`/previa/rumo-novo/`, o Pages já aceita o branch), link, lista do que testar e o **lote 1 do artista**
  (cores de tropa sobre os originais, versões reduzidas), que passa pelo crítico numa folha só. Depois, **PARAR** e escrever "PODE LIMPAR A SESSÃO".

## Depois do bloco 0
- Bloco 1 (cena de prova pelo menu) + lote 2 (12 camponeses, 12 camponesas, passo B e poses do cervo) + as vilas → PARAR.
- As "4 vilas" viraram **duas aldeias e duas cidades** (referência: `docs/sprites/feudo/cidade-mapa.png`); o usuário escolhe antes do bloco 2.
- Trabalho novo já decidido (entra na ordem, sem passar o bloco 0):
  - mecanicista: cidade e feudo, plantação, quem o lugar é e a quem obedece, vida de soldado, guerreiro de elite e moral;
  - artista: construções a partir do kit feudo, interiores, castelo grande, muralha, guerreiro de elite sem armadura e maça.

## Perguntas abertas ao usuário
- T1 (bloco 5): a visita do Dagon e a luta. T2 (bloco 2): a noite na tela. A1 (bloco 2): até quanto se atravessa a nado.
- Erros dos blocos 2–6 do 2º parecer (comida, "50+" do cenário) voltam com as perguntas de cada bloco.
- Bases que faltam (o usuário e o orientador fazem): paliçada, monólito, poço, plataforma e barco.

## Pendente do usuário
- Teste de tela de 12 min das 200 mil (`cd ../teste-200mil && npm run t200k:tela`), quando quiser.

## Últimas medições
- Teste das 200 mil, rodada oficial em 2026-12-31: `docs/testes/200mil-resultado.md`.
  A parte das pessoas passa; os defeitos do jogo de hoje estão em `docs/bugs.md`.
- Passo do relógio, preliminar: `docs/testes/bloco0-passo-por-parte.md` (vem da 0.1a).

## Avisos
- Os tipos de agente de `.claude/agents/` não aparecem nesta sessão: cada agente roda como agente geral e lê o seu arquivo.
- `docs/` fica fora do ESLint (os scripts empacotados da folha 8 quebravam o check).
