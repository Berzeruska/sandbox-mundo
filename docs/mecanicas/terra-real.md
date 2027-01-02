# Terra real: o mundo padrão da fatia ([proposta] do mecanicista, 2027-01-02)

**Aguardando aprovação do usuário.** A base está decidida. Pedido, item 8: "A Pangeia se abre, chega ao mapa de hoje e as placas param.
Os 3 tipos atuais ficam como estão." Decisão de 2027-01-02: a Terra real entra na fatia, as placas andam e a velocidade delas vai a zero quando
os continentes chegam ao desenho de hoje, e o Máx serve só para a geologia. Tudo o que vem abaixo é proposta. As 5 perguntas ao usuário estão
na seção 10.

## 1. O que é
- É um quarto tipo de mundo, `terra`, ao lado de `standard`, `smaller` e `archipelago` (`src/world/state.ts`, `WorldKind`), e passa a ser
  o padrão do "novo mundo".
- O mundo nasce como a **Pangeia real**, isto é, os continentes de hoje girados de volta até onde estavam há ~200 milhões de anos.
  As placas se abrem pela recomposição de hoje, que lê o mapa pela regra da seção 4 (dorsal e fundo do mar novo incluídos). Elas freiam e **param exatamente no mapa de hoje**.
- Os 3 tipos atuais não mudam, e o gerador de Pangeia aleatória (`generation.ts`) continua servindo a eles.
- Hoje **não existe Terra real no código**: o `?seed=terra` usado nas medições (`docs/testes/bloco0-*/*.json`, `docs/bugs.md:439`) é só
  uma semente de texto comum num mundo `standard`. Para não confundir, o tipo novo entra na URL como `?tipo=terra`. Vale renomear a semente
  das medições (por exemplo, `?seed=medida`) quando elas forem refeitas.
- O branch `teste-200mil` também não tem protótipo de Terra real. Só a frase "Terra real, continente não afunda" aparece, em
  `docs/M2-especificacao.md:2106`.

## 2. Para que serve no jogo
- O jogador reconhece o planeta: vê o Atlântico abrir, a Índia correr para a Ásia e a Europa tomar a forma que ele conhece.
- É a base de duas regras do pedido, "religiões reais, cada uma no lugar real dela" e o feudo europeu, que só fazem sentido com o mapa de hoje.
- O Máx passa a ter um papel só dele, "ver a Terra se formar", sem competir com o ritmo da aldeia (1×, 2× e 4×).

## 3. De onde vem o contorno de hoje (dados)
| Dado | O que é | Licença | Tamanho | Uso |
|---|---|---|---|---|
| **PaleoDEMs de Scotese e Wright (2018), v2** — DOI 10.5281/zenodo.5460860 | altura (terra e fundo do mar) de 540 Ma até hoje, a cada 5 Ma | **CC BY 4.0**, exige crédito | grade de 1°: 9,3 MB (netCDF) ou 20,3 MB (CSV); grade de 0,1° (6′): 207 MB | a grade **0 Ma de 0,1°** dá o mapa de hoje; a de 200 Ma serve de conferência |
| **PALEOMAP PaleoAtlas for GPlates** (Scotese 2016, v3) — zenodo.org/records/10596610 | projeto GPlates; segundo a EarthByte, é de onde saíram `PALEOMAP_PlateModel.rot` (78 KB) e `PALEOMAP_PlatePolygons.gpmlz` (411 KB) | **CC BY 4.0** | zip de 58,4 MB | polígono de cada placa hoje e giro de cada placa de 200 Ma até 0. **A conferir:** a página não lista o que há dentro do zip |
| ETOPO 2022 (NOAA), DOI 10.25921/fd45-gt74 | relevo de hoje, de 15″ a 60″ | a página não diz a licença (obra do governo dos EUA; **a confirmar**) | GeoTIFF/netCDF | reserva, se a grade de 0,1° do PaleoDEM não servir |

- **A grade de 1° é grossa demais para a costa.** 1° tem ~111 km, ou seja, ~3 células do jogo (a célula tem ~39 km com `n = 256`).
  Por isso o mapa de hoje vem da grade de **0,1°** (~11 km), reamostrada para a grade do jogo.
- **Sem dependência nova no jogo.** Um script roda uma vez, fora do jogo (em `scripts/terra/`, pelo programador), e grava dois arquivos em `public/`:
  - altura em Int16 para as 393.216 células: **0,79 MB**;
  - número da placa em Uint8: **0,39 MB**.
  São ~1,2 MB brutos, ~0,5 MB com gzip. Para ler o netCDF, o script pode usar uma ferramenta de desenvolvimento, só nessa etapa. Se não houver
  como sem instalar algo novo, o CSV de 1° lê com texto puro, mas a costa fica pior: é a pergunta técnica do teste (seção 8).
- **Crédito na tela**, exigido pela CC BY: na tela "sobre" ou no rodapé do menu, "Relevo: Scotese & Wright (2018), PALEOMAP PaleoDEMs,
  CC BY 4.0; placas: Scotese (2016), PALEOMAP".

## 4. Como a Pangeia se abre e chega ao mapa de hoje
**O mundo é montado de trás para a frente.** O jogo parte do mapa de hoje, dá uma placa a cada célula e gira cada placa para trás até a
Pangeia. Quando o jogo anda para a frente, cada placa volta ao giro zero, e giro zero é o mapa de hoje **por construção**. Nada depende de o
motor livre "acertar" o destino.

- **Placas:** no máximo 14 (o desenho guarda a placa em 4 bits e `MAX_PLATE_IDS` é 16), então as placas reais são juntadas.
  - [proposta] Placas com continente: América do Norte, América do Sul, África com Madagascar, Eurásia com Ibéria, Índia, Arábia,
    Austrália, Antártida.
  - Placas de mar: Pacífico, Nazca com Cocos, Caribe e Filipinas. Caribe e Filipinas ficam **separadas**: estão em lados opostos do
    planeta e têm giros diferentes, então um giro só para as duas seria falso. São 12 placas; sobram 2 números livres.
  - Os blocos pequenos vão para a vizinha maior.
- **Alvo de cada placa:** um eixo `aᵢ` e um ângulo `θᵢ`, o giro total de 200 Ma até hoje, tirados do arquivo `.rot`.
  Pangeia = girar cada célula de hoje em torno de `aᵢ` por `−θᵢ`.
- **Um progresso só para todas as placas:** `p` vai de 0 (Pangeia) a 1 (hoje). O ângulo que falta a cada placa é `(1 − p)·θᵢ`, então todas
  chegam juntas. O giro sai de `p` direto, sem somar passo a passo, para o erro de arredondamento não se acumular.
  O motor já guarda `angle` e `rot0` por placa e tem `stagesEnabled` (`tectonics.ts`, linhas 291–340).
- **Velocidade até zero:** `p` anda com o controle "Placas" (0 a 100%) e o Máx.
  - Nos primeiros 90% do caminho, a velocidade é constante.
  - Nos últimos 10% a desaceleração é constante: `v = v₀·√(resto / 0,1)`, que chega a **0 num passo finito**. Uma velocidade proporcional
    ao que falta nunca chegaria a zero.
  - Em `p = 1`, o ritmo fica 0 e o jogo manda `platesStopped`. É o mesmo caminho que o arquipélago já usa (`core.ts`, `checkArchipelago`).
- **O que o motor livre deixa de fazer na Terra real** (esses conflitos precisam ser tratados no código):
  - estágios sorteados, reorganização de polos, ruptura, braço que falha, microcontinente e solda: tudo desligado;
  - **guarda polar (`POLAR_GUARD`) desligada**, porque a Antártida real fica no polo;
  - **o mapa é função só de `p`**: na Terra real, a recomposição não soma nada de uma vez para a outra. Ela lê `mapa(p)` pela regra abaixo.
    Nada é destruído; o que some fica guardado no referencial da placa e volta a aparecer.
- **Regra do mapa em `p`** ([proposta]; determinística, sem sorteio). Dados por célula de hoje `s`: placa, altura de hoje `h(s)` e, no
  fundo do mar, a **idade de hoje `a(s)`** em Ma. Continental = `h(s) > −1.000 m` (inclui a plataforma). O tempo que falta é `T(p) = (1 − p)·200 Ma`.
  1. **Existe em `p`:** crosta continental sempre; fundo do mar só se `a(s) ≥ T(p)`. O fundo mais novo ainda não nasceu. Como **todo** o fundo
     de hoje tem menos de 200 Ma, em `p = 0` não existe nenhum fundo de hoje: o oceano da Pangeia é todo o do passo 4.
  2. **Candidatas de uma célula `c` do jogo:** para cada placa `i`, a célula de hoje `sᵢ` que o giro de `i` em `p` põe em `c`. Vale se `sᵢ`
     é da placa `i` e existe em `p`.
  3. **Sobreposição, quem aparece:** continental vence fundo do mar; entre duas continentais, a mais alta (colisão vira montanha); entre duas de
     mar (duas placas de mar sobrepostas, ou mar sobre mar de placa com continente), **a mais nova** (a mais velha é mais densa e afunda, como na
     subducção). Empate: o menor número de placa. As que perdem não são apagadas.
  4. **Célula descoberta** (nenhuma candidata): não anda com placa nenhuma, fica no referencial do mundo e some sozinha quando alguma crosta a
     cobre. Se há crosta de **duas placas diferentes** a ≤ 3 células, é **fenda**: dorsal, idade 0, −2.500 m (`RIDGE_DEPTH`). Senão é **oceano
     antigo** (o mar que rodeava a Pangeia), −5.000 m, o fundo mais velho do jogo (`oceanDepthAt` no máximo).
  5. **Profundidade do fundo que já nasceu:** a idade em `p` é `τ = a(s) − T(p)`. A altura é `h(s) + f(τ) − f(a(s))`, com
     `f(t) = −2.500 − 2.500·√(min(1, t / 80 Ma))` [proposta], a curva do jogo (`oceanDepthAt`) em Ma. Na dorsal, `τ = 0` e a célula sai rasa. Com
     `p = 1`, `τ = a(s)`: a correção vale 0 e o fundo é **o de hoje, exato**, sem mistura e sem salto.
  - **De onde vem `a(s)`** (técnico; o programador decide, registrando): (i) de uma grade de idade do fundo do mar, por exemplo a da EarthByte
    (Seton et al. 2020), com a **licença a conferir** antes de usar; (ii) se não houver, pela curva `f` invertida a partir de `h(s)`, sem dado
    novo. A (ii) erra em planaltos submarinos e no fundo mais velho que 80 Ma, que sai todo "80 Ma".
- **O que chega exato e o que não chega:**
  - a **terra e a costa** chegam exatas, a partir do mapa de hoje;
  - o **fundo do mar** também chega exato: pela regra 5, a correção de idade vale 0 em `p = 1`. Não há mistura depois da chegada, e nenhuma
    recomposição de placa depois de parar (seção 9).
  - **Relevo durante a abertura:** o que fazer com o Himalaia, que hoje já existiria em cima da Pangeia, ainda está em aberto. Opções:
    (a) relevo de hoje desde o começo, barato e errado no começo;
    (b) ⭐ montanhas jovens baixas no começo, subindo com `p` até a altura de hoje, barato;
    (c) relevo do PaleoDEM de 200 Ma posto no referencial da placa, trabalho alto;
    (d) o relevo nasce só de colisão do motor, mais bonito e sem garantia de chegar a hoje.

## 5. Quanto tempo leva (no Máx, só a geologia)
Contas com a célula de 0,0061 rad, `MAX_PLATE_RATE` = 1,4·10⁻⁵ rad por passo a 100%, 12 passos por ano e o Máx a ~190 passos/s
(`docs/testes/200mil-criterios.md:67`). O maior giro real, `θmax`, sai do `.rot`; é provável que fique entre 60° e 90°, com a Índia e a
Antártida no topo. **As contas devem ser refeitas com o θ de verdade.**

| θmax | passos | anos de jogo | recomposições (1 a cada ~877 passos) | tela no Máx, placas 100% | a 4× (48 passos/s) |
|---|---|---|---|---|---|
| 60° | ~75 mil + ~7,5 mil de freio | ~6.900 | ~94 | **~7 min** | ~29 min |
| 90° | ~112 mil + ~11 mil de freio | ~10.300 | ~141 | **~11 min** | ~43 min |

O freio (últimos 10% com `v = v₀·√(resto/0,1)`) leva o dobro do tempo que esses 10% levariam na velocidade constante: soma 10% ao total.

- Com as placas no padrão de 25%, o tempo fica 4× maior.
- **Não dá para apenas subir a velocidade.** Entre uma recomposição e a seguinte a placa anda 2 células (877 passos), e na espera do ajudante
  (480 passos) anda mais 480 × 1,4·10⁻⁵ / 0,0061 ≈ 1,1 célula. São ~3,1 células, e o alcance do desenho é de 3,5 (`geology.ts`,
  `APPLY_DELAY_TICKS`). Sobram só **3,5 / 3,1 ≈ 1,13×**: o melhor caso de 90° fica em ~10 / 1,13 ≈ **8,8 min** sem o freio, ~9,6 min com ele.
- Se a recomposição no ajudante passar de ~2,5 s, o relógio espera. Nesse caso, o que limita o Máx é ela, não os 190 passos/s: o tempo real
  fica entre 7 e 15 min, e o teste mede.
- O ano de jogo na chegada (~7 a 10 mil) entra na pergunta Q1.

## 6. Onde a fatia ("A última aldeia") fica
- O cenário pede "costa temperada (campo, mata e rio)" (`cenario-ultima-aldeia.md`, linha 14). O feudo e a igreja medieval apontam para a
  Europa atlântica.
- **Vale o clima do jogo, não o real.** O jogo calcula a temperatura por `28 − 52·(|lat|/90°)^1,5` e não tem corrente do Golfo.
  - A 45°, dá 9,6 °C; a 48°, 7,8 °C; a 50°, 6,5 °C.
  - Na tabela do jogo, o bioma é temperado de 4 a 18 °C. Acima de ~55° vira taiga, mais frio que a Escandinávia real.
  - A faixa boa fica entre 42° e 52°.
- **Cada célula tem ~39 km.** Por isso o lugar precisa fugir de ilhas pequenas e pontas finas, e a aldeia (Vau) e o interior (Alto, 4 aldeias)
  precisam caber em terra contínua.
- O "rio" é o do jogo, não o real. O programador confere se cai um rio no lugar escolhido, ou o cenário marca o rio.
- As opções de lugar estão na pergunta Q4.

## 7. O que é testável por função pura (Vitest)
1. `terraProgress(passo, ritmo)` não desce nunca, chega a 1 num passo finito e, depois disso, a velocidade é exatamente 0.
2. **A distância ao mapa de hoje cai sempre:** `D(p) = max ᵢ (1 − p)·θᵢ` desce a cada passo com ritmo > 0.
   Essa conta mede o ângulo que falta, não a costa. A sobreposição das costas não cai sempre, e o nível do mar muda com o clima.
3. Com `p = 1`, o giro de cada placa é a identidade (erro < 10⁻⁹) e a terra do jogo é igual à do mapa de hoje célula por célula.
   A conferência é feita com o nível do mar e o controle de clima em 0.
4. **Mesma semente, mesmo mundo:** dois mundos da mesma semente dão o mesmo resumo (hash) do relevo em p = 0, 0,5 e 1.
   - Com outra semente, a terra de hoje continua igual.
   - Mudam nomes, jazidas, o ruído de chuva e temperatura, bichos, desastres e o lugar exato do cenário.
5. Leitura do arquivo:
   - a fração de terra fica em ~29% ± 2;
   - **reamostragem** [proposta]: a altura da célula do jogo (~39 km) é a **média** dos pontos de 0,1° que caem nela. O teste confere a
     média (±1 m) em 10 células sorteadas pela semente;
   - picos e fossas saem mais rasos que o real, porque a média alisa: a fossa das Marianas tem poucas dezenas de km de largura e o
     Everest é um ponto. O teste não promete −7.000 m nem 8.000 m. Pede só a forma: a célula mais funda a ≤ 2 células da Fossa das
     Marianas (11,35° N, 142,2° E) fica abaixo da média das 8 vizinhas dela e abaixo de −5.000 m (a planície abissal mais funda do jogo);
     a célula mais alta a ≤ 2 células do Everest fica acima da média das vizinhas e acima de 4.000 m. O valor exato, o script anota para o
     usuário ver;
   - nenhuma placa passa de 14.
5b. **Regra do mapa em `p`** (seção 4): em todo `p` testado (0; 0,25; 0,5; 0,75; 1), cada célula tem **um dono só**; em `p = 0` não aparece
   nenhum fundo de hoje; em `p = 1`, nenhuma célula descoberta e o fundo igual ao de hoje célula por célula; duas rodadas em `p = 0,5` dão o
   mesmo hash; uma célula de fundo com `a(s) = T(p)` tem altura −2.500 m ± 1.
6. Crosta escondida: a área continental total nunca cai mais que 0,5% entre p = 0 e p = 1.
7. Com `p = 1`, `platesStopped` sai uma vez só. Se o jogador religar as placas, segue o que ficar decidido na Q2.

## 8. Plano de TESTE em branch separado (`teste-terra`, a partir de `rumo-novo`, descartável, sem visual novo)
Pedido, etapa E: "dois testes no meu notebook: 200 mil pessoas … e o mundo Terra real". O que medir no notebook:

| # | Medida | Como | Critério [proposta] |
|---|---|---|---|
| 1 | Script de preparo | roda uma vez e mede tempo e tamanho do arquivo | < 2 min; ≤ 1,5 MB bruto |
| 2 | Conteúdo do `.rot` | abrir o zip 10596610 e achar o `.rot` e os polígonos; anotar θ de cada placa | se não tiver, a Q5 cai para a opção (d) |
| 3 | Chegada | sem tela (Node), Máx até parar: passos, anos, recomposições | para sozinho; sobreposição terra × alvo ≥ 97%; buracos < 0,5% |
| 4 | Recomposição | tempo no ajudante, com p50, p95 e o pior | pior ≤ 1 s sem o relógio esperar (meta da regra 6); geração ≤ 1,5 s |
| 5 | Tela | Firefox no Máx, pelo `passo-oficial.sh`: minutos até parar, fps, pior passo | ≤ 11 min (90°, com freio); 60 fps; pior passo ≤ 50 ms (meta da regra 6; hoje é 206 ms e a 0.1b conserta) |
| 6 | Memória | pico durante a deriva e depois de parar | ≤ 400 MB (hoje 268–371 MB; a Terra soma ~2–4 MB) |
| 7 | Mesma semente | duas rodadas com o mesmo hash; uma semente diferente com a mesma terra | igual |
| 8 | Conferência com o dado | 4 imagens (p = 0; 0,33; 0,66; 1) ao lado do PaleoDEM de 200, 130, 65 e 0 Ma, para o usuário ver | leitura do usuário |

## 9. Custo de desempenho
- **Geração:** lê 1,2 MB em vez de gerar a Pangeia. Deve ficar mais rápida que a de hoje (a medir).
- **Por passo:** uma conta de `p` e um giro por placa, quase nada.
  - A recomposição acontece no mesmo ritmo de hoje, com menos trabalho: sem estágios, sem solda e sem ruptura.
  - **O bloqueio é o passo de 206 ms da recomposição aplicada**, que a 0.1b já precisa consertar.
- **Depois de chegar:** não há mais nenhuma recomposição de placa (como a velocidade 0 de hoje); seguem só as do clima. É a melhor situação
  para a aldeia.
- **Memória:** +~2–4 MB (arquivo, número das placas e referência escondida).

## 10. Perguntas ao usuário (regra 14)
**Q1. Quando "A última aldeia" começa?**
- (a) Depois da chegada, num mapa de hoje já parado, carregado pelo cenário, com o ano contado de novo a partir de 1. Custo: baixo; a aldeia
  nunca sente recomposição. **Não recomendada:** na fatia, as placas nunca andariam, e isso traz de volta "placas paradas na fatia", que o
  usuário derrubou em 2027-01-02 ("as placas andam"). Fica só como opção, se o usuário quiser reabrir aquela decisão.
- (b) ⭐ Na mesma partida, quando as placas param: o cenário abre na Pangeia, o jogador vê a abertura (no Máx ou com o botão "ir para hoje"
  da Q3) e a aldeia nasce no mapa de hoje. Custo: médio; ~7 a 11 min de espera no Máx, ou nenhuma com o botão; o ano fica em ~7 a 10 mil.
- (c) Durante a deriva, com as placas andando devagar. Custo: a aldeia anda com a placa; exige a 0.1b perfeita e um ano de milhares.
- (d) Começa na Pangeia. Custo: baixo, mas a Europa medieval não existe ali.
- (e) Como a (b), mas a aldeia já existe desde a Pangeia, num lugar que a regra do mapa em `p` leva até a Europa. Custo: alto; a aldeia
  atravessa ~140 recomposições.

**Q2. O que acontece quando o jogador usa "velocidade das placas", "empurrar placa" e "rachar continente" (pedido, linha 101)?**
- (a) ⭐ A velocidade só muda o ritmo de `p` e pode congelar. Empurrar ou rachar tira o mundo do caminho: aparece o aviso "deixa de ser a Terra
  de hoje" e o motor livre segue. Custo: médio.
- (b) O caminho puxa de volta, como uma mola. Custo: alto; a costa treme.
- (c) Empurrar e rachar ficam bloqueados até chegar e liberados depois. Custo: baixo.
- (d) Bloqueados sempre na Terra real. Custo: mínimo; perde ferramenta.

**Q3. Quanto tempo a abertura leva na tela (Máx, placas 100%)?**
- (a) ⭐ Começar em 200 Ma, com um giro: ~7 a 11 min, mais um botão "ir para hoje" que salta direto. Custo: baixo.
- (b) Começar em 150 Ma (Pangeia já rachando): ~5 a 7 min. Custo: baixo; perde o começo.
- (c) 200 Ma, com recomposição a cada 3 células e um desenho de alcance maior: ~5 a 7 min. Custo: trabalho alto no desenho.
- (d) Sem limite: só o ritmo das placas. Custo: nenhum; pode passar de 30 min a 25%.

**Q4. Onde fica a aldeia?** Latitude do jogo entre 42° e 52°.
- (a) ⭐ Foz do Loire e sul da Bretanha (~47° N): costa larga, rio grande e interior amplo para Alto.
- (b) Normandia e foz do Sena (~49° N).
- (c) Sul da Inglaterra e Tâmisa (~51° N). Fica numa ilha: a guerra por terra tem menos espaço.
- (d) Costa cantábrica e Astúrias (~43° N): montanha perto do mar e rios curtos; no jogo, o interior para Alto fica estreito.
- (e) Costa do Mar do Norte e Reno (~52° N). Costa baixa; no jogo, pode virar pântano.

Custo igual para todas: o programador confere o rio e o bioma do jogo no lugar.

**Q5. Quão fiel é o caminho das placas?**
- (a) ⭐ Um giro direto por placa, de 200 Ma até hoje. Custo: baixo; a distância cai sempre, mas a ordem real se perde
  (o Atlântico Sul abre junto com o Norte).
- (b) O caminho real em etapas de 10 Ma, do `.rot`. Custo: médio; fica mais fiel (a Índia corre e depois bate). "Cai sempre" só vale contando
  o tempo que falta, não a distância de cada placa.
- (c) Só 4 etapas (200, 130, 65 e 0 Ma). Custo: baixo a médio; meio-termo.
- (d) Sem `.rot`: o giro de cada placa é ajustado por script, comparando o PaleoDEM de 200 Ma com o de hoje. Custo: médio; é o plano B se o
  zip não tiver o arquivo.
- (e) Sem placas, trocando as imagens do PaleoDEM. Custo: baixo, mas **contraria a decisão** (placas andam) e quebra o que anda na placa.

## 11. Ligações, riscos e sprites
- **Ligações:**
  - tectônica e geologia (`tectonics.ts`, `plates.ts`, `geology.ts`), clima (nível do mar), jazidas (pela semente) e Crônica (o fato
    "Fim da Pangeia" já existe);
  - religiões no lugar real e o cenário da fatia;
  - menu "novo mundo" (tipo padrão) e salvar (guardar `p` e o tipo).
- **Riscos:**
  - o `.rot` ausente ou com licença diferente (plano B: Q5 d);
  - buracos de crosta, se a sobreposição destruir;
  - a costa na chegada mudando com o ciclo glacial, porque o mar sobe e desce. O teste fixa o clima; no jogo, é normal;
  - as placas sem guarda polar;
  - o tempo de tela passar de 11 min, se a recomposição não cair;
  - a regra do mapa em `p` deixar costuras (célula de fenda entre placas que não se afastam); o teste 5b e as imagens do teste 8 mostram.
- **Sprites:** nenhum. O crédito é só texto.

Fontes: zenodo.org/records/5460860 (PaleoDEMs, CC BY 4.0, lida em 2027-01-02); zenodo.org/records/10596610 (PaleoAtlas, CC BY 4.0);
earthbyte.org/webdav/ftp/incoming/mchin/plate-models/PALEOMAP (lista do `.rot` e dos polígonos); ncei.noaa.gov/products/etopo-global-relief-model.
