import math, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from d import letras, halo, h, BG, R
N=52; CAL,SULCO=np.array(h('#f1ebd9'),float),np.array(h('#15110f'),float)
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def glifo(extra,esc=.43,cy=27.2):
    """o ACENDER do jogo (book/font.ts): três traços e um ponto quadrado em cada vértice, engordado como a cal da parede"""
    S=8; im=Image.new('L',(N*S,N*S)); d=ImageDraw.Draw(im); k=esc*S; L=34*k; X,Y=N/2*S,cy*S
    P=[(X,Y-L),(X-L,Y+L),(X+L,Y+L)]; lw=(3+5)*k+extra*2*S
    for a,b in((0,1),(1,2),(0,2)): d.line([P[a],P[b]],fill=255,width=round(lw))
    r=8.6*k+extra*S; q=2.2*k+extra*S*.6
    for x,y in P: d.rounded_rectangle([x-r,y-r,x+r,y+r],radius=q,fill=255)
    return np.asarray(im.resize((N,N),Image.BOX))>127
def parede(x0,y0,f='t_brick11.png'):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y0+N*2,x0:x0+N*2][::2,::2].copy()
    return a
def tile(modo,x0=0,y0=0,esc=.43,cy=27.2):
    a=parede(x0,y0); Y,X=np.mgrid[0:N,0:N]; rng=np.random.default_rng(9)
    # a luz de tocha do jogo: quente, mais forte no meio, em degraus pontilhados
    r=np.hypot(X-26,(Y-24))/38; l=np.floor(np.clip(1-r,0,1)*5+B[Y%4,X%4])/5
    lum=a.mean(2,keepdims=True); a=(lum*.72+a*.28)*(.88+.85*l)[...,None]*np.array([1.20,1.0,.78])
    s,c=glifo(1.25,esc,cy),glifo(0,esc,cy)
    a[s]=SULCO; 
    if modo=='cal':
        a[c]=CAL*np.array([1,.93,.80]); p=c&(rng.random((N,N))<.10); a[p]=h('#c8b48e')
        up=c&~np.roll(c,1,0); a[up]=h('#fff6df')
    else:
        a[c]=h('#ffe9a8'); up=c&~np.roll(c,-1,0); a[up]=h('#ffb54a'); a[c&(rng.random((N,N))<.14)]=h('#fffbe8')
        from PIL import ImageFilter
        g=np.asarray(Image.fromarray(np.uint8(c*255)).filter(ImageFilter.GaussianBlur(3.2))).astype(float)/255
        k=np.floor(np.clip(g*2,0,1)*5+B[Y%4,X%4])/5; m=~c; a[m]=(a+k[...,None]*np.array([150,62,14]))[m]
    return np.clip(a,0,255)
def borda(a,ouro):
    a=a.copy(); Z=N-1; b=4 # 4 px = um pixel das letras
    if ouro:
        for t in range(b):
            a[t,:]=h('#e6b04a'); a[:,t]=h('#e6b04a')
        for t in range(b): a[Z-t,:]=h('#a8742c'); a[:,Z-t]=h('#a8742c'); a[t,:]=h('#e6b04a')
        for y in(slice(0,b),slice(N-b,N)):
            for x in(slice(0,b),slice(N-b,N)): a[y,x]=h('#ffe9a8')
        a[b,b:N-b]=a[b,b:N-b]*.4; a[b:N-b,b]=a[b:N-b,b]*.4
    else:
        for t in range(2):
            f=1.55-.25*t; a[t,t:N-t]=np.minimum(255,a[t,t:N-t]*f+18); a[t:N-t,t]=np.minimum(255,a[t:N-t,t]*(f-.2)+10)
            a[Z-t,t:N-t]*=.5+.15*t; a[t:N-t,Z-t]*=.6+.15*t
    return a
def monta(v,k=12,x0_=0,y0_=0):
    x0,y0=3*k,8*k; im=Image.new('RGB',(66*k+25*k,25*k),BG)
    a=borda(tile('cal' if v<3 else 'fogo',x0_,y0_,*((.385,26.8) if v==1 else (.43,27.2))),v==1); D=Image.fromarray(np.uint8(a)).resize((13*k,13*k),0)
    dx,dy=x0+68*k,y0-1*k; im=halo(im,dx+6.5*k,dy+5*k,12*k,1 if v==3 else .6,k//2)
    letras(im,x0,y0,k,quente=22); d=ImageDraw.Draw(im)
    for o,c in((2,'#05040a'),(1,'#2a2232')): d.rectangle([dx+k,dy+o*k,dx+14*k-1,dy+(13+o)*k-1],fill=h(c))
    im.paste(D,(dx,dy)); return im
if __name__=='__main__':
    F=[g for g in glob.glob(R+'**/mdd-pixel.otf',recursive=True) if 'node_modules' not in g][0]; fo=lambda n: ImageFont.truetype(F,n)
    f=Image.new('RGB',(1540,960),BG); d=ImageDraw.Draw(f); y=10; d.text((1260,16),'pequeno, na Steam',font=fo(24),fill=(150,140,130))
    for n in(1,2,3):
        o=monta(n,12,300,205); o.save(f'q{n}.png'); f.paste(o,(110,y)); d.text((40,y+50+20),str(n),font=fo(56),fill=(255,176,80))
        bb=o.convert('L').point(lambda v:255 if v>60 else 0).getbbox(); c=o.crop((bb[0]-10,bb[1]-10,bb[2]+10,bb[3]+10)); yy=y+75
        for lg in(231,120):
            p=c.resize((lg-14,round(c.height*(lg-14)/c.width)),Image.LANCZOS); hh=round(lg*87/231); q=Image.new('RGB',(lg,hh),(14,12,18)); q.paste(p,((lg-p.width)//2,(hh-p.height)//2)); f.paste(q,(1260,yy)); yy+=hh+24
        y+=310
    f.save('folha4.png')
