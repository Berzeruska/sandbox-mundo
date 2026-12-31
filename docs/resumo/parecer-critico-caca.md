# Parecer do crítico: caça (2026-12-31)

Revisão de `docs/mecanicas/caca.md` e `docs/resumo/caca.md`. **Veredito: passa com correções.** A regra na tela respeita
"chega, encosta, balança, dano, morre". Obrigatórias antes do usuário: 1, 2, 3, 5, 7, 8, 11, 14, 18, 19, 20.

## Contas
1. **Alta.** "Rende ~378, comem ~195, sobram ~100" não fecha: 378 − 195 = 183; os ~100 são um teto de 30% escolhido à mão; os 378 incluem 44 dos próprios caçadores. Presas rendem ~332.
2. **Alta.** O urso (100 × 1/4 por ano = 25 presas) ficou fora: caçadores comem ~221; com os ~100 dos humanos, ~322 de 332 (97%). "Cabe, com folga" é falso.
3. **Alta.** "Chance de filhote por fêmea adulta = crescimento" corta o rendimento à metade (~166 < 221): os caçadores derrubam as presas. Escrever por bicho, ou dobrar, e refazer a 7.1.
4. **Média.** O total do item 8 é usado como K e como população esperada; o mundo mostraria 50–67% dos totais; o critério "até 150%" nunca é atingido.
5. **Média.** "~4 pessoas" usa a régua `meat` do código, errada para bichos grandes (elefante 4× o cervo; real 40–60×). Com carne real, ~9–10 pessoas/ano. A conclusão (a caça não alimenta a humanidade) fica de pé.
6. **Baixa.** "15 vezes" exagerado: o código tira até ~9×, e o refúgio de 20% impede a extinção.

## Contra decisão do usuário
7. **Alta.** Sugerir 2 direções para os bichos bate com o cervo aprovado em 8 direções. Tirar a sugestão; perguntar só sobre os outros bichos.
8. **Alta.** Andar, comer, cair, morto e filhote tratados como "variação nossa": a correção do item 7 libera só roupa, cor, arma e era. Levar ao usuário com 4+ opções (ele gera no PixelLab; nós desenhamos e ele aprova; poses só movendo o sprite inteiro; filhote = adulto menor; sem filhote).
9. **Média.** A opção "bicho indivíduo" reverte a aprovação do usuário de 2026-11-06 ("de longe números, de perto indivíduos") sem citá-la.
10. **Média.** Flecha e tiro na caça saem da regra "encosta e balança": avisar na opção.

## Realidade
11. **Média.** Caçadores demais para tão pouca presa (leões ~16% da massa das presas; na natureza ~1%, Carbone & Gittleman 2002). Perguntar com 4+ opções.
12. **Baixa.** Lobo caça alce e bisão; leão caça filhote de elefante; onça caça jacaré.
13. **Baixa.** Caça à baleia desde a Idade Média (bascos, séc. XI) e antes no Ártico.

## Vago ou contraditório
14. **Média.** De perto em 1× passa 1 mês por segundo, não 1 ano; em 2× e 5× a caça sai sem animação e o bicho some ("coisa que some").
15. **Média.** Alcance de visão escrito de dois jeitos; falta a velocidade do caçador; medir em células, não em pixels (a escala do 7a não foi escolhida).
16. **Baixa.** Conta de quadros errada (10 de adulto, não 11); falta voo da águia.
17. **Baixa.** Região de 4×4 blocos dá alvo fracionário para espécies raras.
18. **Média.** Pergunta do cardume com 3 opções (regra 14 pede 4 a 6).

## Teste do corpo ligado
19. **Alta.** Vizinhança de 4 pode reprovar as bases aprovadas (galhada e contorno ligados pela quina). Rodar primeiro nas bases aprovadas; definir o limite de transparência.
20. **Alta.** O teste não pega pescoço dobrado (só distância); a cabeça "ponto mais alto à frente" falha no quadro de comer; vistas de frente dão falso alarme. Exigir caixa ou máscara da cabeça e dizer que o ângulo só a folha pega.
21. **Média.** O teste "toca a linha do pé" não pega as patas de trás 4 px acima: cada pata a no máximo 1 px da linha.

## Desempenho e ordem
22. **Baixa.** Barato; teleporte de bicho preso é feio. Segue a etapa B; não repete nada reprovado (só o item 9).
