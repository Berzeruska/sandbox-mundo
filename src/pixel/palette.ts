import { Biome } from '../world/biomes';

/**
 * Cores do estilo pixel 2D (`docs/M3-estilo.md`). Os tons vêm das medidas que o usuário tirou dos vídeos de referência;
 * os biomas que os vídeos não mostram seguem a mesma regra: 3 ou 4 tons bem próximos, sem saturar.
 */
export type Rgb = readonly [number, number, number];

export function hex(s: string): Rgb {
  const v = parseInt(s.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

const tones = (...list: string[]): readonly Rgb[] => list.map(hex);

/** Tons do chão por bioma: um deles é sorteado por pixel. */
export const GROUND: Readonly<Record<number, readonly Rgb[]>> = {
  [Biome.Savanna]: tones('#bfb380', '#b6ac79', '#c3b883', '#bbb07d'),
  [Biome.HotDesert]: tones('#d5c08f', '#dfc897', '#dbc493', '#d8c391'),
  [Biome.ColdDesert]: tones('#b9ad94', '#b3a78e', '#bfb39a', '#b6aa91'),
  [Biome.TemperateForest]: tones('#5b744d', '#577149', '#526c46', '#59724b'),
  [Biome.TropicalForest]: tones('#455d38', '#4a5c3a', '#43593a', '#475b39'),
  [Biome.Grassland]: tones('#677f4d', '#637b4a', '#6c8451', '#657d4b'),
  [Biome.Steppe]: tones('#a39f6c', '#9c9867', '#a8a471', '#a09c6a'),
  [Biome.Tundra]: tones('#8b9177', '#868c72', '#91977c', '#899075'),
  [Biome.Taiga]: tones('#4f6649', '#4b6245', '#536a4c', '#4d6447'),
  [Biome.Swamp]: tones('#4f5f45', '#4b5a42', '#53644a', '#4d5c44'),
  [Biome.Mountain]: tones('#8a8273', '#847c6d', '#90887a', '#878071'),
  [Biome.SnowyPeak]: tones('#e3ebee', '#eef5f8', '#f2fbfd', '#e8f0f3'),
  [Biome.Ice]: tones('#e3ebee', '#eef5f8', '#f2fbfd', '#e8f0f3'),
  [Biome.Beach]: tones('#d8c087', '#ddc78c', '#e6cf93', '#dbc48a'),
};

/** Água: fundo, raso e a faixa encostada na praia; espuma clara em degraus. */
// Mar de perto com a cor do mar do globo (#0e2d5d, do vídeo), clareando só perto da costa.
export const WATER_DEEP = tones('#0e2d5d', '#0d2b5a', '#102f60');
export const WATER_SHALLOW = tones('#16396e', '#15376b', '#183c72');
export const WATER_SHORE = tones('#22507f', '#214d7c', '#245383');
export const FOAM = tones('#8fcfdc', '#a6dbe4');
/** Mar congelado e gelo boiando. */
export const SEA_ICE = tones('#c9dfe8', '#d3e7ee', '#c4dbe5');

/** Terra queimada e cinza (o fogo do M2 deixa o chão assim até a vegetação voltar). */
// Queimado: marrom-acinzentado de valor médio (o preto fica para o carvão em pontos, `paint.ts`).
export const BURNED = tones('#585042', '#51493c', '#5f5647');
export const ASH = tones('#6d6a62', '#66635c', '#747169');
/** Terra revirada da destruição (vídeos de guerra). */
export const DIRT = tones('#4c4229', '#544a2f', '#463d26');
export const LAVA = tones('#f08a2a', '#f6b13c', '#e0601e');
export const BASALT = tones('#3a3634', '#34302e', '#403b38');

/** Sombra no chão: a cor do chão escurecida e puxada para o cinza-esverdeado (na savana dá perto de #7c7d6b). */
export const SHADOW_MUL: Rgb = [0.65, 0.7, 0.82];

export function biomeTones(biome: number): readonly Rgb[] {
  return GROUND[biome] ?? (GROUND[Biome.Grassland] as readonly Rgb[]);
}

export function mean(list: readonly Rgb[]): [number, number, number] {
  let r = 0, g = 0, b = 0;
  for (const c of list) { r += c[0]; g += c[1]; b += c[2]; }
  return [r / list.length, g / list.length, b / list.length];
}

export function mix(a: Rgb, b: Rgb, t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
