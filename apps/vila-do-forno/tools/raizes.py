# As Raízes, a masmorra de Nogueiral (cenário original): uma toca cavada na terra quente, debaixo da Nogueira-Mãe: nada de água nem de ilhas, é tudo parede de barro, raiz e seiva
#   blender -b --factory-startup -P raizes.py -- 2 36 $PWD/r.exr   → o mapa (1800×1140); `sem`, `chao`, `g0`... e `lista` como em estrada.py
import sys,os
D_=os.path.dirname(os.path.abspath(__file__)); V=open(D_+'/vila.py').read(); E=open(D_+'/estrada.py').read(); N_=open(D_+'/nogueiral.py').read()
exec(V[:V.index('# ══ O TERRENO ══')]); exec(V[V.index('def ground('):V.index('def slab(')])
W,H,CY_=1800,1140,0; CENA=0; CAM=LIVRE=None; q2=sqrt(2); uv=lambda x,y:((x+y)/q2,(y-x)/q2); xy=lambda u,v:((u-v)/q2,(u+v)/q2)
exec(E[E.index('def curva('):E.index('CP,RP=')]); exec(E[E.index('def dist('):E.index('BAR=')]); rs=np.random.default_rng(5); G=rs.random((90,90)); exec(E[E.index('def ruido('):E.index('P=.2; NU')]); R.seed(33)
# as salas: (centro u,v, raios) e os corredores entre elas (pontos, meia largura)
SALAS=dict(entrada=(-18.6,-21.0,5.0,4.6),salao=(-7.6,-13.2,6.6,5.8),pira1=(-18.8,-4.4,5.0,4.8),pira2=(14.6,-15.4,6.6,5.6),leste=(18.0,-.6,6.0,5.8),meio=(1.2,-.4,6.4,5.8),pira3=(18.2,14.6,5.6,5.0),oeste=(-14.6,12.4,6.6,5.8),chefe=(1.4,17.6,8.4,6.6))
CORR=[([(-16,-19),(-12,-16.5),(-9,-14.5)],1.5),([(-10.5,-10.5),(-14.5,-9),(-17.5,-6.5)],1.4),([(-3,-13.6),(3,-15.8),(9.5,-15.6)],1.45),([(16,-11.4),(18.4,-8),(18,-4.4)],1.45),([(13.6,-.2),(9.6,1.0),(5.6,.2)],1.45),([(-4.6,-9),(-2.0,-6.6),(-.6,-4.6)],1.4),([(18.2,3.4),(19.0,7.4),(18.4,11)],1.4),([(-3.6,2.0),(-7.4,5.6),(-10.6,9.0)],1.4),([(1.2,4.0),(1.3,8.0),(1.4,12.4)],1.7),([(1.4,22),(1.2,25),(1.0,28.6)],1.5)]
CV=[(curva(p),w) for p,w in CORR]
def chao(u,v):   # > 0 dentro do piso, em metros até a beirada (mais ou menos)
    n=(ruido(u,v,.55)-.5)*1.5+(ruido(u+20,v+9,1.7)-.5)*.5; f=-99
    for a,b,p,q in SALAS.values(): f=max(f,(1-math.hypot((u-a)/p,(v-b)/q))*min(p,q)+n)
    for c,w in CV: f=max(f,w-dist(u,v,c)+n*.25)
    return f
FUNDO=-4.6
chao_=chao; _g=[[chao_(-34+i*.2,-42+j*.2) for i in range(341)] for j in range(421)]   # a planta inteira numa grade, para não refazer a conta
def chao(u,v):
    a,b=(u+34)*5,(v+42)*5; i,j=int(a),int(b)
    if not(0<=i<340 and 0<=j<420): return -9
    a-=i; b-=j; return (_g[j][i]*(1-a)+_g[j][i+1]*a)*(1-b)+(_g[j+1][i]*(1-a)+_g[j+1][i+1]*a)*b
def acima(u,v):   # quanto falta, indo para o fundo, até o próximo pedaço de piso (na frente de uma sala a terra fica baixa, para não tapá-la)
    for k in range(1,15):
        if chao(u,v+k*.45)>0: return k*.45
    return 7.0
def altura(u,v):
    f=chao(u,v)
    if f>0: return .05*sin(u*1.3)*cos(v*1.1)-.10*(1-ss(.1,.7,f))
    return ss(0,.55,-f)*(.22+2.9*ss(1.3,5.6,acima(u,v))+(ruido(u*1.4,v*1.4,.6)-.5)*.7*ss(.3,1.5,-f))
P=.2; NU,NV=int(66/P),int(80/P); U0,V0=-33,-40; VT=[]; CO=[]; t1,t2,b1,b2,r1,r2=map(lin,('#8a5638','#d09a64','#4a2a26','#8c5438','#6a7a3a','#a0b058'))
HH=[[altura(U0+i*P,V0+j*P) for i in range(NU+1)] for j in range(NV+1)]
for j in range(NV+1):
    for i in range(NU+1):
        u,v=U0+i*P,V0+j*P; h=HH[j][i]; n=ruido(u,v,.5)*.55+ruido(u,v,1.6)*.45
        if chao(u,v)>-.12: c=mixc(t1,t2,min(1,max(0,n*1.5-.2))); m_=ruido(u+50,v+13,.4); c=mixc(c,mixc(r1,r2,n),min(1,max(0,(m_-.64)*4)))
        else: c=mixc(b1,b2,min(1,max(0,.5+.5*sin(h*9+n*2.4)*.8+(n-.5)*.5))); c=mixc(c,lin('#d8a050'),.55*max(0,sin(h*9+n*2.4)-.86)*7*(h<2.4)); k=ss(1.7,3.0,h); c=mixc(c,lin('#2a1a1c'),k*.80)
        VT.append((*xy(u,v),h)); CO.append((*vary(c,.07),1))
FC=[(k,k+1,k+NU+2,k+NU+1) for j in range(NV) for k in range(j*(NU+1),j*(NU+1)+NU)]
me=bpy.data.meshes.new('chao'); me.from_pydata(VT,[],FC); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',[x for c in CO for x in c]); me.materials.append(M['grass']); me.polygons.foreach_set('use_smooth',[True]*len(FC)); sc.collection.objects.link(bpy.data.objects.new('chao',me))
ground(-70,70,-70,70,FUNDO,'plain','#1a1014',.2); Z=lambda u,v:altura(u,v); fora=lambda u,v:False; perto_cam=lambda u,v:False; dentro=lambda u,v,k=.9:chao(u,v)>k
exec(E[E.index('def por(f):'):E.index('# ── o cais e o barco')]); exec(N_[N_.index("MAD,MAD2="):N_.index('def casa_tronco(')]); exec(N_[N_.index('def cogumelao('):N_.index('def rodelas(')].replace('L.energy=22; L.color=(1,.72,.42)','L.energy=44; L.color=(1,.62,.42)')); exec(E[E.index('def cogumelos('):E.index('if not CENA: [cogumelos')])
def luz(x,y,z,e,c,r=.4): L=bpy.data.lights.new('l','POINT'); L.energy=e; L.color=c; L.shadow_soft_size=r; o=bpy.data.objects.new('l',L); o.location=(x,y,z); sc.collection.objects.link(o)
# ── raízes grossas: descem do escuro, atravessam as beiradas e pendem no vazio ──
def raiz(P3,r0,r1,c='#6a4630',pel=True):
    P3=[np.array(p,float) for p in P3]; pts=[]; n=len(P3)
    for i in range(n-1):
        a,b,c_,d=P3[max(i-1,0)],P3[i],P3[i+1],P3[min(i+2,n-1)]
        for k in range(6): t=k/6; pts.append(.5*(2*b+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
    pts.append(P3[-1]); mb=MB(); m=len(pts)-1; col=lin(c)
    for i in range(m): tubo(mb,pts[i],pts[i+1],r0+(r1-r0)*i/m,r0+(r1-r0)*(i+1)/m,col,10)
    if pel: [mb.q([tuple(pts[i]+np.array([0,0,-r1])),tuple(pts[i]+np.array([.05,0,-r1])),tuple(pts[i]+np.array([.05+R.uniform(-.2,.2),R.uniform(-.2,.2),-R.uniform(.5,1.4)])),tuple(pts[i]+np.array([R.uniform(-.2,.2),R.uniform(-.2,.2),-R.uniform(.5,1.4)]))],vary(col,.2)) for i in range(2,m,3)]
    mb.build('plain',True)
def beira(u0,v0,u1,v1,r=.42,alt=.0,c='#6a4630'):   # de uma beirada a outra, passando por baixo do piso
    k_=2.4/math.hypot(u1-u0,v1-v0); u0,v0,u1,v1=u0-(u1-u0)*k_,v0-(v1-v0)*k_,u1+(u1-u0)*k_,v1+(v1-v0)*k_; a,b=xy(u0,v0),xy(u1,v1); m=((a[0]+b[0])/2+R.uniform(-1,1),(a[1]+b[1])/2+R.uniform(-1,1)); raiz([(*a,-1.1),(*[a[k]*.7+m[k]*.3 for k in(0,1)],-1.4+alt),(*m,-2.1+alt),(*[b[k]*.7+m[k]*.3 for k in(0,1)],-1.5+alt),(*b,-1.1)],r,r*.7,c)
def trepa(u,v,a,L,r):   # uma raiz que corre por cima da terra, sobe e desce com ela, e some lá dentro
    n=max(4,int(L/1.0)); P3=[]
    for i in range(n+1): t=i/n; A_,B_=u+cos(a)*L*(t-.5)+.5*sin(t*7+u),v+sin(a)*L*(t-.5)+.4*sin(t*5+v); P3.append((*xy(A_,B_),altura(A_,B_)+r*.15-(1.2 if i==0 else .35 if i==n else 0)))
    raiz(P3,r,r*.22,R.choice(['#6a4430','#5c3a2c','#7a5238']),False)
n=t_=0
while n<54 and t_<6000:
    t_+=1; u,v=R.uniform(-27,27),R.uniform(-30,29)
    if chao(u,v)>-1.3: continue
    n+=1; trepa(u,v,R.uniform(-.5,.5)+(pi/2 if R.random()<.3 else 0),R.uniform(6,13),R.uniform(.16,.34))
ALTO_=[]
def coluna(u,v,r=.62,h=5.2,ab=3.2):   # uma raiz da Nogueira que entra no chão como um tronco, sobe e some no escuro
    x,y=xy(u,v); z=Z(u,v); OBST.append((x,y,r*1.5+.1,z)); o_=casca(x,y,z-.1,lambda t,k:r*(1+1.5*math.exp(-k*h*1.5)*(.5+.5*sin(4*t+u))-.25*k),h,R.choice(['#6e4c36','#7a5438','#634434']),40,18,.07,9,'#24161a')
    at=o_.data.color_attributes['Col'].data; vs=o_.data.vertices; ne=lin('#24161a')   # para cima ela some no escuro
    for l_ in o_.data.loops: k=max(0,min(1,(vs[l_.vertex_index].co[2]-z-2.6)/3.6)); c=at[l_.index].color; at[l_.index].color=(*[c[i]+(ne[i]-c[i])*k for i in range(3)],1)
    mb=MB(); [tubo(mb,(x+r*1.1*cos(a),y+r*1.1*sin(a),z+.42),(x+(r+1.0)*cos(a+.3),y+(r+1.0)*sin(a+.3),z-.08),.24,.10,lin('#6a4630'),8) for a in np.arange(5)*1.257+u]; mb.build('plain',True)
coluna=alto(coluna)
for u,v,r in((-23.0,-22.4,.6),(-14.6,-23.4,.5),(-12.2,-6.4,.7),(-1.9,-16.6,.6),(-23.2,-2.0,.6),(-13.6,-3.4,.42),(9.2,-18.6,.6),(20.4,-17.6,.65),(13.0,-10.8,.5),(23.2,2.4,.6),(12.9,3.4,.5),(-4.4,-3.6,.6),(6.8,-3.6,.5),(6.4,3.6,.6),(23.0,17.2,.55),(13.6,17.4,.5),(-20.4,15.4,.65),(-9.6,16.6,.55),(-19.4,8.2,.5),(-6.6,20.4,.8),(9.6,20.8,.85),(-6.0,14.2,.6),(9.2,14.4,.6)): coluna(u,v,r)
# ── os portões de raiz trançada (peças com nome: somem quando se abrem) ──
def portao(nome,u,v,ang,L=3.4):   # ang = para onde a parede corre, em (u,v)
    ALTO[0]=nova(0,nome); n=11
    for i in range(n):
        t=(i/(n-1)-.5)*L; a,b=u+t*cos(ang),v+t*sin(ang); x,y=xy(a,b); z=Z(a,b)-.15; h=1.5+.55*sin(pi*i/(n-1))+R.uniform(-.1,.2); w=R.uniform(-.35,.35); mb=MB(); dx,dy=xy(cos(ang),sin(ang))
        for q in range(4): f=lambda k:(x+dx*w*sin(k*2.6+i),y+dy*w*sin(k*2.6+i)+.10*sin(k*5+i),z+h*k); tubo(mb,f(q/4),f((q+1)/4),.17-.03*q,.14-.03*q,vary(lin('#7a4a3a' if i%3 else '#8a5a44'),.15),8)
        mb.build('plain',True); OBST.append((x,y,.42,Z(a,b),nome)); i%2 and ball((x,y,z+h*.62),.09,'#ff7a50','glow',1)
    ALTO[0]=0
portao('portao1',3.4,-15.8,pi/2); portao('portao2',-2.0,-6.8,.35,3.6); portao('portao3',1.3,8.2,0,4.0)
# ── as três piras, apagadas (o fogo é do jogo) ──
def pira(u,v): x,y=xy(u,v); z=Z(u,v); lathe(x,y,z,[(.78,0),(.78,.22),(.6,.3)],'#8a7a80','brick',18); lathe(x,y,z+.28,[(.34,0),(.26,.3),(.30,.5),(.66,.78),(.74,.9),(.6,.9),(.45,.74),(.01,.70)],['#a8604a','#a8604a','#b8705a','#d8a84c','#d8a84c','#4a3038','#2a1c24'],'plain',20); [ball((x+.3*cos(a),y+.3*sin(a),z+1.0),.13,'#3a2a30','plain',1) for a in(0,1.3,2.5,3.8,5)]; OBST.append((x,y,.85,z)); [box(x+1.5*cos(a),y+1.5*sin(a),z-.03,.5,.34,.10,vary(lin('#8a7a78'),.12),'plain',a+pi/2,.02) for a in np.arange(9)*.698]
PIRAS=[(-19.4,-3.4),(15.4,-14.6),(18.6,15.4)]; [pira(*p) for p in PIRAS]
# ── cogumelos que acendem, cristais de seiva, ossadas de folha, coisas largadas ──
for u,v,r,h in((-21.8,-18.4,.9,1.7),(-22.6,-19.6,.55,1.1),(-12.2,-14.6,.8,1.6),(-3.0,-10.4,.95,1.9),(-22.6,-6.4,.8,1.5),(10.0,-12.6,.9,1.8),(20.0,-13.0,.75,1.5),(22.6,-2.8,.9,1.7),(13.4,-2.6,.6,1.2),(-3.4,2.6,.85,1.7),(5.4,-3.9,.6,1.1),(14.6,12.2,.8,1.5),(22.2,12.8,.6,1.1),(-19.8,11.4,1.0,2.0),(-11.0,8.8,.65,1.2),(-9.8,13.6,.8,1.6)): cogumelao(u,v,r,h,R.choice([('#c84c3c','#f08a5c'),('#c8782c','#f0b050'),('#8a3c6c','#d8709c')]))
def cristal(u,v,s,c='#ffb040'): x,y=xy(u,v); z=Z(u,v)-.05; [lathe(x+a*s,y+b*s,z,[(.13*s,0),(.16*s,h*s*.7),(.01,h*s)],c,'glow' if k==0 else 'glaze',6,smooth=False) for k,(a,b,h) in enumerate(((0,0,1.0),(-.26,.05,.62),(.24,-.08,.72)))]; OBST.append((x,y,.3*s,z)); luz(x,y,z+.7,16,(1,.6,.25))
for u,v,s in((-15.4,-22.6,.8),(-5.0,-17.4,.9),(-21.0,-1.0,.7),(17.8,-18.2,.8),(21.4,1.8,.8),(3.8,3.6,.7),(20.8,17.8,.8),(-17.2,15.8,.9),(-12.0,16.4,.7)): cristal(u,v,s)
[cogumelos(u,v,6) for u,v in((-20.6,-23.2),(-9.4,-17.0),(-2.6,-12.0),(-16.4,-2.0),(11.4,-18.0),(19.6,-3.4),(-1.8,-3.4),(16.0,17.0),(-16.6,9.4),(-10.4,10.6))]
for u,v,r in((-17.0,-24.0,.5),(-12.6,-16.8,.4),(-3.4,-16.0,.55),(-20.6,-7.4,.5),(16.6,-19.2,.5),(8.8,-14.0,.4),(15.2,3.4,.5),(4.4,-4.4,.45),(-1.6,3.6,.4),(20.8,11.4,.45),(-18.0,14.0,.5),(-11.4,15.2,.4),(-5.0,16.6,.6),(7.8,17.2,.6)): pedra(u,v,r,'#9a7a68')
# ── a toca do Tiritão: um ninho de folhas e lã, com o chão quente do calor que ele bebeu ──
nu_,nv_=1.4,19.4; x,y=xy(nu_,nv_); z=Z(nu_,nv_); lathe(x,y,z-.02,[(2.7,0),(2.75,.22),(2.35,.30),(1.9,.10),(.01,.06)],'#7a5a3a','plain',36); mb=MB(); [mb.q([(x+q*cos(a)+.2*cos(b),y+q*sin(a)+.2*sin(b),z+.30+h),(x+q*cos(a)-.1*sin(b),y+q*sin(a)+.1*cos(b),z+.34+h),(x+q*cos(a)-.2*cos(b),y+q*sin(a)-.2*sin(b),z+.30+h),(x+q*cos(a)+.1*sin(b),y+q*sin(a)-.1*cos(b),z+.34+h)],vary(lin(R.choice(['#d89030','#c86a28','#e8b848','#a8c04a','#8a5a34'])),.15)) for a,b,q,h in((R.uniform(0,6.28),R.uniform(0,6.28),R.uniform(1.9,2.8),R.uniform(-.04,.1)) for _ in range(300))]; mb.build('leaf')
[lathe(x+q*cos(a),y+q*sin(a),z+.08,[(r_,0),(r_*.7,.05),(.01,.06)],'#ff8a3a','glow',10) for q,a,r_ in((.4,.5,.34),(1.1,2.4,.24),(1.2,4.4,.28),(.9,5.6,.18))]; luz(x,y,z+1.0,70,(1,.5,.2),.8)
for a in range(12): t=-.2+a*.44; q=4.4+.5*sin(a*2.1); X,Y=x+q*cos(t),y+q*sin(t); u,v=uv(X,Y); dentro(u,v,.4) and v>nv_+.8 and raiz([(X,Y,z-.1),(X+.3*cos(t),Y+.3*sin(t),z+1.0),(X-.3*cos(t),Y-.3*sin(t),z+1.9),(X-1.0*cos(t),Y-1.0*sin(t),z+2.5)],.24,.04,pel=False)
# a saída para o brejo: um arco de raízes, atrás do ninho
lx,ly=xy(1.0,27.0); ALTO[0]=nova(.42); [raiz([(*xy(1.0+s*1.9,26.2),-3.6),(*xy(1.0+s*1.75,26.4),-.2),(*xy(1.0+s*1.9,26.6),1.5),(*xy(1.0+s*1.1,26.8),2.8),(*xy(1.0-s*.4,26.8),3.1)],.42,.2,pel=False) for s in(-1,1)]; ALTO[0]=0
x,y=xy(1.0,27.6); lathe(x,y,-.16,[(1.5,0),(.01,.01)],'#2c8c94','water',22)
# a entrada: a luz que cai da porta, lá em cima, e a escada de raiz
x,y=xy(-21.6,-20.6); [box(*xy(-22.8+k*.34,-20.2-k*.12),Z(-20,-21)+1.6-k*.22,1.5,.40,.2,vary(lin('#8a6040'),.12),'wood',pi/4-.1+pi/2,.03) for k in range(8)]; [OBST.append((*xy(-22.4+k*.8,-20.4-k*.25),.6,Z(-20,-21))) for k in range(3)]
# capim pálido, raizinhas e folhas caídas
mb=MB()
for _ in range(2600):
    u,v=R.uniform(-27,27),R.uniform(-29,28)
    if not dentro(u,v,.35): continue
    x,y=xy(u,v); z=Z(u,v)
    for k in range(3): a=R.uniform(0,2*pi); h=R.uniform(.08,.22); mb.q([(x+.05*cos(a),y+.05*sin(a),z),(x-.05*cos(a),y-.05*sin(a),z),(x+.10*sin(a),y+.10*cos(a),z+h)],vary(mixc(lin('#7a7a3a'),lin('#d0c068'),R.random()),.15))
for _ in range(620):
    u,v=R.uniform(-27,27),R.uniform(-29,28)
    if not dentro(u,v,.4): continue
    x,y=xy(u,v); z=Z(u,v)+.03; a=R.uniform(0,2*pi); L_=R.uniform(.5,1.5); w=R.uniform(.03,.06); c=vary(lin('#6a4a38'),.2); mb.q([(x-w*sin(a),y+w*cos(a),z),(x+w*sin(a),y-w*cos(a),z),(x+L_*cos(a),y+L_*sin(a),z+.02)],c)
mb.build('leaf')
for _ in range(260):   # gotas de seiva acesa nas paredes, e pedrinhas
    u,v=R.uniform(-27,27),R.uniform(-30,29); f=chao(u,v)
    if -3.4<f<-.3: ball((*xy(u,v),altura(u,v)+.03),R.uniform(.05,.12),R.choice(['#ffb040','#ffd070','#ff8a4c']) if R.random()<.5 else vary(lin('#b89478'),.2),'glow' if R.random()<.4 else 'plain',1)
# ── onde dá para andar ──
q=.25; nu,nv=int(56/q),int(66/q); m=np.zeros((nv,nu),'u1')
for j in range(nv):
    for i in range(nu):
        u,v=-28+i*q,-33+j*q
        if chao(u,v)>.38 and v<27.2: m[j,i]=int(np.clip((altura(u,v)+3)/7*254+1,1,255))
np.save(OUT+'_chao.npy',m); T_=V[V.index('\nflushballs()'):]
# a luz de baixo da terra: quente e fraca, cor de barro e de seiva
T_=T_.replace("sun.energy=4.6; sun.color=(1,.86,.66)","sun.energy=2.9; sun.color=(1,.80,.58)").replace("(.42,.58,1,1)","(.62,.44,.42,1)").replace("inputs[1].default_value=.85","inputs[1].default_value=.66"); CY0=CY_; exec(T_)
