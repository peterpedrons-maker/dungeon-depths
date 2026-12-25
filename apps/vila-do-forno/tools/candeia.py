# Candeia, o brejo das luzes (cenário original), ao anoitecer. Dois lugares num roteiro só: `lugar=brejo` (o Brejo Baixo, um pântano dourado no pôr do sol, em que se anda na água rasa) e `lugar=candeia` (a cidade de palafitas)
#   blender -b --factory-startup -P candeia.py -- 2 36 $PWD/b.exr lugar=brejo   → o mapa (1800×1140); `sem`, `chao`, `g0`... e `lista` como em estrada.py · ou tudo de uma vez: bash lugar.sh brejo candeia
import sys,os
D_=os.path.dirname(os.path.abspath(__file__)); V=open(D_+'/vila.py').read(); E=open(D_+'/estrada.py').read(); N_=open(D_+'/nogueiral.py').read()
exec(V[:V.index('# ══ O TERRENO ══')]); exec(V[V.index('def ground('):V.index('def slab(')])
QUAL=next(k[6:] for k in A if k.startswith('lugar=')); B_=QUAL=='brejo'
W,H,CY_=1800,1140,0 if B_ else 1; CENA=0; CAM=LIVRE=None; q2=sqrt(2); uv=lambda x,y:((x+y)/q2,(y-x)/q2); xy=lambda u,v:((u-v)/q2,(u+v)/q2)
exec(E[E.index('def curva('):E.index('CP,RP=')]); exec(E[E.index('def dist('):E.index('BAR=')]); rs=np.random.default_rng(8 if B_ else 9); G=rs.random((90,90)); exec(E[E.index('def ruido('):E.index('P=.2; NU')]); R.seed(41 if B_ else 57)
AGUA=-.26 if B_ else -.72; DZ=.28; PRACA=(0,-3.0,7.0); TORRE=(15.5,23.0); MAE=(0,.9)
# ── a planta: ilhas (centro u,v e raios), passarelas (pontos, meia largura) e tablados redondos (centro, raio) ──
if B_:
    ILHAS=[(-18.4,-22.6,6.0,5.6),(-3.0,-21.4,7.6,6.2),(15.6,-20.4,7.6,6.4),(1.6,-6.2,6.4,5.2),(-17.0,-4.6,7.4,7.0),(18.2,-3.6,6.4,6.4),(-14.6,12.6,7.6,6.4),(16.4,12.4,7.2,6.4),(2.0,23.6,6.6,4.4),(-21.4,24.2,3.3,2.7),(22.6,23.4,2.8,2.6)]
    PASS=[([(-13.4,-22.6),(-9.4,-22.0)],1.15),([(3.4,-21.6),(6.6,-22.4),(9.4,-21.4)],1.15),([(-1.6,-16.6),(-.6,-13.6),(.6,-10.2)],1.15),([(-3.6,-6.2),(-7.2,-7.0),(-11.2,-5.6)],1.15),([(6.6,-6.2),(9.8,-4.6),(13.2,-4.0)],1.15),([(16.8,-15.4),(18.0,-12.4),(18.0,-8.8)],1.15),([(-16.8,.8),(-15.2,4.0),(-14.8,7.6)],1.15),([(18.0,1.4),(16.6,4.0),(16.4,7.4)],1.15),([(1.8,-2.4),(2.0,8.0),(2.0,20.6)],1.35)]
    ROTA=PASS; PASS=[([(2.0,15.8),(2.0,18.6),(2.0,21.8)],1.35)]; FUNDOS=[(8.4,-13.0,3.4,2.3),(-10.4,-13.6,3.6,2.4),(-7.0,2.6,3.2,2.6),(10.4,3.4,3.0,2.6),(-25.4,3.8,2.6,3.2),(25.4,-11.6,2.8,3.6),(-6.4,12.0,2.4,2.2),(8.6,13.4,1.9,2.6),(24.8,5.2,2.2,2.4),(-25.6,-15.4,2.6,3.0),(6.4,-27.6,3.6,1.8)]
    DECKS=[]; GRUPOS=[(-3.0,-21.6),(15.4,-20.6),(-17.2,-4.8),(18.2,-3.8),(-14.6,12.6),(16.4,12.6)]; SEGREDO=[(-17.4,17.5),(-18.5,18.7),(-19.4,20.1),(-20.2,21.5)]
else:
    ILHAS=[(-17.0,-25.6,5.6,4.4),(-19.0,13.0,6.4,6.2),(-11.4,24.6,6.8,4.8),(19.6,12.4,5.6,6.4),(2.0,23.0,5.0,3.6),(22.6,-26.0,3.6,3.2)]
    PASS=[([(-13.4,-23.6),(-9.6,-19.4),(-4.6,-14.4),(-2.2,-9.4)],1.35),([(-9.8,-19.2),(-12.4,-17.0),(-13.2,-15.6)],1.05),([(-6.4,-3.4),(-9.0,-3.2),(-11.4,-2.6)],1.15),([(6.4,-4.4),(9.2,-7.0),(11.2,-9.4)],1.15),([(14.6,-14.0),(16.2,-17.6),(17.0,-23.0)],1.35),([(6.6,-2.0),(9.4,-1.4),(11.8,-.4)],1.15),
          ([(-5.4,1.2),(-5.6,5.4),(-3.0,9.6),(1.0,12.6),(1.8,20.2)],1.2),([(5.4,1.2),(5.8,5.6),(4.0,9.6),(1.0,12.6)],1.15),([(-14.6,1.0),(-14.4,4.6),(-16.6,8.6)],1.15),([(-3.6,9.4),(-6.0,9.4),(-7.4,10.0)],1.05),([(16.4,3.2),(17.6,5.6),(19.0,7.4)],1.15),([(3.6,10.6),(5.6,11.2),(6.4,11.6)],1.05),([(-17.4,18.2),(-16.4,20.0),(-15.0,21.6)],1.15),([(-6.2,24.2),(-4.4,23.8),(-1.8,23.2)],1.15)]
    DECKS=[PRACA,(-14.4,-1.6,3.25),(-13.6,-12.6,3.05),(13.6,-11.4,3.25),(14.6,1.4,3.25),(-9.4,12.0,3.05),(8.6,13.2,3.05),(17.0,-23.6,2.2)]
    GRUPOS=[(-19.0,13.2),(-11.4,24.8),(19.6,12.4)]; SEGREDO=[]
CV=[(curva(p),w) for p,w in PASS]; RT=[(curva(p),w) for p,w in ROTA] if B_ else []
def ilha(u,v):   # > 0 dentro de uma ilha, em metros até a beirada (mais ou menos)
    n=(ruido(u,v,.5)-.5)*1.7+(ruido(u+20,v+9,1.5)-.5)*.6; f=-99
    for a,b,p,q in ILHAS: f=max(f,(1-math.hypot((u-a)/p,(v-b)/q))*min(p,q)+n)
    for a,b in SEGREDO: f=max(f,-3)
    return f
def firme(u,v,c): return ilha(u,v)>.30 or any(math.hypot(u-A_,v-B)<r_-.2 for A_,B,r_ in DECKS) or any(dist(u,v,cc)<ww-.15 for cc,ww in CV if cc is not c)
def estica(p,w):   # toda ponte chega: a ponta avança até os dois cantos dela estarem em terra firme, num tablado ou noutra ponte (pedido do Pedro)
    c=curva(p); s0=(c[1]-c[0])/hyp_(*(c[1]-c[0])); s1=(c[-1]-c[-2])/hyp_(*(c[-1]-c[-2])); r=[]
    eu_=next(cc for cc,_ in CV if len(cc)==len(c) and abs(cc-c).max()<1e-6)
    for q,d in((c[0],-s0),(c[-1],s1)):
        k=0
        while k<3.2 and not all(firme(q[0]+d[0]*(k-.2)-d[1]*t*w,q[1]+d[1]*(k-.2)+d[0]*t*w,eu_) for t in(-1,-.5,0,.5,1)): k+=.1
        r.append(k)
    print('ponte',tuple(p[0]),tuple(p[-1]),'estica',[round(x,1) for x in r]); P_=[tuple(q) for q in p]
    if max(r)>=3.2: print('PONTE SEM CHÃO',p[0],p[-1])
    if .05<r[0]<3.2: P_[0]=tuple(np.array(c[0])-s0*r[0])
    if .05<r[1]<3.2: P_[-1]=tuple(np.array(c[-1])+s1*r[1])
    return P_
hyp_=math.hypot
if not B_: CV=[(curva(estica(p,w)),w) for p,w in PASS]
def passa(u,v,k=0): return any(dist(u,v,c)<w-k for c,w in CV) or any(math.hypot(u-a,v-b)<r-k for a,b,r in DECKS)
def longe(u,v): return min([dist(u,v,c)-w for c,w in CV+RT]+[math.hypot(u-a,v-b)-r for a,b,r in DECKS])   # quanto falta até a madeira mais perto
def rio(u,v): return abs(v-(19.5+.5*sin(u*.35)))-1.35   # o rio fundo que corta o brejo: só a ponte passa (e as folhas grandes, para quem procura)
def fundo_(u,v):   # > 0 onde a água é funda, em metros até a beirada
    n=(ruido(u+7,v+31,.6)-.5)*1.3; f=max([(1-hyp_((u-a)/p,(v-b)/q))*min(p,q)+n for a,b,p,q in FUNDOS]+[-rio(u,v)+n*.4,abs(u)-25.6+n,-29.6-v+n]); return max(f,min(v-20.4,2)-max(0,ilha(u,v)+.6)*3) if v>20 else f
hyp_=math.hypot
def altura(u,v):
    f=ilha(u,v)
    if not B_: return -1.5+(1.62+.10*sin(u*.5+1)*cos(v*.4))*ss(-.75,.55,f)
    return -.34+(.50+.10*sin(u*.5+1)*cos(v*.4))*ss(-.2,1.5,f)-1.2*ss(-.5,.35,fundo_(u,v))
P=.2; NU,NV=int(66/P),int(80/P); U0,V0=-33,-40; VT=[]; CO=[]; g1,g2,m1,m2,b1,b2=map(lin,('#5a6a34','#a8a04c','#5c3c34','#9a6c50','#4a3a3c','#8a6248') if B_ else ('#24584a','#6aa05a','#54423e','#8c705a','#16303a','#2c5450'))
HH=[[altura(U0+i*P,V0+j*P) for i in range(NU+1)] for j in range(NV+1)]
for j in range(NV+1):
    for i in range(NU+1):
        u,v=U0+i*P,V0+j*P; h=HH[j][i]; n=ruido(u,v,.4)*.6+ruido(u,v,1.3)*.4; t=ss(-.42,.02,h+(n-.5)*.35); pis=min([math.hypot(u-a,v-b) for a,b in GRUPOS]+[99])
        c=mixc(b1,b2,n) if h<AGUA-.1 else mixc(mixc(m1,m2,n),mixc(g1,g2,min(1,max(0,n*1.5-.25))),t)
        if h>-.1: c=mixc(c,mixc(m1,m2,n),min(1,max(0,(ruido(u+40,v+3,.32)-.56)*5)))   # clareiras de lama batida
        VT.append((*xy(u,v),h)); CO.append((*vary(c,.06),1))
FC=[(k,k+1,k+NU+2,k+NU+1) for j in range(NV) for k in range(j*(NU+1),j*(NU+1)+NU)]
me=bpy.data.meshes.new('chao'); me.from_pydata(VT,[],FC); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',[x for c in CO for x in c]); me.materials.append(M['grass']); me.polygons.foreach_set('use_smooth',[True]*len(FC)); sc.collection.objects.link(bpy.data.objects.new('chao',me))
if not B_: ground(-70,70,-70,70,AGUA,'water','#176c76',.2)
else:   # a água do pôr do sol: rasa e dourada onde se anda, funda e roxa no rio e nos poços
    ground(-70,70,-70,70,AGUA-.02,'water','#5a5478',.2); mb=MB(); g_=.18; w1,w2,w3=map(lin,('#e8b078','#c08478','#4c4a78'))
    for i in range(-160,160):
        for j in range(-184,186):
            u,v=i*g_,j*g_; h=altura(u+.09,v+.09)
            if h>AGUA+.05: continue
            fun_=lambda h_:min(1,max(0,(-.36-h_)/.7)); q_=[fun_(altura(u+a_,v+b_)) for a_ in(0,g_) for b_ in(0,g_)]; k_=4 if max(q_)-min(q_)>.06 else 1; s_=g_/k_; n=ruido(u,v*1.6,.7); vz=R.uniform(-.012,.012)   # na beirada da água funda, quadradinhos bem menores: a borda sai redonda
            for a_ in range(k_):
                for b_ in range(k_):
                    x0,y0=u+a_*s_,v+b_*s_; t=fun_(altura(x0+s_/2,y0+s_/2)) if k_>1 else fun_(h); mb.q([(*xy(x0,y0),AGUA),(*xy(x0+s_,y0),AGUA),(*xy(x0+s_,y0+s_),AGUA),(*xy(x0,y0+s_),AGUA)],[c_*(1+vz) for c_ in mixc(mixc(w1,w2,min(1,max(0,n*1.5-.25))),w3,t)])
    mb.build('water',True); mb=MB()
    for _ in range(2600):   # os riscos de luz na água rasa, deitados como o sol
        u,v=R.uniform(-27,27),R.uniform(-31,30); h=altura(u,v)
        if h>AGUA-.03 or altura(u+.8,v)>AGUA-.03: continue
        l_=R.uniform(.3,1.5)*(1.3 if h<-.6 else 1); w_=R.uniform(.018,.045); mb.q([(*xy(u,v),AGUA+.012),(*xy(u+l_*.5,v-w_),AGUA+.012),(*xy(u+l_,v),AGUA+.012),(*xy(u+l_*.5,v+w_),AGUA+.012)],vary(lin(R.choice(['#ffe8b8','#ffd49a','#f4b0a0']) if h>-.6 else R.choice(['#8a80b0','#c89aa8','#6c68a0'])),.05))
    mb.build('plain')
def Z(u,v): h=altura(u,v); return max(h,DZ) if passa(u,v) else max(h,AGUA-.02)
exec(E[E.index('def por(f):').__index__():E.index('# ── o cais e o barco')].replace('def por(f):','fora=lambda u,v:False; perto_cam=lambda u,v:False\ndef por(f):',1)); exec(N_[N_.index("MAD,MAD2="):N_.index('def casa_tronco(')]); exec(N_[N_.index('def cogumelao('):N_.index('def rodelas(')]); exec(V[V.index('def boat('):V.index('boat(14.4')]); exec(E[E.index('def cogumelos('):E.index('if not CENA: [cogumelos')])
exec(V[V.index('def stall('):V.index('stall(',V.index('def stall(')+12)].rsplit('\n',1)[0]); exec(V[V.index('def bunting('):V.index('if not LUTA: bunting(')])
CP_=('#6a5020',('#7a5a20','#f0c050'),'#8a6424','#f4cc60','#8a6a2c','#e8c060','#8a6c2c','#e8c458') if B_ else ('#1f5048',('#1f5a4a','#8ab86a'),'#2a6a50','#9cc870','#2c6a4a','#94b85a','#24604a','#8ab85a')
LUMES=[]; MADS=['#8a6248','#7a5642','#98704e','#6e4c3e']
def luz(x,y,z,e,c=(1,.60,.26),r=.3): L=bpy.data.lights.new('l','POINT'); L.energy=e; L.color=c; L.shadow_soft_size=r; o=bpy.data.objects.new('l',L); o.location=(x,y,z); sc.collection.objects.link(o)
def lanterna(x,y,z,s=1,c='#f59a34',e=46,k=.34):   # a lanterna de papel: a chama atrás do papel, com as varetas
    ball((x,y,z),.25*s,c,'glow'); lathe(x,y,z-.30*s,[(.10*s,0),(.13*s,.05*s)],'#4a2f2a','plain',10); lathe(x,y,z+.22*s,[(.14*s,0),(.10*s,.07*s),(.02,.12*s)],'#4a2f2a','plain',10)
    mb=MB(); [tubo(mb,(x+.262*s*cos(a)*cos(b0),y+.262*s*sin(a)*cos(b0),z+.262*s*sin(b0)),(x+.262*s*cos(a)*cos(b1),y+.262*s*sin(a)*cos(b1),z+.262*s*sin(b1)),.014,.014,lin('#a85a2c'),4) for a in np.arange(6)*pi/3 for b0,b1 in((-1.1,-.35),(-.35,.35),(.35,1.1))]; mb.build('plain')
    if e: luz(x,y,z-.02,e); LUMES.append([round(x,2),round(y,2),round(z,2),k,70])
def poste(u,v,a=0,h=2.35,c='#f59a34'):   # um mourão torto com um braço e a lanterna pendurada (a = para onde o braço aponta, em (u,v))
    x,y=xy(u,v); z=Z(u,v); dx,dy=xy(cos(a),sin(a)); mb=MB(); t=(x+.10,y-.06,z+h); tubo(mb,(x,y,z-1.2),t,.10,.075,lin('#6a4a3c'),8); b=(x+dx*.62,y+dy*.62,z+h+.10); tubo(mb,t,b,.055,.045,lin('#7a5642'),7); tubo(mb,(x+.06,y-.03,z+h*.72),(x+dx*.36,y+dy*.36,z+h+.05),.035,.035,lin('#5a3e34'),6); tubo(mb,b,(b[0],b[1],b[2]-.22),.012,.012,lin('#3a2a28'),4); mb.build('plain',True)
    lanterna(b[0],b[1],b[2]-.46,1,c); OBST.append((x,y,.16,z))
poste=alto(poste)
def tabuas(u,v,a,comp,larg,c,z=DZ): x,y=xy(u,v); box(x,y,z-.10,comp,larg,.10,vary(lin(c),.16),'wood',a+pi/4,.018)
def passarela(c,w,corda=True,luzes=0):
    seg=np.hypot(*(c[1:]-c[:-1]).T); L=seg.sum(); acc=np.concatenate([[0],np.cumsum(seg)]); at_=lambda s:(np.interp(s,acc,c[:,0]),np.interp(s,acc,c[:,1])); k=int(L/.34); lim=[]
    for i in range(k):
        s=(i+.5)*L/k; (u,v),(u2,v2),(u0,v0)=at_(s),at_(min(L,s+.1)),at_(max(0,s-.1)); a=atan2(v2-v0,u2-u0)
        if any(math.hypot(u-A_,v-B)<r_-.12 for A_,B,r_ in DECKS): continue   # em cima do tablado já há tábua
        tabuas(u,v,a,L/k-.035,2*w+R.uniform(-.14,.14),R.choice(MADS),DZ-.004-.007*next(j for j,(q_,_) in enumerate(CV) if q_ is c))
    n=max(1,round(L/2.3)); lados={-1:[],1:[]}
    for i in range(n+1):
        s=i*L/n; (u,v),(u2,v2),(u0,v0)=at_(s),at_(min(L,s+.1)),at_(max(0,s-.1)); a=atan2(v2-v0,u2-u0); 
        for q in(-1,1):
            p,r=u-q*sin(a)*(w+.04),v+q*cos(a)*(w+.04); x,y=xy(p,r); so=ilha(p,r)>.6 or any(math.hypot(p-A_,r-B)<r_+.1 for A_,B,r_ in DECKS) or any(dist(p,r,cc)<ww-.1 for cc,ww in CV if cc is not c); alt_=.12 if so else .82; mb=MB(); tubo(mb,(x,y,-1.6),(x+.02,y,DZ+alt_),.10,.085,vary(lin('#6a4a3c'),.15),8); mb.build('plain',True); so or ball((x+.02,y,DZ+alt_+.02),.12,'#3c8a7c','glaze',1); lados[q].append(None if so else (x+.02,y,DZ+alt_-.10))
    if corda:
        mb=MB()
        for l in lados.values():
            for p,q in zip(l,l[1:]):
                if p and q: f=lambda t:tuple(p[i]+(q[i]-p[i])*t-(.18*4*t*(1-t) if i==2 else 0) for i in range(3)); [tubo(mb,f(j/5),f((j+1)/5),.028,.028,lin('#c8a878'),5) for j in range(5)]
        mb.build('plain')
    for i in range(luzes): s=L*(i+1)/(luzes+1); (u,v),(u2,v2)=at_(s),at_(min(L,s+.1)); a=atan2(v2-v,u2-u); q=1 if i%2 else -1; poste(u-q*sin(a)*(w+.12),v+q*cos(a)*(w+.12),a+(q*-pi/2))
def tablado(u,v,r):   # um tablado redondo de tábuas, sobre estacas
    k=int(2*r/.36)
    for i in range(k):
        q=-r+(i+.5)*2*r/k; m_=sqrt(max(0,r*r-q*q)); 
        if m_<.2: continue
        n=max(1,int(2*m_/3.2)); [tabuas(u-m_+(j+.5)*2*m_/n,v+q,0,2*m_/n-.03,2*r/k-.03,R.choice(MADS)) for j in range(n)]
    for i in range(max(6,int(r*2.4))): a=2*pi*i/max(6,int(r*2.4)); x,y=xy(u+(r-.12)*cos(a),v+(r-.12)*sin(a)); mb=MB(); tubo(mb,(x,y,-1.6),(x,y,DZ-.08),.14,.13,lin('#5a4038'),8); mb.build('plain',True)
    mb=MB(); K=40; f=lambda q,j,z:(*xy(u+q*cos(2*pi*j/K),v+q*sin(2*pi*j/K)),z); [mb.q([f(r+.05,j,DZ-.22),f(r+.05,j+1,DZ-.22),f(r+.05,j+1,DZ+.03),f(r+.05,j,DZ+.03)],vary(lin('#6a4a3c'),.12)) or mb.q([f(r+.05,j,DZ+.03),f(r+.05,j+1,DZ+.03),f(r-.14,j+1,DZ+.03),f(r-.14,j,DZ+.03)],vary(lin('#9a7252'),.12)) for j in range(K)]; mb.build('plain')
# ── as plantas do brejo ──
MOLES=[]   # planta mole se atravessa (junco e cortina de chorão): solidos.cjs não faz parede com elas
def taboas(u,v,n=12,r=.7,solo=None):   # as taboas: folhas compridas e a espiga marrom
    MOLES.append((round(u,2),round(v,2),round(r+.45,2)))
    x,y=xy(u,v); z=(max(altura(u,v),AGUA-.1) if solo is None else solo); mb=MB()
    for i in range(n):
        a,q=R.uniform(0,2*pi),r*sqrt(R.random()); X,Y=x+q*cos(a),y+q*sin(a); h=R.uniform(1.0,1.9); in_=(R.uniform(-.28,.28),R.uniform(-.28,.28)); c=vary(mixc(lin(CP_[4]),lin(CP_[5]),R.random()),.14)
        for k in range(3): b=R.uniform(0,2*pi); w=.045; hh=h*R.uniform(.7,1.05); f=lambda t,s:(X+in_[0]*t*t*1.4+.24*cos(b)*t*t+s*w*-sin(b)*(1-t),Y+in_[1]*t*t*1.4+.24*sin(b)*t*t+s*w*cos(b)*(1-t),z+hh*t); [mb.q([f(t0,-1),f(t0,1),f(t1,1),f(t1,-1)],c) for t0,t1 in((0,.4),(.4,.75),(.75,1))]
        if i%2==0: t=(X+in_[0]*1.2,Y+in_[1]*1.2,z+h*1.08); tubo(mb,(X,Y,z),t,.02,.02,lin('#7a9a50'),4); d=np.array(t)-np.array((X,Y,z)); d/=np.linalg.norm(d); tubo(mb,tuple(np.array(t)-d*.06),tuple(np.array(t)+d*.26),.065,.06,vary(lin('#7a4428'),.15),6)
    mb.build('leaf')
def regia(u,v,r,flor=False,z=AGUA+.03,borda=True):   # a vitória-régia: um prato grande de beirada virada
    x,y=xy(u,v); g_=R.uniform(0,2*pi); K=22; mb=MB(); c1,c2=lin('#2f7a4c'),lin('#6ab85c'); f=lambda q,j,h:(x+q*cos(g_+.16+(2*pi-.32)*j/K),y+q*sin(g_+.16+(2*pi-.32)*j/K),z+h)
    for j in range(K):
        for q0,q1 in((.02,.55),(.55,1)): mb.q([f(r*q0,j,.02),f(r*q1,j,.02),f(r*q1,j+1,.02),f(r*q0,j+1,.02)],vary(mixc(c1,c2,.35+.5*(j%2)+.1*q0),.08))
        if borda: mb.q([f(r,j,.02),f(r*1.05,j,.12*min(1,r)),f(r*1.05,j+1,.12*min(1,r)),f(r,j+1,.02)],vary(lin('#9a5a5c'),.1))
    mb.build('leaf')
    if flor:
        mb=MB(); fx,fy=x+r*.35,y-r*.2; [mb.q([(fx+.05*cos(a),fy+.05*sin(a),z+.06),(fx+q*cos(a-.25),fy+q*sin(a-.25),z+h),(fx+q*1.35*cos(a),fy+q*1.35*sin(a),z+h*1.5),(fx+q*cos(a+.25),fy+q*sin(a+.25),z+h)],vary(lin(k_),.08)) for q,h,k_,o_ in((.26,.12,'#ff9ac8',0),(.16,.24,'#ffd0e4',.4)) for a in np.arange(7)*2*pi/7+o_]; mb.build('leaf'); ball((fx,fy,z+.20),.07,'#ffe07a','glow',1)
def chorao(u,v,h=3.6,r=1.7):   # o chorão: tronco torto e as cortinas de folhas que caem até quase a água
    MOLES.append((round(u,2),round(v,2),round(r+.9,2)))
    x,y=xy(u,v); z=max(altura(u,v),AGUA-.3)-.05; OBST.append((x,y,.48,max(z,0))); a0=R.uniform(0,2*pi); mb=MB(); p=[(x,y,z),(x+.22*cos(a0),y+.22*sin(a0),z+h*.35),(x+.05*cos(a0),y+.05*sin(a0),z+h*.7),(x+.3*cos(a0+1),y+.3*sin(a0+1),z+h)]; [tubo(mb,p[i],p[i+1],(.42,.30,.24)[i],(.30,.24,.16)[i],lin('#5e463e'),10) for i in range(3)]
    for k in range(6): a=k*pi/3+.3; tubo(mb,(x+.2*cos(a),y+.2*sin(a),z+.35),(x+.85*cos(a),y+.85*sin(a),z-.12),.17,.05,lin('#56403a'),7)
    T=p[3]; pontas=[]
    for k in range(9): a=k*2*pi/9+R.uniform(-.2,.2); q=r*R.uniform(.6,1.0); m=(T[0]+q*.55*cos(a),T[1]+q*.55*sin(a),T[2]+.62); e=(T[0]+q*cos(a),T[1]+q*sin(a),T[2]+.38); tubo(mb,(T[0],T[1],T[2]-.2),m,.12,.08,lin('#5e463e'),6); tubo(mb,m,e,.08,.04,lin('#5e463e'),6); pontas+=[m,e]
    mb.build('plain',True); mb=MB()
    for c,q in [((T[0],T[1],T[2]+.75),r*.62)]+[((e[0],e[1],e[2]+.1),r*.34) for e in pontas[1::2]]: ball(c,q*.82,CP_[0],'leaf',2); leaves(mb,c,q,int((260 if B_ else 150)*q*q)+20,CP_[1],.15,.7)
    for _ in range(int(64*r)):   # as cortinas
        a,q=R.uniform(0,2*pi),r*(.62+.5*R.random()); X,Y=T[0]+q*cos(a),T[1]+q*sin(a); topo=T[2]+.55-.35*(q/r); L_=min(topo-z-.45,R.uniform(1.2,2.6)); n=int(L_/.17); s=R.uniform(-.12,.12); c=vary(mixc(lin(CP_[2]),lin(CP_[3]),R.random()),.12)
        for i in range(n): t=i/n; w=.075*(1-.35*t); X1,Y1=X+s*t*t+.05*cos(a)*sin(3*t),Y+s*t*t; b=a+R.uniform(.6,2.4); mb.q([(X1,Y1,topo-L_*t+.09),(X1+w*cos(b),Y1+w*sin(b),topo-L_*t),(X1,Y1,topo-L_*t-.13),(X1-w*cos(b),Y1-w*sin(b),topo-L_*t)],vary(c,.14))
    mb.build('leaf')
chorao=alto(chorao,.5)
# ── a madeira ──
for i,(c,w) in enumerate(CV): passarela(c,w,True,({0:3} if B_ else {0:4,4:2,6:3,7:1,1:0,2:1,3:1,5:1,8:1,10:1}).get(i,0))
for d in DECKS: tablado(*d)
CASAS=[]
if B_:
    # ── a chegada: o morro de raízes por onde se sai do túnel ──
    PR=(-20.6,-19.2); x,y=xy(*PR); z=altura(*PR)-.1; A0=-pi/4; ALTO[0]=nova(.42); lathe(x,y,z,[(2.5,0),(2.4,1.4),(2.0,2.6),(1.1,3.3),(.01,3.5)],'#6a5a56','brick',34); door(x,y,z,2.44,A0,2,1.6,2.2,'#120e18','#8a7a70',False); mb=MB()
    for a in(A0-.75,A0+.75,A0-1.3,A0+1.3,A0-2.2,A0+2.2): tubo(mb,(x+1.0*cos(a),y+1.0*sin(a),z+3.0),(x+2.5*cos(a),y+2.5*sin(a),z+1.5),.36,.32,lin('#6a4a3c'),9); tubo(mb,(x+2.5*cos(a),y+2.5*sin(a),z+1.5),(x+3.2*cos(a+.1),y+3.2*sin(a+.1),z-.15),.32,.2,lin('#6a4a3c'),9)
    mb.build('plain',True); mb=MB(); [leaves(mb,(x+q*cos(a),y+q*sin(a),z+h_),.62,70,('#1f5a4a','#7ab060'),.15) for a,q,h_ in((-2.2,2.1,2.4),(.7,2.0,2.5),(1.6,1.2,3.2),(-1.6,1.0,3.3))]; mb.build('leaf'); ALTO[0]=0; OBST.append((x,y,2.75,z))
    # ── as três lamparinas apagadas (o fogo é do jogo), cada uma com o nome de alguém ──
    def lamparina(u,v,cor):
        x,y=xy(u,v); z=Z(u,v); lathe(x,y,z-.1,[(.95,0),(.95,.24),(.74,.32)],'#7c7680','brick',18); lathe(x,y,z+.2,[(.30,0),(.22,.26),(.28,.40)],'#c8a050','plain',16); lathe(x,y,z+.58,[(.28,0),(.66,.14),(.74,.30),(.60,.44),(.34,.50),(.30,.46),(.01,.40)],[cor,cor,cor,'#e8dcc0','#c8a050','#2a1c24','#1c141c'],'glaze',22)
        for s in(-1,1): dx,dy=xy(s,0); mb=MB(); tubo(mb,(x+dx*.62,y+dy*.62,z+.86),(x+dx*.98,y+dy*.98,z+1.04),.11,.07,lin('#c8a050'),8); mb.build('plain',True)
        px,py=xy(0,-1); box(x+px*.80,y+py*.80,z+.02,.86,.07,.30,'#d8b46a','plain',pi/4,.02); OBST.append((x,y,.92,z)); cogumelos(u+1.2,v+.6,3)
    PIRAS=[(19.6,-23.0),(-20.6,-6.8),(20.2,14.6)]; [lamparina(*p,c) for p,c in zip(PIRAS,('#2f6aa8','#b8583a','#6b4a9a'))]
    # ── o portão da Ponte das Lamparinas: taboa trançada entre dois mourões (peça com nome: some quando se abre) ──
    for s in(-1.62,1.62): x,y=xy(2.0+s,18.2); ALTO[0]=nova(.42); lathe(x,y,-1.6,[(.24,0),(.21,4.4),(.28,4.45),(.02,4.7)],'#6a4a3c','plain',12); lanterna(x,y,3.35,1.15,'#f59a34',60); ALTO[0]=0; OBST.append((x,y,.3,DZ))
    ALTO[0]=nova(0,'portao1'); mb=MB()
    for i in range(15): s=(i/14-.5)*2.9; x,y=xy(2.0+s,18.2); h=1.9+.22*sin(i*1.9); tubo(mb,(x,y,DZ-.05),(x+R.uniform(-.05,.05),y,DZ+h),.075,.05,vary(lin('#a89058' if i%2 else '#7a9a58'),.14),6); i%3==1 and tubo(mb,(x,y,DZ+h-.02),(x,y,DZ+h+.28),.075,.07,lin('#7a4428'),6)
    for h in(.5,1.15,1.7): x0,y0=xy(2.0-1.45,18.12); x1,y1=xy(2.0+1.45,18.12); tubo(mb,(x0,y0,DZ+h),(x1,y1,DZ+h),.06,.06,lin('#c8a878'),6)
    mb.build('plain',True)
    for s in(-.7,0,.7): x,y=xy(2.0+s,18.04); lathe(x,y,DZ+1.24,[(.02,0),(.17,.05),(.15,.15),(.05,.17)],['#c8a050','#c8a050','#3a2a30','#1c141c'],'plain',12)
    ALTO[0]=0; [OBST.append((*xy(2.0+s,18.2),.42,DZ,'portao1')) for s in(-1.1,-.4,.4,1.1)]
    # ── o segredo: o Poço dos Vaga-lumes, a que se chega pelas folhas grandes ──
    for a,b in SEGREDO: regia(a,b,1.05,False,-.16); mb=MB(); x,y=xy(a,b); tubo(mb,(x,y,-1.4),(x,y,-.15),.2,.12,lin('#3a6a4a'),8); mb.build('plain')
    x,y=xy(-21.6,24.6); z=altura(-21.6,24.6); lathe(x,y,z-.1,[(1.15,0),(1.12,.72),(1.2,.78),(1.0,.82),(.94,.70),(.92,.5)],'#7c7680','brick',26); lathe(x,y,z+.44,[(.95,0),(.01,.03)],'#ffe27a','glow',22); luz(x,y,z+1.3,75,(1,.82,.36),.6); LUMES.append([round(x,2),round(y,2),round(z+.7,2),.5,105]); OBST.append((x,y,1.3,z))
    for _ in range(26): a,q=R.uniform(0,2*pi),R.uniform(.2,2.2); ball((x+q*cos(a),y+q*sin(a),z+R.uniform(.8,2.8)),.045,'#ffe88a','glow',1)
    # ── o Santuário da Luz, lá longe: uma porta de pedra fechada, com o sol gravado ──
    x,y=xy(22.6,24.0); z=altura(22.6,24.0)-.1; ALTO[0]=nova(.42); lathe(x,y,z,[(1.9,0),(1.85,1.6),(1.5,2.5),(.7,3.0),(.01,3.1)],'#8a8698','brick',30); door(x,y,z,1.86,A0,2,1.2,1.9,'#e8dcc0','#c8a050',False); p=[onwall(x,y,1.95,A0,.34*cos(t),z+1.05+.34*sin(t),.05,2) for t in np.arange(12)*pi/6]; mb=MB(); mb.q(p,lin('#ffd86a')); mb.build('glow'); ALTO[0]=0; luz(x+1.7,y-1.7,z+1.2,30,(1,.86,.5)); OBST.append((x,y,2.1,z))
    # ── o Cais dos Sapos: um cais velho, um barco meio afundado e pratos grandes onde eles cantam ──
    boat(*xy(21.6,-11.4),.5); placa(-14.8,-24.8,-pi/4+.2); placa(4.2,-9.2,-pi/4); placa(-.6,-2.6,-pi/4+.3)
    for a,b,r in((12.0,-9.4,1.2),(13.4,-10.8,.9),(23.6,2.6,1.2),(10.6,1.4,1.1),(12.2,2.6,.8)): regia(a,b,r,R.random()<.6)
    crate(*xy(21.6,-1.0),Z(21.6,-1.0),.7,.3); potes(14.8,-6.8,4,.5); poste(14.4,-1.4,pi); poste(-19.6,-25.0,0); poste(-.8,-9.2,0); poste(4.6,-3.6,pi); poste(-1.6,22.0,0); poste(5.6,22.0,pi); poste(-12.6,-1.4,pi); poste(-19.4,9.6,0); poste(12.0,16.2,0); poste(-7.6,-24.6,0); poste(10.6,-23.8,0)
    FIX=[(*PR,4.6),(-19.6,-24,2.4),*[(*p,2.6) for p in PIRAS],(-21.6,24.6,3.6),(22.6,24,3),(1.8,-6,3.4),(2,24,4.2),(2,16.4,3.4),(2,8,2.2)]
else:
    exec(open(D_+'/candeia_cidade.py').read())
# ── os chorões: onde não tapam o caminho, as casas nem os lugares de luta ──
VISTA=[(a,b,4.0,11) for a,b in GRUPOS]+[(p[0],p[1],1.7,7) for c,_ in CV+RT for p in c[::3]]+[(a,b,r+.9,9) for a,b,r in DECKS]+[(a,b,c*.8,8) for a,b,c in FIX]+globals().get('VISTA_',[])
tapa=lambda u,v:any(abs(u-a)<l and 0<b-v<f for a,b,l,f in VISTA); T=[]; t_=0
while len(T)<(34 if B_ else 24) and t_<24000:
    t_+=1; u,v=R.uniform(-26,26),R.uniform(-33,30); f=ilha(u,v)
    if (f<.3 and R.random()<.93) or tapa(u,v) or longe(u,v)<1.7 or any(math.hypot(u-a,v-b)<4.9 for a,b in GRUPOS) or any(math.hypot(u-a,v-b)<c for a,b,c in FIX) or any(math.hypot(u-a,v-b)<3.6 for a,b in T): continue
    T.append((u,v)); chorao(u,v,R.uniform(2.9,4.0),R.uniform(1.4,1.9))
print('CHOROES',len(T))
n=t_=0
while n<(230 if B_ else 130) and t_<30000:   # taboas na beirada das ilhas e nos rasos
    t_+=1; u,v=R.uniform(-27,27),R.uniform(-34,31); f=ilha(u,v)
    if not -1.5<f<.25 or longe(u,v)<.75 or any(math.hypot(u-a,v-b)<c*.7 for a,b,c in FIX) or any(math.hypot(u-a,v-b)<1.1 for a,b in SEGREDO): continue
    taboas(u,v,R.randint(6,13),R.uniform(.35,.75)); n+=1
if B_:   # o Taboal: uma ilha quase toda de taboas, com a clareira no meio
    n=t_=0
    while n<46 and t_<9000:
        t_+=1; a,b=R.uniform(-25,-10),R.uniform(-12,3)
        if ilha(a,b)<.2 or math.hypot(a+17.2,b+4.8)<4.7 or longe(a,b)<1.3 or math.hypot(a+20.6,b+6.8)<1.9 or (b>-4.8 and False): continue
        taboas(a,b,8,.5); n+=1   # dá para passar no meio delas
for _ in range(150 if B_ else 170):   # vitórias-régias e folhas miúdas
    u,v=R.uniform(-27,27),R.uniform(-33,32)
    if (fundo_(u,v)<.35 if B_ else ilha(u,v)>-1.4) or longe(u,v)<1.1 and not B_ or any(math.hypot(u-a,v-b)<2 for a,b in SEGREDO): continue
    r=R.choice([.3,.38,.45,.6,.8,1.05]); regia(u,v,r,R.random()<.28,borda=r>.5); r<.5 and [regia(u+R.uniform(-.8,.8),v+R.uniform(-.8,.8),R.uniform(.2,.34),borda=False) for _ in range(2)]
livre_=lambda u,v,k=.5: ilha(u,v)>k and longe(u,v)>.5 and not any(math.hypot(u-a,v-b)<2.4 for a,b in GRUPOS) and not any(math.hypot(u-a,v-b)<c*.6 for a,b,c in FIX)
n=t_=0
while n<(26 if B_ else 14) and t_<4000:
    t_+=1; u,v=R.uniform(-26,26),R.uniform(-31,28)
    if livre_(u,v,.6) and not any(math.hypot(u-a,v-b)<4.4 for a,b in GRUPOS): n+=1; (moita(u,v,R.uniform(.4,.6),('#1f5a4a','#6aa85a'),['#ff9ac8','#ffffff','#ffd94f'] if R.random()<.5 else None) if R.random()<.55 else pedra(u,v,R.uniform(.35,.6),'#7a8088'))
for _ in range(16): u,v=R.uniform(-25,25),R.uniform(-30,28); livre_(u,v,.5) and cogumelos(u,v,4)
for u,v,r,h in(((-24.0,-1.2,.9,1.8),(9.6,-16.4,.8,1.5),(-9.0,17.4,.9,1.8),(22.4,8.4,.8,1.6),(-22.6,14.6,.7,1.3)) if B_ else ((-24.0,16.2,.9,1.8),(-15.6,27.6,.8,1.6),(23.6,15.4,.8,1.6))): cogumelao(u,v,r,h,R.choice([('#1f6a7a','#58c0b8'),('#6a3a8a','#b070c8')]))
mb=MB()
for _ in range(5200):
    u,v=R.uniform(-28,28),R.uniform(-34,30)
    if ilha(u,v)<.25: continue
    x,y=xy(u,v); z=altura(u,v)
    if passa(u,v,-.1): continue
    for k in range(4): a=R.uniform(0,2*pi); q=.07; h=R.uniform(.10,.26); mb.q([(x+q*cos(a),y+q*sin(a),z),(x-q*cos(a),y-q*sin(a),z),(x+.12*sin(a),y+.12*cos(a),z+h)],vary(mixc(lin(CP_[6]),lin(CP_[7]),R.random()),.15))
mb.build('leaf')
for _ in range(60):   # vaga-lumes parados, que o jogo completa com os que voam
    u,v=R.uniform(-26,26),R.uniform(-31,29); ball((*xy(u,v),R.uniform(.2,1.5)),.04,'#f4f08a','glow',1)
# ── onde dá para andar: 0,25 m por ponto, 0 = não dá, 1..255 = altura ──
q=.25; nu,nv=int(56/q),int(66/q); m=np.zeros((nv,nu),'u1')
for j in range(nv):
    for i in range(nu):
        u,v=-28+i*q,-33+j*q; h=altura(u,v); f=ilha(u,v); p=passa(u,v,.22); g_=any(math.hypot(u-a,v-b)<.92 for a,b in SEGREDO)
        if p: h=max(h,DZ)
        elif g_: h=-.12
        elif B_:
            if fundo_(u,v)>-.35 or abs(u)>25: continue
            h=max(h,AGUA-.03)
        elif f<.34: continue
        if v>28.5 or v<-31.5: continue
        m[j,i]=int(np.clip((h+3)/7*254+1,1,255))
json.dump(MOLES,open(D_+'/moles_'+('brejo' if B_ else 'candeia')+'.json','w')); np.save(OUT+'_chao.npy',m); T_=V[V.index('\nflushballs()'):]
# o fim do dia: o resto do sol atrás da serra, o céu azul-violeta, e as lanternas mandando
T_=T_.replace("sun.energy=4.6; sun.color=(1,.86,.66)","sun.energy=4.0; sun.color=(1,.66,.38)" if B_ else "sun.energy=2.15; sun.color=(.86,.70,.92)").replace("(.42,.58,1,1)","(.72,.50,.66,1)" if B_ else "(.30,.38,.80,1)").replace("inputs[1].default_value=.85","inputs[1].default_value=.80"); CY0=CY_; exec(T_)
d=json.load(open(OUT+'.json')); d['lumes']=LUMES; json.dump(d,open(OUT+'.json','w'))
