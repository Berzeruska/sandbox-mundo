#!/usr/bin/env python3
"""Recebe sprites gerados por IA (PixelLab, Gemini, GPT ou qualquer outra) e os prepara para a aprovação do usuário.

Etapas (cada uma é uma função testável, ver test_receber.py):
  1. remove_background  — tira o fundo: transparente (alfa), rosa/qualquer cor lisa, ruído de JPEG, xadrez de "transparência falsa",
                          degradê; e a franja antisserrilhada (sem deixar borda rosa).
  2. snap_to_grid       — acha o tamanho do pixel de arte (pixel art falso, ampliado com escala não inteira e borrado) e volta a
                          1 pixel de arte = 1 pixel. Imagem pequena (PixelLab 32×32) é tratada como já 1:1.
  3. cores.merge_images — paleta comum dos APROVADOS (paleta-aprovada.hex): só junta tons quase iguais (ΔE 2000 ≤ 2), num passo só;
                          cor sem vizinha na paleta fica como está e é avisada. (merge_close e to_palette, que forçava a cor mais perto
                          da paleta provisória REPROVADA, ficaram só para compatibilidade e não são usados pelo process.)
  4. fit_height         — tamanho: as escalas são um fator ÚNICO para todos os seres (sem alvo por tipo; a altura esperada só avisa),
                          mesma escala para todas as direções, sem borrar e sem engrossar o contorno.
  5. place_on_canvas    — alinha a linha do pé numa tela fixa, igual para todas as poses/direções.
  6. make_sheet         — folha de aprovação: avisos, antes | depois, ampliado, tamanho real sobre o chão do jogo, tamanhos lado a lado.
  7. main / import_paths — linha de comando, cópia dos arquivos indicados (zip, PNG, GIF, pasta) para assets/sprites/, relatório.

Entradas aceitas: PNG/JPG/WEBP soltos, GIF de 8 quadros (cada quadro uma direção: sul, sudeste, leste, nordeste, norte, noroeste,
oeste, sudoeste), folha de quadros fixos (--quadro 32x32) e a pasta exportada do PixelLab (metadata.json + rotations/).

Uso:
  python3 scripts/sprites/receber.py <entrada> [<entrada> ...] --tipo humano-base --saida <pasta>
  python3 scripts/sprites/receber.py importar <zip|png|gif|pasta> ... --tipo pessoas --ser humano-base
  python3 scripts/sprites/receber.py importar --ver <zip|gif> ...      (só olha por dentro, não copia)
  python3 scripts/sprites/receber.py conjunto --ser humano-base=<entrada> --ser cervo-base=<entrada> --saida <pasta>
Mais em scripts/sprites/LEIAME.md. Só usa Python 3 e Pillow.
"""
from __future__ import annotations

import argparse
import cmath
import hashlib
import json
import math
import shutil
import subprocess
import sys
import tempfile
import zipfile
from collections import Counter, deque
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, UnidentifiedImageError

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cores as tons  # noqa: E402  (paleta dos aprovados e o filtro que só junta tons quase iguais)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SIZES_FILE = HERE / 'tamanhos.json'
DEFAULT_PALETTE = HERE / 'paleta-aprovada.hex'   # a provisória (paleta-provisoria.hex) foi REPROVADA pelo usuário
IMAGE_EXT = {'.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif'}
CLEAR = (0, 0, 0, 0)
MAX_PIXELS = 2048 * 2304   # D2: acima disso, recusa com mensagem (memória)
MAX_FRAMES = 64            # D2: folha de quadros com mais que isso não é folha de direções


def pixels(img: Image.Image) -> list:
    """Lista dos pixels (Pillow 12 trocou getdata por get_flattened_data)."""
    return list(img.get_flattened_data() if hasattr(img, 'get_flattened_data') else img.getdata())


def rdist(a, b) -> float:
    """Distância de cor "redmean": barata e mais perto do olho que a euclidiana pura (0 a ~765)."""
    rm = (a[0] + b[0]) / 2
    dr, dg, db = a[0] - b[0], a[1] - b[1], a[2] - b[2]
    return math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db)


# ---------------------------------------------------------------- 1. fundo

def border_colors(px: list, w: int, h: int, max_colors: int = 8) -> list[tuple]:
    """Cores do fundo: as caixas de cor (16 níveis por canal) mais comuns na borda, até cobrir 92% dela."""
    idx = [i for i in range(w)] + [(h - 1) * w + i for i in range(w)]
    idx += [j * w for j in range(1, h - 1)] + [j * w + w - 1 for j in range(1, h - 1)]
    boxes: dict[tuple, list] = {}
    for i in idx:
        c = px[i]
        boxes.setdefault((c[0] >> 4, c[1] >> 4, c[2] >> 4), []).append(c)
    total, acc, out = len(idx), 0, []
    ring = [px[i][:3] for i in range(w)] + [px[j * w + w - 1][:3] for j in range(1, h)] + \
        [px[(h - 1) * w + i][:3] for i in range(w - 2, -1, -1)] + [px[j * w][:3] for j in range(h - 2, 0, -1)]
    for _, cs in sorted(boxes.items(), key=lambda kv: -len(kv[1])):
        n = len(cs)
        mean = tuple(round(sum(c[k] for c in cs) / n) for k in range(3))
        if all(rdist(mean, o) > 12 for o in out):
            # D5: uma cor que só aparece em 1 ou 2 trechos da borda é a figura encostando (ex.: o contorno no topo e no pé),
            # não fundo. Fundo de 2 cores de verdade (xadrez) se repete; degradê fica perto da primeira cor.
            if out and all(rdist(mean, o) > 120 for o in out) and lightness(mean) < 30 <= lightness(out[0]):
                near = [rdist(c, mean) <= 40 for c in ring]
                runs = sum(1 for i in range(len(near)) if near[i] and not near[i - 1])
                if runs < 3:
                    acc += n
                    continue
            out.append(mean)
        acc += n
        if acc >= 0.92 * total or len(out) >= max_colors:
            break
    return out


def remove_background(img: Image.Image, tol: float = 48, step: float = 24, wide: float = 120,
                      holes: bool = False, use_alpha: bool | None = None, gradient: bool | None = None,
                      defringe: bool = True) -> tuple[Image.Image, dict]:
    """
    Devolve a imagem RGBA com alfa binário (0 ou 255) e um resumo.
    - Se a imagem já tem transparência de verdade (pixels com alfa < 128), usa o alfa e só o torna binário.
    - Senão, inunda a partir das bordas: entra no fundo o pixel perto (≤ tol) de uma das cores da borda
      (assim o xadrez de 2 cores e o ruído de JPEG saem), ou o pixel que muda pouco (≤ step) em relação ao vizinho
      já de fundo e não se afasta demais (≤ wide) das cores da borda (assim o degradê sai). Esta segunda regra só liga quando
      a borda tem 3 ou mais tons (degradê) ou com gradient=True: num fundo liso ela comeria a cor clara da figura que encosta nele.
    - defringe=True tira a franja: pixel da beirada que é mistura do fundo com a figura (o rosa antisserrilhado) sai, ou volta
      à cor da figura se a mistura for pouca (ver `remove_fringe`).
    - holes=True também tira os "buracos" fechados da cor do fundo (entre as pernas, dentro do chifre).
    """
    rgba = img.convert('RGBA')
    w, h = rgba.size
    px = pixels(rgba)
    has_alpha = img.mode in ('RGBA', 'LA', 'PA') or (img.mode == 'P' and 'transparency' in img.info)
    transparent = sum(1 for c in px if c[3] < 128)
    if use_alpha is None:
        use_alpha = has_alpha and transparent > 0
    info: dict = {'tamanho': (w, h)}
    if use_alpha:
        out = [(c[0], c[1], c[2], 255) if c[3] >= 128 else CLEAR for c in px]
        info['modo'] = 'alfa da própria imagem'
        info['fundo_px'] = transparent
    else:
        bg = border_colors(px, w, h)
        if gradient is None:
            gradient = len(bg) >= 3
        cache: dict[tuple, float] = {}

        def to_bg(c) -> float:
            k = c[:3]
            v = cache.get(k)
            if v is None:
                v = min(rdist(k, b) for b in bg)
                cache[k] = v
            return v

        is_bg = bytearray(w * h)
        q: deque = deque()
        for i in list(range(w)) + [(h - 1) * w + x for x in range(w)] + [y * w for y in range(h)] + [y * w + w - 1 for y in range(h)]:
            if not is_bg[i] and to_bg(px[i]) <= tol:
                is_bg[i] = 1
                q.append(i)
        while q:
            i = q.popleft()
            x, y = i % w, i // w
            c = px[i]
            for j in ((i - 1) if x > 0 else -1, (i + 1) if x < w - 1 else -1, (i - w) if y > 0 else -1, (i + w) if y < h - 1 else -1):
                if j < 0 or is_bg[j]:
                    continue
                d = to_bg(px[j])
                if d <= tol or (gradient and d <= wide and rdist(c, px[j]) <= step):
                    is_bg[j] = 1
                    q.append(j)
        hole_px = 0
        if holes:
            for i in range(w * h):
                if not is_bg[i] and to_bg(px[i]) <= tol:
                    is_bg[i] = 1
                    hole_px += 1
        out = [CLEAR if is_bg[i] else (px[i][0], px[i][1], px[i][2], 255) for i in range(w * h)]
        kind = 'liso' if len(bg) == 1 else ('xadrez ou 2 tons' if len(bg) == 2 else f'{len(bg)} tons (degradê ou ruído)')
        info['modo'] = f'inundação pelas bordas, fundo {kind}: ' + ', '.join('#%02x%02x%02x' % b for b in bg)
        info['fundo_px'] = sum(is_bg)
        info['fundo_cores'] = bg
        # D5: borda com pixel que não é fundo = figura encostando na borda da imagem.
        info['toca_borda'] = sum(1 for i in range(w) for j in (i, (h - 1) * w + i) if not is_bg[j]) + \
            sum(1 for y in range(h) for j in (y * w, y * w + w - 1) if not is_bg[j])
        if holes:
            info['buracos_px'] = hole_px
    res = Image.new('RGBA', (w, h))
    res.putdata(out)
    if not use_alpha and defringe:
        res, cut, fixed = remove_fringe(res, info['fundo_cores'])
        info['franja_tirada'], info['franja_corrigida'] = cut, fixed
        info['fundo_px'] += cut
    info['sobrou_px'] = w * h - info['fundo_px']
    info['franja_restante'] = fringe_left(res, info.get('fundo_cores'))
    return res, info


def _unmix(c, n, b) -> float:
    """Quanto do fundo b há na cor c, supondo c = t·b + (1−t)·n (0 = nada, 1 = só fundo)."""
    d = [b[k] - n[k] for k in range(3)]
    dd = sum(v * v for v in d)
    if dd < 1:
        return 0.0
    return max(0.0, min(1.0, sum((c[k] - n[k]) * d[k] for k in range(3)) / dd))


def _erode4(a: Image.Image, outside: int = 255) -> Image.Image:
    """Erosão do alfa com 4 vizinhos; fora da imagem conta como `outside` (255: a beirada da imagem não é fundo)."""
    w, h = a.size
    pad = Image.new('L', (w + 2, h + 2), outside)
    pad.paste(a, (1, 1))
    out = a
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)):
        out = ImageChops.darker(out, pad.crop((dx, dy, dx + w, dy + h)))
    return out


def remove_fringe(img: Image.Image, bg: list[tuple], depth: int = 4, max_resid: float = 40) -> tuple[Image.Image, int, int]:
    """
    Franja do antisserrilhado (ex.: a borda rosada de uma figura recortada de fundo rosa).
    Cada pixel opaco até `depth` pixels da beirada, de dentro para fora, é explicado como mistura c = t·fundo + (1−t)·n, com n uma cor
    mais funda (até 3 pixels dele, já limpa). Só conta se a mistura explica bem a cor (resíduo ≤ `max_resid`): uma cor própria da
    figura na beirada não é tocada. Mais de metade fundo: sai. Entre 12% e 50%: fica com a cor de dentro.
    Devolve (imagem, quantos saíram, quantos mudaram de cor).
    """
    w, h = img.size
    px = pixels(img)
    # N2: distância (4 vizinhos) até o fundo só até `depth`, por erosões do alfa feitas pelo Pillow (em C), em vez de uma busca em
    # largura em Python na imagem inteira. Dá a mesma distância: nível d = ainda opaco depois de d−1 erosões e não depois de d.
    alpha = img.getchannel('A').point(lambda v: 255 if v else 0)
    if alpha.getextrema()[0] == 255:
        return img.copy(), 0, 0
    big = 10 ** 6
    dist = [big if c[3] else 0 for c in px]
    cur = alpha
    levels: dict[int, list[int]] = {}
    for d in range(1, depth + 2):
        nxt = _erode4(cur)
        diff = ImageChops.subtract(cur, nxt).tobytes()
        lv = [i for i, v in enumerate(diff) if v]
        levels[d] = lv
        for i in lv:
            dist[i] = d
        cur = nxt
    cut = fixed = 0
    for d in range(depth, 0, -1):
        for i in levels[d]:
            c = px[i]
            if not c[3]:
                continue
            x, y = i % w, i // w
            b = min(bg, key=lambda v: rdist(c, v))
            best = None
            for Y in range(max(0, y - 3), min(h, y + 4)):
                for X in range(max(0, x - 3), min(w, x + 4)):
                    j = Y * w + X
                    if dist[j] <= d or not px[j][3]:
                        continue
                    n = px[j]
                    t = _unmix(c, n, b)
                    mixc = tuple(t * b[k] + (1 - t) * n[k] for k in range(3))
                    r = rdist(c, mixc)
                    if best is None or r < best[0]:
                        best = (r, t, n)
            if best is None:
                if rdist(c, b) <= 96:
                    px[i] = CLEAR
                    cut += 1
                continue
            r, t, n = best
            if r > max_resid:
                continue
            if t > 0.5:
                px[i] = CLEAR
                cut += 1
            elif t > 0.12:
                px[i] = n[:3] + (255,)
                fixed += 1
    out = Image.new('RGBA', (w, h))
    out.putdata(px)
    return out, cut, fixed


def is_pinkish(c) -> bool:
    """Rosa/magenta de fundo de IA: vermelho e azul bem acima do verde."""
    return c[0] - c[1] > 70 and c[2] - c[1] > 50


def fringe_left(img: Image.Image, bg: list[tuple] | None) -> int:
    """Pixels da beirada que ainda parecem fundo (perto da cor do fundo ou rosados quando o fundo é rosa). Serve de aviso."""
    w, h = img.size
    px = pixels(img)
    pink_bg = not bg or any(is_pinkish(b) for b in bg)
    n = 0
    # N2: só olha os pixels que uma erosão do alfa tira (a beirada), não a imagem inteira
    alpha = img.getchannel('A').point(lambda v: 255 if v else 0)
    edge = ImageChops.subtract(alpha, _erode4(alpha, 0)).tobytes()   # fora da imagem conta como fundo, como antes
    for i in (i for i, v in enumerate(edge) if v):
        c = px[i]
        if not c[3]:
            continue
        x, y = i % w, i // w
        if all(0 <= X < w and 0 <= Y < h and px[Y * w + X][3] for X, Y in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
            continue
        if (pink_bg and is_pinkish(c)) or (bg and min(rdist(c, b) for b in bg) <= 60):
            n += 1
    return n


def remove_specks(img: Image.Image, min_area: int) -> tuple[Image.Image, int]:
    """Tira as ilhas opacas (4-vizinhança) menores que `min_area` pixels: sujeira do JPEG ou do fundo. Devolve quantas saíram."""
    if min_area <= 1:
        return img, 0
    w, h = img.size
    px = pixels(img)
    seen = bytearray(w * h)
    removed = 0
    for s in range(w * h):
        if seen[s] or px[s][3] == 0:
            continue
        comp, q = [s], deque([s])
        seen[s] = 1
        while q:
            i = q.popleft()
            x, y = i % w, i // w
            for j in ((i - 1) if x > 0 else -1, (i + 1) if x < w - 1 else -1, (i - w) if y > 0 else -1, (i + w) if y < h - 1 else -1):
                if j >= 0 and not seen[j] and px[j][3]:
                    seen[j] = 1
                    q.append(j)
                    comp.append(j)
        if len(comp) < min_area:
            removed += 1
            for i in comp:
                px[i] = CLEAR
    out = Image.new('RGBA', (w, h))
    out.putdata(px)
    return out, removed


# ---------------------------------------------------------------- 2. grade

def edge_profile(img: Image.Image, axis: int) -> list[float]:
    """Força média das bordas entre colunas (axis=0) ou linhas (axis=1) vizinhas. Índice i = borda entre i e i+1."""
    im = img.convert('RGBA')
    px = [(0, 0, 0, 0) if c[3] == 0 else c for c in pixels(im)]
    im = Image.new('RGBA', im.size)
    im.putdata(px)
    if axis == 1:
        im = im.transpose(Image.Transpose.TRANSPOSE)
    w, h = im.size
    if w < 2:
        return []
    d = ImageChops.difference(im.crop((1, 0, w, h)), im.crop((0, 0, w - 1, h)))
    r, g, b, a = d.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), ImageChops.lighter(b, a))
    # Conta a borda (sim/não), não a força: a borda da silhueta (alfa 0→255) não abafa as bordas de dentro do desenho.
    m = m.point(lambda v: 255 if v > 24 else 0)
    return pixels(m.convert('F').resize((w - 1, 1), Image.Resampling.BOX))


def edge_peaks(prof: list[float]) -> list[tuple[float, float]]:
    """Picos do perfil (posição da borda com fração de pixel, peso)."""
    if not prof:
        return []
    thr = 0.12 * max(prof)
    out = []
    n = len(prof)
    for i in range(n):
        v = prof[i]
        left = prof[i - 1] if i > 0 else 0.0
        right = prof[i + 1] if i < n - 1 else 0.0
        if v <= thr or v < left or v <= right:
            continue
        s = left + v + right
        pos = ((i - 1) * left + i * v + (i + 1) * right) / s
        out.append((pos + 1.0, v))
    return out


def blur_width(prof: list[float]) -> float:
    """Largura típica (mediana, a meia altura) das bordas do perfil: ~1 na borda seca, ~o tamanho do pixel na imagem borrada."""
    if not prof:
        return 1.0
    thr = 0.12 * max(prof)
    ws = []
    n = len(prof)
    for i in range(n):
        v = prof[i]
        if v <= thr or (i > 0 and prof[i - 1] > v) or (i < n - 1 and prof[i + 1] >= v):
            continue
        a = b = i
        while a > 0 and prof[a - 1] >= v / 2:
            a -= 1
        while b < n - 1 and prof[b + 1] >= v / 2:
            b += 1
        ws.append(b - a + 1)
    ws.sort()
    return float(ws[len(ws) // 2]) if ws else 1.0


def comb_score(peaks, f: float) -> complex:
    """Quanto os picos caem numa grade de frequência f (1 = todos na grade). O ângulo dá a fase."""
    tw = sum(wt for _, wt in peaks)
    z = sum(wt * cmath.exp(2j * math.pi * f * x) for x, wt in peaks)
    return z / tw if tw else 0j


def period_candidates(peaks, pmin: float = 2.0, pmax: float = 64.0, top: int = 8) -> list[tuple[float, float, float]]:
    """
    Períodos possíveis da grade (pixels da imagem por pixel de arte): varre as frequências e devolve os picos fortes,
    refinados, como (período, fase, nota de 0 a 1). A fase diz onde passa uma linha da grade.
    Os harmônicos (p/2, p/3) e às vezes o dobro (2p) também pontuam: quem escolhe é `detect_grid`, pela reconstrução.
    """
    if len(peaks) < 4:
        return []
    xs = [x for x, _ in peaks]
    span = max(xs) - min(xs)
    pmax = min(pmax, span / 2)
    if pmax <= pmin:
        return []
    df = 1.0 / (8 * span)
    f, fs = 1.0 / pmax, []
    while f <= 1.0 / pmin + 1e-12:
        fs.append(f)
        f += df
    sc = [abs(comb_score(peaks, f)) for f in fs]
    best = max(sc)
    loc = [i for i in range(len(sc)) if sc[i] >= 0.5 * best and (i == 0 or sc[i] >= sc[i - 1]) and (i == len(sc) - 1 or sc[i] >= sc[i + 1])]
    loc = sorted(loc, key=lambda i: -sc[i])[:top]
    out = []
    for i in loc:
        lo, hi, fb, sb = fs[max(0, i - 1)], fs[min(len(fs) - 1, i + 1)], fs[i], sc[i]
        for _ in range(3):  # refino
            st = (hi - lo) / 20
            for k in range(21):
                f = lo + k * st
                v = abs(comb_score(peaks, f))
                if v > sb:
                    fb, sb = f, v
            lo, hi = fb - st, fb + st
        p = 1.0 / fb
        out.append((p, (cmath.phase(comb_score(peaks, fb)) / (2 * math.pi)) * p % p, sb))
    return out


def cell_spans(n: int, per: float, ph: float) -> list[tuple[float, float]]:
    """Células da grade ao longo de um eixo de n pixels: (início, fim) em coordenadas de pixel; as que caem pouco na imagem saem."""
    k = math.floor((0 - ph) / per)
    out = []
    while ph + k * per < n:
        a, b = ph + k * per, ph + (k + 1) * per
        if b > 0 and min(b, n) - max(a, 0) >= 0.35 * per:
            out.append((a, b))
        k += 1
    return out


def cell_inner(a: float, b: float, n: int, blur: float | None = None) -> range:
    """Pixels do miolo da célula: foge do borrão das bordas (metade da largura do borrão, ou 30% da célula se não for dada,
    e nunca mais de 30%); célula pequena usa a célula toda."""
    m = (b - a) * 0.3 if blur is None else min((b - a) * 0.3, blur / 2)
    lo, hi = max(0, math.ceil(a + m - 0.5)), min(n - 1, math.ceil(b - m - 0.5) - 1)
    if hi - lo + 1 < 2:
        lo, hi = max(0, math.ceil(a - 0.5)), min(n - 1, math.ceil(b - 0.5) - 1)
    if hi < lo:
        c = min(n - 1, max(0, int((a + b) / 2)))
        return range(c, c + 1)
    return range(lo, hi + 1)


def axis_mismatch(px: list, w: int, h: int, axis: int, p: float, ph: float, lines: int = 160, tol: float = 80, blur: float = 1.0) -> float:
    """
    Quanto a grade (p, fase) NÃO explica a imagem num eixo: em linhas de amostra, a fração dos pixels do miolo de cada célula
    (só células com figura) que destoam da cor dominante dela. Grade certa ≈ 0; grade errada ou imagem sem grade, alto.
    """
    n, m = (w, h) if axis == 0 else (h, w)
    spans = cell_spans(n, p, ph)
    step = max(1, m // lines)
    bad = tot = 0
    # N2: o miolo de cada célula é o mesmo em todas as linhas (calcula uma vez) e, em célula grande (imagem de ~2000 px), até ~16
    # amostras espalhadas dão a mesma fração que todos os pixels.
    inners = []
    for a, b in spans:
        inner = cell_inner(a, b, n, blur)
        inners.append(list(inner[::max(1, len(inner) // 16)]))
    for j in range(0, m, step):
        base, mul = (j * w, 1) if axis == 0 else (j, w)
        for idx in inners:
            cs = [px[base + i * mul] for i in idx]
            op = [c for c in cs if c[3]]
            if not op:
                continue
            if len(op) * 2 < len(cs):
                bad += len(op)
            else:
                d = dominant(op)
                bad += sum(1 for c in cs if not c[3] or (c[:3] != d and rdist(c, d) > tol))
            tot += len(cs)
    return bad / tot if tot else 1.0


def posterize(img: Image.Image, levels: int) -> Image.Image:
    """Poucas cores, sem pontilhado (só para achar a grade): o degradê do borrão vira degrau no meio dele, onde fica a borda de verdade."""
    if levels <= 0:
        return img
    rgb = img.convert('RGB').quantize(colors=levels, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = rgb.convert('RGBA')
    out.putalpha(img.getchannel('A'))
    return out


def detect_grid(img: Image.Image, max_err: float = 0.04, min_score: float = 0.6, min_cells: int = 8, levels: int = 12) -> dict:
    """Tenta achar a grade; se a imagem for borrada demais, tenta de novo depois do filtro de moda (a cor que mais aparece em volta
    volta a fazer degrau onde o borrão fez rampa). Relata qual tentativa achou."""
    g = _detect_grid(img, max_err, min_score, min_cells, levels)
    if g['px'] > 1:
        return {**g, 'tentativa': 'direta'}
    for size in (5, 7):
        f = img.convert('RGBA').filter(ImageFilter.ModeFilter(size))
        g2 = _detect_grid(f, max_err, min_score, min_cells, levels)
        if g2['px'] > 1 and g2['px'] > size and g2['py'] > size:
            return {**g2, 'tentativa': f'filtro de moda {size}'}
    return {**g, 'tentativa': 'nenhuma achou'}


def _detect_grid(img: Image.Image, max_err: float, min_score: float, min_cells: int, levels: int) -> dict:
    """
    Tamanho do pixel de arte em x e y: {'px','py','fx','fy','nota_x','nota_y','erro_x','erro_y'}; px = py = 1 quando não há grade.
    Em cada eixo: o pente das bordas dá o período de partida; entre ele e os múltiplos dele fica o MAIOR que ainda reconstrói a imagem
    (erro do miolo das células até 1,5 ponto acima do melhor, e no máximo `max_err`). Sem isso, não há grade (px = 1).
    """
    im = posterize(img.convert('RGBA'), levels)
    w, h = im.size
    px = [(0, 0, 0, 0) if c[3] == 0 else c for c in pixels(im)]
    res: dict = {}
    for axis, key in ((0, 'x'), (1, 'y')):
        prof = edge_profile(im, axis)
        bw = blur_width(prof)
        res['borrao_' + key] = bw
        cands = period_candidates(edge_peaks(prof))
        scored = [(p, ph, s, axis_mismatch(px, w, h, axis, p, ph, blur=bw)) for p, ph, s in cands if s >= min_score]
        chosen = None
        if scored:
            peaks = edge_peaks(prof)
            n_len = w if axis == 0 else h
            # Família: cada candidato × 1..4, com o período reajustado pelo pente (±2%) e a fase dele. Um período pequeno demais
            # sempre "reconstrói" (célula pequena é quase lisa); por isso fica o MAIOR que ainda reconstrói quase tão bem quanto o
            # melhor E que o pente confirma (nota ≥ min_score). O dobro e o 1,5× da grade certa reconstroem mal e saem.
            fam: list[tuple] = []
            for c in scored:
                for k in (1, 2, 3, 4):
                    p = k * c[0]
                    if n_len / p < min_cells or p > 64:
                        break
                    if any(abs(p - f[0]) / p < 0.01 for f in fam):
                        continue
                    sb, pb = abs(comb_score(peaks, 1 / p)), p
                    for t in range(-10, 11):
                        q = p * (1 + t * 0.002)
                        v = abs(comb_score(peaks, 1 / q))
                        if v > sb:
                            sb, pb = v, q
                    if sb < min_score:
                        continue
                    ph = (cmath.phase(comb_score(peaks, 1 / pb)) / (2 * math.pi)) * pb % pb
                    e = min(axis_mismatch(px, w, h, axis, pb, ph, lines=80, blur=bw),
                            axis_mismatch(px, w, h, axis, pb, (ph + pb / 2) % pb, lines=80, blur=bw))
                    fam.append((pb, ph, sb, e))
            if fam:
                emin = min(c[3] for c in fam)
                # Do maior para o menor: aceita o primeiro que erra pouco (≤ max_err) e não erra visivelmente mais que um vizinho
                # de período parecido (60% a 100% dele) — a grade quase certa (7,7 em vez de 7,3) perde para a certa.
                good = []
                for c in sorted(fam, key=lambda c: -c[0]):
                    near = [d[3] for d in fam if 0.6 * c[0] <= d[0] < c[0]]
                    if c[3] <= max_err and (not near or c[3] <= min(near) + 0.01):
                        good = [c]
                        break
                if good:
                    chosen = good[0]
                    p, ph = chosen[0], chosen[1]
                    e1 = axis_mismatch(px, w, h, axis, p, ph, blur=bw)
                    e2 = axis_mismatch(px, w, h, axis, p, (ph + p / 2) % p, blur=bw)
                    chosen = (p, ph if e1 <= e2 else (ph + p / 2) % p, chosen[2], min(e1, e2))
        if chosen:
            p, ph, s, e = chosen
            res[key] = (p, ph)
            res['nota_' + key], res['erro_' + key] = round(s, 3), round(e, 3)
        else:
            res['nota_' + key] = round(max((c[2] for c in scored), default=0.0), 3)
            res['erro_' + key] = round(min((c[3] for c in scored), default=1.0), 3)
    gx, gy = res.pop('x', None), res.pop('y', None)
    if gx is None and gy is None:
        return {**res, 'px': 1.0, 'py': 1.0, 'fx': 0.0, 'fy': 0.0}
    if gx is None or gy is None:
        # Só um eixo tem grade: não arrisco (imagem 1:1 às vezes engana um eixo). Fica sem grade, com o aviso.
        return {**res, 'px': 1.0, 'py': 1.0, 'fx': 0.0, 'fy': 0.0, 'parcial': (gx or gy)[0]}
    if abs(gx[0] - gy[0]) / max(gx[0], gy[0]) > 0.03:
        # Eixos discordam (um deles pegou um múltiplo, ex. 1,5× da metade): pixel de IA quase sempre é quadrado. Testa cada período
        # nos dois eixos e fica com o que explica os dois; só aceita pixel não quadrado se nenhum explicar.
        bw = (res.get('borrao_x', 1.0), res.get('borrao_y', 1.0))
        best = None
        res['eixos_brutos'] = (round(gx[0], 2), round(gy[0], 2))
        for p in (gx[0], gy[0]):
            phs, errs = [], []
            for axis in (0, 1):
                ph = min((k * p / 24 for k in range(24)), key=lambda f: axis_mismatch(px, w, h, axis, p, f, lines=80, blur=bw[axis]))
                phs.append(ph)
                errs.append(axis_mismatch(px, w, h, axis, p, ph, blur=bw[axis]))
            if max(errs) <= max_err and (best is None or max(errs) < best[0]):
                best = (max(errs), p, phs, errs)
        if best:
            _, p, phs, errs = best
            gx, gy = (p, phs[0]), (p, phs[1])
            res['erro_x'], res['erro_y'] = round(errs[0], 3), round(errs[1], 3)
            res['quadrado'] = 'eixos reconciliados'
    return {**res, 'px': gx[0], 'py': gy[0], 'fx': gx[1], 'fy': gy[1]}


def collapse_doubled(img: Image.Image, share: float = 0.97) -> tuple[Image.Image, int]:
    """Se a imagem já na grade ainda é um k× perfeito (k = 3 ou 2; blocos k×k de uma cor só em ≥ `share` das células com figura),
    a grade achada era 1/k da certa: junta cada bloco num pixel. Devolve (imagem, k); k = 1 quando não mexeu."""
    w, h = img.size
    px = pixels(img)
    for k in (3, 2):
        if w < 4 * k or h < 4 * k:
            continue
        for oy in range(k):
            for ox in range(k):
                tot = ok = 0
                for y in range(oy, h - k + 1, k):
                    for x in range(ox, w - k + 1, k):
                        cell = [px[(y + j) * w + x + i] for j in range(k) for i in range(k)]
                        if not any(c[3] for c in cell):
                            continue
                        tot += 1
                        ok += all((c[3] > 0) == (cell[0][3] > 0) and (not c[3] or rdist(c, cell[0]) <= 40) for c in cell)
                if tot >= 12 and ok >= share * tot:
                    W, H = (w - ox) // k, (h - oy) // k
                    out = Image.new('RGBA', (W, H))
                    out.putdata([px[(oy + y * k) * w + ox + x * k] for y in range(H) for x in range(W)])
                    return out, k
    return img, 1


def phase_for(img: Image.Image, p: float, steps: int = 24) -> tuple[float, float]:
    """Fase da grade quando o período é conhecido (`--pixel N`): a que reconstrói melhor, testando `steps` fases por eixo."""
    im = img.convert('RGBA')
    w, h = im.size
    px = [(0, 0, 0, 0) if c[3] == 0 else c for c in pixels(im)]
    out = []
    for axis in (0, 1):
        bw = blur_width(edge_profile(im, axis))
        out.append(min((k * p / steps for k in range(steps)), key=lambda ph: axis_mismatch(px, w, h, axis, p, ph, lines=80, blur=bw)))
    return out[0], out[1]


def dominant(colors: list[tuple]) -> tuple:
    """Cor dominante: a caixa de cor (32 níveis por canal) mais cheia; devolve a média dela."""
    c0 = colors[0]
    if all(c == c0 for c in colors):   # N2: caminho rápido (célula lisa); dá o mesmo resultado que a conta inteira
        return tuple(c0[:3])
    boxes: dict[tuple, list] = {}
    for c in colors:
        boxes.setdefault((c[0] >> 3, c[1] >> 3, c[2] >> 3), []).append(c)
    best = max(boxes.values(), key=lambda v: (len(v), -sum(c[0] + c[1] + c[2] for c in v) / len(v)))
    n = len(best)
    return tuple(round(sum(c[k] for c in best) / n) for k in range(3))


def snap_to_grid(img: Image.Image, pixel: float | None = None) -> tuple[Image.Image, dict]:
    """
    Reamostra para 1 pixel de arte = 1 pixel: cada célula da grade vira um pixel com a cor dominante do miolo dela
    (o miolo, metade central da célula, foge do borrão das bordas). A célula é transparente se o miolo é mais de meio transparente.
    `pixel` força o tamanho do pixel de arte (a fase ainda é achada pelas bordas).
    """
    if pixel:
        fx, fy = phase_for(img, pixel)
        g = {'px': float(pixel), 'py': float(pixel), 'fx': fx, 'fy': fy, 'forçado': True}
    else:
        g = detect_grid(img)
    p, q = g['px'], g['py']
    if p <= 1.0001 and q <= 1.0001:
        return img.copy(), {**g, 'celulas': img.size}
    w, h = img.size
    src = pixels(img)

    cx, cy = cell_spans(w, p, g['fx']), cell_spans(h, q, g['fy'])

    out = []
    for (ya, yb) in cy:
        ry = cell_inner(ya, yb, h)
        for (xa, xb) in cx:
            rx = cell_inner(xa, xb, w)
            cs = [src[y * w + x] for y in ry for x in rx]
            op = [c for c in cs if c[3]]
            out.append(CLEAR if len(op) * 2 < len(cs) or not op else dominant(op) + (255,))
    res = Image.new('RGBA', (len(cx), len(cy)))
    res.putdata(out)
    raw_blur = max(blur_width(edge_profile(img, 0)), blur_width(edge_profile(img, 1)))
    g = {**g, 'borrao_bruto': raw_blur}
    res, k = collapse_doubled(res)
    if k > 1:
        g = {**g, 'px': g['px'] * k, 'py': g['py'] * k, 'juntado': k}
    return res, {**g, 'celulas': res.size}


# ---------------------------------------------------------------- 3. paleta

def load_palette(path: str | Path) -> list[tuple[int, int, int]]:
    """Lê .gpl (GIMP), .hex (uma cor por linha) ou imagem de amostras (as cores dos pixels opacos)."""
    p = Path(path)
    ext = p.suffix.lower()
    out: list[tuple[int, int, int]] = []
    if ext in ('.gpl', '.hex', '.txt'):
        for line in p.read_text(encoding='utf-8').splitlines():
            s = line.strip()
            if not s or s.startswith(';') or s.startswith('//'):
                continue
            if ext == '.gpl':
                if s.startswith('#') or s.startswith('GIMP') or ':' in s.split()[0]:
                    continue
                parts = s.split()
                if len(parts) >= 3 and all(t.isdigit() for t in parts[:3]):
                    out.append(tuple(int(t) for t in parts[:3]))
                continue
            t = s.lstrip('#').split()[0]
            if len(t) >= 6 and all(ch in '0123456789abcdefABCDEF' for ch in t[:6]):
                v = int(t[:6], 16)
                out.append(((v >> 16) & 255, (v >> 8) & 255, v & 255))
    else:
        im = Image.open(p).convert('RGBA')
        out = [c[:3] for c in pixels(im) if c[3] >= 128]
    seen: dict = {}
    for c in out:
        seen.setdefault(c, None)
    if not seen:
        raise ValueError(f'paleta vazia: {p}')
    return list(seen)


def read_palette_or_exit(path: str | Path) -> list[tuple[int, int, int]]:
    """N3: paleta vazia, que não existe ou ilegível vira mensagem curta (sem traceback)."""
    try:
        return load_palette(path)
    except FileNotFoundError:
        raise SystemExit(f'paleta não existe: {path} (a padrão é {DEFAULT_PALETTE.name}; ou use --sem-paleta)')
    except (ValueError, OSError, UnicodeDecodeError, UnidentifiedImageError) as e:
        raise SystemExit(f'paleta sem nenhuma cor ou ilegível: {path} ({e}); use outra ou --sem-paleta')


def to_lab(c) -> tuple[float, float, float]:
    """sRGB → CIE Lab (D65)."""
    def lin(v: float) -> float:
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = lin(c[0]), lin(c[1]), lin(c[2])
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883

    def f(t: float) -> float:
        return t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)




def lightness(c) -> float:
    return to_lab(c)[0]


def merge_close(images: list[Image.Image], tol: int = 3) -> tuple[list[Image.Image], int]:
    """
    Junta as cores quase iguais de TODAS as imagens (diferença de até `tol` em cada canal), ficando a mais usada: o GIF troca
    o preto por (0,1,0), (1,1,0)... e isso não pode virar cor nova. Devolve (imagens, quantas cores foram juntadas).
    """
    cnt: Counter = Counter()
    pxs = [pixels(im.convert('RGBA')) for im in images]
    for px in pxs:
        cnt.update(c[:3] for c in px if c[3])
    kept: list[tuple] = []
    mapping: dict = {}
    for c, _ in cnt.most_common():
        k = next((o for o in kept if max(abs(o[0] - c[0]), abs(o[1] - c[1]), abs(o[2] - c[2])) <= tol), None)
        if k is None:
            kept.append(c)
            mapping[c] = c
        else:
            mapping[c] = k
    merged = sum(1 for c, k in mapping.items() if c != k)
    out = []
    for im, px in zip(images, pxs):
        r = Image.new('RGBA', im.size)
        r.putdata([mapping[c[:3]] + (255,) if c[3] else CLEAR for c in px])
        out.append(r)
    return out, merged


def outline_color(img: Image.Image, dark: float = 22, share: float = 0.6) -> tuple | None:
    """Cor do contorno, se a figura tem um: a maioria (≥ `share`) dos pixels da beirada da silhueta é escura (L < `dark`)."""
    px = pixels(img)
    border = [px[i][:3] for i in silhouette_edge(img)]
    if not border:
        return None
    darks = [c for c in border if lightness(c) < dark]
    if len(darks) < share * len(border):
        return None
    return Counter(darks).most_common(1)[0][0]


def to_palette(img: Image.Image, palette: list[tuple], lost_at: float = 8.0, keep_outline: bool = True,
               dark: float = 22) -> tuple[Image.Image, dict]:
    """
    Troca cada cor opaca pela mais perto da paleta (ΔE em Lab), sem pontilhado: é cor por cor, então nenhum pixel muda de lugar
    e o contorno de 1 pixel não engrossa nem afina.
    keep_outline: as cores escuras (L < `dark`, o preto do contorno) só vão para uma cor escura da paleta; se a paleta não tem
    nenhuma a até ΔE 10, a cor fica como está e o aviso vai para o relatório.
    """
    labs = [to_lab(c) for c in palette]
    src = pixels(img.convert('RGBA'))
    counts = Counter(c[:3] for c in src if c[3])
    mapping, lost, kept = {}, [], []
    tot_d = 0.0
    for c, n in counts.items():
        lc = to_lab(c)
        order = list(range(len(palette)))
        if keep_outline and lc[0] < dark:
            order = [i for i in order if labs[i][0] < dark + 8] or order
        k = min(order, key=lambda i: (lc[0] - labs[i][0]) ** 2 + (lc[1] - labs[i][1]) ** 2 + (lc[2] - labs[i][2]) ** 2)
        d = math.dist(lc, labs[k])
        if keep_outline and lc[0] < dark and d > 10:
            mapping[c] = c
            kept.append('#%02x%02x%02x' % c)
            continue
        mapping[c] = tuple(palette[k])
        tot_d += d * n
        if d > lost_at:
            lost.append((n, c, palette[k], d))
    out = [mapping[c[:3]] + (255,) if c[3] else CLEAR for c in src]
    res = Image.new('RGBA', img.size)
    res.putdata(out)
    npx = sum(counts.values())
    used = sorted(set(mapping.values()))
    lost.sort(reverse=True)
    return res, {
        'cores_entrada': len(counts), 'cores_saida': len(used), 'usadas': used,
        'dE_medio': round(tot_d / npx, 2) if npx else 0.0,
        'dE_max': round(max((math.dist(to_lab(c), to_lab(m)) for c, m in mapping.items()), default=0.0), 2),
        'perdidas': [('#%02x%02x%02x' % c, '#%02x%02x%02x' % tuple(m), round(d, 1), n) for n, c, m, d in lost[:8]],
        'perdidas_total': len(lost), 'perdidas_px': sum(n for n, *_ in lost), 'px': npx,
        'contorno_fora_da_paleta': kept,
    }


# ---------------------------------------------------------------- 4. tamanho

def content_box(img: Image.Image) -> tuple[int, int, int, int] | None:
    """Caixa (x0, y0, x1, y1) do conteúdo opaco, como o getbbox do Pillow."""
    return img.convert('RGBA').getchannel('A').getbbox()


def crop_content(img: Image.Image) -> Image.Image:
    b = content_box(img)
    return img.crop(b) if b else img.copy()


def resize_votes(img: Image.Image, w: int, h: int) -> Image.Image:
    """Redimensiona sem borrar. Diminuir: cada pixel novo é a cor que mais aparece na área dele (transparente se mais de meia área é;
    empate fica com a mais escura). Aumentar: vizinho mais próximo."""
    sw, sh = img.size
    if (w, h) == (sw, sh):
        return img.copy()
    if w >= sw and h >= sh:
        return img.resize((w, h), Image.Resampling.NEAREST)
    src = pixels(img)
    out = []
    for j in range(h):
        y0, y1 = j * sh / h, (j + 1) * sh / h
        ys = [y for y in range(sh) if y0 <= y + 0.5 < y1] or [min(sh - 1, int((y0 + y1) / 2))]
        for i in range(w):
            x0, x1 = i * sw / w, (i + 1) * sw / w
            xs = [x for x in range(sw) if x0 <= x + 0.5 < x1] or [min(sw - 1, int((x0 + x1) / 2))]
            cs = [src[y * sw + x] for y in ys for x in xs]
            op = [c[:3] for c in cs if c[3]]
            if len(op) * 2 < len(cs):
                out.append(CLEAR)
                continue
            cnt = Counter(op)
            top = max(cnt.values())
            best = min((c for c, n in cnt.items() if n == top), key=lambda c: (c[0] * 299 + c[1] * 587 + c[2] * 114, c))
            out.append(best + (255,))
    res = Image.new('RGBA', (w, h))
    res.putdata(out)
    return res


def silhouette_edge(img: Image.Image) -> set[int]:
    """Índices dos pixels opacos encostados (4-vizinhança) em transparente ou na borda da imagem."""
    im = img.convert('RGBA')
    w, h = im.size
    px = pixels(im)
    out = set()
    for i in range(w * h):
        if not px[i][3]:
            continue
        x, y = i % w, i // w
        if any(X < 0 or Y < 0 or X >= w or Y >= h or not px[Y * w + X][3] for X, Y in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
            out.add(i)
    return out


def resize_outlined(img: Image.Image, w: int, h: int, ocolor: tuple) -> Image.Image:
    """
    Redimensiona uma figura de contorno fino sem engrossar nem apagar o contorno da silhueta: a forma vem do voto do alfa,
    as cores de dentro vêm da figura sem o contorno, e a beirada da forma nova ganha de novo 1 pixel de contorno.
    (Linhas escuras de DENTRO do desenho seguem o voto normal: ao reduzir muito, podem sumir; o relatório avisa.)
    """
    sw, sh = img.size
    src = pixels(img)
    edge = silhouette_edge(img)
    inner = list(src)
    for i in edge:
        x, y = i % sw, i // sw
        nb = [src[Y * sw + X] for X, Y in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1), (x - 1, y - 1), (x + 1, y + 1), (x - 1, y + 1), (x + 1, y - 1))
              if 0 <= X < sw and 0 <= Y < sh and src[Y * sw + X][3] and (Y * sw + X) not in edge]
        if nb:
            inner[i] = Counter(c[:3] for c in nb).most_common(1)[0][0] + (255,)
    stripped = Image.new('RGBA', (sw, sh))
    stripped.putdata(inner)
    sp, bp = pixels(resize_votes(img, w, h)), pixels(resize_votes(stripped, w, h))
    oc = tuple(ocolor[:3]) + (255,)
    out = [CLEAR if not sp[i][3] else (bp[i] if bp[i][3] else oc) for i in range(w * h)]
    res = Image.new('RGBA', (w, h))
    res.putdata(out)
    for i in silhouette_edge(res):
        out[i] = oc
    res.putdata(out)
    return res


def fit_height(frames: list[Image.Image], height: int | None, ocolor: tuple | None = None) -> tuple[list[Image.Image], float]:
    """Recorta cada pose ao conteúdo e põe a pose mais alta com `height` pixels (None = não muda); todas usam a MESMA escala,
    então as direções ficam do mesmo tamanho entre si. Com `ocolor`, o contorno é refeito com 1 pixel (`resize_outlined`)."""
    crops = [crop_content(f) for f in frames]
    tallest = max(c.size[1] for c in crops)
    k = 1.0 if not height else height / tallest
    out = []
    for c in crops:
        W, H = max(1, round(c.size[0] * k)), max(1, round(c.size[1] * k))
        if (W, H) == c.size:
            out.append(c.copy())
        elif ocolor is not None:
            out.append(resize_outlined(c, W, H, ocolor))
        else:
            out.append(resize_votes(c, W, H))
        out[-1] = keep_extent(out[-1], c)
    return out, k


def keep_extent(r: Image.Image, c: Image.Image) -> Image.Image:
    """D11: a redução por voto pode sumir com a ponta fina (galhada, pé) e encolher a pose 1 px, trocando a ordem das alturas entre
    direções. Se a primeira ou a última linha/coluna ficou vazia, ela volta com os pixels mais fortes daquele trecho (redução 'mais
    perto'), para a pose manter o tamanho calculado."""
    W, H = r.size
    bb = r.getchannel('A').getbbox()
    if not bb or bb == (0, 0, W, H):
        return r
    cw, ch = c.size
    ca = c.getchannel('A')

    def strongest(x, y):
        box = (x * cw // W, y * ch // H, max(x * cw // W + 1, (x + 1) * cw // W), max(y * ch // H + 1, (y + 1) * ch // H))
        sb = ca.crop(box).getbbox()
        if not sb:
            return None
        return c.getpixel((box[0] + sb[0], box[1] + sb[1])) if c.getpixel((box[0] + sb[0], box[1] + sb[1]))[3] else \
            next((c.getpixel((i, j)) for j in range(box[1], box[3]) for i in range(box[0], box[2]) if c.getpixel((i, j))[3]), None)
    out = r.copy()
    A = out.getchannel('A')
    rows = [y for y in {0, H - 1} if not A.crop((0, y, W, y + 1)).getbbox()]
    cols = [x for x in {0, W - 1} if not A.crop((x, 0, x + 1, H)).getbbox()]
    for y in rows:
        for x in range(W):
            p = strongest(x, y)
            if p:
                out.putpixel((x, y), p)
    for x in cols:
        for y in range(H):
            p = None if out.getpixel((x, y))[3] else strongest(x, y)
            if p:
                out.putpixel((x, y), p)
    return out


# ---------------------------------------------------------------- 5. linha do pé

def place_on_canvas(frames: list[Image.Image], canvas: tuple[int, int], foot: int) -> tuple[list[Image.Image], tuple[int, int], int, list[str]]:
    """Põe cada pose com a base na linha `foot` e centrada na horizontal, numa tela do mesmo tamanho para todas.
    Se alguma não couber, a tela cresce (e o aviso vai para o relatório)."""
    crops = [crop_content(f) for f in frames]
    W, H = canvas
    warn = []
    need_w = max(c.size[0] for c in crops)
    need_up = max(c.size[1] for c in crops)
    if need_w > W:
        warn.append(f'a tela de {W} de largura não cabe {need_w}: aumentei')
        W = need_w + (need_w - W) % 2
    if need_up > foot + 1:
        extra = need_up - (foot + 1)
        warn.append(f'acima do pé cabem {foot + 1} linhas e a pose tem {need_up}: aumentei a tela {extra} para cima')
        H += extra
        foot += extra
    if foot >= H:
        H = foot + 1
    out = []
    for c in crops:
        cv = Image.new('RGBA', (W, H), CLEAR)
        cw, ch = c.size
        cv.paste(c, ((W - cw) // 2, foot - ch + 1))
        out.append(cv)
    return out, (W, H), foot, warn


# ---------------------------------------------------------------- separar poses

def split_frames(img: Image.Image, gap: int = 2, min_area: int = 4) -> list[Image.Image]:
    """Separa as figuras de uma folha com várias poses soltas (cada grupo de pixels opacos, juntando os que estão a até `gap`)."""
    w, h = img.size
    px = pixels(img)
    seen = bytearray(w * h)
    comps = []
    for s in range(w * h):
        if seen[s] or not px[s][3]:
            continue
        q, comp = deque([s]), [s]
        seen[s] = 1
        while q:
            i = q.popleft()
            x, y = i % w, i // w
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    X, Y = x + dx, y + dy
                    if 0 <= X < w and 0 <= Y < h:
                        j = Y * w + X
                        if not seen[j] and px[j][3]:
                            seen[j] = 1
                            q.append(j)
                            comp.append(j)
        xs, ys = [i % w for i in comp], [i // w for i in comp]
        comps.append([min(xs), min(ys), max(xs), max(ys), comp])
    merged = True
    while merged:
        merged = False
        for a in range(len(comps)):
            for b in range(a + 1, len(comps)):
                A, B = comps[a], comps[b]
                if A[0] - gap <= B[2] and B[0] - gap <= A[2] and A[1] - gap <= B[3] and B[1] - gap <= A[3]:
                    comps[a] = [min(A[0], B[0]), min(A[1], B[1]), max(A[2], B[2]), max(A[3], B[3]), A[4] + B[4]]
                    del comps[b]
                    merged = True
                    break
            if merged:
                break
    comps = [c for c in comps if len(c[4]) >= min_area]
    if not comps:
        return []
    avg_h = sum(c[3] - c[1] + 1 for c in comps) / len(comps)
    comps.sort(key=lambda c: (round(((c[1] + c[3]) / 2) / max(1.0, avg_h)), c[0]))
    out = []
    for x0, y0, x1, y1, comp in comps:
        f = Image.new('RGBA', (x1 - x0 + 1, y1 - y0 + 1), CLEAR)
        for i in comp:
            f.putpixel((i % w - x0, i // w - y0), px[i])
        out.append(f)
    return out


def split_grid(img: Image.Image, fw: int, fh: int) -> list[tuple[Image.Image, tuple[int, int]]]:
    """Corta uma folha de quadros de tamanho fixo (ex.: 8 direções de 32×32), da esquerda para a direita e de cima para baixo.
    Quadro vazio sai. Devolve (quadro, (coluna, linha))."""
    w, h = img.size
    out = []
    for r in range(h // fh):
        for c in range(w // fw):
            f = img.crop((c * fw, r * fh, (c + 1) * fw, (r + 1) * fh))
            if content_box(f):
                out.append((f, (c, r)))
    return out


# ---------------------------------------------------------------- entrada

DIRECTIONS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
DIR_PT = {'south': 'sul', 'south-east': 'sudeste', 'east': 'leste', 'north-east': 'nordeste', 'north': 'norte',
          'north-west': 'noroeste', 'west': 'oeste', 'south-west': 'sudoeste'}


def read_pixellab(folder: Path, state: str | None = None) -> tuple[list[tuple[str, Path]], dict]:
    """
    Pasta exportada do PixelLab: `metadata.json` com states[].frames.rotations {direção: caminho}, ou só a pasta `rotations/`.
    Devolve [(nome da direção, arquivo)] na ordem sul, sudeste, leste... e um resumo (tamanho do quadro, vista, estado).
    """
    meta = folder / 'metadata.json'
    info: dict = {}
    files: list[tuple[str, Path]] = []
    if meta.is_file():
        data = json.loads(meta.read_text(encoding='utf-8'))
        states = data.get('states') or []
        pick = next((s for s in states if not state or s.get('folder') == state or s.get('character', {}).get('name') == state), None)
        if pick:
            ch = pick.get('character', {})
            info = {'estado': pick.get('folder') or ch.get('name'), 'quadro': (ch.get('size', {}).get('width'), ch.get('size', {}).get('height')),
                    'vista': ch.get('view'), 'direcoes': ch.get('directions'), 'fonte': 'metadata.json do PixelLab'}
            rot = (pick.get('frames') or {}).get('rotations') or {}
            for d in sorted(rot, key=lambda d: DIRECTIONS.index(d) if d in DIRECTIONS else 99):
                p = (folder / rot[d]).resolve()
                if folder.resolve() in p.parents and p.is_file():
                    files.append((d, p))
    if not files:
        rots = sorted(p for p in folder.rglob('rotations') if p.is_dir())
        if rots:
            for p in sorted(rots[0].glob('*.png'), key=lambda p: DIRECTIONS.index(p.stem) if p.stem in DIRECTIONS else 99):
                files.append((p.stem, p))
            info.setdefault('fonte', f'pasta {rots[0]}')
        else:
            for p in sorted(folder.glob('*')):
                if p.suffix.lower() in IMAGE_EXT:
                    files.append((p.stem, p))
            info.setdefault('fonte', f'imagens soltas em {folder}')
    return files, info


def gif_frames(im: Image.Image) -> list[Image.Image]:
    """Todos os quadros de um GIF (ou PNG animado), já em RGBA e do tamanho inteiro."""
    out = []
    for i in range(getattr(im, 'n_frames', 1)):
        im.seek(i)
        out.append(im.convert('RGBA').copy())
    im.seek(0)
    return out


def open_image(f) -> tuple[Image.Image | None, str | None]:
    """Abre e LÊ a imagem inteira (pega arquivo cortado ao meio). Devolve (imagem, None) ou (None, mensagem curta)."""
    try:
        with Image.open(f) as im:
            im.load()
            return im.copy(), None
    except (UnidentifiedImageError, OSError, SyntaxError) as e:
        return None, f'{Path(str(f)).name}: não é imagem ou está corrompida ({type(e).__name__})'


def gather_inputs(paths: list[Path], frame: tuple[int, int] | None, state: str | None, pixel: float | None = None) -> tuple[list[tuple[str, Image.Image, str]], list[str], list[str]]:
    """
    Abre as entradas: arquivos (PNG, JPG, GIF de vários quadros), pasta do PixelLab ou folha de quadros (`frame` = (l, a)).
    GIF de 8 quadros: cada quadro é uma DIREÇÃO, na ordem sul, sudeste, leste, nordeste, norte, noroeste, oeste, sudoeste (não é animação).
    Devolve [(nome, imagem, origem)], notas e avisos.
    """
    out, notes, warns = [], [], []
    for p in paths:
        if not p.exists():
            warns.append(f'entrada não existe: {p}')
            continue
        if p.is_dir():
            files, info = read_pixellab(p, state)
            if info:
                notes.append(f'{p}: {info.get("fonte")}' + (f', estado {info["estado"]}, quadro {info["quadro"][0]}×{info["quadro"][1]}, '
                                                              f'vista {info.get("vista")}, {info.get("direcoes")} direções' if 'quadro' in info else ''))
            if not files:
                warns.append(f'{p}: pasta sem imagens')
            for name, f in files:
                im, err = open_image(f)
                if err:
                    warns.append(err)
                    continue
                out.append((DIR_PT.get(name, name), im, str(f)))
            continue
        if zipfile.is_zipfile(p):
            warns.append(f'{p.name}: é zip — zip só entra pelo "importar" (ele copia e extrai); depois passe a pasta extraída')
            continue
        try:
            with Image.open(p) as f0:
                if f0.size[0] * f0.size[1] > MAX_PIXELS:
                    warns.append(f'{p.name}: imagem grande demais ({f0.size[0]}×{f0.size[1]} = {f0.size[0] * f0.size[1] / 1e6:.2f} milhões de pixels; o limite é '
                                 f'{MAX_PIXELS / 1e6:.2f} milhões, 2048×2304). '
                                 'Reduza antes (sem suavizar) ou recorte')
                    continue
                n = getattr(f0, 'n_frames', 1)
                fr = gif_frames(f0) if n > 1 else None
                if n == 1:
                    f0.load()
                    im = f0.copy()
        except (UnidentifiedImageError, OSError, SyntaxError) as e:
            warns.append(f'{p.name}: não é imagem ou está corrompida ({type(e).__name__})')
            continue
        if n == 1 and p.suffix.lower() == '.gif':
            warns.append(f'{p.name}: GIF com 1 quadro só (esperava 8 direções)')
        if n > MAX_FRAMES:
            warns.append(f'{p.name}: {n} quadros (o limite é {MAX_FRAMES}); não usei')
            continue
        if n > 1:
            names = [DIR_PT[d] for d in DIRECTIONS] if n == 8 else [f'q{i + 1}' for i in range(n)]
            notes.append(f'{p}: {n} quadros; ' + ('cada quadro é uma direção (sul, sudeste, leste, nordeste, norte, noroeste, oeste, sudoeste)'
                                                   if n == 8 else 'quadros em ordem'))
            if n != 8:
                warns.append(f'{p}: {n} quadros (esperava 8 direções): os nomes ficaram q1, q2...')
            for f, nm in zip(fr, names):
                out.append((nm, f, f'{p} quadro {names.index(nm) + 1}'))
            continue
        # D1/D2: só é folha de quadros se tiver transparência de verdade, não mais que MAX_FRAMES quadros e sem --pixel.
        # Imagem de IA ampliada (ex.: 1024×1024 em fundo rosa) é divisível por 32 mas é UMA figura.
        cells = (im.size[0] // frame[0]) * (im.size[1] // frame[1]) if frame else 0
        transparent = im.mode in ('RGBA', 'LA', 'PA', 'P') and im.convert('RGBA').getchannel('A').getextrema()[0] < 128
        if frame and not pixel and transparent and 1 < cells <= MAX_FRAMES and \
                (im.size[0] > frame[0] or im.size[1] > frame[1]) and im.size[0] % frame[0] == 0 and im.size[1] % frame[1] == 0:
            parts = split_grid(im, *frame)
            notes.append(f'{p}: folha de {im.size[0]}×{im.size[1]} cortada em {len(parts)} quadros de {frame[0]}×{frame[1]}')
            names = [DIR_PT[d] for d in DIRECTIONS] if len(parts) == 8 else [f'q{i + 1}' for i in range(len(parts))]
            for (f, _), nm in zip(parts, names):
                out.append((nm, f, str(p)))
        else:
            out.append((p.stem, im, str(p)))
    return out, notes, warns


# ---------------------------------------------------------------- 6. folha

def _font(size: int):
    for name in ('DejaVuSans.ttf', 'DejaVuSans-Bold.ttf'):
        p = Path('/usr/share/fonts/truetype/dejavu') / name
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def zoom(img: Image.Image, k: int, grid: bool = False, back=(92, 92, 96)) -> Image.Image:
    """Ampliado k× sem suavizar, sobre cinza neutro; grade fina opcional a cada pixel de arte."""
    w, h = img.size
    base = Image.new('RGBA', (w * k, h * k), back + (255,))
    base.alpha_composite(img.convert('RGBA').resize((w * k, h * k), Image.Resampling.NEAREST))
    if grid and k >= 4:
        g = ImageDraw.Draw(base)
        line = (back[0] - 22, back[1] - 22, back[2] - 22, 255)
        for x in range(0, w * k + 1, k):
            g.line([(x, 0), (x, h * k)], fill=line)
        for y in range(0, h * k + 1, k):
            g.line([(0, y), (w * k, y)], fill=line)
    return base


def on_ground(ground: Image.Image, sprites: list[Image.Image], size: tuple[int, int], foot_y: int | None = None, seed: int = 0,
              refs: dict | None = None, sub: int = 1, half: list[bool] | None = None) -> Image.Image:
    """Recorte do chão real com os sprites colados lado a lado pela linha do pé (1 pixel de arte = 1 pixel).
    `refs`: {'altura': n, 'largura': n} desenha BARRAS de referência (altura do pinheiro e largura da cabana de hoje), não desenhos.
    `sub` > 1 (opção 7): cada pixel do chão vira sub×sub pixels da imagem; os sprites com half[i] entram sem ampliar (pixel do ser =
    1/sub do pixel do chão), os outros são ampliados sub× (pixel do ser = pixel do chão). `size`, `foot_y` e as barras ficam em pixels
    do chão, para a câmera ser a mesma em todas as escalas."""
    W, H = size
    g = ground.convert('RGBA')
    gw, gh = g.size
    if gw < W or gh < H:  # chão pequeno: repete em ladrilho
        tiled = Image.new('RGBA', (max(W, gw), max(H, gh)))
        for y in range(0, tiled.size[1], gh):
            for x in range(0, tiled.size[0], gw):
                tiled.paste(g, (x, y))
        g, gw, gh = tiled, tiled.size[0], tiled.size[1]
    ox, oy = (seed * 37) % max(1, gw - W), (seed * 53) % max(1, gh - H)
    patch = g.crop((ox, oy, ox + W, oy + H))
    if sub > 1:
        patch = patch.resize((W * sub, H * sub), Image.Resampling.NEAREST)
    fy = (foot_y if foot_y is not None else int(H * 0.72)) * sub + sub - 1
    half = half or [False] * len(sprites)
    crops = [crop_content(s) for s in sprites]
    crops = [c if hf or sub == 1 else c.resize((c.size[0] * sub, c.size[1] * sub), Image.Resampling.NEAREST) for c, hf in zip(crops, half)]
    total = sum(c.size[0] for c in crops) + 4 * sub * (len(crops) - 1)
    x = 6 * sub if refs else (W * sub - total) // 2
    for c in crops:
        patch.alpha_composite(c, (x, fy - c.size[1] + 1))
        x += c.size[0] + 4 * sub
    if refs:
        d = ImageDraw.Draw(patch)
        x += 4 * sub
        if refs.get('altura'):
            d.rectangle([x, fy - refs['altura'] * sub + 1, x + sub - 1, fy], fill=(255, 220, 40, 255))
            x += 5 * sub
        if refs.get('largura'):
            d.rectangle([x, fy - sub + 1, x + refs['largura'] * sub - 1, fy], fill=(80, 220, 255, 255))
    return patch


def swatches(colors: list[tuple]) -> Image.Image:
    """Amostras das cores usadas, com o código de cada uma."""
    f = _font(12)
    n = max(1, len(colors))
    cols = 4
    im = Image.new('RGBA', (cols * 92, math.ceil(n / cols) * 22), (30, 32, 36, 255))
    d = ImageDraw.Draw(im)
    for i, c in enumerate(colors):
        x, y = (i % cols) * 92, (i // cols) * 22
        d.rectangle([x, y + 2, x + 18, y + 18], fill=tuple(c[:3]) + (255,))
        d.text((x + 22, y + 4), '#%02x%02x%02x' % tuple(c[:3]), fill=(220, 220, 220), font=f)
    return im


def make_sheet(name: str, tipo: str, variants: dict, ground: Image.Image, before: list[tuple[str, Image.Image, Image.Image]],
               warnings: list[str], notes: list[str], grid: bool = True, screen: tuple[int, ...] = (4, 8),
               refs: dict | None = None, max_w: int = 2400, extra_side: list[tuple[str, Image.Image]] | None = None) -> Image.Image:
    """
    Folha de aprovação.
    - No alto: os AVISOS (o que não coube bem na grade, na paleta, na tela...) e as notas.
    - "antes | depois" de cada pose: a figura recebida (sem fundo, no tamanho dela) e o resultado no primeiro tamanho.
    - Para cada tamanho (`variants`, na ordem do tamanhos.json): todas as poses ampliadas com grade; todas sobre o chão real em 1× e
      na escala de tela do jogo; as cores usadas.
    - No fim: os tamanhos lado a lado sobre o mesmo chão, com as barras de referência (`refs`), em 1× e nas escalas de tela.
      `extra_side`: outros seres já processados para pôr ao lado (ex.: a mulher ao lado do homem), [(rótulo, sprite)].
    """
    f_title, f_txt, f_small = _font(26), _font(17), _font(13)
    pad = 16
    blocks: list[tuple[str, list[Image.Image], list[str]]] = []
    if before:
        imgs, caps = [], []
        for nm, b, a in before:
            bz = b.convert('RGBA')
            shrunk = bz.size[1] > 192
            if shrunk:
                bz = bz.resize((max(1, round(bz.size[0] * 192 / bz.size[1])), 192), Image.Resampling.NEAREST)
            kb = max(1, min(8, 192 // max(1, bz.size[1])))
            imgs.append(zoom(bz, kb))
            caps.append(f'{nm}: antes' + (' (reduzido só para ver)' if shrunk else f' ({kb}×)'))
            ka = max(1, min(8, 192 // max(1, a.size[1])))
            imgs.append(zoom(a, ka, grid))
            caps.append(f'depois ({ka}×)')
        blocks.append(('antes | depois (o que a ferramenta mudou; confira)', imgs, caps))
    for key, v in variants.items():
        frames = v['frames']
        tw, th = v['tela']
        k = max(2, min(8, 256 // max(1, th)))
        zs = [zoom(f, k, grid) for f in frames]
        cw = max(crop_content(f).size[0] for f in frames)
        ch = max(crop_content(f).size[1] for f in frames)
        gw = max(64, sum(crop_content(f).size[0] for f in frames) + 4 * len(frames) + 16)
        gh = max(32, ch + 12)
        g1 = on_ground(ground, frames, (gw, gh), foot_y=gh - 6, seed=3)
        imgs = zs + [g1]
        caps = [f'{v["nomes"][i]} {k}×' for i in range(len(zs))] + ['no chão, 1×']
        one = on_ground(ground, frames[:1], (max(40, cw + 16), gh), foot_y=gh - 6, seed=4)
        for s in screen:
            if gw * s <= max_w:
                imgs.append(g1.resize((gw * s, gh * s), Image.Resampling.NEAREST))
                caps.append(f'no chão, {s}× (tela)')
            else:
                imgs.append(one.resize((one.size[0] * s, one.size[1] * s), Image.Resampling.NEAREST))
                caps.append(f'{v["nomes"][0]} no chão, {s}× (tela)')
        imgs.append(swatches(v['cores']))
        caps.append(f'{len(v["cores"])} cores')
        blocks.append((f'{key}: {cw}×{ch} pixels de arte (escala ×{v["escala"]:.3f}), tela {tw}×{th}, pé na linha {v["pe"]}', imgs, caps))
    side = [v['frames'][0] for v in variants.values()]
    labels = list(variants)
    for lab, spr in extra_side or []:
        side.append(spr)
        labels.append(lab)
    if side:
        hmax = max([crop_content(s).size[1] for s in side] + [(refs or {}).get('altura') or 0])
        gw = sum(crop_content(s).size[0] for s in side) + 4 * len(side) + 16 + (((refs or {}).get('largura') or 0) + 14 if refs else 0)
        gh = max(40, hmax + 14)
        g = on_ground(ground, side, (gw, gh), foot_y=gh - 6, seed=5, refs=refs)
        imgs = [g] + [g.resize((gw * s, gh * s), Image.Resampling.NEAREST) for s in screen if gw * s <= max_w]
        ref_txt = ''
        if refs:
            ref_txt = (f'; barra amarela = altura do pinheiro de hoje ({refs.get("altura")} px), '
                       f'barra azul = largura da cabana de hoje ({refs.get("largura")} px)')
        blocks.append(('lado a lado, da esquerda para a direita: ' + ', '.join(labels) + ref_txt, imgs,
                       ['1×'] + [f'{s}× (tela)' for s in screen if gw * s <= max_w]))
    head = pad + 40 + 22 * (len(warnings) + len(notes)) + (26 if warnings else 0)
    rows, W, y = [], 0, head
    measure = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    for label, imgs, caps in blocks:
        places, x, rh, ry = [], pad, 0, y + 26
        for im, cap in zip(imgs, caps):
            cw = max(im.size[0], int(measure.textlength(cap, font=f_small)) + 4)
            if x > pad and x + cw > max_w:
                ry += rh + 22 + pad
                x, rh = pad, 0
            places.append((x, ry))
            x += cw + pad
            rh = max(rh, im.size[1])
            W = max(W, x)
        rows.append((label, imgs, caps, places, y))
        y = ry + rh + 22 + pad
    if max(W, 1000) * (y + pad) > 60_000_000:
        raise SystemExit(f'folha grande demais ({max(W, 1000)}×{y + pad}); são poses demais — separe em partes')
    sheet = Image.new('RGBA', (max(W, 1000), y + pad), (30, 32, 36, 255))
    d = ImageDraw.Draw(sheet)
    d.text((pad, pad), f'{name} — tipo {tipo} — PARA APROVAÇÃO (nada entra no jogo sem o usuário aprovar)', fill=(240, 240, 240), font=f_title)
    yy = pad + 40
    if warnings:
        d.text((pad, yy), f'AVISOS ({len(warnings)}):', fill=(255, 110, 90), font=f_txt)
        yy += 26
        for wn in warnings:
            d.text((pad, yy), '• ' + wn, fill=(255, 150, 120), font=f_txt)
            yy += 22
    for n in notes:
        d.text((pad, yy), n, fill=(230, 200, 130), font=f_txt)
        yy += 22
    for label, imgs, caps, places, ry in rows:
        d.text((pad, ry), label, fill=(235, 235, 235), font=f_txt)
        for im, cap, (px_, py_) in zip(imgs, caps, places):
            sheet.alpha_composite(im, (px_, py_))
            d.text((px_, py_ + im.size[1] + 4), cap, fill=(190, 190, 190), font=f_small)
    return sheet.convert('RGB')


def game_ground(biome: str, cache_dir: Path) -> Path:
    """Gera a amostra do chão real do jogo com scripts/sprites/chao.ts (precisa do Node e do node_modules do repositório)."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    out = cache_dir / f'chao-{biome}.png'
    if out.exists():
        return out
    with tempfile.TemporaryDirectory() as td:
        mjs = Path(td) / 'chao.mjs'
        subprocess.run(['npx', 'rolldown', str(HERE / 'chao.ts'), '--file', str(mjs), '--format', 'esm', '--platform', 'node'],
                       cwd=ROOT, check=True, capture_output=True)
        subprocess.run(['node', str(mjs), str(out), biome], cwd=ROOT, check=True, capture_output=True)
    return out


# ---------------------------------------------------------------- 7. tudo junto

def load_sizes(path: Path = SIZES_FILE) -> dict:
    """tamanhos.json inteiro: 'escalas' (fator único para todos os seres), 'referencias' e 'tipos' (verificação por ser)."""
    return json.loads(path.read_text(encoding='utf-8'))


def scale_keys(cfg: dict) -> list[tuple[str, float, bool]]:
    """As escalas da folha, na ordem do arquivo: [(nome, fator, meio_pixel)]. O MESMO fator vale para todos os seres.
    meio_pixel (opção 7): o ser fica com o fator, mas cada pixel dele tem METADE do lado do pixel do chão (2 para 1, na mesma grade)."""
    out = []
    for k, v in cfg.get('escalas', {}).items():
        if k.startswith('_'):
            continue
        if isinstance(v, dict):
            out.append((k, float(v.get('fator', 1.0)), bool(v.get('meio_pixel'))))
        else:
            out.append((k, float(v), False))
    return out


def foot_levels(img: Image.Image, band: float = 0.3) -> list[tuple[int, int, int]]:
    """Pés/patas: nas colunas do terço de baixo da figura, os trechos contíguos com figura e a linha mais baixa de cada um.
    Devolve [(x0, x1, linha mais baixa)]. Serve só para AVISAR de pé desnivelado (a ferramenta não mexe no desenho)."""
    c = crop_content(img)
    w, h = c.size
    px = pixels(c)
    top = int(h * (1 - band))
    low = []
    for x in range(w):
        ys = [y for y in range(top, h) if px[y * w + x][3]]
        low.append(max(ys) if ys else None)
    runs, x = [], 0
    while x < w:
        if low[x] is None:
            x += 1
            continue
        x0 = x
        while x < w and low[x] is not None:
            x += 1
        runs.append((x0, x - 1, max(low[x0:x])))
    return runs


def process(inputs: list[Path], tipo: str, out_dir: Path, name: str | None = None, pixel: float | None = None,
            palette: Path | None = DEFAULT_PALETTE, ground: Path | None = None, split: bool = False, holes: bool = False,
            tol: float = 48, grid: bool = True, sizes: dict | None = None, frame: tuple[int, int] | None = None,
            state: str | None = None, native: bool | None = None, beside: list[Path] | None = None,
            fit: bool = False, result: dict | None = None, limit: float = tons.LIMIT) -> tuple[list[str], list[str]]:
    """
    Roda as 6 etapas. Todas as entradas são poses/direções do MESMO ser: mesma escala, mesma tela, mesma linha do pé.
    Tamanho: NÃO há alvo por tipo. As escalas de tamanhos.json são um fator ÚNICO para todos os seres (o usuário escolhe um);
    a altura esperada do tipo só serve para AVISAR. Só a imagem sem grade (resolução qualquer) — ou `fit=True` — é levada à
    altura esperada antes das escalas, e isso vai para o relatório.
    `beside`: PNGs de outros seres para pôr ao lado na comparação. `result`: se dado, recebe as variantes (para a folha do conjunto).
    Grava os PNGs, a folha e o relatório em `out_dir`. Devolve (linhas do relatório, avisos).
    """
    cfg = sizes or load_sizes()
    tipos = cfg['tipos']
    if tipo not in tipos:
        raise SystemExit(f'tipo "{tipo}" não está em {SIZES_FILE.name}: {", ".join(k for k in tipos if not k.startswith("_"))}')
    spec = tipos[tipo]
    name = name or tipo
    frame = frame or (tuple(spec['quadro']) if spec.get('quadro') else None)
    out_dir.mkdir(parents=True, exist_ok=True)
    rep = [f'Relatório de receber.py — {name} (tipo {tipo})', '']
    pal = read_palette_or_exit(palette) if palette else None
    items, notes, warns = gather_inputs(inputs, frame, state, pixel)
    rep += ['  ' + n for n in notes]
    if not items:
        warns.append('nenhuma imagem nas entradas (não inventei substituto)')
    stage2: list[tuple[str, Image.Image, Image.Image]] = []  # (nome, sem fundo, na grade)
    nogrid: list[bool] = []
    for nm, src, origin in items:
        rep.append(f'== {nm} ({origin})')
        rep.append(f'  entrada: {src.size[0]}×{src.size[1]}, modo {src.mode}')
        is_native = native if native is not None else (max(src.size) <= 64 or bool(frame and src.size == tuple(frame)))
        # Pixel art já 1:1 não tem franja de antisserrilhado: o pixel da beirada é desenho, não mistura com o fundo.
        a, i1 = remove_background(src, tol=tol, holes=holes, defringe=not is_native)
        franja = f'; franja: {i1["franja_tirada"]} px tirados, {i1["franja_corrigida"]} px voltaram à cor de dentro' if 'franja_tirada' in i1 else ''
        rep.append(f'  1. fundo: {i1["modo"]}; {i1["fundo_px"]} px de fundo, {i1["sobrou_px"]} px de figura'
                   + (f', {i1["buracos_px"]} px de buracos' if 'buracos_px' in i1 else '') + franja)
        if i1['sobrou_px'] == 0:
            warns.append(f'{nm}: a figura sumiu inteira ao tirar o fundo (o fundo tem a cor dela? tente --tol menor)')
            continue
        bb = content_box(a)
        if i1.get('toca_borda') or (bb and (bb[0] == 0 or bb[1] == 0 or bb[2] == a.size[0] or bb[3] == a.size[1])):
            warns.append(f'{nm}: a figura encosta na borda da imagem — pode ter vindo cortada ou perdido o contorno; confira')
        fc = i1.get('fundo_cores') or []
        if fc and lightness(fc[0]) < 22 and outline_color(a) is None:
            warns.append(f'{nm}: a cor tomada como fundo (#%02x%02x%02x) é escura como contorno: o contorno pode ter virado fundo' % fc[0])
        if pixel:
            b, i2 = snap_to_grid(a, pixel)
        elif is_native:
            b, i2 = a, {'px': 1.0, 'py': 1.0, 'celulas': a.size, 'nativa': True}
        else:
            b, i2 = snap_to_grid(a)
        if i2.get('nativa'):
            rep.append(f'  2. grade: imagem pequena ({src.size[0]}×{src.size[1]}), tratada como pixel art já 1:1 (force --pixel se não for)')
        elif i2['px'] > 1:
            rep.append(f'  2. grade: pixel de arte = {i2["px"]:.2f} × {i2["py"]:.2f} px da imagem'
                       + (' (forçado)' if i2.get('forçado') else
                          f' (nota {i2["nota_x"]:.2f}/{i2["nota_y"]:.2f}, erro {i2["erro_x"]:.3f}/{i2["erro_y"]:.3f}, tentativa {i2.get("tentativa")})')
                       + f', fase {i2["fx"]:.1f} / {i2["fy"]:.1f} → {i2["celulas"][0]}×{i2["celulas"][1]} pixels de arte')
            if i2.get('quadrado'):
                warns.append(f'{nm}: os dois eixos deram pixel diferente ({i2["eixos_brutos"][0]:.2f}×{i2["eixos_brutos"][1]:.2f}); usei o '
                             f'quadrado {i2["px"]:.2f}, que explica os dois — confira o antes | depois (ou force --pixel)')
            if abs(i2['px'] - i2['py']) / max(i2['px'], i2['py']) > 0.03:
                warns.append(f'{nm}: pixel não quadrado ({i2["px"]:.2f}×{i2["py"]:.2f}): a IA esticou a imagem? force com --pixel')
            if i2.get('borrao_bruto', 0) >= 0.6 * min(i2['px'], i2['py']) and not i2.get('forçado'):
                warns.append(f'{nm}: o borrão das bordas (~{i2["borrao_bruto"]:.0f} px) é quase do tamanho do pixel achado ({i2["px"]:.2f}): '
                             'a grade pode ser um múltiplo da certa; confira o antes | depois ou force --pixel')
            if i2.get('juntado'):
                rep.append(f'     a grade achada primeiro era 1/{i2["juntado"]} da certa (cada pixel de arte vinha em blocos de {i2["juntado"]}×{i2["juntado"]}); juntei')
                warns.append(f'{nm}: a grade só fechou depois de juntar blocos de {i2["juntado"]}×{i2["juntado"]} (pixel de arte {i2["px"]:.2f}): confira')
            if not i2.get('forçado'):
                if max(i2.get('erro_x', 0), i2.get('erro_y', 0)) > 0.02:
                    warns.append(f'{nm}: a grade não encaixa bem (erro {max(i2["erro_x"], i2["erro_y"]):.3f}); confira o antes | depois ou force --pixel')
                if i2.get('tentativa', 'direta') != 'direta':
                    warns.append(f'{nm}: imagem borrada; a grade só apareceu com {i2["tentativa"]}: confira')
        else:
            rep.append(f'  2. grade: não achei grade (nota {i2["nota_x"]:.2f}/{i2["nota_y"]:.2f}); a imagem segue como está')
            if max(src.size) > 128:
                warns.append(f'{nm}: imagem grande ({src.size[0]}×{src.size[1]}) sem grade de pixel: ou não é pixel art, ou está borrada demais '
                             '— a redução vai ser por voto de cor; se for pixel art ampliado, force --pixel N')
            if i2.get('parcial'):
                warns.append(f'{nm}: só um eixo parece ter grade (pixel de {i2["parcial"]:.2f}); não apliquei. Se for pixel art ampliado, '
                             f'force --pixel {i2["parcial"]:.2f}')
            area = b.size[0] * b.size[1]
            b, specks = remove_specks(b, int(0.0002 * area) if area > 128 * 128 else 0)
            if specks:
                rep.append(f'     sujeira tirada: {specks} ilha(s) soltas')
        # A franja que importa é a do resultado (na grade de pixel de arte), não a da imagem grande.
        left = fringe_left(b, i1.get('fundo_cores'))
        if left:
            warns.append(f'{nm}: {left} pixel(s) da beirada ainda parecem fundo/rosa: confira o antes | depois')
        stage2.append((nm, a, b))
        nogrid.append(not i2.get('nativa') and i2['px'] <= 1 and not pixel)
    if not stage2:
        rep += ['Nada para montar.', '', f'AVISOS ({len(warns)}):'] + ['  - ' + w for w in warns]
        (out_dir / 'relatorio.txt').write_text('\n'.join(rep) + '\n', encoding='utf-8')
        return rep, warns
    # Cores (regra do usuário, 2026-12-31): o filtro SÓ junta tons quase iguais (ΔE 2000 ≤ limite), num passo só, em todas as poses
    # de uma vez: vai para a cor da paleta mais perto se houver uma a até o limite; senão junta com outra cor nova quase igual; senão
    # fica como está. Nenhum pixel muda mais que o limite. A paleta provisória, que forçava a cor mais perto, foi reprovada.
    merged_imgs, i3 = tons.merge_images([b for _, _, b in stage2], pal, limit)
    rep.append('')
    rep.append(f'  3. cores ({Path(palette).name + f", {len(pal)} cores" if pal else "sem paleta"}; só junta ΔE00 ≤ {limit:g}): '
               f'{i3["cores_entrada"]} cores → {i3["cores_saida"]}; {i3["juntadas"]} juntadas, {i3["px_mudados"]} de {i3["px"]} px mudados, '
               f'ΔE00 máximo {i3["dE_max"]}')
    if i3['trocas']:
        rep.append('     maiores trocas (antes → depois): ' + '; '.join(f'#%02x%02x%02x → #%02x%02x%02x ({n} px, ΔE00 %.2f)'
                                                                  % (c + k + (tons.de2000(c, k),)) for n, c, k in i3['trocas'][:8]))
    if i3['novas']:
        rep.append(f'     cores NOVAS (fora da paleta; ficam como estão e entram nela quando a base for aprovada): {len(i3["novas"])}: '
                   + ', '.join('#%02x%02x%02x' % c for c in i3['novas'][:16]) + (' ...' if len(i3['novas']) > 16 else ''))
        warns.append(f'{len(i3["novas"])} cores fora da paleta aprovada (ficam como estão, nada trocado): ' + ', '.join('#%02x%02x%02x' % c for c in i3['novas'][:6])
                     + (' ...' if len(i3['novas']) > 6 else '') + ' — se o usuário aprovar esta imagem, rode cores.py paleta para a paleta crescer')
    frames, names, befores, heights, ocols = [], [], [], [], []
    for (nm, a, _), c in zip(stage2, merged_imgs):
        oc2 = outline_color(c)   # D4: o contorno refeito usa a cor DEPOIS da paleta, a mesma do original
        if oc2:
            ocols.append(oc2)
        parts = split_frames(c) if split else [c]
        if split:
            rep.append(f'     {nm}: separei {len(parts)} pose(s)')
        for j, part in enumerate(parts):
            pn = nm if len(parts) == 1 else f'{nm}-{j + 1}'
            frames.append(part)
            names.append(pn)
            befores.append((pn, crop_content(part if split else a)))
            heights.append(crop_content(part).size[1])
    if len(frames) > 1 and max(heights) != min(heights):
        warns.append('alturas diferentes entre as poses/direções: ' + ', '.join(f'{n} {h}' for n, h in zip(names, heights))
                     + ' — todas usam a mesma escala e o mesmo pé; a diferença fica (não corrijo)')
    for n, f in zip(names, frames):
        runs = [r for r in foot_levels(f) if r[1] - r[0] >= 0]
        if len(runs) >= 2 and max(r[2] for r in runs) - min(r[2] for r in runs) >= 2:
            warns.append(f'{n}: pé desnivelado — as partes de baixo terminam em alturas diferentes (diferença de '
                         f'{max(r[2] for r in runs) - min(r[2] for r in runs)} px); o pé da tela é o ponto mais baixo. Não corrijo: é limpeza do artista')
    ocolor = Counter(ocols).most_common(1)[0][0] if ocols and len(ocols) * 2 >= len(frames) else None
    expected = spec.get('altura_esperada')
    tallest = max(heights)
    if expected and (fit or any(nogrid)):
        frames, k0 = fit_height(frames, expected, ocolor)
        rep.append(f'  4a. sem grade de pixel: levei à altura esperada do tipo ({expected} px), escala {k0:.3f}')
        warns.append(f'a imagem não tinha grade de pixel: reduzi para a altura esperada do tipo ({expected} px) antes das escalas — confira')
        tallest = expected
    elif expected and abs(tallest - expected) / expected > 0.1:
        warns.append(f'altura {tallest} px foge da esperada para o tipo ({expected} px): a proporção com os outros seres pode estar errada. '
                     'Não corrijo sozinho (a escala é a mesma para todos)')
    # Tela e pé da escala original: o quadro nativo (ex.: 32×32, 48×48) ou a figura com 1 px de folga.
    boxes0 = [content_box(f) for f in frames]
    if frame and all(f.size == tuple(frame) for f in frames) and not any(nogrid):
        tela0, pe0 = tuple(frame), max(b[3] for b in boxes0) - 1
    else:
        cw0 = max(b[2] - b[0] for b in boxes0)
        tela0, pe0 = (cw0 + 2, tallest + 2), tallest
    variants = {}
    rep.append('')
    for key, k, half in scale_keys(cfg):
        fitted, kf = fit_height(frames, None if k == 1 else max(1, round(tallest * k)), ocolor)
        tela = (max(1, math.ceil(tela0[0] * k)), max(1, math.ceil(tela0[1] * k)))
        foot = min(tela[1] - 1, round(pe0 * k))
        placed, tela, foot, warn = place_on_canvas(fitted, tela, foot)
        for wn in warn:
            warns.append(f'escala {key}: {wn}')
        if kf < 0.6 and ocolor:
            warns.append(f'escala {key}: redução forte (×{kf:.2f}); o contorno da silhueta foi refeito com 1 px, detalhes de dentro podem sumir')
        cores = sorted({p[:3] for f in placed for p in pixels(f) if p[3]})
        boxes = [crop_content(f).size for f in placed]
        rep.append(f'  4. escala {key} (×{k:g}' + (', pixel do ser = meio pixel do chão' if half else '') + ', igual para todos os seres): ' + ', '.join(f'{n} {w}×{h}' for n, (w, h) in zip(names, boxes)))
        rep.append(f'  5. pé {key}: tela {tela[0]}×{tela[1]}, base de todas na linha {foot} (o ponto mais baixo de cada pose), centradas'
                   + ('' if not warn else '; ' + '; '.join(warn)))
        for n, f in zip(names, placed):
            f.save(out_dir / f'{name}-{key}-{n}.png')
        hs = [crop_content(f).size[1] for f in placed]
        order0 = sorted(range(len(heights)), key=lambda i: heights[i])
        if any(heights[order0[i]] < heights[order0[i + 1]] and hs[order0[i]] > hs[order0[i + 1]] for i in range(len(order0) - 1)):
            warns.append(f'escala {key}: o arredondamento trocou a ordem das alturas entre direções (' + ', '.join(f'{n} {h}' for n, h in zip(names, hs)) + ')')
        variants[key] = {'frames': placed, 'nomes': names, 'tela': tela, 'pe': foot, 'altura': max(1, round(tallest * k)), 'cores': cores,
                         'escala': kf, 'meio': half}
    if result is not None:
        result.update({'variants': variants, 'warns': warns, 'bioma': spec.get('bioma', 'Grassland')})
    first = next(iter(variants.values()))
    before_after = [(n, b, crop_content(a)) for (n, b), a in zip(befores, first['frames'])]
    biome = spec.get('bioma', 'Grassland')
    if ground is None:
        try:
            ground = game_ground(biome, out_dir / '_chao')
            gsrc = f'chão real do jogo ({biome}), feito por scripts/sprites/chao.ts com o paintChunk do jogo'
        except (OSError, subprocess.CalledProcessError) as e:
            raise SystemExit(f'não consegui gerar o chão do jogo ({e}); passe um com --chao arquivo.png (ver LEIAME.md)')
    else:
        gsrc = f'chão dado em --chao ({Path(ground).name})'
    pal_txt = f'Paleta: {Path(palette).name if palette else "nenhuma"}' + (' (PROVISÓRIA)' if palette and 'provisoria' in Path(palette).name else '')
    refs = cfg.get('referencias')
    extra = []
    for p in beside or []:
        im = Image.open(p)
        im.load()
        extra.append((p.stem, im.convert('RGBA')))
    sheet = make_sheet(name, tipo, variants, Image.open(ground), before_after, warns, [pal_txt + ' — ' + gsrc], grid=grid,
                       refs={'altura': refs.get('pinheiro_altura'), 'largura': refs.get('cabana_largura')} if refs else None,
                       extra_side=extra)
    sheet.save(out_dir / 'folha.png')
    rep.append(f'  6. folha: {out_dir / "folha.png"} ({sheet.size[0]}×{sheet.size[1]}); {gsrc}')
    rep += (['', f'AVISOS ({len(warns)}):'] + ['  - ' + w for w in warns]) if warns else ['', 'Sem avisos.']
    (out_dir / 'relatorio.txt').write_text('\n'.join(rep) + '\n', encoding='utf-8')
    return rep, warns


def make_group_sheet(beings: list[tuple[str, dict]], ground: Image.Image, refs: dict | None, notes: list[str],
                     screen: tuple[int, ...] = (4, 8), max_w: int = 2600) -> Image.Image:
    """
    Folha do conjunto (passo 7a): para cada escala, todos os seres lado a lado — o primeiro quadro (sul) de cada um ampliado,
    e todos juntos sobre o chão real em 1× e nas escalas de tela, com as barras de referência do mundo de hoje.
    `beings`: [(nome, resultado de process(..., result=...))].
    """
    f_title, f_txt, f_small = _font(26), _font(17), _font(13)
    pad = 16
    keys = list(beings[0][1]['variants']) if beings else []
    # opção 7: se alguma escala tem meio pixel, TODAS as escalas desenham o chão com 2 px por pixel do chão (mesma câmera).
    sub = 2 if any(r['variants'][k].get('meio') for _, r in beings for k in keys) else 1
    rf = {'altura': refs.get('pinheiro_altura'), 'largura': refs.get('cabana_largura')} if refs else None
    blocks, side = [], []
    for key in keys:
        imgs, caps = [], []
        sprites = []
        for nm, r in beings:
            v = r['variants'][key]
            f = v['frames'][0]
            k = max(2, min(8, 256 // max(1, f.size[1])))
            imgs.append(zoom(f, k, True))
            caps.append(f'{nm} ({v["nomes"][0]}) {k}×')
            sprites.append(f)
        hf = [bool(r['variants'][key].get('meio')) for _, r in beings]
        dv = [2 if h else 1 for h in hf]   # pixels do ser por pixel do chão
        hmax = max([math.ceil(crop_content(x).size[1] / d_) for x, d_ in zip(sprites, dv)] + [(refs or {}).get('pinheiro_altura') or 0])
        gw = sum(math.ceil(crop_content(x).size[0] / d_) for x, d_ in zip(sprites, dv)) + 4 * len(sprites) + 20 + \
            (((refs or {}).get('cabana_largura') or 0) + 14 if refs else 0)
        gh = max(40, hmax + 14)
        g = on_ground(ground, sprites, (gw, gh), foot_y=gh - 6, seed=7, refs=rf, sub=sub, half=hf)
        imgs.append(g)
        caps.append('no chão, 1×' if sub == 1 else 'no chão (1 px do chão = 2 px aqui)')
        side.append((key, g, hf))
        for sc in screen:
            if sc % sub == 0 and g.size[0] * sc // sub <= max_w:
                imgs.append(g.resize((g.size[0] * sc // sub, g.size[1] * sc // sub), Image.Resampling.NEAREST))
                caps.append(f'no chão, chão {sc}× (tela)')
        sizes = ', '.join(f'{nm} {crop_content(r["variants"][key]["frames"][0]).size[0]}×{crop_content(r["variants"][key]["frames"][0]).size[1]}'
                          for nm, r in beings)
        alt = ', '.join(f'{nm} ocupa {math.ceil(crop_content(r["variants"][key]["frames"][0]).size[1] / d_)} px de chão'
                        for (nm, r), d_ in zip(beings, dv))
        blocks.append((f'escala {key} (×{beings[0][1]["variants"][key]["escala"]:.2f} para todos'
                       + (', pixel do ser = meio pixel do chão' if any(hf) else '') + f'): {sizes} — {alt}', imgs, caps))
    if len(side) > 1:
        # lado a lado, a MESMA distância de câmera (o pixel do chão tem o mesmo tamanho nas colunas), em 1× e ampliado
        Hc = max(g.size[1] for _, g, _ in side)
        cmps = []
        for sc in (1, 2, 4):
            Wc = sum(g.size[0] for _, g, _ in side) * sc + 12 * (len(side) - 1)
            if sc > 1 and Wc > max_w:
                continue
            cmp_ = Image.new('RGBA', (Wc, Hc * sc), (30, 32, 36, 255))
            x = 0
            for _, g, _ in side:
                gg = g.resize((g.size[0] * sc, g.size[1] * sc), Image.Resampling.NEAREST) if sc > 1 else g
                cmp_.alpha_composite(gg, (x, Hc * sc - gg.size[1]))
                x += gg.size[0] + 12
            cap = ' | '.join(k for k, _, _ in side) + (f' — ampliado {sc}×' if sc > 1 else ' — mesma câmera')
            cmps.append((f'LADO A LADO, mesma câmera ({cap})', [cmp_], [cap]))
        blocks = cmps + blocks
    if refs:
        notes = notes + [f'barra amarela = altura do pinheiro de hoje ({refs.get("pinheiro_altura")} px); barra azul = largura da cabana de hoje '
                         f'({refs.get("cabana_largura")} px). As barras não mudam com a escala: mostram o mundo de hoje.']
    head = pad + 40 + 22 * len(notes)
    measure = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    rows, W, y = [], 0, head
    for label, imgs, caps in blocks:
        places, x, rh, ry = [], pad, 0, y + 26
        for im, cap in zip(imgs, caps):
            cw = max(im.size[0], int(measure.textlength(cap, font=f_small)) + 4)
            if x > pad and x + cw > max_w:
                ry += rh + 22 + pad
                x, rh = pad, 0
            places.append((x, ry))
            x += cw + pad
            rh = max(rh, im.size[1])
            W = max(W, x)
        rows.append((label, imgs, caps, places, y))
        y = ry + rh + 22 + pad
    if max(W, 1000) * (y + pad) > 60_000_000:
        raise SystemExit(f'folha grande demais ({max(W, 1000)}×{y + pad}); são poses demais — separe em partes')
    sheet = Image.new('RGBA', (max(W, 1000), y + pad), (30, 32, 36, 255))
    d = ImageDraw.Draw(sheet)
    d.text((pad, pad), 'Conjunto — ' + ', '.join(nm for nm, _ in beings) + ' — PARA APROVAÇÃO (nada entra no jogo sem o usuário aprovar)',
           fill=(240, 240, 240), font=f_title)
    for i, n in enumerate(notes):
        d.text((pad, pad + 40 + 22 * i), n, fill=(230, 200, 130), font=f_txt)
    for label, imgs, caps, places, ry in rows:
        d.text((pad, ry), label, fill=(235, 235, 235), font=f_txt)
        for im, cap, (px_, py_) in zip(imgs, caps, places):
            sheet.alpha_composite(im, (px_, py_))
            d.text((px_, py_ + im.size[1] + 4), cap, fill=(190, 190, 190), font=f_small)
    return sheet.convert('RGB')


def process_group(beings: list[tuple[str, list[Path]]], out_dir: Path, ground: Path | None = None, **kw) -> list[str]:
    """Roda `process` para cada ser (folha própria em <saida>/<ser>/) e monta <saida>/folha-conjunto.png com todos na mesma escala."""
    cfg = kw.pop('sizes', None) or load_sizes()
    done, rep = [], []
    for nm, paths in beings:
        r: dict = {}
        lines, warns = process(paths, nm, out_dir / nm, sizes=cfg, ground=ground, result=r, **kw)
        rep += lines + ['']
        if r.get('variants'):
            done.append((nm, r))
    if not done:
        return rep + ['Nada para montar no conjunto.']
    gpath = ground or game_ground(done[0][1]['bioma'], out_dir / '_chao')
    pal = kw.get('palette', DEFAULT_PALETTE)
    notes = [f'Paleta: {Path(pal).name if pal else "nenhuma"}' + (' (PROVISÓRIA)' if pal and 'provisoria' in Path(pal).name else '')
             + f' — chão: {Path(gpath).name}' + ('' if ground else ' (chão real do jogo, scripts/sprites/chao.ts)')]
    notes += [f'{nm}: {len(r["warns"])} aviso(s) — ver {out_dir / nm / "folha.png"}' for nm, r in done]
    sheet = make_group_sheet(done, Image.open(gpath), cfg.get('referencias'), notes)
    sheet.save(out_dir / 'folha-conjunto.png')
    rep.append(f'folha do conjunto: {out_dir / "folha-conjunto.png"} ({sheet.size[0]}×{sheet.size[1]})')
    (out_dir / 'relatorio-conjunto.txt').write_text('\n'.join(rep) + '\n', encoding='utf-8')
    return rep


# ---------------------------------------------------------------- cópia para o projeto

def sha(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 16), b''):
            h.update(chunk)
    return h.hexdigest()


def copy_new(src: Path, folder: Path, name: str | None = None) -> tuple[Path, str]:
    """Copia `src` para `folder` sem nunca sobrescrever: igual já lá → pula; nome repetido com outro conteúdo → sufixo -2, -3..."""
    folder.mkdir(parents=True, exist_ok=True)
    name = name or src.name
    h = sha(src)
    target, n = folder / name, 2
    while target.exists():
        if target.is_file() and sha(target) == h:
            return target, 'já estava'
        target = folder / f'{Path(name).stem}-{n}{Path(name).suffix}'
        n += 1
    shutil.copy2(src, target)
    return target, 'copiado'


def describe_image(f) -> str:
    """Tamanho, modo e quadros de uma imagem, lendo-a INTEIRA (arquivo cortado aparece como corrompido)."""
    try:
        with Image.open(f) as im:
            n = getattr(im, 'n_frames', 1)
            for i in range(n):
                im.seek(i)
                im.load()
            return f'{im.size[0]}×{im.size[1]} {im.mode}' + (f', {n} quadros' if n > 1 else '')
    except (UnidentifiedImageError, OSError, SyntaxError, EOFError) as e:
        return f'NÃO É IMAGEM ou está corrompida ({type(e).__name__})'


def is_valid_image(f) -> bool:
    return not describe_image(f).startswith('NÃO')


def strip_wrappers(rels: list[Path]) -> list[Path]:
    """D10: tira as pastas de embrulho (todas as entradas começam pela mesma pasta) até chegar em conteúdo, sem tirar 'rotations'."""
    while rels and all(len(r.parts) > 1 for r in rels) and len({r.parts[0] for r in rels}) == 1 and rels[0].parts[0] != 'rotations':
        rels = [Path(*r.parts[1:]) for r in rels]
    return rels


def zip_listing(path: Path) -> list[str]:
    """O que tem dentro do zip, com o tamanho de cada imagem."""
    out = []
    with zipfile.ZipFile(path) as z:
        for info in z.infolist():
            if info.is_dir():
                continue
            line = f'{info.filename} ({info.file_size} bytes)'
            if Path(info.filename).suffix.lower() in IMAGE_EXT:
                try:
                    with z.open(info) as f:
                        line += ' ' + describe_image(f)
                except Exception as e:  # noqa: BLE001 — só para mostrar
                    line += f' (não abriu: {e})'
            out.append(line)
    return out


def safe_extract(zpath: Path, dest: Path) -> list[Path]:
    """Extrai sem sair de `dest` (caminho absoluto, '..' e link simbólico são recusados) e sem sobrescrever nada."""
    dest.mkdir(parents=True, exist_ok=True)
    root = dest.resolve()
    done = []
    with zipfile.ZipFile(zpath) as z:
        for info in z.infolist():
            if info.is_dir():
                continue
            if ((info.external_attr >> 16) & 0o170000) == 0o120000:
                continue
            target = (dest / info.filename).resolve()
            if root not in target.parents:
                raise SystemExit(f'zip com caminho perigoso, recusado: {info.filename}')
            if not target.exists():
                target.parent.mkdir(parents=True, exist_ok=True)
                with z.open(info) as src, open(target, 'wb') as out:
                    shutil.copyfileobj(src, out)
            done.append(target)
    return done


def import_paths(paths: list[Path], tipo: str, ser: str, dest: Path, echo=None) -> list[str]:
    """
    Copia SÓ os arquivos indicados (zip, imagem/GIF solto ou pasta) para o projeto. Nunca varre ~/Downloads e nunca apaga, move
    ou altera a origem (só lê).
    - zip: cópia em <dest>/originais/<zip>, extraído em <dest>/originais/<nome-do-zip>/, e o conteúdo organizado em
      <dest>/<tipo>/<ser>/ (se o zip tem uma pasta só por fora, ela é tirada).
    - imagem ou GIF solto: cópia em <dest>/originais/<ser>/ e em <dest>/<tipo>/<ser>/.
    - pasta: copiada para <dest>/<tipo>/<ser>/ mantendo as subpastas.
    Nada é sobrescrito: arquivo igual é pulado, nome igual com outro conteúdo ganha sufixo. Cada arquivo é conferido ANTES de copiar
    (imagem que não abre inteira ou arquivo estranho: NÃO RECONHEÇO, não copia). `echo` recebe cada linha na hora (o log sai mesmo se
    algo quebrar no meio). Devolve o que aconteceu, linha por linha.
    """
    log: list[str] = []

    class _Log(list):
        def append(self, x):  # imprime na hora
            super().append(x)
            if echo:
                echo(x)
    log = _Log()

    def known(f: Path) -> bool:
        return f.name == 'metadata.json' or (f.suffix.lower() in IMAGE_EXT and is_valid_image(f))
    target = dest / tipo / ser
    for p in paths:
        p = p.expanduser()
        if p.is_symlink():
            log.append(f'pulei link simbólico: {p}')
            continue
        if not p.exists():
            log.append(f'NÃO EXISTE: {p} (nada copiado; não inventei substituto)')
            continue
        if p.is_file() and zipfile.is_zipfile(p):
            zc, what = copy_new(p, dest / 'originais')
            log.append(f'{what}: {p} -> {zc}')
            ex = dest / 'originais' / zc.stem
            files = safe_extract(zc, ex)
            log.append(f'extraído: {len(files)} arquivo(s) em {ex}')
            if not files:
                log.append(f'NÃO HÁ NADA no zip {p.name} (zip vazio; nada organizado)')
                continue
            exr = ex.resolve()
            rels = strip_wrappers([f.relative_to(exr) for f in files])
            for f, rel in zip(files, rels):
                if not known(f):
                    log.append(f'  NÃO RECONHEÇO: {rel} (não copiei; pergunte ao usuário)')
                    continue
                t, what = copy_new(f, target / rel.parent)
                log.append(f'  {what}: {rel} -> {t}')
        elif p.is_file():
            if not known(p):
                log.append(f'NÃO RECONHEÇO: {p} (não é imagem válida; não copiei; pergunte ao usuário)')
                continue
            c1, w1 = copy_new(p, dest / 'originais' / ser)
            c2, w2 = copy_new(p, target)
            log.append(f'{w1}: {p} -> {c1}; {w2} -> {c2} ({describe_image(p) if p.suffix.lower() in IMAGE_EXT else "dados"})')
        else:
            n = 0
            for f in sorted(p.rglob('*')):
                if f.is_file() and not f.is_symlink():
                    if not known(f):
                        log.append(f'  NÃO RECONHEÇO: {f} (não copiei)')
                        continue
                    t, what = copy_new(f, target / f.relative_to(p).parent)
                    log.append(f'  {what}: {f} -> {t}')
                    n += 1
            if not n:
                log.append(f'PASTA VAZIA: {p} (nada copiado; não inventei substituto)')
    return log


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv and argv[0] == 'importar':
        ap = argparse.ArgumentParser(prog='receber.py importar',
                                     description='Copia para o projeto SÓ os arquivos indicados (zip, imagem, GIF ou pasta). Não apaga nem altera a origem.')
        ap.add_argument('arquivos', nargs='+', help='zip, imagem, GIF ou pasta (ex.: ~/Downloads/humano.zip)')
        ap.add_argument('--tipo', help='pasta do tipo em assets/sprites (ex.: pessoas)')
        ap.add_argument('--ser', help='pasta do ser (ex.: humano-base)')
        ap.add_argument('--destino', default=str(ROOT / 'assets' / 'sprites'))
        ap.add_argument('--ver', action='store_true', help='só mostra o que tem dentro (tamanho e quadros de cada imagem), sem copiar nada')
        a = ap.parse_args(argv[1:])
        if a.ver:
            for p in a.arquivos:
                p = Path(p).expanduser()
                print(f'== {p}')
                if p.is_file() and zipfile.is_zipfile(p):
                    lst = zip_listing(p)
                    print('\n'.join('  ' + s for s in lst) if lst else '  ZIP VAZIO')
                elif p.is_file() and p.suffix.lower() in IMAGE_EXT:
                    print('  ' + describe_image(p))
                else:
                    print('  (não é zip nem imagem)' if p.exists() else '  NÃO EXISTE')
            return 0
        if not a.tipo or not a.ser:
            ap.error('para copiar, diga --tipo e --ser (ex.: --tipo pessoas --ser humano-base)')
        log = import_paths([Path(p) for p in a.arquivos], a.tipo, a.ser, Path(a.destino), echo=print)
        return 2 if any(s.strip().startswith(('NÃO', 'PASTA VAZIA')) for s in log) else 0
    if argv and argv[0] == 'conjunto':
        ap = argparse.ArgumentParser(prog='receber.py conjunto', description='Vários seres na mesma escala, lado a lado (passo 7a).')
        ap.add_argument('--ser', action='append', required=True, metavar='TIPO=ENTRADA[,ENTRADA]',
                        help='ex.: humano-base=assets/sprites/pessoas/humano-base (repita para cada ser)')
        ap.add_argument('--saida', required=True)
        ap.add_argument('--paleta', default=str(DEFAULT_PALETTE))
        ap.add_argument('--sem-paleta', action='store_true')
        ap.add_argument('--limite', type=float, default=tons.LIMIT, help=f'maior ΔE 2000 de um pixel (padrão {tons.LIMIT:g})')
        ap.add_argument('--chao')
        a = ap.parse_args(argv[1:])
        beings = []
        for item in a.ser:
            nm, _, rest = item.partition('=')
            beings.append((nm, [Path(x).expanduser() for x in rest.split(',') if x]))
        print('\n'.join(process_group(beings, Path(a.saida), ground=Path(a.chao) if a.chao else None,
                                       palette=None if a.sem_paleta else Path(a.paleta), limit=a.limite)))
        return 0
    ap = argparse.ArgumentParser(prog='receber.py', description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('entradas', nargs='+', help='imagens, GIF de 8 direções, folha de quadros ou pasta do PixelLab; tudo é do mesmo ser')
    ap.add_argument('--tipo', required=True, help='chave de tamanhos.json (humano-base, cervo, ...)')
    ap.add_argument('--saida', required=True)
    ap.add_argument('--nome', help='nome do sprite na folha e nos arquivos (padrão: o tipo)')
    ap.add_argument('--pixel', type=float, help='força o tamanho do pixel de arte, em pixels da imagem')
    ap.add_argument('--nativa', action='store_true', help='a imagem já é pixel art 1:1 (pula a busca da grade)')
    ap.add_argument('--quadro', help='folha de quadros fixos, LxA (ex.: 32x32); o padrão vem de tamanhos.json')
    ap.add_argument('--estado', help='estado do PixelLab a usar (padrão: o primeiro, ex.: Idle)')
    ap.add_argument('--paleta', default=str(DEFAULT_PALETTE), help='.gpl, .hex ou PNG de amostras')
    ap.add_argument('--sem-paleta', action='store_true', help='não usa paleta; ainda junta os tons quase iguais entre si')
    ap.add_argument('--limite', type=float, default=tons.LIMIT, help=f'maior ΔE 2000 que um pixel pode mudar (padrão {tons.LIMIT:g})')
    ap.add_argument('--chao', help='PNG do chão para a folha (padrão: gera o chão real do jogo com chao.ts)')
    ap.add_argument('--ao-lado', nargs='*', default=[], help='PNGs de outros seres já processados para comparar lado a lado')
    ap.add_argument('--separar', action='store_true', help='a imagem tem várias poses soltas: separa cada figura')
    ap.add_argument('--buracos', action='store_true', help='tira também os buracos fechados da cor do fundo')
    ap.add_argument('--tol', type=float, default=48, help='tolerância do fundo (redmean, 0-765; padrão 48)')
    ap.add_argument('--sem-grade', action='store_true', help='folha sem a grade fina no ampliado')
    ap.add_argument('--ajustar-altura', action='store_true', help='leva à altura esperada do tipo antes das escalas (padrão: só avisa)')
    a = ap.parse_args(argv)
    fr = tuple(int(v) for v in a.quadro.lower().split('x')) if a.quadro else None
    rep, _ = process([Path(p).expanduser() for p in a.entradas], a.tipo, Path(a.saida), name=a.nome, pixel=a.pixel,
                     palette=None if a.sem_paleta else Path(a.paleta), ground=Path(a.chao) if a.chao else None,
                     split=a.separar, holes=a.buracos, tol=a.tol, grid=not a.sem_grade, frame=fr, state=a.estado,
                     native=True if a.nativa else None, beside=[Path(p) for p in a.ao_lado], fit=a.ajustar_altura,
                     limit=a.limite)
    print('\n'.join(rep))
    return 0 if any(x.startswith('  6. folha') for x in rep) else 2


if __name__ == '__main__':
    sys.exit(main())
