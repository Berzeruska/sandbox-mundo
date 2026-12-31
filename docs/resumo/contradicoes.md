# Contradições do pedido de 2026-12-31 (2026-12-31)

Feito pelo mecanicista. Para cada ponto em que o pedido (`docs/pedido-2026-12-31.md`, **P**) bate de frente com o que valia antes
(`docs/decisoes.md` e os outros docs) ou com o código (`src/`): o que diz o pedido, o que dizia antes (arquivo, data, **quem decidiu**),
o que o código faz, e o tipo:
- **Substituição**: o pedido manda claramente; basta registrar e, na etapa G, mudar o código.
- **Pergunta**: o pedido deixa uma escolha aberta, ou duas regras novas e velhas podem conviver. A pergunta está no fim.

"CC" = decidido pelo Claude Code sozinho no modo contínuo (2026-12-30/31, `docs/revisao-final.md`). "CC-prov" = decidido pelo Claude Code
como provisório no bloco "fechar o M3" (`docs/decisoes.md`, 2026-11-09). "U" = decidido pelo usuário. "O" = origem: os docs iniciais (`00` a `07`), aceitos no M0, sem decisão datada do usuário.

## Tabela

| # | Tema | Pedido (P) | Antes | Código hoje | Tipo |
|---|---|---|---|---|---|
| 1 | Começo dos humanos | só existem depois que deus põe; acabam os 6 bandos (8) | 6 bandos sem fogo no começo (CC, `revisao-final.md` Fase 3, `M4-especificacao.md` item 2, 2026-12-31). U (02-marcos, 2026-11-05): "nascem nômades na pré-história" | `PEOPLE.startBands = 6` (`src/data/people.ts`) | Substituição |
| 2 | Unidade da simulação das pessoas | cada pessoa simulada, teto 200 mil, 3 níveis (8) | **por povoado e por país** (CC, `revisao-final.md` "decisões que mais mudam o jogo" nº 1). Claude Code (2026-10-14, histórico 8): "dois níveis de simulação: números de longe, indivíduos de perto". U (decisoes.md 2026-11-03, item 18): "de longe números, de perto indivíduos, mas sempre indivíduos para exércitos" | `src/world/people.ts` (registro por bando/aldeia com "gente" = número), `polity.ts` (por país) | Substituição |
| 3 | Pôr pessoas | um clique põe um, segurar põe vários (7) | põe um bando (CC, M4) | `people` op `place` | Substituição |
| 4 | Soldados | cada pessoa simulada (8); a guerra nova em `guerra.md` | U (`06-guerra.md`, 2026-11-03): cada soldado calculado também de longe, com **4 a 6 formas de otimizar, medidas**, para o usuário escolher. CC (M6): combate agregado por exército, "as 4–6 formas não foram medidas" | `src/world/war.ts` (exército = número), 1 soldado desenhado a cada 20 (`src/pixel/armies.ts`) | Substituição (e as 4–6 formas medidas continuam devidas: etapa E) |
| 5 | Globo limpo | sem seletor: nenhuma fronteira, ícone, nome, ponto, seta ou número de exército (8) | U (`06-guerra.md`, 2026-11-03): de longe o exército é uma peça com "5.000 soldados"; O (`06-guerra.md`): "frente como linha colorida com setas". CC (M4/M6): manchas de país e pontos dos povos | `drawPeopleOnGlobe` e `drawWarOnGlobe` em `src/app.ts`, sempre ligados | Substituição (o número vai para "Ver exércitos e frentes", 9) |
| 6 | Número de animais | total fixo bem menor (terra 3.760, mar 840; javali 250 e leão 120 do usuário, o resto [proposta]) (8) | densidade por bloco (CC-prov, 2026-11-09, E1–E3); especificação da ecologia aprovada no modelo "de longe números, de perto indivíduos" (U, 2026-11-06) | ~60 mil de terra e ~519 mil do mar no ano 200 (tabela em `docs/resumo/mecanicas.md` §5); jacaré só 14 (abaixo dos 100) | Substituição nos números; **pergunta** sobre o modelo (P6) |
| 7 | Peixe | 400 cardumes **desenhados**; "não pode cobrir a água" (8) | — | ~470 mil unidades de cardume **simuladas**; até 5 desenhadas por pedaço de perto. Simulado e desenhado não se comparam | Substituição (o número que vale é o da tela; conferir na tela) |
| 8 | Comida da caça | recalibrar (8) | `meatFeeds`, `hunt` etc. (CC, M4: "não mexer na ecologia calibrada") | `src/data/people.ts` | Substituição |
| 9 | Classes | 10 classes, cada uma com influência e problema quando sobra (8) | **4 classes** (U, `05-civilizacao-politica.md` e `02-marcos.md`, 2026-10-15): elite cultural, política, militar com chefe do exército, operários | `CLASSES`, `CLASS_SHARE` em `src/data/politics.ts` | Substituição; **pergunta** só sobre o chefe do exército (P9) |
| 10 | Governo | chefia, monarquia, república, ditadura, militar, partido único, teocracia (8) | escada de estágios (O: `05-civilizacao-politica.md`; `00-visao.md` pilar 2): bando → chefia → feudos e burgos → reino feudal → monarquia centralizada → revolução → estado moderno (república, monarquia constitucional, ditadura, partido único). Tabela e requisitos: CC (M5) | 8 regimes em `REGIMES` (`src/data/politics.ts`); não há militar nem teocracia | Substituição (a lista é decisão do usuário); **pergunta** só sobre o que sobra (P2) e o que separa ditadura de militar (P3) |
| 11 | Economia | escolha separada do governo: feudal, mercantil, capitalista, comunista, mista (8) | O (`05`): tradicional, feudal, mercantilista, mercado, planificado, misto. CC (M5): o regime e a ideologia escolhem o sistema | `ECONOMIES` (6), escolhido pela política | Substituição na lista e na separação; **pergunta** sobre "tradicional" (P2) |
| 12 | Ideologias | não aparecem; o menu tem "mudar ideologia" (9) e "opostos se odeiam" (8) | 6 eixos de 0 a 1 por país, classe e líder; polarização (O, `05`) | `AXES` em `src/data/politics.ts`, `polity.ts` | **Pergunta** (P4) |
| 13 | Evolução das eras | 7 eras; era do mundo é teto que só sobe pelo botão; cada país chega no seu tempo; lembrança (8) | U (`02-marcos.md`, 2026-11-05): "Idade Média, Renascimento, Era Moderna e as outras"; **questão aberta**: "avançam sozinhas, com deus só acelerando?". O (`05`): automática **ou** concessão divina. CC (M7): 6 épocas militares por pesquisa + recurso | `ERAS` em `src/data/tech.ts` (antiga → atômica); `grant` sobe regime | Substituição (a lista e a pergunta aberta de 2026-11-05 ficam respondidas: o país sobe sozinho até o teto). **Pergunta** sobre conceder avanço (P11) e era inicial (P12) |
| 14 | Renascimento | não está na lista das 7 eras (8) | U (02-marcos, 2026-11-05) citava "Renascimento" | — | Substituição (a lista nova manda; cabe dentro de "Média"→"Moderna") |
| 15 | Golpe e revolução | de deus: escolho o país e no que vira; golpe gradual, pode ser descoberto → repressão ou guerra civil; revolução nasce do povo (8) | O (`05`): golpe e revolução por regras de legitimidade, automáticos. CC (M5): tabela de chances; revolução "sem exigir fome"; golpe sempre vira ditadura | `TRANSITIONS`, `POLITICS.coupChance` etc. (`src/data/politics.ts`) | **Pergunta** (P5: os automáticos continuam junto com os de deus?) |
| 16 | Paz | eu ofereço, eles decidem (8) | O (`06`): moral abaixo do limiar → pedido de paz. CC (M6): paz automática por moral baixa ou 25 anos | `war.ts` (`peace`, `W.maxYears`, `W.peaceMorale`) | **Pergunta** (P5) |
| 17 | Bomba atômica | humanos usam raramente, em desespero, com inverno nuclear (8) | CC (M7): dois atômicos não brigam e a bomba **nunca** é usada ("o mundo não se autodestrói"). U (`02-marcos.md` M7): "dissuasão e reconstrução para o mundo não se autodestruir"; U (`04-ecologia.md`, 2026-10-15): bombas grandes → inverno nuclear | `src/world/tech.ts`, `war.ts` (`dissuasao`) | Substituição do uso; **pergunta** sobre dissuasão × guerra fria (P10) |
| 18 | Guerra fria | < 25% de diferença de força: sem guerra direta; corrida, espiões, apoio a rebeldes (8) | nada antes; só a dissuasão atômica (CC) | não existe | Substituição (novo) |
| 19 | Doutrinas de guerra | cada povo tem doutrina própria, com base real e fonte; exemplos "vietnamita", "brasileira", "americana" (6) | U (`06-guerra.md`, 2026-10-15): "doutrinas **não pertencem a países**: surgem da cultura, do terreno e da tecnologia". U (`06`, 2026-11-03): soviética, alemã, vietnamita, brasileira, terra arrasada, japonesa, "**só a ideia; nomes e regras nossos**". CC (M6): 6 doutrinas com nome nosso | `DOCTRINES` em `src/data/war.ts` | **Pergunta** (P1) — pode já estar respondida em `docs/mecanicas/guerra.md` |
| 20 | País | obrigatórios: povo, território, governo, soberania; coesão; parte-se com pouca coesão (8) | CC (M4): chefia junta aldeias até 9 blocos, teto de 10 (20 por conquista) | `nationReach`, `nationMax` (`src/data/people.ts`) | Substituição |
| 21 | Cidades | como eram em cada era; futuro de ficção; grade com governo forte; estilo pela cultura (8) | U (02-marcos, 2026-11-05): estilos árabe, sumério, grego, chinês, japonês, favela brasileira; usinas, prédios, quartéis, muralhas. CC (M4): aldeia de cabanas "pelo vídeo" | só aldeia (`src/pixel/villages.ts`) | Substituição (as listas se somam; nenhuma contradiz a outra) |
| 22 | Genética | pessoas simuladas uma a uma (8); "a cor não define capacidade" (8) | U (02-marcos, 2026-11-05): a regra e os cruzamentos. CC (M5): banco de alelos **por povo** | `src/world/genetics.ts` | Substituição (a regra fica; o lugar dos genes vai para a pessoa) |
| 23 | Míticos: visual e mecânica | reprovados; refazer a partir dos contos; sanidade (8) | CC (`M3-miticos.md`, `revisao-final.md` Fase 2): 12 míticos, poderes só sobre bichos, plantas e chão; revisor "sem diferença grosseira" na 4ª rodada (revisor era o próprio Claude) | `stepMythics` em `src/world/ecology.ts`, `src/data/mythics.ts`, `src/pixel/mythic-art.ts` | Substituição |
| 24 | Míticos agrupados | cada ser é um só: Dagon é um e Abissal é outro; Coisa Antiga é uma só (7) | CC: "Dagon e os Abissais" e "Coisas Antigas" como um ser cada | `species.ts` (`dagon`, `coisasAntigas`) | Substituição |
| 25 | Míticos novos e objetos | Carniçal, Magro-noturno, Yith; 5 objetos (9) | — | não existem | Substituição (novo); **pergunta** sobre reprodução (P8) |
| 26 | Quem põe os míticos | lista no menu (9); "culto aos míticos nasce sozinho em qualquer era" (8) | U (`04-ecologia.md`, 2026-11-05): dragão, kraken e baleia branca **só deus põe**. CC (M3-miticos): nenhum nasce, se reproduz ou envelhece | só deus põe (`life` op `place`) | Sem contradição (o culto nasce sozinho; o ser, não). Só confirmar na P8 |
| 27 | Vídeos | deixam de ser referência; para a lixeira (1) | U (ORDEM-FINAL e bloco pixel 2D, 2026-12-30): "o estilo tem que ficar igual ao dos vídeos"; CC usou os vídeos como critério (a) de **todas** as decisões | desenho de bichos, aldeia, trincheira, tanque, cratera, globo (cores #0e2d5d etc.), noite e estações saíram dos vídeos | Substituição (feita pelo coordenador nos docs; no código fica até os sprites novos) |
| 28 | Imagens aprovadas | só as que o usuário põe em `~/Downloads/sprites-jogo/` (7) | `docs/img/referencias/LEIAME.md` (2026-11-05): "**desenhos do usuário**, feitos para o jogo"; U (2026-11-06): "tudo segue ao máximo `docs/img/referencias/`". Já rebaixadas em 2026-12-30 (U): "deixa de mandar na forma, na cor e na luz; a lista de espécies continua valendo" | não são usadas no jogo | Substituição; **pergunta** sobre o que fazer com elas (P13) |
| 29 | Desenho por código | todo ser, construção, veículo, arma, planta e ícone ganha sprite novo; não desenhar sprite novo por código (7) | U (ORDEM-FINAL, 2026-12-30): "desenhe cada sprite pixel a pixel, numa grade com paleta" (desenho por código); CC: 12 míticos e bichos do mar em código | `src/pixel/*-art.ts`, `plants.ts`, `pixel-icons.ts` | Substituição |
| 30 | Tamanho dos seres | pessoa ~6×9 e cervo ~9×9 "pequeno demais"; o usuário escolhe 1×, 2× ou 3× no piloto (7) | U (`00-visao.md`, 2026-10-15): "pessoas e cidades bem pequenas no mapa, para o planeta parecer vasto". U (2026-11-06): escala opção 5 | `people-art.ts`, `beasts-art.ts` | **Pergunta** já marcada pelo usuário para o piloto (etapa C); não perguntar agora |
| 31 | Menu | organização e desenho são do usuário (9; etapa F) | U (ORDEM-FINAL, 2026-12-30): menu medieval em pixel, laranja e amarelo, "funções, organização e tamanho dos botões ficam como estão". U (2026-10-19): "um efeito por vez". CC: fonte Jersey 10, 47 ícones | `src/ui/menu-state.ts` (7 categorias), `pixel-icons.ts`, `style.css` | Substituição (o menu atual vale só até a etapa F) |
| 32 | Noite e estações | estão no menu Mundo (9); mecânica não descrita | **nunca decididas pelo usuário**: CC decidiu "pelos vídeos" (M8): só cor, noite em 4 min de tempo real | `src/pixel/seasons.ts` | **Pergunta** (P7) |
| 33 | Som | está no menu (9) | CC (M8): sintetizado, sem volume; "o timbre não foi ouvido" | `src/audio/sound.ts` | Sem contradição; pendente de ouvir e aprovar |
| 34 | Planeta padrão | Terra real; a Pangeia chega ao mapa de hoje e as placas param; os 3 tipos atuais ficam (8) | U (M2, 2026-10-15): o mundo padrão nasce Pangeia sorteada que se abre em ~2 min e segue no ciclo de Wilson | `WorldKind = 'standard' \| 'smaller' \| 'archipelago'` | Substituição; **pergunta** se as placas podem voltar a andar (P14) |
| 35 | Tempo ao controlar ser | 1 dia por segundo (8) | U (2026-11-09): ritmo opção 5 (1/12 dentro da vista de perto) | o jogo conta 12 passos por ano (`TICKS_PER_YEAR = 12`, `src/core/time.ts`): não existe "dia" | Detalhe técnico (o programador cria o passo de dia só nesse modo); sem pergunta de design |
| 36 | "Mudar" bicho | está no menu Vida (9) | CC-prov (2026-11-09): vale para a espécie inteira, porque não havia indivíduos | `ecology.ts` (`TRAITS`) | **Pergunta** (P6) |
| 37 | Clima extremo social | não citado | U (`05`, 2026-11-03): no frio máximo, cidades-fábrica e canibalismo; no calor máximo, gangues, veículos, vilas especializadas, água e floresta como poder. U (2026-11-05): "vila gasolina", "era dos piratas" | não existem | Sem contradição (não foi revogado); **pergunta** se continua (P15) |
| 38 | Doutrina no menu Humanidade | "doutrina" (9) | — | — | **Pergunta**: doutrina de guerra ou religiosa? (P1b) |
| 39 | Decisões do modo contínuo | o modo contínuo acabou; voltam as regras 1, 9, 14 e as paradas da 11 (1) | `docs/revisao-final.md`: dezenas de decisões do CC (marcadas ★ as que mais mudam o jogo) | o código do `marco-8` é feito delas | Substituição geral: todas viram provisórias. As que contrariam o pedido estão nesta tabela; as que não contrariam (ex.: trincheira só na época industrial, aquecimento até +2,5 °C, recurso importado por troca, conquista até 20 aldeias, cratera do meteoro não vira lago de perto, cor do bioma no globo = média do chão) precisam passar pelo usuário quando a mecânica delas for revista |
| 40 | Quem começa a guerra | deus: toco numa nação e depois na outra (8, 9: "provocar guerra") | O (`06`): "tudo é decidido pela IA das nações". CC (M6): tensão + líder ambicioso declara | só a IA declara (`war.ts`); deus não tem como provocar | **Pergunta** (P5: a IA continua declarando sozinha?) |
| 41 | Frente fluida e logística | guerra nova em `guerra.md`: como a frente anda, suprimento, cerco (6) | O (`06`): campo de controle fino por célula, desenhado como linha suave; linha de suprimento cortada derruba moral e combate. M6 repetia isso | CC (M6): o controle é do povoado mais perto, a conquista vai de povoado em povoado, o suprimento só cai com a distância de casa (`war.ts`) | Substituição (vale o que o usuário aprovar em `guerra.md`; o código atual não cumpre nem o `06`) |
| 42 | Planeta no extremo de temperatura | não citado | U (`02-marcos.md`, 2026-11-03): frio máximo = era glacial total; calor máximo = deserto vermelho; civilizações nesses extremos no M5/M6 | a física existe (`climate.ts`); a parte das civilizações não | Sem contradição (não foi revogado); entra na P15 |
| 43 | Degrau do terremoto (B5) e toques do B8 | não citado | U (2026-11-04, histórico 74): B5, B7 e B8 **não aprovados, adiados**. CC (M8, histórico 126): fez B5 e B8 mesmo assim | `quake-damage.ts`, `hud.ts` | **Pergunta** (P20) |
| 44 | Pôr bicho | um clique põe um, segurar põe vários (7) | U (E6, 2026-11-09); quantidade CC-prov | um toque põe o grupo médio da espécie (cervo 4, antílope 8), mítico 1 (`src/app.ts`) | Substituição |
| 45 | Modo econômico | não citado | registrado no M2 para o ajuste fino (`M2-especificacao.md`); CC fez no M8 | `src/render/eco.ts` | Sem contradição; a revalidar |


## Correção do item 7 (sprites), mandada pelo usuário em 2026-12-31

O que a correção (fim de `docs/pedido-2026-12-31.md`) contradiz nos docs e no código. Conferido em `src/pixel/beasts.ts`, `beasts-art.ts`,
`people-art.ts`, `sea-art.ts`, `mythic-art.ts`, `plants.ts`, `villages.ts`, `armies.ts`, `herds.ts`.

| # | Tema | Correção diz | Antes | Código hoje | Tipo |
|---|---|---|---|---|---|
| 46 | Sprite padrão | o padrão é um **humano normal, sem era** (gerado no PixelLab); aprovado, vira a referência de vista, luz, proporção, paleta e tamanho de pixel | item 7 original do mesmo pedido: "primeiro só o cervo; aprovado, ele vira o padrão dos outros" | — | Substituição |
| 47 | Ordem do piloto | a) humano base; b) pessoa da Idade Média feita por nós; c) cervo, Dagon, casa medieval e tanque, conforme as bases chegarem | item 7 original: cervo, pessoa medieval, Dagon, casa e tanque, começando pelo cervo | — | Substituição |
| 48 | Quem gera | o usuário gera as bases fora daqui, em PixelLab, Gemini e GPT; cada família numa IA; nós não acessamos, não instalamos, não gastamos | item 7 original: "a IA ainda não foi escolhida". `CLAUDE.md` (seção Equipe): "não escolher, instalar nem pagar IA de imagem" | — | Substituição (a proibição de acesso continua; muda só que as IAs agora têm nome) |
| 49 | Desenhar sprite | nós criamos **variações** (roupa, cor, arma, era) em cima de base aprovada; base nova continua proibida; [proposta] o artista limpa defeito pequeno, mostrando antes e depois; tudo passa pelo usuário | item 7 original e `CLAUDE.md` (Equipe): "não desenhar sprite novo por código". U (ORDEM-FINAL, 2026-12-30): "desenhe cada sprite pixel a pixel" | todos os seres são desenhados por código, sem base | Substituição; a linha do `CLAUDE.md` precisa ser ajustada pelo coordenador |
| 50 | Contorno | indiferente para o usuário; [proposta] contorno **preto fino em tudo**, igual ao do humano base, sem misturar com desenho sem contorno | `docs/M3-estilo.md` (bloco pixel 2D, 2026-12-30, estilo dos vídeos): "sem contorno preto; a forma sai do contraste de tons"; copas "sem contorno". Já riscado no `M3-estilo.md` pelo coordenador | **hoje é misturado:** bichos de terra **sem contorno** (`beasts.ts`: "Sem contorno preto"); plantas sem contorno (`plants.ts`); **pessoas com contorno** marrom-escuro #2a1e14 de 1 px (`people-art.ts`, `outline`); bichos do mar e míticos com contorno escuro (`sea-art.ts`, `mythic-art.ts`) | Substituição se a proposta ficar; o piloto decide |
| 51 | Tamanho da pessoa | humano base em quadro de 32×32, **~30 px de altura**; o piloto mostra o original (~30), 2× e o atual (~9) | item 7 original: "hoje a pessoa tem ~6×9"; mostrar atual, 2× e 3×. `00-visao.md` (U, 2026-10-15): pessoas "bem pequenas no mapa" | pessoa num quadro de 8×13 px, corpo ~6 × ~11 com o contorno (`people-art.ts`); pinheiro ~34 px de altura, cabana ~37 de largura (`plants.ts`, `people-art.ts`) | **Pergunta já marcada pelo usuário** para o piloto; só a P19 esclarece o "2×" |
| 52 | Direções | o humano base vem em **8 direções**, todas com a mesma altura e linha do pé | — | **1 direção desenhada** (de lado, olhando para a direita) e espelhada para a esquerda: 2 na tela, para pessoas, soldados, tanques e bichos (`flip` em `villages.ts`, `armies.ts`, `herds.ts`; o desenhista só sabe espelhar, `renderer.ts`) | Substituição para o humano; **pergunta** para os outros seres (P18) |
| 53 | Quadros de animação | não citado (variações: roupa, cor, arma, era) | M3-miticos e Fase 1 (CC): bichos e míticos com 10 quadros | pessoa com 4 quadros (parado, 2 de andar, trabalhar); bichos com 10 | Sem contradição; o número de quadros por direção entra na lista de sprites (etapa D) |
| 54 | Fundo e paleta | a ferramenta aceita fundo transparente e **rosa liso**; força a paleta comum; avisa quando não couber | item 7 original: "tira o fundo, reduz para a paleta comum" | ferramenta em `scripts/sprites/` | Sem contradição (ajuste da ferramenta) |
| 55 | Vista | a vista do humano base vira a vista de tudo | `docs/M3-estilo.md`: chão visto de cima, objetos de frente e um pouco de cima, sem perspectiva | igual ao `M3-estilo` | Substituição (vale a vista do humano base aprovado) |

## Perguntas ao usuário (curtas, com opções)

**P1. Nome das doutrinas de guerra.** Antes você disse "só a ideia; nomes e regras nossos" e "doutrinas não pertencem a países". Agora:
(a) nome real (vietnamita, brasileira, americana) em qualquer mundo · (b) nome real só no mundo Terra real; nos outros, nome nosso inspirado ·
(c) sempre nome nosso, com a base real escrita na ficha. *(Pode já estar respondida em `docs/mecanicas/guerra.md`.)*
**P1b.** "Doutrina" no menu Humanidade é: (a) doutrina de guerra · (b) doutrina religiosa · (c) as duas. (O item 8 põe "estilo de luta e
doutrina" separados entre os símbolos do país.)

**P2. O que sobra dos regimes e economias antigos?** (a) só as listas novas; o resto sai · (b) listas novas, e "feudos e burgos"/"reino feudal"
viram fases dentro de monarquia · (c) listas novas + "monarquia constitucional" como um tipo de monarquia · (d) listas novas + "tradicional"
como economia da Pré-História.

**P3. O que separa ditadura de governo militar?** (a) ditadura = um civil manda sozinho; militar = junta de generais · (b) ditadura nasce de
um líder que fica (até de república); militar nasce de golpe do exército · (c) militar é provisório (promete eleição), ditadura não · (d) outro.

**P4. Os 6 eixos de ideologia (autoridade, coletivismo, nacionalismo, tradição, religiosidade, militarismo) continuam?** (a) sim, em cada
pessoa · (b) só nos líderes e notáveis · (c) saem; a ideologia é só governo + economia + religião.

**P5. Guerra, golpe, revolução e paz automáticos continuam, além dos de deus?** (a) sim, os dois jeitos · (b) só deus faz golpe e revolução; a paz
continua automática por rendição · (c) tudo só por deus.

**P6. Os bichos também viram indivíduos simulados, como as pessoas?** (com ~4.600 bichos no mundo é barato) (a) sim, cada bicho, e "Mudar"
vale para o bicho tocado · (b) sim, e "Mudar" escolhe: o bicho ou a espécie · (c) não, números por região como hoje, só com os totais novos.

**P7. Noite e estações mexem no jogo?** (a) só cor, como hoje · (b) estações mexem na comida, no frio e na neve · (c) (b) e a noite muda a
rotina das pessoas (dormir, fogueira, ataque noturno).

**P8. Míticos que nos contos são raças (Abissais, Carniçais, Magros-noturnos, Mi-Go, Coisas Antigas, Yith) se reproduzem?** (a) não, só deus
põe · (b) sim, os de raça; os deuses (Cthulhu, Nyarlathotep, Yog-Sothoth, Azathoth) não · (c) só com culto humano (ex.: Abissais com gente da
costa, como em Innsmouth).

**P9. O chefe do exército continua como personagem?** (a) sim, o notável dos militares · (b) não; o general sai de qualquer militar notável.

**P10. Dois países atômicos podem guerrear?** (a) a bomba entra na força e a regra dos 25% decide (guerra fria ou guerra) · (b) dois atômicos
sempre ficam em guerra fria · (c) podem guerrear, e a bomba só sai em desespero.

**P11. "Conceder avanço" e o teto da era:** (a) sobe o país, mas só até o teto · (b) pode passar do teto, só aquele país · (c) não existe
sem o teto subir: primeiro se usa "era do mundo" (menu Mundo), depois "conceder avanço" (menu Humanidade).

**P12. Em que era o mundo começa?** (a) sempre na Pré-História · (b) você escolhe no "Novo mundo".

**P13. As imagens de `docs/img/referencias/` (as antigas "desenhos do usuário"):** (a) ignorar de vez · (b) usar só como inspiração no texto da
lista de sprites (etapa D) · (c) tirar do repositório.

**P14. Terra real: depois de chegar ao mapa de hoje, as placas podem voltar?** (a) não, param para sempre · (b) sim, se você mexer na
velocidade · (c) só com "rachar continente" e "empurrar placa".

**P15. O clima extremo social (gangues no calor máximo, cidades-fábrica no frio, vila gasolina, era dos piratas) continua?** (a) sim, como está
registrado · (b) só como estilo de cidade e de luta · (c) sai.

**P16. "Controlar ser" inclui a câmera em primeira pessoa (sua ideia de 2026-10-18)?** (a) não, a câmera fica de cima · (b) sim, como opção ·
(c) fica para depois.

**P17. "Ver tensão" (menu Ver) é:** (a) a tensão das placas, como hoje · (b) a tensão entre nações · (c) as duas, em duas camadas.

**P18. Os outros seres também vêm em 8 direções, como o humano base?** (a) sim, todos · (b) seres e veículos sim; construções em 1 ·
(c) só gente; bichos em 2 (de lado, espelhado), como hoje.

**P19. No piloto, o "2×" é:** (a) 2× o tamanho de hoje (~18 px) · (b) metade do original (~15 px).

**P20. Degrau do terremoto (B5) e toques no ano e no selo (B8), que você adiou em 2026-11-04 e o Claude fez no modo contínuo:** (a) ficam,
a testar · (b) saem · (c) decidir quando o menu for desenhado.
