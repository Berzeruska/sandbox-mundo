> **ENCERRADA em 2026-12-31.** O modo contínuo acabou e todas as regras do `CLAUDE.md` voltaram a valer (inclusive 1, 9, 14 e as paradas da 11). O pedido em vigor é `docs/pedido-2026-12-31.md`. Os vídeos citados aqui deixaram de ser referência (foram para a lixeira). Este arquivo fica só como histórico.

# ORDEM FINAL (usuário, 2026-12-30)

Mensagem do usuário guardada na íntegra. Enquanto ela valer, o Claude Code trabalha em modo contínuo:
ler este arquivo e `docs/estado-atual.md` e continuar de onde parou.

---

ORDEM FINAL: conserte o visual e siga até terminar o jogo inteiro, sem parar.

ANTES DE TUDO
Salve esta mensagem inteira em docs/ORDEM-FINAL.md e ponha no topo do CLAUDE.md: "Modo contínuo ativo: leia docs/ORDEM-FINAL.md e docs/estado-atual.md e continue de onde parou". Assim nada se perde quando a sessão for compactada ou retomada.

MODO CONTÍNUO (decisão minha, 2026-12-30)
- Passe por todos os marcos, M3 a M8, sem esperar meu aceite. Ficam suspensas até o fim as regras 1 (um marco por vez), 9 (perguntar), 14 (4 a 6 opções) e as paradas da 11. Tudo que estiver "a decidir", "aberto" ou "o usuário escolhe" nos docs, você decide.
- Ordem de critério: (a) meus vídeos; (b) o que está em docs/; (c) o mundo real; (d) o mais simples de desfazer. Registre cada decisão em docs/revisao-final.md: o que ficou, a alternativa e o motivo.
- Escreva a especificação curta de cada marco antes de codar e siga.
- Não me chame no meio. Se algo travar, registre em docs/bugs.md, contorne e continue. Só pare se houver risco de perder trabalho.
- Continuam valendo: npm run check, determinismo, simulação separada do desenho, commit e push por tarefa, estado-atual.md, nada de afrouxar teste, metas de desempenho no Firefox (60 fps, nenhum quadro > 50 ms, GPU <= 8 ms, recomposição <= 1 s, memória <= 400 MB).
- Cada marco num branch marco-N, a partir do anterior, com tag marco-N-pronto e prévia publicada. O main não recebe nada até eu testar.

QUALIDADE VISUAL: O ÚLTIMO BLOCO FOI REPROVADO
O chão e as árvores servem de base. Bichos, cratera, fumaça, globo e menu estão ruins. O estilo tem que ficar igual ao dos vídeos em ~/Vídeos/referencia-jogo/. Desenhos seus, sem recortar sprites; vídeos e quadros fora do git.
- Pare de montar desenho com retângulo, bola e cone por fórmula. Desenhe cada sprite pixel a pixel, numa grade com paleta, quadro a quadro.
- Revisor obrigatório: para cada item visual, um subagente separado, que não fez o desenho, recebe a captura do jogo e o quadro do vídeo no mesmo zoom e lista as diferenças. Corrija e repita até ele não achar diferença grosseira, no máximo 6 rodadas. O que não passar vai como "não ficou bom" no relatório final. Não esconda.
- Quadros de referência: globo, 1000091133.mp4 (~2,5 a 3 s); bichos, o mesmo (~7, 26 e 28 s); aldeia e fogueira à noite, o mesmo (~0 a 1 s e 33 a 36 s); explosão e fumaça, 1000091134.mp4 (~20 a 27 s); tanque, ponte e noite, o mesmo (0 a 18 s); trincheira, 1000091135.mp4 (~2 a 6 s); cratera na neve, o mesmo (~17 s); cratera na grama e mato retomando a trincheira, o mesmo (~20 a 28 s). Se os nomes mudaram, ache pelo conteúdo.

FASE 1: CONSERTO DO VISUAL (fecha o M3)
1. Bichos: refaça todos. Hoje quad() em src/pixel/animals.ts monta quase todos, e quem tem neck 0 perde a cabeça ao comer. Cada espécie com silhueta própria e quadros de parado, andar (4), comer, correr, atacar, morrer e filhote. O corpo fica sempre ligado. A lebre parece um pato, o camelo uma girafa, a águia morta um tijolo e os filhotes são borrões. Teste automático: em todo quadro, os pixels do bicho formam uma peça só.
2. Cratera idêntica à do vídeo: hoje é estado de célula pintado em paint.ts e vira uma mancha gigante. Cada impacto passa a ser um objeto com centro, raio e forma próprios. Oval irregular de cantos quebrados, ~54x32 pixels de arte no tamanho médio; borda contínua de ~3 pixels; dentro, três anéis que escurecem até o centro (#6b5b3d, #453d28, #333020); respingos soltos em volta; terra revirada em manchas (#76694d, #605338). Borda creme (#dfd5b9) na neve e barro claro (#93876c) no resto. Depois da chuva, junta água escura. Crateras podem se sobrepor. O tamanho segue o meteoro.
3. Explosão e fumaça: clarão branco-amarelo com borda laranja; jatos de terra escura subindo em colunas; estilhaços quadrados escuros e pontos brancos; fumaça difusa, em muitas camadas meio transparentes, que cobre a cena, anda com o vento e demora a sumir. Nada de bolas opacas.
4. O impacto age no mundo: árvore atingida cai, quebra ou queima; bicho perto morre; os outros fogem.
5. Fogo: chamas nas plantas, luz em volta, fumaça, e árvore queimada seca depois. Mostre em captura; na última entrega a imagem de fogo não tinha fogo.
6. Globo: troque pelo liso do vídeo. Mar #0e2d5d, halo azul na borda, espaço #040c1a, terra com as mesmas cores suaves de perto, sem salto de cor no zoom.
7. Divisas de bioma e lagos: sem degraus retos nem pontas. Rios com margem verde e largura que varia, como no vídeo.
8. A folha das 14 cenas: refaça e ponha direto no jogo, sem esperar validação. Penhasco, geleira, jazidas e bichos do mar são a melhor base. Refaça do zero: montanha (uma serra ligada, não cones soltos), tsunami (parede d'água alta), furacão (espiral com vários braços), tempestade de areia (volume), dunas (tamanhos variados e ligadas), poeira do terremoto, dragão e kraken.
9. Menu e toda a interface: pixel, com estética medieval em laranja e amarelo. Moldura, botões, abas, avisos, painel Dados, tela de carregamento e cartões, tudo em pixel. Troque todos os emojis por ícones em pixel. Fonte em pixel legível, com acentos do português e licença livre. As funções, a organização e o tamanho dos botões para toque ficam como estão.

FASE 2: MÍTICOS DE LOVECRAFT
Dragão, kraken e baleia branca ficam, redesenhados. Acrescente as criaturas dos contos de H. P. Lovecraft, em pixel 2D, com animações e poderes próprios: Cthulhu, Dagon e os Abissais, Shoggoth, Coisas Antigas, Mi-Go, a Cor que Caiu do Espaço, Nyarlathotep, Yog-Sothoth e Azathoth.
- Base: o texto dos contos dele. Não use desenhos, nomes ou regras de RPG, filmes e jogos.
- Cada um com parado, mover, atacar, usar o poder e sumir. Os poderes saem do conto. Exemplos: a Cor suga a vida e deixa a região cinza; Cthulhu sai do mar e enlouquece quem está perto; o Shoggoth devora e cresce; Nyarlathotep anda entre os humanos e espalha revolta.
- Só deus os põe no mundo, pelo cartão Vida. O que depender de humanos se liga nos marcos seguintes.

FASE 3: M4, HUMANOS E ECONOMIA
Tudo o que está em docs/02-marcos.md, 04 e 05 para o M4: nômades, domínio do fogo, caça, agricultura, domesticação, fome, doença, aldeias, comércio, mineração, água potável, desmatamento, aplainar terreno, poderes de deus sobre recursos, eras e estilos de cidade. Pessoas, cabanas, plantações, cercas, estradas e fogueiras iguais às do vídeo da aldeia. O mundo tem que ficar ocupado, com rotas e países bem distribuídos.

FASE 4: M5, POLÍTICA E MENTE, com a Crônica e os nomes (05 e 07). Depois, o sistema de genética registrado em 02-marcos.md, com a regra de que a cor não define capacidade.

FASE 5: M6, GUERRA (06), com trincheiras, soldados e destruição iguais aos vídeos de guerra: trincheira cavada com terra em volta, crateras que ficam, mato que retoma o lugar com o tempo.

FASE 6: M7, TECNOLOGIA MILITAR (06): tanques, aviões, bombas, recursos estratégicos, energia, dissuasão, reconstrução e efeitos no ambiente.

FASE 7: M8, ACABAMENTO: som, animações, luz, lua e sol, o que está registrado para o M8, a variedade de geologia e a rodada de ajuste fino guardada desde o M2. Noite e estações aparecem nos vídeos e nunca foram decididas: decida pela regra acima.

FORA: multijogador, publicação em loja e câmera em primeira pessoa (dependia do 3D).

CALIBRAGEM
Eu só quero consertar e calibrar depois. Todo número de equilíbrio (nascimento, fome, dano, velocidade, força, tempo, poderes) fica em arquivos de dados comentados, nunca espalhado no código. Faça docs/calibrar.md: o que cada valor muda, onde fica e a faixa segura.

SÓ NO FIM DE TUDO, ME ENTREGUE
1. Resumo curto por marco: o que existe no jogo agora.
2. O que não ficou bom ou não foi feito, sem enfeite.
3. As decisões que você tomou por mim e que mais mudam o jogo.
4. Teste de 1.000 anos sem extinção em massa nem mundo parado, e a medição completa de desempenho comparada à anterior.
5. Só os testes que valem a pena eu fazer, em ordem de importância: o que fazer, o que deve aparecer, o que é defeito.
6. Link da prévia e PR aberto, sem merge.

---

## Notas do Claude Code sobre a ordem
- Os vídeos estão direto em `~/Vídeos/` (não em `referencia-jogo/`) e com outros nomes; o mapa por conteúdo
  fica em `docs/revisao-final.md`, seção "Vídeos". Os quadros extraídos ficam fora do git (scratchpad).
