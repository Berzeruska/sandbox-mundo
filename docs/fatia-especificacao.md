# Especificação da fatia jogável

**Situação:** 2ª versão do mecanicista (2026-12-31, etapa (d)). **APROVADA pelo usuário em 2027-01-01** (a fatia e os blocos 0 e 1; os blocos 2 a 6
valem como direção e voltam ao usuário antes de começar). Respostas e ajustes em `docs/decisoes.md`, entrada de 2027-01-01.
- **Ordem:** o mecanicista escreve, o crítico revisa e o mecanicista corrige. Depois vem a **parada para a aprovação do usuário**, e só então
  começa o código, pelo bloco 0.
- O crítico revisou a 1ª versão: "passa com correções" (`docs/resumo/parecer-critico-fatia.md`). Esta 2ª versão aplica as correções; a
  tabela da seção 9 diz onde cada uma foi resolvida.
- **3ª versão (2027-01-01):** aplica o **tempo novo** (três velocidades; a Q1 mudou), a **2ª leitura do crítico** (`docs/resumo/parecer-critico-fatia-2.md`:
  erros A a E e observações O-1 a O-9; tabela 9.1), a **água** (`mecanicas/agua.md`) e as **vilas** (`mecanicas/vilas.md`). Contas do tempo
  novo, antes → depois: `docs/resumo/tempo-novo-contas.md`.

**Base (decidido):**
- `docs/decisoes.md`: a entrada "Mudança na ordem: uma fatia jogável primeiro" e as entradas de sprites, guerra, caça, tempo e interiores de
  2026-12-31.
- `docs/02-marcos.md`: o jogo cresce em camadas.

**Marcas:**
- **[proposta]** = sugestão do orientador ou minha, que o usuário pode trocar.
- **⭐** = minha sugestão numa pergunta aberta.
- Aprovar esta especificação = aprovar as [proposta] dela. O que o usuário quiser trocar, ele diz na aprovação.

## 1. O que é a fatia

1. **Dois povos na Idade Média**, com pessoas simuladas uma a uma, rotina simples, comida, casas e aldeias. O interior da casa abre no lugar.
2. **Uma guerra do começo ao fim:** motivo, marcha, batalha longa e detalhada de perto, fim e restos no chão. [proposta] Uma doutrina só,
   a ofensiva de choque.
3. **Fauna:** só o cervo (sprite aprovado), caçado de um jeito simples e com o corpo ligado.
4. **O Dagon:** um só, do conto, com perda de sanidade.
5. **Salvar e carregar**, **Crônica que chama**, botão **"por quê?"** e **um cenário pronto** ([proposta] "A última aldeia": Vau ~150
   contra Alto ~500 pessoas).

Reaproveita o planeta, o clima, o chão e as árvores de hoje; o menu atual serve, com botões novos (seção 2.1). Só entra o que tiver
**mecânica e imagem aprovadas**. A fatia termina quando o usuário joga e diz se **diverte** (seção 6).

**NÃO entra na fatia** (fica na fila; nada foi cancelado):
- **Outras eras:** Pré-História, Antiga, Moderna, Contemporânea, Alta Tecnologia e Cyberpunk. Nem pólvora, avião, bombardeio, antiaéreo,
  bomba ou drone.
- **Outra guerra:** as outras 15 doutrinas, a guerra fria que estoura, a guerra naval e a guerra civil.
- **Outros seres:** os outros 25 bichos (lobo e urso também) e os outros **14** míticos; o Abissal; os objetos míticos, menos o **monólito**.
- **Sociedade:** religiões reais, classes completas, dons (menos o de **comandante**), megacorporação, governo e economia como escolha.
- **Construções:** templo, quartel, taverna, loja e os outros interiores; cidades com ruas em grade.
- **Menu e mundo:** o menu novo (o usuário desenha depois), o globo limpo com seletores novos, a Terra real como mundo padrão.
- **Rebanho desenhado:** fica de fora se a Q7 disser "só número".

## 2. Sistemas

| Sistema | Documento | Decidido | [proposta] | Pergunta |
|---|---|---|---|---|
| Pessoas (3 níveis) | `mecanicas/pessoas.md` | uma a uma, teto de 200 mil, 3 níveis; rotina, relações e sentimentos; bem perto e controlando alguém, 1 dia em 2 min, 1 min ou 30 s (Q1 = d, mudada em 2027-01-01) | colunas do protótipo; notáveis 1% | Q1 |
| Aldeia, comida e casas | `pessoas.md` 3 e 3.1 | casa medieval aprovada; comida na fatia | **2ª versão:** lavoura 1.400 por ano, rebanho por cabeça, celeiro de 12 meses, estoque inicial de 7 meses; balanço mês a mês | Q7 |
| Interiores | `mecanicas/interiores.md` | o telhado some no lugar; de longe só se calcula | 4 pontos, até 4 pessoas dentro, efeitos no mundo | Q9 |
| Caça e cervo | `mecanicas/caca.md` | chega, encosta, golpe, dano, morre; corpo ligado; totais não fixos | golpe de 0,7 s; só o cervo no mundo da fatia | Q5, Q6 |
| Guerra completa | `mecanicas/guerra.md`, `guerra-decisao.md` | um acerto mata; a IA declara guerra; o forte pode atacar o fraco; o grande prefere o golpe limitado | escada de ações, marcha, restos | Q3 |
| Batalha de perto | `guerra.md` 4.8 e 7.7 ("Quanto dura") | longa e detalhada, cada soldado agindo; mesmo resultado de perto e de longe (medido) | relógio da batalha de 1 s por passo; formação de 2 a 3 fileiras (~3–4 min de tela em 1×; metade em 2×, um quarto em 4×) | Q2, Q3 |
| Ofensiva de choque | `guerra.md` 7.7 | — | a única doutrina da fatia | — |
| Dagon | `mecanicas/dagon.md` | um só, do conto; quem vê foge, entra em culto ou ataca; sprite aprovado | sobe, abraça o monólito uma noite e volta; sanidade de 0 a 100 | Q2, Q10, Q11 |
| Salvar e carregar | `mecanicas/salvar.md` | vários mundos; automático; exportar e importar; carregado = sem salvar | retrato completo; formato desde o bloco 0 | — |
| Crônica que chama | `mecanicas/cronica.md` | aviso curto com "ir ver"; junta fatos numa história | nota ≥ 6; 1 aviso a cada 30 s; desligável | Q2 |
| "Por quê?" | `cronica.md` 5 | a causa real, guardada na hora; nunca inventada | campo de causa desde o bloco 0 | — |
| Cenário "A última aldeia" | `mecanicas/cenario-ultima-aldeia.md` | cenários prontos, com problema armado | **2ª versão:** Vau ~150 × Alto ~500; golpe de 25 × ~30; guerra aberta de 50; Dagon certo entre os anos 2 e 5 | Q12 |
| Tempo de perto | `guerra.md` 4.8.0, `pessoas.md` 5, `docs/resumo/tempo-novo-contas.md` | longo e detalhado; substitui "1 mês por segundo"; ritmo pela distância; **três velocidades e a pausa**; bem perto 1 dia em 2 min, 1 min ou 30 s; a velocidade acelera tudo junto (2027-01-01) | longe 1/2/4 anos/s; aldeia 1/2/4 dias/s; batalha 1/2/4 s/s; limites de zoom 0,3 e 2, com folga | T1, T2 |
| Água | `mecanicas/agua.md` | regra num lugar só: "pode construir?" (a construção inteira) e "anda ou nada?"; todo ser que entra na água nada; não se constrói sobre a água (exceção plataforma e barco) | voar, barco e plataforma não nadam; nadar = sprite cortado + ondinha + mais devagar; só trecho curto; água que cobre a casa a perde | A1 |
| Vilas | `mecanicas/vilas.md` | só em solo firme, plataforma ou barco; organizada, com estradas; casas bem posicionadas; saem os 7 lugares fixos; duas aldeias e duas cidades do artista, o usuário escolhe antes do bloco 2 | só solo firme na fatia; portão, estrada, praça, caminhos, paliçada, roças fora; rua curva | — |

### 2.1 Poderes do menu na fatia (O10; [proposta]; o menu de hoje é `src/ui/menu-state.ts`)
| Aba | Poder | Na fatia |
|---|---|---|
| Tempo | pausa, 1×, 2×, 4× (**saem 5×, 20× e Máx**; decisão de 2027-01-01) | ligado, com o ritmo pela distância (Q1; bloco 0.3) |
| Relevo | mover, elevar, rebaixar, água, gelo, derreter | ligado; [proposta] elevar e rebaixar não agem sob uma casa |
| Desastres | **seca** | ligada: a fome é parte da fatia |
| Desastres | terremoto, vulcão, tsunami, enchente, furacão, incêndio, raio, meteoro, tempestade de areia, frequência | **Q14** (cada um que entrar pede o seu efeito em pessoas e casas, escrito e testado) |
| Geologia e clima | ver placas, recursos e biomas; nuvens; velocidade das placas; temperatura | ligados |
| Vida | pôr (pessoa dos 2 povos, cervo, Dagon), matar, acompanhar | ligados; "mudar" desligado (as características de hoje são de bichos) |
| Mundo | novo mundo (com o cenário), Crônica, dados, som, noite e estações; [proposta] **cena de prova** (bloco 1.6) e **sangue** ligado/desligado (bloco 1.4) | ligados |
| **Novos** (não existem hoje) | semear ódio, provocar guerra, oferecer paz, dom de comandante, controlar ser, salvar e carregar | entram como botões no menu atual (Q14), sem redesenhar o menu |

## 3. Sprites

### 3.1 Aprovados (em `assets/sprites/`)
| Ser | Pasta | Quadros |
|---|---|---|
| Homem base | `pessoas/humano-base/Idle/rotations/` | parado, 8 direções |
| Mulher base | `pessoas/mulher-base/rotations/` | parado, 8 |
| Lanceiro medieval | `pessoas/lanceiro-medieval/{rotations,passo-A,passo-B,ataque,golpeado,morto}/` | parado, andar (A e B), ataque, golpeado e morto, 8 direções. Originais em todas as direções (a arma pode trocar de lado nas diagonais; decisão de 2027-01-01) |
| Espadachim, arqueiro, comandante | `pessoas/<ser>-medieval/rotations/` | parado, 8 |
| Cervo base | `bichos/cervo-base/{rotations,passo-A}/` | parado e **passo A** (48×48, aprovado em 2027-01-01), 8 |
| Camponês e camponesa medievais | `pessoas/campones-medieval/rotations/`, `pessoas/camponesa-medieval/rotations/` | parado, 8 (32×32; base civil medieval, aprovados em 2027-01-01) |
| Casa medieval | `construcoes/casa-medieval/vistas/` | 8 vistas |
| Interior da casa | `construcoes/casa-medieval/interior/` | 8 vistas |
| Dagon | `miticos/dagon/vistas/` | parado, 8 vistas |

Tamanho escolhido: **opção 7**. O chão fica com o pixel de hoje e os seres com pixel fino; a casa e o Dagon usam o pixel do chão. Longe do zoom
máximo: **Q15 = (f)** e, para casa, Dagon e cervo, a opção (a) (decisão de 2027-01-01); a tabela com os valores de `s` está no bloco 1.5.
Abaixo de `s = 0,3`, nenhum ponto de pessoa nem de bicho: o globo fica limpo.
**Homem e mulher base são só molde:** não aparecem na aldeia nem na cena de prova. Camponês e camponesa já estão aprovados (2027-01-01); as
variações e as poses saem deles, pelo artista.
**Método em vigor (2027-01-01, substitui "o artista só limpa, pinta e monta"):** o artista **cria todas as variações** a partir dos pixels das
bases aprovadas (roupa, cor, cabelo, barba, pele, idade, acessório, profissão, estrago, poses); o crítico avalia imagem por imagem; o usuário
recebe **lote numerado numa folha só**; o que não chega ao nível das bases vem "não consegui", com o motivo; o que não tem base não se inventa
(lista do artista). Ver `docs/M3-estilo.md`.

**Aprovados em 2027-01-01 (Q4):** a paleta nova, as limpezas da mulher, do cervo, do Dagon e da casa, o contorno do arco, o interior alinhado com os
pontos de uso e as cores de tropa azul × vermelho. **Reprovada:** a troca de mão (`mao-certa/`).

### 3.2 O que a Q4 decidiu (2027-01-01) — histórico das folhas
**Todas aprovadas na Q4, menos a troca de mão.** Ficam aqui só como registro. **Limpezas, em `docs/sprites/limpezas/`:**
- o olho da mulher;
- as patas e o cinza do cervo;
- o risco do Dagon;
- os pixels da casa;
- o interior alinhado, com os pontos de uso;
- o contorno do arco;
- as cores de tropa azul × vermelho.

**Mão certa nos soldados — REPROVADA (2027-01-01).** O corpo virou norte/sul e a diagonal se perdeu. Valem os **originais em todas as
direções**; a arma pode trocar de lado nas diagonais. A pasta `mao-certa/` fica só como registro; as cores de tropa são refeitas sobre os
originais (lote 1, tarefa 1.0).

**Folha 8, em `docs/sprites/folha-8/`:** a casa ao lado dos seres, as árvores de 34, 52 e 68 px, o zoom máximo real, a multidão, a formação e o
bioma escuro. **Não foi aprovada na Q4** (O-6): no bloco 1 as árvores são as de hoje ([proposta] de 2027-01-01), e o tamanho dos seres é o da decisão.

**Paleta nova:** `scripts/sprites/paleta-aprovada.hex`, com a prova em `docs/sprites/ferramenta-2/folha-cores.png`.

### 3.3 O que falta, na ordem dos blocos
Método em vigor (2027-01-01): o **artista** faz as variações e as poses a partir das bases aprovadas e entrega em lote numerado; o usuário
só gera **base nova** (o que não tem base). O passo B sai por código onde der (`scripts/sprites/passo.py`).

| Bloco | Pedido |
|---|---|
| 0 (parada) | **lote 1 do artista** (tarefa 1.0): cores de tropa sobre os originais, arco contornado, os 6 conjuntos do lanceiro, versões reduzidas |
| 1 | **lote 2 do artista** (tarefa 1.0b): 12 camponeses, 12 camponesas, passo B e demais poses do cervo (comer, golpeado, morto; ele não ataca); **duas aldeias e duas cidades numeradas**. Árvores: as de hoje |
| 2 | **artista:** poses do camponês e da camponesa — passo A (o B por código), sentado (mesa), deitado (cama e doente), agachado (fogo e baú), trabalhar (enxada), golpeado e morto. **Usuário:** **interior de frente** gerado de novo, se a Q9 der (b). Criança e idoso: opcional; a fatia roda sem eles |
| 3 | nada novo se o lote 2 for aprovado (o passo A do cervo já está aprovado) |
| 4a | **artista:** espadachim, arqueiro e comandante — passo A, ataque, golpeado e morto. **Flecha**, ou um ponto desenhado pelo jogo (D6) |
| 4b | **artista:** casa queimada (estrago da casa aprovada); cova (variação do chão) |
| 5 | **artista:** Dagon — andar, abraçar o monólito, golpe, golpeado e morto. **Sem base:** o **monólito** (no pixel do chão) → lista; o usuário e o orientador fazem |
| sem base (lista) | paliçada, portão e poço das vilas (`vilas.md` 7); plataforma e barco (`agua.md` 8) |
| fora | ovelha e boi, só se a Q7 der (b) ou (d) |

## 4. Construção, em blocos (regra 11: teste no fim de cada bloco)
**Regras para todas as tarefas:**
- Toda tarefa termina com `npm run check` passando, o jogo abrindo sem erro, commit, push, `estado-atual.md` e a linha no histórico.
- "Teste" = Vitest, sem relógio real (regra 12).
- Os arquivos de `src/` foram só lidos, para descobrir onde cada bloco mexe.
- Cada bloco **começa quando** as travas dele estão aprovadas pelo usuário (O4).
- Cada bloco acrescenta ao retrato de salvar a parte dele, com o teste de ida e volta (R1).

### Bloco 0 — Medir, consertar o que a fatia sente, e o relógio novo
**Começa quando:** liberado inteiro pelo usuário em 2027-01-01 (0.1a, 0.1b, 0.2, 0.3, 0.4, 0.5), um agente por vez.
**Termina com:** a prévia e a lista do que testar, **mais o lote 1 do artista** (tarefa 1.0) entregue ao usuário nesta parada (decisão de
2027-01-01). **PARAR.**

| Tarefa | Pronto quando | Teste automático |
|---|---|---|
| 0.1a Medir **qual parte** faz o passo lento do relógio (`bugs.md`: oficial ~168–198 ms com pessoas, ~178 ms sem; preliminar 92–732 ms). Partes a medir: recomposição, ecologia, desastres, Crônica, clima | tabela de ms por parte em `docs/testes/`, rodada no notebook | — (é medição) |
| 0.1b Consertar **só o que a fatia sente**: repartir em fatias ou mandar para um ajudante. Não consertar o que a fatia troca (ecologia dos bichos → bloco 3; Crônica → bloco 6): nesses, só um limite | longe, na aldeia e bem perto, **nas três velocidades de cada distância** (até 4 anos/s longe): **nenhum passo > 16 ms**. No bloco 0 só existe a guerra agregada de hoje; a batalha detalhada é medida no bloco 4a (O-3). O máximo interno dos testes com placas a 100% é conserto obrigatório na fila, antes de sair da fatia (Q13 = a) | mesma semente → mesmo estado, repartido ou não |
| 0.2 Medir a **memória do jogo** (página + ajudantes, sem o Firefox inteiro), de novo com coleta de lixo forçada, e comparar com 400 MB. O crescimento em séculos vai para a fila (Q13) | número medido ≤ 400 MB. **Se passar: PARADA obrigatória** (regra 11, meta quebrada; a Q13 manteve a meta), com a causa em `bugs.md` (O-1) | teto de tamanho de cada registro que cresce |
| 0.3 **Relógio com ritmo pela distância** (Q1 mudada em 2027-01-01 + Q2), no lugar do piso `MAQUETE_PACE`; `canStep` para o passo que espera. Valores e regras logo abaixo | o selo mostra a velocidade e o ritmo (ex.: "1× · 1 dia em 2 min"); o menu tem só **pausa, 1×, 2×, 4×**; as três velocidades funcionam em cada distância; a lista do que "parece travado" bem perto (abaixo) mostrada ao usuário | função pura: (distância com folga, velocidade, acontecimento na tela) → segundos de mundo por segundo de tela, com os valores da tabela; a folga (vindo da aldeia, o zoom indo e voltando entre 1,9 e 2,1 troca o ritmo **no máximo 1 vez**; já em bem perto, nenhuma; só volta abaixo de 1,8; o mesmo em 0,3 e 0,27); o tempo dentro do mês soma certo em 1, 2 e 4 |
| 0.4 Relógio da batalha à parte (a estrutura, ainda sem soldados). `t200k/battle.ts` (branch `teste-200mil`) vem para **`src/sim/battle.ts`** (O-3) | uma batalha de teste de 1.000 dá o mesmo resultado de perto, de longe em 1× e no máximo interno dos testes | o teste 3.7 das 200 mil, trazido para o `rumo-novo` |
| 0.5 Formato do retrato (salvar: versão e partes) e o **campo de causa** ("por quê?") em todo fato. **Fato** = todo registro de uma mudança do mundo feita pela simulação ou por deus (nascer, morrer, casar, mudar de casa, guerra, batalha, tratado, desastre que muda chão ou casa, poder usado), com quem, onde, quando e a causa. O retrato guarda **ano, mês e o tempo dentro do mês** (segundo do mês, 0 a 2.591.999, mais a fração do relógio) (O-4, R1) | todo fato novo tem um lugar para a causa; carregar volta ao mesmo segundo do mês | ida e volta byte a byte de um retrato **não vazio** (mundo de semente fixa, com pelo menos 3 fatos com causa e o relógio no meio do mês); e o retrato vazio |

**0.3 — valores exatos para a função pura** (decisão de 2027-01-01; [proposta] onde marcado; contas em `docs/resumo/tempo-novo-contas.md`).
Calendário: 1 dia = 86.400 s, 1 mês = 30 dias, 1 ano = 360 dias; 1 passo = 1 mês.

| Ritmo | 1× | 2× | 4× | passos/s em 1× |
|---|---|---|---|---|
| Longe ([proposta]) | 1 ano/s | 2 anos/s | 4 anos/s | 12 |
| Aldeia na tela ([proposta]) | 1 dia/s | 2 dias/s | 4 dias/s | 1/30 |
| **Bem perto** (decidido) | 1 dia em 2 min | 1 dia em 1 min | 1 dia em 30 s | 1/3.600 |
| Batalha na tela ([proposta]) | 1 s/s | 2 s/s | 4 s/s | 1/2.592.000 |

- **Velocidades:** só pausa, 1×, 2× e 4× ([proposta]: o 3º botão se chama "4×"). **Saem do menu 5×, 20× e Máx** (decidido). O máximo fica
  **só por dentro**, para os testes automáticos. A velocidade vale em **todas** as distâncias (hoje `time.ts` só aplica o ritmo em 1×).
- **A velocidade acelera tudo junto** (decidido): andar, trabalhar, lutar, comer e as animações (150 ms por quadro do andar em 1× = 75 ms em 2×
  = 37,5 ms em 4×).
- **Distâncias pelo zoom** (`s` = pixels de tela por pixel do chão; [proposta] do orientador): longe `s < 0,3`; aldeia na tela `0,3 ≤ s < 2`;
  bem perto `s ≥ 2`. **Bem perto também** com o interior aberto ou controlando alguém, em qualquer zoom (decidido).
- **Folga** (decidido que existe; números [proposta] minha, 10%): sobe de faixa ao passar 0,3 e 2; só desce abaixo de **0,27** e **1,8**. A função
  recebe a faixa anterior. A folga é só do ritmo: a escolha do desenho (1.5) usa `s` direto.
- **Acontecimento na tela segura o mundo** (Q2 = a): vale o ritmo **mais lento** entre os que valem agora: batalha na tela (`s ≥ 0,3`) →
  batalha; interior aberto, controlar alguém ou a visita do Dagon na tela → bem perto; senão, a faixa do zoom. [proposta] minha: longe
  (`s < 0,3`, globo limpo) a batalha não segura (é calculada no ajudante).
- **Arquivos:** `src/core/time.ts` (`Speed`, `SPEEDS`, `nextSpeed`, o ritmo em todas as velocidades, o tempo dentro do mês), `src/sim/core.ts`
  (o piso `MAQUETE_PACE` na linha ~300, `case 'pace'`, sai), `src/sim/protocol.ts` (`setPace`/`pace`), `src/app.ts` (quem calcula a distância e
  o acontecimento), `src/ui/hud.ts` (o selo e o toque que troca a velocidade), `src/ui/menu-state.ts` (saem `speed5`, `speed20`, `speedMax`;
  entra `speed4`), `src/world/disasters/meteor.ts` (`meteorFallTicks` usa 5 e 20), `src/core/geologic-time.ts` (`geologicJump` só liga em
  20× e Máx; pergunta **T3**), `src/sim/client.ts` (`setSpeed`).
- **"Medir desempenho"** (`src/app.ts`, cenários 5, 7, 10, 13, 14 e 21 em 5×, 20× e Máx): [proposta técnica] continuam rodando nessas velocidades
  **por dentro** (como os testes automáticos), para comparar com a linha de base (regra 13); entram cenários novos em 4× longe e 4× bem perto.
- **Modo de tempo geológico** (decisão de 2026-11-05: em 20× ou Máx com placas andando, zoom travado e saltos de 500/1.000 anos): sem o 20× e o
  Máx no menu, **fica sem gatilho**. O código fica como está, sem botão, até a resposta da **T3**; não trava o começo da 0.3.
- **O que pode parecer travado** (não consertar; listar, medir e mostrar ao usuário — parada de design, regra 9): **na aldeia em 1×, um passo
  (1 mês) leva 30 s de tela** (hoje 1 s); **bem perto, 1 hora**. Meteoro (`ENTRY_TICKS = 12` passos = 6 min na aldeia, 12 h bem perto), tsunami
  (+3 passos), fogo, seca, clima e marcas de desastre (1 vez por passo), o poder que "roda a partir do próximo passo". A noite na tela segue hoje um ciclo de 240 s de tempo real
  (`src/pixel/seasons.ts`), solto do relógio: fica assim no bloco 0 (pergunta T2, bloco 2).

**Arquivos que o bloco toca:**
- relógio e ajudantes: `src/core/time.ts`, `src/core/geologic-time.ts`, `src/sim/core.ts`, `src/sim/protocol.ts`, `src/sim/client.ts`, `src/sim/worker.ts`, `src/sim/geology-worker.ts`;
  novo `src/sim/battle.ts`;
- mundo: `src/world/tectonics.ts`, `plates.ts`, `ecology.ts` (só o limite), `disasters/` (só o limite e o `meteorFallTicks`), `chronicle.ts` (só o limite);
- tela: `src/app.ts` (o ritmo), `src/ui/hud.ts` (o selo), `src/ui/menu-state.ts` (as velocidades);
- novo: `src/sim/save/` (formato).

### Bloco 1 — Cena de prova com os sprites aprovados
**Começa quando:** a paleta e as limpezas aprovadas (Q4, feito), a Q15 decidida (feito) e o **lote 1 aprovado pelo usuário** (entregue na
parada do bloco 0).
**Termina com:** a cena de prova, **o lote 2 do artista e as duas aldeias e as duas cidades numeradas** (`docs/mecanicas/vilas.md` 5) entregues ao usuário. **PARAR.**

**O que é (decidido, 2027-01-01, opção a):** uma **cena de prova aberta pelo menu**, num chão firme fixo, com os lanceiros andando, atacando e
caindo, a casa com interior, o cervo, o Dagon e o **camponês e a camponesa base** (parados, já aprovados; as 12 + 12 variações entram quando
o lote 2 for aprovado). **O jogo de hoje fica igual até o bloco 2:**
a aldeia, os soldados e os bichos de hoje continuam com o desenho por código; nada de `villages.ts`, `armies.ts` ou `herds.ts` muda neste bloco.
**Homem e mulher base não aparecem** (são molde; decidido).

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 1.0 **Lote 1 do artista** (decisão de 2027-01-01): **cores de tropa azul × vermelho sobre os ORIGINAIS** dos 4 soldados (lanceiro, espadachim, arqueiro, comandante), com o **arco contornado**, nos **6 conjuntos do lanceiro** (parado, passo A, passo B, ataque, golpeado, morto); e as **versões reduzidas** (Q15) de tudo o que a cena mostra (também do camponês e da camponesa base, do cervo, da casa e do Dagon). Passa pelo **crítico** imagem por imagem (8 direções, ampliada e no tamanho real) e vai ao usuário em **lote numerado, numa folha só**; o que não chega ao nível das bases vem marcado "não consegui", com o motivo. **Entregue na parada do bloco 0.** Nada entra na cena antes da aprovação | o usuário aprova pelos números | — (é imagem) |
| 1.0b **Lote 2 do artista** ([proposta] do orientador): **12 camponeses, 12 camponesas**, o **passo B do cervo** (a partir do passo A aprovado) e as demais poses do cervo. Roupa civil em **cores apagadas**, sem o azul e o vermelho das tropas; a cor do povo só num detalhe, como o cinto. Mesmo caminho: crítico, lote numerado, usuário. E as **duas aldeias e duas cidades numeradas** (`vilas.md` 5) | o usuário aprova pelos números e escolhe uma vila | — (é imagem) |
| 1.1 Atlas com dois tamanhos de pixel (opção 7), montado por **`src/pixel/atlas.ts`**; `scripts/sprites/receber.py` só prepara os quadros (O-6). A folha 8 **não foi aprovada** na Q4: o tamanho de referência é o da decisão (pixel fino = metade do pixel do chão; casa e Dagon no pixel do chão) | os sprites aparecem no tamanho da decisão, sem suavizar | cada sprite tem o tamanho e a linha do pé esperados |
| 1.2 Teste do corpo ligado (`caca.md` 9.3) em todo quadro. O artista entrega, num **`.json` ao lado de cada conjunto**, a **caixa da cabeça do cervo** e a **máscara dos objetos soltos do morto** (O-7) | passa em todos; o morto do lanceiro passa com a máscara | o próprio teste |
| 1.3 Animação do andar: A, parado, B, parado; ~150 ms em 1×; no parado o corpo sobe **1 px fino** (O-8). Ataque: 450 + 250 ms. Golpeado: 220 ms, depois morto. **Tudo dividido pela velocidade** (2× e 4×) | a animação fica igual à aprovada | ciclo de quadros pela velocidade (função pura), em 1×, 2× e 4× |
| 1.4 Corpo caído e sangue (só desenho; a direção sai de uma conta fixa sobre o número do ser). [proposta] **botão do sangue** ligado/desligado na aba Mundo (tabela 2.1) (O-8) | a simulação não muda com o sangue ligado ou desligado | mesmo estado com e sem sangue |
| 1.5 Como os seres aparecem fora do zoom máximo (Q15 = f; casa, Dagon e cervo = opção a; decisão de 2027-01-01). Regra logo abaixo | o usuário olha na cena, nos zooms 1, 1/2, 1/4, 1/8, 1/16 e em zooms quebrados, e **nenhum contorno pisca** (critério: parado num zoom quebrado por 10 s e aproximando/afastando devagar, nenhum contorno some e volta) — **quem confere é o usuário, olhando** (O-8) | só a **escolha da versão pela escala** (função pura), para cada tipo de ser |
| 1.6 **Cena de prova** no menu ([proposta] um botão na aba Mundo, "Cena de prova"): abre um chão firme fixo com 2 fileiras de lanceiros dos dois povos andando e atacando, um caindo; a casa que abre o interior ao toque; o cervo parado e andando (passo A e B, quando aprovado); o Dagon parado; camponês e camponesa base parados (e as variações do lote 2, quando aprovadas). Fechar volta ao jogo como estava | o usuário abre pelo menu, aproxima e afasta, e vê tudo da seção 6, item 2 | a cena não muda o mundo do jogo (mesmo retrato antes e depois de abrir e fechar) |

**1.5 — regra de longe** (`s` = pixels de tela por pixel do chão; `MAX_ART_SCALE = 8`, então o pixel fino vale 4 px de tela no zoom máximo, 1 em `s = 2`):
| Ser | Original | Versão reduzida | Ponto | Nada |
|---|---|---|---|---|
| Pessoas (pixel fino) | `s ≥ 2` (até 1/4 do zoom) | `1 ≤ s < 2` (1/4 a 1/8) | `0,3 ≤ s < 1`, na cor do povo | `s < 0,3` |
| Cervo (pixel fino) | `s ≥ 2` | `1 ≤ s < 2` | `0,3 ≤ s < 1`, na cor do pelo | `s < 0,3` |
| Casa e Dagon (pixel do chão, um degrau abaixo) | `s ≥ 1` (até 1/8) | `0,5 ≤ s < 1` (1/8 a 1/16) | `0,3 ≤ s < 0,5`, na cor do telhado / do corpo | `s < 0,3` ([proposta] minha: pelo "globo limpo" do pedido) |

**Abaixo de `s = 0,3` não aparece ponto de pessoa nem de bicho: o globo continua limpo** (decidido).

**Arquivos:** `src/pixel/atlas.ts`, `sprite-grid.ts`, `renderer.ts`, `palette.ts`, `src/render/view-camera.ts`; o menu `src/ui/menu-state.ts`
(o botão da cena de prova e o do sangue); **novo** `src/pixel/proof-scene.ts` (a cena de prova; nome [proposta]) e o seu gancho em `src/app.ts`.
**Não sai nada neste bloco:** o desenho por código da pessoa sai no bloco 2, o do cervo no 3 e o do Dagon no 5 (e `stack(body, legs)` junto
com o da pessoa).

### Bloco 2 — Pessoas, aldeia, comida, casas e interiores
**Começa quando:** `pessoas.md`, `interiores.md`, `agua.md` e `vilas.md` estiverem aprovados, os sprites civis do bloco 2 também (lote 2 e as
poses), **a aldeia e a cidade escolhidas** pelo usuário, as bases de **paliçada e portão de madeira** (o de pedra já aprovado; sem base hoje: o usuário e o orientador fazem; sem elas a 2.0b
põe só a linha de posição), e as respostas Q7, Q9, Q12, Q14, A1 e T2 vierem. Os erros do 2º parecer que são deste bloco
(comida, `pessoas.md` 3.1: seca −50% e 10% mobilizados) voltam com as perguntas dele (decisão de 2027-01-01).

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 2.0a **Regra da água** num lugar só (`agua.md`): "pode construir?" com a caixa inteira e "anda ou nada?"; nadar = sprite cortado + ondinha + mais devagar; a casa coberta se perde | as pessoas, os soldados e a vila de hoje passam a perguntar à regra | caixa com 1 pixel de água (mar, rio, lago ou enchente) → não pode; toda em terra → pode; nenhum arquivo de pessoas, vilas, bichos e soldados chama `isWater` direto; "pode construir?" dá a mesma resposta com a câmera perto ou longe (sempre na grade fina) |
| 2.0b **Vila organizada** (`vilas.md`), pela vila escolhida: portão, estrada, praça, caminhos, casas viradas para a estrada, paliçada, roças fora; saem os 7 lugares fixos | a vila aparece como a escolhida, só em solo firme | nenhuma caixa de casa (aberta) encosta noutra nem pega água; mesma semente → mesma vila; a casa não muda de lugar quando a vila cresce |
| 2.0 **"A última aldeia" como mundo de teste** (R2): Vau e Alto postos, ainda sem guerra (depende de 2.0a e 2.0b) | o cenário abre com ~150 e ~500 pessoas | contagem por povo; mesma semente → mesmo cenário |
| 2.1 Pessoas do nível 1 em listas de números, no ajudante "vida e sociedade" | nascem, casam, têm filhos e morrem | em 100 anos sem guerra, as aldeias ficam de pé (5 sementes) |
| 2.2 Aldeia, casas, estoque, celeiro, produção e fome | sem colheita, a aldeia passa fome e perde gente; com colheita, ganha casa | **o balanço de `pessoas.md` 3.1 dá os estoques da tabela**; seca de −50% → fome no verão seguinte |
| 2.3 Rotina do nível 2 na tela, no ritmo da Q1 (bem perto: 1 hora do mundo = 5 s de tela em 1×); a noite na tela pela T2 | de perto, a gente faz a rotina e a ida ao campo cabe na parte do dia; ninguém some ao entrar ou sair da tela | contagem de pessoas antes e depois de mudar de nível |
| 2.4 Casa e interior no mesmo lugar (Q9); pontos, células, até 4 dentro; efeitos (comida, doença, esconderijo) | a casa não pula ao abrir; ninguém atravessa móvel; a doença passa na casa | o caminho só usa células; os efeitos são iguais de perto e de longe |
| 2.5 Notáveis (1%) com história de até 64 fatos | a ficha mostra a história | **o 65º fato tira o mais velho; nunca passa de 64** |
| 2.6 Controlar ser: entrar, andar até o ponto, tocar | o usuário anda com uma pessoa e entra em casa | — |
| 2.7 Poderes novos de pessoas e os desastres que a Q14 ligar | cada poder age como a tabela 2.1 diz | efeito de cada desastre ligado em pessoas e casas |

**Arquivos:** novo módulo de pessoas em `src/sim/` (partindo de `src/sim/t200k/people.ts`, que está no branch `teste-200mil`),
`src/world/people.ts`, `src/data/people.ts`, `src/world/create.ts`, `src/pixel/villages.ts`, `src/pixel/people-art.ts`, `src/pixel/seasons.ts`
(a noite, pela T2), `src/pixel/armies.ts` (só o `water()` trocado pela regra), `src/world/war.ts` e `src/pixel/herds.ts` (passam a perguntar à regra da água), `src/input/`, `src/ui/menu-state.ts`; **novo** a regra da água
([proposta] `src/world/water-rule.ts`).
**Sai:** os 6 bandos do começo e as pessoas como números; os **7 lugares fixos** de `villages.ts` (`HUT_SLOTS`); o desenho por código da pessoa
(`people-art.ts`) e `stack(body, legs)`, onde entra o sprite aprovado (vindos do bloco 1).

### Bloco 3 — Cervo e caça
**Começa quando:** `caca.md` (com a seção 4.5 refeita para o tempo novo), as poses do cervo (lote 2) e a Q5 estiverem aprovados.

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 3.1 Cervo pela Q5 (indivíduo ou número), com os totais novos (`caca.md` 7.2); as outras espécies desligadas | cervos perto do total, sem frações; as 2 manadas do cenário | 1.000 anos sem o cervo sumir (5 sementes) |
| 3.2 Caça humana simples, com a arma da Idade Média; a comida entra no estoque | na tela, um caçador mata um cervo | a conta da caça bate com o que a tela mostrou |
| 3.3 O corpo aparece onde a caça não é animada (não existe mais o 5×; a regra nova sai de `caca.md` 4.5, refeita com as perguntas do bloco 3), no lugar de "sair" | nenhum bicho some sem corpo | **toda morte de bicho cria um corpo (as contagens batem)** |

**Arquivos:** `src/world/ecology.ts`, `species.ts`, `src/pixel/herds.ts`, `beasts.ts`, `beasts-art.ts`.
**Sai:** `TUNE` e a perseguição de 9 s; o desenho por código do cervo (vindo do bloco 1).

### Bloco 4a — Guerra: decisão, marcha e batalha
**Começa quando:** `guerra.md` 7.7 e `guerra-decisao.md` estiverem aprovados, junto com a Q3 e os sprites do bloco 4a (poses do artista, em lote).

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 4.1 Tensão, escada e decisão (`guerra-decisao.md` 5); incursão no começo do cenário | Alto passa da incursão ao golpe limitado | o exemplo 1 de Huang dá os valores da tabela; as 20 sementes do cenário (`cenario-ultima-aldeia.md` 2.1) |
| 4.2 Mobilização e marcha. **Na tela, a marcha anda em passos de dia** (O3); de longe, no passo do mês | os soldados saem do trabalho e marcham sem saltos; a comida cai | **10% mobilizados → a produção cai como no balanço 3.1**; a posição no fim do mês é igual de perto e de longe |
| 4.3 Batalha: cada soldado; um acerto mata; chances de 4.8.1 e da Q3; formação, carga e fuga (7.7) | a batalha de 25 × ~30 dura 2–5 min de tela em 1× (metade em 2×, um quarto em 4×) | **duração pelo relógio da batalha ≥ 2 min** nas 20 sementes; o mesmo resultado de perto, de longe em 1× e no máximo interno dos testes |
| 4.4 **Enquanto o resultado não entra** (até ~30 s de tela, de longe), a ficha mostra "batalha em curso" com as contas vivas do relógio da batalha; a Crônica avisa "começou" na hora e "terminou" junto com o resultado (R9) | a data e a ficha nunca mostram um resultado que ainda não entrou | a ordem dos avisos (função pura) |

### Bloco 4b — Guerra: fim, ocupação e restos
**Começa quando:** o bloco 4a estiver testado pelo usuário e os sprites do bloco 4b aprovados.

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 4.5 Fim: moral, recuo, rendição, paz (os povos decidem; deus oferece) | a guerra acaba sem o jogador | — |
| 4.6 Ocupação com resistência (4.11) | revoltas pequenas em Vau ocupado | a fórmula dá as chances do exemplo 1 (~22% de revolta em 11 anos) |
| 4.7 Restos: corpos, cova, casa queimada; Crônica | os restos ficam o tempo proposto | **o corpo fica 30 dias do mundo e depois some; a casa queimada fica até ser refeita** |

**Arquivos do 4a e do 4b:** `src/world/war.ts`, `src/data/war.ts`, `src/world/polity.ts`, `src/pixel/armies.ts`, `war-art.ts`, `fx.ts`.
**Sai:**
- as perdas agregadas (`battle`) e a declaração com 30% de chance;
- a dissuasão atômica e o bombardeio sorteado (`bombChance`);
- a trégua de 40 e o cansaço de 25 como regra fixa (ficam só como ponto de partida, G19).

### Bloco 5 — Dagon
**Começa quando:** `dagon.md`, os sprites do bloco 5 e as respostas Q10, Q11 e **T1** (a noite do Dagon e a luta contra ele) estiverem aprovados.

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 5.1 Um Dagon: pôr, subir, ir ao monólito, abraçar uma noite, voltar; o monólito fica | o usuário põe o Dagon e vê a visita inteira, no ritmo da Q2 e da T1 (hoje: noite de 60 / 30 / 15 s em 1× / 2× / 4×) | sempre um só no mundo |
| 5.2 Sanidade: foge, culto, ataca, enlouquece | quem viu reage; o culto aparece no monólito | as reações seguem os limiares de `dagon.md` 5 |
| 5.3 Atacar o Dagon (Q11) e aparecer sozinho (Q10); no cenário, a visita certa entre os anos 2 e 5 | — | **10 acertos → volta ao mar; 40 na mesma visita → morre (se a Q11 der (a)); sozinho: 1 em 20 por ano (10.000 anos sintéticos dão 5% ± 1); cenário: a visita cai entre os anos 2 e 5 em todas as sementes** |
| 5.4 Som grave do Dagon (sintetizado; obedece ao botão Som) | ouve-se quando ele está na tela | — |

**Arquivos:** `src/world/species.ts`, `src/data/mythics.ts`, `src/world/ecology.ts` (`stepMythics`), `src/pixel/mythic-art.ts`.
**Sai:** "Dagon e os Abissais" como um ser só; os poderes reprovados dos míticos do modo contínuo; o desenho por código do Dagon (vindo do bloco 1).

### Bloco 6 — Crônica, "por quê?", salvar e o cenário
**Começa quando:** `cronica.md`, `salvar.md` e `cenario-ultima-aldeia.md` estiverem aprovados.

| Tarefa | Pronto quando | Teste |
|---|---|---|
| 6.1 Crônica que chama e histórias ligadas; "ir ver" obedece à Q2 | no cenário, os avisos chamam para a guerra e o Dagon, sem inundar | limite de avisos por tempo (função pura) |
| 6.2 "Por quê?": a causa guardada por quem decide, até 3 linhas | toda morte, guerra, batalha e visita do Dagon tem causa | a causa bate com os números da decisão, por tipo |
| 6.3 Salvar, carregar, salvar sozinho, exportar, importar, versão | o usuário salva, fecha, abre e continua | **carregado = sem salvar, byte a byte** (`salvar.md` 7) |
| 6.4 O cenário no "novo mundo", com os objetivos | escolher o cenário abre Vau e Alto prontos | as 20 sementes |

**Arquivos:** `src/world/chronicle.ts`, `src/ui/chronicle-panel.ts`, `src/ui/menu-state.ts`, `src/world/create.ts`, `src/sim/save/`.
**Sai:** o tipo `dissuasao` da Crônica. O texto de cada tipo é revisto para a Idade Média.

## 5. Orçamento de desempenho
**Metas do `CLAUDE.md` (regra 6), todas valem:**
- 60 fps de média, mínimo ≥ 50, nenhum quadro > 50 ms;
- geração ≤ 1,5 s (primeira abertura ≤ 2,5 s);
- recomposição ≤ 1 s, sem o relógio esperar;
- globo ≤ 8 ms de GPU;
- memória do jogo ≤ 400 MB.

O "Medir desempenho" do notebook decide.

**O que o teste das 200 mil já mediu** (`docs/testes/200mil-oficial/resumo.md`; a fatia usa ~650 pessoas, muito abaixo):
| Parte | Medido | Limite | Na fatia |
|---|---|---|---|
| Ano de todas as pessoas (200 mil) | 13,7 ms | 30 ms | ~0,05 ms |
| Pior passo da parte das pessoas | 2,7–9,8 ms | 16 ms | desprezível |
| **Pior passo inteiro do relógio** | **~168–198 ms; sem pessoas ~178 ms** | 16 ms | **bloco 0** |
| Rotina de 2.000 na tela, por passo | 0,14 ms (pior 1,6) | 2 / 8 ms | ~120 na tela |
| Combate de perto, por passo (1.000) | 0,58 ms (pior 4,1) | 4 / 8 ms | 55–80 soldados |
| Desenhar 1.000 | 0,07 ms | 3 ms | — |
| Batalha de 1.000 de longe | 123–143 ms no ajudante; pior fatia 5 ms | 1.000 / 8 ms | — |
| Recomposição | pior 903 ms (sem pessoas 906) | 1.000 ms | sem mudança |
| Memória a mais das pessoas | 3,8–19,4 MB | 100 MB | < 1 MB |

**Pendente:** fps, pior quadro e GPU na tela real (`npm run t200k:tela`, com o usuário).

**Risco maior:** não são as pessoas, e sim o passo do relógio e a memória do jogo de hoje (bloco 0). A base sem pessoas, 1.195 MB, é o PSS do
Firefox inteiro, não a "memória do jogo" da meta; o bloco 0.2 mede do jeito certo.

## 6. O que o usuário testa no notebook
No fim de cada bloco: a prévia publicada, o link e a lista numerada (o que fazer, o que deve aparecer, o que seria defeito), mais o "Medir desempenho".

1. **Bloco 0:** ler a tabela de 0.1a. O menu de tempo tem só pausa, 1×, 2× e 4×. Longe, na aldeia e bem perto, **nas três velocidades**: nenhum
   engasgo. Aproximar a câmera muda o ritmo (longe → aldeia em `s` 0,3 → bem perto em 2) e o selo mostra o ritmo; ficar mexendo o zoom perto do
   limite não troca o ritmo a toda hora (folga). Ver a lista do que "parece travado" na aldeia (1 mês = 30 s em 1×) e bem perto (1 mês = 1 hora). **Defeito:** engasgo, data parada sem motivo,
   ritmo indo e voltando no limite. Na mesma parada: **o lote 1 do artista**, pelos números.
2. **Bloco 1:** abrir a **cena de prova** pelo menu. Ver lanceiros dos dois povos andando, atacando e caindo; a casa abrindo o interior; o cervo;
   o Dagon; camponês e camponesa base (e as variações do lote 2, se já aprovadas). Aproximar e afastar: zooms 1, 1/2, 1/4, 1/8, 1/16 e quebrados; abaixo de 0,3, nenhum ponto.
   Nas três velocidades, a animação acelera junto. Fechar a cena e ver o jogo igual ao de antes. **Homem e mulher base não aparecem.**
   **Defeito:** sprite borrado, pé fora do chão, cor diferente da aprovada, contorno piscando (critério do 1.5), ponto no globo, o jogo mudado
   depois de fechar a cena. Na mesma parada: **o lote 2, as duas aldeias e as duas cidades**, pelos números.
3. **Bloco 2:** abrir o cenário e seguir um dia em Vau. Abrir uma casa com gente dentro. Controlar alguém, comer e dormir. Pôr seca em Vau e
   ver a fome chegar. **Defeito:** gente sumindo, atravessando parede ou com rotina sem sentido; fome sem seca.
4. **Bloco 3:** ver um cervo caçado perto de Vau; afastar para a aldeia na tela em 4× e ver o corpo onde a caça não foi animada. **Defeito:** pescoço quebrado, bicho sumindo.
5. **Bloco 4a:** ver a incursão; seguir a marcha; assistir ao golpe de Alto inteiro, de perto (~3–4 min em 1×); afastar a câmera no meio e ver
   "batalha em curso". **Defeito:** batalha de menos de 2 min ou que não acaba; resultado diferente ao afastar; marcha aos saltos.
6. **Bloco 4b:** ver o fim, a ocupação ou a paz, e os restos; tocar "por quê?". **Defeito:** corpos sumindo antes do tempo; paz sem motivo.
7. **Bloco 5:** pôr o Dagon na costa; ver quem foge, quem fica e quem ataca; voltar anos depois ao monólito.
8. **Bloco 6:** jogar "A última aldeia" por 30 min; salvar, fechar e abrir; exportar e importar; ver se os avisos chamam na hora certa.

**Critério "diverte" para passar de camada** ([proposta]; o usuário decide): depois de jogar o cenário por pelo menos 1 hora, em 2 dias, o
usuário responde sim às três perguntas:
1. Quis ver o que acontecia depois, sem ser obrigado?
2. Lembrou de pelo menos uma pessoa ou fato pelo nome?
3. Quis jogar de novo, com outra semente ou outro objetivo?

Se alguma for "não", a próxima camada espera e o que faltou vira tarefa.

## 7. Perguntas abertas
Vêm no máximo 5 por vez (regra do usuário). A antiga Q0 ("aprova a fatia?") saiu (R7): aprovar esta especificação já é essa resposta.

### 7.1 As 5 que travam os blocos 0 e 1 🔒
**🔒 Q13. Teste das 200 mil: seguir?**
**Resposta (2027-01-01): (a) SEGUIR.** (O "Máx" das opções é, desde o tempo novo, só o máximo interno dos testes.)
O critério "sem vazamento" reprovou (+64% em 1.000 anos). Mas a memória das pessoas sobe e volta a cair; quem cresce é o jogo sem pessoas
(uma rodada só, com ruído de ±150 MB).
- (a) ⭐ **SEGUIR**, com a mesma regra do critério 3.3 (vale a parte das pessoas). O bloco 0 mede a memória do jogo e conserta o passo que a
  fatia sente. O Máx com placas a 100% e o crescimento em séculos viram conserto obrigatório na fila, antes de sair da fatia, e a meta da
  regra 6 fica como está. Custo: menor; a fatia começa antes.
- (b) SEGUIR, mas o bloco 0 só fecha com tudo da regra 6 atendido, inclusive o Máx com placas a 100%. Custo: bloco 0 maior, prazo incerto.
- (c) Refazer antes o teste de memória, com 4.000 anos e 3 rodadas. Custo: ~1 dia de notebook parado.
- (d) PARAR e trazer as saídas (teto menor de pessoas, outro motor). Custo: a fatia recomeça do zero.

**🔒 Q1. Tempo de perto × rotina** (`pessoas.md` 5):
**Resposta (2027-01-01): (d).**
**Mudada em 2027-01-01 (respostas ao 2º parecer):** só **três velocidades e a pausa**; saem 5×, 20× e Máx do menu. Bem perto, no interior ou
controlando: **1 dia em 2 min, 1 min ou 30 s** (substitui "1 dia em ~4 min"). A velocidade acelera tudo junto. [proposta] longe 1/2/4 anos/s,
aldeia 1/2/4 dias/s, batalha 1/2/4 s/s; limites 0,3 e 2, com folga. Valores no bloco 0.3; contas em `docs/resumo/tempo-novo-contas.md`.
O texto das opções abaixo fica como estava (registro).
- (a) 1 dia/s: as pessoas disparam e a luz pisca.
- (b) Rotina "representativa".
- (c) 1× de perto = 1 dia em ~4 min.
- (d) ⭐ **Ritmo pela distância:** longe 1 ano/s; aldeia na tela 1 dia/s; bem perto, no interior ou controlando, 1 dia em ~4 min; batalha
  1 s/s. Muda o "controlar ser a 1 dia/s" do item 8.
- (e) Como (d), mas controlar ser fica em 1 dia/s.

**🔒 Q2. O que segura o relógio** (junta a G22 e o O3: a batalha e os acontecimentos curtos, que a 1 dia/s somem — o Dagon em meio segundo,
a marcha aos saltos, o "ir ver" chegando tarde):
**Resposta (2027-01-01): (a).**
- (a) ⭐ **Um relógio só, e o acontecimento na tela segura o mundo no ritmo dele.** Vale para o que está na tela ou o que o jogador foi ver
  por "ir ver": batalha a 1 s/s; a visita do Dagon no ritmo "bem perto" (uma noite ≈ 2 min com o tempo antigo; **com o novo, 60 / 30 / 15 s**,
  pergunta T1); a marcha em passos de dia. Afastar a câmera
  solta. Custo: pequeno (já é a regra da batalha); o mundo fica lento enquanto se olha.
- (b) A data segue e o acontecimento é resolvido "num instante". Custo: nenhum; a batalha longa e o Dagon não se veem.
- (c) Pausa automática nos acontecimentos que chamam, desligável. Custo: pequeno; interrompe o jogador.
- (d) O acontecimento ganha um tempo fixo de tela (ex.: 30 s) em câmera lenta e o mundo espera. Custo: médio; a batalha longa fica curta.
- (e) Só segura se o jogador tocar "acompanhar" no aviso. Custo: pequeno; quem não toca perde o acontecimento.

**🔒 Q4. Paleta e limpezas** (3.2; o bloco 1 usa logo depois do 0, e aprovar leva tempo):
**Resposta (2027-01-01): aprovados paleta, mulher, cervo, Dagon, casa, arco, interior e cores de tropa; REPROVADA a troca de mão.**
- (a) ⭐ Aprovar a paleta e as limpezas agora, folha por folha.
- (b) Só a paleta agora; as limpezas no bloco 1.
- (c) Usar os originais sem limpeza.
- (d) Refazer as limpezas que você apontar.

**🔒 Q15. Como os seres aparecem longe do zoom máximo** (O9). Na opção 7, abaixo de **1/4** do zoom (conta corrigida pelo usuário: no máximo 4 px de tela por pixel fino,
na metade 2, em 1/4 1), o pixel fino fica menor que 1 pixel de tela: o contorno some e pisca. Decisão visual (regra 14); **a imagem de cada opção vem depois, do artista**.
**Resposta (2027-01-01): (f)** — [proposta] original até 1/4, reduzida de 1/4 a 1/8, ponto abaixo; mostrar antes em 1, 1/2, 1/4, 1/8, 1/16 e zooms quebrados.
**Completada em 2027-01-01 (respostas ao 2º parecer):** casa, Dagon e cervo = opção (a): casa e Dagon um degrau abaixo (original até 1/8,
reduzida de 1/8 a 1/16, ponto na cor do telhado/corpo); cervo como as pessoas, ponto na cor do pelo. **Abaixo de `s = 0,3`, nenhum ponto de
pessoa nem de bicho.** Tabela no bloco 1.5. As opções abaixo são o texto da pergunta (a (a) e a (f) foram acertadas à resposta).
- (a) Versão reduzida de cada sprite, no pixel do chão, feita pela ferramenta e limpa à mão, aprovada por você; usada de 1/4 a 1/8 do zoom
  (casa e Dagon: de 1/8 a 1/16). Custo: dobra as folhas para aprovar; desempenho igual.
- (b) Redução automática fixa (vizinho mais próximo, que guarda o contorno), sem limpeza. Custo: nenhum trabalho; perde detalhe e pode
  comer o olho ou a lança.
- (c) Abaixo de um zoom, cada ser vira um ponto de 1–2 px na cor do povo (a multidão vira mancha viva). Custo: pequeno; o mais leve.
- (d) Abaixo de um zoom, os seres somem; ficam a aldeia, a fumaça e a marca da batalha. Custo: nenhum; longe não se vê gente.
- (e) Redução suavizada (média das cores). Custo: pequeno; **quebra a regra "nada é suavizado"** da folha 8.
- (f) ⭐ **Original até 1/4, (a) de 1/4 a 1/8 e (c) abaixo de 1/8** (e nada abaixo de `s = 0,3`). Custo: as folhas reduzidas para aprovar e um ponto por ser; nenhum pisca.

### 7.2 Depois (travam blocos seguintes; vêm em lotes de até 5)
- **Q7. Rebanho** (bloco 2):
  - (a) ⭐ número da aldeia (38 cabeças em Vau), sem desenho e fora de "bem menos bicho";
  - (b) desenhado (pede ovelha e boi);
  - (c) fica para a próxima camada (a comida perde ~3%);
  - (d) desenhado e contando como bicho.
- **Q9. Interior de frente mais largo que a casa** (bloco 2):
  - (a) aceitar o beiral;
  - (b) ⭐ você gera de novo o interior de frente;
  - (c) usar o interior de lado em todas as vistas;
  - (d) sombra do beiral pelo jogo;
  - (e) cortar (corta a cama).
- **Q12. Cenário começa com gente × "pessoas só depois que eu ponho"** (bloco 2, como mundo de teste):
  - (a) ⭐ escolher o cenário conta como pôr;
  - (b) casas vazias, você põe;
  - (c) só os líderes;
  - (d) exceção só no cenário.
- **Q14. Poderes da fatia** (2.1; bloco 2). Quais desastres de hoje entram:
  - (a) ⭐ **só seca, incêndio e raio** (o raio acende incêndio; cada um com efeito em casa e gente);
  - (b) só seca;
  - (c) todos os de hoje, com efeito em pessoas, que é trabalho em cada um;
  - (d) seca, incêndio, raio, enchente e terremoto.

  E os poderes novos: (e) ⭐ botões numa aba nova, "Povos", no menu atual; (f) dentro da aba "Vida".
- **Q5 (C-1). O bicho é um indivíduo?** (bloco 3):
  - (a) ⭐ sim, também de longe (derruba a aprovação de 2026-11-06 para os bichos);
  - (b) números inteiros por região;
  - (c) como hoje;
  - (d) indivíduo só de perto.
- **Q6 (C-10). Quem faz as poses do cervo** (bloco 3) — **respondida pela decisão de 2027-01-01:** o passo A veio do usuário (aprovado) e
  o artista faz o passo B e as demais poses (lote 2). Opções de antes, como registro:
  - (a) ⭐ você no Gemini;
  - (b) o artista;
  - (c) só mover o sprite;
  - (d) uma mistura.
- **Q3 (G23). Cadência do golpe** (bloco 4a):
  - (a) ⭐ frequente, com chance baixa (lança a cada 2 s, 2%). É a base da conta de 7.7, "Quanto dura";
  - (b) raro, com chance alta (2 por minuto, 25%): dá duração parecida;
  - (c) meio-termo;
  - (d) duelo de 10–30 s;
  - (e) guarda que quebra.
- **Q10. Dagon aparece sozinho?** (bloco 5):
  - (a) só por deus;
  - (b) ⭐ também sozinho, num monólito, em lua minguante, 1 em 20 por ano, desligável;
  - (c) só no cenário;
  - (d) em qualquer costa, raro;
  - (e) cada visita deixa um monólito.
- **Q11. Dagon pode morrer?** (bloco 5):
  - (a) ⭐ sim, com 40 acertos (10 o fazem voltar ao mar);
  - (b) nunca;
  - (c) só com arma moderna;
  - (d) volta outro em 100 anos;
  - (e) não pode ser ferido.
- **T1. Quanto dura a visita do Dagon na tela, e a luta contra ele** (bloco 5): opções (a) a (e) com custo em
  `docs/resumo/tempo-novo-contas.md` 9. Hoje: noite de 60 / 30 / 15 s em 1× / 2× / 4×; lutar contra ele (relógio da batalha) faria a noite
  durar 12 h de tela, e os acertos de uma noite inteira (~430 por lanceiro) tornam os "10 e 40" fáceis demais.
- **T2. A noite na tela com o tempo novo** (bloco 2; a noite de hoje é um ciclo de 240 s de tempo real, `src/pixel/seasons.ts`, solto do relógio).
  Na aldeia na tela (1 a 4 dias/s), uma noite ligada ao relógio escureceria 1 a 4 vezes por segundo:
  - (a) ⭐ **bem perto, a noite segue o dia do mundo** (escuro de 36 / 18 / 9 s em 1× / 2× / 4×); **na aldeia e longe, sem noite** (luz do meio
    do dia). Custo: pequeno; ao afastar, a tela clareia de uma vez;
  - (b) bem perto segue o dia do mundo; na aldeia fica o ciclo de tempo real de hoje (240 s). Custo: pequeno; na aldeia a noite não bate com a rotina;
  - (c) a noite segue sempre o relógio, também na aldeia (pisca). Custo: nenhum; a luz pisca 1 a 4 vezes por segundo;
  - (d) bem perto segue o dia; na aldeia, a luz mostra a média do dia, mais escura no inverno. Custo: pequeno; sem noite na aldeia, mas com estação;
  - (e) bem perto segue o dia; ao passar para a aldeia, a luz esmaece em 2 s para a do meio do dia. Custo: pequeno; como (a), sem o salto.
- **T3. O modo de tempo geológico sem 20× e Máx** (bloco 0; não impede a 0.3 de começar). Hoje ele só liga em 20× ou Máx com as placas
  andando (decisão de 2026-11-05: zoom travado, data em saltos de 500/1.000 anos):
  - (a) ⭐ **sai da fatia** (o código fica, sem gatilho; volta com as eras e a geologia depois). Custo: nenhum; na fatia não se vê a deriva longa;
  - (b) **botão próprio** na aba Geologia ("tempo geológico"), fora das 3 velocidades. Custo: pequeno; mais um botão;
  - (c) liga **em 4× longe com as placas andando**. Custo: pequeno; o 4× longe deixa de ser 4 anos/s quando há placas;
  - (d) **só por dentro** (testes e "Medir desempenho"). Custo: nenhum; o jogador nunca vê;
  - (e) liga ao **afastar até o globo inteiro** com as placas a 100%, em qualquer velocidade. Custo: pequeno; liga sem o jogador pedir.
- **A1. Até quanto um ser de terra atravessa a nado** (bloco 2, tarefa 2.0a): opções em `mecanicas/agua.md` 9 (⭐ só rio e vau, ~20 px do chão).
- **Q8 (C-11). Origem de ovelha e boi** (não trava a fatia): ⭐ muflão e auroque selvagens + nascem num povo e se espalham.
- **Seguem com a sugestão até a camada delas:**
  - G1–G21 e G3b (`guerra.md` 11);
  - D3–D8 (`guerra-decisao.md` 14);
  - C-2 a C-9 e C-12 (`caca.md` 10);
  - D6 (flecha), junto com os sprites do bloco 4a.

## 8. Contradições que a fatia carrega
- Controlar ser a 1 dia/s (item 8) × a rotina, a noite e "dormir até de manhã" → Q1 = (d): controlar passa a 1 dia em ~4 min (2027-01-01) e,
  com o tempo novo, a **1 dia em 2 min, 1 min ou 30 s** (2027-01-01, respostas ao 2º parecer).
- A noite de hoje é de tempo real (240 s) × o dia do mundo bem perto → T2 (bloco 2).
- A luta contra o Dagon no relógio da batalha × a noite dele → T1 (bloco 5).
- Os 7 lugares fixos de `villages.ts` × a vila organizada → `vilas.md`, bloco 2.0b.
- Cada sistema decide "é água" sozinho (`isWater` em vários arquivos, `water()` em `armies.ts`) × a regra única → `agua.md`, bloco 2.0a.
- "Pessoas só depois que eu ponho" × cenário que começa com gente → Q12.
- Bicho indivíduo de longe × "de longe, números" (2026-11-06) → Q5.
- Meta de memória ≤ 400 MB × PSS do Firefox de ~1,2 GB medido sem pessoas → Q13 e bloco 0.2.
- `MAQUETE_PACE` (1 mês/s) no código × a decisão de tempo de perto longo → bloco 0.3.
- O cenário dizia "nenhum poder novo", mas o menu de hoje não tem poderes de guerra, de dom nem "controlar ser" → 2.1 e Q14.
- Código do modo contínuo que sai:
  - as perdas agregadas e a dissuasão (`war.ts`);
  - "Dagon e os Abissais" (`species.ts`);
  - os poderes dos míticos;
  - os bandos (`people.ts`);
  - o desenho por código;
  - `dissuasao` na Crônica.

## 9. Parecer do crítico → onde e como foi resolvido
| Item | Onde | Como |
|---|---|---|
| O1 batalha sem gente | `cenario-ultima-aldeia.md` 2, 2.1 e 9; `guerra.md` 7.7, item 5b ("Quanto dura") | Vau ~150 e Alto ~500 com governo militar (5% = 25); golpe de 25 × ~30, guerra aberta de 50 × ~25; a conta mostra que as 2–3 fileiras dão ~3,5–4 min; teste das 20 sementes (batalha de ≥ 50 e ≥ 2 min) |
| O2 comida | `pessoas.md` 3 e 3.1; cenário 2; bloco 2.2 | lavoura de 1.400 por ano, criança come a metade, celeiro de 12 meses, estoque inicial de 7 meses nos dois docs; produção de 1,8× o consumo; balanço mês a mês como teste |
| O3 acontecimentos curtos | Q2 (junta a G22); bloco 4.2; cenário 2; `dagon.md` 4 | pergunta com 5 opções (⭐ o acontecimento na tela segura o relógio); marcha em passos de dia; visita certa do Dagon entre os anos 2 e 5 |
| O4 travas por bloco | seção 4 ("Começa quando"); 3.3 na ordem dos blocos | cada bloco diz a mecânica, os sprites e as perguntas que precisa |
| O5 lista de sprites | 3.1, 3.2 e 3.3 | o lanceiro não está completo; o andar com a mão certa já está feito (aguarda); o golpeado e o morto não precisam; ataque na 4ª e na 8ª pelo Gemini; aviso "norte/sul olhando de lado" — **superado em 2027-01-01** (troca de mão reprovada; originais) |
| O6 histórico | — | corrigido pelo coordenador |
| O7 bloco 0 | bloco 0 (0.1a, 0.1b, 0.2); `bugs.md` | medir primeiro; consertar só o que a fatia sente; não refazer o que os blocos 3 e 6 trocam; números oficiais no `bugs.md`, sem apagar o registro antigo |
| O8 lógica sem teste | 2.5, 3.3, 4.2, 4.7 e 5.3 | um teste para cada um |
| O9 sprites fora do zoom máximo | Q15; bloco 1.5 | 6 opções; a imagem vem do artista |
| O10 poderes do menu | 2.1; Q14; cenário 4 | tabela ligado/desligado; pergunta dos desastres e dos botões novos |
| R1 retrato e causa desde cedo | bloco 0.5 e regra da seção 4 | formato e campo de causa no bloco 0; cada bloco guarda a sua parte |
| R2 cenário como mundo de teste | bloco 2.0 | — |
| R3 memória | bloco 0.2; Q13; `bugs.md` | medir a memória do jogo com coleta forçada; séculos na fila |
| R4 dividir o bloco 4 | blocos 4a e 4b | — |
| R5 começo parado | cenário 2 e 2.2 | tensão em 1,0, incursão nos 2 primeiros meses, caminho "Paz" escrito |
| R6 mundo vazio | cenário 2; 3.1 | 2 manadas de cervo; só o cervo; sem lobo e urso |
| R7 perguntas | 7 | a Q0 saiu; a Q4 marcada para o bloco 1; só 5 travam |
| R8 ordem no cabeçalho | cabeçalho | — |
| R9 resultado que atrasa | bloco 4.4 | "batalha em curso" na ficha; avisos "começou" e "terminou" |
| R10 unidade do rebanho | `pessoas.md` 3; `caca.md` 7.4 | 60 rações por cabeça por ano; 1 pastor para 10 cabeças |
| Detalhe: "12 míticos" | seção 1 | 14 |
| Detalhe: exemplo fora da era | `cronica.md` 4 | exemplo medieval ("A terra do rio") |
| Detalhe: "ergue um monólito" | `dagon.md` 4 | marcado como [proposta] de jogo, que não está no conto |
| Detalhe: som do Dagon | bloco 5.4 | tarefa própria |

### 9.1 2º parecer do crítico (2027-01-01) → onde e como
| Item | Onde | Como |
|---|---|---|
| A 0.3 sem valores | bloco 0.3; Q1 (mudada) | tabela de ritmo em 1×, 2× e 4× por distância; limites 0,3 e 2 com folga (0,27 e 1,8); prioridade do acontecimento; arquivos (`time.ts`, `core.ts` ~300, `protocol.ts`, `app.ts`, `hud.ts`, `menu-state.ts`, `meteor.ts`) |
| B artista sem parada | bloco 1, tarefas 1.0 e 1.0b; "Termina com" dos blocos 0 e 1 | lote 1 na parada do bloco 0; lote 2 e aldeias/cidades vilas na parada do bloco 1; crítico e lote numerado; nada entra antes |
| C moldes na aldeia | bloco 1 (texto e "Não sai nada"); seção 6 item 2 | homem e mulher base não aparecem; o desenho de hoje fica até o bloco 2 |
| D sem lugar para lanceiro e casa | bloco 1.6 (cena de prova); arquivos do bloco 1 | cena de prova pelo menu; o jogo de hoje fica igual |
| E 1.5 só pixel fino | bloco 1.5 (tabela) | pessoas e cervo mudam em `s` 2 e 1; casa e Dagon em 1 e 0,5; nada abaixo de 0,3; "não pisca" pela olhada do usuário, com critério |
| O-1 | 0.2 | > 400 MB é parada obrigatória |
| O-2 | `docs/bugs.md` | "conserto obrigatório na fila antes de sair da fatia" |
| O-3 | 0.1b, 0.4 | sem "na batalha" no bloco 0; `t200k/battle.ts` → `src/sim/battle.ts` |
| O-4 | 0.5; `mecanicas/salvar.md` | "fato" definido; tempo dentro do mês; ida e volta com retrato não vazio |
| O-5 | 0.3 | `src/sim/protocol.ts` na lista |
| O-6 | 1.1; 3.2 | atlas em `src/pixel/atlas.ts`; `receber.py` só prepara; folha 8 não aprovada |
| O-7 | 1.2 | `.json` do artista com a caixa da cabeça do cervo e a máscara do morto |
| O-8 | 1.3, 1.4, 1.5; tabela 2.1 | 1 px fino; botão do sangue [proposta]; "não pisca" pelo usuário |
| O-9 | 3.2; Q15 (a) e (f) | título e mão certa reescritos; opções acertadas |
| Erros dos blocos 2–6 (comida, "50+", `dagon.md:34`, 4.8.0, tab. 9, "~360×") | comida e "50+": voltam com as perguntas dos blocos 2 e 4a (decisão de 2027-01-01); os de tempo: `pessoas.md`, `guerra.md`, `dagon.md` corrigidos | — |
