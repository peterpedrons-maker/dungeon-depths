"""O nome na grade do JOGO: 1 pixel do logo = 1 pixel do jogo (280 linhas). Sem degradê automático, sem meio-tom, sem redimensionar."""
import numpy as np
from PIL import Image
from x import grade
from z import h
C=dict(topo='#fff0c4',ouro='#efcd8c',esq='#ebe1cc',alta='#d0c6b3',baixa='#b9afa3',dir='#918989',pe='#7a7278',g1='#4b4653',g2='#383440',g3='#27242e',borda='#07060b',fenda='#554e58')
g,_=grade(); K=3
def D(m,dy,dx):
    r=np.zeros_like(m); H,W=m.shape; r[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=m[max(0,-dy):H+min(0,-dy),max(0,-dx):W+min(0,-dx)]; return r
def faz(K=3,com_borda=True):
    b=np.kron(g,np.ones((K,K),bool)); H,W=b.shape; m=np.zeros((H+8,W+4),bool); m[2:2+H,2:2+W]=b
    # o gancho do Ç, à mão (a grade grossa o deixava torto)
    gx={3:[(12,18),(12,18),(12,19),(13,20),(12,20),(9,19),(9,18)],2:[(8,12),(8,12),(9,13),(8,13),(6,12)],1:[(4,6),(4,7),(3,6)]}[K]
    cx=2+K*65; m[2+K*13:]=False
    for y,(a,z) in enumerate(gx): m[2+K*13+y,cx+a:cx+z]=True
    o=np.zeros((*m.shape,4),np.uint8); Y,X=np.mgrid[0:m.shape[0],0:m.shape[1]]
    def p(s,c): o[s]=(*h(C[c]),255)
    # a luz muda de tom numa linha quebrada, em blocos, como pedra lascada
    q=np.array([0,0,0,1,1,1,1,0,0,-1,-1,-1,0,0,1,1,2,2,1,1,0,0,0])[X//2%23]
    p(m,'alta'); p(m&(Y>=2+K*8-1+(q if K==3 else 0)),'baixa')
    U,B,L,R=D(m,1,0),D(m,-1,0),D(m,0,1),D(m,0,-1)
    p(m&~R,'dir'); p(m&~L,'esq'); p(m&~B,'pe'); (p(m&~D(m,2,0)&U,'ouro') if K>1 else 0); p(m&~U,'topo')
    # as rachaduras: caminhos de pixel, um de cada vez (x, y no logo; cada letra: baixo, esquerda, direita)
    def fenda(x,y,cam):
        s=[(x,y)]
        for c in cam:
            x+={'d':0,'e':-1,'r':1,'E':-1,'R':1}[c]; y+={'d':1,'e':1,'r':1,'E':0,'R':0}[c]; s.append((x,y))
        for x,y in s:
            if m[y,x]: o[y,x]=(*h(C['fenda']),255)
        for x,y in s:
            if (x,y+1) not in s and tuple(o[y+1,x][:3]) in (h(C['alta']),h(C['baixa'])): o[y+1,x]=(*h(C['esq']),255)
    if K==3:
        fenda(32,27,'eEeddedd'); fenda(94,13,'eEeddedrd'); fenda(110,27,'RrRRrdr'); fenda(197,13,'rRrddrdde'); fenda(262,32,'eEedded')
    f=np.zeros_like(o); t=m.copy(); F={3:4,2:3,1:1}[K]
    for k in range(F,0,-1): s=D(m,k,0); f[s]=(*h(C['g1' if k==1 else 'g3' if k==F else 'g2']),255); t|=s
    v=t.copy()
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)): v|=D(t,dy,dx)
    r=np.zeros_like(o); 
    if com_borda: r[v]=(*h(C['borda']),255)
    r[t]=f[t]; r[m]=o[m]
    a=r[...,3]>0; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; return r[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
def im(K): return Image.fromarray(faz(K))
if __name__=='__main__':
    for K in(3,2,1):
        r=faz(K); a=r[...,3]>0; print(K,r.shape,'cores',len(np.unique(r[a],axis=0))); np.save(f'px{K}.npy',r)
    f=Image.new('RGB',(1925,900),h('#17151f')); y=20
    for K,z in((3,7),(2,7),(1,7)):
        l=im(K); l=l.resize((l.width*z,l.height*z),0); f.paste(l,(30,y),l); y+=l.height+20
    f.save('px.png')
