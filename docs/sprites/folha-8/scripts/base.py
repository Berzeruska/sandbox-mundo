import sys,random
sys.path.insert(0,'/tmp/claude-1000/s/514145780211/scratchpad')
import team
team.FAR={'south-east':(23,35,12,28),'north':(0,11,14,28),'north-east':(0,11,14,28)}
import t8
from lib import *
F='/tmp/claude-1000/s/514145780211/scratchpad/f8'
A=REPO/'assets/sprites'; LZ=REPO/'docs/sprites/limpezas'
OUT8=REPO/'docs/sprites/folha-8'; OUT8.mkdir(parents=True,exist_ok=True)
import json
TREES=json.load(open(F+'/arvores.json'))
LIMPEZA=set()
def pick(orig,limp,tag):
    if limp.exists(): LIMPEZA.add(tag); return load(limp)
    return load(orig)
def homem(d): return load(A/f'pessoas/humano-base/Idle/rotations/{d}.png')
def mulher(d): return pick(A/f'pessoas/mulher-base/rotations/{d}.png',LZ/f'mulher-base/{d}.png','mulher (olho)')
def cervo(d): return pick(A/f'bichos/cervo-base/rotations/{d}.png',LZ/f'cervo-base/{d}.png','cervo (patas/cinza)')
def soldado(s,d,team_=None):
    lz=LZ/f'mao-certa/{s}/rotations/{d}.png'
    if lz.exists(): LIMPEZA.add(f'{s} (mão certa)'); im=load(lz)
    elif s=='arqueiro': LIMPEZA.add('arqueiro (arco)'); im=load(LZ/f'arqueiro-arco/{d}.png')
    else: im=load(A/f'pessoas/{s}-medieval/rotations/{d}.png')
    if team_: im,_=t8.recolor(im,s,d,team_); LIMPEZA.add('cores de tropa (proposta)')
    return im
def casa(v): return pick(A/f'construcoes/casa-medieval/vistas/vista-{v}.png',LZ/f'casa-medieval/vista-{v}.png','casa vista 2 (pixels soltos)')
def interior_frente(): LIMPEZA.add('interior alinhado (frente)'); return load(LZ/'interior/interior-1-para-casa-2.png')
def dagon(v): return pick(A/f'miticos/dagon/vistas/vista-{v}.png',LZ/f'dagon/vista-{v}.png','Dagon costas (coluna)')
def tree(kind,v=0):
    t=[x for x in TREES if x['k']==kind and x['v']==v][0]
    im=Image.frombytes('RGBA',(t['w'],t['h']),bytes(t['d']))
    a=im.getchannel('A').point(lambda p:255 if p>=128 else 0); im.putalpha(a)
    return im,t['ax'],t['ay']
def up(im,k): return im.resize((im.size[0]*k,im.size[1]*k),Image.NEAREST)
def ground_fine(name,w,h,ox=0,oy=0):
    """chão do jogo em pixel do chão, recortado (w,h em pixel FINO) e ampliado 2x (cada pixel do chão = 2x2 finos)."""
    g=Image.open(F+f'/chao-{name}.png').convert('RGBA')
    gw,gh=(w+1)//2,(h+1)//2
    c=g.crop((ox,oy,ox+gw,oy+gh))
    return up(c,2).crop((0,0,w,h))
class Cena:
    """tela em pixel FINO. itens colados pelo pé, em ordem de y (quem está mais embaixo fica na frente)."""
    def __init__(s,bg): s.bg=bg.copy(); s.items=[]
    def add(s,im,x,foot_y,scale=1,ax=None):
        """x = meio do pé (fino); foot_y = linha do pé (fino). scale: 1 (fino), 2 (base 64 / pixel do chão)"""
        if scale>1: im=up(im,scale)
        bb=im.getbbox()
        if not bb: return
        c=im.crop(bb)
        px=x-(c.size[0]//2 if ax is None else ax)
        s.items.append((foot_y,px,foot_y-c.size[1]+1,c))
    def render(s):
        out=s.bg.copy()
        for fy,x,y,c in sorted(s.items,key=lambda t:t[0]): out.alpha_composite(c,(x,y))
        return out
def label(im,text,pad=22,size=13):
    o=Image.new('RGBA',(im.size[0],im.size[1]+pad),(24,26,30,255)); o.alpha_composite(im,(0,pad))
    ImageDraw.Draw(o).text((4,3),text,fill=(240,240,240),font=font(size)); return o
def side(a,b,gap=12,bg=(24,26,30,255)):
    o=Image.new('RGBA',(a.size[0]+gap+b.size[0],max(a.size[1],b.size[1])),bg); o.alpha_composite(a,(0,0)); o.alpha_composite(b,(a.size[0]+gap,0)); return o
def stack(ims,gap=10,bg=(24,26,30,255)):
    W=max(i.size[0] for i in ims); H=sum(i.size[1] for i in ims)+gap*(len(ims)-1)
    o=Image.new('RGBA',(W,H),bg); y=0
    for i in ims: o.alpha_composite(i,(0,y)); y+=i.size[1]+gap
    return o
def legend_text():
    return 'limpeza, aguarda aprovação: '+', '.join(sorted(LIMPEZA)) if LIMPEZA else ''
def banner(text,W,size=13):
    lines=text.split('\n'); h=6+len(lines)*(size+5)
    o=Image.new('RGBA',(W,h),(24,26,30,255)); d=ImageDraw.Draw(o)
    for i,l in enumerate(lines): d.text((4,3+i*(size+5)),l,fill=(240,240,240),font=font(size))
    return o
def wrap(text,n=190):
    import textwrap; return '\n'.join(textwrap.wrap(text,n))
