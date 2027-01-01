from base import *
random.seed(4)
W,H=420,200
c=Cena(ground_fine('Grassland-liso',W,H,30,300))
pts=[]
while len(pts)<80:
    x,y=random.randint(10,W-10),random.randint(34,H-3)
    if all(abs(x-a)>=9 or abs(y-b)>=7 for a,b in pts): pts.append((x,y))
nh=nm=0
for i,(x,y) in enumerate(pts):
    if random.random()<0.5: c.add(homem(random.choice(DIRS)),x,y); nh+=1
    else: c.add(mulher(random.choice(DIRS)),x,y); nm+=1
a=c.render()
WW=a.size[0]*3
sheet=stack([banner(f'FOLHA 8 · 4. Multidão: {len(pts)} pessoas ({nh} homens, {nm} mulheres), direções sorteadas, na escala real (opção 7). Área: {W//2}×{H//2} px de chão ≈ 1/3 da tela no zoom máximo.',WW,15),
             label(a,'1× (pixel fino)'),label(up(a,3),'3× (no zoom máximo o jogo mostra 4×)'),banner(wrap(legend_text()+'  · sem sombra: o jogo desenha a sombra à parte.',190),WW,12)])
sheet.save(OUT8/'4-multidao.png'); print(sheet.size)
