> **SUPERADO (pedido do usuário, 2026-12-31, `docs/pedido-2026-12-31.md`):** os vídeos deixaram de ser referência e foram para a lixeira. Tudo neste arquivo que manda seguir, comparar ou revisar contra os vídeos não vale mais. O padrão visual novo virá dos sprites aprovados pelo usuário (`~/Downloads/sprites-jogo/` → `assets/sprites/`).

> **DOIS TAMANHOS DE PIXEL (usuário, 2026-12-31, opção 7):** a regra "um só tamanho de pixel" mudou. O **chão** fica com o pixel de hoje; **tudo o que fica em cima dele** (gente, bichos, casas, plantas, veículos) usa um pixel com **metade do tamanho**, na mesma grade (2 para 1). O homem base tem 30 px finos = 15 px de chão. **Exceção (2026-12-31):** base de 64×64 de **construção** e de **ser colossal** (ex.: casa medieval, Dagon) usa o **pixel do chão** (cada pixel da base = 1 pixel do chão, escala inteira, sem suavizar); o resto usa o pixel fino.

> **MÉTODO DE SPRITES (usuário, 2027-01-01; substitui o de 2026-12-31):** as **bases** novas vêm do usuário (PixelLab, Gemini, GPT). O **artista cria TODAS as variações** a partir das bases aprovadas, ou pelo menos tenta todas — roupa, cor, cabelo, barba, pele, idade, acessório, profissão, estrago (ex.: casa queimada) e poses —, **partindo sempre dos pixels da base**. O **crítico** avalia imagem por imagem contra a base, nas 8 direções, ampliada e no tamanho real; reprovada volta ao artista com o motivo. O que passou chega ao usuário em **lote numerado, numa folha só**; o usuário e o orientador revalidam pelos números. **Nada entra no jogo sem isso.** Nada abaixo do nível das bases do PixelLab: o que não chegar lá vem na folha marcado **"não consegui"**, com o motivo. **Coisa que ainda não tem base, o artista não inventa:** entra numa lista, e o usuário e o orientador fazem. Contorno fino igual em tudo. **Caiu** a regra "arma sempre na mão direita" (Q4, 2027-01-01: troca de mão reprovada; valem os originais em todas as direções, e a arma pode trocar de lado nas diagonais).
>
> *Texto de 2026-12-31, como registro:* bases novas no PixelLab; variações (roupa, arma, era) no Gemini com a folha 3×3 do sprite aprovado anexada como referência; o artista só limpa, pinta as cores dos povos e monta. Arma sempre na mão direita; escudo e arco na esquerda.

> **CORREÇÃO (usuário, 2026-12-31, item 7 corrigido em `docs/pedido-2026-12-31.md`):** [proposta] contorno preto fino em tudo, como o do humano base gerado no PixelLab, sem misturar com desenho sem contorno. Isso derruba a regra "Sem contorno preto" abaixo; se ficar feio ou pesado no piloto, troca-se ali. O padrão de vista, luz, proporção, paleta e tamanho de pixel passa a ser o humano base aprovado.

# M3 — Estilo pixel 2D (decisão do usuário, 2026-12-30)

O 3D de perto acabou. Do chão até o globo, o jogo é **pixel 2D**, com a aparência dos vídeos de referência do usuário
(guardados fora do repositório, no computador dele; nenhum quadro deles entra no git). Tudo é desenhado em código por nós:
nada é recortado dos vídeos.

- **Vídeo do globo e da aldeia** (~51 s): base de tudo, ou seja chão, plantas, animais, água, luz e zoom.
- **Dois vídeos de guerra** (~30 s cada): só a destruição: explosão, fumaça, fogo, terra voando, cratera que fica, árvore queimada.

`docs/img/referencias/` deixou de mandar em forma, cor e luz. Os arquivos ficam; a lista de espécies (`docs/M3-lista-especies.md`) continua valendo.

## 1. Vista
- O chão é visto **de cima**; os objetos (plantas, bichos, pedras) são vistos **de frente e levemente do alto**: aparece a frente e um pouco do topo.
- **Sem perspectiva, sem giro e sem inclinação.** O norte fica para cima. A câmera só anda e aproxima.
- **Quem está mais embaixo na tela cobre quem está atrás**: os objetos são desenhados pela linha do pé, de cima para baixo.

## 2. Pixel
- **Um só tamanho de pixel para tudo na cena.** Chão, plantas, bichos, fumaça e fogo usam a mesma grade de pixel de arte. O zoom aumenta todos juntos.
- De perto, **1 pixel de arte = 4 a 8 pixels de tela**. Sem suavização: as bordas dos pixels ficam duras.
- ~~**Sem contorno preto.**~~ (derrubado em 2026-12-31, ver a correção no topo) A forma sai do contraste de tons, como nos vídeos.

## 3. Tamanhos (pixels de arte)
| O que | Tamanho |
|---|---|
| Pessoa (para o M4) | ~6 × 9 |
| Cervo (bicho médio) | ~9 × 9 |
| Acácia | ~32 × 27 |
| Pinheiro | ~18 × 34 |
| Cabana (para o M4) | ~37 de largura |

Os outros bichos seguem a proporção: o pequeno (lebre, raposa) ~5 a 7 de largura; o grande (elefante, bisão) ~16 a 22.

## 4. Escala do mundo
Aparência do vídeo com o mundo comprimido de hoje: `n` = 256 por face do cubo, com detalhe 4× (células finas). **Uma célula fina = 16 × 16 pixels de arte.** A escala real de 30 cm por pixel não é usada.

## 5. Chão
- A cor do bioma com **3 ou 4 tons bem próximos, sorteados por pixel** (mesma posição, mesmo sorteio).
- Por cima, espalhados: **tufos** de capim (2 a 5 pixels, em "V", um tom mais escuro e um mais claro), **flores** (1 pixel de cor viva com folha), **pedrinhas** (1 a 3 pixels cinza com 1 pixel de sombra).
- Entre biomas a passagem é **pontilhada**, pixel a pixel, e nunca uma linha reta.

| Bioma | Tons do chão |
|---|---|
| Savana | `#bfb380` `#b6ac79` `#c3b883` |
| Deserto | `#d5c08f` `#dfc897` `#dbc493` |
| Floresta temperada | `#5b744d` `#577149` `#526c46` |
| Mata tropical | `#455d38` `#4a5c3a` |
| Neve | `#e3ebee` `#eef5f8` `#f2fbfd` |
| Praia | `#d8c087` `#ddc78c` `#e6cf93` |

Os biomas que os vídeos não mostram (campo, estepe, taiga, tundra, pântano, montanha) seguem a mesma regra: 3 ou 4 tons a menos de ~8 de distância entre si, sem saturar.

## 6. Plantas
- **Copas em massas**, com **3 ou 4 tons**: luz em cima, escuro embaixo. Sem contorno.
- Tronco de 2 a 3 pixels, marrom escuro, aparecendo embaixo da copa.
- Pinheiro: `#223a30` `#3b533f` (com um tom intermediário). Mata tropical: `#293e29` como o tom mais escuro.
- Acácia: copa larga e achatada, em andares, verde-oliva; galhos finos aparecendo sob a copa.

## 7. Sombra
- **Mancha no chão, cinza-esverdeada**, deslocada **para a direita e para baixo** do objeto.
- É a cor do chão escurecida e puxada para o verde-cinza (na savana sai perto de `#7c7d6b`), com borda dura em pixel.
- Bicho: uma linha de sombra de 1 pixel sob as patas.

## 8. Água
- Tons próximos sorteados por pixel. Fundo `#236da2`, raso `#2b8aae`, perto da praia `#3198b7`.
- Faixa mais clara no raso; **espuma clara em degraus** encostada na praia.
- Rio: a mesma água, com margem de praia ou de terra. De longe o rio continua visível como uma linha.

## 9. Zoom (como no vídeo do globo)
Contínuo, sem corte e sem tela trocando. Medido em pixels de tela por pixel de arte:

| Zoom | O que se vê |
|---|---|
| 8 a 4 | de perto: cada pixel de arte é um bloco nítido |
| até ~0,5 | árvores inteiras, bichos pequenos |
| até ~0,15 | árvores e bichos viram pontinhos |
| até ~0,05 | os pontinhos se dissolvem; sobra a cor lisa do bioma, com os rios como linhas |
| abaixo | o globo |

Ao aproximar, o caminho inverso.

## 10. Destruição (dos vídeos de guerra)
- **Explosão:** bola clara amarelo-branca que vira laranja, em pixels grandes, com faíscas.
- **Fumaça:** nuvens em blocos de pixel, `#56564a` `#696e61` `#869287`, que sobem, se espalham e somem devagar, deixando a cena opaca por um tempo.
- **Terra voando:** pedaços quadrados escuros lançados para fora, que caem.
- **Cratera que fica:** buraco escuro com fundo mais escuro, anel de terra revirada `#4c4229` em volta, borda mais clara; o chão em volta fica marrom por muito tempo.
- **Fogo:** chamas pequenas de 2 a 4 pixels em laranja e amarelo sobre a planta, com fumaça subindo.
- **Árvore queimada:** tronco e galhos secos cinza-escuros, sem copa.

## 11. Fora dos vídeos
Montanha com neve, degraus e penhascos, vulcão e lava, tsunami, terremoto, meteoro, furacão, tempestade de areia, geleira, dunas,
jazidas, petróleo aparente, animais do mar e míticos: criados neste estilo numa **folha de imagens para o usuário validar** antes de entrar no jogo.

**Folha da T3 (2026-12-30), esperando a validação do usuário:** `docs/img/m3-pixel-t3-folha.png` (ampliada 3×).
Desenhos em `src/pixel/extras.ts`; a folha sai de `scripts/pixel/folha.ts` e `folha.py`. Nada dela está no jogo: entra na T7 o que for aprovado.
Para cada número da folha, diga **aprovado**, **mudar (o quê)** ou **fora**:

1. Montanha com neve: picos de pedra de frente, neve no topo e em manchas no chão, pinheiros com neve.
2. Degraus e penhascos: planalto em cima, a face de pedra listrada de frente, sombra no pé, pedras caídas.
3. Vulcão e lava: cone de basalto, boca com lava, rios de lava (miolo claro, crosta escura), fumaça em blocos.
4. Tsunami: a parede da onda com crista de espuma e respingos, enchente cobrindo a terra na frente.
5. Terremoto: rachaduras em zigue-zague (miolo escuro, borda clara de um lado e sombra do outro) e poeira.
6. Meteoro e cratera: rocha caindo com rastro de fogo e fumaça; cratera no estilo dos vídeos de guerra, com brasa e árvore queimada.
7. Furacão: espiral de nuvem vista de cima, olho no meio, sombra no mar.
8. Tempestade de areia: parede de poeira em pontilhado vindo de um lado.
9. Geleira: gelo com fendas azuis, paredão de frente para o mar e blocos soltos.
10. Dunas: cristas em meia-lua, lado de trás em sombra, ondinhas na areia.
11. Petróleo visível: poça preta com brilho furta-cor e chão manchado em volta.
12. Jazidas na superfície: pedras com a cor de cada minério do jogo (veios, pontos, crosta ou bloco), na ordem Ferro, Cobre, Ouro, Prata, Estanho, Bauxita / Manganês, Cromo, Nióbio, Terras raras, Lítio, Carvão / Urânio, Potássio, Nitratos, Sal, Enxofre.
13. Bichos do mar, vistos de cima e meio debaixo d'água: cardume, baleia (esguicho), cachalote, tubarão (barbatana de fora), lula, lula-gigante.
14. Míticos: dragão de lado com asas abertas e sombra; kraken com tentáculos saindo da água; baleia branca com cicatrizes.

## 12. O que não muda
A simulação inteira: placas, clima, desastres, ecologia, espécies, poderes, menu, velocidades e determinismo. Humanos, casas, guerra, noite e estações não entram agora.
