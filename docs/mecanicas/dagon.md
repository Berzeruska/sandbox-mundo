# Mecânica: Dagon (um só, a partir do conto)

**Situação:** proposta do mecanicista (2026-12-31, etapa (c) parte 2). **Aguardando aprovação do usuário.** Só o que a fatia usa.
**Base (decidido):** pedido, item 8 MÍTICOS (a mecânica e o visual atuais foram reprovados; refazer a partir dos contos; **quem vê um mítico
perde sanidade e foge, entra em culto ou ataca**); item 7 (cada ser é um só: **Dagon é um, Abissal é outro**; um clique põe um); fatia
(o Dagon, um só, do conto, com perda de sanidade); **sprite aprovado**: peixe musculoso, 64×64, 8 vistas, desenhado no pixel do chão
(~61 px de chão de altura), **diferente do conto e aceito pelo usuário**.

## 1. O que o conto diz ("Dagon", H. P. Lovecraft; texto lido em hplovecraft.com, página aberta em 2026-12-31)
- O narrador, oficial de carga de um navio tomado por um corsário alemão no começo da Grande Guerra, foge num bote e acorda encalhado numa
  **planície de lodo negro** que subiu do fundo do Pacífico, cheia de peixes mortos.
- Sobe um morro, vê um abismo com água no fundo e, do outro lado, um **monólito** com hieróglifos de bichos do mar e baixos-relevos de
  seres "damnably human in general outline", de mãos e pés com membranas, olhos saltados, **adorando num santuário** e matando uma baleia.
- Da água sobe, em silêncio, a criatura: "Vast, Polyphemus-like, and loathsome"; ela **abraça o monólito** com "gigantic scaly arms",
  curva a cabeça e faz sons medidos.
- Ele foge em delírio, cantando e rindo ("I think I went mad then"); é resgatado e ninguém acredita. Fica viciado em morfina, vê a coisa à
  noite, sobretudo com a lua minguante, teme que ela volte do mar — e o conto acaba com "The window! The window!".
**O que o jogo tira daí:** Dagon **não caça nem destrói cidade**; ele **aparece**, vai ao seu **monólito**, e **o que ele faz é ser visto**. O
estrago é na cabeça de quem vê. Ele vem do mar e volta para o mar. Com lua minguante, volta mais (proposta a partir do conto).

## 2. Para que serve no jogo
Um susto raro e inesquecível no meio de uma vida comum: a aldeia da costa vê a coisa subir da água; uns correm, uns ficam olhando e no
ano seguinte há um culto no monólito; uns jovens pegam lanças. **Não é um monstro de combate**: é um acontecimento que muda um povo.

## 3. Como aparece (proposta; escolha D-1 entre as perguntas)
- **Por deus** (decidido: um clique põe um): o jogador toca no mar perto de uma costa; Dagon sobe ali. Um só no mundo: tocar de novo o move.
- **Sozinho** [proposta]: só onde já existe um **monólito** (objeto do menu Míticos, ou um que Dagon deixou), em noite de lua minguante,
  com chance de **1 em 20 por ano** por monólito na costa. Na fatia o jogador pode desligar o aparecimento sozinho.
- **Sobe do lodo**: onde ele sobe, a beira do mar vira **lodo negro** com peixes mortos por uma estação (marca visual; o jogo desenha).

## 4. O que faz (uma visita; números [proposta])
1. **Sobe** da água, devagar (~10 s de tela), e anda até o monólito mais perto na costa. Se não há, **ergue um** na beira (fica no mundo) — [proposta] de jogo: **isso não está no conto** (lá o monólito já existe); serve para o Dagon posto por deus num mundo sem monólito.
2. **Abraça o monólito** e fica ali **uma noite** (no tempo de perto, pela regra da `pessoas.md` 5) fazendo os sons (som sintetizado grave).
   **Quanto dura na tela (Q2 = a, respondida em 2027-01-01):** a visita na tela segura o mundo no ritmo **bem perto**. Com o tempo novo
   (2027-01-01: 1 dia em 2 min, 1 min ou 30 s), **a noite (12 h) dura 60 s em 1×, 30 s em 2× e 15 s em 4×** (antes, ~2 min); o escuro na
   tela, se seguir os 30% de hoje, 36 / 18 / 9 s. Subir da água: 10 / 5 / 2,5 s. É curta: **pergunta T1** (bloco 5), com as opções em
   `docs/resumo/tempo-novo-contas.md` 9. O lodo "por uma estação" é marca no mundo: na aldeia em 1× fica ~90 s (3 meses); bem perto, horas.
3. **Volta para o mar** ao amanhecer, ou antes se for ferido (seção 6). **Não mata ninguém de propósito**; quem está no caminho é
   empurrado (morre só se cair na água funda ou for pisado, chance baixa, proposta 5% por pessoa no caminho).

## 5. A sanidade (decidido: foge, culto ou ataca)
- **Quem vê:** pessoa com Dagon na linha de vista (até ~30 células de chão, proposta), de dia ou à luz do fogo; de noite sem luz, metade.
- **Perda:** sanidade de 100 a 0. Ver Dagon tira **30 a 60** (sorteado pela pessoa); cada noite de lua minguante depois, quem já viu perde
  mais 2 (o narrador vê a coisa à noite). Volta devagar: +5 por ano em paz, +10 com família por perto.
- **O que a pessoa faz** na hora, pelo que sobrou e pelo jeito dela (ambição, crença, coragem; tudo da semente da pessoa):
  | Reação | Quando | O que acontece |
  |---|---|---|
  | **Foge** | a maioria; sanidade abaixo de 70 | corre para longe da costa por 1 dia; pode abandonar a casa (10%); medo alto por anos; não trabalha perto do mar |
  | **Culto** | sanidade abaixo de 40 e crença fraca ou "culto aos míticos" na região | passa a ir ao monólito nas noites de lua minguante; grupo de culto cresce; liga com a religião "culto aos míticos" do pedido (nasce sozinho em qualquer era) |
  | **Ataca** | poucos; coragem alta ou soldado; sanidade acima de 40 | pega a arma e vai para cima (seção 6) |
  | **Enlouquece** | sanidade 0 | vira notável; para de trabalhar; pode morrer (10% ao ano; o conto acaba assim) |
- **Crônica que chama** avisa ("Algo subiu do mar em Porto Velho") e o "por quê?" guarda quem viu e o que fez (`cronica.md`).

## 6. Atacar Dagon (proposta)
- Medieval: lança e espada **não matam** Dagon de uma vez. Ele tem **vida de 40 acertos** (usa a regra de acerto da guerra, 4.8.1; cada
  acerto tira 1). Com **10 acertos**, ele volta para o mar antes do amanhecer. Matar é possível, mas raro: proposta de 40 acertos numa visita só.
- Dagon **revida só em quem o fere**: golpe de braço a cada 2 s, acerto 50%, mata (um acerto mata, regra dos humanos).
- **Conta que não fecha (achada em 2027-01-01, não muda com o tempo novo):** os golpes contam em tempo de mundo. Com lança a 2% a cada 2 s, uma
  noite de 12 h dá ~430 acertos por lanceiro: os 10 e os 40 saem com um só. E lutar na tela é batalha (1 s/s), o que faria a noite durar 12 h
  de tela. **Pergunta T1** (bloco 5); não compensei os números.
- **Morto:** o corpo fica na praia por 1 ano (marca, peixes mortos), e o culto daquela costa vira luto ou cresce (50/50). Ele não volta.

## 7. O que fica
O **monólito** na costa (permanente; lugar de culto); **lodo negro** por uma estação; pessoas com sanidade baixa e medo do mar por anos;
talvez um culto; notáveis ("a que viu e não fugiu"); na Crônica, a história da visita com as visitas seguintes ligadas.

## 8. Custo de desempenho
Um ser só, um objeto, uma conta de linha de vista para quem está na tela (centenas) a cada 1 s: desprezível. De longe, a sanidade é um número
por pessoa no nível 1 (1 byte a mais).

## 9. Sprites
Aprovado: Dagon parado, 8 vistas. **Faltam** (o usuário gera pelo método em vigor, com a folha anexada): subir da água (ou o jogo faz o
corte da água sobre o parado, sem quadro novo — proposta barata), **andar** (passo A), **abraçar o monólito**, golpe, golpeado, morto;
**monólito** (base nova, no pixel do chão; objeto do menu Míticos); o lodo e os peixes mortos podem ser efeito do jogo.

## 10. Contradições
- **Código:** `src/world/species.ts` tem "Dagon e os Abissais" como um ser só e `src/data/mythics.ts`/`ecology.ts` dão poderes que foram
  **reprovados** (pedido, item 8). Substituição.
- **Conto × sprite:** a criatura do conto é quase humana, de escamas; o sprite é um peixe musculoso — **aceito pelo usuário**; a mecânica
  segue o conto, a aparência segue o sprite.
- **Abissal** (o ser quase humano dos baixos-relevos) é outro ser (decidido) e **não** entra na fatia.
