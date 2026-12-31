# Inventário das mecânicas (2026-12-31)

Feito pelo mecanicista (item 5 do pedido, primeira parte). Não aprova nada: é o retrato de hoje, para o usuário decidir.
Contradições em detalhe: `docs/resumo/contradicoes.md`. Guerra: `docs/mecanicas/guerra.md` (outro arquivo).

**Fontes (coluna "Decidido"):**
- **P** = pedido do usuário de 2026-12-31 (`docs/pedido-2026-12-31.md`), item entre parênteses. É o que vale.
- **U** = o usuário decidiu antes (arquivo e data).
- **O** = origem: os docs iniciais (`00` a `07`), escritos no começo do projeto e aceitos no M0, sem decisão datada do usuário.
  Só onde o doc diz "ideia do usuário" com data vira U.
- **CC** = o **Claude Code decidiu sozinho** no modo contínuo (2026-12-30/31: `docs/revisao-final.md`, `M3-miticos`, `M4`–`M8-especificacao`).
  Não é decisão do usuário.
- **CC-prov** = o Claude Code decidiu "provisório, a revisar pelo usuário" no bloco "fechar o M3" (`docs/decisoes.md`, 2026-11-09).

**Situação** (em relação ao que o pedido quer): **pronta** · **incompleta** (existe parte) · **contraditória** (o código faz outra coisa) · **inexistente**.
Quando o código faz o que foi decidido, mas quem decidiu foi o Claude Code, a situação é "pronta (CC, a revalidar)".
"Código" = verificado lendo `src/`. Nada do código mudou neste trabalho.
**Aviso para a guerra:** `docs/mecanicas/guerra.md` tem que supor **pessoas simuladas uma a uma** (P 8). Se supuser exército como número,
como o código de hoje, vai precisar ser refeita.

---

## 1. Planeta, placas e Terra real
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Placas, deriva, ciclo de Wilson | U (M2, 2026-10) | `src/world/tectonics.ts`, `plates.ts`, `rifts.ts`, `src/sim/geology.ts` | pronta |
| 3 tipos de mundo (padrão, continentes menores, arquipélago) | U (2026-11-04); P (8: "ficam como estão") | `src/world/state.ts` (`WorldKind`), `src/ui/menu-state.ts` (`WORLD_KINDS`) | pronta |
| **Terra real** como mundo padrão (Pangeia → mapa de hoje → placas param) | P (8); fonte PaleoDEMs = [proposta] | não existe; o padrão é uma Pangeia sorteada que não para. Precedente: o arquipélago já desliga as placas sozinho quando vira ilhas (`platesStopped`, `src/sim/core.ts`) | inexistente |
| Velocidade das placas | U (M2) | `src/ui/hud.ts` (régua), `plateSpeed` no menu | pronta |
| Rachar continente / empurrar placa (poder de deus) | P (9) | só `forceRupture`, usado pelo "Medir desempenho" (`src/sim/protocol.ts`) | inexistente |
| Relevo: elevar, rebaixar, água, gelo, derreter | U (M1/M2) | `src/input/tools.ts` | pronta |

## 2. Geologia e desastres
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| 10 desastres: terremoto, vulcão, tsunami, seca, enchente, furacão, incêndio, raio, meteoro, tempestade de areia | U (M2); P (9: "os 10 atuais") | `src/world/disasters/*.ts` | pronta (tempestade de areia e fenda do terremoto "não ficaram boas" no visual, `revisao-final.md`) |
| Frequência dos desastres naturais | U (M2) | `disasterFreq` no menu | pronta |
| Jazidas e petróleo (misto: escondido e aparente) | U (2026-10-17, 2026-11-05) | `src/world/resources.ts` | pronta |
| Pôr jazida / tirar jazida / revelar | P (9); U (02-marcos, 2026-11-05: "pôr e tirar recursos") | não existe (só o Rebaixar revela petróleo, `tools.ts`) | inexistente |
| Degrau do terremoto M ≥ 8 (B5) e toques no ano e no selo (B8) | o usuário pediu o degrau em 2026-11-03, mas **não aprovou e adiou** B5 e B8 em 2026-11-04 (histórico 74); o CC fez no M8, no modo contínuo (histórico 126) | `src/world/disasters/quake-damage.ts`; toques em `src/ui/hud.ts` | contraditória (feita contra o adiamento, não aprovada) |
| Crateras somando, limite Vredefort | U (2026-11-03/04) | `src/world/disasters/meteor.ts` | pronta |

## 3. Clima
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Temperatura e chuva calculadas (latitude, altitude, ciclo glacial) | U (M2) | `src/world/climate.ts` | pronta |
| Temperatura do mundo (régua) | U (M2, T7); P (9) | `temperature` no menu, `climateControl` | pronta |
| Esquentar / esfriar **região** | P (9) | não existe | inexistente |
| Chuva, nevasca, chuva ácida (poder de deus) | P (9) | não existe (só seca e enchente como desastre) | inexistente |
| Nuvens | U (M2); P (9) | interruptor `cloudsLayer` (só desenho) | incompleta (P quer "nuvens" no Clima; não se sabe se é só ver ou também pôr) |
| Estações | CC (pelos vídeos, M8) | `src/pixel/seasons.ts`: **só cor** da vista de perto | incompleta (nunca decidida pelo usuário; não muda o jogo) |
| Noite | CC (ciclo de 4 min de tempo real, M8) | `seasons.ts` + `renderer.ts`: só cor | incompleta (idem) |
| Aquecimento pelo carbono (até +2,5 °C) | ideia do usuário (`04-ecologia.md`, 2026-10-15); limite e regra do CC (M7) | `src/world/tech.ts` | pronta (CC, a revalidar) |
| Planeta no extremo de temperatura (frio máximo: era glacial total; calor máximo: deserto vermelho) | U (`02-marcos.md`, 2026-11-03) | a física existe (régua de temperatura, `climate.ts`); a parte das civilizações (`05`) nunca foi feita | incompleta |
| Inverno nuclear | U (04-ecologia, 2026-10-15); P (8) | não existe (só o inverno de impacto do meteoro) | inexistente |
| Lua e sol | U (2026-10-18) | `src/render/sky.ts` | pronta |

## 4. Plantas
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Vegetação por célula, em % | U (2026-10-17) | `src/world/state.ts` (cobertura), desastres mexem nela | pronta |
| Biomassa por bloco 8×8 (comida dos bichos) | CC-prov (2026-11-09) | `src/world/ecology.ts` | incompleta (provisória) |
| Floresta e chuva (umidade regional) | CC-prov (2026-11-09) | `ecology.ts` (85–115%) | incompleta (provisória) |
| Plantar / desmatar (deus) | P (9) | não existe | inexistente |
| Desmatamento pelos humanos | U (04-ecologia, M4) | `src/world/people.ts` (por povoado) | contraditória (feito por povoado, P quer por pessoa) |
| Desenho das plantas | CC (pelos vídeos) | `src/pixel/plants.ts` (desenho por código) | contraditória (P 7: tudo ganha sprite novo aprovado) |

## 5. Animais da terra e do mar
**Modelo hoje:** números por espécie em cada bloco de 8×8 células (CC-prov, 2026-11-09); de perto, o bloco vira indivíduos desenhados
(até 18 de terra e 5 do mar por espécie e pedaço). Lotka-Volterra com saturação, refúgio de 10%, migração (`src/world/ecology.ts`, `species.ts`).
As 26 espécies são as que o usuário aprovou (2026-11-05) e as mesmas do item 8.

**Quantos o código tem hoje.** Medido em 2026-12-31: semente `terra`, mundo do tamanho do jogo (N = 256), só a ecologia, contagem nos
anos 0 e 200. O procedimento e o código do teste estão em `docs/resumo/medicao-animais.md`. O teste de 1000 anos (`docs/teste-1000-anos.txt`)
usou **N = 128** e o jogo inteiro: os números dos dois não se comparam direto. Os totais são **unidades da simulação**, não bichos desenhados.

| Espécie | Pedido (P 8) | Código ano 0 | Código ano 200 | Vezes acima do pedido (ano 200) |
|---|---:|---:|---:|---:|
| rena | 300 | 2.353 | 3.168 | 11× |
| lobo-ártico | 60 | 54 | 65 | ~1× |
| lebre | 300 | 4.117 | 5.096 | 17× |
| cervo | 300 | 4.100 | 4.423 | 15× |
| alce | 120 | 1.354 | 1.874 | 16× |
| javali (do usuário) | 250 | 4.028 | 4.438 | 18× |
| lobo | 150 | 472 | 833 | 6× |
| urso | 100 | 325 | 449 | 4× |
| bisão | 250 | 6.044 | 8.259 | 33× |
| antílope | 400 | 9.735 | 12.050 | 30× |
| zebra | 300 | 3.654 | 3.524 | 12× |
| elefante | 100 | 1.015 | 1.386 | 14× |
| leão (do usuário) | 120 | 271 | 713 | 6× |
| capivara | 200 | 3.302 | 3.682 | 18× |
| macaco | 250 | 4.023 | 3.945 | 16× |
| onça | 80 | 134 | 480 | 6× |
| jacaré | 100 | 10 | 14 | **abaixo** (0,14×) |
| camelo | 150 | 2.367 | 3.257 | 22× |
| cabra-montesa | 150 | 1.907 | 1.866 | 12× |
| águia | 80 | 107 | 287 | 4× |
| **total terra** | **3.760** | ~53 mil | **~60 mil** | **16×** |
| cardume | 400 cardumes **desenhados** | 440.362 (simulados) | 466.640 (simulados) | não se compara: ver nota |
| baleia | 80 | 5.471 | 7.601 | 95× |
| cachalote | 60 | 2.280 | 987 | 16× |
| tubarão | 120 | 3.425 | 16.530 | 138× |
| lula | 150 | 9.786 | 23.236 | 155× |
| lula-gigante | 30 | 1.824 | 3.644 | 121× |
| **total mar sem cardume** | **440** | ~23 mil | **~52 mil** | **~118×** |

**Nota dos cardumes:** o pedido fala em 400 cardumes **desenhados**. O código simula ~470 mil unidades de cardume, mas desenha no máximo
5 por espécie em cada pedaço da vista de perto. Por isso as duas contas não se comparam. O que bate de frente é a regra "peixe não pode
cobrir a água", que depende de quantos aparecem na tela.

| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| 26 espécies, nichos por bioma | U (2026-11-05) | `src/world/species.ts` | pronta |
| Número total por espécie | P (8): javali 250 e leão 120 do usuário; o resto [proposta] | densidade por bloco (tabela acima) | contraditória (16× a mais na terra, ~118× no mar sem os cardumes; jacaré a menos) |
| "Peixe não pode cobrir a água" | P (8) | ~470 mil unidades simuladas; até 5 desenhadas por pedaço | contraditória (a conferir na tela) |
| 1000 anos sem extinção em massa | O (04-ecologia); critérios CC-prov | passa hoje (26/26 em 3 sementes, N = 128, `docs/teste-1000-anos.txt`) | incompleta (passa com os números velhos; com 16× menos bichos precisa ser refeito) |
| Matar, acompanhar, mudar | U (E6, 2026-11-09, detalhes CC-prov) | menu Vida, `src/ui/hud.ts`, `ecology.ts` | pronta (para o modelo de hoje) |
| Pôr bicho | U (E6); P (7): "um clique põe um; segurar põe vários" | um toque põe o grupo médio da espécie (cervo 4, antílope 8); mítico põe 1 (`src/app.ts`) | contraditória |
| "Mudar" vale para a espécie inteira | CC-prov (2026-11-09) | `ecology.ts` (`TRAITS`) | incompleta (com bichos contados um a um, poderia ser por indivíduo: pergunta) |
| Levar, multiplicar, domesticar (deus) | P (9) | não existem | inexistente |
| Domesticação pelos humanos | O (04-ecologia) | `people.ts` (`tameYears`, por povoado) | contraditória (por povoado) |
| Buscar ser por espécie (ícone no globo) | U (2026-11-06/09) | `lifeMap` em `src/app.ts` (só bichos) | incompleta (P 9: também humanos e míticos) |
| Avisos: em risco, último, extinção | O (04-ecologia) | `ecology.ts` (`EcologyEvent`) | pronta |
| Sangue leve | U (2026-11-05); detalhe CC-prov | `src/pixel/herds.ts` | pronta (detalhe provisório) |
| Desenho dos bichos | CC (pelos vídeos) | `src/pixel/beasts-art.ts`, `sea-art.ts` (por código). Os de terra **sem contorno**, os do mar com contorno escuro; uma direção só (de lado), espelhada para a esquerda | contraditória (P 7 corrigido: sprite novo sobre o padrão do humano base) |

## 6. Caça e comida
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Caça entre bichos (predador–presa) | O (04-ecologia); números CC-prov (`TUNE`) | `ecology.ts` | pronta |
| Caça, pesca, coleta, lavoura, rebanho dos humanos | U (02-marcos, M4); detalhes CC | `people.ts` + `src/data/people.ts` (`meatFeeds` 5, `hunt` 0,3…) | contraditória (por povoado; P 8 manda recalibrar a comida da caça para os bichos novos) |
| Fome e doença | U (02-marcos, M4) | `people.ts` (`starve`, `disease`, `plague`) | contraditória (por povoado) |
| Fogo ("Piromania") | U (07, 2026-10-17); regra "só quem tem fogo assenta" CC | `people.ts` | incompleta (ideia do usuário pronta; precisa passar para pessoa) |

## 7. Pessoas
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Unidade da simulação | **P (8): cada pessoa simulada, teto de 200 mil, 3 níveis** (todos 1×/ano; quem está na tela; notáveis) | **por povoado** (CC, M4): cada bando/aldeia é um registro com "gente" = número (`src/world/people.ts`). No teste de 1000 anos: até ~47 mil "pessoas" em 230 povoados | contraditória |
| Começo | **P (8): só existem depois que deus põe; acabam os 6 bandos** | **6 bandos** de 30 nascem sozinhos no ano 0 (`PEOPLE.startBands = 6`, CC) | contraditória |
| Pôr pessoas / tirar gente | CC (M4, modo contínuo); P (9) | `people` op `place` (põe um **bando**) e `kill` (`src/sim/protocol.ts`) | contraditória (P 7: um clique põe **um**) |
| Rotina, ambição, relações, sentimentos (buffs e debuffs) | P (8) | não existe | inexistente |
| "A cor não define capacidade" | U (02-marcos, 2026-11-05); P (8) | `src/world/genetics.ts` (testado) | pronta (regra); modelo por povo, ver §19 |
| Curar | P (9) | não existe | inexistente |
| Desenho das pessoas | CC (pelos vídeos) | `src/pixel/people-art.ts`: quadro de 8×13 px, corpo de ~6 de largura por ~11 de altura com contorno marrom-escuro (#2a1e14) de 1 px; 4 quadros (parado, 2 de andar, trabalhar); uma direção, espelhada | contraditória (P 7 corrigido: humano base de 32×32, ~30 px de altura, 8 direções) |

## 8. Classes
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Classes sociais | **P (8): 10 classes** (trabalhadores, militares, filósofos e cientistas, médicos, religiosos, comerciantes e corporativos, artesãos e engenheiros, governantes, artistas e professores, criminosos), cada uma com influência e problema quando sobra | **4 classes** (elite cultural, política, militar com chefe, operários; U 05, 2026-10-15), como frações fixas do país (`CLASS_SHARE`, `src/data/politics.ts`) | contraditória |

## 9. Controlar ser e dar dom
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Controlar ser (pessoa ou bicho; líder declara guerra; 1 dia por segundo; ao morrer, volta a deus ou passa ao filho) | P (8, 9) | não existe. O tempo do jogo hoje anda em **meses** (12 passos por ano, `src/core/time.ts`): "1 dia" não existe | inexistente |
| Dar dom (gênio, comandante, líder, profeta, médico, artista, inventor; envelhece; pode ser ignorado ou executado) | P (8, 9) | não existe | inexistente |
| Câmera em primeira pessoa | U (ideia, 2026-10-18); fora pela ORDEM-FINAL | não existe | inexistente (o pedido não diz se "controlar ser" a inclui: pergunta P16) |

## 10. País e coesão
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| País (povo, território, governo, soberania) | P (8) | chefia junta aldeias a até 9 blocos, no máximo 10 (20 por conquista) (CC, `people.ts`, `src/data/people.ts`) | incompleta (tem povo, território e governo; falta soberania como regra; teto do CC) |
| Coesão (nação, cultura, língua, leis, história, símbolos, moeda); país se parte | P (8) | não existe | inexistente |
| Símbolos (bandeira, estátuas, notáveis, estilo de luta, doutrina) | P (8) | só uma cor (matiz) por país | inexistente |
| Separar, unir, organização do povo | P (9) | não existe | inexistente |
| Território no globo | — | manchas da cor do país e pontos dos povoados **sempre à mostra** (`drawPeopleOnGlobe`, `src/app.ts`) | contraditória (P 8: globo limpo) |

## 11. Governo e economia
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Governo | **P (8): chefia, monarquia, república, ditadura, militar, partido único, teocracia** | 8 regimes em escada (chefia → feudos e burgos → reino feudal → monarquia centralizada → república, monarquia constitucional, ditadura, partido único) (O, `05`, como base; tabela CC, `src/data/politics.ts`) | contraditória (falta militar e teocracia; sobram 3) |
| Economia, separada do governo | **P (8): feudal, mercantil, capitalista, comunista, mista** | 6 sistemas (tradicional, feudal, mercantilista, mercado, planificado, misto), **escolhidos pelo regime e pela ideologia** (`polity.ts`) | contraditória (falta separar; nomes diferentes; "tradicional" sobra) |
| Opostos se odeiam | P (8) | a tensão de guerra usa a distância das ideologias (`war.ts`) | incompleta |
| 6 eixos de ideologia, polarização | O (05) | `polity.ts` | incompleta (não aparecem no pedido; pergunta) |
| Líder com filosofia e traços, IA por utilidade | O (05) | `polity.ts` | incompleta (por país; P quer notáveis por pessoa) |
| Legitimidade | O (05) | `polity.ts` | pronta (regra), a revalidar |
| Trocar líder, mudar ideologia, reforma (deus) | P (9) | não existe como poder (reforma só pela IA) | inexistente |
| Megacorporação | P (8): disputa quase de igual com o governo, % por cidade | não existe | inexistente |
| Guerra fria (< 25% de diferença de força: corrida armamentista, espiões, apoio a rebeldes) | P (8) | não existe (só a dissuasão atômica: dois atômicos não brigam, CC) | inexistente |

## 12. Religiões
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Religiões reais (animismo, deuses antigos, judaísmo, cristianismo, islã, hinduísmo, budismo, confucionismo, matriz africana, culto aos míticos) no lugar real; bônus e custo; roupa só dos religiosos; sem caricatura | P (8) | não existe (só o eixo "religiosidade ↔ secularismo") | inexistente |
| Doutrina (poder de deus no menu Humanidade) | P (9) | não existe | inexistente (não está claro se é doutrina de guerra ou religiosa: pergunta) |

## 13. Eras e "lembrança"
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| 7 eras (Pré-História, Antiga, Média, Moderna, Contemporânea, Alta Tecnologia, Cyberpunk sombrio) | P (8) | 6 **épocas militares** por país (antiga, pólvora, industrial, mecanizada, aérea, atômica; CC, `src/data/tech.ts`) | contraditória |
| Era do mundo = teto; só sobe pelo botão; cada país chega no seu tempo | P (8, 9) | não existe teto; época sobe por pesquisa + recurso (CC) | inexistente |
| Lembrança (mestres vivos, escolas, bibliotecas, monumentos); perder demais cai uma era | P (8) | não existe | inexistente |
| Conceder avanço | O (05); U (02-marcos, 2026-11-05); P (9) | `grant` sobe o estágio do povo ou o regime do país (`people.ts`, `polity.ts`) | incompleta (sobe regime, não era) |
| Filósofo executado ("Ora, temos um Sócrates aqui") como evento da era | U (07, 2026-10-17); P (8) | evento da Crônica, sorteado a partir do reino (`polity.ts`) | incompleta (ligar à era) |

## 14. Cidades
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Cidade como era em cada era; futuro de ficção; grade com governo forte, torta com fraco; cidade velha vira centro; estilo pela cultura | P (8); estilos árabe, sumério, grego, chinês, japonês, favela (U 02-marcos, 2026-11-05) | só **aldeia** de cabanas, paliçada e lavoura (CC, pelos vídeos; `src/pixel/villages.ts`, `fields.ts`) | inexistente (a aldeia é o começo) |
| Muralha (deus) | P (9) | não existe | inexistente |
| Reconstrução depois da guerra | U (02-marcos, M7) | os povos crescem mais rápido 30 anos (CC, `war.ts`) | incompleta |
| Comércio e rotas | U (02-marcos, 2026-11-05: rotas por terra, água e ar) | trilhas de terra e rotas de barco entre aldeias (`people.ts`); rota aérea não existe | incompleta (por povoado; "Ver rotas de troca" não existe) |
| Humanos aplainam o terreno para construir | U (02-marcos, 2026-11-05) | não existe | inexistente |
| Água potável | anotado na T6 (`02-marcos.md`, 2026-10-17) | só entra na doença: muita gente longe da água adoece mais (`people.ts`) | incompleta |
| Energia e usinas (represa, vento, sol, calor da terra) | anotado na T6 (`02-marcos.md`, 2026-10-17) | só a queima de carvão e petróleo vira carbono (`tech.ts`); usinas não existem (CC deixou de fora) | inexistente |

## 15. Conflito (golpe, revolução, guerra, paz, alianças, bomba)
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Golpe: escolho o país e no que vira; gradual, oposição crescendo; pode ser descoberto → repressão ou guerra civil | P (8, 9) | golpe **sozinho** por sorteio quando a tabela vale, vira sempre ditadura (`TRANSITIONS`, `polity.ts`) | contraditória (não é de deus, não é gradual, sem guerra civil) |
| Revolução: escolho de quê; nasce do povo | P (8, 9) | revolução sozinha por tabela (operários + legitimidade + desigualdade; "sem exigir fome" é CC) | contraditória |
| Guerra: toco numa nação e depois na outra | P (8, 9) | só a IA declara (tensão + líder ambicioso, `war.ts`) | incompleta (ver `docs/mecanicas/guerra.md`) |
| Exércitos, marcha, batalha, cerco, conquista, trincheira, moral, suprimento | O (06); U (06, 2026-11-03: sempre indivíduos); regras CC (M6) | `src/world/war.ts`, `src/data/war.ts`: exército **agregado** (número), "1 soldado desenhado para cada 20" | contraditória (U 2026-11-03 e P 8: cada soldado calculado; as 4–6 formas de otimizar nunca foram medidas) |
| Doutrinas | U (06, 2026-10-15 e 2026-11-03); P (6) | 6 doutrinas com nome nosso (emboscada de mata, assalto em massa, defesa de serra, terra arrasada, ataque a todo custo, batalha profunda; CC) | contraditória (P 6 quer por povo, com base real; refeita em `guerra.md`) |
| Paz: eu ofereço, eles decidem | P (8, 9) | paz **automática** por moral baixa ou 25 anos de guerra (CC) | contraditória |
| Alianças (criar, romper); ver inimigos em vermelho e aliados em azul | P (8, 9) | não existe | inexistente |
| Semear ódio, provocar guerra | P (9) | não existe | inexistente |
| Tanques, aviões, bombardeio pelos humanos | U (02-marcos, M7); O (06) | `war.ts`, `tech.ts`, `src/pixel/armies.ts` | incompleta (por exército agregado) |
| Frente fluida e logística (campo de controle por célula; linha de suprimento que se pode cortar) | O (06); M6 | o controle é do povoado mais perto e a conquista vai de povoado em povoado; o suprimento só cai com a distância de casa (CC, `war.ts`) | contraditória |
| Contaminação do solo e da água pela guerra | U (`04-ecologia.md`, 2026-10-15; `02-marcos.md` M7) | não existe (bombardeio só mata, deixa cratera e fogo) | inexistente |
| Bomba atômica: humanos usam raramente, em desespero, com inverno nuclear | P (8) | **nunca usada**: dois atômicos não brigam (CC, M7) | contraditória |
| Globo com número de exército, seta e frente | U (06, 2026-11-03: "5.000 soldados" de longe) | sempre à mostra (`drawWarOnGlobe`, `src/app.ts`) | contraditória (P 8: só com seletor; "Ver exércitos e frentes") |
| Recursos estratégicos como objetivo de guerra | O (06); U (02-marcos, M7) | `tech.ts`, `war.ts` (importação por troca é CC) | incompleta |

## 16. Míticos e objetos míticos
**Pedido (P 8):** a mecânica e o visual atuais foram **reprovados**; o mecanicista refaz todos a partir dos contos. Quem vê um mítico perde
sanidade e foge, entra em culto ou ataca. **Cada ser é um só** (P 7). **Código hoje:** 12 míticos em `src/world/species.ts` (classe mítica),
poderes em `ecology.ts` (`stepMythics`) e `src/data/mythics.ts`, desenho por código em `src/pixel/mythic-art.ts`. Regras do CC (M3-miticos):
só deus põe, não se reproduzem, não envelhecem, só agem sobre bichos, plantas e chão (nada sobre gente). Dragão, kraken e baleia branca como
classe mítica: U (2026-11-05).

| Mítico (P 9) | Código hoje (poder do CC) | Situação |
|---|---|---|
| Dragão | caça grandes herbívoros, põe fogo onde caça | contraditória (reprovado) |
| Kraken | caça os grandes do mar | contraditória (reprovado) |
| Baleia branca | caça os grandes do mar (`baleiaBranca`, "colossal") | contraditória (reprovado) |
| Cthulhu | se ergue: tsunami na costa, o mar foge | contraditória (reprovado) |
| Dagon | junto com os Abissais num só ser ("Dagon e os Abissais"): mais peixe, bichos da costa fogem | contraditória (P 7: Dagon é um, Abissal é outro) |
| Abissal | (dentro de Dagon) | inexistente como ser próprio |
| Shoggoth | devora e cresce | contraditória (reprovado) |
| Coisa Antiga | "Coisas Antigas" (plural, um ser só): ergue ruína ciclópica | contraditória (P 7: uma só) |
| Mi-Go | revela e gasta jazida, leva bichos | contraditória (reprovado) |
| a Cor | "A Cor que Caiu do Espaço": suga a vida, deixa cinza, vai embora em 30 anos | contraditória (reprovado) |
| Nyarlathotep | os bichos o seguem | contraditória (reprovado) |
| Yog-Sothoth | a cria invisível esmaga em linha | contraditória (reprovado) |
| Azathoth | desastres sorteados por 12 anos | contraditória (reprovado) |
| Carniçal | — | inexistente |
| Magro-noturno | — | inexistente |
| Yith | — | inexistente |
| Ídolo de Cthulhu, Monólito, Necronomicon, Trapezoedro Brilhante, Chave de Prata (objetos) | — | inexistente |
| Loucura / sanidade (quem vê perde sanidade: foge, culto ou ataca) | P (8) | não existe (era "gancho para o M5", nunca feito) | inexistente |
| Culto aos míticos (religião que nasce sozinha em qualquer era) | P (8) | não existe | inexistente |
| Soro do Reanimador (Destruição) | P (9) | não existe | inexistente |

## 17. Crônica e nomes
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Crônica: ano, tipo, lugar, envolvidos, frase-modelo; busca; tocar leva ao lugar; resumo por década | U (07, 2026-10-17) | `src/world/chronicle.ts`, `src/ui/chronicle-panel.ts` (abas Eventos e Países) | pronta (revalidar com pessoas e religiões) |
| Eventos com nome (Fim da Pangeia, Sócrates, Piromania) | U (07, 2026-10-17) | `polity.ts`, `people.ts`, `src/sim/core.ts` | pronta |
| Nomes por tradição antiga real + gerador por sílabas | U (07) | `src/world/names.ts`, `src/data/names/` (10 tradições) | incompleta (na Terra real, nomes deveriam seguir o lugar real? pergunta) |
| Ver nomes | P (9) | não existe como camada | inexistente |

## 18. Genética
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| Cor por 2 genes aditivos, sexo à parte, capacidades e doenças independentes da cor | U (02-marcos, 2026-11-05) | `src/world/genetics.ts`: **banco de alelos por povo** (CC); pessoas desenhadas são sorteadas dele | contraditória (por povo; com pessoas simuladas, os genes ficam em cada pessoa) |
| Árvore da família | P (9) | não existe (não há pessoas nem pais) | inexistente |

## 19. Interface, som, globo e desenho
| Sistema | Decidido | Código hoje | Situação |
|---|---|---|---|
| **Globo limpo** (sem seletor: nada de fronteira, ícone, nome, ponto, seta ou número de exército) | P (8) | manchas de país, pontos dos povos, números, setas e frente **sempre** desenhados (`src/app.ts`: `drawPeopleOnGlobe`, `drawWarOnGlobe`) | contraditória |
| Menu (organização e desenho) | **P (9): do usuário** (etapa F) | 7 categorias (Tempo, Relevo, Desastres, Geologia, Clima, Vida, Mundo; `src/ui/menu-state.ts`), visual medieval laranja e fonte Jersey 10 (U ORDEM-FINAL; detalhe CC) | contraditória (o usuário vai desenhar) |
| "Um efeito por vez" | U (2026-10-19) | `menu-state.ts` (`VIEWS`) | pronta (revalidar no menu novo) |
| Som | CC (sintetizado, M8) | `src/audio/sound.ts`, botão no menu Mundo, sem volume | incompleta (timbre nunca ouvido pelo usuário; sem controle de volume) |
| Modo econômico (parado não redesenha) | registrado no M2 para o ajuste fino (`M2-especificacao.md`, itens 6–10); feito pelo CC (M8) | `src/render/eco.ts` | pronta (CC, a revalidar) |
| Sprites / desenho por código | **P (7): tudo ganha sprite novo, padronizado e aprovado; o código sai conforme os novos entram; não desenhar sprite novo por código** | tudo é desenho por código (`src/pixel/*-art.ts`, `plants.ts`, `villages.ts`, `src/ui/pixel-icons.ts`) | contraditória (fica até os sprites entrarem) |
| Padrão dos sprites (correção do item 7, 2026-12-31) | P (7 corrigido): o padrão é o **humano base** (PixelLab, 32×32, ~30 px de altura, 8 direções), não o cervo; [proposta] contorno preto fino em tudo; nós criamos só **variações** (roupa, cor, arma, era) de base aprovada | pessoa de ~6×11 px; bichos de terra e plantas sem contorno, pessoas com contorno marrom-escuro, bichos do mar e míticos com contorno escuro (mistura); tudo em 1 direção espelhada | contraditória (detalhes em `contradicoes.md`, nº 46 a 53) |
| Ferramenta que recebe as imagens | P (7) | sendo feita em `scripts/sprites/` (decisão do coordenador) | incompleta (fora deste trabalho) |

## 20. Funções do menu do item 9: existe hoje?
Legenda: ✅ existe · ◐ existe em parte · — não existe. "Onde" = item do menu atual (`src/ui/menu-state.ts`) ou arquivo.

**Mundo**
| Função | Hoje | Onde |
|---|---|---|
| Pausa / velocidades | ✅ | categoria Tempo (1×, 2×, 5×, 20×, Máx); toque no ano pausa (M8) |
| Era do mundo | — | |
| Crônica | ✅ | Mundo → Crônica |
| Países | ◐ | aba "Países" da Crônica (lista; sem ação) |
| Números do mundo | ◐ | contagem por espécie no cartão Vida; painel Dados (técnico) |
| Novo mundo | ✅ | Mundo → Novo mundo (3 tipos; sem Terra real) |
| Salvar e carregar | — | |
| Som | ✅ | Mundo → Som (sem volume) |
| Noite e estações | ✅ | Mundo → Noite e estações (só cor) |
| Esconder interface | — | |
| Configurações | — | |
| Dados | ✅ | Mundo → Dados |

**Terra**
| Função | Hoje | Onde |
|---|---|---|
| Mover, elevar, rebaixar, água, gelo, derreter | ✅ | Relevo |
| Aplainar, carimbo de relevo, nascente | — | |
| Plantar, desmatar, muralha, limpar | — | |
| Pôr jazida, tirar jazida, revelar | — | (Rebaixar revela petróleo por acaso) |
| Velocidade das placas | ✅ | Geologia → Velocidade |
| Rachar continente, empurrar placa | — | (só `forceRupture` do teste de desempenho) |

**Clima**
| Função | Hoje | Onde |
|---|---|---|
| Temperatura do mundo | ✅ | Clima → Temperatura |
| Esquentar / esfriar região | — | |
| Chuva, nevasca, chuva ácida | — | |
| Nuvens | ◐ | Clima → Nuvens (liga e desliga o desenho) |

**Vida**
| Função | Hoje | Onde |
|---|---|---|
| Pôr, matar, acompanhar, mudar | ✅ | Vida (para a espécie escolhida na grade) |
| Levar, multiplicar, domesticar | — | |
| Buscar ser por espécie (ícone no globo) | ◐ | escolher a espécie mostra ícones (`lifeMap`); falta humanos e míticos |
| Controlar ser | — | |

**Míticos** (13 + 3 novos + 5 objetos)
| Função | Hoje | Onde |
|---|---|---|
| Dragão, Kraken, Baleia branca, Cthulhu, Shoggoth, Mi-Go, a Cor, Nyarlathotep, Yog-Sothoth, Azathoth | ◐ | grade do cartão Vida (mecânica e visual reprovados) |
| Dagon / Abissal | ◐ | um ser só "Dagon e os Abissais" |
| Coisa Antiga | ◐ | "Coisas Antigas" (plural) |
| Carniçal, Magro-noturno, Yith | — | |
| Os 5 objetos | — | |

**Humanidade**
| Função | Hoje | Onde |
|---|---|---|
| Pôr pessoas | ◐ | tile "Humanos" no cartão Vida → Pôr (põe um bando) |
| Tirar gente | ✅ | Humanos → Matar no raio |
| Conceder avanço | ◐ | Humanos → Mudar ("concede o próximo estágio" ou regime) |
| Curar, organização do povo, trocar líder, mudar ideologia | — | |
| Golpe, revolução, reforma | — | (só automáticos) |
| Separar, unir, semear ódio, provocar guerra, oferecer paz | — | |
| Criar / romper aliança, guerras e alianças | — | |
| Doutrina, dar dom, megacorporação, androides | — | |
| Mostrar nações | ◐ | as nações aparecem sempre (é o contrário do globo limpo) |

**Destruição**
| Função | Hoje | Onde |
|---|---|---|
| Os 10 desastres atuais, frequência | ✅ | Desastres |
| Epidemia | ◐ | existe na simulação dos povos (sorteada), sem botão |
| Gafanhotos, loucura, Soro do Reanimador | — | |
| Bomba aérea | ◐ | os humanos bombardeiam (M7); sem botão de deus |
| Napalm, bomba atômica, pulso eletromagnético, raio orbital, nanorrobôs, rebelião das máquinas | — | |

**Ver**
| Função | Hoje | Onde |
|---|---|---|
| Placas | ✅ | Geologia → Ver placas |
| Tensão | ◐ | Desastres → Ver tensão: é a tensão **das placas** (onde vem terremoto). O pedido não diz se é essa ou a tensão entre nações (pergunta P17) |
| Jazidas | ✅ | Geologia → Ver recursos |
| Biomas | ✅ | Clima → Ver biomas |
| Temperatura | — | (a régua muda a temperatura; não há camada de ver) |
| Países, regimes, tecnologia, exércitos e frentes, rotas de troca, nomes, loucura | — | (países e exércitos aparecem sempre, sem camada) |

**Selecionado**
| Função | Hoje | Onde |
|---|---|---|
| Ficha | ◐ | toque mostra o bioma, o estado e a jazida do lugar num balão (`showDepositAt`, `src/app.ts`); não há ficha de ser |
| Favoritar, mente do líder, árvore da família, atalhos | — | (há atalhos de teclado para câmera, `src/input/keys.ts`) |

---

## Mecânicas que faltam criar (ordem sugerida)
Cada uma num arquivo em `docs/mecanicas/`, aprovada uma por vez. A guerra é a primeira (decisão do usuário). O resto é **sugestão**: a
ordem segue o que cada mecânica precisa das outras.

1. **Guerra** — `docs/mecanicas/guerra.md` (em andamento por outra instância): doutrinas por povo, frente, suprimento, cerco, moral,
   rendição, ocupação, paz, o que sobra no chão. **Tem que supor pessoas uma a uma** (o item 2 vem logo depois e precisa casar com ela).
2. **Pessoas** — simulação uma a uma (3 níveis, teto 200 mil), rotina, ambição, relações, sentimentos (buffs/debuffs), fome, doença, curar,
   pôr um por clique. É a base de quase tudo abaixo; a guerra vai depender dela.
3. **Animais recalibrados** — números do item 8, caça e comida dos humanos, 1000 anos sem extinção; levar, multiplicar, domesticar;
   decidir se bicho também vira indivíduo.
4. **Classes** — as 10, influência e problema quando sobra.
5. **País e coesão** — povo, território, governo, soberania; coesão e símbolos; separar, unir, organização do povo.
6. **Governo e economia** — as duas listas separadas, opostos se odeiam, trocar líder, mudar ideologia, reforma, megacorporação (% por cidade).
7. **Eras e lembrança** — 7 eras, teto do mundo, conceder avanço, queda de era, Sócrates como evento.
8. **Religiões** — as 10, lugar de nascimento, bônus e custo, roupa dos religiosos.
9. **Conflito interno** — golpe gradual (descoberto → repressão ou guerra civil), revolução do povo.
10. **Diplomacia** — paz oferecida, alianças, guerra fria (< 25%), espiões, apoio a rebeldes, semear ódio, provocar guerra.
11. **Cidades por era** — estilo pela cultura, grade ou torta, cidade velha no centro, muralha, reconstrução, rotas.
12. **Dar dom e controlar ser** — os 7 dons; entrar num ser, 1 dia por segundo, morrer e passar ao filho.
13. **Míticos** — os 16 seres e os 5 objetos, a partir dos contos; loucura/sanidade; culto aos míticos; Soro do Reanimador.
14. **Armas de deus e da humanidade** — epidemia, gafanhotos, loucura, bomba aérea, napalm, atômica (deus e desespero humano), inverno
    nuclear, pulso eletromagnético, raio orbital, nanorrobôs, androides, rebelião das máquinas.
15. **Clima de deus e estações** — esquentar/esfriar região, chuva, nevasca, chuva ácida, nuvens; decidir se estação e noite mexem no jogo.
16. **Terra de deus e Terra real** — aplainar, carimbo, nascente, plantar, desmatar, limpar, jazidas, revelar, rachar continente, empurrar placa;
    o mundo Terra real.
17. **Genética por pessoa** — a mesma regra, agora em cada pessoa; árvore da família.
18. **Ver, Selecionado e Mundo** — as camadas de ver (com o globo limpo), ficha, favoritar, mente do líder, salvar e carregar, era do
    mundo, números do mundo, esconder interface, configurações. (A organização e o desenho do menu são do usuário.)
19. **Crônica e nomes** — revalidar com pessoas, religiões e Terra real.
20. **Som** — revalidar (o usuário nunca ouviu o timbre; falta volume).
