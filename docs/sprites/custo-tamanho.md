# Passo 7a: custo e escala do humano base em 3 tamanhos

Pedido: `docs/pedido-2026-12-31.md`, item 7a da correção. Nada daqui entra no jogo. A folha com os 3 tamanhos sobre o chão sai da ferramenta (`scripts/sprites/`); este arquivo traz só o custo e a escala.

**Legenda:** **[medido]** = rodado no Node neste computador, com o código do jogo carregado pelo Vite. **[conta]** = aritmética sobre números medidos. **[estimativa]** = palpite com a base dita. **[notebook]** = só o "Medir desempenho" (`scripts/firefox/bench.mjs`) no notebook decide.

## 1. Como o jogo desenha hoje (lido no código)
- **Pixel de arte e zoom:** uma célula fina tem 16 × 16 pixels de arte (`ART = 16`, `src/pixel/fields.ts`). O zoom vai até 8 pixels de tela por pixel de arte (`MAX_ART_SCALE = 8`, `src/render/view-camera.ts`). A vista de perto vale de 0,2 para cima, e gente, bichos e exércitos aparecem a partir de 0,3 (`src/pixel/world.ts`).
- **Tamanhos de hoje [medido]:** pessoa 8 × 12 com o contorno (imagem 8 × 13; o `M3-estilo.md` diz ~6 × 9, sem contorno), soldado 8 × 12, cervo parado 14 × 11, pinheiro adulto 15 × 34, carvalho ~21 × 26, acácia ~31 × 26, **cabana 48 a 54 × 47** (o `M3-estilo.md` diz ~37 de largura: o código já desenha maior), tenda 22 × 21, tanque 49 × 17.
- **Onde ficam:** um atlas só, de 1024 × 4096 texels com 3 níveis (1, 2 e 4 pixels de arte por texel), montado em código na abertura (`src/pixel/atlas.ts`). Não há PNG no jogo hoje. Desenho por instância: um retângulo por desenho de pé, recortado do atlas. O fragmento roda na caixa inteira e descarta o transparente (`src/pixel/renderer.ts`).
- **Quadros:** pessoa com 4 quadros (parada, 2 de andar, trabalhando) × 40 aparências (5 tons de pele × 8 roupas) = 160 imagens. Há só 2 direções: a da esquerda é o espelho. Bichos têm 10 quadros.
- **Quanta gente aparece no máximo:** 16 andando por aldeia e até 7 cabanas (`src/pixel/villages.ts`); 48 soldados e 4 tanques por exército (`src/pixel/armies.ts`); até 420 pedaços na tela.
- **Humano base aprovado [medido]:** 8 direções, 1 quadro cada (só "Idle", sem animação ainda). Conteúdo com 29 a 30 de altura e 10 a 17 de largura, de 211 a 338 pixels cheios por direção.
- **Última medição** (`docs/medicao-m8.txt`, rodada 2, Firefox): 60 fps em todos os cenários. GPU de perto entre 0,3 e 0,6 ms, "árvores inteiras (0,5 px)" com 3,6 ms (pior 4,7), globo até 6,6 ms. Memória do jogo ~114 MB. Na rodada 1, a vista de perto tinha 159 MB na GPU (344 pedaços guardados) e cada pedaço levava de 65 a 97 ms de média para pintar.

> **Atenção:** hoje a pessoa tem 12, não 9. Por isso o humano base (30) é **2,5× o de hoje**, não 3×. Mostro 9, 12 (o de hoje), 18 e 30.

## 2. Custo de preparar (memória do atlas) [medido]
O atlas é montado com o mesmo empacotador do `buildAtlas` (largura 1024, altura em potência de 2, 3 níveis). A caixa recortada de cada quadro mede 7 × 10 com a pessoa em 9, 12 × 19 em 18 e 18 × 31 em 30. Em cada linha estão as 8 direções. Os "quadros" são as poses por direção. As "variações" são roupa × cor × era × arma, **pintadas uma a uma no atlas**. Hoje o atlas inteiro ocupa 21 MB e leva de 133 a 343 ms para montar no Node.

| Pessoa | 4 quadros, 40 variações | 4 q., 200 v. | 12 q., 200 v. | 12 q., 1.000 v. |
|---|---:|---:|---:|---:|
| 9 px | 0,7 MB | 5,3 MB | 10,5 MB | 84 MB |
| 18 px | 2,6 MB | 10,5 MB | 42 MB | 168 MB, **não cabe** numa textura (32768 de altura) |
| 30 px | 5,3 MB | 21 MB | 84 MB | 336 MB, **não cabe** |

- Copiar as imagens leva de 2 a 165 ms. Ler os PNG no navegador não foi medido **[notebook]**.
- Com poucas variações, 30 px custa de 5 a 84 MB, dentro da meta de 400 MB (hoje o jogo usa ~114). A conta cresce com **quadros × variações**, mais do que com o tamanho.
- **Técnica que tira esse custo sem baixar a qualidade (regra 16):** guardar só a base e trocar as cores no desenho. A ferramenta já força a paleta comum, e cada cor vira um índice. Roupa e cor viram uma tabela pequena, e o atlas fica do tamanho de "base × quadros". Arma e era que mudam a forma continuam sendo imagens próprias. O limite de altura de textura no notebook não está medido **[notebook]**.

## 3. Custo de desenhar
**O que manda é o tamanho na tela, não o tamanho em pixels de arte.** Uma pessoa de 72 pixels de tela custa o mesmo, seja ela de 9 px no zoom 8 ou de 30 px no zoom 2,4. Desenhar muda só se a pessoa ficar maior na tela.

Fragmentos que a gente cobre por quadro, como fração da tela de medida (1854 × 963) **[conta]**:

| Cena | 9 px | 12 px (hoje) | 18 px | 30 px |
|---|---:|---:|---:|---:|
| Perto (zoom 4): 1 aldeia e 1 exército, ~64 pessoas | 0,04× | 0,06× | 0,13× | 0,32× |
| Árvores inteiras (zoom 0,5): ~30 aldeias, ~480 pessoas | 0,005× | 0,007× | 0,015× | 0,04× |
| Pior caso que cabe: zoom 4, tela cheia de gente | 1.594 caixas | ~1.000 | 489 | 200 |

- Para comparar: o chão já cobre 1× a tela, e a sombra passa mais 2 vezes por ela. **Com os limites de gente de hoje, a gente em 30 px acrescenta menos que meia tela [conta]. Calculo menos de 1 ms de GPU [estimativa]. Não está medido [notebook].**
- O que pode pesar de verdade: **árvores e casas crescerem junto na tela** (seção 4). Hoje elas são a maior parte dos 2.080 desenhos de pé à vista, e "árvores inteiras" é o cenário mais caro da vista de perto: 3,6 ms.
- Processador, chamadas de desenho e dados por instância não mudam com o tamanho, porque são um retângulo por desenho.

## 4. Escala do mundo
A pessoa mede 1,75 m. Os tamanhos estão em pixels de arte **[conta]**.

| | 9 px | 12 px (hoje) | 18 px | 30 px |
|---|---:|---:|---:|---:|
| Metros por pixel de arte | 0,19 | 0,15 | 0,10 | 0,06 |
| Célula de 16 px | 3,1 m | 2,3 m | 1,6 m | 0,9 m |
| **Escala real:** pinheiro de 15 a 30 m (hoje 34) | 77–154 | 103–206 | 154–309 | 257–514 |
| **Escala real:** casa de 6 a 10 m de frente (hoje 48–54) | 31–51 | 41–69 | 62–103 | 103–171 |
| **Escala real:** cervo, ~1 m no ombro, ~1,9 m de comprimento (hoje 14 × 11) | 10 × 5 | 13 × 7 | 19 × 10 | 33 × 17 |
| **Escala real:** tanque de 7 m (hoje 49) | 36 | 48 | 72 | 120 |
| **Escala de jogo** (tudo cresce junto com a pessoa, a partir de hoje): pinheiro / cabana / cervo / tanque | 26 / 36–41 / 11 × 8 / 37 | 34 / 48–54 / 14 × 11 / 49 | 51 / 72–81 / 21 × 17 / 74 | 85 / 120–135 / 35 × 28 / 123 |
| Célula para manter os metros de hoje | 12 px | 16 px | 24 px | 40 px |
| Textura do chão no mesmo pedaço de terra | ×0,56 | ×1 | ×2,25 | ×6,25 |
| Aldeia de hoje (paliçada de 17 células, ~40 m) com a célula em 16 px | 13 cél. | 17 cél. | 25 cél. | 42 cél. |
| Terra ocupada pelas ~4.037 cidades (hoje 8%, `M3-escala.md`), cidades com os mesmos metros e célula em 16 px | 4,5% | 8% | 18% | 50% |
| Largura vista no zoom 4 (nítido) / no zoom 8 | 90 / 45 m | 68 / 34 m | 45 / 22 m | 27 / 13 m |
| Pessoa na tela no zoom 4 / no zoom 8 | 36 / 72 px | 48 / 96 px | 72 / 144 px | 120 / 240 px |

**O que se lê na tabela:**
- Hoje o tanque, o cervo e a cabana já estão **quase em escala real** para a pessoa de 12. Só as árvores estão em "escala de jogo": o pinheiro tem ~5 m, de 3 a 6 vezes menos que o real.
- Em 30 px e escala real, o pinheiro fica com 1.000 a 2.000 pixels de tela no zoom 4. É mais alto que a tela.
- Há três caminhos para manter o mundo proporcional à pessoa:
  - **célula maior:** custa chão, ×6,25 de textura e de tempo de pintura em 30 px. Os 159 MB da GPU iriam para ~1 GB **[conta]**, acima da meta de 400 MB, salvo guardando menos pedaços **[notebook]**;
  - **mais células por aldeia e cidade:** custa terra, com metade dela ocupada por cidade em 30 px, contra o "8% da terra" da opção 5 do M3;
  - **ver menos mundo** no zoom nítido: 27 m de largura em vez de 68.
- Zoom abaixo de ~2 mostra o mundo inteiro do mesmo jeito, mas cada pixel de arte deixa de ser um bloco nítido de 4 a 8 pixels de tela, como pede o `M3-estilo.md`.

## 5. Opções (a escolha é do usuário)
1. **Pessoa em 12 (o de hoje), mundo como está.** Custo zero de desempenho e de mundo. O base de 30 encolhe 2,5×: rosto, mão e dobra de roupa somem, e a ferramenta mostra antes e depois. Cabana, cervo e tanque continuam em escala quase real, as árvores em escala de jogo.
2. **Pessoa em 18, tudo 1,5× (escala de jogo), célula de 24 px.** O chão custa ×2,25: de ~159 para ~360 MB na GPU, no limite, e precisa guardar menos pedaços **[notebook]**. O atlas de gente fica entre 3 e 42 MB. No zoom 4 se vê 45 m de largura em vez de 68. Plantas, bichos e casas precisam de base nova nesse tamanho.
3. **Pessoa em 30 (o base inteiro), tudo 2,5× (escala de jogo), célula de 40 px.** É o mais detalhado. O chão custa ×6,25 (~1 GB) e quebra a meta de memória sem uma técnica nova **[notebook]**, e a pintura de cada pedaço passa de 65–97 ms para ~0,4–0,6 s **[conta]**. No zoom 4 se vê 27 m. Para ver uma aldeia inteira, o zoom cai para ~1,6, e aí o pixel deixa de ser bloco nítido.
4. **Pessoa em 30, chão e células como hoje (célula de 16 px).** O chão fica barato, igual a hoje. A pessoa fica 2,5× maior que o mundo atual, e casas e árvores precisam crescer junto. Elas deixam de caber no traçado da aldeia, e as aldeias e cidades ficam 2,5× maiores em células: até 50% da terra para as 4.037 cidades, ou menos cidades.
5. **Pixel misto: gente em 30 com pixel 2,5× mais fino, sobre o chão e as árvores de hoje.** Custo baixo (só o atlas de gente) e escala do mundo igual. **Quebra a regra "um só tamanho de pixel"** do `M3-estilo.md`, porque a gente fica com pixel mais fino que o chão. Só vale se o usuário derrubar essa regra.
6. **Pessoa em 18 ou 30 e escala real em tudo** (árvore de 15–30 m, casa de 6–10 m). As árvores ficam de 4 a 15 vezes mais altas que hoje e cobrem a gente e as casas. "Árvores inteiras", hoje o cenário mais caro, cresce na mesma proporção da área: é o maior risco de GPU entre as opções **[notebook]**.

7. **Opção 7 — [proposta] do orientador, favorita (2026-12-31): chão com o pixel de hoje; gente, bichos, casas, plantas e veículos com pixel de metade
   do tamanho (2 para 1, na mesma grade).** O homem fica com os 30 px originais, que ocupam **15 px de chão** (a pessoa de hoje ocupa 12); a mulher 15 e o cervo 22.
   É parente da opção 5, mas com a razão fixa de 2 para 1, alinhada à grade, para tudo o que está em cima do chão.
   - **Memória [conta, a partir da seção 2]:** o chão não muda (~159 MB na GPU). O atlas dos seres é o da linha "30 px" (5 a 84 MB, conforme quadros × variações).
     Casas e plantas, redesenhadas no pixel fino com o mesmo tamanho em tela de hoje, ocupam 4× os pixels de arte (o dobro em cada lado): o atlas atual de 21 MB
     iria a ~84 MB se tudo fosse refeito assim. Total estimado: ~114 MB de hoje + ~65 a 150 MB, abaixo da meta de 400 MB **[notebook decide]**.
   - **GPU [estimativa]:** a área em tela de cada ser cresce só de 12 para 15 px de altura (~1,6× em área): para o número de seres de hoje, menos de 1 ms a mais.
     O desenho é o mesmo (copiar do atlas), com o atlas lido com o dobro de resolução. **[notebook decide]**
   - **Escala do mundo [conta]:** mantendo a proporção de hoje entre gente e cenário (pinheiro 34 e cabana 48–54 para a pessoa de 12), com a pessoa em 15:
     pinheiro ~42 px de chão (85 pixels finos), cabana ~60–68 px de chão (120–135 pixels finos). Ou casas e árvores ficam no tamanho de hoje em tela
     (pinheiro 34 = 68 pixels finos) e a gente fica ~25% maior em relação a elas. As aldeias crescem ~25% em área, contra ~6× da opção 4.
   - **A mistura de pixels:** na folha `docs/sprites/folha-7a/folha-conjunto.png`, o ser tem pixel visivelmente mais fino que o chão. Nos jogos em pixel isso
     costuma ler como "personagem em destaque", mas pode parecer colagem; o crítico julga e o usuário confirma olhando a folha.
   - **Quebra a regra "um só tamanho de pixel"** do `M3-estilo.md`: conflito registrado lá; a regra só muda se o usuário confirmar.

**Em todas as opções:** com 8 direções e mais poses, o custo do atlas depende de quadros × variações, não do tamanho (seção 2). Trocar cor no desenho mantém esse custo pequeno.


## Como refazer a medição
`node scripts/medir-tamanho/medir.mjs` e `node scripts/medir-tamanho/plantas.mjs` (rodar da raiz do repositório). Saída de 2026-12-31 em `docs/sprites/custo-tamanho-saida.txt`.
