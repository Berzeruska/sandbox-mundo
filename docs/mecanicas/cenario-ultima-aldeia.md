# Cenário pronto: "A última aldeia" ([proposta] do orientador)

**Situação:** proposta do mecanicista (2026-12-31, etapa (c) parte 2; **2ª versão** pelo parecer do crítico da fatia, O1, O2, O3, R5, R6).
**Aguardando aprovação do usuário.** O que mudou da 1ª versão está na seção 9.
**Decidido** (entrada "fatia jogável"): **cenários prontos no "novo mundo", com problema armado**; [proposta] um cenário, "A última
aldeia"; [proposta] objetivo opcional. Tudo abaixo é proposta minha, menos o que cita decisão.

## 1. A ideia
Um povo perdeu tudo menos **uma aldeia na costa**. O vizinho, mais forte, quer a terra. No mar, perto da aldeia, há um **monólito** velho.
O jogador começa olhando a aldeia e decide se ajuda, se deixa a história correr, ou se piora tudo. **Usa tudo da fatia:** pessoas uma a uma,
comida e casas, uma guerra do começo ao fim, o Dagon, a Crônica que chama e o "por quê?".

## 2. Como começa (números [proposta], 2ª versão)
- **Lugar:** um pedaço de costa temperada (campo, mata e rio), num mundo normal já gerado — as outras terras existem, mas ficam sem gente.
- **Povo da costa (Vau):** **1 aldeia grande de ~150 pessoas** (~30 casas), 38 cabeças de rebanho, **7 meses de estoque** (começa no fim
  do inverno; balanço mês a mês em `pessoas.md` 3.1), 3 soldados de ofício (2%), líder velho e cauteloso; coesão alta (perderam o resto
  para o vizinho: revanche, `guerra.md` 4.1). **É a última aldeia: a capital.** Atacada, vale o desespero de `guerra.md` 4.5 — até **20%
  do povo (30) pega em armas**, em 1 mês (o sino da aldeia) [proposta].
- **Povo do interior (Alto):** **4 aldeias, ~500 pessoas**, força ~3,3× a de Vau, líder ambicioso, governo **militar** (exército
  permanente de 5%, o teto de `guerra.md` 4.5 = **25 soldados**); tensão com Vau **já em 1,0** (crise) [proposta, era 0,95: R5 do crítico,
  o começo ficava parado ~9 min].
- **Primeiro mês:** pela semente, nos 2 primeiros meses, **uma incursão de Alto** (degrau 3, ataque pequeno) leva parte do rebanho de Vau:
  a Crônica chama e o "por quê?" já tem história.
- **Monólito** na praia de Vau. **O Dagon visita com certeza uma vez entre os anos 2 e 5** (ano e noite tirados da semente) [proposta, O3:
  com só a chance de 1 em 20 por ano, a visita nos anos 2 a 5 sai em ~19% das partidas, e até o ano 10 em ~37%]; depois disso, vale a regra geral de `dagon.md` 3
  (se o usuário aprovar a Q10) e o jogador pode desligar.
- **Bichos:** duas manadas de **cervo** (~15 cada) na mata a 1–2 km de Vau e de Alto, para a caça aparecer na tela [proposta, R6]. **Na
  fatia só existe o cervo**: as outras espécies do jogo de hoje ficam desligadas (sem sprite aprovado), **lobo e urso não existem**; o
  rebanho é número da aldeia (pergunta do rebanho na especificação).
- **Ambos na Idade Média**, doutrina da fatia (ofensiva de choque, `guerra.md` 7.7); sem outras nações.
- A Crônica abre com 3 linhas: quem são, o que perderam, e "Alto olha para o rio".

### 2.1 Como a guerra sobe até a batalha grande (conta pelas regras de `guerra-decisao.md`)
- Alto é ~77% da gente do mundo; pela aversão à destruição (`guerra-decisao.md` 5) ele **prefere o golpe limitado** (degrau 4) à guerra
  aberta. O golpe limitado usa só o exército permanente: **25 de Alto**.
- Vau, atacado na última aldeia, mobiliza no desespero: **até 30**. **Batalha 1 = 25 contra ~30** (a primeira batalha grande; conta em
  `guerra.md` 7.7, "Quanto dura"): ~3–4 min de tela em 1× (~2 min em 2×, ~1 min em 4×; tempo novo de 2027-01-01); o resultado depende da
  semente, do comandante e da carga.
- Se o golpe falha, o objetivo de Alto (tomar a terra do rio) não foi cumprido e a tensão sobe pela derrota: o valor da **guerra aberta**
  (degrau 5, 10% = **50 soldados**) passa o do golpe. **Batalha 2 = 50 contra o que sobrou de Vau** (~20–30): ~3–5 min.
- Se o golpe vence, Alto ocupa e vem a **resistência** (`guerra.md` 4.11): revoltas pequenas.
- **Teste:** em 20 sementes sem jogador, pelo menos **14 têm uma batalha com 50 ou mais soldados** nos 5 primeiros anos, e nenhuma
  batalha da guerra dura menos de 2 min de tela em 1× (o relógio da batalha conta, sem relógio real).

### 2.2 O caminho "Paz" (R5: o que o jogador faz)
- **Fazer Vau forte o bastante:** se a força de Alto ÷ a de Vau cair abaixo de **1,25**, Alto não pode passar do degrau 3 (regra dos 25%,
  decidida): vira guerra fria. O jogador chega lá com o dom de comandante em Vau e a seca em Alto (menos comida, menos gente); **chuva não existe no menu de
  hoje** (só seca e enchente), então não entra.
- **Oferecer paz** (poder) depois de cada batalha; a paz precisa de uma trégua aceita pelos dois (`guerra.md` 4.10).
- **Semear ódio contra outro alvo:** não há outro povo; na fatia, o ódio só sobe entre os dois (sem saída fácil, de propósito).

### 2.3 Quanto dura na tela (tempo novo, 2027-01-01; contas em `docs/resumo/tempo-novo-contas.md` 7)
| Marco | Mundo | Aldeia 1× | 2× | 4× | Longe 1× |
|---|---|---|---|---|---|
| Incursão | 2 primeiros meses | até 60 s | 30 s | 15 s | 0,17 s |
| Visita certa do Dagon | anos 2 a 5 | 6–30 min | 3–15 min | 1,5–7,5 min | 1–5 s |
| "Sobreviver" | 30 anos | 3 h | 1,5 h | 45 min | 30 s |
| "Paz" | 10 anos | 1 h | 30 min | 15 min | 10 s |
Na aldeia em 1× nada mudou (1 dia/s). Mudam o 2× e o 4×, que antes "valiam a velocidade escolhida" (5×, 20×).

## 3. Objetivo opcional (proposta; o jogador escolhe ao começar, ou "nenhum")
| Objetivo | Ganha quando | Perde quando |
|---|---|---|
| **Sobreviver** | Vau existe depois de 30 anos | a última casa de Vau cai ou fica vazia |
| **Paz** | um tratado de paz entre Vau e Alto dura 10 anos | Vau deixa de existir |
| **O culto** | um culto ao Dagon com 10 membros nasce em Vau | Dagon é morto |
| **Nenhum** (padrão) | — | — |
Ao ganhar ou perder, só um aviso da Crônica com o "por quê?" da história; o mundo segue.

## 4. O que o jogador pode fazer (o que a fatia já tem)
Os poderes que a fatia liga estão na tabela "Poderes do menu na fatia" de `docs/fatia-especificacao.md` (seção 2.1): semear ódio,
provocar guerra, oferecer paz, dar dom de comandante, pôr e tirar gente, pôr o Dagon, controlar ser, seca. **Correção da 1ª versão:** o menu
de hoje **não tem** os poderes de guerra, de dom nem "controlar ser" (e não tem chuva); eles entram como botões novos no menu atual
(pergunta Q14 da especificação). Se algum outro desastre de hoje entra também é a Q14.

## 5. Por que diverte
O problema vem pronto (o jogador não espera 200 anos para ter um conflito), é pequeno o bastante para conhecer as pessoas pelo nome, e
tem três caminhos bem diferentes (guerra, paz, horror). **Teste de diversão** com o usuário é a parada da fatia.

## 6. O que pode dar errado
| Problema | Defesa |
|---|---|
| Alto nunca ataca (a conta dá "pressão" para sempre) | o teste roda o cenário em 20 sementes sem jogador: em pelo menos 14, Alto sobe ao golpe limitado ou mais em até 5 anos |
| Vau morre de fome antes da guerra | 7 meses de estoque + colheita no 1º outono (balanço em `pessoas.md` 3.1); o mesmo teste confere |
| Sempre igual | a semente muda nomes, lugar exato, quem é corajoso (sanidade) e o ano da primeira visita do Dagon |
| Poucas pessoas para uma batalha longa | 2ª versão: 25 contra ~30 no golpe e 50 contra ~25 na guerra aberta (2.1); teste das 20 sementes |
| Começo parado | tensão em 1,0 e incursão nos 2 primeiros meses (2) |
| Dagon não vem | visita certa entre os anos 2 e 5 (2) |

## 7. Sprites
Nada além do que a fatia já pede (`pessoas.md` 8, `guerra.md` 12, `dagon.md` 9) e o **monólito**.

## 8. Contradições
- Pedido, item 8: **"pessoas só existem depois que eu ponho"**. O cenário começa com pessoas: leitura minha é que escolher o cenário é o
  jogador pondo; a confirmar (pergunta ao usuário, no relatório).
- Pedido, item 8: "com menos de 25% de diferença não há guerra direta": no cenário a diferença é grande (~3×); sem conflito com a regra.
- Pedido, item 8: "o forte pode atacar o fraco" e a aversão à destruição do país grande: no cenário, Alto é 77% do mundo e cai no golpe
  limitado; a batalha grande nasce do golpe que falha (2.1), não de regra nova.

## 9. 2ª versão: o que mudou e por quê (parecer do crítico da fatia)
| Item | 1ª versão | 2ª versão | Por quê |
|---|---|---|---|
| O1 | Vau 40, Alto 180; 6 soldados × ~4; "~20 contra ~40" | Vau ~150, Alto ~500 (militar); 25 × ~30 e 50 × ~25 | com 2%/10% de exército não havia gente para a batalha longa |
| O2 | 4 meses de estoque | 7 meses, igual em `pessoas.md` | a comida não fechava |
| O3 | Dagon "a partir do 2º ano", só pela chance | visita certa entre os anos 2 e 5, pela semente | com 1/20 por ano, só ~19% das partidas teriam a visita nos anos 2–5 (~37% até o ano 10) |
| R5 | tensão 0,95 | 1,0 e incursão nos 2 primeiros meses; caminho "Paz" escrito | começo parado; Paz sem ação |
| R6 | — | 2 manadas de cervo; só o cervo no mundo; sem lobo e urso | mundo vazio |
