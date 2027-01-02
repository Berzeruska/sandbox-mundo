# Bloco 0, tarefa 0.1a: qual parte faz o passo do relógio lento

Defeito em `docs/bugs.md`: pior passo do relógio de ~168–198 ms com pessoas e ~178 ms sem pessoas no teste oficial das 200 mil.
O passo vale 1 mês de mundo (`SimulationCore.stepTick`, `src/sim/core.ts`). O "passo inteiro" do teste das 200 mil media exatamente
esse trecho (`t200kTick` envolvia o `stepTick`), e esta medida também, para as duas poderem ser comparadas.

## Situação: **só preliminar, com a MÁQUINA OCUPADA** (Firefox do usuário aberto). Não vale como oficial.
A rodada oficial é do coordenador, com a máquina livre (comando abaixo). Esta rodada só prova que o roteiro funciona.

## Como a medição funciona
- `src/sim/step-profile.ts`: o medidor. Ele usa tempo **exclusivo, com pilha**: quando uma parte roda dentro de outra (a ecologia
  aplicando um incêndio, a Crônica dentro do aviso das pessoas), o tempo conta só para a de dentro. Em cada passo, a soma das partes
  dá o passo inteiro. O relógio do medidor é próprio, nunca o `now` do núcleo (esse decide o orçamento do Máx).
- `src/sim/core.ts`: tem pontos de medição (`this.profiler?.enter('…')` e `leave()`). Com o medidor desligado, `profiler` fica `null`
  e cada ponto custa uma checagem de nulo. O jogo publicado não liga o medidor.
- `src/sim/worker.ts`: só no **build de medição** (`VITE_MEDIR=1`), abre um canal `BroadcastChannel('passo-perfil')` para ligar, zerar
  e pedir o resumo (conferido: o build sem a flag não contém o canal). `src/main.ts` expõe `window.game` nesse build, como no servidor de desenvolvimento. O build normal continua igual.
- O teste `tests/sim/step-profile.test.ts` (Vitest, relógio sintético, regra 12) roda o mesmo mundo com e sem medidor. O mundo tem
  placas a 100%, desastres "Muitos" e uma aldeia, e anda até 10 voltas depois da primeira recomposição. O teste confere que as
  mensagens à tela e o estado saem iguais (campos do mundo, cores, ecologia, chão, marcas, povoados e Crônica). Também confere a
  conta do medidor: aninhamento, soma igual ao passo, p95 e o limite de memória. O tempo medido não é critério de nenhum teste.
- Partes do passo: recomposição aplicada no relógio, dividida em cópia, clima refeito, **chão/vulcões/povos andando com a placa**
  (`remap`), **pinceladas refeitas** (`replayBrushes`), vegetação/rocha/tensão por cima e remendos das 6 faces. Depois vêm o clima
  do motor, o inverno de impacto, os desastres (passo e efeitos no relevo/gelo/marcas), a tensão, a ecologia, as pessoas, aldeias e
  guerra de hoje, a Crônica e as mensagens à tela.
- Fora do passo, por volta do laço: repintura dos desastres, aviso do relógio e aviso ao ajudante. Entram também as mensagens
  tratadas fora do laço (ex.: `maqueteSnapshot`) e o tempo gasto no ajudante da geologia, que não trava o passo.

## Como rodar
- **Oficial (coordenador, máquina livre: Firefox do usuário fechado, vídeo e compilações parados, notebook na tomada):**
  `sh scripts/firefox/passo-oficial.sh` (~25 min). Se houver um Firefox aberto, o roteiro recusa rodar. A saída vai para
  `docs/testes/bloco0-passo/oficial.md` e `oficial.json`. O build vai para `${TMPDIR:-/tmp}/sandbox-medir-passo`, fora do repositório.
- Preliminar (máquina ocupada): `PRELIMINAR=1 CURTO=1 sh scripts/firefox/passo-oficial.sh` (~6 min). A saída vai para
  `docs/testes/bloco0-passo/preliminar.*`, com o aviso no topo.
- O roteiro sobe o servidor (`vite preview :5299`) e, se ainda não houver, o compositor sem tela em `wayland-9`. O Firefox de teste
  usa perfil próprio (`wdprof`). No fim, fecha só o que ele mesmo abriu. Cada situação recarrega a página: mundo `terra` novo,
  placas a 100% e uma aldeia fundada no centro da terra. Cada uma aquece 2 s na própria velocidade, zera o medidor e mede.
- Situações: longe em Máx (o interno dos testes), 20× e 5×. O 5× vale 5 anos/s e é o mais perto dos 4 anos/s da fatia, que ainda
  não existem (chegam na 0.3). Depois: longe em 1× e de perto na aldeia em 1× (1 mês/s) e em 5×. Medições oficiais: 60 a 180 s
  cada, **10 min na aldeia em 1×** (de perto roda 1 passo por segundo). Antes de cada situação o relógio anda no Máx até o
  passo 2.050, pouco antes de uma recomposição (~2.131, depois a cada ~815 passos). Assim todas partem da mesma idade e pegam ao
  menos uma recomposição.

## Resultado preliminar (2027-01-01, máquina ocupada, durações curtas de 12 a 150 s)
A máquina estava ocupada: o Firefox do usuário estava aberto e, durante a rodada, **outro `vitest` rodava ao mesmo tempo**. Os
números saem maiores e com mais ruído que numa máquina livre. Dados completos: `docs/testes/bloco0-passo/preliminar.md` (tabelas
por parte, fora do passo e ajudante) e `preliminar.json`. Todas as situações tiveram isolamento (`crossOriginIsolated`) e ajudante
da geologia ativos. Todas partem do passo ~2.050 (ano ~171), alcançado no Máx. Cada uma pegou de 1 a 3 recomposições aplicadas.

| Situação | passos | recomp. aplicadas | passo médio | p95 | pior | passos > 16 ms | o que pesou no pior passo (ms) |
|---|---|---|---|---|---|---|---|
| longe, Máx, placas 100% | 1.692 | 2 | 3,0 ms | 10,5 | **206** | 29 | recomposição: chão/povos andando 101 + pinceladas refeitas 66,7 + vegetação/rocha por cima 20,4 |
| longe, 20× | 2.830 | 3 | 3,2 | 11,0 | **178** | 66 | chão/povos 118 + pinceladas 34,5 + por cima 14,1 |
| longe, 5× (o mais perto de 4×) | 1.210 | 1 | 2,7 | 9,4 | **141** | 19 | chão/povos 57,7 + pinceladas 50,0 + por cima 12,8 |
| longe, 1× | 242 | 1 | 3,8 | 10,4 | **186** | 9 | pinceladas 85,6 + chão/povos 71,4 + por cima 11,8 |
| aldeia, 1× (1 mês/s) | 150 | 1 | 3,7 | 9,7 | **66,9** | 5 | pinceladas 31,3 + chão/povos 18,6 + por cima 6,5 |
| aldeia, 5× | 1.201 | 1 | 1,2 | 3,2 | **56,5** | 2 | chão/povos 22,2 + pinceladas 20,2 + por cima 7,7 |

Passos > 16 ms **que não são recomposição** (do 2º pior passo para baixo):
- **Desastres: efeitos no relevo** (`disasterApply`), de 16 a 85 ms. Aparece nos passos múltiplos de 120 (2160, 2280, 2520, 2760,
  3120), isto é, de 10 em 10 anos.
- **Pessoas, aldeias e guerra de hoje: ano**: até 94 ms no 20× (373 povoados) e 14 ms no Máx. A parte das pessoas é trocada na fatia
  (bloco 2).
- **Ecologia**: picos de 15 a 37 ms em passos isolados, com média de 1–2 ms. Pode ser a máquina ocupada; a oficial confirma.
- **Crônica**: pior 9,7 ms (Máx), dentro de um passo em que as pessoas também pesaram.

Fora do passo: o pedido da maquete (`maqueteSnapshot`) leva 20–62 ms por vez, trava o relógio igual e roda de perto. A repintura dos
desastres e o aviso do relógio ficam abaixo de 30 ms no pior. No ajudante (não trava o passo), cada recomposição gasta placas
~250–370 ms, clima ~85 e cores ~90.

**Não observados nesta rodada:**
- o clima do motor aplicado (zero resultados "clima");
- o inverno de impacto (nenhum meteoro gigante);
- a tensão repintada (a camada "Ver tensão" estava desligada).
Se a oficial também não os pegar, falta uma situação própria para eles, por exemplo Máx com placas a 0% ou com o controle de
temperatura mexendo.

## O que a preliminar aponta (a confirmar na oficial)
1. **O passo lento é a recomposição aplicada no relógio** (`applyResult`), em **todas** as situações, inclusive a aldeia em 1× e em 5×.
   Os cálculos das placas rodam no ajudante e não entram nessa conta. Reproduz os ~178 ms da rodada oficial das 200 mil. Dentro dela,
   quase tudo vem de três partes:
   - **"chão, vulcões e povos andam com a placa"** (`disasters.remap` + `people.remap`). Cresce com o número de povoados: 18 ms com 41
     povoados, 118 ms com 373;
   - **"pinceladas refeitas"** (`replayBrushes`, 20–86 ms). Roda em toda recomposição porque os desastres erguem o relevo (pontos
     quentes, vulcões) pelo mesmo caminho da pincelada (`stroke` → `commitRegion` → `brushLog`). O registro se enche sozinho, e cada
     recomposição refaz por cima tudo o que veio depois dela: percorre o mundo todo e refaz clima e cores da região;
   - **vegetação, rocha e tensão por cima** (`overlayAll`, 6–24 ms).
   Nos ritmos da fatia (4 anos/s = 48 passos/s), uma recomposição a cada ~815 passos cai a cada ~17 s de tela.
2. **Em segundo lugar, os efeitos dos desastres no relevo, de 10 em 10 anos.** Que sejam os pontos quentes (`hotspotGrowth`,
   `HOTSPOT_YEARS = 10`) vem do período e da leitura do código: cada erguida vira uma pincelada com clima e cores refeitos
   (`stroke`). O medidor mostra só a parte ("efeitos no relevo"); falta uma divisão mais fina, na 0.1b.
3. **Em terceiro, o ano das pessoas com muitos povoados e o pedido da maquete** (20–62 ms, fora do passo, de perto).

Nada foi consertado (o conserto é a 0.1b).
