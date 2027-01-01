"""Testes de receber.py, só com imagens SINTÉTICAS feitas aqui (retângulos e quadrados; nada disso entra no jogo).

Rodar: PYTHONDONTWRITEBYTECODE=1 python3 -m unittest scripts/sprites/test_receber.py -v
"""
import io
import json
import os
import random
import sys
import tempfile
import time
import unittest
import zipfile
from collections import Counter
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import receber as R  # noqa: E402

COLS = [(150, 90, 50), (60, 40, 20), (200, 180, 140), (230, 230, 230), (90, 120, 60)]
BLACK = (12, 10, 8)
PINK = (255, 0, 255)


def blocks(seed: int = 1, W: int = 32, H: int = 24) -> Image.Image:
    """Figura de teste: um retângulo grande e retângulos menores por cima (formas geométricas, não é um sprite)."""
    r = random.Random(seed)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([4, 6, W - 8, H - 7], fill=COLS[0] + (255,))
    for _ in range(14):
        x, y, w, h = r.randrange(2, W - 4), r.randrange(2, H - 4), r.randrange(1, 6), r.randrange(1, 5)
        d.rectangle([x, y, min(W - 2, x + w - 1), min(H - 2, y + h - 1)], fill=r.choice(COLS[:3] + COLS[4:]) + (255,))
    return im


def outlined(w: int = 12, h: int = 30, x0: int = 10, y0: int = 1, size=(32, 32), fill=(150, 120, 100)) -> Image.Image:
    """Retângulo com contorno preto de 1 pixel, num quadro transparente (como o quadro 32×32 do PixelLab)."""
    im = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([x0, y0, x0 + w - 1, y0 + h - 1], fill=BLACK + (255,))
    d.rectangle([x0 + 1, y0 + 1, x0 + w - 2, y0 + h - 2], fill=fill + (255,))
    d.rectangle([x0 + 3, y0 + 3, x0 + 5, y0 + 5], fill=(200, 60, 60, 255))
    return im


def upscale(a: Image.Image, s: float, bg=(255, 255, 255), res=Image.Resampling.NEAREST, margin: int = 20) -> Image.Image:
    W, H = round(a.width * s), round(a.height * s)
    base = Image.new('RGBA', (W + 2 * margin, H + 2 * margin), bg + (255,))
    base.alpha_composite(a.resize((W, H), res), (margin, margin))
    return base.convert('RGB')


def jpeg(im: Image.Image, q: int) -> Image.Image:
    bio = io.BytesIO()
    im.convert('RGB').save(bio, 'JPEG', quality=q)
    bio.seek(0)
    out = Image.open(bio)
    out.load()
    return out


def same_art(a: Image.Image, b: Image.Image, tol: int = 30) -> float:
    """Fração dos pixels iguais (alfa igual e cor perto) entre duas figuras recortadas ao conteúdo."""
    a, b = R.crop_content(a), R.crop_content(b)
    if a.size != b.size:
        return 0.0
    ok = sum(1 for p, q in zip(R.pixels(a), R.pixels(b))
             if (p[3] > 0) == (q[3] > 0) and (p[3] == 0 or max(abs(p[k] - q[k]) for k in range(3)) <= tol))
    return ok / (a.size[0] * a.size[1])


def mask(img: Image.Image) -> list[int]:
    return [1 if c[3] else 0 for c in R.pixels(img)]


def ground() -> Image.Image:
    """Chão de teste liso (só para os testes; a folha de verdade usa o chão do jogo, ver chao.ts)."""
    return Image.new('RGB', (128, 128), (100, 125, 80))


class Fundo(unittest.TestCase):
    def check(self, img, art, scale=None, tol_share=0.99):
        b, info = R.remove_background(img)
        snapped, g = R.snap_to_grid(b) if scale else (b, None)
        self.assertGreaterEqual(same_art(snapped, art), tol_share, info)
        return b, info

    def test_liso(self):
        a = blocks(1)
        self.check(upscale(a, 4), a, scale=4)

    def test_rosa_liso_sem_franja(self):
        # Antisserrilhado: a figura é reduzida com suavização sobre o rosa, o que cria a franja rosada da beirada.
        a = outlined(size=(32, 32))
        big = upscale(a, 8, bg=PINK, res=Image.Resampling.NEAREST, margin=0)
        soft = big.filter(ImageFilter.GaussianBlur(1.2))
        b, info = R.remove_background(soft)
        self.assertEqual(R.fringe_left(b, info['fundo_cores']), 0)
        self.assertFalse(any(R.is_pinkish(c) for c in R.pixels(b) if c[3]), 'sobrou pixel rosado')
        self.assertGreater(info['franja_tirada'] + info['franja_corrigida'], 0)

    def test_rosa_1x1(self):
        a = outlined()
        flat = Image.new('RGBA', a.size, PINK + (255,))
        flat.alpha_composite(a)
        b, info = R.remove_background(flat.convert('RGB'))
        self.assertEqual(mask(b), mask(a))

    def test_degrade(self):
        a = blocks(2)
        big = upscale(a, 5)
        g = Image.linear_gradient('L').resize(big.size).point(lambda v: 160 + v // 3)
        bg = Image.merge('RGB', (g, g, g)).convert('RGBA')
        m = Image.new('L', big.size, 0)
        m.paste(a.getchannel('A').resize((round(a.width * 5), round(a.height * 5)), Image.Resampling.NEAREST), (20, 20))
        art_big = Image.new('RGBA', big.size, (0, 0, 0, 0))
        art_big.paste(a.resize((round(a.width * 5), round(a.height * 5)), Image.Resampling.NEAREST), (20, 20))
        bg.paste(art_big, (0, 0), m)
        b, info = R.remove_background(bg.convert('RGB'))
        self.assertIn('tons', info['modo'])
        self.assertGreaterEqual(same_art(R.snap_to_grid(b)[0], a), 0.99)

    def test_xadrez_falso(self):
        a = blocks(3)
        big = upscale(a, 6).convert('RGBA')
        W, H = big.size
        chk = Image.new('RGBA', (W, H))
        d = ImageDraw.Draw(chk)
        for y in range(0, H, 16):
            for x in range(0, W, 16):
                d.rectangle([x, y, x + 15, y + 15], fill=(255, 255, 255, 255) if (x // 16 + y // 16) % 2 else (204, 204, 204, 255))
        fig = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        fig.paste(a.resize((round(a.width * 6), round(a.height * 6)), Image.Resampling.NEAREST), (20, 20))
        chk.alpha_composite(fig)
        b, info = R.remove_background(chk.convert('RGB'))
        self.assertIn('xadrez', info['modo'])
        self.assertGreaterEqual(same_art(R.snap_to_grid(b)[0], a), 0.99)

    def test_jpeg(self):
        a = blocks(4)
        b, _ = R.remove_background(jpeg(upscale(a, 7.3), 80))
        self.assertGreaterEqual(same_art(R.snap_to_grid(b)[0], a), 0.97)

    def test_alfa_que_ja_veio(self):
        a = outlined()
        b, info = R.remove_background(a)
        self.assertEqual(info['modo'], 'alfa da própria imagem')
        self.assertEqual(R.pixels(b), R.pixels(a))

    def test_alfa_suave_vira_binario(self):
        a = outlined()
        px = R.pixels(a)
        px[33] = (10, 10, 10, 100)
        a.putdata(px)
        b, _ = R.remove_background(a)
        self.assertTrue(all(c[3] in (0, 255) for c in R.pixels(b)))

    def test_cor_clara_encostada_no_fundo_branco_fica(self):
        # Fundo liso: a regra do degradê fica desligada e o cinza claro da figura não é comido.
        a = Image.new('RGBA', (20, 16), (0, 0, 0, 0))
        ImageDraw.Draw(a).rectangle([2, 2, 17, 13], fill=(225, 225, 225, 255))
        ImageDraw.Draw(a).rectangle([6, 6, 12, 10], fill=(60, 40, 20, 255))
        b, _ = R.remove_background(upscale(a, 4).filter(ImageFilter.GaussianBlur(0.8)))
        self.assertGreaterEqual(same_art(R.snap_to_grid(b, 4)[0], a, tol=40), 0.97)


class Grade(unittest.TestCase):
    def detect(self, img):
        b, _ = R.remove_background(img)
        return R.detect_grid(b), b

    def test_escala_nao_inteira(self):
        for seed, s in ((1, 7.3), (2, 3.4), (3, 2.5)):
            a = blocks(seed)
            g, b = self.detect(upscale(a, s))
            self.assertAlmostEqual(g['px'], s, delta=0.05)
            self.assertAlmostEqual(g['py'], s, delta=0.05)
            self.assertEqual(same_art(R.snap_to_grid(b)[0], a, tol=0), 1.0)

    def test_escala_inteira(self):
        a = blocks(5)
        g, b = self.detect(upscale(a, 4))
        self.assertAlmostEqual(g['px'], 4, delta=0.02)

    def test_borrado_leve_e_jpeg(self):
        for seed, s, r, q in ((1, 7.3, 1.2, 85), (2, 5.2, 0.8, 90), (3, 7.3, 1.0, None)):
            a = blocks(seed)
            im = upscale(a, s).filter(ImageFilter.GaussianBlur(r))
            if q:
                im = jpeg(im, q)
            g, b = self.detect(im)
            self.assertAlmostEqual(g['px'], s, delta=0.08, msg=(seed, s, g))
            self.assertGreaterEqual(same_art(R.snap_to_grid(b)[0], a), 0.9)

    def test_ja_1x1_nao_inventa_grade(self):
        for seed in (1, 2, 3):
            a = blocks(seed)
            g, _ = self.detect(upscale(a, 1))
            self.assertEqual(g['px'], 1.0, g)

    def test_ia_rosa_ampliada_borrada_jpeg(self):
        # Caso típico de Gemini/GPT: pixel art falso, ampliado ~13×, borrado, em JPEG, sobre rosa liso.
        a = blocks(2, W=40, H=32)
        im = jpeg(upscale(a, 13.3, bg=PINK).filter(ImageFilter.GaussianBlur(1.5)), 85)
        for defringe in (True, False):
            b, info = R.remove_background(im, defringe=defringe)
            g = R.detect_grid(b)
            self.assertAlmostEqual(g['px'], 13.3, delta=0.1, msg=g)
            self.assertAlmostEqual(g['py'], 13.3, delta=0.1, msg=g)
            out, _ = R.snap_to_grid(b)
            self.assertEqual(same_art(out, a), 1.0)
            self.assertEqual(R.fringe_left(out, info['fundo_cores']), 0)

    def test_forcar_pixel(self):
        a = blocks(6)
        b, _ = R.remove_background(upscale(a, 6.5))
        out, g = R.snap_to_grid(b, pixel=6.5)
        self.assertTrue(g['forçado'])
        self.assertEqual(same_art(out, a, tol=0), 1.0)

    def test_cores_quase_iguais_do_gif(self):
        a = outlined()
        a.putdata([(0, 0, 0, 255) if c[:3] == BLACK else c for c in R.pixels(a)])
        b = a.copy()
        px = R.pixels(b)
        px = [((0, 1, 0, 255) if c[:3] == (0, 0, 0) and i % 3 == 0 else (1, 1, 0, 255) if c[:3] == (0, 0, 0) and i % 3 == 1 else c)
              for i, c in enumerate(px)]
        b.putdata(px)
        out, n = R.merge_close([a, b])
        self.assertGreaterEqual(n, 2)
        cs = {c[:3] for im in out for c in R.pixels(im) if c[3]}
        self.assertEqual(len(cs), len({c[:3] for c in R.pixels(a) if c[3]}))


class Paleta(unittest.TestCase):
    def test_formatos(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            (t / 'p.gpl').write_text('GIMP Palette\nName: x\nColumns: 2\n#\n255   0   0 red\n  0 255   0 green\n', encoding='utf-8')
            (t / 'p.hex').write_text('; comentário\nff0000\n#00ff00\n', encoding='utf-8')
            im = Image.new('RGBA', (2, 1))
            im.putdata([(255, 0, 0, 255), (0, 255, 0, 255)])
            im.save(t / 'p.png')
            for name in ('p.gpl', 'p.hex', 'p.png'):
                self.assertEqual(R.load_palette(t / name), [(255, 0, 0), (0, 255, 0)], name)

    def test_lab_perceptual(self):
        pal = [(200, 30, 30), (90, 90, 90), (0, 0, 0)]
        im = Image.new('RGBA', (1, 1), (230, 40, 40, 255))
        out, info = R.to_palette(im, pal)
        self.assertEqual(R.pixels(out)[0][:3], (200, 30, 30))

    def test_contorno_nao_some_nem_engrossa(self):
        a = outlined()
        pal = R.load_palette(R.DEFAULT_PALETTE)
        out, info = R.to_palette(a, pal)
        edge_before = {i for i in R.silhouette_edge(a)}
        dark_after = {i for i, c in enumerate(R.pixels(out)) if c[3] and R.lightness(c) < 22}
        dark_before = {i for i, c in enumerate(R.pixels(a)) if c[3] and R.lightness(c) < 22}
        self.assertEqual(dark_after, dark_before)
        self.assertTrue(edge_before <= dark_after)
        self.assertEqual(mask(out), mask(a))

    def test_contorno_preservado_se_a_paleta_nao_tem_preto(self):
        a = outlined()
        out, info = R.to_palette(a, [(150, 120, 100), (200, 60, 60), (240, 240, 240)])
        self.assertTrue(info['contorno_fora_da_paleta'])
        self.assertIn(BLACK, {c[:3] for c in R.pixels(out)})

    def test_relata_cores_perdidas(self):
        im = Image.new('RGBA', (4, 4), (0, 200, 255, 255))
        out, info = R.to_palette(im, [(200, 30, 30), (90, 90, 90)])
        self.assertEqual(info['perdidas_total'], 1)

    def test_paleta_padrao_e_a_aprovada_e_a_provisoria_continua_guardada(self):
        pal = R.load_palette(R.DEFAULT_PALETTE)
        self.assertGreaterEqual(len(pal), 16)
        self.assertIn('PALETA APROVADA', R.DEFAULT_PALETTE.read_text(encoding='utf-8'))
        prov = R.HERE / 'paleta-provisoria.hex'   # reprovada, mas não apagada
        self.assertIn('PROVISÓRIA', prov.read_text(encoding='utf-8'))


class Tamanho(unittest.TestCase):
    def test_reduz_por_voto(self):
        a = blocks(7)
        big = a.resize((a.width * 2, a.height * 2), Image.Resampling.NEAREST)
        self.assertEqual(R.pixels(R.resize_votes(big, a.width, a.height)), R.pixels(a))

    def test_aumenta_sem_borrar(self):
        a = blocks(8)
        up = R.resize_votes(a, a.width * 3, a.height * 3)
        self.assertLessEqual({c for c in R.pixels(up)}, {c for c in R.pixels(a)})

    def test_mesma_escala_para_todas_as_direcoes(self):
        fr = [outlined(h=30), outlined(h=29, y0=1), outlined(w=8, h=30)]
        out, k = R.fit_height(fr, 9, R.outline_color(fr[0]))
        self.assertAlmostEqual(k, 9 / 30)
        self.assertEqual(R.crop_content(out[0]).size[1], 9)
        self.assertEqual(R.crop_content(out[2]).size[1], 9)

    def test_contorno_de_1px_depois_de_reduzir(self):
        a = outlined()
        oc = R.outline_color(a)
        self.assertEqual(oc, BLACK)
        out, _ = R.fit_height([a], 9, oc)
        o = out[0]
        px = R.pixels(o)
        for i in R.silhouette_edge(o):
            self.assertEqual(px[i][:3], BLACK)
        inner = [px[i] for i in range(len(px)) if px[i][3] and i not in R.silhouette_edge(o)]
        self.assertTrue(inner)
        self.assertTrue(all(c[:3] != BLACK for c in inner), 'o contorno engrossou para dentro')

    def test_none_nao_muda(self):
        a = outlined()
        out, k = R.fit_height([a], None)
        self.assertEqual(k, 1.0)
        self.assertEqual(R.pixels(out[0]), R.pixels(R.crop_content(a)))


class LinhaDoPe(unittest.TestCase):
    def test_pe_e_centro(self):
        fr = [outlined(h=30, x0=3), outlined(h=29, x0=15, y0=0), outlined(w=6, h=20, x0=0, y0=5)]
        out, tela, foot, warn = R.place_on_canvas(fr, (32, 32), 30)
        self.assertEqual(tela, (32, 32))
        self.assertFalse(warn)
        for o in out:
            b = R.content_box(o)
            self.assertEqual(b[3] - 1, 30)
            self.assertLessEqual(abs((b[0] + b[2]) / 2 - 16), 0.5)

    def test_tela_cresce_e_avisa(self):
        fr = [outlined(h=30)]
        out, tela, foot, warn = R.place_on_canvas(fr, (8, 10), 8)
        self.assertTrue(warn)
        self.assertEqual(R.content_box(out[0])[3] - 1, foot)


class Entradas(unittest.TestCase):
    def test_gif_de_8_direcoes(self):
        with tempfile.TemporaryDirectory() as td:
            frames = [outlined(h=30 - (i == 4), x0=8 + i).convert('RGBA') for i in range(8)]
            p = Path(td) / 'oito.gif'
            frames[0].save(p, save_all=True, append_images=frames[1:], duration=200, loop=0, disposal=2)
            items, notes, warns = R.gather_inputs([p], (32, 32), None)
            self.assertEqual([n for n, *_ in items], ['sul', 'sudeste', 'leste', 'nordeste', 'norte', 'noroeste', 'oeste', 'sudoeste'])
            self.assertEqual(R.crop_content(items[4][1]).size[1], 29)
            self.assertFalse(warns)

    def test_folha_de_quadros(self):
        sheet = Image.new('RGBA', (256, 32), (0, 0, 0, 0))
        for i in range(8):
            sheet.alpha_composite(outlined(), (32 * i, 0))
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / 'folha.png'
            sheet.save(p)
            items, notes, _ = R.gather_inputs([p], (32, 32), None)
            self.assertEqual(len(items), 8)
            self.assertEqual(items[0][0], 'sul')

    def test_pasta_do_pixellab(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td) / 'ser'
            (t / 'Idle' / 'rotations').mkdir(parents=True)
            rot = {}
            for d in reversed(R.DIRECTIONS):
                outlined().save(t / 'Idle' / 'rotations' / f'{d}.png')
                rot[d] = f'Idle/rotations/{d}.png'
            meta = {'states': [{'character': {'name': 'Idle', 'size': {'width': 32, 'height': 32}, 'directions': 8, 'view': 'low top-down'},
                                'folder': 'Idle', 'frames': {'rotations': rot}}]}
            (t / 'metadata.json').write_text(json.dumps(meta), encoding='utf-8')
            items, notes, _ = R.gather_inputs([t], None, None)
            self.assertEqual([n for n, *_ in items][:3], ['sul', 'sudeste', 'leste'])
            self.assertIn('PixelLab', notes[0])

    def test_separar_poses(self):
        im = Image.new('RGBA', (40, 12), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle([1, 1, 8, 10], fill=(200, 0, 0, 255))
        d.rectangle([20, 3, 30, 10], fill=(0, 0, 200, 255))
        self.assertEqual([f.size for f in R.split_frames(im)], [(8, 10), (11, 8)])


class Tudo(unittest.TestCase):
    SIZES = {'escalas': {'original': 1.0, '2x': 0.6, 'atual': 0.3},
             'referencias': {'pinheiro_altura': 34, 'cabana_largura': 48},
             'tipos': {'teste': {'bioma': 'Grassland', 'quadro': [32, 32], 'altura_esperada': 30},
                       'grande': {'bioma': 'Grassland', 'quadro': [48, 48], 'altura_esperada': 43}}}

    def test_ponta_a_ponta_com_8_direcoes_e_avisos(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            frames = [outlined(h=30 - (i == 4), x0=8 + (i % 3)) for i in range(8)]
            frames[0].save(t / 'oito.gif', save_all=True, append_images=frames[1:], duration=200, loop=0, disposal=2)
            ground().save(t / 'chao.png')
            rep, warns = R.process([t / 'oito.gif'], 'teste', t / 'out', sizes=self.SIZES, ground=t / 'chao.png')
            out = t / 'out'
            self.assertTrue((out / 'folha.png').exists())
            self.assertTrue((out / 'relatorio.txt').exists())
            for key, k in (('original', 1.0), ('2x', 0.6), ('atual', 0.3)):
                ims = [Image.open(out / f'teste-{key}-{d}.png') for d in ('sul', 'norte', 'oeste')]
                feet = {R.content_box(im)[3] - 1 for im in ims}
                self.assertEqual(len(feet), 1, 'pé diferente entre direções')
                self.assertEqual(len({im.size for im in ims}), 1)
                self.assertEqual(R.crop_content(ims[0]).size[1], round(30 * k))
            self.assertTrue(any('alturas diferentes' in w for w in warns))
            text = (out / 'relatorio.txt').read_text(encoding='utf-8')
            self.assertIn('AVISOS', text)
            sheet = Image.open(out / 'folha.png')
            self.assertGreater(sheet.size[0], 500)
            self.assertIn((100, 125, 80), set(R.pixels(sheet.convert('RGB'))))

    def test_cli_imagem_ampliada_por_ia(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            a = blocks(9)
            jpeg(upscale(a, 7.3), 85).save(t / 'ia.jpg')
            ground().save(t / 'chao.png')
            sizes = {'escalas': {'original': 1.0, 'metade': 0.5}, 'tipos': {'bloco': {'bioma': 'Grassland'}}}
            with unittest.mock.patch.object(R, 'load_sizes', return_value=sizes):
                code = R.main([str(t / 'ia.jpg'), '--tipo', 'bloco', '--saida', str(t / 'o'), '--chao', str(t / 'chao.png')])
            self.assertEqual(code, 0)
            text = (t / 'o' / 'relatorio.txt').read_text(encoding='utf-8')
            self.assertRegex(text, r'pixel de arte = 7\.[23]')
            ref = R.crop_content(a).size
            self.assertEqual(R.crop_content(Image.open(t / 'o' / 'bloco-original-ia.png')).size, ref)
            self.assertEqual(R.crop_content(Image.open(t / 'o' / 'bloco-metade-ia.png')).size[1], round(ref[1] * 0.5))


    def test_escala_unica_para_todos_e_aviso_de_proporcao(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            ground().save(t / 'chao.png')
            man = [outlined(h=30, x0=9 + i % 2) for i in range(8)]
            deer = [outlined(w=30, h=43, x0=8 + i % 3, y0=2, size=(48, 48)) for i in range(8)]
            man[0].save(t / 'homem.gif', save_all=True, append_images=man[1:], disposal=2)
            deer[0].save(t / 'cervo.gif', save_all=True, append_images=deer[1:], disposal=2)
            rep = R.process_group([('teste', [t / 'homem.gif']), ('grande', [t / 'cervo.gif'])], t / 'g', ground=t / 'chao.png',
                                  sizes=self.SIZES)
            self.assertTrue((t / 'g' / 'folha-conjunto.png').exists())
            for key, k in (('original', 1.0), ('2x', 0.6), ('atual', 0.3)):
                hm = R.crop_content(Image.open(t / 'g' / 'teste' / f'teste-{key}-sul.png')).size[1]
                hd = R.crop_content(Image.open(t / 'g' / 'grande' / f'grande-{key}-sul.png')).size[1]
                self.assertEqual((hm, hd), (round(30 * k), round(43 * k)), key)
            # Um ser que foge da altura esperada só gera aviso; nada é redimensionado sozinho.
            sizes = json.loads(json.dumps(self.SIZES))
            sizes['tipos']['teste']['altura_esperada'] = 20
            rep2, warns = R.process([t / 'homem.gif'], 'teste', t / 'h', sizes=sizes, ground=t / 'chao.png')
            self.assertTrue(any('foge da esperada' in w for w in warns))
            self.assertEqual(R.crop_content(Image.open(t / 'h' / 'teste-original-sul.png')).size[1], 30)

    def test_pe_desnivelado_avisa_sem_corrigir(self):
        im = Image.new('RGBA', (48, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle([8, 10, 38, 30], fill=BLACK + (255,))
        d.rectangle([10, 30, 12, 40], fill=BLACK + (255,))   # pata de trás, 4 px mais alta
        d.rectangle([34, 30, 36, 44], fill=BLACK + (255,))   # pata da frente
        runs = R.foot_levels(im)
        self.assertGreaterEqual(max(r[2] for r in runs) - min(r[2] for r in runs), 4)
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            im.save(t / 'lado.png')
            ground().save(t / 'chao.png')
            rep, warns = R.process([t / 'lado.png'], 'grande', t / 'o', sizes=self.SIZES, ground=t / 'chao.png', palette=None)
            self.assertTrue(any('pé desnivelado' in w for w in warns))
            out = Image.open(t / 'o' / 'grande-original-lado.png')
            self.assertEqual(R.pixels(R.crop_content(out)), R.pixels(R.crop_content(im)))


class Importar(unittest.TestCase):
    def setUp(self):
        self.td = tempfile.TemporaryDirectory()
        self.t = Path(self.td.name)
        self.down = self.t / 'Downloads'
        self.down.mkdir()
        # Um zip "do PixelLab" e coisas que NÃO podem ser tocadas.
        with zipfile.ZipFile(self.down / 'homem.zip', 'w') as z:
            for d in R.DIRECTIONS:
                bio = io.BytesIO()
                outlined().save(bio, 'PNG')
                z.writestr(f'homem/Idle/rotations/{d}.png', bio.getvalue())
            z.writestr('homem/metadata.json', '{}')
        frames = [outlined(x0=4 + i) for i in range(8)]
        frames[0].save(self.down / 'mulher.gif', save_all=True, append_images=frames[1:], duration=200, loop=0)
        (self.down / 'outra-coisa.pdf').write_bytes(b'%PDF nada')
        (self.down / 'nao-indicado.png').write_bytes(b'x')
        self.before = {p: (p.stat().st_mtime_ns, R.sha(p)) for p in self.down.iterdir()}
        self.dest = self.t / 'assets' / 'sprites'

    def tearDown(self):
        self.td.cleanup()

    def untouched(self):
        now = {p: (p.stat().st_mtime_ns, R.sha(p)) for p in self.down.iterdir()}
        self.assertEqual(now, self.before)

    def test_zip(self):
        log = R.import_paths([self.down / 'homem.zip'], 'pessoas', 'humano-base', self.dest)
        self.untouched()
        self.assertTrue((self.dest / 'originais' / 'homem.zip').exists())
        self.assertTrue((self.dest / 'pessoas' / 'humano-base' / 'Idle' / 'rotations' / 'south.png').exists())
        self.assertTrue((self.dest / 'pessoas' / 'humano-base' / 'metadata.json').exists())
        self.assertFalse((self.dest / 'pessoas' / 'humano-base' / 'nao-indicado.png').exists())
        # De novo: nada duplica.
        log2 = R.import_paths([self.down / 'homem.zip'], 'pessoas', 'humano-base', self.dest)
        self.assertTrue(all('copiado' not in s for s in log2 if s.startswith('  ')))
        self.untouched()

    def test_gif_e_nome_repetido(self):
        R.import_paths([self.down / 'mulher.gif'], 'pessoas', 'mulher-base', self.dest)
        other = self.t / 'outro' / 'mulher.gif'
        other.parent.mkdir()
        fr = [outlined(fill=(10, 200, 10), x0=4 + i) for i in range(8)]
        fr[0].save(other, save_all=True, append_images=fr[1:])
        log = R.import_paths([other], 'pessoas', 'mulher-base', self.dest)
        self.assertTrue((self.dest / 'pessoas' / 'mulher-base' / 'mulher-2.gif').exists())
        self.assertIn('8 quadros', log[0])
        self.untouched()

    def test_nao_reconhece_nem_inventa(self):
        log = R.import_paths([self.down / 'outra-coisa.pdf', self.down / 'sumiu.zip'], 'pessoas', 'x', self.dest)
        self.assertTrue(log[0].startswith('NÃO RECONHEÇO'))
        self.assertTrue(log[1].startswith('NÃO EXISTE'))
        self.assertFalse((self.dest / 'pessoas' / 'x').exists() and any((self.dest / 'pessoas' / 'x').iterdir()))
        self.untouched()

    def test_zip_perigoso(self):
        bad = self.t / 'mau.zip'
        with zipfile.ZipFile(bad, 'w') as z:
            z.writestr('../fora.png', b'x')
        with self.assertRaises(SystemExit):
            R.import_paths([bad], 'pessoas', 'mau', self.dest)
        self.assertFalse((self.dest / 'originais' / 'fora.png').exists())

    def test_ver_lista_tamanhos(self):
        lines = R.zip_listing(self.down / 'homem.zip')
        self.assertTrue(any('32×32' in s for s in lines))


class Defeitos(unittest.TestCase):
    """Um teste por defeito do relatório do testador (docs/testes/ferramenta-sprites.md), com imagens sintéticas."""
    SIZES = {'escalas': {'opcao7': {'fator': 1.0, 'meio_pixel': True}, '18': 0.6, '12': 0.4},
             'referencias': {'pinheiro_altura': 34, 'cabana_largura': 48},
             'tipos': {'teste': {'bioma': 'Grassland', 'quadro': [32, 32], 'altura_esperada': 30},
                       'grande': {'bioma': 'Grassland', 'quadro': [48, 48], 'altura_esperada': 43}}}

    def run_main(self, args, sizes=None):
        out = io.StringIO()
        with unittest.mock.patch.object(R, 'load_sizes', return_value=sizes or self.SIZES), unittest.mock.patch('sys.stdout', out):
            code = R.main([str(a) for a in args])
        return code, out.getvalue()

    def test_D1_imagem_ampliada_divisivel_pelo_quadro_nao_e_cortada(self):
        a = blocks(4, 30, 30)
        big = upscale(a, 32, bg=PINK, margin=32)
        self.assertEqual(big.size, (1024, 1024))
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            big.save(t / 'ia.png')
            items, notes, warns = R.gather_inputs([t / 'ia.png'], (32, 32), None)
            self.assertEqual(len(items), 1)
            ground().save(t / 'chao.png')
            rep, w = R.process([t / 'ia.png'], 'teste', t / 'o', sizes=self.SIZES, ground=t / 'chao.png', palette=None)
            self.assertEqual(R.crop_content(Image.open(t / 'o' / 'teste-opcao7-ia.png')).size, R.crop_content(a).size)

    def test_D2_imagem_grande_demais_recusa_com_mensagem(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            Image.new('RGB', (4000, 4000), PINK).save(t / 'enorme.png')
            code, out = self.run_main([t / 'enorme.png', '--tipo', 'teste', '--saida', t / 'o'])
            self.assertNotEqual(code, 0)
            self.assertIn('grande demais', out)

    def test_D3_pixel_nao_quadrado_avisa(self):
        a = blocks(5, 32, 32)
        b = Image.new('RGB', (32 * 8 + 40, round(32 * 8.8) + 40), (255, 255, 255))
        b.paste(a.resize((32 * 8, round(32 * 8.8)), Image.Resampling.NEAREST), (20, 20), a.resize((32 * 8, round(32 * 8.8))).getchannel('A'))
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            b.save(t / 'esticada.png')
            ground().save(t / 'chao.png')
            rep, warns = R.process([t / 'esticada.png'], 'bloco', t / 'o', sizes={'escalas': {'o': 1.0}, 'tipos': {'bloco': {'bioma': 'Grassland'}}}, ground=t / 'chao.png',
                                   palette=None)
            self.assertTrue(any('não quadrado' in w or 'eixos deram pixel diferente' in w for w in warns), warns)
        # o caso do testador: figura de 32 ampliada para 1000×1000 (pixel 31,25 nos dois eixos) não perde linhas
        r = a.resize((1000, 1000), Image.Resampling.NEAREST)
        c = Image.new('RGB', (1000, 1000), PINK)
        c.paste(r, (0, 0), r.getchannel('A'))
        g, info = R.snap_to_grid(R.remove_background(c)[0])[:2]
        self.assertAlmostEqual(info['px'], 31.25, delta=0.1)
        self.assertAlmostEqual(info['py'], 31.25, delta=0.1)
        self.assertEqual(R.crop_content(g).size, R.crop_content(a).size)

    def test_D4_contorno_reduzido_usa_cor_da_paleta(self):
        frames = [outlined(h=30, x0=9 + i % 2) for i in range(8)]
        frames = [Image.eval(f, lambda v: v) for f in frames]
        for f in frames:   # preto do GIF: 0,1,0 no lugar do contorno
            f.putdata([(0, 1, 0, 255) if p[:3] == BLACK and p[3] else p for p in R.pixels(f)])
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            frames[0].save(t / 'g.gif', save_all=True, append_images=frames[1:], disposal=2)
            # Paleta com tons QUASE iguais aos da figura (o filtro novo só junta ΔE00 ≤ 2; a provisória, que forçava, foi reprovada).
            (t / 'p.hex').write_text('000000\n967866\nc83c3c\n')
            ground().save(t / 'chao.png')
            R.process([t / 'g.gif'], 'teste', t / 'o', sizes=self.SIZES, ground=t / 'chao.png', palette=t / 'p.hex')
            pal = {(0, 0, 0), (0x96, 0x78, 0x66), (0xc8, 0x3c, 0x3c)}
            for key in ('opcao7', '18', '12'):
                cols = {p[:3] for p in R.pixels(Image.open(t / 'o' / f'teste-{key}-sul.png').convert('RGBA')) if p[3]}
                self.assertLessEqual(cols, pal, key)
                self.assertIn((0, 0, 0), cols, key)

    def test_D5_contorno_encostando_na_borda_nao_vira_fundo(self):
        im = Image.new('RGB', (24, 40), PINK)
        d = ImageDraw.Draw(im)
        d.rectangle([6, 0, 17, 39], fill=BLACK)
        d.rectangle([7, 1, 16, 38], fill=(150, 120, 100))
        b, info = R.remove_background(im)
        self.assertEqual(R.crop_content(b).size, (12, 40))   # o contorno ficou
        self.assertGreater(info['toca_borda'], 0)
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            im.save(t / 'borda.png')
            op = Image.new('RGB', (32, 32), BLACK)
            ImageDraw.Draw(op).rectangle([1, 1, 30, 30], fill=(150, 120, 100))
            op.save(t / 'opaca.png')
            ground().save(t / 'chao.png')
            for f in ('borda.png', 'opaca.png'):
                rep, warns = R.process([t / f], 'bloco', t / f[:-4], sizes={'escalas': {'o': 1.0}, 'tipos': {'bloco': {'bioma': 'Grassland'}}}, ground=t / 'chao.png',
                                       palette=None, grid=False)
                self.assertTrue(any('encosta na borda' in w or 'contorno pode ter virado fundo' in w for w in warns), (f, warns))

    def test_D6_arquivo_que_nao_e_imagem_avisa_e_segue(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            (t / 'vazio.png').write_bytes(b'')
            png = io.BytesIO()
            outlined().save(png, 'PNG')
            (t / 'cortado.png').write_bytes(png.getvalue()[:60])
            with zipfile.ZipFile(t / 'z.zip', 'w') as z:
                z.writestr('a.png', png.getvalue())
            outlined().save(t / 'boa.png')
            items, notes, warns = R.gather_inputs([t / 'vazio.png', t / 'cortado.png', t / 'z.zip', t / 'boa.png'], (32, 32), None)
            self.assertEqual([i[0] for i in items], ['boa'])
            text = '\n'.join(warns)
            self.assertIn('vazio.png: não é imagem', text)
            self.assertIn('cortado.png: não é imagem', text)
            self.assertIn('zip só entra pelo "importar"', text)

    def test_D7_importar_confere_a_imagem_antes_de_copiar(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            (t / 'falsa.png').write_bytes(b'nao sou imagem')
            out = io.StringIO()
            with unittest.mock.patch('sys.stdout', out):
                code = R.main(['importar', str(t / 'falsa.png'), '--tipo', 'pessoas', '--ser', 'x', '--destino', str(t / 'assets')])
            self.assertEqual(code, 2)
            self.assertIn('NÃO RECONHEÇO', out.getvalue())
            self.assertFalse((t / 'assets' / 'pessoas' / 'x' / 'falsa.png').exists())

    def test_D8_nada_para_montar_sai_com_erro(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            Image.new('RGBA', (32, 32), (0, 0, 0, 0)).save(t / 'transparente.png')
            Image.new('RGB', (1, 1), PINK).save(t / 'um.png')
            for f in ('nao-existe.png', 'transparente.png', 'um.png'):
                code, out = self.run_main([t / f, '--tipo', 'teste', '--saida', t / ('o-' + f)])
                self.assertNotEqual(code, 0, f)
                self.assertIn('AVISOS', (t / ('o-' + f) / 'relatorio.txt').read_text(encoding='utf-8'), f)

    def test_D9_zip_vazio_e_ver_com_imagem_corrompida(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            zipfile.ZipFile(t / 'vazio.zip', 'w').close()
            log = R.import_paths([t / 'vazio.zip'], 'pessoas', 'x', t / 'assets')
            self.assertTrue(any('zip vazio' in s for s in log))
            png = io.BytesIO()
            outlined().save(png, 'PNG')
            (t / 'cortado.png').write_bytes(png.getvalue()[:-30])
            self.assertTrue(R.describe_image(t / 'cortado.png').startswith('NÃO'))

    def test_D10_zip_com_pastas_dentro_de_pastas(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            png = io.BytesIO()
            outlined().save(png, 'PNG')
            with zipfile.ZipFile(t / 'ninho.zip', 'w') as z:
                z.writestr('a/b/c/rotations/south.png', png.getvalue())
                z.writestr('a/b/c/metadata.json', '{}')
            R.import_paths([t / 'ninho.zip'], 'pessoas', 'x', t / 'assets')
            self.assertTrue((t / 'assets' / 'pessoas' / 'x' / 'rotations' / 'south.png').exists())
            self.assertTrue((t / 'assets' / 'pessoas' / 'x' / 'metadata.json').exists())

    def test_D11_gif_de_1_quadro_e_ordem_das_alturas(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            outlined().save(t / 'um.gif')
            items, notes, warns = R.gather_inputs([t / 'um.gif'], (32, 32), None)
            self.assertTrue(any('esperava 8 direções' in w for w in warns))
        # uma pose mais baixa nunca sai mais alta depois de reduzir (ponta fina no topo, como a galhada)
        def tall(h):
            im = Image.new('RGBA', (48, 48), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            d.rectangle([10, 48 - h + 6, 38, 47], fill=(150, 120, 100, 255))
            d.line([20, 48 - h, 20, 48 - h + 6], fill=(60, 40, 20, 255))
            return im
        for k in (0.3, 0.4, 0.6):
            for h1, h2 in ((44, 43), (43, 42), (44, 42)):
                fr, kf = R.fit_height([tall(h1), tall(h2)], round(h1 * k))
                a, b = (R.crop_content(f).size[1] for f in fr)
                self.assertGreaterEqual(a, b, (k, h1, h2))

    def test_opcao7_folha_lado_a_lado_na_mesma_camera(self):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            ground().save(t / 'chao.png')
            man = [outlined(h=30, x0=9 + i % 2) for i in range(8)]
            man[0].save(t / 'homem.gif', save_all=True, append_images=man[1:], disposal=2)
            R.process_group([('teste', [t / 'homem.gif'])], t / 'g', ground=t / 'chao.png', sizes=self.SIZES, palette=None)
            hs = {k: R.crop_content(Image.open(t / 'g' / 'teste' / f'teste-{k}-sul.png')).size[1] for k in ('opcao7', '18', '12')}
            self.assertEqual(hs, {'opcao7': 30, '18': 18, '12': 12})
            self.assertTrue((t / 'g' / 'folha-conjunto.png').exists())
            # no chão com 2 px por pixel do chão: opção 7 entra 1:1 (30 px = 15 do chão), 18 entra ampliado 2× (36 px = 18 do chão)
            hf = R.on_ground(ground(), [Image.open(t / 'g' / 'teste' / 'teste-opcao7-sul.png')], (40, 50), foot_y=44, sub=2, half=[True])
            h18 = R.on_ground(ground(), [Image.open(t / 'g' / 'teste' / 'teste-18-sul.png')], (40, 50), foot_y=44, sub=2, half=[False])
            def fig_h(im):
                ys = [y for y in range(im.size[1]) for x in range(im.size[0]) if im.getpixel((x, y))[:3] != (100, 125, 80)]
                return max(ys) - min(ys) + 1
            self.assertEqual((hf.size, fig_h(hf), fig_h(h18)), ((80, 100), 30, 36))


import unittest.mock  # noqa: E402

if __name__ == '__main__':
    unittest.main()


# ================================================================ ferramenta 2 (2026-12-31): paleta dos aprovados, folha 3×3, passo B
import cores as C  # noqa: E402
import folha3x3 as F3  # noqa: E402
import passo as PB  # noqa: E402


class PaletaAprovada(unittest.TestCase):
    """Item 1: a paleta nasce dos aprovados; o filtro só junta tons quase iguais (ΔE00 ≤ limite)."""

    def test_de2000_confere_com_os_pares_de_sharma(self):
        # Sharma, Wu e Dalal (2005), tabela de teste do ΔE 2000
        for l1, l2, e in [((50, 2.6772, -79.7751), (50, 0, -82.7485), 2.0425), ((50, -1.3802, -84.2814), (50, 0, -82.7485), 1.0),
                          ((50, 2.5, 0), (73, 25, -18), 27.1492), ((50, 2.5, 0), (50, 0, -2.5), 4.3065),
                          ((2.0776, 0.0795, -1.135), (0.9033, -0.0636, -0.5514), 0.9082)]:
            self.assertAlmostEqual(C.de2000_lab(l1, l2), e, places=3)

    def test_nenhum_pixel_de_nenhum_aprovado_muda_mais_que_o_limite(self):
        pal = R.load_palette(R.DEFAULT_PALETTE)
        for d in C.approved_dirs():
            files = sorted(d.glob('*.png'))
            self.assertTrue(files, f'{d} sem imagens')
            ims = [Image.open(f).convert('RGBA') for f in files]
            out, info = C.merge_images(ims, pal)
            worst = 0.0
            for a, b in zip(ims, out):
                for p, q in zip(R.pixels(a), R.pixels(b)):
                    self.assertEqual(bool(p[3]), bool(q[3]), d)   # a forma nunca muda
                    if p[3]:
                        worst = max(worst, C.de2000(p, q))
            self.assertLessEqual(worst, C.LIMIT, d)
            self.assertEqual(info['novas'], [], f'{d}: cor de aprovado fora da paleta (rode cores.py paleta)')

    def test_paleta_cresce_sem_mexer_nas_cores_de_antes(self):
        old = [(10, 10, 10), (200, 50, 50)]
        cnt = Counter({(10, 10, 11): 5, (20, 200, 20): 3, (201, 50, 50): 9})
        pal = C.build_palette(cnt, 2.0, old)
        self.assertEqual(pal[:2], old)
        self.assertEqual(pal[2:], [(20, 200, 20)])   # só a cor sem vizinha quase igual entra

    def test_cor_longe_fica_como_esta_e_e_avisada(self):
        im = Image.new('RGBA', (3, 1))
        im.putdata([(128, 128, 128, 255), (129, 128, 128, 255), (0, 200, 255, 255)])
        out, info = C.merge_images([im], [(128, 128, 128), (200, 30, 30)])
        px = R.pixels(out[0])
        self.assertEqual(px[1][:3], (128, 128, 128))   # quase igual: juntou
        self.assertEqual(px[2][:3], (0, 200, 255))     # longe: não troca
        self.assertEqual(info['novas'], [(0, 200, 255)])

    def test_a_mudanca_nao_soma_duas_vezes(self):
        # cadeia de tons a ~1,5 ΔE um do outro: cada um só pode ir para uma cor a até o limite da SUA cor original
        chain = [(100 + 2 * i, 100, 100) for i in range(8)]
        im = Image.new('RGBA', (8, 1))
        im.putdata([c + (255,) for c in chain])
        out, _ = C.merge_images([im], None)
        for p, q in zip(R.pixels(im), R.pixels(out[0])):
            self.assertLessEqual(C.de2000(p, q), C.LIMIT)

    def test_paleta_vazia_da_mensagem_sem_traceback(self):   # N3
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            (t / 'vazia.hex').write_text('; nada\n')
            with self.assertRaises(SystemExit) as cm:
                R.read_palette_or_exit(t / 'vazia.hex')
            self.assertIn('paleta sem nenhuma cor', str(cm.exception))
            with self.assertRaises(SystemExit) as cm:
                R.read_palette_or_exit(t / 'nao-existe.hex')
            self.assertIn('paleta não existe', str(cm.exception))

    def test_mensagem_do_limite_diz_o_numero_real(self):   # N1
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            Image.new('RGB', (2048, 2400), (255, 0, 255)).save(t / 'g.png')
            _, _, warns = R.gather_inputs([t / 'g.png'], None, None)
            self.assertTrue(any('4.72 milhões' in w and '2048×2304' in w for w in warns), warns)


def _dir_frames(seed: int = 3, size: int = 36) -> list[Image.Image]:
    """8 quadros sintéticos (retângulos com contorno), um diferente por direção."""
    out = []
    for i in range(8):
        im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle([8 + i % 3, 4, 24 + i % 4, 33], fill=BLACK + (255,))
        d.rectangle([9 + i % 3, 5, 23 + i % 4, 32], fill=COLS[i % 5] + (255,))
        d.rectangle([12, 10 + i, 16, 14 + i], fill=COLS[(i + 2) % 5] + (255,))
        out.append(im)
    return out


class Folha3x3(unittest.TestCase):
    """Itens 2 e 3: folha 3×3 do Gemini, ida e volta."""

    def test_arrumacao_e_centro_vazio(self):
        fr = _dir_frames()
        sh = F3.make_sheet(fr, 9)
        self.assertEqual(sh.size, (3 * 38 * 9, 3 * 38 * 9))
        small = sh.resize((114, 114), Image.Resampling.NEAREST).convert('RGB')
        self.assertTrue(all(small.getpixel((x, y)) == F3.MAGENTA for x in range(38, 76) for y in range(38, 76)))   # centro
        # norte no meio de cima, sul no meio de baixo: o quadro sai do lugar certo
        north = small.crop((38 + 1, 1, 38 + 37, 37))
        self.assertEqual(north.getpixel((12, 10 + 4)), COLS[(4 + 2) % 5])

    def test_ida_e_volta_devolve_pixels_identicos(self):
        fr = _dir_frames()
        back, rep, _ = F3.read_sheet(F3.make_sheet(fr, 9).convert('RGB'), (36, 36), None, 0)
        for a, b in zip(fr, back):
            self.assertEqual([p if p[3] else (0, 0, 0, 0) for p in R.pixels(a)], [p if p[3] else (0, 0, 0, 0) for p in R.pixels(b)])

    def test_ida_e_volta_nos_aprovados_de_36(self):
        for sub in ('lanceiro-medieval/passo-A', 'espadachim-medieval/rotations', 'lanceiro-medieval/morto'):
            fr = F3.load_dir(R.ROOT / 'assets/sprites/pessoas' / sub)
            back, _, _ = F3.read_sheet(F3.make_sheet(fr, 9).convert('RGB'), (36, 36), None, 0)
            for a, b in zip(fr, back):
                self.assertEqual([p if p[3] else (0, 0, 0, 0) for p in R.pixels(a)],
                                 [p if p[3] else (0, 0, 0, 0) for p in R.pixels(b)], sub)

    def test_fator_nao_inteiro_com_ruido(self):
        fr = _dir_frames()
        sh = F3.make_sheet(fr, 9).convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST)   # como o Gemini devolve
        rnd = random.Random(2)
        px = sh.load()
        for _ in range(40000):
            x, y = rnd.randrange(1024), rnd.randrange(1024)
            px[x, y] = tuple(max(0, min(255, v + rnd.randint(-10, 10))) for v in px[x, y])
        back, rep, extra = F3.read_sheet(sh, (36, 36), None, 2.0)
        self.assertTrue(any('fator não inteiro' in w for w in extra['avisos']))
        for a, b in zip(fr, back):
            for p, q in zip(R.pixels(a), R.pixels(b)):
                self.assertEqual(bool(p[3]), bool(q[3]))
                if p[3]:
                    self.assertLessEqual(C.de2000(p, q), 3.0)

    def test_franja_rosada_sai_e_e_relatada(self):
        fr = _dir_frames()
        art = F3.make_sheet(fr, 1).convert('RGB')
        px = art.load()
        # borda rosada (mistura meio a meio do magenta com a cor de dentro) na direita da figura do sul
        c0, r0 = F3.LAYOUT['south']
        ox, oy = c0 * 38 + 1, r0 * 38 + 1
        # o contorno (x = 24 no quadro do sul) misturado meio a meio com o magenta, do lado de fora
        for y in range(12, 20):
            px[ox + 25, oy + y] = tuple((BLACK[k] + F3.MAGENTA[k]) // 2 for k in range(3))
        back, rep, extra = F3.read_sheet(art.resize((114 * 9, 114 * 9), Image.Resampling.NEAREST), (36, 36), None, 0)
        south = back[R.DIRECTIONS.index('south')]
        for y in range(12, 20):
            c = south.getpixel((25, y))
            self.assertFalse(c[3] and R.is_pinkish(c), (y, c))
        self.assertTrue(any(l.startswith('franja sul: 8 px') for l in rep), rep)

    def test_arte_fora_do_quadro_avisa(self):
        fr = _dir_frames()
        art = F3.make_sheet(fr, 1).convert('RGB')
        art.putpixel((38 + 0, 10), (10, 10, 10))   # na folga de 1 px da célula do norte
        _, _, extra = F3.read_sheet(art.resize((114 * 9, 114 * 9), Image.Resampling.NEAREST), (36, 36), None, 0)
        self.assertTrue(any('fora do quadro' in w for w in extra['avisos']))


class PassoOposto(unittest.TestCase):
    """Item 4: passo B por código, com a conferência automática, usando o lanceiro aprovado."""
    L = R.ROOT / 'assets/sprites/pessoas/lanceiro-medieval'

    def test_conferencia_do_lanceiro(self):
        for d in PB.DIRECTIONS:
            a = Image.open(self.L / 'passo-A' / f'{d}.png').convert('RGBA')
            b, _ = PB.opposite_step(a, d, 25)
            self.assertEqual(PB.check(a, b, 25), [], d)   # uma peça, pés na mesma linha, nada acima da linha 25 mudou

    def test_lanca_nunca_muda(self):
        for d in PB.DIRECTIONS:
            a = Image.open(self.L / 'passo-A' / f'{d}.png').convert('RGBA')
            lance = PB.lance_pixels(a)
            self.assertTrue(lance, d)
            b, _ = PB.opposite_step(a, d, 25)
            for p in lance:
                self.assertEqual(a.getpixel(p), b.getpixel(p), (d, p))

    def test_espelho_sul_e_simetrico_e_reversivel(self):
        # boneco sintético: tronco, duas pernas diferentes e uma lança à esquerda
        im = Image.new('RGBA', (20, 20), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle([1, 0, 1, 19], fill=(80, 50, 30, 255))            # lança
        d.rectangle([5, 2, 14, 11], fill=(120, 120, 120, 255))       # tronco
        d.rectangle([6, 12, 8, 18], fill=(90, 60, 40, 255))          # perna esquerda (curta)
        d.rectangle([11, 12, 13, 19], fill=(60, 40, 30, 255))        # perna direita (longa)
        b, info = PB.mirror_legs(im, 12)
        self.assertEqual(b.getpixel((7, 19))[3], 255)                # a perna longa foi para a esquerda
        self.assertEqual(b.getpixel((12, 19))[3], 0)
        self.assertEqual([b.getpixel((1, y)) for y in range(20)], [im.getpixel((1, y)) for y in range(20)])   # lança igual
        back, _ = PB.mirror_legs(b, 12)
        self.assertEqual(list(R.pixels(back)), list(R.pixels(im)))

    def test_troca_de_tons_mantem_a_forma(self):
        im = Image.new('RGBA', (20, 20), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle([5, 2, 14, 11], fill=(120, 120, 120, 255))
        d.rectangle([5, 12, 8, 18], fill=(0, 0, 0, 255))
        d.rectangle([6, 12, 7, 17], fill=(150, 110, 80, 255))        # perna clara
        d.rectangle([10, 12, 13, 18], fill=(0, 0, 0, 255))
        d.rectangle([11, 12, 12, 17], fill=(60, 40, 30, 255))        # perna escura
        b, info = PB.swap_tones(im, 12)
        self.assertEqual(info['pernas'], 2)
        self.assertEqual(b.getpixel((6, 14))[:3], (60, 40, 30))
        self.assertEqual(b.getpixel((11, 14))[:3], (150, 110, 80))
        self.assertEqual([p[3] for p in R.pixels(b)], [p[3] for p in R.pixels(im)])
        self.assertEqual(PB.check(im, b, 12), [])

    def test_conferencia_pega_defeito(self):
        a = Image.open(self.L / 'passo-A' / 'east.png').convert('RGBA')
        bad = a.copy()
        bad.putpixel((18, 5), (255, 0, 0, 255))   # mexeu acima da linha das pernas
        bad.putpixel((0, 35), (0, 0, 0, 255))     # pé solto mais baixo e fora do corpo
        probs = PB.check(a, bad, 25)
        self.assertTrue(any('acima da linha' in p for p in probs))
        self.assertTrue(any('peças' in p for p in probs))
        self.assertTrue(any('pés na linha' in p for p in probs))


class Desempenho(unittest.TestCase):
    """N2: a distância até o fundo por erosão (Pillow) é a mesma da busca em largura antiga."""

    def test_erosao_da_a_mesma_distancia_da_busca_em_largura(self):
        rnd = random.Random(7)
        w, h = 40, 30
        im = Image.new('L', (w, h), 0)
        d = ImageDraw.Draw(im)
        for _ in range(12):
            x, y = rnd.randrange(w), rnd.randrange(h)
            d.ellipse([x - 6, y - 5, x + rnd.randrange(3, 12), y + rnd.randrange(3, 9)], fill=255)
        a = list(im.tobytes())
        ref = [0 if not v else 10 ** 6 for v in a]
        from collections import deque
        q = deque(i for i in range(w * h) if not a[i])
        while q:
            i = q.popleft()
            x, y = i % w, i // w
            for X, Y in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= X < w and 0 <= Y < h and ref[Y * w + X] > ref[i] + 1:
                    ref[Y * w + X] = ref[i] + 1
                    q.append(Y * w + X)
        cur = im
        for lv in range(1, 6):
            nxt = R._erode4(cur)
            got = {i for i, v in enumerate(ImageChops.subtract(cur, nxt).tobytes()) if v}
            self.assertEqual(got, {i for i in range(w * h) if ref[i] == lv}, lv)
            cur = nxt
