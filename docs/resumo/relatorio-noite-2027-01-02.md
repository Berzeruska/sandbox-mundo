# Relatório da noite — 2027-01-02 (até 8h)

Atualizado a cada tarefa, no mesmo commit. Fila (ordem do usuário): 1 medições oficiais 0.1a/0.2 → 2 0.1b, 0.3 (com Máx da geologia), 0.4, 0.5 →
3 lote 1 do artista + crítico → 4 bloco 1 (cena de prova, só aprovados) → 5 Terra real (especificação + teste em branch separado) → 6 lote 2, duas
aldeias e duas cidades → 7 feudo (plano da cidade; construções com interiores a partir de `docs/sprites/feudo/`) → 8 partes do bloco 2 sem escolha pendente.

## Feito (commit e prova)
1. **Medições oficiais 0.1a e 0.2** (máquina livre, 23h58–00h23). Prova: `docs/testes/bloco0-passo/oficial.md`, `docs/testes/bloco0-memoria/oficial.md`.
   - Passo do relógio, pior: 232 ms (longe, Máx), 175 (20×), 129 (5×), 69 (1×), 21 (aldeia 1×), 116 (aldeia 5×). Meta: 16 ms.
     Mais frequente: o ano das pessoas de hoje (até 106 ms; a fatia troca esse sistema no bloco 2). Maiores: recomposição das placas aplicada
     (chão e povos andando com a placa, até 149 ms), inverno de impacto no relógio (140 ms), pinceladas refeitas (33), camadas por cima (23).
   - Memória do jogo: mundo novo 310 MB, de perto 317 MB (passam); depois de 1.014 / 2.029 / 3.030 / 4.043 anos no Máx: 432 / 478 / 461 / 498 MB
     (**acima de 400**, só depois de séculos: registrado em `bugs.md` e seguindo, como mandado).

## Falhou ou ficou pela metade
- Memória acima de 400 MB depois de séculos (ver item 1); conserto obrigatório antes de sair da fatia.

## Decisões [provisórias] e perguntas
- —

## Imagens para aprovar (numeradas)
- —

## O que testar no notebook
- —

## Prévia
- https://berzeruska.github.io/sandbox-mundo/previa/rumo-novo/ (publicada a cada push do `rumo-novo`)
