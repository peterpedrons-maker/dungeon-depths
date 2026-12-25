# um quadro de sprite; `python3 folha.py nome nome...` monta folha.png para conferir depressa
import sys; from gente import *
from multiprocessing import Pool
def pose(r=(0,0,0),d=(0,0,0),e=(1,1,1)): POSE[0],POSE[1],POSE[2]=r,d,e
VOA={'lumari','luzerna','morcefolha','libelim','medulume','estelume'}   # estes voam: não pisam no chão
def planta(r,alto=0): # O PÉ NO CHÃO: desce (ou sobe) o corpo inteiro até o ponto mais baixo encostar. Antes, quem balançava ao andar ou respirar levantava os pés junto, e parecia flutuar
    z=min((P['c'][2]-np.linalg.norm(P['A'][2])) if P['t']==0 else min(P['a'][2]-P['ra'],P['bb'][2]-P['rb']) for P in r.p); d=np.array([0,0,alto-z])
    for P in r.p:
        P['c']=P['c']+d
        if P['t']: P['a']=P['a']+d; P['bb']=P['bb']+d
    for P in r.tinta: P['c']=P['c']+d
    r.eyes=[(c+d,n,k) for c,n,k in r.eyes]; return r
def one(a):   # (personagem, passo, anda?, respiro, direção[, pose[, olhos: 1 fechado, 2 dor, 3 alegre[, comemoração[, gestos]]]])
    f,ph,w,t,y=a[:5]; p=a[5] if len(a)>5 else None; FESTA[0]=a[7] if len(a)>7 else None; GESTO.clear(); GESTO.update(a[8] if len(a)>8 and a[8] else {}); TAM[0]=ESCALA[f.__name__] if ESC==1 else 1.0
    PASSADA[0]=1 if p or not w else 1.12 if w>1.2 else 1.5; alto=0
    if p: pose(*p); alto=p[1][2] if p[1][2]>1.6 else 0
    elif w>1.2: pose((-.15,sin(ph)*.05,sin(ph)*.05),(0,0,0),(1-.05*cos(2*ph),1.05-.05*cos(2*ph),1+.07*cos(2*ph))); alto=2.2*abs(cos(ph))   # corrida: inclinado, passada longa e um salto entre elas
    elif w: pose((-.05,sin(ph)*.045,0),(0,0,0),(1-.03*cos(2*ph),1,1+.045*cos(2*ph)))         # o passo tem peso: o corpo balança e amassa
    else: k=sin(t); pose((0,0,0),(0,0,0),(1-.018*k,1-.018*k,1+.032*k))                         # respira
    r=f(ph,w,t); r=r if f.__name__ in VOA or a[0].__name__ in('tiritao','miudo','nanquim') and p and alto else planta(r,alto*ESC)
    return render(r,y*pi/4,a[6] if len(a)>6 else 0,GESTO.get('boca',False))
if __name__=='__main__':
    fs=[globals()[n] for n in sys.argv[1:]]; J=[(f,0,0,0,y) for f in fs for y in(0,1,2,4,7)]
    with Pool(4) as p: S=p.map(one,J)
    im=Image.new('RGB',(CELL*len(fs),CELL*5),(150,170,130))
    for k,s in enumerate(S): q=Image.fromarray(s); im.paste(q,(k//5*CELL,k%5*CELL),q)
    im.resize((im.width*2,im.height*2),0).save('folha.png')
