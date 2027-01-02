# Lote 1 do artista — tarefa 1.0 (cores de tropa + versões reduzidas)

Folha em 3 páginas (passava de 90 milhões de pixels): `folha-1.png` (itens 1–10), `folha-2.png` (11–27), `folha-3.png` (28–34), numeração única. Refazer: `python3 scripts/sprites/lote1_mao.py` (não rode mais o `lote1.py`: ele regrava `tropa/` e põe a automática de volta em `reduzida/`). **Nada disto entra no jogo sem o usuário aprovar pelos números.** Itens 9–18 aprovados pelo crítico; 19–23 (rodada 3) ainda não.

## Como foi feito
- **Fonte:** só os originais aprovados (`assets/sprites/`) e as limpezas aprovadas (arco contornado, cervo, casa vista 2, Dagon vista 5). Não usei `limpezas/mao-certa/` nem a `tropa-cores.png` antiga; só a receita de cor (`limpezas/tropa-cores.txt`).
- **Cores de tropa:** só o tecido muda (túnica; no comandante também a capa). Cada tom do tecido vira o tom da rampa do povo com a mesma claridade relativa (azul-anil `#29324e`…`#6791af`; vermelho-tijolo `#370d18`…`#bd4a3a`), então o sombreado e o xadrez ficam. Conferido: alfa igual ao original nos 144 quadros; nenhuma cor além das do original e das rampas.
- Máscara do tecido: tons cinza-pardos da túnica em pedaços de 6+ px; pedaços menores ficam como estão (a maioria é bossa e aro do escudo, bochecha, haste). Olhei ampliado e consertei à mão (`TINT_FIX` em `lote1.py`): barra da túnica atrás do escudo (lanceiro e espadachim sul, também passos e ataque), atrás da lança (ataque oeste), golpeado leste, capa do comandante sul e sudeste, arqueiro norte e oeste; e tirei do tecido o aro do escudo no golpeado norte. Podem sobrar 1–3 px de tom de túnica sem pintar em algumas vistas (invisíveis a 1×).
- **Diferença da folha aprovada em 31/12:** ela também pintava o escudo e a pluma. Aqui, como pedido, **só o tecido**: o comandante azul fica com a **pluma vermelha**, e os escudos ficam iguais nos dois povos. Se o usuário quiser escudo e pluma na cor do povo, é outra rodada.
- **Reduzida:** metade da resolução, blocos 2×2 sem suavizar (cada pixel é uma cor que já estava no bloco), mesma grade em todos os quadros do ser, linha do pé fechando um bloco (o pé não anda). Borda da silhueta = 1 px de contorno, menos nas peças de 1–2 px (lança, espada, arco), que ficam com a cor da peça. Olho: pedaço escuro/íris junto do branco do olho, posto no bloco do centro dele. Grade e âncora para o programador: `indice.json` → `grade_da_reduzida`.
  **Rodada 2 (à mão):** o quadro parado foi redesenhado pixel a pixel, partindo da automática, em `scripts/sprites/mao/<ser>.txt` (uma letra por pixel; ferramenta `scripts/sprites/mao.py`: `ver`, `fonte`, `conferir`, `gerar`). Regras: silhueta e contorno preto de 1 px, olhos de 1 px escuro, arma em linha contínua de 1 px (lança, espada, corda e madeira do arco), 2–3 tons por material, nenhuma ilha solta de 1–2 px, mesma linha do pé da automática. Soldados: o tecido é desenhado uma vez e pintado nas rampas azul e vermelha. Espelho (SO de SE, NO de NE, O de L) só onde a fonte também é espelho. Passos, ataque, golpeado, morto e o passo A do cervo continuam automáticos. **Correções do crítico (9–18):** olho escuro de 1 px separado do contorno em S, SE, L e SO de todos os soldados (elmo com rosto aberto); escudo redondo 5×5 (cantos cortados, contorno, aro e bossa); espadachim: lâmina cinza contínua com contorno e guarda em NE/NO, sem pele solta sob a guarda em O; arqueiro: contorno preto por fora do arco nas 8, sem pixel claro solto na aljava (S, O, NO); comandante: mão dentro do contorno e espada com guarda em NE/NO, olhos em S/SE/L/SO, pluma com contorno nos lados e gola escura separando rosto e túnica (vale para o vermelho); camponês: olho preto em L e O; camponesa: sem pixel preto no avental (SE, SO) e barra da saia reta em SE. `indice.json` e `notas.json` desta pasta ficaram da rodada 1 (não podia gravá-los); as notas novas estão em `scripts/sprites/mao/notas.json`.
  **Rodada 3 (19–23):** casa, castelo, portão e Dagon desenhados à mão **por formas** (`scripts/sprites/mao_formas.py` + `mao_formas_vistas.py`): cada vista é uma lista de polígonos, linhas e retângulos com coordenadas lidas da base ampliada; parte da redução automática com silhueta, contorno de fora e linha do pé travados, e repinta só o miolo. Vista que não consegui fica marcada `== vista-N = automatica` no txt e usa a redução automática sem mudança.
- **Pontos** [proposta]: quadrado fixo de **2×2 px de tela** (pessoas, cervo) e **3×3** (casa, Dagon, castelo, portão), em posição inteira. Cores: povo azul `#37567e`, vermelho `#8c2928` (camponês e camponesa mostrados nas duas); cervo `#af5122`; casa `#f0da98` (palha do telhado); castelo `#a8b5b1`; portão `#505766`; Dagon `#232c44`.
- **Pisca?** Em cada zoom das faixas (1; 0,7; 1/2; 0,35; 1/4; 0,18; 1/8; 0,09; 1/16; 0,045; 1/32) contei, em 4 fases de ¼ de pixel de tela × todos os quadros, os pixels do sprite que somem no vizinho mais próximo: **0 em todos** — garantido pela regra, que sempre dá ≥ 1 px de tela por pixel do sprite. O que ainda muda nos zooms quebrados é a largura (1 ou 2 px de tela por pixel): quem confere é o usuário, olhando (1.5).
- **Salto visível (é a regra decidida, não mudei):** pessoa de ~18 px vira ponto de 2 px em s = 1; casa e castelo de ~30 px viram ponto em s = 0,5.

## Itens

| Nº | O quê | Situação |
|---|---|---|
| 1 | lanceiro azul — cores de tropa sobre o original | para o crítico e o usuário |
| 2 | lanceiro vermelho — cores de tropa sobre o original | para o crítico e o usuário |
| 3 | espadachim azul — cores de tropa sobre o original | para o crítico e o usuário |
| 4 | espadachim vermelho — cores de tropa sobre o original | para o crítico e o usuário |
| 5 | arqueiro azul — cores de tropa sobre o original | para o crítico e o usuário |
| 6 | arqueiro vermelho — cores de tropa sobre o original | para o crítico e o usuário |
| 7 | comandante azul — cores de tropa sobre o original | para o crítico e o usuário |
| 8 | comandante vermelho — cores de tropa sobre o original | para o crítico e o usuário |
| 9 | lanceiro azul — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções). Passo A/B, ataque, golpeado e morto: automáticos, não refeitos. |
| 10 | lanceiro vermelho — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções). Passo A/B, ataque, golpeado e morto: automáticos, não refeitos. |
| 11 | espadachim azul — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 12 | espadachim vermelho — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 13 | arqueiro azul — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 14 | arqueiro vermelho — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 15 | comandante azul — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 16 | comandante vermelho — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 17 | camponês — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 18 | camponesa — versão reduzida (pixel do chão) | **feito à mão** (parado, 8 direções) |
| 19 | cervo — versão reduzida (pixel do chão) | **feito à mão** nas 8 direções (O e SO = espelho de L e SE; a base de SO é quase o espelho de SE). Rodada 4 (crítico): SE refeito inteiro — cabeça com olho e focinho, pescoço limpo, chifres de 1 px, patas de trás com jarrete e sem bolo escuro; L (e O) com jarrete nas patas de trás e joelho nas da frente. S, N, NE, NO sem mudança. |
| 20 | casa — versão reduzida (pixel do chão) | **feito à mão nas 8 vistas** (por planos, `scripts/sprites/mao_formas_vistas.py`): palha em 2 tons (fileira a cada 4 px paralela ao beiral; nas vistas de frente 5 e 7, feixes desencontrados), lucarna = linha escura + capa + vão escuro com 1 px de vidro, enxaimel = reboco + esteios/viga de 1 px, parede de baixo em madeira, porta de 3 px só onde a base tem porta (vistas 1, 2, 3, 8), portas e janelas nas posições da base, chaminé (a da automática) e base de pedra em fiadas; vista 4 com as 2 janelas da base (rodada 4). |
| 21 | Dagon — versão reduzida (pixel do chão) | **feito à mão nas 8 vistas** (rodada 4, por massas): pele em 3 tons sem ruído, luz no alto à esquerda; ficam só as linhas pretas da base que separam os membros (de costas, separações desenhadas à mão); olho claro de 1–2 px; boca refeita; garras e dedos em pontas claras de 1 px. A pele fica mais lisa que a base (sem o brilho molhado): é a simplificação pedida. |
| 22 | castelo — versão reduzida (pixel do chão) | **feito à mão nas 8 vistas** (por volumes): torres em cilindro com luz à esquerda, pedra em 2 tons com junta esparsa, cones em 2 tons com borda escura, ameias nas torres e no alto das muralhas, janelas 1×2, portão de madeira onde aparece (1, 2, 3, 8). Vistas 3 e 4 refeitas do zero sobre miolo limpo (sem as linhas cruzadas). |
| 23 | portão — versão reduzida (pixel do chão) | **feito à mão nas 8 vistas** (por volumes): torres com coroa, pedra rústica em 2 tons, grade levadiça desenhada (barras de 1 px) nas vistas 1, 2, 3 e 8, vista 4 com o muro ligando as torres, folhas de madeira em 3 tons com travessa onde aparecem (1, 2, 3, 7, 8). |
| 24 | lanceiro — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 25 | espadachim — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 26 | arqueiro — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 27 | comandante — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 28 | camponês — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 29 | camponesa — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 30 | cervo — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 31 | casa — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 32 | Dagon — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 33 | castelo — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |
| 34 | portão — de longe, zooms 1 a 1/32 (cada célula: fase 0 e fase 1/2 de pixel de tela) | para o crítico e o usuário |

## Arquivos
- `tropa/<ser>-<povo>/<conjunto>/<direção>.png` — cores de tropa (lanceiro: rotations, passo-A, passo-B, ataque, golpeado, morto; os outros: rotations). 144 PNGs.
- `reduzida/<ser>[-<povo>]/<conjunto>/<direção ou vista>.png` — reduzidas (pessoas 20×20, cervo 26×26, casa/castelo/Dagon 34×34, portão 30×30, com 1 px de margem). 208 PNGs.
- `indice.json` (números, cores dos pontos, grade da reduzida, contagem do que some), `notas.json` (os "não consegui"), `_chao/` (chão real do jogo, `scripts/sprites/chao.ts`).
- Ferramentas: `scripts/sprites/lote1.py` (rodada 1), `scripts/sprites/mao.py` e `scripts/sprites/lote1_mao.py` (rodada 2, à mão).
