# Mecânica: Guerra (sistema completo)

**Situação:** proposta do mecanicista, **terceira versão** (2026-12-31, etapa (c) da fatia), depois do parecer do crítico da 2ª
rodada (`docs/resumo/parecer-critico-guerra-2.md`), das **respostas do usuário** (guerra fria, tempo de perto, doutrinas) e dos
**sprites do lanceiro aprovados**. A 2ª versão vinha do 1º parecer (`docs/resumo/parecer-critico-guerra.md`, 29 itens). **Aguardando
aprovação do usuário.** Nada aqui vira código antes da aprovação. Resumo para aprovar: `docs/resumo/guerra.md`.
**O que mudou na 3ª versão e como cada item do parecer foi resolvido:** seção 16 (fim do documento).
**Novas nesta versão:** a regra da escala de tempo da batalha (4.8.0), o golpe amarrado aos sprites aprovados (4.8.2), a tabela
arma × alvo (4.8.3), a guerra fria que estoura raramente (4.2), o núcleo de 7 doutrinas e as eras antigas (7.0.6), a doutrina da fatia (7.7).
**Como a nação decide atacar, alvos, defesa e revide, e os dois exemplos (Huang × Planalto, Huang × rival igual):**
`docs/mecanicas/guerra-decisao.md`, que faz parte deste sistema.

**Base:** `docs/pedido-2026-12-31.md` (itens 6 e 8) e a correção do item 7 (sprites); as decisões do usuário de 2026-12-31 sobre a
guerra (repetidas na seção 0); `docs/06-guerra.md`; `docs/M6-especificacao.md`; `docs/M7-especificacao.md`; `docs/decisoes.md`
(2026-11-03, itens 14, 18 e 19); `docs/revisao-final.md` (Fases 5 e 6); `docs/resumo/contradicoes.md`; o código
(`src/world/war.ts`, `src/data/war.ts`, `src/world/tech.ts`, `src/data/tech.ts`).

**Como ler:**
- "**Decidido**" = palavra do usuário (com a fonte). "**Proposta**" = sugestão minha ou do orientador, que o usuário pode trocar.
- "**CC, não aprovado**" = número ou regra que o Claude Code pôs no código no modo contínuo, sem o usuário aprovar; aparece só como
  ponto de partida e entra na pergunta G19.
- "**Escolha G-n**" = decisão que o usuário ainda não tomou; opções na seção 11. Perguntas que já estão em
  `docs/resumo/contradicoes.md` aparecem como "**ver P-n**" (lá), sem repetir.
- Números: **pontos de partida para calibrar**, não fatos.
- **Fontes** (seção 13) e **o que foi conferido** (seção 15). Três situações: **página aberta** (lida inteira); **só trecho de
  busca** (o site bloqueou a leitura e só vi o trecho que a busca mostra — mais fraco, a conferir); **livro** (só a existência e a
  edição conferidas). Afirmação sem fonte suficiente está marcada **"não confirmado"**.

---

## 0. Decisões do usuário que mandam aqui (2026-12-31)

1. O centro do jogo são **os humanos e a guerra**; os bichos compõem a fauna e o equilíbrio.
2. A guerra **não** usa o "balança e bate" dos bichos (a caça está em `docs/mecanicas/caca.md`, de outra instância).
3. As mortes vêm **da arma**: faca, tiro, explosão. **Um tiro que acerta mata.** [proposta] Nem todo tiro acerta: distância,
   cobertura, trincheira, moral e treino mudam a chance. [proposta] Antes da pólvora, a mesma lógica com lança, espada e arco.
4. Na era **Contemporânea**, os humanos descobrem explosivos, avião, bombardeio, antiaéreo e bomba nuclear e os usam **por conta
   própria, sem deus**. Duas nações que se odeiam podem decidir sozinhas se bombardear. **O antiaéreo derruba avião.** A bomba
   nuclear é rara, usada em desespero, e traz inverno nuclear.
5. **Drone** (futuro): na tela, **uma bolinha preta que voa até o alvo e explode ao encostar**.
6. **Guerra fria** (força parecida): sem guerra aberta, mas com **espionagem e ataques pequenos** que não fazem a guerra explodir.
   [proposta] Cada ataque sobe a tensão; repetidos demais, a guerra aberta pode estourar.
7. **Forte contra fraco:** o forte pode atacar o fraco; **os outros reclamam, mas quase nunca entram na briga**. Quanto maior o país,
   mais evita a destruição grotesca: **prefere o golpe limitado**. [proposta] O que segura é o medo do troco, não só o tamanho.
   [proposta] O custo é indireto: perde comércio e aliados, e os rivais mandam armas e dinheiro para a vítima.
8. Do pedido (item 8): com menos de **25%** de diferença de força não há guerra direta (vira guerra fria); opostos de governo e de
   economia se odeiam; "guerra: toco numa nação e depois na outra"; "paz: eu ofereço, eles decidem"; globo limpo; pessoas
   simuladas uma a uma (teto de 200 mil, 3 níveis).
9. De 2026-11-03 (`docs/decisoes.md`, itens 14, 18, 19): doutrinas "só a ideia; nomes e regras nossos"; exército é peça permanente e
   **cada soldado é calculado também de longe**, com **4 a 6 formas de otimizar, medidas**, para o usuário escolher.
10. **Respostas do usuário** (`docs/decisoes.md`, "Respostas do usuário: guerra fria, tempo de perto, doutrinas, bichos e tamanho"):
    - **Guerra fria pode virar guerra aberta, raramente, depois de muitos ataques** (responde a D2). **A IA declara guerra sozinha**
      (responde a P5, na parte da guerra). **Bombardeio entre países de força parecida é ataque pequeno** (responde a D1).
    - **Tempo de perto:** tudo o que se vê de perto é longo e detalhado; a batalha é longa, com cada soldado agindo. **Substitui o
      "1 mês por segundo" de perto** (opção 5 de 2026-11-09). [proposta] 1 dia por segundo de perto em 1×; [proposta] batalha de 2 a
      5 min na tela; [proposta] em 5× ou mais vale a velocidade escolhida. Regra da escala de tempo: 4.8.0.
    - **Tempo novo (2027-01-01, muda a Q1 da fatia):** só **três velocidades e a pausa** (saem 5×, 20× e Máx); bem perto 1 dia em 2 min,
      1 min ou 30 s; [proposta] aldeia 1/2/4 dias/s, longe 1/2/4 anos/s, **batalha 1/2/4 s/s**; a velocidade acelera tudo junto. O "em 5× ou
      mais" deste documento **deixou de existir**; 4.8.0 foi refeita. Contas: `docs/resumo/tempo-novo-contas.md`.
    - **Doutrinas:** as 16 ficam no projeto; **7 funcionando primeiro**, as outras 9 depois. [proposta] as 7 do núcleo. Como as eras
      antigas lutam com elas: 7.0.6.
11. **Fatia jogável** (`docs/decisoes.md`, "Mudança na ordem"): dois povos na Idade Média, uma guerra do começo ao fim com batalha
    longa e detalhada de perto; [proposta] uma doutrina só, a **ofensiva de choque** (7.7).
12. **Sprites do lanceiro aprovados** (`docs/decisoes.md`, três entradas de 2026-12-31): andar (passo A, parado, passo B, parado;
    [proposta] ~150 ms por quadro); ataque ([proposta] parado ~450 ms, golpe ~250 ms, **o dano sai no quadro do golpe**); [proposta]
    golpeado ~220 ms e depois morto, que fica no chão um tempo, com direção que pode ser sorteada; as partes soltas do "morto"
    (capacete, escudo, lança quebrada) são de propósito; [proposta] sangue é mancha pequena e escura feita pelo jogo, que some e pode
    ser desligada, nunca dentro do sprite. Como isso se amarra ao "um acerto mata": 4.8.2.

## 1. O que é

O choque organizado entre países (ou entre partes de um país, na guerra civil). Cada povo luta do **seu jeito** — a **doutrina** —,
que nasce da terra, da cultura e da era. Os soldados são **pessoas simuladas** (as mesmas que comem, casam e creem), tiradas do
trabalho; quem morre não volta. Cada morte vem de uma arma: um golpe, uma flecha, um tiro, uma explosão.

## 2. Para que serve no jogo (a experiência)

- **Ver povos lutarem diferente.** Cada doutrina tem **um verbo só dela** (seção 7.0.3): um povo **cava**, outro **queima** ao recuar,
  outro **gira** a cavalo, outro **pica** a coluna inimiga na neve.
- **Guerra com causa e com preço.** Ódio, ambição, recurso e medo a começam; gente, comida, comércio e aliados a pagam.
- **O forte manda, mas tem medo do troco.** O grande prefere o golpe limitado; o pequeno aguenta, recebe armas dos rivais do grande
  e às vezes vence pelo desgaste.
- **Deus mexe, eles decidem.** O jogador provoca guerra (e ela acontece), oferece paz (e eles decidem), dá dom de comandante.
- **De perto, uma história; de longe, mapa limpo.** De perto, cada soldado tem nome e cada tiro tem chance de acertar.

## 3. O que existe hoje no código (marco-8) e o que muda

| Parte | Código atual (CC, não aprovado) | O que muda |
|---|---|---|
| Quem luta | Exército = número tirado das aldeias (12%). | Lista de **pessoas** reais (seção 5). |
| Combate | Perdas agregadas pela força relativa (`battle` em `war.ts`). | **Cada tiro ou golpe** com chance de acertar; acerto mata (decidido). |
| Tempo | Tudo 1 vez por ano; 10 células por ano; de perto em 1×, 1 mês por segundo (`src/core/time.ts`, `MAQUETE_PACE`). | Regra da escala de tempo da batalha (4.8.0): marcha no passo do mundo, batalha em passos de 1 s de batalha. |
| Início | Tensão + líder ambicioso declara. | Regra dos 25%, guerra fria com ataques pequenos, golpe limitado, deus provoca (`guerra-decisao.md`). |
| Doutrinas | 6 fixas pelo terreno da capital. | 16 com base real, verbo próprio, versão por era. |
| Eras | 6 épocas militares (antiga → atômica). | As 7 eras do pedido (Escolha G9). |
| Frente | Onde dois exércitos se encontram. | Campo de controle com linha suave. |
| Ar | Bombardeio sorteado (25% ao ano) do país "aéreo". | Aviões, bombardeio decidido pela nação, **antiaéreo que derruba avião** (decidido), domínio do ar (4.8). |
| Atômica | Dois atômicos nunca brigam; a bomba nunca é usada. | Bomba rara em desespero com inverno nuclear (decidido). A dissuasão do modo contínuo foi derrubada pela decisão de 2026-12-31; a bomba só pesa no medo do troco (`guerra-decisao.md` 5). |
| Globo | Número do exército sempre no globo. | Nada sem seletor (seção 6). |
| Guerra civil, guerra fria, ocupação, prisioneiros | Não existem. | Existem. |

---

## 4. O ciclo da guerra

O **como a nação decide** (atacar ou não, que tamanho de ataque, que alvo, como o outro revida) está em `guerra-decisao.md`.
Aqui fica o que acontece depois que a luta começa.

### 4.1 Causas (tensão) — proposta com números
Tensão entre dois países, de 0 a 1,5, somada por ano:
| Fator | Por ano |
|---|---|
| Governo oposto (decidido: opostos se odeiam) | +0,02 |
| Economia oposta | +0,02 |
| Líder belicoso (média de ambição, nacionalismo e militarismo dos dois, 0–1) | +0,015 × média |
| Disputa (jazida na divisa, recurso que falta para a próxima era, rio, terra fértil) | +0,015 por disputa |
| Revanche (perdeu guerra para ele há menos de 50 anos) ou cidade "irredenta" | +0,02 |
| Religião diferente (só agravante; decidido: nenhuma faz guerra sozinha) | +0,005, só se outro fator > 0 |
| Ataque pequeno sofrido na guerra fria (`guerra-decisao.md`) | +0,05 a +0,15 por ataque |
| Deus "semear ódio" | +0,3 na hora |
| Queda natural | −0,01 |
| Esfriar depois de ataque (nova, proposta) | −0,02 por ano sem ataque novo, só sobre a parte da tensão que veio de ataques pequenos |
| Comércio entre os dois / aliança / mesma língua | −0,01 / −0,015 / −0,005 |

**Dois limiares** (corrige o item 4 do 2º parecer: 1,0 num arquivo e 0,8 no outro): **atenção 0,8** (o par passa a decidir todo mês,
`guerra-decisao.md` 1) e **crise 1,0** (o par pode subir na escada). Dois países com governo e economia opostos e líderes médios chegam
à crise em ~20–25 anos. **A tensão de um par parado pode subir sozinha** (ex.: governo oposto +0,02 e líderes médios +0,0075, contra
a queda −0,01 e o comércio −0,01 = **+0,0075 por ano**): a guerra fria esquenta devagar se nada a acalmar (exemplo 2 refeito).

**Governos e economias opostos** (proposta; o pedido decide só "opostos se odeiam", não a lista; item 7 do 2º parecer):
| Governo | É oposto de |
|---|---|
| Chefia | ninguém (pré-Estado) |
| Monarquia | república |
| República | monarquia, ditadura, militar, partido único, teocracia |
| Ditadura, militar, partido único | república |
| Teocracia | república; teocracia de **outra** religião |

| Economia | É oposta de |
|---|---|
| Feudal | capitalista |
| Mercantil | comunista |
| Capitalista | comunista, feudal |
| Comunista | capitalista, mercantil |
| Mista | ninguém |

### 4.2 Regra dos 25% (decidido) e o que ela abre
- Força ≥ 1,25 × a do outro: o forte **pode** fazer guerra aberta ou golpe limitado contra o fraco (o fraco não declara contra o forte,
  salvo quando é atacado ou em desespero). (A 2ª versão dizia "ou honra", sem regra: tirado, item 7 do 2º parecer.)
- Diferença < 25%: **guerra fria** — espionagem e ataques pequenos (decidido), inclusive **bombardeio de um alvo só, que conta como
  ataque pequeno** (decidido, responde a D1); corrida armamentista e apoio a rebeldes (proposta).
- **A guerra fria pode estourar em guerra aberta, raramente, depois de muitos ataques** (decidido; responde a D2; antes era proposta).
  Regra (números em proposta): cada par guarda um **contador de ataques pequenos** (dos dois lados) nos últimos **20 anos**. Só quando o
  contador chega a **8** e a tensão está em **1,4** ou mais, cada ataque pequeno novo tem **5%** de chance de estourar a guerra aberta
  (degrau 5 liberado para os dois; o 6 continua só em ameaça à existência). Com ~1 ataque a cada 1–2 anos, um par leva 10–15 anos de
  troca até poder estourar, e a maioria das crises passa sem estourar: **rara**, como decidido. O teste de 1000 anos confere: proposta
  de menos de 1 em 5 guerras frias virando guerra aberta.
- O que entra na "força": Escolha G4. Se vale por par ou por bloco de aliados: G4. Na guerra civil: G20.
- Os outros países **quase nunca entram** (decidido 7): proposta de 5% de chance por aliado formal da vítima, 1% para os demais.

### 4.3 Como a guerra começa
1. **Pela nação** (decisão própria, `guerra-decisao.md`): tensão no limiar + força + medo do troco → nada, pressão, ataque pequeno,
   golpe limitado, guerra aberta ou (só em desespero) bomba.
2. **Por deus — "provocar guerra"** (decidido: "toco numa nação e depois na outra"): **a guerra acontece**. Como ela convive com os
   25% e com a trégua: Escolha G5 (todas as opções dão guerra).
3. **Alianças formais**: o aliado decide pelo tratado e pelo medo do troco (quase nunca entra, decidido 7).
4. **Guerra civil** (4.13). **A IA declara guerra sozinha** (decidido, responde à P5 na parte da guerra): o item 1 acima não depende de deus.

### 4.4 Objetivos
Tomar região (recurso, fronteira, irredenta), derrubar governo, punir (golpe limitado), saquear (até a era Média), defender,
libertar, aniquilar (só ódio extremo; grandes evitam, decidido 7). O objetivo diz quando o país aceita a paz.

### 4.5 Mobilização (proposta; as classes são do item 8, **quem vai primeiro é proposta**)
Exército permanente em paz 2% da gente (1–3%; militar até 5%). Guerra aberta 10% (5–15%); desespero até 20%. Saem primeiro os
militares, depois trabalhadores e artesãos. Cada pessoa que sai deixa de trabalhar: menos comida e menos filhos. Golpe limitado
usa só o exército permanente.

### 4.6 Como a frente anda (proposta com números)
- **Campo de controle:** cada unidade projeta presença num raio de **3 células** (+1 com cavalo ou motor), peso = força ÷ distância²;
  cada cidade conta como presença fixa = 0,1 × população. Cada célula é de quem tem mais presença.
- **Desempenho (item 29 do crítico):** o campo **só é recalculado na faixa da frente** (até 6 células dos dois lados), uma vez por
  passo da guerra; o resto do território não muda enquanto ninguém chega perto.
- **Linha da frente:** a divisa entre os campos, desenhada suave (só com seletor, seção 6).
- **Avanço:** a linha anda onde a pressão de um lado passa a do outro por um passo; velocidade pela marcha (tabela 9).
- **Ruptura:** célula de frente com pressão ≥ **2×** a do outro por um passo vira **brecha**; unidades de doutrina de movimento,
  estepe ou batalha profunda passam por ela com marcha dobrada.
- **Trincheira:** frente parada por 2 anos cava trincheira (2 anos e "só da época industrial": **CC, não aprovado**; G19).

### 4.7 Suprimento
Comida (todas as eras), munição (Moderna em diante), combustível (Contemporânea em diante). Vai por rotas: trilha e carroça →
estrada e rio → ferrovia → caminhão e porto → avião e drone. Rota cortada = suprimento cai. Sem rota, a unidade vive da terra:
come plantações e caça da região (gente e bichos sofrem; liga com `caca.md`). Proposta: aguenta **30 dias** sem rota (10–90);
depois perde 3% de força e moral por semana; doença e deserção sobem.

### 4.8 Batalha: cada golpe e cada tiro (decidido: a morte vem da arma; um acerto mata)

#### 4.8.0 A escala de tempo da batalha (regra; pedida pelo usuário e pelo item 1, alta, do 2º parecer)

**O problema.** A 2ª versão dava ataques "por minuto de jogo", mas o mundo anda em passos de 1 mês (`src/core/time.ts`) e, controlando
um ser, a 1 dia por segundo. Uma batalha de minutos caberia inteira dentro de um passo, e de longe seriam centenas de milhões de sorteios
por mês. Faltava dizer **quanto tempo a batalha dura no mundo, na tela e na conta**.

**Três relógios, uma regra só** (os números são [proposta], a estrutura também; o usuário pode trocar). **Refeita com o tempo novo
(2027-01-01):** só 1×, 2× e 4×; a velocidade acelera tudo junto; o ritmo vem da distância (`docs/fatia-especificacao.md`, bloco 0.3):

| Relógio | Passo | Quem anda nele |
|---|---|---|
| **Do mundo** | 1 mês (como hoje) | nível 1 das pessoas (come, envelhece, casa, morre: o protótipo das 200 mil roda 1/12 delas por passo), tensão e decisão dos países, marcha das unidades, suprimento, frente, cerco |
| **De perto** | aldeia na tela: 1, 2 ou 4 dias/s ([proposta]); **bem perto** (zoom `s ≥ 2`, interior, controlar): 1 dia em 2 min, 1 min ou 30 s (decidido, 2027-01-01) | nível 2 (rotina de quem está na tela; o protótipo usa 10 passos por segundo), caça de bicho, animação |
| **Da batalha** | **1 segundo de batalha** por passo de combate (como no protótipo, `src/sim/t200k/battle.ts` do branch `teste-200mil`, que vem para `src/sim/battle.ts` no bloco 0.4); na tela, 1, 2 ou 4 passos por segundo ([proposta]) | só os soldados que estão **em batalha**: cada um escolhe alvo, anda, ataca, acerta ou erra, foge |

1. **Quando começa uma batalha.** Duas unidades inimigas em contato (a frente, 4.6, põe as duas na mesma célula ou vizinhas) abrem uma
   **batalha**: a lista dos soldados, as armas, o terreno, a doutrina, a moral e uma **semente própria** (semente do mundo + número da
   batalha) ficam **guardados naquele instante**. Daí em diante a batalha só depende disso. Reforço entra só em **onda marcada**
   (proposta: no passo de combate 300, 600…), nunca no meio de um passo.
2. **Duração no mundo.** A batalha acontece **dentro do mês** em que começou. O resultado (mortos, quem ficou com o campo, quem fugiu
   para onde) é aplicado no **passo de mês seguinte**, sempre o mesmo, de perto ou de longe. Batalha que passar de um dia de batalha
   (86.400 passos; proposta de teto) vira **cerco ou frente parada** (4.6 e 4.9) e continua no passo do mundo.
3. **De perto em 1×** (o jogador olhando a batalha): **1 passo de combate por segundo de tela**. Enquanto a batalha está na tela, **o
   relógio do mundo inteiro anda no ritmo da batalha** (1 segundo de mundo por segundo de tela; a data praticamente para). Quando a batalha
   acaba ou sai da tela, o mundo volta ao ritmo da distância (aldeia ou bem perto). [proposta] A meta de 2 a 5 minutos de tela é **de calibragem**: as chances de
   acerto (4.8.1) são escolhidas para uma batalha típica da fatia durar de 120 a 300 passos de combate. O protótipo, com 500 contra 500 na
   Idade Média, durou **161 passos** (2 min 41 s de tela em 1×) (`docs/testes/200mil-resultado.md`, 3.7). Em 2×, 2 passos por segundo
   (~1 min 20 s); em 4×, 4 (~40 s). A meta de 2–5 min é medida em 1× (120–300 passos); em 2× dá 1–2,5 min e em 4×, 30–75 s.
4. **De longe** (zoom `s < 0,3`, onde o globo fica limpo e não se desenha soldado; [proposta]): a mesma batalha roda **inteira no ajudante "vida e sociedade"**, em fatias de até 4 ms, sem
   desenho. Medido na rodada oficial: 123 a 143 ms de ajudante no total para 1.000 soldados; pior fatia 5 ms (limite 8)
   (`docs/testes/200mil-oficial/resumo.md`, 3.6). O passo de mês que recebe o resultado **espera** a batalha acabar (o relógio já tem esse
   "pode andar?", `canStep`), como a recomposição das placas; em 1× longe um mês dura 83 ms de tela (42 em 2×, 21 em 4×), então uma batalha grande pode segurar
   a data por ~0,1 s. **Risco registrado** (travada da data, critério 3.3): o testador mede com várias batalhas ao mesmo tempo.
5. ~~**Em 5× ou mais**: vale a velocidade escolhida, também de perto; a batalha é calculada como de longe.~~ **Saiu com o tempo novo
   (2027-01-01):** não há mais 5×. Na tela (`s ≥ 0,3`) a batalha é sempre desenhada e segura o mundo a 1, 2 ou 4 s/s; o que se quer de "nada
   some sem deixar marca" continua: corpos, sangue e restos ficam.
6. **O resto do mundo enquanto se olha:** anda no mesmo relógio (regra 3). Um país do outro lado do globo não "corre na frente" enquanto
   o jogador assiste: é um relógio só, o que mantém o determinismo (regra 4 do `CLAUDE.md`).
7. **Chegar no meio.** Se a câmera chega a uma batalha que está sendo calculada de longe, a conta de longe para no passo em que está e
   passa para a tela **no mesmo passo** (o protótipo já prova que a batalha inteira e em fatias dá igual). Em 1× longe a batalha quase
   sempre já acabou quando o jogador chega: ele vê os corpos e os restos. ("Ver de novo", que repete a batalha pela semente guardada, é
   ideia para depois: G21.)
8. **O mesmo resultado perto e longe.** A batalha de perto, a de longe em 1× e a de longe no Máx deram **o mesmo vencedor e os mesmos
   vivos** (`1:241:330:161`, 3 rodadas; `docs/testes/200mil-resultado.md`). Para isso continuar valendo: (a) a batalha só lê o que foi
   guardado no passo 1; (b) **o desenho nunca usa o sorteio da simulação** — direção do corpo caído, mancha de sangue e quadro inicial da
   animação saem de uma conta fixa sobre o número do soldado, não do gerador da batalha; (c) o resultado entra no mundo sempre no mesmo
   passo de mês. **Exceção:** o soldado **controlado pelo jogador** age pelo toque; a batalha dele só existe de perto, e o resultado é o
   que aconteceu.
9. **Controlar ser** (era "1 dia por segundo"; com a Q1 e o tempo novo, bem perto: 1 dia em 2 min, 1 min ou 30 s): dentro de um soldado, a
   batalha dele roda no relógio da batalha (1, 2 ou 4 s/s), pela regra 3.

**O que a regra troca:** o "1 mês por segundo" de perto do código (`MAQUETE_PACE`, opção 5 de 2026-11-09) — já substituído pela decisão
do usuário; a G8 (passo da guerra fora da tela) e a G10 (como calcular cada soldado) ganham resposta proposta a partir da medição (seção 11).

#### 4.8.1 Chance de acertar (proposta; amarrada ao tempo dos sprites)
- **Cada soldado** escolhe alvo, se move, se cobre e ataca pela doutrina. **Cada ataque** tem uma chance de acertar; **acertou,
  matou** (decidido). Não há ferido por arma: todo acerto mata, de faca a bomba (fiel à decisão e simples). Quem viu fica com
  trauma (sentimento). Médicos (classe do item 8) cuidam de doença de campanha.
- **O ciclo de ataque não pode ser mais curto que a animação aprovada** (parado ~450 ms + golpe ~250 ms = **0,7 s**). Por isso o golpe
  corpo a corpo agora é **frequente e com chance baixa** (a maior parte dos golpes pega no escudo, é aparada ou erra), e não "2 por minuto
  com 25%" como na 2ª versão. A **letalidade por minuto** fica perto da do protótipo (~0,5 morte por minuto por soldado em contato), para
  a batalha continuar durando o que o teste mediu. **Tem que ser medido de novo** (o protótipo usava os números da 2ª versão).

| Arma (era) | Alcance | Ciclo de ataque (s de batalha) | Chance base por ataque, curto / longo | Mortes por minuto de um soldado (curto) |
|---|---|---|---|---|
| Lança (lanceiro; PH–Mo) | 2,5 m | 2 s (0,45 preparação + 0,25 golpe + 1,3 guarda) | 2% | 0,6 |
| Espada, faca, clava (PH–Mo) | 1,5 m | 1,5 s | 1,3% | 0,5 |
| Arco, funda (PH–Me) | médio (~120 m no protótipo) | 10 s | 10% / 3% | 0,6 |
| Besta (Me) | médio (~90 m) | 20 s | 15% / 5% | 0,45 |
| Mosquete (Mo) | médio | 20 s | 6% / 2% | 0,18 |
| Fuzil (Co) | longo | 10 s | 0,5% / 0,15% | 0,03 |
| Metralhadora (Co) | longo | rajada a cada 2 s | 1% por alvo na faixa da rajada | — |
| Explosão (granada, canhão, bomba, drone) | área | — | mata todos no raio central; 50% no anel de fora | — |

  **Multiplicadores:** escudo do alvo, de frente ×0,6 (lanceiro e espadachim têm escudo); alvo de lado ×1,5, de costas ×2; alvo fugindo
  ×2; **primeiro golpe de uma carga ×3** (ofensiva de choque, 7.7); cobertura (mata, muro, ruína) ×0,5; trincheira ×0,3 (CC usava ×2,2
  na defesa: não aprovado); bunker ou túnel ×0,1; alvo correndo ×0,7 (só contra arma de tiro); atirador treinado ×1,5, recruta ×0,7;
  moral baixa do atirador ×0,6; noite ×0,5; neve/chuva ×0,8; domínio do ar inimigo ×1,2 contra você.
- **Armas de fogo mais baixas** (item 2, média, do 2º parecer): com os números da 2ª versão, 100 contra 100 a fuzil morriam em 3–5 min. O
  crítico lembra que, na história, o acerto por tiro em combate fica muito abaixo de 1%; **não tenho aqui fonte aberta com número**, então
  não uso número histórico. Os valores acima são de jogo: a meta de calibragem (proposta) é **100 contra 100 a fuzil, no aberto, perder
  de 20 a 40% em 10 minutos de batalha; em trincheira, horas**.
  Conta: 100 atiradores × 0,03 morte por minuto × 10 min = ~30 mortos do outro lado (30%), no alcance curto e sem cobertura.
- **Fora da tela**, o mesmo cálculo roda sem desenho (decidido em 2026-11-03: cada soldado calculado), pela regra 4.8.0.
- **Domínio do ar** (proposta, item 25 do 1º parecer): na faixa da frente, compara-se a força aérea (aviões × era) dos dois lados; quem
  tem ≥ 1,5× tem "o céu": pode bombardear e reconhecer; o outro só voa com escolta. O **antiaéreo derruba avião** (decidido):
  proposta de 10% por avião por passada no alcance, 25% para o míssil antiaéreo do fim da Contemporânea.
- **Terreno** pesa por doutrina (seção 7); rio, ponte e passo concentram a luta.

#### 4.8.2 Na tela: o golpe, o acerto e a morte, com os sprites aprovados do lanceiro
A simulação manda; a animação segue. Números de tempo são os [proposta] do usuário.

1. **Andar:** passo A, parado, passo B, parado. [proposta] ~150 ms por quadro na marcha; o tempo do quadro **acompanha a velocidade**
   (na carga, mais curto; proposta de 90 a 200 ms, para o pé não escorregar no chão). No quadro parado o corpo sobe 1 px no desenho.
2. **Atacar:** a simulação **marca** o ataque num passo de combate e o **resolve** no passo seguinte. A tela começa a animação 0,45 s
   antes do passo de resolução (quadro parado de preparação, ~450 ms) e mostra o **golpe** (~250 ms) **no instante do sorteio**: o dano
   sai no quadro do golpe, como decidido. Com passo de 1 s, a animação de 0,7 s sempre cabe. De longe, nada muda na conta: só não há desenho.
3. **Errou:** o golpe termina e o soldado volta ao parado (a guarda). Sem quadro novo; o alvo não reage (escudo, aparar e erro são a
   mesma coisa na tela, proposta).
4. **Acertou = morreu:** no mesmo instante do golpe, o alvo passa para **golpeado** ([proposta] ~220 ms) e depois para **morto**. Não há
   "ferido": o golpeado é só a queda. As **partes soltas** do morto (capacete, escudo, lança quebrada) são de propósito: a regra do corpo
   numa peça só vale para o corpo, não para elas (decidido).
5. **Direção do corpo caído:** [proposta] sorteada — por conta fixa sobre o número do soldado, **não** pelo gerador da batalha (4.8.0,
   regra 8). Proposta: entre as 8 direções, com peso maior para "caiu para trás" (a direção oposta ao golpe); o usuário pode preferir
   sorteio puro.
6. **Quanto tempo o corpo fica:** [proposta] o corpo fica enquanto a batalha durar e mais **30 dias de mundo**: na aldeia na tela, 30 s em 1×
   (15 s em 2×, 7,5 s em 4×); bem perto, 60 min em 1× (30 em 2×, 15 em 4×) (tempo novo, 2027-01-01; o texto antigo "30 s em 1× de perto"
   só valia na aldeia). Depois desbota em 2 s de tela em 1× e dá lugar aos restos (seção 8: cemitério, cova; G16). (O "em 5× ou mais, tempo de
   tela" saiu com o 5×.) Todos os corpos na tela aparecem (regra 16: não esconder; desenhar 1.000 custou 0,07 ms, critério 3.5).
7. **Sangue:** [proposta] mancha pequena e escura no chão, **feita pelo jogo** (nunca dentro do sprite), no instante do golpe que mata;
   some com o tempo (proposta: junto com o corpo) e **pode ser desligada** nas configurações. É só desenho: não entra na simulação e
   também não usa o sorteio da batalha.
8. **O que ainda falta de sprite para a batalha da fatia** (seção 12): andar, ataque, golpeado e morto do **espadachim**, do **arqueiro**
   e do **comandante** (hoje só parados aprovados); a **flecha** (projétil; D6 diz se é sprite ou ponto do jogo).

#### 4.8.3 Que arma mata o quê (item 5, média, do 2º parecer; proposta)
"Mata" = um acerto mata (pessoa) ou destrói (veículo; a tripulação morre junto, proposta para ficar simples). "—" = não faz efeito.

| Arma | Pessoa a pé | Cavaleiro (e cavalo, G17) | Veículo leve | Tanque | Avião | Helicóptero | Navio | Prédio, muralha |
|---|---|---|---|---|---|---|---|---|
| Lança, espada, faca, clava | mata | mata | — | — | — | — | — | — |
| Arco, funda, besta | mata | mata | — | — | — | — | — | — |
| Mosquete, fuzil, metralhadora | mata | mata | chance ×0,3 | — | — | chance ×0,1, voo baixo | — | — |
| Canhão, artilharia, bomba | área | área | área | só no raio central | — | — | acerto direto | danifica (cerco, ruína) |
| Lança-rojão, míssil anticarro | mata (área pequena) | mata | mata | mata | — | chance ×0,3 | — | danifica |
| Antiaéreo (canhão, míssil) | mata | mata | mata | — | 10% / 25% por passada | 10% / 25% | — | — |
| Drone (bolinha preta) | área pequena | área pequena | mata | mata (AT em diante) | — | — | — | — |
| Bomba nuclear | tudo no raio (4.12) | | | | | | | |

### 4.9 Cerco
- **Pré-moderno:** muralha e paliçada. Fome (anos), assalto (cada golpe na lógica de 4.8, com o defensor coberto ×0,3), máquinas
  (aríete, catapulta, trabuco: abrem a muralha), mina sob a muralha, traição (espião, suborno). Doença dos dois lados.
- **Moderno:** **bolsão** = unidade ou cidade sem rota de suprimento (4.7). Definha até se render ou romper.

### 4.10 Moral
Pessoal (sentimento, item 8): sobe com vitória, comandante notável, fé, causa, comida; cai com fome, frio, amigo morto, bombardeio,
ver um mítico (perde sanidade: foge, culto ou ataca — decidido). Unidade: abaixo de 30% recua; abaixo de 15% debanda ou se rende
(pela doutrina). Nacional: cai com mortos (÷ população), cidades perdidas, capital tomada, fome em casa, comércio perdido; abaixo
de 25% (CC, não aprovado; G19) aceita paz ou o governo cai (golpe/revolução).

### 4.11 Rendição, ocupação e paz
- **Rendição** de unidade (cercada + sem suprimento + moral baixa), de cidade (cerco esgotado), de país (capital + moral). Onde o
  governo tem **regra de não-rendição** (7.7), a unidade não se rende. Prisioneiros: G12.
- **Ocupação:** a cidade mantém o povo, a língua e a fé. Guarnição proposta: 1 soldado para 30 habitantes (1:20–1:50).
  **Resistência** (proposta; **refeita**, porque a da 2ª versão não fechava: com coesão de 0 a 1 nunca havia revolta e com 0 a 100
  sempre havia — 2º parecer, exemplo 1). Tudo de 0 a 1:
  `r = 0,3 × coesão nacional de origem + 0,2 (religião diferente) + 0,2 (língua diferente) + 0,1 (governo oposto, tabela de 4.1)
  + 0,2 (doutrina de guerrilha no povo) + 0,1 × violência do ocupante + 0,1 (recebe armas de rivais do ocupante) − 0,02 × anos de ocupação`.
  **Chance de revolta por ano** = `20% × máx(0; r − 0,4 × g ÷ g*)`, onde g = soldados da guarnição ÷ habitantes e g* = 1/30 (a guarnição
  proposta). Com a guarnição de 1:30, só há revolta com r > 0,4; com o dobro de soldados (1:15), só com r > 0,8; sem guarnição, com qualquer
  r > 0. **Assimila** (a região passa a contar como do ocupante na coesão) quando r < 0. Conta do exemplo 1 em `guerra-decisao.md` 11.
  Destino da terra: G13.
- **Paz:** sozinha (os dois avaliam todo ano; teto de cansaço 25 anos: CC, não aprovado, G19) ou **oferecida por deus** (decidido: eles
  decidem; proposta: a oferta conta como se a guerra fosse 5 anos mais longa). Tratado: fronteira, reparação, desarmamento,
  prisioneiros, independência de região; trégua (40 anos: CC, não aprovado; se bloqueia o toque de deus: G5).
- **Depois:** soldados voltam à classe deles com trauma (debuff por anos); heróis e generais viram notáveis e símbolos (item 8).

### 4.12 Bomba atômica (decidido: rara, desespero, inverno nuclear; usada pelos humanos sem deus)
- **Ter:** era Contemporânea (fase atômica) + urânio + pesquisa.
- **Usar:** só em desespero (guerra que ameaça acabar com o país: capital cercada ou perdida, moral nacional < 10%) e líder que
  permite. **Um mecanismo só** (item 3 do 2º parecer: "3% por ano" e "degrau de maior valor" eram dois): em desespero, a cada ano há
  **3% de chance** (1–5%, proposta) de o degrau 7 **entrar na lista** do país naquele ano; entrando, ele ainda precisa ter o **maior valor**
  na conta da escada (`guerra-decisao.md` 5), onde a aversão à destruição e o medo do troco pesam muito. O outro lado, se tem a bomba,
  pode responder pela mesma regra (escalada). A dissuasão como regra ("dois atômicos não guerreiam") foi **derrubada** pela decisão de
  2026-12-31; a bomba do outro só entra no medo do troco (×5). Isso responde à P10 de `contradicoes.md` na parte da guerra.
- **Efeito local:** cidade destruída, cratera grande, fogo, **zona contaminada** que ninguém ocupa por décadas, doença por anos.
- **Inverno nuclear em degraus, pelas fontes** (item 1 do crítico):

| Bombas usadas no mundo | O que os estudos dizem | Proposta de jogo |
|---|---|---|
| 1 a ~10 | (sem estudo aberto) | só efeito local; clima quase igual |
| ~100 pequenas (15 kt) — guerra regional | fumaça na estratosfera por até 10 anos; vários graus de frio em partes da América do Norte e Eurásia [F36a]; **−1,25 °C** de média global que persiste por anos [F36e]; resfriamento por **mais de 25 anos** [F36c, só trecho de busca] | −1 a −1,5 °C por 10 anos, com cauda leve até 25 |
| ~250 maiores (arsenais previstos para 2025 numa guerra regional) | **−2 a −5 °C** global, por cerca de uma década [F36d, só trecho de busca] | −2 a −5 °C por 10 anos |
| milhares (guerra total) | média global **mais de 8 °C** mais fria; abaixo de zero no verão em boa parte do hemisfério norte; estação de plantio −90% em algumas áreas; 0,5 a 1 °C abaixo do normal até 15 anos depois [F36b] | −8 °C ou mais, recuperação ao longo de ~15 anos |

  Fome no mundo e eras que caem (a "lembrança", item 8). Teto para não apagar a humanidade: G14.
- A bomba **do painel** (menu Destruição) é de deus e só usa o mesmo efeito físico.

### 4.13 Guerra civil
Nasce de golpe descoberto que vira repressão (decidido), revolução não esmagada (decidido), coesão baixa (país se parte), classes em
choque, região de outra fé ou língua, megacorporação contra governo. **Cada soldado escolhe um lado** pela classe, ideologia, fé,
região e lealdade. Governo mantém a doutrina oficial; rebeldes costumam usar guerra popular (7.15). Rivais de fora mandam armas e
dinheiro (decidido 7, proposta). Fim: vitória, **partição** (país novo) ou acordo. Se a regra dos 25% vale aqui: G20.

---

## 5. Pessoas simuladas uma a uma (decidido: teto de 200 mil, 3 níveis)

Cada soldado é uma pessoa com unidade, posto, treino, experiência, moral, lealdade e **arma**.

| Nível (decidido) | Quem | O que a guerra faz nele |
|---|---|---|
| 1 — todos, uma vez por ano | toda a população | recrutamento e baixa, envelhecimento, doença de campanha, treino, deserção, volta para casa com trauma, luto das famílias |
| 2 — quem está na tela | soldados que o jogador olha | cada um anda, se cobre, mira, ataca com a chance de 4.8, cai, foge |
| 3 — notáveis | generais, heróis, espiões, o soldado que o jogador controla | história guardada, Crônica, estátuas |

**O passo da guerra fora da tela** (cada soldado calculado, decidido em 2026-11-03) não cabe só no "uma vez por ano" do nível 1. O
crítico apontou (item 10) que um passo extra para as unidades transforma 3 níveis em 4. Isso é **Escolha G11**.

- **Controlar ser** (decidido): dentro de um soldado, o tempo cai para 1 dia por segundo e o jogador luta; no líder, declara guerra. (Com a Q1 e o tempo novo de 2027-01-01: controlando é **bem perto**, 1 dia em 2 min, 1 min ou 30 s; na batalha, o relógio dela, 4.8.0.)
- **Dar dom "comandante"** (decidido que o dom existe): o general ganha bônus; **criar ou reformar doutrina** é proposta.
- **Ordem de grandeza** (proposta): mundo cheio = 200 mil; metade dos países em guerra mobilizando 10% → ~10 mil soldados em
  ~100–200 unidades; numa batalha grande na tela, algumas centenas. **Todos os que estão na tela aparecem** (regra 16, item 28 do
  crítico): para caber no notebook, desenho em lote, menos quadros de animação para quem está longe da câmera, sombra única — nunca
  esconder gente. O programador mede (etapa E).

## 6. Globo limpo, zoom e o que se reconhece de longe

| Distância (proposta) | O que se vê sem seletor | Com "exércitos e frentes" |
|---|---|---|
| **Globo inteiro** | nada da guerra (decidido); no máximo fumaça grande de cidade queimando, se G15 permitir | linha da frente suave, setas, marcador de unidade (número: G15) |
| **Região** (um país na tela) | só marcas físicas: crateras, trincheiras, campos queimados, bocas de túnel, colunas de poeira de quem marcha, fumaça. É **aqui** que se reconhece a doutrina pelo rastro: túneis e montinhos (subterrânea), chão preto em faixa (terra arrasada), duas colunas em pinça (movimento), trilha de esquis (esqui) | + rotas de suprimento tracejadas, bolsões destacados, túneis conhecidos |
| **Perto** | cada soldado, cada tiro, cada explosão | + nome da unidade ao tocar |

"Guerras e alianças" (decidido): toco numa nação → inimigos em vermelho, aliados em azul, resto apagado.

---

## 7. Doutrinas

### 7.0 Como nasce (os povos são inventados e nascem em qualquer lugar)
O **nome real é só a inspiração** (decidido em 2026-11-03: "só a ideia; nomes e regras nossos"; se o nome real aparece no jogo: **ver
P1**). O jogo guarda a **família** da doutrina. Pontos de cada família (proposta com pesos), refeitos a cada geração (~25 anos), na
troca de era, numa derrota feia ou com comandante notável:

`pontos = 0,40 × terreno + 0,25 × cultura + 0,15 × (era e economia) + 0,10 × memória de guerra + 0,10 × vizinhos`

- **Terreno:** fração do território no bioma da doutrina (selva, estepe, taiga com neve, montanha, deserto, savana, costa, planície).
- **Cultura:** militarismo, nacionalismo, coletivismo, regras do governo (ex.: código de não-rendição), religião, classe que manda.
- **Era e economia:** a doutrina só existe a partir da era da tabela 7.0.1; rica e industrial favorece fogo combinado e batalha
  profunda; pobre e rural favorece guerra popular e guerrilha.
- **Memória:** o que funcionou nas últimas guerras. **Vizinhos:** quem venceu este país é imitado.
- **Inércia:** troca só se a nova tem ≥ 20% mais pontos. Principal + secundária (a de 2º lugar).
- **Doutrina como poder de deus** (o menu tem "doutrina"; se é de guerra ou religiosa: **ver P1b**; como entra: G7).

### 7.0.1 Em que era cada doutrina existe, e o que se vê nas eras antigas (item 19 do crítico)
Nas eras antigas todos usam lança e arco; o que separa as doutrinas é **o comportamento**, que se vê de perto.

| Doutrina | Existe desde | Como se vê antes da pólvora |
|---|---|---|
| Subterrânea | PH (fosso-armadilha) | fossos com estacas na trilha, galerias sob muralha (Me) |
| Selva | PH | bando em fila na mata, canoas de guerra |
| Fogo combinado | **Mo** | — (antes não existe) |
| Batalha profunda | **Co** | — |
| Movimento e cerco | **Mo** (cavalaria de choque que rompe e persegue) | — |
| Terra arrasada | An | aldeias queimadas atrás de quem recua |
| Ofensiva de choque | PH (carga em massa) | carga gritando com bandeiras; **sem** a proibição de render-se (7.7) |
| Estepe | **An** (cavalo montado) | nuvem de cavaleiros que atiram e giram |
| Esqui e corte | PH | esquiadores de madeira na neve |
| Fortaleza de montanha | An | pedras roladas, muralha no passo |
| Guerrilha de montanha | PH | atiradores no cume do desfiladeiro |
| Domínio do mar | An (galé) | galés em linha diante do porto |
| Chifres do búfalo | **Mo** (forma clássica 1818–1879) | antes, só o cerco de caça (proposta: ainda não é doutrina) |
| Razia | PH | grupo pequeno que leva o rebanho e some |
| Guerra popular | **Mo** (precisa de Estado e ideologia) | — |
| Fortaleza de terra (pā) | **Mo** (contra canhão) | paliçada comum (antes) |

### 7.0.2 Eras (as 7 do pedido) e armas comuns
| Era | Armas comuns | O que muda |
|---|---|---|
| Pré-História | pedra, lança, clava, arco, fogo | bandos; incursão, emboscada, saque |
| Antiga | bronze/ferro, escudo, carro de guerra, funda, arco composto | formações fechadas; cercos a muralhas |
| Média | espada, lança longa, besta, cavalaria pesada, catapulta, trabuco | castelos, cercos longos |
| Moderna | arcabuz, mosquete, canhão, baioneta, navio a vela armado | linhas de infantaria, artilharia de campo |
| Contemporânea | fuzil, metralhadora, explosivos, artilharia, tanque, **avião, bombardeio, antiaéreo**, rádio, foguete; no fim, **bomba nuclear**, míssil (decidido 4: descobertos e usados pelos humanos) | trincheira, guerra mecanizada e aérea, guerra fria |
| Alta Tecnologia (ficção próxima) | **drone = bolinha preta que voa e explode ao encostar** (decidido 5); armas guiadas baratas; exoesqueleto; laser de defesa | campo "transparente": esconder-se vale ouro. Base real dos drones baratos: FPV na Ucrânia, o tipo mais comum lá, às vezes abaixo de US$ 500 [F37] |
| Cyberpunk sombrio (ficção; clima de Blade Runner 2049 e Cyberpunk 2077, nada copiado) | implantes, exércitos privados de megacorporação, guerra na rede, vigilância em massa | governo × megacorporação; megacidade vertical e subsolo. (Androides de guerra: só se o poder de deus "androides" deixar — ver G2) |

Diferença de era: proposta ×2 de força por era à frente; as doutrinas que se escondem (subterrânea, selva, guerra popular, guerrilha
de montanha, razia) cortam essa vantagem pela metade.

### 7.0.3 O verbo de cada doutrina (item 18 do crítico: uma regra que só ela tem)
| Doutrina | Verbo | Regra única (proposta) |
|---|---|---|
| Subterrânea | **cavar** | em paz, o povo cava uma rede (+1 boca por ano por aldeia); na guerra, a unidade entra numa boca e sai em qualquer outra da rede; dentro do túnel, explosão de fora acerta ×0,1 |
| Selva | **infiltrar** | anda na mata e no rio sem perder marcha; a unidade inimiga na mata só a vê a 1 célula; ataca suprimento e retaguarda |
| Fogo combinado | **chamar fogo** | antes de cada assalto, bombardeio de preparação que mata pela regra de explosão: na Moderna só artilharia; na Contemporânea, artilharia e ar, e não ataca se o inimigo tem o céu (4.8.1) |
| Batalha profunda | **escalonar** | ataca em duas ondas; quando a 1ª abre brecha (4.6), a 2ª passa sem parar e vai até 3× a marcha atrás da frente |
| Movimento e cerco | **cercar** | duas colunas rápidas fecham um bolsão em até 2 passos; contra unidade sem suprimento, chance de acerto ×1,3; **cansa**: −2% de força por mês de guerra depois de 12 meses |
| Terra arrasada | **queimar** | ao recuar, a célula deixada fica sem comida e abrigo por 1 ano; o inimigo ali não forrageia |
| Ofensiva de choque | **carregar** | uma carga por batalha ignora a moral baixa; com regra de não-rendição do governo (7.7), a unidade não se rende |
| Estepe | **girar** | fuga fingida: a unidade recua 1 passo de propósito; o inimigo que persegue perde a cobertura (×1,0) e leva o contra-ataque com chance ×1,4 |
| Esqui e corte | **picar** | no inverno, unidade inimiga parada em estrada é cortada em 2 a 4 bolsões (cada um sem suprimento) |
| Fortaleza de montanha | **fechar o passo** | explode ponte ou passo: a célula vira intransponível por 1 ano; conta +30% na força da regra dos 25% (dissuade) |
| Guerrilha de montanha | **emboscar o comboio** | ataca a rota de suprimento, não a unidade; cada emboscada corta a rota por 1 mês |
| Domínio do mar | **bloquear** | frota diante do porto zera o comércio por mar do país; desembarque em qualquer costa |
| Chifres do búfalo | **abraçar** | três blocos: peito prende, chifres fecham o cerco **no campo, na mesma batalha** (cercado não recua); o lombo fecha a brecha |
| Razia | **levar** | ataca, leva rebanho, comida e água e volta; **não toma terra**; poucas mortes (proposta, 7.14) |
| Guerra popular | **mudar de fase** | fase pela força relativa: 1) foge; 2) emboscadas a partir das aldeias, que escondem a unidade do inimigo; 3) exército regular |
| Fortaleza de terra (pā) | **absorver e sair** | abrigos anulam a artilharia (×0,1); quando o assalto vem, a guarnição sai pelos fundos e reaparece adiante |

### 7.0.4 Quem é presa de quem (proposta; multiplicador ×1,25 de força para o caçador no terreno dele)
| Doutrina | Caça (é forte contra) | É presa de |
|---|---|---|
| Subterrânea | fogo combinado, batalha profunda, movimento | inundação/gás (ação, não doutrina), guerra popular rival que conhece a rede |
| Selva | fogo combinado, movimento | terra arrasada (queima a mata), fortaleza |
| Fogo combinado | batalha profunda, chifres, ofensiva de choque | subterrânea, selva, guerrilha de montanha, guerra popular, **combate em cidade** |
| Batalha profunda | fortaleza de terra, trincheira | movimento, esqui, subterrânea |
| Movimento e cerco | batalha profunda, chifres, ofensiva de choque | terra arrasada, esqui, selva |
| Terra arrasada | movimento, fogo combinado, estepe | domínio do mar (não precisa de terra), razia |
| Ofensiva de choque | razia, guerra popular fase 1 | fogo combinado, movimento, fortaleza |
| Estepe | ofensiva de choque, chifres, razia | fortaleza de montanha, selva, fogo combinado |
| Esqui e corte | batalha profunda, movimento | domínio do mar, fortaleza |
| Fortaleza de montanha | estepe, ofensiva de choque | bloqueio (fome), guerrilha de montanha |
| Guerrilha de montanha | fogo combinado, batalha profunda | estepe local, guerra popular |
| Domínio do mar | ilhas e costeiros de qualquer doutrina | interior (não alcança) |
| Chifres do búfalo | razia, estepe parada, ofensiva | fogo combinado, fortaleza de terra |
| Razia | fortaleza de montanha (contorna), terra arrasada | estepe, chifres |
| Guerra popular | ocupante de qualquer doutrina | movimento (na fase 3), fogo combinado (na fase 1–2 no aberto) |
| Fortaleza de terra | batalha profunda, artilharia | cerco longo, contorno |

### 7.0.6 As 7 primeiras, e como as eras antigas lutam com elas (decidido: 16 ficam, 7 funcionando primeiro)
**Decidido:** as 16 doutrinas ficam no projeto; 7 funcionam de verdade primeiro, as outras 9 depois. **[proposta] As 7 do núcleo:**
subterrânea, selva, fogo combinado, batalha profunda, movimento e cerco, terra arrasada, ofensiva de choque. As outras 9 (estepe,
esqui, fortaleza de montanha, guerrilha de montanha, domínio do mar, chifres do búfalo, razia, guerra popular, pā) ficam escritas e
com fonte, **sem regra ligada**: um povo cujos pontos (7.0) dariam uma delas usa a **mais parecida do núcleo** até ela entrar
(proposta: estepe → movimento e cerco da Moderna em diante, ofensiva de choque antes; esqui → selva; fortaleza e guerrilha de montanha →
subterrânea; razia → ofensiva de choque; guerra popular → subterrânea; chifres → movimento e cerco; pā → subterrânea; mar → nenhuma).

**Aviso pedido pelo usuário: com só essas 7, antes da pólvora fica quase igual.** Pela tabela 7.0.1, antes da Moderna existem só **4 das
7**: subterrânea, selva, terra arrasada (An em diante) e ofensiva de choque. Fogo combinado, movimento e cerco (Mo) e batalha profunda
(Co) não existem. E as 4 que sobram dependem de terreno raro: a subterrânea pede solo que se cava, a selva pede mata tropical com rio, a
terra arrasada pede território enorme. Num mundo comum, **a maioria dos povos da Pré-História à Idade Média cairia na ofensiva de choque**,
e as batalhas pareceriam iguais. Como cada uma se vê antes da pólvora:

| Doutrina | Pré-História | Antiga | Média |
|---|---|---|---|
| Subterrânea (**cavar**) | fosso com estacas na trilha; emboscada e fuga para o buraco | idem, com lança e funda | galeria sob a muralha no cerco; besta |
| Selva (**infiltrar**) | bando em fila na mata, canoa; arco e zarabatana | idem, com facão | idem, com besta |
| Terra arrasada (**queimar**) | — | aldeias e campos queimados atrás de quem recua | idem, com cavalaria leve que persegue |
| Ofensiva de choque (**carregar**) | carga em massa gritando | carga em formação fechada com escudo | carga de lanceiros e espadachins com bandeira (a da fatia, 7.7) |

**Troca proposta** (o usuário escolhe; pergunta G3b, seção 11): (a) manter o núcleo como está, aceitando que antes da pólvora quase todos
carregam · (b) **trocar a batalha profunda pela estepe** (**girar**, existe desde a Antiga): a Idade Média ganha a cavalaria que atira e
gira, e a batalha profunda entra depois, com as outras 9 **(sugestão)** · (c) trocar a batalha profunda pela estepe e o movimento e cerco
pela fortaleza de montanha (An): 6 de 7 antes da pólvora, mas a Contemporânea fica só com o fogo combinado · (d) manter o núcleo e dar às
3 que faltam uma "forma antiga" de jogo (ex.: fogo combinado = chuva de flechas antes do choque) — **regra inventada, sem base real
citada aqui**; o crítico teria de aprovar · (e) trocar a batalha profunda pela razia (PH em diante; **levar**): barata e bem diferente,
mas só no deserto. Custo: (b) pede a base do **cavalo** (já na lista P1) e o cavaleiro arqueiro; (c) pede também fortes e pedras roladas;
(d) não pede sprite novo, mas mistura regra sem fonte; (e) pede **camelo**.

### 7.0.5 Ficha de cada doutrina
**Base real** (fonte) · **terreno** · **na tela** · **formação e soldado** · **armas por era** (PH, An, Me, Mo, Co, AT, CS; "—" = a doutrina não
existe nessa era) · **forte / fraca** · **fora de casa** · **sprites** (variação do humano/mulher base aprovados ou base nova: seção 12).

---

### 7.1 Subterrânea — verbo **cavar** · inspiração vietnamita · núcleo
- **Base real:** rede de túneis de Cu Chi, no "Triângulo de Ferro", a ~40 km de Saigon [F1, só trecho de busca]; base de operações
  dos guerrilheiros para a Ofensiva do Tet (1968), com alçapões, sistemas de ar, armadilhas (explosivos, fossos com estacas);
  "ratos de túnel" entravam sozinhos; B-52 bombardearam a área em saturação a partir de 1969; hoje é parque-memorial [F1b];
  hospitais subterrâneos [F3]. O tamanho da rede varia muito entre fontes (~120 a ~400 km): não usar número.
- **Não é só túnel** (item 17 do crítico): a doutrina secundária mais comum é a **guerra popular** (7.15), cuja 3ª fase vira exército
  regular [F30] — o povo que cava também sabe, no fim, sair e atacar de frente.
- **Terreno:** selva, arrozal, colina baixa com solo firme que se cava (não areia, pedra dura, pântano nem gelo).
- **Na tela:** quase não se veem soldados. Bocas de túnel e alçapões com folhas, montinhos de terra, fossos-armadilha, bunkers baixos.
  Soldados saem de um buraco, atiram e somem.
- **Formação e soldado:** grupos de 3 a 10, espalhados; armam armadilhas; nunca seguram posição aberta.
- **Armas:** PH fosso com estacas, lança, arco · An lança, arco, funda · Me besta, galeria sob muralha · Mo mosquete, mina de pólvora ·
  Co fuzil de assalto, mina, granada, lança-rojão, hospital subterrâneo · AT túnel com respiro escondido do drone; drone lançado do
  buraco · CS túneis sob a megacidade.
- **Forte / fraca:** 7.0.4. **Fora de casa:** perde a rede (precisa de anos); vira guerrilha comum.
- **Sprites:** variação: soldado de túnel por era (7), cavador. Base nova: boca de túnel, alçapão, fosso-armadilha, bunker de terra, montinho.

### 7.2 Selva — verbo **infiltrar** · inspiração brasileira · núcleo
- **Base real:** o Centro de Instrução de Guerra na Selva (CIGS), criado pelo Decreto nº 53.649, de 2 de março de 1964, em Manaus;
  mais de 7 mil "guerreiros de selva" especializados [F4, só trecho de busca]; faz experimentação doutrinária do **grupo de combate
  de selva** (patrulha de emboscada, ataque e defesa de posição, deslocamento em combate) [F5, só trecho de busca]. "Pequenas
  frações" como regra é proposta de jogo a partir disso.
- **Diferença da subterrânea:** a selva **se move** e ataca longe (infiltra pelo rio); a subterrânea **fica** e defende escondida.
- **Terreno:** floresta tropical densa com rios. **Na tela:** fila indiana na trilha, botes e lanchas, acampamento sob a copa;
  soldados que só se veem quando atiram.
- **Armas:** PH arco, zarabatana, lança · An arco, lança, facão, canoa · Me arco, besta, facão, canoa de guerra · Mo espingarda,
  facão, canoa armada · Co fuzil, metralhadora leve, lancha, helicóptero, rádio · AT drones pequenos entre as árvores · CS
  mercenários de selva de corporações.
- **Fraca:** campo aberto, deserto, frio; mata queimada ou desmatada tira o bônus (liga com "desmatar" e o fogo).
- **Fora de casa:** perde o bônus; a disciplina de pequena fração ajuda em montanha arborizada.
- **Sprites:** variação: soldado de selva por era (7), batedor com facão, barqueiro. Base nova: canoa de guerra, bote, lancha.

### 7.3 Poder de fogo combinado — verbo **chamar fogo** · inspiração americana · núcleo
- **Base real (pesquisa pedida):** a "AirLand Battle" do manual FM 100-5 de 1982 (revisto em 1986): atacar em toda a profundidade, com
  aviação e fogos de longo alcance desgastando o segundo escalão inimigo enquanto o exército luta na frente [F6, só trecho de
  busca; F7, página aberta]. Antes, a tese de Russell Weigley (*The American Way of War*, 1973): desde a Guerra Civil, os EUA
  preferiram a estratégia de **aniquilação**, com massa, concentração e poder de fogo; a tese é discutida [F8, só trecho de busca].
- **Terreno:** qualquer, prefere o aberto; precisa de economia rica, indústria e logística; expedicionária.
- **Na tela:** poucos soldados, muitos veículos; clarões de artilharia **antes** do avanço; aviões e helicópteros; bases com pista.
- **Formação e soldado:** equipe de fogo com veículo; chama fogo; golpeia retaguarda. **Não ataca sem preparação de fogo** (corrigido, item 6
  do 2º parecer: na Moderna não há aviões, e a regra antiga "não ataca sem o céu" travava a doutrina): na **Moderna**, a preparação é só de
  artilharia; da **Contemporânea** em diante, com aviões no mundo, também precisa que o **inimigo não tenha o céu** (4.8.1).
- **Armas:** PH/An/Me — · Mo artilharia de campo, ferrovia, navio a vapor · Co tanque, artilharia, avião, helicóptero, antiaéreo,
  míssil guiado · AT drones (bolinhas pretas) em enxame, armas guiadas baratas · CS satélites e exércitos privados (as armas do
  painel continuam de deus).
- **Forte:** exércitos convencionais no aberto; bolsões. **Fraca:** tudo que se esconde; **combate em cidade** (o fogo destrói a
  cidade e o inimigo usa as ruínas como cobertura ×0,5 — regra de jogo, item 5 do crítico); guerra longa (o custo e as perdas
  derrubam a moral em casa — proposta); suprimento cortado.
- **Fora de casa:** é o normal; o custo cresce com a distância.
- **Sprites:** variação: soldado (Mo, Co, AT, CS), observador de fogo, artilheiro, piloto, motorista. Base nova: tanque, blindado de
  transporte, helicóptero, avião de ataque, caminhão, peça de artilharia, antiaéreo, base (tenda, pista).

### 7.4 Batalha profunda — verbo **escalonar** · inspiração soviética · núcleo
- **Base real:** teoria dos anos 1920–1930 (Triandafillov e Tukhachevsky); manual provisório de 1933 (primeira menção oficial à
  "batalha profunda") e regulamento de campo de 1936; um 1º escalão rompe a defesa e um 2º escalão de reservas explora a brecha; o
  descuido com a defesa causou problemas enormes em 1941 [F9, página aberta]. Livro de Triandafillov [F10, livro].
- **Terreno:** planície grande, indústria pesada, muita gente. **Na tela:** duas ondas; artilharia em fila longa; tanques em cunha;
  a 2ª onda passa pela brecha sem parar.
- **Armas:** PH/An/Me/Mo — (a doutrina pede motor e rádio) · Co artilharia em massa, foguetes em lote, tanques · AT ondas de drones e
  artilharia guiada · CS ondas de drones terrestres baratos (não androides: ver G2).
- **Fraca:** selva, montanha, neve funda, falta de petróleo; perde muita gente. **Fora de casa:** boa em planície; suprimento enorme.
- **Sprites:** variação: soldado de escalão (Co, AT, CS), artilheiro. Base nova: peça de artilharia, lançador de foguetes, tanque pesado.

### 7.5 Movimento e cerco — verbo **cercar** · inspiração alemã · núcleo
- **Base real:** a "guerra de movimento" (*Bewegungskrieg*) de Robert Citino (*The German Way of War*, 2005): manobra no nível
  operacional, **guerra curta** que termina numa batalha de aniquilação, nascida de um Estado cercado de vizinhos fortes [F11, só
  trecho de busca]. Que Citino veja 1914–18 como exceção: não confirmado (trecho incompleto). O bolsão como objetivo é regra de jogo.
- **Terreno:** planície com estradas; país no meio de vizinhos. **Na tela:** colunas rápidas, poeira em duas linhas que se fecham.
- **Armas:** PH/An/Me — · Mo cavalaria de choque, infantaria em marcha forçada, artilharia leve · Co tanques, infantaria motorizada,
  aviões de mergulho, rádio · AT blindados leves com drones · CS unidades rápidas com implantes.
- **Fraca:** guerra longa (o verbo cansa), suprimento curto, montanha, selva, neve, terra arrasada.
- **Sprites:** variação: soldado (Mo, Co, AT, CS), cavaleiro de choque (Mo), motociclista. Base nova: cavalo, tanque médio, moto,
  avião de mergulho.

### 7.6 Terra arrasada — verbo **queimar** · inspiração russa de 1812 · núcleo
- **Base real (corrigida, item 3 do crítico):** o recuo começou com **Barclay de Tolly**, que fugiu da batalha decisiva e puxou os
  franceses para dentro da Rússia, contando com o suprimento ruim deles; afastado pela corte, foi substituído por Kutuzov, que
  manteve a ordem de recuar [F12d, só trecho de busca]; Kutuzov, comandante-em-chefe desde o fim de agosto, executou a terra
  arrasada e abandonou Moscou [F12, página aberta]; no recuo, a comida que não podia ir junto foi destruída e os depósitos
  queimados; os cavalos franceses sofreram com a falta de forragem [F12b, página aberta]; Moscou ardeu, com causa disputada, mas a
  maioria dos historiadores liga os primeiros incêndios à terra arrasada [F12c, página aberta]. O exército francês foi gasto pela
  distância, pela fome e pela doença (tifo), e o clima completou [F12d, só trecho de busca].
- **Terreno:** território enorme, inverno duro, estradas ruins. **Na tela:** aldeias e campos queimando atrás de quem recua; filas de
  refugiados; o inimigo avançando por terra vazia.
- **Armas:** é estratégia, com as armas comuns da era: PH — (a doutrina começa na An, tabela 7.0.1; corrigido, item 7 do 2º parecer) · An fogo, lança, arco · Me cavalaria leve que persegue, besta · Mo mosquete,
  cossaco-tipo cavalaria leve (nome nosso), canhão · Co fuzil, demolição de ponte e ferrovia, artilharia · AT drones que caçam
  colunas de suprimento · CS sabotagem da rede elétrica.
- **Custo próprio:** o próprio povo passa fome; coesão e economia caem. **Fraca:** inimigo que acaba antes do inverno, país pequeno.
- **Fora de casa:** não existe. **Sprites:** variação: incendiário, cavaleiro leve, refugiados homem e mulher. Base nova: criança e
  idoso (refugiados), cavalo, aldeia queimada e campo queimado (terreno).

### 7.7 Ofensiva de choque — verbo **carregar** · inspiração japonesa · núcleo (reescrita sem caricatura, itens 4 e 14 do crítico)
- **Base real:** Edward Drea: a doutrina do Exército Imperial Japonês favorecia **ofensivas rápidas de infantaria**, num exército
  esticado e com falhas de doutrina; exigia resistir até o fim, proibia devolver terreno tomado e **proibia a rendição**; as cargas
  de Saipan (julho de 1944) mostram o peso dessa doutrina [F13, só trecho de busca]. A proibição foi **regra escrita do governo**: o
  código *Senjinkun*, de 8 de janeiro de 1941, em nome do ministro da Guerra Tojo, mandava "nunca viver para passar a vergonha de
  ser prisioneiro" [F13b, só trecho de busca]. **Isso não é traço eterno de um povo:** no Japão das guerras do período Sengoku, mudar
  de lado era comum — em Sekigahara (1600), Kobayakawa Hideaki e outros comandantes trocaram de lado no meio da batalha [F13c, só
  trecho de busca].
- **Como nasce no jogo:** de **regra de governo + culto ao chefe + país pobre em material** que aposta na guerra curta. Em PH, An e Me
  existe só a **ofensiva de choque** (carga em massa, sem proibição de render-se). A **não-rendição** só aparece da Moderna tardia em
  diante, quando um governo com culto ao chefe escreve o código; se o governo muda, a regra cai.
- **Terreno:** ilhas, montanha e mata; poucos recursos. **Na tela:** ataques noturnos, infiltração, cargas com bandeiras.
- **Armas:** PH/An carga com lança e clava · Me lança, espada, arco · Mo mosquete com baioneta · Co fuzil com baioneta, metralhadora
  leve, morteiro leve · AT drones de ataque · CS combatentes com implantes.
- **Fraca:** poder de fogo concentrado, trincheira com metralhadora, guerra longa (perde gente demais).
- **Sprites:** variação: soldado por era (7), porta-bandeira, oficial com espada.
- **Na fatia** ([proposta] do orientador: uma doutrina só, a ofensiva de choque, para os dois povos; números em proposta):
  1. **Formação:** lanceiros na frente, em linha de 2 a 3 fileiras; espadachins nas pontas; arqueiros atrás; o comandante atrás do meio
     (o porta-bandeira da lista de sprites fica para depois; na fatia a bandeira é do comandante, se o usuário quiser).
  2. **Aproximação:** marcha a passo (andar a ~150 ms por quadro); os arqueiros param a ~100 m e atiram (ciclo de 10 s) até as linhas se
     encontrarem.
  3. **Carga (o verbo):** a ~30 m do inimigo, a linha corre; o **primeiro golpe de cada soldado na carga tem chance ×3** (4.8.1). **Uma
     carga por batalha ignora a moral baixa.** Sem proibição de render-se (Idade Média, 7.7).
  4. **Corpo a corpo:** a lança golpeia a cada 2 s, a espada a cada 1,5 s, com as chances de 4.8.1; quem está de lado ou de costas leva ×1,5 e ×2.
  5. **Fim:** lado que perdeu 40% recua (moral, 4.10; o protótipo usa 40% e 5% por passo de começar a fugir); quem foge leva ×2; a batalha
     acaba quando um lado tem menos de 10% lutando (como no protótipo).
  5b. **Quanto dura** (conta pedida pelo crítico da fatia, O1; números [proposta] do mecanicista, com as chances de 4.8.1 e a cadência
     da G23 (a)): um lanceiro na linha mata, em média, 2% a cada 2 s × 0,6 do escudo = **0,36 por minuto**; o espadachim 1,3% a cada 1,5 s
     × 0,6 = 0,31. **Só luta quem está no contato**: a 1ª fileira e, com a lança de 2,5 m, metade da 2ª. Numa linha de largura L, lutam
     ~1,5 × L de cada lado, e cada lado perde ~0,35 × 1,5 × L por minuto. O tempo até um lado de N perder 40% e recuar é
     **≈ 0,4 × N ÷ (0,5 × L) minutos**. Se a linha for de uma fileira só (todos no contato), a batalha acaba em ~1 min; **por isso a
     formação de 2 a 3 fileiras (item 1) é o que faz a batalha durar** — e quem está atrás entra no lugar de quem cai.
     - **Golpe de Alto no cenário, 25 contra ~30** (`cenario-ultima-aldeia.md` 2.1): Alto 15 lanceiros em 2 fileiras de 8, 5 espadachins,
       4 arqueiros, o comandante; Vau 18 lanceiros em 2 de 9, 6 espadachins, 5 arqueiros, o líder. Aproximação de ~100 m a 1,3 m/s com
       flechas: **~1 min** (~1–2 mortos, 4 a 5 arqueiros × 3% a cada 10 s). Corpo a corpo com L ≈ 8–9: Vau chega a 40% (12) em
       ~0,4 × 30 ÷ 4,3 ≈ **2,8 min**, Alto a 40% (10) em ~2,3 min — o lado da carga e do comandante costuma segurar mais. Fuga e fim
       (< 10% lutando): **~0,5 min**. Total **~3,5–4 min** de tela em 1×.
     - **Guerra aberta, 50 contra ~25:** Alto em 3 fileiras de 10 (L = 10); Vau quebra em ~0,4 × 25 ÷ 5 ≈ **2 min** de choque; com a
       aproximação e a fuga, **~3,5 min**. O lado pequeno quebra antes porque perde no mesmo ritmo e tem menos gente.
     - **Batalha pequena** (incursão, 3 a 6 de cada lado): < 1 min, de propósito: é escaramuça, não a batalha da fatia.
  6. **Por que diverte:** o jogador vê as linhas se aproximando, a carga e o choque, e o lado que quebra e corre. Com os dois povos na mesma
     doutrina, o que decide é quantos, o treino, o comandante, o terreno e a moral — o que o jogador pode mexer (dom de comandante, semear ódio).
  7. **Sprites:** lanceiro completo (aprovado); espadachim, arqueiro e comandante precisam de andar, ataque, golpeado e morto; flecha.

### 7.8 Estepe — verbo **girar** · inspiração mongol · extra
- **Base real:** unidades decimais de 10, 100 e 1.000 (arban, jagun, minghan) e movimento muito rápido [F14, só trecho de busca];
  arqueiros a cavalo eram parte grande do exército; cada soldado mantinha três ou quatro cavalos; cavalos com armadura lamelar
  [F14b, página aberta]. **Fuga fingida:** o crítico a dá como bem documentada (Carpini, Juvaini, May 2007). Nas páginas abertas
  aqui ela não aparece; o relato de Carpini tem um capítulo "Como lutar contra os tártaros", onde ela deve estar [F14c, só trecho
  de busca]: **a conferir em [F15]** antes de virar regra.
- **Terreno:** estepe e pradaria com pasto. **Na tela:** nuvem de cavaleiros em arco; uma ala "foge" e o inimigo vai atrás.
- **Armas:** PH — (sem cavalo montado) · An arco composto a cavalo, carro de guerra · Me arco composto, lança, cavalaria pesada · Mo
  carabina a cavalo · Co cavalaria motorizada (caminhonete, moto) · AT motos e drones rápidos · CS gangues motorizadas.
- **Fraca:** muralha (até aprender cerco), floresta, montanha, falta de pasto, fogo em massa. **Fora de casa:** o pasto limita.
- **Sprites:** variação: arqueiro e lanceiro montados (o cavaleiro), motociclista. Base nova: cavalo (montaria, G17), caminhonete armada, moto.

### 7.9 Esqui e corte — verbo **picar** · inspiração finlandesa · extra
- **Base real:** na Guerra de Inverno (1939–1940), tropas em esqui, muito móveis e camufladas com capas de neve (até de lençóis),
  cortavam em pedaços as colunas soviéticas presas às estradas — a tática "motti", nome de uma medida de lenha cortada; a Finlândia
  cedeu grandes territórios mas manteve a independência [F16, página aberta]. A batalha de **Suomussalmi** (30/11/1939–8/1/1940)
  foi vitória finlandesa contra forças maiores; entre 4 e 8 de janeiro, a 44ª divisão soviética foi dividida em grupos isolados e
  destruída [F16b, **página aberta** em 2026-12-31: a página dá 30 de novembro de 1939 a 8 de janeiro de 1940 na ficha e no 1º parágrafo;
  o 2º parecer sugeria 7/12/1939 como início, sem fonte citada — mantida a data da fonte, a conferir pelo crítico]. Que o motti não estava no treino de antes da guerra (Trotter, [F17]): não confirmado.
- **Terreno:** taiga com neve, lagos, poucas estradas. **Na tela:** esquiadores brancos; coluna inimiga parada, cortada em blocos.
- **Armas:** PH lança, arco, esqui de madeira · An arco, machado, esqui · Me arco, besta, esqui · Mo mosquete, esqui · Co fuzil,
  submetralhadora, esqui, coquetel incendiário · AT moto de neve, drone térmico · CS trajes térmicos.
- **Fraca:** verão e degelo (o verbo some), campo aberto, muito fogo. **Fora de casa:** só no frio.
- **Sprites:** variação: esquiador de capa branca por era (**7**). Base nova: esquis (se não vierem na variação), moto de neve, fogueira.

### 7.10 Fortaleza de montanha — verbo **fechar o passo** · inspiração suíça · extra
- **Base real:** o *Réduit national*: plano iniciado nos anos 1880, centrado nos fortes de Saint-Maurice, São Gotardo e Sargans; o
  plano de Guisan (12 de julho de 1940) previa recuo para os Alpes com estoques para resistir sem fim; estratégia de dissuasão
  negando as ligações de transporte [F18b, página aberta]; julho de 1940 a outono de 1944, longos combates na montanha e destruição
  das travessias alpinas; fortes reforçados na Guerra Fria [F18, página aberta]; a concentração nos Alpes deixou a região central
  desprotegida [F19, página aberta].
- **Na tela:** fortes na rocha, canhões em caverna, pontes minadas que explodem.
- **Armas:** PH — · An pedras roladas, fundas · Me besta, piques, muralha no passo · Mo canhão em forte · Co artilharia em caverna,
  minas · AT torres automáticas · CS (ficção) escudos de energia.
- **Fraca:** não conquista; abandona as planícies; fome por bloqueio.
- **Sprites:** variação: miliciano de montanha (An–CS, 6). Base nova: forte na rocha, canhão de caverna, ponte minada (inteira e explodida).

### 7.11 Guerrilha de montanha — verbo **emboscar o comboio** · inspiração afegã · extra (reescrita, item 16 do crítico)
- **Base real:** Jalali e Grau, *The Other Side of the Mountain*, de relatos de veteranos afegãos: a logística era a chave da guerra, e
  as emboscadas ameaçavam o reabastecimento das forças soviéticas e do governo, **limitando quantas tropas soviéticas podiam ficar
  no país** [F20, só trecho de busca].
- **O que a define** (terreno e regra, não "povo sem Estado"): montanha seca com estradas que passam por desfiladeiros; o defensor
  não precisa ganhar batalhas, só tornar caro manter tropas — cada comboio emboscado corta a rota.
- **Na tela:** atiradores nos cumes; comboio parado no desfiladeiro, caminhão queimando.
- **Armas:** PH funda, arco, pedras · An arco, lança · Me arco, espada curta · Mo espingarda longa · Co fuzil, metralhadora, lança-
  rojão, míssil antiaéreo de ombro (derruba helicóptero, decidido 4) · AT drones improvisados · CS armas antigas reaproveitadas.
- **Fraca:** campo aberto; helicóptero antes do antiaéreo. **Sprites:** variação: guerrilheiro por era (7), atirador de cume.
  Base nova: caminhão de comboio, entrada de caverna.

### 7.12 Domínio do mar — verbo **bloquear** · inspiração britânica · extra
- **Base real:** Mahan (1890) [F21, livro]: o domínio britânico dos mares, junto com o declínio das marinhas rivais, abriu caminho
  para a Grã-Bretanha virar a potência dominante [F22, página aberta]; a tarefa principal da marinha era destruir a frota inimiga, e
  depois bloquear a costa ou destruir o comércio [F22b, só trecho de busca]; qualquer exército cederia a um bloqueio naval forte
  [F22c, página aberta]. Rodger (2004) liga o domínio do mar a mudanças em terra e ao trabalho de muitos civis [F23, livro e resenha].
- **Na tela:** navios em linha; navios parados em fila diante do porto (bloqueio); barcos de desembarque.
- **Armas:** PH — (a doutrina começa na An, tabela 7.0.1; a canoa de guerra da PH fica com a selva; corrigido, item 7 do 2º parecer) · An galé com aríete · Me navio a vela com arqueiros · Mo navio de linha com canhões · Co encouraçado,
  porta-aviões, submarino · AT drones navais · CS frotas corporativas.
- **Precisa de guerra naval**, que não existe: G18. **Sprites:** variação: marinheiro, fuzileiro. Base nova: navio por era (7),
  barco de desembarque, submarino.

### 7.13 Chifres do búfalo — verbo **abraçar** · inspiração zulu · extra (era corrigida, item 15)
- **Base real:** a formação dos "chifres" (*izimpondo zankomo*; o museu escreve *impondo zankomo*): o peito (*isifuba*) ataca de
  frente, os chifres cercam pelos lados e o lombo (*umova*) fica de reserva para fechar brechas; chifres de guerreiros jovens, peito
  de experientes, lombo de casados e maduros; Shaka a usou inteira em Gqokli (c. abril de 1818), depois de introduzir a ideia antes
  [F24, página aberta]. Outro texto: vinha de séculos de caça a grandes manadas; regimentos por idade; em Isandlwana (1879) o ataque
  foi em linhas abertas de escaramuça de até 400 m de fundo, não em massa compacta [F25, página aberta].
- **Era:** a forma clássica é da era **Moderna** (1818–1879). Antes, só o cerco de caça (não é doutrina).
- **Na tela:** três blocos: o do meio avança, os dos lados correm em arco; a reserva atrás.
- **Armas:** PH/An/Me — · Mo lança curta de estocada, escudo grande de couro, fuzil tomado do inimigo · Co infantaria leve motorizada
  · AT drones de cerco · CS bandos rápidos em megacidade.
- **Fraca:** fogo concentrado de posição fortificada. **Sprites:** variação: guerreiro do peito, do chifre e do lombo (Mo), comandante.

### 7.14 Razia — verbo **levar** · inspiração beduína · extra (reescrita, item 16)
- **Base real:** Louise Sweet (1965) estudou a razia de camelos entre beduínos do norte da Arábia como mecanismo de adaptação
  ecológica: espalhava camelos entre zonas e dava status aos corajosos [F26, só trecho de busca]. A regra que vem disso: a razia
  **leva o rebanho e volta**, não toma terra. "Quase não mata" é a leitura do crítico; não conferi em fonte aberta: proposta de jogo.
- **Separado da razia:** o *Long Range Desert Group* (1940–1945), patrulhas britânicas de reconhecimento profundo no deserto líbio,
  especialistas em navegação, nunca mais de 350 homens [F27, página aberta], com a bússola solar de Bagnold no painel [F28, página
  aberta], é a **versão Contemporânea** da mesma ideia (golpear longe e voltar), não uma doutrina de povo.
- **Terreno:** deserto; água é o suprimento. **Na tela:** poucas figuras em camelo (ou jipe) com rastro; o rebanho indo embora.
- **Armas:** PH lança, arco a pé · An/Me arco e lança a camelo · Mo espingarda a camelo · Co jipe e caminhão armados · AT veículo
  solar, drone de longo alcance · CS (calor extremo, decisão de 2026-11-03: ver P15).
- **Fraca:** fora do deserto; aviação; poços tomados. **Sprites:** variação: guerreiro a camelo (o cavaleiro), navegador. Base
  nova: camelo, jipe armado, poço.

### 7.15 Guerra popular prolongada — verbo **mudar de fase** · inspiração chinesa (Mao) · extra
- **Base real:** Mao, *Sobre a guerra de guerrilha* (1937): a guerrilha não tem independência, não resolve a guerra sozinha e ajuda os
  exércitos regulares [F29, página aberta]; *Sobre a guerra prolongada* (palestras de maio–junho de 1938): três fases — defensiva
  estratégica, impasse (transição, a mais dura, com guerrilha como forma principal) e contraofensiva, quando se passa de guerrilha a
  guerra regular [F30, só trecho de busca].
- **Uso:** típica de **revolução** e **guerra civil**; junta-se a outras (subterrânea).
- **Na tela:** fase 1, bandos que fogem; fase 2, aldeias que escondem combatentes; fase 3, exército regular avançando.
- **Armas:** PH/An/Me — · Mo espingarda, lança, armas tomadas · Co fuzil, granada, minas, depois artilharia tomada · AT drones baratos
  feitos em oficina · CS rede hackeada e armas impressas.
- **Fraca:** governo popular; povo que não a apoia. **Sprites:** variação: camponês-combatente (Mo, Co, AT, CS), comissário.

### 7.16 Fortaleza de terra (pā) — verbo **absorver e sair** · inspiração maori · extra, opcional
- **Base real:** o pā de Ruapekapeka, construído por Kawiti no fim de 1845, foi um tipo novo de pā feito contra bombardeio [F31, só
  trecho de busca]: túneis, buracos de tiro e trincheiras dentro de uma paliçada [F32, só trecho de busca]; abrigos (*rua*) cobertos
  de troncos, pedra e linho, de 15 a 20 homens, segundo o Auckland Museum (descrição geral desses pā) [F33, só trecho de busca];
  um dos mais eficazes contra mosquete e artilharia pesada; achado **abandonado** pelos britânicos em 11/1/1846 depois de duas
  semanas de bombardeio; fortificações ainda visíveis [F33b, página aberta]. James Belich (*The New Zealand Wars*, 1986) chamou esses
  pā de sistema de trincheiras e bunkers comparável ao da Europa de 1915; a tese de que os maoris "inventaram" a guerra de
  trincheiras é polêmica [F33c, só trecho de busca].
- **Na tela:** paliçada dupla, valas internas, montes de terra; o canhão bate e quase não mata; no assalto, o pā está vazio.
- **Armas:** PH/An/Me — · Mo mosquete, paliçada com linho · Co a ideia vira o bunker (passa para a subterrânea) · AT/CS fundem com a
  subterrânea.
- **Sprites:** variação: defensor do pā (Mo). Base nova: paliçada, abrigo coberto (terreno).

---

## 8. O que sobra no chão

| Resto | De onde vem | Quanto dura (proposta) | Base real |
|---|---|---|---|
| Trincheira (3 estágios de mato) | frente parada | 15 / 50 / ~260 anos (CC, não aprovado) | — |
| Cratera (junta água) | artilharia, bomba | séculos | Verdun: sapos em crateras com água; LIDAR mapeou crateras e trincheiras sob a mata [F34, página aberta] |
| Ruína de cidade | cerco, bombardeio | até reconstruir; a cidade velha vira centro da nova (decidido) | — |
| Campo queimado | terra arrasada, bombardeio | 1–5 anos | — |
| Floresta plantada | zona destruída abandonada | décadas | Verdun: ~36 milhões de árvores nos anos 1920–30 [F34]; domínio de ~10 mil ha; datas e números variam [F34b, só trecho de busca] |
| Munição e minas no chão (matam de vez em quando) | guerra moderna | um século ou mais | zona vermelha: até 300 projéteis/ha nos 15 cm de cima nas piores áreas; limpar levaria 300 a 700 anos [F35, página aberta] |
| Carcaça de tanque, navio, avião | Contemporânea | décadas | — |
| Avião derrubado | antiaéreo (decidido) | décadas | — |
| Bocas de túnel, bunkers, obras de terra | subterrânea, pā | séculos | Cu Chi é parque-memorial [F1b]; Ruapekapeka ainda visível [F33b] |
| Cemitério e monumento | depois da paz | permanente ("lembrança", item 8) | — |
| Zona contaminada | bomba atômica | décadas | — |

## 9. Números iniciais (proposta; os "CC" entram na G19)

| O quê | Valor | Faixa |
|---|---|---|
| Diferença para guerra direta | 25% (decidido) | — |
| Tensão: atenção / crise / guerra fria que pode estourar | 0,8 / 1,0 / 1,4 | — |
| Guerra fria: ataques em 20 anos para poder estourar / chance por ataque novo | 8 / 5% | 5–12 / 2–10% |
| Passo de combate / passos por segundo de tela (1×, 2×, 4×) | 1 s de batalha / 1, 2, 4 | — |
| Duração-alvo de uma batalha da fatia na tela | 2 a 5 min (120–300 passos) | calibrar |
| Corpo no chão depois da batalha | 30 dias de mundo (aldeia: 30 / 15 / 7,5 s em 1× / 2× / 4×; bem perto: 60 / 30 / 15 min) | 10–90 |
| Resistência: revolta | 20% × (r − 0,4 × g/g*) por ano | — |
| Chance de um terceiro entrar a favor da vítima | 5% (aliado formal), 1% (outros) | decidido "quase nunca" |
| Exército em paz / em guerra / desespero | 2% / 10% / 20% | 1–3 / 5–15 / ≤ 20% |
| Tamanho da célula (se o planeta tiver o tamanho da Terra e ~393 mil células, contagem do crítico) | ~36 km | a refazer com a Terra real |
| Marcha no aberto por dia | a pé 0,6 célula (~20 km); cavalo 1,2; motor 3 | ×0,5 mata, ×0,4 montanha, ×0,5 neve, ×0,3 pântano |
| Raio do campo de controle | 3 células (+1 cavalo/motor) | 2–5 |
| Faixa recalculada da frente | 6 células | 4–10 |
| Ruptura | pressão ≥ 2× por um passo | 1,5–3× |
| Chance de acerto por arma | tabela 4.8.1 | calibrar: ~0,5 morte/min por soldado em contato na Idade Média; 100×100 a fuzil perde 20–40% em 10 min |
| Força por era à frente | ×2 | ×1,5–×3 |
| Bônus da doutrina em casa / fora | ×1,5 / ×0,8 (+0,02/ano lutando lá) | — |
| Presa e caçador | ×1,25 | 1,1–1,5 |
| Pesos da doutrina | terreno 0,40, cultura 0,25, era 0,15, memória 0,10, vizinhos 0,10 | — |
| Trincheira (chance de ser acertado) | ×0,3 | ×0,2–0,5 (o ×2,2 de defesa é CC) |
| Antiaéreo | 10% por avião por passada; míssil 25% | — |
| Domínio do ar | ≥ 1,5× a força aérea do outro | — |
| Suprimento sem rota | 30 dias; depois −3%/semana | 10–90 dias |
| Moral: recua / debanda | 30% / 15% | — |
| Moral nacional para paz | 25% (CC, não aprovado) | 15–35% |
| Teto de cansaço / trégua | 25 / 40 anos (CC, não aprovados) | 15–40 / 20–60 |
| Guarnição | 1:30 | 1:20–1:50 |
| Bomba em desespero | 3%/ano de o degrau 7 entrar na lista | 1–5% |
| Inverno nuclear | degraus da tabela 4.12 | — |
| Comida de soldado | 1,5× a de um trabalhador | — |

Os números da decisão de atacar (ataque pequeno, golpe limitado, medo do troco, custo indireto) estão em `guerra-decisao.md`.

## 10. O que pode dar errado e como evitar

| Problema | Por quê | Como evitar (proposta) |
|---|---|---|
| Mundo parado | países parecidos nunca se atacam (25%) | guerra fria com ataques pequenos que sobem a tensão e podem estourar (decidido 6); guerra civil; ritmos diferentes de era |
| Bola de neve | o forte ataca e os outros quase nunca entram (decidido 7) | custo indireto (comércio e aliados perdidos; rivais armam a vítima), ocupação cara, coesão que racha império de muitas culturas, medo do troco, grandes preferem golpe limitado (G6) |
| Guerra eterna | frente parada | cansaço, fome, oferta de paz de deus |
| Batalha relâmpago | um acerto mata | chance de errar (4.8), cobertura, trincheira |
| Extinção | forragem, terra arrasada, inverno | forragem com limite por região; teto do inverno (G14); teste de 1000 anos |
| País sem trabalhador | mobilização alta | mobilização limitada pela comida |
| Desempenho | 200 mil pessoas + cada tiro de cada soldado | campo só na faixa da frente; 6 formas de otimizar medidas (G10); todos na tela aparecem, com desenho em lote (regra 16) |
| Coisa que some | longe ≠ perto | o mesmo cálculo por soldado nos dois (decidido 2026-11-03); o desenho nunca usa o sorteio da batalha; toda batalha deixa corpos e restos (4.8.0; o 5× saiu em 2027-01-01); o testador confere |
| Data presa durante batalha | o passo de mês espera a batalha de longe (4.8.0, regra 4) | medir com várias batalhas juntas; se travar, a batalha começa a ser calculada já no passo em que as unidades se aproximam (antes do contato) |
| Mundo "parado" enquanto se olha | de perto, o relógio do mundo anda no ritmo da batalha | é a regra proposta (4.8.0); se incomodar, G22 tem as outras formas |
| Caricatura | doutrina ligada a povo real | doutrina nasce de terra, cultura e **regra de governo** (7.7); nome: ver P1; o crítico confere |

---

## 11. Escolhas que o usuário ainda não tomou (G = guerra; P = `docs/resumo/contradicoes.md`)

Cada uma com 4 a 6 opções e custo. **(sugestão)** marca a minha, sem decidir; onde a escolha depende de medir, não há sugestão.

**Como usar esta lista (decisão do usuário: no máximo 5 perguntas por vez, só as que travam):** as que **travam a fatia** estão marcadas
⛔ e vão ao usuário agora; as demais seguem com a sugestão **como provisória** até a camada delas, e o usuário pode trocar quando quiser.
**Já respondidas pelo usuário** (ficam como registro): **D1** (a: bombardeio entre força parecida = ataque pequeno), **D2** (sim, rara,
depois de muitos ataques: 4.2), **P5** na parte da guerra (a IA declara guerra sozinha), **P10** na parte da guerra (a dissuasão caiu em
2026-12-31: dois atômicos podem guerrear; a bomba pesa só no medo do troco), **G3** em parte (16 ficam, 7 primeiro; qual 7: G3b).
**Perguntas que a 2ª versão fazia e esvaziavam decisões do usuário (2º parecer) foram refeitas:** G5(c) dava "sem guerra" contra
"provocar guerra dá guerra" → trocada; G6(a) tirava a aversão à destruição (decidida) e G6(e) tirava todo freio → refeitas; P10(b)
("dois atômicos não guerreiam") contrariava a queda da dissuasão → retirada.

**G1. Aprova o sistema?** (a) sim · (b) sim, com as mudanças que você disser · (c) aprova a base (seções 4–6) e refaz as doutrinas ·
(d) aprova as doutrinas e refaz a base · (e) não.

**G2. Androides na guerra** (o menu Humanidade tem o poder de deus "androides"). (a) só deus põe androides; os humanos nunca fazem ·
(b) humanos fazem androides de guerra no Cyberpunk, como as outras armas · (c) humanos fazem, mas só a megacorporação · (d) os androides
de deus podem ser recrutados pelos humanos · (e) decidir quando a mecânica dos androides for escrita **(sugestão)**.

**G3. Quantas doutrinas na primeira versão — RESPONDIDA** (usuário, 2026-12-31): as 16 ficam; **7 funcionando primeiro**, 9 depois. A
sugestão antiga (11) sai. [proposta] na fatia, só a ofensiva de choque. **Nome no jogo: ver P1.**

**G3b. Quais 7** (o núcleo [proposta] deixa só 4 antes da pólvora: 7.0.6). (a) o núcleo como está · (b) estepe no lugar da batalha
profunda **(sugestão)** · (c) b + fortaleza de montanha no lugar do movimento e cerco · (d) núcleo com "forma antiga" inventada para as 3
que faltam (sem base real) · (e) razia no lugar da batalha profunda. Custos em 7.0.6. Não trava a fatia (a fatia usa só a ofensiva de choque).

**G4. O que entra na "força" dos 25%.** (a) soldados × era — simples · (b) soldados, era, moral e economia **(sugestão)** · (c) b +
aliados formais (por bloco) · (d) b + erro do líder (guerra por erro de cálculo; mais caro) · (e) b + terreno de casa do defensor
(fortaleza dissuade). Custo: (c) faz mais guerra fria; (d) dá mais guerra surpresa.

**G5. "Provocar guerra" de deus (decidido: dá guerra).** Todas dão guerra: (a) guerra na hora, ignora os 25% e a trégua · (b) guerra
na hora; fora dos 25%, o lado forçado luta com moral −30% **(sugestão)** · (c) guerra na hora; se houver trégua, quem a rompe perde
legitimidade (−10) e comércio com terceiros como no degrau 5 (a 2ª versão dizia "a trégua vale contra deus", o que dava **sem guerra**:
trocada, 2º parecer) · (d) guerra na hora, e o lado fraco pode pedir paz já no 1º ano · (e) deus escolhe também o tamanho: ataque
pequeno, golpe limitado ou guerra aberta.

**G6. Freio contra o forte que come todos** (decidido: os outros quase nunca entram; decidido: quanto maior, mais evita a destruição
grotesca). **Em todas fica a aversão à destruição**, que é decisão do usuário (refeita: a 2ª versão tinha "só custo indireto", que a
tirava, e "nenhum freio", que quebrava a decisão). (a) aversão + custo indireto (comércio e aliados perdidos, rivais armam a vítima) ·
(b) a + medo do troco **(sugestão; é a conta de `guerra-decisao.md` 5)** · (c) b + custo de ocupação e coesão (império de muitas culturas
racha) · (d) c + teto duro de tamanho (CC fazia 20 aldeias: não aprovado) · (e) c + medo do troco nuclear pesando mais (×10 em vez de ×5).

**G7. Doutrina como poder de deus** (o que é "doutrina" no menu: ver P1b). (a) muda na hora · (b) muda numa geração **(sugestão)** ·
(c) na hora, mal treinados no começo (−30% por 5 anos) · (d) planta num notável, que tenta convencer · (e) muda e trava.

**G8. Passo da guerra fora da tela.** (a) por ano (hoje) · (b) por estação · (c) **por mês** (marcha, frente, suprimento), com as batalhas
em passos de 1 s de batalha no ajudante **(sugestão nova, a regra de 4.8.0)** · (d) por semana · (e) por mês longe, por dia quando você olha
ou controla. A 2ª versão não tinha sugestão porque faltava medir; a rodada oficial das 200 mil mediu a batalha de 1.000 de longe (123–143 ms,
pior fatia 5 ms) e o nível 1 mensal (13,7 ms por ano com 200 mil): por isso a sugestão. **Não medido:** várias batalhas ao mesmo tempo.

**G9. As 7 eras e a pesquisa militar (6 épocas do código).** (a) 7 eras, com tanque, avião, antiaéreo e bomba como degraus da
Contemporânea **(sugestão)** · (b) era e degrau militar separados · (c) só as 7 eras, tudo junto · (d) 7 eras com 2–3 degraus cada.
(Se o teto da era é do botão: já decidido; conceder avanço: ver P11.)

**G10. Como calcular cada soldado fora da tela** (decidido em 2026-11-03: cada soldado calculado; 4–6 formas **medidas**; o
programador mede na etapa E — **sem sugestão até medir**):
(a) todos os soldados, cada tiro, num passo grosso (mês), sem desenho · (b) cada soldado com estado próprio, mas os tiros sorteados
por grupo de 10 que atira junto · (c) passo adaptativo: frente quieta = passo longo; contato = passo curto · (d) distância da frente:
só quem está em contato atira; os outros só marcham e comem · (e) em lote, em listas de números, num ajudante paralelo (o jogo já usa
ajudantes) · (f) combinação de c + d + e. **Medido no protótipo** (teste das 200 mil): (d)+(e) — cada soldado em batalha, cada ataque,
passo de 1 s, em listas de números no ajudante — deu 0,58 ms por passo de perto e 123–143 ms de ajudante por batalha de 1.000 de longe,
com o mesmo resultado perto e longe. **Sugestão agora: (f)**, que é o que foi medido mais o passo adaptativo (frente quieta no passo do
mundo). (a), (b) e (c) sozinhos não foram medidos.

**G11. O passo das unidades e os 3 níveis** (item 10 do crítico). (a) é parte do nível 1 (todos), que passa a ter um passo de guerra
mensal só para quem está mobilizado; a batalha é um "evento" com relógio próprio, não um nível (4.8.0) **(sugestão)** · (b) vira um 4º nível, "unidades" · (c) é parte do nível 2: soldados fora da tela
viram "na tela" em lote · (d) soldados longe da tela só andam por ano (sem batalha fora da tela) — quebra a decisão de 2026-11-03 ·
(e) os soldados são todos notáveis enquanto estão mobilizados.

**G12. Prisioneiros.** (a) não existem · (b) presos e trocados na paz **(sugestão)** · (c) trabalho forçado, só em texto · (d)
depende do governo · (e) podem trocar de lado (guerra civil).

**G13. Terra conquistada.** (a) anexa direto · (b) o vencedor escolhe: anexar, vassalo, fantoche, libertar **(sugestão)** · (c)
ocupação militar e depois decide pela resistência · (d) o tratado decide · (e) b + independência para regiões que ajudaram.

**G14. Teto do inverno nuclear** (degraus da 4.12). (a) sem teto · (b) até o degrau "milhares": > −8 °C, recuperação em ~15 anos
**(sugestão)** · (c) até o degrau de ~250 bombas (−5 °C) · (d) até o degrau regional (−1,5 °C) · (e) igual ao inverno do meteoro.

**G15. Globo e seletor.** (a) longe nada; seletor sem número · (b) longe só fumaça grande de cidade; seletor sem número **(sugestão)**
· (c) b, e o número ao tocar · (d) b, e número sempre com o seletor · (e) marcador cresce, sem número.

**G16. Civis.** (a) só número na Crônica · (b) ruínas, fumaça e refugiados **(sugestão)** · (c) b + sepulturas · (d) c + saque visível.

**G17. Montaria e veículo ("cada ser é um só")**. (a) cavalo e camelo são bichos simulados, com sprite próprio; o cavaleiro é outro
sprite **(sugestão)** · (b) a montaria tem sprite próprio mas não é simulada fora da batalha · (c) a montaria é simulada só de perto ·
(d) a + veículo (tanque, avião) é um objeto com sprite próprio e a tripulação dentro não aparece.

**G18. Guerra naval.** (a) mecânica própria agora **(sugestão)** · (b) depois das doutrinas de terra · (c) só bloqueio de porto, sem
batalha no mar · (d) só desembarque e transporte · (e) sem guerra naval (sai o domínio do mar).

**G19. Números e regras do modo contínuo** (trégua 40 anos, cansaço 25, trincheira ×2,2 e só da época industrial, moral 25%, conquista
até 20 aldeias). (a) ficam como ponto de partida até o teste · (b) recalibrar todos no teste de 1000 anos **(sugestão)** · (c) rever
um por um agora · (d) tirar o teto de cansaço · (e) tirar todos e começar do zero.

**G20. A regra dos 25% na guerra civil.** (a) não vale: guerra civil sempre pode estourar **(sugestão)** · (b) vale: lados parecidos
ficam em impasse armado · (c) vale só para a primeira batalha · (d) não vale, mas a chance de partição sobe com lados parecidos.

**G21. "Ver de novo" uma batalha** (repetir pela semente guardada; a conta já é determinística). (a) não existe · (b) a Crônica oferece
"ver de novo" das batalhas grandes **(sugestão, para depois da fatia)** · (c) só para batalhas que o jogador perdeu de ver · (d) toda
batalha guarda um filme curto (custo de memória) · (e) só para notáveis. Custo: (b) e (c) quase nada (semente + lista inicial); (d) caro.

**G22. ⛔ O resto do mundo enquanto se olha uma batalha** (trava a fatia; 4.8.0). (a) o mundo inteiro anda no ritmo da batalha enquanto
ela está na tela; a data quase para **(sugestão: um relógio só, mesmo resultado perto e longe)** · (b) o mundo continua a 1 dia/s e a
batalha acontece "num instante" do mundo: a data anda, mas nada de fora entra nela até acabar · (c) o mundo pausa enquanto a batalha
está na tela · (d) a batalha dura o que durar em 1 dia/s (uma batalha de 3 min de batalha passa em 0,002 s): perde o "longo e detalhado"
decidido · (e) o jogador escolhe na hora, com um botão "acompanhar batalha". Custo: (a) simples, a data para por minutos; (b) mais código
(duas datas), dá ao jogador a sensação de o mundo seguir, mas uma unidade de fora chegando não entra; (c) simples, mas o resto da tela
(pessoas, bichos) congela; (d) nenhum, mas contraria a decisão; (e) (a) + botão.

**G23. ⛔ Cadência do golpe** (trava a fatia; 4.8.1). (a) golpe frequente e chance baixa (lança a cada 2 s, 2%): sempre tem alguém
golpeando na tela **(sugestão)** · (b) golpe raro e chance alta (2 por minuto, 25%, como a 2ª versão e o protótipo): cada soldado fica
~30 s parado entre golpes · (c) meio-termo (a cada 5 s, ~5%) · (d) duelo: cada par encostado troca golpes até um cair, com duração sorteada
de 10 a 30 s · (e) guarda: 3 golpes aparados quebram a guarda e o seguinte tem chance alta. Custo: o mesmo em desempenho (o protótipo já
passa por todos os soldados em todo passo); muda o que se vê e o quanto a sorte pesa; (d) e (e) pedem estado a mais por soldado.

**Já perguntadas em `contradicoes.md` (não repito):** P1 (nome das doutrinas), P1b (o que é "doutrina" no menu), P5 (a IA continua
declarando guerra, golpe, revolução e paz sozinha? — **respondida na parte da guerra: sim**; golpe, revolução e paz sozinhos seguem
abertos), P10 (dois atômicos podem guerrear? — **respondida na parte da guerra pela queda da dissuasão**), P11 (conceder avanço), P15
(clima extremo social).

---

## 12. Sprites que a guerra precisa (pela correção do item 7)

Regras: um personagem por sprite; mesma vista, luz, paleta, proporção e pixel do **humano base aprovado**; as **bases** são geradas
pelo usuário fora daqui. **Método em vigor** (usuário, 2026-12-31, "Tropa medieval aprovada e método novo de sprites"; substitui o que a 2ª
versão dizia): bases novas no **PixelLab**; variações (roupa, arma, era) e **poses** no **Gemini**, com a folha do sprite aprovado anexada;
o **artista só limpa, pinta as cores dos povos e monta**; o **passo B** do andar sai por código a partir do A (receita aprovada; a
ferramenta é boa no sul, norte e leste e avisa nas outras direções). Tamanho escolhido: **opção 7** (pixel fino para tudo o que fica em
cima do chão). Tudo passa pelo usuário.

**Aprovados hoje para a guerra:** lanceiro medieval completo (parado, passo A, passo B, ataque, golpeado, morto; 36×36, 8 direções, em
`assets/sprites/pessoas/lanceiro-medieval/`); espadachim, arqueiro e comandante medievais **só parados**. Conferência do corpo numa peça só
feita neste documento (2026-12-31, vizinhança de 8, qualquer transparência acima de zero): todos os quadros do lanceiro passam, menos o
**morto**, que tem 3 a 5 peças — as partes soltas de propósito (decidido).

**Conta (refeita com o padrão aprovado do lanceiro):** soldado = **6 quadros por direção** (parado, passo A, passo B, ataque, golpeado,
morto) × 8 direções = **48 imagens**, das quais o usuário gera 5 por direção (o passo B sai por código onde a ferramenta consegue).
Veículo: 8 direções × 2 quadros = 16. Terreno e construção: as vistas que vierem (a casa veio com 8).

**Para a fatia, faltam:** espadachim, arqueiro e comandante: passo A, ataque, golpeado e morto (3 × 4 folhas de 8 direções); passo B de
cada um (código ou Gemini); as **trocas de mão** já encomendadas ao artista (4ª e 8ª direção etc.); as **cores dos dois povos**; a
**flecha** (D6). Nada disso é pedido novo de design: é a lista do que o método aprovado ainda não entregou.

### 12.1 Variações do humano/mulher base aprovados (feitas por nós, aprovadas pelo usuário)
- **P1:** soldado comum por era (7), em homem e mulher base se a lista de sprites (etapa D) pedir as duas; general por era (7);
  soldados das 7 doutrinas do núcleo na Média e na Contemporânea (as que existem nessas eras: 7.0.1); arqueiro, lanceiro, besteiro,
  mosqueteiro, artilheiro, piloto, motorista; refugiado homem e mulher.
- **P2:** soldados do núcleo nas outras eras; cavaleiro (sem a montaria); marinheiro, fuzileiro; prisioneiro; médico de campanha;
  espião; porta-bandeira; observador de fogo.
- **P3:** soldados das doutrinas extras; esquiador, guerreiro a camelo (sem o camelo), defensor do pā; Cyberpunk: mercenário
  corporativo, combatente com implantes, exoesqueleto.

### 12.2 Bases novas que o usuário precisa gerar (nós não desenhamos)
- **P1:** **criança** e **idoso** (refugiados; também servem fora da guerra), **cavalo**, **tanque** (já no piloto), caminhão, peça de
  artilharia (Mo e Co), **avião**, **antiaéreo** (decidido), trincheira, cratera (pequena e grande, seca e com água), ruína de casa,
  campo queimado, boca de túnel, alçapão, bunker de terra, avião derrubado.
- **P2:** catapulta, trabuco, aríete, torre de cerco, carro de guerra, navio por era (7), barco de desembarque, submarino,
  helicóptero, lancha, canoa de guerra, moto, muralha e paliçada danificadas, ponte (inteira e explodida), carcaça de tanque,
  cemitério, monumento.
- **P3:** camelo, jipe armado, caminhonete armada, moto de neve, forte na rocha, canhão de caverna, abrigo do pā, poço, zona
  contaminada, robô de carga.
- **Efeitos** (clarão de tiro, explosão, fumaça, fogo, nuvem de cogumelo) e o **drone** (decidido: bolinha preta que voa e explode):
  se são sprites gerados pelo usuário ou efeitos de pontos simples desenhados pelo jogo é pergunta da lista de sprites (etapa D;
  `guerra-decisao.md`, D6).

Contagem aproximada com 11 doutrinas (conta da 2ª versão; com o núcleo de 7 fica menor): ~70 variações de pessoa (× 48 imagens) e ~55 bases novas (seres e veículos × 16; terreno × 1).

---

## 13. Fontes

Situação de cada uma na seção 15. "Livro" = só a existência e a edição conferidas.

- **[F1]** ANZAC Portal (DVA, Austrália), "Clearing Vietcong tunnels during the Vietnam War": https://anzacportal.dva.gov.au/wars-and-missions/vietnam-war-1962-1975/events/combat/vietcong-tunnels
- **[F1b]** "Củ Chi tunnels" (Wikipedia): https://en.wikipedia.org/wiki/C%E1%BB%A7_Chi_tunnels
- **[F2]** History.com, "Cu Chi Tunnels": https://www.history.com/topics/vietnam-war/cu-chi-tunnels
- **[F3]** Mangold e Penycate, *The Tunnels of Cu Chi* (1985); resenha Kirkus: https://www.kirkusreviews.com/book-reviews/tom-john-penycate-mangold/the-tunnels-of-cu-chi-an-untold-story-of-vietna/
- **[F4]** CIGS, *Guia do Militar Transferido 2024–2025*: https://cigs.eb.mil.br/images/assets/home/pdf/Guia_do_Militar_Transferido_para_o_CIGS_2024-2025.pdf ; Decreto nº 53.649/1964: https://legis.senado.leg.br/norma/476298
- **[F5]** Defesa Aérea & Naval, "CIGS procede à experimentação doutrinária do Grupo de Combate de Selva": https://defesaaereanaval.com.br/exercito/cigs-procede-a-experimentacao-doutrinaria-do-grupo-de-combate-de-selva
- **[F6]** U.S. Army (TRADOC), "AirLand battle emerges: FM 100-5 Operations, 1982 and 1986 editions" (2023): https://www.army.mil/article/266846/airland_battle_emerges_field_manual_100_5_operations_1982_and_1986_editions_tradoc_50th_anniversary_series
- **[F7]** *FM 100-5 Operations* (20/08/1982), Internet Archive: https://archive.org/details/FM100-5Operations1982
- **[F8]** Weigley, *The American Way of War* (1973, livro); resumos da tese e das críticas: https://www.mca-marines.org/wp-content/uploads/Annihilation-vs.-Attrition.pdf ; https://www.gresham.ac.uk/node/13044
- **[F9]** "Deep operation" (Wikipedia): https://en.wikipedia.org/wiki/Deep_operation ; Kem (org.), *Deep Operations* (Army University Press, 2021, livro).
- **[F10]** Triandafillov, *The Nature of the Operations of Modern Armies* (Frank Cass, 1994): https://openlibrary.org/isbn/0714641189
- **[F11]** Citino, *The German Way of War* (2005, livro); resenhas: https://muse.jhu.edu/article/208803/pdf ; https://webarchive.library.unt.edu/web/20130216043612/http:/www.carlisle.army.mil/usawc/parameters/Articles/06autumn/newland.pdf
- **[F12]** Fondation Napoléon, "Kutuzov": https://www.napoleon.org/en/history-of-the-two-empires/biographies/kutuzov/
- **[F12b]** "Attrition warfare against Napoleon" (Wikipedia): https://en.wikipedia.org/wiki/Attrition_warfare_against_Napoleon
- **[F12c]** "Fire of Moscow (1812)" (Wikipedia): https://en.wikipedia.org/wiki/Fire_of_Moscow_(1812)
- **[F12d]** "French invasion of Russia" (Wikipedia): https://en.wikipedia.org/wiki/French_invasion_of_Russia ; Hoover Institution, "The power of retreat": https://www.hoover.org/research/power-retreat
- **[F13]** Drea, "The Seldom-Seen Enemy", *Naval History* 24(2), abril de 2010: https://www.usni.org/magazines/naval-history/2010/april/seldom-seen-enemy ; livro *Japan's Imperial Army* (2009).
- **[F13b]** "Senjinkun military code" (Wikipedia): https://en.wikipedia.org/wiki/Senjinkun_military_code ; tradução oficial (Tokyo Gazette): https://rikukaigun.org/IJA/IJA%20Field%20Service%20Code%20(Senjinkun).html
- **[F13c]** "Battle of Sekigahara" (Wikipedia): https://en.wikipedia.org/wiki/Battle_of_Sekigahara ; Samurai Archives, "Kobayakawa Hideaki": https://samurai-archives.com/wiki/Kobayakawa_Hideaki
- **[F14]** World History Encyclopedia, "Mongol Warfare": https://www.worldhistory.org/Mongol_Warfare/
- **[F14b]** "Military of the Mongol Empire" (Wikipedia): https://en.wikipedia.org/wiki/Military_of_the_Mongol_Empire
- **[F14c]** Carpini, *Ystoria Mongalorum*, trad. Hildinger, *The Story of the Mongols Whom We Call the Tartars* (1996), cap. "How to fight the Tartars"; excerto: https://open.oregonstate.education/middleearlymodernages/chapter/mongol-empire/
- **[F15]** May, *The Mongol Art of War* (2007, livro).
- **[F16]** War on the Rocks, "Lessons from the Winter War" (2016): https://warontherocks.com/2016/07/lessons-from-the-winter-war-frozen-grit-and-finlands-fabian-defense/
- **[F16b]** "Battle of Suomussalmi" (Wikipedia): https://en.wikipedia.org/wiki/Battle_of_Suomussalmi
- **[F17]** Trotter, *A Frozen Hell* (1991, livro).
- **[F18]** HLS, "Réduit national": https://hls-dhs-dss.ch/fr/articles/008696/2010-08-20/
- **[F18b]** "National Redoubt (Switzerland)" (Wikipedia): https://en.wikipedia.org/wiki/National_Redoubt_(Switzerland)
- **[F19]** Arquivo Federal Suíço, "Memories of active service and réduit": https://www.bar.admin.ch/en/memories-of-active-service-and-reduit
- **[F20]** Jalali e Grau, *The Other Side of the Mountain* (USMC, 1999), DTIC: https://apps.dtic.mil/sti/tr/pdf/ADA376862.pdf
- **[F21]** Mahan, *The Influence of Sea Power upon History, 1660–1783* (1890, livro).
- **[F22]** Office of the Historian (EUA), "Mahan's The Influence of Sea Power upon History": https://history.state.gov/milestones/1866-1898/mahan
- **[F22b]** SAGE, verbetes "Mahan, Alfred Thayer" e "Strategy, naval": https://sk.sagepub.com/ency/edvol/embed/war/chpt/mahan-alfred-thayer-1840-1914 ; https://sk.sagepub.com/ency/edvol/embed/encyclopedia-of-military-science/chpt/strategy-naval
- **[F22c]** "The Influence of Sea Power upon History" (Wikipedia): https://en.wikipedia.org/wiki/The_Influence_of_Sea_Power_upon_History
- **[F23]** Rodger, *The Command of the Ocean* (2004, livro); resenha de Linda Colley: https://www.lrb.co.uk/v27/n03/linda-colley/powered-by-fear
- **[F24]** DITSONG Museums, "Shaka Zulu's famous Impondo Zenkomo": https://ditsong.org.za/en/shaka-zulus-famous-impondo-zenkomo-the-bull-horns-tactical-battle-formation/
- **[F25]** History Hit, "The Zulu Army and Their Tactics at the Battle of Isandlwana": https://www.historyhit.com/the-zulu-army-and-their-tactics-at-the-battle-of-isandlwana/
- **[F26]** Sweet, "Camel Raiding of North Arabian Bedouin", *American Anthropologist* 67(5): 1132–1150 (1965); resumo eHRAF: https://ehrafworldcultures.yale.edu/cultures/mj04/documents/005
- **[F27]** "Long Range Desert Group" (Wikipedia): https://en.wikipedia.org/wiki/Long_Range_Desert_Group
- **[F28]** National Army Museum, "Sun compass": https://www.nam.ac.uk/explore/sun-compass
- **[F29]** Mao, *On Guerrilla Warfare* (1937), cap. 1: https://www.marxists.org/reference/archive/mao/works/1937/guerrilla-warfare/ch01.htm
- **[F30]** Mao, *On Protracted War* (1938): https://www.marxists.org/reference/archive/mao/selected-works/volume-2/mswv2_09.htm ; DTIC: https://apps.dtic.mil/sti/pdfs/ADA511037.pdf
- **[F31]** NZHistory, Ruapekapeka: https://nzhistory.govt.nz/node/52069
- **[F32]** Te Ara: https://teara.govt.nz/node/87040
- **[F33]** Auckland Museum, "Pā": https://www-learn.aucklandmuseum.com/mi/discover/collections/topics/pa
- **[F33b]** Engineering New Zealand, "Ruapekapeka Pā": https://www.engineeringnz.org/programmes/heritage/heritage-records/ruapekapeka-pa
- **[F33c]** Belich, *The New Zealand Wars and the Victorian Interpretation of Racial Conflict* (1986, livro); registro: https://gwonline.unc.edu/node/2700 ; "James Belich (historian)" (Wikipedia): https://en.wikipedia.org/wiki/James_Belich_(historian)
- **[F34]** Discover, "100 Years After WWI, Nature Is Finally Reclaiming A Historic Battlefield": https://discovermagazine.com/the-sciences/life-after-war
- **[F34b]** Reporterre: https://reporterre.net/Verdun-un-havre-de-paix-sur-le-champ-de-bataille ; Chemins de mémoire: https://www.cheminsdememoire.gouv.fr/en/archaeological-view-ruined-villages
- **[F35]** "Zone rouge" (Wikipedia): https://en.wikipedia.org/wiki/Zone_rouge
- **[F36a]** University of Colorado (2006): https://www.colorado.edu/today/2006/12/10/new-studies-show-regional-nuclear-war-would-trigger-mass-death-devastating-climate-change
- **[F36b]** Coupe, Bardeen, Robock e Toon, "Nuclear winter responses to nuclear war between the United States and Russia...", *JGR Atmospheres* 124: 8522–8543 (2019): https://climate.envsci.rutgers.edu/pdf/CoupeNWjgr.pdf ; notícia Rutgers: https://www.rutgers.edu/news/nuclear-winter-would-threaten-nearly-everyone-earth
- **[F36c]** Mills et al., *Earth's Future* (2014): https://climate.envsci.rutgers.edu/pdf/MillsNWeft224.pdf
- **[F36d]** AAAS, sobre Toon et al., *Science Advances* (2019): https://www.aaas.org/news/india-pakistan-nuclear-war-would-have-dire-impact-global-climate
- **[F36e]** Robock et al., "Climatic consequences of regional nuclear conflicts", *Atmos. Chem. Phys.* 7: 2003–2012 (2007): https://climate.envsci.rutgers.edu/pdf/acp-7-2003-2007.pdf
- **[F37]** Atlantic Council, "FPV drones in Ukraine are changing modern warfare" (20/06/2024): https://www.atlanticcouncil.org/blogs/ukrainealert/fpv-drones-in-ukraine-are-changing-modern-warfare/ ; RUSI (só sobre o custo): https://www.rusi.org/news-and-comment/in-the-news/how-cheap-drones-are-transforming-warfare-ukraine

## 14. Com o que se liga
Pessoas e classes; país e coesão; governo e economia (ódio, guerra fria, golpe, revolução); religiões (agravante, moral, resistência);
eras e "lembrança"; megacorporação; míticos (sanidade no meio da batalha); caça e ecologia (`caca.md`: forragem, queimadas); clima
(inverno nuclear, estações); menu (Humanidade: provocar guerra, oferecer paz, alianças, doutrina, dom, golpe, revolução; Destruição: as
armas de deus; Ver: exércitos e frentes); guerra naval (G18); decisão de atacar (`guerra-decisao.md`).

---

## 15. Conferência das fontes (2026-12-31, refeita depois do parecer)

**Como foi feita:** "página aberta" = li a página (WebFetch) ou o PDF. "Só trecho de busca" = o site bloqueou a leitura (403 ou domínio
recusado) e só vi o trecho que a busca mostra — **é mais fraco**: o crítico ou o usuário devem abrir. "Livro" = existência e edição
conferidas em catálogo ou resenha.

| Fonte | Situação | Nota |
|---|---|---|
| F1 ANZAC | só trecho de busca | usada só para os 40 km; 1969 vem de F1b |
| F1b Wikipedia Cu Chi | página aberta | Tet, alçapões, ar, armadilhas, ratos de túnel, 1969, memorial, 121 km |
| F2 History.com | só trecho de busca | memorial |
| F3 Mangold e Penycate | página aberta (resenha) + livro | só os hospitais |
| F4 CIGS | só trecho de busca (+ decreto) | decreto e 7 mil |
| F5 CIGS (imprensa) | só trecho de busca | experimentação do grupo de combate |
| F6 TRADOC | só trecho de busca | — |
| F7 FM 100-5 | página aberta | — |
| F8 Weigley | livro + só trecho de busca (resumos) | — |
| F9 Wikipedia + Kem | página aberta (Wikipedia); Kem livro | — |
| F10 Triandafillov | página aberta (catálogo) | link da CIA removido (abria a página inicial) |
| F11 Citino | livro + só trecho de busca (resenhas) | Sedan e *Kesselschlacht* removidos; 1914–18 não confirmado |
| F12 Fondation Napoléon | página aberta | — |
| F12b, F12c Wikipedia | página aberta | — |
| F12d Wikipedia (invasão) + Hoover | **nova**, só trecho de busca | Barclay de Tolly, tifo |
| F13 Drea | só trecho de busca | — |
| F13b Senjinkun | **nova**, só trecho de busca | código de 1941 |
| F13c Sekigahara | **nova**, só trecho de busca | trocas de lado |
| F14 World History Enc. | só trecho de busca | unidades decimais |
| F14b Wikipedia mongóis | página aberta | não fala da fuga fingida |
| F14c Carpini | **nova**, só trecho de busca | capítulo existe; texto da fuga fingida não visto |
| F15 May | livro | — |
| F16 War on the Rocks | página aberta | — |
| F16b Suomussalmi | **página aberta** (2026-12-31) | 30/11/1939–8/1/1940 na ficha e no texto |
| F17 Trotter | livro | frase sobre o treino não confirmada |
| F18 HLS, F18b Wikipedia, F19 Arquivo Federal | página aberta | — |
| F20 Jalali e Grau | só trecho de busca | — |
| F21 Mahan | livro | — |
| F22 Office of the Historian | página aberta | — |
| F22b SAGE | só trecho de busca | sequência frota → bloqueio |
| F22c Wikipedia | página aberta | — |
| F23 Rodger | livro + só trecho de busca (resenha) | — |
| F24 DITSONG, F25 History Hit | página aberta | autor de F25 não confirmado: nome tirado |
| F26 Sweet | só trecho de busca (resumo eHRAF) | — |
| F27 Wikipedia LRDG, F28 NAM | página aberta | — |
| F29 Mao (cap. 1) | página aberta | — |
| F30 Mao (guerra prolongada) | só trecho de busca | a página do texto não abriu (tempo esgotado) |
| F31 NZHistory, F32 Te Ara, F33 Auckland Museum | só trecho de busca | — |
| F33b Engineering NZ | página aberta | — |
| F33c Belich | **nova**, livro + só trecho de busca | tese polêmica |
| F34 Discover | página aberta | — |
| F34b Reporterre, Chemins de mémoire | só trecho de busca | — |
| F35 Zone rouge | página aberta | — |
| F36a Colorado | página aberta | — |
| F36b Coupe 2019 | **página aberta (PDF lido)** | > 8 K; 0,5–1 K abaixo por até 15 anos |
| F36c Mills 2014 | só trecho de busca | PDF não abriu |
| F36d Toon 2019 (AAAS) | só trecho de busca | — |
| F36e Robock 2007 | página aberta (PDF lido) | −1,25 °C confirmado no texto |
| F37 Atlantic Council, RUSI | página aberta | RUSI só fala do custo |

**Contagem (contando as divididas e as novas):** **26 só com trecho de busca** (F1, F2, F4, F5, F6, F8, F11, F12d,
F13, F13b, F13c, F14, F14c, F16b, F20, F22b, F23-resenha, F26, F30, F31, F32, F33, F33c, F34b, F36c, F36d — parte delas também é
livro); **4 só livro** (F15, F17, F21 e Kem em F9); o resto, **página aberta** (F1b, F3-resenha, F7, F9, F10, F12, F12b, F12c, F14b,
F16, F18, F18b, F19, F22, F22c, F24, F25, F27, F28, F29, F33b, F34, F35, F36a, F36b, F36e, F37 = 27). **Não confirmado** no texto: fuga fingida
mongol (a conferir em F15/F14c), Trotter sobre o treino, Citino sobre 1914–18, "a razia quase não mata".

---

## 16. 3ª versão: o que mudou e como o 2º parecer foi resolvido (2026-12-31)

Nada foi apagado sem dizer: o que mudou está marcado no próprio texto ("corrigido", "refeita", "RESPONDIDA").

### 16.1 Pendências do 2º parecer (`docs/resumo/parecer-critico-guerra-2.md`)
| Item do parecer | Onde | Como foi resolvido |
|---|---|---|
| Ex. 1: aversão 20 impossível (teto 10) | `guerra-decisao.md` 11 | tabela refeita com as fórmulas da seção 5; teto da aversão de Huang = 10; maior valor de aversão na tabela = 4 |
| Ex. 1: degrau 6 não é permitido a Huang contra o fraco | `guerra-decisao.md` 11 | linha do degrau 6 marcada "não permitido" (seção 4) |
| Ex. 1: o ódio soma igual em todos os degraus | `guerra-decisao.md` 5 | ódio agora × peso do degrau (cresce com o degrau); muda a escolha com líder belicoso |
| Ex. 1: medo do troco acima do teto | `guerra-decisao.md` 5 e 11 | fórmula com teto explícito (0 a 7 × 5 com bomba); valores do exemplo recalculados |
| Ex. 1: "revide no mesmo degrau" era 3 contra 4 | `guerra-decisao.md` 11 | chamado de "revide menor (degrau 3)" |
| Ex. 1: a resistência na ocupação não fecha | 4.11 e `guerra-decisao.md` 11 | fórmula nova de 0 a 1, chance de revolta por ano pela guarnição; conta feita no exemplo (~22% de revolta em 11 anos; assimila em ~31) |
| Ex. 2: a tensão sobe sozinha, contra "cai 0,01/ano" | 4.1 e `guerra-decisao.md` 11 | conta mostrada (+0,0075/ano); termo novo "esfriar depois de ataque" (−0,02/ano) explica a crise que passa |
| Erro 1 (alta): escala de tempo da batalha | **4.8.0** (nova) | regra de três relógios; duração no mundo; 1×, 2×, 5×+; resto do mundo; mesmo resultado perto/longe, com o teste das 200 mil |
| Erro 2: 100×100 a fuzil em 3–5 min; acerto histórico < 1% | 4.8.1 | fuzil 0,5% / 0,15%; meta de calibragem 20–40% em 10 min; sem número histórico por falta de fonte aberta |
| Erro 3: bomba com dois mecanismos | 4.12 e `guerra-decisao.md` 5 | um só: 3%/ano de o degrau 7 entrar na lista; a escada decide |
| Erro 4: limiar 1,0 × 0,8 | 4.1 e `guerra-decisao.md` 1 e 10 | dois limiares com nome: atenção 0,8, crise 1,0 |
| Erro 5: tabela arma × alvo | **4.8.3** (nova) | tabela feita |
| Erro 6: fogo combinado na Moderna nunca atacava | 7.0.3 e 7.3 | "não ataca sem preparação de fogo": artilharia na Moderna; céu só da Contemporânea |
| Erro 7: governos opostos | 4.1 | tabela de governos e economias opostos (proposta) |
| Erro 7: "honra" sem regra | 4.2 | tirada |
| Erro 7: eras mínimas contraditórias | 7.6 e 7.12 | terra arrasada e domínio do mar começam na Antiga (como a tabela 7.0.1) |
| Erro 7: Suomussalmi | 7.9 e seção 15 | página aberta: a fonte dá **30/11/1939**–8/1/1940; mantida a data da fonte (o parecer sugeria 7/12, sem fonte citada) |
| Erro 7: degraus 2 e 3 se sobrepõem | `guerra-decisao.md` 3 | 2 = sem arma nem explosão; 3 = armado ou com explosão |
| G5(c) esvaziava "provocar guerra dá guerra" | 11 | trocada por uma opção que dá guerra com custo |
| G6(a) e (e) tiravam a aversão (decidida) e todo freio | 11 | todas as opções mantêm a aversão; (e) "nenhum" saiu |
| P10(b) e dissuasão | 3, 4.12, 11 | dissuasão derrubada pela decisão de 2026-12-31; P10 respondida na parte da guerra |
| D1 | 4.2; `guerra-decisao.md` 4 e 14 | respondida pelo usuário: ataque pequeno |
| D2 (custo do "nunca estoura") | 4.2; `guerra-decisao.md` 4 e 14 | respondida pelo usuário: estoura raramente; regra do contador de ataques |
| Legibilidade: 28 perguntas de uma vez | 11 | respondidas marcadas; ⛔ nas que travam a fatia (G22, G23); as outras seguem com a sugestão provisória |

### 16.2 Respostas do usuário aplicadas
| Resposta | Onde |
|---|---|
| Guerra fria pode virar guerra aberta, rara, depois de muitos ataques | 4.2; `guerra-decisao.md` 4 e exemplo 2 |
| A IA declara guerra sozinha | 4.3 |
| Bombardeio entre força parecida = ataque pequeno | 4.2; `guerra-decisao.md` 3 e 4 |
| Tempo de perto longo; [proposta] 1 dia/s; [proposta] batalha de 2–5 min; [proposta] 5×+ na velocidade escolhida | 4.8.0 |
| As 16 doutrinas ficam; 7 primeiro; [proposta] o núcleo; como as eras antigas lutam; aviso de "fica igual" | 7.0.6, G3, G3b |
| [proposta] Fatia só com a ofensiva de choque | 7.7 ("Na fatia") |
| Sprites do lanceiro: tempos de andar, ataque, golpeado, morto; partes soltas; sangue | 4.8.2; seção 12 |
