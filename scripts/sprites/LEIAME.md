# Ferramenta que recebe os sprites (`receber.py`)

Prepara as imagens geradas por IA (PixelLab, Gemini, GPT, qualquer uma) para o usuário **aprovar**. Nada entra no jogo por aqui:
ela só gera PNGs, uma folha de aprovação e um relatório. Usa só Python 3 e Pillow (já instalados).

## Uso

```bash
# Um ser (todas as entradas são direções/poses dele):
python3 scripts/sprites/receber.py assets/sprites/pessoas/humano-base --tipo humano-base --saida /tmp/humano
python3 scripts/sprites/receber.py mulher.gif --tipo mulher-base --saida /tmp/mulher
python3 scripts/sprites/receber.py imagem-da-ia.png --tipo cervo-base --saida /tmp/cervo --pixel 12   # força o pixel de arte

# Vários seres na MESMA escala, lado a lado (passo 7a do piloto):
python3 scripts/sprites/receber.py conjunto --ser humano-base=<entrada> --ser mulher-base=<entrada> --ser cervo-base=<entrada> --saida <pasta>

# Paleta dos aprovados, folha 3×3 do Gemini e passo oposto (ver as seções no fim):
python3 scripts/sprites/cores.py conferir
python3 scripts/sprites/folha3x3.py gerar assets/sprites/pessoas/lanceiro-medieval/passo-A --saida /tmp/folha.png
python3 scripts/sprites/folha3x3.py receber /tmp/folha-do-gemini.png --saida /tmp/novo
python3 scripts/sprites/passo.py assets/sprites/pessoas/lanceiro-medieval/passo-A --saida /tmp/passo-b --linha 25
python3 scripts/sprites/provas.py      # refaz as imagens de prova em docs/sprites/ferramenta-2/

# Copiar para o projeto SÓ o que for indicado (nunca varre ~/Downloads; nunca apaga, move ou altera a origem):
python3 scripts/sprites/receber.py importar --ver ~/Downloads/arquivo.zip           # só olha por dentro (tamanho e quadros)
python3 scripts/sprites/receber.py importar ~/Downloads/arquivo.zip --tipo pessoas --ser humano-base
```

Entradas aceitas: PNG/JPG/WEBP soltos; **GIF de 8 quadros** (cada quadro é uma direção, na ordem sul, sudeste, leste,
nordeste, norte, noroeste, oeste, sudoeste; não é animação); folha de quadros fixos (`--quadro 32x32`); a **pasta do PixelLab**
(`metadata.json` + `rotations/`); e, no `importar`, **zip**. O zip é copiado para `assets/sprites/originais/`, extraído ali e
organizado em `assets/sprites/<tipo>/<ser>/`. Arquivo igual não duplica. Nome igual com outro conteúdo ganha `-2`. Arquivo que a
ferramenta não reconhece não é copiado (`NÃO RECONHEÇO`). Pasta vazia ou arquivo que não existe vira aviso, e nada é inventado.

Saída (em `--saida`): `<ser>-<escala>-<direção>.png` (um por escala e direção), `folha.png`, `relatorio.txt` e `_chao/` (o chão
usado). O `conjunto` também grava `folha-conjunto.png` e `relatorio-conjunto.txt`.

## O que cada etapa faz

1. **Tira o fundo.** Se a imagem já vem transparente, usa o alfa (alfa binário: 0 ou 255). Se não, inunda o fundo a partir das
   bordas: fundo liso (rosa ou qualquer cor), ruído de JPEG, xadrez de "transparência falsa" e degradê (esse só liga quando a
   borda tem 3 tons ou mais). Depois tira a **franja**: o pixel da beirada que é mistura da figura com o fundo (a borda rosa)
   sai ou volta à cor de dentro. Na pixel art já 1:1 isso fica desligado. Se ainda sobrar beirada com cara de fundo, **avisa**.
2. **Alinha à grade.** Acha o tamanho do pixel de arte (até com escala não inteira, borrão leve e JPEG) e reamostra para
   1 pixel de arte = 1 pixel, pela cor dominante do miolo de cada célula. Imagem pequena (até 64 px) ou do tamanho do quadro
   do tipo conta como já 1:1. `--pixel N` força o tamanho. Quando a grade é duvidosa, a ferramenta avisa. São avisos: pixel não
   quadrado, erro de encaixe, borrão quase do tamanho do pixel, grade num eixo só, imagem grande sem grade.
3. **Cores (paleta aprovada, regra de 2026-12-31).** Ver a seção "Paleta aprovada" abaixo: o filtro **só junta tons quase
   iguais** (ΔE 2000 ≤ 2), em todas as direções de uma vez e num passo só. Cor sem vizinha na paleta até o limite **fica como
   está** e vai para o relatório e os avisos como "cor nova". O relatório lista as maiores trocas (antes → depois, pixels, ΔE).
   `--sem-paleta` ainda junta os tons quase iguais entre si; `--limite N` muda o limite. Aceita `.gpl`, `.hex` ou PNG de amostras.
   Paleta vazia ou que não existe dá mensagem curta (N3).
4. **Tamanho.** Não há alvo por tipo. As `escalas` de `tamanhos.json` (`opcao7` = base original com meio pixel do chão, `18` = 0,6, `12` = 0,4) são **um fator
   único para todos os seres**. Assim a proporção entre homem, mulher e cervo das bases aprovadas não muda. A
   `altura_esperada` de cada tipo só serve para **avisar** quando um ser foge da proporção. A exceção é a imagem sem grade
   (resolução qualquer): ela é levada à altura esperada, com aviso (`--ajustar-altura` força isso). Para reduzir, cada pixel
   novo pega a cor que mais aparece na área dele. Com contorno, a silhueta ganha de novo 1 px de contorno.
5. **Linha do pé.** Todas as direções ficam na mesma tela, centradas, com o ponto mais baixo na mesma linha. Se um ser tem os
   pés ou patas em alturas diferentes (ex.: cervo de lado), a ferramenta **avisa e não corrige**: isso é limpeza do artista.
   Ela também avisa quando as direções têm alturas diferentes.
6. **Folha de aprovação.** No alto vêm os avisos. Depois, a faixa **antes | depois** de cada direção. Para cada escala:
   todas as direções ampliadas com grade fina, todas sobre o **chão real do jogo** em 1× e na escala de tela (4× e 8×), e as
   cores usadas. Por fim, as escalas lado a lado com barras de referência do mundo de hoje: amarela para o pinheiro (34 px),
   azul para a cabana (48 px).
   - O chão vem de `chao.ts`, que roda o `paintChunk` de `src/pixel/paint.ts` num mundo de um bioma só, com as plantas e
     sombras do banco real. A ferramenta gera esse chão sozinha (precisa de `node_modules`). Outra opção é `--chao arquivo.png`,
     por exemplo uma captura do jogo feita com `scripts/firefox/shots.mjs`.

## Testes

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest scripts/sprites/test_receber.py
```

Só usam imagens sintéticas feitas no próprio teste: retângulos com e sem contorno, ampliados com escala não inteira, borrados,
em JPEG, com fundo rosa, xadrez, degradê ou alfa, GIF de 8 quadros, zip. Nenhuma delas entra no jogo.

## Limites conhecidos

- Borrão **largo** (ampliação bilinear ou bicúbica, rampa do tamanho do pixel) muitas vezes não dá grade, ou dá a metade ou
  um terço dela. A ferramenta avisa ("sem grade" ou "borrão quase do tamanho do pixel"). A saída é usar `--pixel N`. Borrão
  leve (raio até ~1,5 px) e JPEG funcionam (testado de 5,2 a 21 px de pixel de arte).
- Pixel art 1:1 numa imagem grande (mais de 64 px, fora do tamanho do quadro) pode ser tomada por ampliada. Use `--nativa`.
- A franja só sai quando a cor da beirada é mistura do fundo com uma cor de dentro. Fundo rosa com a figura também rosada
  pode perder pixels ou gerar aviso: confira o antes | depois.
- Reduzir muito (×0,3) faz sumir detalhes de dentro (olho, linha escura entre braço e tronco). Só a silhueta tem o contorno
  refeito. A folha avisa.
- O chão da folha é um bioma liso, sem rio nem relevo. Ele não mostra a sombra do ser (o jogo desenha a sombra à parte).
- Em Python puro, uma imagem de ~1000×1000 leva uns 4 a 8 s; uma de 2000×2000 (perto do limite de 4,72 milhões de pixels,
  2048×2304) caiu de ~25 s para ~14,5 s (N2), mas ainda usa ~1 GB de memória (as listas de pixels em Python; não mexi).

## Opção 7 e correções do teste (2026-12-31)
- Escala `{"fator": f, "meio_pixel": true}`: o ser fica com o fator, mas cada pixel dele tem metade do lado do pixel do chão (2 para 1).
  A folha do conjunto desenha o chão com 2 px por pixel do chão em TODAS as escalas (mesma câmera) e abre com as escalas lado a lado
  (1×, 2× e 4×). A opção 7 quebra a regra "um só tamanho de pixel" do M3-estilo.md: só vale com a confirmação do usuário.
- D1–D11 (docs/testes/ferramenta-sprites.md): imagem de IA divisível pelo quadro não é mais cortada (só corta folha com transparência,
  até 64 quadros e sem --pixel); imagem acima de ~4,7 milhões de pixels é recusada com mensagem; eixos que diferem mais de 3% são
  reconciliados e avisados; o contorno refeito usa a cor depois da paleta; contorno escuro na borda não vira fundo e "encosta na borda"
  avisa também em figura opaca; arquivo que não é imagem (ou zip no modo normal) avisa e segue; `importar` confere cada imagem antes de
  copiar e mostra o log na hora; nada para montar sai com código 2 e com os avisos no relatório; zip vazio avisa; `--ver` lê a imagem
  inteira; pastas de embrulho aninhadas no zip são tiradas; GIF de 1 quadro avisa; a redução mantém o tamanho de cada pose (a ordem
  das alturas entre direções não troca) e avisa se trocar.

## Paleta aprovada (2026-12-31) — `cores.py`, `paleta-aprovada.hex`
- **`paleta-provisoria.hex` foi REPROVADA pelo usuário** (camisa cinza virou branca e verde-azulada, pele da mulher amarelou, cervo
  com manchas vermelhas): ela forçava cada cor para a mais perto de uma paleta tirada do jogo antigo, mesmo longe. O arquivo e
  `paleta.py` ficam guardados só como registro; nada mais os usa.
- **Regra nova:** a paleta nasce das cores dos sprites APROVADOS e cresce a cada base aprovada. Ordem de aprovação (lista
  `APPROVED` em `cores.py`): humano, mulher, cervo, casa, Dagon, interior, lanceiro, espadachim, arqueiro, comandante, passo B,
  ataque, passo A, golpeado, morto. Cada pasta só acrescenta as cores que não têm uma quase igual já na paleta; as que já estão
  nunca saem nem mudam de lugar. Hoje: 576 cores nos aprovados → **403 na paleta**.
- **"Quase igual" = ΔE 2000 ≤ 2,0.** Por quê: ΔE00 ≈ 1 é a menor diferença que um olho treinado vê entre dois retalhos grandes,
  lado a lado, com luz controlada; até ~2 só se vê olhando de perto e sabendo onde; acima de ~3 aparece num olhar comum. No sprite
  cada tom ocupa poucos pixels entre outros tons, o que esconde ainda mais. O ΔE 2000 (e não a distância Lab simples, ΔE 76) corrige
  os tons saturados e os escuros/azuis, onde a conta antiga erra. Conferido com os pares de teste de Sharma, Wu e Dalal (2005).
- **Garantia testada:** nenhum pixel de nenhum aprovado muda mais que o limite (pior caso 1,997) e a forma nunca muda
  (`test_nenhum_pixel_de_nenhum_aprovado_muda_mais_que_o_limite`). O filtro decide cada cor num passo só, medindo sempre contra a cor
  ORIGINAL, para a mudança nunca somar duas vezes.
- Comandos: `python3 scripts/sprites/cores.py paleta` (acrescenta as cores de uma base nova, depois de pôr a pasta no fim de
  `APPROVED`); `python3 scripts/sprites/cores.py conferir` (pixels mudados por aprovado e o pior ΔE).
- Prova visual: `docs/sprites/ferramenta-2/folha-cores.png` (original × filtrado sobre o chão do jogo, ampliado e em 1× e 2×, com os
  pixels que mudaram em vermelho) e `cores.txt`.

## Folha 3×3 do Gemini — `folha3x3.py`
- Arrumação: 3×3, centro vazio, fundo magenta; em cima noroeste, norte, nordeste; no meio oeste, vazio, leste; embaixo sudoeste,
  sul, sudeste. Célula = quadro + 2 (36 → 38) com o quadro no meio.
- **Ida:** `python3 scripts/sprites/folha3x3.py gerar <pasta com as 8 direções> --saida folha.png` (ampliada 9×, vizinho mais
  próximo; `--fator N`). Exemplo: `docs/sprites/ferramenta-2/ida-volta-3x3/folha-para-o-gemini.png`.
- **Volta:** `python3 scripts/sprites/folha3x3.py receber <folha> --saida <pasta> [--quadro 36]`. Acha o fator (lado ÷ 114), reduz
  cada pixel de arte pela cor exata que domina o miolo do bloco (ou a cor dominante, se houver ruído), tira o magenta, limpa a franja
  rosada da borda (só pixel rosado; pixel de cor própria nunca é tocado), junta os tons com a regra da paleta e grava
  `south.png` … `south-west.png`, `antes-depois.png` (reduzida com magenta | sem fundo | depois das cores | o que mudou: amarelo =
  franja, ciano = tons) e `relatorio.txt`. Avisa: fator não inteiro, pixel não quadrado, centro não vazio, arte na folga fora do
  quadro, célula vazia, cores fora da paleta.
- **Ida e volta:** gerar e receber (sem juntar tons) devolve pixels idênticos — testado em imagens sintéticas e nos aprovados de
  36 px; também sobrevive a reamostragem para 1024 px e a ruído leve.

## Passo oposto — `passo.py`
- `python3 scripts/sprites/passo.py <pasta do passo A> --saida <pasta> [--linha 25] [--comparar <pasta do passo B aprovado>]`.
- Sul e norte: espelha só as pernas em volta do meio delas. Outras direções: mantém a forma e troca os tons das duas pernas pela
  ordem de claridade (o tom mais claro da perna clara vira o mais claro da escura e vice-versa); o contorno não muda.
- Nunca mexe acima de `--linha` (lanceiro: 25). Abaixo dela: tira a lança (coluna fina e comprida, pela cor que ela tem onde aparece
  sozinha) e acha as pernas de baixo para cima a partir dos pés, parando quando encosta em algo fora da janela dos pés (escudo) ou
  quando as duas pernas viram uma só (barra da roupa = tronco).
- Conferência automática em todo quadro: corpo numa peça só, pés na mesma linha do passo A, nada acima da linha das pernas mudou.
- **Limites (prova com o lanceiro, `docs/sprites/ferramenta-2/passo-b/`):** sul, norte e leste ficam perto do B aprovado (sul: 8 px
  diferentes e nenhum visível; leste: só 5 px com diferença visível de cor); sudeste e sudoeste não trocam nada (a lança passa na
  frente da perna e a ferramenta não separa as duas pernas: avisa e não mexe); nordeste, noroeste e oeste ficam mais longe do
  aprovado que o próprio A (no nordeste e noroeste a perna de cima pega um pedaço do escudo; a troca por ordem de claridade não
  repete os tons novos que o B aprovado usa). O passo B gerado precisa sempre
  do olho do usuário antes de valer.
