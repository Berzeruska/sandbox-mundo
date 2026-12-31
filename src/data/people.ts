/**
 * Números dos povos (M4). Cada um diz o que muda e a faixa segura (`docs/calibrar.md`, seção "Povos").
 * Unidade de gente: pessoas. Unidade de comida: "ano de uma pessoa" (1 = o que uma pessoa come num ano).
 */
export const PEOPLE = {
  /** Bandos no começo do mundo (poucos focos que se espalham). Faixa 3–12. */
  startBands: 6,
  /** Gente de um bando novo. Faixa 20–60. */
  bandSize: 30,
  /** Distância mínima entre os bandos do começo, em larguras de face do cubo (vale para qualquer tamanho de mundo). Faixa 0,2–0,8. */
  startSpacing: 0.4,
  /** Crescimento por ano com fartura (fração). Faixa 0,005–0,03. */
  growth: 0.016,
  /** Morte por ano na fome total (fração). Faixa 0,1–0,4. */
  starve: 0.22,
  /** Comida da coleta: vegetação do bloco (0–1) × gente que ela sustenta. Faixa 20–150. */
  gather: 90,
  /** Parte da comida que a coleta pode dar, no máximo (o resto tem que vir da caça, da pesca ou da lavoura). Faixa 0,4–0,9. */
  gatherShare: 0.7,
  /** Gente que uma unidade de carne de bicho alimenta por ano (os bichos da ecologia contam em unidades grandes). Faixa 2–10. */
  meatFeeds: 5,
  /** Peixe: gente alimentada por ano por pessoa na costa (pesca), até o peixe do bloco. Faixa 0–0,6. */
  fish: 0.3,
  /** Carne que uma pessoa tira por ano da caça (sem fogo); o fogo multiplica por `fireHunt`. Faixa 0,1–0,6. */
  hunt: 0.3,
  /** Bônus da caça com fogo (a "Piromania"). Faixa 1–3. */
  fireHunt: 1.8,
  /** Chance por ano de um bando aprender o fogo sozinho (sem incêndio perto). Faixa 0–0,01. */
  fireChance: 0.003,
  /** Raio (em blocos) em que um incêndio ensina o fogo. Faixa 1–4. */
  fireReach: 2,
  /** Anos de fartura com fogo para um bando virar aldeia. Faixa 3–30. */
  settleYears: 8,
  /** Anos parada para a aldeia começar a lavoura. Faixa 5–60. */
  farmAfter: 20,
  /** Comida de um campo lavrado por ano (gente que um campo sustenta), vezes a fertilidade do bioma. Faixa 4–20. */
  farmYield: 16,
  /** Campos novos por ano numa aldeia com lavoura (até `farmMax`). Faixa 0,1–2. */
  farmGrow: 0.5,
  /** Campos no máximo por aldeia (células lavradas em volta). Faixa 4–40. */
  farmMax: 18,
  /** Gente que uma aldeia aguenta antes de mandar um grupo fundar outra. Faixa 120–600. */
  splitAt: 220,
  /** Bando que passa desta vez o tamanho inicial, com a comida no limite, se divide (o outro vai embora). Faixa 1,3–3. */
  bandSplit: 1.8,
  /** Fração que sai para fundar a aldeia nova. Faixa 0,15–0,5. */
  splitShare: 0.3,
  /** Quão longe vai a aldeia nova (blocos). Faixa 2–8. */
  splitReach: 4,
  /** Doença: mortes por ano por pessoa acima de `crowdFrom`, sem água boa perto. Faixa 0–0,002. */
  disease: 0.0006,
  /** Gente a partir da qual a doença pesa. Faixa 50–400. */
  crowdFrom: 120,
  /** Chance de epidemia por ano numa aldeia cheia (mata `plague` da gente). Faixa 0–0,02. */
  plagueChance: 0.004,
  plague: 0.3,
  /** Mata derrubada: células de mata madura por pessoa por ano (100 pessoas ≈ uma célula a cada 2,5 anos). Faixa 0–0,02. */
  wood: 0.004,
  /** Metal tirado por ano por aldeia com jazida revelada (unidades). Faixa 0,5–5. */
  mine: 1.5,
  /** Chance por ano de cavar e revelar uma jazida escondida no território (inclusive petróleo). Faixa 0–0,05. */
  dig: 0.01,
  /** Distância máxima de troca entre aldeias (blocos). Faixa 3–12. */
  tradeReach: 7,
  /** Gente para uma aldeia virar chefia (e juntar um país). Faixa 150–800. */
  chiefAt: 220,
  /** Alcance de um país (blocos a partir da capital). Faixa 4–20. */
  nationReach: 9,
  /** Aldeias no máximo num país (o resto funda outro: países bem distribuídos). Faixa 4–30. */
  nationMax: 10,
  /** Anos de contato para a caça perto da aldeia virar rebanho. Faixa 10–120. */
  tameYears: 40,
  /** Gente sustentada por rebanho domesticado. Faixa 10–80. */
  herdYield: 30,
} as const;

