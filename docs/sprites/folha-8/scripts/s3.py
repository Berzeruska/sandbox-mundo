from base import *
random.seed(8)
W,H=480,270
c=Cena(ground_fine('Grassland-liso',W,H,120,200))
houses=[(72,118,2),(222,112,7),(388,120,5),(150,262,2),(340,266,7)]
for x,fy,v in houses: c.add(casa(v),x,fy,2)
trees=[(20,70,'pine'),(455,60,'oak'),(300,60,'pine'),(460,200,'pine'),(18,235,'oak'),(250,180,'oak'),(440,262,'pine')]
for x,fy,k in trees: c.add(tree(k,random.randint(0,2))[0],x,fy,2)
spots=[(140,150),(160,158),(300,150),(290,165),(60,175),(80,180),(245,140),(420,160),(405,150),(30,150),(230,215),(255,225),(110,210),(440,225),(200,265),(470,130)]
for i,(x,fy) in enumerate(spots):
    f=homem if i%2==0 else mulher
    c.add(f(random.choice(DIRS)),x,fy)
for x,fy,d in [(20,112,'east'),(470,100,'west'),(60,262,'south-east')]: c.add(cervo(d),x,fy)
a=c.render()
scr=up(a,4)  # 1920x1080 = zoom máximo real
scr.save(OUT8/'3-zoom-maximo-1920x1080.png')
sheet=stack([banner('FOLHA 8 · 3. Zoom máximo real do jogo: 8 px de tela por pixel do chão (MAX_ART_SCALE = 8, src/render/view-camera.ts) → a tela 1920×1080 mostra 240×135 pixels do chão.\nPessoa (30 px finos = 15 de chão) fica com 120 px de tela; a casa com ~464 px. Abaixo, a cena em 1× (pixel fino) e 2×; a tela real inteira está em 3-zoom-maximo-1920x1080.png.',960,13),
    side(label(a,'1× (pixel fino: 480×270)'),label(up(a,2),'2×')) if False else label(up(a,2),'2× (a tela real é 4×: arquivo 3-zoom-maximo-1920x1080.png)'),label(a,'1× (pixel fino, 480×270)'),banner(wrap(legend_text(),150),960,12)])
sheet.save(OUT8/'3-zoom-maximo.png'); print(sheet.size)
