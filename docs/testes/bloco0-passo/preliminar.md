# Passo do relógio por parte — PRELIMINAR, MÁQUINA OCUPADA: não vale como oficial

Medido em 2027-01-02T05:05:05.016Z, http://localhost:5299/?seed=terra.

## longe, Máx (interno), placas 100%

60 s medidos; passo 3024 → 15431 (ano 252 → 1286); 12407 passos (0 fora da memória); **recomposições aplicadas no passo: 15**; climas do motor aplicados: 1; 963 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.19 ms, p95 14.2, pior 107; passos > 16 ms: 558 (parte que mais pesou: people 550, disasterApply 5, disasters 3).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 1034 | 1.23 | 11.4 | 14.8 | 36.2 | 102 | 56.4 |
| desastres: efeitos no relevo, gelo e marcas | 1414 | 0.07 | 0.06 | 0.57 | 4.14 | 14.5 | 3.0 |
| desastres: passo e gatilhos | 5509 | 0.22 | 2.12 | 0.49 | 3.12 | 9.74 | 9.9 |
| ecologia | 12407 | 0.54 | 1.22 | 0.54 | 1.22 | 5.98 | 24.8 |
| pessoas: aviso à tela | 1034 | 0.05 | 0.52 | 0.60 | 1.14 | 2.68 | 2.3 |
| passo: resto (não atribuído) | 2672 | 0.05 | 0.54 | 0.24 | 0.98 | 1.90 | 2.4 |
| Crônica | 993 | 0.01 | 0.04 | 0.07 | 0.18 | 0.78 | 0.3 |
| mensagens à tela (postMessage) | 1350 | 0.02 | 0.20 | 0.17 | 0.30 | 0.44 | 0.8 |
| ecologia: aviso à tela | 1009 | 0.00 | 0.02 | 0.03 | 0.06 | 0.32 | 0.1 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 12755: 107 = people 102 + ecology 2.10 + peoplePost 0.90 + rest 0.86
- passo 14027: 101 = people 96.4 + peoplePost 1.56 + ecology 1.24 + rest 1.18
- passo 11339: 96.2 = people 92.5 + rest 1.30 + peoplePost 1.24 + ecology 0.78
- passo 15227: 86.2 = people 82.7 + rest 1.22 + ecology 1.00 + peoplePost 0.94
- passo 12851: 85.1 = people 77.7 + ecology 2.60 + peoplePost 2.02 + rest 1.50

**Fora do passo** (por volta do laço do relógio, 1670 voltas): volta inteira média 19.7 ms, p95 43.8, pior 120; só o que não é passo: pior 81.5; passos por volta: média 7.43, pior 21.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.04 | 0.00 | 7.82 |
| recomposição: chão, vulcões e povos andam com a placa | 0.30 | 0.00 | 14.7 |
| recomposição/clima do motor: pinceladas refeitas | 0.18 | 0.00 | 19.1 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.01 | 0.00 | 5.46 |
| recomposição: remendos das 6 faces | 0.06 | 0.08 | 12.3 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.15 | 0.00 | 12.6 |
| clima no relógio: inverno de impacto e aquecimento (prévia) | 0.12 | 0.00 | 68.8 |
| clima no relógio: cores da prévia | 0.09 | 0.02 | 11.0 |
| mensagens à tela (postMessage) | 0.08 | 0.16 | 3.22 |
| volta do laço: resto | 0.08 | 0.16 | 0.74 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.20 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.06 | 0.82 |
| volta do laço: repintura dos desastres | 2.28 | 4.76 | 21.5 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.56 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 15 | 381 / 518 | 88.5 / 106 | 95.5 / 129 |
| clima | 1 | 0.00 / 0.00 | 85.9 / 85.9 | 51.0 / 51.0 |

## longe, 20× (20 anos/s), placas 100%

60 s medidos; passo 2609 → 16848 (ano 217 → 1404); 14239 passos (0 fora da memória); **recomposições aplicadas no passo: 18**; climas do motor aplicados: 1; 937 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.01 ms, p95 12.9, pior 107; passos > 16 ms: 554 (parte que mais pesou: people 549, disasterApply 4, disasters 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 1187 | 1.13 | 10.1 | 13.6 | 33.4 | 103 | 56.2 |
| desastres: passo e gatilhos | 6132 | 0.18 | 1.82 | 0.42 | 2.56 | 16.5 | 9.1 |
| desastres: efeitos no relevo, gelo e marcas | 1653 | 0.06 | 0.10 | 0.56 | 3.58 | 15.0 | 3.2 |
| ecologia | 14239 | 0.51 | 1.14 | 0.51 | 1.14 | 5.38 | 25.4 |
| passo: resto (não atribuído) | 3248 | 0.05 | 0.50 | 0.23 | 0.94 | 2.64 | 2.6 |
| pessoas: aviso à tela | 1187 | 0.05 | 0.48 | 0.56 | 1.14 | 2.44 | 2.3 |
| Crônica | 1138 | 0.01 | 0.04 | 0.07 | 0.18 | 0.78 | 0.3 |
| mensagens à tela (postMessage) | 1574 | 0.02 | 0.18 | 0.15 | 0.28 | 0.44 | 0.8 |
| ecologia: aviso à tela | 1133 | 0.00 | 0.02 | 0.03 | 0.06 | 0.36 | 0.1 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 16355: 107 = people 103 + ecology 1.82 + peoplePost 1.20 + rest 0.68
- passo 11495: 96.3 = people 93.7 + ecology 0.86 + peoplePost 0.76 + rest 0.68
- passo 12695: 89.1 = people 86.6 + peoplePost 0.82 + ecology 0.80 + rest 0.60
- passo 15155: 86.2 = people 84.0 + ecology 0.88 + peoplePost 0.58 + rest 0.48
- passo 13895: 83.6 = people 80.3 + ecology 1.20 + rest 0.94 + peoplePost 0.82

**Fora do passo** (por volta do laço do relógio, 1641 voltas): volta inteira média 20.3 ms, p95 73.4, pior 304; só o que não é passo: pior 68.6; passos por volta: média 8.68, pior 67.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.05 | 0.00 | 6.30 |
| recomposição: chão, vulcões e povos andam com a placa | 0.32 | 0.00 | 16.6 |
| recomposição/clima do motor: pinceladas refeitas | 0.20 | 0.00 | 19.5 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.01 | 0.00 | 4.68 |
| recomposição: remendos das 6 faces | 0.06 | 0.08 | 14.6 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.17 | 0.00 | 15.7 |
| clima no relógio: inverno de impacto e aquecimento (prévia) | 0.11 | 0.00 | 68.6 |
| clima no relógio: cores da prévia | 0.10 | 0.00 | 11.4 |
| mensagens à tela (postMessage) | 0.06 | 0.12 | 0.42 |
| volta do laço: resto | 0.10 | 0.26 | 1.20 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 0.18 |
| volta do laço: repintura dos desastres | 1.67 | 5.38 | 30.4 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.36 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 17 | 345 / 434 | 85.5 / 106 | 88.7 / 121 |
| clima | 1 | 0.00 / 0.00 | 72.8 / 72.8 | 44.8 / 44.8 |

## longe, 5× (5 anos/s; o mais perto de 4×), placas 100%

90 s medidos; passo 2249 → 7654 (ano 187 → 638); 5405 passos (0 fora da memória); **recomposições aplicadas no passo: 6**; climas do motor aplicados: 0; 715 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.56 ms, p95 6.26, pior 56.2; passos > 16 ms: 40 (parte que mais pesou: people 38, disasterApply 2).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 450 | 0.46 | 2.78 | 5.53 | 16.7 | 46.6 | 29.6 |
| desastres: efeitos no relevo, gelo e marcas | 862 | 0.09 | 0.04 | 0.57 | 4.12 | 13.0 | 5.8 |
| desastres: passo e gatilhos | 4129 | 0.15 | 1.06 | 0.20 | 1.42 | 6.84 | 9.9 |
| ecologia | 5405 | 0.78 | 1.50 | 0.78 | 1.50 | 6.20 | 50.0 |
| pessoas: aviso à tela | 450 | 0.02 | 0.16 | 0.27 | 0.68 | 3.00 | 1.5 |
| passo: resto (não atribuído) | 1879 | 0.03 | 0.16 | 0.09 | 0.50 | 1.62 | 1.9 |
| Crônica | 403 | 0.01 | 0.04 | 0.08 | 0.22 | 0.74 | 0.4 |
| mensagens à tela (postMessage) | 648 | 0.01 | 0.12 | 0.10 | 0.20 | 0.38 | 0.8 |
| ecologia: aviso à tela | 418 | 0.00 | 0.02 | 0.03 | 0.12 | 0.22 | 0.2 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 7091: 56.2 = people 46.4 + ecology 3.82 + peoplePost 3.00 + rest 1.62
- passo 6491: 51.8 = people 46.6 + ecology 2.22 + rest 0.96 + peoplePost 0.90
- passo 7403: 38.7 = people 33.6 + ecology 2.34 + peoplePost 1.08 + rest 0.86
- passo 6791: 37.6 = people 32.8 + ecology 2.28 + peoplePost 1.00 + rest 0.66
- passo 5891: 32.7 = people 27.6 + ecology 2.10 + peoplePost 1.04 + rest 0.90

**Fora do passo** (por volta do laço do relógio, 4887 voltas): volta inteira média 2.10 ms, p95 9.20, pior 74.7; só o que não é passo: pior 16.2; passos por volta: média 1.11, pior 13.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.00 | 0.00 | 5.98 |
| recomposição: chão, vulcões e povos andam com a placa | 0.02 | 0.00 | 11.5 |
| recomposição/clima do motor: pinceladas refeitas | 0.02 | 0.00 | 16.0 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 2.98 |
| recomposição: remendos das 6 faces | 0.01 | 0.02 | 4.32 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.01 | 0.00 | 10.2 |
| mensagens à tela (postMessage) | 0.02 | 0.08 | 1.10 |
| volta do laço: resto | 0.04 | 0.08 | 1.48 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 0.46 |
| volta do laço: repintura dos desastres | 0.20 | 1.26 | 8.22 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.36 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 31.3 (292×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 7 | 334 / 404 | 82.8 / 87.1 | 86.8 / 93.4 |

## longe, 1× (1 ano/s), placas 100%

180 s medidos; passo 2174 → 4336 (ano 181 → 361); 2162 passos (0 fora da memória); **recomposições aplicadas no passo: 2**; climas do motor aplicados: 0; 177 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.33 ms, p95 4.48, pior 14.9; passos > 16 ms: 0.

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| desastres: efeitos no relevo, gelo e marcas | 435 | 0.09 | 0.06 | 0.47 | 3.40 | 12.8 | 7.1 |
| pessoas, aldeias e guerra de hoje: ano | 180 | 0.17 | 1.16 | 2.02 | 5.12 | 9.18 | 12.6 |
| ecologia | 2162 | 0.89 | 2.04 | 0.89 | 2.04 | 7.32 | 66.7 |
| desastres: passo e gatilhos | 1756 | 0.12 | 0.68 | 0.15 | 0.86 | 4.50 | 9.3 |
| passo: resto (não atribuído) | 1169 | 0.02 | 0.10 | 0.05 | 0.16 | 0.56 | 1.8 |
| pessoas: aviso à tela | 180 | 0.01 | 0.08 | 0.14 | 0.32 | 0.48 | 0.9 |
| Crônica | 168 | 0.01 | 0.04 | 0.09 | 0.24 | 0.30 | 0.5 |
| ecologia: aviso à tela | 179 | 0.01 | 0.04 | 0.07 | 0.16 | 0.24 | 0.4 |
| mensagens à tela (postMessage) | 257 | 0.01 | 0.08 | 0.07 | 0.12 | 0.20 | 0.6 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2880: 14.9 = disasterApply 12.8 + ecology 1.74 + disasters 0.32 + post 0.06
- passo 3000: 14.3 = disasterApply 11.9 + disasters 1.62 + ecology 0.70 + rest 0.06
- passo 3960: 13.7 = disasterApply 10.9 + disasters 1.92 + ecology 0.82 + post 0.06
- passo 4320: 13.0 = disasterApply 10.5 + ecology 1.40 + disasters 0.96 + post 0.12
- passo 3408: 12.8 = disasterApply 6.62 + disasters 3.50 + ecology 2.54 + post 0.08

**Fora do passo** (por volta do laço do relógio, 10813 voltas): volta inteira média 0.37 ms, p95 1.44, pior 17.6; só o que não é passo: pior 15.1; passos por volta: média 0.20, pior 2.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.00 | 0.00 | 1.78 |
| recomposição: chão, vulcões e povos andam com a placa | 0.00 | 0.00 | 3.90 |
| recomposição/clima do motor: pinceladas refeitas | 0.00 | 0.00 | 12.7 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 3.30 |
| recomposição: remendos das 6 faces | 0.00 | 0.02 | 3.74 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.00 | 0.00 | 4.74 |
| mensagens à tela (postMessage) | 0.01 | 0.06 | 0.28 |
| volta do laço: resto | 0.02 | 0.06 | 1.54 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.22 |
| volta do laço: aviso ao ajudante da geologia | 0.01 | 0.04 | 0.32 |
| volta do laço: repintura dos desastres | 0.04 | 0.08 | 6.42 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.44 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 13.5 (383×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 3 | 301 / 309 | 79.3 / 80.5 | 81.4 / 85.8 |

## de perto na aldeia, 1× (1 mês/s), placas 100%

600 s medidos; passo 2138 → 2739 (ano 178 → 228); 601 passos (0 fora da memória); **recomposições aplicadas no passo: 0 (não observada)**; climas do motor aplicados: 0; 57 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 2.44 ms, p95 6.26, pior 14.4; passos > 16 ms: 0.

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| desastres: efeitos no relevo, gelo e marcas | 168 | 0.09 | 0.16 | 0.33 | 0.26 | 9.34 | 3.8 |
| pessoas, aldeias e guerra de hoje: ano | 50 | 0.19 | 1.90 | 2.24 | 3.34 | 7.02 | 7.6 |
| ecologia | 601 | 1.82 | 4.72 | 1.82 | 4.72 | 6.32 | 74.8 |
| desastres: passo e gatilhos | 568 | 0.22 | 1.14 | 0.23 | 1.16 | 2.58 | 8.9 |
| passo: resto (não atribuído) | 495 | 0.06 | 0.20 | 0.08 | 0.20 | 1.34 | 2.6 |
| pessoas: aviso à tela | 50 | 0.02 | 0.18 | 0.23 | 0.44 | 0.60 | 0.8 |
| Crônica | 50 | 0.01 | 0.14 | 0.18 | 0.28 | 0.46 | 0.6 |
| ecologia: aviso à tela | 50 | 0.01 | 0.14 | 0.16 | 0.26 | 0.34 | 0.6 |
| mensagens à tela (postMessage) | 60 | 0.01 | 0.08 | 0.08 | 0.14 | 0.18 | 0.3 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2531: 14.4 = people 7.02 + ecology 4.76 + rest 1.34 + peoplePost 0.44
- passo 2640: 13.3 = disasterApply 8.98 + ecology 2.70 + disasters 1.38 + rest 0.16
- passo 2160: 13.2 = disasterApply 8.92 + ecology 3.04 + disasters 1.16 + post 0.06
- passo 2400: 12.8 = disasterApply 9.34 + ecology 1.98 + disasters 1.38 + post 0.04
- passo 2280: 10.7 = disasterApply 8.02 + ecology 1.78 + disasters 0.86 + post 0.04

**Fora do passo** (por volta do laço do relógio, 36793 voltas): volta inteira média 0.08 ms, p95 0.06, pior 20.2; só o que não é passo: pior 5.78; passos por volta: média 0.02, pior 1.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição: remendos das 6 faces | 0.00 | 0.00 | 0.24 |
| mensagens à tela (postMessage) | 0.00 | 0.00 | 2.96 |
| volta do laço: resto | 0.02 | 0.04 | 0.82 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.16 |
| volta do laço: aviso ao ajudante da geologia | 0.00 | 0.02 | 0.36 |
| volta do laço: repintura dos desastres | 0.02 | 0.02 | 2.64 |
| volta do laço: aviso do relógio | 0.00 | 0.02 | 0.60 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 12.0 (649×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 1 | 257 / 257 | 80.9 / 80.9 | 75.8 / 75.8 |

## de perto na aldeia, 5× (5 anos/s), placas 100%

**Aviso:** a câmera não ficou "de perto" (slowPace falso): a linha não vale como aldeia

120 s medidos; passo 2260 → 9462 (ano 188 → 789); 7202 passos (0 fora da memória); **recomposições aplicadas no passo: 8**; climas do motor aplicados: 0; 801 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.84 ms, p95 8.12, pior 67.6; passos > 16 ms: 119 (parte que mais pesou: people 113, disasterApply 6).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 600 | 0.69 | 4.40 | 8.30 | 23.8 | 58.8 | 37.6 |
| desastres: efeitos no relevo, gelo e marcas | 1129 | 0.09 | 0.06 | 0.59 | 3.88 | 18.0 | 5.0 |
| ecologia | 7202 | 0.78 | 1.50 | 0.78 | 1.50 | 7.90 | 42.6 |
| desastres: passo e gatilhos | 5673 | 0.18 | 1.42 | 0.23 | 1.84 | 7.22 | 9.7 |
| passo: resto (não atribuído) | 2420 | 0.04 | 0.24 | 0.12 | 0.62 | 2.80 | 2.1 |
| pessoas: aviso à tela | 600 | 0.03 | 0.24 | 0.37 | 0.96 | 2.00 | 1.7 |
| mensagens à tela (postMessage) | 861 | 0.01 | 0.14 | 0.12 | 0.26 | 1.76 | 0.8 |
| Crônica | 549 | 0.01 | 0.04 | 0.08 | 0.26 | 0.84 | 0.3 |
| ecologia: aviso à tela | 556 | 0.00 | 0.02 | 0.04 | 0.10 | 0.72 | 0.2 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 8471: 67.6 = people 57.4 + ecology 5.54 + rest 1.52 + peoplePost 1.50
- passo 8171: 65.5 = people 58.8 + ecology 2.90 + rest 1.34 + peoplePost 1.34
- passo 8771: 61.4 = people 54.3 + rest 2.80 + peoplePost 2.00 + ecology 1.08
- passo 7871: 51.8 = people 46.4 + ecology 2.52 + peoplePost 1.04 + rest 0.98
- passo 9011: 51.0 = people 46.3 + ecology 2.28 + rest 1.14 + peoplePost 0.78

**Fora do passo** (por volta do laço do relógio, 6356 voltas): volta inteira média 2.54 ms, p95 11.6, pior 78.9; só o que não é passo: pior 19.2; passos por volta: média 1.13, pior 16.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.01 | 0.00 | 9.02 |
| recomposição: chão, vulcões e povos andam com a placa | 0.03 | 0.00 | 14.2 |
| recomposição/clima do motor: pinceladas refeitas | 0.02 | 0.00 | 19.1 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 1.32 |
| recomposição: remendos das 6 faces | 0.01 | 0.02 | 4.02 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.01 | 0.00 | 11.3 |
| mensagens à tela (postMessage) | 0.03 | 0.08 | 3.70 |
| volta do laço: resto | 0.04 | 0.08 | 0.58 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.18 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 3.34 |
| volta do laço: repintura dos desastres | 0.26 | 1.66 | 11.5 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 1.20 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 40.0 (388×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 9 | 350 / 429 | 84.4 / 93.4 | 91.5 / 116 |

