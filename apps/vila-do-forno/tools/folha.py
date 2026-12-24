# um quadro de sprite; `python3 folha.py nome nome...` monta folha.png para conferir depressa
import sys; from gente import *
from multiprocessing import Pool
def pose(r=(0,0,0),d=(0,0,0),e=(1,1,1)): POSE[0],POSE[1],POSE[2]=r,d,e
def one(a):   # (personagem, passo, anda?, respiro, direção[, pose[, olhos: 1 fechado, 2 dor, 3 alegre[, comemoração[, gestos]]]])
    f,ph,w,t,y=a[:5]; p=a[5] if len(a)>5 else None; FESTA[0]=a[7] if len(a)>7 else None; GESTO.clear(); GESTO.update(a[8] if len(a)>8 and a[8] else {}); TAM[0]=ESCALA[f.__name__] if ESC==1 else 1.0
    if p: pose(*p)
    elif w>1.2: pose((-.15,sin(ph)*.05,sin(ph)*.05),(0,0,2.4*abs(cos(ph))),(1-.05*cos(2*ph),1.05-.05*cos(2*ph),1+.07*cos(2*ph)))   # corrida: inclinado, passada longa e um salto entre elas
    elif w: pose((-.05,sin(ph)*.045,0),(0,0,0),(1-.03*cos(2*ph),1,1+.045*cos(2*ph)))         # o passo tem peso: o corpo balança e amassa
    else: k=sin(t); pose((0,0,0),(0,0,0),(1-.018*k,1-.018*k,1+.032*k))                         # respira
    return render(f(ph,w,t),y*pi/4,a[6] if len(a)>6 else 0,GESTO.get('boca',False))
if __name__=='__main__':
    fs=[globals()[n] for n in sys.argv[1:]]; J=[(f,0,0,0,y) for f in fs for y in(0,1,2,4,7)]
    with Pool(4) as p: S=p.map(one,J)
    im=Image.new('RGB',(CELL*len(fs),CELL*5),(150,170,130))
    for k,s in enumerate(S): q=Image.fromarray(s); im.paste(q,(k//5*CELL,k%5*CELL),q)
    im.resize((im.width*2,im.height*2),0).save('folha.png')
