# Parecer do crítico — `docs/fatia-especificacao.md` (2026-12-31)

Gravado pelo coordenador a partir do relatório do crítico (o crítico só lê). Conferidos por ele: pastas de sprites, arquivos de `src/` citados,
`MAQUETE_PACE`, `scripts/sprites/*`, `docs/testes/200mil-oficial/resumo.md`, protótipo `teste-200mil` (`38fc1f4`). Tudo existe; os números da
seção 5 batem com o resumo oficial.

**Veredito: passa com correções** (as 10 obrigatórias antes da aprovação do usuário).

## Obrigatórios
- **O1. O cenário não tem gente para a batalha longa e detalhada.** Exército em paz = 2% do povo: Alto (180) tem ~4 soldados; Vau (40) tem 6
  (mais que Alto, contra "força ~3×"). Guerra aberta: Alto 18–36, Vau 8; "~20 contra ~40" não fecha. Com dois povos, Alto tem 82% do mundo e a
  aversão à destruição o empurra ao golpe limitado. Lança 2% a cada 2 s com escudo ×0,6 ≈ 0,36 morte/min por soldado: a batalha acaba em < 1 min,
  não 2–5. Correção: refazer os números do cenário pelas regras da guerra (ex.: Vau ~150, Alto ~500, ou milícia medieval), escrever a conta de
  uma batalha típica com duração, e garantir pelo menos uma batalha grande.
  (`cenario-ultima-aldeia.md:14-16,46`; `guerra.md:171-173`, tab. 9; `fatia-especificacao.md:133,168`)
- **O2. A comida não fecha.** Come 360 rações/ano; lavoura ~180/ano, rebanho 240, coleta ~105; ~40% não produzem; precisaria ~650 por adulto.
  Estoque de 4 meses no fim do inverno acaba em julho, antes da colheita. `pessoas.md:77` diz 6 meses, o cenário 4. O camponês medieval real
  produzia excedente. Correção: balanço mês a mês de Vau, lavoura perto de 2× o consumo, estoque igual nos dois docs, e o balanço como teste do bloco 2.
- **O3. Acontecimentos curtos somem nos ritmos rápidos.** Dagon "uma noite" = 0,5 s a 1 dia/s; lodo "uma estação" = 0,25 s de longe. Marcha no
  passo do mês anda aos saltos de ~18 células a cada 30 s; o teste "seguir a marcha" não passa. "Ir ver" chega tarde. Dagon sozinho 1/20 por ano dá
  ~37% de visita nos anos 2–10, mas o cenário trata a visita como certa. Correção: pergunta ao usuário junto com a Q2 (o acontecimento que chama
  segura o relógio no ritmo dele quando na tela ou ao tocar "ir ver" / ganha segundos de tela / pausa opcional); marcha em passos de dia na tela;
  no cenário, garantir uma visita do Dagon entre os anos 2 e 5, pela semente.
- **O4. Faltam as travas por bloco** (mecânica aprovada + sprites aprovados). Pedido: "eu aprovo uma por vez". Bloco 2 precisa de civis
  andando/sentados/deitados/trabalhando; bloco 3, poses do cervo; bloco 4, animações de espadachim, arqueiro, comandante; bloco 5, Dagon e monólito.
  Correção: linha "começa quando" em cada bloco e pedir os sprites na ordem dos blocos.
- **O5. Lista de sprites errada (3.3 item 1).** Andar com mão certa já feito (aguarda aprovação); golpeado e morto não precisam; ataque NE/SO o
  artista não consegue — precisa do Gemini. O lanceiro não está "completo". Avisar que NE/SO montados ficam "norte/sul olhando de lado".
- **O6. O histórico marcava como aprovado o que não foi** (linhas 156–162). — **Corrigido pelo coordenador** ("aguardando o usuário").
- **O7. Bloco 0 conserta antes de saber a causa e repete trabalho** (ecologia refeita no bloco 3, Crônica no 6); cita 92–732 ms, que é da
  preliminar — a oficial deu ~178 ms sem pessoas. Correção: 0.1a medir qual parte gera o passo lento; 0.1b consertar só o que a fatia sente
  (de perto, aldeia e batalha: nenhum passo > 16 ms); Máx com placas 100% pode ir para a fila; atualizar `bugs.md` com os números oficiais.
- **O8. Lógica sem teste:** 2.5 (teto de 64 fatos), 3.3 (toda morte de bicho gera corpo), 4.2 (10% mobilizados e produção menor), 4.5 (duração
  dos restos), 5.3 (sem critério: 10 acertos → volta ao mar; 40 → morre; aparece sozinho com a chance da Q10).
- **O9. Falta decidir como os sprites aparecem fora do zoom máximo** (opção 7): abaixo de metade do zoom, o pixel fino fica < 1 px de tela, o contorno
  some e pisca. Decisão visual do usuário com opções e imagem (regra 14), antes do bloco 1 (ex.: versão reduzida aprovada, ponto, esconder abaixo de um zoom).
- **O10. Não diz quais poderes do menu funcionam na fatia.** Tabela ligado/desligado; perguntar se algum desastre atual entra.

## Recomendados
- R1. Formato do retrato (salvar) e campo de causa ("por quê?") desde o bloco 0 ou 2; cada bloco guarda a sua parte.
- R2. "A última aldeia" como mundo de teste desde o bloco 2.
- R3. 0.2 vira "medir a memória do jogo no Firefox, repetir com coleta de lixo forçada, comparar com 400 MB"; o crescimento em séculos vai para a fila
  (a fatia dura décadas; o diagnóstico é de uma rodada e tem ruído de ±150 MB). Ajustar a Q13.
- R4. Dividir o bloco 4 em 4a (decisão, marcha, batalha) e 4b (fim, restos, ocupação).
- R5. Começo parado (~9 min até a crise): tensão inicial 1,0 ou ataque pequeno nos primeiros meses; o caminho "Paz" quase não tem o que fazer.
- R6. Mundo vazio: cervos perto das aldeias no cenário; dizer o que acontece com as outras espécies e com lobo e urso.
- R7. Q4 serve ao bloco 1, não ao 0; a Q0 reabre decisões (tirar Dagon/salvar) — perguntar só sobre os [proposta]; levar só as 5 que travam.
- R8. Cabeçalho: a ordem é crítico revisa → parada para aprovação.
- R9. Resultado da batalha entra até ~30 s depois: dizer o que a ficha e a Crônica mostram no intervalo.
- R10. Unidade do rebanho: uma só (por adulto × por cabeça).

## Detalhes
- `fatia:22` "outros 12 míticos": sobram 14. `cronica.md:30` exemplos fora da era medieval. `dagon.md:32` "ergue um monólito" não está no conto.
  Som grave do Dagon sem tarefa no bloco 5.

## As 5 coisas mais importantes para o usuário
1. A batalha grande quase não acontece no cenário (4–18 soldados, < 1 min).
2. A comida não fecha: as aldeias morreriam de fome.
3. Coisas rápidas somem (Dagon meio segundo; marcha aos saltos): falta uma regra do tempo segurar, a decidir pelo usuário.
4. Cada bloco precisa dizer o que tem de estar aprovado antes; ataque NE/SO do lanceiro precisa vir do Gemini; o histórico marcava "aprovado" à toa (corrigido).
5. O bloco 0 pode ser menor: medir primeiro e consertar só o que a fatia sente.
