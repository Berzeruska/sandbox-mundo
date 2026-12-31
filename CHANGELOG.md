# Changelog

## [Não lançado]

## [8.0] — aguardando a aprovação do usuário — Marco 8: acabamento (branch `marco-8`, tag `marco-8-pronto`)
- **Som** sintetizado no navegador (sem arquivo nem pacote): vento de perto, fogo, tiros e tanques na guerra, estrondo de impacto, bomba,
  vulcão e terremoto, trovão; mais alto perto do centro da tela; botão "Som" no menu Mundo; toca depois do primeiro toque.
- **Noite e estações de perto:** outono (copas laranja e marrons) e inverno com neve pelo mês do jogo e pela latitude; noite num ciclo de
  4 minutos com as janelas e o fogo acesos; botão "Noite e estações".
- **Lua e sol** no espaço em volta do globo; **modo econômico** (parado, a vista de perto desenha 12 quadros por segundo).
- **Degrau do terremoto** (M ≥ 8: um lado da falha sobe e o outro desce, para sempre). **Toques:** no ano pausa e volta, no selo troca a
  velocidade; avisos embaixo da etiqueta.
- **Formas do relevo de perto:** pilares de arenito, morros testemunho e mesas nos desertos, estepes e cerrados; dolinas no calcário.
- Pequenos: topo da fumaça mais claro, outono menos vivo.
- Medição: `docs/medicao-m8.txt`; teste de 1000 anos: `docs/teste-1000-anos.txt`; comparação: `docs/comparacao-desempenho.md`.

## [7.0] — aguardando a aprovação do usuário — Marco 7: tecnologia militar (branch `marco-7`, tag `marco-7-pronto`)
- **Épocas militares por país:** antiga → pólvora → industrial → mecanizada → aérea → atômica, pela pesquisa (gente × inovação ×
  intelecto) e por um recurso estratégico (enxofre/nitrato/ferro, carvão/ferro, petróleo, petróleo + bauxita/cobre, urânio), no território
  ou comprado de um parceiro de troca. O recurso que falta vira objetivo de guerra.
- **Na guerra:** pólvora mais mortal; trincheira da época industrial; tanques tiram o bônus da trincheira e dão a doutrina "batalha
  profunda"; aviões bombardeiam povos (mortos, crateras grandes, fogo na mata); dois países atômicos não brigam (dissuasão).
- **Energia e ambiente:** carvão e petróleo juntam carbono, que aquece o clima até +2,5 °C (Crônica a cada meio grau).
- **Reconstrução:** os povos crescem mais rápido por 30 anos depois da paz.
- **Desenho:** tanque de lado com camuflagem, avião visto de cima com sombra, bomba com bola de fogo e fumaça clara; no globo, tanque e
  avião pequenos ao lado do número do exército.
- Medição: `docs/medicao-m7.txt`.

## [6.0] — aguardando a aprovação do usuário — Marco 6: guerra (branch `marco-6`, tag `marco-6-pronto`)
- **Guerra entre países:** tensão pela fronteira, pelo temperamento do líder e pela fome; declaração, exército mobilizado com general e
  doutrina (emboscada, massa, montanha, terra arrasada, a todo custo), marcha, batalha pela força (soldados × moral × suprimento × terreno
  × doutrina × trincheira × chefe), cerco e conquista de aldeias, moral nacional, paz com legitimidade e trégua.
- **Trincheira:** frente parada por 2 anos (da época moderna) cava a vala longe das aldeias, fora da água e com terra de ninguém;
  defende mais; depois da guerra o mato volta em 3 estágios e ela some em ~260 anos.
- **Crateras de artilharia** ficam no chão como as do meteoro (fora da trincheira).
- **De perto:** a vala com o oval de terra, soldados na cor do país marchando em fileiras, atirando com clarão, caídos, e na vala só o
  capacete e os ombros. **No globo:** o número de cada exército, a seta da ofensiva e o traço da frente.
- **Crônica e avisos:** guerra, batalha, conquista, trincheira e paz.
- Medição: `docs/medicao-m6.txt`.

## [5.0] — aguardando a aprovação do usuário — Marco 5: política e mente, Crônica, nomes, genética (branch `marco-5`, tag `marco-5-pronto`)
- **Política por país:** chefia → senhorios → reino → monarquia → república, monarquia constitucional, partido único ou ditadura; economia,
  6 eixos de ideologia, 4 classes com satisfação, legitimidade e polarização; líder e chefe do exército com traços, filosofia e idade.
- **Mente do líder:** decide por utilidade (imposto, exército, liberdade, fundar aldeia, reformar), com um pouco de acaso; golpe, revolução,
  reforma e restauração pela tabela de regras; o "Sócrates" aparece quando a elite cultural é forte. Deus concede o próximo regime.
- **Nomes:** 10 tradições com listas históricas reais e gerador por sílabas; o país leva o título do regime e o nome da capital.
- **Crônica:** painel no menu Mundo, com busca, tipo, ano, toque que leva ao lugar e a aba Países; o miúdo vai no resumo da década.
- **Genética:** banco de alelos por povo (pele em 2 genes, capacidades e doença recessiva independentes da cor), deriva, efeito fundador e
  mistura pela troca; as pessoas desenhadas sorteiam a pele do povo.
- Medição: `docs/medicao-m5.txt` (60 fps; GPU ≤ 7,7 ms na 2ª rodada; recomposição ≤ 885 ms; ~114 MB).

## [4.0] — aguardando a aprovação do usuário — Marco 4: humanos e economia (branch `marco-4`, tag `marco-4-pronto`)
- **Povos:** o mundo começa com 6 bandos nômades sem fogo. Um incêndio por perto (raio, lava, meteoro, dragão) ensina o fogo; quem tem
  fogo assenta em aldeia, lavra, doma rebanho, vira chefia e funda país. Caça tira bicho da ecologia, pesca, coleta, fome, doença e
  epidemia, aldeias novas quando a gente não cabe, derrubada de mata, mineração (cavar revela jazida), troca com trilhas entre aldeias.
- **Países bem distribuídos:** no máximo 10 aldeias por país, a capital passa adiante; em 1000 anos o mundo fica ocupado sem extinção.
- **Deus:** "Humanos" no cartão Vida: pôr bando, tirar gente, conceder o próximo estágio (fogo → aldeia → chefia).
- **De perto, como o vídeo:** cabanas de palha com parede de toras e janela acesa, terreiro de terra, paliçada com porteira, estandarte
  do país e fogueira na praça, trigal em lotes retos fora da cerca, trilhas, gente andando e em volta do fogo. No globo, os povos e a
  mancha de cada país.
- Medição: `docs/medicao-m4.txt` (60 fps em todos os cenários e num mundo com 244 povos; GPU ≤ 7,6 ms; recomposição ≤ 776 ms; ~114 MB).

## [3.0] — aguardando a aprovação do usuário — Marco 3: ecologia
- **De perto, a maquete:** ao aproximar, o globo dá lugar a uma maquete em 3D do mesmo lugar, que carrega em pedaços: relevo em terraços limpos, montanhas em degraus com neve, rios em curva, lagos, cachoeiras,
  pântano, gelo, deserto com dunas e mesetas, vulcões, 19 plantas em 4 estados e as 19 jazidas com a cor de cada minério. Os desastres do M2 acontecem nela em 3D.
- **Vida em números e em indivíduos:** 26 espécies de terra e de mar com capacidade pelo bioma, crescimento logístico, caça com saturação, refúgio e migração. De longe o mundo guarda números; de perto
  cada pedaço mostra os bichos do lugar: nascem, pastam, caçam, fogem e morrem (sangue leve, sem pedaços).
- **Desastres e clima mexem com a vida:** fogo, lava, água e fenda matam e espantam; a seca tira até 30% do que a terra sustenta; no planeta congelado ou em calor extremo quem não cabe some; floresta grande segura a chuva da região.
- **Cartão "Vida":** todas as espécies com o total do mundo e ícones no globo onde vivem; poderes de deus: pôr, matar, acompanhar com a câmera e mudar tamanho, fome, agressividade, velocidade e fertilidade da espécie.
- **Classe mítica:** dragão, kraken e baleia branca colossal, só postos por deus.
- **Avisos:** espécie em risco, último indivíduo (tocar leva até ele), extinção e recuperação.
- **Ritmo do tempo:** na maquete, em 1×, um mês por segundo, para fogo, bichos e chuva ficarem na mesma escala.
- Medição no notebook-alvo, no Firefox, e decisões provisórias a revisar: `docs/M3-revisao.md`, `docs/M3-fidelidade.md`, `docs/medicao-m3-final.txt`.

## [2.0] — 2026-11-05 — Marco 2: geologia viva
- Placas tectônicas: a Pangeia se parte, os continentes derivam, colidem e se soldam, dorsais abrem oceanos, rupturas e ciclo de Wilson. Controle
  "Placas" de 0 a 100%; em 0 a geologia congela. A recomposição roda num ajudante, sem travar a tela nem o relógio.
- Toda a simulação em Web Workers. Menu por categorias, camada "Ver placas" e o painel "Medir desempenho", com registro de travadas.
- Desastres naturais e provocados: terremoto, vulcão, tsunami, meteoro com cratera de verdade, furacão, tempestade de areia, incêndio, raio, seca, enchente. Frequência de "Nenhum" a "Muitos",
  avisos só dos grandes e lista completa.
- Tipos de mundo na abertura (cartões "Escolha o seu mundo"), entre eles o arquipélago.
- Clima que acompanha as placas e a temperatura global: controle de temperatura, ciclo glacial, nível do mar e inverno de impacto, sem tranco na tela.
- Recursos minerais e camada "Ver recursos"; o relevo revela jazidas.
- Modo de tempo geológico: em 20× ou Máx com placas andando, planeta inteiro, zoom travado e a data rolando de 500 em 500 ou de 1.000 em 1.000 anos.
- Meta de desempenho medida no notebook-alvo: 60 fps em todos os cenários, sem travadas (`docs/medicao-2026-11-05-final.txt`).
- Pendências registradas para o ajuste fino depois do M3 em `docs/02-marcos.md`.

## [1.1] — 2026-10-15 — Ajustes visuais da v1.0
- Projeção cubo→esfera verificada: já era a equiangular (área maior/menor 1,41; a gnomônica seria
  5,16). O losango nos cantos do cubo é geométrico e foi escondido no desenho (abaixo).
- Grade escondida no shader: fronteiras orgânicas entre biomas, costas e calotas, e textura sutil
  por bioma; somem ao afastar o zoom. Ruído lido de textura 3D: custo de GPU praticamente nulo.
- Pincéis Elevar/Rebaixar em forma de sino (forte no centro, zero na borda) e com teto macio:
  fazem morro e bacia, não platô.
- Sombreado de relevo: encostas iluminadas de noroeste, inclusive nas montanhas naturais.
- A mesma semente gera exatamente o mesmo mundo da v1.0 (conferido byte a byte).

## [1.0] — 2026-10-15 — Marco 1: o globo
- Planeta cube-sphere (6 × 256² células) desenhado em WebGL2, pixel nítido, luz suave e espaço.
- Pangeia gerada por semente (número ou palavra), ~30% de terra num supercontinente, cordilheiras.
- Clima por latitude, altitude, umidade e sombra de chuva (ventos por faixa de latitude);
  16 biomas; calotas polares.
- Controles: girar (o ponto sob o dedo acompanha o dedo, inclusive nos polos), pinça, roda do mouse,
  toque/clique duplo, inércia, botão "norte para cima".
- Pincéis: elevar, rebaixar, água, gelo e derreter, tamanho 1–30, com recálculo local do clima.
- Relógio de passo fixo com pausa, 1×, 2×, 5×, 20× e máximo (barra de espaço pausa).
- Novo mundo por semente, também pela URL (`?seed=...`); painel de depuração com fps.
- Instalável como app (PWA) e abre offline.
- Correção: lagos e costas com bordas retas no celular (envio parcial da textura; ver `docs/bugs.md`).
- Desempenho: 60 fps no notebook (Radeon 610M), 68–91 fps no celular do usuário; mundo gerado em ~0,6 s.

## [0.1] — 2026-10-14 — Marco 0: fundação
- Documentação inicial do projeto (visão, arquitetura, marcos, sistemas).
- Projeto Vite + TypeScript estrito + Vitest + ESLint, `npm run check`,
  GitHub Actions (check em todo push, deploy de `main` no GitHub Pages), página inicial.
