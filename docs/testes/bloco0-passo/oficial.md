# Passo do relógio por parte — oficial (máquina livre)

Medido em 2027-01-02T02:58:38.596Z, http://localhost:5299/?seed=terra.

## longe, Máx (interno), placas 100%

60 s medidos; passo 3012 → 16763 (ano 251 → 1397); 13751 passos (0 fora da memória); **recomposições aplicadas no passo: 16**; climas do motor aplicados: 1; 959 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.21 ms, p95 14.8, pior 232; passos > 16 ms: 612 (parte que mais pesou: people 585, recompRemap 16, disasterApply 4, impacts 4, disasters 2, recompBrushes 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição: chão, vulcões e povos andam com a placa | 16 | 0.09 | 0.00 | 77.2 | 149 | 149 | 4.1 |
| clima no relógio: inverno de impacto e aquecimento (prévia) | 4 | 0.02 | 0.00 | 70.7 | 140 | 140 | 0.9 |
| pessoas, aldeias e guerra de hoje: ano | 1146 | 1.18 | 11.6 | 14.2 | 34.7 | 106 | 53.3 |
| recomposição/clima do motor: pinceladas refeitas | 17 | 0.03 | 0.00 | 21.7 | 33.0 | 33.0 | 1.2 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 17 | 0.02 | 0.00 | 16.9 | 22.6 | 22.6 | 0.9 |
| desastres: efeitos no relevo, gelo e marcas | 1644 | 0.06 | 0.06 | 0.54 | 3.82 | 12.9 | 2.9 |
| desastres: passo e gatilhos | 5424 | 0.21 | 2.16 | 0.53 | 3.06 | 8.72 | 9.4 |
| ecologia | 13751 | 0.47 | 1.04 | 0.47 | 1.04 | 7.30 | 21.4 |
| clima do motor aplicado: resto (cores que mudaram) | 1 | 0.00 | 0.00 | 4.88 | 4.88 | 4.88 | 0.0 |
| recomposição/clima do motor: cópia dos campos | 17 | 0.00 | 0.00 | 2.13 | 2.64 | 2.64 | 0.1 |
| pessoas: aviso à tela | 1146 | 0.05 | 0.50 | 0.57 | 1.10 | 2.34 | 2.2 |
| passo: resto (não atribuído) | 2806 | 0.05 | 0.54 | 0.25 | 0.94 | 2.04 | 2.3 |
| recomposição aplicada: resto | 16 | 0.00 | 0.00 | 1.42 | 1.84 | 1.84 | 0.1 |
| recomposição: remendos das 6 faces | 16 | 0.00 | 0.00 | 0.77 | 1.58 | 1.58 | 0.0 |
| Crônica | 1095 | 0.01 | 0.04 | 0.07 | 0.18 | 0.72 | 0.2 |
| mensagens à tela (postMessage) | 1511 | 0.02 | 0.20 | 0.16 | 0.28 | 0.72 | 0.8 |
| ecologia: aviso à tela | 1096 | 0.00 | 0.02 | 0.03 | 0.06 | 0.32 | 0.1 |
| recomposição/clima do motor: clima e cores refeitos por cima | 9 | 0.00 | 0.00 | 0.02 | 0.04 | 0.04 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 12755: 232 = recompRemap 89.4 + people 87.0 + recompBrushes 20.6 + recompOverlay 20.6
- passo 16031: 202 = recompRemap 99.9 + people 38.1 + recompBrushes 29.5 + recompOverlay 19.1
- passo 9479: 199 = recompRemap 115 + recompBrushes 31.8 + people 20.1 + recompOverlay 17.9
- passo 8660: 195 = recompRemap 149 + recompOverlay 20.4 + recompBrushes 15.2 + disasters 3.44
- passo 12215: 160 = impacts 140 + people 16.6 + peoplePost 0.82 + rest 0.80

**Fora do passo** (por volta do laço do relógio, 1542 voltas): volta inteira média 22.7 ms, p95 46.1, pior 262; só o que não é passo: pior 27.4; passos por volta: média 8.92, pior 20.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.08 | 0.14 | 3.24 |
| volta do laço: resto | 0.05 | 0.10 | 0.44 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.14 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 1.08 |
| volta do laço: repintura dos desastres | 2.73 | 5.04 | 27.0 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.28 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 17 | 351 / 448 | 88.9 / 102 | 92.1 / 108 |
| clima | 1 | 0.00 / 0.00 | 88.8 / 88.8 | 42.0 / 42.0 |

## longe, 20× (20 anos/s), placas 100%

60 s medidos; passo 2694 → 17083 (ano 225 → 1424); 14394 passos (0 fora da memória); **recomposições aplicadas no passo: 18**; climas do motor aplicados: 1; 929 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.18 ms, p95 14.1, pior 175; passos > 16 ms: 627 (parte que mais pesou: people 603, recompRemap 18, impacts 4, recompBrushes 1, disasterApply 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| clima no relógio: inverno de impacto e aquecimento (prévia) | 4 | 0.02 | 0.00 | 68.0 | 139 | 139 | 0.9 |
| recomposição: chão, vulcões e povos andam com a placa | 18 | 0.08 | 0.00 | 67.7 | 105 | 105 | 3.9 |
| pessoas, aldeias e guerra de hoje: ano | 1199 | 1.14 | 11.0 | 13.7 | 32.9 | 87.8 | 52.4 |
| recomposição/clima do motor: pinceladas refeitas | 19 | 0.03 | 0.00 | 21.8 | 31.1 | 31.1 | 1.3 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 19 | 0.02 | 0.00 | 15.7 | 21.7 | 21.7 | 1.0 |
| desastres: efeitos no relevo, gelo e marcas | 1730 | 0.07 | 0.12 | 0.58 | 3.70 | 12.1 | 3.2 |
| desastres: passo e gatilhos | 6077 | 0.19 | 1.86 | 0.44 | 2.56 | 8.68 | 8.6 |
| ecologia | 14394 | 0.50 | 1.10 | 0.50 | 1.10 | 4.96 | 22.8 |
| clima do motor aplicado: resto (cores que mudaram) | 1 | 0.00 | 0.00 | 4.32 | 4.32 | 4.32 | 0.0 |
| recomposição/clima do motor: cópia dos campos | 19 | 0.00 | 0.00 | 2.07 | 2.58 | 2.58 | 0.1 |
| recomposição: remendos das 6 faces | 18 | 0.00 | 0.00 | 0.81 | 2.08 | 2.08 | 0.0 |
| pessoas: aviso à tela | 1199 | 0.05 | 0.48 | 0.55 | 1.04 | 1.98 | 2.1 |
| recomposição aplicada: resto | 18 | 0.00 | 0.00 | 1.54 | 1.84 | 1.84 | 0.1 |
| passo: resto (não atribuído) | 3433 | 0.05 | 0.52 | 0.22 | 0.90 | 1.76 | 2.4 |
| mensagens à tela (postMessage) | 1631 | 0.02 | 0.18 | 0.15 | 0.28 | 0.94 | 0.8 |
| Crônica | 1147 | 0.01 | 0.04 | 0.06 | 0.16 | 0.64 | 0.2 |
| ecologia: aviso à tela | 1158 | 0.00 | 0.02 | 0.03 | 0.04 | 0.32 | 0.1 |
| recomposição/clima do motor: clima e cores refeitos por cima | 9 | 0.00 | 0.00 | 0.02 | 0.04 | 0.04 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 11891: 175 = impacts 139 + people 32.3 + peoplePost 1.10 + ecology 1.02
- passo 12753: 157 = recompRemap 105 + recompOverlay 21.7 + recompBrushes 18.9 + disasters 4.00
- passo 13572: 147 = recompRemap 89.7 + recompOverlay 19.3 + recompBrushes 18.5 + disasters 7.74
- passo 14391: 145 = recompRemap 90.2 + recompBrushes 22.6 + recompOverlay 19.5 + disasters 3.70
- passo 10296: 141 = recompRemap 78.3 + recompBrushes 26.5 + recompOverlay 16.8 + disasters 8.68

**Fora do passo** (por volta do laço do relógio, 1551 voltas): volta inteira média 22.5 ms, p95 78.9, pior 267; só o que não é passo: pior 30.1; passos por volta: média 9.28, pior 60.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.06 | 0.12 | 0.22 |
| volta do laço: resto | 0.05 | 0.12 | 0.54 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 0.14 |
| volta do laço: repintura dos desastres | 2.09 | 6.04 | 29.6 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.32 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 17 | 330 / 397 | 85.0 / 109 | 85.2 / 106 |
| clima | 1 | 0.00 / 0.00 | 78.8 / 78.8 | 44.1 / 44.1 |

## longe, 5× (5 anos/s; o mais perto de 4×), placas 100%

90 s medidos; passo 2337 → 7738 (ano 195 → 645); 5401 passos (0 fora da memória); **recomposições aplicadas no passo: 6**; climas do motor aplicados: 0; 715 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.65 ms, p95 6.50, pior 129; passos > 16 ms: 42 (parte que mais pesou: people 36, recompRemap 5, recompBrushes 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição: chão, vulcões e povos andam com a placa | 6 | 0.04 | 0.00 | 39.4 | 64.1 | 64.1 | 2.7 |
| recomposição/clima do motor: pinceladas refeitas | 6 | 0.03 | 0.00 | 25.4 | 38.4 | 38.4 | 1.7 |
| pessoas, aldeias e guerra de hoje: ano | 450 | 0.47 | 2.94 | 5.66 | 18.8 | 35.9 | 28.6 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 6 | 0.01 | 0.00 | 11.0 | 16.3 | 16.3 | 0.7 |
| desastres: efeitos no relevo, gelo e marcas | 840 | 0.09 | 0.04 | 0.57 | 4.26 | 12.3 | 5.4 |
| desastres: passo e gatilhos | 4264 | 0.16 | 1.18 | 0.20 | 1.44 | 6.40 | 9.5 |
| ecologia | 5401 | 0.77 | 1.50 | 0.77 | 1.50 | 6.26 | 46.6 |
| recomposição/clima do motor: cópia dos campos | 6 | 0.00 | 0.00 | 2.01 | 2.10 | 2.10 | 0.1 |
| recomposição aplicada: resto | 6 | 0.00 | 0.00 | 1.41 | 1.56 | 1.56 | 0.1 |
| passo: resto (não atribuído) | 2196 | 0.03 | 0.18 | 0.08 | 0.44 | 1.24 | 1.9 |
| pessoas: aviso à tela | 449 | 0.02 | 0.16 | 0.26 | 0.68 | 1.14 | 1.3 |
| recomposição: remendos das 6 faces | 6 | 0.00 | 0.00 | 0.77 | 1.06 | 1.06 | 0.1 |
| Crônica | 402 | 0.01 | 0.02 | 0.07 | 0.28 | 0.60 | 0.3 |
| ecologia: aviso à tela | 409 | 0.00 | 0.02 | 0.03 | 0.12 | 0.32 | 0.2 |
| mensagens à tela (postMessage) | 658 | 0.01 | 0.12 | 0.10 | 0.20 | 0.30 | 0.8 |
| recomposição/clima do motor: clima e cores refeitos por cima | 2 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 7020: 129 = recompRemap 64.1 + recompBrushes 30.5 + recompOverlay 16.3 + disasterApply 6.64
- passo 5390: 102 = recompRemap 41.9 + recompBrushes 38.4 + recompOverlay 13.0 + disasters 2.14
- passo 6205: 96.8 = recompRemap 51.5 + recompBrushes 19.7 + recompOverlay 14.9 + disasters 2.90
- passo 4575: 64.9 = recompRemap 30.4 + recompBrushes 18.6 + recompOverlay 8.36 + recompCopy 1.96
- passo 2945: 62.3 = recompRemap 27.7 + recompBrushes 20.2 + recompOverlay 6.48 + ecology 2.20

**Fora do passo** (por volta do laço do relógio, 4878 voltas): volta inteira média 2.13 ms, p95 8.48, pior 155; só o que não é passo: pior 24.0; passos por volta: média 1.11, pior 10.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.02 | 0.08 | 0.76 |
| volta do laço: resto | 0.03 | 0.06 | 0.94 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.14 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 1.20 |
| volta do laço: repintura dos desastres | 0.22 | 1.24 | 23.7 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.50 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 12.6 (292×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 7 | 322 / 386 | 86.0 / 91.4 | 88.0 / 98.7 |

## longe, 1× (1 ano/s), placas 100%

180 s medidos; passo 2184 → 4346 (ano 182 → 362); 2162 passos (0 fora da memória); **recomposições aplicadas no passo: 2**; climas do motor aplicados: 0; 178 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 1.36 ms, p95 4.38, pior 69.3; passos > 16 ms: 3 (parte que mais pesou: recompBrushes 2, disasterApply 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição/clima do motor: pinceladas refeitas | 2 | 0.03 | 0.00 | 27.6 | 32.7 | 32.7 | 1.9 |
| recomposição: chão, vulcões e povos andam com a placa | 2 | 0.02 | 0.00 | 20.8 | 21.8 | 21.8 | 1.4 |
| desastres: efeitos no relevo, gelo e marcas | 449 | 0.09 | 0.06 | 0.43 | 3.44 | 11.8 | 6.6 |
| pessoas, aldeias e guerra de hoje: ano | 180 | 0.17 | 1.20 | 1.99 | 4.72 | 9.22 | 12.2 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 2 | 0.01 | 0.00 | 7.28 | 8.20 | 8.20 | 0.5 |
| ecologia | 2162 | 0.87 | 2.08 | 0.87 | 2.08 | 6.18 | 63.9 |
| desastres: passo e gatilhos | 1768 | 0.12 | 0.64 | 0.15 | 0.82 | 4.74 | 9.1 |
| recomposição/clima do motor: cópia dos campos | 2 | 0.00 | 0.00 | 1.95 | 1.96 | 1.96 | 0.1 |
| recomposição aplicada: resto | 2 | 0.00 | 0.00 | 1.30 | 1.36 | 1.36 | 0.1 |
| passo: resto (não atribuído) | 1334 | 0.03 | 0.08 | 0.04 | 0.16 | 0.82 | 1.9 |
| recomposição: remendos das 6 faces | 2 | 0.00 | 0.00 | 0.68 | 0.70 | 0.70 | 0.0 |
| pessoas: aviso à tela | 180 | 0.01 | 0.08 | 0.13 | 0.30 | 0.50 | 0.8 |
| ecologia: aviso à tela | 166 | 0.00 | 0.02 | 0.06 | 0.22 | 0.30 | 0.4 |
| Crônica | 163 | 0.01 | 0.02 | 0.08 | 0.22 | 0.30 | 0.5 |
| mensagens à tela (postMessage) | 259 | 0.01 | 0.08 | 0.07 | 0.12 | 0.22 | 0.7 |
| recomposição/clima do motor: clima e cores refeitos por cima | 1 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 3760: 69.3 = recompBrushes 32.7 + recompRemap 21.8 + recompOverlay 8.20 + recompCopy 1.96
- passo 2945: 54.5 = recompBrushes 22.4 + recompRemap 19.9 + recompOverlay 6.36 + recompCopy 1.94
- passo 3456: 19.3 = disasterApply 11.8 + disasters 4.70 + ecology 2.68 + rest 0.08
- passo 3815: 15.1 = people 9.22 + ecology 4.50 + rest 0.44 + peoplePost 0.40
- passo 2880: 14.5 = disasterApply 11.2 + ecology 2.76 + disasters 0.44 + post 0.10

**Fora do passo** (por volta do laço do relógio, 10823 voltas): volta inteira média 0.36 ms, p95 1.36, pior 75.4; só o que não é passo: pior 6.12; passos por volta: média 0.20, pior 1.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.01 | 0.06 | 0.96 |
| volta do laço: resto | 0.02 | 0.04 | 0.44 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.01 | 0.04 | 1.40 |
| volta do laço: repintura dos desastres | 0.04 | 0.08 | 5.88 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.48 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 17.2 (385×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 3 | 304 / 321 | 82.0 / 84.9 | 81.1 / 83.2 |

## de perto na aldeia, 1× (1 mês/s), placas 100%

600 s medidos; passo 2162 → 2762 (ano 180 → 230); 600 passos (0 fora da memória); **recomposições aplicadas no passo: 0 (não observada)**; climas do motor aplicados: 0; 57 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 2.40 ms, p95 6.20, pior 21.1; passos > 16 ms: 1 (parte que mais pesou: disasterApply 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| desastres: efeitos no relevo, gelo e marcas | 173 | 0.10 | 0.18 | 0.34 | 0.26 | 15.5 | 4.1 |
| ecologia | 600 | 1.77 | 4.22 | 1.77 | 4.22 | 6.64 | 73.5 |
| pessoas, aldeias e guerra de hoje: ano | 50 | 0.18 | 1.96 | 2.20 | 3.22 | 5.12 | 7.6 |
| desastres: passo e gatilhos | 579 | 0.23 | 1.16 | 0.24 | 1.18 | 2.88 | 9.8 |
| passo: resto (não atribuído) | 515 | 0.07 | 0.24 | 0.08 | 0.24 | 0.52 | 3.0 |
| pessoas: aviso à tela | 50 | 0.02 | 0.16 | 0.18 | 0.34 | 0.44 | 0.6 |
| Crônica | 50 | 0.01 | 0.14 | 0.17 | 0.24 | 0.44 | 0.6 |
| ecologia: aviso à tela | 50 | 0.01 | 0.12 | 0.13 | 0.22 | 0.26 | 0.5 |
| mensagens à tela (postMessage) | 60 | 0.01 | 0.08 | 0.08 | 0.12 | 0.26 | 0.3 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2760: 21.1 = disasterApply 15.5 + ecology 4.30 + disasters 1.24 + post 0.04
- passo 2531: 12.1 = ecology 5.22 + people 5.12 + peoplePost 0.44 + chronicle 0.44
- passo 2640: 11.3 = disasterApply 8.18 + ecology 1.72 + disasters 1.30 + rest 0.06
- passo 2400: 10.6 = disasterApply 7.84 + ecology 1.74 + disasters 0.92 + post 0.04
- passo 2243: 9.70 = ecology 6.64 + people 1.86 + rest 0.38 + disasters 0.24

**Fora do passo** (por volta do laço do relógio, 36802 voltas): volta inteira média 0.08 ms, p95 0.06, pior 21.6; só o que não é passo: pior 2.42; passos por volta: média 0.02, pior 1.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.00 | 0.00 | 0.30 |
| volta do laço: resto | 0.02 | 0.04 | 0.36 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.22 |
| volta do laço: aviso ao ajudante da geologia | 0.00 | 0.02 | 0.52 |
| volta do laço: repintura dos desastres | 0.02 | 0.02 | 1.76 |
| volta do laço: aviso do relógio | 0.00 | 0.02 | 0.92 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 12.4 (648×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 1 | 251 / 251 | 76.3 / 76.3 | 75.3 / 75.3 |

## de perto na aldeia, 5× (5 anos/s), placas 100%

120 s medidos; passo 2316 → 9522 (ano 193 → 794); 7207 passos (0 fora da memória); **recomposições aplicadas no passo: 9**; climas do motor aplicados: 0; 800 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 1.77 ms, p95 7.56, pior 116; passos > 16 ms: 95 (parte que mais pesou: people 84, recompRemap 7, recompBrushes 2, disasterApply 1, post 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição: chão, vulcões e povos andam com a placa | 9 | 0.05 | 0.00 | 41.4 | 60.5 | 60.5 | 2.9 |
| pessoas, aldeias e guerra de hoje: ano | 600 | 0.60 | 3.76 | 7.16 | 21.2 | 45.1 | 33.8 |
| recomposição/clima do motor: pinceladas refeitas | 9 | 0.03 | 0.00 | 22.9 | 32.7 | 32.7 | 1.6 |
| mensagens à tela (postMessage) | 871 | 0.02 | 0.12 | 0.14 | 0.22 | 26.8 | 1.0 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 9 | 0.01 | 0.00 | 11.6 | 16.4 | 16.4 | 0.8 |
| desastres: efeitos no relevo, gelo e marcas | 1120 | 0.08 | 0.06 | 0.53 | 3.88 | 15.4 | 4.7 |
| desastres: passo e gatilhos | 5489 | 0.17 | 1.32 | 0.22 | 1.76 | 7.68 | 9.5 |
| ecologia | 7207 | 0.73 | 1.40 | 0.73 | 1.40 | 5.10 | 41.5 |
| recomposição/clima do motor: cópia dos campos | 9 | 0.00 | 0.00 | 2.12 | 2.68 | 2.68 | 0.1 |
| recomposição aplicada: resto | 9 | 0.00 | 0.00 | 1.46 | 1.64 | 1.64 | 0.1 |
| pessoas: aviso à tela | 600 | 0.03 | 0.20 | 0.31 | 0.72 | 1.54 | 1.5 |
| recomposição: remendos das 6 faces | 9 | 0.00 | 0.00 | 0.70 | 1.42 | 1.42 | 0.0 |
| passo: resto (não atribuído) | 2714 | 0.04 | 0.22 | 0.10 | 0.54 | 1.40 | 2.0 |
| Crônica | 541 | 0.01 | 0.04 | 0.07 | 0.24 | 0.68 | 0.3 |
| ecologia: aviso à tela | 521 | 0.00 | 0.02 | 0.03 | 0.08 | 0.36 | 0.1 |
| recomposição/clima do motor: clima e cores refeitos por cima | 6 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 9477: 116 = recompRemap 60.5 + recompBrushes 28.3 + recompOverlay 15.8 + disasters 3.98
- passo 7020: 107 = recompRemap 52.5 + recompBrushes 25.1 + recompOverlay 13.1 + disasterApply 5.02
- passo 8658: 102 = recompRemap 60.0 + recompOverlay 16.4 + recompBrushes 15.8 + recompCopy 2.54
- passo 7839: 102 = recompRemap 54.9 + recompBrushes 22.5 + recompOverlay 14.6 + disasters 2.84
- passo 5390: 88.3 = recompRemap 36.4 + recompBrushes 32.7 + recompOverlay 10.8 + recompCopy 2.68

**Fora do passo** (por volta do laço do relógio, 6445 voltas): volta inteira média 2.31 ms, p95 10.3, pior 139; só o que não é passo: pior 23.0; passos por volta: média 1.12, pior 9.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.02 | 0.08 | 3.48 |
| volta do laço: resto | 0.02 | 0.06 | 0.42 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.10 |
| volta do laço: aviso ao ajudante da geologia | 0.03 | 0.04 | 0.46 |
| volta do laço: repintura dos desastres | 0.25 | 1.40 | 22.8 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.48 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 19.2 (391×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 9 | 293 / 339 | 76.8 / 84.3 | 77.4 / 81.1 |

