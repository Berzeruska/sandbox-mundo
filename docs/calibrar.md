# Calibrar: os números que mudam o jogo

Cada linha diz **o que o número muda**, **onde ele está** e a **faixa segura** (fora dela o jogo funciona, mas o efeito fica estranho
ou some). Os arquivos têm comentário ao lado de cada número. Mudou um número? Rode `npm run check`. Os testes conferem a regra, e não o
valor, então quase sempre continuam passando.

## Visual da vista de perto (`src/data/visual.ts`)

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `CRATER_ART.halfWidth` | meia largura da cratera por tamanho (pixels de arte) | crescente, 10–70 |
| `CRATER_ART.aspect` | quanto a cratera achata na vista inclinada | 0,5–0,8 |
| `CRATER_ART.wetYears` | anos em que a cratera nova fica com água no fundo | 0–10 |
| `CRATER_ART.turnedBand` | largura da faixa de terra revirada em volta | 2–8 |
| `FX_TUNING.impact.smokeLayers` | camadas de fumaça da explosão | 30–90 |
| `FX_TUNING.impact.smokeSeconds` | quanto a fumaça dura (s) | 20–60 |
| `FX_TUNING.impact.smokeSpread` | até onde a fumaça se espalha (px de arte) | 80–220 |
| `FX_TUNING.impact.jets` | jatos de terra que sobem no impacto | 6–20 |
| `RELIEF.ridgeFrom` / `ridgeFull` | altura (m) em que a serra começa e em que está inteira | 400–1500 / 1200–2600 |
| `RELIEF.ridgeWaves` | tamanho das cristas (células finas por onda) | [18–60, 8–24, 4–10] |
| `RELIEF.ridgeGain` | quanto a inclinação vira sombra na serra | 1–5 |
| `RELIEF.snowLine` | altura (m) em que a crista fica branca | 2200–3600 |
| `RELIEF.shadeDark` / `shadeLight` | força da sombra e da luz do relevo | 0,1–0,35 |
| `RELIEF.duneWave` | tamanho das dunas (células finas por onda; a família grande é 1,8×) | 7–20 |
| `RELIEF.duneCover` | quanto do deserto quente tem campo de dunas | 0,3–0,9 |
| `RELIEF.cliffFrom` | altura (m) da terra junto do mar a partir da qual a costa vira penhasco | 100–500 |

## Míticos (`src/data/mythics.ts`, fase 2)

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `cthulhuRise` / `cthulhuFlee` | chance por ano de Cthulhu se erguer (tsunami) e quanto do mar do bloco foge | 0,03–0,3 / 0,2–0,8 |
| `dagonFish` / `dagonShore` | quanto o cardume cresce por ano com Dagon e quanto da costa vizinha foge | 1,05–1,6 / 0,05–0,5 |
| `shoggothAppetite` / `shoggothGrow` / `shoggothMax` | quanto o Shoggoth come, quanto cresce por carne e o teto | 10–40 / 0,001–0,01 / 2–8 |
| `elderBuild` | chance por ano de as Coisas Antigas erguerem ruína (só no frio) | 0,1–1 |
| `migoReveal` / `migoDeplete` / `migoTake` | jazidas reveladas por ano, chance de gastar, bichos pequenos levados | 1–8 / 0,05–0,4 / 0,02–0,3 |
| `colourDrain` / `colourBlight` / `colourYears` | quanto a Cor suga por ano, células cinzas por ano e anos até ir embora | 0,1–0,5 / 2–12 / 10–80 |
| `nyarlathotepFollow` | parte dos bichos que segue Nyarlathotep | 0,1–0,7 |
| `yogCrush` | parte dos bichos grandes esmagados por bloco | 0,2–0,9 |
| `azathothStrikes` / `azathothRadius` / `azathothYears` | desastres por ano, raio (blocos) e anos até o caos fechar | 1–3 / 1–4 / 5–30 |
| `MYTHIC_ATTACK`, `MYTHIC_POWER`, `MYTHIC_VANISH` (`src/pixel/herds.ts`) | de quanto em quanto tempo (s) o mítico ataca e usa o poder na tela, e quanto dura sumir | 5–20 / 8–30 / 1–6 |

## Povos (M4) — `src/data/people.ts`

Gente em pessoas; comida em "anos de uma pessoa". Todos ficam no mesmo arquivo, com a faixa escrita ao lado.

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `startBands` / `bandSize` / `startSpacing` | bandos no começo, gente de cada um, distância mínima entre eles (em larguras de face) | 3–12 / 20–60 / 0,2–0,8 |
| `growth` / `starve` | crescimento por ano com fartura; morte por ano na fome total | 0,005–0,03 / 0,1–0,4 |
| `gather` / `gatherShare` | gente que a vegetação do bloco sustenta; parte máxima da comida vinda da coleta | 20–150 / 0,4–0,9 |
| `hunt` / `fireHunt` / `meatFeeds` / `fish` | caça por pessoa, bônus do fogo, gente que uma unidade de carne alimenta, pesca por pessoa na costa | 0,1–0,6 / 1–3 / 2–10 / 0–0,6 |
| `fireChance` / `fireReach` | chance por ano de descobrir o fogo sozinho; raio (blocos) em que um incêndio ensina o fogo | 0–0,01 / 1–4 |
| `settleYears` / `farmAfter` | anos de fartura com fogo para assentar; anos parada para começar a lavrar | 3–30 / 5–60 |
| `farmYield` / `farmGrow` / `farmMax` | gente por campo (vezes a fertilidade do bioma), campos novos por ano, campos no máximo | 4–20 / 0,1–2 / 4–40 |
| `splitAt` / `splitShare` / `splitReach` / `bandSplit` | gente para mandar fundar outra aldeia, parte que sai, distância, divisão do bando | 120–600 / 0,15–0,5 / 2–8 / 1,3–3 |
| `disease` / `crowdFrom` / `plagueChance` / `plague` | doença por aglomeração sem água boa; epidemia (chance e parte que morre) | 0–0,002 / 50–400 / 0–0,02 / 0,1–0,5 |
| `wood` | células de mata madura derrubadas por pessoa por ano (desmatamento; as mais fechadas primeiro) | 0–0,02 |
| `mine` / `dig` | metal por ano de uma jazida revelada; chance de cavar e revelar uma escondida | 0,5–5 / 0–0,05 |
| `tradeReach` | distância máxima de troca (blocos) | 3–12 |
| `chiefAt` / `nationReach` / `nationMax` | gente para virar chefia; alcance e tamanho máximo do país (países bem distribuídos) | 150–800 / 4–20 / 4–30 |
| `tameYears` / `herdYield` | anos de contato até domesticar; gente que o rebanho sustenta | 10–120 / 10–80 |
| `FARM` (`src/world/people.ts`) | quanto cada bioma rende lavrado (pradaria 1, mata temperada 0,9 … deserto 0,1) | 0–1 |

## Política e mente (M5) — `src/data/politics.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `REGIMES[].needPop` / `needVillages` / `needWealth` / `needYears` / `needLegit` | requisitos para o país subir de regime sozinho (chefia → feudos → reino → monarquia) | ±50% |
| `REGIMES[].stability` | quanto cada regime segura a legitimidade | 0–2 |
| `ECONOMIES[]` (`food`, `wealth`, `inequality`, `innovation`, `stability`, `crisis`) | o que cada sistema econômico faz (comida e riqueza dos povos, desigualdade, chance de crise por década) | food 0,8–1,2; crisis 0–0,2 |
| `CLASS_SHARE` / `CLASS_WEIGHT` | tamanho das 4 classes e peso de cada uma na legitimidade | somam 1 |
| `POLITICS.period` / `noise` | anos entre as decisões do líder; ruído na nota das ações (líderes menos previsíveis) | 1–10 / 0–0,5 |
| `POLITICS.leaderAge` / `leaderMaxAge` | idade média em que o líder assume; idade máxima | 20–45 / 60–100 |
| `POLITICS.legitStep` | quanto a legitimidade anda por passo | 2–20 |
| `POLITICS.coupChance` / `coupMilitary` / `coupLegit` / `coupPolar` | golpe: chance e condições (militar insatisfeito, legitimidade baixa, polarização alta) | 0–0,5 / 0,1–0,6 / 10–60 / 0,1–0,4 |
| `POLITICS.revoChance` / `revoWorkers` / `revoLegit` / `revoInequality` | revolução: chance e condições (operários insatisfeitos, legitimidade baixa, desigualdade alta; a fome dobra) | 0–0,4 / 0,2–0,6 / 20–60 / 0,3–0,7 |
| `POLITICS.reformYears` / `reformPolar` | reforma pacífica: anos de prosperidade e polarização baixa | 20–200 / 0,1–0,4 |
| `POLITICS.socratesChance` | chance do "Sócrates" por ano num reino com a elite cultural forte | 0–0,05 |
| `POLITICS.ideaFlow` | quão rápido as ideias andam entre classes e país | 0,005–0,1 |
| `TRANSITIONS[].outcomes` | desfechos de golpe, revolução, reforma e restauração, com pesos (a ideologia mexe neles) | pesos ≥ 0 |

## Genética (M5) — `src/data/genetics.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `skinMin` / `skinMax` | pele dos bandos do começo (frequência do alelo escuro): mais perto, povos mais parecidos | 0–1 |
| `capSpread` | quanto as capacidades variam entre os povos do começo | 0–0,6 |
| `diseaseStart` / `diseaseCost` | alelo da doença recessiva no começo; quanto a doença em dose dupla tira por geração | 0–0,2 / 0–1 |
| `generation` | anos por geração (deriva) | 20–30 |
| `tradeMix` | mistura dos bancos de genes entre parceiros de troca, por passo | 0–0,05 |
| `leaderGenes` | peso dos genes de capacidade na competência e na ambição do líder (a cor nunca entra) | 0–0,6 |

## Guerra (M6) — `src/data/war.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `warReach` | distância (blocos) entre capitais para dois países poderem brigar | 6–20 |
| `tensionRise` / `tensionDecay` / `declareAt` | quão rápido a tensão sobe (líder nacionalista/militarista, ideologias distantes) e cai; limite para declarar | 0,005–0,03 / 0,005–0,03 / 0,5–2 |
| `cooldown` | anos de paz forçada entre os mesmos dois países | 10–100 |
| `mobilize` | fração da gente que vira soldado ao declarar | 0,02–0,3 |
| `march` / `engage` / `contact` | passos por ano; distância (blocos) para ir atrás do inimigo; para lutar | 4–20 / 1–6 / 0,6–2 |
| `battleLoss` / `moraleHit` / `retreatMorale` | perdas por ano de batalha; moral perdida por fração de mortos; moral em que recua | 0,05–0,4 / 0,4–2 / 0,1–0,5 |
| `trenchYears` / `trenchDefense` / `trenchLoss` | anos de frente parada para cavar (da época industrial, M7); defesa na vala; perdas na guerra de desgaste | 1–6 / 1,2–4 / 0,2–1 |
| `trenchClear` / `noMansLand` / `trenchLong` / `trenchShort` | distância das aldeias e do inimigo para cavar; tamanho do chão limpo da vala (células) | 3–6 / 2–6 / 2–4 / 1–2 |
| `craters` / `craterSize` | crateras de artilharia por ano de batalha moderna e o tamanho delas (do meteoro) | 0–6 / 1–3 |
| `supplyReach` | distância (blocos) de casa em que o suprimento chega ao mínimo | 3–15 |
| `siegeLoss` / `siegeYears` / `siegeReach` | cerco: gente que morre por ano, anos até o povo cair, alcance | 0–0,2 / 1–10 / 0,6–2 |
| `peaceMorale` / `maxYears` / `loserLegit` / `winnerLegit` | moral nacional que pede paz; guerra mais longa termina; legitimidade perdida/ganha | 0,1–0,5 / 10–60 / 0–40 / 0–20 |
| `conquestMax` | até quantas vezes o teto de aldeias do país (M4) ele chega tomando povos | 1–3 |
| `trenchFresh` / `trenchGrown` / `trenchGone` | anos da vala abandonada até o mato nas bordas, até cobrir, até sumir | 5–40 / 20–100 / 100–500 |
| `wetYears` | anos que o mapa de rios (para não cavar neles) vale | 20–300 |
| `DOCTRINES[]` | força de cada doutrina na mata, no aberto, na serra, defendendo; moral e perdas | 0,5–2 |

Nomes: `src/data/names/index.ts` — listas de cidades e pessoas por tradição e as sílabas do gerador (acrescente à vontade).

## Tecnologia militar (M7) — `src/data/tech.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `ERAS[].need` | pesquisa acumulada para cada época (pólvora → atômica); menor = épocas mais cedo | ×0,5–×2 |
| `ERAS[].resources` | recursos estratégicos que cada época pede (um de cada grupo, no território ou de um parceiro de troca) | — |
| `ERAS[].carbon` | carbono por pessoa por ano queimado na época (energia) | 0–5 |
| `rate` | pesquisa por pessoa por ano (× inovação da economia × intelecto) | 1–8 |
| `reach` | células em volta das aldeias em que a jazida é do país | 4–12 |
| `gunpowder` | perdas da batalha com pólvora | 1–2 |
| `tankPower` / `tankVsTrench` | força extra dos tanques (cheia no aberto); quanto do bônus da trincheira sobra contra eles | 0,2–1 / 0–1 |
| `bombChance` / `bombKill` / `bombCraters` / `bombSize` | chance por ano de bombardeio; fração do povo que morre; crateras por bomba; tamanho delas | 0,1–0,6 / 0,05–0,3 / 1–5 / 2–4 |
| `carbonPerDegree` / `maxWarming` / `carbonDecay` | carbono para 1 °C; aquecimento máximo; quanto do carbono sai do ar por ano | 1e6–1e7 / 1–4 / 0,001–0,01 |
| `rebuildYears` / `rebuildRate` | anos de reconstrução depois da paz; crescimento extra por ano (× riqueza) | 10–60 / 0,005–0,03 |

Em `src/data/war.ts`, a doutrina "batalha profunda" (só com tanques, planície e militarismo) tem os números dela em `DOCTRINES`.

## Simulação que já existe (marcos 1 a 3)

| Número | Muda o quê | Onde | Faixa segura |
|---|---|---|---|
| `TUNE.need` | quanto de comida um bicho precisa para manter a população | `src/world/ecology.ts` | 1,2–2 |
| `TUNE.feast` | quanto a fartura acelera o crescimento | `src/world/ecology.ts` | 1–1,6 |
| `TUNE.starve` | quão rápido a fome mata | `src/world/ecology.ts` | 3–10 |
| `TUNE.refuge` | fração da presa que o caçador nunca alcança (evita extinção por caça) | `src/world/ecology.ts` | 0,05–0,25 |
| `growth`, `density` de cada espécie | crescimento por ano e lotação por bloco | `src/world/species.ts` | ±50% do valor atual |
| `GIANT_WINTER` | frio (°C) e anos do inverno de impacto do meteoro gigante | `src/world/disasters/meteor.ts` | 1–6 °C, 10–60 anos |
| `GLACIAL_AMPLITUDE`, `GLACIAL_PERIOD_TICKS` | tamanho e período do ciclo glacial | `src/world/climate.ts` | 4–12 °C; ≥ 60.000 passos |
| `SEA_RISE_PER_DEGREE`, `SEA_DROP_PER_DEGREE` | quanto o mar sobe ou desce por grau | `src/world/climate.ts` | 3–20 m |
| `TEMP_VARIATION`, `RAIN_VARIATION` | quanto o clima varia de ano a ano | `src/world/climate.ts` | 1–5 °C; 0,2–0,7 |

## Som (M8) — `src/audio/sound.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `SOUND.master` | volume geral de início | 0,2–1 |
| `SOUND.wind` / `fire` / `tanks` | volume do vento de perto, do estalo do fogo à vista, do ronco dos tanques | 0–0,4 |
| `SOUND.shots` / `shotsPerSecond` | volume de cada tiro e quantos por segundo numa batalha cheia à vista | 0–0,5 / 2–20 |
| `SOUND.boom` / `thunder` | volume do estrondo (impacto, bomba, vulcão, terremoto) e do trovão | 0,2–1 |
| `falloff(…, reach)` | até que distância do centro da tela (radianos) um estrondo se ouve | 0,2–0,8 |

## Noite e estações (M8) — `src/pixel/seasons.ts` e `grade` em `src/pixel/renderer.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `NIGHT.cycle` | segundos de tempo real de um dia inteiro de perto | 120–600 |
| `NIGHT.from` / `to` | parte do ciclo que é noite (0 a 1) | 0,5–0,95 |
| `NIGHT.fade` | quanto dura o anoitecer e o amanhecer (fração do ciclo) | 0,03–0,15 |
| `NIGHT.strength` | quão escura fica a noite (1 = o máximo do ajuste) | 0,5–1 |
| `bump(m, 9.5, 1.8)` / `bump(m, 0.5, 1.8)` | mês do pico do outono e do inverno no norte, e quantos meses cada um dura para cada lado | pico livre / 1–3 |
| latitudes 20°–35° (outono) e 38°–50° (neve) | a partir de onde há outono e neve | 10°–60° |
| `grade()` no shader | as cores: laranja/marrom do outono, branco-acinzentado da neve, azul-escuro da noite | à vista |

## Degrau do terremoto (M8, B5) — `src/world/disasters/quake-damage.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `STEP_TABLE` | quanto um lado da falha sobe e o outro desce (m) a partir de M 8 · 8,5 · 9 · 9,5 | múltiplos de 150; sobe ≤ 900 |
| `STEP_FULL` | fração do raio do estrago em que o degrau vale inteiro (daí para fora cai a zero) | 0,2–0,6 |
| `STEP_RAMP` | largura (células) da rampa de cada lado da linha da falha | 1–3 |

## Formas do relevo de perto (M8) — `FORMATION` em `src/pixel/fields.ts`

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `biomes` | onde aparecem pilares, morros testemunho e mesas | biomas secos |
| `scale` / `threshold` | tamanho dos "campos de formas" e quanto do bioma é campo (maior limiar = menos campos) | 0,01–0,04 / 0–0,6 |
| `pillar` / `butte` / `mesa` | chance por ponto candidato (morro e mesa: por ponto da grade, vezes a área da casa) | 0–0,02 / 0–0,005 / 0–0,002 |
| `lattice` | casa da grade dos morros e mesas (pontos de planta); menor = mais perto umas das outras | ≥ [18, 10] (menos que isso, sobrepõem) |
| `doline` | chance de dolina por ponto no calcário | 0–0,02 |
| tamanhos em `pillar()`, `butte()`, `mesa()` (`src/pixel/plants.ts`) | altura e largura dos desenhos, em pixels de arte | à vista |
