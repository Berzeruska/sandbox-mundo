/**
 * Números do desenho que o usuário pode calibrar (ordem final, "Calibragem"; guia em `docs/calibrar.md`).
 * Só aparência: nada aqui muda a simulação.
 */

/** Cratera de impacto na vista de perto (`src/pixel/crater.ts`). Cores tiradas do vídeo de guerra da trincheira. */
export const CRATER_ART = {
  /** Meia largura (pixels de arte) por tamanho do meteoro: 0, pequeno, médio, grande, gigante. O médio dá ~54 × 32. Faixa segura: 8 a 80. */
  halfWidth: [0, 16, 27, 38, 52],
  /** Altura ÷ largura (o oval visto de cima e de lado). Faixa segura: 0,45 a 0,8. */
  aspect: 0.6,
  /** Largura da borda clara (pixels de arte). Faixa segura: 2 a 4. */
  rimWidth: 3,
  /** Quanto o fundo mais escuro sobe em relação ao centro (fração da altura). Faixa segura: 0 a 0,3. */
  centerLift: 0.14,
  /** Até onde a água da chuva enche o fundo (fração do raio). Faixa segura: 0,3 a 0,8. */
  waterReach: 0.3,
  /** Anos depois do impacto para o fundo juntar água (onde chove ≥ 400 mm). Faixa segura: 1 a 20. */
  wetYears: 3,
  /** Largura da faixa contínua de terra revirada fora da borda (pixels de arte, mínima e a mais que varia). */
  turnedBand: [4, 4],
  /** Anéis de dentro, da borda para o centro. */
  rings: ['#6b5b3d', '#453d28', '#333020'],
  /** Terra revirada em volta. */
  turned: ['#76694d', '#605338'],
  rimSnow: '#dfd5b9',
  rim: '#93876c',
  splatter: '#3a3324',
  water: ['#25302e', '#3c4a46'],
} as const;

/** Explosão e fumaça da vista de perto (`src/pixel/fx.ts`, ordem final, item 3). */
export const FX_TUNING = {
  impact: {
    /** Camadas de fumaça por impacto (o tamanho do meteoro multiplica até 2,6×). Faixa segura: 20 a 90 (mais pesa na GPU). */
    smokeLayers: 60,
    /** Quanto a fumaça demora a sumir (s). Faixa segura: 10 a 60. */
    smokeSeconds: 45,
    /** Até onde a fumaça se abre (pixels de arte, multiplicado pelo tamanho). Faixa segura: 60 a 220. */
    smokeSpread: 150,
    /** Colunas de terra por impacto. Faixa segura: 6 a 20. */
    jets: 14,
    /** Quanto as colunas de terra duram (s). Faixa segura: 1 a 3. */
    jetSeconds: 1.8,
  },
} as const;

/**
 * Relevo pintado na vista de perto (ordem final, item 8): serra e dunas. Luz do noroeste, 3 tons em blocos de 2 px.
 * Mexe em `src/pixel/relief.ts`. Faixas seguras entre colchetes.
 */
export const RELIEF = {
  /** Altura (m) em que a serra começa a aparecer e em que ela está inteira. [400–1500] e [1200–2600] */
  ridgeFrom: 900, ridgeFull: 2000,
  /** Tamanho das cristas, em células finas por onda: a maior liga a serra, as outras dão os contrafortes. [18–60], [8–24], [4–10] */
  ridgeWaves: [34, 13, 6],
  /** Quanto cada crista pesa. Somar ~1,75 mantém o contraste. */
  ridgeWeights: [1, 0.5, 0.25],
  /** Altura (m) da linha da neve na serra (a crista passa dela antes do vale). [2200–3600] */
  snowLine: 2700,
  /** Força da sombra: quanto a encosta escura escurece e a clara clareia (fração da cor). [0,1–0,35] */
  shadeDark: 0.22, shadeLight: 0.12,
  /** Quanto a inclinação da serra vira sombra (maior: mais encosta escura e clara). [1–5] */
  ridgeGain: 3,
  /** Dunas no deserto quente: onda em células finas e quanto do deserto tem campo de dunas (0 a 1). [7–20], [0,3–0,9] */
  /** Costa com terra acima disso (metros) vira penhasco em vez de praia. Medido na célula de terra da costa. Faixa segura 100–500. */
  cliffFrom: 160,
  duneWave: 10, duneCover: 0.75,
} as const;
