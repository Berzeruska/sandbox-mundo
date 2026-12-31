> **SUPERADO (pedido do usuário, 2026-12-31, `docs/pedido-2026-12-31.md`):** os vídeos deixaram de ser referência e foram para a lixeira. Tudo neste arquivo que manda seguir, comparar ou revisar contra os vídeos não vale mais. O padrão visual novo virá dos sprites aprovados pelo usuário (`~/Downloads/sprites-jogo/` → `assets/sprites/`).

# M8 — Acabamento (Fase 7 da ordem final)

Fontes: `docs/02-marcos.md` (Marco 8, ajuste fino depois do M3, variedade de geologia), a ordem final ("som, animações, luz, lua e sol,
o que está registrado para o M8, a variedade de geologia e a rodada de ajuste fino guardada desde o M2; noite e estações: decida") e os
vídeos (o do tanque, `4137eecb…`, mostra a mesma ponte no outono, no inverno com neve e de noite). Decisões: `docs/revisao-final.md` (Fase 7).

## Tarefas, na ordem
1. **Modo econômico** (ajuste fino): parado ou pausado sem nada mudando, o jogo não redesenha; o notebook fica quieto.
2. **Lua e sol** (pedido de 2026-10-18): de longe, uma lua cinza pequena orbitando o planeta e um sol amarelo ao fundo; a luz do globo
   vem do lado do sol.
3. **Som** (sintetizado no navegador, sem arquivo nem pacote novo): vento de fundo, fogo, explosão e impacto, tiros e tanques na guerra,
   trovão; mais alto quanto mais perto; botão de som e volume no menu Config; desligado até o primeiro toque (regra dos navegadores).
4. **Noite e estações de perto** (decidido pelos vídeos, regra (a)): estações pelo mês do jogo e pelo hemisfério (outono com copas
   laranja e marrons, inverno com neve no chão onde é frio, primavera e verão como hoje); noite num ciclo de tempo real de alguns
   minutos (o dia do mundo passa rápido demais para se ver), com a tela azulada, as janelas e fogueiras acesas. Interruptor no Config.
5. **Ajuste fino dos desastres:** B5 (degrau do terremoto M ≥ 8, mescla da `M2-especificacao.md`) e B8 (avisos embaixo da etiqueta;
   tocar no selo da velocidade passa para a próxima; tocar no ano pausa e volta).
6. **Variedade de geologia de perto:** pilares de arenito, morros testemunho e mesas (desenhos de pedra nossos) nos desertos, cerrados
   e serras secas, pelo ruído do lugar; carste (dolinas) no calcário.
7. **Menores** guardados pelos revisores (fonte da Crônica, poses na vala, divisórias dos lotes, borda do queimado).

## Fica fora (registrado em "não feito")
B7 (formas do ponto quente), formato dos continentes e ilhas do Egeu (mexem na geração aprovada e em dezenas de testes; a decisão de
mudar o mundo gerado é grande demais para o modo contínuo), cavernas por dentro, câmera em primeira pessoa (fora pela ordem).

## Pronto quando
Cada tarefa com teste da lógica pura, revisor visual nas visuais, `npm run check`, medição na meta, prévia `/previa/marco-8/`, tag
`marco-8-pronto`; no fim, o teste de 1000 anos e a comparação de desempenho de todos os marcos.

## Situação (2026-12-31)
1. [x] Modo econômico. 2. [x] Lua e sol. 3. [x] Som (botão no menu **Mundo**, junto de Nuvens; **sem controle de volume**: o volume
fica no `SOUND.master`, `docs/calibrar.md`). 4. [x] Noite e estações (botão no menu Mundo). 5. [x] B5 e B8 (B8 sem a fileira de
velocidades, o arrastar e o toque longo). 6. [x] Formas do relevo. 7. [~] Menores: fumaça e outono feitos; os outros em "não ficou bom"
(`docs/revisao-final.md`, entrega final, item 2).
