import math
import numpy as np
from PIL import Image, ImageDraw
# as letras seguem a escrita da Casa: moldura aberta, traço de ponto a ponto na grade 3x3, ponto quadrado. Uma cor, sem relevo nem brilho.
L={'S':([[(2,0),(0,0),(0,1),(2,1),(2,2),(0,2)]],[(2,0),(0,2)]),
   'E':([[(2,0),(0,0),(0,2),(2,2)]],[(1,1)]),
   'N':([[(0,2),(0,0)],[(2,0),(2,2)],[(0,0),(2,2)]],[(0,0),(2,2)]),
   'T':([[(0,0),(2,0)],[(1,0),(1,2)]],[(1,2)]),
   'C':([[(2,0),(0,0),(0,2),(2,2)]],[(1,2.95)]),
   'A':([[(1,0),(0,2),(2,2),(1,0)]],[(1,0),(0,2),(2,2)]),
   '.':([],[(0,2)]),'o':([],[(1,1)])}
S=4
def mao(a,seed,n=1.1):
    """a borda de coisa cortada à mão: entorta devagar, lasca aqui e ali"""
    H,W=a.shape; rng=np.random.default_rng(seed)
    def ruido(p):
        g=rng.random((H//p+3,W//p+3))*2-1; i=Image.fromarray(np.float32(g)).resize((W+2*p,H+2*p),Image.BICUBIC); return np.asarray(i)[:H,:W]
    dx,dy=ruido(26*S//2)*n*S*.8+ruido(6*S)*n*S*.35, ruido(26*S//2)*n*S*.8+ruido(6*S)*n*S*.35
    Y,X=np.mgrid[0:H,0:W]; return a[np.clip(Y+dy,0,H-1).astype(int),np.clip(X+dx,0,W-1).astype(int)]
def pinta(items,W,H,c,w,p,seed=1,n=1.1):
    """items = (letra, x, y) do canto; c = passo da grade; w = traço; p = lado do ponto"""
    im=Image.new('L',(W*S,H*S)); ac=Image.new('L',(W*S,H*S))
    for ch,x,y in items:
        d=ImageDraw.Draw(im); tr,pt=L[ch]; P=lambda q:((x+q[0]*c)*S,(y+q[1]*c)*S); r=w*S/2
        for t in tr:
            for a,b in zip(t,t[1:]):
                (ax,ay),(bx,by)=P(a),P(b)
                if ax==bx or ay==by: d.rectangle([min(ax,bx)-r,min(ay,by)-r,max(ax,bx)+r,max(ay,by)+r],fill=255)
                else: d.line([(ax,ay),(bx,by)],fill=255,width=round(w*S)); 
        dd=ImageDraw.Draw(ac) if ch in '.o' else d
        for q in pt: (ax,ay)=P(q); h=p*S/2*(1.18 if ch in '.o' else 1); dd.rectangle([ax-h,ay-h,ax+h,ay+h],fill=255)
    f=lambda i,s: np.asarray(Image.fromarray(mao(np.asarray(i),s,n)).resize((W,H),Image.BOX))>127
    return f(im,seed),f(ac,seed+1)
def cor(m,W,H,fg,ac,bg):
    a=np.zeros((H,W,3),np.uint8)+np.array(bg,np.uint8) if bg is not None else None
    a[m[0]]=fg; a[m[1]]=ac; return Image.fromarray(a)
OSSO=(236,226,203); BRASA=(232,104,38); PRETO=(12,10,14)
def linha(c=17,w=7,p=13,gap=17):
    x=20; it=[]
    for ch in 'SENTENCA.': 
        it.append((ch,x,20)); x+=2*c+gap+ (w if ch!='C' else w-1)
    W=x-2*c-gap+6; H=20+3*c+22; return it,W,H,c,w,p
def quadro(c=17,w=7,p=13,gap=20):
    it=[]; a=2*c+gap+w
    for i,ch in enumerate('SENTENCAo'): it.append((ch,22+(i%3)*a,22+(i//3)*(a+ (2 if i>5 else 0))))
    W=22*2+2*a+2*c; return it,W,W+14,c,w,p
if __name__=='__main__':
    k=3; f=Image.new('RGB',(1640,860),PRETO)
    it,W,H,*g=linha(); A=cor(pinta(it,W,H,*g,seed=4),W,H,OSSO,BRASA,PRETO); print(A.size); A.save('uA.png'); A=A.resize((W*k,H*k),0); f.paste(A,((1640-A.width)//2,10))
    it,W,H,*g=quadro(); Q=cor(pinta(it,W,H,*g,seed=6),W,H,OSSO,BRASA,PRETO); print(Q.size); Q.save('uB.png'); Q=Q.resize((W*k,H*k),0); f.paste(Q,(120,290))
    Q2=cor(pinta(it,W,H,*g,seed=6),W,H,PRETO,PRETO,BRASA).resize((W*2,H*2),0); f.paste(Q2,(800,330)); f.save('u.png')
