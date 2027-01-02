# Mecânica: Interiores (só a casa medieval, na fatia)

**Situação:** proposta do mecanicista (2026-12-31, etapa (c) parte 2). **Aguardando aprovação do usuário.**
**Decidido** (entradas "Casa medieval e Dagon aprovados; interiores" e "Interior da casa aprovado"): as pessoas interagem um pouco com o
lugar por dentro; controlando alguém, o usuário também. O interior aparece **no mesmo lugar**: o **telhado some** ao tocar na casa ou quando
a pessoa controlada entra, e volta ao sair; **sem tela separada**. De longe ou com o telhado fechado, **nada é desenhado, só calculado de
forma simples**. O interior aprovado (PixelLab "New state", 64×64, 8 vistas) usa a mesma escala da casa [proposta]. A base de pedra do
interior tem de ficar alinhada com a da casa (o artista alinhou: `docs/sprites/limpezas/interior/notas.txt`). Templo, quartel, taverna e
loja ficam para depois.
[proposta] do orientador: só o interior da casa medieval na fatia; cama (dormir, curar), fogueira (cozinhar, aquecer), mesa (comer,
conversar), baú (guardar e pegar comida); controlando, andar até o ponto e tocar; dormir adianta até de manhã; o que acontece dentro vale no
mundo (comida do estoque da aldeia, doença passa na casa, quem se esconde na guerra pode ser achado); pontos de uso marcados, ninguém
atravessa móvel nem parede, **no máximo 4 pessoas**; vistas: casa de frente e de costas abrem a 1ª do interior, casa de lado abre a 7ª; a 5ª e
a 6ª não se usam.

## 1. Para que serve
A vida da aldeia ganha um "dentro": a família jantando na mesa, alguém doente na cama, gente escondida quando o inimigo entra na aldeia. É
onde o jogador que controla alguém sente que aquela pessoa tem casa.

## 2. Quem entra e quantos cabem
- **Quem mora** na casa (até 6 por família, `pessoas.md` 3), e **visitas** para conversar (até 1 por vez, proposta).
- **Até 4 dentro ao mesmo tempo** [proposta]: 1 em cada ponto de uso ocupado e as outras nas células de passagem. A 5ª espera do lado de
  fora da porta (célula (32,57) da vista 1) ou vai fazer outra coisa.
- **Escondidos na guerra** contam nos 4.

## 3. Os pontos e as células (do artista, `notas.txt`; coordenadas no sprite 64×64, cada pixel = 1 pixel do chão)
| Ponto | Vista 1 (frente e costas) | Vista 7 (lado) | O que faz (dentro da rotina, `pessoas.md` 4) |
|---|---|---|---|
| **Cama** | (20,41), ao pé da cama | (30,36) | **dormir** à noite; **curar**: doente deitado recupera saúde 2× mais rápido (proposta) |
| **Fogo** | (32,35), diante da lareira | (22,40) | **cozinhar** (a ração do dia rende +20%, proposta) e **aquecer** (no inverno, sem fogo, saúde −) |
| **Mesa** | banquinho (36,41); assento x34–37 y39–42 | banquinhos (22,48) e (42,48) | **comer** (manhã e fim de tarde) e **conversar** (laços +) |
| **Baú** | (44,36) | (44,36) | **guardar e pegar comida**: é a porta da casa para o **estoque da aldeia** (seção 4) |
| **Porta** | (32,53); fora, (32,57) | não aparece (a entrada é pelo lado da frente, fora do quadro) | entrar e sair |
- **Células por onde se anda** (4×4 px do chão = 8×8 px finos, cabe o pé de uma pessoa): as listadas em `notas.txt` para a vista 1 (faixas
  y35–38, 39–42, 43–46, 47–50 e a porta) e para a vista 7. **Bloqueadas:** cama e mesa; paredes fora da faixa x14–49, y35–50.
- **Caminho:** de célula em célula, vizinhas pelo lado (sem atravessar móvel nem parede); com ~25 células, a busca é instantânea.
- **Incerteza do artista:** o "baú" das duas vistas é a leitura dele do desenho; se o usuário enxergar outro móvel, troca-se o nome.

## 4. Efeitos no mundo (valem também de longe, pela conta simples)
| Efeito | De perto (telhado aberto) | De longe ou telhado fechado |
|---|---|---|
| Comida | a pessoa vai ao baú e pega a ração do dia: sai do **estoque da aldeia** (não há estoque da casa, proposta; simples) | o nível 1 desconta as rações por mês |
| Dormir | na cama, à noite | conta como dormiu |
| Doença | passa entre quem dorme na mesma casa: **15% por semana** por doente (proposta) | mesma chance, no passo do mês |
| Frio | sem fogo no inverno, saúde −1 por semana | idem |
| Escondido na guerra | quem não luta, com inimigo na aldeia, vai para casa e fica; o soldado inimigo que passa pela porta **acha** cada escondido com **30%** (proposta) e, achado, vale a regra da guerra (um acerto mata; ou prisioneiro, G12) | o mesmo sorteio, no passo |
| Fogo na casa (guerra, raio) | quem está dentro sai ou morre (proposta: 50% se não sair em 10 s) | idem |

## 5. Controlando alguém (decidido que o usuário interage; como, proposta)
- Entrar: tocar na porta, ou andar até ela. O telhado some; ao sair, volta.
- **Andar até o ponto e tocar**; a pessoa faz a ação daquele ponto (dormir, cozinhar, comer, conversar com quem está na mesa, pegar comida).
- **Dormir adianta até de manhã** [proposta]: o relógio corre até o nascer do sol e volta ao ritmo de antes. **Atenção:** a 1 dia por segundo
  (controlar ser, decidido) isso quase não muda nada; só faz sentido se o tempo de perto for mais lento (`pessoas.md` 5, escolha P-1).
  **Resolvido (Q1 = d e tempo novo, 2027-01-01):** dentro de casa e controlando é **bem perto**, 1 dia em 2 min, 1 min ou 30 s; cada 6 h de
  sono puladas poupam 30 / 15 / 7,5 s de tela (`docs/resumo/tempo-novo-contas.md` 3).

## 6. Vistas e o problema do interior mais largo que o térreo
- Casa de frente (vista 2) e de costas (vista 5) abrem o **interior 1**; de lado (vista 7), o **interior 7**. As vistas 5 e 6 do interior não
  se usam (a parede tapa o cômodo). Alinhamento feito pelo artista: frente (0,0), lado (0,−1), costas (+1,0).
- **Problema registrado (não se resolve movendo):** de frente, as **paredes do térreo da casa vão de x 17 a 47 (31 px)**, mas as do
  **interior 1 vão de 10 a 53 (44 px)**. Ao sumir o telhado, a casa **"alarga" ~6–7 px de cada lado** (o interior ocupa o tamanho do
  beiral). De costas a diferença é menor (39 contra 44); de lado, quase nada (38–39 contra 39). Escalar é proibido (estraga o pixel).
  Opções na escolha I-1 abaixo.

**I-1. O interior de frente mais largo que a casa.** (a) aceitar: o interior ocupa a área do beiral (quem olha vê a casa "abrir") · (b) o
usuário gera de novo o interior de frente no PixelLab com a largura do térreo **⭐** (fica certo; custa gerações da cota) · (c) usar o
interior 7 (lado) para todas as vistas da casa, que quase coincide · (d) ao abrir, o jogo desenha por cima das bordas a sombra do beiral
(o interior fica com a largura do telhado, sem "pular") · (e) o artista corta as bordas do interior até a parede do térreo, mostrando antes e
depois (limpeza, não redesenho). Custo: (a) nenhum; (b) tempo e cota do usuário; (c) nenhum, mas a casa de frente abre vista de lado; (d)
pequeno; (e) pequeno, e pode cortar móvel (a cama está em x 14–23, fora do térreo de 17 a 47 — **a cama ficaria cortada**, então (e)
provavelmente não serve).

## 7. O que pode dar errado
| Problema | Defesa |
|---|---|
| A casa "pula" ao abrir | alinhamento do artista; o teste visual na folha; I-1 para a largura |
| Gente atravessando móvel | só anda nas células; teste que confere caminho |
| 5ª pessoa presa na porta | espera fora até 10 s; depois vai fazer outra coisa |
| Perto ≠ longe | todo efeito da seção 4 usa o mesmo sorteio nos dois; o desenho não sorteia nada |

## 8. Custo de desempenho
Só a casa aberta é desenhada por dentro (1 por vez, proposta: abrir outra fecha a anterior); até 4 pessoas, ~25 células. Desprezível.

## 9. Sprites
Aprovados: casa (8 vistas) e interior (8 vistas). Faltam: pessoa **deitada** (dormir/doente), **sentada** (mesa), **agachada** (fogo, baú) —
pelo método em vigor; o fogo aceso pode ser efeito do jogo.

## 10. Contradições
- "Dormir adianta até de manhã" × controlar ser a 1 dia por segundo (decidido, item 8): seção 5 — resolvida em 2027-01-01 (bem perto).
- Interior 1 mais largo que o térreo: seção 6.
