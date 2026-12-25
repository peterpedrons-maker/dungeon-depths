# python3 folhas.py            → todas as folhas de sprites (96×96 por quadro) e as tintas (../public/tintas.json)
# python3 folhas.py feitos1 …  → só essas (acoes = as poses da luta) · ESC=2 python3 folhas.py retratos → os retratos grandes (152×152)
# colunas: 0-7 passo · 8-11 parado · 12 piscando · 13-20 corrida · linhas: 6 personagens × 8 direções
from folha import *; import json
def jobs(f,y): return [(f,2*pi*k/8,1,0,y) for k in range(8)]+[(f,0,0,2*pi*k/4,y) for k in range(4)]+[(f,0,0,0,y,None,1)]+[(f,2*pi*k/8,1.5,0,y) for k in range(8)]
# as poses da luta, uma linha por Feito, já virado para o adversário: (passo, anda?, respiro, pose, olhos)
def acoes():
    r=[]; A=lambda ph,w,t,rx=0,ry=0,rz=0,y=0,z=0,ex=1,ey=1,ez=1,o=0: r.append((ph,w,t,((rx,ry,rz),(0,y,z),(ex,ey,ez)),o))
    for k in range(8): t=2*pi*k/8; A(0,0,t,ry=.035*sin(t+.6),ex=1-.022*sin(t),ey=1-.022*sin(t),ez=1+.04*sin(t))                       # 0-7 parado, respirando
    A(0,0,0,o=1)                                                                                                                             # 8 piscando
    for k in(.4,.85,1): A(pi/2*k,.7,0,rx=-.24*k,y=-4.5*k,z=-.6*k,ex=1+.10*k,ez=1-.17*k)                                                      # 9-11 toma impulso
    A(-pi/2,1.1,.5,rx=.34,y=6,z=4,ex=.92,ey=1.12,ez=1.06); A(-pi/2,1.2,1,rx=.44,y=8.5,z=1.5,ex=1.05,ey=1.12,ez=.92); A(-pi/3,.8,1,rx=.24,y=6,ex=1.06,ez=.93)   # 12-14 golpe
    A(-pi/5,.4,1,rx=.08,y=3,ez=.97); A(0,.2,0,rx=-.04,y=1,ez=1.03)                                                                           # 15-16 volta
    A(0,.2,0,rx=.10,z=-.5,ex=1.10,ey=1.08,ez=.82,o=1); A(pi/2,.9,1.6,rx=.20,z=4,ex=.92,ey=.92,ez=1.16,o=1); A(pi/2,1.0,3.2,rx=.25,z=5.5,ex=.91,ey=.91,ez=1.18); A(-pi/2,1.0,4.6,rx=-.20,y=5,z=1,ex=1.09,ey=1.06,ez=.92)   # 17-20 skill: junta, sobe, segura, solta
    A(pi/2,.6,0,rx=.32,ry=.08,y=-5,z=1.5,ex=1.05,ey=.94,ez=.94,o=2); A(pi/2,.9,1,rx=.46,ry=.16,y=-7.5,z=3,ex=1.02,ez=.96,o=2); A(0,.3,0,rx=.14,y=-4,ex=1.05,ez=.88,o=2)   # 21-23 apanha
    for k in range(4): v=sin(2*pi*k/4); A(0,0,2*pi*k/4,rx=-.08,ry=.13,z=-1.5,ex=1.13+.012*v,ey=1.08,ez=.74+.03*v,o=1)                            # 24-27 cansado
    for z,ex,ez,o in((0,1.12,.80,3),(6,.92,1.15,3),(10,.97,1.05,3),(6.5,.95,1.08,3),(0,1.14,.79,3),(0,.98,1.03,3)): A(pi/2 if z else 0,.7 if z else 0,z,z=z,ex=ex,ey=ex,ez=ez,o=o)   # 28-33 comemora
    for k in(0,1): A(0,0,k*2,rx=-.10,y=-1.5,z=-.6,ex=1.09,ey=1.02,ez=.84+.02*k,o=1-k)                                                             # 34-35 se protege
    return r
# AS POSES COM GESTO (acoes2.png): 0-7 corre · 8-15 gira de verdade, uma volta · 16-20 patada (arma, alto, desce, fim, volta) · 21-24 morde (abre, bote, fecha, sacode) · 25-27 cabeçada ou bicada
# 28-32 sopra (puxa o ar, cheio, solta, solta, fim) · 33-38 conjura (encolhe, ergue, segura, segura, lança, volta) · 39-44 dança · 45 bola · 46 no ar · 47 mergulho · 48 tomba
def acoes2(f):
    r=[]; p=-1 if lado(f)<4 else 1; l=-p; q=.35 if f.__name__ in('tiritao','miudo','nanquim') else 1   # p = o lado de quem está perto da tela
    def A(ph,w,t,rx=0,ry=0,rz=0,y=0,z=0,ex=1,ez=1,o=0,yaw=0,**g): r.append((f,ph,w,t,lado(f)+yaw,((rx,ry,rz),(0,y*q,z*q),(ex,ex,ez)),o,None,g))
    B=lambda a,b:{p:a,l:b}; M=lambda a,b=None:{p:a,**({l:b} if b else {})}
    for k in range(8): r.append((f,2*pi*k/8,1.45,0,lado(f)))
    for k in range(8): A(pi/4,.5,0,yaw=k+1,ez=.97,braco=B(1.3,1.3),asa=.6,z=1)
    A(0,.3,0,rx=-.08,y=-2.5,ez=.96,mao=M((-1,6)),braco=B(-1.1,.5),asa=.3,cab=.1); A(0,.4,0,rx=.20,y=0,z=1,ez=1.05,mao=M((5,13),(1,3)),braco=B(2.15,-.3),asa=.9,cab=.15,boca=1); A(0,.6,0,rx=-.12,y=5,ex=1.03,mao=M((9,7)),braco=B(1.5,-.7),asa=.4,cab=-.1,boca=1); A(0,.6,0,rx=-.22,y=6,ez=.94,mao=M((7,1)),braco=B(.5,-.8),asa=.1,cab=-.15); A(0,.3,0,rx=-.05,y=3,mao=M((3,2)),braco=B(.3,-.2))
    A(0,.4,0,rx=-.10,y=-3.5,ex=1.05,ez=.90,cab=.38,boca=1,braco=B(-.6,-.6),asa=.3); A(-pi/2,1.0,0,rx=.16,y=7,z=2,ez=1.03,cab=.18,boca=1,braco=B(1.2,1.0),mao=M((5,5),(4,4)),asa=.8); A(0,.6,0,rx=-.08,y=8,ez=.95,cab=-.28,braco=B(1.1,.9),asa=.4,o=1); A(0,.6,0,rx=-.05,ry=.16,rz=.10,y=7,cab=-.12,braco=B(.9,1.1),asa=.5,o=1)
    A(0,.4,0,rx=.15,y=-3,z=.5,cab=.42,braco=B(-.5,-.5),asa=.4); A(0,.6,0,rx=-.28,y=7,ex=1.04,ez=.95,cab=-.45,braco=B(-.9,-.9),asa=.7,o=1); A(0,.3,0,rx=-.04,y=4,cab=.08,braco=B(.2,.2))
    A(0,.1,0,rx=.08,y=-1.5,ex=1.05,ez=1.05,cab=.25,o=1,braco=B(-.4,-.4)); A(0,.1,0,rx=.13,y=-2.5,ex=1.12,ez=1.10,cab=.40,o=1,braco=B(-.7,-.7),asa=.3); A(0,.3,0,rx=-.10,y=5,ex=.97,ez=.97,cab=-.10,boca=1,braco=B(-.5,-.5),asa=.5); A(0,.3,0,rx=-.08,y=4.2,ex=.95,ez=.99,cab=-.05,boca=1,braco=B(-.4,-.6),asa=.6); A(0,.1,0,rx=-.02,y=2,cab=.05)
    A(0,.1,0,rx=-.06,z=-.4,ex=1.07,ez=.88,cab=-.2,o=1,braco=B(.6,.6)); A(0,.2,0,rx=.12,z=2,ex=.97,ez=1.07,cab=.22,o=1,braco=B(1.9,1.9),mao=M((4,8),(3,7)),asa=.7); A(0,.2,0,rx=.17,z=3,ex=.96,ez=1.08,cab=.34,braco=B(2.20,2.05),mao=M((4,11),(4,10)),asa=1.0); A(0,.2,2,rx=.19,z=4,ex=.96,ez=1.09,cab=.38,braco=B(2.02,2.24),mao=M((5,10),(3,11)),asa=1.15); A(0,.5,0,rx=-.15,y=5,ex=1.04,ez=.95,cab=-.05,boca=1,braco=B(1.45,1.35),mao=M((9,5),(8,4)),asa=.3); A(0,.2,0,rx=-.04,y=2,braco=B(.6,.5),mao=M((3,1),(2,1)))
    for k,(ry,z,a,b) in enumerate(((.16,0,2.2,-.3),(.08,4,1.6,.6),(-.05,1,.6,1.6),(-.16,0,-.3,2.2),(-.08,4,.6,1.6),(.05,1,1.6,.6))): A(0,.2,k,ry=ry,z=z,ex=.97 if z>2 else 1.05,ez=1.05 if z>2 else .93,cab=.12,o=3,braco=B(a,b),asa=.3+.2*(z>2),mao=M((3,5 if a>1 else 1),(3,5 if b>1 else 1)))
    A(0,0,0,ex=1.0,ez=.86,z=1.5,cab=-.60,o=1,encolhe=1,braco=B(1.1,1.1)); A(-pi/2,1.2,0,rx=.24,z=3,y=1,ez=1.05,cab=.10,boca=1,braco=B(2.1,1.8),mao=M((7,7),(6,6)),asa=1.1); A(-pi/2,1.0,0,rx=-.46,z=4,y=2,cab=.35,braco=B(1.5,1.3),mao=M((7,2),(6,2)),asa=.2); A(pi/2,.9,0,rx=.46,ry=.24,y=-5,z=3.5,cab=.35,o=2,boca=1,braco=B(1.9,-.9),mao=M((3,7),(2,5)),asa=.9)
    return r
LADO=1.6   # na luta, um de frente para o outro: quase de perfil (2 = perfil), com o rosto ainda à vista
def lado(f): return 8-LADO if any(f in FOLHAS[n] for n in('mato','mato2','mato3','mato4','mato5')) else LADO
# a comemoração da menina e do menino, de frente: 0-7 pula com os dois braços · 8-11 soco no ar · 12-13 acena, para o fim
def festa(f):
    r=[]; A=lambda ph,w,t,bd,be,g=0,z=0,ex=1,ez=1,o=0,rx=0,ry=0,yaw=.45: r.append((f,ph,w,t,yaw,((rx,ry,0),(0,0,z),(ex,ex,ez)),o,(bd,be,g)))
    for z,ex,ez,b,o in((0,1.08,.86,.25,3),(5,.95,1.10,.8,3),(11,.94,1.10,1,3),(15,.97,1.05,1,3),(15,.98,1.03,1,3),(11,.96,1.07,.95,3),(4,.97,1.06,.8,3),(0,1.10,.84,.5,3)): A(pi/2 if z>3 else 0,.55 if z>3 else 0,z,b,b,.25*sin(z*.4),z,ex,ez,o)
    for b,z,ex,ez in((.3,0,1.05,.92),(.75,1,.98,1.05),(1,2,.96,1.07),(.95,1,.99,1.02)): A(0,.0,z,b,.12,0,z,ex,ez,3,-.05,.06)
    for g in(-.5,.5): A(0,0,0,.95,.05,g,0,1,1,3)
    return r
def cola(J,col,lin,saida):
    with Pool(4) as p: S=p.map(one,J,15)
    im=Image.new('RGBA',(CELL*col,CELL*lin))
    for k,s in enumerate(S): im.paste(Image.fromarray(s),(CELL*(k%col),CELL*(k//col)))
    im.save('../public/'+saida+'.png'); print(saida,im.size,flush=True)
if __name__=='__main__':
    if len(sys.argv)>2 and sys.argv[1]=='junta':   # python3 folhas.py junta mato2 → só as linhas dessa folha em acoes (ou, com ESC=2, em retratos), sem refazer o resto
        n=sys.argv[2]; l=BICHOS.index(FOLHAS[n][0]); BICHOS[:]=FOLHAS[n]; s='retratos' if ESC==2 else 'acoes'; c=5 if ESC==2 else 36; velha=Image.open(f'../public/{s}.png').convert('RGBA')
        cola([(f,0,0,2*pi*k/4,.9) if k<4 else (f,0,0,0,.9,None,1) for f in BICHOS for k in range(5)] if ESC==2 else [(f,ph,w,t,lado(f),p,o) for f in BICHOS for ph,w,t,p,o in acoes()],c,len(BICHOS),'_novo')
        if ESC==1: v2=Image.open('../public/acoes2.png').convert('RGBA'); cola([j for f in BICHOS for j in acoes2(f)],49,len(BICHOS),'_novo2'); i2=Image.new('RGBA',(CELL*49,max(v2.height,CELL*(l+len(BICHOS))))); i2.paste(v2,(0,0)); i2.paste(Image.open('../public/_novo2.png'),(0,CELL*l)); i2.save('../public/acoes2.png'); os.remove('../public/_novo2.png'); print('acoes2',i2.size)
        im=Image.new('RGBA',(CELL*c,max(velha.height,CELL*(l+len(BICHOS))))); im.paste(velha,(0,0)); im.paste(Image.open('../public/_novo.png'),(0,CELL*l)); im.save(f'../public/{s}.png'); os.remove('../public/_novo.png'); print(s,im.size); sys.exit()
    q=sys.argv[1:] or [*FOLHAS,'acoes','acoes2']
    if ESC==2: cola([(f,0,0,2*pi*k/4,.62 if f in(lumari,luzerna) else .9) if k<4 else (f,0,0,0,.62 if f in(lumari,luzerna) else .9,None,1) for f in BICHOS for k in range(5)],5,len(BICHOS),'retratos'); sys.exit()
    if 'acoes' in q: q.remove('acoes'); cola([(f,ph,w,t,lado(f),p,o) for f in BICHOS for ph,w,t,p,o in acoes()],36,len(BICHOS),'acoes')
    if 'acoes2' in q: q.remove('acoes2'); cola([j for f in BICHOS for j in acoes2(f)],49,len(BICHOS),'acoes2')
    if 'festa' in q or not sys.argv[1:]: q=[n for n in q if n!='festa']; cola([j for f in FOLHAS['gente'][:2] for j in festa(f)],14,2,'festa')
    for n in q: cola([j for f in FOLHAS[n] for y in range(8) for j in jobs(f,y)],21,8*len(FOLHAS[n]),n)
    json.dump({k:[[int(v) for v in c] for c in RAMP[k]] for k in('skinD','skinL','skinE','hairS','hairK','hairR','brown','straw','pink','teal','red','blue','green','plum','gold')},open('../public/tintas.json','w'))
