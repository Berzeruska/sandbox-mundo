from base import *
W,H=400,180
c=Cena(ground_fine('Grassland-liso',W,H,250,50))
def bloco(team_,face,sign,x_front):
    n=0; cols=[('lanceiro',8),('lanceiro',8),('lanceiro',8),('espadachim',7),('espadachim',7),('arqueiro',6),('arqueiro',6)]
    for ci,(s,rows) in enumerate(cols):
        x=x_front-sign*ci*12
        top=40+(8-rows)*7
        for r in range(rows):
            y=top+r*15+(ci%2)*4
            c.add(soldado(s,face,team_),x,y); n+=1
    xc=x_front-sign*(len(cols)*12+8)
    c.add(soldado('comandante',face,team_),xc,100); n+=1
    return n
na=bloco('azul','east',1,170); nb=bloco('vermelho','west',-1,230)
a=c.render(); WW=a.size[0]*3
sheet=stack([banner(wrap(f'FOLHA 8 · 5. Formação frente a frente (cores de tropa em proposta): azul {na} × vermelho {nb}. Da frente para trás: 3 colunas de lanceiros, 2 de espadachins, 2 de arqueiros, comandante atrás. Fileiras a 15 px finos (7,5 px de chão) uma da outra.',150),WW,15),
    label(a,'1× (pixel fino)'),label(up(a,3),'3×'),banner(wrap(legend_text()+'  · Visto de lado (leste/oeste), o bloco mostra quase só capacetes: a cor do povo aparece na primeira fila, nas pernas/túnicas entre as fileiras e no escudo de quem olha para o oeste (no leste o escudo fica do lado de lá). A pluma do comandante ajuda a achar o líder.',190),WW,12)])
sheet.save(OUT8/'5-formacao.png'); print(sheet.size)
