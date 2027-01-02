# Parecer do crítico — 2ª leitura da fatia (2027-01-01)

Só leitura. Veredito: **erros que travam a tarefa 0.3 e o bloco 1**; 0.1a, 0.1b, 0.2, 0.4 e 0.5 podem começar. Pela regra do usuário, parar e avisar.

## 1. Correções do 1º parecer
O1 resolvida · O2 pela metade (a frase "seca −50% ou 10% mobilizados → fome no verão seguinte" não fecha com o balanço 3.1) · O3 resolvida (sobra texto
velho em `dagon.md:34` e na tabela 4.8.0 de `guerra.md`) · O4 pela metade (o "começa quando" do bloco 1 não inclui o trabalho novo do artista) ·
O5 superada pela decisão de 2027-01-01 (3.2 ainda descreve a mão certa) · O6, O7, O8 resolvidas (o teste de 4.2 cita linha que o balanço não tem) ·
O9 resolvida, mas deixa de fora casa, Dagon e cervo · O10 resolvida · R1 pela metade (o retrato guarda "ano e mês"; falta o tempo dentro do mês) ·
R2–R10 e detalhes resolvidos.

## 2. ERRO QUE TRAVA bloco 0 ou 1
- **A. 0.3 sem valores para testar.** A Q1 (d) dá só o ritmo em 1×. Faltam: 2× (`pessoas.md:87` diz 2 dias em 4 min; `guerra.md` 4.8.0 diz 2 dias/s);
  5×, 20× e Máx perto da aldeia ("vale a velocidade escolhida" = salto de 1 dia/s para ~1.800 dias/s); em que zoom acaba "aldeia na tela" e começa
  "bem perto" (hoje só existe `LIFE_SCALE = 0,3`). No código: `core.ts:300` prende o ritmo a no mínimo `MAQUETE_PACE` (1/12) e `time.ts` só aplica o
  ritmo em 1×.
- **B. Bloco 1: trabalho do artista sem parada.** Cores de tropa sobre os originais (variação nova; a folha aprovada usava os quadros da mão certa) e as
  versões reduzidas da Q15 (o usuário pediu para ver antes) não têm tarefa nem parada no bloco 1.
- **C. Bloco 1 poria homem e mulher base na aldeia.** "Sai: o desenho por código da pessoa" (`people-art.ts`, usado por `villages.ts`) e o teste 6.2
  ("ver homem, mulher") contrariam "são só molde e não aparecem na aldeia".
- **D. Bloco 1: lanceiro e casa não têm onde aparecer.** Soldados de hoje em `src/pixel/armies.ts`/`war-art.ts`, aldeia em `villages.ts` — fora da lista
  do bloco 1 (são dos blocos 4a e 2); não há cena de teste. O teste 6.2 não se faz.
- **E. 1.5 cobre só seres de pixel fino com povo.** Casa e Dagon (pixel do chão) só ficam < 1 px abaixo de 1/8; cervo e Dagon não têm "cor do povo".

## Observações (não travam)
- O-1 0.2: > 400 MB é parada obrigatória (Q13: meta não muda), não só anotar. O-2 `bugs.md:470-472` ainda diz "se o usuário aceitar"; a Q13 já deu (a).
- O-3 0.1b fala "na batalha", mas no bloco 0 só há a guerra agregada; 0.4 não diz para onde vai `t200k/battle.ts`.
- O-4 0.5: "fato" sem definição; retrato sem tempo dentro do mês; teste do retrato vazio fraco. O-5 0.3: falta `src/sim/protocol.ts` (`setPace`).
- O-6 1.1: a folha 8 não foi aprovada na Q4; `receber.py` não monta atlas (é `src/pixel/atlas.ts`).
- O-7 1.2: faltam os `.json` do artista (caixa da cabeça do cervo; máscara do morto). O-8 1.3 "sobe 1 px" fino ou do chão?; 1.4 sem botão do sangue
  na tabela 2.1; 1.5 "não pisca" se prova pela olhada do usuário, não por função pura.
- O-9 texto antigo: opções (a) e (f) da Q15; título e parágrafo de 3.2.

## 3. Erros novos nos blocos 2–6 (só a lista)
1. Comida (`pessoas.md:61-63`): seca −50% na lavoura chega com +1.610 rações, sem fome; seca em tudo, fome só em setembro; 10% mobilizados, nenhuma fome.
   Ficam errados os testes 2.2 e 4.2.
2. `pessoas.md:87`: "~360× mais devagar" é 240×.
3. `guerra.md` 4.8.0: marcha no relógio do mês e "2 dias/s em 2×" contradiz 4.2 e `pessoas.md` 5.
4. Cenário 2.1: "batalha com 50+": contando os dois lados, o golpe (25+30) já passa sempre.
5. `dagon.md:34` ainda trata a duração da visita como aberta (a Q2 respondeu).
6. `guerra.md` tab. 9: "30 dias (30 s em 1× de perto)" só vale na distância da aldeia.
