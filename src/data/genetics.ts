/** Genética (M5): números do banco de genes dos povos. Faixas seguras em `docs/calibrar.md` (Genética). */
export const GENETICS = {
  /** Pele dos bandos do começo: frequência do alelo escuro sorteada entre estes dois (0–1). Mais perto, povos mais parecidos. */
  skinMin: 0.05,
  skinMax: 0.95,
  /** Quanto as capacidades variam entre os povos do começo em volta de 0,5 (0–0,6). */
  capSpread: 0.3,
  /** Frequência inicial do alelo da doença recessiva (0–0,2): doentes ≈ o quadrado disso. */
  diseaseStart: 0.06,
  /** Quanto a doença em dose dupla tira por geração (0–1): o alelo some mais rápido com mais. */
  diseaseCost: 0.5,
  /** Anos por geração (20–30). */
  generation: 25,
  /** Fração do banco que se mistura por troca entre parceiros a cada passo (0–0,05). */
  tradeMix: 0.01,
  /** Peso dos genes na competência e na ambição do líder (0–0,6); o resto é sorteio. A cor não entra. */
  leaderGenes: 0.35,
} as const;
