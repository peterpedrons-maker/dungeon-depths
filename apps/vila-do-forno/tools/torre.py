# A Torre Afundada (cenário original), a masmorra de Candeia: o farol por dentro, um poço de quatro andares em degraus, aberto para quem olha. A água esconde os de baixo e desce um andar por registro
#   blender -b --factory-startup -P torre.py -- 2 36 $PWD/t.exr lugar=torre   · tudo de uma vez: bash lugar.sh torre
# A água é três PEÇAS com nome (agua1, agua2, agua3): discos grandes, um por cima do outro; o jogo tira cada um quando o registro daquele andar é aberto.
# Nada de ilhas, pontes nem mar em volta: cada região tem a sua planta, a sua luz e o seu chão (MUNDO.md, «Cada lugar com a sua cara»).
import sys,os
D_=os.path.dirname(os.path.abspath(__file__)); V=open(D_+'/vila.py').read(); E=open(D_+'/estrada.py').read(); N_=open(D_+'/nogueiral.py').read(); C_=open(D_+'/candeia.py').read(); S_=open(D_+'/raizes.py').read()
exec(V[:V.index('# ══ O TERRENO ══')]); exec(V[V.index('def ground('):V.index('def slab(')])
W,H,CY_=1800,1140,1; CENA=0; CAM=LIVRE=None; q2=sqrt(2); uv=lambda x,y:((x+y)/q2,(y-x)/q2); xy=lambda u,v:((u-v)/q2,(u+v)/q2)
exec(E[E.index('def curva('):E.index('CP,RP=')]); exec(E[E.index('def dist('):E.index('BAR=')]); rs=np.random.default_rng(12); G=rs.random((90,90)); exec(E[E.index('def ruido('):E.index('P=.2; NU')]); R.seed(71)
ss=lambda a,b,x:smoothstep((x-a)/(b-a)); hip=math.hypot
AMB,TEAL,CORAL='#f0a838','#38c8c0','#f06a5c'
# ── a planta: quatro andares, cada um um disco menor, mais baixo e mais perto de quem olha; a frente é aberta ── (centro v, raio, altura, até onde vai para a frente)
AND=[(-1.0,21.8,3.4,-5.6),(-3.0,16.8,1.4,-9.4),(-5.4,12.0,-.6,-13.0),(-10.2,8.4,-2.6,-99)]
# as escadas descem de frente para quem olha: (u, v do alto, v do pé, meia largura, andar) e o patamar que liga o pé ao andar de baixo (u0,u1,v0,v1)
ESC=[(18.9,-5.6,-9.0,1.55,0),(-13.7,-9.4,-12.8,1.55,1),(9.7,-13.0,-16.4,1.45,2)]; PAT=[(12.6,20.9,-12.4,-9.0,1),(-15.7,-8.4,-16.2,-12.8,2),(3.0,11.6,-19.4,-16.4,3),
    (-11.9,-8.0,-12.8,-9.45,2),(8.0,11.7,-13.0,-9.45,2)]   # os dois últimos alargam o terceiro andar, para a passagem não afunilar
def andar(u,v):   # 0 a 3, ou None
    for k in(3,2,1,0):
        c,r,z,f=AND[k]
        if hip(u,v-c)<r and v>f: return k
        if any(a<u<b and p<=v<=q and n==k for a,b,p,q,n in PAT): return k
    return None
def altura(u,v):
    for a,t,p,w,k in ESC:
        if abs(u-a)<w and p<=v<=t: return AND[k][2]-2.0*(t-v)/(t-p)
    k=andar(u,v); return None if k is None else AND[k][2]
Z=lambda u,v:(lambda h:-3 if h is None else h)(altura(u,v)); fora=lambda u,v:False; perto_cam=lambda u,v:False
exec(E[E.index('def por(f):'):E.index('# ── o cais e o barco')]); exec(N_[N_.index("MAD,MAD2="):N_.index('def casa_tronco(')]); exec(V[V.index('def boat('):V.index('boat(14.4')]); exec(S_[S_.index('def luz('):S_.index('# ── raízes grossas')].replace('e,c,r=.4','e,c=(1,.60,.26),r=.35'))
LUMES=[]; exec(C_[C_.index('def lanterna('):C_.index('poste=alto(poste)')]); lanterna_=alto(poste)
W1,W2='#b89a88','#c8b09a'; CREME,VERM,LAT='#f2e6cc','#cf5a4c','#d8a848'; GRUPOS=[(-13.0,11.6),(12.6,12.0),(13.0,5.4),(-12.6,4.4),(0.6,2.4)]
CHAO_=[('#c8a078','#e0c096'),('#b88a68','#d4aa80'),('#8a9c98','#aebfb4'),('#7a8c94','#a0b0b0')]
ground(-70,70,-70,70,-5.4,'plain','#1c1424',.2)
# ── o piso de cada andar: 0 tábuas de barco, 1 ladrilho de barro, 2 mosaico, 3 laje molhada ──
g=.36
def vale(k,u,v):   # a célula é deste andar, ou entra um palmo por baixo do degrau de cima (e da parede), para não sobrar fresta
    c,r,z,f=AND[k]; q=andar(u,v)
    return q==k or (hip(u,v-c)<r+.6 and v>f-.05 and ((q is None and k==0) or (k and q==k-1)))
for k,(c,r,z,f) in enumerate(AND):
    mb=MB(); c0,c1=map(lin,CHAO_[k]); naesc=lambda u,v:any(abs(u-a)<w-.05 and p<v<t-.05 for a,t,p,w,_ in ESC)
    def cor(u,v,base):
        n=ruido(u+30,v+8,.42)*.7+ruido(u,v,1.3)*.3; return mixc(base,lin('#6a9a6a'),max(0,min(1,(n-.58)*5))*(.55 if k<3 else 0))
    if k in(1,2):   # ladrilhos em roda, acompanhando a volta do poço
        ln=.62 if k==1 else .5; q=AND[k+1][1]-3.2; i=0
        while q<r+.7:
            m_=max(8,int(2*pi*q/(ln*1.5 if k==1 else ln)))
            for j in range(m_):
                t0,t1=2*pi*(j+.5*(i%2))/m_,2*pi*(j+.94+.5*(i%2))/m_; tm=(t0+t1)/2; u,v=(q+ln/2)*cos(tm),c+(q+ln/2)*sin(tm)
                if not vale(k,u,v) or naesc(u,v): continue
                base=mixc(c0,c1,R.random()) if k==1 else mixc(lin(['#2c8c94','#f0e4c4','#3c9ca0','#f0e4c4','#e09a48','#f0e4c4'][i%6]),mixc(c0,c1,.5),.18 if ruido(u*.9,v*.9,1)>.42 else .85); f_=lambda t,q_:(*xy(q_*cos(t),c+q_*sin(t)),z-.012); mb.q([f_(t0,q),f_(t0,q+ln*.93),f_(t1,q+ln*.93),f_(t1,q)][::-1],vary(cor(u,v,base),.07))
            q+=ln; i+=1
        mb.build('plain'); mb=MB(); esc_=[x_*.42 for x_ in c0]
        for i in range(-62,62):
            for j in range(-66,64):
                u,v=i*g+g/2,j*g+g/2
                if vale(k,u,v) and not naesc(u,v): mb.q([(*xy(u-g/2,v-g/2),z-.03),(*xy(u+g/2,v-g/2),z-.03),(*xy(u+g/2,v+g/2),z-.03),(*xy(u-g/2,v+g/2),z-.03)],esc_)
        mb.build('plain'); continue
    for i in range(-64,64):
        for j in range(-66,64):
            u,v=i*g+g/2,j*g+g/2
            if vale(k,u,v) and not naesc(u,v): mb.q([(*xy(u-g/2,v-g/2),z-.012),(*xy(u+g/2,v-g/2),z-.012),(*xy(u+g/2,v+g/2),z-.012),(*xy(u-g/2,v+g/2),z-.012)],vary(cor(u,v,mixc(c0,c1,.5+(ruido(u,v,.3)-.5)*.5)) if k else [x_*.5 for x_ in c0],.045 if k else .02))
    mb.build('flag' if k==3 else 'plain')
# as tábuas do andar de cima, em volta do poço
mb=MB(); c,r,z,_=AND[0]
for q in np.arange(16.6,21.6,.46):
    a=-.36*pi; 
    while a<1.36*pi:
        d=R.uniform(1.6,3.2)/q; t0,t1=a,a+d-.05/q; a+=d; P_=[(q0*cos(t),c+q0*sin(t)) for t in(t0,(t0+t1)/2,t1) for q0 in(q+.02,q+.44)]
        if any(andar(*p)!=0 for p in P_) or R.random()<.05: continue
        col=vary(lin(R.choice(['#b88a5c','#a87c52','#c89a6a','#9a7050'])),.10); f=lambda p,h:(*xy(*p),z+h); mb.q([f(P_[0],.02),f(P_[2],.02),f(P_[4],.02),f(P_[5],.02),f(P_[3],.02),f(P_[1],.02)][::-1],col)
mb.build('plain')
# ── as muradas: a alvenaria de cada degrau, listrada de creme e vermelho como um farol, com a beirada de pedra ──
def murada(pts,z0,z1,faixa=True,dentro=None,bei=True,mt='brick'):   # pts em (u,v), a parede olha para a direita de quem anda
    mb=MB(); bb=MB(); s=0
    def liga(p,q):   # os dois lados estão na mesma altura (ou é o alto de uma escada): ali é passagem, sem parede nem mureta
        L=hip(q[0]-p[0],q[1]-p[1]) or 1; m=((p[0]+q[0])/2,(p[1]+q[1])/2); n_=(-(q[1]-p[1])/L*.32,(q[0]-p[0])/L*.32); h=[altura(m[0]+e*n_[0],m[1]+e*n_[1]) for e in(-1,1)]; return None not in h and abs(h[0]-h[1])<.4
    pares=[(p,q) for p,q in zip(pts,pts[1:]) if not liga(p,q)]
    for p,q in pares:
        L=hip(q[0]-p[0],q[1]-p[1]); n=max(1,round((z1-z0)/.5))
        for i in range(n):
            a,b=z0+(z1-z0)*i/n,z0+(z1-z0)*(i+1)/n; col=vary(lin((CREME if (i//2)%2==0 else VERM) if faixa else '#7a5c58'),.05); mb.q([(*xy(*p),a),(*xy(*q),a),(*xy(*q),b),(*xy(*p),b)],col,[(s,a),(s+L,a),(s+L,b),(s,b)])
        s+=L
    mb.build(mt)
    if bei:
        for p,q in pares: x,y=xy((p[0]+q[0])/2,(p[1]+q[1])/2); R.random()<.93 and box(x,y,z1-.10,hip(q[0]-p[0],q[1]-p[1])-.03,.46,R.uniform(.17,.26),vary(lin('#e8dcc0'),.08),'plain',atan2(q[1]-p[1],q[0]-p[0])+pi/4,.04)
def arco(c,r,t0,t1,n): return [(r*cos(t0+(t1-t0)*i/n),c+r*sin(t0+(t1-t0)*i/n)) for i in range(n+1)]
for k in(1,2,3):   # do andar k-1 para o k: a volta interna, só onde o de cima existe
    c,r,z,f=AND[k]; z0=AND[k-1][2]; P_=[p for p in arco(c,r,-.5*pi+.001,1.5*pi,96) if p[1]>=AND[k-1][3]-.05]; P_=sorted(P_,key=lambda p:-atan2(p[1]-c,p[0]) if p[1]>c-r*.99 else 0); P_=[p for p in arco(c,r,1.5*pi,-.5*pi,120) if p[1]>=AND[k-1][3]-.05]; murada(P_,z,z0)
def frente(u0,u1,v,z1,z0=-5.4): murada([(u0,v),(u1,v)] if False else [(u0+(u1-u0)*i/12,v) for i in range(13)],z0,z1,False)
def lateral(u,v0,v1,z1,z0=-5.4): murada([(u,v0+(v1-v0)*i/6) for i in range(7)],z0,z1,False)
# os cortes: onde o andar termina para a frente, vê-se a alvenaria por dentro
for k in(0,1,2):
    c,r,z,f=AND[k]; e=sqrt(r*r-(f-c)**2); ci,ri=AND[k+1][0],AND[k+1][1]; i_=sqrt(max(0,ri*ri-(f-ci)**2)); [frente(a,b,f,z) for a,b in((-e,-i_),(i_,e))]
for k in(1,2):   # a volta de fora dos andares do meio, onde o de cima já acabou
    c,r,z,f=AND[k]; ta,tb=math.asin((AND[k-1][3]-c)/r),math.asin((f-c)/r); murada(arco(c,r,pi-ta,pi-tb,8),-5.4,z,False); murada(arco(c,r,tb,ta,8),-5.4,z,False)
c,r,z,_=AND[3]; murada(arco(c,r,1.06*pi,1.94*pi,40),-5.4,z,False)
for a,b,p,q,k in PAT: frente(a,b,p,AND[k][2]); lateral(a,q,p,AND[k][2]); lateral(b,p,q,AND[k][2])
mb=MB()
for a,b,p,q,k in PAT:
    mb.q([(*xy(a,p),AND[k][2]-.014),(*xy(b,p),AND[k][2]-.014),(*xy(b,q),AND[k][2]-.014),(*xy(a,q),AND[k][2]-.014)],[x_*.45 for x_ in lin(CHAO_[k][0])])
    if k<3:   # ladrilhos retos nos patamares
        l_=.62; c0,c1=map(lin,CHAO_[k])
        for i in range(int((b-a)/l_)+1):
            for j in range(int((q-p)/l_)+1):
                u0,v0=a+i*l_,p+j*l_; u1,v1=min(b,u0+l_*.94),min(q,v0+l_*.94)
                if u1-u0<.1 or v1-v0<.1 or hip((u0+u1)/2,(v0+v1)/2-AND[k][0])<AND[k][1]-.25: continue
                col=mixc(c0,c1,R.random()) if k==1 else mixc(lin(R.choice(['#f0e4c4','#f0e4c4','#3c9ca0','#e09a48','#2c8c94'])),mixc(c0,c1,.5),R.uniform(.35,.8)); mb.q([(*xy(u0,v0),AND[k][2]-.0125),(*xy(u1,v0),AND[k][2]-.0125),(*xy(u1,v1),AND[k][2]-.0125),(*xy(u0,v1),AND[k][2]-.0125)],vary(col,.07))
mb.build('plain')
for a,t,p,w,k in ESC:   # os degraus, com a lateral de alvenaria e o corrimão de latão
    n=9; z=AND[k][2]
    for i in range(n): v=t-(t-p)*(i+.5)/n; h=z-2.0*(i+1)/n+.11; x,y=xy(a,v); box(x,y,-5.4,2*w,(t-p)/n+.02,h+5.4,vary(lin('#e0cfae' if i%2 else '#d4bf9c'),.05),'plain',pi/4,.03)
    for s in(-1,1): mb=MB(); q0,q1=(*xy(a+s*(w-.08),t),z+.95),(*xy(a+s*(w-.08),p),z-1.05); tubo(mb,q0,q1,.06,.06,lin(LAT),8); [tubo(mb,(*xy(a+s*(w-.08),t+(p-t)*j),z-2*j),(*xy(a+s*(w-.08),t+(p-t)*j),z-2*j+.95),.045,.045,lin(LAT),7) for j in(0,.33,.66,1)]; mb.build('plain',True)
# ── a parede do farol: alta, listrada, com as janelas que dão para o fundo da água ──
c,r,z,f=AND[0]; T0_,T1_=-.115*pi,1.115*pi; JAN=[(.07+.0955*i)*pi for i in range(10)]
def parede(t0,t1,h):
    ALTO[0]=nova(.42) if h>9 else 0; murada([(r*cos(t),c+r*sin(t)) for t in np.linspace(t1,t0,max(3,int((t1-t0)*r/.5)))],z,z+h,True); ALTO[0]=0
parede(T0_,T1_,3.0); mb=MB(); n=120
for i in range(n):   # o alto da parede e o corte escuro em volta
    a0,a1=T0_+(T1_-T0_)*i/n,T0_+(T1_-T0_)*(i+1)/n; f_=lambda t,q,h:(*xy(q*cos(t),c+q*sin(t)),h); h=z+3.0; H1=z+2.8; mb.q([f_(a0,r,z+2.9),f_(a1,r,z+2.9),f_(a1,r,h),f_(a0,r,h)][::-1],vary(lin('#cf5a4c'),.05)); mb.q([f_(a0,r,h),f_(a1,r,h),f_(a1,r+.8,h),f_(a0,r+.8,h)],vary(lin('#b09484'),.08)); mb.q([f_(a0,r+.8,h),f_(a1,r+.8,h),f_(a1,r+1.5,H1),f_(a0,r+1.5,H1)],vary(lin('#6a4c50'),.08)); mb.q([f_(a0,r+1.5,H1),f_(a1,r+1.5,H1),f_(a1,r+34,H1-1.5),f_(a0,r+34,H1-1.5)],lin('#1c1424')); mb.q([f_(a0,r+1.5,-5.4),f_(a1,r+1.5,-5.4),f_(a1,r+1.5,H1),f_(a0,r+1.5,H1)],lin('#1c1424'))
mb.build('plain')
for i in range(46):   # as pedras que faltam e as que sobraram, no alto da parede
    t=T0_+(T1_-T0_)*(i+.5)/46; R.random()<.62 and box(*xy((r+.42)*cos(t),c+(r+.42)*sin(t)),z+2.98,R.uniform(.7,1.3),.74,R.uniform(.12,.30),vary(lin(R.choice(['#cfae96','#e8dcc0','#cf5a4c'])),.08),'plain',t+pi/4+pi/2,.05)
for s_ in(-1,1): x,y=xy(s_*21.0,-5.2); lathe(x,y,-5.4,[(1.0,0),(1.0,8.8)],lin('#6a4c4c'),'brick',24); lathe(x,y,z,[(.86,0),(.86,.3),(.66,.4),(.66,1.2),(.66,2.0),(.66,2.8),(.86,2.9),(.86,3.2),(.3,3.4)],['#e8dcc0','#e8dcc0',CREME,VERM,CREME,'#e8dcc0','#e8dcc0','#e8dcc0'],'plain',24); ball((x,y,z+3.62),.34,LAT,'glaze'); OBST.append((x,y,1.0,z))
def janela_(t,s=1.25,zz=.75,co='#5cd8e8'):   # a janela em arco, na parede de fora: moldura de latão, o azul do fundo e um peixe que passa
    P_=lambda a,b,d:(lambda q,o:(*xy(q*cos(t)-o*sin(t)*-1*-1,c+q*sin(t)+o*cos(t)),z+zz+b))(r-d,a)
    for w,h,d,col,m in((.72*s,1.72*s,.05,LAT,'plain'),(.56*s,1.52*s,.09,co,'glow'),(.56*s,.62*s,.10,'#2ca8c0','glow')):
        mb=MB(); Q=[(-w,0),(w,0)]+([(w*cos(i*pi/10),h-w+w*sin(i*pi/10)) for i in range(11)] if h>s else [(w,h),(-w,h)]); o=.10 if col!=LAT else 0; mb.q([P_(a,b+o,d) for a,b in Q],lin(col)); mb.build(m)
    mb=MB(); [mb.q([P_(a0,b0,.12),P_(a1,b0,.12),P_(a1,b1,.12),P_(a0,b1,.12)],lin('#8a5c34')) for a0,a1,b0,b1 in((-.035,.035,.1,1.6*s),(-.56*s,.56*s,.80*s,.87*s))]; X=R.uniform(-.2,.2); mb.q([P_(X-.20,.42,.13),P_(X,.52,.13),P_(X+.24,.42,.13),P_(X,.32,.13)],lin('#f0a050')); mb.q([P_(X-.18,.42,.13),P_(X-.36,.54,.13),P_(X-.36,.30,.13)],lin('#f0a050')); mb.build('plain')
    a,b=xy((r-1.4)*cos(t),c+(r-1.4)*sin(t)); luz(a,b,z+1.5,44,(.45,.92,1),.6)
[janela_(t) for t in JAN]
# ── coisas do mar e do farol ──
MOLES=[]   # coral, alga e craca se atravessam (solidos.cjs)
def coral(u,v,s=1,c='#f07878'):
    MOLES.append((round(u,2),round(v,2),.75))
    x,y=xy(u,v); z=Z(u,v); mb=MB(); cl=lin(c)
    def ramo(p,d,l,r_,k):
        q=tuple(p[i]+d[i]*l for i in range(3)); tubo(mb,p,q,r_,r_*.72,vary(cl,.1),7); k or ball(q,r_*.9,vary(mixc(cl,lin('#fff0e0'),.35),.05),'plain',1)
        if k: [ramo(q,(lambda e:tuple(e/np.linalg.norm(e)))(np.array(d)+np.array([R.uniform(-.8,.8),R.uniform(-.8,.8),R.uniform(-.1,.5)])),l*.78,r_*.72,k-1) for _ in range(2)]
    for i in range(4): a=i*1.6+u; ramo((x+.10*s*cos(a),y+.10*s*sin(a),z-.04),(lambda e:tuple(e/np.linalg.norm(e)))(np.array([.55*cos(a),.55*sin(a),1.0])),.42*s,.10*s,2)
    mb.build('plain',True); OBST.append((x,y,.36*s,z))
def cracas(u,v,n=7,s=1):
    MOLES.append((round(u,2),round(v,2),.75))
    x,y=xy(u,v); z=Z(u,v); [(lambda a,q,r_:lathe(x+q*cos(a),y+q*sin(a),z-.02,[(r_,0),(r_*.55,r_*1.1),(r_*.36,r_*1.1),(r_*.3,r_*.7),(.01,r_*.7)],[vary(lin('#e8e0cc'),.1)]*2+['#4a4650','#3a3640'],'plain',8,smooth=False))(R.uniform(0,6.28),R.uniform(0,.5)*s,R.uniform(.09,.20)*s) for _ in range(n)]
def algas(u,v,n=7,h=1.1,c=('#1f7a5a','#7ac870')):
    MOLES.append((round(u,2),round(v,2),.75))
    x,y=xy(u,v); z=Z(u,v); mb=MB()
    for _ in range(n):
        a,q=R.uniform(0,6.28),R.uniform(0,.34); X,Y=x+q*cos(a),y+q*sin(a); H_=h*R.uniform(.6,1.1); b=R.uniform(0,6.28); w=.085; fz=R.uniform(0,6); col=vary(mixc(lin(c[0]),lin(c[1]),R.random()),.12)
        for i in range(7): t0,t1=i/7,(i+1)/7; g=lambda t,s:(X+.16*sin(t*5+fz)+s*w*(1-t*.7)*cos(b),Y+.10*cos(t*4+fz)+s*w*(1-t*.7)*sin(b),z+H_*t); mb.q([g(t0,-1),g(t0,1),g(t1,1),g(t1,-1)],[k*(.7+.5*t0) for k in col])
    mb.build('leaf')
def estrela(u,v,c='#f0984c',s=.3): x,y=xy(u,v); z=Z(u,v)+.03; a0=R.random()*6; mb=MB(); [mb.q([(x,y,z+.07),(x+s*.42*cos(a0+(k-.5)*1.257),y+s*.42*sin(a0+(k-.5)*1.257),z+.02),(x+s*cos(a0+k*1.257),y+s*sin(a0+k*1.257),z),(x+s*.42*cos(a0+(k+.5)*1.257),y+s*.42*sin(a0+(k+.5)*1.257),z+.02)],vary(lin(c),.08)) for k in range(5)]; mb.build('plain')
def jarra(u,v,s=1,cheia=True):   # a jarra de óleo do farol: louça azul com faixa, e o óleo dourado brilhando na boca
    x,y=xy(u,v); z=Z(u,v); lathe(x,y,z,[(.20*s,0),(.34*s,.22*s),(.36*s,.46*s),(.22*s,.72*s),(.20*s,.84*s),(.26*s,.90*s),(.17*s,.90*s),(.01,.86*s)],['#2c5c8c','#e8dcc0','#2c5c8c','#2c5c8c','#c8a050','#c8a050','#ffc848' if cheia else '#1c2030'],'glaze',18); cheia and ball((x,y,z+.84*s),.13*s,'#ffd060','glow',1); OBST.append((x,y,.36*s,z))
def lampadinha(u,v,c='#ffb848',s=1,acesa=True,z=None):   # uma lamparina de mão, de vidro e latão
    x,y=xy(u,v); z=Z(u,v) if z is None else z; lathe(x,y,z,[(.17*s,0),(.19*s,.06*s),(.12*s,.12*s)],'#c89040','plain',12); lathe(x,y,z+.12*s,[(.11*s,0),(.17*s,.12*s),(.13*s,.28*s)],c if acesa else '#5a7888','glow' if acesa else 'glaze',12); lathe(x,y,z+.40*s,[(.14*s,0),(.08*s,.10*s),(.02,.14*s)],'#c89040','plain',12)
    if acesa: LUMES.append([round(x,2),round(y,2),round(z+.3*s,2),.22,46])
def corrente(p,q,sag=.5,c='#5c6878'):
    n=int(math.dist(p,q)/.19); [(lambda t:ball((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t-sag*4*t*(1-t)),.075 if i%2 else .055,c,'plain',1))(i/n) for i in range(n+1)]
def cano(P_,r=.13,c='#c88a48'): mb=MB(); [tubo(mb,(*xy(*a[:2]),a[2]),(*xy(*b[:2]),b[2]),r,r,lin(c),9) for a,b in zip(P_,P_[1:])]; mb.build('plain',True); [ball((*xy(*a[:2]),a[2]),r*1.35,c,'plain',1) for a in P_]
def registro(u,v,cor,a=-pi/2):   # o registro: um pedestal, o volante grande da cor dos canais e o ponteiro
    x,y=xy(u,v); z=Z(u,v); lathe(x,y,z,[(.86,0),(.86,.16),(.62,.24)],vary(lin(W2),.05),'brick',22); lathe(x,y,z+.2,[(.32,0),(.26,.55),(.34,.66),(.30,.78)],'#8a5c34','plain',16); mb=MB(); K=26; X=(lambda t,q:(x+q*cos(t),y+q*sin(t),z+1.05+.10*cos(t)))
    for i in range(K): tubo(mb,X(2*pi*i/K,.60),X(2*pi*(i+1)/K,.60),.095,.095,vary(lin(cor),.05),8)
    for i in range(5): tubo(mb,(x,y,z+1.05),X(2*pi*i/5+.2,.60),.055,.055,lin('#e8dcc0'),6)
    mb.build('glaze',True); ball((x,y,z+1.08),.17,'#e8dcc0','glaze'); tubo_=MB(); tubo(tubo_,(x,y,z+.9),(x,y,z+1.05),.09,.09,lin('#5c6878'),8); tubo_.build('plain'); OBST.append((x,y,.92,z)); luz(x,y,z+1.7,14,(1,.8,.5))

def tapete(u,v,a,L,C,c,d):   # um tapete encharcado
    x,y=xy(u,v); mb=MB(); P_=lambda s,t,z:(x+rot(s*L/2,t*C/2,a)[0],y+rot(s*L/2,t*C/2,a)[1],Z(u,v)+z+.012*sin(s*5+t*3))
    for k,(w,co) in enumerate(((1,d),(.90,c),(.66,d),(.60,mixc(lin(c),lin('#ffffff'),.12)),(.2,lin(d)))): mb.q([P_(-w,-w,.03+k*.005),P_(w,-w,.03+k*.005),P_(w,w,.03+k*.005),P_(-w,w,.03+k*.005)],lin(co) if isinstance(co,str) else co)
    for s in(-1,1): [mb.q([P_(s,t/9,.03),P_(s*1.07,t/9,.03),P_(s*1.07,t/9+.05,.03),P_(s,t/9+.05,.03)],lin('#e8dcc0')) for t in range(-9,9)]
    mb.build('cloth')
exec(open(D_+'/torre_dentro.py').read())
# ── a água: três discos, cada um tampando um andar e o que está abaixo dele ──
def lamina(nome,k,c1,c2):   # um bloco de água, cortado na frente como um aquário
    ALTO[0]=nova(0,nome); z=AND[k-1][2]-.30; g=.15; c0,c3=lin(c1),lin(c2); mb=MB(); mf=MB()
    def dentro(u,v): return any(hip(u,v-AND[j][0])<AND[j][1]+.03 and v>AND[j][3] for j in range(k,4)) or any(a_<u<b_ and p<=v<=q and n>=k for a_,b_,p,q,n in PAT) or any(abs(u-a_)<w and p<=v<=t-.15*(t-p) and n>=k-1 for a_,t,p,w,n in ESC)
    N=140; D=[[dentro((i-N)*g+g/2,(j-N)*g+g/2) for i in range(2*N)] for j in range(2*N)]
    for j in range(1,2*N-1):
        for i in range(1,2*N-1):
            if not D[j][i]: continue
            u,v=(i-N)*g,(j-N)*g; n=ruido(u+k*9,v,.5)*.6+ruido(u*1.2,v*.5+k,1.2)*.4; br=max(0,min(1,(n-.66)*7)); col=vary(mixc(mixc(c0,c3,min(1,max(0,n*1.6-.3))),lin('#a0f0dc'),.45*br),.008)
            mb.q([(*xy(u,v),z),(*xy(u+g,v),z),(*xy(u+g,v+g),z),(*xy(u,v+g),z)],col)
    def face_(A_,B_,fora_):   # um pedaço da frente do aquário, se do outro lado não houver água
        m_=((A_[0]+B_[0])/2,(A_[1]+B_[1])/2)
        if dentro(m_[0]+fora_[0],m_[1]+fora_[1]): return
        q_=andar(m_[0]-fora_[0],m_[1]-fora_[1]); h=AND[k if q_ is None else max(k-1,q_)][2]-.02; n_=max(1,round((z-h)/.24))
        for i_ in range(n_): za,zb=z-(z-h)*i_/n_,z-(z-h)*(i_+1)/n_; t_=(z-za)/5.6; mf.q([(*xy(*A_),zb),(*xy(*B_),zb),(*xy(*B_),za),(*xy(*A_),za)],lin('#c8fff0') if i_==0 else mixc(mixc(c3,c0,.55),lin('#0c4860'),min(1,.10+t_*1.25)))
    for j in range(k,4):
        c,r,_,f=AND[j]; n_=int(r*9)
        for i in range(n_):
            t0,t1=pi+(i/n_)*pi-.3+.6*0,pi+((i+1)/n_)*pi-.3+.6*0
            for t0,t1 in((t0,t1),(t0+.6,t1+.6)) if i>n_-int(n_*.2) else ((t0,t1),):
                A_,B_=(r*cos(t0),c+r*sin(t0)),(r*cos(t1),c+r*sin(t1))
                if min(A_[1],B_[1])>f: face_(A_,B_,(.08*cos((t0+t1)/2),.08*sin((t0+t1)/2)))
        if f>-50: e=sqrt(max(0,r*r-(f-c)**2)); n_=int(2*e/.3); [face_((-e+2*e*i/n_,f),(-e+2*e*(i+1)/n_,f),(0,-.08)) for i in range(n_)]
    for a_,b_,p,q,n in PAT:
        if n>=k: n_=16; [face_((a_+(b_-a_)*i/n_,p),(a_+(b_-a_)*(i+1)/n_,p),(0,-.08)) for i in range(n_)]; [face_((a_,q+(p-q)*i/8),(a_,q+(p-q)*(i+1)/8),(-.08,0)) or face_((b_,p+(q-p)*i/8),(b_,p+(q-p)*(i+1)/8),(.08,0)) for i in range(8)]
    for _ in range(9 if k==1 else 5):   # peixinhos na frente do vidro
        c,r=AND[3][0],AND[3][1]; t=R.uniform(1.18,1.62)*pi; u,v=(r+.03)*cos(t),c+(r+.03)*sin(t); h=R.uniform(-2.0,z-.5); w=.22*R.choice([-1,1]); tx=(-sin(t),cos(t)); F=lambda a_,b_:(*xy(u+tx[0]*a_-.10*cos(t)*-1,v+tx[1]*a_+.10*sin(t)),h+b_); co=lin(R.choice(['#f0a050','#f07a5c','#f4e070'])); mf.q([F(-w,0),F(0,.12),F(w,0),F(0,-.12)],co); mf.q([F(-w*.8,0),F(-w*1.7,.12),F(-w*1.7,-.12)],co)
    mb.build('water'); mf.build('water'); mb=MB(); c,r,_,_=AND[k]
    for _ in range(int(r*7)):
        t,q=R.uniform(0,2*pi),r*sqrt(R.random())*.95; u,v=q*cos(t),c+q*sin(t); l_=R.uniform(.3,1.0)
        if dentro(u,v) and dentro(u+l_,v): mb.q([(*xy(u,v-.03),z+.03),(*xy(u+l_,v-.015),z+.03),(*xy(u+l_,v+.015),z+.03),(*xy(u,v+.03),z+.03)],lin(R.choice(['#d8fff4','#a8f4e4'])))
    mb.build('plain'); ALTO[0]=0
    a,t,p,w,_=ESC[k-1]; [OBST.append((*xy(a+s_,t-.9),.5,AND[k-1][2]-.4,nome)) for s_ in np.arange(-w,w+.1,.5)]
if 'seco' not in A: lamina('agua1',1,'#1f9c9c','#58d4bc'); lamina('agua2',2,'#1c8c98','#48c4bc'); lamina('agua3',3,'#187c90','#3cb4b4')
# ── o que o mar deixou, encostado nas muradas ──
livre_=lambda u,v:altura(u,v) is not None and not any(hip(u-a,v-b)<3.2 for a,b in GRUPOS) and not any(hip(u-a,v-b)<c_ for a,b,c_ in FIX) and not any(abs(u-a)<w+1 and p-1.5<=v<=t+1.5 for a,t,p,w,_ in ESC)
def beira(u,v):   # quanto falta até a borda do andar
    k=andar(u,v); return None if k is None else min([abs(hip(u,v-AND[j][0])-AND[j][1]) for j in(k,k+1) if j<4])
n=t_=0
while n<90 and t_<20000:
    t_+=1; u,v=R.uniform(-21,21),R.uniform(-18,20); b=beira(u,v)
    if b is None or not .35<b<.95 or not livre_(u,v) or andar(u,v)==0 and R.random()<.8: continue
    n+=1; k=R.random(); algas(u,v,R.randint(5,9),R.uniform(.5,1.0)) if k<.42 else cracas(u,v,R.randint(4,8)) if k<.68 else estrela(u,v,R.choice(['#f0984c','#e86a7a','#c88af0'])) if k<.84 else coral(u,v,R.uniform(.6,.9),R.choice(['#f07878','#f0a060','#c88af0']))
mb=MB()
for i_ in range(420):
    u,v=R.uniform(-21,21),R.uniform(-18,20)
    if altura(u,v) is None or (beira(u,v) or 0)<.7 or andar(u,v)==0 and R.random()<.7 or any(abs(u-a)<w and p<=v<=t for a,t,p,w,_ in ESC): continue
    x,y=xy(u,v); r_=R.uniform(.12,.5); a_=R.uniform(0,3); mb.q([(x+rot(r_*cos(k*pi/6),r_*.62*sin(k*pi/6),a_)[0],y+rot(r_*cos(k*pi/6),r_*.62*sin(k*pi/6),a_)[1],Z(u,v)+.02+i_*.00012) for k in range(12)],vary(lin('#6cb8b0'),.08))
mb.build('water')
# ── onde dá para andar ──
q=.25; nu,nv=int(56/q),int(66/q); m=np.zeros((nv,nu),'u1')
def pisa_(u,v):
    if any(abs(u-a)<w-.30 and p-.2<=v<=t+.2 for a,t,p,w,_ in ESC): return True
    if any(abs(u-a)<w+.25 and p<=v<=t for a,t,p,w,_ in ESC): return False
    k=andar(u,v); return k is not None and all(andar(u+.5*cos(t),v+.5*sin(t))==k or any(abs(u+.5*cos(t)-a)<w-.2 and p<=v+.5*sin(t)<=t2 for a,t2,p,w,_ in ESC) for t in np.arange(8)*pi/4)
for j in range(nv):
    for i in range(nu):
        u,v=-28+i*q,-33+j*q
        if pisa_(u,v) and not any(hip(u-a,v-b)<c_ for a,b,c_ in BURACO): m[j,i]=int(np.clip((altura(u,v)+3)/7*254+1,1,255))
json.dump(MOLES,open(D_+'/moles_torre.json','w')); np.save(OUT+'_chao.npy',m); T_=V[V.index('\nflushballs()'):]
# a luz: o dia entra pelo alto do farol, claro e quente, e o azul do fundo pelas janelas
T_=T_.replace("sun.energy=4.6; sun.color=(1,.86,.66)","sun.energy=3.5; sun.color=(1,.90,.74)").replace("(.42,.58,1,1)","(.50,.72,.86,1)").replace("inputs[1].default_value=.85","inputs[1].default_value=.62"); CY0=CY_; exec(T_)
d=json.load(open(OUT+'.json')); d['lumes']=LUMES; json.dump(d,open(OUT+'.json','w'))
