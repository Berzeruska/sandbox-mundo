# Teste da Terra real: medição PRELIMINAR (branch `teste-terra`, 2027-01-02)

Plano: `docs/mecanicas/terra-real.md`, seção 8. É uma medição **preliminar**, feita em Node no notebook enquanto outros agentes rodavam
na máquina. Os tempos servem de ordem de grandeza, não de aprovação. A Terra real **não foi ligada ao jogo** (nem tipo de mundo, nem recomposição,
nem `platesStopped`). Por isso as medidas 5 e 6 (Firefox e memória do jogo) e a 7 dentro do jogo ficam sem medir.

## Dados baixados (fora do repositório, em `~/Projetos/GodWarBox/dados-terra/`)
| Dado | URL | Licença (conferida na página, campo `license` da API do Zenodo) | Tamanho |
|---|---|---|---|
| PaleoDEMs de Scotese e Wright (2018), grade de 6′ (0,1°), netCDF4 | https://zenodo.org/records/5460860, arquivo `Scotese_Wright_2018_Maps_1-88_6minX6min_PaleoDEMS_nc.zip` | CC BY 4.0 | zip 207 MB; cada mapa 26 MB (usados 0, 65, 130 e 200 Ma) |
| PALEOMAP PaleoAtlas for GPlates v3 (Scotese 2016) | https://zenodo.org/records/10596610, arquivo `Scotese_PaleoAtlas_2016_v3.zip` | CC BY 4.0 | zip 58,4 MB |

- **O `.rot` existe no zip:** `PALEOMAP Global Plate Model/PALEOMAP_PlateModel.rot` (79 KB, 1.490 linhas, 258 placas) e
  `PALEOMAP_PlatePolygons.gpml` (5,3 MB, 503 polígonos, 27 mil vértices; no zip vem o `.gpml` e não o `.gpmlz`). A Q5 **não** precisa cair para a opção (d).
- O netCDF4 é HDF5 **sem compressão**: o script acha o bloco de dados pela mensagem de leiaute (endereço e tamanho) e lê direto, **sem pacote novo**
  (não há numpy nem netCDF4 na máquina, e não foi preciso).
- **Defeitos do dado:** 23 pontos de fossa (Marianas, Tonga) vêm com o sinal trocado (+10.500 m); o script inverte o sinal quando os vizinhos são
  fundos. Outros 2 pontos soltos (no polo norte e a 60° S, 180°) são trocados pela média dos vizinhos. A coluna de 180° repete a de −180° e fica
  de fora da média. A Antártida aparece com a altura da **rocha sem gelo** (−85°, 0° dá 280 m): é assim no dado.
- A idade do fundo do mar usa a **opção (ii)** (a curva f invertida a partir da altura), sem dado novo. A grade de idade real (opção i) existe:
  Seton et al. (2020), https://zenodo.org/records/6782543, **CC BY 4.0** (campo `license` da API), mas o `Grids.zip` tem **915 MB**. Não foi baixada
  neste teste, e o formato interno não foi conferido. Consequência na seção "o que não fecha", item 1.

## Medidas
| # | Medida | Resultado | Critério [proposta] |
|---|---|---|---|
| 1 | Script de preparo (`scripts/terra/preparar.ts`) | **8,0 s**; `public/terra/elev.i16` 786 KB + `plate.u8` 393 KB + `plates.json` 2 KB = **1,18 MB** brutos (~0,65 MB com gzip); pico de memória 140 MB | < 2 min; ≤ 1,5 MB ✅ |
| 2 | θ de cada placa (de hoje até 200 Ma) | Am. do Norte 61,1°; Am. do Sul 33,8°; África e Madagascar 27,3°; Eurásia e Ibéria 26,9°; **Índia 84,8°**; Arábia 33,9°; Austrália 52,3°; Antártida 41,7°; Pacífico 64,7°; Nazca e Cocos 73,6°; Caribe 50,3°; Filipinas 41,9°. Todas têm giro até 200 Ma no `.rot`. **θmax = 84,8° (Índia)**, igual com e sem as placas de mar | ✅ o `.rot` existe |
| 3 | Chegada (**conta fechada**, não é uma rodada até parar; placas a 100%) | **116.276 passos**, ~9.690 anos, ~133 recomposições; a ~190 passos/s no Máx, **~10,2 min**; a 4×, ~40 min. Placas a 25%: ~41 min no Máx. Em p = 1: altura igual à de hoje em **100%** das células, **0** descobertas | para sozinho e sobreposição de 100%: **por construção**. Buracos < 0,5% **só em p = 1 exato**: em p = 0,999 são 6,25% (item 1 abaixo) ❌ |
| 4 | `terraMap` (o mapa inteiro em p) | Node, processo principal, 27 rodadas: **p50 249 ms, p95 263 ms, pior 286 ms**. Não é o tempo do ajudante do jogo | pior ≤ 1 s: provável ✅, a confirmar no jogo |
| 5 | Tela (Firefox, Máx) | **não medido**: a Terra real não está ligada ao jogo (obstáculo abaixo) | — |
| 6 | Memória | **não medido no jogo**. Os dados somam 1,2 MB e cada mapa em p ocupa ~3 MB (altura, dono e tipo) | — |
| 7 | Mesma entrada, mesmo mapa | hash em p = 0,5: `9089b5be` nas duas rodadas. O mapa não recebe semente. "Outra semente, mesma terra" dentro do jogo **não foi medido**: precisa da ligação | igual ✅ (só a função) |
| 8 | Imagens (mapa em p à esquerda, PaleoDEM à direita) | `docs/testes/terra-real/p0-vs-200Ma.png`, `p0_35-vs-130Ma.png`, `p0_675-vs-65Ma.png`, `p1-vs-0Ma.png`. Usei p = 0,35 e 0,675, que são 130 e 65 Ma exatos, e não 0,33 e 0,66 | leitura do usuário |

- **Picos na grade do jogo** (média de ~39 km): a célula mais funda perto da Fossa das Marianas tem **−9.625 m**, e a mais alta perto do Everest, **5.867 m**.
- **Sentido dos giros conferido:** em p = 0, Natal (NE do Brasil) e Douala (Golfo da Guiné) ficam a 2,3° um do outro (hoje, 41,4°).
- **p = 0 contra o PaleoDEM de 200 Ma:** terra e mar coincidem em 86,4% das células, e a terra em comum (IoU) é 64,8%. Nenhum giro de
  longitude melhora a coincidência, então não é diferença de referencial. (Testei só giros em torno do eixo norte-sul, de 5 em 5°.) O PaleoDEM de 200 Ma tem **mais** terra (35,9%) que o nosso p = 0 (27,6%).
  Causas prováveis: as plataformas de hoje, que no nosso mapa ficam submersas; a rocha da Antártida sem gelo; e um giro único por placa juntada
  (toda a Ásia anda com a Eurásia). O relevo de hoje é usado desde o começo (opção a do relevo).
- 130 Ma: 76,9% de células iguais e IoU de 43,1%. 65 Ma: 80,6% e 49,4%. Isso era esperado da Q5 (a): com um giro direto, o caminho do meio não
  segue a ordem real.

## O que não fecha (para o coordenador levar à decisão)
1. **Defeito na borda dos continentes (o mais grave).** Pela opção (ii), o talude de hoje entre −1.000 e −2.500 m sai com idade 0. Pela regra 1,
   ele **só existe em p = 1**. Fora isso, o resto do talude sai falsamente novo, quando a crosta ao lado de margem passiva é a mais velha. O resultado
   é que os continentes viajam com um anel falso de −5.000 m (oceano antigo) ou de fenda, que só fecha no último passo:
   - em p = 0,9, 21,7% do planeta fica descoberto, e 10.628 dessas células são talude;
   - em p = 0,99, 8,7% fica descoberto, com 16.515 de talude;
   - em p = 0,999, 6,25% fica descoberto, com 21.655 de talude.
   Na imagem de p = 0,675, o anel escuro aparece em volta da África, da Índia e das Américas. Entre p = 0,999 e p = 1, 6,0% das células mudam mais de 100 m num passo só. Os testes de p (0; 0,25; 0,5; 0,75; 1) não pegam isso.
   Conserto provável: a grade de idade real (opção i), ou uma regra nova para a margem. Isso é decisão do mecanicista e do usuário.
2. **Idade do fundo pela opção (ii):** ela vai até 80 Ma no máximo. Por isso **nenhum fundo de hoje existe antes de p = 0,6** (120 Ma), e o fundo
   aparece de repente: 0% em p = 0,5, 18,6% em p = 0,675 e 63% em p = 1. Antes disso, todo o mar é "oceano antigo" (−5.000 m, 63% do planeta),
   e a fenda (dorsal) cobre só 0,2–0,6%. O Atlântico abre como oceano antigo fundo, não como dorsal rasa. Para consertar, é preciso uma grade de
   idade real (opção i), com licença a conferir.
3. **Crosta continental visível em p = 0:** 94,8% da total. Os 5,2% que faltam ficam escondidos sob outra placa continental mais alta (as placas
   juntadas se sobrepõem na Pangeia). De p = 0,25 a 0,75, fica em 99,1–99,4%. Nada é destruído, e em p = 1 volta 100%. O teste 6 da seção 7 ("não
   cai mais que 0,5%") só passa contando a crosta escondida, que não some nunca por construção. Contando só a visível, **falha em p = 0**.
4. **Teste 5b, "a(s) = T(p) dá −2.500 ± 1":** vale pela regra 5 só quando h(s) = f(a(s)). Com a opção (ii), isso é verdade entre −2.500 e −5.000 m.
   O teste usa uma célula sintética de −3.750 m e passa. Fundo abaixo de −5.000 m (fossas) nasce em h + 2.500, e não a −2.500. Fundo entre −1.000
   e −2.500 m nasce na própria altura h (só em p = 1).
5. **Placas juntadas:** 12 placas. Duas regras foram decididas e registradas no script:
   - Madagascar e a Somália (709, presas à Arábia no `.rot`) vão para a África.
   - O número das Filipinas é o da raiz da cadeia delas (659, presa ao referencial). O do Caribe é o do polígono num ponto de dentro (224).
   - 79 células sem placa e 284 fora de qualquer polígono vão para a placa vizinha.
6. **Antártida meio alagada** em p = 1 (imagem `p1-vs-0Ma.png`): o dado é a rocha sem o gelo, então o interior da Antártida Ocidental fica
   abaixo do mar. O usuário vai notar. Opções: somar o gelo ou tratar como gelo do jogo (decisão do mecanicista).
7. **Por que não liguei ao jogo** (medidas 5 e 6): não é um gancho pequeno. Seriam precisos:
   - o tipo `terra` em `state.ts` e no menu;
   - a leitura de `public/terra/` no worker, em `create.ts`;
   - trocar a recomposição do ajudante (`geology.ts`/`tectonics.ts`) por `terraMap`, com a crosta, a fronteira, as placas (`Plate`) e as
     idades coerentes, e com estágios, guarda polar e solda desligados;
   - `platesStopped` a partir de p, ao lado de `checkArchipelago` em `core.ts:791`.
   São 5 ou mais arquivos do motor, e a mecânica ainda aguarda aprovação. Além disso, o defeito do item 1 apareceria na tela.

## Como repetir
```
npx rolldown scripts/terra/preparar.ts --file <tmp>/preparar.mjs --format esm --platform node
node <tmp>/preparar.mjs <dados>/Map01_PALEOMAP_6min_Holocene_0Ma.nc <dados>/PALEOMAP_PlateModel.rot <dados>/PALEOMAP_PlatePolygons.gpml
npx rolldown scripts/terra/medir.ts --file <tmp>/medir.mjs --format esm --platform node
node <tmp>/medir.mjs <pasta dos .nc>
```
Testes: `tests/world/terra.test.ts` (18 casos, seção 7, testes 1–5b). Eles leem `public/terra/` e `tests/world/fixtures/terra-sample.json`,
e não precisam da pasta de dados.

Crédito (CC BY 4.0): Relevo: Scotese & Wright (2018), PALEOMAP PaleoDEMs, CC BY 4.0; placas: Scotese (2016), PALEOMAP.
