# Relatório da noite — 2027-01-02 (até 8h)

Atualizado a cada tarefa, no mesmo commit. Fila (ordem do usuário): 1 medições oficiais 0.1a/0.2 → 2 0.1b, 0.3 (com Máx da geologia), 0.4, 0.5 →
3 lote 1 do artista + crítico → 4 bloco 1 (cena de prova, só aprovados) → 5 Terra real (especificação + teste em branch separado) → 6 lote 2, duas
aldeias e duas cidades → 7 feudo (plano da cidade; construções com interiores a partir de `docs/sprites/feudo/`) → 8 partes do bloco 2 sem escolha pendente.

## Feito (commit e prova)
1. **Medições oficiais 0.1a e 0.2** (máquina livre, 23h58–00h23). Prova: `docs/testes/bloco0-passo/oficial.md`, `docs/testes/bloco0-memoria/oficial.md`.
   - Passo do relógio, pior: 232 ms (longe, Máx), 175 (20×), 129 (5×), 69 (1×), 21 (aldeia 1×), 116 (aldeia 5×). Meta: 16 ms.
     Mais frequente: o ano das pessoas de hoje (até 106 ms; a fatia troca esse sistema no bloco 2). Maiores: recomposição das placas aplicada
     (chão e povos andando com a placa, até 149 ms), inverno de impacto no relógio (140 ms), pinceladas refeitas (33), camadas por cima (23).
   - Memória do jogo: mundo novo 310 MB, de perto 317 MB (passam); depois de 1.014 / 2.029 / 3.030 / 4.043 anos no Máx: 432 / 478 / 461 / 498 MB
     (**acima de 400**, só depois de séculos: registrado em `bugs.md` e seguindo, como mandado).

2. **Terra real — especificação** (`docs/mecanicas/terra-real.md`, resumo `docs/resumo/terra-real.md`; mecanicista). Mapa de hoje dos PaleoDEMs
   (Scotese e Wright, 0,1°, CC BY 4.0, crédito na tela); giro das placas do PALEOMAP (CC BY 4.0; falta confirmar o arquivo `.rot` no zip).
   Mundo montado de trás para a frente: as placas de hoje giram de volta até a Pangeia e um progresso único as leva ao mapa de hoje, velocidade
   chega a 0 num passo certo. ~7–10 min de tela no Máx. Sem dependência nova (script roda uma vez, ~1,2 MB). Fatia na costa atlântica da Europa
   (sugestão: foz do Loire). Teste em branch separado `teste-terra`: plano no documento. Crítico: feito (item 4).

3. **Plano da cidade e do feudo** (`docs/mecanicas/feudo.md`, resumo `docs/resumo/feudo.md`; `vilas.md` atualizado; mecanicista). Tamanho pela
   população (degraus sugeridos 80 / 300 / 1.000), castelo só em sede de senhor; ordem de montagem com medidas tiradas do kit e da referência;
   12 regras testáveis (`planoDoLugar`: nunca sobre água, rua ou casa; toda casa alcança a rua; mesma semente, mesmo lugar); plantação em três
   faixas sem mudar a conta de comida; obediência com um dado novo só ("obedece a quem"), o resto nas contas de `guerra.md` e do `05`.
   Falta no código: altura fina e sentido do rio.
4. **Crítico em Terra real e feudo** (`docs/resumo/parecer-critico-terra-feudo.md`): 4 erros que travavam e 10 observações, todos corrigidos
   (mapa da Pangeia sem buracos com regra por idade do fundo do mar; sem recomposição depois de chegar; declive com unidade; guarnição no castelo).

5. **Lote 1 do artista — 1ª versão** (`docs/sprites/lote-1/`, folha única numerada, 34 itens): cores de tropa azul e vermelho sobre os
   originais (itens 1–8, 4 soldados, lanceiro nos 6 conjuntos; só o tecido muda, conferido por código); reduzidas (9–23) e faixas de zoom (24–34).
   Reduzidas refeitas à mão (quadro parado, 8 direções): itens 9–16 (4 soldados × 2 cores) e 17–18 (camponês, camponesa) —
   **crítico: reprovou na 1ª olhada (olhos, escudo quadrado, espada "garfo", arco sem contorno, pixels soltos); corrigidas; na 2ª, todas PASSAM**. Continuam
   "não consegui": 19 cervo (SE, SO, NE abaixo da base), 20 casa (lucarna e enxaimel), 21–23 Dagon, castelo, portão (automáticos, sem tempo).
   **Itens 19–23 (2 rodadas de crítico):** 19 cervo e 20 casa PASSAM; 21 Dagon (pontos soltos, cabeça sem o olho grande, sem braços nas
   vistas 4 e 6), 22 castelo (vista 3 com linhas cruzadas, muralhas sem ameias) e 23 portão (vista 4 sem muro; grade passa) ficam **"não
   consegui"** por enquanto — usados só de 1/8 a 1/16 do zoom; nova tentativa se sobrar tempo.
   Folha dividida em `folha-1.png` a `folha-3.png`. Ferramenta `scripts/sprites/lote1_mao.py` (desenhos em `scripts/sprites/mao/`).
   **Crítico: os itens 1–8 (cores de tropa) PASSAM**, 144 quadros comparados pixel a pixel; o vermelho do arqueiro a 1× é o mais fraco dos quatro.

6. **0.1b, parte 1** (programador): a recomposição das placas, o inverno de impacto e a prévia do clima saíram do passo e viraram trabalho em
   pedaços de até 8 ms por volta do laço (`src/core/steps.ts`), com índice "placa × referência → células" (`src/world/cell-keys.ts`). Prova:
   mesmo estado (hash igual ao código antigo em 14 mil passos) e teste "pedaço a pedaço = tudo de uma vez" (`tests/sim/recomp-paint.test.ts`);
   check com 652 testes. Preliminar (Máx): chão e povos 149 → 15 ms; pinceladas 33 → 19; camadas 23 → 5; clima 140 → 69; pior passo 232 → 107
   (o que sobra é o ano das pessoas de hoje, trocado no bloco 2).
   **Parte 2:** mar no inverno, pinceladas, remendos das 6 faces e cópia da maquete em pedaços; relevo dos desastres repintado no fim da volta
   (passando de 12 ms, o resto vai na volta seguinte). Volta fora do passo em Máx/20×: 82/69 → 19/17 ms. Mesmo estado (hash igual).

7. **Teste da Terra real** (branch `teste-terra`, commit `4f33368`; `docs/testes/terra-real.md` lá). Dados baixados fora do repositório:
   PaleoDEM 0,1° (zenodo 5460860, CC BY 4.0, 207 MB) e PaleoAtlas v3 (zenodo 10596610, CC BY 4.0, 58 MB, o `.rot` existe). Script
   `scripts/terra/preparar.ts` (8 s) grava 1,18 MB; funções em `src/world/terra.ts` com 18 testes (check: 667 testes). Em p = 1 o mapa é o de
   hoje em 100% das células; caminho máximo 84,8° (Índia), ~116 mil passos ≈ 10 min no Máx; `terraMap` 258–302 ms no Node (precisa ir em pedaços
   ou no ajudante). Natal e Douala a 2,3° em 200 milhões de anos (a Pangeia fecha).

8. **Lote 2 do artista** (`docs/sprites/lote-2/`, folhas 1–5, `lista.md`; commit `d8de514`): 12 camponeses e 12 camponesas (profissão,
   idade, cabelo, barba, roupa civil apagada; cor do povo só no cinto, item 26: azul, vermelho e verde [proposta]); cervo: passo B, comer,
   golpeado, morto. **Crítico:** passam 19 das 24 pessoas (2, 3, 4, 5, 6, 8, 10, 11, 13–24), o passo B (27) e o golpeado (29) do cervo;
   reprovam 1 lavrador (enxada sem lâmina), 7 carpinteiro (serrote parece machadinha), 9 monge (sem túnica até o pé), 12 caçador (lebre parece
   raquete), cervo comer (S e NE) e morto (pede base nova do cervo deitado). Cores novas: rampas coerentes, nada destoa.
   **Após a correção:** 1, 7, 9, 12 e 20 × 22 PASSAM; cervo comer NE e NO PASSAM; comer S (focinho não chega ao chão) e morto seguem reprovados.
9. **Duas aldeias e duas cidades** (`docs/sprites/vilas/`, folhas 1–4, `lista.md`, commits `414f5e8`, `fa113a0`): aldeia 1 (rua reta), aldeia 2
   (rua seguindo o rio), feudo pequeno (castelo, muro, portões), cidade maior (145 casas). Peças não aprovadas com tracejado rosa; nada sobre a
   água. **Crítico: as 4 reprovam** (aldeia 1 e cidade leem como grade; casas encostadas; buraco no muro do feudo; castelo encaixado no muro
   parece portaria; um portão só para 145 casas). A aldeia 2 é a mais viva. Nova rodada na fila.
10. **Construções do feudo** (`docs/sprites/feudo-construcoes/`): folha 2 = lista "precisa de base" com 12 construções do kit (imagem do kit,
   medida em pixel do chão, vistas e interior pedido; medida da ponte é proposta). Folha 1 = interior do castelo (salão e guarnição, vista de
   frente) **"não consegui"**: fica plano e não segue as torres. Sugestão do artista: gerar a base do interior pelo "New state" do PixelLab a
   partir do castelo aprovado, como foi com a casa.

11. **0.4 e 0.5** (commit `0e30159`, junto no rumo-novo): `src/sim/battle.ts` (vindo do teste das 200 mil) com `advanceBattle`: de perto
   1 passo de combate por chamada, de longe em 1× 30 passos [provisório, técnico], no máximo a batalha inteira; teste 3.7: batalha de 1.000
   soldados dá o mesmo resultado nas três vistas e em fatias irregulares. `src/sim/save/`: retrato versão 1 (ano, mês, segundo do mês, fração;
   partes em ordem fixa; código de conferência; recusa arquivo corrompido ou de outra versão); causa em todo fato da Crônica ("causa não
   registrada" quando falta); ida e volta byte a byte do retrato vazio e do cheio (6 casos). Check: 86 arquivos de teste passando.
   Falta ligar ao motor: as chamadas da Crônica em `core.ts`, a fração do relógio e o estado dos sorteios (anotado em `salvar.md` §9).

## Falhou ou ficou pela metade
- **Terra real, defeito grave:** a idade do fundo do mar sai da profundidade; o talude só existe em p = 1 e os continentes viajam com um anel falso de −5.000 m; em p = 0,999, 6,25% do planeta fica descoberto e 6% das células mudam > 100 m no último passo. Conserto: a grade de idade real (Seton 2020, zenodo 6782543, CC BY 4.0, 915 MB), não baixada. Também: em p = 0 só 94,8% da crosta continental aparece; a Antártida sai meio alagada (dado sem gelo). Não medidos: tela e memória no Firefox (ligar ao jogo espera a aprovação da mecânica).
- 0.1b ainda não fecha 16 ms: repintura de um relevo grande de desastre (18–35 ms), pinceladas (15–34); **a data para ~0,2 s a cada recomposição no Máx** (espera média 181 ms, pior 244). Parte 3 em andamento.
- Memória acima de 400 MB depois de séculos (ver item 1); conserto obrigatório antes de sair da fatia.
- **Não começados esta noite:** 0.3 (ritmo do tempo e Máx só na geologia), bloco 1 (cena de prova, depende da 0.3 porque mexe no menu),
  partes do bloco 2. O limite de uso parou tudo de 4h35 a 6h50.
- Lote 1, itens 21 Dagon, 22 castelo e 23 portão (reduzidas) e lote 2, cervo comer S e morto: "não consegui" depois de 2 rodadas.
- Vilas: as 4 reprovadas na 1ª rodada; 2ª rodada em andamento no fim da noite.

## Decisões [provisórias] e perguntas
- **Terra real (TR-Q1 a Q5, em `docs/mecanicas/terra-real.md`):** Q1 quando o cenário começa (⭐ depois da chegada ao mapa de hoje); Q2 o que fazem as
  ferramentas de placa (⭐ empurrar/rachar tira o mundo do caminho, com aviso); Q3 de quando parte a abertura (⭐ 200 milhões de anos, botão "ir
  para hoje"); Q4 qual costa (⭐ foz do Loire); Q5 quão fiel é o caminho (⭐ um giro direto por placa).
- **Feudo (F1 a F5, em `docs/mecanicas/feudo.md`):** limiares de tamanho; quando nasce o castelo; moinho e ponte × regra da água; uma ou
  duas colheitas; para que servem as duas cidades na fatia; **F6** paliçada de Vau (o feudo diz que aldeia não tem paliçada; `vilas.md` e a
  fatia põem paliçada em Vau).
- **[provisório] 0.4:** de longe em 1×, a batalha avança 30 passos de combate por volta (escala de tempo da batalha ainda em aberto; trocar é
  mudar um número).
- **[provisório] lote 2:** cinto verde como 3ª cor de povo (além de azul e vermelho).
- **Bases que só você pode gerar** (base nova por nós é proibida): cervo morto (deitado); interior do castelo (⭐ "New state" do PixelLab a
  partir do castelo aprovado, como a casa); as 12 construções da folha `docs/sprites/feudo-construcoes/folha-2.png` (igreja, taverna, moinho,
  ferraria, paliçada e outras, com as medidas pedidas).
- **Terra real, grade de idade do fundo do mar:** (a) ⭐ baixar a grade Seton 2020 (915 MB, CC BY 4.0, fora do repositório; só 1–2 MB vão para
  o jogo); (b) fundo do mar por regra de idade aproximada (mais leve, defeito continua menor); (c) deixar como está.

## Imagens para aprovar (numeradas)
- **Lote 2** (`docs/sprites/lote-2/`): itens 1–24 (pessoas), 27 (passo B do cervo), 28 comer em 7 direções (sem S), 29 (golpeado do cervo). Cinto na cor do povo (26): azul, vermelho e verde [proposta].
- **Lote 1, itens 1–8** (cores de tropa), **9–18** e **19–20** (reduzidas à mão, quadro parado; passaram no crítico); 21–23 vêm marcados "não consegui": `docs/sprites/lote-1/folha.png` e `lista.md`. Pergunta junto: o comandante azul
  tem a pluma vermelha da base (tons da rampa do povo vermelho); ⭐ pintar a pluma de azul no comandante azul, ou deixar como a base.

## O que testar no notebook
Abra a prévia, feche tudo o mais, e use "Medir desempenho" no fim.
1. **Máx com placas andando (0.1b).** Mundo novo, velocidade Máx, deixe 5 min. Certo: a data anda sem parar, o globo gira liso, continentes
   mudam de forma aos poucos. Defeito: travada de mais de ~0,2 s a cada mudança de placas (já sei que ainda existe; diga se incomoda) ou
   travada maior que isso.
2. **Meteoro grande (inverno de impacto).** Jogue um meteoro grande em 20×. Certo: o mar e o frio mudam sem o jogo travar. Defeito: pausa
   visível no impacto ou nas semanas seguintes.
3. **Pincel de relevo grande** em 20× e 1×. Certo: pinta sem soluço. Defeito: soluço a cada pincelada.
4. **Mesma semente, mesmo mundo.** Abra duas vezes com a mesma semente, 2 min em 20×. Certo: mundos iguais. Defeito: qualquer diferença.
5. **Medir desempenho** (no fim). Certo: nenhum quadro > 50 ms e memória ≤ 400 MB no começo. Defeito: qualquer um desses.
6. **Imagens** (não estão no jogo; abrir as folhas no GitHub): lote 1 (`docs/sprites/lote-1/folha-1..3.png`), lote 2 (`docs/sprites/lote-2/`),
   vilas (`docs/sprites/vilas/`), construções do feudo (`docs/sprites/feudo-construcoes/`). Aprove pelos números.

## Prévia
- https://berzeruska.github.io/sandbox-mundo/previa/rumo-novo/ (publicada a cada push do `rumo-novo`)
