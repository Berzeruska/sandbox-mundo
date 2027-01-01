# Histórico do projeto

Como este arquivo funciona:
1. Cada linha é uma coisa criada, mudada ou descartada, com número fixo; números nunca são reaproveitados nem apagados.
2. **Toda tarefa termina com a sua linha aqui, no mesmo commit** da tarefa (pedido do usuário, `docs/pedido-2026-12-31.md`, item 3).
3. **Antes de começar qualquer tarefa, o coordenador consulta este arquivo.** Se aquilo já foi tentado, revertido ou reprovado, para e conta ao usuário: quando foi, por que caiu e o que muda agora.
4. "Substitui Nº" aponta a linha que esta substituiu ou reverteu; a lista "Já tentado, revertido ou reprovado", no fim, serve de consulta rápida.
5. O passado (linhas 1 a 129) foi tirado de `docs/decisoes.md`, `CHANGELOG.md`, `docs/revisao-final.md`, `docs/estado-atual.md` e do git; onde o motivo não estava escrito, ficou "motivo não registrado".

| Nº | Data | O que foi feito | Por quê | Para quê | Quem fez | Commit | Aprovado pelo usuário? | Substitui Nº |
|---|---|---|---|---|---|---|---|---|
| 1 | 2026-10-14 | Documentação inicial (visão, arquitetura, marcos, sistemas) | motivo não registrado | Dizer o que construir (CLAUDE.md) | Claude Code | 1143e73 | sim (M0 aceito) | — |
| 2 | 2026-10-14 | Jogo de navegador em TypeScript + Vite, sem engine (Godot descartado) | Mesmo código no celular e notebook, teste por link | Ciclo rápido com IA; reavaliar no M6–M7 | Claude Code | 1143e73 | sim (M0 aceito) | — |
| 3 | 2026-10-14 | Planeta em cube-sphere (6 faces N×N) | Polos sem distorção e editáveis | Células de tamanho parecido no globo todo | Claude Code | 3c167df | sim (M1 aceito) | — |
| 4 | 2026-10-14 | Zoom contínuo ortográfico, sem troca globo/mapa | Globo aproximado já preenche a tela | Um estado só, nada a sincronizar | Claude Code | 1143e73 | sim (M1 aceito) | — |
| 5 | 2026-10-14 | Desenho em WebGL2 (shader); Canvas 2D só na interface | Canvas 2D pixel a pixel pesa no celular | Desempenho | Claude Code | 3f7e256 | sim (M1 aceito) | — |
| 6 | 2026-10-14 | Revolução é evento, não etapa obrigatória | Fidelidade histórica | motivo não registrado | Claude Code | 1143e73 | não testado | — |
| 7 | 2026-10-14 | Velocidade das placas controlada pelo jogador, inclusive zero | Decisão de design do usuário | motivo não registrado | usuário | 1143e73 | sim | — |
| 8 | 2026-10-14 | Dois níveis de simulação: números de longe, indivíduos de perto (a partir do M3) | Mundo vasto no celular | Ver cada indivíduo de perto | Claude Code | 1143e73 | não testado | — |
| 9 | 2026-10-14 | Fundação: Vite, TS estrito, Vitest, ESLint (proíbe Math.random), GitHub Actions | Determinismo checado automaticamente | `npm run check` e deploy | Claude Code | 2364dc8 | sim (M0 aceito, 4c72ec4) | — |
| 10 | 2026-10-14 | Relógio de passo fixo: 1 passo = 1 mês, 1× = 1 ano/s | Resultado não depende do fps | Determinismo | Claude Code | fd24b3d | sim (M1 aceito) | — |
| 11 | 2026-10-15 | M1 entregue: globo, Pangeia por semente, clima, 16 biomas, câmera, pincéis, PWA (v1.0) | Marco 1 | Base jogável | Claude Code | 8675e7e | sim (M1 aceito) | — |
| 12 | 2026-10-15 | v1.1: bordas orgânicas no shader (T13), pincel em sino e sombreado (T14) | Esconder a grade; morro sem platô | Visual do globo | Claude Code | 02fb0fa | não registrado (mediu a linha de base) | — |
| 13 | 2026-10-15 | Linha de base de desempenho v1.1 e regra de medir a cada marco | Regra do usuário | Comparar cada marco | usuário | 37d8d0e | sim | — |
| 14 | 2026-10-15 | Regra: parar para teste a cada tarefa visível; nenhum teste depende do relógio real | Checagem de inércia falhava com navegador lento | Testes determinísticos | usuário | 611c4ea | sim | — |
| 15 | 2026-10-15 | Especificação do M2 e menu por categorias (T1) aprovados | Esboço aprovado pelo usuário | Menu de ferramentas | Claude Code | b977409 | sim | — |
| 16 | 2026-10-15 | Prévia de cada branch em `/previa/<branch>/` | Testar por link antes do merge | Teste sem mexer no main | Claude Code | 7c075fa | não testado | — |
| 17 | 2026-10-15 | Simulação num Web Worker (M2 T2) | Tela congelava 1,6 s ao gerar mundo | Tela livre (17 ms) | Claude Code | 48dbdac | não testado | — |
| 18 | 2026-10-15 | Placas tectônicas e "Ver placas" (T3) | Marco 2 | Geologia viva | Claude Code | afa06cd | não testado | — |
| 19 | 2026-10-15 | Placas andando por recomposição no referencial da placa (T4) | Copiar célula a célula deforma | Continentes sem deformar | Claude Code | e834e96 | não testado | — |
| 20 | 2026-10-15 | Movimento suave das placas no desenho | Pedido do usuário: "nenhum salto visível" | Zero saltos | Claude Code | 5dfae8f | não testado | — |
| 21 | 2026-10-15 | Formas dos continentes (4–7, nenhum > 40%) e relevo nas fronteiras (T5); repulsão entre placas descartada | Critério de "bonito" do usuário | Continentes variados | Claude Code | 9344614 | não testado | — |
| 22 | 2026-10-15 | Botão "Medir desempenho" (D1) e painéis sem desfoque (D2) | O desfoque derrubava o fps | Relatório do aparelho-alvo | Claude Code | 6f6f6e6 | não testado | — |
| 23 | 2026-10-15 | Placas com identidade fixa; solda só entre continentes (D3) | Placas se comiam A→B→A | Fim das colisões sem fim | Claude Code | d36c156 | não testado | — |
| 24 | 2026-10-15 | Menu e painel Dados compactos | Pedido do usuário (cobriam ~45% da tela) | Mais globo à vista | Claude Code | f55e289 | não testado | — |
| 25 | 2026-10-15 | Bloco G: ciclo de Wilson, riftes como na Terra, latitude sem tendência | Decisão do usuário após teste | Geologia realista | usuário | 51a6818 | sim | — |
| 26 | 2026-10-15 | G1: suturas, estágios com polo novo, guarda polar a 65° | Diagnóstico: terra indo aos polos | Corrigir a deriva | Claude Code | bcfba4b | não testado | — |
| 27 | 2026-10-16 | G2: ciclo de Wilson (supercontinente se forma, dura e racha) | Decisão do usuário | Ciclo de 8–12 min | Claude Code | c0660ea | não registrado (testou o bloco G) | — |
| 28 | 2026-10-16 | Project de orientação lê os docs do GitHub; push ao fim de cada tarefa | Os dois lados sobre os mesmos fatos | Sem cópia manual | usuário | aaf6e5c | sim | — |
| 29 | 2026-10-16 | Plano de 3 ajudantes (workers) e teto de 150 MB | Só 2 núcleos fortes no celular | Tempo não parar | usuário | 985cdb5 | sim | — |
| 30 | 2026-10-16 | Rifte que para de abrir fica como vale em terra | É o que a Terra faz (riftes abortados) | Sem rasgo falso no morro | usuário | 9d5f101 | sim | — |
| 31 | 2026-10-16 | Teste por bloco, não por tarefa (regra 11) | Menos idas e vindas | Usuário testa um conjunto | usuário | c864756 | sim | 14 |
| 32 | 2026-10-16 | Recomposição no ajudante 2 com memória compartilhada; aparece 480 passos depois | Tempo travava com placas no máximo | Determinismo sem travar | usuário (opção b) | 2e783c1 | sim | — |
| 33 | 2026-10-16 | G3: riftes traçados, junção tríplice, microcontinente ("zíper" feito sem perguntar) | Costas que se encaixam | Formas da Terra | Claude Code | 24ea98c | sim (aprovou depois) | — |
| 34 | 2026-10-16 | G4: montanha na placa de cima; erosão 0,5% e alisamento 3% | Cordilheira sumia em 1 min | Altitudes do mundo real | usuário | f18969a | sim | — |
| 35 | 2026-10-16 | Direção geral: o mundo real é a base, não cópia exata | Decisão do usuário | Mudanças de jogo decididas por ele | usuário | f18969a | sim | — |
| 36 | 2026-10-16 | Geração abaixo de 3 s: ajudante reserva, terreno em dois workers | Geração no celular passou de 3 s | Mesmo mundo, mais rápido | Claude Code | de3fe27 | sim (pediu correções técnicas) | — |
| 37 | 2026-10-16 | Células quadradas de perto | Pedido do usuário | Vista de perto legível | Claude Code | 0155233 | não testado | — |
| 38 | 2026-10-17 | Vista de perto alisada (sem "cubado"), depois ~50% mais leve | Usuário: "dá um jeito de alisar"; "de perto está travando" | Bonito e leve | Claude Code | 751d6e3 | sim (metas de perto batidas, ee220d8) | 37 |
| 39 | 2026-10-17 | Aparelho-alvo vira o notebook; celular sai sem meta; metas do notebook | Dois aparelhos dobram o trabalho | Medir no notebook | usuário | 57c67cf | sim | — |
| 40 | 2026-10-17 | T6: 19 tipos de jazida em províncias; petróleo escondido | Decisões do usuário | Recursos para M4/M7 | Claude Code | 3c8fbc0 | sim ("minérios aprovados") | — |
| 41 | 2026-10-17 | T7: ciclo glacial, controle de temperatura, nível do mar só descendo | Diagnóstico medido e 5 perguntas | Clima que acompanha as placas | Claude Code | 50f0dca | sim (costa reta aprovada) | — |
| 42 | 2026-10-17 | Desastres v1 (T8–T12): terremoto, tsunami, vulcão, seca, enchente, furacão, incêndio, avisos | Marco 2 | Desastres | Claude Code | b357aaa | reprovado (pediu redesenho) | — |
| 43 | 2026-10-18 | Redesenho dos desastres v2 (cada desastre muda o mundo célula a célula) | Desastre era "rodela" por cima | Desastre legível no mundo | usuário | 77d5d00 | sim | 42 |
| 44 | 2026-10-18 | Tsunami raspa costa e terremoto derruba encosta para sempre | Decisão do usuário | Marca permanente | usuário | 77d5d00 | sim | — |
| 45 | 2026-10-18 | Provocar desastre volta o jogo para 1× | Em 20× o provocado passaria em < 1 s | Ver o desastre | usuário | d1b171a | sim (depois revertido) | — |
| 46 | 2026-10-18 | Polos novos (R1) e fim da "tampa" de nuvens no polo | Pedido do usuário | Polos que parecem gelo | Claude Code | 415b41f | sim | — |
| 47 | 2026-10-18 | Relevo em degraus a cada 150 m (opção b) | Escolha do usuário | Relevo legível | Claude Code | 6f5ce40 | sim | — |
| 48 | 2026-10-18 | GPU de perto com placas andando dentro de 8 ms (opção a) | Meta de GPU quebrada (R1) | Meta de 8 ms | Claude Code | a9df1ab | sim (escolheu a opção) | — |
| 49 | 2026-10-18 | R3–R9: incêndio, raio, seca, enchente, terremoto, tsunami (3–28 células), vulcão, furacão, "Raro" 0,4 | Bloco Desastres v2 | Desastres no mundo | Claude Code | 30e5e93 | sim ("ficou lindo") | 42 |
| 50 | 2026-10-18 | Furacão de fogo (raio do jogador num furacão) | Pedido do usuário | motivo não registrado | Claude Code | b43363d | reprovado ("ideia ruim minha") | — |
| 51 | 2026-10-18 | Furacão de fogo removido | Usuário: "ideia ruim minha" | — | Claude Code | 2ec366f | sim | 50 |
| 52 | 2026-10-18 | Calotas derretendo sobem o mar e alagam terras baixas | Decisão do usuário | Eras quentes alagam planícies | Claude Code | f81f2f7 | não testado | 41 |
| 53 | 2026-10-18 | Trava de commit (`.githooks/pre-commit`); critério de teste vem do desenho | Commit saiu com teste falhando | Nenhum commit quebrado | usuário | d20cb10 | sim | — |
| 54 | 2026-10-18 | Vulcão sob gelo (jökulhlaup); raio faz a lava espirrar | Decisão do usuário | Respeitar o mundo real | Claude Code | cda3749 | sim (proposta aprovada) | — |
| 55 | 2026-10-18 | Meteoro com cratera, entulho, inverno de impacto | Pedido do usuário | Desastre novo | Claude Code | 6273c16 | sim (proposta aprovada) | — |
| 56 | 2026-10-18 | Tempestade de areia desenhada como nuvem de poeira | Pedido do usuário (maior, sem "rodela") | Desastre novo | Claude Code | 52cc9c0 | sim (aprovada 2026-10-19) | — |
| 57 | 2026-10-18 | Meteoro natural não cai com "Placas 0" | "Placas 0" = geologia congela | Coerência da regra | Claude Code | d644319 | sim (confirmou 2026-10-19) | — |
| 58 | 2026-10-19 | Um efeito por vez (ferramentas, desastres, visões) | Decisão do usuário | Só um poder ativo | Claude Code | 58f53e7 | sim | — |
| 59 | 2026-10-19 | Provocar desastre não muda mais a velocidade | "O jogo nunca muda as escolhas do jogador sozinho" | Respeitar o jogador | usuário | 58f53e7 | sim | 45 |
| 60 | 2026-10-19 | Tempestade recortada no shader pela areia seca (F1, SAND_BIT) | Poeira saía do deserto | Recorte certo | Claude Code | 79ae3c5 | não testado (depois desfeito) | — |
| 61 | 2026-10-20 | Regra da rodada noturna: decisão de design vira proposta escrita, sem código | Decisão do usuário | Trabalho seguir sem decidir por ele | usuário | d7479ae | sim | — |
| 62 | 2026-11-03 | Regra 14: toda decisão de design com 4–6 opções, imagem e custo | Regra do usuário | Usuário escolher antes do código | usuário | ba77d2e | sim | — |
| 63 | 2026-11-03 | Crateras sobrepostas somam o estrago (P8 b) | Escolha do usuário | Meteoros somando | Claude Code | e85a713 | sim | — |
| 64 | 2026-11-03 | Direção visual: diorama de cubos ("pixel em 3D") no M3 | Decisão do usuário | Estilo do jogo | usuário | ba77d2e | sim (depois substituído) | — |
| 65 | 2026-11-03 | Escala opções 2 + 3 (globo diorama de longe, maquete de perto) | Responder a questão de escala do M3 | Humanos visíveis | usuário | ba77d2e | sim (depois substituído) | — |
| 66 | 2026-11-03 | Mensagem que cravava o pixel 2D e revertia o diorama | motivo não registrado | — | usuário | 0ae298d | descartada pelo próprio usuário | — |
| 67 | 2026-11-03 | Regras 15 (link da prévia) e 16 (qualidade não se negocia) | Regras do usuário | Achar o jogo; não baixar qualidade | usuário | 0ae298d | sim | — |
| 68 | 2026-11-03 | Direção visual: diorama low-poly de perto, globo em pixel 2D de longe; plano B sprites | Decisão do usuário | Estilo do jogo | usuário | 0ae298d | sim (depois revertido) | 64 |
| 69 | 2026-11-03 | Escala vai mudar: humanos precisam ocupar o mundo | Planeta atual não funciona para humanos | Jogo dar certo | usuário | 0ae298d | sim | 65 |
| 70 | 2026-11-03 | Meteoro em cubos: rocha em brasa com sombra e fumacinha (B3, opções 4 + 5); "mini sol" sai | Escolha do usuário | Meteoro no estilo | Claude Code | 97f1211 | sim | 55 |
| 71 | 2026-11-03 | Tempestade de areia passa da borda do deserto perdendo força (B4); SAND_BIT sai | Usuário: é corrente de ar, como no mundo real | Realismo | Claude Code | cbb1547 | sim (aprovada) | 60 |
| 72 | 2026-11-04 | Limite real das crateras (Vredefort, 4 células); raios 1·2·3·4 | Decisão do usuário | Cratera do tamanho real | Claude Code | 5da8db9 | sim | — |
| 73 | 2026-11-04 | Tipo de mundo na criação: Padrão, Continentes menores, Arquipélago (cartões) | Escolha do usuário (opção 2) | Variedade de mundos | Claude Code | 1c7c43e | sim | — |
| 74 | 2026-11-04 | B5 (degrau do terremoto), B7 (ponto quente), B8 (avisos e ano), alcance do tsunami | Não aprovados | Ajuste fino depois do M3 | usuário | 0c6dce7 | reprovado (adiado) | — |
| 75 | 2026-11-04 | Usuário só faz testes objetivos e decide design; o resto é do Claude Code | Mensagem do usuário | Menos consultas | usuário | 0c6dce7 | sim | — |
| 76 | 2026-11-05 | Modo de tempo geológico (zoom trava, data salta 500/1.000 anos) | Decisão do usuário | Ver a deriva | Claude Code | 4dceb3b | sim | — |
| 77 | 2026-11-05 | Tsunami até ~1/5 da largura do continente | Decisão do usuário (efeito tem que se ver) | Tsunami visível | Claude Code | 4a90fba | sim | 49 |
| 78 | 2026-11-05 | Impacto do meteoro chega com a rocha em qualquer velocidade | Teste da 3238cd7b | Sem bug na queda | Claude Code | 358b3f2 | não testado | — |
| 79 | 2026-11-05 | M2 no main por PR #3, tag v2.0 | Fim do M2 | Jogo publicado | Claude Code | 1f021ab | sim | — |
| 80 | 2026-11-05 | Protótipo do portão do M3: diorama, Three.js × WebGL2, opções de paleta, relevo, 2D, escala | Portão pedido pelo usuário | Decidir motor e estilo | Claude Code | f07029d | reprovado (2026-11-06) | — |
| 81 | 2026-11-05 | Portão: WebGL2, globo sem mapa plano, estilo D+A, corte sem mistura, entorno em pedaços, 2D de longe opção C | Decisões do usuário | Direção do M3 | usuário | 89e83dc | sim (depois revertido) | — |
| 82 | 2026-11-05 | Endereço fixo `/previa/atual/`; deploy do main não apaga prévias | Decisão do usuário | Achar a prévia sempre | Claude Code | 384354e | sim | 16 |
| 83 | 2026-11-05 | Jazidas como pedrinhas facetadas (opção 3) | Reclamação das bolinhas (2026-10-17) | Jazida legível | usuário | 89e83dc | sim (depois trocado) | — |
| 84 | 2026-11-05 | Petróleo misto (parte escondida, parte em poça à vista) | Decisão do usuário | "Vila gasolina" no M5/M6 | usuário | 89e83dc | sim | 40 |
| 85 | 2026-11-05 | Dragão vira classe mítica, só posto por deus | Dragão sozinho numa guerra moderna seria estranho | Coerência | usuário | 89e83dc | sim | — |
| 86 | 2026-11-06 | Veredito: protótipo reprovado; 2D de longe e paleta nova descartados; globo do M2 fica | Maquete feia, 2D ruim, globo achatado, sem menu | Refazer a maquete no jogo | usuário | e20c1c4 | sim | 80, 81 |
| 87 | 2026-11-06 | Escala opção 5 (n = 256 com detalhe 4×); meteoro opção 3 (velocidade espera a rocha) | Critério do usuário: o que ficar melhor / mais liso | Escala e meteoro | usuário | e20c1c4 | sim | 69 |
| 88 | 2026-11-06 | Three.js removido e protótipo apagado | Motor decidido: WebGL2 | Limpeza | Claude Code | 3b58e2d | não testado | 80 |
| 89 | 2026-11-06 | Maquete 3D dentro do jogo (T2–T10): pedaços, plantas, rios, jazidas, animais | Bloco de refazer a maquete | Vista de perto | Claude Code | 700c784 | reprovado (corte, comandos e fogo ❌; passeio ✅) | 86 |
| 90 | 2026-11-06 | Firefox vira o navegador de medição e de captura | O usuário só usa o Firefox | Medição que vale | usuário | f33fe61 | sim | — |
| 91 | 2026-11-06 | Jazidas como afloramento oxidado (gossan); pedras só ao minerar | Decisão do usuário | Jazida realista | usuário | f33fe61 | sim (depois revertido) | 83 |
| 92 | 2026-11-06 | Ações de deus com resposta instantânea | Decisão do usuário | Efeito na hora do toque | usuário | f33fe61 | sim | — |
| 93 | 2026-11-09 | Bloco "fechar o M3" com autonomia: regras 9, 11 e 14 suspensas até o fim do M3 | Mensagem do usuário | M3 inteiro sem consulta | usuário | 4a559b8 | sim | — |
| 94 | 2026-11-09 | Ritmo do tempo opção 5 (1/12 na maquete), petróleo cava única, FXAA, cartão Vida em grade | Escolhas do usuário | Fechar pendências | usuário | 4a559b8 | sim | — |
| 95 | 2026-11-09 | P1–P7: terraços por curva de nível, montanhas em degraus, jazidas, animais facetados, rios (provisórias) | Fidelidade às referências | Maquete igual às folhas | Claude Code | 2fbbd9c | reprovado (maquete 3D revertida) | 89 |
| 96 | 2026-11-09 | Ecologia E1–E9: 26 espécies em números por bloco 8×8, indivíduos de perto, cartão Vida, poderes, dragão/kraken/baleia | Especificação aprovada | Vida no mundo | Claude Code | 03c940b | não testado | — |
| 97 | 2026-11-10 | Ecologia a cada 4 anos por bloco; tempo Máx cai de ~1.400 para ~600 passos/s | Ecologia custava 1,1 ms/passo | Caber no relógio | Claude Code | 0cce531 | não testado | — |
| 98 | 2026-11-10 | Fechamento do M3 (maquete): medição no Firefox, M3-revisao.md, PR aberto sem merge | Fim do bloco | Revisão do usuário | Claude Code | a0c9962 | não testado | — |
| 99 | 2026-12-30 | Troca de direção: jogo inteiro em pixel 2D; maquete 3D guardada na tag `m3-maquete-3d` | Decisão do usuário | Estilo dos vídeos de referência | usuário | fb5deb1 | sim | 68, 81, 89, 95 |
| 100 | 2026-12-30 | Pixel T2: vista de perto em pixel 2D com zoom contínuo até o globo (sem corte) | Troca para pixel 2D | Vista de perto | Claude Code | 71fb2af | parcial (chão e árvores "servem de base") | 81 |
| 101 | 2026-12-30 | Pixel T3: folha do que os vídeos não mostram, para validar | motivo não registrado | Validação do usuário | Claude Code | 9f25f42 | reprovado ("refaça e ponha direto no jogo") | — |
| 102 | 2026-12-30 | Pixel T4: biomas de perto (poças no pântano, pedra no pico) | Bloco pixel 2D | Biomas | Claude Code | 2bfbf14 | parcial (chão serve de base) | — |
| 103 | 2026-12-30 | Pixel T5: bichos em pixel e ícones do cartão Vida | Bloco pixel 2D | Bichos | Claude Code | 75904e6 | reprovado ("lebre parece pato") | 95 |
| 104 | 2026-12-30 | Pixel T6: fogo, fumaça, explosão e cratera | Bloco pixel 2D | Destruição | Claude Code | 489230f | reprovado ("cratera, fumaça ruins") | — |
| 105 | 2026-12-30 | Pixel T8: o 3D que sobrou sai (modelos, malha, réplicas, protótipo) | Troca para pixel 2D | Limpeza | Claude Code | a84fa5e | não testado | 89 |
| 106 | 2026-12-30 | Ordem final: modo contínuo M3→M8 sem aceite; regras 1, 9, 14 e paradas da 11 suspensas; revisor obrigatório | Decisão do usuário; último bloco reprovado | Terminar o jogo inteiro | usuário | 4bfd9ea | sim | 31, 62 |
| 107 | 2026-12-30 | Bichos refeitos em grade com paleta, quadro a quadro (3 rodadas do revisor) | Ordem final, item 1 | Bichos iguais aos vídeos | Claude Code (modo contínuo) | e5149e2 | não (modo contínuo) | 103 |
| 108 | 2026-12-30 | Cratera como objeto (oval, anéis, respingos); árvore cai no impacto | Ordem final, itens 2 e 4 | Cratera igual ao vídeo | Claude Code (modo contínuo) | b2bb6b4 | não (modo contínuo) | 104 |
| 109 | 2026-12-30 | Explosão em camadas e fumaça difusa; fogo na copa com luz e brasas | Ordem final, itens 3 e 5 | Destruição dos vídeos | Claude Code (modo contínuo) | b3466e5 | não (modo contínuo) | 104 |
| 110 | 2026-12-30 | Globo liso: mar #0e2d5d, espaço #040c1a, cores de perto, luz por igual | Ordem final, item 6 | Sem salto de cor no zoom | Claude Code (modo contínuo) | b9076c4 | não (modo contínuo) | 86 |
| 111 | 2026-12-30 | Divisas e costa sem degraus; rios com margem verde e largura variável | Ordem final, item 7 | Igual ao vídeo | Claude Code (modo contínuo) | c7769ad | não (modo contínuo) | — |
| 112 | 2026-12-30 | Interface medieval em pixel com ícones e fonte Pixelify Sans | Ordem final, item 9 | Interface em pixel | Claude Code (modo contínuo) | 78c8147 | não (modo contínuo) | — |
| 113 | 2026-12-30 | Fonte Jersey 10 no lugar da Pixelify Sans | Revisor reprovou (5 parecia S, Z parecia 2) | Dígitos claros | Claude Code (modo contínuo) | 0f61523 | não (modo contínuo) | 112 |
| 114 | 2026-12-30 | `docs/calibrar.md` e números de equilíbrio em arquivos de dados | Ordem final, "Calibragem" | Calibrar depois | Claude Code (modo contínuo) | 5f19848 | não (modo contínuo) | — |
| 115 | 2026-12-31 | Cenas no jogo: serra, dunas, geleira, furacão em espiral, tsunami em parede, poeira e fenda do terremoto, penhasco (6 rodadas) | Ordem final, item 8 | As 14 cenas | Claude Code (modo contínuo) | 34300fb | não (modo contínuo); tempestade de areia e fenda "não ficou bom" | 101 |
| 116 | 2026-12-31 | Jazidas e petróleo pintados no chão; bichos do mar em pixel | Ordem final, item 8 | Cenas | Claude Code (modo contínuo) | d70429a | não (modo contínuo) | 91 |
| 117 | 2026-12-31 | Míticos: 9 de Lovecraft + dragão, kraken e baleia redesenhados, poderes e 10 quadros | Ordem final, fase 2 | Classe mítica | Claude Code (modo contínuo) | 0748b78 | reprovado (pedido de 2026-12-31) | 85 |
| 118 | 2026-12-31 | M3 dado como pronto (tag `marco-3-pronto`) | Fases 1 e 2 feitas | Base do M4 | Claude Code (modo contínuo) | 0748b78 | não (modo contínuo) | — |
| 119 | 2026-12-31 | M4: bandos, fogo, aldeias, lavoura, caça, doença, mineração, trilhas e países; deus "Humanos" | Ordem final, fase 3 | Humanos e economia | Claude Code (modo contínuo) | bb9c87e | não (modo contínuo) | — |
| 120 | 2026-12-31 | M5: regimes, classes, líderes com mente, golpes e revoluções, Crônica, nomes, genética | Ordem final, fase 4 | Política e mente | Claude Code (modo contínuo) | 5319849 | não (modo contínuo) | — |
| 121 | 2026-12-31 | M6: guerra com exércitos, doutrinas, batalha, cerco, trincheira, crateras de artilharia, paz | Ordem final, fase 5 | Guerra | Claude Code (modo contínuo) | 4815131 | não (modo contínuo) | — |
| 122 | 2026-12-31 | M7: épocas militares, tanques, aviões, bombardeio, dissuasão atômica, carbono aquecendo | Ordem final, fase 6 | Tecnologia militar | Claude Code (modo contínuo) | b64f670 | não (modo contínuo) | — |
| 123 | 2026-12-31 | M8: modo econômico, lua e sol | Ordem final, fase 7 | Acabamento | Claude Code (modo contínuo) | d6a9d85 | não (modo contínuo) | — |
| 124 | 2026-12-31 | M8: som sintetizado (vento, fogo, tiros, tanques, estrondos, trovão) | Ordem final, fase 7 | Acabamento | Claude Code (modo contínuo) | 4459ba8 | não (modo contínuo) | — |
| 125 | 2026-12-31 | M8: noite e estações de perto | Nunca decididas; a ordem mandou decidir | Acabamento | Claude Code (modo contínuo) | a399e66 | não (modo contínuo) | — |
| 126 | 2026-12-31 | M8: degrau do terremoto (B5) e toques no ano e no selo (B8) | Ajuste fino guardado desde o M2 | Acabamento | Claude Code (modo contínuo) | c07d701 | não (modo contínuo) | 74 |
| 127 | 2026-12-31 | M8: pilares, morros testemunho, mesas e dolinas de perto | Variedade de geologia (registrada) | Acabamento | Claude Code (modo contínuo) | 33b98d4 | não (modo contínuo) | — |
| 128 | 2026-12-31 | M8: fumaça com topo mais claro, outono menos vivo | Revisor | Acabamento | Claude Code (modo contínuo) | b748dcf | não (modo contínuo) | — |
| 129 | 2026-12-31 | Entrega do M8: medição, teste de 1000 anos, comparação de desempenho, revisao-final.md | Fim do modo contínuo | Teste do usuário | Claude Code (modo contínuo) | d5acaeb | não (modo contínuo) | — |
| 130 | 2026-12-31 | Mudança de rumo: modo contínuo encerrado, regras do CLAUDE.md de volta, branch `rumo-novo` saído do `marco-8`, pedido em `docs/pedido-2026-12-31.md` | O jogo só volta a ser construído com mecânicas e sprites aprovados | Retomar o controle do design | usuário (pedido); coordenador (registro) | 1d4e8f1 | sim (pedido do usuário) | 106 |
| 131 | 2026-12-31 | Os 3 vídeos de referência e os quadros extraídos deles foram para a lixeira; docs que mandavam segui-los marcados SUPERADO | Os vídeos deixam de ser referência | Padrão visual vem dos sprites aprovados | usuário (pedido); coordenador | 1d4e8f1 | sim (pedido do usuário) | 99, 107 |
| 132 | 2026-12-31 | Equipe de agentes em `.claude/agents/` (mecanicista, programador, artista, interface, testador, crítico) | Dividir o trabalho; ninguém aprova o próprio | Coordenação com paradas por sistema | usuário (pedido); coordenador | 1d4e8f1 | sim (pedido do usuário) | — |
| 133 | 2026-12-31 | `docs/resumo/historico.md` criado, passado preenchido (linhas 1 a 129) | Saber o que já foi tentado, revertido ou reprovado | Consultar antes de cada tarefa | usuário (pedido); coordenador (com ajudante) | 1d4e8f1 | sim (pedido do usuário) | — |
| 134 | 2026-12-31 | Inventário das mecânicas (`docs/resumo/mecanicas.md`), contradições (`contradicoes.md`) e medição dos bichos (`medicao-animais.md`) | Item 5 do pedido | Base para criar as mecânicas que faltam | mecanicista; revisado pelo crítico (passa com correções, corrigido) | 1d4e8f1 | aguardando o usuário | — |
| 135 | 2026-12-31 | Mecânica da guerra (`docs/mecanicas/guerra.md`, resumo em `docs/resumo/guerra.md`), 16 doutrinas com fontes conferidas | Item 6 do pedido: a primeira mecânica | Aprovação do usuário antes de qualquer código | mecanicista; crítico 1ª rodada (passa com correções, corrigido); 2ª rodada em andamento | 1d4e8f1 | aguardando o usuário | 120, 121, 122 |
| 136 | 2026-12-31 | Correção do item 7 (sprites): bases do usuário em PixelLab, Gemini e GPT; padrão = humano base; [proposta] contorno preto fino; variação de base aprovada liberada | Mensagem do usuário | Piloto de sprites | usuário | 1d4e8f1 | sim | 130 (item 7); "sem contorno preto" de 99 |
| 137 | 2026-12-31 | Humano base APROVADO (PixelLab, 32×32, 8 direções), copiado para `assets/sprites/pessoas/humano-base/`; imagens passam a ficar soltas em `~/Downloads` (zip, PNG) | Mensagem do usuário | Referência de todos os sprites | usuário; coordenador (cópia) | 1d4e8f1 | sim | 136 (item 5) |
| 138 | 2026-12-31 | Mulher base APROVADA (GIF 32×32, 8 direções) em `assets/sprites/pessoas/mulher-base/`; GIF aceito como entrega | Mensagem do usuário | Segunda base humana | usuário; coordenador (cópia) | 1d4e8f1 | sim | — |
| 139 | 2026-12-31 | Decisões de caça (simples, corpo ligado) e guerra (morte pela arma, humanos usam bomba e avião sozinhos, guerra fria com ataques pequenos, forte contra fraco) | Mensagem do usuário | Guiar o mecanicista | usuário | 1d4e8f1 | sim | 122 (dissuasão: a bomba nunca é usada) |
| 140 | 2026-12-31 | Cervo base APROVADO (GIF 48×48, 8 direções) em `assets/sprites/bichos/cervo-base/`; não redimensionar sozinho | Mensagem do usuário | Proporção com o homem já certa | usuário; coordenador (cópia) | 1d4e8f1 | sim | — |
| 141 | 2026-12-31 | Mecânica da caça (`docs/mecanicas/caca.md`, resumo `docs/resumo/caca.md`) e decisão de ataque na guerra (`docs/mecanicas/guerra-decisao.md`) | Decisões da linha 139 | Aprovação do usuário | mecanicista; crítico em andamento | 1d4e8f1 | aguardando o usuário | — |
| 142 | 2026-12-31 | Custo de desempenho e escala dos tamanhos de sprite (`docs/sprites/custo-tamanho.md`, scripts em `scripts/medir-tamanho/`): a pessoa de hoje tem 12 px, não 9; a cabana 48–54 px, não 37 | Passo 7a do piloto | O usuário escolher o tamanho | programador | 1d4e8f1 | aguardando o usuário | — |
| 143 | 2026-12-31 | Respostas do usuário: guerra fria estoura raramente; tempo de perto longo e detalhado; 7 doutrinas primeiro; totais de bichos deixam de ser fixos e há criação; [proposta] opção 7 de tamanho | Mensagem do usuário | Guiar mecanicista e piloto | usuário | e5e2a0b | sim | ritmo de perto da opção 5 (2026-11-09); totais fixos do item 8 |
| 144 | 2026-12-31 | Mudança na ordem: fatia jogável primeiro, o jogo cresce em camadas; teste das 200 mil antecipado; salvar, Crônica que chama, "por quê?", cenário | Mensagem do usuário | Sentir se o jogo diverte | usuário | e5e2a0b | sim | 130 (etapas F e G) |
| 145 | 2026-12-31 | Ferramenta que recebe as imagens (`scripts/sprites/receber.py`, Python + Pillow, 54 testes) | Item 7 e correções | Mesmo filtro para PixelLab, Gemini e GPT | programador; testador (11 defeitos, todos fechados no reteste; 3 baixos abertos) | e5e2a0b | não testado pelo usuário | — |
| 146 | 2026-12-31 | Folha do passo 7a: homem, mulher e cervo base em opção 7, 18 e 12 px, na mesma câmera sobre o chão do jogo (`docs/sprites/folha-7a/`); opção 7 em `custo-tamanho.md` | Passo 7a do piloto | O usuário escolher o tamanho | coordenador (rodou a ferramenta); crítico (parecer) | e5e2a0b | aguardando o usuário | — |
| 147 | 2026-12-31 | Tamanho escolhido: **opção 7** (chão com o pixel de hoje, o resto com meio pixel); regra de pixel vira dois tamanhos; paleta provisória reprovada; [proposta] casa ~60 px e árvore ~50 px de chão; limite de 30 s por teste aceito | Mensagem do usuário | Padrão dos sprites | usuário | rumo-novo (este commit) | sim | regra "um só tamanho de pixel" (99); 145 (paleta provisória) |
| 148 | 2026-12-31 | Critérios do teste das 200 mil pessoas escritos antes de medir (`docs/testes/200mil-criterios.md`) | Item 3 da fatia: critérios sem ajuste depois | Decidir se o motor aguenta pessoas uma a uma | programador | rumo-novo (este commit) | aguardando o resultado | — |
| 149 | 2026-12-31 | Casa medieval e Dagon APROVADOS (GIF 64×64, 8 vistas) em `assets/sprites/construcoes/` e `miticos/`; base 64×64 de construção e de colosso usa o pixel do chão; interiores (telhado some no mesmo lugar) | Mensagem do usuário | Fatia jogável | usuário; coordenador (cópia) | rumo-novo (este commit) | sim | — |
| 150 | 2026-12-31 | Interior da casa APROVADO (GIF 64×64, 8 vistas, "New state" do PixelLab) em `assets/sprites/construcoes/casa-medieval/interior/`; "New state" registrado como jeito de gerar variação | Mensagem do usuário | Interior da fatia | usuário; coordenador (cópia) | rumo-novo (este commit) | sim | — |
| 151 | 2026-12-31 | Lanceiro medieval APROVADO (GIF 36×36, 8 direções, "New state" sobre o homem base) em `assets/sprites/pessoas/lanceiro-medieval/`; espadachim, arqueiro e comandante encomendados ao artista | Mensagem do usuário; cota do PixelLab acabou | Soldados da fatia | usuário; coordenador (cópia) | rumo-novo (este commit) | sim | — |
| 152 | 2026-12-31 | Espadachim, arqueiro e comandante medievais APROVADOS em `assets/sprites/pessoas/`; método novo (bases no PixelLab, variações no Gemini com referência anexada, artista só limpa, pinta e monta); folha 3×3 do Gemini na ferramenta | Mensagem do usuário | Tropa da fatia | usuário; coordenador (cópia) | rumo-novo (este commit) | sim | 151 (encomenda ao artista cancelada); "cada família numa IA só" (136) |
| 153 | 2026-12-31 | Andar do lanceiro APROVADO (passos A e B; ciclo A, parado, B, parado); receita do passo oposto por código registrada; passo B copiado; passo A ausente em Downloads | Mensagem do usuário | Primeira animação da fatia | usuário; coordenador (cópia) | rumo-novo (este commit) | sim | poses suspensas (152), para o andar |
| 154 | 2026-12-31 | Ataque do lanceiro APROVADO (36×36, 8 direções) em `assets/sprites/pessoas/lanceiro-medieval/ataque/`; rotina: commit e push só da imagem aprovada e aviso "pode apagar de Downloads" | Mensagem do usuário | Combate da fatia | usuário; coordenador (cópia) | rumo-novo (este commit) | sim | — |
| 155 | 2026-12-31 | Passo A, golpeado e morto do lanceiro APROVADOS; regras de morte e sangue; critério 3.3 decidido pela parte das pessoas; defeito dos passos de 92–732 ms aberto em `bugs.md` | Mensagem do usuário | Fatia; teste das 200 mil | usuário; coordenador | rumo-novo (este commit) | sim | — |
| 156 | 2026-12-31 | Teste das 200 mil: rodada oficial (máquina livre) + diagnóstico de memória; pessoas passam em tudo o que se mede sem tela; reprovações literais vêm do jogo de hoje (passo do relógio, travada, memória sem pessoas), abertas em `bugs.md`; teste de tela pendente | Passo (b) da fatia | 200 mil pessoas | programador (protótipo); coordenador (rodada e diagnóstico) | teste-200mil `38fc1f4`; rumo-novo (este commit) | sim | — |
| 157 | 2026-12-31 | Ferramenta de sprites 2ª rodada: paleta nova dos aprovados (ΔE 2000 ≤ 2, aguarda aprovação), folha 3×3 do Gemini ida e volta, passo oposto (bom em S, N, L), N1–N3; 73 testes | Pedido do usuário (paleta reprovada; método novo) | Sprites | programador; coordenador (conferência) | rumo-novo (este commit) | sim | paleta provisória (reprovada) |
| 158 | 2026-12-31 | Limpezas do artista com antes e depois em `docs/sprites/limpezas/` (olho da mulher, patas e cinza do cervo, risco do Dagon, pixels da casa, interior alinhado e pontos de uso, mão certa nos soldados, contorno do arco, cores de tropa azul × vermelho); aprovados intactos; aguardam o usuário | Pedido do usuário (limpezas e tropa) | Sprites da fatia | artista; coordenador (conferência) | rumo-novo (este commit) | sim | — |
| 159 | 2026-12-31 | Folha 8 (`docs/sprites/folha-8/`): casa a 2× ao lado dos seres, árvores 34/52/68 com custo, zoom máximo real 1920×1080 com aldeia, multidão de 80, formação 51×51, bioma escuro; aguarda o usuário | Pedido do usuário (opção 7: folha seguinte) | Sprites da fatia | artista; coordenador (conferência) | rumo-novo (este commit) | sim | — |

## Já tentado, revertido ou reprovado

- **Desastres e mecânicas:** 42 (desastres v1, refeitos), 45 (provocar volta a 1×, revertido pela 59), 50 (furacão de fogo, removido pela 51), 60 (recorte da tempestade no shader, desfeito pela 71), 74 (B5, B7, B8 e alcance do tsunami não aprovados), 49 → 77 (tsunami de 3–28 células trocado), 41 → 52 (mar que "só descia").
- **Direção visual e escala:** 64 (diorama de cubos), 65 (escala 2 + 3), 66 (pixel 2D de 2026-11-03, descartado pelo próprio usuário), 68 (diorama low-poly + globo 2D, revertido pela 99), 80 (protótipo do portão, reprovado), 81 (corte sem mistura, estilo D+A, 2D de longe opção C), 89 e 95 (maquete 3D, reprovada e revertida), 110 (globo do M2 trocado pelo liso, sem aprovação).
- **Jazidas:** 83 (pedrinhas) → 91 (gossan) → 116 (pintadas no chão), nenhuma aprovada depois da 83.
- **Pixel 2D de 2026-12-30:** 101 (folha da T3), 103 (bichos), 104 (fogo, fumaça, cratera) reprovados; 100 e 102 só o chão e as árvores servem de base.
- **Modo contínuo (107 a 129):** nada aprovado pelo usuário; 113 (Pixelify Sans) trocada pelo revisor; 115 com tempestade de areia e fenda "não ficou bom"; 117 (míticos) reprovado no pedido de 2026-12-31.
- **Processo:** 14 (parar a cada tarefa) → 31; 62 e 31 suspensas pela 106 até o fim do modo contínuo; 93 (autonomia no M3).
