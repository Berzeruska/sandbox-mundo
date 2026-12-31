# Mecânica: Caça e briga de bicho

**Situação:** proposta do mecanicista, **aguardando aprovação do usuário**. Nada aqui vira código antes da aprovação.
Resumo para aprovar: `docs/resumo/caca.md`.

**Base (lei):** decisões do usuário de 2026-12-31 (`docs/decisoes.md`, "Caça e guerra"):
1. O centro do jogo são os humanos e a guerra; os bichos existem para compor a fauna e o equilíbrio.
2. **Caça e briga de bicho, simples:** chega perto, encosta, uma animação curta de balançar, o alvo sofre dano e morre. Nada de caçada elaborada.
3. **Nenhum bicho de pescoço quebrado:** o corpo fica ligado em todo quadro, inclusive ao comer, atacar e morrer.

E do pedido (`docs/pedido-2026-12-31.md`): item 8 ANIMAIS (totais por espécie bem menores, na terra e no mar; javali 250 e leão 120 são do
usuário, o resto é [proposta]; 1000 anos sem extinção em massa; recalibrar a comida que os humanos tiram da caça); item 7 corrigido
(sprites são bases geradas pelo usuário e variações nossas; cada ser é um só).

**Fora deste documento:** a guerra entre humanos (`docs/mecanicas/guerra*.md`), que **não** usa o "balança e bate": lá as mortes vêm da arma.
Os míticos (serão refeitos a partir dos contos) e a ecologia das plantas.

**Como ler:** "**Decidido**" = palavra do usuário. "**Proposta**" = sugestão minha. "**Escolha C-n**" = decisão que o pedido não tomou;
as opções estão na seção 10. Os números são **pontos de partida para calibrar**, não fatos. Fatos do mundo real têm fonte na seção 13.

---

## 1. O que é

O jeito como um bicho mata outro (ou um humano mata um bicho, ou um bicho bravo machuca um humano): **chegar perto, encostar, balançar,
tirar vida, morrer**. É a mesma regra para todos os bichos; só mudam a vida, o dano e a velocidade de cada espécie.

## 2. Para que serve no jogo (a experiência)

- **O mundo parece vivo de perto.** Ao chegar a câmera numa savana, o jogador às vezes vê um leão alcançar uma zebra, um balanço curto e a
  zebra no chão. Não é um documentário: é um sinal de que a cadeia alimentar existe.
- **Equilíbrio que se vê nos números.** Lobo demais, cervo de menos; cervo de menos, lobo passa fome. O jogador mexe (põe, mata, muda) e o
  equilíbrio volta sozinho, sem ele cuidar — porque os bichos são fundo, não o centro (decidido, item 1).
- **Caça humana com peso certo.** Para os humanos a caça é parte do começo (bando, Pré-História), não a base da comida de um mundo de
  200 mil pessoas. A conta da seção 7 mostra por quê: com ~3.760 bichos de terra no mundo todo, a fauna não alimenta a humanidade.
- **Nada feio.** Nenhum bicho de cabeça solta, pescoço torto ou corpo partido, em nenhum quadro (decidido, item 3), garantido por teste.
- **Barato.** Regra curta, poucos quadros, quase nenhum custo de desempenho: sobra orçamento para os humanos e a guerra.

## 3. O que existe hoje no código (para saber o que muda)

| Parte | Código atual (marco-8) | O que este documento muda |
|---|---|---|
| Quem é o bicho | **Números** por espécie em cada bloco de 8×8 células (`src/world/ecology.ts`, `pop` em Float32: 0,3 cervo num bloco é possível). | Bicho é **um só** (Escolha C-1, ligada à pergunta P6 do inventário). |
| Quantos | ~60 mil unidades de terra e ~52 mil do mar sem cardume no ano 200 (16× e ~118× acima do pedido; jacaré abaixo). Medido em `docs/resumo/medicao-animais.md`. | Totais do item 8 (seção 7.1). |
| Caça entre bichos | Lotka-Volterra com saturação, refúgio 10%, caçadores se atrapalhando (`TUNE` em `ecology.ts`), por bloco, de 4 em 4 anos. | Por indivíduo: cada caçador precisa de **N presas por ano**; a presa tem **piso** abaixo do qual ninguém caça (seção 6). |
| Caça na tela | `src/pixel/herds.ts`: quando o número do bloco desce, um caçador por perto (até 26 unidades) **persegue por até 9 s** a 2,4× a velocidade, a presa foge a 1,9×; captura a < 0,9; quadro de ataque a < 1,8; depois come 7 s ao lado; sangue leve; corpo 26 s. | Perseguição curta (**até 3 s**), encostar, **balançar 2 golpes por segundo**, dano, morte. Tela e conta ficam ligadas (Escolha C-2). |
| Briga | Não existe (a presa nunca revida). | Bicho bravo revida (Escolha C-4). |
| Caça humana | `src/world/people.ts`, `hunt()`: por povoado, tira até metade da carne acima de 20% da capacidade; `src/data/people.ts`: `hunt` 0,3, `fireHunt` 1,8, `meatFeeds` 5 (1 unidade de carne = 5 pessoas por ano). Não aparece na tela. | Comida recalibrada (seção 7); como o humano caça na tela (Escolha C-3). |
| Rebanho | Vem da espécie caçada perto da aldeia por 40 anos (`tameYears`) e **depende da população selvagem do bloco** (`herdYield` × pop do bloco). | Rebanho separado do selvagem (seção 7.4). |
| Quadros | `src/pixel/beasts.ts`: 10 quadros (parado, andar 4, comer, correr 2, atacar, morto), **1 direção** espelhada, desenho por código; cabeça e corpo vêm em grades **empilhadas na hora** (`stack(body, legs)`). | Sprites das bases do usuário + variações; lista de quadros na seção 9. |
| Corpo ligado | Já há teste: `tests/pixel/beasts.test.ts` confere que todo quadro é **uma peça só** (vizinhança de 8). Nasceu do defeito antigo "quem tem neck 0 perde a cabeça ao comer" (`docs/ORDEM-FINAL.md`, item 1). | Teste mais forte, que vale para os sprites novos (seção 9.3). |

## 4. Como funciona

### 4.1 Dois níveis, como as pessoas (Proposta)

Igual às pessoas do item 8 ("todos" e "quem está na tela"):

- **Fora da tela (todos):** uma vez por ano, a conta decide quem nasce, quem morre de velho, quem é caçado e por quem. Sem animação.
- **Na tela:** os bichos à vista vivem em tempo de tela e a caça acontece **de verdade** pela regra de 4.2. O que acontece ali entra na conta
  (Escolha C-2).
- **Bicho controlado pelo jogador** (item 8, "Controlar ser"): o jogador toca na presa; o bicho chega perto e usa o mesmo "balança e bate".

### 4.2 A regra na tela, passo a passo (Decidido: simples)

1. **Ver.** O caçador com fome escolhe a presa mais perto dentro do **alcance de ver** (8 pixels de arte × o tamanho da pessoa; ver
   números). Não há emboscada, cerco nem caça em grupo.
2. **Chegar perto.** Anda/corre reto até a presa. A presa **arisca** vê o caçador quando ele chega a metade do alcance e **foge reto** para
   longe (fuga simples, seção 4.3).
3. **Encostar.** Quando os dois sprites se tocam: distância entre os centros ≤ (meia largura do caçador + meia largura da presa), com
   1 pixel de arte de folga. Os dois param.
4. **Balançar.** O caçador toca a animação de ataque (2 quadros, ~0,5 s). Cada balanço é **um golpe**.
5. **Dano.** No fim de cada golpe a presa perde `dano` de vida e **pisca** (a tinta branca por 2 quadros; sem quadro novo). Se for brava,
   pode revidar (Escolha C-4).
6. **Morrer.** Vida em zero: 1 quadro de "caindo" e o quadro "morto". O corpo fica deitado, inteiro, com a mancha leve de sangue de hoje
   (decisão do usuário de 2026-11-05) e some em 26 s, como hoje.
7. **Comer.** O caçador come ao lado do corpo por ~5 s (quadro "comer", com o corpo ligado) e segue a vida.

Sem perseguição longa: se em **3 s** de corrida o caçador não encostou, desiste e a presa escapa (na tela, a conta registra a fuga).

### 4.3 Fuga simples

- Arisca (rena, lebre, cervo, antílope, zebra, macaco, cabra): foge reto, a `velocidade de fuga` da tabela, desviando só do que não pode
  pisar (como faz hoje no impacto). Para depois de 3 s.
- Brava (alce, javali, bisão, elefante, urso, cachalote, lula-gigante): **não foge**; vira para o caçador e revida (C-4).
- Mansa (capivara, camelo, baleia): foge devagar.
- Se a presa já está encostada, não foge mais: a regra fica curta.

### 4.4 Quem caça quem (Proposta, partindo de `src/world/species.ts`)

| Caçador | Presas | Observação |
|---|---|---|
| Lobo-ártico | rena, lebre | |
| Lobo | cervo, lebre, javali | |
| Leão | zebra, antílope | |
| Onça | capivara, macaco, javali | |
| Jacaré | capivara, **peixes** | `M3-especificacao.md` diz "capivara, peixes"; o código tirou os peixes. Sem eles o jacaré não fecha a conta (seção 7.2). |
| Águia | lebre, cabra-montesa (filhote) | `M3-especificacao.md` diz "lebre, peixes"; o código diz lebre e cabra. Escolha C-6. |
| Urso | (onívoro) come planta; caça de vez em quando cervo e javali | Hoje não caça. Proposta: 1 presa a cada 4 anos. |
| Tubarão | cardume | |
| Lula | cardume | |
| Lula-gigante | cardume | |
| Cachalote | lula, lula-gigante | |
| **Humano** | todo bicho de terra que não é mítico; peixe | Ver C-3 e seção 7. |
| **Bicho bravo × humano** | urso, onça, leão, jacaré, elefante, tubarão podem ferir/matar gente | Escolha C-5. |

Herbívoros não caçam. Baleia e cardume comem plâncton (fora da regra).

## 5. Com o que se liga

- **População dos bichos** (`ecology.ts`): caça é uma das causas de morte; nascimento depende de comida e espaço. Seção 6.
- **Comida dos humanos** (`people.ts`, `data/people.ts`): seção 7. Ligação fraca de propósito.
- **Teste de 1000 anos** (`docs/teste-1000-anos.txt`): refeito com os totais novos e o critério novo (seção 8).
- **Controlar ser** (item 8): o bicho controlado caça com a mesma regra.
- **Desastres e deus** (matar, pôr, mudar): continuam; "Mudar" pode passar a valer por bicho (pergunta P6 do inventário).
- **Sprites** (item 7 corrigido): lista de quadros e regra do corpo ligado, seção 9. Tamanho na tela depende da escolha do passo 7a.
- **Guerra:** **nenhuma** ligação de regra (decidido). Só o chão: soldados com fome numa região podem caçar (C-3 vale para eles).
- **Estações** (pergunta P7 do inventário): se o inverno mexer na comida, a caça sobe no inverno. Fora daqui até P7 ser respondida.

## 6. Números dos bichos (Proposta)

### 6.1 Vida, dano e velocidade

"Golpes" = quantos balanços de um caçador de dano 1 matam o bicho. Velocidade em células finas por segundo de tela (a de hoje: 0,8 normal).

| Bicho | Vida (golpes) | Dano por golpe | Velocidade de fuga | Temperamento |
|---|---:|---:|---:|---|
| Lebre, macaco, águia | 1 | 0 / 0 / 1 | 1,8 / 1,4 / voa | arisco (águia caça) |
| Capivara, cabra-montesa | 1 | 0 | 1,0 / 1,6 | manso / arisco |
| Rena, cervo, antílope | 2 | 0 | 1,7 | arisco |
| Javali | 2 | 1 | — (revida) | bravo |
| Lobo, lobo-ártico, onça | 2 | 1 | — | caçador |
| Zebra, camelo | 3 | 0 / 0 | 1,6 / 0,9 | arisco / manso |
| Leão, jacaré | 3 | 1 | — | caçador |
| Alce, urso | 3 / 4 | 1 / 2 | — | bravo |
| Bisão | 4 | 1 | — | bravo |
| Elefante | 6 | 2 | — | bravo (nenhum bicho caça; só humano e mítico) |
| Cardume | 1 (some um peixe do grupo; ver 9.4) | 0 | 1,5 | arisco |
| Lula, tubarão | 1 / 2 | 0 / 1 | 1,6 / — | arisco / caçador |
| Lula-gigante, cachalote | 3 / 5 | 1 / 2 | — | bravo |
| Baleia | 6 | 0 | 0,6 | mansa (ninguém caça; só humano no mar, Moderna em diante) |

- Golpe a cada **0,5 s** de tela. Um leão mata uma zebra em ~1,5 s depois de encostar.
- Alcance de ver: **8 vezes a largura do caçador**. Encostar: sprites se tocando, 1 pixel de folga.
- Caçador que perde a vida numa briga morre igual (corpo inteiro, mesma regra).

### 6.2 Fome do caçador e piso da presa

Com bichos contados um a um e totais pequenos, a regra precisa de duas travas para não haver extinção:

- **Fome:** cada caçador precisa de **1 presa a cada 3 anos** (0,33 por ano; urso, 1 a cada 4). Comeu: pode ter filho. Sem comer por
  **3 anos**: morre de fome. (Na natureza um lobo come muito mais; aqui é número de jogo, escolhido para caber nos totais do item 8.)
- **Piso da presa:** ninguém (bicho ou humano) caça uma espécie numa região se ela está abaixo de **40% do total alvo daquela região**.
  É o "refúgio" de `04-ecologia.md` trocado de 10% da capacidade do bloco para 40% do alvo, porque com 60 bichos 10% são 6.
- **Nascimento:** por ano, a chance de um filhote por fêmea adulta = `crescimento` da espécie (de `species.ts`) × (1 − população da região /
  alvo da região) × comida. Abaixo do piso, a chance **dobra** (proposta para segurar os raros).
- **Morte de velho:** vida média por espécie (de 8 a 40 anos; tabela a fazer com fonte na etapa de calibração).
- **Região:** os blocos de 8×8 de hoje são pequenos demais para 60 lobos-árticos. Proposta: **região de 4×4 blocos** (a mesma do clima,
  `weather()` em `ecology.ts`) para alvo, piso e nascimento; sem exigir par (não precisa de macho e fêmea na mesma região).

## 7. Comida e números por espécie (o pedido manda recalibrar)

### 7.1 Quanto a fauna inteira rende por ano

Rendimento sustentável de cada espécie ≈ `crescimento × total ÷ 4` (o máximo de uma população logística, tirado na metade da capacidade;
seção 13). Com os totais do item 8 e o crescimento de `species.ts`:

| Espécie | Total (item 8) | Rendimento/ano (bichos) | Caçadores bichos que a comem | Sobra para humanos/ano (proposta: até 30% do rendimento) |
|---|---:|---:|---|---:|
| rena | 300 | 25 | lobo-ártico | 8 |
| lebre | 300 | 67 | lobo-ártico, lobo, águia | 20 |
| cervo | 300 | 27 | lobo, urso | 8 |
| alce | 120 | 7 | — | 2 |
| javali (usuário) | 250 | 37 | lobo, onça, urso | 11 |
| bisão | 250 | 19 | — | 6 |
| antílope | 400 | 42 | leão | 13 |
| zebra | 300 | 25 | leão | 8 |
| elefante | 100 | 3 | — | 1 |
| capivara | 200 | 30 | onça, jacaré | 9 |
| macaco | 250 | 25 | onça | 8 |
| camelo | 150 | 7 | — | 2 |
| cabra-montesa | 150 | 13 | águia | 4 |
| urso | 100 | 5 | — | 1 |
| caçadores (lobos, leão 120 do usuário, onça, jacaré, águia) | 590 | 44 | — | 0 (proposta: humano não caça caçador para comer; mata em defesa) |
| **total terra** | **3.760** | **~378** | | **~100 bichos por ano no mundo todo** |

**Caçadores bichos:** 590 caçadores × 0,33 = ~195 presas por ano, cerca de metade do rendimento das presas. Cabe, com folga, em todos os
pares **menos o jacaré**: 100 jacarés pedem 33 capivaras por ano, e a capivara rende 30 e ainda alimenta a onça. Saída: o jacaré também
come peixe (como diz `M3-especificacao.md`), ou o alvo do jacaré cai para 40 (Escolha C-6).

### 7.2 Quanto isso alimenta

Unidade do jogo: "ano de uma pessoa" (`src/data/people.ts`). Conta real para o cervo:
- um cervo de cauda branca rende em média **23,7 kg de carne** (52,19 lb; 48,5% do peso eviscerado, 115 cervos medidos em Ohio, 2017);
- carne crua de cervo: **~120 kcal por 100 g** (USDA SR Legacy, por espelho; conferir no FoodData Central);
- uma pessoa adulta ativa precisa de cerca de **2.000 a 3.000 kcal por dia** (FAO/OMS/UNU 2004); uso 2.200 → ~800 mil kcal por ano.

Logo **1 cervo ≈ 28 mil kcal ≈ 13 dias de uma pessoa ≈ 0,035 ano de uma pessoa**. Usando o peso `meat` de `species.ts` como régua
(cervo 1, bisão 3, elefante 4…), os ~100 bichos por ano que sobram para os humanos alimentam **~4 pessoas por ano no mundo todo**.

**Conclusão:** com os totais do item 8, a caça de bicho desenhado **não pode** ser fonte de comida de verdade para a humanidade. Hoje o
código tira ~0,1 unidade de carne por pessoa por ano (`hunt` 0,3 × `fireHunt` 1,8 ÷ `meatFeeds` 5): com as 47 mil pessoas do teste de 1000
anos seriam ~5.000 unidades por ano, **15 vezes** tudo o que a fauna nova rende. Sem mudança, os humanos acabam com os bichos em poucos anos.
Como resolver é a **Escolha C-7** (seção 10).

### 7.3 Pesca

O mesmo vale para o mar: 400 cardumes desenhados, e o peixe "não pode cobrir a água" (item 8). Proposta: a pesca dos humanos vem do
**bioma costeiro** (como a coleta vem da planta), e o cardume desenhado só cai quando o pescador está na tela. Fica junto da C-7.

### 7.4 Rebanho

Hoje o rebanho depende da população selvagem do bloco (`herdYield` × `blockPopulation`). Com 250 javalis no mundo, isso não funciona.
Proposta: domesticar **tira 2 bichos selvagens** da espécie (o casal que começa o rebanho) e o rebanho cresce **à parte**, como bem do
povoado, **fora dos totais do item 8**. O desenho do gado e o quanto rende ficam para a mecânica dos humanos (economia).

## 8. Teste de 1000 anos (refazer)

O de hoje passa com os números velhos (26/26 espécies, 3 sementes, N = 128). Proposta de critério novo, escrito antes de medir:

1. **Nenhuma extinção** sem deus nem desastre causado pelo jogador, em 5 sementes (`terra`, `mundo`, `42`, `pangeia`, `gaia`) e N = 256.
2. Toda espécie fica entre **50% e 150% do total do item 8** em pelo menos 90% dos anos, depois dos 40 primeiros (assentar).
3. Nenhuma janela de 100 anos em que 20% ou mais das espécies fiquem abaixo do piso (critério (a) de hoje, adaptado).
4. Com humanos: rodar também com 200 mil pessoas postas no ano 0 (o teto do item 8), para provar que a caça humana não derruba a fauna.
5. Mesma semente, mesmo resultado.
6. O critério (c) de hoje (caçador acompanha a presa com atraso) **sai**: com 60 a 150 caçadores por espécie o ciclo vira ruído. A fauna só
   precisa ficar de pé (decidido, item 1).

## 9. Sprites e quadros

### 9.1 Quadros por bicho (por direção)

| Quadro | Quantos | Para quê | Como fazer barato |
|---|---:|---|---|
| parado | 1 | base | vem da base do usuário |
| andar | 4 | chegar perto, fugir | variação nossa sobre a base |
| correr | 0 a 2 | fuga, corrida do caçador | **Proposta: 0** — usa o andar mais rápido |
| encostar | 0 | — | **é o parado**; não precisa de quadro |
| balançar / atacar | 2 | o golpe (ida e volta) | variação nossa |
| levar dano | 0 | o alvo pisca | tinta branca por código, 2 quadros de tela |
| caindo | 1 | entre vivo e morto | variação nossa |
| morto | 1 | corpo deitado | variação nossa |
| comer | 1 | caçador ao lado do corpo; herbívoro pastando | variação nossa |
| filhote | 3 | parado, andar 1, morto | variação nossa (cabeça maior, como hoje) |

**Total: 11 quadros de adulto + 3 de filhote por direção desenhada.** Com 20 bichos de terra e 6 do mar:
- 1 direção espelhada (como hoje): 26 × 14 = **364 quadros**;
- 8 direções (5 desenhadas + 3 espelhadas, como o PixelLab entrega): 26 × 14 × 5 = **1.820 quadros**. Escolha C-8 (= pergunta P18).

Herbívoro que só revida (alce, bisão, javali, elefante, urso) usa os mesmos 2 de balançar (cabeçada, chifrada, patada). Herbívoro arisco
que nunca ataca **não precisa** dos 2 de balançar: rena, lebre, cervo, antílope, zebra, capivara, macaco, camelo, cabra, cardume, baleia —
economiza 11 × 2 = 22 quadros por direção.

### 9.2 Regra do corpo ligado (Decidido; regras de desenho em proposta)

1. **Todo quadro é o bicho inteiro, num desenho só.** Proibido montar cabeça, pescoço e corpo em pedaços na hora (hoje `stack(body, legs)`
   em `beasts.ts`) e proibido girar o sprite por código (por exemplo, para o morto): cada pose é desenhada inteira.
2. **Comer:** a cabeça desce **pelo pescoço**, que continua grosso como no parado (nunca 1 pixel). Bicho de pescoço curto (lebre, javali,
   capivara) abaixa o corpo todo em vez do pescoço.
3. **Atacar:** o movimento vem do corpo todo (avança 1–2 pixels, abaixa a cabeça junto com o peito). A cabeça não se separa do tronco.
4. **Morto:** deitado de lado, cabeça encostada no chão **ligada ao pescoço**, pernas juntas ao corpo. Sem pescoço dobrado para trás.
5. **Balançar e piscar** podem ser feitos movendo o sprite inteiro e mudando a tinta, sem quadro novo: impossível quebrar o pescoço assim.
6. Limpeza de defeito pequeno da base (pé solto, buraco no pescoço) segue a regra do item 7 corrigido: antes e depois para o usuário.

### 9.3 Teste automático "corpo ligado" (Proposta)

Roda sobre **todo sprite em `assets/sprites/bichos/`** (todo bicho × toda direção × todo quadro × adulto e filhote), no `vitest`, e também
dentro de `scripts/sprites/receber.py` (que recusa a entrada e mostra o quadro com defeito na folha).

1. **Uma peça só, com vizinhança de 4** (hoje é de 8): pixels encostados só pela quina **não** contam como ligados. Um pixel solto ou uma
   cabeça presa por uma diagonal reprova.
2. **Sem ponte fina no pescoço:** o artista marca, uma vez por bicho, a **caixa da cabeça** em cada quadro (arquivo `.json` ao lado do
   sprite). O teste corta a imagem pela borda da caixa e exige **pelo menos 2 pixels** de ligação entre cabeça e corpo.
3. **Pescoço do mesmo tamanho:** a distância entre o meio da cabeça e o meio do peito varia no máximo **±2 pixels** em relação ao parado,
   em todos os quadros, inclusive comer e morto.
4. **Corpo não some:** o número de pixels do quadro fica entre **80% e 120%** do parado (o morto, deitado, também).
5. **Pé no chão:** todo quadro em pé toca a linha do pé (igual à ferramenta de hoje); o morto fica com a base na mesma linha.
6. Reprova com mensagem do tipo `cervo sudeste comer: cabeça ligada por 1 pixel (pede 2)`.

O teste 2 pede a caixa da cabeça marcada à mão (ou pela ferramenta, se a base vier com camada de cabeça). Sem ela, fica só o 1, o 3 (pelo
ponto mais alto à frente) e o 4: pegam a maioria dos defeitos, mas não todos. A folha de aprovação continua obrigatória.

### 9.4 Casos especiais

- **Águia:** caça descendo em linha reta sobre a presa (é o "chegar perto" dela); bate parada no chão.
- **Cardume:** o pedido conta 400 cardumes **desenhados**, então o cardume é um ser. Atacado, perde um peixe por golpe e some com o último
  (sem corpo morto). **Pergunta:** isso choca com "nenhum sprite junta vários personagens"? (C-9.)
- **Bicho do mar morto:** afunda devagar e some (sem corpo boiando 26 s).

## 10. Escolhas que o pedido não decidiu

### C-1. O bicho é um indivíduo? (é a pergunta P6 do inventário, vista pela caça)
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | Cada bicho é um indivíduo (posição, idade, vida, fome), contado 1×/ano fora da tela e em tempo real na tela. **Sugestão.** | Refazer `ecology.ts` (médio). ~4.600 bichos: menos de 0,1 ms por ano de conta. | "Cada ser é um só" vale de verdade; "um clique põe um" fica natural. |
| b | Números por região de 4×4 blocos, inteiros (sem fração); a tela sorteia quem morre. | Pequeno (ajustar `ecology.ts`). | Igual na tela; um bicho não tem história. |
| c | Números por bloco como hoje, só com os totais novos. | Mínimo. | Frações (0,3 cervo) e extinção por arredondamento: arriscado com totais pequenos. |
| d | Indivíduo só na tela; fora dela, números por região. | Médio (ligar os dois). | Bicho que sai da tela "vira número" e pode não voltar igual. |

### C-2. A caça na tela vale para a conta?
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | Sim: na tela a caça é de verdade (pode falhar, a presa pode escapar); fora, sorteio. **Sugestão** (igual às pessoas). | Médio. | O jogador vê o que de fato aconteceu. |
| b | Não: a conta decide quem morre e a tela só mostra (a fuga é teatro; a presa morre de qualquer jeito). | Pequeno (é o que o código faz hoje). | Mais simples; a fuga não tem sentido. |
| c | A conta decide; na tela, só morre quem a conta mandou, mas a fuga pode adiar para o ano seguinte. | Pequeno. | Meio-termo. |
| d | Sem caça na tela: quem morre só deita e some. | Mínimo; menos quadros (sem balançar). | Fauna mais parada; perde-se o "mundo vivo". |

### C-3. Como o humano caça bicho?
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | O mesmo "balança e bate", com a arma da era na mão (pau, lança, faca). | Pequeno: reaproveita a regra e o quadro de trabalhar/atacar da pessoa. | Simples; arco e espingarda não aparecem na caça. |
| b | Arma da era, pela regra da guerra (arco, tiro: o projétil voa; acertou, o bicho perde vida). | Médio: liga caça e armas da guerra. | Coerente com a guerra; caçador de espingarda de verdade. |
| c | **Sugestão:** até a Idade Média, "balança e bate" com lança/faca e o arco como na guerra; da Moderna em diante, tiro. | Médio. | Mostra a era também na caça. |
| d | Caça humana fora da tela: o caçador sai e volta com o corpo nas costas. | Pequeno (1 quadro "carregando"). | Barato; não se vê a caça. |
| e | Caça humana só na Pré-História e no bando; depois, só rebanho e lavoura (sem caçador na tela). | Mínimo. | Corta um sistema; perde-se o caçador de outras eras. |

Em todas: um tiro que acerta mata um humano (decidido para a guerra); num bicho, proposta: também mata, menos elefante (2), bisão e urso
(2). A guerra **não** usa nada daqui.

### C-4. O que é "briga de bicho"?
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | Só a presa brava que revida (alce, bisão, javali, urso, elefante, cachalote): bate de volta, pode matar o caçador. **Sugestão.** | Pequeno (usa os 2 quadros de balançar). | Lobo não ataca bisão de graça; equilíbrio mais natural. |
| b | a + dois caçadores disputando o mesmo corpo (o mais forte fica, o outro sai). | Pequeno. | Cena a mais; quase nada na conta. |
| c | a + machos da mesma espécie brigando na época de cria (cervo, alce, bisão), sem morte. | Médio (precisa de estação e de sexo do bicho). | Mais vida; depende da P7 (estações). |
| d | a + bicho bravo × bicho bravo de outra espécie no mesmo lugar (urso × lobo). | Pequeno. | Cenas raras. |
| e | Nenhuma: a presa nunca revida. | Nenhum. | Como hoje. |

### C-5. Bicho fere ou mata humano?
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | Não. | Nenhum. | Humano nunca morre de bicho. |
| b | Só em defesa: o bicho bravo caçado revida no caçador. **Sugestão.** | Pequeno. | Caçar urso é perigoso. |
| c | b + caçadores grandes (leão, onça, urso, jacaré, tubarão) às vezes atacam gente sozinha fora da aldeia. | Pequeno. | Medo na Pré-História; some com cidade e arma. |
| d | c + ataque a rebanho (lobo come gado). | Médio (liga rebanho). | Povo caça o lobo; pode ameaçar o total de lobos (piso protege). |

### C-6. Fechar a conta de quem tem pouca presa
| Opção | Como | Custo | Muda |
|---|---|---|---|
| a | Jacaré e águia voltam a comer peixe, como em `M3-especificacao.md`. **Sugestão.** | Pequeno. | Fecha a conta sem mudar os totais. |
| b | Baixar o alvo do jacaré para 40. | Nenhum. | Mexe num número [proposta] do item 8. |
| c | Subir o alvo da capivara para 350. | Nenhum. | Idem. |
| d | Jacaré quase não come (1 presa a cada 6 anos). | Nenhum. | Número de jogo; na vida real o jacaré come pouco mesmo, mas sem fonte aqui. |

### C-7. Recalibrar a comida da caça (o pedido manda; como, não decide)
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | **Carne de verdade** (1 cervo ≈ 0,035 ano de uma pessoa) e a "caça miúda" (coelho, ave, peixe de rio, inseto) entra na **coleta**, que vem do bioma. **Sugestão.** | Pequeno (`meatFeeds` sai; coleta ganha o nome). | Caça grande vira tempero; bicho não some; a fome depende do bioma, da lavoura e do rebanho. |
| b | Carne de jogo, 25× a real (1 cervo ≈ 0,9 ano de uma pessoa), com **cota**: humanos tiram no máximo 30% do rendimento (~100 bichos/ano no mundo). | Pequeno. | Caça conta para um bando, não para um país. Quem chegar tarde à cota passa fome. |
| c | A caça dá **bônus**, não comida: saúde e moral ("comeu carne"), couro, osso, chifre para o artesão. | Pequeno; bom para o sistema de sentimentos. | Caçar tem motivo sem derrubar a fauna. |
| d | a + c. | Pequeno. | Mais completo. |
| e | Cada bicho desenhado vale por muitos (1 cervo = 20 cervos de comida). | Mínimo. | Choca com "cada ser é um só" e com os totais do item 8. |

Em todas: o **piso** de 40% vale também para os humanos.

### C-8. Direções dos bichos (= P18 do inventário)
| Opção | Como | Quadros (26 bichos) | Custo | Muda |
|---|---|---:|---|---|
| a | 8 direções, como o humano (5 desenhadas + 3 espelhadas). | 1.820 | Alto: mais bases do usuário e mais variações nossas. | Igual ao humano. |
| b | 4 direções (sul, norte e lado espelhado). | ~1.090 | Médio. | Diagonais "pulam". |
| c | 2 (de lado, espelhado), como hoje. **Sugestão para bicho**, mesmo com o humano em 8: bicho é fundo. | 364 | Mínimo. | Bicho nunca anda "para a câmera". |
| d | 8 para os grandes e caçadores; 2 para os pequenos (lebre, macaco, águia, cardume). | ~1.100 | Médio. | Gasta onde aparece mais. |

### C-9. Cardume é um ser só?
(a) sim, como diz o item 8 (400 cardumes desenhados) e perde peixe por golpe · (b) sim, e morre inteiro num golpe · (c) não: cada peixe é
um ser e o cardume é só onde eles andam juntos (mais sprites na tela, mais custo).

## 11. O que pode dar errado

| Problema | Por quê | Defesa |
|---|---|---|
| **Extinção** | Totais pequenos (60 lobos-árticos, 30 lulas-gigantes): azar de alguns anos zera. | Piso de 40% por região; nascimento em dobro abaixo do piso; sem exigir par; teste de 1000 anos em 5 sementes. |
| **Humanos acabam com a fauna** | Hoje a caça humana tiraria 15× o que a fauna rende. | C-7; piso vale para humanos; teste com 200 mil pessoas. |
| **Caçador morre de fome em cadeia** | Presa abaixo do piso → ninguém caça → caçadores somem. | 3 anos de tolerância; caçador migra para a região vizinha com presa (já existe migração). |
| **Mundo vazio de perto** | 3.760 bichos em ~118 mil células de terra (N = 256, 30% de terra) = 1 bicho a cada ~31 células, ~2 por bloco. | Bichos andam em grupo (tamanho de grupo de `species.ts`); a escolha do tamanho do sprite (passo 7a) muda o quanto se vê. |
| **Matança na tela em velocidade alta** | A 1× passa 1 ano por segundo (`src/core/time.ts`): um leão caçaria a cada ~3 s. | Na tela, no máximo **1 caça por caçador a cada 20 s** e 3 caças ao mesmo tempo; o resto da conta do ano é resolvido fora da animação (o bicho só "sai"). A 20× e no Máx, sem animação de caça. |
| **Bicho preso** | Presa encurralada na beira da água ou do pedaço; caçador que não alcança. | Desiste em 3 s; fuga desvia do que não pode pisar; bicho preso há 10 s é teleportado para a célula livre mais perto (já há o desvio de hoje). |
| **Caçador e presa travados encostados** | Os dois param e ninguém bate (estado perdido). | Golpe tem tempo fixo; se passou 4 s encostados sem dano, a briga acaba. |
| **Pescoço quebrado** | Pose de comer/morto mal desenhada; cabeça montada na hora; giro do sprite. | Regra 9.2 e teste 9.3 em todo quadro; ferramenta recusa; folha para o usuário. |
| **Desempenho** | Procura de presa por todos com todos. | Só na tela; procura só no pedaço e nos vizinhos; com ~20 bichos por pedaço é desprezível. A conta de 1×/ano com ~4.600 bichos custa menos que a de hoje (que tem ~112 mil unidades em Float32 por bloco). |
| **Conta e tela discordam** | A tela mata um bicho que a conta não matou (ou o contrário). | C-2 escolhe quem manda; teste que roda a tela 60 s e compara o total. |

## 12. O que isto contradiz

### Nos documentos
| Onde | O que diz | O que este documento propõe |
|---|---|---|
| `docs/04-ecologia.md` (mecanismos 3 e 6) | Lotka-Volterra com saturação; refúgio de "fração pequena" da população. | O espírito fica (caçador depende da presa, refúgio), mas por indivíduo, com fome em presas por ano e piso de 40% do alvo. |
| `docs/M3-especificacao.md` | A ecologia guarda **números por bloco de 8×8**; "de perto a maquete transforma esses números em indivíduos; quem manda são os números". Tabela: jacaré e águia comem peixe. | Bicho é um só (C-1); região de 4×4 blocos; peixe para jacaré e águia (C-6) volta ao que a tabela dizia e o código tirou. |
| `docs/decisoes.md`, 2026-11-09 (Caça, `TUNE`; critérios de 1000 anos; E5 teto de 18 por espécie e pedaço; E6 "Mudar" vale para a espécie) | Parâmetros escolhidos em varredura; critério (c) caçador acompanha a presa; teto de 18. | `TUNE` sai; critério (c) sai; o teto de 18 deixa de importar (há bem menos bichos); "Mudar" depende da P6. |
| `docs/M4-especificacao.md`, item 4 | "Caça tira da população da ecologia"; domesticação faz da espécie caçada o rebanho do povo. | Caça humana com cota e piso (C-7); rebanho separado do selvagem (7.4). |
| `docs/calibrar.md` (Povos) | Faixas de `hunt`, `fireHunt`, `meatFeeds` (2–10), `fish`. | `meatFeeds` real seria ~0,035 por cervo, fora da faixa; a faixa cai ou o número sai (C-7). |
| `docs/M3-estilo.md` e `beasts.ts` | Bicho de terra sem contorno; 1 direção espelhada. | Já em revisão pelo item 7 corrigido (contradições nº 50 e 52 do inventário); a caça não decide isso. |
| `docs/ORDEM-FINAL.md`, item 1 (encerrada) | "O corpo fica sempre ligado"; teste de uma peça só. | **Sem contradição:** a decisão nova confirma; o teste fica mais forte (vizinhança de 4, pescoço). |
| Pedido, item 7: "nenhum sprite junta vários personagens" × item 8: "400 cardumes desenhados" | Um cardume são vários peixes num sprite. | Pergunta C-9. |

### No código
| Arquivo | O que faz hoje | O que muda |
|---|---|---|
| `src/world/ecology.ts` | `pop` em Float32 por espécie e bloco; `TUNE`; refúgio 10%; caça por bloco a cada 4 anos; `AREA` e `density` dão 16× a mais na terra. | Indivíduos (C-1); fome em presas por ano; piso; região de 4×4 blocos; totais do item 8. |
| `src/world/species.ts` | `density` por 16 células; jacaré só capivara; águia lebre e cabra; urso não caça. | Alvo total por espécie no lugar da densidade; presas da seção 4.4; vida, dano e velocidade (6.1). |
| `src/world/people.ts`, `hunt()` | Tira até 50% da carne acima de 20% da capacidade do bloco; sem cota mundial; domestica pela espécie mais caçada; rebanho lê a população selvagem. | Cota e piso; comida pela C-7; rebanho à parte. |
| `src/data/people.ts` | `meatFeeds` 5, `hunt` 0,3, `fireHunt` 1,8, `fish` 0,3, `herdYield` 30. | Recalibrar pela C-7 (o comentário "os bichos da ecologia contam em unidades grandes" deixa de valer). |
| `src/pixel/herds.ts` | Perseguição até 9 s a 2,4× contra fuga a 1,9×; captura a 0,9; ataque a 1,8; presa nunca revida; `MAX_LAND` 18; `shownCount` lê frações. | Perseguição de até 3 s; encostar pelos sprites; golpes de 0,5 s; dano e piscar; revide; limite de caças por tela. |
| `src/pixel/beasts.ts`, `beasts-art.ts` | 10 quadros por código, cabeça e corpo empilhados na hora (`stack`), sem "caindo" e sem "dano". | Sprites das bases do usuário + variações (11 + 3 quadros); nada montado na hora. |
| `tests/pixel/beasts.test.ts` | Uma peça só com vizinhança de 8. | Teste 9.3 (vizinhança de 4, pescoço, tamanho, pé). |
| `scripts/sprites/receber.py` | Recebe e alinha sprites; não confere corpo ligado. | Ganha a conferência 9.3 e mostra o defeito na folha. |
| `docs/teste-1000-anos.txt` (e o script que o gerou, fora do repositório) | N = 128, 3 sementes, critério "nenhuma extinção". | Critério da seção 8. |

## 13. Fontes

- Rendimento de carne do cervo de cauda branca: Ohio Department of Natural Resources, Division of Wildlife, "Venison Yield" (115 cervos,
  temporada de 2017: média de 107,56 lb eviscerado e 52,19 lb de carne, 48,52%).
  https://dam.assets.ohio.gov/image/upload/ohiodnr.gov/documents/wildlife/wild-ohio-harvest-community/Venison%20Yield.pdf
  Confirmação da ordem (~48% do peso eviscerado): University of Wyoming Extension, B-589R. https://www.wyoextension.org/agpubs/pubs/B-589R.pdf
- Energia da carne de cervo crua (~120 kcal/100 g): USDA FoodData Central, SR Legacy "Game meat, deer, raw" (FDC 175301), lido por espelho
  (https://tools.myfooddata.com/print/175301-173855/100g-100g); **conferir no FDC** (https://fdc.nal.usda.gov).
- Necessidade de energia de um adulto: FAO/WHO/UNU, *Human energy requirements*, FAO Food and Nutrition Technical Report Series 1, Roma, 2004.
  O valor de 2.200 kcal/dia é **escolha minha** dentro da faixa do relatório, não um número dele.
- Rendimento máximo de uma população logística = r·K/4 (na metade da capacidade): resultado clássico do modelo logístico (Schaefer, 1954,
  *Bulletin of the Inter-American Tropical Tuna Commission* 1(2)). Aqui uso o total do item 8 no lugar de K: é aproximação de jogo.
- Os números de vida, dano, fome do caçador (1 presa a cada 3 anos) e piso (40%) são **de jogo**, sem fonte, escolhidos para caber nos totais.
