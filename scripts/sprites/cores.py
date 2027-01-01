#!/usr/bin/env python3
"""Paleta comum tirada dos sprites APROVADOS e o filtro que só junta tons quase iguais (regra do usuário, 2026-12-31).

A paleta provisória (`paleta-provisoria.hex`, tirada das cores do jogo antigo) foi REPROVADA: trocava cada cor pela mais perto
da paleta mesmo quando ficava longe (camisa cinza virou branca, pele da mulher amarelou, cervo com manchas vermelhas).
Regra nova:
  - a paleta nasce das cores dos sprites aprovados e CRESCE a cada base aprovada (as cores que já estão nela não mudam);
  - o filtro só junta cores quase iguais: nenhum pixel muda mais que LIMITE (ΔE 2000, medida perceptual);
  - cor que não tem vizinha na paleta até o LIMITE fica COMO ESTÁ e vai para o relatório como "cor nova".

Por que ΔE 2000 ≤ 2,0 (registrado no LEIAME): ΔE00 ≈ 1 é a menor diferença que um olho treinado vê entre dois retalhos grandes,
lado a lado, com luz controlada; até ~2 só se vê "olhando de perto, sabendo onde". No sprite cada tom ocupa poucos pixels e é
visto ao lado de outros tons (não retalho contra retalho), o que esconde ainda mais. Acima de ~3 já aparece num olhar comum.
O ΔE 2000 corrige o defeito do ΔE antigo (76), que exagera nos tons saturados e subestima nos escuros e azuis.

Uso:
  python3 scripts/sprites/cores.py paleta [--limite 2.0] [--saida scripts/sprites/paleta-aprovada.hex] [--do-zero]
      (re)gera a paleta a partir das pastas APROVADOS; sem --do-zero, parte da paleta que já existe e só acrescenta.
  python3 scripts/sprites/cores.py conferir
      diz quantos pixels de cada aprovado mudam pelo filtro e o maior ΔE (tem que ser ≤ limite).
"""
from __future__ import annotations

import argparse
import math
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LIMIT = 2.0
PALETTE_FILE = HERE / 'paleta-aprovada.hex'

# Pastas dos sprites aprovados pelo usuário, NA ORDEM EM QUE FORAM APROVADOS (docs/resumo/historico.md, linhas 137 a 155).
# A paleta cresce nessa ordem: o humano base (a referência) entra primeiro e fica quase intacto; cada aprovado depois usa as cores
# que já existem quando são quase iguais e só acrescenta as que faltam. Base nova aprovada entra no FIM desta lista.
APPROVED = [
    'pessoas/humano-base/Idle/rotations',          # 137
    'pessoas/mulher-base/rotations',               # 138
    'bichos/cervo-base/rotations',                 # 140
    'construcoes/casa-medieval/vistas',            # 149
    'miticos/dagon/vistas',                        # 149
    'construcoes/casa-medieval/interior',          # 150
    'pessoas/lanceiro-medieval/rotations',         # 151
    'pessoas/espadachim-medieval/rotations',       # 152
    'pessoas/arqueiro-medieval/rotations',         # 152
    'pessoas/comandante-medieval/rotations',       # 152
    'pessoas/lanceiro-medieval/passo-B',           # 153
    'pessoas/lanceiro-medieval/ataque',            # 154
    'pessoas/lanceiro-medieval/passo-A',           # 155
    'pessoas/lanceiro-medieval/golpeado',          # 155
    'pessoas/lanceiro-medieval/morto',             # 155
]


def approved_dirs(root: Path = ROOT) -> list[Path]:
    return [root / 'assets' / 'sprites' / d for d in APPROVED]


# ---------------------------------------------------------------- medida

_LAB: dict = {}


def lab(c) -> tuple[float, float, float]:
    """sRGB → CIE Lab (D65), com cache (as mesmas poucas centenas de cores voltam sempre)."""
    c = tuple(c[:3])
    r = _LAB.get(c)
    if r is None:
        def lin(v: float) -> float:
            v /= 255
            return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
        R, G, B = lin(c[0]), lin(c[1]), lin(c[2])
        x = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047
        y = 0.2126 * R + 0.7152 * G + 0.0722 * B
        z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883

        def f(t: float) -> float:
            return t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
        fx, fy, fz = f(x), f(y), f(z)
        r = _LAB[c] = (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))
    return r


def de2000(c1, c2) -> float:
    """ΔE 2000 entre duas cores sRGB."""
    return de2000_lab(lab(c1), lab(c2))


def de2000_lab(l1, l2) -> float:
    """ΔE 2000 entre duas cores Lab (Sharma, Wu e Dalal, 2005; kL = kC = kH = 1)."""
    L1, a1, b1 = l1
    L2, a2, b2 = l2
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
    a1p, a2p = (1 + G) * a1, (1 + G) * a2
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360 if C1p else 0.0
    h2p = math.degrees(math.atan2(b2, a2p)) % 360 if C2p else 0.0
    dLp = L2 - L1
    dCp = C2p - C1p
    if C1p * C2p == 0:
        dhp = 0.0
    else:
        dhp = h2p - h1p
        if dhp > 180:
            dhp -= 360
        elif dhp < -180:
            dhp += 360
    dHp = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dhp / 2))
    Lpm = (L1 + L2) / 2
    Cpm = (C1p + C2p) / 2
    if C1p * C2p == 0:
        hpm = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hpm = (h1p + h2p) / 2
    else:
        hpm = (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2
    T = (1 - 0.17 * math.cos(math.radians(hpm - 30)) + 0.24 * math.cos(math.radians(2 * hpm))
         + 0.32 * math.cos(math.radians(3 * hpm + 6)) - 0.20 * math.cos(math.radians(4 * hpm - 63)))
    dtheta = 30 * math.exp(-(((hpm - 275) / 25) ** 2))
    Rc = 2 * math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7))
    Sl = 1 + 0.015 * (Lpm - 50) ** 2 / math.sqrt(20 + (Lpm - 50) ** 2)
    Sc = 1 + 0.045 * Cpm
    Sh = 1 + 0.015 * Cpm * T
    Rt = -math.sin(math.radians(2 * dtheta)) * Rc
    return math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh))


def _coarse(c1, c2) -> float:
    """Distância Lab simples (ΔE 76), só para descartar rápido as cores muito longe (o ΔE00 passa no máximo ~1,5× o ΔE76)."""
    return math.dist(lab(c1), lab(c2))


def nearest(c, cands: list[tuple], limit: float) -> tuple[tuple | None, float]:
    """A cor de `cands` mais perto de `c` em ΔE00, se estiver a até `limit`; senão (None, menor distância achada)."""
    best, bd = None, math.inf
    for k in cands:
        if _coarse(c, k) > 2 * limit + 4:   # folga: ΔE00 ≤ ~1,5 × ΔE76, então essas nunca ficam a até `limit`
            continue
        d = de2000(c, k)
        if d < bd:
            best, bd = k, d
    return (best, bd) if bd <= limit else (None, bd)


# ---------------------------------------------------------------- paleta

def image_colors(paths: list[Path]) -> Counter:
    """Contagem das cores opacas de todas as imagens PNG das pastas (ou arquivos) dadas."""
    cnt: Counter = Counter()
    for p in paths:
        files = sorted(p.glob('*.png')) if p.is_dir() else [p]
        for f in files:
            with Image.open(f) as im:
                px = im.convert('RGBA').get_flattened_data() if hasattr(Image.Image, 'get_flattened_data') else im.convert('RGBA').getdata()
                cnt.update(c[:3] for c in px if c[3])
    return cnt


def build_palette(counts: Counter, limit: float = LIMIT, existing: list[tuple] | None = None) -> list[tuple]:
    """
    Junta só as cores quase iguais. As cores de `existing` (a paleta de antes) ficam todas, na mesma ordem: a paleta CRESCE.
    Depois, da cor mais usada para a menos usada: se já tem uma cor na paleta a até `limit`, não entra; senão entra como cor nova.
    Como cada cor que ficou de fora tem uma da paleta a até `limit`, o filtro nunca muda um pixel mais que isso.
    """
    pal = list(dict.fromkeys(tuple(c) for c in (existing or [])))
    for c, _ in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])):
        if nearest(c, pal, limit)[0] is None:
            pal.append(tuple(c))
    return pal


def write_palette(pal: list[tuple], path: Path, limit: float, sources: list[str]) -> None:
    lines = [
        '; PALETA APROVADA — nasce das cores dos sprites aprovados pelo usuário e cresce a cada base aprovada.',
        f'; Gerada por scripts/sprites/cores.py: só junta tons quase iguais (ΔE 2000 ≤ {limit:g}); {len(pal)} cores.',
        '; Fontes (assets/sprites/): ' + ', '.join(sources),
        '; As cores já listadas nunca saem nem mudam de lugar; as novas entram no fim.',
        '; Formato .hex: uma cor por linha; linhas com ";" são comentário.',
    ] + ['%02x%02x%02x' % c for c in pal]
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')


# ---------------------------------------------------------------- filtro

def merge_map(counts: Counter, palette: list[tuple] | None, limit: float = LIMIT) -> tuple[dict, list[tuple]]:
    """
    Decide para onde vai cada cor, num passo só (para a mudança nunca somar duas vezes):
      1. se há cor da paleta a até `limit`, vai para a mais perto;
      2. senão, junta-se às outras cores NOVAS quase iguais (a mais usada fica) — a distância é sempre medida contra a cor ORIGINAL;
      3. senão, fica como está.
    Devolve (mapa cor → cor, lista das cores novas que ficaram).
    """
    pal = list(palette or [])
    mapping: dict = {}
    news: list[tuple] = []
    for c, _ in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])):
        k, _d = nearest(c, pal, limit)
        if k is None:
            k, _d = nearest(c, news, limit)
        if k is None:
            news.append(c)
            k = c
        mapping[c] = tuple(k)
    return mapping, news


def apply_map(img: Image.Image, mapping: dict) -> Image.Image:
    im = img.convert('RGBA')
    px = im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()
    out = Image.new('RGBA', im.size)
    out.putdata([mapping.get(c[:3], c[:3]) + (255,) if c[3] else (0, 0, 0, 0) for c in px])
    return out


def merge_images(images: list[Image.Image], palette: list[tuple] | None, limit: float = LIMIT) -> tuple[list[Image.Image], dict]:
    """Filtro completo em todas as poses de uma vez. Devolve (imagens, info com as cores juntadas, novas, pixels mudados e ΔE máximo)."""
    cnt: Counter = Counter()
    for im in images:
        a = im.convert('RGBA')
        px = a.get_flattened_data() if hasattr(a, 'get_flattened_data') else a.getdata()
        cnt.update(c[:3] for c in px if c[3])
    mapping, news = merge_map(cnt, palette, limit)
    changed = {c: k for c, k in mapping.items() if c != k}
    out = [apply_map(im, mapping) for im in images]
    return out, {
        'cores_entrada': len(cnt), 'cores_saida': len(set(mapping.values())),
        'juntadas': len(changed), 'px_mudados': sum(cnt[c] for c in changed), 'px': sum(cnt.values()),
        'dE_max': round(max((de2000(c, k) for c, k in changed.items()), default=0.0), 3),
        'novas': news if palette else [], 'trocas': sorted(((cnt[c], c, k) for c, k in changed.items()), reverse=True),
    }


# ---------------------------------------------------------------- linha de comando

def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('acao', choices=['paleta', 'conferir'])
    ap.add_argument('--limite', type=float, default=LIMIT)
    ap.add_argument('--saida', default=str(PALETTE_FILE))
    ap.add_argument('--do-zero', action='store_true', help='ignora a paleta que já existe (as cores podem mudar de lugar)')
    a = ap.parse_args(argv)
    out = Path(a.saida)
    if a.acao == 'paleta':
        existing = []
        if out.exists() and not a.do_zero:
            sys.path.insert(0, str(HERE))
            from receber import load_palette
            existing = load_palette(out)
        pal = list(existing)
        for d in approved_dirs():   # na ordem de aprovação: cada pasta só acrescenta o que falta
            pal = build_palette(image_colors([d]), a.limite, pal)
        cnt = image_colors(approved_dirs())
        write_palette(pal, out, a.limite, APPROVED)
        print(f'{out}: {len(cnt)} cores nos aprovados -> {len(pal)} na paleta (antes {len(existing)}; ΔE00 ≤ {a.limite:g})')
        return 0
    sys.path.insert(0, str(HERE))
    from receber import load_palette
    pal = load_palette(out)
    worst = 0.0
    for d in approved_dirs():
        ims = [Image.open(f) for f in sorted(d.glob('*.png'))]
        _, info = merge_images(ims, pal, a.limite)
        worst = max(worst, info['dE_max'])
        print(f'{d.relative_to(ROOT)}: {info["px_mudados"]} de {info["px"]} px mudados ({info["juntadas"]} cores juntadas), '
              f'ΔE00 máx {info["dE_max"]}, cores novas {len(info["novas"])}')
    print(f'pior ΔE00: {worst} (limite {a.limite:g})')
    return 0 if worst <= a.limite else 1


if __name__ == '__main__':
    sys.exit(main())
