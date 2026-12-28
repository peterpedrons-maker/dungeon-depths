import re, math, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R='/home/user/dungeon-depths/apps/sentenca/'
G=re.findall(r"^  '([.\w]+)',",open(R+'src/ui/logo.ts',encoding='utf-8').read(),re.M)
G=[l[:66] for l in G]                       # só SENTENÇ: as letras de hoje, sem mexer
h=lambda c: tuple(int(c[i:i+2],16) for i in (1,3,5))
BG=h('#06050a')
def letras(im,x0,y0,k,quente=None):
    d=ImageDraw.Draw(im); at=lambda x,y: 0<=y<len(G) and 0<=x<len(G[0]) and G[y][x]!='.'
    r=lambda x,y,c: d.rectangle([x0+x*k,y0+y*k,x0+x*k+k-1,y0+y*k+k-1],fill=c)
    P=[(x,y) for y in range(len(G)) for x in range(len(G[0])) if at(x,y)]
    for x,y in P: r(x+1,y+2,h('#05040a'))
    for x,y in P: r(x+1,y+1,h('#2a2232'))
    for x,y in P:
        c=h('#f6eedc') if not at(x,y-1) else h('#8a8278') if not at(x,y+1) else h('#e8dfca') if not at(x-1,y) else h('#cfc6b2')
        if quente: # o reflexo da brasa, em degraus, só nas últimas letras
            q=round(max(0,1-(66-x)/quente)*4)/4*.55; w=(255,176,96); c=tuple(round(a*(1-q)+a*b/255*q*1.08) for a,b in zip(c,w)); c=tuple(min(255,v) for v in c)
        r(x,y,c)
LACA={'f':(h('#2b2340'),h('#332a4a')),'t':(h('#51466e'),h('#5b4f79')),'l':(h('#1a1528'),h('#1e182e'))}
AM={'c':h('#ffd36b'),'e':h('#c9903c'),'t':h('#d8a24a'),'l':h('#7a5424')}
LAT={'f':h('#e6b450'),'b':h('#fff0b0'),'s':h('#a8742c'),'t':h('#ffd980'),'l':h('#8a5c22')}
rng=np.random.default_rng(3)
def cubo(N,t,l,glifo):
    """o cubo dos ícones aprovados: frente, tampo e o lado esquerdo... aqui o lado DIREITO, para a face virar para o nome"""
    W=N+l+2; H=N+t+2; a=np.zeros((H,W,4),np.uint8); M=N-1; x,y=1,t+1; q=max(2,round(N*.1)); cap=max(1.6,N*.13)
    man=rng.random((H//3+2,W//3+2))
    def onde(i,j):
        if x<=i<=x+M and y<=j<=y+M: return 'f',i-x,j-y,0
        p=(y-j)/t
        if 0<p<=1:
            u=round(i-p*l-x)
            if 0<=u<=M: return 't',u,M*(1-p),y-j
        s=(i-x-M)/l
        if 0<s<=1:
            v=round(j+s*t-y)
            if 0<=v<=M: return 'l',M*(1-s),v,i-x-M
        return None
    for j in range(H):
        for i in range(W):
            o=onde(i,j)
            if not o:
                if any(onde(i+a_,j+b_) for a_,b_ in((1,0),(-1,0),(0,1),(0,-1))): a[j,i]=(*h('#08060c'),255)
                continue
            f,u,v,k=o; du,dv=min(u,M-u),min(v,M-v)
            if f=='f': cp=math.hypot(du,dv)<cap
            elif f=='t': cp=du+dv*.45<cap
            else: cp=dv+du*.3<cap
            if cp: c=LAT[f] if f!='f' else (LAT['b'] if (du==1 and dv==1 and u<M/2 and v<M/2) or (N<20 and du==0 and dv==0 and u<M/2 and v<M/2) else LAT['s'] if v>M/2 and dv==0 else LAT['f'])
            elif f=='f' and (((v==q or v==M-q) and q<=u<=M-q) or ((u==q or u==M-q) and q<=v<=M-q)): c=AM['c'] if (v==q or u==q) else AM['e']
            elif f=='f' and v==0: c=h('#8d7fae')
            elif f=='f' and u==0: c=h('#54487a')
            else:
                d=t if f=='t' else l
                w=u if f=='t' else v
                c=AM[f] if f!='f' and N>=20 and k in(2,d-2) and q<=w<=M-q else LACA[f][int(man[j//3,i//3]>.6)]
            a[j,i]=(*c,255)
    # o ACENDER aceso
    for (gx,gy),c in glifo(N).items(): a[y+gy,x+gx]=(*c,255)
    return Image.fromarray(a), (x,y)
def gl(esp,ponta,pequeno=False):
    def f(N):
        S=8; im=Image.new('L',(N*S,N*S)); d=ImageDraw.Draw(im); p=lambda a,b:((a)*N*S,(b)*N*S)
        T,A,B=p(.5,.24),p(.215,.745),p(.785,.745)
        for a,b in((T,A),(T,B),(A,B)): d.line([a,b],fill=255,width=round(esp*S))
        L=np.asarray(im.resize((N,N),Image.BOX))>118
        out={}
        for j in range(N):
            for i in range(N):
                if L[j,i]: out[(i,j)]=h('#ffb347') if j<N*.62 else h('#f09a34')
        def pt(P,r,cs):
            cx,cy=P[0]/S,P[1]/S
            for j in range(N):
                for i in range(N):
                    dd=math.hypot(i+.5-cx,j+.5-cy)
                    if dd<=r: out[(i,j)]=cs[0] if dd<r*.5 else cs[1]
        for P in(A,B): pt(P,ponta,(h('#ffe9a8'),h('#ffd36b')))
        pt(T,ponta*1.18,(h('#fff6dc'),h('#ff7a2a')))
        # contorno escuro: destaca o símbolo da pedra
        for (i,j) in list(out):
            for a,b in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
                out.setdefault((i+a,j+b),h('#120c18'))
        return out
    return f
def gl17(N):
    M=['.....rr.....','.....rr.....','....gggg....','....g..g....','...gg..gg...','...g....g...','..gg....gg..','yygggggggg yy'.replace(' ',''),'yygggggggggyy'[:12]]
    M=['.....rr.....','.....rr.....','.....gg.....','....g..g....','....g..g....','...g....g...','..g......g..','yyggggggggyy','yy........yy']
    c={'r':h('#ff8a3a'),'g':h('#ffb347'),'y':h('#ffd36b')}; w=len(M[0]); ox=(N-w)//2; oy=(N-len(M))//2
    o={(ox+i,oy+j):c[s] for j,l in enumerate(M) for i,s in enumerate(l) if s!='.'}
    o[(ox+5,oy)]=h('#fff0c0'); return o
def halo(im,cx,cy,r,forca=1,passo=4):
    a=np.asarray(im).astype(float); H,W=a.shape[:2]; Y,X=np.mgrid[0:H,0:W]; X=X//passo*passo; Y=Y//passo*passo
    k=np.floor(np.clip(1-np.hypot(X-cx,Y-cy)/r,0,1)*6+((X//passo+Y//passo)%2)*.5)/6
    return Image.fromarray(np.uint8(np.clip(a+k[...,None]*np.array([64,27,8])*forca,0,255)))
def monta(tipo,k=12):
    W,H=66*k+30*k,29*k; im=Image.new('RGB',(W,H),BG); x0,y0=3*k,12*k
    if tipo==1: N,t,l,u=16,3,3,k; g=gl17
    else: N,t,l,u=52,12,12,k//4 ; g=gl(4.4,4.3)
    D,_=cubo(N,t,l,g); D=D.resize((D.width*u,D.height*u),0)
    base=y0+11*k+ (k if tipo==1 else 2*u*3)       # o dado pousa um nada abaixo da linha das letras
    dx=x0+66*k+ (2*k); dy=base-D.height
    cx=dx+u+N*u/2; cy=dy+(t+1)*u+N*u*.3
    im=halo(im,cx,cy,15*k,1,k//2)
    letras(im,x0,y0,k,quente=22)
    som=Image.new('RGBA',D.size,(0,0,0,0)); som.putalpha(D.getchannel('A').point(lambda v:255 if v else 0)); s2=Image.new('RGBA',D.size,(*h('#05040a'),255)); im.paste(s2,(dx+k,dy+k),som.getchannel('A'))
    im.paste(D,(dx,dy),D); return im
if __name__=='__main__':
    F=[g for g in glob.glob(R+'**/mdd-pixel.otf',recursive=True) if 'node_modules' not in g][0]; fo=lambda n: ImageFont.truetype(F,n)
    f=Image.new('RGB',(1600,820),BG); d=ImageDraw.Draw(f); y=10
    d.text((1330,16),'pequeno, na Steam',font=fo(24),fill=(150,140,130))
    for n in(1,2):
        o=monta(n); o.save(f'm{n}.png'); print(o.size); f.paste(o,(110,y)); d.text((40,y+20),str(n),font=fo(56),fill=(255,176,80))
        bb=o.convert('L').point(lambda v:255 if v>60 else 0).getbbox(); c=o.crop((bb[0]-10,bb[1]-10,bb[2]+10,bb[3]+10)); yy=y+110
        for lg in(231,120):
            p=c.resize((lg-14,round(c.height*(lg-14)/c.width)),Image.LANCZOS); hh=round(lg*87/231); q=Image.new('RGB',(lg,hh),(14,12,18)); q.paste(p,((lg-p.width)//2,(hh-p.height)//2)); f.paste(q,(1330,yy)); yy+=hh+24
        y+=400
    f.save('folha2.png')
