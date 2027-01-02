# Resumo: regra da água (`docs/mecanicas/agua.md`) — para aprovar

- **Decidido por você:** um componente só responde "pode construir aqui?" e "aqui se anda ou se nada?"; todos consultam. Não se constrói sobre
  a água, conferindo o chão sob a construção **inteira** (exceção plataforma e barco). Todo ser que entra na água nada.
- **O que escrevi ([proposta]):** a casa leva uma "caixa de chão" (térreo/interior, sem o telhado), gravada pelo artista no `.json`; 1 pixel de
  água na caixa = não pode. Água conta também enchente, lago, tsunami e degelo. Nadar = metade da velocidade, sprite cortado e ondinha. A casa
  se perde com ≥ 50% da caixa coberta; os moradores vão para a casa livre mais perto. Geologia e clima não mudam (eles criam o mar).
- **Onde entra:** bloco 2, tarefa **2.0a** (antes da vila e do cenário). Blocos 3, 4a e 5 só consultam.
- **Pergunta A1 (trava o bloco 2):** até quanto um ser de terra atravessa a nado — ⭐ só rio e vau (~20 px do chão); 1 casa; 3 casas com a
  margem à vista; pelo fôlego; só fugindo ou caçando.
