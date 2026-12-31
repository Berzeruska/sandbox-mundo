/**
 * Política e mente (M5, `docs/05-civilizacao-politica.md`): regimes, sistemas econômicos, filosofias dos líderes, ações e as regras de
 * golpe, revolução e reforma. Tudo aqui é dado para ajustar; as faixas seguras estão em `docs/calibrar.md` (Política, M5).
 */

/** Regimes em ordem histórica; os modernos (4 a 7) são irmãos: a revolução ou a reforma escolhe um. */
export const Regime = { Chiefdom: 0, Feudal: 1, Kingdom: 2, Monarchy: 3, Republic: 4, Constitutional: 5, Dictatorship: 6, OneParty: 7 } as const;
export type Regime = (typeof Regime)[keyof typeof Regime];

export interface RegimeInfo {
  /** Nome do regime (cartão e Crônica). */
  name: string;
  /** Como o país se chama nesse regime (X = nome da capital ou do povo). */
  title: string;
  /** Requisitos para subir para o próximo estágio automaticamente (o poder divino ignora). */
  next: Regime | null;
  needPop: number;
  needVillages: number;
  needWealth: number;
  needYears: number;
  needLegit: number;
  /** Como o sucessor é escolhido quando o líder morre: herdeiro, conselho, eleição ou o mais forte. */
  succession: 'heir' | 'council' | 'election' | 'strongest';
  /** Quanto o regime dá de estabilidade (somado na legitimidade a cada passo) e quanto o líder manda (peso das ações). */
  stability: number;
}

export const REGIMES: readonly RegimeInfo[] = [
  { name: 'chefia', title: 'Chefia de X', next: Regime.Feudal, needPop: 700, needVillages: 3, needWealth: 60, needYears: 60, needLegit: 40, succession: 'strongest', stability: 0 },
  { name: 'feudos e burgos', title: 'Senhorios de X', next: Regime.Kingdom, needPop: 1600, needVillages: 5, needWealth: 220, needYears: 80, needLegit: 45, succession: 'heir', stability: 0.5 },
  { name: 'reino feudal', title: 'Reino de X', next: Regime.Monarchy, needPop: 1500, needVillages: 6, needWealth: 500, needYears: 100, needLegit: 50, succession: 'heir', stability: 1 },
  { name: 'monarquia centralizada', title: 'Monarquia de X', next: null, needPop: 0, needVillages: 0, needWealth: 0, needYears: 0, needLegit: 0, succession: 'heir', stability: 1.2 },
  { name: 'república', title: 'República de X', next: null, needPop: 0, needVillages: 0, needWealth: 0, needYears: 0, needLegit: 0, succession: 'election', stability: 1.4 },
  { name: 'monarquia constitucional', title: 'Reino Unido de X', next: null, needPop: 0, needVillages: 0, needWealth: 0, needYears: 0, needLegit: 0, succession: 'heir', stability: 1.5 },
  { name: 'ditadura', title: 'Estado de X', next: null, needPop: 0, needVillages: 0, needWealth: 0, needYears: 0, needLegit: 0, succession: 'strongest', stability: 0.6 },
  { name: 'partido único', title: 'República Popular de X', next: null, needPop: 0, needVillages: 0, needWealth: 0, needYears: 0, needLegit: 0, succession: 'council', stability: 0.9 },
];

/** Os sistemas econômicos como regras (multiplicadores): produção de comida e riqueza, desigualdade, inovação e estabilidade. */
export const Economy = { Traditional: 0, Feudal: 1, Mercantile: 2, Market: 3, Planned: 4, Mixed: 5 } as const;
export type Economy = (typeof Economy)[keyof typeof Economy];
export interface EconomyInfo { name: string; food: number; wealth: number; inequality: number; innovation: number; stability: number; crisis: number }
export const ECONOMIES: readonly EconomyInfo[] = [
  // crisis: chance por década de uma crise (escassez no planificado, quebra no mercado), que tira comida e legitimidade.
  { name: 'tradicional', food: 1, wealth: 0.6, inequality: 0.2, innovation: 0.2, stability: 0.6, crisis: 0.02 },
  { name: 'feudal', food: 1.05, wealth: 0.8, inequality: 0.6, innovation: 0.3, stability: 0.5, crisis: 0.03 },
  { name: 'mercantilista', food: 1.05, wealth: 1.2, inequality: 0.55, innovation: 0.5, stability: 0.45, crisis: 0.05 },
  { name: 'mercado', food: 1.1, wealth: 1.5, inequality: 0.65, innovation: 0.9, stability: 0.35, crisis: 0.1 },
  { name: 'planificado', food: 0.95, wealth: 0.9, inequality: 0.15, innovation: 0.35, stability: 0.55, crisis: 0.12 },
  { name: 'misto', food: 1.08, wealth: 1.25, inequality: 0.4, innovation: 0.7, stability: 0.6, crisis: 0.05 },
];

/** Os 6 eixos das ideologias (0 = o primeiro, 1 = o segundo). */
export const AXES = ['autoridade ↔ liberdade', 'coletivismo ↔ individualismo', 'nacionalismo ↔ cosmopolitismo', 'tradição ↔ progresso', 'religiosidade ↔ secularismo', 'militarismo ↔ pacifismo'] as const;
export const AXIS_COUNT = 6;

export const Philosophy = { Utilitarian: 0, Stoic: 1, Machiavellian: 2, Idealist: 3, Pragmatic: 4 } as const;
export type Philosophy = (typeof Philosophy)[keyof typeof Philosophy];
export const PHILOSOPHIES = ['utilitarista', 'estoico', 'maquiavélico', 'idealista', 'pragmático'] as const;

/** Traços numéricos dos líderes (0–1). */
export const TRAITS = ['aversão a risco', 'ambição', 'crueldade', 'nacionalismo', 'honra', 'competência'] as const;
export const Trait = { Risk: 0, Ambition: 1, Cruelty: 2, Nationalism: 3, Honor: 4, Competence: 5 } as const;
export type Trait = (typeof Trait)[keyof typeof Trait];

/** Classes sociais (M5): elite cultural, classe política, classe militar e operários. */
export const CLASSES = ['elite cultural', 'classe política', 'classe militar', 'operários'] as const;
export const Class = { Culture: 0, Politics: 1, Military: 2, Workers: 3 } as const;
export type Class = (typeof Class)[keyof typeof Class];
/** Fração da população em cada classe (somam 1) e peso da satisfação de cada uma na legitimidade. */
export const CLASS_SHARE = [0.04, 0.06, 0.1, 0.8] as const;
export const CLASS_WEIGHT = [0.15, 0.25, 0.25, 0.35] as const;

/** Ações do líder (IA por utilidade, a cada `POLITICS.period` anos). */
export const Action = { TaxDown: 0, TaxUp: 1, Reform: 2, Repress: 3, Open: 4, Found: 5, Feast: 6, Army: 7 } as const;
export type Action = (typeof Action)[keyof typeof Action];
export const ACTIONS = ['baixou impostos', 'subiu impostos', 'fez uma reforma', 'reprimiu os descontentes', 'abriu as liberdades', 'mandou fundar uma aldeia', 'deu festas e obras', 'fortaleceu o exército'] as const;

export const POLITICS = {
  /** Anos entre as decisões do líder e as contas de legitimidade (1–10). */
  period: 5,
  /** Ruído semeado na nota de cada ação (0–0,5): mais ruído, líderes menos previsíveis. */
  noise: 0.15,
  /** Idade em que o líder assume (média) e a vida máxima (anos). */
  leaderAge: 32,
  leaderMaxAge: 85,
  /** Quanto a legitimidade anda por passo, no máximo (0–20). */
  legitStep: 6,
  /** Golpe: chance por passo quando as condições valem (0–0,5). Condições: militar insatisfeito, legitimidade baixa, polarização alta. */
  coupChance: 0.12,
  coupMilitary: 0.35,
  coupLegit: 35,
  coupPolar: 0.22,
  /** Revolução: operários insatisfeitos, legitimidade baixa e desigualdade alta (a fome dobra a chance); em reino, monarquia ou ditadura. */
  revoChance: 0.1,
  revoWorkers: 0.45,
  revoLegit: 45,
  revoInequality: 0.5,
  /** Reforma pacífica (para monarquia constitucional ou república): anos seguidos de prosperidade e baixa polarização. */
  reformYears: 60,
  reformPolar: 0.26,
  /** Sócrates: chance por passo num país com elite cultural forte, a partir do reino (0–0,05). */
  socratesChance: 0.01,
  /** Fluxo das ideias por passo (0–0,1): quanto cada classe puxa o país e o país puxa as classes. */
  ideaFlow: 0.03,
} as const;

/** Regras de transição em tabela: quando as condições valem, a chance é sorteada; o desfecho tem pesos. */
export interface TransitionRule {
  name: 'golpe' | 'revolucao' | 'reforma' | 'restauracao';
  /** Regimes de onde ela pode sair. */
  from: readonly Regime[];
  /** Desfechos possíveis e pesos; `auto` = decide pela ideologia (autoridade → ditadura/partido único; liberdade → república). */
  outcomes: readonly { to: Regime; weight: number }[];
}
export const TRANSITIONS: readonly TransitionRule[] = [
  { name: 'golpe', from: [Regime.Kingdom, Regime.Monarchy, Regime.Republic, Regime.Constitutional, Regime.OneParty, Regime.Feudal], outcomes: [{ to: Regime.Dictatorship, weight: 1 }] },
  { name: 'revolucao', from: [Regime.Kingdom, Regime.Monarchy, Regime.Dictatorship], outcomes: [{ to: Regime.Republic, weight: 0.45 }, { to: Regime.OneParty, weight: 0.25 }, { to: Regime.Dictatorship, weight: 0.15 }, { to: Regime.Monarchy, weight: 0.15 }] },
  { name: 'reforma', from: [Regime.Monarchy, Regime.Dictatorship, Regime.OneParty], outcomes: [{ to: Regime.Constitutional, weight: 0.5 }, { to: Regime.Republic, weight: 0.5 }] },
  { name: 'restauracao', from: [Regime.Republic, Regime.Dictatorship], outcomes: [{ to: Regime.Monarchy, weight: 1 }] },
];
