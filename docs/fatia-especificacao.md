# Especificação da fatia jogável

**Situação:** proposta do mecanicista (2026-12-31, etapa (d)). **O usuário aprova este documento antes de qualquer código.** Depois o crítico
revisa e a construção começa pelo bloco 0.
**Base (decidido):** `docs/decisoes.md`, entrada "Mudança na ordem: uma fatia jogável primeiro", e as entradas de sprites, guerra, caça,
tempo e interiores de 2026-12-31; `docs/02-marcos.md` (o jogo cresce em camadas). **[proposta]** = sugestão, do orientador ou minha, que o
usuário pode trocar. **⭐** = minha sugestão numa pergunta aberta.

## 1. O que é a fatia

1. **Dois povos na Idade Média**, com pessoas simuladas uma a uma, rotina simples, comida, casas e aldeias (o interior da casa abre no lugar).
2. **Uma guerra do começo ao fim:** motivo, marcha, batalha longa e detalhada de perto, fim e restos no chão. [proposta] Uma doutrina só,
   a ofensiva de choque.
3. **Fauna com o cervo** (sprite aprovado), caçado de um jeito simples e com o corpo ligado; **o Dagon**, um só, do conto, com perda de sanidade.
4. **Salvar e carregar**, **Crônica que chama**, botão **"por quê?"** e **um cenário pronto** ([proposta] "A última aldeia").
5. Reaproveita planeta, clima, chão e árvores de hoje. O menu atual serve. Só entra o que tiver **mecânica e imagem aprovadas**. A fatia
   termina quando o usuário joga e diz se **diverte** (seção 6).

**NÃO entra na fatia** (fica na fila, nada foi cancelado):
- outras eras (Pré-História, Antiga, Moderna, Contemporânea, Alta Tecnologia, Cyberpunk), pólvora, avião, bombardeio, antiaéreo, bomba, drone;
- as outras 15 doutrinas; a guerra fria com ataques pequenos (a fatia tem dois povos de força bem diferente); a guerra naval; a guerra civil;
- os outros 25 bichos e os outros 12 míticos; o Abissal; os objetos míticos, menos o **monólito**;
- religiões reais, classes completas, dons (menos o de **comandante**), megacorporação, governo e economia como escolha;
- templo, quartel, taverna, loja e outros interiores; cidades com ruas em grade;
- o menu novo (o usuário desenha depois); o globo limpo com seletores novos; a Terra real como mundo padrão (se não estiver pronta);
- o rebanho desenhado, se a pergunta Q7 disser que fica para depois.

## 2. Sistemas

| Sistema | Documento | Decidido | [proposta] | Pergunta aberta |
|---|---|---|---|---|
| Pessoas (3 níveis) | `mecanicas/pessoas.md` | uma a uma, teto 200 mil, 3 níveis; rotina, relações e sentimentos; controlar ser a 1 dia/s | 2 povos × 2 aldeias de ~50–80; colunas do protótipo | Q1 (tempo de perto × rotina) |
| Aldeia, comida e casas | `pessoas.md` 3 | casa medieval aprovada; comida na fatia | rações, estoque da aldeia, produção por trabalho, fome, até 6 por casa | — |
| Interiores | `mecanicas/interiores.md` | telhado some no lugar; só calculado de longe | 4 pontos (cama, fogo, mesa, baú), até 4 dentro, efeitos no mundo | Q9 (interior mais largo) |
| Caça e cervo | `mecanicas/caca.md` | chega, encosta, golpe, dano, morre; corpo ligado; totais não fixos | golpe de 0,7 s como o lanceiro; totais novos; corpo em 5×+ | Q5 (bicho indivíduo), Q6 (poses do cervo) |
| Rebanho (ovelha, boi) | `caca.md` 7.4 | o povo cria ovelha e boi | à parte, 1 cabeça para 4 pessoas | Q7 |
| Guerra completa | `mecanicas/guerra.md`, `guerra-decisao.md` | um acerto mata; a IA declara guerra; forte pode atacar o fraco; o grande prefere o golpe limitado | escada de ações e conta do valor; marcha no passo do mês; restos no chão | Q3 (cadência do golpe) |
| Batalha de perto | `guerra.md` 4.8 | longa e detalhada, cada soldado agindo; mesmo resultado perto e longe (medido) | relógio da batalha (1 s por passo); 2–5 min na tela; golpe amarrado aos sprites | Q2 (o mundo durante a batalha) |
| Ofensiva de choque | `guerra.md` 7.7 | — | a única doutrina da fatia: formação, carga com 1º golpe ×3, fuga | — |
| Dagon | `mecanicas/dagon.md` | um só, do conto; quem vê foge, entra em culto ou ataca; sprite aprovado | sobe, abraça o monólito uma noite, volta; sanidade 0–100 | Q10 (aparece sozinho?), Q11 (pode morrer?) |
| Salvar e carregar | `mecanicas/salvar.md` | vários mundos, nome, data, miniatura; automático; exportar/importar; carregado = sem salvar; versão | retrato completo no IndexedDB; 3 vagas automáticas | — |
| Crônica que chama | `mecanicas/cronica.md` | aviso curto com "ir ver"; junta fatos numa história | poucos, sem pausar, sem mover a câmera, desligável; nota ≥ 6; 1 a cada 30 s | — |
| "Por quê?" | `cronica.md` 5 | causa real guardada na hora, até 3 linhas, nunca inventada | gatilho, escolha com números, peso de fora | — |
| Cenário "A última aldeia" | `mecanicas/cenario-ultima-aldeia.md` | cenários prontos com problema armado | Vau (40) × Alto (180), monólito, objetivos opcionais | Q12 (cenário começa com gente) |
| Tempo de perto | `guerra.md` 4.8.0, `pessoas.md` 5 | longo e detalhado; substitui "1 mês por segundo" | 1 dia/s em 1×; batalha desacelera; 5×+ na velocidade escolhida | Q1, Q2 |

## 3. Sprites

### 3.1 Aprovados (em `assets/sprites/`)
| Ser | Pasta | Quadros |
|---|---|---|
| Homem base | `pessoas/humano-base/Idle/rotations/` | parado, 8 direções |
| Mulher base | `pessoas/mulher-base/rotations/` | parado, 8 |
| Lanceiro medieval | `pessoas/lanceiro-medieval/{rotations,passo-A,passo-B,ataque,golpeado,morto}/` | completo, 8 |
| Espadachim, arqueiro, comandante | `pessoas/<ser>-medieval/rotations/` | parado, 8 |
| Cervo base | `bichos/cervo-base/rotations/` | parado, 8 |
| Casa medieval | `construcoes/casa-medieval/vistas/` | 8 vistas |
| Interior da casa | `construcoes/casa-medieval/interior/` | 8 vistas (usa-se a 1ª e a 7ª) |
| Dagon | `miticos/dagon/vistas/` | parado, 8 vistas |
Tamanho escolhido: **opção 7** (chão com o pixel de hoje; o resto com pixel fino; casa e Dagon no pixel do chão).

### 3.2 Aguardando a aprovação do usuário (nada entra antes)
- **Limpezas** em `docs/sprites/limpezas/`: olho da mulher (`mulher-base/`), patas e cinza do cervo (`cervo-base/`), risco do Dagon
  (`dagon/`), pixels da casa (`casa-medieval/`), interior alinhado e pontos de uso (`interior/`), mão certa nos soldados (`mao-certa/`),
  contorno do arco (`arqueiro-arco/`), cores de tropa azul × vermelho (`tropa-cores.png`).
- **Folha 8** (`docs/sprites/folha-8/`): casa ao lado dos seres, árvores de 34/52/68 px (escolher uma), zoom máximo real, multidão,
  formação, bioma escuro.
- **Paleta nova** (`scripts/sprites/paleta-aprovada.hex`, prova em `docs/sprites/ferramenta-2/folha-cores.png`).

### 3.3 O que falta pedir ao usuário para a fatia, em ordem de prioridade (método em vigor: poses no Gemini com a folha anexada; passo B por código onde der)
1. **Trocas de mão do lanceiro** (4ª e 8ª direção) também nos quadros de andar, ataque, golpeado e morto — limpeza do artista, com antes e depois.
2. **Espadachim, arqueiro e comandante:** passo A, ataque, golpeado e morto (o passo B: código no sul, norte e leste; Gemini nas diagonais e no oeste).
3. **Homem e mulher civis:** passo A, golpeado e morto; **sentado** (mesa), **deitado** (cama e doente), **agachado** (fogo, baú), **trabalhar** (enxada).
4. **Cervo:** passo A, golpeado, morto, comer (ele não ataca). Depende de Q6.
5. **Dagon:** andar, abraçar o monólito, golpe, golpeado, morto (subir da água pode ser o corte da água feito pelo jogo).
6. **Monólito** (base nova, no pixel do chão).
7. **Flecha** — ou ponto desenhado pelo jogo (D6 de `guerra-decisao.md`, ⭐ decidir na lista de sprites).
8. **Criança e idoso** (bases novas; a fatia funciona sem eles se a criança for um adulto menor gerado pelo usuário, ou se ficar para depois).
9. **Ovelha e boi** — só se Q7 puser o rebanho desenhado na fatia.
10. Cor de tecido e escudo dos dois povos nos civis (o artista pinta; o usuário aprova).

## 4. Construção, em blocos (regra 11: teste no fim de cada bloco)
Toda tarefa termina com `npm run check`, o jogo abrindo sem erro, commit, push, `estado-atual.md` e a linha no histórico. "Teste" = Vitest,
sem relógio real (regra 12). Os arquivos de `src/` foram só lidos, para descobrir onde cada bloco mexe.

### Bloco 0 — Consertos de base e o relógio novo
| Tarefa | Pronto quando | Teste automático |
|---|---|---|
| 0.1 Repartir o trabalho pesado do relógio (recomposição das placas, ecologia por blocos, desastres) em fatias ou ajudante (`docs/bugs.md`, passos de 92–732 ms sem pessoas) | nenhum passo do relógio > 16 ms no Máx com placas a 100%, **sem pessoas**, no "Medir desempenho" do notebook | mesmo mundo com o trabalho repartido e sem repartir (mesma semente → mesmo estado) |
| 0.2 Memória que cresce com os séculos (`bugs.md`, +342 MB em 4.000 anos): medir página × ajudantes × GPU, pôr limite no que cresce | 4.000 anos no Máx sem pessoas: memória final ≤ início + 10% | limite de tamanho de cada registro que cresce (Crônica, históricos) |
| 0.3 Relógio com ritmo por distância: trocar `MAQUETE_PACE` (1 mês/s) pela regra de Q1 e pela batalha de Q2; `canStep` para o passo que espera a batalha | selo da velocidade mostra o ritmo; longe 1 ano/s; perto pela Q1 | funções puras de ritmo (distância, velocidade, batalha → passos por segundo) |
| 0.4 Relógio da batalha separado (estrutura, sem soldados ainda) | batalha de teste de 1.000 roda de perto, de longe em 1× e no Máx com o mesmo resultado | o teste 3.7 das 200 mil trazido para o `rumo-novo` |
**Arquivos:** `src/core/time.ts`, `src/sim/core.ts`, `src/sim/worker.ts`, `src/sim/geology-worker.ts`, `src/world/tectonics.ts`, `src/world/plates.ts`,
`src/world/ecology.ts`, `src/world/disasters/`, `src/world/chronicle.ts` (limite), `src/app.ts` (ritmo por distância), `src/ui/hud.ts` (selo).

### Bloco 1 — Sprites aprovados no jogo
| Tarefa | Pronto quando | Teste |
|---|---|---|
| 1.1 Atlas com dois tamanhos de pixel (opção 7), a partir de `assets/sprites/` pela ferramenta `scripts/sprites/receber.py` | os sprites aprovados e limpos aparecem no tamanho da folha 8, sem suavizar | cada sprite tem o tamanho e a linha do pé esperados |
| 1.2 Teste do corpo ligado (`caca.md` 9.3) em todo quadro aprovado | passa em todas as bases aprovadas; o morto do lanceiro com a máscara dos objetos | o próprio teste |
| 1.3 Animação: andar (A, parado, B, parado; ~150 ms; corpo +1 px no parado), ataque (450 + 250 ms), golpeado (220 ms) → morto | folha animada igual ao que o usuário aprovou | ciclo de quadros pela velocidade (função pura) |
| 1.4 Corpo caído, sangue e tempo no chão (só desenho; direção por conta fixa sobre o número do ser; sangue desligável) | não muda nada na simulação com o sangue ligado ou desligado | mesmo estado com e sem sangue |
| 1.5 Casa e interior no mesmo lugar (telhado some), com o alinhamento do artista | a casa não pula ao abrir | — (visual) |
**Arquivos:** `src/pixel/atlas.ts`, `sprite-grid.ts`, `renderer.ts`, `villages.ts`, `people-art.ts`, `beasts.ts`, `beasts-art.ts`, `mythic-art.ts`, `palette.ts`.
**Sai:** o desenho por código de pessoa (`people-art.ts`), do cervo e do Dagon (`beasts-art.ts`, `mythic-art.ts`), onde o sprite aprovado entra;
`stack(body, legs)` (cabeça montada na hora).

### Bloco 2 — Pessoas, aldeia, comida, casas e interiores
| Tarefa | Pronto quando | Teste |
|---|---|---|
| 2.1 Pessoas do nível 1 em listas de números no ajudante "vida e sociedade" (do protótipo) | 2 povos nascem, casam, têm filhos, morrem | mesma semente → mesmas pessoas; em 100 anos sem guerra, as aldeias ficam de pé |
| 2.2 Aldeia, casas, estoque, produção, fome | uma aldeia sem colheita passa fome e perde gente; com colheita, cresce casa | contas de rações (funções puras) |
| 2.3 Rotina do nível 2 na tela (dormir, comer, trabalhar, conversar), pelo ritmo de Q1 | ao chegar perto, gente faz a rotina; ninguém some ao entrar ou sair da tela | contagem de pessoas antes e depois de passar de nível |
| 2.4 Interior: pontos, células, até 4 dentro, efeitos (comida, doença, esconderijo) | ninguém atravessa móvel; a doença passa na casa | caminho só por células; efeitos iguais de perto e de longe |
| 2.5 Notáveis (1%) com história de até 64 fatos | a ficha mostra a história | — |
| 2.6 Controlar ser (entrar, andar até o ponto e tocar; dormir adianta até de manhã, se Q1 permitir) | o usuário anda com uma pessoa e entra em casa | — |
**Arquivos:** novo `src/sim/` para as pessoas (o protótipo `src/sim/t200k/people.ts` do branch `teste-200mil` como ponto de partida), `src/world/people.ts`,
`src/data/people.ts`, `src/pixel/villages.ts`, `src/input/`. **Sai:** os 6 bandos do começo e as pessoas como números (decidido no pedido).

### Bloco 3 — Cervo e caça
| Tarefa | Pronto quando | Teste |
|---|---|---|
| 3.1 Cervo pela Q5 (indivíduo ou número) com os totais novos (`caca.md` 7.2) só para o cervo e o que a fatia usar | cervos no mundo perto do total, sem frações | 1.000 anos sem extinção do cervo (5 sementes) |
| 3.2 Caça humana simples (chega, encosta, golpe, dano, morre; comer) com a arma da Idade Média | na tela, um caçador mata um cervo e a comida entra no estoque | a conta da caça bate com o que a tela mostrou |
| 3.3 Corpo em 5×+ no lugar de "sair" | nenhum bicho some sem corpo | — |
**Arquivos:** `src/world/ecology.ts`, `species.ts`, `src/pixel/herds.ts`, `beasts.ts`. **Sai:** `TUNE`, perseguição de 9 s.

### Bloco 4 — A guerra completa
| Tarefa | Pronto quando | Teste |
|---|---|---|
| 4.1 Tensão, escada e decisão (`guerra-decisao.md` 5), com o forte contra o fraco | no cenário, Alto sobe ao golpe limitado ou mais em 14 de 20 sementes em até 5 anos | o exemplo 1 de Huang dá os valores da tabela |
| 4.2 Mobilização e marcha no passo do mês | soldados saem do trabalho e marcham; a comida cai | — |
| 4.3 Batalha: cada soldado, um acerto mata, chance pela tabela 4.8.1 e pela Q3, ofensiva de choque (formação, carga, fuga) | batalha da fatia dura 2–5 min na tela em 1× | mesmo resultado perto, longe 1× e Máx; batalha inteira = em fatias |
| 4.4 Fim: moral, recuo, rendição, paz (eles decidem; deus oferece) e ocupação com resistência (4.11) | a guerra acaba sem o jogador | a fórmula da resistência dá as chances do exemplo 1 |
| 4.5 Restos no chão (corpos, cova, aldeia queimada) e Crônica | depois da batalha, os restos ficam o tempo proposto | — |
**Arquivos:** `src/world/war.ts`, `src/data/war.ts`, `src/world/polity.ts`, `src/pixel/armies.ts`, `war-art.ts`, `fx.ts`.
**Sai:** perdas agregadas (`battle`), declaração com 30% de chance, dissuasão atômica, bombardeio sorteado (`bombChance`), trégua de 40 e
cansaço de 25 como regra fixa (ficam como ponto de partida, G19).

### Bloco 5 — Dagon
| Tarefa | Pronto quando | Teste |
|---|---|---|
| 5.1 Um Dagon: pôr, subir, ir ao monólito, abraçar uma noite, voltar; monólito fica | o usuário põe e vê a visita inteira | sempre um só no mundo |
| 5.2 Sanidade: foge, culto, ataca, enlouquece | quem viu reage; o culto aparece no monólito | as reações seguem os limiares de `dagon.md` 5 |
| 5.3 Atacar o Dagon (pela Q11) e aparecer sozinho (pela Q10) | — | — |
**Arquivos:** `src/world/species.ts`, `src/data/mythics.ts`, `src/world/ecology.ts` (`stepMythics`), `src/pixel/mythic-art.ts`.
**Sai:** "Dagon e os Abissais" como um ser só; os poderes reprovados dos míticos do modo contínuo (para o Dagon).

### Bloco 6 — Crônica, "por quê?", salvar e o cenário
| Tarefa | Pronto quando | Teste |
|---|---|---|
| 6.1 Crônica que chama (aviso, "ir ver", limites, desligável) e histórias ligadas | no cenário, os avisos chamam para a guerra e o Dagon, sem inundar | limite de avisos por tempo (função pura) |
| 6.2 "Por quê?": causa guardada por quem decide, até 3 linhas | toda morte, guerra, batalha e visita do Dagon tem causa | a causa bate com os números da decisão, por tipo |
| 6.3 Salvar, carregar, automático, exportar, importar, versão | o usuário salva, fecha, abre e continua | **carregado = sem salvar, byte a byte** (casos de `salvar.md` 7) |
| 6.4 Cenário "A última aldeia" no "novo mundo" | escolher o cenário abre Vau e Alto prontos | as 20 sementes do cenário |
**Arquivos:** `src/world/chronicle.ts`, `src/ui/chronicle-panel.ts`, `src/ui/menu-state.ts`, `src/world/create.ts`, novo módulo de salvar em `src/sim/`.
**Sai:** o tipo `dissuasao` da Crônica; a Crônica do modo contínuo fica como base, mas o texto de cada tipo é revisto.

## 5. Orçamento de desempenho
**Metas do `CLAUDE.md` (regra 6), todas valem:** 60 fps de média, mínimo ≥ 50, nenhum quadro > 50 ms; geração ≤ 1,5 s (primeira abertura
≤ 2,5 s); recomposição ≤ 1 s sem o relógio esperar; globo ≤ 8 ms de GPU; memória do jogo ≤ 400 MB. O "Medir desempenho" do notebook decide.

**O que o teste das 200 mil já mediu** (`docs/testes/200mil-oficial/resumo.md`; a fatia usa ~250 pessoas, muito abaixo):
| Parte | Medido | Limite | Na fatia |
|---|---|---|---|
| Ano de todas as pessoas (200 mil) | 13,7 ms | 30 ms | ~0,02 ms |
| Pior passo das pessoas | 8,9 ms | 16 ms | desprezível |
| Rotina de 2.000 na tela, por passo | 0,14 ms (pior 1,6) | 2 / 8 ms | ~120 na tela |
| Combate de perto, por passo (1.000) | 0,58 ms (pior 4,1) | 4 / 8 ms | ~60 soldados |
| Desenhar 1.000 | 0,07 ms | 3 ms | — |
| Batalha de 1.000 de longe | 123–143 ms no ajudante; pior fatia 5 ms | 1.000 / 8 ms | — |
| Memória a mais das pessoas | 3,8–19,4 MB | 100 MB | < 1 MB |
**Pendente:** fps, pior quadro e GPU na tela real (`npm run t200k:tela`, com o usuário). **Risco maior não são as pessoas:** são os passos do
relógio e a memória do jogo de hoje (bloco 0). **Nota:** a memória medida foi o PSS do Firefox inteiro (~1,2 GB), não a "memória do jogo" da
meta de 400 MB; o bloco 0 define como medir (pergunta Q13).

## 6. O que o usuário testa no notebook
No fim de cada bloco: prévia publicada, link, e a lista numerada (o que fazer, o que deve aparecer, o que seria defeito), mais o "Medir desempenho".
1. **Bloco 0:** Máx por 10 min com placas 100% → a data não trava, nenhum engasgo; perto de uma região, o tempo muda de ritmo como a Q1
   escolheu; o selo mostra o ritmo. Defeito: tela congelando ao longe; data parada sem batalha.
2. **Bloco 1:** ver homem, mulher, lanceiro, cervo, casa e Dagon no jogo, no zoom máximo e no bioma escuro; lanceiro andando e atacando;
   abrir a casa. Defeito: sprite borrado, pé fora do chão, cor diferente da aprovada, casa pulando.
3. **Bloco 2:** pôr os dois povos; seguir um dia de uma aldeia; abrir uma casa com gente dentro; controlar alguém, comer e dormir; ver
   uma aldeia passar fome (seca de deus). Defeito: gente sumindo, atravessando parede, rotina sem sentido.
4. **Bloco 3:** ver um cervo caçado; acelerar para 5× e ver que o corpo aparece. Defeito: pescoço quebrado, bicho sumindo.
5. **Bloco 4:** provocar a guerra; seguir a marcha; assistir a uma batalha inteira de perto; afastar a câmera no meio; ver o fim e os
   restos; tocar "por quê?". Defeito: batalha que acaba em segundos ou não acaba; resultado diferente ao afastar; corpos que somem.
6. **Bloco 5:** pôr o Dagon na costa; ver quem foge, quem fica, quem ataca; voltar anos depois ao monólito.
7. **Bloco 6:** jogar "A última aldeia" por 30 min; salvar, fechar, abrir; exportar e importar; ver se os avisos chamam na hora certa.

**Critério "diverte" para passar de camada** (proposta; o usuário decide): depois de jogar o cenário por pelo menos 1 hora em 2 dias,
o usuário responde sim às três: (1) quis ver o que acontecia depois, sem ser obrigado; (2) lembrou de pelo menos uma pessoa ou fato pelo
nome; (3) quis jogar de novo com outra semente ou outro objetivo. Se alguma for "não", a próxima camada espera e o que falta vira tarefa.

## 7. Perguntas abertas (juntadas dos documentos)
**As 5 que travam o bloco 0** estão marcadas 🔒. As outras travam blocos seguintes e podem vir depois (no máximo 5 por vez, decisão do usuário).

- **🔒 Q0. Aprova a fatia** (o que entra e o que não entra, seção 1)? (a) ⭐ sim · (b) sim, com mudanças · (c) tirar o Dagon para depois ·
  (d) tirar salvar/cenário para depois · (e) não.
- **🔒 Q13. Teste das 200 mil: seguir?** O critério "sem vazamento" reprovou (+64% em 1.000 anos), mas o diagnóstico mostra que a memória das
  pessoas sobe e volta a cair; quem cresce é o jogo sem pessoas. (a) ⭐ SEGUIR, pela mesma regra do critério 3.3 (vale a parte das pessoas), e
  consertar a memória no bloco 0 · (b) seguir só depois de refazer o teste de memória com 4.000 anos como critério · (c) PARAR e trazer as
  saídas (teto menor, Godot) · (d) seguir e medir a "memória do jogo" (ajudantes + página, sem o Firefox inteiro) como a meta de 400 MB.
- **🔒 Q1. Tempo de perto × rotina** (`pessoas.md` 5): (a) 1 dia/s, pessoas disparam, luz pisca · (b) rotina "representativa" · (c) 1× de
  perto = 1 dia em ~4 min · (d) ⭐ ritmo pela distância (longe 1 ano/s; aldeia 1 dia/s; bem perto, interior ou controlando, 1 dia em ~4 min;
  batalha 1 s/s) — muda o "controlar ser a 1 dia/s" do item 8 · (e) d, mas controlar ser fica em 1 dia/s.
- **🔒 Q2 (G22). O mundo enquanto se olha uma batalha:** (a) ⭐ anda no ritmo da batalha (um relógio só) · (b) a data segue e a batalha é
  "num instante" · (c) pausa · (d) a batalha dura o que durar a 1 dia/s · (e) botão "acompanhar batalha".
- **🔒 Q4. Paleta e limpezas** (seção 3.2), que o bloco 1 usa logo depois do 0 e cuja aprovação leva tempo: (a) ⭐ aprovar a paleta nova e as
  limpezas agora, folha por folha · (b) aprovar só a paleta; limpezas no bloco 1 · (c) usar os originais sem limpeza na fatia · (d) refazer
  as limpezas que você apontar.
- **Q3 (G23). Cadência do golpe:** (a) ⭐ frequente e com chance baixa (lança a cada 2 s, 2%) · (b) raro e com chance alta (2/min, 25%) ·
  (c) meio-termo · (d) duelo de 10–30 s · (e) guarda que quebra. *(Bloco 4.)*
- **Q5 (C-1). O bicho é um indivíduo?** (a) ⭐ sim, também de longe (derruba, para os bichos, a aprovação de 2026-11-06) · (b) números
  inteiros por região · (c) como hoje · (d) indivíduo só de perto. *(Bloco 3.)*
- **Q6 (C-10). Quem faz as poses do cervo:** (a) ⭐ você no Gemini com a folha anexada · (b) o artista · (c) só mover o sprite · (d) mistura;
  filhote (e) gerado por você ou (f) sem filhote. *(Bloco 3; pedir cedo.)*
- **Q7. O rebanho entra na fatia e conta como bicho?** (a) ⭐ entra só como número da aldeia (comida), sem desenho, e fica fora de "bem menos
  bicho" · (b) entra desenhado (pede ovelha e boi) · (c) fica para a próxima camada · (d) entra desenhado e conta. *(Bloco 2.)*
- **Q8 (C-11). De onde vêm ovelha e boi** (só para mundos que começam antes da Idade Média; não trava a fatia): (a) muflão e auroque
  selvagens · (b) aparecem sozinhos · (c) da espécie mais parecida (falso) · (d) nascem num povo e se espalham · (e) ⭐ a + d.
- **Q9 (I-1). Interior de frente mais largo que a casa:** (a) aceitar o beiral · (b) ⭐ você gera de novo o interior de frente · (c) usar o
  interior de lado em todas · (d) sombra do beiral pelo jogo · (e) cortar (corta a cama: não serve). *(Bloco 1.)*
- **Q10. Dagon aparece sozinho?** (a) só por deus · (b) ⭐ também sozinho, junto de um monólito, em lua minguante, 1 em 20 por ano,
  desligável · (c) só no cenário · (d) em qualquer costa, raro · (e) cada visita deixa um monólito novo. *(Bloco 5.)*
- **Q11. Dagon pode morrer?** (a) ⭐ sim, com 40 acertos numa visita (10 o fazem voltar) · (b) nunca, só foge · (c) só com arma moderna ·
  (d) morto, volta outro em 100 anos · (e) não pode ser ferido. *(Bloco 5.)*
- **Q12. Cenário que começa com gente × "pessoas só depois que eu ponho":** (a) ⭐ escolher o cenário conta como pôr · (b) casas vazias,
  você põe · (c) só os líderes, o resto você · (d) exceção só no cenário. *(Bloco 6.)*
- **Seguem com a sugestão até a camada delas:** G1–G21 (menos G22/G23) e G3b de `guerra.md` 11; D3–D8 de `guerra-decisao.md` 14;
  C-2 a C-9 e C-12 de `caca.md` 10; D6 (flecha).

## 8. Contradições que a fatia carrega (decididas ou a decidir, não resolvidas aqui)
- Controlar ser a 1 dia/s (item 8) × rotina, noite e "dormir até de manhã" → Q1.
- "Pessoas só depois que eu ponho" × cenário com gente → Q12.
- Bicho indivíduo de longe × "de longe números" (2026-11-06) → Q5.
- Meta de memória ≤ 400 MB × PSS do Firefox de ~1,2 GB medido sem pessoas → Q13.
- `MAQUETE_PACE` (1 mês/s) no código × decisão de tempo de perto longo → bloco 0.
- Código do modo contínuo que sai: perdas agregadas e dissuasão (`war.ts`), "Dagon e os Abissais" (`species.ts`), poderes dos míticos,
  bandos (`people.ts`), desenho por código de pessoas e bichos, `dissuasao` na Crônica.
