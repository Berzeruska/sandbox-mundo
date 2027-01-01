#!/usr/bin/env python3
"""Folha 3×3 do Gemini: ida (gerar, para anexar no Gemini) e volta (receber o que o Gemini devolve).

Arrumação (decisão do usuário, 2026-12-31): 3×3 com o centro vazio, fundo magenta, as 8 direções em volta:
    noroeste | norte | nordeste
    oeste    | vazio | leste
    sudoeste | sul   | sudeste
Cada célula tem QUADRO + 2 px de arte (36 → 38) com o quadro no meio (1 px de folga de cada lado). A folha vai ampliada 9×
(vizinho mais próximo) e pode voltar ampliada por outro fator, até não inteiro, e com leve ruído.

Volta: acha o fator (lado da imagem ÷ 3 células), reduz cada pixel de arte pela cor que domina o miolo do bloco, tira o magenta,
limpa a franja rosada da borda, junta os tons quase iguais com a regra da paleta (cores.py, ΔE00 ≤ 2) e grava os 8 PNG na
ordem padrão (south, south-east, east, north-east, north, north-west, west, south-west). Tudo o que muda vai para o relatório e
para a imagem antes | depois: nada é consertado em segredo.

Uso:
  python3 scripts/sprites/folha3x3.py gerar <pasta com as 8 direções> --saida folha.png [--fator 9]
  python3 scripts/sprites/folha3x3.py receber <folha do Gemini> --saida <pasta> [--quadro 36] [--paleta ...|--sem-paleta] [--limite 2]
"""
from __future__ import annotations

import argparse
import math
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cores  # noqa: E402
import receber as R  # noqa: E402

MAGENTA = (255, 0, 255)
DIRECTIONS = R.DIRECTIONS
# (coluna, linha) de cada direção na folha 3×3
LAYOUT = {'north-west': (0, 0), 'north': (1, 0), 'north-east': (2, 0),
          'west': (0, 1), 'east': (2, 1),
          'south-west': (0, 2), 'south': (1, 2), 'south-east': (2, 2)}


# ---------------------------------------------------------------- ida

def load_dir(folder: Path) -> list[Image.Image]:
    """As 8 direções de uma pasta de sprite aprovado (south.png, south-east.png, ...)."""
    miss = [d for d in DIRECTIONS if not (folder / f'{d}.png').exists()]
    if miss:
        raise SystemExit(f'faltam direções em {folder}: {", ".join(miss)}')
    return [Image.open(folder / f'{d}.png').convert('RGBA') for d in DIRECTIONS]


def make_sheet(frames: list[Image.Image], factor: int = 9, bg=MAGENTA) -> Image.Image:
    """Folha 3×3 (1 pixel de arte = `factor` pixels), fundo magenta liso, centro vazio."""
    fw, fh = frames[0].size
    if any(f.size != (fw, fh) for f in frames):
        raise ValueError('as 8 direções precisam ter o mesmo tamanho de quadro')
    cw, ch = fw + 2, fh + 2
    art = Image.new('RGBA', (3 * cw, 3 * ch), bg + (255,))
    for d, f in zip(DIRECTIONS, frames):
        c, r = LAYOUT[d]
        cell = Image.new('RGBA', (fw, fh), bg + (255,))
        # alfa binário: o que não é opaco vira magenta
        a = f.convert('RGBA')
        mask = a.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
        cell.paste(a, (0, 0), mask)
        art.paste(cell, (c * cw + 1, r * ch + 1))
    return art.resize((art.size[0] * factor, art.size[1] * factor), Image.Resampling.NEAREST)


# ---------------------------------------------------------------- volta

def reduce_blocks(img: Image.Image, cols: int, rows: int) -> tuple[Image.Image, dict]:
    """Reduz para cols×rows pixels de arte: cada pixel pega a cor que domina o MIOLO do seu bloco (sem as beiradas, onde o ruído de
    escala mistura os vizinhos). Funciona com fator não inteiro."""
    src = img.convert('RGB')
    W, H = src.size
    fx, fy = W / cols, H / rows
    px = src.load()
    out = Image.new('RGB', (cols, rows))
    op = out.load()
    mixed = 0
    for j in range(rows):
        y0, y1 = j * fy, (j + 1) * fy
        iy0, iy1 = int(y0 + 0.25 * fy), max(int(y0 + 0.25 * fy) + 1, int(math.ceil(y1 - 0.25 * fy)))
        for i in range(cols):
            x0, x1 = i * fx, (i + 1) * fx
            ix0, ix1 = int(x0 + 0.25 * fx), max(int(x0 + 0.25 * fx) + 1, int(math.ceil(x1 - 0.25 * fx)))
            cs = [px[x, y] for y in range(iy0, min(iy1, H)) for x in range(ix0, min(ix1, W))]
            exact = Counter(cs).most_common(1)[0]
            if exact[1] * 2 >= len(cs):
                op[i, j] = exact[0]           # a maioria tem a mesma cor exata (folha limpa)
            else:
                op[i, j] = R.dominant(cs)      # ruído: a média da caixa de cor mais cheia
                mixed += 1
    return out, {'fator_x': fx, 'fator_y': fy, 'blocos_com_ruido': mixed}


def is_bg(c, bg=MAGENTA, tol: float = 60) -> bool:
    return R.rdist(c, bg) <= tol


def clean_fringe(cell: Image.Image, bg=MAGENTA) -> tuple[Image.Image, list[tuple[int, int, tuple, tuple | None]]]:
    """
    Franja: pixel opaco encostado no fundo que é rosado (mistura com o magenta). Mais de metade magenta: sai; senão volta à cor do
    vizinho de dentro que melhor explica a mistura. Pixel que não é rosado NUNCA é tocado (a cor própria da borda fica).
    Devolve (célula, [(x, y, antes, depois ou None se saiu)]).
    """
    res, _cut, _fix = R.remove_fringe(cell, [bg], depth=1)
    a, b = cell.load(), res.load()
    out = cell.copy()
    o = out.load()
    changes = []
    w, h = cell.size
    for y in range(h):
        for x in range(w):
            if not (a[x, y][3] and R.is_pinkish(a[x, y])):
                continue
            if a[x, y] != b[x, y]:
                o[x, y] = b[x, y]
                changes.append((x, y, a[x, y][:3], b[x, y][:3] if b[x, y][3] else None))
                continue
            nb = [a[X, Y] for X, Y in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= X < w and 0 <= Y < h]
            edge = any(not n[3] for n in nb)
            if edge and not any(n[3] and not R.is_pinkish(n) for n in nb):   # rosado solto, sem figura do lado: é resto do fundo
                o[x, y] = (0, 0, 0, 0)
                changes.append((x, y, a[x, y][:3], None))
    return out, changes


def read_sheet(img: Image.Image, frame: tuple[int, int] = (36, 36), palette: list | None = None,
               limit: float = cores.LIMIT, bg=MAGENTA) -> tuple[list[Image.Image], list[str], dict]:
    """
    Lê a folha 3×3 e devolve (8 quadros RGBA na ordem padrão, linhas do relatório, extras para a imagem antes | depois).
    """
    fw, fh = frame
    cw, ch = fw + 2, fh + 2
    W, H = img.size
    rep = [f'entrada: {W}×{H}']
    fx, fy = W / (3 * cw), H / (3 * ch)
    rep.append(f'fator: {fx:.3f} × {fy:.3f} (célula de {cw}×{ch} pixels de arte)')
    warns = []
    if W % (3 * cw) or H % (3 * ch):
        warns.append(f'fator não inteiro ({fx:.3f} × {fy:.3f}): reduzi por moda no miolo de cada bloco; confira o antes | depois')
    if abs(fx - fy) / max(fx, fy) > 0.03:
        warns.append(f'pixel não quadrado ({fx:.3f} × {fy:.3f}): a imagem foi esticada?')
    if min(fx, fy) < 1:
        raise SystemExit(f'imagem pequena demais para uma folha 3×3 de células {cw}×{ch}')
    art, info = reduce_blocks(img, 3 * cw, 3 * ch)
    if info['blocos_com_ruido']:
        rep.append(f'ruído: {info["blocos_com_ruido"]} pixels de arte sem cor exata majoritária (usei a cor dominante)')
    ap = art.load()
    raw, frames, fringe_all, spill = [], [], [], []
    for d in DIRECTIONS:
        c, r = LAYOUT[d]
        cell = Image.new('RGBA', (cw, ch))
        cp = cell.load()
        for y in range(ch):
            for x in range(cw):
                v = ap[c * cw + x, r * ch + y]
                cp[x, y] = (0, 0, 0, 0) if is_bg(v, bg) else v + (255,)
        raw.append(art.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)).convert('RGBA'))
        cell, ch_f = clean_fringe(cell, bg)
        ring = [(x, y) for y in range(ch) for x in range(cw) if (x in (0, cw - 1) or y in (0, ch - 1)) and cell.getpixel((x, y))[3]]
        if ring:
            spill.append((d, len(ring)))
        frames.append(cell.crop((1, 1, 1 + fw, 1 + fh)))
        fringe_all.append((d, ch_f))
    center = art.crop((cw, ch, 2 * cw, 2 * ch))
    non_bg = sum(1 for v in R.pixels(center) if not is_bg(v, bg))
    if non_bg:
        warns.append(f'o centro devia estar vazio e tem {non_bg} pixels que não são magenta')
    for d, n in spill:
        warns.append(f'{R.DIR_PT[d]}: {n} pixels na folga de 1 px fora do quadro de {fw}×{fh} (ficaram de fora; a arte passou do quadro)')
    for d, chg in fringe_all:
        if chg:
            txt = '; '.join(f'({x - 1},{y - 1}) #%02x%02x%02x → ' % a + ('tirado' if b is None else '#%02x%02x%02x' % b) for x, y, a, b in chg[:6])
            rep.append(f'franja {R.DIR_PT[d]}: {len(chg)} px rosados da borda: {txt}' + (' ...' if len(chg) > 6 else ''))
    if not any(chg for _, chg in fringe_all):
        rep.append('franja: nenhum pixel rosado na borda')
    empty = [R.DIR_PT[d] for d, f in zip(DIRECTIONS, frames) if not f.getbbox()]
    if empty:
        warns.append('célula vazia: ' + ', '.join(empty))
    before_merge = [f.copy() for f in frames]
    frames, mi = cores.merge_images(frames, palette, limit)
    rep.append(f'cores ({"paleta " + str(len(palette)) + " cores" if palette else "sem paleta"}; só junta ΔE00 ≤ {limit:g}): '
               f'{mi["cores_entrada"]} → {mi["cores_saida"]}; {mi["juntadas"]} juntadas, {mi["px_mudados"]} px mudados, ΔE00 máx {mi["dE_max"]}')
    for n, c, k in mi['trocas'][:10]:
        rep.append(f'   #%02x%02x%02x → #%02x%02x%02x ({n} px, ΔE00 %.2f)' % (c + k + (cores.de2000(c, k),)))
    if mi['novas']:
        warns.append(f'{len(mi["novas"])} cores fora da paleta (ficaram como estão): ' + ', '.join('#%02x%02x%02x' % c for c in mi['novas'][:8])
                     + (' ...' if len(mi['novas']) > 8 else ''))
    rep += ['', f'AVISOS ({len(warns)}):'] + ['  - ' + w for w in warns] if warns else ['', 'Sem avisos.']
    return frames, rep, {'raw': raw, 'antes_cores': before_merge, 'franja': fringe_all, 'avisos': warns}


def before_after(raw: list[Image.Image], mid: list[Image.Image], final: list[Image.Image], k: int = 8) -> Image.Image:
    """Imagem antes | depois: por direção, a célula reduzida COM o magenta, sem fundo e franja, e depois das cores; os pixels que a
    limpeza mudou ficam marcados em amarelo e os que a junção de tons mudou, em ciano."""
    w, h = final[0].size
    cw = (w + 2) * k + 6
    rows = 4
    sheet = Image.new('RGBA', (8 * cw + 180, rows * ((h + 2) * k + 8) + 30), (34, 36, 40, 255))
    d = ImageDraw.Draw(sheet)
    f = R._font(14)
    labels = ['reduzida (com magenta)', 'sem fundo e franja', 'depois das cores', 'mudou: amarelo=franja\nciano=tons']
    for i, dn in enumerate(DIRECTIONS):
        d.text((180 + i * cw, 6), dn, fill=(230, 230, 230), font=f)
    gbg = (104, 136, 88, 255)
    for i in range(8):
        cells = [raw[i]]
        m = Image.new('RGBA', (w + 2, h + 2), gbg)
        m.alpha_composite(mid[i], (1, 1))
        cells.append(m)
        fl = Image.new('RGBA', (w + 2, h + 2), gbg)
        fl.alpha_composite(final[i], (1, 1))
        cells.append(fl)
        mk = fl.convert('L').convert('RGBA')
        mp = mk.load()
        rp, mdp, fp = raw[i].load(), mid[i].load(), final[i].load()
        for y in range(h):
            for x in range(w):
                rv = rp[x + 1, y + 1]
                was_bg = is_bg(rv[:3])
                if (not was_bg and rv[:3] != mdp[x, y][:3]) or (not was_bg and not mdp[x, y][3]):
                    mp[x + 1, y + 1] = (255, 220, 0, 255)
                elif mdp[x, y][3] and mdp[x, y] != fp[x, y]:
                    mp[x + 1, y + 1] = (0, 220, 255, 255)
        cells.append(mk)
        for r, c in enumerate(cells):
            sheet.paste(c.resize(((w + 2) * k, (h + 2) * k), Image.Resampling.NEAREST), (180 + i * cw, 30 + r * ((h + 2) * k + 8)))
    for r, t in enumerate(labels):
        d.text((6, 40 + r * ((h + 2) * k + 8)), t, fill=(230, 230, 230), font=f)
    return sheet


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='acao', required=True)
    g = sub.add_parser('gerar', help='folha 3×3 de um sprite aprovado, para anexar no Gemini')
    g.add_argument('pasta')
    g.add_argument('--saida', required=True)
    g.add_argument('--fator', type=int, default=9)
    r = sub.add_parser('receber', help='lê a folha 3×3 que o Gemini devolve')
    r.add_argument('folha')
    r.add_argument('--saida', required=True)
    r.add_argument('--quadro', type=int, default=36, help='lado do quadro (padrão 36; a célula tem quadro + 2)')
    r.add_argument('--paleta', default=str(R.DEFAULT_PALETTE))
    r.add_argument('--sem-paleta', action='store_true')
    r.add_argument('--limite', type=float, default=cores.LIMIT)
    a = ap.parse_args(argv)
    if a.acao == 'gerar':
        sheet = make_sheet(load_dir(Path(a.pasta)), a.fator)
        Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
        sheet.convert('RGB').save(a.saida)
        print(f'{a.saida}: {sheet.size[0]}×{sheet.size[1]} (fator {a.fator})')
        return 0
    src = Path(a.folha)
    im, err = R.open_image(src)
    if err:
        print(err)
        return 2
    if im.size[0] * im.size[1] > R.MAX_PIXELS:
        print(f'{src.name}: imagem grande demais ({im.size[0]}×{im.size[1]}; o limite é {R.MAX_PIXELS / 1e6:.2f} milhões de pixels)')
        return 2
    pal = None if a.sem_paleta else R.read_palette_or_exit(a.paleta)
    frames, rep, extra = read_sheet(im.convert('RGB'), (a.quadro, a.quadro), pal, a.limite)
    out = Path(a.saida)
    out.mkdir(parents=True, exist_ok=True)
    for d, f in zip(DIRECTIONS, frames):
        f.save(out / f'{d}.png')
    before_after(extra['raw'], extra['antes_cores'], frames).save(out / 'antes-depois.png')
    rep = [f'Folha 3×3 recebida: {src}'] + rep + [f'saída: {out}/<direção>.png e antes-depois.png']
    (out / 'relatorio.txt').write_text('\n'.join(rep) + '\n', encoding='utf-8')
    print('\n'.join(rep))
    return 0


if __name__ == '__main__':
    sys.exit(main())
