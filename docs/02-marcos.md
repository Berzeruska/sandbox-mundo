# 02 — Marcos

> **2026-12-31 — Mudança de rumo e fatia jogável (usuário):** os marcos abaixo ficam como histórico. O jogo passa a crescer **em camadas**,
> cada uma jogável e testada pelo usuário. A primeira é a **fatia jogável** (dois povos medievais com pessoas uma a uma, uma guerra completa,
> o Dagon, salvar e carregar, Crônica que chama, botão "por quê?" e o cenário "A última aldeia"), com a especificação em `docs/fatia-especificacao.md`
> (a escrever). Pedidos em `docs/pedido-2026-12-31.md`; decisões em `docs/decisoes.md` (2026-12-31).


Cada marco termina jogável e testável no celular. Só se começa o próximo com o anterior aceito
pelo usuário.

Marco atual: **Marco 2** — especificação aprovada em 2026-10-15 (`docs/M2-especificacao.md`).
Onde paramos e o que vem depois: seção "Estado" da especificação do M2.
Marco 0 aceito em 2026-10-14. Marco 1 aceito em 2026-10-15 (`v1.0`).

---

## Marco 0 — Fundação do repositório
- [x] Projeto Vite + TypeScript estrito + Vitest + ESLint configurados
- [x] `npm run check` (tipos + lint + testes) funcionando
- [x] Repositório no GitHub criado e com o primeiro push
- [x] GitHub Actions: `check` em todo push; deploy de `main` no GitHub Pages
- [x] Página publicada abrindo no celular (tela preta com "Sandbox Mundo" basta)
- [x] `CHANGELOG.md`, `docs/bugs.md` criados

**Aceite:** o usuário abre o link do GitHub Pages no celular e no notebook.

## Marco 1 — O globo
Especificação detalhada: `docs/M1-especificacao.md`.
Planeta redondo com zoom contínuo, Pangeia gerada por semente, polos, biomas reais, pincéis de
terreno e gelo, controle de tempo, painel de depuração.

**Aceite:** girar, aproximar qualquer ponto (incluindo polos) até preencher a tela, editar terreno e
gelo, tudo fluido no celular do usuário.
**Concluído em 2026-10-15** — todas as tarefas T1–T12 marcadas na especificação; celular a 68–91 fps.

## Marco 1.1 — Ajustes visuais da v1.0 (branch `marco-1.1`)
Pedidos do usuário após testar a v1.0 no celular.
- [x] **T12.1 — Projeção:** verificar cubo→esfera e medir distorção (já era equiangular; ver decisões)
- [x] **T13 — Detalhe visual no shader:** bordas orgânicas entre biomas e textura sutil por bioma,
  escondendo a grade, sem mudar a simulação; fps antes/depois
- [x] **T14 — Pincéis com queda suave:** Elevar/Rebaixar fortes no centro e zero na borda, sem platô

**Aceite:** sem visual de "prisma" perto dos cantos do cubo; morro pintado tem forma de morro.
Fecha com PR para `main` e tag `v1.1`. **Publicado em 2026-10-15 (`v1.1`)** e validado pelo usuário no
celular (os números viraram a linha de base de desempenho, em `docs/decisoes.md`).

## Marco 2 — Geologia viva
Placas tectônicas, deriva continental com velocidade controlada pelo jogador (inclusive zero),
montanhas nas colisões, terremotos, vulcões, tsunamis, desastres climáticos (seca, enchente,
furacão). Simulação passa para Web Worker. Ver `docs/03-mundo-geologia.md`.

**Aceite:** a Pangeia se parte em continentes ao longo do tempo acelerado sem travar a tela;
desastres surgem onde a geologia e o clima indicam.

**Pendência de ajuste fino (decisão do usuário, 2026-11-04):** fica para a rodada de ajuste fino e
balanceamento dos desastres, **depois do M3**; não aprovados, o jogo fica como está hoje. Propostas em
`docs/M2-especificacao.md`, "Correções do teste da `adf001ea`":
- **B5:** degrau permanente do terremoto;
- **B7:** formas dos pontos quentes conforme o chão;
- **B8:** avisos embaixo da etiqueta e ano mudando a velocidade.

(O alcance do tsunami saiu daqui: decidido em 2026-11-05, até ~1/5 da largura do continente.)

Entram na mesma rodada de ajuste fino, depois do M3 (usuário, 2026-11-05; não fazer antes):
- **Ilhas do arquipélago com mais formato**, estilo Europa antiga (como o mar Egeu);
- **Formato dos continentes** mais parecido com o da Terra (hoje estão feios);
- **Modo econômico:** menos fps com o jogo parado ou pausado (o notebook faz barulho com o jogo aberto);
- **B8** (tocar no ano muda a velocidade), **B5** e **B7**, que continuam na lista acima.
- **Tsunami M 9,5 atinge o planeta inteiro:** rever o alcance (usuário, teste da `3238cd7b`; o alcance em terra, ~1/5 do continente, fica);
- **Travadas fora da medição, se voltarem, investigar:** 1.852 ms às 14:13:33 (pausado, "tela ocupada fora do quadro") e 717 ms às 13:59:30 ("tela livre esperando o quadro"). Mais em `docs/bugs.md`.

## Marco 3 — Ecologia
Plantas e animais em nível agregado e individual, cadeia alimentar, migração, classe mítica (dragão, kraken e
baleia branca, só postas por deus; decisão de 2026-11-05), poderes de deus sobre as criaturas, avisos de espécie em
risco e de último indivíduo. Lista de espécies aprovadas em `docs/04-ecologia.md`.
**Meteoro:** ao reduzir a velocidade no meio da queda, a rocha fica quase parada no ar; corrigir neste marco (usuário, 2026-11-05), com opções antes do código.
Anotado em 2026-10-17 (usuário): **floresta grande afeta o clima** (umidade, temperatura); a camada
"Ver biomas" (feita na T7) é a base para ver isso. **Criaturas vistas de cima**, no estilo de um
sandbox de deus visto do alto (conteúdo nosso, regra 8): ao especificar o M3, confirmar que a vista de
perto e a escala do planeta permitem bonecos legíveis (junto com a ideia já registrada de zoom maior
para bonecos pequenos).
**Decidido em 2026-11-03 (usuário): temperatura no extremo transforma o planeta (P9), no M3.** Frio
máximo: era glacial total. Calor máximo: o planeta vira deserto vermelho, caótico e destruído, com
florestas só em montanhas e lugares isolados. A física é do clima (T7); o M3 faz o planeta e a vida
reagirem. O comportamento das civilizações nesses extremos vai para o M5/M6
(`docs/05-civilizacao-politica.md`, `docs/06-guerra.md`).

> **SUPERADO em 2026-12-31 (`docs/pedido-2026-12-31.md`):** os vídeos citados abaixo deixaram de ser referência e foram para a lixeira; o padrão visual passa a vir dos sprites aprovados pelo usuário. O pixel 2D continua.

**Direção visual nova (usuário, 2026-12-30): o jogo inteiro é pixel 2D**, como nos três vídeos de referência do
usuário (fora do repositório; não se sobem vídeos nem quadros deles, e nada é recortado deles: todo desenho é feito
em código). O vídeo do globo e da vila é a base do chão, das plantas, dos bichos, da água, da luz e do zoom; os dois
vídeos de guerra são referência só da destruição. Regras em `docs/M3-estilo.md`. **A maquete 3D saiu** (tag
`m3-maquete-3d` para voltar a ela); o que foi revertido está em `docs/decisoes.md` (2026-12-30). O texto abaixo,
de 2026-11-03, fica como histórico: o diorama e o plano B de sprites pré-renderizados não valem mais.
**Os vídeos também são referência visual do M4 (vila, casas, humanos) e do M6 (guerra).** Neles aparecem **noite e
estações do ano**: isso **não está decidido** e não entra agora (nem humanos, casas, guerra, noite ou estações no M3).

**Direção visual e escala (decisões do usuário, 2026-11-03, segunda mensagem; substitui o "diorama de
cubos" da primeira; detalhes em `docs/decisoes.md`; substituída em 2026-12-30 pelo pixel 2D, acima):**
- **De perto: diorama** (referência em `docs/img/referencias/`): maquete de uma região com relevo em
  degraus e penhasco na borda, árvores, casas e prédios em quarteirões, rio com pontes, tanques, mísseis
  com fumaça e explosões; modelos 3D simples (low-poly), luz suave, cores vivas. **A maquete é viva:** é
  o desenho da simulação daquele lugar; ali os indivíduos andam, atacam e morrem.
- **De longe: o globo em pixel 2D**, no estilo de jogo de guerra que o usuário mostrou ao orientador
  (rios, fronteiras, florestas de árvores desenhadas uma a uma, cidades em quarteirões, mísseis e fumaça
  em sprites). A textura dos biomas de hoje muda nesse estilo, pelo guia de estilo do M3 (não no M2).
- As duas vistas são só referência de estilo (regra 8): desenho nosso, nada copiado.
- **Plano B**, se o 3D de perto não couber no notebook: modelos 3D salvos como sprites pré-renderizados
  (cara de 3D, custo de 2D), com quadros de animação. Esgotar as técnicas antes de propor voltar atrás
  no estilo (CLAUDE.md, regra 16).
- **Escala: vai mudar** para o jogo dar certo: os humanos precisam ocupar o mundo, e com o planeta do
  tamanho atual isso não funciona (responde à questão de escala abaixo).
- **Primeira tarefa do M3, o portão (nada do M3 se constrói antes da aprovação do usuário):**
  (a) protótipo de uma região em diorama (~64×64 células, com árvores, casas, relevo, luz e alguns
  bonecos andando), medido no notebook com a meta de 60 fps e GPU ≤ 8 ms, comparando o motor atual
  (WebGL2) e o Three.js por cima da simulação atual; (b) a passagem de longe (2D) para perto (diorama)
  ao aproximar; (c) guia de estilo de uma página (paleta, luz, montanha, floresta, vila, cidade, biomas
  no 2D de longe) com 4 a 6 opções em imagem; (d) 4 a 6 opções de escala (tamanho do planeta, da célula,
  zoom), com o custo de cada uma; texturas dos biomas e plano B com sprites pré-renderizados, como
  registrado; **(e) (acrescentado pelo usuário em 2026-11-04) comparar o globo atual com um mapa plano,
  com e sem as bordas se ligando**, com imagem e custo de cada um, e o que cada um muda no diorama, nas
  cidades e nas placas; **(f) (acrescentado pelo usuário em 2026-11-05) as camadas estranhas sobrepostas
  em alguns pontos do globo**: entram junto com o novo desenho do mundo. **A decisão é do usuário.** O M3 só
  começa depois do merge do M2.
  **Primeira rodada do portão feita em 2026-11-05; decisões do usuário e o bloco de opções seguinte em `docs/decisoes.md` e `docs/M3-portao.md`.**
- **Simulação:** de longe números, de perto indivíduos; exércitos em marcha, generais, aviões em missão
  e figuras da Crônica são sempre indivíduos (detalhe em `docs/06-guerra.md`).
Inclui a base do **feedback ambiental** (vegetação, solo e fauna reagindo a perturbações) e a
**escala visual** pequena dos indivíduos (`docs/00-visao.md`).

**Questão de escala (registrada em 2026-10-15; em 2026-11-03 o usuário decidiu que a escala muda; as
opções concretas vêm na tarefa (d) do portão do M3, acima):**
escala do planeta versus tamanho dos humanos e das cidades. O usuário **não quer humanos de 1 pixel**.
Hoje, com um planeta do tamanho da Terra, cada célula tem ~33–39 km. Opções a avaliar:
1. **Planeta menor que a Terra** (células menores em km, mesma quantidade de células);
2. **Camada de detalhe local ao aproximar** (ao chegar perto, uma grade fina gerada a partir da
   célula grande, só na região visível);
3. **Humanos desenhados em escala própria** (indivíduos e cidades com tamanho visual fixo,
   independente da escala física do terreno).
Avaliar desempenho no celular, coerência com a simulação agregada × individual e com a escala
visual pequena pedida (`docs/00-visao.md`).
Ideia do usuário (2026-10-17), para M3, M4 e M8: **zoom maior que o de hoje**, para caberem bonecos
pequenos de humanos (uma montanha de 50 pixels com um homem de 5 fica estranho). Entra junto desta
questão de escala.

**Aceite:** 1.000 anos acelerados sem extinção em massa e sem estagnação (teste automático +
observação do usuário).

## Marco 4 — Humanos e economia básica
Aldeias, agricultura, caça, fome, doença, domesticação, crescimento de povoados, comércio simples.
**Uso econômico dos recursos minerais** gerados no M2; desmatamento com consequências ambientais;
povoados bem pequenos no mapa. Ver `docs/05-civilizacao-politica.md` e `docs/04-ecologia.md`.
Pedido do usuário (2026-10-16): os humanos **começam nômades**, com técnicas de caça, antes da
agricultura.
Ideia do usuário (2026-10-17): os nômades comem carcaças e frutas e **passam a caçar quando "dominam
o fogo"**, pegando um graveto de um incêndio, inclusive de um incêndio começado por raio (o raio
entra no M2). Na crônica, esse evento é a "Piromania" (`docs/07-cronica-nomes.md`).
Ideia do usuário (2026-10-17): zoom maior para caberem humanos pequenos (ver a questão de escala do
M3).
Anotado na T6 (2026-10-17): **água potável** (rios, lagos, chuva, água subterrânea, calculada do
clima e do relevo, a partir do M3/M4); humanos **escavando também revelam petróleo** escondido (o
estado "revelado" das jazidas nasce na T6); quem tem urânio no território não sabe usá-lo antes do M7.

Registrado pelo usuário (2026-11-05):
- **Poderes de deus sobre o mundo:** pôr e tirar coisas, materiais e recursos (jazidas, petróleo).
- **Humanos aplainam o terreno para construir** (mecânica; o relevo do M3 já vem com degraus baixos e rampas).
- **Humanos e eras (M4 e M5):** nascem nômades na pré-história. Deus pode fazê-los avançar de era pelo menu de espécies
  (clicando na espécie humana): Idade Média, Renascimento, Era Moderna e as outras, bem completo. **Questão aberta para a
  especificação:** as eras também avançam sozinhas, com deus só acelerando?
- **Cidades (M4 e M8):** estilos árabe, sumério, grego, chinês, japonês e favela brasileira, que também ajudam a ocupar o
  relevo (terraços, escadarias). Construções: usinas hidrelétricas, casas, prédios, quartéis e muralhas; sistema de eras com burgos.
- **Ocupar o mundo (decisão de escala do M3):** mineração, exploração, deslocamento, rotas por terra, água e ar, cidades
  grandes, países bem distribuídos, um mundo vivo e coberto, como a Europa e a Ásia.

## Marco 5 — Política e mente
Evolução de regimes, botão divino de concessão, ideologias, sistemas econômicos, líderes com
traços, legitimidade, golpes e revoluções, crônica do mundo, nomes de cidades.
**Quatro classes sociais** (elite cultural, política, militar com chefe do exército, operários).
Ver `docs/05-civilizacao-politica.md` e `docs/07-cronica-nomes.md`.

Registrado pelo usuário (2026-11-05): **"vila gasolina"** no deserto extremo, a partir do petróleo aparente (M5/M6); **"era dos
piratas"** combina com a baleia branca (M5 a M7).

## Sistema próprio, sem marco definido — Genética (usuário, 2026-11-05)
Sistema grande. A cor da pele tem genes próprios (branco com branco dá branco, preto com preto dá preto, branco com preto dá
pardo; os outros cruzamentos ficam para a especificação). O sexo e os genes recessivos são calculados cada um à parte e se juntam no
fim. Capacidades (predisposição para força, guerra, liderança e outras) e doenças vêm de genes independentes da cor: **a cor não define
capacidade.**

## Marco 6 — Guerra
Frentes fluidas, conquista contínua, trincheiras, logística, moral de tropa, combate visível de perto.
**Doutrinas ligadas a cultura, terreno e tecnologia** (ex.: guerra de túneis). Ver `docs/06-guerra.md`.
Anotado em 2026-10-17 (usuário): **floresta grande muda a doutrina de guerra** (cobertura, mobilidade,
emboscada).

## Marco 7 — Tecnologia militar
Árvore tecnológica militar; tanques, aviões, bombardeio, operados pela IA dos humanos.
Dissuasão e reconstrução para o mundo não se autodestruir. **Recursos estratégicos** (petróleo,
nióbio...), doutrina de **batalha profunda**, e consequências ambientais da guerra (incêndio,
contaminação, inverno nuclear) e do combustível fóssil (aquecimento).
Anotado na T6 (2026-10-17): **fontes de energia para usinas** (M4/M7). Petróleo, carvão e urânio já
são jazidas (T6); represa, calor da terra, vento e sol saem do mapa (rio com desnível, rifte ou
vulcão, faixas de vento, sol por latitude) quando as usinas existirem. Usos pedidos pelo usuário:
enxofre e nitratos para explosivos, manganês e cromo para armamento resistente, potássio para a
plantação, lítio e terras raras para eletrônica.

## Marco 8 — Embelezamento
Inclui o acabamento visual do menu de ferramentas (decidido no M2) e a escala visual pequena de
pessoas e cidades.
Animações, som, luz e detalhes. A direção visual (diorama de perto, pixel 2D de longe) foi antecipada para
o M3 (decisão do usuário, 2026-11-03): o M8 fica só com o acabamento.
Pedidos do usuário (2026-10-18): uma lua (bolinha cinza orbitando o planeta) e um sol (bola amarela ao
fundo), simples, só para dizer que tem; o visual do furacão lembrando mais um mapa de meteorologia.
Pedido do usuário (2026-10-16): formações de erosão vistas de perto (pilares de arenito como os da
China, grandes "braços" de pedra); a erosão pelo clima em si é da T7 do M2.
Ideia do usuário (2026-10-17): zoom maior que o de hoje, para humanos pequenos ficarem
proporcionais ao relevo (ver a questão de escala do M3).
Usuário (2026-11-05): com o diorama, as paisagens registradas (pilares de arenito, "braços" de pedra) ficam possíveis de
perto; quando entram, o usuário decide depois.

Ideia do usuário (2026-10-18), para o M8 ou depois: **câmera em primeira pessoa de um indivíduo**
(ver o mundo pelos olhos de uma criatura ou pessoa). Depende das criaturas (M3/M4) e do relevo em 3D
(o pseudo-3D do M8). Referência do usuário: o vídeo do Andrezitos com o WorldBox em visão 3D,
controlando uma criatura (só como referência de ideia; regra 8: nada copiado).

## Sem marco, depois dos humanos: variedade de geologia (usuário, 2026-11-06)
Famílias de formações: torres, mesas, cânions, formações costeiras e coloridas, e o carste visto de cima. A referência é a lista de lugares da Bahia do usuário, abaixo. Só registrado. As cavernas por dentro ficam no M8.

Lugares da Bahia dados pelo usuário em 2026-11-09 como referência de **tipos** de formação (base do mundo real, sem copiar nenhum lugar):

| # | Lugar | Tipo |
|---:|---|---|
| 1 | Morro do Pai Inácio | morro testemunho |
| 2 | Chapada Diamantina | chapada |
| 3 | Vale do Pati | vale encaixado |
| 4 | Cachoeira da Fumacinha | cânion |
| 5 | Gruta da Lapa Doce | caverna calcária |
| 6 | Poço Encantado | caverna inundada |
| 7 | Poço Azul | caverna inundada |
| 8 | Buraco do Inferno | cavidade cárstica |
| 9 | Gruta Azul | caverna calcária |
| 10 | Serra do Sincorá | relevo montanhoso |
| 11 | Morro do Camelo | formação rochosa residual |
| 12 | Cachoeira do Buracão | cânion e garganta fluvial |

## M4: mineração dos humanos (usuário, 2026-11-06)
Locais de mineração como os de hoje, a partir das jazidas (afloramento de rocha manchada, o "chapéu de ferro"). As pedras soltas e os montes aparecem quando o local é minerado. Só registrado.
