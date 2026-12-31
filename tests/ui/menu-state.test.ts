import { describe, expect, it } from 'vitest';
import { Tool } from '../../src/input/tools';
import { DisasterKind } from '../../src/world/disasters/types';
import {
  opensOnWorldChoice,
  activeBrush,
  activeDisaster,
  CATEGORIES,
  categoryOfActive,
  closeMenu,
  INITIAL_MENU,
  inputModeOf,
  ITEMS,
  itemsOf,
  openMenu,
  selectCategory,
  selectItem,
  isOn,
  SPEED_CARD,
  DEFAULT_STRENGTH,
  STRENGTHS,
  toggleMenu,
} from '../../src/ui/menu-state';

describe('menu de ferramentas: conteúdo', () => {
  it('tem as 7 categorias combinadas, nessa ordem (a Vida entrou no M3)', () => {
    expect(CATEGORIES.map((c) => c.label)).toEqual(['Tempo', 'Relevo', 'Desastres', 'Geologia', 'Clima', 'Vida', 'Mundo']);
  });

  it('cada categoria tem itens e os ids são únicos', () => {
    for (const c of CATEGORIES) expect(itemsOf(c.id).length).toBeGreaterThan(0);
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
  });

  it('Relevo tem mover + os 5 pincéis; Tempo tem pausa + 5 velocidades', () => {
    expect(itemsOf('relevo').map((i) => i.label)).toEqual(['Mover', 'Elevar', 'Rebaixar', 'Água', 'Gelo', 'Derreter']);
    expect(itemsOf('tempo').map((i) => i.speed)).toEqual([0, 1, 2, 5, 20, 'max']);
  });

  it('Desastres: os 10 desastres (o raio entrou na R3, meteoro e tempestade de areia na C12), a frequência e "Ver tensão" (sem a lista, R2); Clima tem "Temperatura", "Ver biomas" e "Nuvens"; Geologia tem "Ver placas", "Ver recursos" e "Velocidade"; Mundo tem Novo mundo, Crônica (M5), Dados, Som e Noite e estações (M8, ligados de início)', () => {
    expect(itemsOf('desastres').map((i) => [i.label, i.available])).toEqual([
      ['Terremoto', true],
      ['Vulcão', true],
      ['Tsunami', true],
      ['Seca', true],
      ['Enchente', true],
      ['Furacão', true],
      ['Incêndio', true],
      ['Raio', true],
      ['Meteoro', true],
      ['Tempestade de areia', true],
      ['Frequência', true],
      ['Ver tensão', true],
    ]);
    expect(itemsOf('clima').map((i) => [i.label, i.available])).toEqual([['Temperatura', true], ['Ver biomas', true], ['Nuvens', true]]);
    expect(itemsOf('geologia').map((i) => [i.label, i.available])).toEqual([['Ver placas', true], ['Ver recursos', true], ['Velocidade', true]]);
    expect(itemsOf('mundo').map((i) => i.label)).toEqual(['Novo mundo', 'Crônica', 'Dados', 'Som', 'Noite e estações']);
  });
});

describe('menu de ferramentas: comportamento', () => {
  it('começa fechado, com Mover ativo (um dedo gira)', () => {
    expect(INITIAL_MENU.open).toBe(false);
    expect(inputModeOf(INITIAL_MENU)).toBe('move');
  });

  it('abrir sem categoria vai para a categoria da ferramenta ativa (tocar no cartão)', () => {
    const s = { ...INITIAL_MENU, active: 'water', category: 'tempo' as const };
    expect(openMenu(s)).toMatchObject({ open: true, category: 'relevo' });
    expect(openMenu({ ...s, active: SPEED_CARD })).toMatchObject({ category: 'tempo' });
  });

  it('trocar de categoria não muda a ferramenta ativa', () => {
    const s = selectCategory(openMenu(INITIAL_MENU), 'mundo');
    expect(s).toMatchObject({ open: true, category: 'mundo', active: 'move' });
  });

  it('escolher uma ferramenta fecha o menu, ativa ela e liga a pintura', () => {
    const { state, effect } = selectItem(openMenu(INITIAL_MENU), 'raise');
    expect(state).toMatchObject({ open: false, active: 'raise' });
    expect(effect).toEqual({ type: 'none' });
    expect(activeBrush(state)).toBe(Tool.Raise);
    expect(inputModeOf(state)).toBe('paint');
  });

  it('escolher velocidade aplica a velocidade e deixa o seletor de tempo na tela', () => {
    const { state, effect } = selectItem(openMenu(INITIAL_MENU, 'tempo'), 'speed20');
    expect(effect).toEqual({ type: 'speed', speed: 20 });
    expect(state).toMatchObject({ open: false, active: SPEED_CARD });
    expect(categoryOfActive(state)).toBe('tempo');
    expect(inputModeOf(state)).toBe('move');
  });

  it('ações (novo mundo, dados) fecham o menu sem trocar a ferramenta ativa', () => {
    const before = { ...INITIAL_MENU, active: 'ice', open: true, category: 'mundo' as const };
    const { state, effect } = selectItem(before, 'newWorld');
    expect(effect).toEqual({ type: 'action', action: 'newWorld' });
    expect(state).toMatchObject({ open: false, active: 'ice' });
  });

  it('item desconhecido (ou "em breve") não faz nada', () => {
    const s = openMenu(INITIAL_MENU, 'desastres');
    expect(selectItem(s, 'nada')).toEqual({ state: s, effect: { type: 'none' } });
  });

  it('alternar abre e fecha', () => {
    expect(toggleMenu(INITIAL_MENU).open).toBe(true);
    expect(toggleMenu(toggleMenu(INITIAL_MENU)).open).toBe(false);
    expect(closeMenu(openMenu(INITIAL_MENU)).open).toBe(false);
  });
});

describe('um efeito por vez (decisão do usuário, 2026-10-19): pincéis, desastres e visões', () => {
  it('"Ver placas" liga e fecha o menu; ligar uma visão desliga o pincel em uso', () => {
    const s0 = { ...INITIAL_MENU, active: 'raise', open: true, category: 'geologia' as const };
    const a = selectItem(s0, 'platesLayer');
    expect(a.effect).toEqual({ type: 'view', id: 'platesLayer' });
    expect(a.state).toMatchObject({ open: false, active: 'move', view: 'platesLayer', toggles: ['cloudsLayer', 'sound', 'nightLayer'] });
  });

  it('escolher outra visão substitui a anterior; tocar na selecionada desliga', () => {
    const a = selectItem(openMenu(INITIAL_MENU, 'geologia'), 'platesLayer');
    const b = selectItem(openMenu(a.state, 'geologia'), 'resourcesLayer');
    expect(b.effect).toEqual({ type: 'view', id: 'resourcesLayer' });
    expect(b.state.view).toBe('resourcesLayer');
    expect(isOn(b.state, 'platesLayer')).toBe(false);
    const c = selectItem(openMenu(b.state), 'resourcesLayer');
    expect(c.effect).toEqual({ type: 'view', id: null });
    expect(c.state.view).toBeNull();
  });

  it('escolher um pincel ou desastre desliga a visão ligada', () => {
    const a = selectItem(openMenu(INITIAL_MENU, 'desastres'), 'stressLayer');
    expect(a.state.view).toBe('stressLayer');
    const b = selectItem(openMenu(a.state, 'desastres'), 'volcano');
    expect(b.state).toMatchObject({ active: 'volcano', view: null });
    expect(b.effect).toEqual({ type: 'view', id: null });
    const c = selectItem(openMenu(selectItem(openMenu(INITIAL_MENU), 'biomesLayer').state, 'relevo'), 'water');
    expect(c.state).toMatchObject({ active: 'water', view: null });
  });

  it('controles (temperatura, frequência, velocidade das placas, tempo) e Mover não desligam a visão', () => {
    const a = selectItem(openMenu(INITIAL_MENU, 'geologia'), 'platesLayer');
    for (const id of ['plateSpeed', 'temperature', 'disasterFreq', 'speed20', 'move']) {
      expect(selectItem(openMenu(a.state), id).state.view, id).toBe('platesLayer');
    }
  });

  it('nuvens são um padrão do mundo: ligam e desligam sem mexer na visão nem na ferramenta', () => {
    const a = selectItem(openMenu(INITIAL_MENU, 'geologia'), 'platesLayer');
    const b = selectItem(openMenu({ ...a.state, active: 'raise' }, 'clima'), 'cloudsLayer');
    expect(b.effect).toEqual({ type: 'toggle', id: 'cloudsLayer', on: false });
    expect(b.state).toMatchObject({ view: 'platesLayer', active: 'raise', toggles: ['sound', 'nightLayer'] });
  });
});

it('Velocidade das placas não pinta: um dedo continua girando o globo', () => {
  const { state } = selectItem(openMenu(INITIAL_MENU, 'geologia'), 'plateSpeed');
  expect(state.active).toBe('plateSpeed');
  expect(inputModeOf(state)).toBe('move');
});

it('ferramenta de desastre: fica na tela, um dedo continua girando, e o toque provoca o desastre', () => {
  const { state } = selectItem(openMenu(INITIAL_MENU, 'desastres'), 'volcano');
  expect(state.active).toBe('volcano');
  expect(inputModeOf(state)).toBe('move');
  expect(activeDisaster(state)).toBe(DisasterKind.Volcano);
  expect(activeDisaster(INITIAL_MENU)).toBeNull();
});

it('força ao provocar (R2): magnitudes no terremoto e no tsunami, categorias no furacão; o padrão está na fileira', () => {
  expect(STRENGTHS[DisasterKind.Quake]!.map((c) => c.label)).toEqual(['M 6', 'M 7', 'M 8', 'M 9', 'M 9,5']);
  expect(STRENGTHS[DisasterKind.Tsunami]!.map((c) => c.value)).toEqual([7.5, 8, 8.5, 9, 9.5]);
  expect(STRENGTHS[DisasterKind.Hurricane]!.map((c) => `${c.label}${c.sub ? ' ' + c.sub : ''}`)).toEqual(['Ciclone 1', 'Ciclone 2', 'Furacão 3', '4', '5']);
  for (const [kind, v] of Object.entries(DEFAULT_STRENGTH)) {
    expect(STRENGTHS[Number(kind) as DisasterKind]!.some((c) => c.value === v)).toBe(true);
  }
  expect(STRENGTHS[DisasterKind.Volcano]).toBeUndefined();
});

it('tocar de novo na ferramenta em uso desliga ela (volta para Mover)', () => {
  const a = selectItem(openMenu(INITIAL_MENU, 'desastres'), 'volcano');
  expect(a.state.active).toBe('volcano');
  const b = selectItem(openMenu(a.state), 'volcano');
  expect(b.state.active).toBe('move');
  expect(activeDisaster(b.state)).toBeNull();
  // Mover continua Mover.
  expect(selectItem(openMenu(INITIAL_MENU, 'relevo'), 'move').state.active).toBe('move');
});

describe('escolha do mundo ao abrir (item 3 do teste da `2d9a2156`)', () => {
  const opens = (query: string) => opensOnWorldChoice(new URLSearchParams(query));
  it('abre nos cartões quando o link não pede um mundo certo', () => {
    expect(opens('')).toBe(true);
    expect(opens('seed=')).toBe(true);
  });
  it('link com semente ou tipo vai direto para o mundo', () => {
    expect(opens('seed=terra')).toBe(false);
    expect(opens('tipo=archipelago')).toBe(false);
  });
});


describe('cartão Vida (M3)', () => {
  it('as ferramentas da Vida são de toque (um dedo continua girando o globo) e ficam na tela', () => {
    for (const id of ['lifePlace', 'lifeKill', 'lifeFollow', 'lifeTraits']) {
      const r = selectItem({ ...INITIAL_MENU, open: true, category: 'vida' }, id);
      expect(r.state.active).toBe(id);
      expect(inputModeOf(r.state)).toBe('move');
      expect(categoryOfActive(r.state)).toBe('vida');
    }
  });
});
