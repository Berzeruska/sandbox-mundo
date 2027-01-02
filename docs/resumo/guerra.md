# Resumo para aprovar: Guerra (3ª versão, 2026-12-31)

Documentos completos: `docs/mecanicas/guerra.md` (o sistema) e `docs/mecanicas/guerra-decisao.md` (como a nação decide atacar, com
os dois exemplos de Huang). Situação: **proposta, aguardando sua aprovação**. Esta versão aplica o 2º parecer do crítico, as suas respostas
(guerra fria, tempo de perto, doutrinas) e os sprites do lanceiro que você aprovou. O que mudou, item por item: `guerra.md` seção 16.

## A ideia em 7 linhas
1. Cada soldado é uma pessoa simulada; **cada golpe ou tiro tem uma chance de acertar, e o acerto mata** (sua decisão).
2. A nação sobe uma **escada**: nada → pressão → espionagem → ataque pequeno → golpe limitado → guerra aberta → guerra total → bomba.
3. Quem é **25% mais forte** pode ir até a guerra aberta; força parecida fica na **guerra fria**, onde **bombardeio é ataque pequeno**
   (sua resposta) e a guerra aberta **estoura raramente, depois de muitos ataques** (sua resposta): só depois de 8 ataques em 20 anos e
   tensão alta, com 5% a cada ataque novo.
4. O **grande evita a destruição grotesca** e prefere o **golpe limitado**; os outros reclamam mas quase nunca entram; a **IA declara
   guerra sozinha** (sua resposta).
5. **O tempo da batalha** (novo): três relógios — o do mundo (1 mês por passo), o de perto ([proposta] 1 dia por segundo; **tempo novo de 2027-01-01:** aldeia 1/2/4 dias/s, bem perto 1 dia em 2 min/1 min/30 s) e o da batalha
   (1 segundo de batalha por passo). Olhando de perto em 1×, a batalha anda 1 passo por segundo de tela e **o mundo inteiro anda junto com
   ela**; de longe, a mesma batalha é calculada no ajudante e o resultado entra no mês seguinte. **Mesmo resultado de perto e de longe**,
   como o teste das 200 mil já mostrou (500 contra 500: mesmo vencedor e mesmos vivos, 161 passos = 2 min 41 s de tela).
6. **O golpe na tela segue os seus sprites:** preparação ~450 ms, golpe ~250 ms e o sorteio **no quadro do golpe**; acertou → golpeado
   ~220 ms → morto, que fica no chão (direção sorteada sem mexer no sorteio da batalha); sangue é mancha do jogo, some e pode ser desligado.
   Para caber na animação, o golpe é **frequente e com chance baixa** (lança a cada 2 s, 2%).
7. **16 doutrinas ficam; 7 funcionam primeiro.** Aviso: com o núcleo proposto, **antes da pólvora só existem 4**, e quase todo povo
   medieval cairia na carga — proponho trocar a batalha profunda pela estepe. **Na fatia, só a ofensiva de choque** (formação, carga com
   golpe ×3, corpo a corpo, quem quebra e corre).

## O que mudou da 2ª versão (o principal)
- Exemplos de Huang **refeitos com as fórmulas** (a aversão impossível, o ódio que não mudava nada, o medo do troco, a resistência que
  nunca fechava): agora a conta bate e mostra o peso do líder (um líder ambicioso troca o golpe limitado pela guerra aberta).
- Tiros de fuzil bem menos certeiros; tabela **que arma mata o quê**; fogo combinado na Moderna usa artilharia; limiares 0,8/1,0 com nome;
  tabela de governos opostos; bomba por um mecanismo só; Suomussalmi conferida na página (30/11/1939).
- Perguntas que esvaziavam decisões suas (G5c, G6a/e, P10b) foram refeitas ou tiradas; D1, D2, P5 e P10 marcadas como respondidas.

## Perguntas que travam a fatia (as outras seguem com a sugestão, provisória)
- **G22. O resto do mundo enquanto você olha uma batalha:** (a) ⭐ anda no ritmo da batalha (um relógio só; a data quase para por alguns
  minutos) · (b) a data segue a 1 dia/s e a batalha acontece "num instante" · (c) o mundo pausa · (d) a batalha dura o que durar a 1 dia/s
  (some o "longo e detalhado") · (e) botão "acompanhar batalha".
- **G23. Cadência do golpe:** (a) ⭐ frequente e com chance baixa (sempre alguém golpeando) · (b) raro e com chance alta (~30 s parado
  entre golpes) · (c) meio-termo · (d) duelo de 10–30 s por par · (e) 3 golpes aparados quebram a guarda.
- **G1. Aprova?** (a) sim · (b) com mudanças · (c) só a base · (d) só as doutrinas · (e) não.

Seguem com a sugestão até a camada delas: G2, G3b (estepe no lugar da batalha profunda), G4–G21, D3–D8. Lista completa: `guerra.md` 11 e
`guerra-decisao.md` 14.
