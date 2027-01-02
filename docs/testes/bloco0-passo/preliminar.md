# Passo do relógio por parte — PRELIMINAR, MÁQUINA OCUPADA: não vale como oficial

Medido em 2027-01-02T01:39:51.311Z, http://localhost:5299/?seed=terra (durações curtas).

## longe, Máx (interno), placas 100%

12 s medidos; passo 2306 → 3888 (ano 192 → 324); 1692 passos (0 fora da memória); **recomposições aplicadas no passo: 2**; climas do motor aplicados: 0; 148 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 3.03 ms, p95 10.5, pior 206; passos > 16 ms: 29 (parte que mais pesou: people 9, disasterApply 8, ecology 6, post 2, recompRemap 2, rest 1, disasters 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição: chão, vulcões e povos andam com a placa | 2 | 0.09 | 0.00 | 72.8 | 101 | 101 | 2.8 |
| desastres: efeitos no relevo, gelo e marcas | 257 | 0.26 | 0.02 | 1.69 | 10.6 | 85.2 | 8.5 |
| recomposição/clima do motor: pinceladas refeitas | 2 | 0.06 | 0.00 | 52.4 | 66.7 | 66.7 | 2.0 |
| pessoas, aldeias e guerra de hoje: ano | 141 | 0.30 | 1.36 | 3.64 | 10.0 | 21.6 | 10.0 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 2 | 0.02 | 0.00 | 17.6 | 20.4 | 20.4 | 0.7 |
| ecologia | 1692 | 1.91 | 6.50 | 1.91 | 6.50 | 19.9 | 63.2 |
| mensagens à tela (postMessage) | 206 | 0.11 | 0.18 | 0.91 | 3.48 | 14.0 | 3.7 |
| desastres: passo e gatilhos | 1352 | 0.19 | 0.82 | 0.23 | 1.28 | 11.7 | 6.1 |
| Crônica | 125 | 0.01 | 0.02 | 0.16 | 0.24 | 9.70 | 0.4 |
| passo: resto (não atribuído) | 954 | 0.04 | 0.08 | 0.08 | 0.14 | 8.94 | 1.4 |
| recomposição/clima do motor: cópia dos campos | 2 | 0.01 | 0.00 | 5.37 | 5.74 | 5.74 | 0.2 |
| pessoas: aviso à tela | 141 | 0.02 | 0.08 | 0.18 | 0.52 | 4.14 | 0.5 |
| recomposição aplicada: resto | 2 | 0.00 | 0.00 | 3.54 | 3.94 | 3.94 | 0.1 |
| ecologia: aviso à tela | 141 | 0.01 | 0.04 | 0.10 | 0.16 | 3.08 | 0.3 |
| recomposição: remendos das 6 faces | 2 | 0.00 | 0.00 | 1.64 | 2.12 | 2.12 | 0.1 |
| recomposição/clima do motor: clima e cores refeitos por cima | 2 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 3765: 206 = recompRemap 101 + recompBrushes 66.7 + recompOverlay 20.4 + recompCopy 5.74
- passo 2950: 119 = recompRemap 44.6 + recompBrushes 38.1 + recompOverlay 14.9 + disasterApply 5.66
- passo 2760: 94.7 = disasterApply 85.2 + ecology 5.94 + post 3.14 + disasters 0.40
- passo 3360: 49.2 = disasterApply 40.9 + ecology 7.00 + disasters 1.20 + post 0.06
- passo 3347: 42.3 = ecology 14.6 + people 14.1 + chronicle 9.70 + lifePost 1.82

**Fora do passo** (por volta do laço do relógio, 394 voltas): volta inteira média 15.1 ms, p95 25.6, pior 237; só o que não é passo: pior 29.7; passos por volta: média 4.29, pior 11.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.50 | 3.20 | 7.74 |
| volta do laço: resto | 0.17 | 0.18 | 7.14 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.63 | 3.62 | 7.12 |
| volta do laço: repintura dos desastres | 0.77 | 3.78 | 28.6 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 0.52 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 2 | 1046 / 1154 | 226 / 260 | 196 / 210 |

## longe, 20× (20 anos/s), placas 100%

12 s medidos; passo 2315 → 5145 (ano 193 → 429); 2830 passos (0 fora da memória); **recomposições aplicadas no passo: 3**; climas do motor aplicados: 0; 373 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 3.18 ms, p95 11.0, pior 178; passos > 16 ms: 66 (parte que mais pesou: people 40, disasterApply 13, ecology 4, post 3, recompRemap 2, recompBrushes 1, disasters 1, lifePost 1, peoplePost 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição: chão, vulcões e povos andam com a placa | 3 | 0.09 | 0.00 | 83.4 | 118 | 118 | 2.8 |
| pessoas, aldeias e guerra de hoje: ano | 235 | 0.53 | 2.62 | 6.36 | 18.3 | 94.0 | 16.6 |
| recomposição/clima do motor: pinceladas refeitas | 3 | 0.06 | 0.00 | 57.4 | 70.0 | 70.0 | 1.9 |
| desastres: efeitos no relevo, gelo e marcas | 436 | 0.17 | 0.04 | 1.11 | 8.38 | 44.1 | 5.4 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 3 | 0.02 | 0.00 | 17.5 | 24.1 | 24.1 | 0.6 |
| ecologia | 2830 | 1.90 | 6.14 | 1.90 | 6.14 | 22.6 | 59.7 |
| desastres: passo e gatilhos | 2319 | 0.22 | 1.16 | 0.26 | 1.42 | 11.9 | 6.8 |
| passo: resto (não atribuído) | 1662 | 0.06 | 0.14 | 0.11 | 0.26 | 11.7 | 2.0 |
| mensagens à tela (postMessage) | 326 | 0.08 | 0.18 | 0.67 | 3.38 | 10.7 | 2.4 |
| ecologia: aviso à tela | 235 | 0.02 | 0.04 | 0.18 | 0.22 | 7.76 | 0.5 |
| pessoas: aviso à tela | 235 | 0.03 | 0.12 | 0.34 | 1.18 | 6.16 | 0.9 |
| recomposição aplicada: resto | 3 | 0.00 | 0.00 | 2.67 | 3.88 | 3.88 | 0.1 |
| recomposição/clima do motor: cópia dos campos | 3 | 0.00 | 0.00 | 3.29 | 3.88 | 3.88 | 0.1 |
| recomposição: remendos das 6 faces | 3 | 0.00 | 0.00 | 2.04 | 3.54 | 3.54 | 0.1 |
| Crônica | 219 | 0.01 | 0.02 | 0.09 | 0.22 | 3.10 | 0.2 |
| recomposição/clima do motor: clima e cores refeitos por cima | 3 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 4580: 178 = recompRemap 118 + recompBrushes 34.5 + recompOverlay 14.1 + recompCopy 3.26
- passo 3765: 171 = recompRemap 76.5 + recompBrushes 70.0 + recompOverlay 14.2 + recompCopy 3.88
- passo 2950: 159 = recompBrushes 67.6 + recompRemap 55.2 + recompOverlay 24.1 + recomp 3.88
- passo 4811: 109 = people 94.0 + ecology 9.46 + rest 2.72 + peoplePost 1.22
- passo 5051: 53.8 = people 33.3 + ecology 11.3 + rest 6.74 + post 1.84

**Fora do passo** (por volta do laço do relógio, 147 voltas): volta inteira média 65.8 ms, p95 213, pior 347; só o que não é passo: pior 51.4; passos por volta: média 19.3, pior 60.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.84 | 3.78 | 5.26 |
| volta do laço: resto | 0.54 | 2.66 | 6.46 |
| volta do laço: controle de temperatura deslizando | 0.01 | 0.02 | 0.32 |
| volta do laço: aviso ao ajudante da geologia | 0.34 | 3.08 | 6.72 |
| volta do laço: repintura dos desastres | 2.85 | 7.98 | 49.8 |
| volta do laço: aviso do relógio | 0.05 | 0.14 | 0.48 |

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 3 | 1095 / 1391 | 215 / 262 | 241 / 265 |

## longe, 5× (5 anos/s; o mais perto de 4×), placas 100%

20 s medidos; passo 2166 → 3370 (ano 181 → 281); 1210 passos (0 fora da memória); **recomposições aplicadas no passo: 1**; climas do motor aplicados: 0; 85 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 2.68 ms, p95 9.44, pior 141; passos > 16 ms: 19 (parte que mais pesou: ecology 7, disasterApply 6, people 3, disasters 1, recompRemap 1, post 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| desastres: efeitos no relevo, gelo e marcas | 150 | 0.26 | 0.02 | 2.07 | 11.6 | 62.8 | 9.6 |
| recomposição: chão, vulcões e povos andam com a placa | 1 | 0.05 | 0.00 | 57.7 | 57.7 | 57.7 | 1.8 |
| recomposição/clima do motor: pinceladas refeitas | 1 | 0.04 | 0.00 | 50.0 | 50.0 | 50.0 | 1.5 |
| ecologia | 1210 | 1.75 | 6.44 | 1.75 | 6.44 | 26.5 | 65.1 |
| pessoas, aldeias e guerra de hoje: ano | 100 | 0.26 | 0.94 | 3.12 | 10.8 | 20.8 | 9.6 |
| mensagens à tela (postMessage) | 124 | 0.09 | 0.14 | 0.87 | 4.12 | 16.8 | 3.3 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 1 | 0.01 | 0.00 | 12.8 | 12.8 | 12.8 | 0.4 |
| desastres: passo e gatilhos | 987 | 0.14 | 0.38 | 0.17 | 0.42 | 11.3 | 5.2 |
| Crônica | 91 | 0.01 | 0.02 | 0.17 | 0.22 | 8.20 | 0.5 |
| pessoas: aviso à tela | 100 | 0.02 | 0.08 | 0.29 | 1.72 | 5.88 | 0.9 |
| passo: resto (não atribuído) | 741 | 0.04 | 0.08 | 0.07 | 0.10 | 5.20 | 1.5 |
| recomposição/clima do motor: cópia dos campos | 1 | 0.00 | 0.00 | 4.92 | 4.92 | 4.92 | 0.2 |
| recomposição aplicada: resto | 1 | 0.00 | 0.00 | 2.54 | 2.54 | 2.54 | 0.1 |
| recomposição: remendos das 6 faces | 1 | 0.00 | 0.00 | 1.64 | 1.64 | 1.64 | 0.1 |
| ecologia: aviso à tela | 100 | 0.01 | 0.04 | 0.09 | 0.24 | 1.00 | 0.3 |
| recomposição/clima do motor: clima e cores refeitos por cima | 1 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2949: 141 = recompRemap 57.7 + recompBrushes 50.0 + recompOverlay 12.8 + rest 5.20
- passo 2760: 77.9 = disasterApply 56.4 + ecology 17.0 + disasters 4.34 + post 0.14
- passo 3120: 64.0 = disasterApply 62.8 + ecology 0.78 + disasters 0.38 + post 0.06
- passo 2759: 44.8 = ecology 26.5 + people 15.1 + rest 1.08 + disasters 0.76
- passo 2520: 39.8 = disasterApply 38.8 + ecology 0.70 + disasters 0.18 + post 0.06

**Fora do passo** (por volta do laço do relógio, 879 voltas): volta inteira média 4.80 ms, p95 14.4, pior 147; só o que não é passo: pior 15.3; passos por volta: média 1.38, pior 10.0.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.14 | 0.58 | 8.38 |
| volta do laço: resto | 0.07 | 0.10 | 7.14 |
| volta do laço: controle de temperatura deslizando | 0.01 | 0.02 | 6.14 |
| volta do laço: aviso ao ajudante da geologia | 0.66 | 3.24 | 15.2 |
| volta do laço: repintura dos desastres | 0.21 | 0.54 | 11.6 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 2.38 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 61.6 (56×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 2 | 916 / 958 | 316 / 423 | 247 / 288 |

## longe, 1× (1 ano/s), placas 100%

20 s medidos; passo 2099 → 2341 (ano 175 → 195); 242 passos (0 fora da memória); **recomposições aplicadas no passo: 1**; climas do motor aplicados: 0; 43 povoados; placas 100%; ritmo 1.00; ajudante da geologia sim.

**Passo inteiro:** média 3.76 ms, p95 10.4, pior 186; passos > 16 ms: 9 (parte que mais pesou: ecology 3, people 3, disasterApply 2, recompBrushes 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição/clima do motor: pinceladas refeitas | 1 | 0.35 | 0.00 | 85.6 | 85.6 | 85.6 | 9.4 |
| recomposição: chão, vulcões e povos andam com a placa | 1 | 0.29 | 0.00 | 71.4 | 71.4 | 71.4 | 7.8 |
| ecologia | 242 | 2.00 | 6.02 | 2.00 | 6.02 | 36.7 | 53.1 |
| desastres: efeitos no relevo, gelo e marcas | 56 | 0.27 | 0.04 | 1.17 | 1.34 | 35.6 | 7.2 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 1 | 0.05 | 0.00 | 11.8 | 11.8 | 11.8 | 1.3 |
| pessoas, aldeias e guerra de hoje: ano | 20 | 0.27 | 0.86 | 3.28 | 9.52 | 11.4 | 7.2 |
| desastres: passo e gatilhos | 219 | 0.25 | 0.68 | 0.28 | 0.80 | 5.98 | 6.7 |
| passo: resto (não atribuído) | 203 | 0.06 | 0.06 | 0.07 | 0.10 | 5.20 | 1.5 |
| mensagens à tela (postMessage) | 25 | 0.10 | 0.18 | 0.92 | 4.94 | 5.10 | 2.5 |
| recomposição/clima do motor: cópia dos campos | 1 | 0.02 | 0.00 | 4.80 | 4.80 | 4.80 | 0.5 |
| ecologia: aviso à tela | 20 | 0.05 | 0.08 | 0.56 | 3.62 | 4.62 | 1.2 |
| pessoas: aviso à tela | 20 | 0.03 | 0.10 | 0.38 | 1.76 | 2.92 | 0.8 |
| recomposição aplicada: resto | 1 | 0.01 | 0.00 | 2.08 | 2.08 | 2.08 | 0.2 |
| Crônica | 19 | 0.01 | 0.02 | 0.14 | 1.34 | 1.34 | 0.3 |
| recomposição: remendos das 6 faces | 1 | 0.00 | 0.00 | 1.20 | 1.20 | 1.20 | 0.1 |
| recomposição/clima do motor: clima e cores refeitos por cima | 1 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2134: 186 = recompBrushes 85.6 + recompRemap 71.4 + recompOverlay 11.8 + ecology 8.72
- passo 2280: 37.4 = disasterApply 35.6 + ecology 0.76 + disasters 0.52 + post 0.40
- passo 2222: 37.2 = ecology 36.7 + disasters 0.26 + rest 0.24
- passo 2160: 28.6 = disasterApply 26.1 + ecology 2.18 + disasters 0.28 + post 0.04
- passo 2284: 25.4 = ecology 25.3 + rest 0.04 + disasters 0.02

**Fora do passo** (por volta do laço do relógio, 1098 voltas): volta inteira média 1.21 ms, p95 5.52, pior 195; só o que não é passo: pior 14.2; passos por volta: média 0.22, pior 2.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.05 | 0.16 | 4.32 |
| volta do laço: resto | 0.03 | 0.06 | 1.86 |
| volta do laço: controle de temperatura deslizando | 0.01 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.15 | 0.52 | 7.66 |
| volta do laço: repintura dos desastres | 0.12 | 0.18 | 13.9 |
| volta do laço: aviso do relógio | 0.02 | 0.08 | 3.92 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 40.7 (31×).

Nenhum resultado do ajudante da geologia chegou nesta situação.

## de perto na aldeia, 1× (1 mês/s), placas 100%

150 s medidos; passo 2107 → 2257 (ano 176 → 188); 150 passos (0 fora da memória); **recomposições aplicadas no passo: 1**; climas do motor aplicados: 0; 41 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 3.68 ms, p95 9.66, pior 66.9; passos > 16 ms: 5 (parte que mais pesou: ecology 3, people 1, recompBrushes 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição/clima do motor: pinceladas refeitas | 1 | 0.21 | 0.00 | 31.3 | 31.3 | 31.3 | 5.7 |
| ecologia | 150 | 2.49 | 6.38 | 2.49 | 6.38 | 21.5 | 67.7 |
| recomposição: chão, vulcões e povos andam com a placa | 1 | 0.12 | 0.00 | 18.6 | 18.6 | 18.6 | 3.4 |
| pessoas, aldeias e guerra de hoje: ano | 13 | 0.28 | 2.46 | 3.25 | 10.6 | 10.6 | 7.6 |
| desastres: efeitos no relevo, gelo e marcas | 34 | 0.10 | 0.18 | 0.44 | 0.30 | 10.5 | 2.7 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 1 | 0.04 | 0.00 | 6.46 | 6.46 | 6.46 | 1.2 |
| recomposição/clima do motor: cópia dos campos | 1 | 0.02 | 0.00 | 2.80 | 2.80 | 2.80 | 0.5 |
| desastres: passo e gatilhos | 146 | 0.22 | 1.20 | 0.23 | 1.20 | 2.00 | 6.0 |
| recomposição aplicada: resto | 1 | 0.01 | 0.00 | 1.82 | 1.82 | 1.82 | 0.3 |
| pessoas: aviso à tela | 13 | 0.03 | 0.22 | 0.39 | 1.48 | 1.48 | 0.9 |
| passo: resto (não atribuído) | 136 | 0.09 | 0.30 | 0.10 | 0.32 | 1.22 | 2.5 |
| recomposição: remendos das 6 faces | 1 | 0.01 | 0.00 | 1.02 | 1.02 | 1.02 | 0.2 |
| mensagens à tela (postMessage) | 15 | 0.01 | 0.10 | 0.14 | 0.56 | 0.56 | 0.4 |
| Crônica | 13 | 0.02 | 0.22 | 0.24 | 0.36 | 0.36 | 0.6 |
| ecologia: aviso à tela | 13 | 0.01 | 0.16 | 0.16 | 0.24 | 0.24 | 0.4 |
| recomposição/clima do motor: clima e cores refeitos por cima | 1 | 0.00 | 0.00 | 0.02 | 0.02 | 0.02 | 0.0 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2134: 66.9 = recompBrushes 31.3 + recompRemap 18.6 + recompOverlay 6.46 + ecology 3.92
- passo 2122: 22.1 = ecology 21.5 + rest 0.34 + disasters 0.24
- passo 2111: 19.4 = people 10.6 + ecology 5.38 + peoplePost 1.48 + rest 1.22
- passo 2219: 17.9 = ecology 8.94 + people 5.94 + peoplePost 1.34 + rest 1.00
- passo 2108: 16.4 = ecology 16.3 + rest 0.06 + disasters 0.02

**Fora do passo** (por volta do laço do relógio, 9170 voltas): volta inteira média 0.11 ms, p95 0.06, pior 71.7; só o que não é passo: pior 7.24; passos por volta: média 0.02, pior 1.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.00 | 0.00 | 1.76 |
| volta do laço: resto | 0.02 | 0.04 | 0.40 |
| volta do laço: controle de temperatura deslizando | 0.01 | 0.02 | 1.00 |
| volta do laço: aviso ao ajudante da geologia | 0.00 | 0.02 | 0.82 |
| volta do laço: repintura dos desastres | 0.02 | 0.02 | 6.02 |
| volta do laço: aviso do relógio | 0.00 | 0.02 | 0.38 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 20.3 (149×).

Nenhum resultado do ajudante da geologia chegou nesta situação.

## de perto na aldeia, 5× (5 anos/s), placas 100%

20 s medidos; passo 2181 → 3382 (ano 182 → 282); 1201 passos (0 fora da memória); **recomposições aplicadas no passo: 1**; climas do motor aplicados: 0; 83 povoados; placas 100%; ritmo 0.08; ajudante da geologia sim.

**Passo inteiro:** média 1.22 ms, p95 3.24, pior 56.5; passos > 16 ms: 2 (parte que mais pesou: recompRemap 1, disasterApply 1).

"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.

| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |
|---|---|---|---|---|---|---|---|
| recomposição: chão, vulcões e povos andam com a placa | 1 | 0.02 | 0.00 | 22.2 | 22.2 | 22.2 | 1.5 |
| recomposição/clima do motor: pinceladas refeitas | 1 | 0.02 | 0.00 | 20.2 | 20.2 | 20.2 | 1.4 |
| desastres: efeitos no relevo, gelo e marcas | 146 | 0.08 | 0.02 | 0.64 | 5.52 | 16.5 | 6.4 |
| recomposição/clima do motor: vegetação, rocha e tensão por cima | 1 | 0.01 | 0.00 | 7.72 | 7.72 | 7.72 | 0.5 |
| ecologia | 1201 | 0.90 | 1.88 | 0.90 | 1.88 | 6.54 | 73.3 |
| pessoas, aldeias e guerra de hoje: ano | 100 | 0.08 | 0.64 | 0.95 | 2.16 | 5.22 | 6.5 |
| desastres: passo e gatilhos | 884 | 0.08 | 0.36 | 0.10 | 0.44 | 4.96 | 6.2 |
| mensagens à tela (postMessage) | 123 | 0.02 | 0.10 | 0.16 | 0.32 | 4.56 | 1.3 |
| pessoas: aviso à tela | 100 | 0.01 | 0.04 | 0.11 | 0.26 | 2.68 | 0.8 |
| recomposição/clima do motor: cópia dos campos | 1 | 0.00 | 0.00 | 2.40 | 2.40 | 2.40 | 0.2 |
| recomposição aplicada: resto | 1 | 0.00 | 0.00 | 1.56 | 1.56 | 1.56 | 0.1 |
| passo: resto (não atribuído) | 568 | 0.02 | 0.06 | 0.03 | 0.08 | 0.98 | 1.3 |
| recomposição: remendos das 6 faces | 1 | 0.00 | 0.00 | 0.68 | 0.68 | 0.68 | 0.0 |
| ecologia: aviso à tela | 98 | 0.00 | 0.02 | 0.04 | 0.10 | 0.34 | 0.2 |
| Crônica | 82 | 0.00 | 0.02 | 0.05 | 0.16 | 0.30 | 0.3 |

**Piores passos** (ms; as partes que mais pesaram):

- passo 2946: 56.5 = recompRemap 22.2 + recompBrushes 20.2 + recompOverlay 7.72 + recompCopy 2.40
- passo 3120: 18.0 = disasterApply 16.5 + ecology 0.78 + disasters 0.68 + post 0.04
- passo 2952: 14.9 = disasterApply 11.3 + disasters 1.96 + ecology 1.54 + post 0.06
- passo 3323: 14.0 = ecology 6.54 + people 5.22 + rest 0.98 + peoplePost 0.38
- passo 2760: 12.2 = disasterApply 10.3 + ecology 1.42 + disasters 0.38 + post 0.04

**Fora do passo** (por volta do laço do relógio, 1109 voltas): volta inteira média 1.57 ms, p95 4.18, pior 62.2; só o que não é passo: pior 5.68; passos por volta: média 1.08, pior 5.00.

| Parte | média | p95 | pior |
|---|---|---|---|
| mensagens à tela (postMessage) | 0.04 | 0.10 | 0.98 |
| volta do laço: resto | 0.03 | 0.06 | 2.24 |
| volta do laço: controle de temperatura deslizando | 0.00 | 0.02 | 0.12 |
| volta do laço: aviso ao ajudante da geologia | 0.05 | 0.06 | 3.32 |
| volta do laço: repintura dos desastres | 0.12 | 0.36 | 5.46 |
| volta do laço: aviso do relógio | 0.01 | 0.06 | 0.56 |

Mensagens tratadas fora do laço (pior, ms): maqueteSnapshot 21.6 (65×).

No ajudante da geologia (não trava o passo; só se o relógio esperar):

| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |
|---|---|---|---|---|
| recomposição | 2 | 405 / 450 | 115 / 131 | 111 / 131 |

