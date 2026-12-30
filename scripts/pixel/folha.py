# Monta a folha da T3: as cenas em grade, com número e nome embaixo. Uso: python3 folha.py <pasta> <saida.png>
import json, sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
names = json.load(open(f'{d}/nomes.json'))
ims = [Image.open(f'{d}/{i + 1:02d}.png').convert('RGB') for i in range(len(names))]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
pad, cap, colw = 16, 34, 480
x = y = pad; rowh = 0; places = []
W = pad + 2 * (colw * 2 + pad)
for i, im in enumerate(ims):
    w = im.width
    if x + w > W - pad: x = pad; y += rowh + cap + pad; rowh = 0
    places.append((x, y)); x += w + pad; rowh = max(rowh, im.height)
H = y + rowh + cap + pad
sheet = Image.new('RGB', (W, H), (24, 26, 30))
g = ImageDraw.Draw(sheet)
for i, (im, (px, py)) in enumerate(zip(ims, places)):
    sheet.paste(im, (px, py))
    g.text((px, py + im.height + 6), f'{i + 1}. {names[i]}', fill=(235, 235, 235), font=font)
sheet.save(out)
print(out, sheet.size)
