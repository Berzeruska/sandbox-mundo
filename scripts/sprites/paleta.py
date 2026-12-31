#!/usr/bin/env python3
"""Gera a paleta PROVISÓRIA (`paleta-provisoria.hex`) a partir das cores que o jogo usa hoje.

A paleta definitiva será escolhida pelo usuário no piloto; esta só serve para a ferramenta funcionar até lá.
Fonte: todas as cores '#rrggbb' escritas em src/pixel/palette.ts (chão, água, estados do chão) e nos desenhos
de bicho, pessoa e planta (beasts-art.ts, people-art.ts, plants.ts). São ~400 tons, muitos quase iguais;
o corte de mediana do Pillow (sem pontilhado) junta tudo em N cores (padrão 64).

Uso: python3 scripts/sprites/paleta.py [--cores 64] [--saida scripts/sprites/paleta-provisoria.hex]
"""
import argparse
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCES = ['palette.ts', 'beasts-art.ts', 'people-art.ts', 'plants.ts']


def game_colors(root: Path = ROOT) -> list[tuple[int, int, int]]:
    """Cores únicas escritas nos arquivos de `src/pixel/` da lista SOURCES, na ordem em que aparecem."""
    seen: dict[tuple[int, int, int], None] = {}
    for name in SOURCES:
        text = (root / 'src' / 'pixel' / name).read_text(encoding='utf-8')
        for h in re.findall(r"'#([0-9a-fA-F]{6})'", text):
            v = int(h, 16)
            seen.setdefault(((v >> 16) & 255, (v >> 8) & 255, v & 255), None)
    return list(seen)


def reduce_colors(colors: list[tuple[int, int, int]], n: int) -> list[tuple[int, int, int]]:
    """Junta as cores em `n` pelo corte de mediana (cada cor de entrada pesa igual), ordenadas por brilho."""
    if len(colors) <= n:
        out = list(colors)
    else:
        img = Image.new('RGB', (len(colors), 1))
        img.putdata(colors)
        q = img.quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        pal = q.getpalette()[: 3 * n]
        used = sorted(set(q.get_flattened_data() if hasattr(q, 'get_flattened_data') else q.getdata()))
        out = [tuple(pal[3 * i: 3 * i + 3]) for i in used]
    return sorted(set(out), key=lambda c: (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], c))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cores', type=int, default=64)
    ap.add_argument('--saida', default=str(Path(__file__).with_name('paleta-provisoria.hex')))
    a = ap.parse_args()
    src = game_colors()
    pal = reduce_colors(src, a.cores)
    lines = [
        '; PALETA PROVISÓRIA — não é a paleta do jogo. O usuário escolhe a definitiva no piloto.',
        f'; Gerada por scripts/sprites/paleta.py: {len(src)} cores de src/pixel/({", ".join(SOURCES)}) juntadas em {len(pal)}.',
        '; Formato .hex: uma cor por linha; linhas com ";" ou "#" seguido de texto são comentário.',
    ] + ['%02x%02x%02x' % c for c in pal]
    Path(a.saida).write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(a.saida, f'{len(src)} cores do jogo -> {len(pal)} na paleta')


if __name__ == '__main__':
    main()
