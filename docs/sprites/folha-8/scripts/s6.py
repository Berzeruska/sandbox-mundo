from base import *
random.seed(6)
W,H=420,220
c=Cena(ground_fine('TropicalForest-liso',W,H,100,100))
# árvores do bioma (tropical e carvalho do banco do jogo), densas, pelo pé
occupied=[(100,115,345,260)]  # clareira da casa e do grupo
for i in range(60):
    x,y=random.randint(0,W),random.randint(40,H+20)
    if any(a<=x<=b and cc<=y<=d for a,cc,b,d in occupied): continue
    c.add(tree(random.choice(['tropical','tropical','oak']),random.randint(0,2))[0],x,y,2)
c.add(casa(2),250,175,2)
grp=[(homem('south'),160,200),(mulher('south-east'),175,205),(cervo('east'),140,160),(soldado('lanceiro','south-east','azul'),190,160),
     (soldado('lanceiro','south-west','vermelho'),210,165),(soldado('arqueiro','south','azul'),170,175),(soldado('espadachim','south','vermelho'),300,205),(soldado('comandante','south-west','vermelho'),320,200),(homem('west'),285,130),(mulher('south'),130,212)]
for im,x,y in grp: c.add(im,x,y)
a=c.render(); WW=a.size[0]*3
# mesmo grupo no campo, para comparar
c2=Cena(ground_fine('Grassland-liso',W,H,100,100))
c2.add(casa(2),250,175,2)
for im,x,y in grp: c2.add(im,x,y)
b=c2.render()
sheet=stack([banner(wrap('FOLHA 8 · 6. Bioma escuro: mata tropical (o chão mais escuro do gerador, média ~#3e5435) com as árvores do banco do jogo, os mesmos seres. À direita, o mesmo grupo no campo.',150),WW,15),
  side(label(a,'1× mata tropical'),label(b,'1× campo (comparação)')),label(up(a,3),'3× mata tropical'),
  banner(wrap(legend_text()+'  · As árvores do jogo não têm contorno preto; os seres têm. As árvores aqui são coladas pelo pé como tudo (quem está mais embaixo fica na frente).',190),WW,12)])
sheet.save(OUT8/'6-bioma-escuro.png'); print(sheet.size)
