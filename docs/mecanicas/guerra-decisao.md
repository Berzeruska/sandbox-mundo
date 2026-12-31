# Mecânica: como a nação decide atacar, e como o outro lado responde

**Situação:** proposta do mecanicista (2026-12-31), **aguardando aprovação do usuário**. Faz parte do sistema de guerra
(`docs/mecanicas/guerra.md`); resumo para aprovar em `docs/resumo/guerra.md`. Nada aqui vira código antes da aprovação.

**Base:** decisões do usuário sobre a guerra de 2026-12-31 (repetidas em `guerra.md`, seção 0), item 8 do pedido (regra dos 25%,
opostos se odeiam, "paz: eu ofereço, eles decidem"). "**Decidido**" = palavra do usuário; "**proposta**" = minha ou do orientador.
Escolhas abertas: **D1–D8** (seção 11) e, em `guerra.md`, **G1–G20**.

---

## 1. O que é

Uma vez por passo (proposta: todo mês para os pares de países em crise, todo ano para os demais), cada país olha cada vizinho com
quem tem **tensão** (`guerra.md` 4.1) e escolhe **um degrau** de uma escada de ações, do menor ao maior. O outro lado responde com a
mesma lógica. Deus pode empurrar ("semear ódio", "provocar guerra", "oferecer paz"), mas, decidido, na era Contemporânea **os
humanos descobrem e usam por conta própria** explosivos, avião, bombardeio, antiaéreo e bomba nuclear.

## 2. Para que serve (a experiência)

- O mundo tem **briga em várias medidas**, não só "paz ou guerra total": espiões, um depósito que explode, uma base bombardeada,
  uma região tomada em semanas, e só às vezes a guerra aberta.
- O **forte manda no fraco**, mas paga por fora: comércio, aliados, e os rivais armando a vítima. O **grande** evita a destruição
  grotesca e prefere o **golpe limitado** (decidido).
- Países de força parecida ficam na **guerra fria**: espionagem e ataques pequenos que **não** explodem a guerra (decidido), mas
  sobem a tensão — e o jogador vê a crise crescer.

## 3. A escada de ações

| Degrau | Ação | O que é | Era mínima |
|---|---|---|---|
| 0 | **Nada / reclamar** | protesto (Crônica), tensão +0,02 | PH |
| 1 | **Pressão** | ameaça, corte de comércio, expulsar enviados | An |
| 2 | **Espionagem** | roubar pesquisa, sabotar, plantar golpe, apoiar rebeldes | An (espião), Co (rede) |
| 3 | **Ataque pequeno** | incursão de fronteira, sabotagem armada, **bombardeio de um alvo só** (Co), drone (AT) — não toma terra | PH (incursão) |
| 4 | **Golpe limitado** | operação curta (semanas a meses) com o exército permanente: tomar uma região ou jazida, destruir bases; objetivo fechado; depois oferece paz | An |
| 5 | **Guerra aberta** | mobilização, frente, ocupação (`guerra.md` 4) | PH |
| 6 | **Guerra total** | tudo, inclusive cidades | An |
| 7 | **Bomba nuclear** | só em desespero (`guerra.md` 4.12) | Co (fase atômica) |

## 4. Quem pode subir até onde (a regra dos 25%, decidida)

`R` = força do país ÷ força do outro (o que entra na força: G4).

| Relação | Degraus permitidos | De onde vem |
|---|---|---|
| **R ≥ 1,25** (forte contra fraco) | 0 a 5; o 6 só se a guerra ameaçar a existência do próprio país | decidido: o forte pode atacar o fraco |
| **0,8 < R < 1,25** (força parecida) | 0 a 3 — **guerra fria** | decidido: sem guerra aberta, com espionagem e ataques pequenos |
| **R ≤ 0,8** (fraco diante do forte) | 0 a 3, e 5 só se for atacado | proposta |
| Guerra fria com tensão ≥ **1,4** | libera o 5 | proposta do orientador ("repetidos demais, pode estourar"): D2 |
| Desespero (capital perdida ou cercada, moral nacional < 10%) | libera o 7 | decidido: rara, em desespero |

Se um **bombardeio** entre países de força parecida conta como "ataque pequeno" (degrau 3) ou exige os 25%: **D1**.

## 5. Como o país escolhe o degrau (proposta com números)

Para cada degrau permitido, o país calcula um **valor**:

`valor = ganho − custo próprio − medo do troco − custo indireto − aversão à destruição + ódio`

| Parcela | Conta (proposta) |
|---|---|
| **Ganho** | valor do alvo (seção 6) × chance de sucesso; chance = R ÷ (R + 1), corrigida pela doutrina e pelo terreno (`guerra.md` 7.0.4) |
| **Custo próprio** | soldados que espera perder × 0,02 + comida da mobilização (só nos degraus 4–6) |
| **Medo do troco** (proposta do orientador: "o que segura é o medo do troco, não só o tamanho") | (força de revide do outro ÷ minha força) × chance de ele revidar (líder dele: 0,3 a 0,9) × peso do degrau (1 a 7). A força de revide soma exército, aviões e mísseis ao alcance, bomba nuclear (×5) e as armas que os rivais mandariam à vítima (D4) |
| **Custo indireto** (proposta do orientador) | queda de comércio com terceiros esperada (tabela 7) + chance de perder aliados × valor do aliado |
| **Aversão à destruição grotesca** (decidido: quanto maior, mais evita) | destruição esperada (mortos civis + cidades arruinadas, 0–1) × **tamanho do país** (fração da população do mundo × 10) × 5 (D3) |
| **Ódio** | tensão × (1 + belicosidade do líder) × 3 |

O país escolhe o degrau de **maior valor**. Se todos forem ≤ 0, fica no 0. Para não ser sempre igual, o sorteio com semente escolhe
entre os dois melhores quando estão a menos de 10% um do outro. O **líder** pesa: ambição multiplica o ganho (×0,5 a ×1,5), cautela
multiplica o medo do troco (×0,5 a ×2), militarismo divide o custo próprio (÷1 a ÷2).

**Por que isso dá o que o usuário decidiu:** num país grande, a aversão à destruição cresce com o tamanho, e a guerra total quase
nunca vence; o **golpe limitado** (pouca destruição, ganho fechado) vence. Um país pequeno e odioso pode preferir o ataque pequeno
repetido. Dois parecidos não podem passar do 3.

## 6. O que escolhe como alvo

| Tipo | Alvos | Valor (proposta) | Quando |
|---|---|---|---|
| **Militar** | antiaéreo, base aérea, depósito, exército na fronteira, frota | 3–6 | primeiro em quase todo ataque; na Contemporânea, o **antiaéreo e a base aérea primeiro** (para ter o céu, `guerra.md` 4.8) |
| **Econômico** | jazida (o recurso que falta para a próxima era vale ×2), fábrica, porto, ponte, ferrovia, usina | 2–8 | golpe limitado e guerra aberta; a jazida é o objetivo típico do golpe limitado |
| **Político** | capital, sede do governo, líder (por espião), símbolo (estátua) | 5–10 | guerra aberta, ou espião no degrau 2 |
| **Cidade** (população) | bairros, mercados | 1–3, mas destruição alta | só guerra total ou desespero; o grande quase nunca (aversão) |

O alvo escolhido é o de maior `valor ÷ (distância em células + 1) × (1 − defesa antiaérea do alvo)`.

## 7. Como o outro lado se defende e revida

**Defesa** (o que a vítima faz durante o ataque):
- **Antiaéreo derruba avião** (decidido): 10% por avião por passada no alcance; míssil antiaéreo do fim da Contemporânea, 25%.
- Abrigo e dispersão (cobertura ×0,5; bunker ×0,1 na chance de ser acertado, `guerra.md` 4.8).
- Doutrina de casa (subterrânea some, terra arrasada recua, fortaleza fecha o passo).
- Mobilização (se o ataque for degrau 4 ou mais).

**Resposta** (depois do ataque, a vítima calcula o valor dos degraus, como na seção 5):
| Resposta | Valor típico |
|---|---|
| **Revide proporcional** (mesmo degrau, alvo parecido) | alto quando o atacante não é muito mais forte |
| **Revide maior** (um degrau acima) | só com líder vingativo ou ódio alto (D7) |
| **Pedir ajuda** | os outros **quase nunca entram** (decidido): 5% para aliado formal, 1% para os demais (D5) |
| **Receber armas e dinheiro dos rivais do atacante** (proposta do orientador) | cada rival do atacante com tensão ≥ 0,6 com ele manda: +15% de força para a vítima (até +45%) e comida |
| **Guerrilha** na região ocupada | `guerra.md` 4.11 (resistência) |
| **Negociar / aceitar a perda** | quando o medo do troco é maior que o ganho do revide |
| **Render-se** | `guerra.md` 4.11 |

Os **outros países reclamam** (decidido): cada terceiro sobe a tensão com o atacante (+0,05 por degrau acima de 2) e corta comércio
pela tabela abaixo.

| Degrau do atacante | Comércio de terceiros com ele | Chance por ano de cada aliado romper |
|---|---|---|
| 3 ataque pequeno | −5% por 5 anos | 2% |
| 4 golpe limitado | −10% por 10 anos | 5% |
| 5 guerra aberta | −20% por 15 anos | 10% |
| 6 guerra total | −40% por 25 anos | 25% |
| 7 bomba nuclear | −60% por 40 anos | 50% |

## 8. Efeito na moral e na política

| Quem | Efeito (proposta) |
|---|---|
| Atacante, no começo | moral nacional +10% (o povo se une) nos degraus 3–5 |
| Atacante, se dura | −2% de moral por mês depois do 6º mês; a guerra longa tira legitimidade (−1/ano) e pode trazer golpe ou revolução (M5) |
| Atacante que vence rápido (golpe limitado em ≤ 3 meses) | legitimidade +5 |
| Vítima de ataque pequeno ou golpe limitado | coesão +10 (união contra o de fora); tensão com o atacante +0,1 a +0,3 |
| Vítima que perde a capital | moral −30%; o governo pode cair |
| Líder que perde | pode ser derrubado (golpe); o novo pode pedir paz |
| Terceiros | tensão com o atacante sobe; rivais do atacante ficam mais perto da vítima (comércio +5%) |
| Guerra fria | cada ataque pequeno sofrido: tensão +0,05 a +0,15 (decidido o ataque; o número é proposta) |

## 9. O que sobra no chão (por degrau; detalhes em `guerra.md` 8)

| Degrau | Marcas |
|---|---|
| 3 ataque pequeno | 1 a 3 crateras, um prédio ou depósito em ruína, um avião derrubado se o antiaéreo acertou |
| 4 golpe limitado | crateras na base e nos alvos militares, ponte caída, carcaças, a região tomada com guarnição |
| 5 guerra aberta | trincheiras, campos de crateras, ruínas, cemitérios |
| 6 guerra total | cidades em ruína, campo queimado, minas que ficam |
| 7 bomba | cratera grande, zona contaminada, inverno nuclear em degraus (`guerra.md` 4.12) |

## 10. Números iniciais (proposta)

| O quê | Valor |
|---|---|
| Passo da decisão | mês (pares em crise: tensão ≥ 0,8); ano (os demais) |
| Limite para guerra fria estourar | tensão 1,4 (D2) |
| Chance de terceiro entrar | 5% aliado formal / 1% outros |
| Armas de rivais para a vítima | +15% de força por rival, até +45% |
| Aversão à destruição | 5 × fração da população do mundo × 10 |
| Peso da bomba no medo do troco | ×5 |
| Antiaéreo | 10% (canhão), 25% (míssil) por avião por passada |
| Duração do golpe limitado | 1 a 6 meses; depois oferece paz |
| Exército usado no golpe limitado | só o permanente (2% da gente) |

## 11. Exemplos passo a passo

**Os dois países** (inventados; Contemporânea):
- **Império Huang:** monarquia, economia capitalista, 40 mil habitantes (20% da gente do mundo), força 100, aviões, antiaéreo, sem bomba.
- **País Planalto:** república, economia comunista, 12 mil habitantes, força 30, poucos aviões, antiaéreo de canhão. Tem petróleo na
  fronteira, que falta ao Huang para a próxima fase da era.

### Exemplo 1 — Huang (forte) contra Planalto (fraco)
1. **Tensão.** Governo oposto (+0,02), economia oposta (+0,02), disputa do petróleo (+0,015), líderes médios (+0,008). Em ~20 anos a
   tensão chega a **1,0**. R = 100 ÷ 30 = **3,3** ≥ 1,25: Huang pode subir até o degrau 5.
2. **Huang calcula** (números redondos):
   | Degrau | Ganho | Custo próprio | Medo do troco | Indireto | Aversão | Ódio | **Valor** |
   |---|---|---|---|---|---|---|---|
   | 1 pressão | 1 | 0 | 0 | 0,5 | 0 | 3 | **3,5** |
   | 3 ataque pequeno | 2 | 0,2 | 0,5 | 1 | 0,5 | 3 | **2,8** |
   | 4 golpe limitado (o petróleo) | 12 | 1 | 1 | 2 | 1 | 3 | **10** |
   | 5 guerra aberta | 18 | 4 | 2 | 4 | 6 | 3 | **5** |
   | 6 guerra total | 20 | 6 | 3 | 8 | 20 | 3 | **−14** |
   Vence o **golpe limitado**. A guerra total perde pela aversão à destruição (Huang é grande).
3. **Mês 1 — alvo militar primeiro.** Huang bombardeia o antiaéreo e a base aérea de Planalto. O antiaéreo de Planalto atira: 20
   aviões passam, ~2 caem (10%). A base vira crateras. Huang tem o céu.
4. **Mês 2 — o objetivo.** O exército permanente de Huang (~800 soldados) entra na região do petróleo. Na tela: cada soldado com fuzil;
   os de Planalto atrás de muros (×0,5). Planalto perde a região.
5. **Planalto calcula a resposta.** Revide proporcional (bombardear uma ponte de Huang): valor baixo (Huang tem antiaéreo e é muito
   mais forte: medo do troco alto). Pedir ajuda: 5%/1% — **ninguém entra** (decidido). **Receber armas:** o país Rival (tensão 0,9 com
   Huang) manda armas: força de Planalto 30 → **34,5**. Planalto escolhe **guerrilha na região ocupada** + negociar.
6. **Os outros reclamam.** Terceiros: tensão +0,1 com Huang; comércio com Huang −10% por 10 anos; um aliado de Huang tem 5% ao ano de
   romper. Crônica: "Huang tomou os campos de petróleo de Planalto; os vizinhos protestaram".
7. **Mês 4 — Huang oferece paz** com a região. Planalto avalia: moral alta (coesão +10 pela união), recebe armas → **recusa**.
8. **Anos seguintes.** Na região, a resistência `r` sobe (língua e governo diferentes); guarnição 1:30 não basta; emboscadas. Huang
   gasta e perde comércio. Dois desfechos possíveis: Huang assimila a região em ~20 anos, ou a revolta a devolve a Planalto.
9. **O que sobra:** crateras na antiga base aérea, carcaças de dois aviões de Huang, uma região com guarnição e um monumento em
   Planalto aos que caíram.

### Exemplo 2 — Huang contra um rival de força igual
**País Rival:** república, capitalista com governo diferente (opostos só no governo), força 95. R = 100 ÷ 95 = **1,05** → **guerra fria**.
1. **Ano 1–5: espionagem e corrida.** Os dois sobem a pesquisa militar (+20%) e perdem 5% de comida e produção por ano de corrida.
   Espiões de Rival roubam 5% da pesquisa de Huang (chance 10% ao ano). Huang apoia rebeldes em Rival (a chance de revolução lá sobe
   ×1,5). Rival arma Planalto (exemplo 1).
2. **Ano 6: ataque pequeno.** Rival explode um depósito de Huang com sabotadores (degrau 3). Tensão +0,1 → 1,1. Na tela: um depósito em
   chamas, sem soldados de Rival à vista.
3. **Huang responde** pelo cálculo: revide proporcional (degrau 3) contra uma ponte de Rival. Não pode passar do 3 (guerra fria).
   Tensão +0,1 → 1,2.
4. **Anos 7–9: troca de ataques pequenos.** Cada um +0,05 a +0,15. A tensão chega a **1,4**.
5. **A crise** (D2: se a guerra fria pode estourar):
   - **(a) Passa:** um líder cauteloso (medo do troco alto, os dois com aviões e mísseis) escolhe pressão; a tensão cai 0,01/ano e a
     corrida continua. A Crônica conta "a crise do depósito".
   - **(b) Estoura** (proposta do orientador): guerra aberta. Forças parecidas → frente parada, trincheiras, muitos mortos dos dois
     lados, tiros que erram quase sempre (cobertura, trincheira); depois de anos, cansaço → paz pela moral, ou deus oferece paz.
   - Se os dois tivessem a bomba: medo do troco ×5 → quase sempre (a); dois atômicos podem guerrear? **ver P10**. Em desespero da
     guerra aberta, a bomba entra (rara).
6. **O que sobra:** um depósito queimado, uma ponte caída, e no caso (b), uma faixa de trincheiras e crateras entre os dois países.

## 12. Sprites que cada arma pede, por era

"Variação" = feita por nós em cima do **humano base** ou da **mulher base** aprovados (roupa, cor, arma, era), com aprovação do
usuário. "Base nova" = o usuário gera fora (PixelLab, Gemini, GPT); nós não desenhamos. Seres e veículos em 8 direções; a escala
depende do passo 7a.

| Era | Arma | Variação (pessoa com a arma) | Base nova (objeto, veículo, efeito) |
|---|---|---|---|
| PH | faca de pedra, clava, lança, arco, fogo | caçador-guerreiro com cada arma | flecha (projétil), fosso com estacas |
| An | espada de bronze/ferro, escudo, funda, arco composto | soldado com escudo, fundeiro, arqueiro | carro de guerra, cavalo, galé, flecha |
| Me | espada, lança longa, besta, armadura | cavaleiro (sem o cavalo), besteiro, lanceiro | catapulta, trabuco, aríete, torre de cerco, virote, castelo em cerco |
| Mo | arcabuz, mosquete com baioneta, granada de pavio | mosqueteiro, granadeiro, artilheiro | canhão, bala de canhão, fumaça de pólvora, navio de linha |
| Co | fuzil, metralhadora, granada, explosivo, lança-rojão, míssil antiaéreo de ombro | fuzileiro, metralhador, sapador, piloto, motorista | tanque, caminhão, artilharia, **avião**, **bomba caindo**, **antiaéreo** (canhão), helicóptero, mina, **explosão**, **avião derrubado**, **bomba nuclear: clarão e cogumelo** |
| AT | armas guiadas, exoesqueleto, **drone** | soldado com exoesqueleto, operador de drone | **drone = bolinha preta que voa e explode ao encostar** (decidido; D6: sprite ou efeito simples), laser (efeito) |
| CS | implantes, armas inteligentes, rede | mercenário corporativo, combatente com implante, hacker | drone de vigilância, veículo blindado corporativo |

## 13. O que isto contradiz

| Onde | O que dizia | O que a decisão de 2026-12-31 diz | Tipo |
|---|---|---|---|
| `docs/06-guerra.md` "De longe e de perto" | de longe, exércitos são números agregados | cada soldado calculado (já em 2026-11-03) e cada tiro com chance; um acerto mata | Substituição |
| `docs/06-guerra.md` "Tecnologia militar" | "Dissuasão: nações com armas de destruição em massa **evitam guerra total** entre si" | a bomba é usada, rara, em desespero; força parecida → guerra fria (por força, não pela bomba) | Pergunta: **P10** |
| `docs/06-guerra.md` "Trincheiras" | trincheira **multiplica a defesa** | trincheira **reduz a chance de ser acertado** (×0,3) — mesmo efeito, outra conta | Substituição (detalhe) |
| `docs/06-guerra.md` | não fala de antiaéreo, guerra fria, ataque pequeno, golpe limitado, terceiros | tudo isso passa a existir | Acréscimo |
| `docs/M7-especificacao.md` §2 | "Atômica: dois países atômicos **não declaram guerra**"; "a bomba **não é usada** sozinha (o mundo não se autodestrói)" | a bomba é usada pelos humanos, sem deus, rara, em desespero, com inverno nuclear | Substituição do uso; dissuasão: **P10** |
| `docs/M7-especificacao.md` §2 | bombardeio só do país "aéreo" **em guerra**, sorteado (CC: `bombChance` 0,25/ano, `bombKill` 0,12) | a nação **decide** bombardear, até fora da guerra aberta (ataque pequeno, golpe limitado), e escolhe o alvo | Substituição; D1 |
| `docs/M7-especificacao.md` | aviões sobre as batalhas, sem defesa | **o antiaéreo derruba avião** | Acréscimo |
| `docs/M7-especificacao.md` §1 | 6 épocas, com "atômica" como época | 7 eras do pedido; a bomba é da Contemporânea | G9 em `guerra.md` |
| **Regra dos 25%** | sem guerra direta abaixo de 25% | compatível com "forte pode atacar o fraco" e "força parecida = guerra fria". Duas tensões: (1) "duas nações que se odeiam podem decidir sozinhas se bombardear" — num par de força parecida, isso é ataque pequeno permitido? **D1**; (2) a proposta do orientador "repetidos demais, a guerra aberta pode estourar" abriria guerra abaixo dos 25% — **D2** | Pergunta |
| **Dissuasão atômica no código** (`src/world/war.ts`, `tensions`; `src/data/tech.ts`, `Era.Atomic`) | dois atômicos: tensão zera, trégua de 40 anos, evento "dissuasão"; nenhum código usa a bomba | bomba rara em desespero; guerra fria vem da força parecida | Substituição; **P10** |
| **Código da guerra** (`src/world/war.ts`) | só declara guerra aberta (tensão + líder ambicioso, 30% de chance); não há degraus 1–4, terceiros, armas de rivais, aversão à destruição nem medo do troco; batalha com perdas agregadas; bombardeio sorteado; sem antiaéreo; sem drone | tudo desta mecânica | Substituição (na etapa G) |
| **Minha 1ª versão de `guerra.md`** | sugeria **coalizão automática** contra o forte | os outros **quase nunca entram** (decidido) | Retirada (G6 refeita) |

## 14. Perguntas (D = decisão de atacar)

**D1. Bombardeio entre países de força parecida.** (a) é ataque pequeno (degrau 3) se for um alvo só · (b) só com os 25% (degrau 4 ou
mais) · (c) permitido sempre que se odeiam (tensão ≥ 1,0); os 25% só travam a guerra aberta **(sugestão)** · (d) só como revide ·
(e) só com mísseis, no fim da Contemporânea.

**D2. A guerra fria pode estourar?** (a) sim, com tensão ≥ 1,4, mesmo abaixo dos 25% (proposta do orientador) · (b) nunca; só se a força
mudar e passar de 25% **(sugestão: respeita a regra dos 25% ao pé da letra)** · (c) estoura só até o golpe limitado · (d) estoura só
com líder belicoso extremo · (e) só por deus.

**D3. "Quanto maior o país" mede-se por:** (a) população **(sugestão)** · (b) território · (c) força militar · (d) riqueza e comércio ·
(e) população, com repúblicas evitando mais que ditaduras.

**D4. O que entra no medo do troco.** (a) só o exército do outro · (b) a + aviões e mísseis ao alcance · (c) b + bomba nuclear · (d) c +
armas que os rivais mandariam à vítima **(sugestão)** · (e) d + a opinião do próprio povo.

**D5. "Quase nunca entram" em números.** (a) 5% aliado formal, 1% outros **(sugestão)** · (b) nunca · (c) 10% aliado formal · (d) só se a
vítima tiver a mesma religião ou governo · (e) cada terceiro decide pelo próprio medo do troco.

**D6. O drone e os efeitos (explosão, clarão, fumaça).** (a) o jogo desenha a bolinha preta e os efeitos como pontos simples (não são
seres) · (b) o usuário gera também esses como base · (c) bolinha do jogo, explosões geradas pelo usuário · (d) decidir na lista de
sprites (etapa D) **(sugestão)**.

**D7. Revide.** (a) sempre proporcional · (b) proporcional; um degrau acima com líder vingativo **(sugestão)** · (c) sempre um degrau
acima · (d) só pelo cálculo de valor, sem regra · (e) o fraco nunca revida o forte, só se defende.

**D8. Golpe limitado depois do objetivo.** (a) oferece paz e, recusada, fica ocupando **(sugestão)** · (b) volta para casa · (c) se a
vítima recusar, sobe para guerra aberta · (d) fica e anexa direto · (e) depende do objetivo (jazida fica; base destruída volta).
