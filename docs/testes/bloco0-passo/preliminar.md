# Passo do relógio por parte — PRELIMINAR, MÁQUINA OCUPADA: não vale como oficial

Medido em 2027-01-02T05:56:09.002Z, http://localhost:5299/?seed=terra.

## longe, Máx (interno), placas 100%

60 s medidos; passo 3222 → 16607 (ano 269 → 1384); 13385 passos (0 fora da memória); **recomposições aplicadas no passo: 16**; climas do motor aplicados: 1; 959 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.03 ms, p95 14.2, pior 91.0; passos > 16 ms: 564 (parte que mais pesou: people 562, disasters 2).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 1116 | 1.18 | 11.7 | 14.1 | 34.4 | 87.9 | 57.9 |
| desastres: efeitos no relevo, gelo e marcas | 1503 | 0.05 | 0.06 | 0.45 | 3.04 | 10.1 | 2.5 |
| desastres: passo e gatilhos | 5243 | 0.21 | 2.16 | 0.53 | 3.02 | 9.10 | 10.1 |
| ecologia | 13385 | 0.48 | 1.04 | 0.48 | 1.04 | 5.54 | 23.5 |
| passo: resto (não atribuído) | 2398 | 0.05 | 0.54 | 0.28 | 0.98 | 2.58 | 2.5 |
| pessoas: aviso à tela | 1116 | 0.05 | 0.48 | 0.56 | 1.06 | 1.86 | 2.3 |
| Crônica | 1070 | 0.01 | 0.04 | 0.06 | 0.14 | 0.76 | 0.3 |
| mensagens à tela (postMessage) | 1116 | 0.02 | 0.18 | 0.19 | 0.30 | 0.44 | 0.8 |
| ecologia: aviso à tela | 1076 | 0.00 | 0.02 | 0.03 | 0.04 | 0.36 | 0.1 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 15227: 91.0 = people 87.5 + rest 1.44 + peoplePost 0.82 + ecology 0.80
- passo 12755: 90.5 = people 86.7 + ecology 1.62 + rest 1.04 + peoplePost 0.72
- passo 16427: 90.5 = people 87.9 + peoplePost 0.98 + ecology 0.72 + rest 0.54
- passo 14027: 86.4 = people 83.2 + ecology 1.00 + peoplePost 0.94 + rest 0.86
- passo 11339: 76.7 = people 74.2 + rest 0.84 + ecology 0.72 + peoplePost 0.60

**Fora do passo** (por volta do laço do relógio, 1665 voltas): volta inteira média 19.8 ms, p95 41.3, pior 102; só o que não é passo: pior 19.4; passos por volta: média 8.04, pior 20.0. Relógio esperando cada recomposição aplicada (tempo real): 16 vezes, média 181 ms, pior 244.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.04 | 0.00 | 7.96 |
| recomposição: chão, vulcões e povos andam com a placa | 0.30 | 0.00 | 15.7 |
| recomposição/clima do motor: pinceladas refeitas | 0.18 | 0.00 | 16.2 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.01 | 0.00 | 1.46 |
| recomposição: remendos das 6 faces | 0.05 | 0.08 | 4.78 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.14 | 0.00 | 12.4 |
| clima no relógio: inverno de impacto e aquecimento (prévia) | 0.12 | 0.00 | 15.9 |
| clima no relógio: cores da prévia | 0.08 | 0.02 | 12.7 |
| mensagens à tela (postMessage) | 0.08 | 0.16 | 3.20 |
| volta do laço: resto | 0.08 | 0.16 | 0.62 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.14 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 0.18 |
| volta do laço: repintura dos desastres | 2.30 | 4.80 | 18.3 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.34 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 17 | 344 / 461 | 92.2 / 108 | 91.0 / 145 |
| clima | 1 | 0.00 / 0.00 | 77.8 / 77.8 | 55.6 / 55.6 |

## longe, 20× (20 anos/s), placas 100%

60 s medidos; passo 2621 → 16847 (ano 218 → 1404); 14226 passos (0 fora da memória); **recomposições aplicadas no passo: 18**; climas do motor aplicados: 1; 852 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.04 ms, p95 13.8, pior 99.9; passos > 16 ms: 608 (parte que mais pesou: people 605, disasters 2, chronicle 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 1186 | 1.15 | 11.1 | 13.8 | 33.2 | 95.8 | 56.2 |
| desastres: passo e gatilhos | 6051 | 0.19 | 1.90 | 0.45 | 2.62 | 31.3 | 9.3 |
| Crônica | 1128 | 0.01 | 0.04 | 0.09 | 0.16 | 25.9 | 0.3 |
| desastres: efeitos no relevo, gelo e marcas | 1721 | 0.06 | 0.16 | 0.51 | 3.04 | 8.64 | 3.0 |
| ecologia | 14226 | 0.51 | 1.10 | 0.51 | 1.10 | 5.10 | 24.9 |
| passo: resto (não atribuído) | 3074 | 0.06 | 0.56 | 0.29 | 1.20 | 2.50 | 3.0 |
| pessoas: aviso à tela | 1185 | 0.05 | 0.50 | 0.55 | 1.04 | 1.94 | 2.3 |
| mensagens à tela (postMessage) | 1186 | 0.02 | 0.20 | 0.20 | 0.30 | 0.52 | 0.8 |
| ecologia: aviso à tela | 1143 | 0.00 | 0.02 | 0.03 | 0.04 | 0.30 | 0.1 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 14579: 99.9 = people 95.8 + rest 1.62 + peoplePost 1.06 + ecology 0.84
- passo 15803: 86.8 = people 84.0 + rest 0.90 + ecology 0.86 + peoplePost 0.78
- passo 12167: 83.7 = people 79.1 + rest 1.80 + ecology 1.66 + peoplePost 0.76
- passo 13367: 82.1 = people 79.6 + peoplePost 0.82 + rest 0.76 + ecology 0.68
- passo 10895: 81.9 = people 78.6 + ecology 1.06 + rest 1.02 + peoplePost 0.86

**Fora do passo** (por volta do laço do relógio, 1648 voltas): volta inteira média 20.2 ms, p95 61.2, pior 267; só o que não é passo: pior 17.1; passos por volta: média 8.63, pior 66.0. Relógio esperando cada recomposição aplicada (tempo real): 17 vezes, média 179 ms, pior 230.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.05 | 0.00 | 6.86 |
| recomposição: chão, vulcões e povos andam com a placa | 0.32 | 0.00 | 14.2 |
| recomposição/clima do motor: pinceladas refeitas | 0.21 | 0.00 | 15.7 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.01 | 0.00 | 4.84 |
| recomposição: remendos das 6 faces | 0.06 | 0.08 | 4.70 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.16 | 0.00 | 14.7 |
| clima no relógio: inverno de impacto e aquecimento (prévia) | 0.11 | 0.00 | 16.5 |
| clima no relógio: cores da prévia | 0.08 | 0.00 | 12.4 |
| mensagens à tela (postMessage) | 0.05 | 0.12 | 0.82 |
| volta do laço: resto | 0.10 | 0.24 | 3.30 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.30 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 0.12 |
| volta do laço: repintura dos desastres | 1.40 | 4.82 | 11.9 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.42 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 17 | 335 / 412 | 89.2 / 98.9 | 86.4 / 103 |
| clima | 1 | 0.00 / 0.00 | 73.8 / 73.8 | 46.7 / 46.7 |

## longe, 5× (5 anos/s; o mais perto de 4×), placas 100%

90 s medidos; passo 2210 → 7616 (ano 184 → 635); 5406 passos (0 fora da memória); **recomposições aplicadas no passo: 6**; climas do motor aplicados: 0; 713 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.67 ms, p95 6.94, pior 41.9; passos > 16 ms: 54 (parte que mais pesou: people 52, ecology 1, disasterApply 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 450 | 0.52 | 3.04 | 6.24 | 19.4 | 37.9 | 31.2 |
| desastres: efeitos no relevo, gelo e marcas | 855 | 0.08 | 0.06 | 0.52 | 3.62 | 10.1 | 4.9 |
| ecologia | 5406 | 0.82 | 1.60 | 0.82 | 1.60 | 9.20 | 49.2 |
| desastres: passo e gatilhos | 4196 | 0.16 | 1.12 | 0.21 | 1.56 | 6.04 | 9.7 |
| pessoas: aviso à tela | 450 | 0.03 | 0.16 | 0.30 | 0.80 | 4.34 | 1.5 |
| mensagens à tela (postMessage) | 450 | 0.01 | 0.12 | 0.16 | 0.24 | 3.64 | 0.8 |
| passo: resto (não atribuído) | 1974 | 0.03 | 0.18 | 0.09 | 0.54 | 2.80 | 2.1 |
| Crônica | 408 | 0.01 | 0.04 | 0.08 | 0.26 | 0.68 | 0.4 |
| ecologia: aviso à tela | 429 | 0.00 | 0.02 | 0.04 | 0.10 | 0.60 | 0.2 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 7367: 41.9 = people 33.3 + ecology 5.46 + peoplePost 1.10 + rest 0.88
- passo 7391: 41.3 = people 37.9 + ecology 1.36 + peoplePost 0.86 + rest 0.70
- passo 7091: 39.3 = people 36.3 + ecology 1.24 + rest 0.62 + peoplePost 0.48
- passo 7055: 38.7 = people 27.9 + ecology 6.76 + rest 1.32 + peoplePost 1.26
- passo 7331: 36.9 = people 32.8 + ecology 1.72 + rest 1.18 + peoplePost 0.68

**Fora do passo** (por volta do laço do relógio, 4632 voltas): volta inteira média 3.20 ms, p95 11.2, pior 55.9; só o que não é passo: pior 17.0; passos por volta: média 1.17, pior 15.0. Relógio esperando cada recomposição aplicada (tempo real): 6 vezes, média 109 ms, pior 210.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.00 | 0.00 | 5.52 |
| recomposição: chão, vulcões e povos andam com a placa | 0.02 | 0.00 | 11.2 |
| recomposição/clima do motor: pinceladas refeitas | 0.01 | 0.00 | 17.0 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 1.18 |
| recomposição: remendos das 6 faces | 0.00 | 0.00 | 0.98 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.00 | 0.00 | 9.82 |
| mensagens à tela (postMessage) | 0.03 | 0.12 | 2.74 |
| volta do laço: resto | 0.87 | 8.60 | 10.8 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.16 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.06 | 3.18 |
| volta do laço: repintura dos desastres | 0.26 | 1.60 | 10.6 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.34 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 70.6 (290×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 7 | 387 / 462 | 99.3 / 117 | 97.7 / 107 |

## longe, 1× (1 ano/s), placas 100%

180 s medidos; passo 2153 → 4315 (ano 179 → 360); 2162 passos (0 fora da memória); **recomposições aplicadas no passo: 2**; climas do motor aplicados: 0; 175 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.62 ms, p95 5.02, pior 109; passos > 16 ms: 14 (parte que mais pesou: people 9, ecology 4, disasters 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 180 | 0.26 | 1.28 | 3.17 | 9.16 | 56.9 | 16.3 |
| ecologia | 2162 | 1.04 | 2.38 | 1.04 | 2.38 | 37.2 | 64.1 |
| desastres: passo e gatilhos | 1779 | 0.16 | 0.68 | 0.20 | 0.86 | 31.6 | 10.1 |
| desastres: efeitos no relevo, gelo e marcas | 481 | 0.08 | 0.04 | 0.35 | 2.38 | 11.2 | 4.8 |
| pessoas: aviso à tela | 180 | 0.02 | 0.08 | 0.26 | 0.52 | 8.72 | 1.3 |
| passo: resto (não atribuído) | 1309 | 0.03 | 0.10 | 0.06 | 0.16 | 4.94 | 2.1 |
| mensagens à tela (postMessage) | 180 | 0.01 | 0.08 | 0.12 | 0.16 | 3.70 | 0.6 |
| Crônica | 153 | 0.01 | 0.02 | 0.10 | 0.28 | 0.88 | 0.4 |
| ecologia: aviso à tela | 170 | 0.01 | 0.02 | 0.07 | 0.26 | 0.52 | 0.3 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 4259: 109 = people 56.9 + ecology 37.2 + peoplePost 6.48 + rest 4.94
- passo 4271: 61.2 = people 48.0 + ecology 9.00 + rest 3.06 + peoplePost 0.50
- passo 4260: 46.4 = disasters 31.6 + ecology 14.3 + disasterApply 0.42 + rest 0.06
- passo 4307: 39.8 = people 14.4 + ecology 12.8 + peoplePost 8.72 + post 3.70
- passo 4211: 35.3 = people 27.2 + ecology 6.88 + rest 0.46 + peoplePost 0.42

**Fora do passo** (por volta do laço do relógio, 10455 voltas): volta inteira média 0.99 ms, p95 8.04, pior 186; só o que não é passo: pior 36.0; passos por volta: média 0.21, pior 3.00. Relógio esperando cada recomposição aplicada (tempo real): 2 vezes, média 108 ms, pior 111.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.00 | 0.00 | 1.96 |
| recomposição: chão, vulcões e povos andam com a placa | 0.00 | 0.00 | 4.50 |
| recomposição/clima do motor: pinceladas refeitas | 0.00 | 0.00 | 15.0 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 4.10 |
| recomposição: remendos das 6 faces | 0.00 | 0.00 | 1.40 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.00 | 0.00 | 4.74 |
| mensagens à tela (postMessage) | 0.02 | 0.06 | 7.10 |
| volta do laço: resto | 0.54 | 5.20 | 20.3 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.20 |
| volta do laço: aviso ao ajudante da geologia | 0.01 | 0.04 | 10.7 |
| volta do laço: repintura dos desastres | 0.06 | 0.08 | 35.6 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.44 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 0.30 (377×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 3 | 363 / 407 | 97.9 / 111 | 95.8 / 106 |

## de perto na aldeia, 1× (1 mês/s), placas 100%

600 s medidos; passo 2077 → 2677 (ano 173 → 223); 600 passos (0 fora da memória); **recomposições aplicadas no passo: 1**; climas do motor aplicados: 0; 59 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 3.88 ms, p95 14.5, pior 44.8; passos > 16 ms: 25 (parte que mais pesou: ecology 23, disasterApply 1, people 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| desastres: efeitos no relevo, gelo e marcas | 164 | 0.13 | 0.18 | 0.47 | 0.26 | 36.6 | 3.3 |
| ecologia | 600 | 2.99 | 12.0 | 2.99 | 12.0 | 33.8 | 77.0 |
| pessoas, aldeias e guerra de hoje: ano | 50 | 0.31 | 2.28 | 3.66 | 12.0 | 13.1 | 7.9 |
| desastres: passo e gatilhos | 573 | 0.28 | 1.26 | 0.30 | 1.28 | 12.7 | 7.3 |
| pessoas: aviso à tela | 50 | 0.04 | 0.16 | 0.50 | 0.44 | 12.1 | 1.1 |
| passo: resto (não atribuído) | 528 | 0.08 | 0.22 | 0.09 | 0.24 | 4.14 | 2.1 |
| ecologia: aviso à tela | 50 | 0.02 | 0.14 | 0.21 | 0.32 | 2.82 | 0.5 |
| mensagens à tela (postMessage) | 50 | 0.02 | 0.10 | 0.19 | 1.16 | 1.48 | 0.4 |
| Crônica | 50 | 0.02 | 0.16 | 0.19 | 0.34 | 0.44 | 0.4 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2135: 44.8 = ecology 29.8 + people 12.3 + post 1.20 + rest 0.54
- passo 2160: 43.4 = disasterApply 36.6 + disasters 5.06 + ecology 1.76 + rest 0.02
- passo 2159: 43.0 = ecology 33.8 + people 6.42 + post 1.48 + lifePost 0.34
- passo 2171: 37.0 = ecology 24.0 + people 11.0 + rest 1.20 + peoplePost 0.22
- passo 2184: 35.9 = ecology 22.8 + disasters 12.7 + disasterApply 0.24 + rest 0.20

**Fora do passo** (por volta do laço do relógio, 35980 voltas): volta inteira média 0.39 ms, p95 0.88, pior 68.2; só o que não é passo: pior 33.7; passos por volta: média 0.02, pior 1.00. Relógio esperando cada recomposição aplicada (tempo real): 1 vezes, média 277 ms, pior 277.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.00 | 0.00 | 5.38 |
| recomposição: chão, vulcões e povos andam com a placa | 0.00 | 0.00 | 9.02 |
| recomposição/clima do motor: pinceladas refeitas | 0.00 | 0.00 | 33.6 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 9.22 |
| recomposição: remendos das 6 faces | 0.00 | 0.00 | 1.84 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.00 | 0.00 | 10.9 |
| mensagens à tela (postMessage) | 0.01 | 0.00 | 11.3 |
| volta do laço: resto | 0.27 | 0.08 | 26.4 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.32 |
| volta do laço: aviso ao ajudante da geologia | 0.00 | 0.02 | 12.1 |
| volta do laço: repintura dos desastres | 0.02 | 0.04 | 24.5 |
| volta do laço: aviso do relógio | 0.00 | 0.02 | 3.82 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 0.40 (616×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 1 | 301 / 301 | 86.3 / 86.3 | 80.2 / 80.2 |

## de perto na aldeia, 5× (5 anos/s), placas 100%

120 s medidos; passo 2249 → 9316 (ano 187 → 776); 7067 passos (0 fora da memória); **recomposições aplicadas no passo: 8**; climas do motor aplicados: 0; 799 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 4.53 ms, p95 14.8, pior 225; passos > 16 ms: 333 (parte que mais pesou: people 255, disasters 41, disasterApply 24, ecology 13).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| pessoas, aldeias e guerra de hoje: ano | 589 | 2.19 | 4.24 | 26.3 | 96.5 | 197 | 48.4 |
| ecologia | 7067 | 1.48 | 5.70 | 1.48 | 5.70 | 66.0 | 32.6 |
| desastres: efeitos no relevo, gelo e marcas | 1180 | 0.18 | 0.08 | 1.07 | 6.44 | 48.5 | 4.0 |
| desastres: passo e gatilhos | 5604 | 0.41 | 1.84 | 0.51 | 2.84 | 37.0 | 9.0 |
| pessoas: aviso à tela | 589 | 0.09 | 0.24 | 1.03 | 4.82 | 19.0 | 1.9 |
| passo: resto (não atribuído) | 3171 | 0.09 | 0.26 | 0.20 | 0.90 | 15.0 | 2.0 |
| mensagens à tela (postMessage) | 589 | 0.08 | 0.14 | 0.92 | 5.32 | 14.1 | 1.7 |
| Crônica | 539 | 0.01 | 0.04 | 0.15 | 0.36 | 9.48 | 0.3 |
| ecologia: aviso à tela | 571 | 0.01 | 0.02 | 0.10 | 0.18 | 6.00 | 0.2 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 9131: 225 = people 197 + ecology 9.44 + post 6.20 + peoplePost 6.02
- passo 8831: 215 = people 197 + rest 9.12 + peoplePost 5.02 + ecology 1.78
- passo 7055: 195 = people 149 + ecology 17.6 + peoplePost 14.6 + rest 12.7
- passo 7343: 185 = people 123 + ecology 32.1 + peoplePost 8.70 + post 8.44
- passo 7691: 184 = people 163 + ecology 9.28 + post 6.62 + rest 4.32

**Fora do passo** (por volta do laço do relógio, 4523 voltas): volta inteira média 9.92 ms, p95 51.8, pior 395; só o que não é passo: pior 92.2; passos por volta: média 1.56, pior 17.0. Relógio esperando cada recomposição aplicada (tempo real): 8 vezes, média 211 ms, pior 454.

| Parte | média | p95 | pior |
|---|---|---|---|
| recomposição/clima do motor: cópia dos campos | 0.01 | 0.00 | 25.4 |
| recomposição: chão, vulcões e povos andam com a placa | 0.02 | 0.00 | 12.9 |
| recomposição/clima do motor: pinceladas refeitas | 0.01 | 0.00 | 16.3 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 0.00 | 0.00 | 1.12 |
| recomposição: remendos das 6 faces | 0.01 | 0.00 | 14.8 |
| recomposição/clima do motor: cores (pinceladas, clima, marcas e tensão) | 0.00 | 0.00 | 9.46 |
| mensagens à tela (postMessage) | 0.19 | 0.22 | 11.0 |
| volta do laço: resto | 1.82 | 9.86 | 25.5 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.14 |
| volta do laço: aviso ao ajudante da geologia | 0.10 | 0.08 | 9.42 |
| volta do laço: repintura dos desastres | 0.65 | 3.34 | 69.2 |
| volta do laço: aviso do relógio | 0.03 | 0.08 | 35.5 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 407 (379×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 9 | 713 / 1527 | 163 / 322 | 155 / 274 |

