# Fase 2 da ordem final — míticos (último bloco do M3)

Especificação curta, escrita antes do código. As decisões e as alternativas vão em `docs/revisao-final.md`.

## Regras
- **Só deus põe** (cartão Vida, como o dragão hoje). Nenhum nasce sozinho, nenhum se reproduz, nenhum envelhece.
- **Base: só o texto dos contos** (Lovecraft, 1917–1936; *Moby Dick*, 1851; o kraken das crônicas nórdicas e o poema de Tennyson, 1830).
  Nada de desenho, nome de regra ou ficha de RPG, filme ou jogo. Os poderes vêm do que o conto conta.
- **Cada um tem 5 animações:** parado, andar, atacar, poder e sumir. Usam os 10 quadros dos bichos
  (`idle`, `walk1–4`, `eat` = poder, `run1–2`, `attack`, `dead` = sumir).
- **Desenho em código, pixel a pixel**, na paleta do jogo, com contorno escuro como os bichos de terra. Os grandes são grandes:
  de 2 a 6 vezes um elefante.
- **O que depende de gente** (loucura, culto, pacto, cidade destruída) fica como gancho escrito aqui e entra no M4/M5. Sem gente
  no mundo, o poder age sobre bichos, plantas e chão.
- **Determinismo:** todo sorteio no gerador da ecologia. Efeitos no mundo saem pela lista do ano (`EcologyYear`), como o fogo do
  dragão: o núcleo os aplica como desastres. A simulação continua sem tocar no desenho.

## As criaturas (poder tirado do conto)
| Criatura | Onde vive | Conto | Poder no mundo (agora) | Gancho M4/M5 |
|---|---|---|---|---|
| Cthulhu | mar fundo | *O Chamado de Cthulhu* | Dorme no fundo; a cada poucos anos se ergue: o mar em volta se agita (tsunami na costa mais perta) e a vida do mar foge do bloco | sonhos: loucura dos sensíveis, cultos |
| Dagon e os Abissais | mar raso e costa | *Dagon*; *A Sombra sobre Innsmouth* | Peixe em fartura no bloco (cardume cresce); tomam a costa: os bichos de terra da faixa da costa fogem | pacto com vilas da costa (peixe e ouro por gente) |
| Shoggoth | qualquer terra fria ou mar | *Nas Montanhas da Loucura* | Devora tudo do bloco (bicho de qualquer espécie) e cresce: o apetite sobe com o que come | massacre de cidades |
| Coisas Antigas | gelo e montanha fria | *Nas Montanhas da Loucura* | Constroem: a célula onde ficam vira ruína ciclópica (marca de pedra que fica para sempre no chão) | ruínas que a gente acha (pesquisa) |
| Mi-Go | montanha e colina | *Um Sussurro nas Trevas* | Mineram: revelam as jazidas de metal do bloco e as gastam; levam bichos voando (somem do bloco) | levam gente; trocam metal raro |
| A Cor que Caiu do Espaço | qualquer terra | *A Cor que Caiu do Espaço* | Suga a vida: plantas e bichos do bloco definham ano a ano; deixa o "descampado cinza" (chão de cinza) e vai embora para o céu | água do poço envenena a vila |
| Nyarlathotep | qualquer terra | *Nyarlathotep* (1920) | Anda de terra em terra; os bichos o seguem e abandonam o bloco de onde ele sai | revolta e loucura das nações (M5) |
| Yog-Sothoth | qualquer lugar | *O Horror de Dunwich* | Portão: esferas furta-cor; a cria invisível anda e esmaga — rastros enormes e bichos mortos numa linha, chão revirado | casas e gado esmagados |
| Azathoth | — (no centro do caos) | *A Busca Onírica por Kadath Desconhecida*; *O Que Vem da Lua* | Caos: desastres sorteados na região por alguns anos, depois some | — |
| Dragão (novo desenho) | qualquer terra | (mito europeu) | o de hoje: caça e põe fogo | — |
| Kraken (novo desenho) | mar fundo | Tennyson, *The Kraken* | caça os grandes do mar; afunda barcos | barcos (M6/M7) |
| Baleia branca (novo desenho) | mar fundo | *Moby Dick* | caça os grandes do mar; furiosa quando ferida | baleeiros, piratas |

## Pronto quando
1. Os 12 aparecem no cartão Vida (ícone em pixel), deus põe e tira, e todos têm os 10 quadros desenhados.
2. Na vista de perto, o mítico posto aparece no lugar dele, animado (parado, andando quando muda de bloco, atacando quando
   come, poder quando o poder dispara, sumindo ao ser tirado).
3. Cada poder muda o mundo como a tabela diz, com teste no Vitest (critério do desenho: "a Cor deixa cinza onde ficou",
   "os Mi-Go revelam jazida", etc.).
4. Revisor visual por criatura (folha de quadros comparada ao estilo dos bichos), até 6 rodadas.
