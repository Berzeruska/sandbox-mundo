// Números dos poderes dos míticos (fase 2 da ordem final; `docs/M3-miticos.md`). Tudo por ano de jogo. Lista do que cada um muda e a
// faixa segura em `docs/calibrar.md`. Os poderes estão em `src/world/ecology.ts` (stepMythics).
export const MYTHIC_POWERS = {
  /** Cthulhu: chance por ano de se erguer (tsunami na costa e o mar do bloco esvazia). Faixa segura 0,03–0,3. */
  cthulhuRise: 0.12,
  /** Parte da vida do mar do bloco que foge quando ele se ergue. 0,2–0,8. */
  cthulhuFlee: 0.5,
  /** Dagon: quanto o cardume do bloco cresce por ano (vezes). 1,05–1,6. */
  dagonFish: 1.25,
  /** Parte dos bichos de terra da costa vizinha que foge por ano. 0,05–0,5. */
  dagonShore: 0.25,
  /** Shoggoth: apetite inicial (carne por ano) e quanto cresce por carne comida; teto de tamanho. */
  shoggothAppetite: 18, shoggothGrow: 0.004, shoggothMax: 4,
  /** Coisas Antigas: chance por ano de erguer uma ruína onde estão (só no frio). 0,1–1. */
  elderBuild: 0.5,
  /** Mi-Go: jazidas de metal reveladas por ano no bloco, e chance de gastar um tamanho da jazida. */
  migoReveal: 3, migoDeplete: 0.15,
  /** Mi-Go: parte dos bichos pequenos do bloco que eles levam por ano. 0,02–0,3. */
  migoTake: 0.1,
  /** A Cor: parte da vida do bloco que definha por ano; células que viram descampado cinza por ano; anos até subir ao céu. */
  colourDrain: 0.3, colourBlight: 6, colourYears: 30,
  /** Nyarlathotep: parte dos bichos que o segue quando ele muda de bloco. 0,1–0,7. */
  nyarlathotepFollow: 0.4,
  /** Yog-Sothoth: parte dos bichos grandes esmagados em cada bloco por onde a cria passa. 0,2–0,9. */
  yogCrush: 0.6,
  /** Azathoth: desastres por ano na região, raio (blocos) e anos até sumir. */
  azathothStrikes: 1, azathothRadius: 2, azathothYears: 12,
} as const;
