# O TAMANHO DO PASSO de cada figura: quantos pontos o pé do chão recua por quadro, de perfil (python3 passos.py → src/ui/passos.json). O jogo anda com esse ritmo, para o pé não escorregar.
import json,os,numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); C=96; T={}
def pes(a): # os trechos do desenho que encostam no chão
    y,x=np.nonzero(a); b=y.max(); r=np.unique(x[y>=b-2]); return [q.mean() for q in np.split(r,np.where(np.diff(r)>2)[0]+1) if len(q)>1]
def mede(im,l,quadros,s): # s = para que lado o pé recua
    d=[]; Q=[im[l*C:l*C+C,c*C:c*C+C] for c in quadros]
    for a,b in zip(Q,Q[1:]+Q[:1]):
        e=[(q-p)*s for p in pes(a) for q in pes(b) if .8<(q-p)*s<11]
        if e: d.append(min(e,key=lambda v:abs(v-4.5)))
    return round(float(np.median(d)),2) if len(d)>2 else None
for i,n in enumerate(['gente','feitos1','feitos2','feitos3','mato','mato2','mato3','gente2','mato4','gente3','mato5','feitos4']):
    im=np.array(Image.open(f'../public/{n}.png'))[...,3]>127
    for f in range(im.shape[0]//C//8): v=[np.mean([q for q in(mede(im,f*8+2,c,-1),mede(im,f*8+6,c,1)) if q] or [3.5]) for c in(range(8),range(13,21))]; T[i*6+f]=[round(float(q),1) for q in v]
m=max(T); json.dump([T.get(k,[4,5.5]) for k in range(m+1)],open('../src/ui/passos.json','w'),separators=(',',':')); print(T)
