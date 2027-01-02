# Bugs

Formato: data — como reproduzir — causa — correção — commit.

## 2026-10-16 — Vale de rifte entre duas montanhas fica com neve (celular, `9d5f101`)

- **Como reproduzir:** Elevar numa fenda entre dois continentes que se afastam (correção 1); o vale
  que se abre entre as duas montanhas pintadas aparece com neve.
- **Causa provável (a confirmar):** o fundo do vale fica só 300–800 m abaixo das bordas; entre
  montanhas altas ele continua acima da linha de neve.
- **Correção:** na T7 (clima e neve), por decisão do usuário. Feito em 2026-10-17: neve e geleira de
  montanha só com chuva ≥ 250 mm; o vale (mais baixo, 2–5 °C mais quente, e na sombra de chuva das
  bordas) tende a ficar sem neve. **Confirmar no celular** (lista do fim do bloco Minerais e clima).

## 2026-10-16 — "Elevar" numa fronteira de placa forma um buraco (celular, `c0660ea5`)

- **Como reproduzir:** semente `terra`, Elevar na fronteira entre duas placas em terra, placas 100%,
  tempo 20×. Em ~2 recomposições, uma linha azul-escura de 1 célula atravessa o morro e a cordilheira.
- **Causa:** fenda entre dois continentes que se afastam vira fundo oceânico (−2.500 m) já na primeira
  célula aberta; um rifte de verdade começa como vale. Detalhes em `docs/M2-especificacao.md`
  ("G2 — Teste no celular").
- **Correção:** vale de rifte até 3 células de largura; rifte parado fica como vale (`9d5f101`).

## 2026-10-16 — Placas no máximo travam o tempo (celular, `c0660ea5`)

- **Como reproduzir:** placas 100%, tempo 20×: a data para ~1 s a cada ~3,6 s.
- **Causa:** a recomposição (~1 s no celular) segura o worker do relógio, e o relógio só recupera
  0,25 s depois. Custo medido em `docs/M2-especificacao.md` ("G2 — Teste no celular").
- **Correção:** recomposição no ajudante 2 com memória compartilhada (correção 2); no notebook, 240
  passos/s com placas 100% e "relógio esperou 0 ms". Falta confirmar no celular (fim do Bloco G).

## 2026-10-15 — Continentes migram dos trópicos para os polos e a deriva morre (celular, `d36c156b`)

- **Como reproduzir:**
  - Semente `terra`, placas 100%, tempo 20×, 10 min de jogo.
  - A terra acima de 60° vai de 1% para 26%; a latitude média, de 23,5° para 36,2°.
  - Entre 6 e 10 min, todas as placas continentais entram num único grupo soldado.
  - A velocidade relativa média nas fronteiras cai de ~0,7 para 0,05–0,24.
  - Números das 5 sementes no Bloco G de `M2-especificacao.md`; mapas em
    `docs/img/m2-deriva-10min-*.png`.
- **Investigação (descartado):**
  - Movimento em lat/lon ou em coordenada de face: o movimento é rotação rígida em torno de um polo
    de Euler, e a latitude segue a conta exata com menos de 1° de diferença até as primeiras soldas.
  - Costuras do cubo: com todas as placas no mesmo eixo, cruzando várias faces, a fração de terra fica
    constante e a latitude bate com a conta em 3 min.
- **Causa:**
  - Os eixos iniciais em "balão" mandam as placas por grandes círculos que, com a Pangeia no equador,
    passam pelos polos.
  - Os eixos nunca mudam.
  - A solda é permanente e transitiva e congela a terra no meio da dispersão.
  - Achado junto: placas sem movimento relativo nenhum se soldam (6 soldas em 3 min no teste das
    costuras), porque o consumo de crosta por arredondamento conta como frente de colisão.
- **Correção (G1):**
  - A frente de colisão só conta com aproximação de verdade.
  - O contador de colisão desce sem frente.
  - Suturas somem sem contato continental.
  - Os grupos ganham polo de Euler novo a cada estágio.
  - Guarda polar a 65°, também na dispersão inicial (que encurtou para 20–25°).
  - Crosta consumida que ainda aparece em outra célula não morre mais (o "vazamento" de continente
    pela divisa).
- **Resultado:**
  - Na `terra` (N = 128), a terra acima de 60° aos 10 min caiu de 26% para 9,5%.
  - No teste das costuras, 0 soldas.
  - Testes em `tests/world/drift-latitude.test.ts`.
  - O G1 foi aprovado pelo usuário no celular (relatório `bcfba4b2`).
- **Correção (G2):** ciclo de Wilson. O supercontinente racha depois do mandato, e a deriva não
  morre: em 15 min, nas 5 sementes, um grupo só dura no máximo ~2,5 min.
- **Pendente:** confirmar o G2 no celular.

## 2026-10-15 — Lagos e costas com bordas retas, cantos de 90° e formas em V (celular)

- **Como reproduzir:** no celular do usuário, usar Rebaixar com pincel 29 (perto das bordas entre
  faces do cubo fica mais evidente). Surgem lagos/costas com bordas perfeitamente retas, cantos em
  90° e, perto de um canto do cubo, formas em V.
- **Investigação (descartado):**
  - Emenda na geração/clima: diferença média de elevação entre vizinhos dentro da face 42 m vs.
    entre faces 49 m; troca de bioma 2,8% vs. 2,3%. Sem emenda.
  - Pincel cortado na borda ou quadrado: pincel 29 sobre a borda das faces 0/4 mudou exatamente as
    3.344 células do círculo (faces 0 e 4), e sobre o canto as 3.264 (faces 0, 2 e 4), nenhuma fora
    do raio. Os **dados** sempre estiveram certos; o pincel já era um círculo na esfera.
- **Causa:** no desenho. Depois de cada pincelada, só um retângulo por face era reenviado à GPU,
  lido direto do array completo com `UNPACK_ROW_LENGTH` + `UNPACK_SKIP_PIXELS/ROWS` +
  `UNPACK_IMAGE_HEIGHT`. Alguns drivers de celular tratam esses parâmetros errado em texturas 3D:
  o retângulo recebe pixels de outro lugar da face, gerando bordas retas e cantos de 90°; onde os
  retângulos de três faces se encontram, num canto do cubo, aparece o V. Simulando um driver que
  ignora os parâmetros de "pular", o defeito descrito é reproduzido exatamente.
- **Correção:** o retângulo é copiado para um bloco contínuo (`packRect` em `src/render/dirty.ts`)
  e enviado sem nenhum parâmetro de desempacotamento especial. Com o mesmo driver defeituoso
  simulado, o desenho fica idêntico, pixel a pixel, ao correto. Testes novos: pincel sobre borda e
  sobre canto do cubo afeta as faces vizinhas e exatamente o círculo; `packRect` copia o retângulo
  certo.
- **Imagem:** `docs/img/bug-2026-10-15-antes-depois.png` (esquerda: antes; direita: depois).
- **Pendente:** confirmar no celular do usuário, pelo link publicado.

## 2026-10-15 — Celular trava em "Gerando mundo… 92–96% (cores)" para sempre

- **Como reproduzir:** abrir a prévia do marco-2 no celular do usuário. A barra para em 92–96%
  ("cores"), o relógio continua andando e o mundo nunca aparece. No notebook funciona.
- **Análise:** 92% é exatamente a soma das etapas antes de "cores", a última da geração. O relógio
  andando prova que o worker estava vivo. Então algo lançou uma exceção **em silêncio** logo no fim:
  no worker, depois da etapa "cores", ou na tela, ao receber o mundo (criação do desenho e
  compilação do shader). Ninguém escondia o "carregando" quando dava erro, então a espera nunca
  terminava.
- **Hipóteses:**
  1. *Cache do service worker misturando versões:* improvável, porque os arquivos do worker e da
     página têm hash no nome e uma página sempre carrega o próprio worker. Mesmo assim, agora a
     tela e o worker conferem a versão um do outro.
  2. *Shader novo (interpolação das placas) falhando na GPU do celular:* é a principal suspeita,
     porque o shader estreou nesta versão e é o que roda ao receber o mundo. Limites de recurso
     foram descartados por medição: o shader usa 93 vetores de uniforms (o mínimo garantido em
     celular é 224) e 5 texturas (mínimo 16). Ele compila na GPU do notebook e no SwiftShader (GPU
     por software, com limites mínimos). Sobram defeitos de compilador de driver de celular:
     vetores locais com índice dinâmico e laços com `break`, que o shader usava.
  3. *Worker sem memória:* possível; agora apareceria na tela como erro.
- **Correção:**
  - Shader reescrito sem vetores locais nem laços (candidatas e sondas desenroladas).
  - Se o shader completo falhar, o desenho cai sozinho num shader **simplificado** (sem
    interpolação: as placas andam aos saltos de 2 células, mas o jogo abre). O painel de depuração
    mostra "desenho: completo" ou "simplificado (motivo)", com o texto do erro do driver.
  - Nunca mais espera infinita: erro no worker, no shader ou em qualquer parte da tela abre uma tela
    "Algo deu errado" com o texto do erro (pode ser selecionado e copiado), a versão e o aparelho,
    e um botão "Tentar de novo" (limpa o cache do jogo e recarrega). Um vigia mostra a mesma tela se
    a geração passar 20 s sem dar notícia.
  - Protocolo com aperto de mão: o worker manda a versão dele; se não for a da tela, a página limpa
    o cache e recarrega sozinha uma vez (no máximo uma vez por minuto, para não entrar em laço) e,
    se persistir, mostra o erro.
- **Verificado no navegador:** GPU real e SwiftShader abrem com desenho completo; compilação do
  shader de placas forçada a falhar cai no simplificado e o jogo abre; os dois shaders falhando
  mostram a tela de erro; erro forçado no worker mostra o texto e a pilha; worker mudo mostra o erro
  do vigia em 20 s; versão diferente recarrega uma vez e depois mostra o erro; o botão recarrega.
  Movimento suave sem regressão (0 saltos, máximo 0,45% dos pixels por quadro).
- **Pendente:** confirmar no celular do usuário. Se ainda falhar, o texto da tela de erro (ou o
  "desenho: simplificado (motivo)") diz a causa exata.

## 2026-10-15 — Pedaços de placa que se soltam e colidem para sempre (celular caía a 5 fps)

- **Como reproduzir:** placas em 100%, tempo 20×, deixar 2–5 min. Pedaços de continente se soltam e
  ficam batendo uns nos outros sem parar; na vista "Ver placas", as fronteiras no oceano ficam cheias
  de fiapos e as placas mudam de forma. No celular o fps caía a 5–10 (somado ao desfoque atrás do
  painel Dados, ver D2).
- **Medição (sonda de 5 min, 5 sementes):** ~10% das trocas de dono de célula voltavam ao dono de duas
  recomposições antes (A→B→A), quase todas em fronteiras entre duas placas oceânicas; pares de placas
  colidindo por 11–14 recomposições seguidas sem soldar; pedaços de 1–4 células soltos.
- **Causas:**
  1. Entre duas oceânicas que se aproximam, quem mergulhava era decidido célula a célula (mais
     velha; empate, mais funda). A crosta inicial tem toda a mesma idade, então o desempate pela
     profundidade mudava de célula para célula: cada placa comia a outra num trecho e era comida no
     vizinho, trocando a cada recomposição (a oscilação).
  2. Cada placa girava em eixo fixo para sempre: continentes que se encontravam continuavam
     empurrando um contra o outro sem fim.
  3. A solda (1ª versão) só contava frentes de colisão de 3+ células: lascas pequenas que só raspavam
     nunca soldavam. Contando qualquer frente, placas quase só oceânicas com uma lasca de continente
     passavam a se soldar a continentes inteiros.
  4. Rotacionar a grade arredonda: a frente das placas tinha "dentes" de 1 célula que iam e voltavam,
     e a sobreposição sem aproximação real trocava de dona junto com o arredondamento.
  5. Pedaços pequenos eram absorvidos numa passada só; dois pedaços encostados trocavam de dona ao
     mesmo tempo e deixavam uma célula solta nova.
- **Correção:** polaridade da subducção por par de placas; solda só entre continentes de verdade
  (≥ 1,5% do planeta cada) depois de 8 recomposições de colisão; acreção da lasca continental da placa
  pequena na outra placa; histerese e preenchimento dos dentes de arredondamento; absorção de pedaços
  repetida até não sobrar nenhum. Detalhes em `docs/03-mundo-geologia.md` (D3).
- **Depois (mesma sonda):** zero pedaços soltos em qualquer recomposição; nenhuma colisão passa de 8
  recomposições; trocas A→B→A no pior caso 0,02–0,08% das células (arredondamento de 1 célula na linha
  da fronteira). Critério de "bonito" mantido em N = 256 aos 2 min: 5–7 continentes, o maior com no
  máximo 37% da terra. Teste automático de 5 min no CI. "Medir desempenho" ganhou o cenário "deriva
  longa c/ colisões" (60 s), com soldas e pedaços absorvidos no relatório.
- **Imagem:** `docs/img/m2-placas-antes-depois.png` (semente "mundo", 2 min; esquerda antes, direita
  depois; em cima o mapa, embaixo a vista de placas).
- **Pendente:** confirmar no celular do usuário.

## Imagem engasga e data pula com placas 100% a 20× (2026-10-16, `f18969a2`)
- **Como reproduzir:** Hot 50i, placas 100%, tempo 20×. A imagem engasga e a data pula de 20 em 20
  anos, mas o relatório diz "relógio esperou 0 ms".
- **Causa:** em investigação. O "relógio esperou" só mede o relógio parado à espera do ajudante; não
  mede quadros lentos da tela nem a tela aplicando uma recomposição. No notebook não aparece.
- **Correção:** registro de travadas no painel Dados (hora, duração e causa provável de cada uma), para
  o próximo teste no celular dizer de onde vem.
- **2026-10-17 (`0155233d`):** o registro mostrou 147 travadas da tela e 11 da data, todas de
  110–130 ms, "fora do jogo". Achado: o ajudante 2 criava e jogava fora ~117 MB por recomposição
  (N = 256), forçando limpeza de memória o tempo todo. Reduzido para ~20 MB (−83%), recomposição 24%
  mais rápida, mesmo mundo (detalhes na especificação do M2, "Teste da rodada no celular"). Não dá para
  provar no notebook que era a causa (lá não trava); o registro agora mostra "recomposição há X s" em
  cada travada para o próximo teste separar limpeza de memória, GPU e disputa de núcleos.

## 2026-10-17 — "Elevar" sobe uma listra em vez de um morro (celular, `0155233d`)
- **Como reproduzir:** painel Dados → "Girar (fps)" ligado; fechar o painel; Elevar e segurar o dedo
  num ponto. Sai uma faixa leste–oeste atravessando o continente.
- **Causa:** o giro de teste continuava com o dedo na tela (a inércia parava no toque; o giro de teste
  não). O pincel é aplicado a cada quadro no ponto embaixo do dedo, e o globo andava por baixo dele.
- **Correção:** qualquer toque no globo desliga o giro de teste (o botão volta a "Girar (fps)").
  Conferido no notebook: só o morro no ponto tocado. Se a listra aparecer com o giro desligado, é outro
  caso.

## 2026-10-17 — Pontos azul-forte e rosa no gelo e nas montanhas nevadas (notebook, `50f0dca`)
- **Como reproduzir:** clima frio (ou gelo pintado com o pincel); olhar a calota e os picos nevados.
  Mais pontos no gelo pintado (mais alto, mais claro).
- **Causa:** a cor do gelo claro (bioma claro × brilho de altitude × sombreado + variação) passava de
  255, e a textura de cores é `Uint8Array`, que dá a volta em vez de prender (260 vira 4): um canal ia
  a quase 0 e a célula ficava rosa ou azul. Não era o limite de 16 biomas (são 16, cabem nos 4 bits).
- **Correção:** cada canal preso em 0–255 antes de gravar (`clampByte` em `src/render/colors.ts`);
  teste em `tests/render/colors.test.ts` (falha sem a correção).

## 2026-10-17 — Ruptura forçada podia aparecer 1 passo atrasada com o ajudante 2 atrasado (achado nos testes)
- **Como reproduzir:** teste "o mundo é o mesmo com o motor no relógio ou num ajudante atrasado"
  (`tests/sim/geology.test.ts`) depois da T9: com o ajudante "muito atrasado", a recomposição da
  ruptura do passo 12.000 aparecia no 12.481 em vez do 12.480, e o mundo divergia dali em diante.
- **Causa:** o comando de ruptura era carimbado com o passo atual do relógio, que já tinha rodado. Se
  nesse mesmo passo outro comando (uma erupção, que ergue o terreno) fazia o motor avisar "terminei o
  passo T", a ruptura chegava depois com o mesmo passo T e entregava uma recomposição de T que o
  relógio já não esperava. Existia antes; os desastres só mudaram a ordem das mensagens.
- **Correção:** a ruptura vale no passo seguinte (T + 1); e o motor, enquanto um comando do passo T
  espera, só avisa T − 1. O commit `ec4976c` foi publicado com este teste falhando (o encadeamento do
  commit não olhou o código de saída do `npm run check`); corrigido no commit seguinte.

## 2026-10-19 — Visão desligando sozinha / mundo escurecendo do nada (notebook, `d644319`, E9/E5)
- **Como reproduzir:** placas andando; ligar ou desligar "Ver placas" ou "Ver recursos". Uns segundos
  depois a visão some (ou volta: "Ver recursos" acinzenta e escurece o terreno) sem tocar em nada.
- **Causa:** o ajudante 2 pinta as cores de cada recomposição com as visões que valiam quando ela
  começou, e o relógio a mostra APPLY_DELAY_TICKS passos depois. Ao aplicar, o relógio copiava essas
  cores sem conferir as visões. Junto: o halo das jazidas ("Ver recursos") guardado no relógio não era
  refeito quando as jazidas andavam.
- **Correção:** o resultado leva as visões com que foi pintado; se forem outras, o relógio repinta com
  as de agora; o halo é refeito a cada recomposição (`src/sim/core.ts`). Teste em
  `tests/sim/core.test.ts` ("visão ligada no meio de uma recomposição…", falha sem a correção).
  Também entra o "um efeito por vez" (decisão do usuário): duas visões juntas não existem mais.

## 2026-10-19 — Tempestade de areia no mar (notebook, `d644319`, E4)
- **Como reproduzir:** tempestade natural num deserto perto da costa, ou provocada em qualquer terra.
- **Causa:** a poeira desenhada vai até ~2,5 raios do centro (o shader a alonga no sentido do vento),
  bem além da área de efeito (0,8 raio), e o caminho seguia pelo vento até o mar. O jogador podia
  provocar em qualquer terra.
- **Correção:** nasce só em deserto ou seca com espaço até a água; o raio de cada ponto do caminho é o
  que cabe em terra (conferido célula a célula perto da costa) e ela se desfaz antes do mar; o jogador
  provoca no deserto ou seca mais perto do toque (até 6 células), senão nada
  (`src/world/disasters/sandstorm.ts`). Testes em `tests/world/sandstorm.test.ts`.

## 2026-10-19 — Clima e gelo mudando de uma vez (notebook, `d644319`, E6)
- **Como reproduzir:** meteoro gigante; ou o controle de temperatura subindo até +10 °C.
- **Causa (medida):** (1) o inverno do impacto entrava inteiro num passo (−3 °C e o mar −50 m: 58% das
  células trocavam de cor num quadro) e a volta aparecia 40 anos atrasada (o resultado do ajudante 2
  entra 480 passos depois); (2) em terra, o brilho pela altura e os degraus do relevo contavam do
  nível do mar atual: cada degrau de 10 m do mar deslocava os degraus do mundo inteiro (16% das
  células mudando de uma vez).
- **Correção:** o frio do impacto chega em 3 anos e é cuidado só pelo relógio, em degraus de 0,5 °C,
  sem mexer no nível do mar; em terra, altura e degraus contam do nível de base do mar
  (`src/world/climate.ts`, `src/sim/core.ts`, `src/render/colors.ts`). Depois: 5–7% das células por
  degrau de 0,5 °C, e 1–2% de mudança visível por degrau do mar. Teste em `tests/world/meteor.test.ts`.

## 2026-10-19 — Ciclone 1 dura ~1 s, Furacão 5 ~10 s (notebook, `d644319`, E7)
- **Como reproduzir:** provocar em terra perto da costa.
- **Causa:** o furacão do jogador perdia em terra a mesma força por passo em qualquer categoria; a
  categoria 1 tinha pouca força para gastar (1,5–8 s medidos), a 5 chegava a 9–15 s.
- **Correção:** o do jogador segura a força em terra por um tempo que cresce com a categoria (1: +2 s;
  2: igual, aprovado; 3: +4 s; 4: +8 s; 5: +12 s), com o teto de 24 s (`PLAYER_LAND_HOLD`). Teste em
  `tests/world/hurricane.test.ts`.

## 2026-10-19 — Gelo derretido por vulcão não voltava com as placas andando (revisão E13)
- **Como reproduzir:** vulcão acordando sob o gelo com as placas a 100%; desastres desligados; esperar
  200 anos num lugar frio. O gelo apagado continua apagado.
- **Causa:** o modo do gelo (pintado/apagado) fica no lugar, não anda com a placa; a agenda da volta
  andava com a placa e, na hora, devolvia outra célula.
- **Correção:** a agenda também fica no lugar (`src/world/disasters/index.ts`). Teste em
  `tests/world/ground.test.ts`. Sonda de 600 anos com tudo ligado + 500 de calma: 0 células sobrando.

## 2026-10-19 — Estados do chão escondidos em água e gelo (revisão E13)
- **Como reproduzir:** seca, lama do tsunami ou areia; depois o mar sobe (ciclo glacial, costa raspada)
  ou o gelo cobre a célula. O estado ficava lá, invisível, até vencer.
- **Correção:** na passagem anual, estado de terra firme sai se a célula virou mar; seca, fogo, cinzas e
  areia saem debaixo do gelo; lava e basalto ficam (`src/world/disasters/ground.ts`). Teste em
  `tests/world/ground.test.ts`.

## 2026-10-19 — Tempestade de areia no mar e em outros biomas; não funciona no deserto quente (notebook, `58f53e79`, F1)
- **Como reproduzir:** Desastres → Tempestade de areia, tocar num deserto quente (faixa perto da costa):
  nada acontece ou some em ~1 s. Num deserto frio grande: a poeira passa por cima de campo e floresta e,
  com as placas andando, encosta no mar.
- **Causa:** a E4 só conferia água, com um círculo menor que a elipse desenhada, no mundo do relógio
  (o globo desenha as placas até ~3 células à frente); "lugar seco" não era regra. Os desertos quentes
  são estreitos e o vento sopra para a costa: a tempestade não cabia para nascer e se desfazia logo.
- **Por que o teste não pegou:** repetia o mesmo círculo do código, só olhava água, nunca tocava num
  deserto quente e o mundo do teste ficava parado (detalhes em `docs/M2-especificacao.md`, F1).
- **Correção:** bit da areia seca na textura de cores (`SAND_BIT`) e poeira só nessas células no
  shader; o centro anda só sobre areia seca e para na borda; raio pelo espaço até a borda
  (`src/world/disasters/sandstorm.ts`, `src/render/colors.ts`, `src/render/shaders.ts`). Testes em
  `tests/world/sandstorm.test.ts` (desertos quentes e frios em N = 256) e `tests/render/colors.test.ts`.

## 2026-10-19 — Tsunamis 9,5 seguidos travam o jogo (notebook, `58f53e79`, F3)
- **Como reproduzir:** Desastres → Tsunami M 9,5, tocar várias vezes seguidas no mar (em 20× fica pior).
  A tela continua lisa, mas o mundo congela (o relógio para) e a ventoinha dispara.
- **Causa:** (1) a costa raspada de um M 9,5 (costas do mundo todo) passava pelo pincel como uma área do
  tamanho do planeta e refazia o clima inteiro num passo (~430 ms por tsunami); (2) o plano da onda pelo
  oceano inteiro (~270 mil células) era feito de uma vez no toque (~200–300 ms).
- **Correção:** clima refeito só em volta das células raspadas (`applyTerrainDeltas(..., local)` em
  `src/input/tools.ts`); plano da onda em pedaços de 25 mil células por passo com memória contínua
  (`TsunamiPlanner` em `src/world/disasters/tsunami.ts`), um por vez. Testes em
  `tests/world/tsunami.test.ts`.

## 2026-10-19 — Tsunami e incêndios do meteoro (e fogo da lava) nunca andavam (achado na F3)
- **Como reproduzir:** meteoro Médio ou maior no mar: aparece o aviso "Tsunami do meteoro", mas a onda
  não vem. Meteoro em floresta: nenhum incêndio.
- **Causa:** o processo nascido dentro do passo de outro processo era posto na lista antiga, que em
  seguida era trocada pela filtrada (`this.processes = this.processes.filter(...)`), sem o novo.
- **Correção:** os novos entram depois dos que já andavam (`src/world/disasters/index.ts`). Testes em
  `tests/world/meteor.test.ts` (falham no código antigo). O teste de incêndios naturais esperava só
  "raio" e "lava" porque o do meteoro sumia; pelo desenho (C12), o meteoro também acende.

## 2026-10-19 — Meteoros pequeno, médio e grande do mesmo tamanho (notebook, `58f53e79`, F5)
- **Como reproduzir:** globo inteiro na tela; Desastres → Meteoro Pequeno, depois Médio e Grande: as
  bolas e as caudas parecem iguais.
- **Causa:** mínimo único de 4 px para a bola e 120 px para a cauda; de longe a cratera pequena tem
  ~3 px e a média ~9, e a regra de 1/3 da cratera (E12) ficava abaixo do mínimo.
- **Correção:** mínimo por tamanho (2 · 3,5 · 5 · 7 px) e cauda pela bola (`meteorHead` em
  `src/render/disaster-fx.ts`). Teste em `tests/render/meteor-fx.test.ts`.

## 2026-10-19 — Relógio esperando o ajudante e "aplicar" de 223 ms (relatório do usuário, `58f53e79`, F4)
- **Como reproduzir:** "Medir desempenho" depois de jogar com desastres (vulcões sob gelo, tsunamis
  grandes); ou desastres em "Muitos" a 20× com placas 100%.
- **Causa:** mudança de relevo ou de gelo em células espalhadas (volta do gelo em lugares distantes, costa
  raspada) virava um círculo do tamanho da distância entre elas, quase o planeta: clima do mundo refeito
  no relógio, no ajudante e a cada recomposição.
- **Correção:** volta do gelo local; mudança espalhada usa a soma das vizinhanças (`applyTerrainDeltas`).
  Teste em `tests/input/tools.test.ts`.

## 2026-11-03 — Meteoro "não faz cratera nem muda a temperatura" (notebook, `d7479ae2`, B1)
- **Como o Claude Code investigou:** não reproduziu uma falha da simulação. No Chromium com a GPU de
  verdade, pela interface (menu → Desastres → Meteoro → Gigante → toque), na prévia `d7479ae2` e no
  código do `marco-2`: em 1× (placas 0, 25% e 100%) e de perto, a cratera aparece e o clima cai −2,8 °C
  em 3 anos de jogo, voltando em 30 anos (linha "clima" do Dados). No simulador (N = 128), o fundo da
  cratera fica 618 m mais baixo por 1.000 anos, com e sem placas andando.
- **Três situações em que parece que nada aconteceu:**
  1. **Pausado** (defeito, corrigido): a animação batia sempre 1 s depois do toque, em tempo real,
     mas o meteoro de verdade só bate 12 passos do jogo depois. Pausado, a bola caía, brilhava e nada
     acontecia; a cratera só vinha ao soltar a pausa.
  2. **Em 20×:** o inverno de impacto dura 30 anos de jogo = 1,5 s; a rocha escura e o entulho, 20–300
     anos = 1–15 s. É o desenho (C12, E6); a temperatura só aparece na linha "clima" do Dados.
  3. **Depois que a rocha escura some:** o que fica para sempre é o buraco no relevo, que em terra baixa
     é raso (o fundo para 20 m acima do mar, decisão "cratera em terra não vira mar") e de longe quase
     não se vê. É o desenho; a soma das crateras (P8 b, B2) aprofunda os impactos repetidos.
- **Por que nenhum teste pegou:** os testes olhavam só a simulação (cratera, estados, inverno), que
  funciona. Nenhum ligava a animação da tela ao passo do impacto: a animação supunha 1×.
- **Correção:** a bola só chega ao chão quando o relógio do jogo chega ao impacto (`meteorEntry` em
  `src/render/disaster-fx.ts`): pausado ela fica parada no céu; em 1× nada muda; em 20× continua
  levando 1 s. Testes em `tests/render/meteor-fx.test.ts` (o de "pausado" falha no código antigo).
  Se o defeito que o usuário viu não foi pausado, falta saber a velocidade e o tamanho usados.

## 2026-11-03 — Travada de 7,7 s "ao jogar meteoro" (notebook, `adf001ea`, B1)
- **Como reproduzir:** Dados → Medir desempenho → a pergunta aparece; esperar uns segundos antes de
  responder. O rodapé do Dados registrava uma travada "tela e data juntas, núcleo ocupado" com o tempo da
  pergunta aberta.
- **Causa:** `window.confirm` para a página inteira; o registro de travadas contava o tempo.
- **Correção:** o registro recomeça depois da pergunta (`runBenchmark` em `src/app.ts`).
- **Junto:** data esperando 0,3–1,1 s em 20× com meteoro gigante (clima refeito e planeta repintado a
  cada meio grau do inverno, várias vezes por volta do relógio). Corrigido: repinta só o que muda e
  refaz o frio no máximo a cada 4 passos e uma vez por volta. Testes em `tests/world/meteor.test.ts`.

## 2026-11-03 — Clima pulando em degraus; controle de temperatura parado com o jogo pausado (B4)
- **Como reproduzir:** Clima → Temperatura −6 em 1×: a cada meio segundo uma faixa de células trocava
  de cor de uma vez. Pausado, nada mudava até soltar o tempo.
- **Causa:** degraus de meio grau aplicados de uma vez; o laço do relógio só rodava com o tempo andando.
- **Correção:** troca suave das cores na tela (0,6 s por célula, `src/render/climate-fade.ts`, testes em
  `tests/render/climate-fade.test.ts`); o laço roda enquanto a temperatura desliza.

## 2026-11-04 — Meteoro que às vezes nem aparece (notebook, `9b5ba0d4`, B1)
- **Como reproduzir:** abrir a página sem mudar o tamanho da janela e jogar um meteoro fora do canto de
  cima à esquerda da tela. Rocha, clarão e fumaça não aparecem; a cratera sim.
- **Causa principal:** a camada de cima (canvas 2D das animações e do contorno do pincel) só mudava de
  tamanho quando `renderer.resize` devolvia true. O aquecimento do shader (`warmRenderer`, rodada anterior)
  já tinha ajustado o globo, então ela ficava em 300×150 pixels até a janela mudar de tamanho: daí o
  "às vezes". O raio e o contorno do pincel sofriam igual.
- **Causas menores, medidas em 36 condições (terra, mar, gelo; longe, meio, perto; os 4 tamanhos):** de
  perto ou tocando perto da borda a rocha nascia fora da tela (pausada, ficava lá); o pequeno de longe
  tinha cubos de ~1 px; **em gelo** a rocha escura e o entulho da cratera não eram pintados (o branco
  ficava por cima).
- **Correção:** tamanho da camada conferido em todo quadro; queda sempre começando dentro da tela
  (`meteorFall`); rocha mínima de 3 · 4,5 · 6 · 8 px; cratera pintada por cima do gelo.
- **Medido depois (Chromium, GPU real, 1080p):** rocha pausada visível nas 36 condições. A cor da rocha
  (escura com brasa) já se lia no branco; a hipótese "rocha clara no branco" não era a causa.

## 2026-11-04 — Cratera sem limite (`9b5ba0d4`, B2)
- **Como reproduzir:** muitos gigantes no mesmo ponto: a cratera crescia sem fim (raio² somando), até ~1/4
  do planeta, e cada impacto cavava de novo a partir da altura atual.
- **Correção:** limite pela escala real (Vredefort, 250–280 km de diâmetro, ~4 células de raio, decisão do
  usuário). Cada impacto só leva o relevo do perfil que já está lá até o novo; depois do limite o relevo
  não muda nem uma célula. Crateras encostadas também não somam o fundo. Testes em
  `tests/world/meteor.test.ts`, com o critério tirado do limite.

## 2026-11-04 — 28 travadas seguidas da data jogando meteoros (`9b5ba0d4`, B3)
- **Como reproduzir (código antigo):** 150 gigantes no mesmo ponto em 1×, um a cada 0,5 s: 79 travadas da
  data, crescendo de 0,3 s até 2 s, com a tela a 60 fps.
- **Causa:** a cratera sem limite (acima). Cratera grande = relevo de dezenas de milhares de células
  mudando por impacto = clima da região refeito no relógio (até ~1,6 s por impacto) e a onda de choque
  crescendo junto (`active` passava de 120 mil células).
- **Correção:** o limite da cratera; a onda de choque tem alcance fixo por tamanho. Mesmo teste: **0
  travadas**, pior volta do relógio 117 ms. Cenários novos no "Medir desempenho" (B3).
- **A de 1,8 s (tela, pausado): não reproduzida.** Tentativas: medição inteira, temperatura e camadas
  pausado, meteoros pausados, zoom. Hipótese não confirmada: janela sem foco (o navegador para de desenhar
  sem esconder a página). O registro agora diz "janela sem foco" quando for isso; se voltar com outra causa,
  a linha do rodapé mostra qual.

## Queda do meteoro engasgada em 1× (teste da `2d9a2156`)
- **Como reproduzir:** provocar um meteoro em 1× e olhar a rocha caindo.
- **Causa:** a posição era o menor entre o tempo real e o passo do jogo. Em 1× o passo manda, e a tela só o conhece pelas
  mensagens do relógio (a cada ~100 ms): a rocha andava em ~10 degraus por segundo com a tela a 60 quadros.
- **Correção:** `meteorEntry` anda em tempo real e o passo do jogo vira só um teto, com folga de 2 passos. Pausado, a rocha
  para no céu; o impacto continua esperando o jogo. Medido no Chromium: 60 quadros, passo igual em todos.

## Travada da tela de 3.537 ms, pausado, placas 100% (teste da `2d9a2156`, 11:03:40) — ABERTO, causa não achada
- **Relato:** "fora do código da tela", jogo pausado, com a janela em foco.
- **Não reproduzida em (Chromium headless, GPU real):** medição completa partindo de pausado com placas 100%; 2 min de Máx seguidos da
  medida de memória do navegador (que era a primeira suspeita: forçada no começo da medição, nos cenários pausados; pior quadro 17 ms);
  45 s de Máx e depois, pausado: zoom, giro, as 4 visões, nuvens, temperatura −10/+10/0, pincel, meteoros, tsunami, painel Dados e
  dois mundos novos (pior quadro 32 ms, 0 travadas). Pausado, o relógio dorme e a tela não recebe nada: não sobra trabalho do jogo para durar 3,5 s.
- **Registros do notebook às 11:03:40:** nada do kernel, GPU, memória ou GNOME (só um aviso do Wi-Fi às 11:03:47). A CPU do período estava
  84% livre. O Chrome registrou "The server has buggy presentation feedback" (janelas Wayland) às 11:05:55 e 11:06:00: perto, mas não na hora.
- **Hipótese, sem prova:** o compositor ou a GPU segurou o quadro (a medição headless não passa por eles). Não é conclusão.
- **O que mudou:** "fora do código da tela" era um texto só para duas coisas. Agora o navegador informa as tarefas longas e a linha diz "tela
  ocupada fora do quadro (X ms…)" ou "tela livre esperando o quadro (GPU, navegador ou janelas do sistema)". Conferido com um bloqueio de 1,5 s.
- **Próximo passo:** se reaparecer, a linha do rodapé decide de que lado procurar.
- **Novas travadas relatadas no teste da `3238cd7b` (2026-11-05), fora da medição:** 1.852 ms às 14:13:33 (pausado, "tela ocupada fora do quadro") e 717 ms às 13:59:30 ("tela livre esperando o quadro"). Não investigadas por decisão do usuário: se voltarem, investigar (`docs/02-marcos.md`).

## Impacto do meteoro antes de a rocha chegar em 20× e no Máx (teste da `3238cd7b`, corrigido)
- **Causa:** o impacto vinha sempre 12 passos depois da entrada: 1 s em 1×, 50 ms em 20×, ~8 ms no Máx. A rocha levava 1 s de tempo real, e o tremor era marcado para 1 s depois da entrada, sem olhar o jogo.
- **Correção:** ver `docs/decisoes.md`. **Achado na conferência:** no Máx com "Muitos", 6 de 17 meteoros bateram sem rocha na tela (a lista de 24 animações descartava o mais antigo, e os raios a enchiam); o meteoro agora é o último a sair (17 de 17 com rocha).
- **Teste que mudou:** "'Raro': terremoto grande" passou a medir a soma de 3 sementes. A semente `terra` dá de 1 a 6 grandes só com a ordem dos sorteios mudando; a média de 7 sementes ficou como antes (~9).

## Globo achatado em tela cheia, no protótipo (usuário, 2026-11-06)
**Como reproduzir:** abrir o protótipo numa janela e pôr em tela cheia. **Causa:** ele media a tela só ao abrir; a imagem interna ficava 1854×961, esticada para 1920×1080. **Correção:** protótipo apagado. O jogo mede a cada quadro; conferido em 4 proporções de janela (`docs/M3-maquete.md`).

## 2026-12-30 — `world-kinds` estoura o tempo com o conjunto inteiro rodando (registro do modo contínuo)
- **Como reproduzir:** `npm run check` com a máquina carregada (compositor de captura e vite abertos): "todos os tipos cabem nas placas" falha uma vez; sozinho passa (9/9).
- **Causa:** tempo de teste, não o resultado (gera todos os tipos de mundo).
- **Correção:** nenhuma ainda; o commit seguinte passou. Se repetir, dar prazo próprio ao teste (não afrouxa o critério).

## 2026-12-30 — divisa de bioma reta na aresta entre faces (vista de perto)
- **Como reproduzir:** captura `div2` (bioma 13, pântano) em escala 1,5: a divisa floresta/pântano é uma reta longa.
- **Causa:** a ondulação (`CellWindow.warp`) tem que ser zero na aresta da face, porque a janela de células de um pedaço não tem as células da face vizinha.
- **Correção:** pendente (janela que atravesse a aresta). Contorno: ondulação some só no último ~1 célula.

## Terreiro e campos deslocados das casas (achado no M4, 2026-12-31; corrigido)
- **Como reproduzir:** pôr um povo em `?seed=terra` na célula 62490 (face 0, y = 244 de 256), conceder até a chefia, andar 80 anos e
  olhar de perto: o terreiro e os campos (estados do chão) aparecem ~3 células ao norte das casas. No meio da face (célula 91272) fica certo.
- **Causa provável:** a janela de células do pintor (`CellWindow`) perto da aresta da face; o estado da célula vem da janela, as casas vêm do
  ponto da célula (`planeOf`, conferido certo no jogo). Também pode afetar cratera, ruína e outras marcas perto da aresta.
- **Causa achada:** não era a aresta: o pintor lia o estado pela célula **distorcida** (o mesmo desvio de ruído das bordas de bioma),
  que chega a ~3 células; no meio da face também acontecia, só menos visível.
- **Correção:** lavoura, terreiro, trilhas e as plantas em cima deles usam a célula sem distorção (`src/pixel/paint.ts`).

## Tela com cor velha depois que os povos mexem no chão (achado no M4, 2026-12-31; corrigido)
- **Como reproduzir:** `tests/world/meteor.test.ts` (B1, B2) comparava a tela com as cores refeitas do zero e falhava numa célula.
- **Causa:** (1) os povos marcam o chão depois de o núcleo recolher o que repintar no passo (a tela ficava um passo atrás);
  (2) cavar revelava jazida (inclusive no mar) e a cor da célula muda com a jazida, sem pedido de repintura.
- **Correção:** o núcleo recolhe as marcas logo depois do passo dos povos e repinta as células de jazida mudada
  (`People.repaint`); só se cava em terra.

## Tela "Algo deu errado" com aviões (achado no M7, 2026-12-31, antes da prévia; corrigido)
- **Como reproduzir:** mundo com país da época aérea em guerra, de perto, até um país com cor (matiz) fracionária mandar avião.
- **Causa:** o desenho do avião era escolhido por `hue % 12`, com o matiz em graus (0–360, com fração): índice errado, desenho inexistente.
- **Correção:** `planeIndex` (o mesmo passo de cor dos soldados) e teste `tests/pixel/war-art.test.ts` com matizes fracionários.

## 2026-12-31 — Passos do relógio da simulação de 92 a 732 ms, sem pessoas
- **Como reproduzir:** jogo do `rumo-novo`/`marco-8`, velocidade Máx, placas a 100%; medir a duração de cada passo do worker (protótipo do teste das 200 mil,
  `teste-200mil`, `docs/testes/200mil-preliminar/`). Achado na medição preliminar do teste das 200 mil (Firefox do usuário aberto; números a confirmar na rodada oficial).
- **O que acontece:** alguns passos do relógio duram de 92 a 732 ms, mesmo com zero pessoas; o critério 3.3 ("nenhum passo do worker > 16 ms") reprova o passo inteiro.
- **Causa provável (a confirmar):** os passos em que o relógio aplica de uma vez a recomposição das placas, a ecologia por blocos e os desastres; trabalho
  que não é repartido entre os passos. Relaciona-se à recomposição perto de 1 s (pior 1.073 ms preliminar) e às travadas da data no Máx.
- **Correção:** a fazer antes ou durante a fatia (repartir o trabalho em fatias, como já se faz com a batalha de longe, ou mover para um ajudante).
- **Rodada oficial (2026-12-31, `docs/testes/200mil-oficial/resumo.md`; Firefox fechado, notebook na tomada):** pior passo inteiro do relógio
  **~168–198 ms com pessoas** (20 mil: 197,8; 50 mil: 167,6; 100 mil: 176,7; 200 mil: 173,1) e **~178 ms sem pessoas** (177,8). O registro
  acima (92–732 ms) é da medição preliminar, com o Firefox do usuário aberto; fica como estava. O pior passo da parte das pessoas ficou em
  2,7–9,8 ms (aprovado): o passo lento é do jogo sem pessoas, como já dizia a causa provável.
- **Plano na fatia** (`docs/fatia-especificacao.md`, bloco 0, [proposta] do mecanicista): primeiro **medir qual parte** faz o passo lento
  (0.1a); depois consertar só o que a fatia sente (de perto, na aldeia e na batalha, nenhum passo > 16 ms; 0.1b). O Máx com placas a 100%
  é **conserto obrigatório na fila, antes de sair da fatia** (Q13 = (a), usuário, 2027-01-01; a meta da regra 6 não muda). Com o tempo
  novo, o "Máx" é só o máximo interno dos testes.

## 2026-12-31 — Memória do jogo cresce com os séculos, sem pessoas
- **Como reproduzir:** `teste-200mil`, `node scripts/firefox/t200k-memdiag.mjs <saida> 0` (4 blocos de 1.000 anos no Máx, placas 100%, PSS do Firefox depois de 20 s parado).
- **O que acontece:** 1.242 → 1.328 → 1.513 → 1.563 → 1.584 MB em 4.000 anos (+342 MB), cada vez mais devagar. Com 200 mil pessoas a memória sobe e
  volta a cair (1.270 → 1.490 → 1.524 → 1.500 → 1.407), então não é das pessoas. Fez o critério 3.1 ("sem vazamento") do teste das 200 mil reprovar.
- **Causa provável (a confirmar):** algo do jogo de hoje que guarda registro a cada século sem limite (crônica, históricos da ecologia ou das placas,
  texturas recriadas) ou lixo que o Firefox demora a recolher. A meta de memória do jogo é ≤ 400 MB (CLAUDE.md regra 6).
- **Correção:** medir por partes (memória do worker × da página × da GPU) e pôr limite no que cresce; antes ou durante a fatia.
- **Nota (2026-12-31, rodada oficial):** o diagnóstico é de uma rodada só e o PSS do Firefox varia ~±150 MB; a base sem pessoas foi
  1.195 MB, que é o Firefox inteiro, não a "memória do jogo" da meta de 400 MB. Na fatia ([proposta], bloco 0.2): medir a memória do jogo
  (página + ajudantes), repetir com coleta de lixo forçada e comparar com 400 MB; o crescimento em séculos vai para a fila, porque a fatia
  dura décadas (a decidir pelo usuário, pergunta Q13 da especificação).

## Memória do jogo passa de 400 MB depois de séculos (medição oficial do bloco 0, 2027-01-02)
- **Como reproduzir:** `sh scripts/firefox/passo-oficial.sh` (parte 0.2), Terra, Máx com placas a 100%: 432 MB em ~1.000 anos, 498 MB em ~4.000
  (PSS da página com os ajudantes, depois da coleta). Mundo novo 310 MB e de perto 317 MB passam. Resultado em `docs/testes/bloco0-memoria/oficial.md`.
- **Causa:** não achada ainda; os ajudantes sobem de ~225 para ~275 MB. **Correção:** pendente, obrigatória antes de sair da fatia (decisão do usuário: registrar e seguir).
