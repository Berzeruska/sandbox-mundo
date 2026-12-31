# Resumo para aprovar: Guerra (2ª versão, 2026-12-31)

Documentos completos: `docs/mecanicas/guerra.md` (o sistema) e `docs/mecanicas/guerra-decisao.md` (como a nação decide atacar, com
os dois exemplos de Huang). Situação: **proposta, aguardando sua aprovação**. Esta versão aplica o parecer do crítico (29 itens) e as
suas decisões de hoje sobre a guerra.

**Fontes, com honestidade:** 27 foram lidas na página; **26 só pelo trecho que a busca mostra** (o site bloqueou a leitura — mais
fraco, a conferir); 4 são livros com só a existência conferida. Ficam **não confirmados**: a fuga fingida mongol (a conferir em May
2007 e Carpini), uma frase de Trotter, uma de Citino e "a razia quase não mata".

## A ideia em 6 linhas
1. Cada soldado é uma pessoa simulada; **cada golpe ou tiro tem uma chance de acertar, e o acerto mata** (sua decisão). A chance cai
   com distância, cobertura, trincheira, moral e falta de treino.
2. A nação sobe uma **escada**: nada → pressão → espionagem → ataque pequeno → golpe limitado → guerra aberta → guerra total → bomba.
3. Quem é **25% mais forte** pode subir até a guerra aberta; força parecida fica na **guerra fria** (espiões e ataques pequenos).
4. O **grande evita a destruição grotesca** e quase sempre escolhe o **golpe limitado**; o que segura é o **medo do troco**; os outros
   reclamam e cortam comércio, mas **quase nunca entram**; os rivais mandam armas à vítima.
5. Na Contemporânea, os humanos usam **avião, bombardeio, antiaéreo (derruba avião) e bomba** sozinhos; o **drone** é uma bolinha
   preta que explode ao encostar; o **inverno nuclear** cresce em degraus com o número de bombas, como nos estudos.
6. **16 doutrinas**, cada uma com **um verbo só dela** (cavar, infiltrar, chamar fogo, escalonar, cercar, queimar, carregar, girar,
   picar, fechar o passo, emboscar o comboio, bloquear, abraçar, levar, mudar de fase, absorver e sair).

## O que mudou da 1ª versão
- Inverno nuclear em **degraus pelas fontes** (≈100 bombas: −1,25 °C; ≈250: −2 a −5 °C; milhares: mais de −8 °C).
- **Doutrina japonesa refeita sem caricatura:** "ofensiva de choque"; a não-rendição vem de **regra de governo** (o código Senjinkun,
  1941), não do povo (no Sengoku, mudar de lado era comum). Nas eras antigas, é só a carga.
- 1812 corrigido (o recuo começou com Barclay; distância, fome e tifo gastaram o exército). Zulu na era Moderna. Razia = levar o
  rebanho. Afegã descrita por terreno e regra. Fogo combinado **fraco em cidade**. Belich e Suomussalmi citados.
- **Tirei as minhas sugestões que esvaziavam decisões suas:** o cálculo de cada soldado fora da tela tem 6 formas **sem sugestão** até
  o programador medir; o seu "provocar guerra" **sempre dá guerra**; a coalizão automática contra o forte saiu.
- Os números do código feito sem você (trégua 40, cansaço 25, trincheira ×2,2, moral 25%) estão marcados **"CC, não aprovado"**.
- Campo da frente recalculado só perto da frente; **ninguém na tela é escondido** (sem teto de soldados desenhados).
- Sprites separados em **variação do homem/mulher base** (nós fazemos, você aprova) e **base nova** (você gera: criança, idoso, cavalo,
  camelo, tanque, avião, antiaéreo, navios...). Tudo em 8 direções; o tamanho depende do passo 7a.

## O que contradiz
`docs/06-guerra.md` (de longe números agregados; dissuasão), `docs/M7-especificacao.md` (a bomba nunca é usada; dois atômicos não
guerreiam; bombardeio sorteado), o código (`src/world/war.ts`, `src/data/tech.ts`: perdas agregadas, sem antiaéreo, sem guerra fria,
dissuasão que zera a tensão). A regra dos 25% **combina** com as suas decisões, com duas dúvidas (D1, D2). Tabela completa:
`guerra-decisao.md`, seção 13.

## Perguntas
Já em `docs/resumo/contradicoes.md` (não repito): **P1** nome das doutrinas · **P1b** o que é "doutrina" no menu · **P5** a IA declara
guerra sozinha? · **P10** dois atômicos podem guerrear? · **P11** conceder avanço · **P15** clima extremo.

**D1. Bombardeio entre países de força parecida:** (a) é ataque pequeno se for um alvo só · (b) só com 25% · (c) permitido quando se
odeiam; os 25% travam só a guerra aberta (sugestão) · (d) só como revide · (e) só com mísseis.
**D2. A guerra fria pode estourar?** (a) sim, com tensão alta · (b) nunca; só se a força mudar (sugestão) · (c) até o golpe limitado ·
(d) só com líder extremo · (e) só por deus.
**D3. "Maior país" é:** (a) população (sugestão) · (b) território · (c) força · (d) riqueza · (e) população, com república evitando mais.
**D4. Medo do troco conta:** (a) exército · (b) + aviões e mísseis · (c) + bomba · (d) + armas dos rivais à vítima (sugestão) · (e) + o povo.
**D5. "Quase nunca entram":** (a) 5% aliado, 1% outros (sugestão) · (b) nunca · (c) 10% aliado · (d) só mesma fé/governo · (e) cada um calcula.
**D6. Drone e explosões:** (a) pontos simples do jogo · (b) bases suas · (c) bolinha do jogo, explosão sua · (d) decidir na lista de sprites (sugestão).
**D7. Revide:** (a) sempre igual · (b) igual; um degrau acima com líder vingativo (sugestão) · (c) sempre acima · (d) só pelo cálculo · (e) fraco só se defende.
**D8. Golpe limitado depois do objetivo:** (a) oferece paz e fica (sugestão) · (b) volta · (c) recusada, vira guerra aberta · (d) anexa · (e) depende do alvo.
**G1. Aprova?** (a) sim · (b) com mudanças · (c) só a base · (d) só as doutrinas · (e) não.
**G2. Androides na guerra:** (a) só de deus · (b) humanos fazem no Cyberpunk · (c) só megacorporação · (d) os de deus podem ser recrutados · (e) decidir com a mecânica dos androides (sugestão).
**G3. Quantas doutrinas:** (a) 7 · (b) 11 (sugestão) · (c) 16 · (d) 7 agora, resto depois · (e) uma a uma.
**G4. Força dos 25%:** (a) soldados × era · (b) + moral e economia (sugestão) · (c) + aliados · (d) + erro do líder · (e) + terreno do defensor.
**G5. "Provocar guerra" (sempre dá guerra):** (a) ignora 25% e trégua · (b) fora dos 25%, o forçado luta com moral −30% (sugestão) · (c) a trégua vale contra deus · (d) o fraco pode pedir paz no 1º ano · (e) deus escolhe o tamanho.
**G6. Freio do forte:** (a) só custo indireto (sugestão) · (b) + ocupação e coesão · (c) + teto de tamanho · (d) + troco nuclear · (e) nenhum.
**G7. Doutrina por deus:** (a) na hora · (b) numa geração (sugestão) · (c) na hora, mal treinados · (d) num notável · (e) muda e trava.
**G8. Passo da guerra fora da tela:** (a) ano · (b) estação · (c) mês · (d) semana · (e) mês longe, dia perto. **Sem sugestão** (depende da medição).
**G9. Eras e pesquisa militar:** (a) 7 eras com degraus na Contemporânea (sugestão) · (b) separados · (c) só eras · (d) 2–3 degraus por era.
**G10. Calcular cada soldado fora da tela (o programador mede):** (a) todos num passo grosso · (b) tiros por grupo de 10 · (c) passo adaptativo · (d) só quem está em contato atira · (e) em lote paralelo · (f) c+d+e. **Sem sugestão.**
**G11. Passo das unidades e os 3 níveis:** (a) dentro do nível 1, mensal para mobilizados (sugestão) · (b) 4º nível · (c) dentro do nível 2 · (d) só anual (quebra 2026-11-03) · (e) mobilizados viram notáveis.
**G12. Prisioneiros:** (a) não · (b) presos e trocados (sugestão) · (c) trabalho forçado em texto · (d) pelo governo · (e) trocam de lado.
**G13. Terra conquistada:** (a) anexa · (b) o vencedor escolhe (sugestão) · (c) ocupa e decide · (d) o tratado decide · (e) b + independência.
**G14. Teto do inverno nuclear:** (a) sem teto · (b) degrau "milhares" (sugestão) · (c) −5 °C · (d) −1,5 °C · (e) como o meteoro.
**G15. Globo:** (a) nada; seletor sem número · (b) só fumaça de cidade (sugestão) · (c) b + número ao tocar · (d) b + número sempre · (e) marcador que cresce.
**G16. Civis:** (a) só número · (b) ruínas e refugiados (sugestão) · (c) + sepulturas · (d) + saque visível.
**G17. Montaria:** (a) bicho simulado com sprite próprio (sugestão) · (b) sprite próprio, não simulado · (c) simulado só de perto · (d) a + veículo como objeto.
**G18. Guerra naval:** (a) agora (sugestão) · (b) depois · (c) só bloqueio · (d) só desembarque · (e) sem.
**G19. Números "CC, não aprovado":** (a) ficam até o teste · (b) recalibrar no teste de 1000 anos (sugestão) · (c) rever agora · (d) tirar o cansaço · (e) do zero.
**G20. 25% na guerra civil:** (a) não vale (sugestão) · (b) vale · (c) só na 1ª batalha · (d) não vale, partição mais provável.
