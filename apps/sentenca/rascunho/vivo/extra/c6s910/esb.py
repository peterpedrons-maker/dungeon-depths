import math, random
from PIL import Image, ImageDraw
S=3; W,H=1200,400
FUNDO=(30,30,34); CLARO=(226,224,214); MEIO=(128,127,124); TRACO=(72,72,76)
OUT='/tmp/claude-0/s/744101831698/scratchpad/leitura/'
class T:
    def __init__(s): s.i=Image.new('RGB',(W*S,H*S),FUNDO); s.d=ImageDraw.Draw(s.i)
    def lin(s,ps,w,c):
        q=[(x*S,y*S) for x,y in ps]; s.d.line(q,fill=c,width=max(1,round(w*S)))
        for x,y in q: r=w*S/2; s.d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    def pol(s,ps,c): s.d.polygon([(x*S,y*S) for x,y in ps],fill=c)
    def bola(s,x,y,r,c,ry=None): ry=ry or r; s.d.ellipse([(x-r)*S,(y-ry)*S,(x+r)*S,(y+ry)*S],fill=c)
    def arco(s,x,y,rx,ry,w,c): s.d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],outline=c,width=max(1,round(w*S)))
    def ret(s,a,b,c,d,cor): s.d.rectangle([a*S,b*S,c*S,d*S],fill=cor)
    def salva(s,n): s.i.resize((W,H),Image.LANCZOS).save(OUT+n)
# as pessoas: (x, y) = o chao entre os pes; h = a altura; m = 1 olha para a direita
def base(t,x,y,h,m,c,pes):
    P=lambda a,b:(x+m*a*h,y-b*h)
    t.bola(*P(0.02,0.9),0.085*h,c)
    t.pol([P(-0.1,0.78),P(0.1,0.78),P(0.085,0.42),P(-0.085,0.42)],c); t.lin([P(-0.055,0.76),P(0.055,0.76)],0.1*h,c)
    for ps in pes: t.lin([P(*q) for q in ps],0.085*h,c)
    return P
def anda(t,x,y,h,m,c):
    P=base(t,x,y,h,m,c,[[(-0.03,0.44),(-0.08,0.22),(-0.2,0.04)],[(0.03,0.44),(0.13,0.24),(0.17,0.04),(0.23,0.035)]])
    t.lin([P(0.02,0.74),P(0.14,0.56),P(0.24,0.6)],0.06*h,c); t.lin([P(-0.03,0.74),P(-0.16,0.58),P(-0.2,0.45)],0.06*h,c)
def pila(t,x,y,h,m,c):   # bate num pilao, com a mao do pilao ao alto
    P=base(t,x,y,h,m,c,[[(-0.04,0.44),(-0.1,0.22),(-0.13,0.04)],[(0.04,0.44),(0.08,0.23),(0.05,0.04)]])
    t.lin([P(0.36,1.12),P(0.36,0.3)],0.055*h,c); t.lin([P(0.36,1.12),P(0.36,0.98)],0.1*h,c)
    t.pol([P(0.22,0.36),P(0.5,0.36),P(0.42,0.17),P(0.5,0),P(0.22,0),P(0.3,0.17)],c)
    t.lin([P(0.03,0.74),P(0.2,0.7),P(0.35,0.86)],0.06*h,c); t.lin([P(0.0,0.72),P(0.17,0.56),P(0.35,0.62)],0.06*h,c)
def tambor(t,x,y,h,m,c,so=False): # o tambor no chao, e quem o bate
    P=lambda a,b:(x+m*a*h,y-b*h)
    if not so:
        base(t,x,y,h,m,c,[[(-0.04,0.44),(-0.1,0.22),(-0.12,0.04)],[(0.04,0.44),(0.09,0.23),(0.07,0.04)]])
        t.lin([P(0.03,0.74),P(0.2,0.8),P(0.3,1.0)],0.06*h,c); t.lin([P(0.0,0.72),P(0.17,0.55),P(0.32,0.5)],0.06*h,c)
    t.pol([P(0.2,0.42),P(0.56,0.42),P(0.5,0),P(0.26,0)],c); t.bola(*P(0.38,0.42),0.18*h,c,0.05*h)
def arvore(t,x,y,h,fase,c,w=1): # 0 nua, 1 brotos, 2 cheia, 3 a cair
    P=lambda a,b:(x+a*h*w,y-b*h)
    pontas=[(-0.3,0.8),(-0.17,0.97),(0.02,1.0),(0.19,0.94),(0.31,0.76),(-0.36,0.62),(0.36,0.58)]
    t.pol([P(-0.05,0),P(0.05,0),P(0.025,0.5),P(-0.025,0.5)],c)
    for (a,b),(j,k) in zip(pontas,[(-0.1,0.6),(-0.05,0.68),(0,0.6),(0.06,0.68),(0.12,0.58),(-0.12,0.5),(0.12,0.46)]):
        t.lin([P(0,0.38),P(j,k),P(a,b)],0.022*h,c)
    g=random.Random(7)
    if fase==1:
        for a,b in pontas: t.bola(*P(a,b),0.045*h,c)
    if fase==2:
        for a,b,r in [(-0.24,0.7,0.17),(0.0,0.84,0.2),(0.24,0.7,0.17),(-0.1,0.62,0.16),(0.12,0.62,0.16)]: t.bola(*P(a,b),r*h*w,c,r*h)
    if fase==3:
        for a,b in pontas[::2]: t.bola(*P(a,b),0.045*h,c)
        for _ in range(11): t.bola(*P(g.uniform(-0.38,0.38),g.uniform(0.08,0.5)),0.022*h,c,0.013*h)
        for k in range(9): t.bola(*P(-0.36+k*0.09,0.012),0.03*h,c,0.014*h)
def a():
    t=T(); n=5; L=W/n
    for k,f in enumerate([0,1,2,3,0]):
        x=k*L
        if k: t.lin([(x,24),(x,360)],5,TRACO)
        arvore(t,x+62,350,270,f,MEIO,0.55); pila(t,x+146,350,172,1,CLARO)
    t.ret(0,350,W,362,CLARO); t.salva('a.png')
def b():
    t=T(); n=5; L=W/n
    for r,(y,quando) in enumerate([(188,[2]),(376,[0,1,2,3,4])]):
        for k,f in enumerate([0,1,2,3,0]):
            x=k*L
            if k: t.lin([(x,y-168),(x,y-4)],4,TRACO)
            arvore(t,x+56,y-4,150,f,MEIO,0.8); tambor(t,x+146,y-4,132,1,CLARO,k not in quando)
        t.ret(0,y-4,W,y+4,CLARO)
    t.salva('b.png')
def c():
    t=T(); cx,cy,rx,ry=600,250,520,112
    for e,w,cor in [(0,46,TRACO),(-13,5,MEIO),(0,5,MEIO),(13,5,MEIO)]:
        t.arco(cx,cy,rx+e+w/2,ry+e*0.5+w/4,w if w<10 else w,cor) if w<10 else [t.d.ellipse([(cx-rx-30)*S,(cy-ry-17)*S,(cx+rx+30)*S,(cy+ry+17)*S],fill=TRACO),t.d.ellipse([(cx-rx+30)*S,(cy-ry+17)*S,(cx+rx-30)*S,(cy+ry-17)*S],fill=FUNDO)]
    N=12; g=[]
    for i in range(N):
        an=2*math.pi*i/N; g.append((cy+ry*math.sin(an),cx+rx*math.cos(an),an))
    for y,x,an in sorted(g):
        h=88+40*(y-cy+ry)/(2*ry); m=1 if math.sin(an)<0 else -1
        anda(t,x,y+3,h,m,CLARO)
    t.salva('c.png')
def d():
    t=T(); hz=128
    # a estrada vem de um horizonte e vai para o outro; no meio passa ao pe de quem olha
    f=lambda u:(600+600*math.copysign(abs(u)**0.8,u)*0.985)
    meia=lambda u:(0.5+0.5*math.cos(math.pi*u))**0.9
    t.lin([(0,hz),(W,hz)],3,TRACO)
    N=80; us=[-1+2*i/N for i in range(N+1)]
    cima=[(f(u),hz+4+158*meia(u)) for u in us]; baixo=[(f(u),hz+6+236*meia(u)) for u in us]
    t.pol(cima+baixo[::-1],TRACO)
    for ps in (cima,baixo): t.lin(ps,3,MEIO)
    for u in sorted([0,.21,.38,.53,.66,.77,.87,.95,-.21,-.38,-.53,-.66,-.77,-.87,-.95],key=lambda u:-abs(u)):
        k=meia(u); anda(t,f(u),hz+5+200*k,12+225*k,1,CLARO)
    t.salva('d.png')
for q in (a,b,c,d): q()
