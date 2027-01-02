# Tempo novo: as contas refeitas (mecanicista, 2027-01-01)

**Base:** decisão de 2027-01-01 ("Respostas ao 2º parecer", item Tempo), que muda a Q1. Três velocidades e a pausa; saem 5×, 20× e Máx do menu.
Bem perto (zoom `s ≥ 2`, interior aberto ou controlando alguém): **1 dia = 2 min, 1 min ou 30 s**. [proposta] aldeia na tela 1, 2 ou 4 dias/s;
longe 1, 2 ou 4 anos/s; batalha 1, 2 ou 4 s/s. A velocidade acelera tudo junto (andar, trabalhar, lutar, comer).

**Calendário das contas** (o mesmo de `pessoas.md`): 1 dia = 86.400 s; 1 mês = 30 dias; 1 ano = 12 meses = 360 dias. 1 passo do relógio = 1 mês.
Os três botões são chamados aqui de **1×, 2× e 4×** ([proposta]: é o nome que o menu mostra).

## 1. O ritmo em cada distância (valores para a função pura da tarefa 0.3)

| Ritmo | 1× | 2× | 4× | passos (meses) por segundo em 1× | segundos de mundo por segundo de tela em 1× |
|---|---|---|---|---|---|
| Longe (`s < 0,3`) | 1 ano/s | 2 anos/s | 4 anos/s | 12 | 31.104.000 |
| Aldeia na tela (`0,3 ≤ s < 2`) | 1 dia/s | 2 dias/s | 4 dias/s | 1/30 | 86.400 |
| Bem perto (`s ≥ 2`, interior, controlar) | 1 dia em 2 min | 1 dia em 1 min | 1 dia em 30 s | 1/3.600 | 720 |
| Batalha na tela | 1 s/s | 2 s/s | 4 s/s | 1/2.592.000 | 1 |

Em 2× e 4×, multiplicar por 2 e por 4. **Antes** (Q1 = d, 1ª resposta): longe 1×/2×/5×/20× = 12/24/60/240 passos/s e Máx até ~600; aldeia
1 dia/s só em 1×; bem perto 1 dia em ~4 min só em 1×; nas outras velocidades "vale a velocidade escolhida" (o salto de 1 dia/s para ~1.800
dias/s que o crítico apontou, erro A). O mais rápido do menu agora é **4 anos/s = 48 passos/s** (antes 20× = 240 e Máx ~600).

## 2. ⭐ A noite do Dagon (em destaque)

O Dagon "abraça o monólito e fica ali **uma noite**" (`dagon.md` 4). Pela Q2 = (a), a visita na tela segura o mundo no ritmo **bem perto**.
Duas contas, porque o jogo de hoje escurece só uma parte do dia:
- **noite do mundo** = 12 h (meio dia; é o que dava o "uma noite ≈ 2 min" da Q2 com 1 dia em 4 min);
- **escuro na tela** = 30% do dia, se o ciclo de `src/pixel/seasons.ts` (`NIGHT.from 0,6` a `NIGHT.to 0,9`) passar a seguir o dia do mundo.

| | Antes (1 dia em ~4 min) | **1× (1 dia em 2 min)** | **2× (1 dia em 1 min)** | **4× (1 dia em 30 s)** |
|---|---|---|---|---|
| Noite do mundo (12 h) | ~2 min | **60 s** | **30 s** | **15 s** |
| Escuro na tela (30% do dia) | ~72 s | **36 s** | **18 s** | **9 s** |
| Subir da água (`dagon.md` 4: ~10 s em 1×) | 10 s | 10 s | 5 s | 2,5 s |
| Visita inteira (subir + noite, sem contar a caminhada até o monólito) | ~2 min 10 s | **~70 s** | **~35 s** | **~17,5 s** |

**O que isso quer dizer:** a noite caiu para a metade em 1× e fica em **15 s no 4×** (9 s de escuro). É curta para ver quem foge, quem fica e
quem ataca. Não compensei: vai como a **pergunta T1** (bloco 5), no fim deste arquivo.

**Dois achados que a pergunta T1 precisa resolver junto** (já existiam antes do tempo novo; não mudam com ele):
1. **Lutar contra o Dagon é batalha.** Pela regra da batalha (`guerra.md` 4.8.0) e pela Q2, uma luta na tela segura o mundo a 1 s/s. Se a luta
   contra o Dagon seguir essa regra, **a noite de 12 h dura 12 h de tela** em 1× (3 h em 4×).
2. **Os acertos contam em tempo de mundo.** Lança: 2% a cada 2 s de mundo (`guerra.md` 4.8.1, Q3 ⭐). Numa noite de 12 h (43.200 s), cada
   lanceiro dá ~21.600 golpes e acerta ~430. Os "10 acertos para voltar ao mar, 40 para morrer" (`dagon.md` 6) saem com **1 lanceiro** em
   poucos minutos de mundo. A conta só fecha se a luta for no relógio da batalha e a noite durar menos para quem luta (ou se os números mudarem).

## 3. Bem perto: quanto dura cada coisa na tela

| O quê (tempo de mundo) | Antes (1×, 1 dia em ~4 min) | 1× (2 min/dia) | 2× (1 min/dia) | 4× (30 s/dia) |
|---|---|---|---|---|
| 1 hora | 10 s | 5 s | 2,5 s | 1,25 s |
| 1 dia | ~4 min | 2 min | 1 min | 30 s |
| 1 noite (12 h) | ~2 min | 60 s | 30 s | 15 s |
| 1 mês (1 passo do relógio) | ~2 h | 1 h | 30 min | 15 min |
| 1 ano | ~24 h | 12 h | 6 h | 3 h |
| Corpo no chão, 30 dias (`guerra.md` 4.8.2 item 6, tab. 9) | ~2 h | 60 min | 30 min | 15 min |
| "Dormir adianta até de manhã" (`interiores.md`): cada 6 h puladas poupam | ~1 min | 30 s | 15 s | 7,5 s |

**Quanto mais devagar que a aldeia:** bem perto anda **120× mais devagar** que a aldeia no mesmo botão (2 min por dia contra 1 s por dia). O
texto antigo de `pessoas.md` dizia "~360×" para 4 min; o certo era **240×**.

**Atenção para o bloco 2 (não trava o 0):** na rotina, cada hora do mundo vale **5 s de tela** em 1×. A caminhada da casa ao campo, no passo do
sprite, tem de caber na parte do dia da agenda (`pessoas.md` 4). Conferir com a vila montada (`vilas.md`): se a ida ao campo passar de ~1 hora
do mundo (5 s de tela em 1×), a rotina não fecha; é a mesma conta que o tempo antigo já pedia.

## 4. "A velocidade acelera tudo junto": tempos de ação

Antes os tempos de animação eram "de tela", fixos (`caca.md` 4.5 dizia "não aceleram com o relógio"). Pela decisão, **são segundos em 1×** e
se dividem por 2 e por 4.

| Ação | 1× | 2× | 4× | Nota |
|---|---|---|---|---|
| Quadro do andar | 150 ms | 75 ms | 37,5 ms | em 4× ≈ 2,25 quadros de tela a 60 fps: ainda se vê |
| Ataque: parado + golpe | 450 + 250 ms | 225 + 125 ms | 112,5 + 62,5 ms | o golpe em 4× dura ~4 quadros de tela |
| Golpeado | 220 ms | 110 ms | 55 ms | ~3 quadros de tela em 4× |
| Golpe da caça (`caca.md`) | 0,7 s | 0,35 s | 0,175 s | — |
| Dagon subindo | ~10 s | 5 s | 2,5 s | — |
| Avisos da Crônica (1 a cada 30 s; 8 s na tela) | 30 s / 8 s | igual | igual | é interface, **não muda** |

## 5. Batalha

| O quê | Antes | 1× (1 s/s) | 2× (2 s/s) | 4× (4 s/s) |
|---|---|---|---|---|
| Batalha-alvo, 120–300 passos (`guerra.md` 4.8.0) | 2–5 min em 1× | 2–5 min | 1–2,5 min | 30–75 s |
| Golpe de Alto, 25 × ~30 (~3,5–4 min em 1×) | 3,5–4 min | 3,5–4 min | ~1,75–2 min | ~53–60 s |
| Guerra aberta, 50 × ~25 (~3,5 min) | 3,5 min | 3,5 min | ~1,75 min | ~53 s |
| Protótipo 500 × 500 (161 passos) | 2 min 41 s | 2 min 41 s | ~1 min 20 s | ~40 s |

Os critérios "**≥ 2 min de tela**" (bloco 4.3; cenário 2.1) continuam **medidos em 1×**, pelo relógio da batalha (passos ≥ 120), sem relógio real.

**Saiu:** "de perto em 5× ou mais, a batalha é calculada como de longe". Agora, **na tela (s ≥ 0,3)** a batalha é sempre desenhada e segura o
mundo no ritmo de batalha do botão; **longe (s < 0,3)** ela é calculada no ajudante, sem desenho ([proposta] minha: abaixo de 0,3 o globo fica
limpo, então não há o que ver; pergunta se o usuário quiser outra coisa).

## 6. Aldeia na tela e longe

| O quê | Antes | 1× | 2× | 4× |
|---|---|---|---|---|
| Aldeia: 1 mês | 30 s | 30 s | 15 s | 7,5 s |
| Aldeia: 1 ano | 6 min | 6 min | 3 min | 1,5 min |
| Aldeia: corpo no chão (30 dias) | "30 s em 1× de perto" (errado: era a aldeia) | 30 s | 15 s | 7,5 s |
| Longe: 1 mês | 83 ms | 83 ms | ~42 ms | ~21 ms |
| Longe: batalha grande segura a data | ~0,1 s | ~0,1 s | ~0,1 s | ~0,1 s (o passo espera o ajudante; `canStep`) |

## 7. O cenário "A última aldeia" (`cenario-ultima-aldeia.md`)

| Marco do cenário | Tempo de mundo | Aldeia 1× | Aldeia 2× | Aldeia 4× | Longe 1× |
|---|---|---|---|---|---|
| Incursão de Alto | nos 2 primeiros meses | até 60 s | até 30 s | até 15 s | até 0,17 s |
| Visita certa do Dagon | entre os anos 2 e 5 | 6–30 min | 3–15 min | 1,5–7,5 min | 1–5 s |
| Objetivo "Sobreviver" | 30 anos | 3 h | 1,5 h | 45 min | 30 s |
| Objetivo "Paz" | 10 anos | 1 h | 30 min | 15 min | 10 s |
| "Jogar 30 min" (teste do bloco 6) | — | 5 anos | 10 anos | 20 anos | — |

Na aldeia em 1× nada mudou (continua 1 dia/s). O que muda é o 2× e o 4×, que antes "valiam a velocidade escolhida" (5×, 20×: muito mais rápidos).

## 8. O que pode parecer travado bem perto (para a tarefa 0.3 listar e mostrar)

Bem perto em 1×, **um passo do relógio (1 mês) leva 1 hora de tela**. Tudo o que o jogo de hoje conta em passos fica parado esse tempo:
- meteoro: a rocha cai em `ENTRY_TICKS = 12` passos (`src/world/disasters/meteor.ts`) = **12 h de tela** bem perto em 1×; 6 min na aldeia;
  e `meteorFallTicks` usa as velocidades 5 e 20, que saem;
- tsunami: +3 passos (`tsunami.ts`) = 3 h de tela bem perto;
- fogo, seca, clima, estações, marcas de desastre: andam uma vez por passo (por mês);
- o poder que "roda a partir do próximo passo" (`disasters/index.ts`, `start`): até 1 h de espera bem perto.

A 0.3 não conserta isso por conta própria: **lista, mede e mostra ao usuário** (parada de design, regra 9). Já era assim com 1 dia em 4 min (2 h).

## 9. Pergunta T1 (bloco 5) — a noite do Dagon

**T1. Quanto dura a visita do Dagon na tela?** Hoje, pela conta acima: 60 s em 1×, 30 s em 2×, 15 s em 4× (escuro: 36, 18, 9 s). A resposta
também tem de dizer o que acontece **quando alguém luta contra ele** (achados 1 e 2 da seção 2).
- (a) **Aceitar como está.** A noite dura 60 / 30 / 15 s; a luta contra o Dagon usa o relógio da batalha só **enquanto há golpe**, e volta ao
  ritmo bem perto entre um golpe e outro. Custo: nenhum trabalho a mais; em 4× a visita quase não se vê; a luta fica picotada.
- (b) **A visita na tela prende o ritmo na mínima** (1 dia em 2 min) em qualquer botão: a noite sempre dura 60 s. Custo: pequeno; o botão
  2×/4× não vale durante a visita (contra "acelera tudo junto", que é decisão sua).
- (c) **A visita tem relógio próprio, como a batalha:** a noite do Dagon dura um tempo fixo de tela em 1× (ex.: 2 min, como a Q2 dizia), 1 min
  em 2×, 30 s em 4×; a luta contra ele acontece dentro desse relógio, com os acertos contados nele (10 e 40 continuam valendo). Custo: médio,
  um 5º ritmo; em 1× o mundo anda à metade do ritmo bem perto só durante a visita.
- (d) **O Dagon fica mais de uma noite** (ex.: do anoitecer ao amanhecer seguinte, 3 noites), com o ritmo bem perto. Custo: pequeno; muda a
  mecânica (mais noites de lua minguante = mais perda de sanidade) e afasta-se do "uma noite".
- (e) **Só a luta muda:** a noite fica como em (a), e atacar o Dagon abre uma batalha comum (1 s/s) com duração-alvo de 1 a 2 min; ao fim, ele
  volta ao mar ou morre, e a noite continua bem perto. Custo: médio; a conta dos acertos (10/40) é refeita para o relógio da batalha.

Sem ⭐: a escolha muda o clima do encontro mais raro da fatia. Trava: **bloco 5**.
