/**
 * Ícones da interface em pixel (ordem final, item 9): cada um desenhado à mão numa grade de 12 × 12 com a paleta abaixo, no lugar dos emojis.
 * O desenho vira uma imagem (canvas → URL) uma vez só e é mostrado ampliado sem suavizar (`image-rendering: pixelated`).
 * Letras: o contorno, y/Y amarelo, r/R laranja e vermelho, b/B azul, w branco, g/G verde, k/K marrom, s/S cinza, p roxo, c ciano, n preto.
 */
const PAL: Record<string, string> = {
  o: '#2a1a0e', y: '#f2c14e', Y: '#ffe7a0', r: '#e07a2a', R: '#b8401c', b: '#3a78c8', B: '#9cc8f4', w: '#f4f1e8',
  g: '#5c9e3c', G: '#2f6a2a', k: '#8a5a30', K: '#4e301a', s: '#9a968c', S: '#5e5b54', p: '#8a5ab8', c: '#5fc8c8', n: '#141414',
};

const ICONS: Record<string, readonly string[]> = {
  clock: ['....oooo....', '..oowwwwoo..', '.owwwwwwwwo.', '.owwwwowwwo.', 'owwwwwowwwwo', 'owwwwwowwwwo', 'owwwwwoooowo', 'owwwwwwwwwwo', '.owwwwwwwwo.', '.owwwwwwwwo.', '..oowwwwoo..', '....oooo....'],
  mountain: ['............', '.....oo.....', '....owwo....', '...owwsso...', '...owssSo...', '..osssSSSo..', '..ossSSSSo..', '.osssSSSSSo.', '.ossSSSSSSo.', 'oggGGGGGGGGo', 'oGGGGGGGGGGo', 'oooooooooooo'],
  volcano: ['....r..R....', '...rYr.r....', '....rYr.....', '....oRo.....', '...oRRRo....', '...okRko....', '..okkRkko...', '..okkRkkko..', '.okkkRkkkko.', '.okkkkRkkko.', 'okkkkkkkkkko', 'oooooooooooo'],
  globe: ['....oooo....', '..oobbbboo..', '.obbggbbbbo.', '.obgggbbggo.', 'obbgggbbggbo', 'obbbggbbbgbo', 'obbbbbbbbbbo', 'obbbbggbbbbo', '.obbbgggbbo.', '.obbbbgbbbo.', '..oobbbboo..', '....oooo....'],
  thermo: ['.....oo.....', '....owwo....', '....owwo.o..', '....owwo....', '....oRwo.o..', '....oRwo....', '....oRwo.o..', '....oRRo....', '...oRRRRo...', '...oRRRRo...', '...oRRRRo...', '....oooo....'],
  paw: ['............', '..oo....oo..', '.okko..okko.', '.okko..okko.', '..oo.oo.oo..', 'oo..okko..oo', 'kko.okko.okk', 'oo..oooo..oo', '...okkkko...', '..okkkkkko..', '..okkkkkko..', '...oooooo...'],
  planet: ['............', '.....ooo..oo', '...oorrroooy', '..orrrrroyo.', '.orrrRrroyo.', '.orrrrrryro.', '.orrRrryrro.', '.orrrryrrro.', '.oooyyrrro..', 'oyyoorrroo..', 'oo...ooo....', '............'],
  pause: ['............', '..oooo.oooo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oyyo.oyyo.', '..oooo.oooo.', '............'],
  play: ['............', '..oo........', '..oyoo......', '..oyyyoo....', '..oyyyyyoo..', '..oyyyyyyyo.', '..oyyyyyyyo.', '..oyyyyyoo..', '..oyyyoo....', '..oyoo......', '..oo........', '............'],
  ffwd: ['............', 'oo....oo....', 'oyoo..oyoo..', 'oyyyoooyyyoo', 'oyyyyyoyyyyo', 'oyyyyyoyyyyo', 'oyyyyyoyyyyo', 'oyyyyyoyyyyo', 'oyyyoooyyyoo', 'oyoo..oyoo..', 'oo....oo....', '............'],
  skip: ['............', 'oo...oo..oo.', 'oyoo.oyoooyo', 'oyyyooyyyoyo', 'oyyyyoyyyoyo', 'oyyyyoyyyoyo', 'oyyyyoyyyoyo', 'oyyyyoyyyoyo', 'oyyyooyyyoyo', 'oyoo.oyoooyo', 'oo...oo..oo.', '............'],
  rocket: ['.....oo.....', '....owwo....', '....owwo....', '...owbbwo...', '...owbbwo...', '...owwwwo...', '...owwwwo...', '..oowwwwoo..', '.oRowwwwoRo.', '.oRRooooRRo.', '....oyyo....', '.....rr.....'],
  hand: ['....o.o.....', '...okokoo...', '...okokoko..', '.o.okokoko..', 'oko.okkkko..', 'okko.kkkko..', '.okkokkkko..', '..okkkkkko..', '..okkkkkko..', '...okkkko...', '...okkkko...', '....oooo....'],
  pick: ['..oooooo....', '.osssssso...', 'oss....osso.', 'os......oso.', 'o.....oo.o..', '.....oko....', '....oko.....', '...oko......', '..oko.......', '.oko........', 'oko.........', 'oo..........'],
  drop: ['.....oo.....', '.....obo....', '....obbo....', '....obbbo...', '...obbbbo...', '...obBbbbo..', '..obBbbbbo..', '..obBbbbbo..', '..obbbbbbo..', '..obbbbbbo..', '...obbbbo...', '....oooo....'],
  snow: ['.....oo.....', '..o..oo..o..', '...o.oo.o...', '....oBBo....', '.o..oBBo..o.', 'oooooBBooooo', 'oooooBBooooo', '.o..oBBo..o.', '....oBBo....', '...o.oo.o...', '..o..oo..o..', '.....oo.....'],
  fire: ['.....o......', '....oro.....', '....orro....', '...orrro.o..', '..orrYrrooro', '..orYYrrrrro', '.orrYYYrrrro', '.orYYwYYrrro', '.orYwwwYrrro', '.orrYwYYrro.', '..orrYYrro..', '...oooooo...'],
  boom: ['.o...o...o..', '.oo.oro.oo..', '.oro.ro.oro.', '..orryyrro..', 'oorryyyyrroo', '.orryywyyro.', '.orryywwyro.', 'oorryyyyrroo', '..orryyyro..', '.oro.ro.oro.', '.oo.oro..oo.', '.o...o...o..'],
  wave: ['............', '......oooo..', '....oowwbbo.', '...owbbbbbbo', '..obbbooobbo', '..obbo...ob.', '.obbbo......', '.obbbbo..oo.', 'obbbbbboobbo', 'obbbbbbbbbbo', 'obbbbbbbbbbo', 'oooooooooooo'],
  desert: ['........oo..', '.......oyyo.', '.......oyyo.', '...o....oo..', '..ogo.......', '..ogo.o.....', '..ogoogo....', '..oggggo....', '..ogo.......', '.oyyyyyyyyo.', 'oyyYyyyyYyyo', 'oooooooooooo'],
  rain: ['...oooo.....', '..owwwwoo...', '.owwwwwwwoo.', 'owwwwwwwwwwo', 'oSwwwwwwwwSo', '.oSSSSSSSSo.', '..oooooooo..', '..b...b...b.', '.b...b...b..', '...b...b....', '..b...b...b.', '............'],
  cyclone: ['............', '...oooooo...', '..obbbbbbo..', '.obboooobbo.', '.obo.oo.obo.', '.obo.obo.bo.', '.obo..obbbo.', '.obbo..ooo..', '..obbo......', '...obbbbbo..', '....ooooo...', '............'],
  bolt: ['......oooo..', '.....oyyo...', '....oyyo....', '...oyyo.....', '..oyyyyyoo..', '..ooooyyo...', '.....oyo....', '....oyo.....', '...oyo......', '...oo.......', '..oo........', '............'],
  meteor: ['............', 'r...........', '.r.r........', '..r.rr......', '...rrrr.....', '.r..rrroo...', '....rrokko..', '.....okkkko.', '.....okKkko.', '.....okkKko.', '......okko..', '.......oo...'],
  tornado: ['oooooooooooo', 'osssswwsssso', '.ossssssssso', '..osswwsso..', '...ossssso..', '....osswo...', '....ossso...', '.....osso...', '.....oso....', '....oso.....', '....oo......', '...o........'],
  dice: ['............', '.oooooooooo.', '.owwwwwwwwo.', '.ownwwwwwwo.', '.owwwwwwnwo.', '.owwwwwwwwo.', '.owwwnnwwwo.', '.owwwwwwwwo.', '.ownwwwwwwo.', '.owwwwwwnwo.', '.oooooooooo.', '............'],
  chart: ['o...........', 'o.........R.', 'o........RR.', 'o.......R...', 'o..R...R....', 'o.R.R.R.....', 'oR...R......', 'o...........', 'o.yy.yy.yy..', 'o.yy.yy.yy..', 'o.yy.yy.yy..', 'oooooooooooo'],
  puzzle: ['............', '.oooo.oooo..', '.oggoooggo..', '.oggggggggo.', '.ooggggggggo', 'ogggggggggo.', 'ogggggggggo.', '.ooggggggoo.', '.oggggggggo.', '.oggoooggo..', '.oooo.oooo..', '............'],
  gem: ['............', '...oooooo...', '..occwwcco..', '.occwccwcco.', 'oooooooooooo', 'occcccccccco', '.occcccccco.', '..occcccco..', '...occcco...', '....occo....', '.....oo.....', '............'],
  map: ['............', 'oooo.oooo...', 'oyyyooyyyooo', 'oyyRyoyyyyyo', 'oyyyRyRyyyyo', 'oyyyyRyRyyyo', 'oyyyyyyyRyyo', 'oyyyyyyyyRyo', 'oyyyyoyyyyRo', 'oooyyooyyyyo', '...oooo.oooo', '............'],
  moon: ['............', '....oooo....', '..ooYYYoo...', '.oYYYoo.....', '.oYYo.......', 'oYYYo.......', 'oYYYo.......', 'oYYYYo......', '.oYYYYoo..o.', '.ooYYYYYoo..', '...ooYYoo...', '.....oo.....'],
  speaker: ['............', '.....o......', '....oko...o.', '...okko.o..o', 'oooKkko..o.o', 'okkKkko..o.o', 'okkKkko..o.o', 'oooKkko..o.o', '...okko.o..o', '....oko...o.', '.....o......', '............'],
  cloud: ['............', '............', '....oooo....', '...owwwwo...', '..owwwwwwoo.', '.owwwwwwwwwo', 'owwwwwwwwwwo', 'owwwwwwwwwwo', 'oSwwwwwwwwSo', '.oSSSSSSSSo.', '..oooooooo..', '............'],
  egg: ['............', '....oooo....', '...owwwwo...', '..owwwwwwo..', '..owwwwwwo..', '.ooyyooyyoo.', 'oyyyyyyyyyyo', 'oyyoyyyyoyyo', 'oyyyyrryyyyo', '.oyyyyyyyyo.', '..oooooooo..', '............'],
  skull: ['............', '...oooooo...', '..owwwwwwo..', '.owwwwwwwwo.', '.owoowwoowo.', '.ownnowonwo.', '.owoowwoowo.', '.owwwwnwwwo.', '..owwwwwwo..', '..owowowo...', '...oooooo...', '............'],
  camera: ['............', '..oooo......', '.owwwwo.....', 'oooooooooo..', 'oSSSSSSSSoo.', 'oSSoooSSSoso', 'oSoBBBoSSoso', 'oSoBwBoSSoso', 'oSoBBBoSSoso', 'oSSoooSSSoo.', 'oooooooooo..', '............'],
  dna: ['.o.......o..', '.ob.....ro..', '..ob...ro...', '...owwwo....', '....obro....', '...or.bo....', '..oro.obo...', '.oro...obo..', '.owwwwwwwo..', '..ob...ro...', '...ob.ro....', '....oro.....'],
  bug: ['..o....o....', '...o..o.....', '..oooooo....', '.oRRnnRRo...', 'oRRnRRnRRo..', 'oRRRnnRRRo..', 'oRnRnnRnRo..', 'oRRRnnRRRo..', 'oRnRnnRnRo..', '.oRRnnRRo...', '..oooooo....', '............'],
  compass: ['....oooo....', '..oowwwwoo..', '.owwwRwwwwo.', '.owwwRRwwwo.', 'owwwwRRwwwwo', 'owwwwRoswwwo', 'owwwwoSSwwwo', 'owwwwwSSwwwo', '.owwwwwSwwo.', '.owwwwwwwwo.', '..oowwwwoo..', '....oooo....'],
  close: ['............', '.oo......oo.', '.oyo....oyo.', '..oyo..oyo..', '...oyooyo...', '....oyyo....', '....oyyo....', '...oyooyo...', '..oyo..oyo..', '.oyo....oyo.', '.oo......oo.', '............'],
  menu: ['............', '............', 'oooooooooooo', 'oyyyyyyyyyyo', 'oooooooooooo', '............', 'oooooooooooo', 'oyyyyyyyyyyo', 'oooooooooooo', '............', 'oooooooooooo', 'oyyyyyyyyyyo'],
  warn: ['.....oo.....', '....oyyo....', '....oyyo....', '...oyyyyo...', '...oynnyo...', '..oyynnyyo..', '..oyynnyyo..', '.oyyynnyyyo.', '.oyyyyyyyyo.', 'oyyyynnyyyyo', 'oyyyyyyyyyyo', 'oooooooooooo'],
  candle: ['.....o......', '....oro.....', '....oYo.....', '.....o......', '....owwo....', '....owwo....', '....owwo....', '....owwo....', '....owwo....', '..oooooooo..', '..okkkkkko..', '...oooooo...'],
  cross: ['.....oo.....', '....owwo....', '....owwo....', '.oooowwoooo.', '.owwwwwwwwo.', '.oooowwoooo.', '....owwo....', '....owwo....', '....owwo....', '....owwo....', '....owwo....', '....oooo....'],
  sprout: ['............', '.oo....oo...', 'oggo..oggo..', 'ogggoogggo..', '.oggoogggo..', '..oogoogo...', '....ogo.....', '....ogo.....', '....ogo.....', '..ooooooo...', '.okkkkkkko..', 'oooooooooo..'],
  check: ['............', '..........oo', '.........ogo', '........ogo.', '.......ogo..', 'oo....ogo...', 'ogo..ogo....', '.ogoogo.....', '..oggo......', '...oo.......', '............', '............'],
  island: ['...ooo.oo...', '..oggGoGGo..', '...ooGGoo...', '....okko....', '.....oko....', '.....oko....', '...ooyyoo...', '..oyyyyyyo..', 'bbbbbbbbbbbb', 'bBbbbbbBbbbb', 'bbbbBbbbbbBb', 'bbbbbbbbbbbb'],
};

/** Emoji usado no código → desenho. */
const FROM_EMOJI: Record<string, string> = {
  '⏱️': 'clock', '⏱': 'clock', '⛰️': 'mountain', '⛰': 'mountain', '🌋': 'volcano', '🌍': 'globe', '🌡️': 'thermo', '🌡': 'thermo', '🐾': 'paw', '🪐': 'planet',
  '⏸': 'pause', '▶': 'play', '⏩': 'ffwd', '⏭': 'skip', '🚀': 'rocket', '✋': 'hand', '⛏️': 'pick', '⛏': 'pick', '💧': 'drop', '❄️': 'snow', '❄': 'snow',
  '🔥': 'fire', '💥': 'boom', '🌊': 'wave', '🏜️': 'desert', '🏜': 'desert', '🌧️': 'rain', '🌧': 'rain', '🌀': 'cyclone', '⚡': 'bolt', '☄️': 'meteor', '☄': 'meteor',
  '🌪️': 'tornado', '🌪': 'tornado', '🎲': 'dice', '📈': 'chart', '🧩': 'puzzle', '💎': 'gem', '🗺️': 'map', '🗺': 'map', '🔊': 'speaker', '🌙': 'moon', '☁️': 'cloud', '☁': 'cloud', '🐣': 'egg',
  '💀': 'skull', '🎥': 'camera', '🧬': 'dna', '🐞': 'bug', '🧭': 'compass', '✕': 'close', '☰': 'menu', '⚠️': 'warn', '⚠': 'warn', '🕯️': 'candle', '🕯': 'candle',
  '✝️': 'cross', '✝': 'cross', '🌱': 'sprout', '✓': 'check', '🏝️': 'island', '🏝': 'island',
};

export const PIXEL_ICON_NAMES = Object.keys(ICONS);
export const PIXEL_ICON_PALETTE = PAL;
export function iconGrid(name: string): readonly string[] | undefined { return ICONS[name]; }
export function iconNameOf(emoji: string): string | undefined { return FROM_EMOJI[emoji]; }

const urls = new Map<string, string>();
function urlOf(name: string): string | null {
  const hit = urls.get(name);
  if (hit) return hit;
  const g = ICONS[name];
  if (!g || typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 12; c.height = 12;
  const x = c.getContext('2d');
  if (!x) return null;
  g.forEach((row, y) => { for (let i = 0; i < row.length; i++) { const col = PAL[row[i] as string]; if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } } });
  const u = c.toDataURL();
  urls.set(name, u);
  return u;
}

/**
 * Um elemento com o ícone em pixel (classe `px-icon`); um emoji sem desenho fica como texto (nunca some nada da interface).
 * `cls` é a classe que o lugar já usava (tamanho e posição seguem os mesmos).
 */
export function pixelIcon(emoji: string, cls = ''): HTMLElement {
  const s = document.createElement('span');
  const name = FROM_EMOJI[emoji], u = name ? urlOf(name) : null;
  if (u) {
    s.className = `${cls} px-icon`.trim();
    s.style.backgroundImage = `url(${u})`;
    s.setAttribute('aria-hidden', 'true');
  } else {
    s.className = cls;
    s.textContent = emoji;
  }
  return s;
}
