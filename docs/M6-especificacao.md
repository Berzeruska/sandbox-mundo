> **SUPERADO (pedido do usuário, 2026-12-31, `docs/pedido-2026-12-31.md`):** os vídeos deixaram de ser referência e foram para a lixeira. Tudo neste arquivo que manda seguir, comparar ou revisar contra os vídeos não vale mais. O padrão visual novo virá dos sprites aprovados pelo usuário (`~/Downloads/sprites-jogo/` → `assets/sprites/`).

# M6 — Guerra (Fase 5 da ordem final)

Fontes: `docs/02-marcos.md` (Marco 6), `docs/06-guerra.md`, a ordem final (trincheira cavada com terra em volta, crateras que ficam, mato
que retoma o lugar) e o vídeo `c9ee9f7684db81c127d7f5f0be6c9f2a.mp4` (trincheira e crateras). Tecnologia (tanques, aviões, bombas) é M7.
Números: `src/data/war.ts` (faixas em `docs/calibrar.md`). Decisões: `docs/revisao-final.md` (Fase 5).

## 1. Quando há guerra
Países vizinhos (capitais a até `warReach` blocos) acumulam **tensão** pelo nacionalismo e militarismo dos líderes, pela distância das
ideologias e pela disputa de jazidas na divisa. Tensão alta + líder ambicioso → **declaração de guerra** (Crônica). Guerra custa: comida
(mobilização), gente (mortos) e moral; por isso não vira guerra eterna.

## 2. Exércitos como peças (sempre indivíduos, mesmo de longe)
Cada país em guerra tem exércitos: posição (célula), soldados (tirados da população, `mobilize`), moral, suprimento, general (nome da
tradição, traços), doutrina. A cada ano: marcha para o povo inimigo mais perto; perto do inimigo, **batalha** (perdas pela força relativa:
soldados × moral × suprimento × terreno × doutrina × trincheira); quem perde muito recua. Os mortos saem da população dos povos.

## 3. Frente e conquista
O **controle** de cada célula é do país do povo mais perto (campo por povo, até um alcance). A **frente** é a divisa entre países em guerra:
desenhada no globo como linha da cor do atacante, com seta da ofensiva. Exército que vence perto de um povo inimigo **conquista** o povo
(ele muda de país; Crônica). Sem exército inimigo por perto, o cerco tira comida e moral do povo até ele cair.

## 4. Trincheiras (o vídeo)
Dois exércitos parados frente a frente por `trenchYears` anos, a partir da monarquia (época moderna inicial e industrial), cavam uma
**trincheira** entre si: vala reta e comprida com paredes de tábua e um **oval de terra revirada** em volta. Ela multiplica a defesa
(`trenchDefense`). Fica no mapa depois da guerra e o **mato retoma** em décadas (3 estágios: recém-cavada, com mato nas bordas, coberta).

## 5. Crateras que ficam
Em batalha da época moderna, a artilharia deixa **crateras pequenas** (as mesmas marcas do meteoro, tamanho 0): ficam, juntam água com a
chuva, a grama volta em volta.

## 6. Logística e moral
Suprimento cai com a distância do exército ao povo dele mais perto (linha cortada = longe de casa). Moral nacional cai com mortos e povos
perdidos; abaixo de `peaceMorale`, o país pede **paz** (Crônica); a derrota tira legitimidade (golpe e revolução do M5 podem vir).

## 7. Doutrinas (da cultura, do terreno e da época; nomes nossos)
Cada exército adota a doutrina que combina com o terreno de casa e a cultura do país: **emboscada de mata** (floresta grande: forte na mata,
fraca no aberto), **assalto em massa** (planície, militarismo alto: forte no aberto), **defesa de serra** (montanha: forte defendendo),
**terra arrasada** (país grande: recua e desgasta), **ataque a todo custo** (militarismo e honra altos: moral alta, perdas enormes).
Trocam quando perdem muito. Floresta grande muda a doutrina (02-marcos).

## 8. De perto
Soldados um por um, na cor do país: marchando, parados na trincheira, atirando (clarão), caindo; o número que aparece é o do exército, e
quem cai de perto sai do número. Trincheira e crateras no chão como no vídeo.

## Pronto quando
- Testes: tensão e declaração pelas regras; batalha pela força relativa; trincheira depois de frente parada; defesa maior na trincheira;
  conquista muda o povo de país; moral baixa → paz; doutrina pelo terreno; 1000 anos com guerras que acabam (sem guerra eterna nem
  extinção).
- Revisor visual da trincheira, crateras e soldados contra o vídeo; prévia `/previa/marco-6/`, tag `marco-6-pronto`.
