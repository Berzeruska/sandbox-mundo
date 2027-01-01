# Resumo da rodada (docs/testes/200mil-oficial)

Obrigatórios reprovados: **6** → PARAR

| Critério | Medido | Limite | Resultado | Nota |
|---|---|---|---|---|
| 3.1 memória a mais, 20 mil | 11.7 MB | ≤ 12 MB | aprovado | PSS do Firefox, mediana de 3 − sem pessoas (1195.4 MB) |
| 3.2 custo por ano, 20 mil | 1.52 ms | ≤ 3 ms | aprovado | no ajudante "vida e sociedade" |
| 3.2 Máx placas paradas, 20 mil | 21.1 anos/s (99%) | ≥ 95% de 21.4 | aprovado |  |
| 3.2 Máx placas 100%, 20 mil | 16.5 anos/s (99%) | ≥ 95% de 16.6 | aprovado |  |
| 3.3 pior passo das pessoas, 20 mil | 2.7 ms | ≤ 16 ms | aprovado | atraso máx. do ajudante: 22 passos |
| 3.3 pior passo inteiro do relógio, 20 mil | 197.8 ms | ≤ 16 ms | **reprovado** | sem pessoas: 177.8 ms |
| 3.1 memória a mais, 50 mil | 13.5 MB | ≤ 27 MB | aprovado | PSS do Firefox, mediana de 3 − sem pessoas (1195.4 MB) |
| 3.2 custo por ano, 50 mil | 3.48 ms | ≤ 7.5 ms | aprovado | no ajudante "vida e sociedade" |
| 3.2 Máx placas paradas, 50 mil | 21.1 anos/s (99%) | ≥ 90% de 21.4 | aprovado |  |
| 3.2 Máx placas 100%, 50 mil | 16.3 anos/s (98%) | ≥ 90% de 16.6 | aprovado |  |
| 3.3 pior passo das pessoas, 50 mil | 5.3 ms | ≤ 16 ms | aprovado | atraso máx. do ajudante: 22 passos |
| 3.3 pior passo inteiro do relógio, 50 mil | 167.6 ms | ≤ 16 ms | **reprovado** | sem pessoas: 177.8 ms |
| 3.1 memória a mais, 100 mil | 19.4 MB | ≤ 52 MB | aprovado | PSS do Firefox, mediana de 3 − sem pessoas (1195.4 MB) |
| 3.2 custo por ano, 100 mil | 6.80 ms | ≤ 15 ms | aprovado | no ajudante "vida e sociedade" |
| 3.2 Máx placas paradas, 100 mil | 21.1 anos/s (99%) | ≥ 80% de 21.4 | aprovado |  |
| 3.2 Máx placas 100%, 100 mil | 16.7 anos/s (100%) | ≥ 80% de 16.6 | aprovado |  |
| 3.3 pior passo das pessoas, 100 mil | 9.8 ms | ≤ 16 ms | aprovado | atraso máx. do ajudante: 24 passos |
| 3.3 pior passo inteiro do relógio, 100 mil | 176.7 ms | ≤ 16 ms | **reprovado** | sem pessoas: 177.8 ms |
| 3.1 memória a mais, 200 mil | 3.8 MB | ≤ 100 MB | aprovado | PSS do Firefox, mediana de 3 − sem pessoas (1195.4 MB) |
| 3.2 custo por ano, 200 mil | 13.68 ms | ≤ 30 ms | aprovado | no ajudante "vida e sociedade" |
| 3.2 Máx placas paradas, 200 mil | 20.8 anos/s (97%) | ≥ 67% de 21.4 | aprovado |  |
| 3.2 Máx placas 100%, 200 mil | 16.2 anos/s (97%) | ≥ 67% de 16.6 e ≥ 10 | aprovado |  |
| 3.3 pior passo das pessoas, 200 mil | 8.9 ms | ≤ 16 ms | aprovado | atraso máx. do ajudante: 23 passos |
| 3.3 pior passo inteiro do relógio, 200 mil | 173.1 ms | ≤ 16 ms | **reprovado** | sem pessoas: 177.8 ms |
| 3.5 combate de perto por passo (mediana) | 0.58 ms | ≤ 4 ms | aprovado |  |
| 3.5 combate de perto, pior passo | 4.12 ms | ≤ 8 ms | aprovado |  |
| 3.5 tela: receber e desenhar 1.000 (média) | 0.07 ms | ≤ 3 ms | aprovado |  |
| 3.5 tela: receber e desenhar, pior | 0.36 ms | ≤ 8 ms | aprovado |  |
| 3.5 GPU com 1.000 retângulos | sem relógio da GPU | ≤ 8 ms (quadro inteiro) | pendente | precisa da tela |
| 3.6 batalha de longe em 1: worker total | 143 ms | ≤ 1.000 ms | aprovado | na tela levou 3.5 s |
| 3.6 batalha de longe em 1: pior fatia | 5.04 ms | ≤ 8 ms | aprovado |  |
| 3.6 batalha de longe em max: worker total | 123 ms | ≤ 1.000 ms | aprovado | na tela levou 0.5 s |
| 3.6 batalha de longe em max: pior fatia | 4.56 ms | ≤ 8 ms | aprovado |  |
| 3.4 rotina de 2.000 por passo (mediana) | 0.14 ms | ≤ 2 ms | aprovado |  |
| 3.4 rotina de 2.000, pior passo | 1.62 ms | ≤ 8 ms | aprovado |  |
| 3.7 mesmo resultado (longe 1×, longe Máx, perto; 3 rodadas) | 1:241:330:161 | um só | aprovado | vencedor:vivos lado 0:vivos lado 1:passos |
| 3.1 sem vazamento (1.000 anos, 200 mil) | 64% (136.5 → 223.7 MB a mais; 1001 anos) | ≤ 10% | **reprovado** |  |
| 3.3 trabalho da tela por quadro, a mais | 0.10 ms (pior cenário: deriva longa c/ colisões) | ≤ 1 ms | aprovado |  |
| 3.3 recomposição com 200 mil | pior 903 ms, relógio esperou 0 ms | ≤ 1.000 ms e 0 ms | aprovado | sem pessoas: pior 906 ms |
| 3.3 travadas da data | 1 (pior cenário) | 0 | **reprovado** | sem pessoas: 1 |
| 3.3/3.4/3.5 fps médio, mínimo, pior quadro, quadros > 50 ms | — | 60, ≥ 50, ≤ 50 ms, 0 | pendente | precisa da tela: `npm run t200k:tela` |
