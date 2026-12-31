# Parecer do crítico: inventário e contradições (2026-12-31)

Revisão de `docs/resumo/mecanicas.md` e `docs/resumo/contradicoes.md` (feitos pelo mecanicista). Só leitura.
**Veredito: passa com correções.** Nenhuma afirmação falsa sobre o código em 25 conferidas (povos, política, eras, tempo, guerra,
menu, estações, tipos de mundo, míticos, ações de deus, som, teste de 1000 anos); contas dos animais refeitas e certas; item 9 coberto.
Não conferido: `drawPeopleOnGlobe` e `drawWarOnGlobe` em `src/app.ts`.

## Problemas
**Alta**
1. Degrau do terremoto (B5) e toques do B8 marcados como decisão do usuário e "pronta": o usuário não os aprovou em 2026-11-04 (histórico 74);
   foram feitos no modo contínuo (histórico 126). Deve ser "CC (M8), contra o adiamento do usuário; contraditória / não aprovada".

**Média**
2. "Pôr pessoas / tirar gente" atribuído ao usuário; foi o CC no M4 (modo contínuo). O próprio `contradicoes.md` nº 3 diz isso.
3. Docs iniciais (`05-civilizacao-politica.md`) viram "U" sem prova; só as classes são "ideia do usuário". Falta a categoria "origem (docs iniciais, aceitos no M0)".
4. "Contraditória" fora da legenda: aquecimento pelo carbono (deve ser "pronta, decidida pelo CC, a revalidar") e país (deve ser "incompleta").
5. Cardumes: o pedido fala em 400 cardumes **desenhados**; comparar com 466 mil unidades simuladas mistura tela e simulação.
6. Medição dos animais feita com script fora do repositório e com N = 256, enquanto o teste de 1000 anos usa N = 128: não dá para refazer.
7. Faltou a contradição "quem começa a guerra": o pedido põe deus tocando em duas nações; o código só deixa a IA declarar.
8. Faltou a contradição frente fluida e logística: `06-guerra.md` e o M6 pedem campo de controle e linha de suprimento cortável; o código conquista povoado a povoado.
9. Faltou o planeta no extremo de temperatura (usuário, 2026-11-03, em `02-marcos.md`).
10. P3 pergunta se junta ditadura e militar, mas a lista de governos é decisão do usuário. Deve perguntar o que separa um do outro.

**Baixa**
11. P11 (c) confunde "conceder avanço" (Humanidade) com "era do mundo" (Mundo), que são duas funções no item 9.
12. P1b deve citar que o item 8 separa "estilo de luta e doutrina" nos símbolos do país.
13. Modo econômico foi pedido pelo usuário (2026-11-05), feito pelo CC.
14. Faltaram: humanos aplainam terreno, água potável, rotas por terra, água e ar (navegação), energia e usinas, contaminação pela guerra.
15. Contradição nº 2 deve citar também os "dois níveis de simulação" de 2026-10-14 (histórico 8).
16. Câmera em primeira pessoa com situação "—": deve ser "inexistente" (e perguntar se "controlar ser" a inclui).
17. "Pôr" bicho marcado "pronta" sem conferir o pedido "um clique põe um; segurar põe vários".
18. "Ver tensão": das placas ou entre nações? Ressalva ou pergunta.
19. Precedente omitido: o arquipélago já para as placas (`platesStopped`), base para a Terra real.
20. Avisar que `guerra.md` precisa supor pessoas uma a uma, para não ser refeita.

## Ordem do bloco
Seguiu a ordem combinada (inventário e contradições, sem construir nada) e não repete nada reprovado ou revertido no histórico.
