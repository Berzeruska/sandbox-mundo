import type { Grid, Palette } from './sprite-grid';

/**
 * As grades dos bichos de terra, pixel a pixel (`src/pixel/beasts.ts` monta os quadros). Olham para a direita.
 * Letras: o mais escuro (olho, casco, nariz) · d escuro (dorso, lado de lá) · f perna do lado de lá · m corpo · l luz em cima ·
 * u claro (barriga, focinho) · k chifre ou presa · demais letras, a paleta de cada um diz.
 * Pernas reaproveitadas entre bichos do mesmo porte são a mesma grade desenhada uma vez (não uma conta).
 */
export interface Beast {
  pal: Palette;
  /** Tronco, cabeça e cauda, sem as pernas. */
  body: Grid;
  /** Quadro inteiro (com as pernas) de cabeça no chão, comendo. */
  eat: Grid;
  /** Tronco esticado para a corrida (se faltar, o de parado). */
  runBody?: Grid;
  /** Corpo de cada passo, se mudar (asas da águia). */
  walkBody?: readonly [Grid, Grid, Grid, Grid];
  legs: { idle: Grid; walk: readonly [Grid, Grid, Grid, Grid]; run: readonly [Grid, Grid] };
  /** Quadro inteiro do ataque (bote, chifrada, patada ou coice). */
  attack: Grid;
  /** Quadro inteiro deitado de lado. */
  dead: Grid;
  /** Coluna do pé (o meio do bicho); a mesma em todos os quadros, para ele não pular de um para outro. */
  foot: number;
  baby: { body: Grid; legs: readonly [Grid, Grid, Grid]; dead: Grid; foot: number };
}

// Pernas de pata (lobo, leão, onça): mais curtas e grossas no pé.
const PAW_LEGS: Beast['legs'] = {
  idle: ['..mf.....mf...', '..oo.....oo...'],
  walk: [
    ['.mf.....mf....', '.o.o....o.o...'],
    ['..mf.....mf...', '..oo.....oo...'],
    ['..fm.....fm...', '..o.o....o.o..'],
    ['..mf.....mf...', '..oo.....oo...'],
  ],
  run: [
    ['.mf......mf..', 'o..........o.'],
    ['...mf...mf....', '...oo...oo....'],
  ],
};
const PAW_BABY: Beast['baby']['legs'] = [
  ['.mf..mf..', '.oo..oo..'],
  ['mf..mf...', 'o.o.o.o..'],
  ['.fm..fm..', '..oo..oo.'],
];

// Pernas de casco curtas e grossas (cervo, antílope, rena, cabra, zebra), como nos vídeos: o par de trás nas colunas 2-3, o da frente nas 7-8.
const HOOF2: Beast['legs'] = {
  idle: ['..fm...fm..', '..fm...fm..', '..oo...oo..'],
  walk: [
    ['..fm...fm..', '.f.m...fm..', '.o.o...oo..'],
    ['..fm...fm..', '..fm..f.m..', '..oo..o.o..'],
    ['..mf...mf..', '..m.f..mf..', '..o.o..oo..'],
    ['..mf...mf..', '..mf...m.f.', '..oo...o.o.'],
  ],
  run: [
    ['.fm.....fm.', 'f..m...f..m', 'o...o.o...o'],
    ['...fmfm....', '...fmfm....', '...oooo....'],
  ],
};
const HOOF2_BABY: Beast['baby']['legs'] = [
  ['..fm.fm..', '..oo.oo..'],
  ['.f.m.fm..', '.o.o.oo..'],
  ['..fm.f.m.', '..oo.o.o.'],
];
/** As mesmas pernas com listra no meio (zebra). */
const striped = (g: Grid): Grid => g.map((r, i) => (i === 1 ? r.replace(/[fm]/g, 's') : r));
const ZEBRA_LEGS: Beast['legs'] = {
  idle: striped(HOOF2.idle),
  walk: [striped(HOOF2.walk[0]), striped(HOOF2.walk[1]), striped(HOOF2.walk[2]), striped(HOOF2.walk[3])],
  run: [striped(HOOF2.run[0]), striped(HOOF2.run[1])],
};

// Pernas curtas de casco dos bichos compridos (cervo, rena): par de trás nas colunas 2-3, da frente nas 9-10.
const HOOF3: Beast['legs'] = {
  idle: ['..fm.....fm...', '..oo.....oo...'],
  walk: [
    ['.f.m.....fm...', '.o.o.....oo...'],
    ['..fm....f.m...', '..oo....o.o...'],
    ['..m.f....mf...', '..o.o....oo...'],
    ['..mf.....m.f..', '..oo.....o.o..'],
  ],
  run: [
    ['.fm.......fm..', 'o..o.....o..o.'],
    ['....fmfm......', '....oooo......'],
  ],
};
// Pernas finas do antílope (1 pixel cada, casco escuro).
const THIN: Beast['legs'] = {
  idle: ['..fm.....fm...', '..fm.....fm...', '..oo.....oo...'],
  walk: [
    ['..fm.....fm...', '.f.m.....fm...', '.o..o....oo...'],
    ['..fm.....fm...', '..fm....f.m...', '..oo....o..o..'],
    ['..mf.....mf...', '..m.f....mf...', '..o..o...oo...'],
    ['..mf.....mf...', '..mf.....m.f..', '..oo.....o..o.'],
  ],
  run: [
    ['.fm.......fm..', 'f..m.....f..m.', 'o...o...o....o'],
    ['....fmfm......', '....fmfm......', '....oooo......'],
  ],
};

const cervo: Beast = {
  pal: { o: '#2b1a10', d: '#6a3e24', f: '#5a3520', m: '#9c5f3a', l: '#b9784b', u: '#e6d4b2', k: '#4e3523', w: '#f2ece0' },
  foot: 6,
  body: [
    '..........k.k.',
    '..........kkk.',
    '.........dllll',
    '.........mlolu',
    '........dmmmuu',
    'wlddddllllmu..',
    'ldddmmmmmmmm..',
    '.dddmmmmmmmm..',
    '..ddmmmummmm..',
  ],
  eat: [
    'wlddddllllld....',
    'ldddmmmmmmmmd...',
    '.dddmmmmmmmmmdk.k',
    '..ddmmmummmmdkkk.',
    '..fm.....fmdllll.',
    '..oo.....oo.mlolu',
  ],
  legs: HOOF3,
  attack: [
    '............k.k',
    '.wlddddlll.kkk.',
    '.ldddmmmmmdllll',
    '..dddmmmmmmlolu',
    '...ddmmmummmuuu',
    '..fm.......fm..',
    '.o..o.....o..o.',
  ],
  dead: [
    '.....dddddd.....',
    '..ldddmmmmmml.k.',
    'wldddmmmmmmmmllk',
    '.ummmuuummmmlolk',
    '.fm.fm..fmmmuu..',
  ],
  baby: {
    foot: 4,
    body: ['......dll.', '......lolu', 'wlddddmuuu', 'ldddmmmmu.', '.ddmmumm..'],
    legs: [['..fm..fm..', '..oo..oo..'], ['.f.m..fm..', '.o.o..oo..'], ['..fm.f.m..', '..oo.o.o..']],
    dead: ['...ddddd...', '.lddmmmmdll', 'wdmmuummmlo', '.fm.fm..muu'],
  },
};

const antilope: Beast = {
  pal: { o: '#2a1c12', d: '#7c4e2e', f: '#a07448', m: '#c89868', l: '#d8ad7f', u: '#f3eadb', k: '#2e2218', r: '#6a4226' },
  foot: 6,
  body: [
    '.........k.k..',
    '.........k.k..',
    '.........k.k..',
    '.........dlll.',
    '.........mlolu',
    '........dmmmu.',
    '.rddddllllmu..',
    'rrrdddddddmm..',
    '.rrmmmmmmmmu..',
    '..rmuuuuuumm..',
  ],
  eat: [
    '.rddddllllld.....',
    'rrrdddddddddd....',
    '.rrmmmmmmmmmmdk.k',
    '..rmuuuuuummdk.k.',
    '..fm.....fmdlll..',
    '..fm.....fm.mlolu',
    '..oo.....oo......',
  ],
  legs: THIN,
  attack: [
    '..........k.k...',
    '..........k.k...',
    '.rddddllll.k.k..',
    'rrrddddddddllll.',
    '.rrmmmmmmmmmlolu',
    '..rmuuuuuummmmu.',
    '.fm.......fm....',
    'f..m.....f..m...',
    'o...o...o....o..',
  ],
  dead: [
    '.....dddddd......',
    '..lddddddddml.k.k',
    'rrrdmmmmmmmmmllk.',
    '.rrmuuuuuummlolk.',
    '.fm.fm..fm.fmuu..',
  ],
  baby: {
    foot: 4,
    body: ['......dll.', '......lolu', '.rddddmmu.', 'rrdddddmu.', '.rmuuumm..'],
    legs: [['..fm..fm..', '..fm..fm..', '..oo..oo..'], ['.f.m..fm..', '.f..m.fm..', '.o..o.oo..'], ['..fm.f.m..', '..fm.f..m.', '..oo.o..o.']],
    dead: ['...ddddd...', '.rdddddmdll', 'rrmuuummmlo', '.fm.fm..muu'],
  },
};

const rena: Beast = {
  pal: { o: '#2a1c12', d: '#5e3c26', f: '#4e3220', m: '#8a5a3a', l: '#a57048', u: '#ebdfc8', k: '#3e2818', c: '#ddd0b6' },
  foot: 7,
  body: [
    '.......k.k.k.k.',
    '.......kkkkkkk.',
    '........k.kkk..',
    '..........dllll',
    '..........mlolu',
    '.........ccmmuu',
    'cldddddlllccu..',
    'ldddmmmmmmmcu..',
    '.dddmmmmmmmmm..',
    '..ddmmmuummmm..',
  ],
  eat: [
    'cldddddlllld......',
    'ldddmmmmmmmcd.....',
    '.dddmmmmmmmmcdk.k.k',
    '..ddmmmuummmcdkkkkk',
    '..fm.....fmdllllk..',
    '..oo.....oo.mlolu..',
  ],
  legs: HOOF3,
  attack: [
    '..........k.k.k.k',
    '..........kkkkkk.',
    '.cldddddll..kkk..',
    '.ldddmmmmmmdllll.',
    '..dddmmmmmcclolu.',
    '...ddmmmuucmmuuu.',
    '..fm.......fm....',
    '.o..o.....o..o...',
  ],
  dead: [
    '.....ddddddd....k.k',
    '..ldddmmmmmmlkkkkk.',
    'cldddmmmmmmmcclllk.',
    '.ummmuuummmmclolk.k',
    '.fm.fm..fmmmuuu....',
  ],
  baby: {
    foot: 4,
    body: ['......dll.', '......lolu', 'clddddccuu', 'ldddmmmcu.', '.ddmmumm..'],
    legs: [['..fm..fm..', '..oo..oo..'], ['.f.m..fm..', '.o.o..oo..'], ['..fm.f.m..', '..oo.o.o..']],
    dead: ['...ddddd...', '.lddmmmmdll', 'cdmmuummclo', '.fm.fm..muu'],
  },
};

const cabra: Beast = {
  pal: { o: '#2a2620', d: '#a39a88', f: '#948b79', m: '#c7beac', l: '#ddd6c6', u: '#ece6da', k: '#4a443b', b: '#7d7564' },
  foot: 5,
  body: [
    '......kkk..',
    '.....k..ll.',
    '......dllll',
    '......mlolu',
    '.....dmmmbb',
    '.lddllllmb.',
    'ldddmmmmmu.',
    '.dddmmmmmu.',
    '..dmuummm..',
  ],
  eat: [
    '.lddlllll....',
    'ldddmmmmmd...',
    '.dddmmmmmmd..',
    '..dmuummmmdkkk',
    '..fm...fmdllk.',
    '..fm...fmmlolu',
    '..oo...oo..bb.',
  ],
  legs: HOOF2,
  attack: [
    '.........kkk.',
    '.lddllll.k.ll',
    'ldddmmmmdllll',
    '.dddmmmmmlolu',
    '..dmuummmmmbb',
    '.fm.....fm...',
    'f..m...f..m..',
    'o...o..o...o.',
  ],
  dead: [
    '....ddddd.....',
    '..ldddmmmml.kk',
    '.ldddmmmmmmllk',
    '.ummuuummmlol.',
    'fm.fm..fmmubb.',
  ],
  baby: {
    foot: 4,
    body: ['.....kll.', '.....lolu', '.lddmmmbb', 'ldddmmmu.', '.ddmuum..'],
    legs: HOOF2_BABY,
    dead: ['...dddd...', '.lddmmmdll', 'ldmmuummlo', '.fm.fm.mbb'],
  },
};

const lobo: Beast = {
  pal: { o: '#1d1b19', d: '#3f3c38', f: '#55524c', m: '#6e6a64', l: '#86817a', u: '#bdb6aa', k: '#efe8d8' },
  foot: 6,
  body: [
    '..........d.d.',
    '..........ldl.',
    '.........lllmmo',
    '.ldddddddllmuu.',
    'dlllllllmmmu...',
    'dmmmmmmmmmu....',
    'd..muuuumm.....',
  ],
  eat: [
    '..............',
    '.ldddddddd....',
    'dlllllllmmd...',
    'dmmmmmmmmmmd.d',
    'd..muuuummdld.',
    '..mf.....mlllmo',
    '..oo.....oouu..',
  ],
  runBody: [
    '...........d.d.',
    '...........ldl.',
    'dd........lllmmo',
    '.dldddddddllmuu.',
    '..lllllllmmmu...',
    '..mmmmmmmmmu....',
    '...muuuumm......',
  ],
  legs: PAW_LEGS,
  attack: [
    '...........d.d..',
    '...........ldl..',
    '..........lllmmo',
    '.ldddddddlllmuuo',
    'dlllllllmmmmk.k.',
    'dmmmmmmmmmu.....',
    'd..muuuumm......',
    '.mf......mf.....',
    'o..o.....o.o....',
  ],
  dead: [
    '...............',
    '..ddddddddd....',
    '.dlllllllllmd.d',
    'dmmmmmmmmmmmlld',
    'd.muuuuuummlmmo',
    '.mf.mf.fm.fmuu.',
  ],
  baby: {
    foot: 4,
    body: ['.......d.d', '.......lll', '......lllo', '.lddddlmu.', 'dllllmmu..', 'd.muum....'],
    legs: PAW_BABY,
    dead: ['..dddd....', '.dllllllmd', 'dmmmmmmmlo', '.mf.fm.mu.'],
  },
};

const loboArtico: Beast = { ...lobo, pal: { o: '#2a2826', d: '#c3bdb2', f: '#cfc9be', m: '#e4e0d7', l: '#f2efe8', u: '#d6d0c6', k: '#efe8d8' } };

const leao: Beast = {
  pal: { o: '#2a1a0e', d: '#a8783c', f: '#b98846', m: '#d3a25c', l: '#e0b46e', u: '#ecd09a', n: '#6e4220', N: '#8c5a2c', k: '#efe8d8' },
  foot: 7,
  body: [
    '..........NNN..',
    '.........NnllN.',
    '.........nlllmo',
    '.ldddddddNnluuu',
    'l.lllllllNnmu..',
    'l.mmmmmmmnNu...',
    'o..muuuummn....',
  ],
  eat: [
    '...............',
    '.ldddddddNN....',
    'l.lllllllnNN...',
    'l.mmmmmmmmNnN..',
    'o..muuuummnllN.',
    '..mf.....mfllmo',
    '..oo.....oouuu.',
  ],
  runBody: [
    '...........NNN..',
    '..........NnllN.',
    'o.........nlllmo',
    '.lldddddddNnluuu',
    '..lllllllllNnu..',
    '..mmmmmmmmmnN...',
    '...muuuummn.....',
  ],
  legs: PAW_LEGS,
  attack: [
    '..........NNN...',
    '.........NnllN..',
    '.........nlllmmo',
    '.ldddddddNnluuuo',
    'l.lllllllNnmk.k.',
    'l.mmmmmmmmNn....',
    'o..muuuumm.mf...',
    '.mf.....m...f...',
    'o..o....o....o..',
  ],
  dead: [
    '...........NN...',
    '..ddddddddNnnN..',
    '.llllllllllnlln.',
    'lmmmmmmmmmmnlllo',
    'o.muuuuuummNuuu.',
    '.mf.mf.fm.fm....',
  ],
  baby: {
    foot: 4,
    body: ['.......d.d', '.......lll', '......lllo', '.lddddlmu.', 'lllllmmu..', 'o.muum....'],
    legs: PAW_BABY,
    dead: ['..dddd....', '.dllllllmd', 'lmmmmmmmlo', 'o.mf.fmmu.'],
  },
};

const onca: Beast = {
  pal: { o: '#2a1a0c', d: '#b47d34', f: '#c0883c', m: '#dba650', l: '#e8b862', u: '#f2e2bc', s: '#4a2c12', k: '#efe8d8' },
  foot: 7,
  body: [
    '..........d.d..',
    '..........lll..',
    '.........lslmo.',
    '..dddsddslllmuu',
    '.lslllslllmmu..',
    'l.msmmmsmmmu...',
    'l..muuuumm.....',
  ],
  eat: [
    '...............',
    '..dddsdddd.....',
    '.lslllslllmd...',
    'l.msmmmsmmmmd.d',
    'l..muuuummdlll.',
    '..mf.....mslmmo',
    '..oo.....oouu..',
  ],
  runBody: [
    '...........d.d..',
    '...........lll..',
    '..........lslmo.',
    'll.dddsddslllmuu',
    '..lslllslllmmu..',
    '..msmmmsmmmu....',
    '...muuuumm......',
  ],
  legs: PAW_LEGS,
  attack: [
    '...........d.d..',
    '...........lll..',
    '..........lslmmo',
    '..dddsddsdlllmuo',
    '.lslllsllllmk.k.',
    'l.msmmmsmmmu....',
    'l..muuuumm.mf...',
    '.mf.....m...f...',
    'o..o....o....o..',
  ],
  dead: [
    '...............',
    '..ddsddddsdd...',
    '.lslllslllllmd.d',
    'lmmsmmmsmmmmmlll',
    'l.muuuuuummmlmmo',
    '.mf.mf.fm.fmuu..',
  ],
  baby: {
    foot: 4,
    body: ['.......d.d', '.......lll', '......lslo', '.ldsddlmu.', 'lslllmmu..', 'l.muum....'],
    legs: PAW_BABY,
    dead: ['..dsdd....', '.dlslllsmd', 'lmmmsmmmlo', 'l.mf.fmmu.'],
  },
};

const lebre: Beast = {
  pal: { o: '#2a2018', d: '#6e5c48', f: '#7f6a54', m: '#a48e74', l: '#bba68a', u: '#e8ddca', w: '#f4efe4', p: '#c9a89a' },
  foot: 4,
  body: [
    '.....dd...',
    '......dd..',
    '......ldl.',
    '..dddllloo',
    '.lllllmmuu',
    'wmmmmmmmu.',
    '.mmmuuuu..',
  ],
  eat: [
    '..........',
    '...dd.....',
    '..ldddd...',
    '.lllllldd.',
    'wmmmmmmmlo',
    '.mmmuuumuu',
    'ff..ff.o..',
    'oo..oo....',
  ],
  legs: {
    idle: ['mmf..mf...', 'ooo..o....'],
    walk: [
      ['mmf...mf..', 'oo....o...'],
      ['mmf..mf...', 'ooo..o....'],
      ['.mmf.mf...', '.ooo.o....'],
      ['mmf..mf...', 'ooo..o....'],
    ],
    run: [
      ['mf.....mf.', 'o.......o.'],
      ['..mmffm...', '..ooo.o...'],
    ],
  },
  runBody: [
    '..........',
    '...dddd...',
    '......dll.',
    '..dddllloo',
    'wlllllmmuu',
    '.mmmmmmmu.',
    '..mmuuuu..',
  ],
  attack: [
    '......dd..',
    '.......dd.',
    '.......ldl',
    '..ddddlllo',
    '.llllllmuu',
    'wmmmmmmmu.',
    '.mmmuuu...',
    'mmf...mf..',
    'o.o....o..',
  ],
  dead: [
    '...........',
    '..dddd.....',
    '.lllllllddd',
    'wmmmmmmmloo',
    '.mmuuuumuu.',
    'oof.f..f...',
  ],
  baby: {
    foot: 3,
    body: ['...dd..', '....dl.', '.ddllo.', 'wmmmmu.', '.muuu..'],
    legs: [['mf.mf..', 'oo.o...'], ['.mf.mf.', '.oo..o.'], ['mf..mf.', 'o.o.o..']],
    dead: ['.ddd.dd', 'wmmmmlo', '.muumu.', 'o.f.f..'],
  },
};

const javali: Beast = {
  pal: { o: '#18120e', d: '#2f241c', f: '#3a2d25', m: '#54433a', l: '#6a564a', u: '#5e4d43', k: '#e8e0cc', p: '#7a5f52' },
  foot: 6,
  body: [
    '..dddddd......',
    '.ddddddddd.d..',
    '.llllllllldd..',
    'lmmmmmmmmmllmo',
    'dmmmmmmmmmmmpp',
    '.mmuuuuummmk..',
  ],
  eat: [
    '..dddddd......',
    '.ddddddddd....',
    '.llllllllldd..',
    'lmmmmmmmmmmld.',
    'dmmmmmmmmmmmlm',
    '.mmuuuuummmmmo',
    '..mf....mf.kpp',
    '..oo....oo....',
  ],
  legs: {
    idle: ['..mf....mf....', '..oo....oo....'],
    walk: [
      ['.mf....mf.....', '.o.o...o.o....'],
      ['..mf....mf....', '..oo....oo....'],
      ['..fm....fm....', '..o.o...o.o...'],
      ['..mf....mf....', '..oo....oo....'],
    ],
    run: [
      ['mf.......mf...', 'o.........oo..'],
      ['...mf..mf.....', '...oo..oo.....'],
    ],
  },
  attack: [
    '...dddddd.....',
    '..ddddddddd.d.',
    '..llllllllldd.',
    '.lmmmmmmmmmllmo',
    '.dmmmmmmmmmmmpp',
    '..mmuuuuummmkk.',
    '.mf......mf....',
    'o..o.....o.o...',
  ],
  dead: [
    '..ddddddddd...',
    '.dlllllllllld.',
    'lmmmmmmmmmmmlmo',
    'dmmuuuuuummmkpp',
    '.mf.mf.fm.fm...',
  ],
  baby: {
    foot: 4,
    body: ['.dddddd..', 'dlullullo', 'mmmmmmmpp', '.muuuum..'],
    legs: [['.mf..mf..', '.oo..oo..'], ['mf..mf...', 'o.o.o.o..'], ['.fm..fm..', '..oo..oo.']],
    dead: ['.dddddd..', 'dlullullo', 'mmuuuumpp', '.mf.mf...'],
  },
};

const urso: Beast = {
  pal: { o: '#1a110b', d: '#3a271a', f: '#45301f', m: '#5f412c', l: '#765239', u: '#4a3122', s: '#9a7a5a', k: '#efe8d8' },
  foot: 8,
  body: [
    '.......dddd.....',
    '..dddddddddd.d..',
    '.dllllllllldldd.',
    'dlllllllllllllld',
    'dmmmmmmmmmmmlllso',
    'dmmmmmmmmmmmmmss.',
    '.mmmmuuuuummmm...',
  ],
  eat: [
    '.......dddd......',
    '..dddddddddd.....',
    '.dlllllllllld....',
    'dllllllllllllld..',
    'dmmmmmmmmmmmmmld.',
    'dmmmmmmmmmmmmmlld',
    '.mmmmuuuuummmmlls',
    '..mmf....mmf.mmso',
    '..ooo....ooo.....',
  ],
  legs: {
    idle: ['..mmf....mmf....', '..ooo....ooo....'],
    walk: [
      ['.mmf....mmf.....', '.oo.o...oo.o....'],
      ['..mmf....mmf....', '..ooo....ooo....'],
      ['..fmm....fmm....', '..o.oo...o.oo...'],
      ['..mmf....mmf....', '..ooo....ooo....'],
    ],
    run: [
      ['mmf.......mmf...', 'oo.........ooo..'],
      ['...mmf..mmf.....', '...ooo..ooo.....'],
    ],
  },
  attack: [
    '...........d.d...',
    '...........ldl...',
    '..........llllso.',
    '.........llllmss.',
    '......ddlllmmk.k.',
    '....dddlllmmm....',
    '..dddllllmmm.mm..',
    '.dllllllmmmm..oo.',
    'dlllllmmmmmm.....',
    'dmmmmmmmmmm......',
    '.mmmuuuummm......',
    '..mmf...mmf......',
    '..ooo...ooo......',
  ],
  dead: [
    '...dddddddddd....',
    '..dlllllllllldd..',
    '.dlllllllllllllld',
    'dmmmmmmmmmmmmmlls',
    'dmmmuuuuuummmmmso',
    '.mmf.mmf.fmm.fmm.',
  ],
  baby: {
    foot: 5,
    body: ['...ddd..d.', '.ddddddldd', 'dllllllllso', 'dmmmmmmmss.', '.mmuuumm...'],
    legs: [['.mf...mf..', '.oo...oo..'], ['mf...mf...', 'o.o..o.o..'], ['.fm...fm..', '..oo...oo.']],
    dead: ['.dddddd....', 'dllllllldd.', 'dmmmmmmmlso', '.mf.mf.fm..'],
  },
};

const bisao: Beast = {
  pal: { o: '#150e09', d: '#2c1d13', f: '#3b2719', m: '#5b3c28', l: '#6e4a32', u: '#4a3121', n: '#7a5a3c', k: '#d8d0c0' },
  foot: 9,
  body: [
    '.........nnnn....',
    '.......nnnnnnn...',
    '..dddnnnnnnnnnk..',
    '.dlllnnnnnnnnnnk.',
    'dllllllnnnnnnndo.',
    'dmmmmmmmnnnnnndd.',
    'dmmmmmmmmnnnnnn..',
    '.mmmuuuummnnnn...',
  ],
  eat: [
    '.........nnnn....',
    '.......nnnnnnn...',
    '..dddnnnnnnnnn...',
    '.dlllnnnnnnnnnn..',
    'dllllllnnnnnnnnk.',
    'dmmmmmmmnnnnnnnnk',
    'dmmmmmmmmnnnnnnnd',
    '.mmmuuuummnnnnndo',
    '..mmf....mmf.nnd.',
    '..ooo....ooo.....',
  ],
  legs: {
    idle: ['..mmf....mmf.....', '..ooo....ooo.....'],
    walk: [
      ['.mmf....mmf......', '.oo.o...oo.o.....'],
      ['..mmf....mmf.....', '..ooo....ooo.....'],
      ['..fmm....fmm.....', '..o.oo...o.oo....'],
      ['..mmf....mmf.....', '..ooo....ooo.....'],
    ],
    run: [
      ['mmf.......mmf....', 'oo.........ooo...'],
      ['...mmf..mmf......', '...ooo..ooo......'],
    ],
  },
  attack: [
    '..........nnnn....',
    '........nnnnnnn...',
    '...dddnnnnnnnnn...',
    '..dlllnnnnnnnnnn..',
    '.dllllllnnnnnnnnk.',
    '.dmmmmmmmnnnnnnndk',
    '.dmmmmmmmmnnnnnndo',
    '..mmmuuuummnnnnn..',
    '.mmf......mmf.....',
    'oo.o.....oo.o.....',
  ],
  dead: [
    '.........nnnn.....',
    '...ddddnnnnnnnn...',
    '..dlllllnnnnnnnnk.',
    '.dmmmmmmmnnnnnnndk',
    'dmmmuuuuummnnnnndo',
    '.mmf.mmf.fmm.fmm..',
  ],
  baby: {
    foot: 5,
    body: ['......nn...', '..ddnnnnn..', '.dllnnnnnn.', 'dmmmmnnnndo', '.mmuumnnn..'],
    legs: [['.mf...mf...', '.oo...oo...'], ['mf...mf....', 'o.o..o.o...'], ['.fm...fm...', '..oo...oo..']],
    dead: ['...dnnnn...', '.dllllnnnn.', 'dmmmmmnnndo', '.mf.mf.fm..'],
  },
};

const alce: Beast = {
  pal: { o: '#1a120c', d: '#2f2117', f: '#5a4636', m: '#4a3324', l: '#5e4230', u: '#7a6450', k: '#8a6a44' },
  foot: 8,
  body: [
    '...........kk.kk..',
    '..........kkkkkk..',
    '...........kdkk...',
    '...........dlld...',
    '..........dllllo..',
    '.........ddmmmmuu.',
    '..ddddddddddm.uu..',
    '.dllllllllldm.....',
    'dllllllllllmm.....',
    'dmmmmmmmmmmm......',
    '.mmmuuuuummm......',
  ],
  eat: [
    '..ddddddddd.......',
    '.dllllllllldd.....',
    'dlllllllllllmd....',
    'dmmmmmmmmmmmmmd...',
    '.mmmuuuuummmmmd...',
    '..uf.....uf..dkk.k',
    '..uf.....uf.kkdkk.',
    '..uf.....uf..dlld.',
    '..uf.....uf..dlllo',
    '..oo.....oo...muu.',
  ],
  legs: {
    idle: ['..uf.....uf.......', '..uf.....uf.......', '..uf.....uf.......', '..oo.....oo.......'],
    walk: [
      ['..uf....uf........', '.u.f....u.f.......', '.u..f...u..f......', '.o..o...o...o.....'],
      ['..uf.....uf.......', '..uf.....uf.......', '..uf.....uf.......', '..oo.....oo.......'],
      ['..fu.....fu.......', '..f.u....f.u......', '..f..u...f..u.....', '..o..o...o..o.....'],
      ['..uf.....uf.......', '..uf.....uf.......', '..uf.....uf.......', '..oo.....oo.......'],
    ],
    run: [
      ['.uf.......uf......', 'u..f.....u..f.....', 'u...f...u....f....', 'o....o..o.....o...'],
      ['...uf...uf........', '...uf...uf........', '...uf...uf........', '...oo...oo........'],
    ],
  },
  attack: [
    '...........kk.kk...',
    '..........kkkkkk...',
    '...........kdkk....',
    '...........dlld....',
    '..ddddddd.dllllo...',
    '.dlllllllddmmmmuu..',
    'dllllllllllm..uu...',
    'dmmmmmmmmmmm.......',
    '.mmmuuuuummm.......',
    '..uf......uf.......',
    '.u.f.....u..f......',
    '.u..f...u....f.....',
    '.o..o...o.....o....',
  ],
  dead: [
    '....ddddddddd......',
    '..dlllllllllldd.k.k',
    '.dllllllllllllmdkkk',
    'dmmmmmmmmmmmmmmdllk',
    '.mmmuuuuuummmmmmllo',
    '.uf.uf..fu.fu..muu.',
  ],
  baby: {
    foot: 5,
    body: ['........d..', '........dl.', '.......dllo', '.dddddddmuu', 'dllllllm...', 'dmmmmmmm...', '.mmuuumm...'],
    legs: [['.uf...uf...', '.uf...uf...', '.oo...oo...'], ['uf...uf....', 'u.f..u.f...', 'o..o.o..o..'], ['.fu...fu...', '.f.u..f.u..', '.o..o.o..o.']],
    dead: ['..dddddd...', '.dlllllldd.', 'dmmmmmmmmlo', '.uf.uf.fumu'],
  },
};

const zebra: Beast = {
  pal: { o: '#242120', d: '#2e2a28', f: '#d2cfc7', m: '#e6e4dd', l: '#f2f0ea', u: '#dcdad2', s: '#2a2624' },
  foot: 5,
  body: [
    '......slll..',
    '.....smlolo.',
    '....smsmmoo.',
    '.lslslsmmm..',
    'slslslsmmm..',
    '.smsmsmsm...',
    '..msuuusm...',
  ],
  eat: [
    '.lslslsll....',
    'slslslsmms...',
    '.smsmsmsmms..',
    '..msuuusmmsl.',
    '..fm...fmslll',
    '..ss...ssmlol',
    '..oo...oo..oo',
  ],
  legs: ZEBRA_LEGS,
  attack: [
    '......slll...',
    '.....smlolo..',
    '....smsmmoo..',
    '..lslslsmmm..',
    '.slslslsmmm..',
    'fmsmsmsmsm...',
    'f..msuuusm...',
    'o.......fm...',
    '........ss...',
    '........oo...',
  ],
  dead: [
    '....sssss.....',
    '..lslslslsl...',
    '.slslslslsmlll',
    '.umsmsmsmmlolo',
    'fm.fm..fmmu.oo',
  ],
  baby: {
    foot: 4,
    body: ['.....sll.', '....smolo', '.lslsmmoo', 'slslsmm..', '.smsuum..'],
    legs: [['..fm.fm..', '..oo.oo..'], ['.f.m.fm..', '.o.o.oo..'], ['..fm.f.m.', '..oo.o.o.']],
    dead: ['...ssss...', '.lslslslll', 'slsmsmmlol', '.fm.fm.moo'],
  },
};

const elefante: Beast = {
  pal: { o: '#2c2a27', d: '#6a665f', f: '#5e5a54', m: '#8a867f', l: '#a29e97', u: '#76726b', k: '#f1ead6', E: '#77736c' },
  foot: 10,
  body: [
    '.........lllll........',
    '....llllllllllldd.....',
    '..lllllllllllldEEd....',
    '.llllllllllllldEEEdll.',
    'lmmmmmmmmmmmmmdEEEdlll',
    'mmmmmmmmmmmmmmdEEEdlol',
    'mmmmmmmmmmmmmmdEEEdmmm',
    'dmmmmmmmmmmmmmmdEEdmkm',
    'ddmmmmmmmmmmmmmmddmmkm',
    '.ddmmmmmmmmmmmmmmm..mm',
    '..ddddduuuuudddddd..m.',
  ],
  eat: [
    '.........lllll........',
    '....llllllllllldd.....',
    '..lllllllllllldEEd....',
    '.llllllllllllldEEEdll.',
    'lmmmmmmmmmmmmmdEEEdlll',
    'mmmmmmmmmmmmmmdEEEdlol',
    'mmmmmmmmmmmmmmdEEEdmmm',
    'dmmmmmmmmmmmmmmdEEdmkm',
    'ddmmmmmmmmmmmmmmddmmkm',
    '.ddmmmmmmmmmmmmmmm..mm',
    '..ddddduuuuudddddd..m.',
    '..ddmm......ddmm....m.',
    '..ddmm......ddmm....m.',
    '..ddmm......ddmm....m.',
    '..oooo......oooo....mm',
  ],
  legs: {
    idle: ['..ddmm......ddmm....m.', '..ddmm......ddmm....m.', '..ddmm......ddmm...mm.', '..oooo......oooo......'],
    walk: [
      ['..ddmm.....ddmm.....m.', '.ddmm.......ddmm....m.', '.ddmm.......ddmm...mm.', '.oooo.......oooo......'],
      ['..ddmm......ddmm....m.', '..ddmm......ddmm....m.', '..ddmm......ddmm...mm.', '..oooo......oooo......'],
      ['..ddmm......ddmm....m.', '...ddmm....ddmm.....m.', '...ddmm....ddmm....mm.', '...oooo....oooo.......'],
      ['..ddmm......ddmm....m.', '..ddmm......ddmm....m.', '..ddmm......ddmm...mm.', '..oooo......oooo......'],
    ],
    run: [
      ['.ddmm.......ddmm....m.', 'ddmm.........ddmm...m.', 'ddmm..........ddmm.mm.', 'oooo..........oooo....'],
      ['...ddmm...ddmm......m.', '...ddmm...ddmm......m.', '...ddmm...ddmm.....mm.', '...oooo...oooo........'],
    ],
  },
  attack: [
    '.....................mm',
    '.........lllll.......m.',
    '....llllllllllldd...m..',
    '..lllllllllllldEEd.m...',
    '.llllllllllllldEEEdl...',
    'lmmmmmmmmmmmmmdEEEdll..',
    'mmmmmmmmmmmmmmdEEEdlol.',
    'mmmmmmmmmmmmmmdEEEdmmk.',
    'dmmmmmmmmmmmmmmdEEdmk..',
    'ddmmmmmmmmmmmmmmddmm...',
    '.ddmmmmmmmmmmmmmmm.....',
    '..ddddduuuuudddddd.....',
    '..ddmm......ddmm.......',
    '..ddmm......ddmm.......',
    '..ddmm......ddmm.......',
    '..oooo......oooo.......',
  ],
  dead: [
    '.........lllll.........',
    '....lllllllllllldd.....',
    '..lllllllllllllldEEd...',
    '.lmmmmmmmmmmmmmmdEEEdll',
    'lmmmmmmmmmmmmmmmdEEEdlo',
    'dmmmmmmmmmmmmmmmmdEEdmk',
    'ddmmmuuuuuuuummmmmddmmm',
    '.ddmmddmm..ddmmddmm..mm',
  ],
  baby: {
    foot: 6,
    body: ['....llll....', '.lllllllldE.', 'lmmmmmmmdEEl', 'mmmmmmmmdElo', 'dmmmmmmmmdmm', '.ddduuuddd.m'],
    legs: [['.dm....dm..m', '.oo....oo...'], ['dm....dm...m', 'oo.....oo...'], ['..dm....dm.m', '..oo....oo..']],
    dead: ['...llllll...', '.lmmmmmmdEl.', 'lmmmmmmmdElo', 'dmmuuuummdmm', '.dm.dm.dm.dm'],
  },
};

const capivara: Beast = {
  pal: { o: '#21170e', d: '#5e4530', f: '#6a4d33', m: '#8d6a48', l: '#a07a54', u: '#7d5d40' },
  foot: 6,
  body: [
    '..dddddddd.d..',
    '.dllllllllldl.',
    'dlllllllllllll',
    'dmmmmmmmmmmmmo',
    'dmmmmmmmmmmmm.',
    '.mmuuuuummmm..',
  ],
  eat: [
    '..dddddddd....',
    '.dllllllllld..',
    'dlllllllllllld',
    'dmmmmmmmmmmmll',
    'dmmmmmmmmmmmml',
    '.mmuuuuummmmmo',
    '..mf....mf....',
    '..oo....oo....',
  ],
  legs: {
    idle: ['..mf....mf....', '..oo....oo....'],
    walk: [
      ['.mf....mf.....', '.o.o...o.o....'],
      ['..mf....mf....', '..oo....oo....'],
      ['..fm....fm....', '..o.o...o.o...'],
      ['..mf....mf....', '..oo....oo....'],
    ],
    run: [
      ['mf.......mf...', 'o.........oo..'],
      ['...mf..mf.....', '...oo..oo.....'],
    ],
  },
  attack: [
    '...........d.d.',
    '..dddddddddldl.',
    '.dlllllllllllll',
    'dmmmmmmmmmmmmmo',
    'dmmmmmmmmmmmm..',
    '.mmuuuuummmm...',
    '.mf......mf....',
    'o..o.....o.o...',
  ],
  dead: [
    '..dddddddddd..',
    '.dlllllllllldd',
    'dmmmmmmmmmmmlo',
    'dmmuuuuuummmmm',
    '.mf.mf.fm.fm..',
  ],
  baby: {
    foot: 4,
    body: ['.dddddd.d', 'dlllllllo', 'mmmmmmmmm', '.muuuum..'],
    legs: [['.mf..mf..', '.oo..oo..'], ['mf..mf...', 'o.o.o.o..'], ['.fm..fm..', '..oo..oo.']],
    dead: ['.dddddd..', 'dlllllldo', 'mmuuuummm', '.mf.mf...'],
  },
};

const macaco: Beast = {
  pal: { o: '#1e140d', d: '#3f2c1f', f: '#4a3424', m: '#6e5039', l: '#86644a', u: '#d9b893', c: '#c6a684' },
  foot: 5,
  body: [
    '..........',
    '.......dd.',
    'dd....dllc',
    'd.....dlcuo',
    'd..dddddlcu',
    '.dlllllllm.',
    '..mmmmmmmm.',
    '..mcccmmm..',
  ],
  eat: [
    '..........',
    'dd........',
    'd...dddd..',
    'd.dlllllld',
    '.dlllllmmdd',
    '..mmmmmmmlc',
    '..mcccmm.co',
    '..mf..mm.u.',
    '..oo..oo...',
  ],
  legs: {
    idle: ['..mf...mf.', '..oo...oo.'],
    walk: [
      ['.mf...mf..', '.o.o..o.o.'],
      ['..mf...mf.', '..oo...oo.'],
      ['..fm...fm.', '..o.o..o.o'],
      ['..mf...mf.', '..oo...oo.'],
    ],
    run: [
      ['mf......mf', 'o.......oo'],
      ['...mf.mf..', '...oo.oo..'],
    ],
  },
  attack: [
    '.......dd..',
    '......dllc.',
    '......dlcuo',
    '.....mdlcu.',
    'dd..mmmdd..',
    'd..mdllllm.',
    'd.mmlllllmm',
    '.d.mmmmmm.o',
    '...mcccm...',
    '...mf.mf...',
    '...oo.oo...',
  ],
  dead: [
    '...........',
    'dd.dddddd..',
    'd.dlllllldd',
    '.dmmmmmmmlc',
    '..mcccmmmcu',
    '..mf.mf.fmo',
  ],
  baby: {
    foot: 3,
    body: ['d...dd.', 'd..dlco', '.dddlcu', '.dlllm.', '.mccm..'],
    legs: [['.mf.mf.', '.oo.oo.'], ['mf.mf..', 'o.oo.o.'], ['.fm.fm.', '..oo.oo']],
    dead: ['d.dddd.', '.dlllco', '.mccmmu', '.mf.mf.'],
  },
};

const jacare: Beast = {
  pal: { o: '#1c2012', d: '#3a4426', f: '#4a5530', m: '#5e6b3c', l: '#738049', u: '#a6a27a', s: '#2e3620' },
  foot: 9,
  body: [
    '.....sdsdsdsds......',
    'dsdsdllllllllllld.o.',
    '.mmmmmmmmmmmmmmmmlll',
    '...uuuuuuuuuuuummuuu',
  ],
  eat: [
    '.....sdsdsdsds......',
    'dsdsdllllllllllld...',
    '.mmmmmmmmmmmmmmmmlo.',
    '...uuuuuuuuuuuummlll',
    '.....mf....mf..uuuuu',
    '.....oo....oo.......',
  ],
  legs: {
    idle: ['.....mf....mf.......', '.....oo....oo.......'],
    walk: [
      ['....mf....mf........', '....o.o...o.o.......'],
      ['.....mf....mf.......', '.....oo....oo.......'],
      ['.....fm....fm.......', '.....o.o...o.o......'],
      ['.....mf....mf.......', '.....oo....oo.......'],
    ],
    run: [
      ['...mf.......mf......', '...o.........oo.....'],
      ['......mf..mf........', '......oo..oo........'],
    ],
  },
  attack: [
    '..................l.',
    '.....sdsdsdsds...l..',
    'dsdsdllllllllllldlo.',
    '.mmmmmmmmmmmmmmmmu.u',
    '...uuuuuuuuuuuummuuu',
    '.....mf....mf.......',
    '.....oo....oo.......',
  ],
  dead: [
    '....................',
    '.....sdsdsdsds......',
    'dsdsdlllllllllllld.o',
    '.mmmuuuuuuuuuuuumlll',
    '....mf.fm..mf.fmuuuu',
  ],
  baby: {
    foot: 5,
    body: ['...sdsds....', 'dsdllllllo..', '.mmmmmmmmlll', '..uuuuuuuuuu'],
    legs: [['...mf..mf...', '...oo..oo...'], ['..mf..mf....', '..o.o.o.o...'], ['...fm..fm...', '....oo..oo..']],
    dead: ['...sdsds....', 'dsdllllllo..', '.mmuuuuummll', '..mf.fm.uuuu'],
  },
};

const camelo: Beast = {
  pal: { o: '#2a1e10', d: '#9a7444', f: '#ab8250', m: '#b88d56', l: '#cfa46a', u: '#d9bb8c' },
  foot: 7,
  body: [
    '.....ll.........',
    '....llll........',
    '...llllll....ll.',
    '..lllllllll.lllo',
    '.dlllllllllllmuu',
    'dmmmmmmmmmmmm...',
    'dmmmmmmmmmmm....',
    '.mmmuuuummm.....',
  ],
  eat: [
    '.....ll.........',
    '....llll........',
    '...llllll.......',
    '..lllllllll.....',
    '.dllllllllllld..',
    'dmmmmmmmmmmmmmd.',
    'dmmmmmmmmmmm.md.',
    '.mmmuuuummm..md.',
    '..uf.....uf..mll',
    '..uf.....uf..llo',
    '..uf.....uf...uu',
    '..uf.....uf.....',
    '..oo.....oo.....',
  ],
  legs: {
    idle: ['..uf.....uf.....', '..uf.....uf.....', '..uf.....uf.....', '..uf.....uf.....', '..oo.....oo.....'],
    walk: [
      ['..uf....uf......', '..uf....uf......', '.u.f....u.f.....', '.u..f...u..f....', '.o..o...o...o...'],
      ['..uf.....uf.....', '..uf.....uf.....', '..uf.....uf.....', '..uf.....uf.....', '..oo.....oo.....'],
      ['..fu.....fu.....', '..fu.....fu.....', '..f.u....f.u....', '..f..u...f..u...', '..o..o...o..o...'],
      ['..uf.....uf.....', '..uf.....uf.....', '..uf.....uf.....', '..uf.....uf.....', '..oo.....oo.....'],
    ],
    run: [
      ['.uf.......uf....', '.uf.......uf....', 'u..f.....u..f...', 'u...f...u....f..', 'o....o..o.....o.'],
      ['...uf...uf......', '...uf...uf......', '...uf...uf......', '...uf...uf......', '...oo...oo......'],
    ],
  },
  attack: [
    '.....ll.......ll.',
    '....llll.....lllo',
    '...llllll...lmuu.',
    '..lllllllll.lm...',
    '.dlllllllllllm...',
    'dmmmmmmmmmmmm....',
    'dmmmmmmmmmmm.....',
    '.mmmuuuummm......',
    '..uf......uf.....',
    '..uf......u.f....',
    '.u.f.....u...f...',
    '.u..f....u...f...',
    '.o..o....o....o..',
  ],
  dead: [
    '.....ll...........',
    '...lllllll........',
    '.dllllllllllld....',
    'dmmmmmmmmmmmmmd...',
    'dmmmuuuuuummmmdd.ll',
    '.uf.uf..fu.fu..mllo',
  ],
  baby: {
    foot: 5,
    body: ['....ll.....', '...llll..l.', '..lllllllll', '.dlllllllmo', 'dmmmmmmmu..', '.mmuuumm...'],
    legs: [['.uf...uf...', '.uf...uf...', '.uf...uf...', '.oo...oo...'], ['uf...uf....', 'u.f..u.f...', 'u..f.u..f..', 'o..o.o..o..'], ['.fu...fu...', '.f.u..f.u..', '.f..u.f..u.', '.o..o.o..o.']],
    dead: ['...lll.....', '.dllllllld.', 'dmmmmmmmmll', '.uf.uf.fulo'],
  },
};

const aguia: Beast = {
  pal: { o: '#2e2117', d: '#3a2a1c', m: '#4a3524', l: '#634a32', w: '#f2efe6', y: '#e0b23a', g: '#c9c2b0' },
  foot: 7,
  body: [
    'dd...........dd.',
    '.ddm.......mdd..',
    '..dmm.....mmd...',
    '...dmml.lmmd....',
    '....mmlllmww....',
    '..mmmmmmmmwwy...',
    '.....mmmm.......',
  ],
  eat: [
    '...........ww..',
    '.....mmmmmmwwy.',
    '...mmmlllllmm..',
    '.mmmlllmmmmm...',
    'wmmmmmmmmm.....',
    '.....y..y......',
  ],
  legs: { idle: ['................'], walk: [['................'], ['................'], ['................'], ['................']], run: [['................'], ['................']] },
  walkBody: [
    ['dd...........dd.', '.ddm.......mdd..', '..dmm.....mmd...', '...dmml.lmmd....', '....mmlllmww....', '..mmmmmmmmwwy...', '.....mmmm.......'],
    ['................', '................', '....dddmmmdd....', '.ddmmmlllmmwwdd.', '..mmmmmmmmwwy...', '.....mmmm.......', '................'],
    ['................', '................', '..dd.....dd.....', '...dmmlllmww....', '..mmmmmmmmwwy...', '...dmmmmm.dd....', '..dd.......dd...'],
    ['................', '................', '....dddmmmdd....', '.ddmmmlllmmwwdd.', '..mmmmmmmmwwy...', '.....mmmm.......', '................'],
  ],
  runBody: [
    '................',
    '................',
    '.......llll.....',
    '..dddmmlllmww...',
    'ddmmmmmmmmmwwy..',
    '.dd...mmmm.d....',
    '........dddd....',
  ],
  attack: [
    '..........ww...',
    '.........mwwy..',
    '...ddd..mmm....',
    '.dddmmmmmm.....',
    'ddmmmlllmm.....',
    '...mmmmmmmm....',
    '.......y.y.....',
    '......y...y....',
  ],
  dead: [
    '...............',
    '.dd.........dd.',
    '.ddmm.....mmdd.',
    '..dmmmlllmmmd..',
    '....mmmmmmmwwy.',
    '.......y.y.....',
  ],
  baby: {
    foot: 4,
    body: ['.........', '...gggww.', '.gggggwwy', '..ggggg..', '...y.y...'],
    legs: [['.........'], ['.........'], ['.........']],
    dead: ['..ggggg..', '.gggggwwy', '...y.y...'],
  },
};

export const ART = {
  rena, loboArtico, lebre, cervo, alce, javali, lobo, urso, bisao, antilope, zebra, elefante, leao, capivara, macaco, onca, jacare, camelo, cabra, aguia,
} as const satisfies Record<string, Beast>;
