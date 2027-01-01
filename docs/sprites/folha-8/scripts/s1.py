from base import *
W,H=500,150; foot=138
c=Cena(ground_fine('Grassland-liso',W,H,10,20))
x=14
row=[('homem',homem('south'),1),('mulher',mulher('south'),1),('lanceiro',soldado('lanceiro','south'),1),('cervo',cervo('south-east'),1),('casa',casa(2),2),('Dagon',dagon(1),2)]
pos=[]
for n,im,k in row:
    w=im.getbbox()[2]-im.getbbox()[0]; w*=k
    c.add(im,x+w//2,foot,k); pos.append((n,x,w,(im.getbbox()[3]-im.getbbox()[1])*k)); x+=w+14
a=c.render()
def info(): return '   '.join(f'{n}: {h} px fino = {h/2:g} px de chão' for n,_,_,h in pos)
big=up(a,3)
s1=stack([label(a,'1× (pixel fino = 1 px; o chão tem 2×2 px por pixel do chão)'),label(big,'3×'),])
# telhado some: casa frente e interior no mesmo lugar
W2,H2=150,140
p=[]
for t,im in [('casa (telhado)',casa(2)),('interior no mesmo lugar (telhado some)',interior_frente())]:
    cc=Cena(ground_fine('Grassland-liso',W2,H2,200,40)); cc.items.append((0,11,8,up(im,2)))  # mesmo canto (11,8) nos dois: quadro 64x64 inteiro a 2x
    p.append(label(up(cc.render(),2),t+' — 2×'))
tel=side(p[0],p[1])
WW=s1.size[0]
sheet=stack([banner('FOLHA 8 · 1. Tamanhos (opção 7): seres em pixel fino; casa e Dagon (base 64×64) a 2× = pixel do chão',WW,15),s1,banner(info(),WW,12),tel,banner(wrap(legend_text()),WW,12)])
sheet.save(OUT8/'1-tamanhos.png'); print(sheet.size); print(info())
