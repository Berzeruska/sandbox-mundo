# Água: onde se constrói, onde se anda, onde se nada (regra única)

**Situação:** 1ª versão do mecanicista (2027-01-01). **Base decidida:** `docs/decisoes.md`, 2027-01-01, "Respostas ao 2º parecer", item Água.
O que está marcado **[proposta]** é sugestão do orientador ou minha; o resto é decisão do usuário. Código: **bloco 2, tarefa 2.0a** de
`docs/fatia-especificacao.md` (não entra no bloco 0 nem no 1).

## 1. O que é
Um **componente só** responde duas perguntas sobre um lugar do chão:
1. **"Pode construir aqui?"** — para uma construção inteira (casa, paliçada, praça, roça, monólito...).
2. **"Aqui se anda ou se nada?"** — para um ser num ponto.

**Casas, vilas, pessoas, bichos e soldados consultam essa regra; ninguém decide por conta própria** (decidido). Nenhum outro arquivo do jogo
pode ter o seu próprio "isto é água?".

## 2. Para que serve no jogo
A aldeia fica na terra e o mar fica mar: nenhuma casa flutua, ninguém caminha sobre o rio, o soldado que cai no vau nada e fica lento. Quando
a água sobe (enchente, tsunami, degelo, o relevo rebaixado por deus), o mundo reage de um jeito só e previsível: o jogador entende por que a
casa se perdeu e para onde os moradores foram.

## 3. Como funciona

### 3.1 O que conta como água
- Chão abaixo do nível do mar (hoje `WorldState.isWater` em `src/world/state.ts`, na célula do mundo).
- **Chão com água por cima** nos estados do chão de hoje: `Flooded` (enchente), `Lake` (lago), `Surge` e `Wave` (tsunami), `Meltwater` (degelo)
  (`src/pixel/fields.ts` já os trata como água ao desenhar).
- **Rios e lagos** da maquete: `computeHydro` em `src/pixel/rivers.ts` (lógica pura, sem desenho; o comentário diz "só para o desenho", mas
  `src/world/war.ts:445` já o usa na conta). [proposta técnica] a regra usa essa função pura (ou uma cópia dela em `src/world/`), **nunca** o
  que foi desenhado na tela (regra 5: a simulação não depende da renderização).
- [proposta técnica] **"Pode construir?" é sempre respondido na grade fina** (a do pixel do chão), de perto ou de longe, e o lugar aprovado fica
  **guardado** (a casa não é conferida de novo a cada vez que a câmera muda). A célula grossa do mundo serve só para a conta de longe do
  nível 1 (ex.: onde uma aldeia pode nascer), nunca para a caixa de uma construção. Assim perto e longe nunca discordam sobre a mesma casa.

### 3.2 "Pode construir aqui?" (decidido)
- **Não se constrói em cima da água.**
- **Confere o terreno embaixo da construção INTEIRA, não só o centro** (decidido). A construção leva a sua **caixa de chão**: a área do chão que
  ela ocupa. [proposta] para a casa medieval, a caixa é a do térreo/interior (a maior das duas: ~44 px do chão de largura de frente, pelas notas
  do artista em `docs/sprites/limpezas/interior/notas.txt`) e a profundidade da base de pedra; o artista grava a caixa no `.json` de cada
  construção (mesmo lugar das caixas do cervo e da máscara do morto, tarefa 1.2). O telhado e o beiral **não** contam (são ar).
- **Resposta sim só se nenhum pixel do chão da caixa for água.** Um pixel de água = não.
- **Exceção: plataforma e barco** (decidido). Nesta fatia não existem ([proposta], `vilas.md`): a exceção fica escrita, sem código.
- [proposta] A mesma pergunta serve para o jogo (gerador da vila, cenário, "pôr" do menu) e para deus (se o usuário puser uma casa pela mão,
  no futuro): o menu mostra a caixa em vermelho onde não pode.

### 3.3 "Aqui se anda ou se nada?" (decidido: todo ser que entra na água nada)
| Ser | Na água | Fonte |
|---|---|---|
| Qualquer ser de terra (pessoa, soldado, cervo) | **nada** | decidido |
| Quem **voa** | não nada (passa por cima) | [proposta] |
| Quem está **em barco ou plataforma** | não nada | [proposta]; não existem na fatia |
| Ser da água (peixe, baleia; o Dagon na água) | está no lugar dele | [proposta]: é o caso normal dele, não "nadar" |

**Como se nada** ([proposta], sem imagem nova): o **mesmo sprite cortado na linha da água**, com uma **ondinha** em volta, e **mais devagar**.
[proposta minha] velocidade a nado = metade da velocidade a pé; a ondinha é desenho do jogo (como o sangue): não entra na simulação.

**Até onde um ser de terra entra** ([proposta]): só para **atravessar trecho curto, com a outra margem perto**. **Ninguém atravessa oceano a
nado.** Quanto é "curto" é a **pergunta A1** (seção 9). O caminho (quem procura rota) pergunta à regra se o trecho de água entre as duas margens
é curto; se não for, a água é parede para esse ser.

### 3.4 Quando a água chega onde já há coisa
- [proposta] **Água que cobre uma casa: a casa se perde e os moradores saem** (vão para a casa livre mais perto da mesma aldeia; sem casa, ficam
  ao relento, com o sentimento "frio" de `pessoas.md` 4). A perda entra na Crônica com a causa ("por quê?": "a enchente cobriu a casa").
- [proposta minha] "Cobre" = **metade ou mais** dos pixels da caixa de chão viram água. Menos que isso, a casa fica (molhada, sem efeito na fatia).
- Ser que está no chão quando a água chega: passa a nadar e procura a margem mais perto (3.3).

## 4. Com o que se liga
- **Vilas** (`vilas.md`): o gerador só põe casa, praça, estrada e roça onde a regra diz "pode construir".
- **Pessoas** (`pessoas.md`): rotina e caminho; a casa perdida tira a cama e o baú.
- **Caça e cervo** (`caca.md`, bloco 3): o cervo nada na fuga; o caçador também.
- **Guerra** (`guerra.md`, bloco 4a): a marcha e a batalha param ou desaceleram no vau. `src/pixel/armies.ts` já tem um `water(cell, dx, dz)`
  próprio, que desvia o desenho da água: passa a consultar a regra única.
- **Dagon** (`dagon.md`, bloco 5): sobe da água (está no lugar dele); ao sair para a terra, anda.
- **Relevo de deus** (menu, tabela 2.1 da fatia): rebaixar ou pôr água sob uma casa passa pela regra 3.4.
- **Salvar** (`salvar.md`): nada novo a guardar; a regra lê o chão.

## 5. Quem decide "é água" no código de hoje (para a tarefa 2.0a trocar)
Lido em 2027-01-01 (só leitura): `isWater` aparece em `src/world/people.ts` (9 vezes: onde nasce aldeia, roça, rota), `src/world/war.ts` (4),
`src/world/disasters/` (vários), `src/input/tools.ts` (4), `src/sim/core.ts` (2), `src/world/plates.ts`, `climate.ts`, `generation.ts`,
`tectonics.ts`; `src/pixel/armies.ts` tem o seu `water()`; `src/pixel/villages.ts` põe as casas sem perguntar nada (lugares fixos).
**Na fatia, trocam para a regra única os que as pessoas, vilas, bichos e soldados usam** (`people.ts`, `war.ts`, `armies.ts`, `villages.ts`,
`herds.ts`). Os da geologia e do clima (placas, clima, geração) **não** mudam: eles não perguntam "posso construir/andar", eles criam o mar.

## 6. Números iniciais ([proposta])
| O quê | Valor |
|---|---|
| Pixels de água na caixa para não construir | 1 (decidido: a caixa inteira) |
| Pixels de água na caixa para a casa se perder | ≥ 50% |
| Velocidade a nado | 0,5 × a pé |
| Trecho máximo a nado | pergunta A1 |

## 7. O que pode dar errado
| Problema | Defesa |
|---|---|
| Alguém decide "é água" por conta própria | teste: nenhum arquivo das pessoas, vilas, bichos e soldados chama `isWater` direto (só a regra) |
| Casa com a ponta sobre a água | teste: caixa com 1 pixel de água → "não pode" (e a mesma caixa toda em terra → "pode") |
| Perto ≠ longe | "pode construir?" é sempre na grade fina e o lugar fica guardado; teste: a mesma caixa dá a mesma resposta com a câmera perto e longe |
| Casa sobre o rio | o rio (`computeHydro`) conta como água; teste: caixa que pega 1 pixel de rio → não pode |
| Pessoa presa no meio da água | quem nada procura a margem mais perto; passa o trecho máximo → volta |
| Enchente apaga a aldeia inteira de uma vez | a casa só se perde com ≥ 50% coberta; os moradores vão para a casa livre mais perto |

## 8. Sprites
**Nenhum novo** ([proposta]): o nadar é o sprite cortado na linha da água + ondinha desenhada pelo jogo. Plataforma e barco ficam para depois
(não há base; entram na lista do artista, `docs/lista-sprites.md`, se o usuário quiser).

## 9. Pergunta
**A1. Até quanto um ser de terra atravessa a nado?** (trava o **bloco 2**, tarefa 2.0a; a regra geral é decidida, o número não)
- (a) ⭐ **Só rio e vau:** até ~20 px do chão de água (menos que meia casa). Custo: nenhum; o mar e o lago grande são parede.
- (b) **Até ~1 casa** (~45 px do chão). Custo: nenhum; atravessa lago pequeno.
- (c) **Até ~3 casas** (~130 px do chão), e só se a outra margem estiver à vista. Custo: pequeno (procurar a margem); braço de mar estreito passa.
- (d) **Pelo cansaço:** o ser nada enquanto tiver fôlego (ex.: 1 hora do mundo = 5 s de tela bem perto em 1×); se não chegar, volta. Custo:
  médio (mais um número por ser); a distância muda com a velocidade de cada um.
- (e) **Só fugindo ou caçando:** na rotina ninguém entra na água; só quem foge (Dagon, batalha) ou persegue atravessa, até ~20 px. Custo:
  pequeno; a água vira cena de perigo, não de caminho.
