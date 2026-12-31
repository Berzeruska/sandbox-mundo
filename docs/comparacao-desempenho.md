# Comparação de desempenho por marco (Firefox, notebook de desenvolvimento, cópia de produção)

A rodada que vale de cada marco (máquina parada). Metas: 60 fps; nenhum quadro > 50 ms; GPU ≤ 8 ms por quadro; recomposição ≤ 1 s;
memória ≤ 400 MB. O relatório "Medir desempenho" no notebook do usuário é a verdade (regra 6); estes números são do notebook de
desenvolvimento (GPU Radeon R9 200).

| Marco | fps (todos os cenários) | pior quadro / quadros > 50 ms | GPU: pior quadro | recomposição: pior | dados do jogo |
|---|---|---|---|---|---|
| M3 (fim) | 60+ (tela mais rápida naquele dia: até 163 fps) | 94 ms / 9 (fora do código da tela) | 8,0 ms | 738 ms | ~114 MB |
| M4 | 60 | 123 ms / 1 (começo do 20×, fora do código da tela) | 7,6 ms | 776 ms | ~114 MB |
| M5 | 60 | 109 ms / 2 (idem) | 7,7 ms | 885 ms | ~114 MB |
| M6 | 60 | 84 ms / 1 (idem) | 8,2 ms (de perto na transição) | 795 ms | ~114 MB |
| M7 | 60 | 78 ms / 1 (idem) | 7,4 ms | 839 ms | ~114 MB |
| M8 | 60 | **39 ms / 0** | 7,9 ms (meio na transição) | 938 ms (1 recomposição na deriva longa) | ~114 MB |

**Leitura:** o jogo ficou do mesmo peso do M3 ao M8 apesar de povos, política, guerra, tecnologia, som, noite e formas novas: a memória
não mudou e a GPU ficou entre 7,4 e 8,2 ms no pior quadro (média bem abaixo). A recomposição mais lenta subiu aos poucos (738 → 938 ms) e
está perto do teto de 1 s: é o primeiro número a vigiar no notebook. Detalhes em `docs/medicao-m3-final.txt` … `docs/medicao-m8.txt`.
