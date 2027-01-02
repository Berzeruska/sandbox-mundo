# Resumo: cidade e feudo (`docs/mecanicas/feudo.md`), para aprovar

- **Uma regra só** para aldeia, vila, cidade e feudo; a aldeia da fatia (`vilas.md`) é o primeiro degrau.
- **O tamanho vem da população e o castelo vem do senhor.** A referência tem ~150 pessoas, o tamanho de Vau. Degraus sugeridos: até 80, 80–300,
  300–1.000 e mais de 1.000 pessoas (F1). O castelo nasce quando o lugar vira sede de senhor (F2).
- **Ordem de montagem:** terreno firme, castelo no ponto mais defensável, portão, rua até o castelo, praça, templo da fé do lugar, casas de frente
  para a rua com horta, muro em trechos retos com torres, oficinas (cada uma no seu lugar), campos e bosque. Medidas em pixel do chão, tiradas
  do mapa e do kit. Vãos de 8 a 48 px, conforme o tipo.
- **12 regras testáveis** por função pura: nada sobre água, rua ou casa; toda casa alcança a rua; mesma semente dá a mesma planta; casa não pula
  de lugar; o guerreiro de elite passa pelo portão.
- **Três faixas de plantação** (o sistema real de três campos). A conta de comida não muda, e a área sai do número de lavradores.
- **Guarnição no castelo**, sem quartel: de serviço, o soldado dorme no castelo; fora de serviço, na casa da família.
- **Aldeia sem paliçada** na regra geral; a de Vau vira a pergunta F6. **Declive** com a altura de hoje (≤ 300 m por célula grossa); o fino espera o dado.
- **Obediência:** um único dado novo ("obedece a quem"). Tributo (1/5, não é o dízimo), revolta, traição e rei fraco usam as contas que já existem em `guerra.md` e `05`.
  Há 2 lacunas marcadas.
- **Fatia:** a vila do bloco 2 segue `vilas.md` (plantação, celeiro, poço, ruas, casa do soldado). O feudo fica só em desenho e plano; o código (`planoDoLugar`, castelo, muralha, oficinas, senhores) vem depois da fatia. Moral: "cai à vista, perde o dobro" é decisão sua.
- **Faltam bases:** paliçada e portão de madeira, poço, celeiro, ponte, templos e oficinas.
- **Perguntas F1 a F6**, com ⭐ na sugestão.
