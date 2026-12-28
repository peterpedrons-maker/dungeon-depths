import numpy as np, re, math
from PIL import Image, ImageDraw
SS=8; HH=118
rng=np.random.default_rng(4)
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def tela(w,h): 
    im=Image.new('L',(w*SS,h*SS)); return im,ImageDraw.Draw(im)
def P(d,pts): d.polygon([(x*SS,y*SS) for x,y in pts],fill=255)
def R(d,x0,y0,x1,y1): P(d,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
def arco(d,cx,cy,rx,ry,a0,a1,w0,w1=None,n=60,horiz=None):
    """arco de grossura variável: grosso de lado, fino em cima (contraste romano) quando horiz é dado"""
    out=[];inn=[]
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n); c,s=math.cos(a),math.sin(a)
        w=w0 if horiz is None else horiz+(w0-horiz)*abs(c)**1.3
        out.append((cx+rx*c,cy+ry*s)); inn.append((cx+(rx-w)*c,cy+(ry-w)*s))
    P(d,out+inn[::-1])
H=44
def letras(serif):
    """devolve (máscara das letras, máscara do triângulo, vértices)"""
    W=520; im,d=tela(W,HH); y0=36; y1=y0+H; x=40
    g=9 if serif else 10; f=4 if serif else 9; s=3.2
    def haste(xa,ya=y0,yb=y1,w=g):
        R(d,xa,ya,xa+w,yb)
        if serif:
            for yy,sg in ((ya,1),(yb,-1)):
                P(d,[(xa-s,yy),(xa+w+s,yy),(xa+w+s,yy+sg*1.6),(xa+w,yy+sg*4.5),(xa,yy+sg*4.5),(xa-s,yy+sg*1.6)])
    def S(x):
        w=27; r=(H/2+f/2)/2; cy0=y0+r; cy1=y1-r
        if serif:
            arco(d,x+w/2-.5,cy0,w/2-1,r,95,318,g*.95,horiz=f); arco(d,x+w/2,cy1,w/2,r,-85,122,g,horiz=f)
            P(d,[(x+3.5,cy0+3),(x+9.5,cy0+2),(x+w-3.5,cy1-3),(x+w-9.5,cy1-2)])
            P(d,[(x+w-7,y0+2.2),(x+w-2,y0),(x+w-2,y0+13),(x+w-3.6,y0+13)]); P(d,[(x+1,y1-13),(x+2.6,y1-13),(x+9,y1-4.5),(x+8,y1-1.2),(x+1,y1-.2)])
        else:
            arco(d,x+w/2,cy0,w/2,r,90,330,g); arco(d,x+w/2,cy1,w/2,r,-90,150,g)
        return w
    def Ee(x):
        w=25; haste(x); m=(y0+y1)/2
        R(d,x,y0,x+w,y0+f); R(d,x,y1-f,x+w,y1); R(d,x,m-f/2,x+w-5,m+f/2)
        if serif:
            P(d,[(x+w-5,y0+f),(x+w,y0),(x+w,y0+11),(x+w-1.6,y0+11)]); P(d,[(x+w-5,y1-f),(x+w+1.5,y1),(x+w+1.5,y1-12),(x+w,y1-12)])
            P(d,[(x+w-9,m-f/2),(x+w-5,m-6),(x+w-5,m+6),(x+w-9,m+f/2)])
        return w
    def N(x):
        w=33; v=f+.8 if serif else g
        haste(x,w=v); haste(x+w-v,w=v); P(d,[(x-(2 if serif else 0),y0),(x+g+1,y0),(x+w,y1),(x+w-g-1,y1)]); return w
    def T(x):
        w=33; R(d,x,y0,x+w,y0+f); haste(x+w/2-g/2,y0+(0 if not serif else 1))
        if serif:
            P(d,[(x,y0),(x+5,y0+f),(x+1.6,y0+12),(x,y0+12)]); P(d,[(x+w,y0),(x+w-5,y0+f),(x+w-1.6,y0+12),(x+w,y0+12)])
        return w
    def C(x):
        w=36; 
        if serif:
            arco(d,x+w/2+1,(y0+y1)/2,w/2+1,H/2,62,308,g+1.5,horiz=f)
            P(d,[(x+w-9,y0+3.4),(x+w-2,y0),(x+w-2,y0+14.5),(x+w-3.6,y0+14.5)]); P(d,[(x+w/2+8,y1-4.6),(x+w-5,y1-7.5),(x+w-.5,y1-13),(x+w+.8,y1-12),(x+w-3.5,y1-4.5),(x+w/2+9,y1-.6)])
        else: arco(d,x+w/2,(y0+y1)/2,w/2,H/2,42,318,g)
        cx=x+w/2+1; R(d,cx-2,y1-2,cx+2,y1+5); arco(d,cx,y1+8.5,7,5.5,-90,120,4)
        return w
    gap=9 if serif else 8
    for L in (S,Ee,N,T,Ee,N,C): x+=L(x)+gap+(1 if serif else 0)
    tri,t=tela(W,HH); x-=2; bw=44; top=(x+bw/2+3,y0+4); a=(x+6,y1-5); b=(x+bw,y1-5)
    w=4.6
    def linha(p,q):
        dx,dy=q[0]-p[0],q[1]-p[1]; n=math.hypot(dx,dy); nx,ny=-dy/n*w/2,dx/n*w/2
        P(t,[(p[0]+nx,p[1]+ny),(q[0]+nx,q[1]+ny),(q[0]-nx,q[1]-ny),(p[0]-nx,p[1]-ny)])
    linha(top,a);linha(top,b);linha(a,b)
    for p in (a,b): t.ellipse([(p[0]-6)*SS,(p[1]-6)*SS,(p[0]+6)*SS,(p[1]+6)*SS],fill=255)
    fin=lambda i:(np.asarray(i.resize((W,HH),Image.BOX))>120)
    return fin(im),fin(tri),(top,a,b)
def dist(m,n=8):
    d=np.zeros(m.shape); e=m.copy()
    for k in range(n):
        d+=e; p=np.pad(e,1); e=p[1:-1,1:-1]&p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]
    return d
def borra(x,k):
    for _ in range(3):
        for ax in (0,1):
            c=np.cumsum(np.pad(x,[(k+1,k) if i==ax else (0,0) for i in (0,1)],mode='edge'),axis=ax)
            x=(np.take(c,range(2*k+1,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-2*k-1),ax))/(2*k+1)
    return x
PED=np.array([[34,29,40],[62,54,62],[98,86,84],[142,127,113],[186,171,146],[222,210,182],[247,240,218]],float)
BRA=np.array([[60,24,20],[122,44,22],[186,78,26],[232,124,36],[255,176,80],[255,222,140],[255,246,210]],float)
def desenha(serif):
    L,T,(top,a,b)=letras(serif); h,w=L.shape; Y,X=np.mgrid[0:h,0:w]
    if serif: # lascas nas quinas
        pass
    img=np.zeros((h,w,3))+np.array([6,5,9])
    fx,fy=top[0],top[1]-4
    r=np.hypot(X-fx,(Y-fy)*1.15); luz=np.exp(-r/60)
    def pinta(M,rampa,base,rel,calor):
        d=dist(M,6); D=borra(np.minimum(d,5.),1); gy,gx=np.gradient(D)
        lx,ly=(fx-X),(fy-Y); n=np.hypot(lx,ly)+1; q=np.clip(luz*1.6,0,1)
        dx=lx/n*q+(-.35)*(1-q); dy=ly/n*q+(-.9)*(1-q)
        s=-(gx*dx+gy*dy)
        rui=borra(rng.random((h,w)),1)-.5
        v=base+rel*s+rui*.34+(-.05)*(Y-36)/44
        idx=np.clip(np.floor(v*6+(B4[Y%4,X%4]-.5)*.62+.42),0,6).astype(int)
        c=rampa[idx]
        if calor: 
            k=np.clip(luz*1.25,0,.8)[...,None]; k=np.floor(k*6+B4[Y%4,X%4][...,None])/6
            c=c*(1-k)+(c*np.array([1.12,.80,.50]))*k
        img[M]=c[M]
    # sombra projetada, para longe do fogo
    U=L|T; som=np.zeros_like(U)
    for k in range(1,4): som|=np.roll(np.roll(U,k,0),-1 if k>1 else 0,1)
    img[som&~U]=[26,20,32]
    pinta(L,PED,.60,.42,True); pinta(T,BRA,.60,.30,False)
    # a brasa: chama em pixel
    im=Image.fromarray(np.uint8(np.clip(img,0,255))); dr=ImageDraw.Draw(im)
    x0,y0=round(top[0]),round(top[1])
    for esc,cor in ((1.0,(214,72,24)),(.72,(255,138,40)),(.45,(255,206,96)),(.2,(255,246,214))):
        pts=[]
        for i in range(41):
            u=i/40; larg=7*esc*math.sin(math.pi*min(1,u*1.08))**.8*(1-u*.35); pts.append((x0+larg+2.2*esc*math.sin(u*4),y0+5-u*21*esc))
        for i in range(40,-1,-1):
            u=i/40; larg=7*esc*math.sin(math.pi*min(1,u*1.08))**.8*(1-u*.35); pts.append((x0-larg+2.2*esc*math.sin(u*4),y0+5-u*21*esc))
        dr.polygon(pts,fill=cor)
    img=np.asarray(im).astype(float); viz=(img.sum(2)<40)
    k=np.floor(np.clip(np.exp(-r/24)*1.15-.06,0,1)*9+B4[Y%4,X%4])/9
    img[viz]+= (k[...,None]*np.array([96,40,14]))[viz]
    xs=np.where(U.any(0))[0]; m=36
    img=img[:, max(0,xs[0]-m):xs[-1]+m]
    return Image.fromarray(np.uint8(np.clip(img,0,255)))
def atual():
    s=open('/home/user/dungeon-depths/apps/sentenca/src/ui/logo.ts',encoding='utf-8').read()
    return Image.open('/tmp/claude-0/s/744101831698/scratchpad/steam/d6/logo.png').convert('RGB').crop((150,100,1150,420))
if __name__=='__main__':
    from PIL import ImageFont
    F=(6,5,9); fo=lambda n: ImageFont.truetype('/home/user/dungeon-depths/apps/sentenca/dist-demo/fonts/mdd-pixel.otf',n)
    A=Image.new('RGB',(1000,320),F); a=atual(); A=a
    B,C=desenha(True),desenha(False); f=Image.new('RGB',(1720,1250),F); d=ImageDraw.Draw(f)
    linhas=[('ATUAL',A.resize((1180,378),0),A),('A',B.resize((B.width*3,B.height*3),0),B),('B',C.resize((C.width*3,C.height*3),0),C)]
    y=20; A=A.crop((40,70,1000,310)); linhas[0]=('ATUAL',A.resize((1132,283),0),a)
    for n,g,o in linhas:
        d.text((40,y+20),n,font=fo(56),fill=(255,176,80)); f.paste(g,(130 if n=='ATUAL' else 110,y+(90 if n=='ATUAL' else 30)))
        bb=o.convert('L').point(lambda v:255 if v>60 else 0).getbbox(); c=o.crop((max(0,bb[0]-6),max(0,bb[1]-6),bb[2]+6,bb[3]+6))
        yy=y+130
        for larg in (231,120):
            p=c.resize((larg-16,round(c.height*(larg-16)/c.width)),Image.LANCZOS); h=round(larg*87/231); q=Image.new('RGB',(larg,h),(14,12,18)); q.paste(p,((larg-p.width)//2,(h-p.height)//2)); f.paste(q,(1400,yy)); yy+=h+26
        y+=410
    d.text((1400,40),'na Steam, pequeno',font=fo(26),fill=(150,140,130)); f.save('folha.png')
