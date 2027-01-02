# Mecânica: Crônica que chama e o botão "por quê?"

**Situação:** proposta do mecanicista (2026-12-31, etapa (c) parte 2). **Aguardando aprovação do usuário.**
**Decidido** (entrada "fatia jogável"): **aviso curto com "ir ver"** para o que é interessante; **junta acontecimentos ligados numa
história**; botão **"por quê?"**: **causa real guardada na hora do fato, em até três linhas; nunca inventada depois**.
[proposta] do orientador: poucos avisos, sem pausar nem mover a câmera sozinho, desligável.

## 1. Para que serve
O mundo é grande e o jogador olha um pedaço. A Crônica **chama** quando algo vale a pena ("A aldeia de Vau caiu", "Algo subiu do mar") e o
"por quê?" responde a pergunta que o jogador faz depois: **por que eles atacaram? por que morreu?** — com a conta de verdade, não com uma
desculpa escrita depois.

## 2. O que já existe
`src/world/chronicle.ts` (M5, CC, não aprovado): cada entrada tem ano, tipo, lugar, envolvidos e uma linha; eventos menores viram resumo da
década; painel em `src/ui/chronicle-panel.ts`. **Fica como base**; falta o aviso, a história e a causa.

## 3. O aviso (proposta)
- **O que chama** (na fatia): guerra declarada (e por quem), batalha começando (com a aldeia), aldeia tomada ou destruída, Dagon subindo,
  culto nascendo, fome que mata, morte de notável (líder, comandante, quem o jogador favoritou), nascimento de filho de notável, guerra
  fria que estoura, paz. **Não chama:** casamentos comuns, trabalho, caça de bicho.
- **Nota de interesse** (0–10) de cada tipo, com peso maior para o que envolve o que o jogador favoritou, tocou ou controlou; só chama com
  nota ≥ 6.
- **Quantos:** no máximo **1 aviso novo a cada 30 s de tela** e **3 na tela**; cada um fica **8 s** e some (fica no painel). [Tempo novo, 2027-01-01: não há mais 5×; [proposta] a regra passa a valer **longe** (1 a 4 anos/s); volta com as perguntas do bloco 6.] Em 5× ou mais,
  junta os do mesmo tipo ("3 batalhas na guerra de Vau").
- **Como é:** uma linha no canto, com ícone do tipo, e o botão **"ir ver"**. **Não pausa e não move a câmera** (só ao tocar "ir ver"; a
  câmera vai ao lugar e o tempo segue). **Desligável** inteiro ou por tipo, nas configurações.

## 4. A história (junta fatos ligados; proposta)
Um fato entra na história de outro quando **um é causa do outro** (a causa guardada aponta para o fato anterior) ou quando têm **os mesmos
envolvidos no mesmo lugar em até 5 anos**. Ex. da fatia (Idade Média): "A terra do rio" = incursão de Alto leva o rebanho → tensão sobe → golpe limitado →
batalha do Vau → golpe falha → guerra aberta → paz. (A 1ª versão dava um exemplo de fora da era medieval.) No painel, a história aparece como uma lista com título (o fato mais forte) e "ver todos". O aviso novo de uma história
que já existe diz "continua: …".

## 5. O botão "por quê?" (decidido; como guardar é proposta)
- **Cada fato guarda a causa no instante em que acontece**, pelo próprio código que o decidiu — não há texto gerado depois.
- **Até 3 linhas**, montadas por frase-modelo (como a Crônica de hoje) a partir de números guardados:
  1. **o gatilho** (o que disparou): "Tensão de Huang com Planalto chegou a 1,0 (crise)";
  2. **a escolha e os números**: "Golpe limitado valia 7,4; guerra aberta 6,7 (o líder é cauteloso)";
  3. **o que pesou de fora** (se houver): "Planalto tem o petróleo que falta a Huang para a próxima era".
- Para a morte de uma pessoa: "morreu de fome (estoque da aldeia zerado havia 2 meses)"; "golpe de lança de Bero, do povo de Vau, na batalha
  do Vau"; "enlouqueceu depois de ver o Dagon".
- **Se a causa não foi guardada** (fato antigo, de antes de existir o campo): o botão mostra "causa não registrada" — **nunca inventa**.
- **Memória:** ~3 × 80 caracteres por fato que chama (os menores não guardam causa); com ~100 fatos por ano na fatia, ~24 KB por ano. No mundo
  cheio, a medir; proposta de guardar a causa completa só dos últimos 200 anos e dos notáveis.
- **Teste:** para cada tipo de fato, um caso que confere que a causa guardada bate com os números da decisão (critério vem do desenho,
  regra do `CLAUDE.md`).

## 6. Custo
Desprezível: montar a causa é copiar números que a decisão já calculou. O aviso é interface.

## 7. Contradições
- A Crônica atual é do modo contínuo (não aprovada); o tipo `dissuasao` deixa de existir (a dissuasão caiu em 2026-12-31).
- "Sem mover a câmera sozinho" é [proposta] do orientador; o "ir ver" move a câmera só quando o jogador toca.
