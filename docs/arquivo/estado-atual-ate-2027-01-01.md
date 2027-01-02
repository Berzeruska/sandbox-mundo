# Estado atual — parte antiga (arquivada em 2027-01-01)

Movido de `docs/estado-atual.md` (linhas 1–48 e 49–588 da versão de 2027-01-01). Nada foi apagado. Só consulta: busque com grep.

# Estado atual do projeto

Atualizado em: **2027-01-01**, branch **`rumo-novo`** (saiu do `marco-8`, `d5acaeb`). **Mudança de rumo** (`docs/pedido-2026-12-31.md`):
o jogo só volta a ser construído quando as mecânicas e os sprites estiverem aprovados pelo usuário. O `main` não recebe nada; PRs #5 e #6 abertos, sem merge.
Modo contínuo encerrado; todas as regras do `CLAUDE.md` valem. Equipe em `.claude/agents/`; histórico em `docs/resumo/historico.md`.

## Etapa atual: fatia jogável — (e) construir, **bloco 0** (liberado inteiro pelo usuário em 2027-01-01)
**Decidido em 2027-01-01 (`docs/decisoes.md`, duas entradas):** fatia aprovada (blocos 0 e 1; 2 a 6 como direção); Q13 SEGUIR; Q2 um relógio só;
Q4 paleta e limpezas aprovadas, troca de mão REPROVADA; Q15 (f). Depois do 2º parecer do crítico (`docs/resumo/parecer-critico-fatia-2.md`):
**tempo** = três velocidades e pausa (bem perto: 1 dia em 2 min, 1 min ou 30 s; aldeia 1/2/4 dias/s; longe 1/2/4 anos/s; batalha 1/2/4 s/s;
zoom: longe < 0,3, aldeia 0,3–2, perto ≥ 2, com folga); **água** com regra num lugar só; **vilas** organizadas com estradas (saem os 7 lugares fixos);
**artista** cria todas as variações, crítico confere imagem por imagem, lote numerado ao usuário; bloco 1 = cena de prova pelo menu; casa, Dagon e
cervo de longe = (a); abaixo de 0,3 o globo fica limpo. Aprovados: camponês, camponesa, passo A do cervo.
**Feito:** especificação 3ª versão pelo mecanicista (tempo novo, bloco 1 = cena de prova, água, vilas, contas; perguntas T1–T3 e A1 para a parada).
**Ordem, um agente por vez:** bloco 0 (0.1a → 0.5, com a 0.3 no tempo novo; refazer as contas dos 4 min em `pessoas.md`, `guerra.md`, `dagon.md`
e cenário, mostrando a noite do Dagon) + **lote 1** (cores de tropa sobre os originais, versões reduzidas) → **PARAR** com prévia, link e lista do
que testar. Depois bloco 1 + **lote 2** (12 camponeses, 12 camponesas, passo B e poses do cervo) + regra das vilas e **4 vilas numeradas** → PARAR.
Pendente do usuário: teste de tela de 12 min das 200 mil; a foto da aldeia de referência (não estava em `~/Downloads`; não sobe para o repositório).
Aviso: os tipos de agente de `.claude/agents/` não aparecem nesta sessão; os agentes rodam como agente geral lendo o seu arquivo.

**Ordem combinada (usuário, 2026-12-31):** (a) ferramenta + folha dos tamanhos ✔ → (b) teste das 200 mil → (c) mecanicista ajusta guerra e caça
(pareceres `docs/resumo/parecer-critico-guerra-2.md`, `parecer-critico-caca.md` + respostas do usuário em `docs/decisoes.md`) e escreve o que a fatia
precisa: pessoas, Dagon, salvar, Crônica que chama, "por quê?", cenário "A última aldeia" e **interiores** (`docs/mecanicas/interiores.md`) →
(d) `docs/fatia-especificacao.md` + crítico → **PARADA** → (e) construir a fatia → (f) próxima camada só depois de "diverte".
Entre (b) e (d), com **um agente por vez**: paleta nova a partir dos sprites aprovados (a provisória foi REPROVADA), folha nova (original × filtrado sem
diferença a olho; zoom máximo real; multidão de 50–100; soldados em formação; bioma escuro; árvores de 34, 50 e 70 ao lado do homem e da casa, com custo);
ferramenta: folha 3×3 do Gemini (ida e volta), receita do passo oposto, N1–N3; artista: limpezas com antes e depois (olho da mulher; patas e pixels
soltos do cervo; risco branco do Dagon na 5ª vista; pixels soltos da casa; alinhar base do interior com a casa; marcar pontos de uso e passagem do
interior; armas na mão certa — lanceiro e espadachim 4ª e 8ª, comandante 4ª, arqueiro 4ª, 5ª e 8ª, também nos quadros de andar e ataque; contorno do
arco; duas cores de tropa nos 4 soldados).

**(b) Teste das 200 mil — rodada oficial FEITA (2026-12-31, 19h28–20h35):** resultado em `docs/testes/200mil-resultado.md` e
`docs/testes/200mil-oficial/resumo.md`. Leitura literal: 6 reprovados → PARAR. Pela regra do usuário (parte das pessoas e comparação com/sem):
passo do relógio e travada são do jogo de hoje; a memória reprova como escrita, mas o diagnóstico mostra que não é das pessoas (o jogo sem pessoas
cresce; `docs/bugs.md`). **Esperando o usuário:** dizer se a mesma regra vale para a memória (→ SEGUIR) e fazer o teste de tela de 12 min
(`cd ../teste-200mil && npm run t200k:tela`). Enquanto isso, segue o trabalho que não depende disso (ferramenta, paleta, mecânicas em docs).

**Decidido hoje (detalhes em `docs/decisoes.md`, histórico 130–155):** tamanho **opção 7** (dois tamanhos de pixel; bases 64×64 de construção e colosso
no pixel do chão); método de sprites (bases no PixelLab, variações no Gemini com a folha do aprovado anexada, artista só limpa/pinta/monta);
rotina de imagens (copiar, commit e push só da imagem, dizer "pode apagar de Downloads:"; nunca apagar lá); interiores (telhado some no mesmo lugar).
**Sprites aprovados (fora do jogo), em `assets/sprites/`:** homem, mulher, cervo, casa medieval + interior, Dagon, lanceiro (parado, passo A, passo B,
ataque, golpeado, morto), espadachim, arqueiro, comandante.
**Feito:** inventário e contradições; guerra (`docs/mecanicas/guerra.md`, `guerra-decisao.md`) e caça (`caca.md`) com pareceres do crítico a aplicar;
ferramenta `scripts/sprites/` (54 testes); folha 7a `docs/sprites/folha-7a/`; limite de 30 s por teste (aceito).
**Perguntas abertas ao usuário:** as do inventário/guerra/caça, no máximo 5 por vez, só as que travam ([proposta] seguir com sugestão provisória).

---

# Histórico do estado anterior (modo contínuo, até `d5acaeb`)
Jogo: **https://berzeruska.github.io/sandbox-mundo/** · Prévia: **https://berzeruska.github.io/sandbox-mundo/previa/atual/**

## MODO CONTÍNUO (ordem final do usuário, 2026-12-30): `docs/ORDEM-FINAL.md`
Passar por tudo (Fase 1 visual → Lovecraft → M4 → M5 → M6 → M7 → M8) sem esperar aceite. Decisões em **`docs/revisao-final.md`**.
Ferramentas: `scripts/pixel/bichos.ts` (folha dos bichos), `scripts/firefox/shots.mjs` (capturas; aceita `cell` fixo e `pre`),
`scripts/firefox/burst.mjs` (explosão em sequência). Compositor sem tela e `vite --port 5199` precisam estar de pé (LEIAME de `scripts/firefox`).

### Fase 7, M8 acabamento — pronto (tag `marco-8-pronto`, prévia `/previa/marco-8/`) — `docs/M8-especificacao.md`
- [x] Modo econômico (`src/render/eco.ts`); lua e sol (`src/render/sky.ts`).
- [x] Som sintetizado (`src/audio/sound.ts`, botão "Som" no menu Mundo).
- [x] Noite e estações de perto (`src/pixel/seasons.ts` e o ajuste `grade` em `src/pixel/renderer.ts`; botão "Noite e estações").
  Revisor: passou na rodada 2.
- [x] B5 degrau do terremoto (`faultStep` em `src/world/disasters/quake-damage.ts`); B8 toques no ano e no selo, avisos embaixo da etiqueta.
- [x] Formas do relevo de perto (`FORMATION` em `src/pixel/fields.ts`, desenhos em `src/pixel/plants.ts`). Revisor: passou na rodada 3.
- [x] Pequenas: topo da fumaça mais claro, outono menos vivo.
- [x] Medição `docs/medicao-m8.txt` (2ª rodada toda na meta: nenhum quadro > 50 ms, GPU pior 7,9 ms, recomposição ≤ 938 ms, ~114 MB);
  `docs/teste-1000-anos.txt` (3 sementes, nenhuma extinção); `docs/comparacao-desempenho.md`.
- **Entrega final** (resumo, o que não ficou bom, decisões, testes, lista, prévia e PR): topo de `docs/revisao-final.md`.
- Pendente (do usuário): testar pela `docs/lista-de-teste.md` e decidir os merges (M3 → M8) no `main`.

### Fase 6, M7 tecnologia militar — pronto (tag `marco-7-pronto`, prévia `/previa/marco-7/`) — `docs/M7-especificacao.md`
- [x] Épocas por país (`src/world/tech.ts`, números em `src/data/tech.ts`, faixas em `docs/calibrar.md`): pesquisa e recurso estratégico
  (no território ou de parceiro de troca); trincheira da época industrial; pólvora; tanques e batalha profunda; bombardeio com crateras e
  fogo; dissuasão atômica; recurso que falta como objetivo de guerra; carbono que aquece o clima até +2,5 °C; reconstrução depois da paz.
  8 testes em `tests/world/tech.test.ts` (inclusive 1000 anos sem autodestruição).
- [x] Desenho: tanque de lado, avião com sombra, bomba com bola de fogo e fumaça clara; no globo, tanque e avião ao lado do número.
  Revisor: tanque e avião passaram na rodada 2, a bomba na 3, o chão queimado na 5 (`docs/revisao-final.md`).
- [x] Medição `docs/medicao-m7.txt` (2ª rodada toda na meta; GPU pior 7,4 ms; recomposição ≤ 839 ms; ~114 MB). Próximo: `marco-8` (Fase 7).
- Fora: usinas desenhadas (represa, vento, sol); a energia ficou só como a queima de carvão e petróleo.

### Fase 5, M6 guerra — pronto (tag `marco-6-pronto`, prévia `/previa/marco-6/`) — `docs/M6-especificacao.md`
- [x] Guerra na simulação (`src/world/war.ts`, números em `src/data/war.ts`): tensão, declaração, exércitos com general e doutrina,
  marcha, batalha, cerco e conquista, trincheira na frente parada, crateras de artilharia, moral e paz; Crônica e avisos.
- [x] Desenho: trincheira com o oval de terra e o mato voltando em 3 estágios, soldados por exército (marchando, na vala, atirando, caídos);
  no globo, o número de cada exército, a seta da ofensiva e o traço da frente.
- [x] Revisor visual: 4 rodadas, a 4ª sem diferença grosseira (`docs/revisao-final.md`).
- [x] Medição `docs/medicao-m6.txt` (60 fps; GPU meio na transição 6,5 ms, pior 7,6; de perto na transição pior 8,2; recomposição ≤ 584 ms;
  ~114 MB); prévia e tag `marco-6-pronto`. Próximo: `marco-7` (Fase 6, tecnologia militar).

### Fase 4, M5 política e mente — pronto (tag `marco-5-pronto`) — `docs/M5-especificacao.md`
- [x] Política por país (`src/world/polity.ts`, tabela `src/data/politics.ts`): regimes da chefia ao estado moderno, economia, 6 eixos,
  4 classes, legitimidade, líder e chefe do exército com traços e filosofia (IA por utilidade), golpe, revolução, reforma, restauração,
  Sócrates; concessão divina sobe o regime.
- [x] Nomes por tradição (`src/data/names/`), Crônica (`src/world/chronicle.ts`) com painel no menu Mundo (busca, tipo, ano, tocar leva
  ao lugar; aba Países), genética de população (`src/world/genetics.ts`) com a cor das pessoas desenhadas.
- [x] Revisor visual do painel (rodada 1, sem diferença grosseira); medição `docs/medicao-m5.txt`; prévia `/previa/marco-5/`.

### Fase 3, M4 humanos e economia — **pronto** (tag `marco-4-pronto`, prévia `/previa/marco-4/`) — `docs/M4-especificacao.md`
- [x] Povos (`src/world/people.ts`, números em `src/data/people.ts`, faixas em `docs/calibrar.md`): bandos nômades → fogo (Piromania) →
  aldeia → lavoura → chefia e país; caça (tira da ecologia), pesca, coleta, rebanho, fome, doença e epidemia, aldeias novas, derrubada
  de mata, mineração (cavar revela jazida, até petróleo), troca e trilhas, países bem distribuídos (no máximo 10 aldeias), povos andando
  com as placas. 16 testes, inclusive 1000 anos sem extinção nem parada.
- [x] Deus: tile "Humanos" no cartão Vida (pôr bando, tirar gente no pincel, conceder o próximo estágio com "Mudar").
- [x] Visual de perto: cabanas, tendas, fogueira, estandarte, paliçada com porteira, terreiro, lotes de trigo, trilhas, gente andando.
  No globo: pontos dos povos e a mancha do país. Revisor visual: **passou na rodada 5** (`docs/revisao-final.md`).
- [x] Medição (`docs/medicao-m4.txt`): todas as metas; prévia publicada; tag `marco-4-pronto`. Próximo: `marco-5` (Fase 4).

### Fase 1, conserto do visual (fecha o M3) — feita (2026-12-31)
Tudo com revisor separado (captura do jogo × quadro do vídeo), até 6 rodadas; tabela em `docs/revisao-final.md`.
- [x] 1 bichos · [x] 2 cratera · [x] 3 explosão/fumaça · [x] 4 impacto mexe no mundo (árvore cai/quebra/queima; bicho perto morre, os outros fogem)
- [x] 5 fogo · [x] 6 globo liso · [x] 7 divisas, lagos e rios (margem verde, largura que varia) · [x] 9 interface medieval em pixel (fonte Jersey 10, ícones em pixel)
- [x] 8 cenas no jogo: serra ligada, dunas em rede, geleira, jazidas e petróleo no chão, penhasco na costa alta, bichos do mar em pixel,
  furacão em espiral, tsunami como parede, poeira do terremoto, fenda fina. **Não ficou bom (6 rodadas):** tempestade de areia (corpo ainda
  lê como nuvem parada) e a fenda (melhorou depois da 6ª rodada, sem nova revisão).

### Fase 2, míticos (último bloco do M3) — feita (2026-12-31) — `docs/M3-miticos.md`
- [x] 12 míticos com 10 quadros em pixel (`src/pixel/mythic-art.ts`), no cartão Vida, desenhados de perto com andar, atacar, poder e sumir.
- [x] Poderes na ecologia (`stepMythics`; números em `src/data/mythics.ts`), marcas no chão (ruína, descampado cinza, rastros), 11 testes.
- [x] Revisor visual dos míticos: 4 rodadas, os 12 sem diferença grosseira (tabela em `docs/revisao-final.md`).
- [x] Prévia `/previa/marco-3/`, tag `marco-3-pronto`; o `marco-4` sai dela.

## Bloco "pixel 2D" (decisão do usuário, 2026-12-30): **T1 a T6 e T8 feitas; a T7 espera o usuário validar a folha da T3**
O 3D de perto acabou: do chão até o globo o jogo passa a ser pixel 2D, com a aparência dos vídeos de referência do usuário
(fora do repositório). Regras do estilo em **`docs/M3-estilo.md`**. A simulação não muda. Só neste bloco a regra 14 está
suspensa (uma proposta por item).

Para voltar ao 3D: tag **`m3-maquete-3d`** (commit `0f3ce8b`).

**Capturas do jogo** (Firefox, 1920×1080; só o jogo, sem quadro dos vídeos) em `docs/img/m3-pixel/`: `zoom-perto-ao-globo.png`
(s = 8, 1, 0,3, 0,12, 0,04), `biomas-1.png` e `biomas-2.png`, `bichos-quadros.png` (parado, andar A e B, comer, morto, filhote andando e morto),
`cartao-vida.png`, `explosao.png` (0,06 a 3 s depois do impacto), `fogo-meteoro-cratera.png`. A comparação lado a lado com os vídeos ficou local, fora do git.

- [x] **T1** tag `m3-maquete-3d` e `docs/M3-estilo.md`
- [x] **T2** cena completa no jogo: savana com rio, árvores, animais vivos e zoom contínuo até o globo
- [x] **T3** folha de imagens do que os vídeos não mostram: `docs/img/m3-pixel-t3-folha.png`, lista para validar em `docs/M3-estilo.md`, item 11. **Esperando o usuário** (a T7 depende disso; o resto segue).
- [x] **T4** todos os biomas, plantas, rios, lagos e costas: os 14 biomas de terra conferidos de perto no Firefox; o pântano ganhou poças de água parada com borda de lama e o pico nevado, pedra aparecendo na neve e pedras soltas. Costas com espuma em degraus, faixa clara no raso, praia; rios e lagos com margem de areia (lama no pântano).
- [x] **T5** espécies de terra (20) em pixel, com parado, andar (2 quadros), comer, filhote e morte; caça com mancha de sangue leve que cresce em 3 s. A lebre foi alargada (estava fina e em pé). Ícones do cartão Vida agora são o mesmo desenho em pixel; os do mar e os míticos usam o modelo antigo até a validação da folha da T3 (T7).
- [x] **T6** destruição no estilo dos vídeos de guerra (`src/pixel/fx.ts`, `fx-art.ts`): chama nas células que queimam com fumaça subindo e indo com o vento; meteoro caindo em brasa com rastro; impacto = clarão branco-amarelo com anel laranja (0,6 s), cascalho e brasas voando, nuvem de bolas cinza-esverdeadas que nasce do clarão, se abre, sobe e some em pontilhado (11 s); coluna de fumaça e brasas no vulcão; poeira no terremoto; raio. Cratera pintada como buraco (fundo escuro, parede de dentro clara embaixo à direita) com terra revirada em volta; bordas de queimado, cinza, lava e terra dobradas por ruído (antes saíam em degraus da grade grossa); sem tufo nem flor no chão queimado. O pontilhado de sumiço trocou de conta (a antiga fazia anéis). De perto, o meteoro e o raio do globo saem e ficam os da vista em pixel.
- [ ] T7 o que o usuário validar da folha
- [x] **T8** o 3D que sobrou saiu (modelos, malha do chão, réplicas, ajudante e câmera da maquete, `prototipo/`, testes só de malha ou modelo); `chart.ts` e `rivers.ts` foram para `src/pixel/` com os testes. Fica, só até a T7, o modelo antigo dos bichos do mar e dos míticos, usado só no ícone do cartão Vida. "Medir desempenho" completo no build de produção: `docs/medicao-m3-pixel.txt` (resumo abaixo). Docs: reversões com datas em `docs/decisoes.md`, nota dos vídeos para o M4 e o M6 em `docs/02-marcos.md`, descrição do PR.

### T2: como ficou (código em `src/pixel/`)
- **Câmera única** (`src/render/view-camera.ts`): o estado é o do globo; dele sai o `s` (pixels de tela por pixel de arte, até 8). De perto (s ≥ 0,2) arrastar e
  aproximar andam no mapa plano da face, sem giro nem inclinação; o globo se endireita sozinho ao chegar perto, para a grade ficar alinhada com a tela.
- **Zoom contínuo:** de 0,5 a 0,2 o mapa plano se curva até a esfera (mesma malha, sem corte); de 0,26 a 0,2 os pedaços somem por cima do globo;
  o globo mostra o **mapa fino** (uma cor por célula fina, com rios, lagos e a parte que é copa) e os **pontinhos das árvores** até 0,08; de 0,08 a 0,03
  volta às cores do M2. A luz do globo some ao chegar perto (a vista de perto é chapada, como no vídeo).
- **Pedaços** de 32 × 32 células finas = 512 × 512 pixels de arte, pintados em 3 ajudantes: nível 0 (1 pixel de arte por texel) de perto, nível 1 abaixo
  de s = 0,5 e nível 2 abaixo de 0,35. **Plantas e sombras são desenhos soltos** (atlas com 3 tamanhos): ficam em pé e com a sombra para a direita e para
  baixo mesmo quando o pedaço vem girado da face vizinha; todas as sombras numa máscara (sombra sobre sombra não escurece mais).
- **Bichos:** a mesma regra da maquete (população do bloco da ecologia, nascer, pastar, caçar, fugir, morrer, sangue leve), agora como desenhos 2D de lado,
  virados para onde andam. Os desenhos ainda são os provisórios (a T5 refaz todos).
- Desastres de perto: os de pixel da T6 (`src/pixel/fx.ts`).

**Medições da T2 (Firefox no notebook, janela 1920×1080, relógio da GPU, servidor de desenvolvimento, savana com rio da semente `terra`):**
| Zoom (s) | GPU mediana / pior | CPU por quadro | Pedaços | Desenhos de pé |
|---:|---:|---:|---:|---:|
| 4 (perto) | 0,54 / 0,96 ms | 0,14 ms | 4 | 1.596 |
| 1 | 0,87 / 1,04 ms | 1,1 ms | 15 | 5.442 |
| 0,5 (árvores inteiras) | 1,07 / 1,38 ms | 1,6 ms | 77 | 23.747 |
| 0,3 | 2,37 / 2,79 ms | ~1,3 ms | 180 | 98.732 |
| 0,21 (passagem) | 3,16 / 3,56 ms | 1,1 ms | 315 | 150.976 |
| 0,15 / 0,08 / 0,05 / 0,035 (globo) | 1,7 / 2,0 / 5,9 / 3,7 ms (pior 7,1) | — | — | — |

Recomposição da vista de perto (refazer tudo à vista): 0,13 s (s = 4), 0,31 s (1), 0,71 a 0,88 s (0,5), 0,37 s (0,34), 0,48 s (0,3), 0,74 s (0,22);
pior quadro durante ela 18 a 28 ms. Meta de 1 s fechada.

**"Medir desempenho" completo da T8** (Firefox 158, janela 1920×1080, build de produção, relógio da GPU; `docs/medicao-m3-pixel.txt`, duas rodadas):
todos os cenários com **60 fps de média**; GPU da vista em pixel 0,4 a 1,8 ms; globo até 6,4 ms (pior, na transição; meta 8);
recomposição do mundo até 0,9 s sem o relógio esperar; recomposição da vista de perto 82 a 102 ms; memória do jogo ~114 MB;
geração 1,0 s, primeira abertura 1,7 s. Quadros > 50 ms: um em "tempo 20×, placas paradas" (já existia antes do bloco, no mesmo
ponto) e dois em "perto, andando" na 2ª rodada, todos com 0 ms de trabalho da tela (fora do código do jogo, no compositor sem
tela). Uma travada da data (427 ms) na 1ª rodada e nenhuma na 2ª: **conferir no notebook** (o relatório de lá é a verdade).

**Push:** a chave SSH do notebook está recusando assinar nesta sessão; o push vai por HTTPS com o login do `gh`.

O que está abaixo é o estado de antes da troca (maquete 3D), mantido como histórico.

## Bloco "fechar o M3" (2026-11-09 e 10): **terminado, esperando a revisão do usuário**
O Claude Code seguiu sozinho até o fim (regras em `docs/decisoes.md`, "Fechar o M3 com o máximo de autonomia"). **O `main` não recebeu nada:** o PR do `marco-3` está aberto, sem merge.

**Para o usuário revisar:**
- `docs/M3-revisao.md`: as 26 decisões provisórias, cada uma com o que ficou, a alternativa e o motivo, com imagens.
- `docs/M3-fidelidade.md`: P1 a P7, com a captura do Firefox ao lado de cada referência.
- `docs/medicao-m3-final.txt`: o "Medir desempenho" completo no Firefox (tabela abaixo).

### Parte 1: fidelidade às referências
- [x] P1 terraços limpos · [x] P2 montanhas · [x] P3 jazidas com a cor do minério · [x] P4 animais iguais às folhas, com mar e míticos · [x] P5 plantas, água, gelo, deserto e vulcão · [x] P6 recomposição da maquete ≤ 1 s · [x] P7 intervalos de 130 a 380 ms

### Parte 2: ecologia (`docs/M3-especificacao.md`)
- [x] E1 · [x] E2 · [x] E3 · [x] E4 · [x] E5 · [x] E6 · [x] E7 · [x] E8 · [x] E9 · [x] E9b

### Parte 3: fechamento (E10)
- [x] "Medir desempenho" no Firefox contra a linha de base · [x] CHANGELOG e `docs/M3-revisao.md` · [x] PR do `marco-3` para o `main`, **sem merge** · [x] prévia em `/previa/atual/` (publicada a cada push)

### Medição final (2026-11-10, `9f238b35`, Firefox 158 real, janela de 1920×1080, relógio da GPU, build de produção, na tomada)
| Medida | M2 (T14, Chromium) | M3 | Meta | Fechou? |
|---|---:|---:|---:|---|
| GPU do globo, pior média | 6,2 ms | 6,5 ms (pior quadro 8,0) | ≤ 8 ms | Sim |
| GPU da maquete, com 2.200 a 3.200 animais | — | 5,3 ms (pior 6,1) | ≤ 8 ms | Sim |
| Trabalho da tela por quadro | — | 0,2 ms no globo; 1,8 ms na maquete (pior 30) | sem quadro > 50 ms | Sim |
| Geração / primeira abertura | 0,95 s / 1,46 s | 1,14 s / 1,73 s | ≤ 1,5 s / ≤ 2,5 s | Sim |
| Pior recomposição das placas | 743 ms | 738 ms, relógio esperou 0 | ≤ 1 s | Sim |
| Recomposição da maquete | — | 918 ms (605 e 575 ms em outras rodadas) | ≤ 1 s | Sim, **no limite** |
| Dados do jogo | ~90 MB | ~114 MB (a ecologia soma 1,5 MB; o resto é a maquete) | ≤ 400 MB da página | Sim (o Firefox não informa a página inteira) |
| Travadas | 0 | 1 da tela (233 ms, tela livre esperando o quadro) · 0 da data | 0 | Quase |
| Tempo Máx com placas 100% | ~1.400 a 1.560 passos/s | **~600 passos/s** | — | **Não: ficou mais lento** |
| fps e pior quadro | 60 fps, 17 ms | **não valem nesta tela virtual** (ela não limita a 60 Hz; piores quadros de 40 a 56 ms com a tela livre) | 60 fps, ≤ 50 ms | **Só o Firefox do usuário decide** |

**O que não fechou ou ficou no limite:**
1. **Tempo Máx ~2,5 vezes mais lento que no M2.** A ecologia custa ~0,3 a 0,5 ms por passo. Já foi barateada (era 1,1 ms: Máx a 275 passos/s). Para voltar ao ritmo do M2 só sobram escolhas que mudam o jogo (blocos maiores, ou a vida parada no tempo geológico): decisão do usuário.
2. **Recomposição da maquete no limite** (575 a 918 ms conforme a rodada). Dois ajudantes baixam para 469 ms, mas travam a data na maquete com placas a 100%.
3. **1,8 milhão de triângulos na tela** com a maquete cheia de bichos. A GPU fica em 5,3 ms, dentro da meta, mas a folga caiu. Técnica guardada (regra 16): modelo simplificado para os animais de longe.
4. **Uma travada de tela de ~230 ms** aparece em quase toda rodada, sempre "tela livre esperando o quadro" (ver P7 em `docs/M3-fidelidade.md`).

### O que ficou de fora por depender de outros marcos
Humanos e domesticação em uso (M4): só os campos na tabela de espécies. Barcos para o kraken e a baleia branca atacarem (M5 a M7). Montes de pedra e pedras soltas nas jazidas (M4, ao minerar). Guerra, armamento e bombas: nada foi criado.

### Testes para o usuário (os únicos que só ele pode fazer)
Prévia: https://berzeruska.github.io/sandbox-mundo/previa/atual/ (a linha "versão" do painel Dados tem de mostrar o último commit do `marco-3`).
1. **Medir desempenho:** Firefox em tela cheia, na tomada, com `webgl.enable-privileged-extensions` ligado em `about:config`. Menu → Mundo → Dados → "Medir desempenho" (~6 min) e colar o relatório. ✅ 60 fps de média, mínimo ≥ 50, nenhum quadro > 50 ms, GPU ≤ 8 ms, 0 travadas. ❌ qualquer cenário fora disso.
2. **Corte e comandos:** aproximar até a maquete e afastar de volta, 5 vezes, com roda, pinça e setas ↑/↓. ✅ entra e sai sem tranco e as setas continuam funcionando. ❌ engasgo no corte, ou a seta para de responder.
3. **Relevo:** de perto, passear por savana, montanha e uma jazida (Geologia → Ver recursos ajuda a achar). ✅ patamares limpos com a parede de terra, montanhas em degraus com neve, a cor do minério lida de longe. ❌ lascas ou riscos marrons soltos, buraco cinza, montanha em bolota.
4. **Vida de perto:** na savana, em 1× (o selo mostra "1× · 1 mês/s"), olhar 2 minutos. ✅ grupos por espécie, pastam, nascem filhotes pequenos, um leão caça e come, o corpo some depois. ❌ bicho sem cabeça, enterrado, flutuando, ou todos parados.
5. **Cartão Vida:** Menu → Vida → tocar em Zebra (ícones no globo); Pôr → tocar na savana; Matar → tocar; Mudar → mexer na fertilidade; escolher Dragão e Pôr. ✅ cada um faz o que diz, e o total da espécie muda no cartão no ano seguinte. ❌ nada acontece, ou o jogo trava.
6. **Desastre e vida:** de perto, numa floresta com bichos, provocar um incêndio e depois um meteoro grande. ✅ os bichos do lugar morrem ou fogem, e mais tarde aparece aviso de espécie em risco se sobrar pouco. ❌ os bichos continuam como se nada fosse.

### Como continuar do zero
Ler esta seção, `docs/M3-revisao.md` e a entrada de 2026-11-09 e 10 em `docs/decisoes.md`. Depois da revisão do usuário: aplicar o que ele mudar, medir de novo e, com o ok dele, fazer o merge do PR e a tag `v3.0`.

### O que foi feito, tarefa por tarefa
- [x] **E1 a E3, ecologia em números:** `src/world/species.ts` (tabela) e `src/world/ecology.ts`: biomassa de planta e população de 26 espécies por bloco de 8×8 células, capacidade pelo bioma e pela vegetação, crescimento logístico, caça com saturação, refúgio, migração, anos bons e ruins. Aceite de 1.000 anos: 5 sementes passam, sem falha conhecida (`tests/world/ecology.test.ts`).
- [x] **E4:** fogo, lava, água, fenda e cratera matam e espantam na célula; a seca tira 30% da capacidade; avisos de espécie em risco, último indivíduo, extinção e recuperação, com a câmera indo até lá.
- [x] **E5 e E8:** cada pedaço da maquete mostra a população do bloco dele: nascem filhotes, pastam, o caçador persegue e come, o corpo fica 26 s; sangue leve só em quem foi caçado.
- [x] **E6, E7 e E9b:** categoria "Vida" no menu, com a grade das espécies (ícone do próprio modelo e total), ícones no globo, Pôr, Matar, Acompanhar e Mudar; dragão, kraken e baleia branca só postos por deus.
- [x] **E9:** a vida reage ao planeta congelado e ao calor extremo; floresta em volta dá até 30% a mais de crescimento; na maquete, em 1×, um mês por segundo.
- [x] **P1 e P2, terraços e montanhas (2026-11-09):** reproduzido no Firefox (lascas e riscos em zigue-zague; montanhas em bolotas com grama em espiral). A malha do chão agora corta cada triângulo pelas curvas de nível: patamar plano, parede de terra limpa entre dois patamares, e nada de lasca (crista ou vala com menos de 3 vértices de largura fica no patamar vizinho). As montanhas viraram o próprio chão em degraus altos: parede de rocha, patamar de grama com pinheiros e pedras, neve a partir de um patamar inteiro e cume em ponta. Cada pico pertence à célula do mundo: sai igual em pedaços vizinhos e dos dois lados da aresta do cubo. Código: `src/maquete/chunk-build.ts` (`steppedTriangle`, `prepareSteps`, `surfaceY`) e `src/maquete/world-fields.ts` (`Peaks`, `fill`). Testes: `tests/maquete/terraces.test.ts`.
- [x] **P3, jazidas (2026-11-09):** reproduzido (lajes cinza-escuras, mancha fraca). Cores tiradas de `recursos/jazidas.png` (cobre laranja com verde-azulado e azul, ferro com ferrugem, urânio com cristais verdes, enxofre amarelo, sal e lítio com cubos brancos); lajes maiores, duas por célula, e mancha forte no chão. Continua afloramento (decisão de 2026-11-06), sem montes. A cava de petróleo é única e grande (opção 2), com o chão aplainado em volta.
- [x] **P4, animais (2026-11-09):** os modelos foram refeitos como cascos facetados (um tubo de seção em polígono que segue dorso, pescoço, crânio e focinho), com medidas e cores de cada folha: rena de peito creme e galhada alta, lobo de dorso escuro, alce com pá, javali com crina, bisão de corcova e frente escura, zebra com listras de verdade (fatias do corpo), leão de juba, onça com pintas e cauda de anéis, elefante com orelhas, tromba e presas, camelo de uma corcova, cabra-montesa com chifres em arco, águia de cabeça branca. Mar: baleia, cachalote, tubarão, lula e lula-gigante aparecem inteiros, azulados onde estão dentro da água. Classe mítica só no desenho (dragão, kraken, baleia branca colossal): modelos prontos, sem nascer sozinhos. Código: `src/maquete/animals.ts`; conferência em `prototipo/folhas.html?folha=animais1` a `4`; teste `tests/maquete/animals.test.ts`.
- [x] **P5 a P7 (2026-11-09):** rios em curva (o curso é alisado; antes vinha em escada e em cruz), dunas cor de areia, cratera menor, gelo sem pontas penduradas, pico não nasce dentro de vulcão. Recomposição da maquete: 865 ms (antes 3.374), porque os pedaços sobem para a GPU por tempo e não 2 por quadro. Intervalos entre quadros: aparecem também numa página que só limpa a tela (tela virtual); um caso era do jogo (leitura do tamanho do canvas a cada quadro, até 65 ms) e foi corrigido. Tudo em **`docs/M3-fidelidade.md`**, com as capturas ao lado das referências.
- **Medição parcial (2026-11-09, Firefox real, relógio da GPU, build de produção, na tomada):** GPU do globo ≤ 6,6 ms (pior 7,5), da maquete ≤ 3,4 ms (pior 3,9); trabalho da tela 0,2 a 1,2 ms por quadro (pior 24); pior recomposição 711 ms, relógio esperou 0; recomposição da maquete 865 ms; 2 travadas (uma de 213 ms ao gerar o mundo de novo no fim da medição, a investigar no fechamento). O ritmo de quadros dessa tela virtual não vale (ela não limita a 60 Hz).
- Também corrigido no caminho: buraco na margem de lago encostado em outro nível de água; frestas na água do mar; água sobrando para fora do rio em lascas azuis (dique baixo onde o rio corre acima do chão ao lado). As opções de URL `relevo=`, `pedras=`, `oleo=` e `aa=` saíram: as escolhas estão feitas.
- [x] Regras do bloco e decisões pendentes registradas; lista de lugares da Bahia em `docs/02-marcos.md` (variedade de geologia, sem marco).

## Bloco "fazer a maquete funcionar"
**Bloco encerrado em 2026-11-09:** o usuário respondeu as decisões (ritmo 5, petróleo 2, FXAA, lista de espécies 1) e abriu o bloco "fechar o M3", acima.

Decisões em `docs/decisoes.md`. **A medição que vale é o "Medir desempenho" no Firefox do usuário, em tela cheia, na tomada;** as capturas também saem do Firefox, em janela de 1920×1080.
- [x] A1 tranco no corte (`docs/M3-defeitos.md`) · [x] A2 setas (parcial, ver `docs/M3-defeitos.md`) · [x] A3 pausa · [x] A4 animal sem cabeça · [x] A5 bolas brancas · [x] A6 mancha do terremoto · [x] A7 fumaça · [x] A8 GPU da transição (`docs/M3-defeitos.md`)
- [x] B1 opções de ritmo (`docs/M3-ritmo-do-tempo.md`; sem código até a escolha) · [x] B2 animação lisa · [x] B3 seca suave
- [x] C1 meteoro · [x] C2 tsunami · [x] C3 furacão · [x] C4 raio · [x] C5 fogo (ritmo depende de B1) · [x] C6 tempestade de areia · [x] C7 terremoto
- [x] D1 animais (corpo e rig; conferir nas folhas) · [x] D2 grupos · [x] D3 geleira · [x] D4 deserto · [x] D5 montanhas · [x] D6 terraços · [x] D7 jazidas · [x] D8 petróleo

## Modo de trabalho (usuário, 2026-11-04)
O usuário só faz testes objetivos e decide design e mecânica; o resto é do Claude Code, que para só no fim.

## Bloco de opções do portão do M3
- [x] Triagem das referências: 27 imagens em `docs/img/referencias/`, índice em `indice.png`, ressalvas em `LEIAME.md`.
- [x] Decisões, reversões (petróleo misto, dragão mítico) e itens de marcos futuros registrados em `docs/decisoes.md`, `03`, `04` e `02-marcos.md`.

- [x] `/previa/atual/` e deploy que não apaga as prévias (PR #4, no `main`); "Jogar" do README e "Website" apontando para ele.
- [x] Protótipo novo: globo 2D, corte, maquete em pedaços com detalhe 4×, sombra em partes, FXAA, botão "Medir desempenho" e linha de versão (`prototipo/index.html`; motores em `antigo.html`).
- [x] Opções com imagem: `docs/M3-decisoes-visuais.md` (paleta, relevo, 2D), `docs/M3-escala.md`, `docs/M3-meteoro.md`.
- [ ] **Parado esperando:** a medição do usuário no Chrome e as decisões de paleta, relevo, aplicação do 2D, escala, suavização e meteoro.

Medição do Claude Code: `docs/medicao-m3-bloco-opcoes.txt`. Portão e primeira rodada: `docs/M3-portao.md`. O código do protótipo fica em `prototipo/` e o jogo não o usa.

## Antes do merge (teste da `3238cd7b`, usuário, 2026-11-05)
Aprovados: relatório do Chrome (60 fps, nenhum quadro > 50 ms, relógio esperou 0, 0 travadas da data), tempo geológico; tsunami "bem melhor".
- [x] **Impacto do meteoro em alta velocidade:** batia 12 passos depois de entrar (50 ms em 20×) e a rocha levava 1 s. Agora o passo do impacto
  conta 1 s na velocidade atual (natural: sorteado 2.200 passos antes, mundo igual em qualquer velocidade). Medido quadro a quadro em 1×, 5×, 20× e Máx (5 tiros
  cada, build de produção): clarão e tremor no mesmo quadro em que o impacto chega; a cratera apareceu nesse quadro em 18 de 20 tiros (nos outros 2, no Máx, a
  medida não separou a cratera do resto da mudança do globo). A rocha estava a 98–100% do caminho em 1×, 5× e 20× e a 92–100% no Máx (ritmo variável).
  Imagens: `docs/img/m2-meteoro-20x-quadros.png`, `docs/img/m2-meteoro-max-quadros.png`.
- [x] **Data rolando:** os números sobem até o salto novo em ~630 ms, como um contador, e assentam no valor exato. Só um número por quadro
  durante a rolagem; 0,015 ms por troca, nenhum quadro lento em 60 s (20×) e 20 s (Máx).
- [x] **"Medir desempenho" de novo (build de produção):** 15 cenários a 60 fps, pior quadro 17 ms, 0 travadas, relógio esperou 0 (`docs/medicao-2026-11-05-final.txt`).
- [x] **Registrados em `docs/02-marcos.md`:** alcance do tsunami M 9,5 (atinge o planeta inteiro) e as travadas de 1.852 ms e 717 ms.

## Última rodada (mensagem do usuário, 2026-11-05)
Aprovados no teste da `2d9a2156`: crateras com limite, arquipélago, cartões, desenho novo do meteoro, clima sem
tranco. O fogo em volta da cratera fica. Quadros "janela sem foco" não contam.
- [x] 1. **Modo de tempo geológico:** em 20× ou Máx com placas andando, planeta inteiro, zoom travado, data de 500 em
  500 anos (20×) ou de 1.000 em 1.000 (Máx), com aviso. Voltando a 1×–5× (ou parando as placas), o zoom de antes volta.
  Pausado, o zoom destrava. **O Máx agora freia conforme o ajudante trabalha, em vez de correr até o limite e parar:**
  medido 40 s com placas 100%: relógio esperou 0, 0 travadas, 60 fps, pior quadro 24 ms, 1.407 passos/s (117 anos/s; antes
  ~1.930 passos/s, 160 anos/s, com 41 s parados em 60 s). Saltos: ~8,5 s no Máx e 25 s em 20× (20 anos/s).
- [x] 2. **Meteoro liso em 1×:** a posição vinha do passo do jogo, que a tela conhece em degraus (10 por segundo). Agora
  anda em tempo real e só para se o jogo parar. Medido quadro a quadro: 60 quadros em 1 s, passo igual (0,015–0,018), nenhum parado.
- [x] 3. **Cartões na primeira abertura:** link sem semente abre em "Escolha o seu mundo" e o mundo só nasce depois de
  Criar (sem cancelar). Link com semente ou tipo, ou recarregar depois de criar, vai direto para o mundo. A medida "primeira
  abertura" desconta o tempo do jogador escolhendo. Conferido no Chromium, por toque.
- [x] 4. **Tsunami:** M 9,5 entra até ~1/5 da largura do continente atingido, pelo terreno baixo (imagem
  `docs/img/m2-tsunami-quinto.png`). Magnitudes menores: 1/20 · 1/12 · 1/8 · 1/6 da largura. Medido: 12 M 9,5 seguidos, 60 fps, pior
  quadro 23 ms, relógio esperou 0, 0 travadas. Isso muda a R6 e tira o alcance do tsunami do ajuste fino.
- [ ] 5. **Travada de 3,5 s pausado: causa NÃO achada; nada corrigido.** Não reproduzida (ver `docs/bugs.md`). O registro agora
  separa "tela ocupada" (e quanto) de "tela livre esperando o quadro": se voltar, a linha diz de que lado está.
- [x] 6–10. **Registrados em `docs/02-marcos.md`:** ilhas estilo mar Egeu, formato dos continentes, modo econômico, B5, B7 e B8 no
  ajuste fino depois do M3; camadas estranhas sobrepostas no portão do M3.
- [x] 11. Três testes do usuário: aprovados na `3238cd7b`.


## Medição do Claude Code nesta rodada
`docs/medicao-2026-11-05.txt` (`cd49610`, build de produção, Chromium headless com GPU real, 1080p, na tomada): 15 cenários a 60 fps, pior
quadro 17 ms, nenhum > 50 ms, GPU pior média 6,2 ms, memória 202 MB, geração 0,96 s, abertura 1,48 s, pior recomposição 780 ms, relógio
esperou 0, 0 travadas. **Máx com placas 100%: 1.562 passos/s, relógio esperou 0, 0 travadas da data, 60 fps** (antes 1.930 passos/s, 41 s
parados em 60 s, 74 travadas). O relatório do Chrome do usuário é a palavra final.

## Rodada de 2026-11-04 (feito, com commit)
B1 + B2 `5da8db9` · B3 `40211f6` · tipo de mundo `1c7c43e` · README, ajuste fino e portão `0c6dce7` · T14 e este arquivo.

## Rodada de 2026-11-03, segunda (feito, com commit)
Docs e regras `0ae298d` · B1/B2/B4 `592a427` · proposta das crateras `42f4d7d` ·
meteoro `97f1211` · B5/B8 `ce37dc9` · B7 `135a67c` · B10 `13e1323` · tsunami `5121edd` · este arquivo.

## Onde estamos
- **Marco:** M2 — Geologia viva (`docs/M2-especificacao.md`).
- **Aparelho-alvo mudou (decisão do usuário, 2026-10-17): o notebook** (Vivobook Go E1504FA, Ubuntu,
  Radeon 610M, tela 1080p 60 Hz com toque). O celular saiu do projeto, sem meta. O "Medir desempenho"
  roda no notebook. **Metas aprovadas (2026-10-17):** 60 fps de média, mínimo ≥ 50, nenhum quadro
  > 50 ms em todos os cenários; geração ≤ 1,5 s (primeira abertura ≤ 2,5 s); recomposição ≤ 1 s sem
  o relógio esperar; globo ≤ 8 ms de GPU; memória ≤ 400 MB. O relatório tem que passar a mostrar
  GPU e memória (entra na R1).
- **Feito na rodada do teste da `50f0dca`** (detalhes em `docs/decisoes.md` e na especificação):
  pontos rosa/azuis no gelo corrigidos (cor estourava o byte); costa reta; quadrados a partir de 3–6 px
  (sem formas redondas entre os pixels); faixas arrastadas nas fronteiras de placa de longe corrigidas;
  minério em pixels quadrados; jazidas maiores (mesmo número) formando-se a cada 1.000–10.000 anos por
  frente; plataforma continental larga (pontes de terra no máximo glacial); controle de temperatura
  suave (1 °C/s); setas ↑/↓ zoom e ←/→ giro, mãozinha sobre o globo, toque curto mostra bioma e jazida.
- **Bloco Desastres (T8–T12), terminado:** T8 feita (terremotos por tensão nas fronteiras,
  tsunamis que andam pelo mar e alagam costa baixa, marcas temporárias, animações na camada de cima);
  T9 feita (vulcões em arcos e dorsais, pontos quentes formando cadeias de ilhas, cinzas que somem);
  T10 feita (seca, enchente, furacão com trilha, incêndio sob seca, nuvens com furacões em espiral);
  T11 feita (provocar cada desastre tocando no globo, frequência de Nenhum a Muitos, "Ver tensão");
  T12 feita (aviso dos grandes no alto, "Lista" no menu Desastres, tocar leva a câmera até lá).
  Medido no notebook (1080p): 60 fps com "Muitos" a 20× e placas 100%, de longe e de perto.
- **Teste da `b3297292` (2026-10-17), decisões do usuário** (detalhes em `docs/decisoes.md`):
  metas aprovadas; controles ficam (sem tecla para norte/sul); polos trocam pela proposta (sem
  deformar o que passa por cima perto do polo; calotas e variação de cor; textura fina no M8); a
  "tampa" sem nuvens em volta do polo tem que sumir; floresta tropical e minérios aprovados; prioridade
  visual = o que o desastre faz no mundo (acabamento no M8); **redesenho dos desastres**.
- **T13 feita (2026-10-19):** teste automático `tests/sim/long-run.test.ts`: o relógio inteiro
  (placas, clima, gelo, desastres) no padrão do jogo por 12.000 anos, 3 sementes, N = 128. Terra entre
  20% e 40% o tempo todo, nenhum valor inválido, ≥ 3 continentes no fim, montanhas, os 10 tipos de
  desastre e avisos na frequência do "Raro". Passa (~40 s). Achado: em N = 64 a lava que vira terra no
  mar sobe a terra para 40–42% (a lava anda em células, muita área numa grade pequena); no jogo
  (N = 256) a terra fica estável em 28–32% (medido). Registrado em `docs/decisoes.md`.
- **R9 feita (2026-10-18):** "Raro" recalibrado (um aviso a cada ~1–1,4 min em 1×, medido) e cenário
  "desastres Muitos, 20×" no "Medir desempenho": 60 fps, relógio a 240 passos/s.
- **R8 feita (2026-10-18):** furacão e ciclone andando no relógio (até 2 por quadrante, 8 no mundo),
  desenhados com as nuvens do globo torcidas em espiral, olho nos fortes; estrago no caminho (vegetação
  derrubada, ressaca na costa, enchentes pela chuva); raio do jogador vira furacão de fogo.
- **R7 feita (2026-10-18):** vulcões no mapa desde o começo (arcos e pontos quentes), cone de verdade
  com cratera, dormindo séculos e acordando com lava na cratera; erupção com a lava descendo por um canal
  e seguindo o terreno, esfriando em basalto (no mar vira terra); cinzas e raios nas fortes; raio acorda
  vulcão; o jogador acorda um vulcão ou cria um novo. O chão (vegetação, estados, rocha) e os vulcões
  andam com as placas.
- **R6 feita (2026-10-18):** tsunami nas células, passo a passo: o mar raso recua, a faixa de espuma
  chega às costas, a água entra em terra pela magnitude (3 a 28 células, parando no terreno alto), volta
  e deixa lama; a costa perde 5–20 m para sempre. M 7,5–9,5 no cartão.
- **R5 feita (2026-10-18):** terremoto com fenda irregular ao longo da fronteira e deslizamentos
  descendo as encostas, crescendo com a magnitude (M 6–9,5 no cartão); encosta perde altura para sempre;
  tela tremendo (só a câmera) pela magnitude e pela distância. Sem os anéis por cima.
- **R4 feita (2026-10-18):** seca grande e irregular virando semiárido célula a célula (vegetação
  morrendo ano a ano, mais no miolo; calor +2 a +6 °C no toque) e voltando depois; enchente subindo em
  ~1 s a partir do ponto mais baixo pelo terreno baixo, ficando 1–3 anos e deixando solo fértil (e lago
  numa bacia fechada). Sem "rodela" por cima.
- **R3 feita (2026-10-18):** incêndio andando célula a célula no relógio (vento, seca ×3, combustível
  por célula), frente amarela, queimada e a vegetação voltando; raio como desastre novo (Desastres →
  Raio): clarão e, em vegetação, fogo; raios naturais acendem os incêndios (mais na seca); incêndio do
  jogador mais forte (foco maior). Aviso do incêndio grande quando ele apaga.
- **RG feita (2026-10-18):** GPU do globo dentro da meta no notebook (médias: de perto andando 5,0 ms,
  de perto na transição 6,8, meio andando 7,1, meio na transição 7,8; quadros isolados até 8,4 ms a
  média distância). Placas vizinhas guardadas a 8 passos, distância até a outra placa na textura, e a
  transição lendo uma imagem guardada na recomposição em vez de desenhar o globo duas vezes. A imagem
  não muda (conferido pixel a pixel).
- **RL feita (2026-10-18):** relevo em degraus (níveis a cada 150 m, sombra ao pé do degrau e borda
  clara, luz de noroeste), igual ao quadro 7 da proposta; vale de perto e de longe.
- **R2 feita (2026-10-18):** vegetação por célula em % e estados de célula (em chamas, queimada, lava,
  basalto, alagada, lama, fenda, solo fértil, calor, cinzas) com cor célula a célula e recuperação na
  velocidade do bioma; desastres podem andar passo a passo no relógio (os de hoje ainda instantâneos,
  refeitos nas R3–R8); provocar voltava para 1× (revertido em 2026-10-19); fileira de força no cartão; avisos no canto inferior
  esquerdo; a lista saiu; tocar mostra estado e vegetação. Verificado no Chromium (Vulkan, 1080p).
- **Bloco Desastres v2 (R1–R9, mais RL relevo e RG GPU), especificado e aprovado em `docs/M2-especificacao.md`:**
  vegetação por célula em %, estados de célula (em chamas, queimado, lava, basalto, alagado, lama,
  fenda, solo fértil, calor) que mudam a cor e se recuperam; desastres andando passo a passo no
  relógio; incêndio célula a célula (campo queima) e raio novo; seca com calor; enchente nova (chuva,
  terreno baixo, solo fértil); terremoto com tela tremendo, fenda e deslizamentos; tsunami que recua,
  avança 3–14 células e raspa a costa; vulcões no mapa com cratera, adormecido/acordado e lava;
  furacões das nuvens, vários, ciclone/furacão, estrago no caminho; magnitude ao provocar; avisos no
  canto inferior esquerdo, sem lista. Imagens: `docs/img/m2-dv-*.png` e `docs/img/m2-nuvens-polo.png`.
  **Respostas do usuário (2026-10-18):** provocar volta para 1× (revertido em 2026-10-19); tsunami e terremoto
  mudam o relevo para sempre, pouco (reverte 2026-10-15); raio e vulcão nos dois sentidos; raio num
  furacão cria furacão de fogo; enchente aprovada; tsunami de 3 a 28 células; seca maior e semiárida
  (caatinga) célula a célula; terremoto pela magnitude, fenda irregular; vulcão com tamanhos, lava pelo
  terreno, cone e basalto separados; seletor do furacão por categoria; relevo do terreno: proposta
  antes. Aprovados: raio e incêndio, enchente, desenho do tsunami, nuvens, tampa do polo.
- **Fronteiras de placa:** o usuário não voltou a reclamar no teste da `b3297292`.
- **Limite:** a textura de cores guarda o bioma em 4 bits (16 biomas, o número de hoje). Bioma novo
  exige mudar isso; bioma novo só perguntando ao usuário, com o custo.
- **Decidido em 2026-10-16 (teste do Bloco G):** `42` é falha conhecida de latitude; critério de
  formas mantido; pedacinhos de terra no oceano depois de colisões são aceitáveis; polos, neve demais
  e biomas pouco variados vão para a T7.
- **Direção geral do usuário (2026-10-16):** o mundo real é a base, não uma cópia exata; o que precisar
  mudar para o jogo funcionar bem pode mudar, com o usuário decidindo o que tiver efeito de jogo.
- **Regra reforçada pelo usuário (2026-10-16):** mecanismo novo com efeito de jogo, mesmo para fazer
  um critério passar, é decisão de design: perguntar antes.
- **Método (regra do usuário, 2026-10-16):** teste por bloco. Sigo de tarefa em tarefa e só paro no
  fim do bloco, com prévia e lista numerada do que testar; paradas obrigatórias: decisão de design,
  teste de portão, meta de desempenho quebrada na estimativa. Blocos do M2: G (correção 2, G3, G4);
  minerais e clima (T6, T7); desastres (T8–T12); final (T13, T14).
- **Correção 1** (`9d5f101`) está na prévia; o teste dela entra na lista do fim do Bloco G.
- **Ordem aprovada:** correção 1 → correção 2 (ajudante 2) → G3 → G4 (continente amassa e vira
  montanha, especificação antes) → T6 em diante.
- **Direção do usuário (2026-10-16, corrigida por ele):** uma coisa por vez, bem feita, cada módulo
  respeitando o seu limite, sem virar bagunça. Não é "não mexer mais em placas": é não misturar.
  Fechar o G3 dentro do que já foi especificado e seguir a lista do marco. Melhoria nova (de placas ou
  de outro módulo) que não seja bug vai para os docs e entra na sua vez; reclamação fora do módulo atual:
  registrar e seguir na prioridade.
- **Prévia:** berzeruska.github.io/sandbox-mundo/previa/marco-2/ — a linha "versão" do painel Dados
  tem que mostrar o último commit do `marco-2` com mudança no jogo.
- **Publicado em `main`:** v1.1.

## Decidido em 2026-10-16
1. Correção 1 aprovada: fenda entre continentes com menos de 3 células nasce como vale de rifte.
2. Tempo travando: opção (b) completa, a recomposição vai para o ajudante 2 com memória compartilhada
   (SharedArrayBuffer); a opção (a), recomposição mais barata, vem depois. Primeiro: testar no celular
   se a memória compartilhada funciona; se não funcionar, perguntar antes de seguir com cópia. O "pior"
   do relatório passa a ser por cenário.
3. Plano de 3 ajudantes do M2 ao M7 e teto de 150 MB de RAM para os dados do jogo (Hot 50i com 4 GB),
   medido no fim de cada marco: `docs/01-arquitetura.md`.
4. Continente apagado na colisão vira G4 (amassar e virar montanha), especificação aprovada antes.
5. Registrados para depois: nuvens, tempestades e furacões em redemoinho na T10; humanos nômades com
   caça antes da agricultura no M4.

## Perguntas respondidas (2026-10-16)
- **Placas em zero liberam o ajudante 1?** Já liberam: sem deriva não há recomposição, e o ajudante 1
  só trabalha quando há passo a dar; o núcleo fica para a tela (placas paradas 91 fps contra 82–85 em
  100%). O plano não muda trabalho de ajudante conforme a velocidade das placas (o resultado
  dependeria do momento, quebrando o determinismo). Com o ajudante 2, nem em 100% as placas pesam no
  ajudante 1.
- **Pré-calcular geologia ao gerar o mundo?** O futuro das placas não (o pincel e a ruptura forçada
  mudam o rumo, e guardar estados futuros custa ~10 MB cada). Geometria e tabelas do clima já são
  pré-calculadas. O ganho real é "recalcular só o que mudou": hoje, depois de cada recomposição, o
  clima, a distância da água e as cores são refeitos no mundo inteiro, quando só a faixa das fronteiras
  e o que fica a favor do vento mudam. Isso entra na opção (a).

## Feito no M2
- T1 menu por categorias, T2 Web Worker, T3 placas, T4 movimento e controle "Placas",
  T5 fronteiras e relevo (critério de "bonito" passa em 5 sementes).
- Geração v2 (costas e bacias), aceita.
- Correção do travamento do celular em "Gerando mundo… 92%".
- D1–D5 desempenho: metas batidas no celular.
- Correção dos pedaços de placa que colidiam para sempre (`d36c156`), confirmada no celular.
- Menu e painel Dados compactos no celular (`f55e289`).
- G1 latitude (`bcfba4b`), aprovado no celular.
- G2 ciclo de Wilson (`c0660ea`), testado no celular: "bem mais liso".
- Etiqueta "PRÉVIA" não cobre mais o fps do painel Dados (`4a11cf8`): some com o painel aberto.
- G3, riftes traçados: fendas traçadas célula a célula (serpenteiam, degraus de falha transformante,
  junção tríplice, aulacógeno, terceiro braço, microcontinente, margem igual dos dois lados, rifte que
  abre como zíper); geração v3 (a Pangeia nasce soldada e se parte por riftes). Os testes de formas de
  `terra` e `mundo` voltaram a ser testes normais e passam. Geração ~+0,2 s no celular (estimativa
  ~2,9–3,0 s, no limite da meta).
- G4, colisão vira montanha: cordilheira e planalto na placa de cima, crátons com escarpa, oblíqua
  mais baixa e larga, picos e passagens, ombreira de rifte; erosão 0,5% e alisamento 3% (decisão do
  usuário). Altitudes aos 10 min no alvo do mundo real em 4 de 5 sementes.
- Correção 2, ajudante 2 "Terra": memória compartilhada "sim" no Hot 50i; recomposição, clima e cores
  em outro worker, aparecendo 480 passos depois; "pior" do relatório por cenário; "relógio esperou".
- Correção 1, vale de rifte: fenda entre continentes nasce como vale; com 3 células de largura o meio
  vira mar; rifte parado fica como vale em terra (aulacógeno, opção 1 do usuário).

## Pendente no M2
- [ ] Teste do usuário e ok para o merge (acima).
- [ ] A1, metas na bateria: aberta até a medição do usuário na bateria (na bateria a GPU passou de 8 ms em 2026-11-03).
- [ ] Temperatura "no máximo" depois de uma era do gelo: não reproduzida; o usuário não voltou a relatar.
- [ ] Travadas de 1,8 s e 3,5 s (tela, pausado): não reproduzidas; o registro agora separa a causa.
- [ ] **Falha conhecida:** semente `42` com 33% da terra acima de 60° em N = 256 aos 10 min.
- [ ] Opção (a), recomposição mais barata e clima só onde mudou (complemento da correção 2).
- [x] T13 e T14. B10 (v) virou o tipo "Continentes menores" (o padrão fica como está: 12 de 20 sementes no critério).
- Depois do M3: ajuste fino dos desastres (B5, B7, B8; `docs/02-marcos.md`).

## Últimas medições no notebook (aparelho-alvo desde 2026-10-17)
- 2026-11-05, última rodada: ver "Medição do Claude Code nesta rodada", acima.
- 2026-11-04, T14 (`0c6dce7b`, Claude Code, build de produção, Chromium com GPU real, 1080p, na tomada): 60 fps nos 15
  cenários, pior quadro 17 ms, GPU ≤ 6,2 ms, memória 215 MB, geração 0,95 s, abertura 1,46 s, pior recomposição 743 ms,
  relógio esperou 0, 0 travadas. Falta o relatório no Chrome do usuário.
- `9b5ba0d4`, medido pelo usuário (Chrome, na tomada): 60 fps, GPU ≤ 5,7 ms, 246 MB, abertura 1,7 s, recomposição ≤ 631 ms;
  28 travadas da data e uma de tela de 1,8 s no rodapé.
- 2026-11-03 (Claude Code, build de produção, Chromium com GPU real, **na bateria** 57%, perfil
  "balanced"): 854×407 → 60 fps, nenhum quadro > 50 ms, relógio esperou 0, 0 travadas, geração 1,41 s,
  primeira abertura 1,65 s, pior recomposição 924 ms. 1920×1080 depois das correções → 60 fps, nenhum
  quadro > 50 ms, relógio esperou 0, 0 travadas, geração 1,47 s, primeira abertura 1,62 s, pior
  recomposição 997 ms, memória 107 MB de dados / 213 MB a página; **GPU acima de 8 ms na bateria**: longe
  5,7, de perto 10,6 (pior 15,9), de perto andando 8,5, meio andando 9,5, meio na transição 9,1 ms.
- `d7479ae2`, medido pelo usuário (Chrome, 29/10, desenho 854×407): quadros de 83, 67 e 83 ms em três
  cenários; relógio esperou 195 ms na deriva longa; primeira abertura 2.666 ms; geração 1.489 ms; pior
  recomposição 976 ms; 3 travadas de 233–767 ms ao abrir. Diagnóstico e correções na rodada de 2026-11-03.
- 2026-10-20 (rodada da noite, prévia `66ca7041`, Chromium com GPU real, pelo Claude Code): ver "Testes
  que o Claude Code rodou" acima. Resumo: todas as metas; pior recomposição 600 ms; relógio nunca
  esperou; 0 travadas em 5 min de 1× com placas 100% e com 12 tsunamis 9,5 seguidos.
- `58f53e79`, medido pelo usuário (Chrome): 60 fps, nenhum quadro > 50 ms, GPU ≤ 3,7 ms, memória 158 MB,
  geração 1,0 s, primeira abertura 2,3 s; relógio esperou 114 ms ("deriva longa"); 4 travadas de ~300 ms
  em 1× com placas 100%; pior recomposição 980 ms ("aplicar" 223 ms). Corrigidos na F3/F4.
- 2026-10-19 (correções E1–E13): no notebook, 150 s em 1× com placas 100% sem outra carga: 0 travadas.
  Recomposição no Node (N = 256, mesmo trecho): ~430 ms (placas 230 · clima 74 · cores 80 · aplicar 40)
  contra ~390 ms na RG. "Medir desempenho" do Claude Code **não vale** desta vez (o jogo do usuário
  estava aberto no Firefox, dividindo CPU e GPU): fica para o relatório do usuário (item 13).
- `d6443190`, medido pelo usuário: relógio esperou 81 ms em "desastres Muitos, 20×"; 195 travadas da
  data de 300–376 ms em 1× com placas 100% por volta das 07:27; recomposições ~650–720 ms. Na mesma hora
  o Claude Code rodava sondas e testes pesados no notebook.
- R1 (2026-10-18, Chrome, 1080p): 60 fps em todos os cenários, pior quadro 17 ms; **GPU do globo**
- Depois da C12 (2026-10-18, Chrome headless no notebook, 1080p): 60 fps em todos os cenários, pior quadro
  17 ms, **0 travadas** (a medição de GPU não conta mais); "desastres Muitos, 20×": relógio 240 passos/s,
  0,7 ms por passo, ocupado 16%; GPU: longe 2,2, de perto 4,1 (um quadro isolado de 18 ms na medição;
  na rodada anterior o pior foi 3,8), de perto andando 3,9, transição 5,2, meio andando 5,5, meio na
  transição 6,1, longe com desastres 3,0 ms; memória: dados 90 MB, página 181 MB; geração 0,85 s.
- `30e5e93`, medido pelo usuário (Chrome, notebook): 60 fps em todos os cenários (inclusive desastres
  "Muitos" 20×), pior quadro 36 ms, GPU ≤ 6,8 ms, memória 160 MB, geração 0,93 s; 6 travadas no rodapé
  (117–217 ms em 20× logo depois de recomposição; ~1 s em 1× mexendo na temperatura): em correção (C1).
- R9 (2026-10-18, Chrome headless no próprio notebook, 1080p): 60 fps em todos os cenários, inclusive
  "desastres Muitos, 20×" (placas 100%), pior quadro 17 ms; relógio nesse cenário 240 passos/s, 0,5 ms
  por passo, ocupado 12%; GPU: longe 2,9, de perto 4,3, de perto andando 4,6, de perto na transição 6,1,
  meio andando 6,8, meio na transição 7,6 (um quadro isolado 9,7), longe com desastres 3,4 ms; memória:
  dados 90 MB, página 180 MB.
- RG (2026-10-18, Chrome headless no próprio notebook, 1080p): 60 fps em todos os cenários, pior quadro
  17 ms; GPU do globo: longe 2,8 ms, de perto 4,3, de perto com placas andando 5,0 (pior 6,6), de perto
  na transição 6,8 (pior 8,2), meio andando 7,1 (pior 8,4), meio na transição 7,8 (pior 8,3); memória:
  dados ~84 MB, página 176 MB; geração ~0,9 s, primeira abertura 1,6 s; recomposição 330–520 ms,
  relógio sem esperar. As "travadas" de 200–350 ms no fim do relatório são da própria medição de GPU
  (40 desenhos seguidos esperando a GPU).
  longe ~4 ms, de perto parado ~4 ms, de perto com placas andando ~8 ms (14,6 ms na transição de 0,35 s
  depois de cada recomposição) — **acima da meta de 8 ms**; memória: dados ~78 MB, página 186 MB;
  geração 0,84 s, primeira abertura 1,59 s; recomposição ~320–510 ms, relógio sem esperar.
- `b3297292`, medido pelo usuário (Firefox, 1920×1080): mínimo 59–60 fps em todos os cenários, pior
  quadro 34 ms, nenhum acima de 50 ms, geração 0,96 s, primeira abertura 2,25 s. Faltaram GPU e memória.
- Fim do bloco Desastres (`b357aaa`), 1920×1080: "Medir desempenho" 60 fps em todos os cenários (com
  as nuvens), pior quadro 17 ms; desastres em "Muitos" a 20× com placas 100%: 60 fps, pior quadro
  16,7 ms, relógio a 240 passos/s sem esperar.
- 2026-10-17, 1920×1080: 60 fps (teto da tela) em todos os cenários, inclusive de perto e placas 100%;
  pior quadro 17 ms; geração 0,79 s (primeira abertura 1,48 s); recomposição ~330 ms, relógio sem
  esperar; clima ~88 ms no ajudante.

## Histórico: medições no celular (Infinix Hot 50i, fora do projeto desde 2026-10-17)
- Metas: pausado ≥ 85 fps; tempo rodando ≥ 60; placas em deriva ≥ 30 (nunca < 20); geração ≤ 3 s.
- `0155233d` (rodada depois do Bloco G, relatado pelo usuário): geração **2,8 s** (meta 3 s); metas de
  fps batidas; primeira abertura 5,0 s (antes 4,6); travadas 147 da tela e 11 da data, todas de
  110–130 ms, com placas 100% a 20× (tratado na rodada seguinte, falta medir).
- `f18969a2` (fim do Bloco G, relatado pelo usuário): geração **3,9 s (acima da meta; corrigido na
  rodada seguinte, falta medir)**; pausado parado 81 (a tela não desenha nada nesse cenário; a meta
  agora vale para "pausado, girando"); "relógio esperou 0 ms", mas o usuário viu a imagem engasgar e a
  data pular de 20 em 20 anos com placas 100% a 20×.
- `c0660ea5`:
- Pausado: 80 fps parado (**abaixo da meta**, antes 91; vigiar no próximo relatório), 91 girando.
- Tempo 20×, placas paradas: 91. Placas 100%: 82–85 (mín. 59). Deriva longa: 84. Ruptura forçada: 84.
- Geração: 2,7 s.
- Recomposição: 900–1.260 ms em média (placas 620–990 · clima ~170). Worker 192 passos/s em vez de
  240 (é o "tempo travando").

## Ressalvas conhecidas (G2/G3)
- O "supercontinente" é um aglomerado de continentes encostados, não uma massa compacta.
- Nas sementes `mundo` e `42`, às vezes o supercontinente volta em ~2 min; em geral, quando o critério
  de formas falha, é porque dois continentes colidiram e se soldaram logo depois da quebra (12 de 20
  sementes passam aos 3 min).

## Ideias registradas para marcos futuros (não fazer agora)
- 2026-10-18: M8 com lua (bolinha cinza orbitando) e sol (bola amarela ao fundo); furacão com cara de
  mapa de meteorologia.
- 2026-10-18: o semiárido da seca mais bonito com a ecologia (M3, `docs/04-ecologia.md`); referência
  da câmera em primeira pessoa: vídeo do Andrezitos com o WorldBox em 3D (`docs/02-marcos.md`).
- 2026-10-18: câmera em primeira pessoa de um indivíduo (M8 ou depois; depende das criaturas e do
  pseudo-3D).
- 2026-10-17: características do mundo em porcentagem; seca −30% de vida; furacão "puxa as coisas";
  terremoto destrói o que há em cima (`docs/04-ecologia.md`); nômades caçam depois de "dominar o
  fogo" (M4); eventos de exemplo da crônica: "Fim da Pangeia", "Ora, temos um Sócrates aqui",
  "Piromania" (`docs/07-cronica-nomes.md`).
- M3: escala do planeta × tamanho dos humanos (sem humanos de 1 pixel; 3 opções em `docs/02-marcos.md`);
  base do feedback ambiental; floresta grande afeta o clima; criaturas vistas de cima (confirmar na
  especificação do M3 que a vista de perto e a escala permitem).
- M6: floresta grande muda a doutrina de guerra.
- M3/M4: água potável; M4: humanos escavando revelam petróleo; M4/M7: fontes de energia para usinas.
- M3, M4 e M8: zoom maior que o de hoje, para caberem humanos pequenos (montanha de 50 pixels com homem
  de 5 fica estranho).
- T10 (neste marco): nuvens translúcidas que somem ao aproximar; tempestades e furacões em redemoinho
  alterando só o clima da região.
- M4: humanos começam nômades, com caça, antes da agricultura; uso econômico dos minerais; desmatamento; cidade sobre terreno que muda.
- M5: quatro classes sociais; crônica permanente.
- M6/M7: doutrinas de guerra, recursos estratégicos, consequências ambientais da guerra.
- M8: acabamento visual do menu de ferramentas; formações de erosão vistas de perto (pilares de
  arenito, "braços" de pedra).
