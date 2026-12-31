# M5 — Política e mente, Crônica, nomes e genética (Fase 4 da ordem final)

Fontes: `docs/02-marcos.md` (Marco 5 e o sistema de genética), `docs/05-civilizacao-politica.md`, `docs/07-cronica-nomes.md`.
Decisões e alternativas: `docs/revisao-final.md` (Fase 4). Números: `src/data/politics.ts`, `src/data/genetics.ts`, faixas em `docs/calibrar.md`.
Guerra fica no M6: aqui o exército só existe como classe e chefe (prestígio, recursos, golpe).

## 1. Regimes (estágios, ordem histórica)
Cada país (nasce na chefia do M4) tem um regime: **chefia → feudos e burgos → reino feudal → monarquia centralizada → estado moderno**
(república, monarquia constitucional, ditadura, partido único). A **revolução** é evento, não etapa: em reino ou monarquia com crise
(fome, dívida, desigualdade, legitimidade baixa) surgem facções moderada e radical; o desfecho é república, restauração ou ditadura.
- **Automático:** sobe quando cumpre os requisitos da tabela (gente, aldeias, riqueza, estabilidade e anos no regime).
- **Concessão divina:** no cartão Humanos, "Mudar" sobre uma chefia (aldeia que já é capital ou membro de país) sobe o regime do país,
  sem requisito. Em bando, aldeia e chefia sem país continua o M4 (fogo → aldeia → chefia).
- O nome do país muda com o regime ("Chefia de X", "Senhorios de X", "Reino de X", "Monarquia de X", "República de X"...).

## 2. Economia
Sistemas (tabela): tradicional, feudal, mercantilista, mercado, planificado, misto. Cada um mexe em produção (comida e riqueza), desigualdade,
inovação e estabilidade. O regime e a ideologia escolhem o sistema; o líder pode trocar (ação de reforma).

## 3. Ideologias e polarização
Seis eixos de 0 a 1 por país, por classe e por líder: autoridade↔liberdade, coletivismo↔individualismo, nacionalismo↔cosmopolitismo,
tradição↔progresso, religiosidade↔secularismo, militarismo↔pacifismo. Polarização = distância média entre as classes. As ideias andam
devagar (elite cultural puxa para o progresso; crises puxam para a autoridade).

## 4. Classes sociais
Elite cultural, classe política, classe militar (com **chefe do exército**, personagem com traços) e operários. Cada uma tem tamanho,
ideologia e satisfação (0–1) calculada do que ela quer (cultura: liberdade e progresso; política: estabilidade; militar: recursos e
prestígio; operários: comida e igualdade). A média ponderada pesa na legitimidade; classe muito insatisfeita dispara golpe ou revolta.

## 5. Líderes com mente
Líder (e chefe do exército): nome da tradição do país, idade, filosofia (utilitarista, estoico, maquiavélico, idealista, pragmático) e
traços (aversão a risco, ambição, crueldade, nacionalismo, honra, competência). A cada 5 anos o líder escolhe uma ação por **utilidade**:
cada ação recebe nota pelos traços, pela filosofia e pela situação, mais um ruído semeado; a maior vence. Ações: baixar/subir imposto,
reforma (sistema econômico), reprimir, abrir (liberdades), fundar aldeia, festa/obras, fortalecer o exército. Líder morre de velhice ou
cai (golpe, revolução); o sucessor depende do regime (herdeiro, conselho, eleição, o mais forte).

## 6. Legitimidade e quedas
Legitimidade 0–100: sobe com prosperidade, coerência ideológica entre líder e povo e satisfação das classes; cai com fome, epidemia,
desigualdade, corrupção (crueldade do líder) e desalinhamento. **Regras de transição numa tabela** (`src/data/politics.ts`):
golpe militar (militar insatisfeito + legitimidade baixa + polarização alta), revolução (fome + desigualdade + operários insatisfeitos),
reforma pacífica (prosperidade longa + baixa polarização), restauração.

## 7. Crônica
Registro permanente: ano, tipo, lugar, envolvidos, uma linha por frase-modelo (sem IA externa). Entra: fundação de aldeia e de país,
mudança de regime, golpe, revolução, reforma, nascimento e morte de líder, fome e epidemia grandes, desastre grande, extinção e último
indivíduo, **Piromania** (o primeiro fogo), **Fim da Pangeia** (a primeira ruptura do supercontinente) e **"Ora, temos um Sócrates aqui"**
(um questionador é executado, dois discípulos escrevem os livros-base; nasce a filosofia daquele povo). Eventos menores entram num resumo por
década. Painel "Crônica" no menu: busca por nome, filtro por tipo e por ano, tocar leva a câmera ao lugar.

## 8. Nomes
Listas de nomes antigos reais por tradição (romana, grega, mesopotâmica, egípcia, fenícia, persa, céltica, nórdica, chinesa antiga,
mesoamericana) em `src/data/names/`, para cidades e pessoas; acabou a lista, gera por sílabas da tradição. Cada país recebe uma tradição na
fundação (sorteio semeado, vizinho tende a herdar a do país de onde saiu). Aldeias ganham nome de cidade.

## 9. Genética (sistema próprio; regra do usuário: **a cor não define capacidade**)
Por povo, um "banco de genes" (frequência de cada alelo), herdado na divisão e misturado pela troca (fluxo pequeno entre parceiros):
- **Cor da pele:** dois genes aditivos (alelo claro/escuro em cada um). Branco com branco dá branco, preto com preto dá preto, branco com
  preto dá pardo, e o resto segue a soma dos alelos. O desenho das pessoas usa essa cor.
- **Sexo:** à parte (metade), não ligado a nenhum outro gene.
- **Capacidades** (força, guerra, liderança, intelecto): um gene cada, independente da cor. **Doenças** hereditárias: alelo recessivo (só
  doente em dose dupla). Líderes e chefes sorteiam do banco do povo deles: a competência e a ambição vêm um pouco dos genes de capacidade e
  nada da cor.
- A deriva (povos pequenos) e a mistura mudam as frequências; não há seleção pela cor.

## Pronto quando
- Testes: regimes sobem pela tabela e pela concessão; golpe e revolução acontecem pelas regras; líder escolhe pela utilidade e pelos traços;
  Crônica guarda, resume por década, busca e filtra; nomes da tradição e gerador; genética: cruzamentos da cor, cor independente das
  capacidades (correlação ~0 em muitos sorteios), recessivo só em dose dupla; 1000 anos com regimes variados, sem extinção nem mundo parado.
- Painel Crônica e cartão de países no jogo; prévia `/previa/marco-5/`, tag `marco-5-pronto`.
