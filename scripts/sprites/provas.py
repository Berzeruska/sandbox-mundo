#!/usr/bin/env python3
"""Gera as imagens de prova da ferramenta (docs/sprites/ferramenta-2/). Só lê os aprovados; nunca grava em assets/.

  folha-cores.png     — cada aprovado: original × filtrado (paleta aprovada, ΔE00 ≤ 2) sobre o chão do jogo, ampliado e em 1× e 2×,
                        e os pixels que mudaram marcados; números em cores.txt.
  ida-volta-3x3/      — a folha 3×3 gerada de um aprovado (para o Gemini) e a volta, com a prova de pixels idênticos.
  passo-b/            — passo B gerado do passo A do lanceiro × passo B aprovado.

Uso: python3 scripts/sprites/provas.py [--saida docs/sprites/ferramenta-2] [--chao docs/sprites/folha-7a/_chao/chao-Grassland.png]
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cores  # noqa: E402
import folha3x3  # noqa: E402
import passo  # noqa: E402
import receber as R  # noqa: E402

ROOT = HERE.parents[1]


def ground_patch(ground: Image.Image, w: int, h: int, seed: int) -> Image.Image:
    g = ground.convert('RGBA')
    gw, gh = g.size
    ox, oy = (seed * 37) % max(1, gw - w), (seed * 53) % max(1, gh - h)
    if gw < w or gh < h:
        t = Image.new('RGBA', (max(w, gw), max(h, gh)))
        for y in range(0, t.size[1], gh):
            for x in range(0, t.size[0], gw):
                t.paste(g, (x, y))
        g, ox, oy = t, 0, 0
    return g.crop((ox, oy, ox + w, oy + h))


def on(ground: Image.Image, im: Image.Image, seed: int) -> Image.Image:
    p = ground_patch(ground, *im.size, seed)
    p.alpha_composite(im.convert('RGBA'))
    return p


def sheet_colors(ground: Image.Image, pal: list, out: Path) -> list[str]:
    f = R._font(14)
    blocks, lines = [], []
    for si, d in enumerate(cores.approved_dirs()):
        files = sorted(d.glob('*.png'))
        orig = [Image.open(p).convert('RGBA') for p in files]
        filt, info = cores.merge_images(orig, pal)
        name = str(d.relative_to(ROOT / 'assets' / 'sprites'))
        lines.append(f'{name}: {info["px_mudados"]} de {info["px"]} px mudaram ({info["px_mudados"] / max(1, info["px"]):.0%}), '
                     f'{info["juntadas"]} cores juntadas, ΔE00 máximo {info["dE_max"]}, cores novas {len(info["novas"])}')
        fw, fh = orig[0].size
        k = 4 if fw <= 48 else 3
        cw = fw * k + 4
        rowh = fh * k + 4
        small = fw * 3 + 12          # 1× e 2× lado a lado
        W = 150 + len(orig) * cw + small + 10
        blk = Image.new('RGBA', (W, 3 * rowh + 26), (34, 36, 40, 255))
        dr = ImageDraw.Draw(blk)
        dr.text((6, 4), f'{name} — {info["px_mudados"]} de {info["px"]} px mudaram, ΔE00 máx {info["dE_max"]}', fill=(240, 240, 240), font=f)
        for r, (label, ims) in enumerate((('original', orig), ('filtrado', filt))):
            y = 24 + r * rowh
            dr.text((6, y + 8), label, fill=(230, 230, 230), font=f)
            for i, im in enumerate(ims):
                blk.paste(on(ground, im, si * 8 + i).resize((fw * k, fh * k), Image.Resampling.NEAREST), (150 + i * cw, y))
            x = 150 + len(ims) * cw + 6
            blk.paste(on(ground, ims[0], si), (x, y))
            blk.paste(on(ground, ims[0], si).resize((fw * 2, fh * 2), Image.Resampling.NEAREST), (x + fw + 4, y))
        y = 24 + 2 * rowh
        dr.text((6, y + 8), 'mudou\n(vermelho)', fill=(255, 130, 130), font=f)
        for i, (a, b) in enumerate(zip(orig, filt)):
            g = a.convert('LA').convert('RGBA')
            gp, ap, bp = g.load(), a.load(), b.load()
            for yy in range(fh):
                for xx in range(fw):
                    if ap[xx, yy][3] and ap[xx, yy] != bp[xx, yy]:
                        gp[xx, yy] = (235, 40, 40, 255)
            base = Image.new('RGBA', (fw, fh), (70, 72, 76, 255))
            base.alpha_composite(g)
            blk.paste(base.resize((fw * k, fh * k), Image.Resampling.NEAREST), (150 + i * cw, y))
        blocks.append(blk)
    W = max(b.size[0] for b in blocks)
    head = 70
    sheet = Image.new('RGBA', (W, head + sum(b.size[1] + 8 for b in blocks)), (24, 26, 30, 255))
    dr = ImageDraw.Draw(sheet)
    dr.text((8, 8), f'Paleta aprovada ({len(pal)} cores, scripts/sprites/paleta-aprovada.hex): o filtro só junta tons quase iguais, ΔE 2000 ≤ {cores.LIMIT:g}.',
            fill=(255, 255, 255), font=R._font(17))
    dr.text((8, 36), 'Cada bloco: original, filtrado (ambos sobre o chão real do jogo, ampliados e em 1× e 2× à direita) e os pixels que mudaram.',
            fill=(210, 210, 210), font=f)
    y = head
    for b in blocks:
        sheet.paste(b, (0, y))
        y += b.size[1] + 8
    sheet.save(out / 'folha-cores.png')
    (out / 'cores.txt').write_text('Filtro de cores nos aprovados (paleta aprovada, ΔE00 ≤ %g)\n\n' % cores.LIMIT + '\n'.join(lines) + '\n', encoding='utf-8')
    return lines


def round_trip(out: Path, folder: Path, pal: list) -> list[str]:
    o = out / 'ida-volta-3x3'
    o.mkdir(parents=True, exist_ok=True)
    frames = folha3x3.load_dir(folder)
    sheet = folha3x3.make_sheet(frames, 9)
    sheet.convert('RGB').save(o / 'folha-para-o-gemini.png')
    back, rep, extra = folha3x3.read_sheet(sheet.convert('RGB'), frames[0].size, None, 0)
    same = all(list(R.pixels(a)) == list(R.pixels(b)) or
               [p if p[3] else (0, 0, 0, 0) for p in R.pixels(a)] == [p if p[3] else (0, 0, 0, 0) for p in R.pixels(b)]
               for a, b in zip(frames, back))
    back2, rep2, extra2 = folha3x3.read_sheet(sheet.convert('RGB'), frames[0].size, pal, cores.LIMIT)
    folha3x3.before_after(extra2['raw'], extra2['antes_cores'], back2).save(o / 'volta-antes-depois.png')
    txt = [f'Ida: {folder.relative_to(ROOT)} → folha-para-o-gemini.png ({sheet.size[0]}×{sheet.size[1]}, fator 9)',
           f'Volta sem juntar tons: pixels idênticos nas 8 direções: {"SIM" if same else "NÃO"}', '',
           'Volta com a paleta aprovada (o que o usuário vai usar):'] + ['  ' + r for r in rep2]
    (o / 'relatorio.txt').write_text('\n'.join(txt) + '\n', encoding='utf-8')
    return txt


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--saida', default=str(ROOT / 'docs' / 'sprites' / 'ferramenta-2'))
    ap.add_argument('--chao', default=str(ROOT / 'docs' / 'sprites' / 'folha-7a' / '_chao' / 'chao-Grassland.png'))
    a = ap.parse_args(argv)
    out = Path(a.saida)
    out.mkdir(parents=True, exist_ok=True)
    pal = R.load_palette(R.DEFAULT_PALETTE)
    ground = Image.open(a.chao)
    print('\n'.join(sheet_colors(ground, pal, out)))
    print('\n'.join(round_trip(out, ROOT / 'assets/sprites/pessoas/lanceiro-medieval/passo-A', pal)[:2]))
    L = ROOT / 'assets/sprites/pessoas/lanceiro-medieval'
    return passo.main([str(L / 'passo-A'), '--saida', str(out / 'passo-b'), '--linha', '25', '--comparar', str(L / 'passo-B')])


if __name__ == '__main__':
    sys.exit(main())
