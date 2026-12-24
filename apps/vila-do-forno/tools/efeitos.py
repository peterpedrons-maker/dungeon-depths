# OS EFEITOS DAS SKILLS: quadro a quadro, em pixels. Fogo, explosão e fumaça saem de uma simulação de fluido; água, de gotas que se fundem; gelo, raio, luz e
# redemoinho são construídos. Cada ponto guarda só um DEGRAU (1 a 8, do mais claro ao mais escuro); a cor vem no jogo (src/efeitos.js), e o mesmo desenho serve a vários elementos.
# python3 efeitos.py → ../public/efeitos.png e ../src/ui/efeitos.json. Pede numpy e Pillow. Uns 3 segundos.
import numpy as np,json,os,sys
from multiprocessing import Pool
from PIL import Image,ImageDraw
AQUI=os.path.dirname(os.path.abspath(__file__)); BAYER=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def gaussian_filter(a,s,mode=None): # o borrão, por Fourier
    h,w=a.shape; y=np.fft.fftfreq(h)[:,None]; x=np.fft.rfftfreq(w)[None]; return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*(x*x+y*y)),a.shape)
def leva(fs,Y,X): # lê vários campos em pontos quebrados, misturando os quatro vizinhos
    h,w=fs[0].shape; fora=(Y<0)|(X<0)|(Y>h-1.01)|(X>w-1.01); Y=np.clip(Y,0,h-1.01); X=np.clip(X,0,w-1.01); a=Y.astype(int); b=X.astype(int); q=Y-a; p=X-b; i=a*w+b; k=((1-q)*(1-p),(1-q)*p,q*(1-p),q*p); r=[]
    for f in fs: f=f.ravel(); r.append(np.where(fora,0,f[i]*k[0]+f[i+1]*k[1]+f[i+w]*k[2]+f[i+w+1]*k[3]))
    return r
def bayer(h,w): return np.tile(BAYER,(h//4+1,w//4+1))[:h,:w]
def ruido(rng,h,w,s): n=gaussian_filter(rng.standard_normal((h,w)),s,mode='wrap'); return n/n.std()
# ── o fluido: velocidade (u,v), calor T e fuligem D numa grade com o dobro do tamanho; a pressão é resolvida de uma vez, por Fourier
class Fluido:
    def __init__(s,h,w,seed):
        s.h,s.w=h,w; s.rng=np.random.default_rng(seed); s.u=np.zeros((h,w)); s.v=np.zeros((h,w)); s.T=np.zeros((h,w)); s.D=np.zeros((h,w)); s.t=0; s.N=ruido(s.rng,h,w,4)*.6+ruido(s.rng,h,w,9)*.6; s.cu=[ruido(s.rng,h,w,q) for q in(5,5,10)]; s.Y,s.X=np.mgrid[0:h,0:w].astype(float)
        ky=np.fft.fftfreq(h)[:,None]*2*np.pi; kx=np.fft.fftfreq(w)[None]*2*np.pi; s.kx,s.ky=kx,ky; s.k2=kx**2+ky**2; s.k2[0,0]=1
    def passo(s,dt,fonte=0,sobe=0,redemo=0,esfria=1,some=0,atrito=0,turb=0):
        s.u,s.v,s.T,s.D,s.N=leva((s.u,s.v,s.T,s.D,s.N),s.Y-dt*s.v,s.X-dt*s.u)
        s.v-=dt*sobe*(s.T+.25*s.D)
        if turb: # sopros de lado, que mudam com o tempo: é o que faz a chama lamber e a fumaça enrolar
            s.t+=dt; c=np.cos(s.t*.23)*s.cu[0]+np.sin(s.t*.23)*s.cu[1]+1.6*np.roll(s.cu[2],int(-s.t*3),0); m=np.clip((s.T+s.D)*2,0,1); gy,gx=np.gradient(c); s.u+=dt*turb*gy*m*6; s.v-=dt*turb*gx*m*6
        if redemo:
            w=np.gradient(s.v,axis=1)-np.gradient(s.u,axis=0); m=np.abs(w); gy,gx=np.gradient(m); l=np.hypot(gx,gy)+1e-5; s.u+=dt*redemo*(gy/l)*w; s.v-=dt*redemo*(gx/l)*w
        fu,fv=np.fft.fft2(s.u),np.fft.fft2(s.v); div=1j*(s.kx*fu+s.ky*fv)-(np.fft.fft2(fonte) if np.ndim(fonte) else 0); p=-div/s.k2; s.u=np.real(np.fft.ifft2(fu-1j*s.kx*p)); s.v=np.real(np.fft.ifft2(fv-1j*s.ky*p))
        q=np.exp(-dt*atrito); s.u*=q; s.v*=q; q=s.T; s.T=np.maximum(0,q-dt*esfria*(.35*q+1.5*q**3)); s.D=np.maximum(0,s.D+dt*1.5*np.clip(q-s.T,0,1)-dt*some*(.2+s.D))
def meio(f): h,w=f.shape; return f[:h//2*2,:w//2*2].reshape(h//2,2,w//2,2).mean((1,3))
# do calor e da fuligem aos degraus: 1 a 5 é fogo, 6 a 8 fumaça; a luz vem de cima, à esquerda
def tinge(F,fum=True,cheia=1.):
    T,D,N=meio(F.T),meio(F.D),meio(F.N); h,w=T.shape; b=bayer(h,w)-.5; gy,gx=np.gradient(gaussian_filter(T+D,.8)); luz=np.clip((gx*.6+gy)*5,-1,1)
    t=np.clip(T,0,1.2); g=6.35-5.0*np.sqrt(t/1.05)-luz*.3+np.clip(N,-1.7,1.7)*.85*np.clip(t*2.2,.35,1)+b*.7; idx=np.clip(np.floor(g),1,5); f=T>(.055+.05*(b+.5)); s=(D*cheia>.16+.34*(b+.5))&~f if fum else np.zeros_like(f)
    idx=np.where(s,np.clip(np.round(6.9-luz*1.2+b*.5),6,8),idx); return np.where(f|s,idx,0).astype(np.uint8)
def solta(ims): # tira pontos sozinhos
    r=[]
    for a in ims: m=a>0; n=sum(np.roll(m,d,(0,1)) for d in((0,1),(0,-1),(1,0),(-1,0))); r.append(np.where(m&(n>0),a,0))
    return r
def bum(seed=3,S=128,n=18): # a explosão: bola de fogo que abre de uma vez, enrola e vira fumaça
    F=Fluido(S*2,S*2,seed); c=S*1.12; R=np.hypot(F.X-S,(F.Y-c)*1.1); nz=ruido(F.rng,S*2,S*2,8)+.8*ruido(F.rng,S*2,S*2,4); an=np.arctan2(F.Y-c,F.X-S); lo=1+.22*np.sin(an*5+seed)+.14*np.sin(an*9+seed*2); F.T=np.clip(1.5*np.exp(-(R/(13*lo))**2)*(1+.35*nz),0,1.5); r=[]
    for i in range(n):
        for k in range(5):
            t=i*5+k; f=1.42*np.exp(-t/4.6)*np.exp(-(R/(17+t*2.6))**2)*(1+.75*nz); F.passo(1,fonte=f,sobe=.05+.006*min(t,30),redemo=.42,esfria=.006+.00135*t,some=.004+.00055*max(0,t-25),atrito=.05,turb=.11)
        r.append(tinge(F,cheia=1.5))
    return solta(r)
def chama(seed,S=44,n=12): # uma língua solta: sobe, afina e acaba
    F=Fluido(S*2,S*2,seed); R=np.hypot((F.X-S)*1.05,F.Y-S*1.3); nz=ruido(F.rng,S*2,S*2,5); F.T=np.clip(1.35*np.exp(-(R/(13+2.5*nz))**2),0,1.3); r=[]
    for i in range(n):
        for k in range(4): F.passo(1,sobe=.40,redemo=.42,esfria=.03+.0125*i,some=.15,atrito=.06,turb=.2,fonte=(.17*np.exp(-(R/14)**2)*(i<2)*(1+nz*.5)))
        r.append(tinge(F,fum=False))
    return solta(r)
def fumo(seed,S=56,n=12): # um rolo de fumaça ou de pó; só os degraus de luz e sombra
    F=Fluido(S*2,S*2,seed); R=np.hypot(F.X-S,(F.Y-S*1.12)); nz=ruido(F.rng,S*2,S*2,6)+.6*ruido(F.rng,S*2,S*2,3); F.D=np.clip(1.5*np.exp(-(R/(12+2.5*nz))**2),0,1.4); r=[]
    for i in range(n):
        for k in range(4): t=i*4+k; F.passo(1,sobe=.13,redemo=.35,esfria=0,some=.002+.0007*t,atrito=.07,turb=.13,fonte=(.5*np.exp(-t/5)*np.exp(-(R/(15+t*1.3))**2)*(1+nz*.8)))
        D=meio(F.D); h,w=D.shape; b=bayer(h,w)-.5; gy,gx=np.gradient(gaussian_filter(D,.9)); luz=np.clip((gx*.7+gy)*6,-1,1); m=D>.10+.28*(b+.5)*(.3+i/n); r.append(np.where(m,np.clip(np.round(3.3-luz*2.2-np.minimum(D,1)*.7+b*.8),1,5),0).astype(np.uint8))
    return solta(r)
def labareda(seed,W=92,H=136,n=18): # a coluna que irrompe do chão, ruge e se apaga
    F=Fluido(H*2,W*2,seed); r=[]; ph=F.rng.uniform(0,6,4)
    for i in range(n):
        for k in range(5):
            t=i*5+k; f=min(1,(t+2)/6)*max(0,1-max(0,i-9)/3.); x0=W+7*np.sin(t*.33+ph[0]); b=np.exp(-((F.X-x0)/(20+5*np.sin(t*.5+ph[1])))**2-((F.Y-(H*2-17))/8)**2); nz=1+.6*np.sin(F.X*.33+t*.9+ph[2])*np.sin(F.X*.12-t*.5); F.T=np.maximum(F.T,1.4*b*f*nz); F.v-=2.6*b*f*nz
            F.passo(1.1,sobe=.72,redemo=.42,esfria=(.024+.005*max(0,i-9))*(1+7*np.clip((90-F.Y)/90,0,1)),some=.035,atrito=.035,fonte=.16*b*f,turb=.17)
        r.append(tinge(F,cheia=.8))
    return solta(r)
# ── a água: gotas lançadas, que se juntam quando estão perto; a superfície ganha brilho em cima e escuro embaixo, com espuma na beira
def agua_de(gotas,W,H,cs=2.0,lim=.42,fios=None):
    E=2; f=np.zeros((H*E,W*E))
    for x,y,r in gotas:
        if r<.35: continue
        x0,y0,R=x*E,y*E,r*E*2.1; a,b,c,d=int(max(0,y0-R)),int(min(H*E,y0+R+1)),int(max(0,x0-R)),int(min(W*E,x0+R+1))
        if a>=b or c>=d: continue
        yy,xx=np.mgrid[a:b,c:d]; q=((xx-x0)**2+(yy-y0)**2)/R**2; f[a:b,c:d]+=np.where(q<1,(1-q)**2,0)
    f=meio(f); m=f>lim; g=np.minimum(f,1.6); gy,gx=np.gradient(gaussian_filter(g,.7)); luz=(gx*.7+gy)*cs; b=bayer(H,W)-.5; i=np.clip(np.round(3.1-luz*2.2-(g-1)*.55+b*.7+(0 if fios is None else fios)),1,5); beira=m&~((np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1)))
    i=np.where(beira&(gy>.02),1,np.where(beira,5,i)); return np.where(m,i,0).astype(np.uint8)
def coroa(seed=5,W=112,H=92,n=14): # a coroa que a água levanta: uma saia fina que abre, e dela saem jatos que se partem em gotas
    g=np.random.default_rng(seed); J=15; an=np.arange(J)/J*2*np.pi+g.uniform(-.13,.13,J); fo=g.uniform(.72,1.16,J); r=[]; so=[(g.uniform(0,6.28),g.uniform(.5,1.2),g.uniform(4,7.4),g.uniform(.9,1.9)) for _ in range(26)]
    for i in range(n):
        t=(i+.9)*1.3; G=[]; q=i/n
        for k in range(J):
            for m in range(11):
                f=(m+1)/11; vx=np.cos(an[k])*(1.15+1.25*f)*fo[k]; vy=-(1.0+4.7*f)*fo[k]; fu=np.sin(an[k])*(.5+.42*f); x=W/2+np.cos(an[k])*7+vx*t*.985**t; y=H-15+np.sin(an[k])*3+fu*t+vy*t+.2*t*t; chao=H-13+np.sin(an[k])*3+fu*t+2
                if y<chao: G.append((x,y,(3.1-1.5*f+(1.1 if m==10 else 0))*max(0,1-q*.72)*(1 if q<.45 or m%3!=1 else .35)))
        if i<7:
            for a in np.linspace(0,2*np.pi,44): R=(9+i*4.3); G.append((W/2+np.cos(a)*R,H-14+np.sin(a)*R*.36-(1-i/7)*3,2.7-i*.27))
        for a,v,vy,z in so: x=W/2+np.cos(a)*v*t*1.9; y=H-18-vy*t+.2*t*t; G+=[(x,y,z)] if y<H-8 else []
        r.append(agua_de(G,W,H,2.4))
    return solta(r)
def coluna(seed=8,W=64,H=132,n=16): # a tromba que cai do alto: a cabeça desce, o corpo escorre, a base espirra
    g=np.random.default_rng(seed); P=[]; r=[]
    fio=gaussian_filter(np.random.default_rng(1).standard_normal((H*4,W)),1.0); fio=(fio+np.roll(fio,1,0)); acc=sum(np.roll(fio,k,0) for k in range(-9,10)); acc/=acc.std()
    for q in range(n*3):
        if q<27: P+=[[W/2+g.normal(0,7.5),-6-g.uniform(0,14),g.normal(0,.12),6.2+g.uniform(0,2.2),g.uniform(2.2,4.4),0] for _ in range(15)]
        N=[]
        for p in P:
            p[0]+=p[2]*1.0; p[1]+=p[3]; p[3]+=.34
            if p[5]==0 and p[1]>H-12+g.normal(0,3):
                if g.uniform()<.42: N.append([p[0],H-13,g.normal(0,2.1),-g.uniform(2,5.2),p[4]*.62,1])
            elif p[1]<H-3: N.append(p)
        P=N
        if q%3==2: r.append(agua_de([(p[0],p[1]-d*p[3]*.33,p[4]*np.clip((p[1]+2)/30,.0,1)) for p in P for d in(0,1)],W,H,1.6,fios=np.roll(acc,q*7,0)[:H]*1.15))
    return solta(r)
def gota(seed,S=26,n=8): # um punhado de água voando, que se desmancha
    g=np.random.default_rng(seed); N=15; a=g.uniform(0,6.28,N); d=g.uniform(0,3.2,N); r=[]
    for i in range(n): e=1+i*.32; r.append(agua_de([(S/2+np.cos(a[k])*d[k]*e,S/2+np.sin(a[k])*d[k]*e+i*i*.03,(3.2-d[k]*.45)*(1-i/n*.72)) for k in range(N)],S,S))
    return solta(r)
# ── o que é construído com traços: desenha 4× maior e reduz, para a beirada sair limpa
def tela(W,H,E=4): im=Image.new('L',(W*E,H*E)); return im,ImageDraw.Draw(im)
def reduz(im,W,H): a=np.asarray(im); E=a.shape[0]//H; return a[E//2::E,E//2::E].astype(np.uint8)
def gelo(seed,W=88,H=84,n=16): # os cristais saltam do chão, brilham e se quebram
    g=np.random.default_rng(seed); E=4; K=[]
    for i in range(13): a=(i-6)/6*1.0+g.normal(0,.05); K.append((W/2+(i-6)*3.6+g.normal(0,1),H-9+3.5*np.cos((i-6)/6*1.5)+g.uniform(-3,2),a*.86,(56-32*abs((i-6)/6)**1.2)*g.uniform(.72,1.06),g.uniform(3.4,5.6),g.uniform(0,2.2)))
    K.sort(key=lambda q:q[1]); lasc=[(g.uniform(0,6.28),g.uniform(1.4,4.6),g.uniform(2.5,6),g.uniform(0,6)) for _ in range(38)]; r=[]
    for f in range(n):
        im,d=tela(W,H)
        if f<11:
            for x,y,a,h,l,at in K:
                q=np.clip((f+1-at)/2.2,0,1); q=1+.12*np.sin(q*np.pi) if q>=1 else q; h_=h*q
                if h_<3: continue
                sx,cx=np.sin(a),np.cos(a); P=lambda u,v:((x+cx*u+sx*v)*E,(y+sx*u*.4-cx*v)*E); d.polygon([P(-l-1,-1),P(-l-.8,h_*.66),P(0,h_+2.2),P(l+.8,h_*.6),P(l+1,-1)],fill=8); d.polygon([P(-l,0),P(-l+.4,h_*.65),P(0,h_),P(-.6,0)],fill=2); d.polygon([P(-.6,0),P(0,h_),P(l-.4,h_*.6),P(l,0)],fill=4); d.polygon([P(-l*.55,h_*.1),P(-l*.5,h_*.62),P(-l*.1,h_*.84),P(-l*.2,h_*.2)],fill=1); d.polygon([P(l*.45,0),P(l*.5,h_*.55),P(l,h_*.5),P(l,0)],fill=5)
                if f in(5,6,7) and abs(a)<.75:
                    v=(f-4.4)/3*h_; d.polygon([P(-l,v-3),P(l,v+2),P(l,v+6),P(-l,v+1)],fill=1)
        else:
            t=f-10
            for a,v,s,gi in lasc:
                x=W/2+np.cos(a)*v*t*2.2; y=H-32+np.sin(a)*v*t*1.7+t*t*.9; s_=s*(1-t/8); c,q=np.cos(gi+t*.7),np.sin(gi+t*.7); P=lambda u,w:((x+c*u-q*w)*E,(y+q*u+c*w)*E); d.polygon([P(-s_-1,0),P(0,-s_*.6-1),P(s_+1,0),P(0,s_*.6+1)],fill=8); d.polygon([P(-s_,0),P(0,-s_*.6),P(s_,0)],fill=1); d.polygon([P(-s_,0),P(0,s_*.6),P(s_,0)],fill=4)
        r.append(reduz(im,W,H))
    return solta(r)
def ramo(g,p,a,l,w,D,E,niv=0): # um galho de raio: quebra a cada passo e às vezes abre outro
    q=p
    while l>0:
        s=g.uniform(4,9); a_=a+g.normal(0,.62); n=(q[0]+np.cos(a_)*s,q[1]+np.sin(a_)*s*.92); D.append((q,n,w)); q=n; l-=s; w=max(.7,w*.93)
        if niv<2 and g.uniform()<.24: ramo(g,q,a+g.choice([-1,1])*g.uniform(.5,1.1),l*.55,w*.6,D,E,niv+1)
def choque(seed,S=104,n=10): # a descarga que abre do centro, em vários galhos, e muda a cada quadro
    g=np.random.default_rng(seed); r=[]
    for f in range(n):
        im,d=tela(S,S); D=[]; al=[16,34,46,44,40,34,28,22,15,9][f]; m=[7,9,9,8,7,6,5,4,3,2][f]
        for i in range(m): ramo(g,(S/2+g.normal(0,2),S/2+g.normal(0,2)),i/m*6.283+g.uniform(-.3,.3),al*g.uniform(.6,1.1),3.0*(1-f/n*.6),D,4)
        for cor,x in((5,4.4),(3,2.2),(1,0)):
            for a,b,w in D: d.line([(a[0]*4,a[1]*4),(b[0]*4,b[1]*4)],fill=cor,width=max(2,int((w+x)*4*(.62 if cor==1 else .8))))
        if f<5: q=[4,8,6,3,2][f]; [d.ellipse([(S/2-q-o)*4,(S/2-q-o)*4,(S/2+q+o)*4,(S/2+q+o)*4],fill=c) for c,o in((4,3),(2,1.5),(1,0))]
        r.append(reduz(im,S,S))
    return solta(r)
def lume(S=120,n=14): # o estouro de luz: raios que giram, anel e faíscas
    g=np.random.default_rng(11); Y,X=np.mgrid[0:S,0:S]-S/2+.5; R=np.hypot(X,Y); A=np.arctan2(Y,X); ph=g.uniform(0,6,6); b=bayer(S,S); r=[]
    for f in range(n):
        t=(f+1)/n; q=1-(1-t)**2.4; ra=np.zeros((S,S))
        for k,(m,s) in enumerate(((3,.32),(5,-.22),(4,.14))): ra+=np.clip(np.cos(A*m+ph[k]+s*f*.35),0,1)**(16+10*k)*(.95-.16*k)
        al=(20+42*q); I=ra*np.clip(1.2-R/al,0,1)*(1-t**2)*1.9+1.7*np.exp(-(R/(17*(1-t)+3))**2)*(1-t*.55); anel=np.exp(-((R-(6+46*q))/(7*(1-t)+1))**2)*max(0,.95-1.9*t); I=np.maximum(I,anel); m=I>.13+.32*b; r.append(np.where(m,np.clip(np.floor(5.7-I*4.6),1,5),0).astype(np.uint8))
    return solta(r)
def tornado(seed,W=92,H=124,n=16): # o redemoinho: fitas de vento em hélice, a de trás mais escura
    g=np.random.default_rng(seed); fi=[(g.uniform(0,6.28),g.uniform(.05,.95),g.uniform(1.8,4.6),g.uniform(.22,.55)) for _ in range(40)]; r=[]
    for f in range(n):
        im,d=tela(W,H); ab=min(1,(f+1)/4)*min(1,(n-f)/4.); S=[]
        for ph,z,l,c in fi:
            z_=(z+f*.018)%1; R=(7+z_**1.25*34)*(.35+.65*ab); y0=H-10-z_*(H-26); b0=ph+f*.82*(1.25-z_*.45); cx=W/2+np.sin(f*.45+z_*3.4)*4*z_
            for k in range(14):
                a=b0+k/14*c*6.28; S.append((np.sin(a),cx+np.cos(a)*R,y0+np.sin(a)*R*.3-k*.35,l*np.sin((k+.5)/14*np.pi)*ab*(1.12 if np.sin(a)>0 else .8)))
        S.sort()
        for s,x,y,l in S:
            if l>.4: c=5 if s<-.35 else 4 if s<.1 else 3 if s<.55 else 2 if s<.86 else 1; d.ellipse([(x-l*1.7)*4,(y-l*.62)*4,(x+l*1.7)*4,(y+l*.62)*4],fill=c)
        r.append(reduz(im,W,H))
    return solta(r)
def garra(S=72,n=8): # o rasgo: três riscos curvos que correm e se fecham
    r=[]
    for f in range(n):
        im,d=tela(S,S); a=np.clip((f-2.2)/5,0,1); b=np.clip((f+1)/3,0,1)
        for j in(-1,0,1):
            for c,x in((5,2.6),(3,1.3),(1,0)):
                q=np.linspace(a,b,26); w=(4.4-abs(j)*1.1)*np.sin(np.clip((q-a)/(max(.01,1-a)),0,1)*np.pi)**.7*(1-a*.5); P=[((10+52*t+10*np.sin(t*3.1)+j*2)*4,(8+54*t+j*13-7*np.sin(t*3.14))*4) for t in q]
                for (px,py),l in zip(P,w): l=(l+x*(l>.6))*4*.62; d.ellipse([px-l,py-l,px+l,py+l],fill=c)
        r.append(reduz(im,S,S))
    return solta(r)
F={'bum':(bum,3),'bum2':(bum,14),'chama':(chama,1),'chama2':(chama,2),'chama3':(chama,6),'fumo':(fumo,4),'fumo2':(fumo,9),'labareda':(labareda,2),'labareda2':(labareda,7),'coroa':(coroa,5),'coluna':(coluna,8),'gota':(gota,3),'gota2':(gota,4),'gelo':(gelo,2),'choque':(choque,4),'lume':(lume,),'tornado':(tornado,3),'garra':(garra,)}
PE={'labareda':10,'labareda2':10,'coroa':15,'coluna':13,'gelo':9,'tornado':10} # os que nascem do chão: a quantos pontos da base fica o pé; os outros se seguram pelo meio
def um(k): f,*a=F[k]; return k,f(*a)
def main():
    with Pool(4) as P: R=dict(P.map(um,F,chunksize=1))
    LA=2048; x=y=alt=0; J={}; blocos=[]
    for k in sorted(R,key=lambda k:-R[k][0].shape[0]):
        q=R[k]; m=np.max([a>0 for a in q],0); h,w=q[0].shape; ys,xs=np.where(m); a,b,c,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1; ax,ay=w/2-c,(h-PE[k] if k in PE else h/2)-a; w_,h_=d-c,b-a; l=[]
        for f in q:
            if x+w_>LA: x=0; y+=alt; alt=0
            l.append([int(x),int(y)]); blocos.append((x,y,f[a:b,c:d])); x+=w_; alt=max(alt,h_)
        J[k]=dict(w=int(w_),h=int(h_),x=round(float(ax)),y=round(float(ay)),q=l)
    A=np.zeros((y+alt,LA),np.uint8)
    for a,b,f in blocos: A[b:b+f.shape[0],a:a+f.shape[1]]=f
    Image.fromarray((A*31).astype(np.uint8)).save(AQUI+'/../public/efeitos.png',optimize=True); json.dump(J,open(AQUI+'/../src/ui/efeitos.json','w'),separators=(',',':')); print(len(J),'efeitos',sum(len(v['q']) for v in J.values()),'quadros',A.shape,os.path.getsize(AQUI+'/../public/efeitos.png')//1024,'KB')
    if len(sys.argv)>1: # a folha de prova, com cores
        fogo=['','#fffbe0','#ffe070','#ffa830','#f06020','#a82c28','#6c5060','#4c3848','#302438']; ag=['','#ffffff','#b8f0ff','#5cc0f8','#2f7ee0','#1c4ca8','','','#183868']; ve=['','#ffffff','#e4ffc0','#a8e070','#5cac58','#2c6c50','','','#1c3c30']; el=['','#ffffff','#e0f4ff','#90c8ff','#5880f0','#4048c0','','','#201850']; lu=['','#ffffff','#fff8c0','#ffe070','#ffb84c','#d080e0','','','']
        cor=dict(coroa=ag,coluna=ag,gota=ag,gota2=ag,gelo=ag,choque=el,lume=lu,tornado=ve,garra=ag); H=sum(v['h']+4 for v in J.values()); o=np.zeros((H,16*118,3),np.uint8)+np.array([70,104,58],np.uint8); yy=0
        for k,v in J.items():
            pal=np.array([[0,0,0] if not c else [int(c[i:i+2],16) for i in(1,3,5)] for c in cor.get(k,fogo)],np.uint8)
            for i,(a,b) in enumerate(v['q'][:16]): f=A[b:b+v['h'],a:a+v['w']]; z=o[yy:yy+v['h'],i*118:i*118+v['w']]; z[f>0]=pal[f[f>0]]
            yy+=v['h']+4
        Image.fromarray(o).save(sys.argv[1])
if __name__=='__main__': main()
