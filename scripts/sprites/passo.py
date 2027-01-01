#!/usr/bin/env python3
"""Receita do passo oposto (regra do usuário, 2026-12-31): o usuário gera só o passo A; o passo B sai daqui.

  - sul e norte: espelha SÓ as pernas, em volta do meio do corpo (o meio das pernas);
  - outras direções: mantém a forma e troca os tons — a perna que estava clara fica escura, e a escura fica clara;
  - nunca toca arma, escudo ou tronco: só mexe da linha das pernas para baixo (lanceiro: linha 25, `--linha`) e, nessa faixa,
    tira da máscara das pernas a lança (coluna fina e comprida) e tudo o que sai da janela dos pés (escudo, arma ao lado).

Conferência automática (`conferir`): corpo numa peça só, pés na mesma linha do chão que o passo A, e nada acima da linha das
pernas mudou. O passo B feito aqui NÃO é aprovado por si: vai para o usuário com a comparação lado a lado.

Uso:
  python3 scripts/sprites/passo.py <pasta do passo A> --saida <pasta> [--linha 25] [--comparar <pasta do passo B aprovado>]
"""
from __future__ import annotations

import argparse
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cores  # noqa: E402

DIRECTIONS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
MIRRORED = {'south', 'north'}
DARK = 3.0    # L* abaixo disso é contorno (o preto do traço, #000000 a #050606); os tons escuros da perna ficam acima


def _px(im: Image.Image) -> list:
    return list(im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata())


def is_outline(c) -> bool:
    return cores.lab(c)[0] < DARK


def lance_pixels(img: Image.Image, share: float = 0.6, max_w: int = 2, thin_rows: int = 2) -> set[tuple[int, int]]:
    """Arma comprida (lança): colunas com uma corrida vertical de pixels opacos de pelo menos `share` da altura da figura E que
    aparecem sozinhas em pelo menos `thin_rows` linhas (ali o pedaço opaco da linha tem até `max_w` de largura: a ponta acima da
    cabeça, o cabo ao lado do corpo). A segunda regra separa a lança do corpo, que também é alto. Colunas vizinhas assim, até `max_w`,
    são a lança; devolve os pixels da corrida delas."""
    w, h = img.size
    a = img.getchannel('A').load()
    box = img.getbbox()
    if not box:
        return set()
    need = share * (box[3] - box[1])
    thin = [0] * w
    for y in range(h):
        x = 0
        while x < w:
            if a[x, y]:
                x1 = x
                while x1 + 1 < w and a[x1 + 1, y]:
                    x1 += 1
                if x1 - x + 1 <= max_w:
                    for k in range(x, x1 + 1):
                        thin[k] += 1
                x = x1 + 1
            else:
                x += 1
    runs: dict[int, tuple[int, int]] = {}
    for x in range(w):
        best, start = (0, 0), None
        for y in range(h + 1):
            on = y < h and a[x, y]
            if on and start is None:
                start = y
            elif not on and start is not None:
                if y - start > best[1] - best[0]:
                    best = (start, y)
                start = None
        if best[1] - best[0] >= need and thin[x] >= thin_rows:
            runs[x] = best
    out: set = set()
    xs = sorted(runs)
    i = 0
    while i < len(xs):
        j = i
        while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1:
            j += 1
        if j - i + 1 <= max_w:
            for x in xs[i:j + 1]:
                out.update((x, y) for y in range(*runs[x]))
        i = j + 1
    # Só é lança o pixel com a cor da lança: as cores que ela tem onde aparece sozinha (ponta, cabo solto), ou quase iguais
    # (ΔE00 ≤ 3). Onde uma perna passa na frente do cabo, o pixel é da perna.
    if not out:
        return out
    px = img.load()
    solo = set()
    for (x, y) in out:
        x0 = x
        while x0 - 1 >= 0 and a[x0 - 1, y]:
            x0 -= 1
        x1 = x
        while x1 + 1 < w and a[x1 + 1, y]:
            x1 += 1
        if x1 - x0 + 1 <= max_w:
            solo.add(px[x, y][:3])
    return {p for p in out if px[p][:3] in solo or any(cores.de2000(px[p], c) <= 3 for c in solo)}


def _runs(row_pixels: list[int]) -> list[tuple[int, int]]:
    """Corridas de x consecutivos (x0, x1) de uma lista ordenada."""
    out = []
    for x in row_pixels:
        if out and x == out[-1][1] + 1:
            out[-1] = (out[-1][0], x)
        else:
            out.append((x, x))
    return out


def leg_mask(img: Image.Image, row: int, feet_rows: int = 3) -> tuple[set[tuple[int, int]], tuple[int, int]]:
    """
    Pixels das pernas, achados DE BAIXO PARA CIMA, a partir dos pés, nunca acima da linha `row`:
      - janela dos pés: as colunas ocupadas nas `feet_rows` linhas mais baixas do corpo, sem a lança, com 1 px de folga;
      - sobe linha a linha pelas corridas de cor (sem contorno e sem lança) ligadas às de baixo;
      - para (e essa linha já não é perna) quando uma corrida sai da janela (encostou no escudo ou na arma) ou quando as duas pernas,
        que vinham separadas, viram uma corrida só (chegou na barra da roupa, que é tronco);
      - o contorno entra quando encosta (8 vizinhos) numa cor de perna, dentro da janela e nas linhas das pernas.
    Devolve (máscara, janela x0..x1).
    """
    im = img.convert('RGBA')
    w, h = im.size
    px = im.load()
    lance = lance_pixels(im)
    opaque = {(x, y) for y in range(row, h) for x in range(w) if px[x, y][3] and (x, y) not in lance}
    if not opaque:
        return set(), (0, -1)
    bottom = max(y for _, y in opaque)
    feet = [x for x, y in opaque if y > bottom - feet_rows]
    x0, x1 = min(feet) - 1, max(feet) + 1
    color = {p for p in opaque if not is_outline(px[p])}
    legs_color: set = set()
    below: set = set()
    seen_two = False
    for y in range(bottom, row - 1, -1):
        runs = _runs(sorted(x for x in range(w) if (x, y) in color))
        if y > bottom - feet_rows:
            keep = [r for r in runs if x0 <= r[0] and r[1] <= x1]
        else:
            keep = [r for r in runs if any((x, y + 1) in below for x in range(r[0], r[1] + 1))]
            if any(r[0] < x0 or r[1] > x1 for r in keep):
                break
            if seen_two and len(keep) == 1:
                break
        if not keep and y <= bottom - feet_rows:
            break
        seen_two = seen_two or len(keep) >= 2
        below = {(x, y) for r in keep for x in range(r[0], r[1] + 1)}
        legs_color |= below
    legs = set(legs_color)
    ys = {y for _, y in legs_color}
    for p in opaque - color:
        x, y = p
        if y in ys and x0 <= x <= x1 and any((x + dx, y + dy) in legs_color for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
            legs.add(p)
    if ys:   # o contorno de baixo dos pés (abaixo da última cor) também é perna
        for p in opaque - color:
            x, y = p
            if y > max(ys) and x0 <= x <= x1:
                legs.add(p)
    return legs, (x0, x1)


def mirror_legs(img: Image.Image, row: int) -> tuple[Image.Image, dict]:
    """Sul e norte: espelha as pernas em volta do meio delas. Pixel de fora da máscara (lança, escudo, tronco) nunca muda; pixel da
    máscara que iria cair em cima de algo protegido não vai (e é contado)."""
    im = img.convert('RGBA')
    legs, _ = leg_mask(im, row)
    out = im.copy()
    if not legs:
        return out, {'pernas_px': 0, 'eixo': None, 'bloqueados': 0}
    src = im.load()
    dst = out.load()
    xs = [x for x, _ in legs]
    s = min(xs) + max(xs)          # eixo = s / 2 (pode cair entre dois pixels)
    blocked = 0
    for p in legs:
        dst[p] = (0, 0, 0, 0)
    for (x, y) in legs:
        m = (s - x, y)
        if not (0 <= m[0] < im.size[0]):
            blocked += 1
            continue
        if src[m][3] and m not in legs:   # em cima de lança, escudo ou tronco: não escreve
            blocked += 1
            continue
        dst[m] = src[x, y]
    return out, {'pernas_px': len(legs), 'eixo': s / 2, 'bloqueados': blocked}


def split_legs(img: Image.Image, legs: set) -> list[set]:
    """As duas pernas: as duas maiores partes de cor (sem contorno) da máscara, por ordem de tamanho."""
    px = img.load()
    color = {p for p in legs if not is_outline(px[p])}
    seen: set = set()
    comps = []
    for p in sorted(color):
        if p in seen:
            continue
        comp, q = set(), deque([p])
        seen.add(p)
        while q:
            x, y = q.popleft()
            comp.add((x, y))
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n in color and n not in seen:
                    seen.add(n)
                    q.append(n)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    return comps[:2]


def swap_tones(img: Image.Image, row: int) -> tuple[Image.Image, dict]:
    """Outras direções: a forma fica; as cores da perna clara vão para a escura e vice-versa, casando os tons pela ordem de claridade
    (o mais claro de uma vira o mais claro da outra, e assim por diante). O contorno não muda."""
    im = img.convert('RGBA')
    legs, _ = leg_mask(im, row)
    out = im.copy()
    parts = split_legs(im, legs)
    if len(parts) < 2 or min(len(p) for p in parts) < 3:
        return out, {'pernas_px': len(legs), 'pernas': len(parts), 'trocados': 0, 'aviso': 'não achei duas pernas separadas; nada trocado'}
    px = im.load()
    dst = out.load()

    def tones(part):
        cs = sorted({px[p][:3] for p in part}, key=lambda c: cores.lab(c)[0])
        return cs

    def rank_map(a: list, b: list) -> dict:
        # cada tom de `a` vai para o tom de `b` na mesma posição relativa de claridade
        if len(a) == 1:
            return {a[0]: b[len(b) // 2]}
        return {c: b[round(i * (len(b) - 1) / (len(a) - 1))] for i, c in enumerate(a)}

    la = sum(cores.lab(px[p][:3])[0] for p in parts[0]) / len(parts[0])
    lb = sum(cores.lab(px[p][:3])[0] for p in parts[1]) / len(parts[1])
    light, dark = (parts[0], parts[1]) if la >= lb else (parts[1], parts[0])
    tl, td = tones(light), tones(dark)
    ml, md = rank_map(tl, td), rank_map(td, tl)
    n = 0
    for part, m in ((light, ml), (dark, md)):
        for p in part:
            c = m[px[p][:3]]
            if c != px[p][:3]:
                dst[p] = c + (255,)
                n += 1
    return out, {'pernas_px': len(legs), 'pernas': 2, 'trocados': n,
                 'clara_L': round(max(la, lb), 1), 'escura_L': round(min(la, lb), 1)}


def opposite_step(img: Image.Image, direction: str, row: int) -> tuple[Image.Image, dict]:
    return mirror_legs(img, row) if direction in MIRRORED else swap_tones(img, row)


# ---------------------------------------------------------------- conferência

def one_piece(img: Image.Image) -> int:
    """Quantas peças (8-vizinhos) tem a figura."""
    im = img.convert('RGBA')
    w, h = im.size
    a = im.getchannel('A').load()
    seen: set = set()
    n = 0
    for y in range(h):
        for x in range(w):
            if a[x, y] and (x, y) not in seen:
                n += 1
                q = deque([(x, y)])
                seen.add((x, y))
                while q:
                    cx, cy = q.popleft()
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            X, Y = cx + dx, cy + dy
                            if 0 <= X < w and 0 <= Y < h and a[X, Y] and (X, Y) not in seen:
                                seen.add((X, Y))
                                q.append((X, Y))
    return n


def foot_line(img: Image.Image) -> int:
    """Linha do chão: a mais baixa com pixel opaco."""
    b = img.convert('RGBA').getbbox()
    return b[3] - 1 if b else -1


def check(a: Image.Image, b: Image.Image, row: int) -> list[str]:
    """Problemas do passo B contra o A (lista vazia = passou)."""
    probs = []
    if one_piece(b) != 1:
        probs.append(f'corpo em {one_piece(b)} peças (o A tem {one_piece(a)})')
    if foot_line(a) != foot_line(b):
        probs.append(f'pés na linha {foot_line(b)}, o A na {foot_line(a)}')
    pa, pb = a.convert('RGBA').load(), b.convert('RGBA').load()
    up = sum(1 for y in range(min(row, a.size[1])) for x in range(a.size[0]) if pa[x, y] != pb[x, y])
    if up:
        probs.append(f'{up} px mudaram acima da linha {row}')
    return probs


def diff_visible(a: Image.Image, b: Image.Image, de: float = 5.0) -> tuple[int, int]:
    """(pixels em que a FORMA difere — um tem pixel e o outro não —, pixels em que os dois têm cor mas ela difere mais que ΔE00 `de`)."""
    pa, pb = a.convert('RGBA').load(), b.convert('RGBA').load()
    shape = color = 0
    for y in range(a.size[1]):
        for x in range(a.size[0]):
            A, B = pa[x, y], pb[x, y]
            if bool(A[3]) != bool(B[3]):
                shape += 1
            elif A[3] and cores.de2000(A, B) > de:
                color += 1
    return shape, color


def diff_count(a: Image.Image, b: Image.Image) -> int:
    pa, pb = a.convert('RGBA').load(), b.convert('RGBA').load()
    def norm(p):
        return p if p[3] else (0, 0, 0, 0)
    return sum(1 for y in range(a.size[1]) for x in range(a.size[0]) if norm(pa[x, y]) != norm(pb[x, y]))


def compare_sheet(rows: list[tuple[str, list[Image.Image]]], diffs: list[tuple[Image.Image, Image.Image]], k: int = 8,
                  ground=(104, 136, 88)) -> Image.Image:
    """Folha: cada linha é um conjunto de 8 direções ampliadas k×; a última marca em vermelho os pixels que diferem."""
    from receber import _font
    w, h = rows[0][1][0].size
    cw, ch = w * k + 8, h * k + 8
    lab_w = 190
    sheet = Image.new('RGBA', (lab_w + 8 * cw, (len(rows) + 1) * ch + 30), (34, 36, 40, 255))
    d = ImageDraw.Draw(sheet)
    f = _font(15)
    for i, dn in enumerate(DIRECTIONS):
        d.text((lab_w + i * cw + 4, 6), dn, fill=(230, 230, 230), font=f)

    def cell(im):
        base = Image.new('RGBA', (w, h), ground + (255,))
        base.alpha_composite(im.convert('RGBA'))
        return base.resize((w * k, h * k), Image.Resampling.NEAREST)
    for r, (label, ims) in enumerate(rows):
        y = 30 + r * ch
        d.text((6, y + 10), label, fill=(230, 230, 230), font=f)
        for i, im in enumerate(ims):
            sheet.paste(cell(im), (lab_w + i * cw, y))
    y = 30 + len(rows) * ch
    d.text((6, y + 10), 'diferença\n(vermelho)', fill=(255, 120, 120), font=f)
    for i, (a, b) in enumerate(diffs):
        c = cell(b).convert('RGB').convert('L').convert('RGBA')
        pa, pb = a.convert('RGBA').load(), b.convert('RGBA').load()
        dd = ImageDraw.Draw(c)
        for yy in range(h):
            for xx in range(w):
                A, B = pa[xx, yy], pb[xx, yy]
                if (A if A[3] else (0, 0, 0, 0)) != (B if B[3] else (0, 0, 0, 0)):
                    dd.rectangle([xx * k, yy * k, xx * k + k - 1, yy * k + k - 1], fill=(235, 40, 40, 255))
        sheet.paste(c, (lab_w + i * cw, y))
    return sheet


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('passo_a', help='pasta com as 8 direções do passo A (south.png, south-east.png, ...)')
    ap.add_argument('--saida', required=True)
    ap.add_argument('--linha', type=int, default=25, help='primeira linha das pernas (lanceiro: 25)')
    ap.add_argument('--comparar', help='pasta do passo B aprovado, para medir a diferença')
    a = ap.parse_args(argv)
    src, out = Path(a.passo_a), Path(a.saida)
    missing = [d for d in DIRECTIONS if not (src / f'{d}.png').exists()]
    if missing:
        print(f'faltam direções em {src}: {", ".join(missing)}')
        return 2
    out.mkdir(parents=True, exist_ok=True)
    A = [Image.open(src / f'{d}.png').convert('RGBA') for d in DIRECTIONS]
    try:
        shown = src.resolve().relative_to(HERE.parents[1])
    except ValueError:
        shown = src
    B, rep, bad = [], [f'Passo B gerado de {shown} (linha das pernas {a.linha})', ''], 0
    for d, im in zip(DIRECTIONS, A):
        b, info = opposite_step(im, d, a.linha)
        b.save(out / f'{d}.png')
        B.append(b)
        probs = check(im, b, a.linha)
        bad += bool(probs)
        how = 'espelho das pernas' if d in MIRRORED else 'troca de tons'
        rep.append(f'{d}: {how}; {info}; conferência: ' + ('ok' if not probs else '; '.join(probs)))
    rows = [('passo A', A), ('B gerado', B)]
    diffs = [(a_, b_) for a_, b_ in zip(A, B)]
    if a.comparar:
        ref = [Image.open(Path(a.comparar) / f'{d}.png').convert('RGBA') for d in DIRECTIONS]
        rows.append(('B aprovado', ref))
        diffs = list(zip(ref, B))
        rep.append('')
        rep.append('Diferença B gerado × B aprovado (pixels):')
        tot = 0
        for d, r_, b_, a_ in zip(DIRECTIONS, ref, B, A):
            n, n0 = diff_count(r_, b_), diff_count(r_, a_)
            (fs, fc), (f0s, f0c) = diff_visible(r_, b_), diff_visible(r_, a_)
            tot += n
            rep.append(f'  {d}: {n} px diferentes (forma {fs}, cor com ΔE00 > 5: {fc}); '
                       f'o A sem mexer difere {n0} (forma {f0s}, cor {f0c})')
        rep.append(f'  total: {tot} px')
    compare_sheet(rows, diffs).save(out / 'comparacao.png')
    (out / 'relatorio.txt').write_text('\n'.join(rep) + '\n', encoding='utf-8')
    print('\n'.join(rep))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
