# Lote 2 — lista (tarefa 1.0b)

Nada aqui está aprovado: tudo vai para o crítico e para o usuário. Nada entrou em `assets/` nem em `src/`.
Folhas: `folha-1.png` … `folha-5.png`. Cada item aparece ampliado (base em cima, variação embaixo, 8 direções) e no chão do jogo,
em tamanho real (1 px do sprite = 1 px de tela, chão com 2 px de tela por pixel, como no lote 1) e no dobro. O cervo também.
Ferramentas: `scripts/sprites/lote2.py` (pessoas e folhas) e `scripts/sprites/lote2_cervo.py` (cervo). Rodar: `python3 scripts/sprites/lote2.py`.

## Como as pessoas foram feitas (variação de base, nada gerado do zero)
- Cada pixel da base (`campones-medieval`, `camponesa-medieval`, quadro parado) recebe o seu material, escolhido à mão pela cor e pela
  altura: cabelo, pele, roupa, calça ou avental, calçado, cinto, olho, contorno.
- Cada material ganha uma rampa nova de 4 tons em volta de uma cor escolhida à mão. O tom da base vai para o mesmo lugar na rampa nova,
  e assim a luz e a sombra da base continuam. Na pele, a rampa é a da própria base, só escurecida.
- As peças são desenhadas por regra a partir da própria base (linha do cabelo, do rosto e da mão), com contorno preto de 1 px: chapéu,
  capuz, lenço, touca, gorro, avental de couro, barba, calvície e os objetos na mão.
- Objeto na mão esquerda do personagem: à direita da imagem em S/SE/SO e à esquerda em N/NE/NO. De perfil vai às costas, atrás do
  corpo. Cestos e coisas pequenas ficam na mão que aparece, na frente.
- Idade:
  - **jovem**: cabelo curto e 1 px mais baixo;
  - **adulto**: a altura da base;
  - **idoso**: cabelo grisalho ou branco e barba branca; o velho também é calvo.
- Cores apagadas, sem o azul e o vermelho das tropas. A cor do povo fica só no cinto (item 26): azul, vermelho e um verde de exemplo [proposta].
- Paleta: das 393 cores das pessoas, 318 ficam fora da paleta aprovada (ΔE00 > 2), porque as roupas, peles e peças têm tons novos. As 42 cores do cervo estão todas na paleta. A ferramenta não troca nada (regra da paleta). Se o usuário aprovar, a paleta cresce com `cores.py paleta`.

| # | item | estado |
|---|---|---|
| 1 | camponês lavrador (adulto): chapéu de palha, barba curta, enxada | refeito (crítico): enxada com lâmina chata de ferro em ângulo reto; a barba curta cobre o queixo e as bochechas de baixo |
| 2 | camponês ferreiro (adulto): avental de couro, barba cheia, martelo | feito |
| 3 | camponês pastor (idoso): capuz, barba branca, cajado | feito |
| 4 | camponês moleiro (adulto): gorro, bigode, saco de farinha no ombro | feito |
| 5 | camponês lenhador (adulto): barba cheia, machado de cabo longo | feito |
| 6 | camponês pescador (adulto): chapéu de palha, vara com linha | feito |
| 7 | camponês carpinteiro (jovem): avental de couro escuro, serrote | refeito (crítico): serrote comprido (8 px), com os dentes no fio |
| 8 | camponês aprendiz (jovem): saco no ombro | feito |
| 9 | camponês monge (adulto): capuz, túnica até o pé | refeito (crítico): a túnica desce numa peça só até os pés, sem as pernas separadas; capuz de pano claro, diferente do cabelo |
| 10 | camponês mercador (adulto): chapéu de feltro, bolsa no cinto | feito |
| 11 | camponês velho (idoso): calvo, barba branca, bengala | feito |
| 12 | camponês caçador (jovem): capuz verde, lebre na mão | refeito (crítico): lebre de cabeça para baixo, com barriga clara e 2 orelhas compridas |
| 13 | camponesa (adulto): lenço | feito |
| 14 | leiteira (jovem): balde | feito |
| 15 | padeira (adulto): touca, pão | feito |
| 16 | tecelã (adulto): vestido lilás apagado, novelo | feito |
| 17 | pastora (jovem): cajado | feito |
| 18 | lavadeira (adulto): lenço, cesto de roupa | feito |
| 19 | curandeira (idosa): capuz, ramo de ervas | feito |
| 20 | vendedora (adulto): lenço, cesto | refeito: vestido ocre e lenço, para se distinguir da moça a 1× |
| 21 | fiandeira (idosa): touca, bengala | feito |
| 22 | moça (jovem): sem avental, flores | refeito: vestido rosado apagado e cabelo claro |
| 23 | moleira (adulto): lenço claro, saco de farinha | feito |
| 24 | ama (adulto): lenço, trouxa de pano | feito |
| 25 | os 24 juntos no chão, S e SE, tamanho real | conferência |
| 26 | cinto na cor do povo (lavrador e camponesa × azul, vermelho, verde) | feito; só na folha, sem PNG separado. O camponês de perfil para L não mostra cinto na base, então pus 2 px à mão (`CINTO_MAO`). |
| 27 | cervo — passo B | feito. S/N: `passo.py` espelha as pernas. L/O: `passo.py` troca os tons. Diagonais: `passo.py` não separa as pernas, então marquei à mão, em retângulos por faixa de linhas, as pernas de cada par (`PERNAS_DIAG`) e fiz a mesma troca de tons. `passo.check` passa nas 8 direções. |
| 28 | cervo — comer | feito nas 8 direções. Perfis e SE/SO: a cabeça gira 90° exatos e o focinho vai ao chão, com o pescoço redesenhado. N/NE/NO: a cabeça desce atrás do corpo e só a galhada aparece na frente. **S, refeito:** a cabeça baixa vista de cima, com a galhada encurtada (uma linha sim, outra não), a testa na frente do peito e a ponta do focinho logo embaixo. É a tentativa nova, e o crítico julga. |
| 29 | cervo — golpeado | feito. É trabalho por linhas no quadro parado, sem cortes: o corpo sobe 1 px e a cabeça com o pescoço tomba para trás aos poucos, até 4 px na galhada. Em S e N tomba para o lado. O pé fica na mesma linha. |
| 30 | cervo — morto | **não consegui** (continua) no nível da base. Deitado de lado pede uma silhueta que o cervo em pé não tem. Recortando e girando, a galhada cai sobre o corpo e vira mancha, e em S/N as pernas abertas parecem um X. Fica na folha só como tentativa. Precisa de uma base do cervo morto gerada pelo usuário. |
| — | (c) 2 aldeias e 2 cidades | **não feito**. É opcional, e preferi deixar (a) e (b) limpos para o crítico. |

Conferido: nada desce abaixo do pé (as peças são cortadas na linha do pé). Linha do pé igual à da base nos 192 quadros das pessoas e nos quadros de passo B, comer e golpeado.

Arquivos:
- `pessoas/<campones|camponesa>-<nome>/rotations/<direção>.png`: 24 × 8, em 32×32;
- `cervo/<passo-B|comer|golpeado|morto>/<direção>.png`: em 48×48.
