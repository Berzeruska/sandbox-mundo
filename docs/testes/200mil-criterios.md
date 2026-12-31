# Teste das 200 mil pessoas: critérios (escritos antes de medir)

Pedido do usuário (2026-12-31, "fatia jogável", item 3). Este arquivo foi escrito **antes de qualquer código ou medição** e
**não muda depois** (pedido do usuário). O resultado vai em `docs/testes/200mil-resultado.md`, com a tabela de cada critério
abaixo: número medido, limite, aprovado ou reprovado.

Etiquetas: **[meta do usuário]** = número tirado do `CLAUDE.md` (regra 6); **[decisão técnica do programador]** = número escolhido aqui.

## 1. Onde e como
- **Branch descartável:** `teste-200mil`, saído de `rumo-novo`. Nunca entra no `main` nem no `rumo-novo`; só o resultado
  (`200mil-resultado.md` e os relatórios brutos) volta para o `rumo-novo`, pelo coordenador.
- **Aparelho:** o notebook do usuário (ASUS Vivobook Go E1504FA, Ryzen 5 7520U, Radeon 610M, 16 GB, 1920×1080 a 60 Hz),
  Ubuntu, Firefox (o mesmo da linha de base, `docs/medicao-m8.txt`), na tomada, com só a aba do jogo aberta.
- **Build:** produção (`vite build` + `vite preview`), como no `scripts/firefox/LEIAME.md`, com `window.game` exposto.
- **Antes de cada rodada:** `gpu_busy_percent` abaixo de 5% com a máquina parada; nenhum Firefox de teste antigo vivo.
- **Quadros por segundo e pior quadro** valem só na **tela real** (janela de 1920×1080 a 60 Hz, como no `medicao-m8.txt`): o
  compositor sem tela não limita a 60 Hz (LEIAME). Os tempos do worker, da tela e da GPU valem nos dois.
- **Mundo:** a mesma semente e o mesmo tipo da linha de base do "Medir desempenho".
- **Repetições:** cada cenário roda **3 vezes**, cada uma com a página recarregada. Médias e tempos por ano: **mediana** das 3.
  Pior quadro, pior passo e travadas: **o pior das 3**. Se um único quadro > 50 ms aparecer numa só rodada, o cenário roda
  mais 2 vezes; reprova se aparecer de novo em qualquer uma delas (regra decidida agora, não depois).
- **Linha de base no mesmo dia:** o mesmo build **sem pessoas** é medido primeiro, nos mesmos cenários. Toda "queda" é
  contra essa medição, não contra números antigos.

## 2. O que o protótipo simula
Sem visual nenhum das pessoas na simulação; o jogo de hoje (planeta, clima, chão, árvores, bichos) continua rodando igual.
- **Guardar:** cada pessoa em arrays tipados (uma coluna por dado: idade, sexo, povo, aldeia, fome, saúde, crença, cônjuge, mãe,
  ofício, posição), sem objeto por pessoa. Dois povos; uma aldeia para cada ~200 pessoas, com estoque de comida.
- **Nível 1, todos (uma vez por ano):** come (do estoque da aldeia), envelhece, trabalha (produz comida pelo ofício e pelo chão),
  casa (pareamento dentro da aldeia), tem filho, crê (pode mudar de crença conforme a aldeia), morre (idade, fome, doença).
  O ano de cada pessoa é **repartido nos 12 passos mensais** (1/12 das pessoas por passo), para não cair tudo num passo só.
  A população começa no tamanho medido e fica perto dele (o teto segura os nascimentos). Toda sorte vem de `src/core/rng.ts`.
- **Nível 2, quem está na tela:** até **2.000 pessoas** de uma região de perto com rotina diária (casa → trabalho → comida → casa),
  em 1× de perto a **1 dia por segundo** ([proposta] de `docs/decisoes.md`, 2026-12-31), desenhadas como pontos.
- **Nível 3, notáveis:** 1% da população, cada um com história guardada (até 64 fatos de 16 bytes).
- **Batalha de 1.000:** 500 contra 500 medievais, misto de lança/espada (25%, 2 ataques/min), arco (12%/4%, 4/min) e besta
  (18%/6%, 1/min), números de `docs/mecanicas/guerra.md` §4.8. Cada soldado escolhe alvo (grade espacial), anda, ataca; **um
  acerto mata**; moral simples (foge abaixo de um limiar). Passo de combate fixo, **10 por segundo de tela** em 1× de perto.
  O custo depende de soldados × passos, não da chance de acerto: por isso vale mesmo com a escala de tempo da batalha ainda em
  aberto (`parecer-critico-guerra-2.md`, erro novo 1). A duração da batalha é anotada, **não é critério** (é mecânica, não desempenho).
  - **De perto:** desenha 1.000 retângulos simples (um desenho em lote no WebGL, sem sprites) sobre o chão de perto.
  - **De longe:** a mesma conta, sem desenho, no worker, com o mundo andando.
- **Fora do protótipo:** sprites, interface, guerra entre nações, economia de verdade, salvar. O desenho de 1.000 **sprites**
  não é provado aqui; é medido na fatia.

## 3. Critérios obrigatórios (qualquer um reprovado = PARAR)

### 3.1 Memória
Linha de base: **~114 MB** de dados do jogo (`medicao-m8.txt`). Meta do jogo inteiro: **≤ 400 MB [meta do usuário]**, então sobram
~286 MB para tudo o que vem (pessoas, sprites da fatia, casas, Crônica, salvar e as eras seguintes). As pessoas ficam com no máximo
**100 MB em 200 mil (500 bytes por pessoa, os três níveis juntos)**; os outros ~186 MB ficam para o resto **[decisão técnica do programador]**.

| Tamanho | Memória a mais pelas pessoas (limite) |
|---|---|
| 20 mil | ≤ 12 MB |
| 50 mil | ≤ 27 MB |
| 100 mil | ≤ 52 MB |
| 200 mil | ≤ 100 MB |

**[decisão técnica do programador]** (500 bytes por pessoa + 2 MB fixos).
- **Método:** soma da memória real (PSS, `/proc/<pid>/smaps_rollup`) de todos os processos do Firefox, com pessoas menos sem pessoas,
  mesma semente, depois de 60 s rodando em 20×; mediana de 3. O jogo também conta os bytes dos arrays para explicar o número.
- **Sem vazamento:** em 200 mil, depois de **1.000 anos simulados** no Máx, a memória a mais cresce **≤ 10%** sobre a do início
  **[decisão técnica do programador]**.

### 3.2 Tempo por ano simulado e velocidade Máx
Hoje, com placas 100%, o Máx roda ~186–204 passos/s (~16 anos por segundo de tela) com o worker ocupado ~60%.
Queda aceitável do Máx (anos por segundo de tela, antes × depois) **[decisão técnica do programador]**:

| Tamanho | Custo das pessoas no worker por ano simulado | Máx com pessoas (placas 100% e placas paradas) |
|---|---|---|
| 20 mil | ≤ 3 ms | ≥ 95% do de antes |
| 50 mil | ≤ 7,5 ms | ≥ 90% |
| 100 mil | ≤ 15 ms | ≥ 80% |
| 200 mil | ≤ 30 ms | ≥ 67% (queda ≤ 1/3) e ≥ 10 anos/s com placas 100% |

**Por quê:** o Máx serve para ver a história andar e para rodar 1.000 anos de teste. Com ≥ 10 anos/s, 1.000 anos cabem em ~100 s.
Uma queda maior que 1/3 já foi tratada como problema antes (a ecologia derrubou o Máx em ~55% e ficou como "não fechou" no M3).
30 ms por ano em 200 mil = 150 ns por pessoa por ano, o que mantém o worker abaixo de ~100% ocupado no ritmo de hoje.
- **Método:** cenário "tempo Máx" do "Medir desempenho", 30 s, com placas paradas e com placas 100%; anos/s = passos/s ÷ 12;
  custo por ano = tempo da parte das pessoas medido no worker (`performance.now()` em volta dela), somado nos 12 passos; mediana de 3.

### 3.3 Travadas
- **Tela principal, em todos os cenários e tamanhos:** 60 fps de média, mínimo ≥ 50, **nenhum quadro > 50 ms** **[meta do usuário]**.
- **Trabalho da tela por quadro:** a média não sobe mais que **1 ms** sobre a linha de base do mesmo cenário **[decisão técnica do programador]**
  (as pessoas não são desenhadas; a tela não deve sentir).
- **Worker:** nenhum passo do worker com pessoas > **16 ms** (um quadro; acima disso um comando do jogador, como um poder, espera
  mais que um quadro para valer), contando coleta de lixo **[decisão técnica do programador]**.
- **Travadas da data:** 0 por cenário (como na linha de base) **[decisão técnica do programador]**.
- **Recomposição das placas** com 200 mil: ≤ 1 s sem o relógio esperar **[meta do usuário]**.
- **Método:** os cenários do "Medir desempenho" ("tempo 20×, placas 100%", "tempo Máx, placas 100%", "perto, andando") em cada tamanho,
  mais o pior passo do worker anotado pelo protótipo; pior das 3 rodadas.

### 3.4 Nível da tela (2.000 pessoas de perto, em 200 mil)
- 60 fps de média, mínimo ≥ 50, nenhum quadro > 50 ms **[meta do usuário]**.
- Rotina das 2.000 no worker: **≤ 2 ms por passo de 1/10 s** (mediana), pior ≤ 8 ms **[decisão técnica do programador]**.
- **Método:** vista de perto parada sobre a aldeia, 1×, 30 s; 3 rodadas.

### 3.5 Batalha de 1.000 de perto (com 200 mil no mundo)
- 60 fps de média, mínimo ≥ 50, nenhum quadro > 50 ms **[meta do usuário]**.
- GPU do quadro inteiro (chão de perto + 1.000 retângulos) ≤ **8 ms** (a meta do globo, estendida à vista de perto) **[meta do usuário]**.
- Combate no worker: **≤ 4 ms por passo de combate** (mediana) e pior ≤ 8 ms (o orçamento do Máx, `MAX_SPEED_BUDGET_MS`)
  **[decisão técnica do programador]**. Com 10 passos por segundo, isso é ≤ 4% do worker.
- Tela: receber e desenhar os 1.000 ≤ **3 ms por quadro** (média), pior ≤ 8 ms **[decisão técnica do programador]**, para sobrar espaço
  para os sprites na fatia.
- **Método:** batalha inteira até um lado fugir ou morrer (ou 5 min de tela, o que vier antes), câmera parada sobre ela; 3 rodadas.

### 3.6 Batalha de 1.000 de longe (com 200 mil no mundo)
- Resolver a batalha inteira (os mesmos passos de combate da de perto) em **≤ 1 s de worker** no total (a mesma régua da recomposição,
  ≤ 1 s **[meta do usuário]**), em fatias de **≤ 8 ms**, sem nenhum passo do worker > 16 ms **[decisão técnica do programador]**.
- A tela continua nos critérios de 3.3 enquanto ela é resolvida **[meta do usuário]**.
- **Método:** batalha começada no globo em 1× e em Máx; tempo total do worker gasto nela; mediana de 3 (tempo), pior de 3 (passos).

### 3.7 Correção (obrigatória, mas não é desempenho)
- Mesma semente → mesmo resultado, nas pessoas e na batalha (regra 4 do `CLAUDE.md`).
- A batalha de longe dá **o mesmo resultado** (mortos de cada lado, vencedor) que a de perto com a mesma semente.
- Se falhar, é defeito do protótipo: conserta e mede de novo; não é motivo de PARAR.

## 4. Só informativo (anotado, sem aprovar nem reprovar)
- Duração da batalha em segundos de tela e mortos por minuto; 10 batalhas de 1.000 ao mesmo tempo de longe; tempo para criar
  200 mil pessoas no mundo novo; tamanho de um salvamento com 200 mil (para o item 4 do pedido).

## 5. Regra de decisão
- **Passou em tudo do item 3:** segue a ordem (etapa c).
- **Qualquer critério obrigatório reprovado:** **PARAR**. O resultado vai ao usuário com **4 a 6 saídas e o custo de cada uma**
  (trabalho, desempenho, o que muda no jogo), entre elas **teto menor de pessoas** e **Godot**.
- Otimizar o protótipo é permitido **antes da rodada oficial**. Depois dela, o veredito vale; "otimizar mais" vira uma das saídas, com custo.
  Os limites deste arquivo não mudam em nenhum caso.
