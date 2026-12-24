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
LADO=1.6   # na luta, um de frente para o outro: quase de perfil (2 = perfil), com o rosto ainda à vista
def lado(f): return 8-LADO if any(f in FOLHAS[n] for n in('mato','mato2','mato3')) else LADO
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
        im=Image.new('RGBA',(CELL*c,max(velha.height,CELL*(l+len(BICHOS))))); im.paste(velha,(0,0)); im.paste(Image.open('../public/_novo.png'),(0,CELL*l)); im.save(f'../public/{s}.png'); os.remove('../public/_novo.png'); print(s,im.size); sys.exit()
    q=sys.argv[1:] or [*FOLHAS,'acoes']
    if ESC==2: cola([(f,0,0,2*pi*k/4,.62 if f in(lumari,luzerna) else .9) if k<4 else (f,0,0,0,.62 if f in(lumari,luzerna) else .9,None,1) for f in BICHOS for k in range(5)],5,len(BICHOS),'retratos'); sys.exit()
    if 'acoes' in q: q.remove('acoes'); cola([(f,ph,w,t,lado(f),p,o) for f in BICHOS for ph,w,t,p,o in acoes()],36,len(BICHOS),'acoes')
    if 'festa' in q or not sys.argv[1:]: q=[n for n in q if n!='festa']; cola([j for f in FOLHAS['gente'][:2] for j in festa(f)],14,2,'festa')
    for n in q: cola([j for f in FOLHAS[n] for y in range(8) for j in jobs(f,y)],21,8*len(FOLHAS[n]),n)
    json.dump({k:[[int(v) for v in c] for c in RAMP[k]] for k in('skinD','skinL','skinE','hairS','hairK','hairR','brown','straw','pink','teal','red','blue','green','plum','gold')},open('../public/tintas.json','w'))
