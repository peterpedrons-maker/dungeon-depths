# Depois de refazer os retratos: acha onde fica o rosto de cada Feito (pelos olhos) e a altura dele na luta, e escreve ROSTO em src/ui.js e TOPO em src/regras.js. Uso: ESC=2 python3 rostos.py
import re,os,sys; os.environ['ESC']='2'
from folhas import *
def acha(f):
    pose(); y=(.62 if f.__name__ in('lumari','luzerna') else .9)*pi/4; r=f(0,0,0); c_,s_=cos(y),sin(y); V=np.array([[c_,s_,0],[s_*sin(PH),-c_*sin(PH),cos(PH)],[-s_*cos(PH),c_*cos(PH),sin(PH)]]); o=[V@c for c,n,k in r.eyes if k not in('blush','nose','smile','mouth')]; q=np.mean(o,0); d=np.linalg.norm(np.array(o[0])-np.array(o[1])); m=np.mean([(V@c)[1] for c,n,k in r.eyes if k in('nose','smile','mouth')] or [q[1]-6]); return CELL/2+q[0]-5,GY-(q[1]*.72+m*.28)-3
if __name__=='__main__':
    im=np.array(Image.open('../public/retratos.png').convert('RGBA'))[...,3]>0; ac=np.array(Image.open('../public/acoes.png').convert('RGBA'))[...,3]>0; R=[]; T=[]
    for i,f in enumerate(BICHOS):
        x,y=acha(f); L=60 if f.__name__ in('tiritao','miudo','nanquim') else 50 if FOLHAS and f.__name__ in('rosacea','lazuli','trovisco','fornalho','remanso','trovelao','carvalhao','luzerna','fogareu','galhardo','quebranoz','axolume','taboruga','jacandil','libelim','sapolume','lodim','solvitral','maresia','trovaurora','vulcasco','matriarvo','estelume','escafolume','jacandeia','caramparina') else 46; R.append([round(x),round(y),L]); T.append(int(82-np.nonzero(ac[i*96:i*96+96,:96].any(1))[0].min()))
    p='../src/ui.js'; s=open(p).read(); s=re.sub(r'const ROSTO = \[\[.*?\]\];','const ROSTO = '+repr(R)+';',s); open(p,'w').write(s); p='../src/regras.js'; s=open(p).read(); s=re.sub(r'const TOPO = \[.*?\];','const TOPO = '+repr(T)+';',s); open(p,'w').write(s); print(R,T)
