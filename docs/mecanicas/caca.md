# Mecânica: Caça e briga de bicho

**Situação:** proposta do mecanicista, **2ª versão** (2026-12-31, etapa (c) da fatia), depois do parecer do crítico
(`docs/resumo/parecer-critico-caca.md`) e das respostas do usuário sobre bichos e criação. **Aguardando aprovação do usuário.** Nada aqui
vira código antes da aprovação. Resumo para aprovar: `docs/resumo/caca.md`. **Como cada item obrigatório do parecer foi resolvido:** seção 14.

**Base (lei):** decisões do usuário de 2026-12-31 (`docs/decisoes.md`, "Caça e guerra"):
1. O centro do jogo são os humanos e a guerra; os bichos existem para compor a fauna e o equilíbrio.
2. **Caça e briga de bicho, simples:** chega perto, encosta, uma animação curta de balançar, o alvo sofre dano e morre. Nada de caçada elaborada.
3. **Nenhum bicho de pescoço quebrado:** o corpo fica ligado em todo quadro, inclusive ao comer, atacar e morrer.

E do pedido (`docs/pedido-2026-12-31.md`): item 8 ANIMAIS (bem menos bicho que hoje, na terra e no mar; 1000 anos sem extinção em massa;
recalibrar a comida que os humanos tiram da caça; peixe não cobre a água); item 7 corrigido (cada ser é um só).

**Respostas do usuário** (`docs/decisoes.md`, "Respostas do usuário: guerra fria, tempo de perto, doutrinas, bichos e tamanho"):
4. **O povo cria animais (ovelha, boi) para comida.**
5. **Os totais do item 8 deixam de ser fixos, inclusive javali e leão**: aumentar os selvagens até a fauna ficar balanceada, refazendo a conta
   com as correções do crítico (urso, filhotes, carne real). [proposta] subir principalmente as presas; caçadores sobem pouco. [proposta]
   rebanho contado à parte, cresce com o povo, pode ser roubado na guerra, morre em fome ou seca. Limites: 1000 anos sem extinção em massa,
   peixe sem cobrir a água, metas de desempenho, bem menos bicho que hoje. Explicar de onde vêm ovelha e boi e pô-los na lista de bases.
6. **Tempo de perto longo e detalhado**, substituindo o "1 mês por segundo"; [proposta] 1 dia por segundo em 1×; [proposta] em 5× ou mais,
   a velocidade escolhida (a regra inteira está em `docs/mecanicas/guerra.md` 4.8.0; aqui vale para a caça: 4.5).
   **Mudado em 2027-01-01 (tempo novo):** só 1×, 2× e 4× (saiu o 5×); bem perto 1 dia em 2 min, 1 min ou 30 s; aldeia 1, 2 ou 4 dias/s; a
   velocidade acelera tudo junto, **também as animações**. A seção 4.5 fica marcada para refazer com as perguntas do bloco 3.
7. **Método de sprites em vigor** (usuário, 2026-12-31): bases novas no PixelLab; variações e poses no Gemini com a folha do aprovado
   anexada; o artista só limpa, pinta e monta. Padrão de animação já aprovado no lanceiro: parado, passo A, passo B, ataque, golpeado, morto.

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
  200 mil pessoas. A conta da seção 7 mostra por quê: mesmo com ~7.900 bichos de terra no mundo todo (o dobro do item 8), a fauna não
  alimenta a humanidade. A comida de verdade vem da lavoura e do **rebanho** (ovelha e boi, 7.4).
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
4. **Balançar.** O caçador toca a animação de ataque. [proposta] **Mesmo tempo do ataque do lanceiro aprovado**, para todo ser do jogo ter o
   mesmo ritmo: preparação (quadro parado) ~450 ms + golpe ~250 ms = **0,7 s por golpe**; o dano sai **no quadro do golpe**. (Na 1ª versão
   eram 2 quadros de ~0,5 s.) Cada balanço é **um golpe**.
5. **Dano.** No quadro do golpe a presa perde `dano` de vida. Se ainda vive, **pisca** (tinta branca por 2 quadros de tela; sem quadro
   novo). Se for brava, pode revidar (Escolha C-4). Diferente da guerra: **bicho tem vida em golpes** (decidido: "o alvo sofre dano e
   morre"); entre humanos, um acerto mata (guerra).
6. **Morrer.** Vida em zero: quadro **golpeado** ([proposta] ~220 ms, como o do lanceiro; substitui o "caindo" da 1ª versão) e o quadro
   **morto**. O corpo fica deitado, inteiro (corpo ligado; decidido). [proposta] Sangue pela mesma regra dos soldados: **mancha pequena e
   escura no chão, feita pelo jogo**, nunca dentro do sprite, que some com o tempo e **pode ser desligada** (confirma e amplia a "mancha
   leve" de 2026-11-05). O corpo some em **26 s de tela**, como hoje; a direção do corpo vem da direção em que o bicho estava.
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
| Lobo | cervo, lebre, javali, **alce** | alce acrescentado (item 12 do parecer) |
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

### 4.5 O tempo da caça (item 14 do parecer; regra geral em `guerra.md` 4.8.0)
> **A REFAZER NO BLOCO 3 (tempo novo, 2027-01-01).** Três coisas abaixo caíram: (1) não há mais 5×: a regra "em 5× ou mais, sem animação,
> o corpo aparece" precisa de outro gatilho; (2) "os tempos de animação são de tela, não aceleram" contraria a decisão "a velocidade acelera
> tudo junto": o golpe de 0,7 s em 1× é 0,35 s em 2× e 0,175 s em 4×; (3) na aldeia em 1× (1 dia/s) uma caça de "3 a 10 dias de mundo" é o
> que dava 3 a 10 s de tela; bem perto (1 dia em 2 min) a mesma caça levaria 6 a 20 min de tela. Qual distância anima a caça vira pergunta
> do bloco 3 (os erros dos blocos 2–6 voltam com as perguntas de cada bloco). O texto abaixo fica como registro.
- **De perto em 1×** ([proposta] 1 dia por segundo): a caça acontece inteira na tela (ver → chegar → encostar → golpes → morrer → comer);
  uma caça leva ~3 a 10 s de tela, ou seja, ~3 a 10 dias de mundo. Os tempos de animação são **de tela**, não do mundo: não aceleram com o relógio.
- **De perto em 2×** ([proposta] 2 dias por segundo): igual, com a animação no mesmo ritmo de tela.
- **De perto em 5× ou mais** ([proposta] do usuário: vale a velocidade escolhida): não há perseguição nem golpe na tela. **Mas o bicho não
  some:** no lugar onde a conta matou, aparece o **corpo** (quadro morto) e a mancha, pelos mesmos 26 s de tela. (A 1ª versão deixava o
  bicho "sair", que é coisa que some: corrigido.)
- **De longe:** só a conta de 1 vez por ano (4.1). Nada desenhado.
- **Limite na tela** (fica da 1ª versão, agora em dias): no máximo 1 caça por caçador a cada 20 s de tela e 3 caças ao mesmo tempo; o
  resto da conta do ano vira corpo pela regra de 5×.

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

- Golpe a cada **0,7 s** de tela ([proposta], o ritmo do lanceiro; era 0,5 s). Um leão mata uma zebra (3 golpes) em ~2,1 s depois de encostar.
- Alcance de ver: **8 vezes a largura do caçador**. Encostar: sprites se tocando, 1 pixel de folga.
- Caçador que perde a vida numa briga morre igual (corpo inteiro, mesma regra).

### 6.2 Fome do caçador e piso da presa

Com bichos contados um a um e totais pequenos, a regra precisa de duas travas para não haver extinção:

- **Fome:** cada caçador precisa de **1 presa a cada 3 anos** (0,33 por ano; urso, 1 a cada 4). Comeu: pode ter filho. Sem comer por
  **3 anos**: morre de fome. (Na natureza um lobo come muito mais; aqui é número de jogo. Quanto isso se afasta da natureza e o que fazer:
  Escolha C-12.)
- **Piso da presa:** ninguém (bicho ou humano) caça uma espécie numa região se ela está abaixo de **40% do total alvo daquela região**.
  É o "refúgio" de `04-ecologia.md` trocado de 10% da capacidade do bloco para 40% do alvo, porque com 60 bichos 10% são 6.
- **Total mostrado e capacidade** (corrige o item 4 do parecer: a 1ª versão usava o mesmo número como capacidade e como população
  esperada, e o mundo mostraria só 50–67% dele): o **total da tabela 7.1 é o que o mundo mostra** (a população de equilíbrio). A
  **capacidade** da região, usada no nascimento, é o **dobro** do total (proposta). Assim, no total mostrado, a espécie renova por ano
  `crescimento × total ÷ 2` (o máximo de uma população logística, que fica na metade da capacidade; seção 13).
- **Nascimento** (corrige o item 3: a 1ª versão dava a cada fêmea a chance igual ao crescimento, o que corta o rendimento à metade, porque
  só metade são fêmeas): por ano, cada **fêmea adulta** tem chance de filhote = `2 × crescimento` da espécie (de `species.ts`) × (1 −
  população da região ÷ capacidade da região) × comida. Assim a população inteira cresce à taxa `crescimento`, como na conta. Abaixo do piso,
  a chance **dobra** (proposta para segurar os raros). Espécie com `2 × crescimento` acima de 1 (lebre: 1,8) tem **ninhada**: o número de
  filhotes é sorteado com essa média.
- **Morte de velho:** vida média por espécie (de 8 a 40 anos; tabela a fazer com fonte na etapa de calibração).
- **Região:** os blocos de 8×8 de hoje são pequenos demais para 60 lobos-árticos. Proposta: **região de 4×4 blocos** (a mesma do clima,
  `weather()` em `ecology.ts`) para alvo, piso e nascimento; sem exigir par (não precisa de macho e fêmea na mesma região).

## 7. Comida e números por espécie (o pedido manda recalibrar; **refeita** na 2ª versão)

### 7.1 A conta da 1ª versão, corrigida (itens 1, 2 e 3 do parecer)
A 1ª versão dizia "rende ~378, os caçadores comem ~195, sobram ~100 para os humanos" e "cabe com folga". Estava errado em três pontos:
os ~378 incluíam 44 dos próprios caçadores (presas sozinhas rendiam ~332); os ~100 eram um teto de 30% escolhido à mão, e 378 − 195 = 183;
e o **urso** ficou fora (100 ursos × 1/4 = 25 presas/ano): os caçadores comem **~221**, não 195. Com o nascimento da 1ª versão (chance por
fêmea = crescimento), o rendimento real cairia à metade (~166) e **os caçadores derrubariam as presas**. "Cabe com folga" era falso.

Com as duas correções de 6.2 (total mostrado = metade da capacidade; nascimento por fêmea = 2 × crescimento), os totais do item 8
rendem **~658 presas por ano** e os caçadores comem **~222 (34%)**. Fecha no geral, mas **não por espécie**: a capivara fica com 70% do
rendimento comido (onça + jacaré), o javali 52% e a lebre 45% — perto demais do limite para totais tão pequenos, em que alguns anos de azar
zeram uma região. É o que o usuário pediu para consertar subindo os selvagens.

### 7.2 Totais novos (proposta; decidido só que deixam de ser fixos e que sobem até equilibrar)
Regra usada (proposta): **caçadores bichos + humanos juntos tiram no máximo 60% da renovação de cada espécie**; os caçadores bichos, no
máximo ~25%. [proposta do orientador] sobem principalmente as presas; os caçadores sobem pouco. O jacaré e a águia comem metade peixe
(C-6 (a), sugestão). O lobo passa a caçar também o alce (item 12 do parecer: lobo caça alce e bisão na natureza; o bisão fica de fora para
não pesar).

| Espécie | Item 8 | **Novo** | Renovação/ano no total novo | Caçadores bichos comem | Parte comida | Sobra para humanos (até 60%) |
|---|---:|---:|---:|---|---:|---:|
| rena | 300 | **700** | 119 | lobo-ártico | 6% | 64 |
| lebre | 300 | **600** | 270 | lobo-ártico, lobo, águia | 20% | 109 |
| cervo | 300 | **800** | 144 | lobo, urso | 18% | 61 |
| alce | 120 | **250** | 30 | lobo | 9% | 15 |
| javali | 250 | **600** | 180 | lobo, onça, urso | 23% | 66 |
| bisão | 250 | **500** | 75 | — | 0% | 45 |
| antílope | 400 | **900** | 189 | leão | 14% | 87 |
| zebra | 300 | **700** | 119 | leão | 14% | 55 |
| elefante | 100 | **150** | 9 | — | 0% | 5 |
| capivara | 200 | **700** | 210 | onça, jacaré | 14% | 97 |
| macaco | 250 | **600** | 120 | onça | 6% | 65 |
| camelo | 150 | **250** | 25 | — | 0% | 15 |
| cabra-montesa | 150 | **400** | 68 | águia | 4% | 38 |
| **presas de terra** | 3.170 | **7.150** | **~1.558** | | **14% (~213)** | **~722** |
| lobo-ártico / lobo / urso | 60 / 150 / 100 | **70 / 170 / 110** | | | | |
| leão / onça / jacaré / águia | 120 / 80 / 100 / 80 | **130 / 90 / 100 / 90** | | | | |
| **terra, total** | **3.760** | **~7.900** | | | | |
| cardume | 400 | **600** | 300 | tubarão, lula, lula-gigante | 40% | (pesca vem do bioma, 7.5) |
| lula / lula-gigante | 150 / 30 | **200 / 40** | 60 / 5 | cachalote | 31% | — |
| baleia / cachalote / tubarão | 80 / 60 / 120 | **100 / 60 / 120** | | | | |
| **mar, total** | **840** | **~1.120** | | | | |

- **Ainda bem menos bicho que hoje:** ~7.900 na terra contra ~60 mil no código de hoje (13%); ~1.120 no mar contra ~52 mil (sem contar os
  cardumes de hoje). **Peixe sem cobrir a água:** 600 cardumes no mundo todo (o pedido pedia 400; a lula a mais precisa de comida).
- **Mundo menos vazio de perto:** com ~7.900 bichos em ~118 mil células de terra, 1 bicho a cada ~15 células (era ~31).
- **Desempenho:** a conta de 1 vez por ano com ~9 mil bichos custa menos que a de hoje (~112 mil unidades em Float32 por bloco). Não medido.
- **O jacaré**, que na 1ª versão não fechava, agora fecha mesmo sem peixe (700 capivaras); o peixe fica como sugestão por ser mais fiel a
  `M3-especificacao.md`.

### 7.3 Quanto isso alimenta (corrige o item 5: carne real, não a régua `meat`)
Conta real para o cervo (fontes na seção 13): um cervo de cauda branca rende em média **23,7 kg de carne**; ~120 kcal por 100 g; uma
pessoa adulta precisa de ~2.200 kcal por dia (escolha minha na faixa da FAO) → **1 cervo ≈ 13 dias de uma pessoa ≈ 0,035 ano**.
A 1ª versão usava o peso `meat` de `species.ts` (elefante = 4 cervos) para os bichos grandes; o crítico lembra que na vida real o elefante
rende 40 a 60 vezes o cervo. **Não tenho aqui fonte aberta com a carne de cada espécie**, então faço a conta em "cervos" e dou o teto:
- Os ~722 bichos por ano que sobram para os humanos, **se todos fossem do tamanho do cervo**, alimentam **~25 pessoas por ano no mundo**.
- Mesmo que cada bicho valesse, em média, 3 cervos de carne (há muita lebre e muito bisão), seriam **~75 pessoas** — de um teto de 200 mil.
- (Com os totais da 1ª versão e carne real, o crítico chegou a ~9–10 pessoas por ano.)
**A conclusão fica de pé:** a caça não alimenta a humanidade; vira tempero, couro e começo de história (bando, Pré-História). Hoje o código
tira até ~**9 vezes** o que a fauna da 1ª versão rende (a 1ª versão dizia 15: exagero, item 6), e o refúgio de 20% do código evita a
extinção; com os totais novos e carne real, a caça do código ainda passaria do rendimento. Como resolver é a **Escolha C-7**.
A tabela de carne por espécie (kg) entra na calibração, **com fonte**.

### 7.4 Rebanho: ovelha e boi (decidido que existem; números em proposta)
**De onde vêm, na realidade** (fontes na seção 13):
- **Ovelha:** descende do **muflão asiático**; o manejo mais antigo conhecido é de meados do 9º milênio antes de Cristo, no norte do
  Crescente Fértil; um estudo de 2024 aponta a Anatólia Central como provável lugar da domesticação, sem descartar mais de um lugar; a
  aldeia de Aşıklı Höyük (Türkiye) tem o pastoreio mais antigo e indica captura de muflões ali; ovelha e gente andam juntas há mais de
  11 mil anos (estudo de DNA antigo de 2025).
- **Boi:** o boi comum (taurino) descende de um pequeno rebanho de **auroques** (boi selvagem, hoje extinto) domesticado no Oriente Próximo
  há cerca de **10.500 anos**; o DNA antigo sugere uns 80 fundadores (Bollongino et al., 2012), número que outros autores discutem (o
  quadro real é mais complexo que um lugar só).
- **Nenhum dos dois ancestrais está na lista de bichos** (item 8). Como o jogo resolve isso é a **Escolha C-11**.

**Como funciona no jogo** ([proposta] do orientador, com números meus em proposta):
- Rebanho **contado à parte**, fora dos totais de 7.2: é **bem do povoado** (como o estoque de comida), não fauna.
- **Cresce com o povo:** teto proposto de **1 cabeça para cada 4 pessoas**, limitado pelo pasto da região (campo e estepe; floresta não).
  Cresce ~20% por ano até o teto (proposta de jogo, sem fonte).
- **Comida:** cada cabeça rende por ano (leite, lã, carne de quem é abatido) **60 rações** [proposta, 2026-12-31: unidade única **por
  cabeça**, igual em `pessoas.md` 3; um pastor cuida de até 10 cabeças]; número de jogo, a calibrar **com fonte** na mecânica da economia. O rebanho é a carne e o leite de verdade; a caça, não.
- **Roubado na guerra** (proposta do orientador): a unidade que toma uma aldeia leva até metade do rebanho (liga com a razia, `guerra.md` 7.14).
- **Morre em fome e seca:** seca ou inverno sem pasto matam até 30% por ano; fome no povo faz abater mais (o rebanho cai e a comida sobe naquele ano).
- **Lobo e rebanho:** se o usuário escolher C-5 (d), o lobo ataca rebanho e o povo caça o lobo (o piso protege os lobos).
- **Quantos na tela:** cada cabeça é um ser (decidido: cada ser é um só). No teto de 200 mil pessoas seriam até **50 mil cabeças**,
  mais que toda a fauna selvagem. **Conflito a decidir** (lista de contradições, seção 12): o rebanho conta para "bem menos bicho que hoje"?
  Custo: se cada cabeça for guardada como as pessoas do nível 1 (~46 bytes), 50 mil = ~2,3 MB; a conta anual não foi medida.
- **Na fatia** (Idade Média): as duas aldeias já começam com rebanho; a origem (C-11) só importa para mundos que começam na Pré-História.

### 7.5 Pesca
O mesmo vale para o mar: o peixe "não pode cobrir a água" (item 8). Proposta: a pesca dos humanos vem do **bioma costeiro** (como a coleta
vem da planta), e o cardume desenhado só cai quando o pescador está na tela. Fica junto da C-7.

## 8. Teste de 1000 anos (refazer)

O de hoje passa com os números velhos (26/26 espécies, 3 sementes, N = 128). Proposta de critério novo, escrito antes de medir:

1. **Nenhuma extinção** sem deus nem desastre causado pelo jogador, em 5 sementes (`terra`, `mundo`, `42`, `pangeia`, `gaia`) e N = 256.
2. Toda espécie fica entre **50% e 150% do total mostrado** (tabela 7.2) em pelo menos 90% dos anos, depois dos 40 primeiros (assentar).
   Com o total mostrado = metade da capacidade (6.2), o critério passa a poder ser atingido (item 4 do parecer).
3. Nenhuma janela de 100 anos em que 20% ou mais das espécies fiquem abaixo do piso (critério (a) de hoje, adaptado).
4. Com humanos: rodar também com 200 mil pessoas postas no ano 0 (o teto do item 8), com rebanho, para provar que a caça humana não
   derruba a fauna e que o rebanho fica no teto de 7.4.
5. Mesma semente, mesmo resultado.
6. O critério (c) de hoje (caçador acompanha a presa com atraso) **sai**: com 70 a 170 caçadores por espécie o ciclo vira ruído. A fauna só
   precisa ficar de pé (decidido, item 1).

## 9. Sprites e quadros

### 9.1 Quadros por bicho (por direção; **refeita** pelo padrão aprovado do lanceiro)
A 1ª versão tratava andar, comer, cair, morto e filhote como "variação nossa": isso ia contra a correção do item 7, que libera só roupa,
cor, arma e era (item 8 do parecer). **Quem faz as poses é a Escolha C-10.** A lista de quadros agora segue o que o usuário já aprovou no
lanceiro (parado, passo A, passo B, ataque, golpeado, morto):

| Quadro | Para quê | Observação |
|---|---|---|
| parado | base; também o quadro "entre passos" do andar e a preparação do golpe | vem da base do usuário (o cervo já aprovado, 8 direções) |
| passo A | andar, correr (o andar mais rápido), fugir | ciclo A, parado, B, parado, como o lanceiro |
| passo B | idem | a ferramenta tira o B do A por código onde der (a receita do lanceiro: bom no sul, norte e leste) |
| golpe | o ataque (cabeçada, chifrada, mordida, patada) | **só quem ataca**: caçadores e bravos (lobos, urso, leão, onça, jacaré, águia, javali, alce, bisão, elefante, tubarão, lula, cachalote, lula-gigante: 15) |
| golpeado | a queda, entre vivo e morto | substitui o "caindo" da 1ª versão |
| morto | corpo deitado | corpo ligado (9.2) |
| comer | caçador ao lado do corpo; herbívoro pastando | corpo ligado, pescoço grosso |
| filhote | — | Escolha C-10 (f) |

**Conta (corrige o item 16: a 1ª versão dizia 11 quadros de adulto, eram 10):** 7 quadros por direção (parado + 6 novos) para quem
ataca, 6 para quem não ataca. **8 direções para todos** (o cervo aprovado veio em 8 e o PixelLab e a folha 3×3 do Gemini entregam 8).
Com os 26 bichos de hoje + ovelha e boi (28): 15 que atacam × 7 × 8 + 13 que não atacam × 6 × 8 = 840 + 624 = **1.464 imagens**, das
quais ~1.300 novas (o parado já vem na base). Sem filhote.

**Bases que o usuário precisa gerar** (lista a pedir; prioridade pela camada):
- **Fatia (P1):** nenhuma nova além do **cervo** (já aprovado); as poses do cervo (C-10). Se a fatia tiver rebanho: **ovelha** e **boi**.
- **Próximas camadas:** **ovelha** e **boi** (se não entrarem na fatia); se C-11 for (a) ou (e), **muflão** e **auroque**; os outros 25
  bichos da lista (rena, lobo-ártico, lebre, alce, javali, lobo, urso, bisão, antílope, zebra, elefante, leão, capivara, macaco, onça,
  jacaré, camelo, cabra-montesa, águia, cardume (C-9), baleia, cachalote, tubarão, lula, lula-gigante). **Cavalo** e **camelo** também
  servem à guerra (`guerra.md` 12.2).

### 9.2 Regra do corpo ligado (Decidido; regras de desenho em proposta)

1. **Todo quadro é o bicho inteiro, num desenho só.** Proibido montar cabeça, pescoço e corpo em pedaços na hora (hoje `stack(body, legs)`
   em `beasts.ts`) e proibido girar o sprite por código (por exemplo, para o morto): cada pose é desenhada inteira.
2. **Comer:** a cabeça desce **pelo pescoço**, que continua grosso como no parado (nunca 1 pixel). Bicho de pescoço curto (lebre, javali,
   capivara) abaixa o corpo todo em vez do pescoço.
3. **Atacar:** o movimento vem do corpo todo (avança 1–2 pixels, abaixa a cabeça junto com o peito). A cabeça não se separa do tronco.
4. **Morto:** deitado de lado, cabeça encostada no chão **ligada ao pescoço**, pernas juntas ao corpo. Sem pescoço dobrado para trás.
5. **Piscar** (dano sem morte) é mudança de tinta, sem quadro novo: impossível quebrar o pescoço assim.
6. Limpeza de defeito pequeno da base (pé solto, buraco no pescoço, pixel solto) segue a regra do item 7 corrigido: antes e depois para o usuário.
7. **Partes soltas de propósito** (como o capacete, o escudo e a lança quebrada do lanceiro morto, decidido): valem para objetos, nunca
   para o corpo. Bicho não tem objeto; se um dia tiver (sela, carga), entra na máscara de objetos do teste (9.3).

### 9.3 Teste automático "corpo ligado" (Proposta; **refeita** com a medição das bases aprovadas, itens 19 e 20)

**Medição feita neste documento (2026-12-31)**, com um programa de leitura sobre os quadros aprovados em `assets/sprites/` (não mexe em
nada; conta as peças de cada quadro):

| Conjunto aprovado | Vizinhança de 8 (encostar pela quina conta) | Vizinhança de 4 (só lado com lado) |
|---|---|---|
| Cervo base, 8 direções | **8 de 8 passam** | **reprova 5 de 8** (leste e oeste com 2 pixels soltos pela quina; sudeste, sudoeste e noroeste com 1) |
| Homem, mulher, espadachim, arqueiro, comandante (parados) | passam todos | passam todos |
| Lanceiro: parado, passo A, passo B, ataque | passam todos | passam todos |
| Lanceiro golpeado | passam todos | **reprova 2 de 8** (norte: um pedaço de 27 pixels ligado só pela quina; oeste: 2 pixels) |
| Lanceiro morto | 3 a 5 peças em todas | 4 a 6 peças — são as **partes soltas de propósito** (decidido) |
| Limiar de transparência | o resultado é o mesmo contando todo pixel com transparência acima de 0 ou só os com 50% ou mais | idem |

**Conclusão:** a vizinhança de 4 da 1ª versão **reprovaria bases já aprovadas** pelo usuário (o parecer tinha razão). O teste fica assim:

1. **Uma peça só, com vizinhança de 8** (como o teste de hoje, `tests/pixel/beasts.test.ts`), contando os pixels com **transparência de
   50% ou mais** (proposta; hoje não faz diferença nas bases). Pixel ligado **só pela quina** vira **aviso** na folha (não reprova), para o
   artista olhar junto da limpeza (os pixels cinza do cervo já estão na lista de limpezas). **Sempre rodar primeiro nas bases aprovadas**: se
   uma base aprovada reprovar, o teste está errado, não a base.
2. **Máscara de objetos soltos:** para quadros com parte solta de propósito (o morto do lanceiro), um arquivo `.json` ao lado marca as
   peças que são objeto; o corpo (a maior peça) continua tendo de ser uma só.
3. **Cabeça marcada, obrigatória para bicho** (item 20: o ponto mais alto à frente falha no quadro de comer, e a distância não pega
   pescoço dobrado): o artista marca **uma caixa da cabeça** em cada quadro de cada direção (arquivo `.json` ao lado). O teste exige
   (a) **pelo menos 2 pixels** de ligação entre a caixa e o resto, (b) a distância do meio da cabeça ao meio do peito com no máximo **±2 px**
   de diferença do parado, e (c) a **direção** cabeça → peito com no máximo **45°** de diferença do parado, menos no comer (cabeça para
   baixo) e no morto (deitado), que têm a direção própria marcada uma vez.
4. **Corpo não some:** pixels do quadro entre **80% e 120%** do parado (o morto, deitado, também).
5. **Pé no chão** (item 21, média): em todo quadro em pé, **cada pata** fica a no máximo **1 px** da linha do chão (não basta "tocar a
   linha": a 1ª versão deixava passar as patas de trás do cervo 4 px acima); o morto fica com a base na mesma linha.
6. **Vistas de frente e de costas** (sul e norte): a cabeça tapa o pescoço; o teste 3 usa só a ligação (a), sem distância nem direção,
   para não dar falso alarme.
7. **O que o teste não pega:** se a pose "parece" quebrada (ângulo estranho que passa nos números). **Só a folha de aprovação pega isso**;
   ela continua obrigatória.
8. Reprova com mensagem do tipo `cervo sudeste comer: cabeça ligada por 1 pixel (pede 2)`.

Roda sobre **todo sprite em `assets/sprites/bichos/`** (e pessoas), no `vitest`, e também dentro de `scripts/sprites/receber.py`, que
mostra o quadro com defeito na folha.

### 9.4 Casos especiais

- **Águia:** caça descendo em linha reta sobre a presa (é o "chegar perto" dela); bate parada no chão. Voo: o andar dela é o bater de
  asas (passo A e B = asa em cima e embaixo), proposta.
- **Cardume:** ver C-9.
- **Bicho do mar morto:** afunda devagar e some (sem corpo boiando 26 s).

## 10. Escolhas que o pedido não decidiu

### C-1. O bicho é um indivíduo? (é a pergunta P6 do inventário, vista pela caça)
| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | Cada bicho é um indivíduo (posição, idade, vida, fome), contado 1×/ano fora da tela e em tempo real na tela. **Sugestão.** | Refazer `ecology.ts` (médio). ~9 mil bichos (totais de 7.2): menos de 0,2 ms por ano de conta. | "Cada ser é um só" vale de verdade; "um clique põe um" fica natural. |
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

### C-6. Fechar a conta de quem tem pouca presa (com os totais novos de 7.2 a conta já fecha; a pergunta fica pela fidelidade à `M3-especificacao.md`)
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
| b | Carne de jogo, 25× a real (1 cervo ≈ 0,9 ano de uma pessoa), com **cota**: humanos tiram só o que sobra até 60% da renovação (~720 bichos/ano no mundo com os totais de 7.2). | Pequeno. | Caça conta para um bando, não para um país. Quem chegar tarde à cota passa fome. |
| c | A caça dá **bônus**, não comida: saúde e moral ("comeu carne"), couro, osso, chifre para o artesão. | Pequeno; bom para o sistema de sentimentos. | Caçar tem motivo sem derrubar a fauna. |
| d | a + c. | Pequeno. | Mais completo. |
| e | Cada bicho desenhado vale por muitos (1 cervo = 20 cervos de comida). | Mínimo. | Choca com "cada ser é um só" e com os totais do item 8. |

Em todas: o **piso** de 40% vale também para os humanos.

### C-8. Direções dos **outros** bichos (= P18 do inventário; **refeita**, item 7 do parecer)
O **cervo já foi aprovado em 8 direções** pelo usuário: isso não está em pergunta. A 1ª versão sugeria 2 direções para os bichos, o que
batia com essa aprovação: a sugestão saiu. A pergunta vale só para os outros 27 (contando ovelha e boi).
| Opção | Como | Imagens (28 bichos, 6–7 quadros) | Custo | Muda |
|---|---|---:|---|---|
| a | 8 direções, como o cervo e o humano. **Sugestão** (é o que o PixelLab e a folha 3×3 do Gemini já entregam; mesma regra para todos). | ~1.460 | Alto: mais poses por bicho para o usuário gerar. | Tudo igual ao cervo. |
| b | 8 para os grandes e caçadores; 4 (sul, norte, leste, oeste) para os pequenos (lebre, macaco, águia, cardume). | ~1.200 | Médio. | Pequenos "pulam" nas diagonais; quase não se nota pelo tamanho. |
| c | 8 para os bichos da camada em construção; os outros ficam com o desenho de hoje até a camada deles. | só os da camada | Mínimo agora. | Mistura desenho novo e velho por um tempo. |
| d | 4 para todos menos o cervo. | ~760 | Médio. | O cervo fica diferente dos outros. |
| e | 8 para quem o jogador controla ou vê de perto com frequência (cervo, cavalo, ovelha, boi, lobo, leão); 4 para o resto. | ~1.100 | Médio. | Gasta onde o jogador olha. |

### C-9. Cardume é um ser só? (**refeita** com 5 opções, item 18 do parecer)
| Opção | Como | Custo | Muda |
|---|---|---|---|
| a | Sim, um ser (como diz o item 8: "cardumes desenhados"), que perde um peixe por golpe e some com o último. | Pequeno. | Choca com "nenhum sprite junta vários personagens" (item 7) — precisa do usuário dizer que cardume é exceção. |
| b | Sim, um ser que morre inteiro num golpe. | Mínimo. | Mesmo choque; caçada de cardume vira um golpe só. |
| c | Não: cada peixe é um ser; o cardume é só onde eles andam juntos. | Alto (muitos peixes na tela; a conta sobe). | Fiel a "cada ser é um só"; mais custo. |
| d | O cardume é **efeito do mar** (sombra e brilho na água, feito pelo jogo), não um ser: não tem sprite de ser, não é posto pelo "pôr", e os caçadores do mar "comem da água" onde há cardume. **Sugestão** (não quebra o item 7 e o peixe não cobre a água). | Pequeno. | Some o "cardume caçado na tela"; a conta do mar segue igual. |
| e | O cardume é um ser de longe (número) e, de perto, vira 5 a 12 peixes pequenos desenhados pelo jogo em volta de um centro. | Médio. | Bonito de perto; os peixes não são seres que se ponham um a um. |

### C-10. Quem faz as poses dos bichos (andar, golpe, golpeado, morto, comer, filhote) (nova, item 8 do parecer)
A correção do item 7 não libera pose como "variação nossa", e o método em vigor diz que o artista só limpa, pinta e monta.
| Opção | Como | Custo | Muda |
|---|---|---|---|
| a | **O usuário gera no Gemini (ou no PixelLab, quando houver cota), com a folha do bicho aprovado anexada**, como fez com o lanceiro; o passo B sai por código onde a ferramenta consegue. **Sugestão** (é o método que já deu certo). | Tempo do usuário: ~5 folhas por bicho. | Igual ao lanceiro. |
| b | O artista desenha sobre a base aprovada e o usuário aprova (era a proposta da fatia, suspensa pelo método novo). | Tempo do artista; risco de ficar feio. | Reabre o que o usuário suspendeu: precisa da palavra dele. |
| c | Poses só movendo o sprite inteiro (sobe e desce no andar, inclina no golpe, deita no morto por quadro já desenhado): **nenhum quadro novo**, só o parado. | Mínimo. | Bicho "desliza"; o morto precisa de um quadro de verdade (girar o sprite por código é proibido por 9.2). |
| d | Mistura: o usuário gera o morto e o golpe; o andar é o parado subindo e descendo. | Médio. | Meio-termo. |
| e | Filhote = o adulto desenhado menor, **gerado pelo usuário** (não reduzido por código, que estraga o pixel). | 1 folha a mais por bicho. | Tem filhote. |
| f | Sem filhote: o filhote é um adulto na conta e não aparece diferente na tela. | Nenhum. | Sem filhotes à vista. |
(e) e (f) valem junto com qualquer uma de (a) a (d).

### C-11. De onde vêm a ovelha e o boi (nova; decidido só que o povo cria ovelha e boi)
| Opção | Como | Custo | Muda |
|---|---|---|---|
| a | **Muflão e auroque entram como bichos selvagens**, só em clima parecido com o lugar real (como as religiões nascem no lugar real, item 8); domesticar tira 2 do selvagem e começa o rebanho. | 2 bases a mais; fauna de 28 para 30. | Fiel à história; o auroque pode até se extinguir no jogo. |
| b | O rebanho aparece sozinho na aldeia quando o povo chega à lavoura (Pré-História tardia), sem ancestral. | Nenhum. | Simples; não é como aconteceu. |
| c | Domesticar da espécie mais parecida da lista (boi do bisão, ovelha da cabra-montesa). | Nenhum. | **Falso** (não foi assim): aviso do mecanicista. |
| d | O rebanho nasce num só povo (o que vive no clima parecido com o real) e **se espalha por troca** com os vizinhos. | Pequeno (liga com comércio). | Dá história: quem tem rebanho primeiro. |
| e | a + d. **Sugestão** (fiel e com história). | 2 bases a mais + troca. | Mais completo. |
Em todas: mundos que começam na Idade Média (a fatia) já têm rebanho.

### C-12. Caçadores demais para tão pouca presa? (nova, item 11 do parecer)
Na natureza, **10 mil kg de presa sustentam uns 90 kg de um carnívoro**, a mesma regra para 25 espécies de carnívoros (Carbone e
Gittleman, 2002; seção 13). No jogo, com o caçador comendo 1 presa a cada 3 anos, os caçadores pesam muito mais que isso diante das
presas (o crítico calculou ~16% de massa para os leões da 1ª versão). Não tenho aqui a massa de cada espécie com fonte, então não refaço
a razão de massa: fica como pergunta.
| Opção | Como | Custo | Muda |
|---|---|---|---|
| a | Manter o número de jogo (1 presa a cada 3 anos) e os caçadores da tabela 7.2. **Sugestão:** os bichos são fundo (decidido), e assim se vê caçador de perto. | Nenhum. | Mais caçador do que na natureza. |
| b | Caçador come o que come na natureza (dezenas de presas por ano) e as presas sobem muito. | Muitos bichos a mais; contra "bem menos bicho que hoje". | Fiel; quase nunca se vê um leão. |
| c | Cortar os caçadores à metade, presas como em 7.2. | Nenhum. | Mais fiel; menos caça na tela. |
| d | Caçador come mais (1 por ano) e presas ×1,5 sobre 7.2. | ~4 mil bichos a mais. | Meio-termo. |
| e | Razão da natureza só para os grandes (leão, urso, onça); lobo e águia como em 7.2. | Pequeno. | Os raros ficam raros. |

## 11. O que pode dar errado

| Problema | Por quê | Defesa |
|---|---|---|
| **Extinção** | Totais pequenos (70 lobos-árticos, 40 lulas-gigantes): azar de alguns anos zera. | Piso de 40% por região; nascimento em dobro abaixo do piso; sem exigir par; teste de 1000 anos em 5 sementes. |
| **Humanos acabam com a fauna** | Hoje a caça humana tiraria até ~9× o que a fauna da 1ª versão rende (a 1ª versão dizia 15×: exagero, item 6). | C-7; piso vale para humanos; teste com 200 mil pessoas. |
| **Caçador morre de fome em cadeia** | Presa abaixo do piso → ninguém caça → caçadores somem. | 3 anos de tolerância; caçador migra para a região vizinha com presa (já existe migração). |
| **Mundo vazio de perto** | ~7.900 bichos em ~118 mil células de terra (N = 256, 30% de terra) = 1 bicho a cada ~15 células (era ~31 com os totais do item 8). | Bichos andam em grupo (tamanho de grupo de `species.ts`); a escolha do tamanho do sprite (passo 7a) muda o quanto se vê. |
| **Matança na tela em velocidade alta** | A 1ª versão usava 1 ano por segundo; o código de hoje usa 1 mês por segundo de perto (`MAQUETE_PACE`, item 14 do parecer); a regra nova é [proposta] 1 dia por segundo. | 4.5: em 1× e 2× a caça é animada; em 5× ou mais, sem animação, mas **o corpo aparece** onde a conta matou (nada some); no máximo 1 caça por caçador a cada 20 s de tela e 3 ao mesmo tempo. |
| **Bicho preso** | Presa encurralada na beira da água ou do pedaço; caçador que não alcança. | Desiste em 3 s; fuga desvia do que não pode pisar; bicho preso há 10 s é teleportado para a célula livre mais perto (já há o desvio de hoje). |
| **Caçador e presa travados encostados** | Os dois param e ninguém bate (estado perdido). | Golpe tem tempo fixo; se passou 4 s encostados sem dano, a briga acaba. |
| **Pescoço quebrado** | Pose de comer/morto mal desenhada; cabeça montada na hora; giro do sprite. | Regra 9.2 e teste 9.3 em todo quadro; ferramenta recusa; folha para o usuário. |
| **Desempenho** | Procura de presa por todos com todos. | Só na tela; procura só no pedaço e nos vizinhos; com ~20 bichos por pedaço é desprezível. A conta de 1×/ano com ~9 mil bichos selvagens custa menos que a de hoje (que tem ~112 mil unidades em Float32 por bloco). O rebanho (até 50 mil cabeças no teto de pessoas, 7.4) não foi medido. |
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
| `docs/ORDEM-FINAL.md`, item 1 (encerrada) | "O corpo fica sempre ligado"; teste de uma peça só. | **Sem contradição:** a decisão nova confirma; o teste fica mais forte (pescoço, patas, máscara de objetos), mas **continua com vizinhança de 8**: a de 4 reprovaria bases aprovadas (9.3). |
| Pedido, item 7: "nenhum sprite junta vários personagens" × item 8: "400 cardumes desenhados" | Um cardume são vários peixes num sprite. | Pergunta C-9. |
| Pedido, item 8: totais fixos por espécie | javali 250 e leão 120 do usuário; o resto [proposta] | **Substituído pelo usuário** (2026-12-31): os totais deixam de ser fixos; novos em 7.2 (proposta). |
| Pedido, item 8: "bem menos bicho que hoje" × rebanho que cresce com o povo | — | Com 200 mil pessoas, o rebanho passaria toda a fauna selvagem. Se o rebanho conta como "bicho": pergunta ao usuário (7.4). |
| Correção do item 7 (só roupa, cor, arma e era) × poses dos bichos | a 1ª versão chamava as poses de "variação nossa" | Retirado; C-10. |
| `decisoes.md`, 2026-11-06 ("de longe números, de perto indivíduos") × C-1 (a) | a C-1 (a) faz o bicho indivíduo também de longe | Reverte uma aprovação do usuário (item 9 do parecer): se ele escolher C-1 (a), a de 2026-11-06 cai para os bichos. |

### No código
| Arquivo | O que faz hoje | O que muda |
|---|---|---|
| `src/world/ecology.ts` | `pop` em Float32 por espécie e bloco; `TUNE`; refúgio 10%; caça por bloco a cada 4 anos; `AREA` e `density` dão 16× a mais na terra. | Indivíduos (C-1); fome em presas por ano; piso; região de 4×4 blocos; totais do item 8. |
| `src/world/species.ts` | `density` por 16 células; jacaré só capivara; águia lebre e cabra; urso não caça. | Alvo total por espécie no lugar da densidade; presas da seção 4.4; vida, dano e velocidade (6.1). |
| `src/world/people.ts`, `hunt()` | Tira até 50% da carne acima de 20% da capacidade do bloco; sem cota mundial; domestica pela espécie mais caçada; rebanho lê a população selvagem. | Cota e piso; comida pela C-7; rebanho à parte. |
| `src/data/people.ts` | `meatFeeds` 5, `hunt` 0,3, `fireHunt` 1,8, `fish` 0,3, `herdYield` 30. | Recalibrar pela C-7 (o comentário "os bichos da ecologia contam em unidades grandes" deixa de valer). |
| `src/pixel/herds.ts` | Perseguição até 9 s a 2,4× contra fuga a 1,9×; captura a 0,9; ataque a 1,8; presa nunca revida; `MAX_LAND` 18; `shownCount` lê frações. | Perseguição de até 3 s; encostar pelos sprites; golpes de 0,7 s (preparação + golpe, como o lanceiro); dano e piscar; revide; corpo em 5×+ em vez de "sair"; limite de caças por tela. |
| `src/pixel/beasts.ts`, `beasts-art.ts` | 10 quadros por código, cabeça e corpo empilhados na hora (`stack`), sem "caindo" e sem "dano". | Sprites das bases do usuário e poses pela C-10 (6 a 7 quadros por direção, 8 direções); nada montado na hora. |
| `tests/pixel/beasts.test.ts` | Uma peça só com vizinhança de 8. | Teste 9.3 (vizinhança de 8 com aviso de quina, máscara de objetos, cabeça marcada, tamanho, cada pata no chão). |
| `scripts/sprites/receber.py` | Recebe e alinha sprites; não confere corpo ligado. | Ganha a conferência 9.3 e mostra o defeito na folha. |
| `src/core/time.ts` | De perto em 1×, 1 mês por segundo (`MAQUETE_PACE`). | [proposta] 1 dia por segundo (decisão do usuário de trocar o ritmo de perto; regra em `guerra.md` 4.8.0). |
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
- Razão caçador × presa na natureza: Carbone, C. e Gittleman, J. L., "A common rule for the scaling of carnivore density", *Science* 295:
  2273–2276 (2002): ~10 mil kg de presa sustentam ~90 kg de um carnívoro, em 25 espécies. **Só trecho de busca** (resumo e notícias; o
  texto inteiro não foi lido). Citado pelo crítico.
- Ovelha: "Domestication of the sheep" (Wikipedia): muflão asiático; manejo desde meados do 9º milênio a.C. no norte do Crescente Fértil.
  https://en.wikipedia.org/wiki/Domestication_of_the_sheep ; "The Population History of Domestic Sheep Revealed by Paleogenomes",
  *Molecular Biology and Evolution* (2024; Anatólia Central): https://pubmed.ncbi.nlm.nih.gov/39437846/ ; LMU Munique, "Ancient DNA reveals
  the 11,000-year intertwined history of sheep and humans" (2025, sobre Daly et al., *Science*; Aşıklı Höyük):
  https://www.lmu.de/en/newsroom/news-overview/news/ancient-dna-reveals-the-11000-year-intertwined-history-of-sheep-and-humans-a8dee13f.html
  **Só trecho de busca.**
- Boi: Bollongino, R. et al., "Modern taurine cattle descended from small number of Near-Eastern founders", *Molecular Biology and
  Evolution* (2012): ~80 auroques, ~10.500 anos; notícia da UCL: https://www.ucl.ac.uk/news/2012/mar/dna-traces-cattle-back-small-herd-domesticated-around-10500-years-ago ;
  Universidade de Mainz: https://press.uni-mainz.de/all-domestic-cattle-descend-from-a-small-herd-of-aurochs-in-the-near-east ;
  crítica ao número de fundadores: Arbuckle e Kassebaum (2021). **Só trecho de busca.**
- Rendimento de uma população logística na metade da capacidade = r·K/4 = r·N/2 com N = K/2 (Schaefer, 1954, acima).
- Os totais novos (7.2), o teto de 60% e de ~25%, o rebanho de 1 cabeça para 4 pessoas e os 20% de crescimento do rebanho são **de jogo**, sem fonte.

## 14. 2ª versão: como o parecer do crítico foi resolvido

| Item | Obrigatório? | Onde | Como |
|---|---|---|---|
| 1 "378 − 195 ≠ 100"; presas rendem ~332 | sim | 7.1 | conta da 1ª versão desmontada e refeita; tabela nova separa presas e caçadores |
| 2 urso fora da conta; "cabe com folga" falso | sim | 7.1, 7.2 | urso incluído (1/4 por ano); caçadores comem ~222; a folga por espécie aparece na tabela |
| 3 nascimento corta o rendimento à metade | sim | 6.2 | chance por fêmea adulta = 2 × crescimento (ninhada quando passa de 1) |
| 4 total usado como capacidade e como população | não | 6.2, 8 | total = o que se mostra; capacidade = o dobro; o critério de 50–150% passa a poder ser atingido |
| 5 carne pela régua `meat` | sim | 7.3 | conta em cervos com carne real; teto de ~75 pessoas/ano; a tabela de kg por espécie fica para a calibração, com fonte |
| 6 "15 vezes" | não | 7.3, 11 | trocado por "até ~9×" (o número do crítico) |
| 7 2 direções contra o cervo aprovado em 8 | sim | C-8 | sugestão de 2 direções retirada; pergunta só sobre os outros bichos; sugestão (a) 8 |
| 8 poses como "variação nossa" | sim | 9.1, C-10 | pergunta nova com 6 opções (usuário gera no Gemini, nós desenhamos, só mover o sprite, mistura, filhote gerado, sem filhote) |
| 9 C-1 (a) reverte 2026-11-06 sem citar | não | 12 | citado na tabela de contradições |
| 10 flecha e tiro fora do "encosta e balança" | não | C-3 | não mexido: o aviso já está na C-3 (a) |
| 11 caçadores demais (Carbone e Gittleman) | sim | C-12 | pergunta nova com 5 opções; fonte citada |
| 12 lobo/alce, leão/elefante, onça/jacaré | não | 4.4, 7.2 | lobo caça alce (na conta); os outros dois ficam para a calibração |
| 13 baleia desde a Idade Média | não | — | não mexido (fica para a mecânica do mar) |
| 14 tempo de perto; bicho que some em 2× e 5× | sim | 4.5, 11 | regra de tempo da caça ligada à da guerra; em 5× o corpo aparece no lugar do "sair" |
| 15 alcance em células | não | — | não mexido (fica para a calibração, com a escala já escolhida, opção 7) |
| 16 10 quadros, não 11; voo da águia | não | 9.1, 9.4 | conta refeita pelo padrão do lanceiro; voo = passo A e B das asas |
| 17 região 4×4 com alvo fracionário | não | — | não mexido (com os totais novos o problema diminui) |
| 18 cardume com 3 opções | sim | C-9 | 5 opções; sugestão (d) cardume como efeito do mar |
| 19 vizinhança de 4 reprova bases aprovadas | sim | 9.3 | **medido**: reprova 5 de 8 do cervo e 2 de 8 do golpeado do lanceiro; teste volta à vizinhança de 8 com aviso de quina; limiar de transparência 50% (hoje não muda nada) |
| 20 pescoço dobrado; cabeça no comer; falso alarme de frente | sim | 9.3 | caixa da cabeça obrigatória, com ligação, distância e direção; sul e norte só ligação; "só a folha pega o ângulo" escrito |
| 21 patas de trás acima da linha | não | 9.3 | cada pata a no máximo 1 px da linha |
| 22 teleporte feio | não | — | não mexido |
