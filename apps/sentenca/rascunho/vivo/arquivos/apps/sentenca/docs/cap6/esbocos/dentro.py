# Os dois esboços da figura de DENTRO (s11, junto da boca do abismo), para a leitura às cegas. Uso: python3 docs/cap6/esbocos/dentro.py
import os
from PIL import Image, ImageDraw
S=3; W,H=1000,500
FUNDO=(30,30,34); OCO=(14,14,17); PAREDE=(120,119,116); CLARO=(228,226,216)
AQUI=os.path.dirname(os.path.abspath(__file__))
class T:
    def __init__(s): s.i=Image.new('RGB',(W*S,H*S),FUNDO); s.d=ImageDraw.Draw(s.i)
    def pol(s,ps,c): s.d.polygon([(x*S,y*S) for x,y in ps],fill=c)
    def bola(s,x,y,r,c,ry=None): ry=ry or r; s.d.ellipse([(x-r)*S,(y-ry)*S,(x+r)*S,(y+ry)*S],fill=c)
    def ret(s,a,b,c,d,cor): s.d.rectangle([a*S,b*S,c*S,d*S],fill=cor)
    def lin(s,ps,w,c):
        q=[(x*S,y*S) for x,y in ps]; s.d.line(q,fill=c,width=int(w*S))
        for x,y in q: r=w*S/2; s.d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    def salva(s,n): s.i.resize((W,H),Image.LANCZOS).save(os.path.join(AQUI,n))
def gente(t,x,y,h,c,sentada=False):
    P=lambda a,b:(x+a*h,y-b*h)
    if sentada:
        t.bola(*P(0,0.66),0.095*h,c); t.pol([P(-0.13,0.54),P(0.13,0.54),P(0.12,0.12),P(-0.12,0.12)],c)
        t.lin([P(0.05,0.14),P(0.3,0.3),P(0.36,0.04)],0.09*h,c); t.lin([P(0.08,0.48),P(0.26,0.34)],0.065*h,c); t.lin([P(-0.1,0.06),P(0.14,0.06)],0.1*h,c); return
    t.bola(*P(0,0.9),0.085*h,c); t.pol([P(-0.12,0.79),P(0.12,0.79),P(0.09,0.42),P(-0.09,0.42)],c)
    for m in (-1,1): t.lin([P(m*0.05,0.44),P(m*0.07,0.04)],0.09*h,c); t.lin([P(m*0.12,0.76),P(m*0.17,0.45)],0.06*h,c)
def casa(t,x,y,w,h,e):
    # em corte: as paredes grossas, o telhado, e o oco escuro
    t.pol([(x-w/2-e,y),(x-w/2-e,y-h),(x-w/2-2.2*e,y-h),(x,y-h-w*0.55),(x+w/2+2.2*e,y-h),(x+w/2+e,y-h),(x+w/2+e,y)],PAREDE)
    t.pol([(x-w/2,y-e*0.8),(x-w/2,y-h),(x,y-h-w*0.55+e*1.7),(x+w/2,y-h),(x+w/2,y-e*0.8)],OCO)
CH=430
def e():
    # três coisas de guardar, cortadas ao meio, cada uma com o que tem lá
    t=T(); t.ret(0,CH,W,CH+10,PAREDE)
    casa(t,180,CH,190,170,20); gente(t,180,CH-16,150,CLARO)
    # o pote, com três pedras redondas
    x=510; t.pol([(x-52,CH-300),(x+52,CH-300),(x+44,CH-262),(x+112,CH-190),(x+112,CH-70),(x+70,CH),(x-70,CH),(x-112,CH-70),(x-112,CH-190),(x-44,CH-262)],PAREDE)
    t.pol([(x-30,CH-300),(x+30,CH-300),(x+24,CH-250),(x+90,CH-180),(x+90,CH-74),(x+58,CH-20),(x-58,CH-20),(x-90,CH-74),(x-90,CH-180),(x-24,CH-250)],OCO)
    for a,b in ((-32,-52),(32,-52),(0,-106)): t.bola(x+a,CH+b,31,CLARO)
    # o ovo, com o bicho encolhido
    x=825; t.bola(x,CH-138,112,PAREDE,140); t.bola(x,CH-138,92,OCO,119)
    t.bola(x+2,CH-108,60,CLARO,56); t.bola(x+18,CH-178,34,CLARO); t.pol([(x+46,CH-190),(x+80,CH-166),(x+44,CH-162)],CLARO); t.pol([(x-50,CH-126),(x-80,CH-160),(x-34,CH-152)],CLARO); t.bola(x+28,CH-184,6,OCO)
    t.salva('e.png')
def f():
    # uma casa só, cortada; chove de todos os lados, e lá ninguém se molha
    t=T(); t.ret(0,CH,W,CH+10,PAREDE); x=500
    import random; g=random.Random(4)
    for i in range(27):
        for j in range(9):
            a=10+i*38+g.uniform(-9,9)-j*9; b=20+j*46+g.uniform(-12,12)
            teto=CH-190-(330*0.55)*(1-abs(a-x)/210) if abs(a-x)<215 else CH
            if b+34<min(teto-14,CH-6): t.lin([(a,b),(a-9,b+32)],5,PAREDE)
    casa(t,x,CH,330,190,24); gente(t,x-40,CH-20,190,CLARO,True); 
    t.salva('f.png')
e(); f()
