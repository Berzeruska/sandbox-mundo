# Vilas do artista — 2 aldeias e 2 cidades (vilas.md 5; feudo.md 3.3)

Plano de montagem para o usuário escolher antes do bloco 2. **Nada aprovado, nada no jogo.** Ferramenta: `scripts/sprites/vilas.py`.
Cada folha mostra o plano em **tamanho real** (s = 1: 1 px do chão = 1 px de tela), a legenda numerada e o plano **ampliado 2×**.
A folha 1 e a folha 2 mostram também a **versão pequena** da aldeia: as primeiras 8 casas, na ordem em que a vila cresce.

- **Chão**: o do jogo (`docs/sprites/lote-1/_chao/chao-Grassland.png`; o bosque usa `chao-TemperateForest.png`).
- **Pintado no chão, sem sprite** (vilas.md 5): estrada de terra batida (principal 14 px, rua 11 px, caminho 6 px), praça, rio, morro, hortas e campos.
- **Peças aprovadas**: casa medieval (vista 2 de frente, vista 5 de costas, vista 7 de lado, espelhada para o outro lado), castelo (vista 2) e portão de pedra (vistas 2 e 7).
- **Peças do kit** (`docs/sprites/feudo/`), com **contorno tracejado rosa** e a etiqueta "rascunho do kit, não aprovado": igreja, taverna, ferraria, moinho d'água, celeiro, curtume, poço, bancas, muro e torres. O muro leva um só contorno por plano.
- **Sem base**: a paliçada só aparece como **linha de posição** (tracejado marrom). Não desenhei nenhuma peça nova.
- **Lote reservado** (tracejado branco): o lote de 252 × 216 do castelo grande do kit. O castelo do plano é o aprovado, de 64 × 64.
- **Gente**: as pessoas do lote 2 aparecem pequenas, só como marcação. No 2× vão os sprites do lote 2; no tamanho real, os reduzidos do lote 1.
- **Medidas** (feudo.md 3.2): a caixa de chão é a largura do sprite (na casa, a do interior: 62 de frente) × 50% da altura. O vão entre casas é de 16 ou mais. A casa fica 6 px recuada da rua, com a porta virada para ela e um caminho de 6 px até a porta. A horta fica atrás, no lote.
- **Conferência automática** nos 4 planos, **sem problema**:
  - R1: nenhuma caixa sobre água;
  - R2: nada sobre rua e o vão mínimo respeitado;
  - R4: porta a até 10 px da rua;
  - R10: o telhado da casa da frente não tapa a porta da casa de trás. Do lado de baixo das ruas deitadas, a casa fica de costas e defasada meio lote.

| folha | plano | casas | o que tem |
|---|---|---|---|
| 1 | **Aldeia 1**: rua reta do portão até a praça (Vau) | 23 (pequena: 8) | Praça de 120 × 96 com poço. Estrada que atravessa com ponte no rio. Moinho na margem. Campos em 3 faixas fora da paliçada. |
| 2 | **Aldeia 2**: rua curva seguindo o rio | 24 (pequena: 8) | A rua curva em trechos quase planos. Em rampa forte, a porta da casa de frente ficaria a mais de 10 da rua (R4). Praça no meio da rua, estrada com ponte para o sul, moinho, campos do outro lado. |
| 3 | **Cidade 1**: feudo pequeno | 24 | Castelo no morro, no meio do muro de cima. Muro em trechos retos com torre nas dobras e a cada ~90 px. Portão de pedra ao sul e portões de lado a leste e a oeste. Praça de mercado de 145 × 110 com poço, igreja de frente para a praça, taverna perto do portão, ferraria no muro, celeiro. Fora do muro: moinho e curtume rio abaixo, um arrabalde na estrada, campos em 3 faixas e bosque. |
| 4 | **Cidade 2**: cidade maior, ruas em "Y" a partir do portão | 132 | Praça de mercado com poço e bancas no garfo do "Y". As pernas do "Y" sobem até o castelo. Igreja, taverna, ferraria, celeiro. Arrabalde fora do muro, na estrada. Moinho e curtume no rio, campos em 3 faixas. |

**O que não ficou bom (para o crítico e para o usuário):**
- O feudo pequeno tem 24 casas, não as 30–40 pedidas, e a cidade maior tem 132, não ~150. O muro e os vãos de 16 não deixaram caber mais.
- Na cidade 2, as ruas laterais saíram retas e paralelas, com cara de grade, que vilas.md 6 chama de risco. Se o usuário quiser, elas curvam.
- O portão de pedra de lado (vista 7), nos muros do leste e do oeste do feudo, fica apertado entre as torres do kit e quase não se lê.
- A paliçada das aldeias segue a forma das casas, mas é uma linha em degraus. Na aldeia 2 ela cruza o rio, porque há casas dos dois lados. Como a paliçada não tem base, isso é só posição.
- O castelo aprovado é pequeno para o lote dele, e o lote reservado ao castelo grande invade o muro. Quem decide o tamanho do castelo é o usuário.
- **Dúvida de documento:** feudo.md 3.3, passo 8, diz "nenhum muro na aldeia (F6)", e vilas.md 3.2 diz que a aldeia tem paliçada. Segui vilas.md e desenhei a paliçada só como posição.
