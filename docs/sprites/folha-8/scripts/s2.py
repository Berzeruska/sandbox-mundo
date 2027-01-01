from base import *
W,H=430,160; foot=150
c=Cena(ground_fine('Grassland-liso',W,H,60,100))
x=10
items=[('homem 15',homem('south'),1),('pinheiro 34 (1×)',tree('pine')[0],2),('carvalho 52 (2×)',tree('oak')[0],4),('pinheiro 68 (2×)',tree('pine')[0],4),('casa 58 larg.',casa(2),2),('homem',homem('south-west'),1)]
labs=[]
for n,im,k in items:
    bb=im.getbbox(); w=(bb[2]-bb[0])*k
    c.add(im,x+w//2,foot,k); labs.append((n,x,w)); x+=w+8
a=c.render()
d=ImageDraw.Draw(a)
WW=a.size[0]*3
big=up(a,3); db=ImageDraw.Draw(big)
for i,(n,x0,w) in enumerate(labs): db.text((x0*3,4+18*(i%2)),n,fill=(255,255,255),font=font(14))
txt=('Árvores do próprio jogo (banco de plantas de src/pixel/plants.ts, o mesmo do chão): pinheiro 15×34 e carvalho 20×26 px de chão. '
 '34 = pinheiro em 1× (tamanho de hoje). 50 → não existe árvore de 25 px para dobrar; o mais perto é o carvalho 26 ×2 = 52. 70 → pinheiro 34 ×2 = 68. '
 'Em 2× o pixel da árvore fica com 2×2 pixels do chão (4×4 finos): mais grosso que o chão e que os seres. Árvore de 50–70 com pixel do chão precisaria de desenho novo no gerador (não fiz).')
sheet=stack([banner('FOLHA 8 · 2. Árvores de 34, 52 (≈50) e 68 (≈70) px de chão ao lado do homem e da casa',WW,15),label(a,'1× (fino)'),label(big,'3×'),banner(wrap(txt),WW,12)])
sheet.save(OUT8/'2-arvores.png'); print(sheet.size)
