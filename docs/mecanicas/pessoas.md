# Mecânica: Pessoas uma a uma (o que a fatia precisa)

**Situação:** proposta do mecanicista (2026-12-31, etapa (c) parte 2). **Aguardando aprovação do usuário.** Só o que a fatia jogável usa;
o resto das pessoas do pedido (classes completas, dons, megacorporação, religiões reais) fica para as próximas camadas.
**Base (decidido):** pedido de 2026-12-31, item 8 PESSOAS (só existem depois que o usuário põe; cada pessoa simulada, teto de 200 mil,
três níveis: todos / quem está na tela / notáveis; rotina, ambição, relações simples, sentimentos que são buffs e debuffs; a cor não define
capacidade; controlar ser a 1 dia por segundo); entrada "Mudança na ordem: uma fatia jogável primeiro" (dois povos na Idade Média, rotina
simples, comida, casas e aldeia); entradas dos interiores (`interiores.md`). **Medido:** teste das 200 mil (`docs/testes/200mil-resultado.md`,
protótipo `src/sim/t200k/people.ts` no branch `teste-200mil`).

## 1. O que é e para que serve
Cada pessoa é uma só: nome, idade, família, casa, trabalho, fome, saúde, humor. **Experiência:** o jogador chega perto de uma aldeia e vê
gente acordando, indo para o campo, comendo junto, conversando; afasta a câmera e vê a aldeia crescer ou passar fome; volta e reconhece
alguém (o ferreiro que perdeu o filho na guerra). A guerra e o Dagon doem porque tiram **essas** pessoas.

## 2. Os três níveis (decidido), como o protótipo mediu
| Nível | Quem | O que faz | Quando | Medido (rodada oficial) |
|---|---|---|---|---|
| 1 — todos | toda pessoa viva | come, envelhece, trabalha (produz comida), casa, tem filho, crê, adoece, morre | o ano de cada pessoa **repartido nos 12 passos do mês** (1/12 das pessoas por passo), no ajudante "vida e sociedade" | 13,7 ms por ano com 200 mil (limite 30); memória a mais 3,8–19,4 MB |
| 2 — na tela | quem está à vista de perto | rotina do dia (seção 4), andar, conversar, entrar em casa | passo de tela (o protótipo usa 10 por segundo) | 2.000 pessoas: 0,14 ms por passo (pior 1,6) |
| 3 — notáveis | ~1% (líder, comandante, quem viu o Dagon, herói, quem o jogador favoritou ou controlou) | história guardada (até 64 fatos: nasceu, casou, filho, perdeu alguém, lutou, enlouqueceu) | a cada fato | incluso nos números acima |

- **Passar de nível:** quem entra na tela ganha posição e tarefa tiradas do nível 1 (onde mora, o que faz); quem sai volta ao nível 1 sem
  perder nada. **O nível 2 nunca decide nascimento nem morte sozinho**, salvo o que acontece de fato na tela (golpe de guerra, Dagon, bicho
  bravo) — e isso vale para a conta (mesma regra da caça C-2 (a) e da guerra: o que se vê aconteceu).
- **Colunas por pessoa** (do protótipo, ~46 bytes com notáveis e aldeias): idade, sexo, povo, aldeia, **casa** (novo), fome, saúde, crença,
  trabalho, humor, cônjuge, mãe, posição, notável. [proposta] mais: pai, ambição (0–3), medo (sanidade, `dagon.md`), soldado (unidade).

## 3. Aldeia, casa e comida (proposta; números de jogo, sem fonte, a calibrar)
- **Na fatia:** dois povos, cada um com **2 aldeias de ~50–80 pessoas** [proposta] (total ~250; bem abaixo do teto). No cenário
  (`cenario-ultima-aldeia.md`) os números são os dele (2ª versão: Vau ~150 e Alto ~500, para caber uma batalha grande).
- **Casa medieval** (sprite aprovado): mora uma família, **até 6 pessoas** [proposta]; dentro cabem 4 ao mesmo tempo (`interiores.md`).
  Aldeia cresce uma casa quando uma família nova não cabe (leva **1 estação** de trabalho de 2 adultos [proposta]); a posição segue o
  "governo fraco cresce torto" do pedido (na fatia, ruas tortas).
- **Estoque da aldeia** (o baú da casa é a porta de entrada do estoque, `interiores.md`): guardado em **rações** (1 ração = comida de uma
  pessoa por um dia). Por mês, cada adulto come 30 rações; **criança (< 16 anos) come 15** [proposta, 2ª versão].
- **Produção por trabalho** ([proposta], **2ª versão**: a 1ª não fechava, parecer do crítico O2 — lavoura de 60 por adulto dava ~180 por
  ano contra 360 de consumo): **lavoura 1.400 rações por lavrador por ano, colhidas de uma vez no outono** (zero no resto do ano);
  **rebanho 60 rações por cabeça por ano** (5 por mês; a unidade é **por cabeça**, não por adulto; um pastor cuida de até 10 cabeças;
  `caca.md` 7.4); **coleta 30 por coletor por mês**, da primavera ao outono (9 meses); caça: o que a caça der de verdade (poucas rações;
  `caca.md` 7.3); lenha 0 (aquece: sem lenha no inverno, saúde −). Crianças e idosos não produzem; ferreiro e carpinteiro (artesãos)
  produzem ferramenta e casa. São **números de jogo, sem fonte**: o alvo é a aldeia produzir perto de **2× o que come** num ano bom (o
  camponês medieval produzia excedente, como lembrou o crítico; a proporção exata fica para calibrar com fonte).
- **Celeiro:** guarda até **12 meses** do consumo da aldeia [proposta]; o que passa estraga (ou, depois da fatia, vira comércio).
- **Estoque inicial:** **7 meses** de consumo quando o mundo (ou o cenário) começa no fim do inverno [proposta]; vale igual aqui e no
  cenário (`cenario-ultima-aldeia.md`).

### 3.1 Balanço mês a mês (conta de Vau, 150 pessoas; [proposta])
Vau = 90 adultos e 60 crianças → come 90 × 30 + 60 × 15 = **3.600 rações por mês** (43.200 por ano). Trabalho: 52 na lavoura, 4 pastores
(38 cabeças, 1 para cada 4 pessoas), 10 na coleta, 9 artesãos, 3 soldados (2%, `guerra.md` 4.5), 12 idosos ou doentes.
Produção do ano: lavoura 52 × 1.400 = 72.800 + rebanho 38 × 60 = 2.280 + coleta 10 × 30 × 9 = 2.700 → **77.780 = 1,8× o consumo**.

| Mês | Entra | Sai | Estoque no fim |
|---|---|---|---|
| início (fim do inverno) | — | — | 25.200 (7 meses) |
| mar a set (7 meses) | 490 por mês (coleta 300 + rebanho 190) | 3.600 por mês | 3.430 (≈ 1 mês de folga) |
| out (colheita) | 72.800 + 490 | 3.600 | 43.200 (celeiro cheio; ~29.900 estragam) |
| nov | 490 | 3.600 | 40.090 |
| dez a fev (sem coleta) | 190 por mês | 3.600 por mês | 29.860 |
| mar a set do 2º ano | 490 por mês | 3.600 por mês | 8.090 (≈ 2 meses de folga) |
**O que isso dá no jogo:** ano bom sobra pouco antes da colheita; **uma colheita ruim** (seca de deus: −50%) ou **lavradores levados
para a guerra** (10% do povo = 15 pessoas, quase todos da lavoura) fazem a fome chegar no verão seguinte. É a pressão que a guerra e o
deus mexem. **Teste do bloco 2** (fatia): este balanço, com as regras acima, dá os estoques da tabela (função pura, sem relógio).
- **Fome:** estoque zerado → fome +1 por semana; fome alta tira saúde; saúde zero → morre. Vizinho do mesmo povo pode mandar comida
  (proposta: se tiver mais de 3 meses de estoque).
- **Trabalho:** escolhido 1 vez por ano pela falta da aldeia (pouca comida → mais na lavoura), com ambição e família pesando. Soldado
  mobilizado não produz (`guerra.md` 4.5).

## 4. A rotina do dia (nível 2)
Agenda de 5 partes [proposta]: **dormir** (noite, na cama da casa) → **comer** (manhã, mesa ou fogo) → **trabalhar** (campo, pasto, mata,
caça; soldados treinam) → **comer** (fim da tarde) → **conversar** (mesa, fogo ou praça; relações +) → dormir. Variação por pessoa (quem
acorda mais cedo, quem conversa mais) vem da semente da pessoa, sem custo.
**Relações simples** [proposta]: cada pessoa guarda até 4 laços (cônjuge, pai/mãe, amigo, inimigo), de −3 a +3; conversar sobe; briga,
roubo de comida e morte na guerra mexem. **Sentimentos** (buffs/debuffs, decidido que existem): fome, frio, luto, medo (Dagon), alegria
(casamento, filho, colheita boa), trauma (guerra) — cada um um número que pesa no trabalho e na saúde.

## 5. O tempo de perto contra a rotina (contradição 2 da parte 1; escolha P-1)
**O problema.** Em 1× de perto, [proposta] 1 dia por segundo; **controlar ser = 1 dia por segundo é decidido** (pedido, item 8). Um dia
inteiro em 1 s não deixa andar: o protótipo move cada pessoa 6 unidades por passo de 0,1 s — a pessoa **dispara** pela aldeia. Se ela
andar no ritmo que o sprite aprovado pede (~150 ms por quadro), não chega ao campo antes de o dia acabar. E a **noite e o dia** (M8) piscariam
a cada segundo. E "dormir adianta até de manhã" (interiores, decidido) quase não muda nada a 1 dia/s.

| Opção | Como | Custo | Muda no jogo |
|---|---|---|---|
| a | Manter 1 dia/s; as pessoas andam na velocidade que o dia manda (disparam); noite e dia a cada segundo. | Nenhum. | Formigueiro acelerado; o andar aprovado fica rápido demais; a luz pisca. |
| b | Manter 1 dia/s no relógio; a tela mostra uma rotina **representativa** em ritmo natural (quem está "no campo" nesta semana aparece no campo, andando devagar); a luz mostra a média do dia. | Pequeno. | Natural de ver, mas o que se vê não é literal (uma pessoa pode "ainda estar indo" quando a conta já a pôs em casa). |
| c | Mudar o 1× de perto para **1 dia em ~4 min de tela** (o relógio do mundo anda ~240× mais devagar de perto — o texto antigo dizia ~360×, errado); 2× = 2 min; 5×+ como escolhido. | Pequeno. | Rotina, noite e "dormir até de manhã" funcionam; um ano de perto leva 24 h de tela: o jogador acelera ou afasta. **Troca o [proposta] de 1 dia/s** e, se valer para controlar ser, pede a palavra do usuário sobre a decisão do item 8. |
| d | **Tempo que se adapta à distância** [proposta minha]: longe, 1 ano/s; perto (aldeia na tela), 1 dia/s; **bem perto** (zoom máximo, interior aberto ou controlando), 1 dia em ~4 min; batalha na tela, 1 s/s (`guerra.md` 4.8.0). Um relógio só, que muda de ritmo. | Pequeno (o relógio já tem ritmo de perto, `MAQUETE_PACE`). | Cada distância tem o tempo que faz sentido; precisa de um aviso discreto do ritmo no selo da velocidade. Controlar ser passa a 1 dia em ~4 min: **muda a decisão do item 8**, se o usuário aceitar. |
| e | d, mas controlar ser fica em 1 dia/s (como decidido) e só o zoom máximo sem controle desacelera. | Pequeno. | Respeita o item 8; quem controla anda "disparado" e "dormir até de manhã" perde sentido. |
**Sugestão ⭐ (d)**, porque junta o que o usuário já decidiu para a batalha (desacelera quando há detalhe) e faz a rotina, a noite e a cama
funcionarem. Se o usuário quiser manter o item 8 ao pé da letra, (e).

**Resposta (2027-01-01): (d)**, e **mudada no mesmo dia** (respostas ao 2º parecer): só três velocidades e a pausa (saem 5×, 20× e Máx). Bem
perto, no interior ou controlando alguém: **1 dia em 2 min, 1 min ou 30 s** (no lugar de "~4 min"). [proposta] aldeia na tela 1, 2 ou 4 dias/s;
longe 1, 2 ou 4 anos/s; batalha 1, 2 ou 4 s/s. **A velocidade acelera tudo junto** (andar, trabalhar, lutar, comer). As opções acima ficam
como registro. O que muda nas contas desta seção (`docs/resumo/tempo-novo-contas.md`):
| Bem perto | Antes (~4 min/dia) | 1× (2 min) | 2× (1 min) | 4× (30 s) |
|---|---|---|---|---|
| 1 hora do mundo | 10 s | 5 s | 2,5 s | 1,25 s |
| 1 noite (12 h) | ~2 min | 60 s | 30 s | 15 s |
| 1 ano | ~24 h | 12 h | 6 h | 3 h |
| Mais devagar que a aldeia (mesmo botão) | 240× | 120× | 120× | 120× |
- **Rotina:** cada parte da agenda (seção 4) tem de caber nas horas do dia: a ida ao campo, no passo do sprite (150 ms por quadro em 1×), precisa
  levar bem menos que 1 hora do mundo (5 s de tela em 1×). Conferir no bloco 2 com a vila montada (`vilas.md`).
- **Noite na tela:** hoje é um ciclo de 240 s de tempo real (`src/pixel/seasons.ts`), solto do relógio; bem perto ela tem de seguir o dia do
  mundo. Na aldeia (1 a 4 dias/s) piscaria: pergunta **T2** da especificação (bloco 2).

## 6. Nascer e morrer (nível 1; proposta)
Casam a partir de 16 anos, com quem está esperando par na aldeia (o protótipo já faz); filho: chance por ano de mulher casada de 16 a 40 com
comida (proposta 25%); morte por idade (curva com vida média ~45 na Idade Média, **sem fonte aqui**: número de jogo a calibrar com fonte),
fome, doença (passa na casa, `interiores.md`), guerra, Dagon. Luto na família (−humor por 1 ano). Nome do filho pelo povo (`src/data/names`).

## 7. O que pode dar errado
| Problema | Defesa |
|---|---|
| Aldeia morre de fome no 1º inverno | começa com 7 meses de estoque (era 6; igualado ao cenário, 2ª versão) e produz ~1,8× o que come (3.1); o teste de 100 anos da fatia confere que a aldeia sem guerra fica de pé |
| Pessoa presa (casa cheia, caminho bloqueado) | células de passagem (`interiores.md`); depois de 10 s parada, vai à célula livre mais perto |
| Pessoa some ao entrar ou sair da tela | passar de nível nunca cria nem apaga gente; teste que conta as pessoas antes e depois |
| Perto ≠ longe | o nível 2 só mexe na conta pelo que acontece de fato na tela; o resto é do nível 1 |
| Desempenho | medido até 200 mil e 2.000 na tela; a fatia usa ~250 |

## 8. Sprites
Aprovados: homem base, mulher base (só molde: não aparecem na aldeia), lanceiro completo; espadachim, arqueiro, comandante parados; **camponês e
camponesa medievais** (parados, 2027-01-01). **Faltam para a fatia** (o **artista** faz a partir do camponês e da camponesa, pelo método de
2027-01-01; lote 2 = 12 de cada, roupa civil em cores apagadas, cor do povo só num detalhe): homem e mulher **andando** (passo A; o B por código), **comer/sentar**, **dormir (deitado)**, **trabalhar** (enxada,
cajado de pastor), **golpeado e morto** para não soldados; **criança** e **idoso** (bases novas, já na lista da guerra); roupa dos dois povos
(cor, pelo artista).

## 9. Contradições
- **Item 8 (controlar ser = 1 dia por segundo) × rotina, noite e "dormir adianta até de manhã"**: seção 5 — resolvida (Q1 = d, com o tempo novo de 2027-01-01).
- **Código:** `src/world/people.ts` trabalha com bandos e aldeias como números (não pessoas); o protótipo das 200 mil é branch descartável.
- **Pedido:** "pessoas só existem depois que o usuário põe" × cenário pronto com aldeias: o cenário põe as pessoas no lugar do usuário (é
  ele quem escolhe o cenário) — leitura minha, a confirmar.
