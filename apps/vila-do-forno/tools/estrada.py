# A Estrada do Barreiro (cenário original): usa as peças de vila.py e modela o primeiro lugar fora da vila
#   blender -b --factory-startup -P estrada.py -- 3 32 $PWD/e.exr            → o mapa (1800×1140)
#   blender -b --factory-startup -P estrada.py -- 3 48 $PWD/l1.exr luta 1    → vistas de dentro da estrada (480×300), para ilustração: 1 campo, 2 barreiro, 3 mata
import sys,os
V=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vila.py')).read(); exec(V[:V.index('# ══ O TERRENO ══')]); exec(V[V.index('def ground('):V.index('def slab(')])
W,H,CY_=1800,1140,0
CENA=int(A[4]) if len(A)>4 else 0
q2=sqrt(2); uv=lambda x,y:((x+y)/q2,(y-x)/q2); xy=lambda u,v:((u-v)/q2,(u+v)/q2)      # u = para a direita na tela, v = para o fundo
CAM={0:None,1:((-9.5,-30.5,4.4),(-5.5,-8,1.0)),2:((-13,-3.0,4.6),(-13.5,18,1.2)),3:((10.5,3.5,5.6),(12.5,24,2.8))}[CENA]
LIVRE={0:None,1:(-8.2,-21.5,7.5,8.5),2:(-13.2,5.5,7,6.5),3:(11.2,12.5,6.5,7)}[CENA]     # na batalha, a clareira fica sem objetos (centro u,v e raios)
CAMINHO=[(-19,-17.5),(-14,-14),(-7,-17),(-1,-14),(1.5,-8),(1.5,-1),(-2,4),(-7,5.5),(-10,9.5),(-7,14.5),(-1,15.5),(6,12),(13,13),(18,18),(19.5,25),(20,34)]
RIO=[(-32,3.5),(-24,-1),(-15,-3.2),(-6,-5.4),(1.5,-4.6),(9,-2.6),(16,-6.2),(23,-9),(34,-9)]
def curva(P,n=10):   # Catmull-Rom
    r=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n): t=k/n; r.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return np.array(r+[P[-1]])
CP,RP=curva(CAMINHO),curva(RIO)
def dist(u,v,P):
    p=np.array([u,v]); a,b=P[:-1],P[1:]; d=b-a; t=np.clip(((p-a)*d).sum(1)/((d*d).sum(1)+1e-9),0,1); return float(np.hypot(*(a+d*t[:,None]-p).T).min())
ss=lambda a,b,x:smoothstep((x-a)/(b-a))
BAR=(-17.5,10.5); LAGO=(-27,-21)
def altura(u,v):
    h=.12*sin(u*.35+1)*cos(v*.3)+1.5*ss(8.5,14.5,v+u*.12)*ss(-6,3,u)                 # a mata fica mais alta
    r=math.hypot((u-BAR[0]),(v-BAR[1])*.9)
    for k in range(3): h-=.32*(1-ss(6.6-k*1.75-.35,6.6-k*1.75,r))                      # os degraus do barreiro
    h-=1.25*(1-ss(.75,1.75,dist(u,v,RP)))                                               # o leito do riacho
    h-=1.6*(1-ss(6.6,8.4,math.hypot(u-LAGO[0],(v-LAGO[1])*.8)))                        # o lago do cais
    if v>27.5: h+=2.6*ss(27.5,29,v)*(1-ss(1.6,3.2,abs(u-19.6)))                         # o paredão do fundo, com a garganta da estrada
    return h
# ── o chão: uma malha de quadrados de 0,3 m, com a cor de cada um ──
rs=np.random.default_rng(3); G=rs.random((90,90))
def ruido(x,y,f):
    a,b=(x*f+45)%88,(y*f+45)%88; i,j=int(a),int(b); a,b=a-i,b-j; a,b=a*a*(3-2*a),b*b*(3-2*b); return (G[j,i]*(1-a)+G[j,i+1]*a)*(1-b)+(G[j+1,i]*(1-a)+G[j+1,i+1]*a)*b
P=.2; NU,NV=int(66/P),int(82/P); U0,V0=-33,-39; VT=[]; CO=[]
g1,g2,te1,te2,ba1,ba2,ar=map(lin,('#3c8036','#8cbc48','#b88050','#dcb078','#b0522f','#dc8450','#d0b888'))
for j in range(NV+1):
    for i in range(NU+1):
        u,v=U0+i*P,V0+j*P; h=altura(u,v); inc=max(abs(altura(u+P,v)-h),abs(altura(u,v+P)-h)); n=ruido(u,v,.35)*.6+ruido(u,v,1.1)*.4
        dc=dist(u,v,CP)+(n-.5)*1.1; dr=dist(u,v,RP); br=math.hypot(u-BAR[0],(v-BAR[1])*.9)+(n-.5)*1.0; lg=math.hypot(u-LAGO[0],(v-LAGO[1])*.8)
        if br<7.0: c=mixc(ba1,ba2,min(1,max(0,n*1.2-(inc>.05)*.8)))
        elif dc<1.4: c=mixc(te1,te2,min(1,n*1.2))
        elif dr<1.5+(n-.5) or lg<8.3+(n-.5): c=mixc(ar,te1,n)
        elif v>27.4 and inc>.08: c=mixc(lin('#8a6a58'),lin('#c8a080'),n)
        else: c=mixc(g1,g2,min(1,max(0,n*1.6-.3)))
        VT.append((*xy(u,v),h)); CO.append((*vary(c,.05),1))
FC=[(k,k+1,k+NU+2,k+NU+1) for j in range(NV) for k in range(j*(NU+1),j*(NU+1)+NU)]
me=bpy.data.meshes.new('chao'); me.from_pydata(VT,[],FC); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',[x for c in CO for x in c]); me.materials.append(M['grass']); me.polygons.foreach_set('use_smooth',[True]*len(FC)); sc.collection.objects.link(bpy.data.objects.new('chao',me))
ground(-60,60,-60,60,-.72,'water','#1f97a0',.2)
Z=lambda u,v:altura(u,v)
fora=lambda u,v:bool(LIVRE) and ((u-LIVRE[0])/LIVRE[2])**2+((v-LIVRE[1])/LIVRE[3])**2<1
perto_cam=lambda u,v:bool(CAM) and v<CAM[0][1]+7 and v>CAM[0][1]-4 and abs(u-CAM[0][0])<9
def por(f):   # só põe o objeto se ele não atrapalha a batalha
    def g(u,v,*a,**k):
        if fora(u,v) or perto_cam(u,v): return
        x,y=xy(u,v); f(x,y,Z(u,v)-.03,*a,**k)
    return g
moita,jarro,potes,caixa=map(por,(bush,pot,pots,crate)); arv=por(lambda x,y,z,h,r,*a: (lambda k: tree(x,y,z,h*k,r*k*1.14,*a))(R.uniform(1.12,1.38)))   # árvores altas, cada uma de um tamanho
def pedra(u,v,r,c='#9a92a0',obst=True):
    if fora(u,v) or perto_cam(u,v): return
    x,y=xy(u,v); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,y,Z(u,v)+r*.25)); o=bpy.context.object; o.scale=(1,R.uniform(.75,1.1),R.uniform(.6,.85)); o.rotation_euler=(0,0,R.random()*3)
    for w in o.data.vertices: k=1+R.uniform(-.14,.14); w.co=(w.co[0]*k,w.co[1]*k,w.co[2]*k)
    o.data.materials.append(M['plain']); a=o.data.color_attributes.new('Col','FLOAT_COLOR','CORNER'); a.data.foreach_set('color',[*vary(lin(c),.12),1]*len(o.data.loops)); o.pass_index=R.randint(1,30000)
    if obst: OBST.append((x,y,r+.08,Z(u,v)))
def placa(u,v,ang,c='#c08850'):
    if fora(u,v): return
    x,y=xy(u,v); z=Z(u,v); lathe(x,y,z,[(.1,0),(.08,1.7),(.02,1.75)],'#7a5236','plain',8); box(x,y,z+1.05,1.5,.12,.5,c,'wood',ang,.03); OBST.append((x,y,.25,z))
def cerca(P,passo=1.3):
    for (u0,v0),(u1,v1) in zip(P,P[1:]):
        L=math.hypot(u1-u0,v1-v0); k=max(1,round(L/passo)); a=atan2(v1-v0,u1-u0)+pi/4
        for i in range(k+1):
            t=i/k; u,v=u0+(u1-u0)*t,v0+(v1-v0)*t
            if fora(u,v) or perto_cam(u,v): continue
            x,y=xy(u,v); z=Z(u,v); lathe(x,y,z-.1,[(.11,0),(.1,.95),(.01,1.05)],vary(lin('#a87a4c'),.12),'plain',8); OBST.append((x,y,.35,z))
            if i<k: x2,y2=xy(u+(u1-u0)*.5/k,v+(v1-v0)*.5/k); [box(x2,y2,z+h,L/k,.08,.12,vary(lin('#b88a58'),.12),'wood',a,.02) for h in(.35,.68)]
# ── o cais e o barco que trouxe a gente ──
px,py=xy(-19.8,-18.0); box(px,py,-.2,5.2,1.9,.16,'#a87444','wood',atan2(1,1)-pi/4+pi/8,.02)
for t in(-2,0,2):
    for s in(-.9,.9): a=pi/8; lathe(px+t*cos(a)-s*sin(a),py+t*sin(a)+s*cos(a),-1.5,[(.14,0),(.14,1.9),(.02,1.95)],'#6e4628','plain',10)
i0=V.index('def boat(x,y,a):'); exec(V[i0:V.index('boat(14.4,-8.6,.1)')]); bx,by=xy(-22.4,-21.0); boat(bx,by,pi/8)
lamp(*xy(-16.4,-17.6),Z(-16.4,-17.6)); potes(-17.6,-13.6,5,.6); placa(-14.6,-16.6,-pi/4+.2)
# ── a ponte de madeira ──
Bz=lambda v:.10+.55*sin(pi*min(1,max(0,(v+8.0)/6.6)))
for k in range(20):
    v=-7.9+k*.33; x,y=xy(1.5,v); box(x,y,Bz(v)-.06,2.3,.30,.12,vary(lin('#b8824e'),.14),'wood',pi/4,.02)
for s in(-1.12,1.12):
    for k in range(6): v=-7.8+k*1.27; x,y=xy(1.5+s,v); lathe(x,y,Bz(v)-.7,[(.12,0),(.11,1.6),(.02,1.7)],'#8a5a38','plain',8); ball((x,y,Bz(v)+1.0),.13,'#1f8f8f','glaze')
    for k in range(15): v=-7.6+k*.44; x,y=xy(1.5+s,v); box(x,y,Bz(v)+.6,.1,.5,.1,'#c89058','wood',pi/4,.02)
# ── 1ª parte: o campo ──
cerca([(-12,-10.6),(-6,-10.2),(-3.4,-9.4)]); cerca([(5.4,-17.5),(9,-14),(9.4,-9.4)]); cerca([(-24,-9),(-19,-8.4),(-15.5,-9.4)])
for u,v,h,r,c in((-22,-6,2.6,1.4,0),(-26,-10,2.8,1.5,0),(-11,-8,2.3,1.2,1),(-3.5,-22.5,2.5,1.3,0),(5,-21,2.6,1.4,1),(12,-12,2.6,1.4,0),(17,-15,2.8,1.5,0),(22,-19,2.8,1.5,2),(22,-12.2,2.4,1.2,0),(-13,-23.5,2.6,1.4,2),(-6.5,-27,2.6,1.4,0),(12,-24,2.7,1.4,0),(18,-26,2.8,1.5,1),(3,-29,2.7,1.4,0),(27,-15,2.8,1.4,0),(-20,-29,2.6,1.4,0)): arv(u,v,h,r,*((('#23603a','#9ccf4a'),),(('#23603a','#9ccf4a'),'#ff8a2a'),(('#8a3a5a','#ffb0c0'),))[c])
for u,v,r in((-9.5,-11.6,.5),(3.6,-11,.5),(7.6,-19,.6),(-18,-11.4,.55),(14.6,-17.4,.6),(-10,-20.6,.5),(1,-19.6,.45),(19,-10.6,.5)): moita(u,v,r,fl=FL)
# o carrinho de barro que alguém largou
x,y=xy(9.6,-20.4); z=Z(9.6,-20.4); box(x,y,z+.45,2.0,1.2,.55,'#a87444','wood',.5,.03); ball((x,y,z+1.0),.62,'#b8583a','plain'); ball((x+.4,y+.2,z+.95),.42,'#c86a48','plain'); OBST.append((x,y,1.2,z))
for s in(-.72,.72): dx,dy=rot(0,s,.5); bpy.ops.mesh.primitive_cylinder_add(radius=.45,depth=.12,location=(x+dx,y+dy,z+.45),rotation=(pi/2,0,.5),vertices=18); o=bpy.context.object; o.data.materials.append(M['plain']); a=o.data.color_attributes.new('Col','FLOAT_COLOR','CORNER'); a.data.foreach_set('color',[*lin('#6e4628'),1]*len(o.data.loops)); o.pass_index=R.randint(1,30000)
# ── 2ª parte: o barreiro ──
def tijolos(u,v,n=4):
    if fora(u,v) or perto_cam(u,v): return
    x,y=xy(u,v); z=Z(u,v)
    for k in range(n):
        for i in range(3):
            for j in range(2): box(x+(i-1)*.52+(k%2)*.1,y+(j-.5)*.5,z+k*.24,.48,.44,.22,vary(lin('#c8603c'),.2),bev=.03)
    OBST.append((x,y,1.0,z))
tijolos(-9.6,17.2); tijolos(-24.6,14.6,3); tijolos(-13.4,2.6,3)
x,y=xy(*BAR); lathe(x,y,Z(*BAR)+.04,[(2.3,0),(.01,.02)],'#8fb8a8','water',30,smooth=False); 
for u,v,r in((-20.6,7.4,.5),(-13,12.6,.4),(-15.4,6.6,.45),(-22,12.2,.55),(-18.4,15.4,.4)): pedra(u,v,r,'#c8704a')
potes(-12.0,14.4,6,.7); jarro(-15,14.6,.55,'#b8583a'); caixa(-11.4,3.0,.8,.4); caixa(-23.6,6.2,.75,.1)
# o galpão de secagem: quatro postes, prateleiras de jarros e telhado
def galpao(u,v):
    if fora(u,v): return
    x,y=xy(u,v); z=Z(u,v)
    for sx in(-1.9,1.9):
        for sy in(-1.1,1.1): lathe(x+sx,y+sy,z,[(.13,0),(.12,2.6),(.02,2.65)],'#8a5a38','plain',8)
    for h in(.6,1.35): box(x,y+.3,z+h,3.7,.8,.1,'#b8844e','wood',bev=.02); [pot(x-1.5+.6*i,y+.3,z+h+.1,.2,R.choice(GC),R.choice(GC),False) for i in range(6)]
    mb=MB()
    for s,c in((-1,'#1f8f8f'),(1,'#2ca8a0')):
        for i in range(10):
            for j in range(4): a,b=j/4,(j+1)/4; X=x-2.3+i*.46; f=lambda t:(y+s*(1.7-1.7*t),z+2.5+1.0*t); (y0,z0),(y1,z1)=f(a-.04),f(b); mb.q([(X+.02,y0,z0+.06),(X+.44,y0,z0+.06),(X+.44,y1,z1),(X+.02,y1,z1)][::(1 if s<0 else -1)],vary(lin(c),.22))
    mb.build('glaze'); OBST.append((x-1,y,1.3,z)); OBST.append((x+1,y,1.3,z))
galpao=alto(galpao); galpao(-22.5,18.5)
cerca([(-26,4.8),(-21,3.2),(-16.5,2.2)])
for u,v,h,r,c in((-27,9,2.8,1.5,0),(-27.5,17,2.8,1.5,0),(-16,20.5,2.6,1.4,0),(-9,21.5,2.8,1.5,1),(-22,24,2.8,1.5,0),(-14,26,2.8,1.5,0),(-5,9.6,2.4,1.2,1),(-6.5,1.6,2.3,1.1,0),(-20,-1.2+2.2,2.3,1.1,0)): arv(u,v,h,r,*((('#23603a','#9ccf4a'),),(('#23603a','#9ccf4a'),'#ff8a2a'))[c])
# ── 3ª parte: a mata e o forno velho ──
def toco_(u,v,r=.45):
    if fora(u,v) or perto_cam(u,v): return
    x,y=xy(u,v); z=Z(u,v)-.03; lathe(x,y,z,[(r*1.25,0),(r,.25),(r*.96,.55),(.01,.56)],['#6a4630','#7a5236','#e0b880'],'plain',14); OBST.append((x,y,r+.15,z))
for u,v in((3.6,8.4),(9.2,16.4),(16.4,10.0),(22.4,20.6),(2.2,18.6)): toco_(u,v,R.uniform(.4,.58))
def cogumelos(u,v,n=5):
    for _ in range(n): a,b=u+R.uniform(-.7,.7),v+R.uniform(-.7,.7); x,y=xy(a,b); z=Z(a,b)-.02; k=R.uniform(.12,.22); lathe(x,y,z,[(k*.4,0),(k*.35,k*1.4)],'#f0e2c8','plain',8); lathe(x,y,z+k*1.3,[(k*1.15,0),(k*.8,k*.6),(.01,k*.85)],R.choice(['#d8483c','#e89a3c']),'plain',12)
if not CENA: [cogumelos(u,v) for u,v in((4.6,7.4),(9.8,18.2),(24,14.4),(16.8,22.4),(0,19.6))]
ALTO[0]=nova(); FORNO=ALTO[0]   # o forno velho
fu,fv=8.6,21.5; x,y=xy(fu,fv); z=Z(fu,fv)
lathe(x,y,z-.1,[(2.6,0),(2.65,.9),(2.55,2.2),(2.2,3.3)],'#94604c','brick',36); OBST.append((x,y,2.9,z)); door(x,y,z,2.62,F-.25,2,1.4,1.9,'#2a1c28','#c8b494',False)
for k in range(15): a=2*pi*k/15; rr=2.05; box(x+rr*cos(a),y+rr*sin(a),z+3.1,.75,.42,R.uniform(.2,1.5),vary(lin('#94604c'),.15),'brick',a+pi/2,.03)
ALTO[0]=0
for k in range(16): a=R.uniform(-2.4,.9); d_=R.uniform(2.9,4.4); bx_,by_=x+d_*cos(a),y+d_*sin(a); u,v=uv(bx_,by_); box(bx_,by_,Z(u,v)-.04,.48,.3,.24,vary(lin('#a8644c'),.2),'plain',R.random()*3,.04)
ALTO[0]=FORNO; mb=MB(); [leaves(mb,(x+2.5*cos(a),y+2.5*sin(a),z+R.uniform(.6,3.2)),.55,60,('#2c6b3c','#8cc850'),.15) for a in(-2.3,-2.0,-.5,-.2,.1)]; mb.build('leaf'); ALTO[0]=0   # a hera some junto com ele
for u,v,h,r,c in((2.6,24,3,1.6,0),(-3,24,3,1.6,0),(5,17.4,2.4,1.2,0),(14.6,24.4,3,1.6,0),(24.6,24,3,1.6,0),(26,17,3,1.6,0),(23,11,2.8,1.5,1),(28,8,2.8,1.5,0),(19,6.4,2.7,1.4,0),(12,6.6,2.5,1.3,0),(6.6,4.6,2.5,1.3,1),(24,2,2.8,1.5,0),(16,1.4,2.6,1.4,0),(10,1.6,2.3,1.1,0),(28,-3,2.8,1.5,0),(20,-3.4,2.5,1.3,1),(-1,28.8,2.4,1.2,0),(6,29.2,2.4,1.2,0),(12,29,2.4,1.2,0),(26,29.5,2.4,1.2,0),(-8,29,2.4,1.2,0),(-18,30,2.4,1.2,0),(0.4,26.6,2.8,1.5,0),(27.5,21,3,1.6,1),(25.4,13.6,2.6,1.4,0),(27.4,12,2.8,1.5,0),(21.6,8.6,2.6,1.4,0),(25.6,5.4,2.7,1.4,1),(14.4,4.0,2.4,1.2,0),(21.6,-.4,2.6,1.4,0),(26,-.4,2.7,1.4,0),(12.2,26.6,2.8,1.5,0),(15.4,28.6,2.6,1.4,0),(4.6,26.4,2.8,1.5,1),(25.6,-11,2.7,1.4,0),(24.6,-22.6,2.8,1.5,0),(20.6,-23.8,2.6,1.4,0),(8.6,-27.6,2.7,1.4,0),(-24.6,21.6,2.8,1.5,0),(-18.6,23.4,2.7,1.4,0),(-26.4,12.8,2.6,1.4,0),(-28,1,2.7,1.4,0)): arv(u,v,h,r,*((('#1f5538','#84bc48'),),(('#7a4418','#f0a83c'),))[c])
for u,v,r in((3.4,14.8,.5),(16.6,15.8,.5),(20.6,12.6,.55),(14,18.6,.5),(6.4,9.0,.5),(24,6,.6),(8.4,-.4,.5)): moita(u,v,r,('#2c6b3c','#8cc850'))
for u,v,r in((17.2,26.8,.8),(22.6,27.0,.9),(12.6,16.4,.5),(1.4,11.6,.45),(25,-6,.7),(6.6,-1.0,.5),(-3.2,-1.6,.5),(-10,-1.4,.45),(4.6,-7.4,.45),(-9.6,-6.4,.5),(12.6,-6.6,.6)): pedra(u,v,r)
# a estrada para a próxima vila, fechada por um tronco caído
if not CENA:
    for (a,b),(c,d_),r in(((17.6,24.6),(22.2,25.4),.42),((18.0,25.6),(21.6,24.2),.32)):
        x0,y0=xy(a,b); x1,y1=xy(c,d_); L=math.hypot(x1-x0,y1-y0); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=L,location=((x0+x1)/2,(y0+y1)/2,Z((a+c)/2,(b+d_)/2)+r+.25),rotation=(pi/2,0,atan2(y1-y0,x1-x0)+pi/2),vertices=14); o=bpy.context.object; o.data.materials.append(M['wood']); at=o.data.color_attributes.new('Col','FLOAT_COLOR','CORNER'); at.data.foreach_set('color',[*lin('#8a5a38'),1]*len(o.data.loops)); o.pass_index=R.randint(1,30000)
        for k in range(7): t=k/6; OBST.append((x0+(x1-x0)*t,y0+(y1-y0)*t,.5,Z(a,b)))
    placa(17.0,22.6,-pi/4)
# capim, flores e folhas soltas
mb=MB()
for _ in range(5200):
    u,v=R.uniform(-28,28),R.uniform(-33,30)
    if dist(u,v,CP)<1.7 or dist(u,v,RP)<2.2 or math.hypot(u-BAR[0],v-BAR[1])<7.6 or math.hypot(u-LAGO[0],(v-LAGO[1])*.8)<8.6 or perto_cam(u,v): continue
    x,y=xy(u,v); z=Z(u,v)
    for k in range(4): a=R.uniform(0,2*pi); q=.08; h=R.uniform(.12,.3); mb.q([(x+q*cos(a),y+q*sin(a),z),(x-q*cos(a),y-q*sin(a),z),(x+.12*sin(a),y+.12*cos(a),z+h)],vary(mixc(lin('#3f8a3c'),lin('#b9dc5a'),R.random()),.15))
mb.build('leaf')
for _ in range(70):
    u,v=R.uniform(-27,27),R.uniform(-30,27)
    if dist(u,v,CP)<1.9 or dist(u,v,RP)<2.2 or math.hypot(u-BAR[0],v-BAR[1])<7.6 or math.hypot(u-LAGO[0],(v-LAGO[1])*.8)<8.6 or perto_cam(u,v): continue
    x,y=xy(u,v); flowers(x,y,Z(u,v),R.uniform(.4,.9),R.randint(4,9),fl=R.choice([FL,['#ffffff','#ffd94f'],['#c58bff','#ff9ad0']]))
for _ in range(16):
    k=R.randint(6,len(RP)-8); u,v=RP[k]; u,v=u+R.uniform(-.6,.6),v+R.uniform(-.5,.5)
    if abs(u-1.5)<2.4: continue
    x,y=xy(u,v); lathe(x,y,-.70,[(.3,0),(.3,.03),(.01,.02)],vary(lin('#5fae4a'),.2),'leaf',12); R.random()<.4 and ball((x,y,-.58),.14,'#ffb0d0')
# ── onde dá para andar: uma imagem de 0,25 m por ponto em (u,v); 0 = não dá, 1..255 = altura ──
if not CENA:
    q=.25; nu,nv=int(56/q),int(66/q); m=np.zeros((nv,nu),'u1')
    for j in range(nv):
        for i in range(nu):
            u,v=-28+i*q,-33+j*q; h=altura(u,v)
            if abs(u-1.5)<.95 and -8.3<v<-1.1: h=max(h,Bz(v)) if -8.1<v<-1.4 else h
            elif abs(u-1.5)<1.35 and -7.4<v<-2.0: continue
            elif dist(u,v,RP)<1.35: continue
            cx_,cy_=xy(u,v); a=pi/8; dx,dy=(cx_-px)*cos(a)+(cy_-py)*sin(a),-(cx_-px)*sin(a)+(cy_-py)*cos(a); cais=abs(dx)<2.5 and abs(dy)<.85
            if cais: h=max(h,-.04)
            if h<-.35 and not math.hypot(u-BAR[0],v-BAR[1])<7: continue
            if math.hypot(u-BAR[0],(v-BAR[1])*.9)<2.9 or v>27.2 and abs(u-19.6)>1.6 or v>26: continue
            m[j,i]=int(np.clip((h+3)/7*254+1,1,255))
    np.save(OUT+'_chao.npy',m)
if CENA:
    (a,b,c),(d_,e_,f_)=CAM; MIRA=((*xy(a,b),c),(*xy(d_,e_),f_)); LUTA=True
CY0=CY_; exec(V[V.index('\nflushballs()'):])
