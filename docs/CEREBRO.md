# CÉREBRO do projeto

Índice por assunto: regra em vigor, arquivo e estado (**D** decidido, **P** proposta, **F** feito no código). Toda decisão nova atualiza esta página
no mesmo commit. Detalhe e motivo: `grep` em `docs/decisoes.md`, `docs/resumo/historico.md` e `docs/pedido-2026-12-31.md`, lendo só o trecho.

## Visão
- Sandbox de deus num planeta redondo; povos fazem economia e guerra sozinhos. `00-visao.md` D
- Nada se constrói sem mecânica e sprite aprovados pelo usuário. `pedido-2026-12-31.md` D
- Fatia jogável "A última aldeia" primeiro; próxima camada só depois de "diverte". `fatia-especificacao.md` D
- Terra real é o mundo padrão (Pangeia se abre até o mapa de hoje); os 3 tipos atuais ficam. `pedido` item 8 D
- Cenários prontos no "novo mundo", com problema armado (fatia: "A última aldeia"). `decisoes` D
- Blocos: 0 relógio e consertos → 1 cena de prova → 2 pessoas, aldeia, comida, água, vilas → 3 caça → 4a/4b guerra → 5 Dagon → 6 Crônica e salvar.
  Depois, camada FEUDO. D (FEUDO: P)

## Mecânicas
- Tempo: pausa, 1×, 2×, 4× (saem 5×, 20×, Máx); bem perto, no interior ou controlando: 1 dia em 2 min, 1 min ou 30 s. D
  Aldeia 1/2/4 dias/s, longe 1/2/4 anos/s, batalha 1/2/4 s/s; zoom longe < 0,3, aldeia 0,3–2, perto ≥ 2, com folga. P `fatia` 0.3, `resumo/tempo-novo-contas.md`
- Relógio único: o que está na tela segura o mundo; afastar solta. D
- Humanos só existem depois que o usuário põe; acabam os bandos do começo. `pedido` item 8 D
- Eras: 7; o teto do mundo só sobe pelo botão do usuário. `pedido` item 8 D
- Religiões reais, cada uma no lugar real dela. `pedido` item 8 D
- Controlar um ser (ritmo bem perto) e dar dom (gênio, comandante, líder, profeta, médico, artista, inventor). `pedido` item 8 D
- Criação de ovelha e boi para comida (de muflão e auroque). `caca.md`, `decisoes` D
- Pessoas: uma a uma, teto de 200 mil, rotina e sentimentos. `mecanicas/pessoas.md` D
- Comida: o que se vê é o que se colhe; excedente 1,8×. P (conta da seca refeita no bloco 2)
- Plantação: aparece, nunca sobre água, rua ou casa D; três campos em faixas, desenho pela estação P
- Água: regra única (pode construir? anda ou nada?), terreno sob a construção inteira. `mecanicas/agua.md` D
- Caça: corpo ligado, 7.150 presas. `mecanicas/caca.md` D
- Guerra: três relógios, sete doutrinas, guerra fria rara. `mecanicas/guerra.md` D
- Moral: comandante +10, rei +20, elite +10; quem cai à vista tira o dobro P; rei morto abre disputa D
- Soldado: tem casa; fora de serviço roupa comum, em serviço armadura D; sai aos 50 (menos elite e comando), casa até 6 P
- Guerreiro de elite: humano maior e mais forte D; 1 em 500, come o dobro, maça acerta mais P
- Dagon: visita entre os anos 2 e 5; noite de 60/30/15 s; luta = pergunta T1. `mecanicas/dagon.md` D/P
- Interiores: telhado some no lugar, até 4 pessoas. `mecanicas/interiores.md` D
- Interiores completos também no castelo (4 andares + terraço) e na igreja; um andar por vez, no lugar; cômodo com uso. D (andares: P)
- Crônica: todo fato guarda a causa. `mecanicas/cronica.md` D
- Salvar: versão, partes e tempo dentro do mês. `mecanicas/salvar.md` D

## Lógica e arquitetura
- TypeScript, Vite, Vitest, WebGL2; simulação em ajudantes, sem tocar no desenho; semente fixa. `01-arquitetura.md` D/F
- Metas no notebook: 60 fps, nenhum quadro > 50 ms, memória ≤ 400 MB. `CLAUDE.md` regra 6 D
- Placas paradas na fatia: sem recomposição de placas (a do clima continua); tempo geológico fora da fatia (T3). D
- 200 mil pessoas: SEGUIR; defeitos antigos consertados antes de sair da fatia. `testes/200mil-resultado.md`, `bugs.md` D
- Trava de commit com `npm run check`; `docs/` fora do ESLint. F
- Prévia no Pages: `main`, `marco-*`, `rumo-novo`. F

## Personagens e bichos
- Aprovados, fora do jogo (`assets/sprites/`): lanceiro completo; espadachim, arqueiro, comandante; camponês, camponesa; guerreiro de elite
  (pixel fino, ~52 de altura, não reduzir); cervo e passo A; Dagon. D
- Homem e mulher base são só molde. D
- Arma: valem os originais; caiu "mesma mão"; `mao-certa/` reprovada. D
- Tropa azul-anil × vermelho-tijolo D; roupa civil apagada, cor do povo no cinto P
- Morte: golpeado 220 ms, morto no chão; sangue desligável, feito pelo jogo. P

## Mundo, cidades e política
- Globo limpo: sem seletor ligado, nada de fronteira, ícone, nome, ponto ou número. `pedido` item 8 D
- Vila e cidade só em solo firme, plataforma ou barco (fatia: solo firme); estradas, casas viradas para elas; saem os 7 lugares fixos. `mecanicas/vilas.md` D
- Feudo real: castelo no ponto defensável, rua até a praça, igreja, muro, campos fora. Ref. `sprites/feudo/cidade-mapa.png` D (lugares: P)
- 4 vilas = duas aldeias + duas cidades; usuário escolhe antes do bloco 2. D
- Identidade (povo, língua, fé) separada da obediência (aldeia → senhor → rei); sem segundo sistema. `05-civilizacao-politica.md` P

## Arte
- Opção 7: chão no pixel de hoje; seres em pixel fino; construções e colossos no pixel do chão. `M3-estilo.md` D
- Paleta `scripts/sprites/paleta-aprovada.hex`; ΔE2000 ≤ 2. D/F
- Bases do usuário (PixelLab, Gemini); base nova nossa é proibida. D
- Artista cria todas as variações a partir da base; crítico confere cada imagem; lote numerado numa folha; "não consegui" com motivo. D
- De longe: pessoas e cervo original até 1/4, reduzida até 1/8, ponto abaixo; casa e Dagon um degrau abaixo; abaixo de 0,3 nada. D
- Construções aprovadas: casa e interior, castelo, portão (fonte da muralha). D
- Kit feudo é rascunho do orientador. `sprites/feudo/` D
- Menu novo medieval, em laranja e amarelo (o usuário desenha). D
- Imagens: copiar de `~/Downloads`, commit, dizer "pode apagar"; nunca apagar lá; foto de referência fora do repositório. D

## Processo
- Coordenador divide e registra; um agente por vez; tarefa pequena sem agente; agente recebe caminhos e linhas, devolve até 200 palavras. D/P
- Registro: até 5 linhas em `decisoes.md`, uma no histórico, esta página; no mesmo commit. P
- Relato ao usuário até 15 linhas. Fim de bloco: prévia, lista de teste, PARAR, "PODE LIMPAR A SESSÃO". D/P

## Próximos passos
- Até 4/jan 8h (limite da semana): só o bloco 0. Bloco 0 e lote 1 → PARAR; bloco 1, lote 2 e vilas → PARAR. Perguntas T1, T2, A1 em `estado-atual.md`.
