import math, sys
import numpy as np
from PIL import Image, ImageDraw
from d import h, LACA, AM, LAT
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
H=72; V=20; B=16  # altura, haste, barra
def P(*p): return ('+',p)
def M(*p): return ('-',p)
def rc(a,b,c,d): return P((a,b),(c-1,b),(c-1,d-1),(a,d-1))
def quina(x,y,sx,sy,c): return M((x,y),(x+sx*(c-1),y),(x,y+sy*(c-1)))
m1=H//2-B//2; m2=m1+B
def S():
    w=54; return w,[rc(0,0,w,B),rc(0,0,V,m2),rc(0,m1,w,m2),rc(w-V,m1,w,H),rc(0,H-B,w,H),rc(w-V,0,w,B+8),rc(0,H-B-8,V,H),quina(0,0,1,1,8),quina(w-1,0,-1,1,8),quina(0,m2-1,1,-1,7),quina(w-1,m1,-1,1,7),quina(0,H-1,1,-1,8),quina(w-1,H-1,-1,-1,8)]
def E():
    w=48; return w,[rc(0,0,V,H),rc(0,0,w,B),rc(0,m1,w-7,m2),rc(0,H-B,w,H)]
def N():
    w=60; return w,[rc(0,0,V-1,H),rc(w-V+1,0,w,H),P((0,0),(V+2,0),(w-1,H-1),(w-V-3,H-1))]
def T():
    w=54; return w,[rc(0,0,w,B),rc(w//2-V//2,0,w//2+V//2,H)]
def C():
    w=54; return w,[rc(0,0,w,B),rc(0,0,V,H),rc(0,H-B,w,H),rc(w-V,0,w,B+8),rc(w-V,H-B-8,w,H),quina(0,0,1,1,8),quina(w-1,0,-1,1,8),quina(0,H-1,1,-1,8),quina(w-1,H-1,-1,-1,8),
       P((w//2-8,H-6),(w//2+10,H-6),(w//2+10,H+11),(w//2+1,H+21),(w//2-12,H+21),(w//2-8,H+11))]
def A():
    w=64; return w,[P((20,0),(43,0),(w-1,H-1),(w-22,H-1),(w-26,H-16),(25,H-16),(21,H-1),(0,H-1)),M((32,20),(37,H-31),(26,H-31))]
def AC():
    """o Acender: três traços e o ponto quadrado em cada ponta, com o peso das outras letras"""
    w=80; return w,[('t',((40,8),(9,H-10),(70,H-10)))]
def mascara(itens,W,Hh,y0):
    m=Image.new('L',(W,Hh)); d=ImageDraw.Draw(m)
    for x,(w,ops) in itens:
        for op,p in ops:
            q=[(x+a,y0+b) for a,b in p]
            if op=='+': d.polygon(q,fill=255)
            elif op=='-': d.polygon(q,fill=0)
            else:
                for i,j in((0,1),(1,2),(0,2)): d.line([q[i],q[j]],fill=255,width=13)
                for a,b in q: d.rectangle([a-10,b-10,a+9,b+9],fill=255)
    return np.asarray(m)>127
def corre(m,dy,dx,n):
    r=np.zeros(m.shape,int); viva=m.copy()
    for k in range(n):
        s=np.roll(np.roll(m,-dy*(k+1),0),-dx*(k+1),1); r+=viva; viva=viva&s
    return r
def desl(m,dy,dx): return np.roll(np.roll(m,dy,0),dx,1)
def pedra(m,y0,fendas,ouro=False,b=5):
    Hh,W=m.shape; Y,X=np.mgrid[0:Hh,0:W]; g=np.zeros((Hh,W,4),np.uint8)
    u,d_,l,r=(corre(m,*v,b+1) for v in((-1,0),(1,0),(0,-1),(0,1)))
    k=np.stack([u,l,r,d_]); q=k.argmin(0); mn=k.min(0)
    def pinta(s,c): g[s]=(*h(c),255)
    # a face: três tons de pedra, do alto para baixo, com a passagem pontilhada
    f=['#d9cfba','#c4bbaa','#aea69c'] if not ouro else ['#ffc65a','#f2a83a','#dc8a2c']
    t=np.clip((Y-y0)/H*2.6-.3,0,1.999); t=np.floor(t+(B4[Y%4,X%4]-.5)*.55+.5).clip(0,2).astype(int)
    for i in range(3): pinta(m&(t==i),f[i])
    fora=m&(mn<=b)
    alto=(Y-y0)<b+1
    if ouro: cu=['#fff6d2','#ffe79a','#ffd873']; cl=['#ffe08a','#ffcf66']; cr=['#a85a1c','#b9681f']; cd=['#7d3c14','#8f4817']
    else: cu=['#fff3cc','#ffe19a','#f3c777']; cl=['#efe6d2','#e2d8c4']; cr=['#857e80','#918a89']; cd=['#625c68','#6f6972']
    for i in range(1,b+1):
        s=fora&(mn==i)
        pinta(s&(q==0),cu[min(2,(i-1)//2)])
        if not ouro: pinta(s&(q==0)&~alto,['#f6e2b4','#e2c793','#cfb68a'][min(2,(i-1)//2)])
        pinta(s&(q==1),cl[0 if i<3 else 1]); pinta(s&(q==2),cr[0 if i<3 else 1]); pinta(s&(q==3),cd[0 if i<3 else 1])
    # as rachaduras: poucas, escolhidas, com a quina clara de um lado
    fe=Image.new('L',(W,Hh)); dd=ImageDraw.Draw(fe)
    for p in fendas: dd.line([(a,y0+c) for a,c in p],fill=255,width=1)
    fe=np.asarray(fe)>0; pinta(desl(fe,1,1)&m&~fe,'#efe5cf' if not ouro else '#ffe79a'); pinta(fe&m,'#4a444e')
    return g
def bloco(g,m,fundo=9):
    """a grossura da letra, para baixo, e o contorno"""
    o=np.zeros_like(g); t=m.copy()
    for k in range(fundo,0,-1):
        s=desl(m,k,0); o[s]=(*h('#46424f' if k<=2 else '#34313d' if k<=6 else '#25232d'),255); t|=s
    q=t.copy()
    for _ in range(2): q=q|desl(q,1,0)|desl(q,-1,0)|desl(q,0,1)|desl(q,0,-1)
    r=np.zeros_like(g); r[q]=(*h('#07060b'),255); r[t]=o[t]; r[m]=g[m]; return r
def dado(n='esq',T=23,L=20,glifo=True):
    N=64; fa=np.asarray(Image.open(f'r_face_{n}.png').convert('RGB')).astype(float); gl=np.asarray(Image.open(f'r_glow_{n}.png').convert('RGB')).astype(float)
    X=np.arange(N)/N; k=(0.80+.22*(1-X))[None,:,None]; fr=np.clip(fa*k*np.array([.92,.92,.90])+gl*.5,0,255)
    W,Hh=N+L+2,N+T+2; a=np.zeros((Hh,W,4),np.uint8); M=N-1; x,y=1,T+1; q=5; rng=np.random.default_rng(3); man=rng.random((60,60))
    def onde(i,j):
        if x<=i<=x+M and y<=j<=y+M: return 'f',i-x,j-y,0
        p=(y-j)/T
        if 0<p<=1:
            u=round(i-p*L-x)
            if 0<=u<=M: return 't',u,M*(1-p),y-j
        s=(i-x-M)/L
        if 0<s<=1:
            v=round(j+s*T-y)
            if 0<=v<=M: return 'l',M*(1-s),v,i-x-M
    for j in range(Hh):
        for i in range(W):
            o=onde(i,j)
            if not o:
                if any(onde(i+c,j+e) for c,e in((1,0),(-1,0),(0,1),(0,-1))): a[j,i]=(*h('#07060b'),255)
                continue
            f,u,v,k=o; du,dv=min(u,M-u),min(v,M-v)
            cp={'f':math.hypot(du,dv)<6.2,'t':du+dv*.34<5.6,'l':dv+du*.34<5.6}[f]
            if cp:
                c=h('#fff0b0') if f=='f' and du in(1,2) and dv in(1,2) else LAT['s'] if f=='f' and (math.hypot(du,dv)>5 or (dv==0 and v>M/2)) else LAT[f]
            elif f=='f':
                c=tuple(fr[v,u]); 
                if v==0: c=h('#8d7fae')
                elif u==0: c=h('#5f5388')
            else:
                w,D=(u,T) if f=='t' else (v,L)
                fil=k in(3,D-3) and q<=w<=M-q or (w in(q,M-q) and 3<=k<=D-3)
                c=AM[f] if fil else LACA[f][int(man[j//3,i//3]>.66)]
            a[j,i]=(*[int(z) for z in c],255)
    if glifo: # o Acender deitado no topo, aceso, como no jogo
        def pt(u,p): return (x+u+p*L, y-p*T)
        S_=6; im=Image.new('L',(W*S_,Hh*S_)); d=ImageDraw.Draw(im); q=[pt(32,.80),pt(17,.27),pt(47,.27)]; z=lambda p:((p[0]+.5)*S_,(p[1]+.5)*S_)
        for i,j_ in((0,1),(1,2),(0,2)): d.line([z(q[i]),z(q[j_])],fill=255,width=round(2.6*S_))
        for p in q: c=z(p); d.rectangle([c[0]-3.1*S_,c[1]-2*S_,c[0]+3.1*S_,c[1]+2*S_],fill=255)
        g=np.asarray(im.resize((W,Hh),Image.BOX))>120; o=g.copy()
        for dy_,dx_ in((1,0),(-1,0),(0,1),(0,-1)): o|=desl(g,dy_,dx_)
        a[o]=(*h('#140e1a'),255); a[g]=(*h('#ffc65a'),255); a[g&~desl(g,1,0)]=(*h('#fff0b8'),255)
    return a
def poe(o,s,x,y):
    H1,W1=s.shape[:2]; m=s[...,3]>0; o[y:y+H1,x:x+W1][m]=s[m]
def acender(e=1):
    """pequeno, aceso, para embaixo do nome"""
    w=[ '.....bb.....','....bwwb....','.....bb.....','.....gg.....','....g..g....','....g..g....','...g....g...','...g....g...','..g......g..','yyygggggggyy','ywy......ywy'[:12],'yyy......yyy'[:12]]
    return w
def logo(v):
    W,Hh=690,150; y0=22; x=14; it=[]
    F=[S,E,N,T,E,N,C]+([A] if v==1 else [])
    for f in F: w,o=f(); it.append((x,(w,o))); x+=w+6
    X=[i[0] for i in it]
    fendas=[[(X[0]+46,35),(X[0]+42,41),(X[0]+45,46),(X[0]+40,52)],
            [(X[2]+34,34),(X[2]+38,42),(X[2]+36,46),(X[2]+43,55),(X[2]+42,59)],[(X[2]+36,46),(X[2]+31,49)],
            [(X[3]+37,44),(X[3]+31,49),(X[3]+27,47),(X[3]+18,56)],
            [(X[4]+0,60),(X[4]+7,55),(X[4]+10,57)],
            [(X[6]+2,14),(X[6]+9,20),(X[6]+8,26),(X[6]+14,31)]]
    if v==1: fendas+=[[(X[7]+45,30),(X[7]+41,38),(X[7]+46,45),(X[7]+44,51)]]
    m=mascara(it,W,Hh,y0); rng=np.random.default_rng(2)
    # lascas nas quinas, à mão
    for (i,a,b) in((1,46,1),(2,59,70),(3,1,15),(4,47,57),(5,0,1),(0,1,50)): 
        cx,cy=X[i]+a,y0+b; m[max(0,cy-1):cy+2,cx-1:cx+2]&=np.array([[1,0,0],[0,0,0],[0,0,1]],bool)[:,:]
    g=pedra(m,y0,fendas); furos=[(X[0]+10,9),(X[1]+9,30),(X[1]+12,33),(X[2]+9,58),(X[4]+30,64),(X[5]+50,20),(X[5]+47,24),(X[6]+30,64),(X[3]+44,8)]
    for a,b in furos: g[y0+b,a:a+2]=(*h('#7d7678'),255); g[y0+b+1,a:a+2]=(*h('#efe5cf'),255)
    o=bloco(g,m); fim=x-6
    if v==2:
        ma=mascara([(x-2,AC())],W,Hh,y0); ga=pedra(ma,y0,[],True); oa=bloco(ga,ma); poe(o,oa,0,0); fim=x-2+80
    D=dado(glifo=v==1); dx=fim-(13 if v==1 else 8); dy=y0+H+9-D.shape[0]+(20 if v==1 else 14)
    poe(o,D,dx,dy)
    return o,(it,fim)
def cena(o,k,cx,cy):
    Hh,W=o.shape[:2]; Y,X=np.mgrid[0:Hh,0:W]; b=np.zeros((Hh,W,3))+np.array(h('#0a0910')); r=np.hypot((X-cx)/1.9,Y-cy)/ (Hh*.62)
    n=np.floor(np.clip(1-r,0,1)*4+B4[Y%4,X%4])/4; b+=n[...,None]*np.array([13,13,22]); m=o[...,3]>0; b[m]=o[m][:,:3]
    return Image.fromarray(np.uint8(b)).resize((W*k,Hh*k),0)
if __name__=='__main__':
    f=[]
    for v in(1,2):
        o,_=logo(v); xs=np.where((o[...,3]>0).any(0))[0]; o=o[:,:xs[-1]+15]; np.save(f'z{v}.npy',o); f.append(cena(o,3,o.shape[1]//2,60)); print(o.shape)
    W=max(i.width for i in f); g=Image.new('RGB',(W,sum(i.height for i in f)),h('#0a0910')); y=0
    for i in f: g.paste(i,(0,y)); y+=i.height
    g.save('z.png')
