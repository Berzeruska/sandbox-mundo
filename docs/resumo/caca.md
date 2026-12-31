# Resumo para aprovar: Caça e briga de bicho

Documento completo: `docs/mecanicas/caca.md`. Situação: **proposta, aguardando sua aprovação**. Nada vira código antes.

## A ideia em 5 linhas
- **Regra única e curta** (sua decisão): vê a presa → chega perto → **encosta** → **balança** (golpe de 0,5 s) → a presa perde vida e pisca →
  morre deitada, inteira → o caçador come ao lado. Perseguição de no máximo 3 s; a presa arisca foge reto, a brava revida.
- **Vida em golpes:** lebre 1, cervo 2, zebra 3, bisão 4, elefante 6. Leão mata zebra em ~1,5 s depois de encostar.
- **Caçador precisa de 1 presa a cada 3 anos;** 3 anos sem comer, morre. **Piso:** ninguém (bicho ou gente) caça uma espécie numa região
  abaixo de 40% do alvo. Abaixo do piso nascem o dobro. É o que segura 1000 anos sem extinção com totais tão pequenos.
- **A guerra não usa nada disto.**
- **Nenhum pescoço quebrado:** todo quadro desenhado inteiro (nada de montar cabeça e corpo na hora, nada de girar sprite), e um **teste
  automático** em todo bicho × direção × quadro: uma peça só (sem ligação só pela quina), cabeça ligada por ≥ 2 pixels, pescoço do mesmo
  tamanho (±2 px), corpo do mesmo tamanho (80–120%), pé no chão. A ferramenta de receber sprites recusa e mostra o defeito.

## A conta que muda tudo
Com os seus totais (3.760 bichos de terra), a fauna inteira rende **~378 bichos por ano**; os caçadores bichos comem ~195; sobram **~100
por ano para os humanos no mundo todo**. Um cervo dá ~24 kg de carne ≈ **13 dias de uma pessoa** (fontes no documento). Ou seja: a caça
alimenta **~4 pessoas por ano** no mundo. Hoje o código tiraria **15 vezes** o que a fauna nova rende e acabaria com os bichos em poucos
anos. **Conclusão:** a caça não pode ser a comida da humanidade; ela vira tempero, couro e começo de história (bando, Pré-História).

## Sprites por bicho (por direção)
11 quadros de adulto (parado, andar 4, balançar 2, caindo, morto, comer; correr = andar rápido) + 3 de filhote. "Encostar" é o parado;
"levar dano" é piscar por código. Herbívoro que nunca ataca não precisa do balançar. 26 bichos: **364 quadros em 1 direção**, 1.820 em 8.

## Perguntas (escolha uma letra; ⭐ = minha sugestão)
1. **Bicho é um indivíduo?** (é a P6) (a) ⭐ sim, cada um, conta 1×/ano fora da tela e real na tela · (b) números inteiros por região ·
   (c) números por bloco como hoje · (d) indivíduo só na tela.
2. **A caça na tela vale para a conta?** (a) ⭐ sim, pode falhar · (b) não, a tela só mostra o que a conta decidiu · (c) a conta decide, a fuga
   adia · (d) sem caça na tela, só morte.
3. **Como o humano caça?** (a) "balança e bate" com a arma da era na mão · (b) arma da era pela regra da guerra (flecha, tiro) ·
   (c) ⭐ até a Idade Média lança/faca e arco; depois, tiro · (d) fora da tela, volta com o corpo · (e) só na Pré-História.
4. **Briga de bicho é:** (a) ⭐ só a presa brava revidando · (b) a + disputa do corpo · (c) a + machos na época de cria · (d) a + bravo × bravo ·
   (e) nenhuma.
5. **Bicho fere gente?** (a) não · (b) ⭐ só em defesa, quando caçado · (c) b + leão, onça, urso, jacaré e tubarão atacam gente sozinha ·
   (d) c + lobo ataca rebanho.
6. **O jacaré não fecha a conta (100 jacarés para 200 capivaras divididas com a onça).** (a) ⭐ jacaré e águia voltam a comer peixe, como
   na tabela de 2026-11-05 · (b) jacaré 40 · (c) capivara 350 · (d) jacaré quase não come.
7. **Comida da caça:** (a) ⭐ carne real; a caça miúda entra na coleta · (b) carne 25× com cota de ~100 bichos/ano · (c) caça dá bônus de
   saúde/moral e couro, não comida · (d) a + c · (e) cada bicho vale por 20 (choca com "cada ser é um só").
8. **Direções dos bichos** (é a P18): (a) 8, como o humano (1.820 quadros) · (b) 4 · (c) ⭐ 2, de lado espelhado (364) · (d) 8 nos grandes, 2 nos
   pequenos.
9. **Cardume é um ser só?** (a) sim, perde um peixe por golpe · (b) sim, morre num golpe · (c) não, cada peixe é um ser.

## O que isto contradiz (curto)
- **Docs:** `04-ecologia.md` e `M3-especificacao.md` (números por bloco; refúgio de 10%); `decisoes.md` 2026-11-09 (`TUNE`, critério (c) do
  teste de 1000 anos, teto de 18 por pedaço); `M4-especificacao.md` e `calibrar.md` (caça e rebanho ligados à população selvagem,
  `meatFeeds` 2–10). Item 7 ("nenhum sprite junta vários") × item 8 ("400 cardumes desenhados"): pergunta 9.
- **Código:** `ecology.ts`, `species.ts` (densidade, presas), `people.ts` `hunt()` e `data/people.ts` (sem cota, `meatFeeds` 5), `herds.ts`
  (perseguição de 9 s, presa nunca revida), `beasts.ts` (cabeça e corpo empilhados na hora), `tests/pixel/beasts.test.ts` (vizinhança de 8).
- **Sem contradição:** "corpo sempre ligado" já estava na ordem final; a decisão nova confirma e o teste fica mais forte.
