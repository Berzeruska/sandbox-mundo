/**
 * Tecnologia militar (M7, `docs/M7-especificacao.md`): as épocas, a pesquisa, os recursos estratégicos que cada época pede e os
 * efeitos na guerra, na energia e no ambiente. Faixas seguras em `docs/calibrar.md` (Tecnologia).
 */
import { Resource as R } from '../world/resources';

export const Era = { Ancient: 0, Gunpowder: 1, Industrial: 2, Mechanized: 3, Air: 4, Atomic: 5 } as const;
export type Era = (typeof Era)[keyof typeof Era];

export interface EraInfo {
  name: string;
  /** Pesquisa acumulada para chegar nela. */
  need: number;
  /** Recursos: precisa de pelo menos um de cada grupo (lista de listas). */
  resources: readonly (readonly number[])[];
  /** Quanto carbono por pessoa por ano o país queima nela (energia). */
  carbon: number;
}

export const ERAS: readonly EraInfo[] = [
  { name: 'antiga', need: 0, resources: [], carbon: 0 },
  { name: 'pólvora', need: 4e5, resources: [[R.Sulfur, R.Nitrates, R.Iron]], carbon: 0 },
  { name: 'industrial', need: 1.2e6, resources: [[R.Coal, R.Iron]], carbon: 1 },
  { name: 'mecanizada', need: 2.4e6, resources: [[R.Oil]], carbon: 2 },
  { name: 'aérea', need: 3.6e6, resources: [[R.Oil], [R.Bauxite, R.Copper]], carbon: 3 },
  { name: 'atômica', need: 5.2e6, resources: [[R.Uranium]], carbon: 3 },
];

export const TECH = {
  /** Pesquisa por pessoa por ano (vezes a inovação da economia e o intelecto do povo). */
  rate: 3,
  /** Distância (células) de uma aldeia do país em que a jazida conta como dele. */
  reach: 8,
  /** Pólvora: perdas da batalha multiplicadas. */
  gunpowder: 1.3,
  /** Soldados por tanque (a tripulação e o apoio) e por avião. */
  crew: 60,
  pilots: 120,
  /** Força extra de quem tem tanques no aberto (por fração de tanques) e quanto do bônus da trincheira inimiga sobra contra eles. */
  tankPower: 0.6,
  tankVsTrench: 0.35,
  /** Bombardeio: chance por ano de guerra de um país aéreo bombardear um povo inimigo; gente que morre; crateras grandes; tamanho delas. */
  bombChance: 0.35,
  bombKill: 0.12,
  bombCraters: 3,
  bombSize: 3,
  /** Carbono do mundo para cada grau de aquecimento; aquecimento máximo (°C); quanto o carbono some sozinho por ano (fração). */
  carbonPerDegree: 4e6,
  maxWarming: 2.5,
  carbonDecay: 0.002,
  /** Reconstrução depois da paz: anos e crescimento extra por ano (vezes a riqueza da economia). */
  rebuildYears: 30,
  rebuildRate: 0.012,
} as const;
