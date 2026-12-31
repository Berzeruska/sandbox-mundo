> **SUPERADO (pedido do usuário, 2026-12-31, `docs/pedido-2026-12-31.md`):** os vídeos deixaram de ser referência e foram para a lixeira. Tudo neste arquivo que manda seguir, comparar ou revisar contra os vídeos não vale mais. O padrão visual novo virá dos sprites aprovados pelo usuário (`~/Downloads/sprites-jogo/` → `assets/sprites/`).

# M7 — Tecnologia militar (Fase 6 da ordem final)

Fontes: `docs/02-marcos.md` (Marco 7), `docs/06-guerra.md` (Tecnologia militar, Recursos estratégicos, Doutrinas), a ordem final
("tanques, aviões, bombas, recursos estratégicos, energia, dissuasão, reconstrução e efeitos no ambiente") e o vídeo
`4137eecb0cdb8a8fdf8874a9904cb7fe.mp4` (tanque na ponte, explosão grande, fumaça, cratera com água, árvores queimadas).
Números: `src/data/tech.ts` (faixas em `docs/calibrar.md`). Decisões: `docs/revisao-final.md` (Fase 6).

## 1. Árvore militar por país
Cada país junta **pesquisa** por ano (gente × inovação da economia do M5 × o intelecto do povo, M5) e sobe de época:
0 antiga → 1 pólvora → 2 industrial → 3 mecanizada → 4 aérea → 5 atômica. Cada época pede pesquisa acumulada e um **recurso
estratégico** no território (jazida a até `reach` células de uma aldeia do país): industrial = carvão ou ferro; mecanizada = petróleo;
aérea = petróleo + alumínio (bauxita) ou cobre; atômica = urânio. Sem o recurso, a pesquisa para na época. Crônica: cada época nova.

## 2. O que cada época muda na guerra
- **Pólvora:** combate mais mortal (`gunpowder`), crateras pequenas.
- **Industrial:** trincheiras (antes vinha do regime; agora da época) e artilharia (crateras do M6).
- **Mecanizada:** tanques (operados por tripulação: 1 tanque para cada `crew` soldados), força extra no aberto e o bônus da trincheira
  do inimigo cai (`tankVsTrench`); doutrina de ruptura (assalto em massa vira **batalha profunda**).
- **Aérea:** aviões (pilotos) sobre as batalhas e **bombardeio** de povos inimigos: mata gente, deixa crateras grandes e fogo.
- **Atômica:** **dissuasão** — dois países atômicos não declaram guerra entre si (a tensão fica; Crônica quando a guerra "quase veio").
  A bomba não é usada sozinha (o mundo não se autodestrói).

## 3. Recursos como objetivo
Exército em guerra prefere o povo inimigo perto de jazida do recurso que falta ao país dele (objetivo de guerra; Crônica na conquista).

## 4. Energia e ambiente
Países industriais em diante queimam carvão/petróleo: o mundo junta **carbono**; acima de limites, a temperatura média sobe aos poucos
(até `maxWarming` °C), com aviso e Crônica ("aquecimento"). Bombardeio põe fogo na mata em volta (incêndio do M2).

## 5. Reconstrução
Depois da paz, os povos que perderam gente crescem mais rápido por `rebuildYears` (taxa pela economia do país).

## 6. De perto e de longe
De perto: tanques (camuflagem bege e marrom, torre e cano comprido, lagarta clara, como o vídeo) andando com o exército; aviões passando
em cima da batalha com sombra no chão; bombas com explosão grande, fumaça e cratera que fica. De longe: o número do exército mostra a
época (ícone) e os tanques.

## Pronto quando
- Testes: época sobe com pesquisa e só com o recurso; tanque reduz o bônus da trincheira; bombardeio mata e deixa cratera; países
  atômicos não brigam entre si; aquecimento limitado; reconstrução acelera; 1000 anos sem autodestruição.
- Revisor visual do tanque e da explosão contra o vídeo; prévia `/previa/marco-7/`, tag `marco-7-pronto`.
