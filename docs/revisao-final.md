> **SUPERADO (pedido do usuário, 2026-12-31, `docs/pedido-2026-12-31.md`):** os vídeos deixaram de ser referência e foram para a lixeira. Tudo neste arquivo que manda seguir, comparar ou revisar contra os vídeos não vale mais. O padrão visual novo virá dos sprites aprovados pelo usuário (`~/Downloads/sprites-jogo/` → `assets/sprites/`).

# Revisão final: decisões tomadas pelo Claude Code no modo contínuo

Ordem do usuário de 2026-12-30 (`docs/ORDEM-FINAL.md`): o Claude Code decide o que estava aberto, pela ordem
(a) vídeos do usuário, (b) `docs/`, (c) mundo real, (d) o mais simples de desfazer. Cada entrada: **o que ficou**,
**alternativa** e **motivo**. As que mais mudam o jogo estão marcadas com ★.

## Entrega final (itens da ordem final)

### 1. Resumo por marco
- **Fase 1 / M3 (visual):** a vista de perto em pixel art no estilo dos vídeos (chão, rios, relevo, plantas, bichos, mar), a passagem
  globo ↔ perto, meteoro e crateras; os míticos (Fase 2, `docs/M3-miticos.md`). Tag/PR do M3 aberto.
- **M4 — humanos e economia:** bandos nômades → fogo → aldeia → lavoura → chefia e país; caça, pesca, coleta, rebanho, fome, doença;
  desmatamento; jazidas escondidas que o povo revela; trilhas de troca; os povos andam com as placas.
- **M5 — política e mente:** regimes da chefia ao estado moderno, golpe, revolução e reforma; nomes por tradição; a Crônica (painel com
  busca); genética de população com a cor das pessoas.
- **M6 — guerra:** tensão, exércitos com general e doutrina, marcha, batalha, cerco e conquista, trincheira, crateras de artilharia, paz.
- **M7 — tecnologia militar:** épocas por pesquisa e recurso estratégico (também importado), pólvora, tanques, aviões que bombardeiam,
  dissuasão atômica, aquecimento pelo carbono, reconstrução.
- **M8 — acabamento:** som sintetizado, noite e estações de perto, lua e sol, modo econômico, degrau do terremoto (B5), toques no ano e na
  velocidade (B8), formas do relevo de perto (pilares, morros testemunho, mesas, dolinas).

### 2. O que não ficou bom ou não foi feito
- **Não ficou bom (revisor, 6 rodadas):** a tempestade de areia (o corpo ainda lê como nuvem parada); a fenda do terremoto sem a última
  revisão; a divisa de bioma que cai na aresta entre duas faces do cubo continua reta.
- **Pequenas dos revisores, deixadas:** torre do tanque achatada, contorno grosso do avião, sem halo quente em volta do fogo à noite,
  madeira saturada no inverno, beira reta do queimado contra a aldeia, pilar às vezes colado na parede de uma mesa.
- **Não feito:** usinas desenhadas (represa, vento, sol: a energia é só a queima de carvão e petróleo); no B8, a fileira de velocidades
  sempre à mostra, arrastar no ano e o toque longo; B7 (ponto quente), formato dos continentes e ilhas, cavernas por dentro; o timbre do
  som não foi ouvido por mim (só medi que sai sinal); o controle de volume do som no menu (o volume está no `SOUND.master`).
- **Fora de escopo (ordem):** multiplayer, publicação em loja, câmera em primeira pessoa.

### 3. As decisões que mais mudam o jogo
1. Povos, países e política **por povoado e por país**, não por pessoa (M4/M5): é o que deixa o mundo inteiro rodar a 60 fps.
2. **Começo com 6 bandos sem fogo**, e o fogo só de incêndio perto (a "Piromania"): ninguém assenta sem ele.
3. **A guerra tem custo** (gente, comida, mortos que não voltam; paz por moral baixa ou guerra longa) e a **conquista passa do teto de
   10 aldeias** (impérios crescem na guerra).
4. **Época militar pede recurso**, que pode vir de **parceiro de troca**; o que falta vira **objetivo de guerra**; dois atômicos **não
   brigam** (a bomba não é usada).
5. **Aquecimento pelo carbono** até +2,5 °C, somado ao clima de verdade (o gelo recua).
6. **Noite num ciclo de 4 minutos de tempo real** e estações pelo mês do jogo: só cor, sem mudar a simulação.
7. **Degrau do terremoto** só na placa do epicentro (do outro lado o motor das placas o desfazia).
8. ★ A cratera do meteoro não vira lago de perto; ★ a cor do bioma no globo é a média do chão de perto (Fase 1).

### 4. Teste de 1000 anos e desempenho
- `docs/teste-1000-anos.txt`: o jogo inteiro por 1000 anos em 3 sementes. **Nenhuma espécie extinta (26 de 26 nas três)**; a gente cresce
  e assenta (terra: 230 povos, 47 mil pessoas, 20 países; mundo: 156 / 31 mil / 13; 7: 189 / 37 mil / 16); as eras andam (até a mecanizada
  na "terra") e o aquecimento fica entre 0,3 e 1,0 °C. O mundo não para.
- `docs/comparacao-desempenho.md`: M3 → M8 lado a lado. M8: 60 fps em todos os cenários, nenhum quadro > 50 ms, GPU pior 7,9 ms,
  recomposição pior 938 ms, ~114 MB. A recomposição é o número mais perto do teto.

### 5. Lista de teste
`docs/lista-de-teste.md`, em ordem (M8 primeiro, depois M7 → M4): o que fazer, o que deve aparecer, o que é defeito.

### 6. Prévia e PR
Prévia: https://berzeruska.github.io/sandbox-mundo/previa/atual/ (o M8 também em `/previa/marco-8/`). PR do `marco-8` para o `main`,
aberto e sem merge (o `main` só recebe depois do teste do usuário).

## Vídeos (mapa por conteúdo; os nomes mudaram)
Os vídeos estão direto em `~/Vídeos/` (a pasta `referencia-jogo/` não existe):
| Nome da ordem | Arquivo hoje | Conteúdo |
|---|---|---|
| 1000091133.mp4 | `1f74d01e13378666871a2bd21621a8ce.mp4` (50,8 s) | globo, aldeia, bichos, ovelhas, neve com renas |
| 1000091134.mp4 | `4137eecb0cdb8a8fdf8874a9904cb7fe.mp4` (31,4 s) | tanque, ponte, noite na neve, explosão e fumaça |
| 1000091135.mp4 | `c9ee9f7684db81c127d7f5f0be6c9f2a.mp4` (30,3 s) | trincheira, crateras na neve e na grama, mato voltando |

## Fase 1 (conserto do visual, fecha o M3)

### 1. Bichos
- **Ficou:** cada espécie desenhada em grade de letras com paleta (`src/pixel/beasts-art.ts`), 10 quadros (parado, andar 1 a 4, comer, correr 1 e 2,
  atacar, morto) e filhote com desenho próprio (parado, 2 passos, morto). Pernas da mesma família (casco, pata) são a mesma grade reaproveitada.
  Teste: todo quadro é uma peça só (8 vizinhos). **Alternativa:** um desenho por quadro sem reaproveitar nada (5× mais texto, mesmo resultado
  visível). **Motivo:** (a) proporção dos vídeos; reaproveitar a grade de pernas é desenho à mão, não fórmula.
- **Ficou:** os herbívoros de casco atarracados (~11 × 12, pernas de 2 px, cabeça grande, olho preto, peito creme), como o cervo do vídeo.
  **Alternativa:** o desenho esguio da 1ª rodada. **Motivo:** revisor, rodada 1 (a).
- Revisões: ver "Revisores" no fim.

### 2. Cratera
- **Ficou:** cada meteoro que cai em terra deixa uma **marca** própria (`marks` na simulação: célula, tamanho, semente, passo), independente
  da cratera do relevo, que continua somando como antes. De perto a marca é um **desenho de chão solto** (como as plantas), sempre de pé na tela:
  oval de cantos quebrados (polígono de 8 a 11 lados), borda de 3 px, três anéis (#6b5b3d, #453d28, #333020), terra revirada em blocos de 4 px
  (#76694d, #605338) e respingos. Borda creme na neve, barro claro no resto. Um ano depois, onde chove ≥ 400 mm, o fundo junta água escura.
  Tamanhos (meia largura): 16, 27, 38 e 52 px; o médio dá ~54 × 32. **Alternativa:** pintar a marca dentro da textura do pedaço (saiu girada 90°
  perto da aresta da face). **Motivo:** (a) forma do vídeo; desenho solto não gira.
- ★ **Ficou:** a bacia que o meteoro cava no relevo **não vira lago** na vista de perto, e o fundo da cratera usa o bioma em volta (afundava 500 m
  e virava estepe). **Alternativa:** lago de cratera (o real, para crateras de dezenas de km). **Motivo:** (a) no vídeo é buraco seco; (c) ficaria
  certo na escala do mundo, mas de perto vira um lago gigante que esconde a cratera.
- **Ficou:** célula fria descongelada pelo impacto continua branca de perto. **Motivo:** (a) cratera na neve com neve em volta.
- **Ficou:** o entulho (estado `Ejecta`) não pinta mais o chão de marrom; a terra revirada é da marca. **Motivo:** era a "mancha gigante".

### 3. Explosão e fumaça
- **Ficou:** fumaça só difusa, numa camada meio transparente de verdade desenhada por cima de tudo (transparência em degraus por blocos de 2 px,
  para continuar pixel); começa escura e densa, clareia, se abre ~70 px × tamanho, anda com o vento e some em ~30 s. Bola de fogo laranja nos
  primeiros 1,4 s, clarão branco-amarelo de borda laranja, jatos de terra em colunas de torrões quadrados, estilhaços escuros e pontos brancos.
  Números em `src/data/visual.ts` (`FX_TUNING`). **Alternativa:** as bolas opacas que somem em pontilhado (reprovadas). **Motivo:** (a).

- **Ficou (revisão 1):** clarão branco-amarelo em blocos, de 0,35 s; fumaça 2× maior (60 camadas, alcance 150 px × tamanho, 45 s), mais clara;
  14 colunas de terra com pontos brancos; 160 estilhaços. Cratera: anéis largos de terra, água só num núcleo e 3 anos depois, terra revirada em
  faixa contínua de 4 a 8 px e respingos soltos (o xadrez de blocos saiu).

### 4. O impacto age no mundo
- **Ficou:** onde o impacto passou (`Impact`/`Ejecta`), a árvore fica **caída** (o desenho dela deitado, copa seca), **toco** ou **queimada**
  (40/30/30%); planta pequena some; dentro da marca não sobra planta. Os bichos já morriam e fugiam pela regra da ecologia (E4). **Alternativa:**
  árvore some (antes). **Motivo:** ordem, item 4.

- **Ficou (rodada 3):** bicho atrás de copa aparece em xadrez de pixel de arte por cima dela (segunda passada só onde algo da frente o cobriu).
  **Alternativa:** afastar bichos das árvores (muda a ecologia) ou copa transparente (some a floresta). **Motivo:** (d) só desenho, nada muda no mundo.

### 5. Fogo
- **Ficou:** chama no capim (4 por célula) e chama grande subindo pela copa das plantas em chamas (2 a 3 por árvore, na altura do desenho),
  4 quadros desenhados em grade; luz laranja meio transparente em volta, que pulsa; fumaça em camadas. A árvore queimada fica seca e escura
  (desenho "queimada", já existia). **Alternativa:** chama solta no chão, sem luz (antes). **Motivo:** ordem, item 5.

- **Ficou (revisão 1 do fogo):** a luz do fogo é um pontilhado laranja de pixel duro no chão (por baixo das plantas), não névoa; chão queimado
  com manchas de carvão e cinza e brasas vermelhas onde ainda queima; a área recém-queimada solta brasa e fumaça fina.
- **Ficou (explosão, revisões 2 e 3):** o clarão vai por último na camada de cima (nada laranja o cobre) e some em 0,22 s; sem brilho borrado;
  fumaça cinza-oliva escura no miolo; torrões boiando dentro dela.

### 6. Globo
- ★ **Ficou:** a cor de cada bioma no globo é a média do chão da vista de perto (florestas um pouco mais escuras pelas copas); o mar é #0e2d5d
  (medido no vídeo, igual de longe e de perto: o mar de perto escureceu de #236da2 para #0e2d5d, clareando só na costa); o espaço é #040c1a; o gelo
  em terra parte sempre do branco. **Alternativa:** manter as cores fortes antigas e só suavizar (o salto de cor ao aproximar continuaria).
  **Motivo:** (a) cores medidas nos quadros do vídeo; "sem salto de cor no zoom".
- **Ficou (revisão 1):** luz do globo quase por igual (o lado de lá escurece ~25%, antes ~60%); planície sem escurecer; florestas no oliva do
  vídeo. **Ficou também:** os degraus do relevo (RL) e o contorno das divisas de perto. **Alternativa:** tirar (o revisor pediu). **Motivo:** (b)
  os degraus são pedido do usuário registrado em `docs/decisoes.md`; o contorno some de longe.

### 7. Divisas, lagos e rios
- **Ficou:** a ondulação das divisas só some a ~1 célula da aresta da face (antes 3); o mapa de longe lê as cores por um ruído em passos de pixel
  de arte (costa e divisas sem degrau reto); rio com largura que varia ±55% e margem de capim verde com beira de barro.
- **Ficou (revisão 1):** a altura e o lago são suavizados na grade antes de medir a costa (lagoas redondas, sem losango); a distância ao mar
  é um chanfro de verdade (altura ÷ declive fazia triângulos); célula de Praia e célula de oceano do lado de terra usam o chão de terra vizinho
  (a areia vem só da faixa medida do mar: acabaram os blocos e dentes de areia); bioma lido com ondulação própria de ±1,5 célula; rio com
  meandro e margem verde de ~9 a 20 px. **Alternativa:** manter a praia como bioma de célula (blocos). **Motivo:** ordem, item 7; (a) praia fina no vídeo.
- **Ficou (revisão 3):** distorção larga de ±4 células nas divisas (o mapa da simulação tem bordas retas de ~10 células, ex.: deserto contra estepe); a folga do pedaço passou de 3 para 7 células. **Alternativa:** suavizar o mapa de biomas na simulação (mexe no jogo; descartado).
- **Ficou (revisão 2):** rio afina até um fio na nascente e abre em boca larga na foz (o espinho de água na costa e o canal reto curto).
- **Não ficou bom:** divisa de bioma que cai exatamente na aresta entre duas faces do cubo continua reta (a janela de células não enxerga a outra
  face; consertar pede janela que atravesse a aresta). Registrado em `docs/bugs.md`.

### 9. Interface medieval em pixel
- **Ficou:** fonte Jersey 10 (OFL, `docs/decisoes.md`; a Pixelify Sans saiu na revisão 1: o 5 parecia S); 47 ícones desenhados em grade de 12 × 12 (`src/ui/pixel-icons.ts`) no lugar de
  todos os emojis (um emoji sem desenho continua como texto, para nada sumir); painéis de madeira escura, borda laranja em degrau de pixel,
  destaque amarelo, cantos retos. Layout, funções e tamanhos de toque iguais. **Alternativa:** reaproveitar o painel verde-escuro do vídeo
  (a ordem pede laranja e amarelo medieval). **Motivo:** ordem, item 9.

### 8. Cenas no jogo (em andamento)
- **Serra:** sombra de relevo em pixel (luz do noroeste, 3 tons em blocos de 2 px) com ruído de crista, que forma linhas ligadas e
  ramificadas em vez de cones soltos; a crista que passa da linha da neve (2.700 m) fica branca com sombra azulada. Some aos poucos nas
  16 células finas antes da aresta da face do cubo (o ruído é da face; sem isso sai emenda). **Alternativa:** desenhar picos como
  sprites (era o que a folha fazia: cones soltos, que a ordem recusou). **Motivo:** ordem, item 8; mundo real visto de cima.
- **Dunas:** no deserto quente, cristas tortas e ligadas, de tamanhos variados, que sobem devagar e caem de repente (sotavento) e
  se quebram em lombas; cobrem ~60% do deserto em manchas largas. **Alternativa:** faixas iguais (a folha antiga). **Motivo:** ordem, item 8.
- **Poeira do terremoto:** camadas de poeira marrom-clara meio transparentes que saem rasteiras e o vento leva (era bolinha opaca).
- **Bichos do mar:** desenhados em código pixel a pixel (`src/pixel/sea-art.ts`), meio debaixo d'água (dorso com a cor dele, o resto
  tingido), com os 10 quadros dos de terra (o morto boia de barriga para cima). **Alternativa:** a folha antiga, vista de cima (não tinha quadros).
- **Jazidas e petróleo:** pedras da cor do minério (veio, pintas, bloco ou crosta) e poça preta com brilho, pintadas no chão
  (`src/pixel/deposits.ts`); o petróleo escondido não aparece. **Alternativa:** só na camada "Ver recursos" (a ordem pede na superfície).
- **Terremoto:** a fenda passa pela crista da curva lisa das células rachadas (fina, serrilhada) e nada fica de pé nela; a poeira sai
  das fendas durante o tremor. **Tsunami:** a faixa da onda da simulação vira uma fileira cerrada de trechos de parede (40 px de altura).
- Números em `RELIEF` (`src/data/visual.ts`).

### 4. O impacto age nos bichos que se veem
- **Ficou:** no instante do impacto, os bichos desenhados até 4 células finas × força morrem (com sangue) e os até 16 fogem correndo
  para longe por 4 a 7 s (`shockOutcome` em `src/pixel/herds.ts`). A conta da população (E4) já existia na simulação. **Alternativa:**
  esperar a sincronização do bloco (os bichos sumiam alguns segundos depois, sem fuga). **Motivo:** ordem, item 4.

## Fase 2 (míticos, último bloco do M3) — especificação em `docs/M3-miticos.md`
- **Onde vai a fase 2:** no `marco-3`, como último bloco; o `marco-4` sai do M3 completo. **Alternativa:** um branch só dela.
  **Motivo:** (d) o mais fácil de desfazer (o M3 fica inteiro num branch, a tag `marco-3-pronto` vem depois dela).
- **Desenho:** em código, pixel a pixel (`src/pixel/mythic-art.ts`), com contorno escuro e luz do noroeste como os bichos; 10 quadros
  (o "comer" é o poder, o "morto" é sumir). **Alternativa:** grades de paleta escritas à mão. **Motivo:** (d) — 12 criaturas × 10 quadros;
  código pixel a pixel permite variar a pose sem redesenhar.
- **Poderes:** no ano da ecologia (`stepMythics`), números em `src/data/mythics.ts`. Os desastres saem por `EcologyYear.strikes` e o
  núcleo aplica como os do jogador. Marcas novas no chão: ruína ciclópica (para sempre), descampado cinza (60–120 anos), rastros (20 anos).
  **Alternativa:** tudo virar desastre existente. **Motivo:** (a/c) o conto pede a ruína e o descampado cinza, que não existiam.
- **Míticos de terra não entram no mar** (antes o dragão podia andar sobre a água). **Motivo:** (c).
- **Azathoth sem vulcão:** a lava cobria a região toda em poucos anos. **Alternativa:** manter. **Motivo:** (d), o caos tem que passar.
- **A Cor vai embora sozinha** (30 anos) e **Azathoth fecha** (12): os contos acabam assim. Os outros só saem pelo poder de deus.
- **O que depende de gente** (loucura, cultos, pactos, cidades) ficou como gancho na tabela da especificação (M4/M5).

## Fase 3 (M4, humanos e economia) — especificação em `docs/M4-especificacao.md`
- **Povos por povoado, não por pessoa:** cada bando/aldeia é um registro (gente, comida, estágio, campos, metal, país), passo por ano
  (`src/world/people.ts`). **Alternativa:** pessoas individuais. **Motivo:** (d) e a meta de desempenho (12 mil anos no teste longo).
- **Unidades da comida:** a ecologia conta bichos em unidades grandes (um bloco tem poucas); a caça humana converte por `meatFeeds`.
  **Motivo:** (d), não mexer na ecologia já calibrada do M3.
- **Começo:** 6 bandos sem fogo nos melhores lugares, longe uns dos outros (0,4 de face). **Alternativa:** um foco só (a "saída da África").
  **Motivo:** (c) com (d): poucos focos espalham mais rápido e o mundo fica ocupado em séculos, não milênios.
- **Fogo (a "Piromania"):** de incêndio perto (raio, lava, meteoro, dragão) ou, raro, sozinho; só quem tem fogo assenta (02-marcos).
- **Um povo por bloco (8 × 8 células)**, aldeia cheia manda gente fundar outra a até 4 blocos; sem lugar, espera 20 anos.
  **Motivo:** sem isso o teste longo chegava a 900 povos em blocos repetidos e ficava 4× mais lento.
- **Países:** a chefia funda; aldeias até 9 blocos da capital entram, no máximo 10 por país (o resto funda outro). Nomes de sílabas
  sorteadas (o sistema de nomes de verdade é do M5). **Motivo:** "países bem distribuídos" da ordem.
- **Chão dos povos sem distorção:** a lavoura, o terreiro e as trilhas são pintados pela célula de verdade (sem o desvio de ruído que
  deixa as bordas de bioma tortas), e o relevo não sombreia por cima. **Motivo:** com a distorção o terreiro e os campos saíam a até
  3 células do lugar das casas (revisor, rodadas 3–4). **Lavoura em retângulo:** lotes de 3 × 5 células encostados num lado do
  terreiro (5 × 5 células, com a paliçada dentro), começando pelo lado de terra melhor. **Motivo:** (a), o trigal do vídeo.
- **Desenho da aldeia:** pelo vídeo — cabana de palha vista de cima com parede de toras e janela acesa, terreiro de terra batida
  (3 × 3 células), paliçada retangular com porteira, estandarte junto da fogueira, lotes de trigo retos fora da cerca, gente andando
  e em volta do fogo. Bicho selvagem não entra na aldeia nem na lavoura. **Alternativa:** cidade em blocos. **Motivo:** (a).
- **Desmatamento:** a aldeia derruba poucas células de mata madura por vez (as mais fechadas); a mata volta devagar.
  **Alternativa:** cortar um pouco de tudo todo ano. **Motivo:** desempenho (repintura) e fica mais parecido com clareiras de verdade (c).
- **Jazidas:** todas começam escondidas; cavar revela (até petróleo, que ninguém usa antes do M7). Petróleo e urânio não dão metal.
- **Ritmo:** troca, política, mineração, corte e marcas no chão a cada 5 anos (cada povo no seu ano). **Motivo:** desempenho.
- **Prazo do teste F2 do terremoto 5 s → 20 s** (o que ele verifica não mudou): roda dois mundos com povos, ~3 s sozinho, e passava de
  5 s com a suíte inteira. **Alternativa:** desligar os povos nesse teste. **Motivo:** (d), e o teste continua cobrindo o jogo de verdade.
- **Povos andam com as placas:** a recomposição leva a aldeia, os campos e as trilhas junto com a crosta.
- **Ganchos dos míticos que dependem de gente** (cultos, loucura, pactos) ficam para o M5 (ideologia/crônica).

## Fase 4 (M5, política e mente, Crônica, nomes, genética) — especificação em `docs/M5-especificacao.md`
- **A política é por país, não por pessoa** (`src/world/polity.ts`): regime, economia, 6 eixos, 4 classes, legitimidade, líder e chefe.
  **Alternativa:** pessoas com opinião. **Motivo:** (d) e desempenho; o país do M4 já é a unidade.
- **Regras de golpe, revolução, reforma e restauração numa tabela** (`src/data/politics.ts`), como pede o 05. Calibradas para, em 3000 anos
  com 14 países, dar alguns golpes e revoluções (6 e 9 na rodada de calibração) e todos os regimes; não toda década.
- **Revolução sem exigir fome:** operários insatisfeitos + legitimidade baixa + desigualdade alta; a fome dobra a chance. **Alternativa:**
  só com fome (como o 05 dá de exemplo). **Motivo:** com a comida do M4 a fome longa é rara e não havia revolução nenhuma (c: a de 1789
  teve fome, mas a desigualdade pesou mais).
- **Monarquia pede 1500 pessoas e 6 aldeias** (era 3000): com o teto de 10 aldeias por país do M4, ninguém chegava.
- **Concessão divina:** "Mudar" sobre um povo de um país sobe o regime do país; da monarquia, a ideologia escolhe república, monarquia
  constitucional ou partido único. **Alternativa:** um botão por regime. **Motivo:** (d), mesmo gesto do M4.
- **Nomes:** listas históricas reais por tradição (10 tradições) + gerador por sílabas; o país leva o nome da capital com o título do
  regime ("Reino de Tebas"). **Alternativa:** nome sorteado de sílabas (o do M4). **Motivo:** (b), o 07 pede listas reais.
- **Crônica:** tudo da política e os marcos (Piromania, Fim da Pangeia, Sócrates, desastres grandes, países); o miúdo (aldeia,
  trilha, jazida, fome e epidemia pequenas) num resumo por década. Painel no menu Mundo, com a aba Países.
- **Genética de população:** banco de alelos por povo (2 genes aditivos de pele, sexo à parte, 4 capacidades, 1 doença recessiva), com
  deriva, efeito fundador e mistura pela troca; sem seleção pela cor. As pessoas desenhadas sorteiam a pele do banco do povo. O líder tira
  competência e ambição em parte dos genes de capacidade, nada da cor (testado). **Alternativa:** genes por pessoa. **Motivo:** desempenho e (d).
- **Ficou para depois:** "vila gasolina" e "era dos piratas" (M7, com petróleo e barcos); classes do clima extremo (M6/M7).

## Fase 5 (M6, guerra) — especificação em `docs/M6-especificacao.md`
- **Exércitos como peças** (`src/world/war.ts`): posição, número, moral, suprimento, general (o chefe do exército do M5) e doutrina;
  de longe, o número no globo com a seta da ofensiva e o traço da frente; de perto, um soldado desenhado para cada 20. **Alternativa:**
  campo de controle por célula com linha suave (06). **Motivo:** (d) e desempenho; o controle continua sendo o povo mais perto (o país
  de cada aldeia), e a frente aparece onde os exércitos se enfrentam. As 4–6 formas de otimizar a batalha de longe (06) não foram
  medidas: o combate de longe é agregado por exército (custo ~0), e o que se vê de perto é desenho, não cálculo por soldado.
- **Guerra com custo:** mobilização tira gente e comida; mortos não voltam; moral nacional baixa ou guerra longa (25 anos) dá paz,
  e o perdedor perde legitimidade (golpe e revolução do M5 podem vir). Calibrado para os países ficarem a maior parte do tempo em paz
  (teste de 1500 anos: < 60% do tempo em guerra).
- **Conquista pode passar do teto de 10 aldeias** (até 20): o teto do M4 vale para fundar. **Motivo:** (c), impérios crescem na guerra.
  O teste do M4 "nenhum país maior que o limite" passou a conferir o limite novo (10 × `conquestMax`), pela regra nova.
- **Trincheira** só da monarquia em diante (época moderna), com a frente parada 2 anos; fica atrás da linha, fora das aldeias, da água
  (rios pelo mesmo cálculo do desenho) e a 4 células do inimigo; o chão dela não tem mato nem bicho enquanto é usada; abandonada, o mato
  volta em 3 estágios. Crateras de artilharia são as mesmas marcas do meteoro (tamanho 2) e ficam.
- **Doutrinas** com nomes nossos (emboscada de mata, assalto em massa, defesa de serra, terra arrasada, ataque a todo custo), pela mata,
  serra e cultura de casa. **Alternativa:** as nacionais do 06 (soviética, alemã…). **Motivo:** o 06 pede "só a ideia; nomes e regras nossos".
- **Ficou para o M7:** tanques, aviões, bombas e a guerra mecanizada (a doutrina de ruptura); logística por linhas visíveis.

## Fase 6 (M7, tecnologia militar) — especificação em `docs/M7-especificacao.md`
- **Épocas militares por país** (antiga → pólvora → industrial → mecanizada → aérea → atômica) com pesquisa (gente × inovação da economia
  × intelecto) e um recurso estratégico por época. **Alternativa:** árvore com dezenas de nós (06). **Motivo:** (d); 6 degraus já dão a
  passagem da trincheira ao tanque e ao avião, e cada degrau muda algo que se vê.
- **A trincheira passa a vir da época industrial**, não do regime (era a monarquia no M6). **Motivo:** (c) mundo real: a trincheira da
  frente parada é da artilharia industrial. O teste do M6 foi ajustado ao desenho novo (época, não regime).
- **Recurso de parceiro de troca conta** (importação pela trilha de comércio). **Alternativa:** só no território. **Motivo:** (c); só o
  território travou 11 de 13 países na época antiga por 1500 anos (medido: faltava enxofre/nitrato/ferro).
- **Recurso que falta vira objetivo de guerra** (o exército prefere o povo inimigo com a jazida). **Motivo:** 02-marcos (recursos estratégicos).
- **Dissuasão:** dois países atômicos não declaram guerra (a Crônica conta que "quase veio"); a bomba atômica não é usada. **Alternativa:**
  usar a bomba com inverno nuclear. **Motivo:** a ordem ("o mundo não se autodestruir") e (d); o inverno de impacto do meteoro já existe
  se o jogador quiser.
- **Bombardeio** da época aérea: mata uma fração do povo, crateras grandes que ficam e fogo na mata (o incêndio do M2, causa "guerra").
- **Aquecimento:** carbono das épocas industriais em diante, que sai devagar do ar; até `maxWarming` °C somado ao clima (o mesmo caminho
  do frio do impacto, ao contrário), com a Crônica a cada meio grau. **Alternativa:** aquecimento sem limite. **Motivo:** (d) e não
  derreter o mundo de vez num jogo de 1000 anos.
- **Jazida escondida conta** (o petróleo que o M4 só mostra ao cavar): o país da época industrial prospecta. **Motivo:** (d); exigir a
  jazida revelada amarrava a época à mineração do M4 e travava os países.
- **Bombardeio com 1 cratera por vez e chance 0,25/ano** (era 3 e 0,35): na captura, uma aldeia de país atacado por anos ficou com
  ~12 crateras grandes, um queijo suíço. **Motivo:** (d) e leitura; a guerra aérea ainda deixa marca que fica.
- **O chão queimado mudou para todos os incêndios** (o carvão cobria ~65% por engano de faixa do ruído). **Motivo:** o revisor do M7; o
  fogo do M2/Fase 1 continua igual nas chamas.
- **Reconstrução:** os povos dos dois lados crescem mais rápido por 30 anos depois da paz (pela riqueza da economia).
- **Energia (usinas)** do 02-marcos fica só como a queima de carvão/petróleo (carbono); usinas desenhadas (represa, vento, sol) não entram.
  **Motivo:** (d) e tempo; anotado para depois em "não ficou bom / não feito".
- **Desenho:** tanque de lado com camuflagem bege e marrom, torre e cano comprido e lagarta clara (vídeo 4137eecb); avião visto de cima
  passando sobre a batalha com sombra; a explosão da bomba reaproveita a do impacto (clarão, cascalho, nuvem), que já passou no revisor.

## Fase 7 (M8, acabamento) — especificação em `docs/M8-especificacao.md`
- **Modo econômico:** pausado e sem nada mexendo por 3 s, a vista de perto desenha 12 quadros por segundo (o globo parado já não
  redesenhava); a lua de longe anda até 60 s depois do último movimento e depois para. **Alternativa:** parar tudo. **Motivo:** (d); o
  fogo e a fumaça continuam visíveis, só mais lentos na tela, e qualquer toque volta ao normal.
- **Lua e sol:** lua cinza em pixel numa órbita inclinada de 90 s (tempo real), escondida atrás do globo quando passa por trás; sol em
  pixel no canto de onde vem a luz do globo, com coroa e raios. **Alternativa:** o sol iluminando o globo pelo lado de verdade (girar a
  luz). **Motivo:** o pedido ("simples, só para dizer que tem") e (d): a luz fixa foi aprovada no M2.

- **Som sintetizado** (Web Audio, ruído filtrado e osciladores), sem arquivo nem pacote. **Alternativa:** arquivos de som gravados.
  **Motivo:** sem dependência nem arquivo de terceiros (regras 7 e 8) e (d). Ligado de início no menu Mundo ("Som"), tocando só depois do
  primeiro toque. Verificado no Firefox: o contexto liga com um clique e sai sinal (pico 0,14 no estrondo). **Não ouvido por mim:** o
  usuário julga o timbre.

- **Limite de tempo do teste de 12.000 anos (T13) subiu de 180 s para 300 s.** Só o relógio: sozinho cada semente leva 89–114 s, e na
  verificação inteira em paralelo passava de 180 s (o commit recusava). Nenhuma conferência do teste mudou.

- **Noite e estações de perto** (decididas pelos vídeos: o do tanque mostra a mesma ponte no outono, no inverno com neve e de noite).
  Estações pelo **mês do jogo e pelo hemisfério** da latitude do centro da tela: outono de set a nov no norte, neve de dez a fev longe do
  equador (a partir de ~40°); nos trópicos nada muda. A **noite** vem num ciclo de **4 minutos de tempo real**, porque o dia do jogo passa
  rápido demais para se ver: azulado e escuro, com as janelas e o fogo acesos. É só cor no fim do desenho (um ajuste no shader, igual para
  o chão e os desenhos); a simulação não muda. Botão "Noite e estações" no menu Mundo, ligado de início. **Alternativas:** estação na
  simulação (neve que se acumula, folha que cai), noite pelo dia do jogo ou com luzes de verdade. **Motivo:** (a) e (d): o ajuste de cor
  é o que se vê nos vídeos, tem custo quase zero e sai com um botão.

- **B5, degrau do terremoto** (mescla do M2): sobe 300 · 450 · 750 · 900 m e desce 150 · 150 · 300 · 300 m em M 8 · 8,5 · 9 · 9,5, pelo
  eixo da própria fenda. **Mudanças em relação à mescla:** (1) o degrau fica **só na placa do epicentro**: do outro lado da fronteira o
  motor das placas consome e refaz a crosta, e o lado que descia sumia em 14% dos pontos depois de 3 recomposições (o teste F2 recusou);
  (2) rampa curta de 1,5 célula de cada lado da linha e queda a zero na borda do estrago, para não virar paredão. **Alternativa:** valer
  dos dois lados da fronteira e afrouxar o teste (descartada: regra de não afrouxar). **Motivo:** (d).
- **B8, avisos e ano:** feito o que muda o jeito de jogar e custa pouco: avisos embaixo da etiqueta (o mais novo em cima), **tocar no ano
  pausa e volta**, **tocar no selo passa para a próxima velocidade** (1× → 2× → 5× → 20× → Máx → 1×). **Fica de fora:** a fileira de
  velocidades sempre à mostra, arrastar no ano e o toque longo (os botões já estão no menu Tempo). **Motivo:** (d); a faixa de cima fica
  limpa como nos vídeos.

- **Formas do relevo de perto:** pilares de arenito, morros testemunho e mesas em "campos" (ruído largo) nos desertos, estepes e
  cerrados; dolinas onde há calcário. São desenhos de pé, como pedras grandes; o relevo da simulação não muda. Morros e mesas numa grade
  com o ponto sorteado dentro de cada casa (não se sobrepõem). As formas altas (mais de 40 pixels de arte) vão depois do xadrez dos
  bichos: tapam o bicho de trás, porque mesa não é copa. **Alternativa:** formas no relevo de verdade (altura da célula). **Motivo:** (d),
  sem mexer na geologia; inspiradas na lista de lugares da Bahia do usuário, com desenho nosso.

## Revisores (subagente separado, captura do jogo × quadro do vídeo no mesmo zoom)
| Item | Rodada | Veredito | O que pediu |
|---|---|---|---|
| Bichos | 1 | diferenças grosseiras | casco atarracado, rena marrom com galhada escura, elefante com orelha e tromba, antílope menos saturado |
| Bichos | 2 | diferenças grosseiras | cervo/antílope/rena mais largos que altos; separar cervo de antílope; galhada do alce escura; bicho some sob a copa na taiga |
| Bichos | 3 | diferenças grosseiras | só a taiga: bicho cortado pela copa → xadrez por cima (feito) |
| Bichos | 4 | **sem diferença grosseira** | — |
| Cratera / explosão | 1 | diferenças grosseiras | miolo azul, terra em xadrez, clarão laranja opaco, escala pequena, jatos ralos, fumaça inicial escura |
| Cratera | 2 | **sem diferença grosseira** | (menores: borda mais lobada, poça maior anos depois) |
| Explosão | 2 | diferenças grosseiras | clarão laranja no meio; fumaça rala depois de 4 s |
| Explosão | 3 | diferenças grosseiras | brilho borrado em 0,15 s; fumaça clara e fria |
| Fogo | 1 | diferenças grosseiras | luz e chamas borradas; fumaça lisa; some cedo; borda do queimado lisa |
| Explosão | 4 | **sem diferença grosseira** | (menor: torrões chapados — feito) |
| Fogo | 2 | **sem diferença grosseira** | (menores: pontilhado regular, brasa dura pouco) |
| Globo | 1 | diferenças grosseiras | terra escura, florestas quase pretas, lado escuro; granulado e curvas de nível |
| Globo | 2 | **sem diferença grosseira** | (menores: areia ~10% mais escura; textura miúda) |
| Divisas e rios | 1 | diferenças grosseiras | praia em serrote, blocos de areia, lagoas em losango, rio reto |
| Divisas e rios | 2 | diferenças grosseiras | espinho de água na foz; rio curto reto como canal |
| Interface | 1 | diferenças grosseiras | dígitos ambíguos na fonte (5/S, 2/Z) → Jersey 10 |
| Divisas e rios | 3 | diferenças grosseiras | rio curto reto no div4 (o resto passou) |
| Interface | 2 | **sem diferença grosseira** | — |
| Divisas e rios | 4 | **sem diferença grosseira** | (menores) |
| Furacão | 1 | diferenças grosseiras | braços finos e soltos, sem olho |
| Furacão | 2 | **sem diferença grosseira** | — |
| Cenas (serra, dunas, areia, tsunami, terremoto) | 1–2 | diferenças grosseiras | serra em degraus, dunas em impressão digital, areia rala, onda em bolinhas, poeira em salsicha |
| Cenas | 3 | diferenças grosseiras | neve em listras de latitude; dunas soltas; areia redonda; onda em blocos; fenda larga com árvores |
| Cenas + mar | 4 | diferenças grosseiras | neve no lago; dunas em terraço; onda em dois retângulos; fenda em bolsões; bichos do mar sem contorno, rabo em martelo |
| Cenas + mar | 5 | **serra, dunas e mar sem diferença grosseira**; areia, tsunami e terremoto grosseiros | areia sem direção; onda com pontas retas e crista em serra; fenda com poças e buraco de 250 px |
| Areia, tsunami, terremoto, penhasco | 6 | **tsunami e penhasco sem diferença grosseira**; areia e terremoto grosseiros | areia: tufos redondos sem estrias de vento; fenda: degraus de 90° e laços. Depois da rodada 6 a fenda virou árvore sem laços, ligada pelas diagonais (sem nova revisão) |
| Míticos | 1 | **dragão, Nyarlathotep, Azathoth sem diferença grosseira**; os outros 9 grosseiros | kraken domo sem braços; baleia submarino; Cthulhu asas enormes; Dagon boneco de neve; Shoggoth pedra; Coisas Antigas cactos; Mi-Go lula; Cor confete; Yog balões |
| Míticos | 2 | **+ Cthulhu, Shoggoth, Cor, Yog-Sothoth** | kraken caranguejo; baleia cápsula com mastro; Abissais jarros; Coisas Antigas cactos e bloco cinza; Mi-Go camarão de guarda-chuva |
| Míticos | 3 | **+ kraken, Mi-Go** | baleia fora d'água com gargalo; Abissais 80% fora d'água, sem mãos; Coisas Antigas ainda cacto, ruína em grade |
| Míticos | 4 | **todos os 12 sem diferença grosseira** | (menores: cabeça da baleia reta; fundo submerso dos Abissais em bulbos; corpo das Coisas Antigas em fuso, cristas horizontais) |
| Aldeia | 1 | diferenças grosseiras | trigo em manchas dentro da aldeia; sem chão batido; paliçada fina; bichos dentro; centro sem marca |
| Aldeia | 2 | diferenças grosseiras | cercado aberto e lados finos; casas sobre a paliçada; trigo dentro; lotes em manchas; fogueira sem praça |
| Aldeia | 3 | diferenças grosseiras | relevo do morro mordendo trigo e terreiro (era o chão pintado pela célula distorcida); lote solto; campo em escada |
| Aldeia | 4 | diferenças grosseiras | campo em escada; pedras e mato sobre o trigo; pontilhado verde no lote |
| Aldeia | 5 | **sem diferença grosseira** | menores (ficam para o M8): divisórias dos lotes fortes demais, listras do trigo regulares, lavoura grande perto da aldeia |
| Crônica (painel) | 1 | **sem diferença grosseira** | menores feitos: ordem por ano, grupos "Estado" e "Satisfação das classes", campo de ano sem setinhas; fonte pequena (11 px) fica para o M8 |
| Guerra (trincheira, soldados, crateras) | 1 | há diferenças grosseiras | terra por cima do rio; árvores no monte; crateras pequenas; mato voltando errado; corrigidos |
| Guerra | 2 | há diferenças grosseiras | cratera cortando a vala; clarão em bloco; soldados de corpo inteiro em cima da vala; corrigidos |
| Guerra | 3 | há diferenças grosseiras | fileira de soldados igual (parecia enfeite); corrigido (espaço desigual, poses, cor apagada na vala) |
| Guerra | 4 | **sem diferença grosseira** | menores para o M8: mais poses na vala, cano ligando ao clarão, rosto um pouco maior |
| M7 tanque, avião, bomba | 1 | não ficou bom (os três) | tanque sem camuflagem, cano claro, lagarta clara; avião sem sombra, insígnia saturada, chapado; bomba sem bola de fogo e fumaça escura; corrigidos |
| M7 tanque, avião | 2 | **sem diferença grosseira** | menores: torre achatada, contorno do avião grosso |
| M7 bomba e o que fica | 2 | não ficou bom | fumaça escura, estilhaços pretos demais, bola de fogo seca; chão queimado preto liso; corrigidos (fumaça clara e bege, estilhaços esparsos, anel de fumaça, manchas oliva) |
| M7 bomba | 3 | **sem diferença grosseira** | menores: topo das bolhas de fumaça mais claro aos 4 s |
| M7 o que fica (chão queimado) | 3 | não ficou bom | mancha quase preta de borda dura; corrigido (o ruído ia de −1 a 1 e o carvão cobria ~65%: agora ~15%; borda pontilhada) |
| M7 o que fica | 4 | não ficou bom | contorno de bloco da grade e placas pretas; corrigido (ruído grande na borda nos dois sentidos, carvão em salpicos) |
| M7 o que fica | 5 | **sem diferença grosseira** | menores para o M8: beira reta onde encosta na aldeia, tom um pouco saturado, chuvisco na beira |
| M8 noite e estações | 1 | não ficou bom (inverno e noite) | inverno: copas verdes, chão menta, rio azul; noite: rio e trigo claros demais |
| M8 noite e estações | 2 | **sem diferença grosseira** | menores: laranja um pouco vivo; madeira saturada no inverno; sem halo em volta do fogo à noite |
| M8 formas do relevo | 1 | não ficou bom (dolinas passaram) | mesas e morros como bolos (topo em elipse, parede de cilindro); mesas grudadas; bicho por cima da mesa |
| M8 formas do relevo | 2 | não ficou bom | grade à vista (fileiras de morros) |
| M8 formas do relevo | 3 | **sem diferença grosseira** | menores: pilar colado na parede de mesa; duas mesas quase encostadas; pilares da mesma altura (corrigido) |

**Não ficou bom (6 rodadas esgotadas):** a tempestade de areia (tem volume e rastro, mas o corpo ainda lê como nuvem parada) e a fenda
do terremoto (melhorou depois da 6ª rodada: contínua, fina, sem laços; ainda sem nova revisão).
