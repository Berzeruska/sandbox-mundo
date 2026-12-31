# Teste da ferramenta de sprites (`scripts/sprites/receber.py`) — 2026-12-31

Testador. Nada foi consertado nem editado. Entradas sintéticas (retângulos com contorno, não sprites) e saídas ficaram só em
`/tmp/claude-1000/s/514145780211/scratchpad/teste-ferramenta/` (`in/` entradas, `o/` saídas, `out/*.log` logs, `gen/` geradores).
O `importar` sempre rodou com `--destino` no scratchpad. Abaixo, `S=/tmp/claude-1000/s/514145780211/scratchpad/teste-ferramenta`,
`R=scripts/sprites/receber.py` (rodado da raiz do projeto ou de `$S`) e `C="--chao $S/o/ok/_chao/chao-Grassland.png"`.

## Integridade (conferida)
- `~/Downloads/*.zip` e `~/Downloads/*.gif` (3 arquivos: `fa62c21d…`, `323f692b…`, `6258aeda…`): sha256 **iguais** antes e depois de tudo.
- `assets/sprites/` (28 arquivos): sha256 **iguais** antes e depois, inclusive depois do `conjunto` nas três bases.

## Testes unitários
`PYTHONDONTWRITEBYTECODE=1 python3 -m unittest scripts/sprites/test_receber.py` → **Ran 42 tests in 31 s, OK**.
(Rodei duas vezes sem querer: na primeira, o `tail` cortou a linha do resumo.)

## Conjunto das três bases aprovadas
```
python3 scripts/sprites/receber.py conjunto --ser humano-base=assets/sprites/pessoas/humano-base \
  --ser mulher-base=assets/sprites/originais/mulher-base/Idle_rotations_8dir.gif \
  --ser cervo-base=assets/sprites/bichos/cervo-base --saida $S/conjunto
```
- Saiu com código 0, em **4,75 s** e 185 MB, gerando o chão com `chao.ts`. Folha: `$S/conjunto/folha-conjunto.png` (2263×1900).
  Nas três escalas, a proporção entre homem, mulher e cervo se mantém (30/29/44 → 18/17/26 → 9/9/12).
- Avisos: humano 10, mulher 18, cervo 15. Os mais comuns são as **cores perdidas** contra a paleta provisória (de 27 a 46 % dos pixels
  por direção; o pior é #879fab → #c6cebf, ΔE 23,6). Também aparecem: norte com 29 px; na mulher, "contorno preservado fora da paleta
  #391918"; no cervo, pé desnivelado em SE/SO (8 px) e L/O (5 px), o mesmo defeito que a decisão de 2026-12-31 aponta; e a redução forte.
- Olhando a folha: no 2x, o rosto do humano fica quase todo escuro e a galhada do cervo vira uma mancha preta. No "atual", o cervo vira
  um traço vertical e os humanos viram silhuetas pretas. Isso está nos limites conhecidos, mas pesa na escolha do tamanho.

## Defeitos

### D1 — Imagem de IA de 1024×1024 sai vazia sem aviso (ALTA)
`python3 $R in/ia1024.png --tipo humano-base --saida o/ia1024 $C`. A entrada é uma figura 32×32 ampliada ×32 com vizinho mais próximo
sobre fundo rosa, ou seja, o formato típico de Gemini e GPT.
- O que aconteceu: "folha de 1024×1024 cortada em 1024 quadros de 32×32". Cada quadro é uma cor lisa, então todos viram fundo
  ("0 px de figura") e o resultado é "Nada para montar.". **Saída 0, nenhum aviso, só o relatorio.txt.**
- Com `--pixel 32` acontece a mesma coisa: a ferramenta corta em quadros do mesmo jeito.
- Com `--quadro 1024x1024`, a imagem é tratada como 1:1 ("imagem pequena (1024×1024)") e sai uma figura de 896 px de altura. Aí só
  há o aviso de altura.
- Só funcionou com `--quadro 1024x1024 --pixel 32`.
- O que devia: qualquer imagem divisível pelo quadro do tipo (32 e 48 dividem 1024, 2048 etc.) deveria ser tratada como uma figura
  ampliada, e não como folha de quadros. No mínimo, a ferramenta deveria avisar e sair com erro quando todos os quadros ficam vazios.

### D2 — Imagem de 4000×4000 gasta 6,4 GB de RAM e gera 15 627 avisos (ALTA)
`python3 $R in/grande.png --tipo humano-base --saida o/grande $C`. A entrada é uma figura ampliada ×125 sobre fundo rosa.
- O que aconteceu: a ferramenta cortou a imagem em 15 625 quadros de 32×32. Levou 55 s, usou **6,4 GB de RSS** e deu **15 627 avisos**
  ("a figura sumiu inteira"). Gerou uma `folha.png` de 824 milhões de pixels, que o próprio Pillow recusa abrir
  (DecompressionBombError). Os arquivos somam 77 MB.
- O que devia: limitar o número de quadros ou o tamanho da folha, ou recusar com uma mensagem clara. A causa é a mesma do D1.

### D3 — Grade errada num eixo, sem aviso de pixel não quadrado (MÉDIA)
`python3 $R in/ia1000.png --tipo humano-base --saida o/ia1000 $C`. A entrada é a mesma figura ampliada para 1000×1000: pixel de
31,25 nos dois eixos.
- O que aconteceu: a grade achada foi "31.23 × 33.73", com nota 1,00/0,98, e o resultado ficou com 32×30 pixels de arte. A figura saiu
  com **26 px de altura em vez de 28**: perdeu 2 linhas (312 px de figura em vez de 336).
- Os avisos foram só "altura foge da esperada" e a redução forte. Não houve aviso de "pixel não quadrado", que o LEIAME promete.
- O que devia: achar 31,25 × 31,25, ou ao menos avisar quando os dois eixos diferem 8 %.

### D4 — Contorno refeito no 2x e no "atual" com a cor crua, fora da paleta (MÉDIA)
Visto nas bases reais (`$S/conjunto/*/…-sul.png`), conferindo as cores de saída contra `paleta-provisoria.hex`:
- humano: no original, o contorno vira #100a07 (da paleta). No 2x e no atual, sai **#000000**, que não está na paleta.
- mulher: no atual, o contorno sai **#000100**. É justamente o preto trocado pelo GIF, que a etapa 2b devia ter juntado.
- cervo: no atual, o contorno sai **#030202**.
- O mesmo acontece no sintético: `python3 $R in/gif8t.gif --tipo humano-base --saida o/g8t $C` dá #100a07 no original e #000100 no atual.
- O que devia: o contorno refeito deveria usar a mesma cor da paleta usada no original. Hoje, um mesmo ser tem contornos de cores
  diferentes conforme a escala, e o "atual" tem cores fora da paleta comum. O relatório não avisa.

### D5 — Ser encostando na borda perde o contorno inteiro sem aviso (MÉDIA)
- `python3 $R in/borda-rosa.png --tipo humano-base --saida o/bordar $C`: fundo rosa, figura com contorno preto encostando no topo e
  no pé. O fundo foi lido como "xadrez ou 2 tons: #ff00ff, #000000". Com isso, **todo o contorno preto sumiu**: 420 px de figura,
  só o miolo, com "sem contorno". A ferramenta respondeu "Sem avisos."
- `python3 $R in/borda.png …`: figura opaca de 32×32 até a borda. O contorno da borda (124 px) virou fundo. Também "Sem avisos"; nem
  o aviso "encosta na borda" apareceu.
- O que devia: avisar quando a cor tomada como fundo é a cor do contorno, ou quando a figura toca a borda antes de tirar o fundo.

### D6 — Arquivo vazio, corrompido ou que não é imagem quebra com traceback (MÉDIA)
Todos saem com código 1 e um traceback do Pillow, sem mensagem legível:
- `python3 $R in/vazio.png …`: UnidentifiedImageError.
- `python3 $R in/corrompido.png …` (PNG cortado ao meio): OSError "image file is truncated".
- `python3 $R in/texto.png …`: UnidentifiedImageError.
- `python3 $R in/vazio.zip …` e `in/aninhado.zip …` fora do `importar`: UnidentifiedImageError (zip só vale no `importar`, mas a
  mensagem não diz isso).
- O que devia: uma mensagem curta ("não é imagem: X") e seguir com as outras entradas.

### D7 — `importar` copia arquivo não reconhecido e quebra no meio, sem log (MÉDIA)
`python3 $R importar "in/Idle_rotations_8dir(1).gif" "in/pasta com espaço ação" in/naoexiste.zip in/texto.png --tipo pessoas --ser "ser (1)" --destino $S/dest`
- O que aconteceu: `texto.png` (texto com extensão .png) **foi copiado** para `originais/ser (1)/` e para `pessoas/ser (1)/`. Depois a
  ferramenta quebrou em `describe_image` (traceback, código 1). Como a lista do que foi copiado só é impressa no fim, o usuário não vê
  nada do que já foi feito.
- O que devia: segundo o LEIAME, arquivo não reconhecido não é copiado (`NÃO RECONHEÇO`), e o log sai mesmo quando há erro.

### D8 — Arquivo inexistente, figura vazia ou toda fundida com o fundo dão "Nada para montar" com código 0 e sem aviso (BAIXA)
- `python3 $R in/naoexiste.png …`: só "Nada para montar.", com saída 0. Não diz que o arquivo não existe, e o LEIAME diz que isso
  "vira aviso". No `importar`, o mesmo caso sai certo ("NÃO EXISTE", código 2).
- `in/transp.png` (toda transparente) e `in/um.png` (1×1): "Nada para montar.", com código 0 e sem bloco AVISOS.
- `in/rosarosa.png` (fundo rosa e figura rosada sem contorno): o fundo foi lido como "2 tons #ff00ff, #f03ce6" e a figura sumiu
  inteira. Também não há bloco AVISOS e o código é 0. No D2, o mesmo caso gera o aviso "a figura sumiu inteira"; aqui, não.
  (Limite conhecido do LEIAME. A falha é só não avisar.)
- O que devia: avisar e sair com código diferente de 0.

### D9 — Zip vazio aceito em silêncio; `--ver` diz que PNG corrompido está OK (BAIXA)
- `python3 $R importar in/vazio.zip --tipo pessoas --ser teste --destino $S/dest`: copia o zip e diz "extraído: 0 arquivo(s)", sem
  aviso. `importar --ver in/vazio.zip` imprime só o nome.
- `importar --ver in/corrompido.png` mostra "32×32 RGBA", como se estivesse bom, porque só lê o cabeçalho.

### D10 — Zip com pasta dentro de pasta tira só um nível (BAIXA)
`python3 $R importar in/aninhado.zip --tipo pessoas --ser teste --destino $S/dest` (zip com `a/b/c/rotations/*.png`).
- Resultado: `pessoas/teste/b/c/rotations/*.png`. Só o primeiro nível sai, e a pasta do ser fica com `b/c/` sobrando.
- Rodar de novo não duplica ("já estava"), e isso está certo.

### D11 — GIF de 1 quadro não avisa; o cervo reduzido troca a ordem das alturas (BAIXA)
- `in/gif1t.gif`: o GIF de 1 quadro é aceito sem o aviso "esperava 8 direções". Com 7 e 9 quadros, o aviso aparece e os nomes viram q1…
- No cervo, as alturas no original são sul 44 e sudeste 43. No "atual", saem **sul 12 e sudeste 13**: a direção mais baixa fica mais alta.
  Leste e oeste, com 42, saem com 11. É arredondamento da redução, mas a diferença entre as direções sobe de 2 px em 44 para 2 px em 12.

## O que funcionou
- Caminho com espaço e acento, e `(1)` no nome, tanto na entrada quanto na saída (`"in/pasta com espaço ação/coração (1).png"`,
  `--saida "o/saída com espaço"`, `"in/Idle_rotations_8dir(1).gif"`): tudo certo.
- GIF com 7, 8 e 9 quadros, com transparência: separa, nomeia e avisa da contagem errada.
- 8 direções com alturas muito diferentes (31, 9, 31, 21, 5, 31, 16, 31): avisa, usa o mesmo pé e não corrige.
- Pretos quase iguais (0 a 6 por canal): 74 pixels juntados, 5 cores → 2.
- Fundo rosa com figura rosada **e** contorno preto: avisa "72 px da beirada ainda parecem fundo" e "cor perdida ΔE 93,7".
- `--tipo` inexistente dá mensagem clara. `importar` sem `--tipo`/`--ser` dá erro claro. `importar` de arquivo inexistente dá
  "NÃO EXISTE", código 2. `--destino` existe e foi respeitado.
- Paleta vazia ou inexistente: para com erro (ValueError "paleta vazia" / FileNotFoundError), mas com traceback em vez de mensagem curta.
- Tempo: entradas de 32×32 levam de 0,2 a 0,4 s; 1000×1000 leva 6,5 s; 1024×1024 com `--quadro --pixel` leva 4 s.

## Veredito
**Para o humano base do PixelLab (32×32, 8 direções, alfa), a ferramenta está pronta para gerar a folha de aprovação.** O conjunto
roda em 5 s, não toca nas bases nem em `~/Downloads`, mantém a proporção e avisa o que deve. Antes de usar a saída de 2x e "atual"
como sprite, falta corrigir o D4 (contorno fora da paleta e de outra cor que o original).
**Não está pronta para imagens de Gemini e GPT** (1024×1024 e afins): D1 e D2 fazem a figura sumir em silêncio ou estourar a memória,
e o D3 corta linhas. Os D5 a D7 são de robustez e afetam os próximos seres, não o humano base já aprovado.

## Reteste (2026-12-31, depois das correções do programador)
Refiz os casos com as mesmas entradas de `$S/in/`. As saídas estão em `$S/o2/` e os logs em `$S/out2/`. Não rodei o `conjunto`. O cervo
foi rodado no modo de um ser só, lendo `assets/sprites/bichos/cervo-base`.
- `~/Downloads` e `assets/sprites` continuam com os mesmos sha256.
- Os testes unitários passam: 54 testes, OK, em 53 s.

| Defeito | Situação | O que vi agora |
|---|---|---|
| D1 1024×1024 | **fechado** | Não corta mais. A grade dá 32,00 × 32,00, a figura tem 336 px e as cores estão todas na paleta. Leva 7,4 s e 304 MB. |
| D2 4000×4000 | **fechado** | É recusada em 0,13 s com "imagem grande demais", código 2, sem gerar folha. |
| D3 `ia1000.png` | **fechado** | Reproduzi com o mesmo arquivo. A grade agora é 31,23 × 31,23, saem 32×32 pixels de arte e a figura volta a ter 28 px (336 px, sem perder linha). A ferramenta avisa "os dois eixos deram pixel diferente (31.23×33.73)". |
| D4 contorno fora da paleta | **fechado** | No `gif8t`, `quasepreto2`, `ia1000`, `ia1024` e no cervo base, nenhuma cor fica fora da paleta, em nenhuma escala. |
| D5 ser na borda | **fechado** | `borda-rosa`: a figura fica inteira (512 px, contorno incluído) e aparece o aviso "encosta na borda… ou perdido o contorno". `borda`: aparece o aviso "a cor tomada como fundo (#000000) é escura como contorno". |
| D6 arquivo ruim | **fechado** | Com vazio.png, corrompido.png, texto.png e vazio.zip na mesma chamada, mais ok.png, cada ruim vira um aviso curto e o ok.png é processado normalmente. |
| D7 `importar` | **fechado** | texto.png dá "NÃO RECONHEÇO… não copiei" e não é copiado. O log sai linha por linha, e o código de saída é 2. |
| D8 nada para montar | **fechado** | Arquivo inexistente, imagem transparente, 1×1 e rosa com rosado saem com código 2 e com o aviso no bloco AVISOS. |
| D9 zip vazio e `--ver` | **fechado** | "NÃO HÁ NADA no zip", código 2. `--ver` mostra "ZIP VAZIO" e, para o PNG corrompido, "NÃO É IMAGEM". |
| D10 zip aninhado | **fechado** | Os arquivos vão para `pessoas/t2/rotations/*.png`, sem o `b/c/` sobrando. Em `originais/`, o zip extraído mantém a estrutura original. |
| D11 GIF de 1 quadro e ordem das alturas | **fechado** | Aparece o aviso "GIF com 1 quadro só". No cervo, as alturas 44/43/42 viram 26/25/25 na escala 18 e 18/18/17 na escala 12, sem trocar a ordem. |

### Defeitos novos ou que sobraram
- **N1 (baixa): a mensagem do limite diz um número menor que o real.** O código usa `MAX_PIXELS = 2048*2304` (4,72 milhões), mas a
  mensagem diz "o limite é 4 milhões" porque arredonda para baixo. Um 2048×2048 (4,19 milhões) passa, embora a mensagem dê a entender
  que não passaria. Devia dizer "2048×2304" ou "4,7 milhões". O LEIAME diz ~4,7, que está certo.
- **N2 (baixa): imagens perto do limite ainda pesam.** `in/ia2048.png` leva 22,7 s e usa 1,1 GB, e `in/ia2000.png` leva 25 s e usa 1,05 GB.
  Os dois resultados saem certos (grade de 64 e de 62,5). Não trava, mas consome bastante memória no notebook.
- **N3 (baixa, já existia): paleta vazia ou inexistente ainda dá traceback.**
  `python3 $R in/ok.png --tipo humano-base --saida o2/pv --paleta in/paleta-vazia.hex` dá ValueError com traceback, em vez de uma
  mensagem curta como as outras do D6.
- **Opção 7:** a escala `opcao7` sai como 1× e o relatório diz "pixel do ser = meio pixel do chão". Na folha de um ser só (cervo),
  o painel "lado a lado" mostra o chão mais grosso que o sprite, como o LEIAME descreve. Nos painéis "no chão" de cada escala, não
  consegui confirmar a olho se o chão também está a 2 px por pixel. Não medi e não sei dizer se está certo. A opção 7 quebra a regra
  "um só tamanho de pixel" do M3-estilo.md e precisa da confirmação do usuário (o LEIAME avisa isso).
- As escalas mudaram de nome (`original`/`2x`/`atual` viraram `opcao7`/`18`/`12`), e o fator da menor passou de 0,3 para 0,4. O LEIAME
  e o `tamanhos.json` estão de acordo entre si. Não conferi se isso corresponde a uma decisão registrada em `docs/decisoes.md`.

### Veredito do reteste
Os onze defeitos (D1 a D11) estão fechados. Sobram três defeitos baixos (N1 a N3), e nenhum impede o uso. A ferramenta está pronta para
o humano base e agora também para imagens de IA de até ~4,7 milhões de pixels.
