# Resumo: Terra real ([proposta], 2027-01-02) — detalhe em `docs/mecanicas/terra-real.md`

- **O que é:** o 4º tipo de mundo (`?tipo=terra`) e o padrão do jogo. Os 3 tipos de hoje continuam iguais. O `?seed=terra` das medições de hoje é só uma semente comum.
- **Dados:**
  - o mapa de hoje vem dos PaleoDEMs de Scotese e Wright (0,1°, **CC BY 4.0**, exige crédito na tela);
  - cada placa e o giro dela vêm do PaleoAtlas PALEOMAP (CC BY 4.0). Ainda falta confirmar se o `.rot` está no zip;
  - um script roda uma vez e deixa o dado em ~1,2 MB no jogo, sem dependência nova.
- **Como anda:** o mundo é montado de trás para a frente. As placas de hoje giram de volta até a Pangeia e, no jogo, andam até o giro zero, que é o mapa de hoje por construção.
  - Um progresso único faz todas as placas chegarem juntas. No fim, a velocidade cai até 0 num passo certo.
  - Ruptura, solda, estágios e guarda polar ficam desligados nesse mundo.
- **Tempo:** ~7 a 10 min de tela no Máx com placas a 100% (~6 a 9 mil anos de jogo).
- **Fatia:** a aldeia na costa da Europa atlântica, entre 42° e 52° de latitude. Sugestão: foz do Loire.
- **Teste:** branch `teste-terra`. Mede se chega ao mapa de hoje (≥ 97% da terra batendo), o tempo de cada recomposição, o tempo de tela, o pior passo, a memória e se a mesma semente dá o mesmo mundo.
- **Perguntas:**
  - Q1: quando o cenário começa (⭐ depois da chegada);
  - Q2: o que fazem as ferramentas de placa;
  - Q3: tempo da abertura (⭐ começar em 200 Ma e ter um botão "ir para hoje");
  - Q4: qual costa;
  - Q5: quão fiel é o caminho (⭐ um giro direto por placa).
