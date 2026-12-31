/**
 * Guerra (M6, `docs/M6-especificacao.md`): números das guerras, dos exércitos, das trincheiras e das doutrinas. Faixas seguras em
 * `docs/calibrar.md` (Guerra). Distâncias em blocos da ecologia (8 × 8 células).
 */
export const WAR = {
  /** Capitais a até tantos blocos são vizinhas (podem brigar). */
  warReach: 12,
  /** Quanto a tensão sobe por ano com líderes nacionalistas e militaristas e ideologias distantes (0–0,2); quanto ela cai sozinha. */
  tensionRise: 0.015,
  tensionDecay: 0.015,
  /** Tensão para declarar guerra (o líder ainda precisa de ambição). */
  declareAt: 1,
  /** Anos sem guerra entre os mesmos dois países depois da paz. */
  cooldown: 40,
  /** Fração da população mobilizada como soldados ao declarar (0,02–0,3). */
  mobilize: 0.12,
  /** Quanto o exército anda por ano (passos de célula). */
  march: 10,
  /** Distância (blocos) em que dois exércitos inimigos se enfrentam; em que um exército cerca um povo. */
  contact: 1.2,
  siegeReach: 1.2,
  /** Exército inimigo a até tantos blocos: vai ao encontro dele em vez de seguir para o povo. */
  engage: 3,
  /** Fração do menor exército que morre por ano de batalha (dividida pela força relativa). */
  battleLoss: 0.18,
  /** Moral que o exército perde por fração de soldados mortos no ano. */
  moraleHit: 0.8,
  /** Perdas na frente entrincheirada dos dois lados (fração das normais): guerra de desgaste. */
  trenchLoss: 0.5,
  /** Moral do exército abaixo da qual ele recua (e recupera). */
  retreatMorale: 0.3,
  /** Anos de frente parada até cavar trincheira; a partir de que regime (3 = monarquia centralizada). */
  trenchYears: 2,
  /** A vala fica a pelo menos tantas células do meio de qualquer aldeia (a aldeia desenhada vai a ~2,5; o oval da vala, a ~2). */
  trenchClear: 4.5,
  /** A vala fica a pelo menos tantas células do exército inimigo (a terra de ninguém). */
  noMansLand: 4,
  /** Anos que o mapa dos rios (para não cavar neles) vale antes de ser refeito. */
  wetYears: 100,
  /** Meios eixos do chão limpo da trincheira (células; o desenho tem ~2 × 0,85, e a copa das árvores da beira passa por cima). */
  trenchLong: 2.8,
  trenchShort: 1.5,
  trenchRegime: 3,
  /** Multiplicador de defesa de quem está na trincheira. */
  trenchDefense: 2.2,
  /** Tamanho das crateras de artilharia (no tamanho do meteoro: 2 = ~1/3 do comprimento da vala, como no vídeo). */
  craterSize: 2,
  /** Crateras de artilharia por ano de batalha (a partir do mesmo regime da trincheira). */
  craters: 2,
  /** Suprimento: cai com a distância (blocos) do exército ao povo dele mais perto; a partir de tantos blocos fica no mínimo. */
  supplyReach: 7,
  /** Fração da gente do povo cercado que morre por ano; anos de cerco até cair. */
  siegeLoss: 0.08,
  siegeYears: 4,
  /** Moral nacional abaixo da qual o país pede paz; guerra mais longa que isto acaba por exaustão (anos). */
  peaceMorale: 0.25,
  maxYears: 25,
  /** Até quantas vezes o teto de aldeias do país (M4) um país pode chegar tomando povos na guerra. */
  conquestMax: 2,
  /** Legitimidade que o perdedor perde e o vencedor ganha na paz. */
  loserLegit: 18,
  winnerLegit: 8,
  /** Comida que a mobilização tira (fração) dos povos de um país em guerra. */
  warFood: 0.08,
  /** Anos que a trincheira fica nos estágios "recém-cavada" e "com mato nas bordas" depois do último uso; some depois de `trenchGone`. */
  trenchFresh: 15,
  trenchGrown: 50,
  trenchGone: 260,
} as const;

/** Doutrinas (nomes nossos; inspiração em `docs/06-guerra.md`): força por terreno do lugar da batalha e moral. */
export const Doctrine = { Ambush: 0, Mass: 1, Mountain: 2, Scorched: 3, AllCost: 4, Deep: 5 } as const;
export type Doctrine = (typeof Doctrine)[keyof typeof Doctrine];
export interface DoctrineInfo { name: string; forest: number; open: number; mountain: number; defend: number; morale: number; losses: number }
export const DOCTRINES: readonly DoctrineInfo[] = [
  // forest/open/mountain: força no terreno da batalha; defend: força extra defendendo (parado); morale: moral de saída; losses: perdas próprias.
  { name: 'emboscada de mata', forest: 1.5, open: 0.8, mountain: 1.1, defend: 1.1, morale: 1, losses: 0.9 },
  { name: 'assalto em massa', forest: 0.8, open: 1.35, mountain: 0.8, defend: 0.9, morale: 1, losses: 1.15 },
  { name: 'defesa de serra', forest: 1, open: 0.9, mountain: 1.5, defend: 1.4, morale: 1, losses: 0.9 },
  { name: 'terra arrasada', forest: 1, open: 1, mountain: 1, defend: 1.2, morale: 0.95, losses: 0.85 },
  { name: 'ataque a todo custo', forest: 1.05, open: 1.15, mountain: 0.95, defend: 0.8, morale: 1.4, losses: 1.5 },
  // M7: tanques e artilharia em massa rompendo em profundidade (planície e indústria pesada; fraca na mata e na serra).
  { name: 'batalha profunda', forest: 0.75, open: 1.55, mountain: 0.75, defend: 0.9, morale: 1.05, losses: 1.1 },
];
