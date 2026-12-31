> **SUPERADO (pedido do usuário, 2026-12-31, `docs/pedido-2026-12-31.md`):** os vídeos deixaram de ser referência e foram para a lixeira. Tudo neste arquivo que manda seguir, comparar ou revisar contra os vídeos não vale mais. O padrão visual novo virá dos sprites aprovados pelo usuário (`~/Downloads/sprites-jogo/` → `assets/sprites/`).

# Marco 4 — Humanos e economia básica (modo contínuo; ordem final, fase 3)

Especificação curta, escrita antes do código. Base: `docs/02-marcos.md` (Marco 4), `docs/04-ecologia.md` (domesticação),
`docs/05-civilizacao-politica.md` (estágios, economia, recursos minerais). Decisões e alternativas em `docs/revisao-final.md`.

## O que entra
1. **Povos** (`src/world/people.ts`, simulação pura, semente própria): cada povoado tem lugar (célula), gente, comida guardada,
   estágio (bando nômade → aldeia → chefia) e o país dele. Passo por ano, no mesmo ritmo da ecologia.
2. **Começo nômade:** no começo do mundo aparecem bandos nos melhores lugares (água doce perto, planta e caça, clima ameno),
   espalhados pelos continentes (como a saída da África: poucos focos, que se espalham). Bando anda atrás de caça e fruta.
3. **Fogo ("Piromania"):** o bando que estiver perto de um incêndio (inclusive de raio) aprende o fogo: caça mais e pode virar aldeia.
   É um evento da crônica.
4. **Comida:** coleta (planta do bloco), caça (tira da população da ecologia: a caça humana entra na conta dos bichos), agricultura
   (depois do fogo e de N anos parado: campos nas células boas em volta, solo fértil rende mais), domesticação (a espécie caçada perto
   da aldeia vira rebanho daquele povo, `04-ecologia.md`). Fome mata; fartura faz crescer.
5. **Doença:** quanto mais gente junta sem água boa, mais morre por ano (epidemia sorteada pela semente).
6. **Crescer e espalhar:** aldeia cheia manda gente fundar outra a poucas células; com o tempo o mundo fica ocupado.
7. **Madeira e desmatamento:** a aldeia corta mata em volta (a cobertura da célula cai; a floresta recua; o chão sem mata seca e
   empobrece — consequência ambiental).
8. **Mineração:** aldeia com jazida revelada no território minera (pedra, cobre, estanho, ferro, ouro…); cavar pode revelar petróleo
   escondido (só revela; ninguém usa antes do M7). Riqueza de quem tem a jazida.
9. **Comércio e rotas:** aldeias próximas trocam o que sobra (comida, madeira, metal); a troca abre um caminho (rota de terra pelo
   terreno mais fácil, de barco pela costa) que fica desenhado no mapa.
10. **Países:** chefias juntam aldeias vizinhas num país com nome e cor; fronteira pelo território das aldeias. Países bem distribuídos
    (vários por continente, não um só gigante).
11. **Deus:** pôr um bando (cartão Vida → Humanos), tirar gente, conceder o próximo estágio a um povo (tocar no povoado).
12. **Visual (como os vídeos):** aldeia em pixel — cabanas, fogueira, campos lavrados, cerca/paliçada, pessoas pequenas andando;
    rotas como trilhas de terra; de longe, pontinhos e as fronteiras dos países no globo.

## Fora (fica para depois)
Política, ideologia, líderes (M5); guerra (M6); eras além da chefia (M5); cidades grandes e estilos (M8).

## Feito (2026-12-31)
Itens 1 a 12 no código; o visual passa pelo revisor. Decisões e alternativas em `docs/revisao-final.md` (Fase 3).

## Pronto quando
- Teste: mesma semente, mesmos povos; bandos viram aldeias com fogo; fome mata, fartura cresce; caça humana baixa a presa; desmatamento
  baixa a cobertura; mineração revela e gasta jazida; rotas ligam aldeias; países se formam e não viram um só.
- Teste de 1000 anos: o mundo fica ocupado (vários continentes com povoados), sem extinção humana nem parada.
- Revisor visual da aldeia contra o vídeo, até 6 rodadas. Desempenho dentro das metas.
