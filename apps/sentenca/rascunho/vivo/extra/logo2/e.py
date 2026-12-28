import math, glob, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from d import letras, halo, h, BG, R
def tri(N,cx,top,base,meia,esp,ponta):
    S=8; im=Image.new('L',(N*S,N*S)); d=ImageDraw.Draw(im); T,A,B=(cx*S,top*S),((cx-meia)*S,base*S),((cx+meia)*S,base*S)
    for a,b in((T,A),(T,B),(A,B)): d.line([a,b],fill=255,width=round(esp*S))
    L=np.asarray(im.resize((N,N),Image.BOX))>118; o={}
    for j in range(N):
        for i in range(N):
            if L[j,i]: o[(i,j)]=h('#ffb347') if j<base-esp/2-.5 else h('#f3a03a')
    for (px,py),r,cs in((A,ponta,('#fff0b8','#ffd36b')),(B,ponta,('#fff0b8','#ffd36b')),(T,ponta*1.2,('#fff8e4','#ff7a2a'))):
        px/=S;py/=S
        for j in range(N):
            for i in range(N):
                q=math.hypot(i+.5-px,j+.5-py)
                if q<=r: o[(i,j)]=h(cs[0] if q<r*.52 else cs[1])
    return o
def fina():
    """a face do ícone do jogo (52 px): pedra escura, moldura dupla de ouro, losangos nos cantos, os tracinhos"""
    N=52; a=np.zeros((N,N,3)); rng=np.random.default_rng(5); m=rng.random((14,14))
    for j in range(N):
        for i in range(N):
            b=min(i,j,N-1-i,N-1-j); a[j,i]=h('#352b49') if m[j//4,i//4]>.72 else h('#2b2340')
            if b==0: a[j,i]=h('#6d5f92') if (j==0 or i==0) else h('#171226')
            if b==1 and not(j==1 or i==1): a[j,i]=h('#1e182e')
    q=5; Z=N-1-q; O,E=h('#ffd36b'),h('#c08a38')
    for i in range(q,Z+1): a[q,i]=O; a[Z,i]=E; a[i,q]=O; a[i,Z]=E
    for i in range(q+3,Z-2):
        for (y,x) in((q+3,i),(i,q+3)): a[y,x]=h('#7a5626')
        for (y,x) in((Z-3,i),(i,Z-3)): a[y,x]=h('#55391c')
    for t in(N//2-5,N//2+4):
        for k in(2,3,4): a[k,t]=E; a[N-1-k,t]=E; a[t,k]=E; a[t,N-1-k]=E
    for cy in(q,Z):
        for cx in(q,Z):
            for j in range(-3,4):
                for i in range(-3,4):
                    s=abs(i)+abs(j)
                    if s<=3: a[cy+j,cx+i]=h('#fff0b0') if s==0 else O if s==1 else h('#e0a440') if s==2 else h('#8a5c22')
    g=tri(N,N/2,14.5,37.5,12.5,4.2,3.9)
    for (i,j) in list(g):
        for u in(-1,0,1):
            for v in(-1,0,1):
                if (i+u,j+v) not in g: a[j+v,i+u]=h('#0e0914')
    for (i,j),c in g.items(): a[j,i]=c
    return Image.fromarray(np.uint8(a))
def grossa():
    """a mesma face no pixel das letras (13 x 13)"""
    M=['YooooooooooYx','o...........d','o.....r.....d','o.....r.....d','o....g.g....d','o....g.g....d','o...g...g...d','o...g...g...d','o..g.....g..d','o..ygggggy..d','o...........d','o...........d','Yddddddddddd.']
    M=['YoooooooooooY','o,,,,,,,,,,,d','o,...rrr...,d','o,...rRr...,d','o,...g.g...,d','o,..gg.gg..,d','o,..g...g..,d','o,.gg...gg.,d','o,yy.....yy,d','o,yygggggyy,d','o,.........,d','o,,,,,,,,,,,d','YdddddddddddY']
    c={'Y':'#ffe9a8','o':'#e6b04a','d':'#a8742c','.':'#2b2340',',':'#382e4e','r':'#ff7a2a','R':'#fff3cf','g':'#ffb347','y':'#ffd36b'}
    a=np.zeros((13,13,3),np.uint8)
    for j,l in enumerate(M):
        for i,s in enumerate(l): a[j,i]=h(c[s])
    return Image.fromarray(a)
def monta(t,k=12):
    x0,y0=3*k,8*k; im=Image.new("RGB",(66*k+25*k,25*k),BG); D=(grossa if t==1 else fina)(); D=D.resize((13*k,13*k),0)
    dx,dy=x0+68*k,y0-1*k; im=halo(im,dx+6.5*k,dy+5*k,12*k,1,k//2)
    letras(im,x0,y0,k,quente=22); d=ImageDraw.Draw(im)
    for o,c in((2,'#05040a'),(1,'#2a2232')): d.rectangle([dx+k,dy+o*k,dx+14*k-1,dy+(13+o)*k-1],fill=h(c))
    im.paste(D,(dx,dy)); return im
if __name__=='__main__':
    F=[g for g in glob.glob(R+'**/mdd-pixel.otf',recursive=True) if 'node_modules' not in g][0]; fo=lambda n: ImageFont.truetype(F,n)
    f=Image.new('RGB',(1540,680),BG); d=ImageDraw.Draw(f); y=20; d.text((1260,16),'pequeno, na Steam',font=fo(24),fill=(150,140,130))
    for n in(1,2):
        o=monta(n); o.save(f'p{n}.png'); f.paste(o,(110,y)); d.text((40,y+50),str(n),font=fo(56),fill=(255,176,80))
        bb=o.convert('L').point(lambda v:255 if v>60 else 0).getbbox(); c=o.crop((bb[0]-10,bb[1]-10,bb[2]+10,bb[3]+10)); yy=y+75
        for lg in(231,120):
            p=c.resize((lg-14,round(c.height*(lg-14)/c.width)),Image.LANCZOS); hh=round(lg*87/231); q=Image.new('RGB',(lg,hh),(14,12,18)); q.paste(p,((lg-p.width)//2,(hh-p.height)//2)); f.paste(q,(1260,yy)); yy+=hh+24
        y+=320
    f.save('folha3.png')
