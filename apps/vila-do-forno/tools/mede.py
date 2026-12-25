# Confere a régua dos tamanhos (ESCALA, em gente.py): mede cada figura parada, em pixels do mapa. Uso: python3 mede.py
import numpy as np; from PIL import Image
from gente import FOLHAS
def caixa(im,l,c=8,C=96,ds=(0,1,2)):
    r=[]
    for d in ds: a=np.array(im.crop((c*C,(l*8+d)*C,c*C+C,(l*8+d)*C+C)))[...,3]>0; y,x=np.nonzero(a); r.append((x.max()-x.min()+1,y.max()-y.min()+1,a.sum()))
    return np.mean(r,0)
if __name__=='__main__':
    ruim=[]
    for n,fs in FOLHAS.items():
        im=Image.open(f'../public/{n}.png')
        for l,f in enumerate(fs):
            w,h,a=caixa(im,l); a**=.5; k='gente' if n in('gente','gente2','gente3') else 'chefe' if f.__name__ in('tiritao','miudo','nanquim') else 'broto' if f.__name__=='medulume' else 'moço' if n in('mato4','mato5','feitos4') or n!='mato' and l%2 and f.__name__!='bicatoco' else 'broto'
            ok={'gente':(46 if f.__name__ in('ola','nina','pavio') else 52)<=h<=63,'broto':h<=47 and 25<=a<=30,'moço':h<=(58 if n=='feitos4' else 52) and 27<=a<=33,'chefe':h<=78}[k]; print(f'{f.__name__:11}{k:6} larg {w:3.0f}  alt {h:3.0f}  corpo {a:3.0f}  {"" if ok else "FORA DO PADRÃO"}'); ok or ruim.append(f.__name__)
    print('fora do padrão:',ruim or 'ninguém'); raise SystemExit(bool(ruim))
