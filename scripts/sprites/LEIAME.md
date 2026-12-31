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
   - **Cores quase iguais** (até 3 por canal) são juntadas em todas as direções de uma vez. O GIF troca o preto por (0,1,0) etc.
3. **Paleta comum.** Cada cor vira a mais próxima da paleta (distância Lab, sem pontilhado). É cor por cor, então o contorno de
   1 px não engrossa nem some. Se a figura tem contorno escuro e a paleta não tem preto perto, o contorno fica como está e o
   aviso vai para o relatório. Cor com ΔE > 8 conta como **cor perdida** e gera aviso. A paleta é `paleta-provisoria.hex`,
   tirada das cores atuais do jogo por `paleta.py` e marcada **PROVISÓRIA** (a definitiva é do usuário). Aceita `.gpl`, `.hex`
   ou PNG de amostras.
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
- A paleta é provisória, então cores perdidas são esperadas até o usuário escolher a definitiva.
- O chão da folha é um bioma liso, sem rio nem relevo. Ele não mostra a sombra do ser (o jogo desenha a sombra à parte).
- Em Python puro, uma imagem de ~1000×1000 leva uns 7 a 15 s.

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
