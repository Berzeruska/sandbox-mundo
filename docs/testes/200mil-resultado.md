# Teste das 200 mil pessoas: resultado

Critérios: `docs/testes/200mil-criterios.md`, congelados no commit `f561f15` do `rumo-novo`, sem mudança.
Branch descartável `teste-200mil` (worktree `/home/berzerusk/Projetos/GodWarBox/teste-200mil`).

## Situação: só PRELIMINAR. A rodada oficial ainda não foi feita.
Os números abaixo foram medidos com o Firefox do usuário aberto (várias abas e vídeo tocando). Eles servem
**só para achar problema e otimizar** e **são descartados** na rodada oficial (aviso do usuário pelo coordenador).
A própria linha de base mostra o ruído: o Máx sem pessoas, com placas 100%, deu 15,0, 5,2, 12,4 e 16,5 anos/s
em quatro cargas diferentes da máquina.

## O que foi feito no protótipo
- `src/sim/t200k/people.ts`: pessoas em arrays tipados (~46 bytes por pessoa, com notáveis e aldeias: 9,6 MB em 200 mil). O nível 1 roda
  1/12 das pessoas por passo mensal: come, envelhece, trabalha, casa, tem filho, crê, morre. O nível 3 tem 1% de notáveis
  com 64 fatos guardados. O nível 2 tem 2.000 pessoas de perto com rotina (10 passos por segundo, 1 dia por segundo).
- `src/sim/t200k/battle.ts`: 500 contra 500, com lança/espada, arco e besta (§4.8). Um acerto mata, há grade espacial, moral e marcha
  até o outro lado. É a mesma conta de perto e de longe.
- `src/sim/t200k/people-worker.ts`: **otimização feita antes da rodada oficial** (o que o item 5 dos critérios permite). O ano de todos
  saiu do relógio e foi para o ajudante "vida e sociedade", o ajudante 3 do plano da `01-arquitetura.md`. Ele recebe do relógio
  "até que passo ir" e anda na mesma ordem, então o resultado não muda. Com as pessoas no relógio, 20 mil já derrubavam o Máx
  em ~15% (preliminar 1). Com o ajudante, o Máx com 200 mil ficou dentro do ruído da linha de base.
- Outras otimizações antes da rodada oficial:
  - a batalha procura alvo só por perto e, sem ninguém perto, marcha para o centro do inimigo (antes, um passo levava até 31 ms);
  - a batalha de longe não começa um passo que passaria da fatia de 4 ms;
  - o ajudante manda números no máximo 2 vezes por segundo. Antes ele mandava a cada passo, e a memória a mais das
    200 mil deu +117 MB numa amostra; depois deu ~+5 MB.
- Testes: `tests/t200k/t200k.test.ts` verifica que a mesma semente dá as mesmas pessoas e a mesma batalha (inteira ou em fatias),
  que a população fica perto do teto e que a batalha termina. `npm run check` passou (81 arquivos, 635 testes).

## Números preliminares (máquina ocupada; não valem)
| Critério | Preliminar | Limite |
|---|---|---|
| 3.1 memória a mais, 200 mil | ~+5 MB (1 amostra; sem pessoas variou de 1.058 a 1.103 MB) | ≤ 100 MB |
| 3.2 custo por ano, 200 mil (no ajudante) | 11,8 a 15,5 ms | ≤ 30 ms |
| 3.2 Máx com 200 mil, placas paradas / 100% | 19,7 / 15,0 anos/s (sem pessoas: 19,7 / 15,0 na melhor amostra) | ≥ 67% e ≥ 10 |
| 3.3 pior passo das pessoas | 3 a 10 ms | ≤ 16 ms |
| 3.3 pior passo inteiro do relógio | 75 a 200 ms **com e sem pessoas** (sem pessoas: 92 a 732 ms) | ≤ 16 ms |
| 3.5 combate de perto por passo | mediana 0,6 ms, pior 7,0 ms | ≤ 4 / ≤ 8 ms |
| 3.5 receber e desenhar 1.000 retângulos | média 0,08 ms, pior 0,66 ms | ≤ 3 / ≤ 8 ms |
| 3.6 batalha de longe | 180 a 205 ms de worker no total; pior fatia 9,2 ms (antes da última otimização) | ≤ 1.000 / ≤ 8 ms |
| 3.4 rotina de 2.000 | mediana 0,14 ms, pior 1,4 ms | ≤ 2 / ≤ 8 ms |
| 3.3 "Medir desempenho" com 200 mil (1 vez): trabalho da tela | igual ao de hoje (ex.: Máx 3,0/33 ms; M8: 2,7/30) | ≤ +1 ms |
| 3.3 recomposição com 200 mil | pior 1.073 ms, relógio esperou 0 (M8 sem pessoas: pior 864 ms) | ≤ 1.000 ms |
| 3.3 travadas da data | 2 no Máx (M8 sem pessoas: 0 e 1 nas duas rodadas) | 0 |
| 3.7 mesmo resultado | longe 1× = longe Máx = perto (`1:241:330:161`) | igual |

## Achado que o coordenador precisa levar ao usuário antes da rodada oficial
**3.3, "nenhum passo do worker com pessoas > 16 ms":** **sem pessoas**, o jogo de hoje já tem passos do relógio de 92 a 732 ms.
São os passos em que o mundo aplica a recomposição das placas, o ano da ecologia e os desastres. Já era assim antes deste teste.
A parte das pessoas fica em 3 a 10 ms. Lido ao pé da letra (o passo inteiro), o critério reprova **com qualquer número de pessoas,
até com zero**, e por isso não mede as pessoas. O resumo automático mostra as duas leituras: "pior passo das pessoas" e "pior passo
inteiro do relógio", este ao lado do valor sem pessoas. Eu não mudei o critério. Quem decide qual leitura vale é o usuário.
Pela leitura literal, a rodada oficial vai dar PARAR por algo que não vem das pessoas.

Dois outros pontos ficaram no limite na amostra preliminar, mas também aparecem sem pessoas: a **recomposição de 1.073 ms**
(limite 1.000) e **2 travadas da data** no Máx (o M8 sem pessoas teve 1). As pessoas não rodam no ajudante da geologia nem no relógio.
A rodada oficial mede as duas coisas com e sem pessoas, e o resumo mostra os dois valores lado a lado.

## Rodada oficial: pronta, não começada
- **Comando único:** `cd /home/berzerusk/Projetos/GodWarBox/teste-200mil && npm run t200k:oficial`
- **Duração:** ~75 min. São 3 rodadas de 0, 20 mil, 50 mil, 100 mil e 200 mil (~30 min, com as batalhas e a rotina nas de 200 mil),
  mais 1.000 anos com 200 mil (~3 min), mais o "Medir desempenho" completo 3 vezes sem pessoas e 3 vezes com 200 mil (~40 min).
- **O que precisa fechar:** o **Firefox do usuário** (o roteiro recusa começar se houver um Firefox aberto), vídeo, jogos e compilações.
  O notebook fica na tomada e sem uso durante a rodada. Nada aparece na tela: é um compositor sem tela e um Firefox de teste com perfil próprio.
- **Saída:** `docs/testes/200mil-oficial/` (JSON de cada rodada, relatórios do "Medir desempenho", estado da máquina) e `resumo.md`,
  com cada critério aprovado, reprovado ou pendente, aplicado pelos limites congelados (`scripts/firefox/t200k-resumo.mjs`).

## Pendente: precisa da tela real (fps, mínimo, pior quadro, quadros > 50 ms, GPU do quadro inteiro)
O compositor sem tela não limita a 60 Hz, então esses números só valem na tela do notebook. Isso fica com o usuário, depois da rodada oficial:
1. Fechar o resto (como acima). Rodar `cd /home/berzerusk/Projetos/GodWarBox/teste-200mil && npm run t200k:tela`.
   O comando abre o jogo no Firefox com 200 mil pessoas.
2. Deixar a janela em tela cheia, tocar em **"Medir 200 mil na tela"** e não mexer até aparecer o texto. Leva **~12 min**:
   a batalha de 1.000 de perto (~20 s), a rotina de 2.000 (30 s) e o "Medir desempenho" completo com 200 mil (~6 min), mais o carregamento.
3. Copiar o texto que aparece e mandar ao Claude. Os critérios 3.3, 3.4 e 3.5 de quadros e a GPU do quadro inteiro saem dele.

## Se a rodada oficial reprovar
PARAR e trazer de 4 a 6 saídas com custo, entre elas teto menor de pessoas e Godot (item 5 dos critérios). Pelos números preliminares,
o único candidato a reprovar é a leitura literal do 3.3, que não vem das pessoas. As saídas são escritas com os números oficiais.
