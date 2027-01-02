# Cidade e feudo: como um lugar nasce, se monta e obedece

**Situação:** 2ª versão do mecanicista (2027-01-02), **só desenho e plano**, junto com o bloco 1; o código do feudo vem depois da fatia
(decisão do usuário de 2027-01-02, noite). O que é da **vila** do bloco 2 continua no bloco 2, pela regra de `vilas.md` (seção 6).
**Base:** `docs/decisoes.md`, entrada "2027-01-01 — Downloads, cérebro do projeto, feudo, cidade, plantação e vida de soldado".
Lá, o que não tem marca é **decisão do usuário**; o que tem **[proposta]** é sugestão do **orientador** e pode ser trocado. Aqui mantenho as
duas marcas como estão e marco **[mec]** o que é sugestão minha. Regra atual da vila: `vilas.md` (este arquivo a estende, não a substitui).
Referência visual: `docs/sprites/feudo/cidade-mapa.png` (rascunho do orientador; olhado e medido, ver 3.2).

## 1. O que é
A regra que monta **qualquer lugar de gente**: aldeia, vila, cidade e feudo com castelo. Diz onde fica cada peça (castelo, ruas, praça,
templo, casas, muro, campos, oficinas), como o lugar cresce com a população, quem trabalha em cada construção e a que horas, e **a quem o
lugar obedece**. É uma regra só: a aldeia da fatia (`vilas.md`) é o primeiro degrau dela.

## 2. Para que serve no jogo
- **De perto**, o lugar conta a própria história: o castelo no morro, a rua que sobe do portão, a fumaça da ferraria junto ao muro, o cheiro
  (e a cor da água) do curtume rio abaixo. O jogador entende a vida do lugar sem ler nada.
- **De longe**, a forma já diz o que ele é: aldeia solta, vila de paliçada, cidade de muro de pedra, feudo com castelo.
- **Nenhum é igual**: o terreno e a semente dão a forma. Vale a pena olhar cada um.
- A guerra ganha palco (o portão, o muro, a rua até o castelo) e a política ganha rosto (o senhor mora no castelo; a aldeia leva o tributo ao celeiro dele).

## 3. Como funciona

### 3.1 Como nasce e cresce (aldeia → vila → cidade; o feudo é quem tem senhor)
- [proposta] "Nenhuma cidade igual: muro e ruas seguem o terreno, tamanho segue a população; aldeia pequena sem castelo nem muro de pedra."
- [mec] **O tamanho vem da população; o castelo vem da obediência.** A referência (`cidade-mapa.png`) tem ~30 moradias (~150 pessoas a 5 por
  casa), o tamanho de Vau, que o cenário chama de aldeia grande. Então o castelo **não pode** depender só do tamanho: ele aparece quando o
  lugar vira **sede de um senhor** (estágio 3 de `05-civilizacao-politica.md`, "feudos e burgos"). Limiares: **pergunta F1**.

| Degrau | População ([mec], ⭐ de F1) | O que tem | Exemplo |
|---|---|---|---|
| Aldeia pequena | até ~80 (≤ 16 casas) | 1 estrada, praça com fogueira e poço, casas, hortas, campos; **sem muro** | as aldeias de ~50–80 de `pessoas.md` 3 |
| Aldeia grande | ~80–300 | + celeiro, 2ª rua; **sem muro nem paliçada** [mec]; no máximo cerca viva ou vala em volta das hortas e do pasto, para o gado (desenho, sem efeito de guerra) | Vau (~150, ~30 casas) e as 4 de Alto (~125 cada); paliçada de Vau: pergunta F6 |
| Vila | ~300–1.000 | + paliçada com vala [mec], templo, taverna, ferraria, moinho (se há rio), mercado na praça | — |
| Cidade | mais de ~1.000 | + muro de pedra com torres, sobrados, curtume, várias ruas | — |
| **Feudo** (qualquer degrau a partir da aldeia grande) | — | + **castelo** no ponto defensável, onde mora a **guarnição** (3.6), e campo de treino ao lado; a rua principal liga o portão ao castelo | a referência |

- **Sobe de degrau** só depois de **2 anos seguidos** acima do limiar [mec] (não pisca se a população oscila). **Nunca desce sozinho**: a gente
  que some deixa casa vazia e, com o tempo, ruína (a casa vazia fica no lugar; o plano não encolhe).
- **Cresce** como em `vilas.md` 3.5: casas novas ao longo da rua, do centro para fora; rua cheia → rua nova que sai da praça ou do portão.
  "Governo fraco cresce torto" (`pessoas.md` 3): com legitimidade baixa (`05`), a rua nova pode sair de qualquer casa, sem esperar a praça.
- **Passou do muro:** as casas novas vão **fora do muro**, ao longo da estrada que sai do portão (arrabalde, como a fileira de fora no mapa).
  [mec] Quando o arrabalde passa de 1/3 das casas de dentro, e há senhor com pedra (cidade), o muro novo é erguido por fora do arrabalde; o
  antigo fica como está (vira muro interno). Nada se move: é só peça nova.

### 3.2 Medidas (pixel do chão; medidas na referência e no kit)
A `cidade-mapa.png` tem 2 pixels de imagem por pixel do chão (a receita `receita-cidade2.py.txt` monta 1280×980 e amplia 2×). Medido nela:
muro ~680 × 490, praça do mercado ~145 × 110, rua principal ~14, vão entre casas ~28, lote da casa com horta ~60 × 90.

**Caixa de chão × altura do sprite.** A caixa de chão (água, rua, colisão; `agua.md` 3.2) é a base; o telhado sobe acima dela e **cobre quem
está atrás**. "Nada amontoado" pede as duas contas: (1) nenhuma caixa encosta em outra (vão mínimo abaixo); (2) entre duas fileiras de casas,
a distância da **frente da caixa de trás** à **frente da caixa da frente** é ≥ altura do sprite da frente + 8, para o telhado não tapar a porta de trás.
O artista grava a caixa de cada peça no `.json` (como a casa, `agua.md` 3.2). Enquanto não grava, [mec] vale a caixa = largura do sprite × 50% da altura.

| Peça | Sprite (kit, rascunho) | Vão mínimo até outra caixa | Observação |
|---|---|---|---|
| Casa (tábua, telha) | 44 × 58 (interior de frente ~44) | 8 (vilas.md); [mec] **16** em vila e cidade | a horta fica atrás, no lote |
| Sobrado (loja + família) | 45 × 69 | 12 | só em rua principal e praça |
| Taverna | 61 × 69 | 16 | |
| Ferraria | 45 × 58 | **24** até casa (fogo) | encostada no muro: 8 do muro |
| Campo de treino | ~60 × 40, pintado no chão (sem sprite) | 16 | até 40 do castelo; a guarnição mora no castelo, não há quartel |
| Celeiro | 77 × 53 | 16 | porta para a rua que vai aos campos |
| Moinho d'água | 61 × 58 | 16 | caixa toda em terra, a ≤ 2 da água (F3) |
| Curtume | 61 × 58 | **48** até casa; **40** fora do muro | rio abaixo |
| Templo (igreja) | 135 × 128 | 24 | uma face para a praça |
| Castelo | aprovado **64 × 64**; kit **252 × 216** | 32 + fosso ou encosta | **o lote reserva o maior** (252 × 216 + pátio), porque o artista faz o castelo grande |
| Portão (pedra) | aprovado **56 × 56** (kit 64 × 48) | — | vão de passagem ≥ 16 de largura e ≥ 26 de altura: o guerreiro de elite tem ~52 px finos = **26 do chão** (`M3-estilo.md`: 2 finos = 1 do chão) |
| Torre da muralha | 19 × 48 | — | a cada **80–100** de muro e em cada canto |
| Muro | trecho 20 × 29, lado 12 × 28 | 16 até casa por dentro (a rua de ronda do mapa) | só reto e de lado no kit (ver 3.3, passo 8) |
| Poço | 15 × 19 | 8 | na praça; outro a cada ~40 casas; casa a ≤ 150 de um poço |
| Rua principal / rua / caminho | 14–16 / 10–12 / 6 | — | terra batida pintada no chão (`vilas.md` 5) |
| Praça | aldeia 80–120; mercado ~145 × 110 | — | bancas de 20 × 18 com 8 entre elas |

**Conta de área** [mec]: lote de casa com horta ~60 × 90 ≈ 5.400 px²; com ruas e praça, ~1,6×. Aldeia de 30 casas ≈ 260.000 px² ≈ 510 × 510;
vila de 150 casas ≈ 1.150 × 1.150; cidade de 400 casas ≈ 1.860 × 1.860 (mais que uma tela no zoom da aldeia: a cidade se percorre).

### 3.3 Ordem de montagem ([proposta] do orientador; passos e números [mec])
Cada passo só usa espaço que a regra da água aceita (`agua.md` 3.2, caixa inteira) e que nenhum passo anterior ocupou.
1. **Terreno firme.** A partir do ponto de fundação, junta as células de "pode construir" ligadas a ele, com declive baixo, até caber a área
   da conta acima com 50% de folga. Não cabe → o lugar nasce menor e para de crescer (`vilas.md` 6).
   - **Declive com o dado de hoje** [mec]: a altura que existe é a da célula grossa (`src/world/state.ts`, `elevation`, em **metros**; a célula
     tem ~39 km). Declive da célula = a maior diferença de `elevation` para as 4 vizinhas, em metros por célula. A célula entra no firme se esse
     declive for **≤ 300 m por célula** (~0,8%). Isso só recusa células inteiras de serra: dentro da célula o chão é plano para a regra.
   - **Declive fino** (subida por pixel do chão): **depende do dado de altura fina**, que ainda não existe; o número sai junto com esse dado.
     Não trava nada: o feudo não entra na fatia, e a aldeia do bloco 2 segue `vilas.md`.
2. **Castelo** (só feudo) **no ponto mais defensável**: nota de cada lugar onde cabe o lote do castelo = altura acima da média num raio de 200
   (morro) + 1 ponto por lado com água ou encosta forte a ≤ 40 (fosso natural) + distância da borda do firme; a semente desempata entre os
   três melhores. **Dado que falta:** a altura fina e o sentido do rio. Hoje a altura é da célula grossa (`src/world/state.ts`, `elevation`) e o
   sentido do rio existe só no desenho (`src/pixel/rivers.ts`, `Hydro`: "a simulação não sabe deles"). O gerador precisa ler os dois da mesma
   fonte que a regra da água usa (tarefa do código, não deste documento).
3. **Portão**: onde a estrada de fora chega (vau, ponte ou caminho para o lugar vizinho), do lado **oposto** ao castelo quando der.
4. **Rua principal do portão ao castelo** (sem castelo: do portão à praça): caminho mais barato no terreno (subida custa; água proíbe, menos
   ponte: F3). Pode curvar.
5. **Praça** no ponto da rua principal entre 40% e 60% do caminho, ou no cruzamento com a estrada que atravessa (como no mapa).
6. **Templo** com a fachada na praça. É o templo **da fé do lugar** (religiões reais, cada uma no lugar dela, decidido): a igreja do kit é
   um caso; os outros templos estão na seção 7.
7. **Casas de frente para a rua, com horta atrás**: lotes dos dois lados das ruas, porta virada para a rua, recuo 4–10, caminho de 6 até a porta;
   primeiro em volta da praça, depois ao longo da rua principal, depois das ruas novas. Sobrados só na rua principal e na praça.
8. **Muro** (nenhum na aldeia, F6; paliçada na vila; pedra na cidade e no feudo): contorno das caixas ocupadas + 16–24 de folga, **em trechos retos
   com torre em cada dobra** (o kit só tem muro reto e de lado; curva de verdade só se vierem peças diagonais). O contorno desvia de água e
   segue a beira do morro quando ela está a ≤ 40. Portão onde a rua principal cruza o muro; outra porta onde cruza a estrada que atravessa.
9. **Oficinas**, pela regra de cada uma: **campo de treino** a ≤ 40 do castelo; **taverna** a ≤ 60 do portão, de frente para a rua
   principal; **ferraria** encostada no muro por dentro (8 do muro, 24 de casa); **moinho** na margem do rio, fora ou dentro do muro;
   **curtume** fora do muro, a ≥ 40 dele, **rio abaixo** do moinho, do muro e do ponto onde o lugar tira água; **celeiro** perto da porta que dá
   para os campos; **poço** na praça e um a cada ~40 casas.
10. **Campos fora** do muro (ou da última casa), nas três faixas da seção 3.5, a ≤ 300 do portão; depois deles, o **bosque** para lenha e caça (o mapa, n.º 19).

O lugar do curtume (fora do muro, longe das casas, rio abaixo) é **regra de jogo** [mec]: o cheiro e a água suja contam a história do lugar.
As fontes históricas achadas por busca não foram lidas e saíram deste documento; se o usuário quiser o fato no texto do jogo, elas são lidas antes.

### 3.4 Regras testáveis (funções puras)
Assinatura [mec]: `planoDoLugar(semente, idLugar, terreno, populacao, temSenhor, plantaAnterior) → planta` — planta = lista de peças
`{tipo, caixa, vista, porta}` + ruas (linhas com largura) + muro (pontos) + campos (polígonos). Roda **só** quando o lugar nasce ou cresce, no
ajudante, nunca por quadro; a planta fica **guardada** (salvar, `salvar.md`).

| # | Regra | Teste |
|---|---|---|
| R1 | Nenhuma caixa sobre água | toda caixa de toda peça passa em "pode construir?" (`agua.md` 3.2) |
| R2 | Nada sobre rua, nada sobre casa | nenhuma caixa cruza rua nem outra caixa; vão mínimo da tabela 3.2 respeitado por tipo |
| R3 | Campo nunca sobre água, rua ou casa (decidido) | idem para os polígonos dos campos |
| R4 | Toda casa alcança a rua | porta a ≤ 10 da rua, caminho de 6 livre; o grafo de ruas é ligado ao portão |
| R5 | Determinístico pela semente | mesma entrada → mesma planta, byte a byte |
| R6 | Casa não pula ao crescer | planta(pop + k, plantaAnterior) contém todas as peças de plantaAnterior sem mudar nenhuma |
| R7 | Cabe a gente | casas × 6 ≥ população (ou o lugar marca "cheio" e não cresce) |
| R8 | Nenhum igual | 100 sementes sobre o mesmo terreno → nenhum par com o mesmo contorno de muro e a mesma praça |
| R9 | Lugares certos | curtume fora do muro e rio abaixo; ferraria a ≤ 8 do muro; taverna a ≤ 60 do portão; castelo na nota mais alta (entre as três melhores); campo de treino a ≤ 40 do castelo |
| R10 | Telhado não tapa porta | distância entre fileiras ≥ altura do sprite da frente + 8 |
| R11 | Elite passa | vão do portão ≥ 16 × 26 |
| R12 | Custo | planta de 400 casas em < 50 ms no ajudante [mec], fatiada se passar |

### 3.5 Plantação em três faixas
- **Decidido:** a plantação existe e aparece; **nunca em cima de água, rua ou casa**.
- [proposta] três campos em faixas, sem cerca: um semeado no outono, um na primavera, um em descanso, trocando a cada ano. [proposta] o desenho
  segue a estação (arado, broto, verde, maduro, palha, descanso); é a mesma lavoura da conta de comida; guerra, fogo e seca estragam.
- **Fato:** é o sistema de três campos da Europa do norte (séculos IX a XI): cereal de inverno (trigo ou centeio) semeado até o fim de
  outubro, de primavera (cevada, aveia, ou ervilha e feijão) semeado por volta de março, e o terceiro em pousio; dois terços da terra plantados
  por ano contra metade no sistema de dois campos. Fonte: [Wikipedia, "Three-field system"](https://en.wikipedia.org/wiki/Three-field_system)
  (achada por busca; fonte secundária).
- **A conta não muda** (`pessoas.md` 3: 1.400 rações por lavrador por ano, colheita única no outono, 1,8× o consumo). [mec] A **área** sai dos
  lavradores: **1.200 px² plantados por lavrador** (número de jogo, para caber na tela), mais 50% em descanso. Vau, 52 lavradores: 62.400 px²
  plantados em duas faixas de ~31.000 (≈ 175 × 175 cada) + uma em descanso do mesmo tamanho. Cada faixa é um polígono dividido em tiras de
  6–8 px na direção do declive menor.
- **O que se vê** por mês [mec]: faixa de inverno — out arado, nov–fev broto, mar–mai verde, jun–jul maduro, ago palha; faixa de primavera —
  out–fev palha/descanso, mar arado, abr broto, mai–jul verde, ago–set maduro, out palha; descanso — mato baixo, onde o rebanho pasta (liga com
  a criação de ovelha e boi, `caca.md`). Troca de papel em outubro.
- **Estrago:** cada faixa plantada é metade da colheita; a parte queimada, pisada pela batalha ou com seca perde a fração dela (a seca de deus
  −50% continua a mesma regra). Colheita em 1 ou 2 vezes: **pergunta F4**.
- **Hortas** atrás das casas: desenho (o mapa, n.º 10); [mec] não têm número próprio (contam dentro da lavoura), para não nascer um segundo sistema.

### 3.6 Cada construção: função, gente, horário e destruição
Horário pela agenda de `pessoas.md` 4 (dormir → comer → trabalhar → comer → conversar). [proposta] cada construção tem gente em horário;
destruída, a função para. **Soldado tem casa** (decidido): fora de serviço, mora e dorme na casa da família, com o sprite comum.
**De serviço**, fica na **guarnição do castelo** [mec: turno de 7 dias no castelo, 7 em casa]: dorme no alojamento do castelo durante o turno e
volta para casa depois. Não há quartel; aldeia sem senhor não tem guarnição (quem defende é a gente dela, chamada de casa).

| Construção | Função | Quem, quando | Destruída |
|---|---|---|---|
| Casa | morar, comer, dormir (até 6, [proposta]) | a família; noite e refeições | moradores vão para a casa livre mais perto (`agua.md` 3.4); soldado perde a armadura ([proposta] do orientador) |
| Sobrado | loja embaixo, família em cima ([proposta]) | dono no "trabalhar"; família de noite | a loja some da praça; família como na casa |
| Celeiro | guarda o estoque do lugar (rações, `pessoas.md` 3) | lavradores na colheita | o estoque dentro se perde (fogo, saque): fome chega antes |
| Poço | água; ponto de conversa | todos, manhã e fim da tarde | casas a > 150 de um poço: −humor (sede); [mec] sem efeito na comida |
| Praça / mercado | conversa e troca | "conversar"; bancas de dia | sem efeito na conta; a rotina vai para a rua |
| Templo | fé do lugar (crença da pessoa) | sacerdote de dia; povo no dia santo | −humor e fé abalada; a Crônica anota |
| Taverna | conversa, viajante, notícia | taverneiro de dia; povo no "conversar" | viajante não para: notícia de fora demora (liga com 3.7, "ninguém sabe do outro") |
| Ferraria | ferramenta e arma | ferreiro no "trabalhar" | sem arma nova para soldado; ferramenta gasta baixa a produção [mec: −10% na lavoura após 1 ano] |
| Moinho | mói o grão | moleiro de dia | [mec] lacuna: a conta de comida não tem "grão × farinha"; fica só desenho e humor até o usuário decidir |
| Curtume | couro | curtidor de dia | [mec] lacuna igual à do moinho |
| Campo de treino | treino | guarnição de serviço no "trabalhar" | só desenho; sem efeito na conta |
| Castelo | casa do senhor; alojamento da guarnição e armas guardadas; último refúgio no cerco (`guerra.md` 4.9) | senhor e família; guarnição de serviço, de dia e de noite | armas do castelo perdidas: o soldado chamado luta só com a armadura de casa (a regra de "ataque surpresa"); senhor morto ou fugido → a obediência abre (3.7); rei morto abre disputa (decidido) |
| Muro / paliçada | defesa: o defensor coberto ×0,3 (`guerra.md` 4.9) | guarda na ronda | brecha: o cerco vira assalto |

### 3.7 Identidade × obediência (proposta; sem segundo sistema)
**Decidido:** feudo, aldeia e cidade têm povo, cultura, língua e fé, e isso muda como tratam os outros; usar as contas de `guerra.md` e
`05-civilizacao-politica.md`; **não criar segundo sistema**. [proposta] identidade separada da obediência (aldeia → senhor → senhor maior → rei).

**Único dado novo** [mec]: cada lugar guarda **"obedece a quem"** (o lugar-sede do senhor acima, ou ninguém). O topo da cadeia é o **país** de
`guerra.md` (o rei). A identidade já existe: **povo** e **crença** são colunas de cada pessoa (`pessoas.md` 2); a língua sai do povo.

| [proposta] do orientador | Onde encaixa no que existe |
|---|---|
| Aldeia ↔ senhor: comida e trabalho por proteção | tributo = parte do estoque em rações (`pessoas.md` 3) levada ao celeiro do castelo [mec: número de jogo, **1/5 do excedente**]. **Não é o dízimo**: o dízimo (1/10) ia para a igreja, é outra conta
e só existe se o usuário quiser o templo cobrando; proteção = soldados do senhor por habitante, a mesma `g` da guarnição de `guerra.md` 4.11 |
| Sem proteção: revolta ou troca de senhor | fórmula de revolta de `guerra.md` 4.11 (`r` e `g`), com `g` = proteção; **lacuna:** "troca de senhor" (para quem a aldeia vai) não tem conta; [mec] vai para o senhor vizinho mais forte que a aceitar |
| Senhor menor ↔ maior: soldados e tributo, ou rival; pode trair | convocação = `guerra.md` 4.5 repartida pelos senhores; rival = tensão de 4.1 entre os dois; traição = traços do líder (`05`, "maquiavélico", honra) e guerra civil de 4.13 ("partes de um país") |
| Feudos do mesmo rei: comércio e briga; rei convoca; rei fraco não é obedecido | comércio −0,01 de tensão (4.1); convocação 4.5; rei fraco = **legitimidade** do `05` [mec: abaixo de 30, cada senhor decide se atende] |
| Outro reino | regras de guerra e guerra fria já decididas (`guerra.md`, `guerra-decisao.md`) |
| Outro lado do mundo: ninguém sabe do outro | **lacuna:** [mec] um "conhece?" por par de países, ligado por viajante, barco ou rota; sem ele, a tensão de 4.1 nem existe |
| Rei forte une leis e língua; o reino vira país | assimilação de 4.11 (`r < 0`, −0,02 por ano) e estágios 4→5 do `05` |
| Identidade muda o trato | os termos já estão em 4.1 e 4.11: religião diferente, língua diferente, mesma língua |

### 3.8 Vida de soldado, guerreiro de elite e moral
**Decidido:** toda pessoa tem casa, soldado também; ninguém passa o dia todo na rua; fora de serviço sprite comum e vida normal, em serviço
armadura; ninguém é soldado até os 50 ou 60 anos, salvo cargo de elite. Guerreiro de elite é um tipo de ser humano maior e mais forte.
Comandante, rei e elite presentes aumentam a moral; **se um cai à vista da tropa, a moral perde o dobro** (decidido); rei morto abre disputa.

| [proposta] do orientador | Onde encaixa |
|---|---|
| Sai aos 50; exceções rei, general, comandante, elite | trabalho escolhido 1 vez por ano (`pessoas.md` 3): aos 50 o soldado volta a outro trabalho |
| Casa da família, até 6 | a mesma casa (3.6); de serviço, no alojamento do castelo; não há quartel |
| Chamado: busca a armadura e leva tempo; ataque surpresa: luta sem ela; casa destruída: perde a armadura; salvar mantém a roupa | mobilização de `guerra.md` 4.5; a armadura é um item da casa (`interiores.md`); roupa certa no formato de salvar (`salvar.md`) |
| Elite: 1 em 500, em qualquer povo; come o dobro; casa própria com porta maior | sorteio no nascimento pela semente da pessoa (`pessoas.md` 5); 2× rações no consumo (`pessoas.md` 3); porta ≥ 26 do chão (como o portão) |
| Golpe que acerta mata; a armadura desvia mais e a maça acerta mais | multiplicadores na chance por ataque de `guerra.md` 4.8.1 [mec: ×0,8 contra a elite de armadura; ×1,2 da maça] |
| Moral +10 comandante, +20 rei, +10 elite (um de cada); a queda "perde o dobro" é **decidida**, os números são [proposta] | pontos na moral da unidade de `guerra.md` 4.10 (recua abaixo de 30%, debanda abaixo de 15%): o líder que cai à vista tira 2× o que dava (rei: −40) |

## 4. Com o que se liga
`vilas.md` (degrau da aldeia, medidas de casa e rua) · `agua.md` (toda peça pergunta) · `pessoas.md` (comida, casa, rotina, trabalho) ·
`interiores.md` (castelo em andares, templo, armadura em casa) · `guerra.md` (cerco, moral, convocação, revolta, guerra civil) · `guerra-decisao.md`
· `05-civilizacao-politica.md` (estágios, legitimidade, líderes) · `caca.md` (rebanho no pousio, bosque) · `cronica.md` (cada destruição com a causa) · `salvar.md` (planta guardada).

## 5. Números iniciais (resumo)
Limiares 80 / 300 / 1.000 pessoas; sobe após 2 anos; casa até 6; vãos 8–48 pela tabela 3.2; torre a cada 80–100; portão ≥ 16 × 26;
1.200 px² por lavrador + 50% de descanso; tributo 1/5 do excedente (não é o dízimo); declive ≤ 300 m por célula grossa; moral +10/+20/+10, queda 2×; elite 1 em 500, 2× comida; planta < 50 ms.
Todos [mec] ou [proposta], números de jogo, a calibrar.

## 6. O que é da VILA (fatia, bloco 2) e o que é do FEUDO (depois da fatia)
Decisão do usuário (2027-01-02, noite): **feudo só desenho e plano, junto com o bloco 1; código depois da fatia.**
- **Vila, bloco 2 da fatia** (regra de `vilas.md`, não deste documento): plantação em três faixas (3.5 deste documento dá o desenho e a área),
  celeiro, poço, ruas, variações de casa, casa e roupa do soldado. Bloco 4a: moral do comandante. Na fatia só há aldeias (Vau e as de Alto);
  `fatia-especificacao.md` 1 deixa fora templo, taverna, loja e cidades. A aldeia é montada pela regra de `vilas.md` 3.5; **`planoDoLugar` não
  entra na fatia**.
- **Feudo, depois da fatia** (este documento): a função `planoDoLugar` e tudo o que só ela monta: castelo com a guarnição, muralha, templo,
  taverna, ferraria, moinho, curtume, campo de treino, rei, cavalaria, guerreiro de elite e a cadeia de senhores (3.7). "Quartel", da lista do
  orientador, vira o alojamento da guarnição no castelo (3.6). Ao entrar, `planoDoLugar` recebe a planta gravada de cada aldeia como
  `plantaAnterior` e não move nenhuma peça dela (R6): Vau fica igual. O que contradisser os docs volta ao usuário antes de mudar.
- **Contradição a decidir (F6):** `vilas.md` e `fatia-especificacao.md` põem paliçada na aldeia da fatia; a regra geral daqui é aldeia sem
  paliçada.

## 7. Bases que faltam (o usuário e o orientador fazem; o artista só varia)
Aprovados hoje: casa e interior, castelo (64 × 64), portão de pedra (56 × 56, fonte da muralha), guerreiro de elite. **Todo o kit é rascunho**.
Faltam bases de:
1. **Paliçada** (vila; em Vau, conforme F6): trecho reto, canto e **portão de madeira** (o de pedra não serve). Sem ela a 2.0b põe só a linha de posição.
2. **Poço** (o do kit é rascunho).
3. **Celeiro** (bloco 2).
4. **Campo em tiras** pelas 6 estações do desenho, ou o "sim" para o jogo pintar no chão como a estrada (a receita do kit já pinta assim).
5. **Ponte** de madeira (o mapa tem uma; depende de F3).
6. **Sobrado**, **taverna**, **ferraria**, **moinho d'água com roda**, **curtume** (FEUDO). Sem quartel: a guarnição fica no castelo (`interiores.md`).
7. **Templo**: igreja e os templos das outras fés reais que o mundo tiver (FEUDO).
8. **Muralha**: se o usuário quiser muro que curva, **trecho diagonal** e canto de 45° (o kit só tem reto e de lado).
9. Miúdos de mercado (banca, barril, caixa, carroça) e os que já estavam na lista: **monólito, plataforma e barco**.

## 8. O que pode dar errado
| Problema | Defesa |
|---|---|
| Cidade em grade, todas iguais | rua pelo caminho mais barato no terreno; R8 |
| Tudo amontoado | vãos por tipo e R10 (telhado × porta) |
| Castelo no buraco | nota de defesa; mas falta altura fina e sentido do rio (3.3, passo 2) |
| Moinho ou ponte quebram a regra da água | pergunta F3 |
| Planta refeita a cada quadro | roda só ao nascer e crescer; guardada (R6, R12) |
| Lugar grande não cabe no firme | para de crescer; gente a mais vai para outro lugar (`vilas.md` 6) |
| Obediência vira um sistema à parte | um dado novo só; o resto usa as contas da tabela 3.7; lacunas marcadas |

## 9. Perguntas (⭐ = sugestão; a escolha é do usuário)
**F1. Limiares de tamanho.** a) ⭐ 80 / 300 / 1.000 (Vau e Alto seguem aldeias) — pouco trabalho; b) 150 / 500 / 2.000 — cidades raras com
200 mil; c) só dois degraus, aldeia e cidade (300) — menos peças, menos variedade; d) pelo estágio do `05` em vez da população — liga à
política, mas uma aldeia enorme pode continuar "aldeia".

**F2. Quando nasce o castelo.** a) ⭐ quando o lugar vira sede de senhor (estágio 3 do `05`) — ⭐ liga à obediência; b) pela população (ex.:
500) — simples, mas a referência com 150 não teria castelo; c) o senhor manda construir depois de X anos de tributo — mais história, mais conta;
d) só quando o usuário (deus) põe — controle total, mundo parado sem ele.

**F3. Moinho, ponte e a regra da água (1 pixel de água = não).** a) ⭐ caixa do moinho toda em terra, a roda é saliência desenhada sobre a água
fora da caixa; ponte é peça de "rua", que a regra trata como passagem, não construção — mexe pouco em `agua.md`; b) exceção escrita "peça de
margem" em `agua.md` 3.2 — mais clara, muda regra decidida; c) sem ponte: só vau a pé (A1) e moinho fora do rio — nada muda, perde a cena do
mapa; d) ponte e moinho contam como "plataforma" (a exceção que já existe) — usa regra decidida, mas plataforma está fora da fatia.

**F4. Colheita das três faixas.** a) ⭐ uma só, no outono, como em `pessoas.md` (o desenho mostra as duas faixas maduras em meses diferentes) —
nada muda na conta; b) duas, julho (inverno) e setembro (primavera), metade cada — mais real, refaz a tabela do mês de Vau; c) uma só, e a faixa
de descanso dá pasto ao rebanho com número — liga `caca.md`, mexe na conta; d) área fixa por aldeia, sem depender dos lavradores — mais fácil de
desenhar, quebra "o que se vê é o que se colhe".

**F5. Para que servem as duas cidades montadas pelo artista antes do bloco 2.** a) ⭐ você escolhe **uma aldeia** para a fatia e **uma cidade**
como alvo da camada FEUDO; as cidades usam só a casa, a paliçada e o lugar reservado do castelo e do muro — cabe no bloco 1; b) escolhe uma das
quatro e, se for cidade, Vau vira cidade — contradiz o cenário e `fatia-especificacao.md` 1; c) escolhe só a aldeia agora, cidades depois da
fatia — menos arte agora; d) as quatro entram no jogo (cada lugar sorteia uma forma) — mais variedade, mais teste.

**F6. Paliçada na aldeia.** a) ⭐ regra geral sem paliçada na aldeia; Vau mantém a dela como caso do cenário ("a última aldeia", sob ameaça) —
nada muda no bloco 2; b) nenhuma aldeia tem paliçada, nem Vau; `vilas.md` troca por cerca viva e vala — mexe em `vilas.md` e no desenho da fatia,
menos cena de guerra; c) toda aldeia grande tem paliçada, como em `vilas.md` — nada muda, mas fica menos plausível; d) a aldeia ergue paliçada
só quando há guerra a ≤ N células (liga `guerra.md`) — mais conta, a aldeia muda com a guerra; e) a paliçada é só do feudo (aldeia com senhor)
— liga à obediência, Vau sem senhor ficaria sem.
