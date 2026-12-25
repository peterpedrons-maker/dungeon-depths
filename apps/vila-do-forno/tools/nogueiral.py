# Nogueiral, a vila da mata (cenário original): casas em troncos ocos e cascas de noz, em volta da Nogueira-Mãe, com o forno apagado nas raízes
#   blender -b --factory-startup -P nogueiral.py -- 2 36 $PWD/n.exr   → o mapa (1800×1140); `sem`, `chao`, `g0`... e `lista` como em estrada.py
import sys,os
D_=os.path.dirname(os.path.abspath(__file__)); V=open(D_+'/vila.py').read(); E=open(D_+'/estrada.py').read()
exec(V[:V.index('# ══ O TERRENO ══')]); exec(V[V.index('def ground('):V.index('def slab(')])
W,H,CY_=1800,1140,1; CENA=0; CAM=LIVRE=None
q2=sqrt(2); uv=lambda x,y:((x+y)/q2,(y-x)/q2); xy=lambda u,v:((u-v)/q2,(u+v)/q2)      # u = para a direita na tela, v = para o fundo
exec(E[E.index('def curva('):E.index('CP,RP=')])
CP=curva([(-19,-38),(-18.4,-27),(-14.5,-19.5),(-9,-14.5),(-6,-10),(-3.6,-5),(-.8,.5),(0,5),(0,11.5),(3,15.5),(9,16.8),(14.6,14),(16,8.6),(15.2,3),(14.4,-3),(10.4,-7.6),(4,-8.4),(-4,-7)]); CP2=curva([(9,16.8),(10.6,19.5),(10.5,24)])
RP=curva([(-36,15.5),(-26,13),(-16,11.4),(-7,8.6),(0,8.2),(6,8.4),(11,5.2),(15.2,.4),(20,-4.4),(27,-6.4),(36,-6)])
i0=E.index('def dist('); exec(E[i0:E.index('BAR=')]); dist0=dist
dist=lambda u,v,P: min(dist0(u,v,CP),dist0(u,v,CP2)) if P is CP else dist0(u,v,P)
BAR=LAGO=(900,900); PRACA=(-6,-5.4); MAE=(-7.4,2.0)
def altura(u,v):
    h=.14*sin(u*.32+1)*cos(v*.28)+1.15*ss(11.5,16.5,v+.12*u)                              # a mata funda fica mais alta
    h=h*ss(5.5,9,math.hypot(u-PRACA[0],v-PRACA[1]))                                       # a praça é plana
    h-=1.25*(1-ss(.8,1.9,dist(u,v,RP)))                                                   # o riacho
    if v>27: h+=2.9*ss(27,28.6,v+.5*sin(u*.6))                                            # o paredão do fundo
    return h
s_=E[E.index('# ── o chão: uma malha'):E.index('# ── o cais e o barco')]; s_=s_.replace("'#3c8036','#8cbc48'","'#8a4a26','#dc9440'").replace("'#b88050','#dcb078'","'#5c3e38','#947058'"); s_=s_.replace('if br<7.0:','if math.hypot(u-PRACA[0],(v-PRACA[1])/1.05)<6.2+(n-.5)*1.2: c=mixc(te1,te2,min(1,n*1.1))\n        elif br<7.0:'); exec(s_)
# ── peças da mata ──
MAD,MAD2='#7a5236','#a87848'
def tubo(mb,p,q,r0,r1,c,k=10):
    p,q=np.array(p,float),np.array(q,float); d=q-p; d/=np.linalg.norm(d); a=np.cross(d,[.3,.2,.9]); a/=np.linalg.norm(a); b=np.cross(d,a); f=lambda o,r,t:o+(a*cos(t)+b*sin(t))*r
    for j in range(k): t0,t1=2*pi*j/k,2*pi*(j+1)/k; mb.q([f(p,r0,t0),f(p,r0,t1),f(q,r1,t1),f(q,r1,t0)],vary(c,.14))
def casca(x,y,z,raio,h,c,seg=56,nz=16,rug=.05,sulcos=13,topo=None):   # um corpo de casca enrugada: raio(t, z de 0 a 1)
    mb=MB(); c=lin(c); f=lambda j,i:(lambda t,k:(lambda r:(x+r*cos(t),y+r*sin(t),z+h*k))(raio(t,k)*(1+rug*sin(sulcos*t+2.2*sin(5*k+t*2))+rug*.5*sin(29*t+7*k))))(2*pi*j/seg,i/nz)
    for i in range(nz):
        for j in range(seg): s=sin(sulcos*2*pi*j/seg+2.2*sin(5*i/nz+4*pi*j/seg)); mb.q([f(j,i),f(j+1,i),f(j+1,i+1),f(j,i+1)],vary([v*(.86+.24*s) for v in c],.12))
    if topo: mb.q([f(j,nz) for j in range(seg)],lin(topo))
    return mb.build('plain',True)
perto_=lambda t,a,l:math.exp(-(((t-a+pi)%(2*pi)-pi)/l)**2)
def casa_tronco(u,v,r,h,a,wins,rc,dc='#3a6a5a',rh=2.0,flor=True):   # um tronco oco com porta, janelas e telhado de folhas
    x,y=xy(u,v); z=Z(u,v)-.05; OBST.append((x,y,r+.35,z))
    casca(x,y,z,lambda t,k:r*(1+(.42*math.exp(-k*h*1.5)*(1-.95*perto_(t,a,.55))*(.6+.4*sin(5*t+x)))+.03*k),h,MAD); door(x,y,z,r*1.03,a,2,1.1,2.06,dc,'#d8b27c')
    for b,zz,g in wins: window(x,y,r*1.03,b,z+zz,2,.40,glow=g)
    mb=MB(); c=lin(MAD2)
    for j in range(26): t=2*pi*j/26; b0,b1=r*1.0,r+.34; p=lambda q,tt,zz:(x+q*cos(tt),y+q*sin(tt),z+zz); mb.q([p(b0,t,h-.1),p(b1,t,h-.02),p(b1,t+.22,h-.02),p(b0,t+.22,h-.1)],vary(c,.15))
    mb.build('plain'); roof(x,y,z+h-.05,lambda t:(r+.62)*(1-t)**.7*(1+.10*sin(pi*t))+.10,lambda t:rh*(t**1.05),2,*rc,tw=.42)
    mb=MB(); g=(x+.5*r,y-.3*r,z+h+rh*.62); tubo(mb,(x,y,z+h+rh*.5),(g[0]+.5,g[1]-.2,g[2]+1.0),.16,.09,lin(MAD)); mb.build('plain'); mb=MB(); q=(g[0]+.6,g[1]-.25,g[2]+1.3); ball(q,.42,'#2c6b3c','leaf'); leaves(mb,q,.55,120,('#2c6b3c','#9ccf4a'),.13); mb.build('leaf')
    if flor: [bush(x+(r+.55)*cos(a+s*.95),y+(r+.55)*sin(a+s*.95),z,.36,fl=FL) for s in(-1,1)]
def casa_noz(u,v,r,a,wins,dc='#b8583a',tom='#b8834c'):   # meia casca de noz emborcada, com um broto no alto
    x,y=xy(u,v); z=Z(u,v)-.05; OBST.append((x,y,r+.3,z)); h=r*1.42; e=a+pi/2; rr=lambda t,k:r*math.sqrt(max(0,1-(k*.985)**2.3))*(1+.05*abs(cos(t-e))**10); casca(x,y,z,rr,h,tom,rug=.045,sulcos=11,nz=22)
    mb=MB()
    for s in(0,pi):   # a emenda da casca, saltada
        for i in range(14): k0,k1=i/14,(i+1)/14; f=lambda k,d:(x+(rr(e+s,k)+d)*cos(e+s),y+(rr(e+s,k)+d)*sin(e+s),z+h*k); tubo(mb,f(k0,.03),f(k1,.03),.13,.13,lin('#d8a868'),7)
    mb.build('plain',True); door(x,y,z,r*.985,a,2,1.05,1.95,dc,'#ecd6a4')
    for b,zz,g in wins: window(x,y,r*math.sqrt(1-(zz/h)**2.3)*1.0,b,z+zz,2,.34,glow=g)
    lathe(x,y,z+h-.12,[(.13,0),(.10,.7),(.05,1.1)],'#5a8a3a','plain',8); mb=MB(); [mb.q([(x,y,z+h+.9),(x+.55*cos(t)-.3*sin(t),y+.55*sin(t)+.3*cos(t),z+h+1.25),(x+1.25*cos(t),y+1.25*sin(t),z+h+1.2),(x+.55*cos(t)+.3*sin(t),y+.55*sin(t)-.3*cos(t),z+h+1.25)],vary(lin('#8cc84a'),.1)) for t in(-.2,2.6)]; mb.build('leaf')
    lathe(x+(r+.5)*cos(a+.9),y+(r+.5)*sin(a+.9),z,[(.3,0),(.36,.5),(.3,.5)],'#1f8f8f','glaze',14); flowers(x+(r+.5)*cos(a+.9),y+(r+.5)*sin(a+.9),z+.5,.26,8)
casa_tronco,casa_noz=alto(casa_tronco),alto(casa_noz)
def cogumelao(u,v,r,h,c=('#6a3a8a','#a868c0')):   # cogumelos do tamanho de uma árvore, que acendem de leve
    x,y=xy(u,v); z=Z(u,v)-.05; OBST.append((x,y,.42*r+.1,z)); lathe(x,y,z,[(.34*r,0),(.24*r,h*.3),(.2*r,h*.8),(.26*r,h)],'#f0e2c8','plain',16); lathe(x,y,z+h*.86,[(.2*r,.04),(r*.96,.02),(r,.14)],'#ffd890','glow',30); lathe(x,y,z+h*.86,[(r,.12),(r*1.0,.3),(r*.84,.3+.32*r),(r*.5,.3+.54*r),(.01,.3+.62*r)],[c[0],c[0],c[1],c[1]],'glaze',30)
    for k in range(9): t=2.4*k; q=(.25+.6*((k*.37)%1))*r; b=.3+.62*r*math.sqrt(max(0,1-(q/r)**2.2)); ball((x+q*cos(t),y+q*sin(t),z+h*.86+b),.09+.10*r*((k*.61)%1),'#fff0b0','glow',1)
    L=bpy.data.lights.new('c','POINT'); L.energy=22; L.color=(1,.72,.42); L.shadow_soft_size=.3; o=bpy.data.objects.new('c',L); o.location=(x,y,z+h*.7); sc.collection.objects.link(o)
cogumelao=alto(cogumelao)
def rodelas(P,rmin=.26,rmax=.5):   # chão de rodelas de tora
    mb=MB()
    for (u,v,r) in P:
        x,y=xy(u,v); z=Z(u,v)+.035; c=vary(lin(R.choice(['#c89a62','#b8864e','#d8b078','#a87848'])),.1); k=12; e=[1+R.uniform(-.06,.06) for _ in range(k)]; f=lambda q,j,zz:(x+q*e[j%k]*cos(2*pi*j/k),y+q*e[j%k]*sin(2*pi*j/k),zz)
        for q0,q1,m in((1,.86,.52),(.86,.6,1.0),(.6,.52,.8),(.52,.26,1.06),(.26,.2,.8),(.2,.001,1.08)):
            for j in range(k): mb.q([f(r*q0,j,z),f(r*q0,j+1,z),f(r*q1,j+1,z),f(r*q1,j,z)],[w*m for w in c])
        for j in range(k): mb.q([f(r,j,z-.12),f(r,j+1,z-.12),f(r,j+1,z),f(r,j,z)],[w*.4 for w in c])
    mb.build('plain')
def ponte(u0,v0,L=6.6):   # tábuas em arco, com corrimão de galho
    Bz=lambda v:.10+.55*sin(pi*min(1,max(0,(v-v0)/L)))+min(Z(u0,v0-.2),Z(u0,v0+L+.2))*(0 if v<v0+L/2 else 1)*0
    for k in range(20): v=v0+.1+k*.33; x,y=xy(u0,v); box(x,y,Bz(v)-.06,2.3,.30,.12,vary(lin('#a8764a'),.16),'wood',pi/4,.02)
    for s in(-1.12,1.12):
        for k in range(6): v=v0+.2+k*1.27; x,y=xy(u0+s,v); lathe(x,y,Bz(v)-.7,[(.12,0),(.11,1.6),(.02,1.7)],MAD,'plain',8); ball((x,y,Bz(v)+1.0),.14,'#8cc850','leaf')
        mb=MB(); [tubo(mb,(*xy(u0+s,v0+.2+k*.63),Bz(v0+.2+k*.63)+.78),(*xy(u0+s,v0+.2+(k+1)*.63),Bz(v0+.2+(k+1)*.63)+.78),.07,.07,lin('#8a6040'),7) for k in range(10)]; mb.build('plain')
    PONTES.append((u0,v0,L,Bz))
PONTES=[]
# ── a praça de rodelas e o caminho calçado ──
P=[]; t_=0
while len(P)<330 and t_<16000:
    t_+=1; a=R.uniform(0,2*pi); q=5.9*sqrt(R.random()); r=R.uniform(.24,.52); u,v=PRACA[0]+q*cos(a),PRACA[1]+q*sin(a)*1.05
    if all(math.hypot(u-o[0],v-o[1])>r+o[2]+.03 for o in P): P.append((u,v,r))
for k in range(0,len(CP),3):
    for s in(-1,0,1):
        u,v=CP[k][0]+s*.62+R.uniform(-.2,.2),CP[k][1]+R.uniform(-.4,.4); r=R.uniform(.2,.4)
        if R.random()<.62 and abs(v)<30 and dist0(u,v,RP)>2.2 and all(math.hypot(u-o[0],v-o[1])>r+o[2]+.04 for o in P): P.append((u,v,r))
rodelas(P)
# ── a Nogueira-Mãe e o forno frio nas raízes ──
ALTO[0]=nova(.62); x,y=xy(*MAE); z=Z(*MAE)-.1; OBST.append((x,y,2.75,z)); A0=-pi/4
casca(x,y,z,lambda t,k:1.75*(1+1.05*math.exp(-k*7.2*1.0)*(.55+.45*sin(6*t+.6))*(1-.8*perto_(t,A0,.6))-.18*k),7.2,'#80583c',72,26,.06,15)
for k in range(8):
    a=k*2*pi/8+.3
    if perto_(a%(2*pi),A0%(2*pi),.75)>.4: continue
    mb=MB(); q=[(1.6,.9),(2.6,.34),(3.7,.04),(4.6,-.25)]; w=R.uniform(-.25,.25); [tubo(mb,(x+q[i][0]*cos(a+w*i),y+q[i][0]*sin(a+w*i),z+q[i][1]),(x+q[i+1][0]*cos(a+w*(i+1)),y+q[i+1][0]*sin(a+w*(i+1)),z+q[i+1][1]),.52-.14*i,.38-.12*i,lin('#7a5236'),9) for i in range(3)]; mb.build('plain',True)
CL=[]; mb=MB()
for k in range(9): a=k*2*pi/9+.2; e=3.1+.9*(k%2); p1=(x+e*.45*cos(a),y+e*.45*sin(a),z+7.6+.3*(k%3)); p2=(x+e*cos(a),y+e*sin(a),z+8.3+.8*(k%2)); tubo(mb,(x+.7*cos(a),y+.7*sin(a),z+6.0),p1,.42,.30,lin(MAD)); tubo(mb,p1,p2,.30,.16,lin(MAD)); CL.append((p2,1.75+.25*(k%2)))
mb.build('plain',True); CL+=[((x,y,z+10.3),2.3),((x+1.6,y-1.2,z+9.4),1.9),((x-1.5,y+1.1,z+9.6),1.9)]; mb=MB()
for c,r in CL: ball(c,r*.86,'#23603a','leaf',3); leaves(mb,c,r,int(210*r*r),('#23603a','#a4d24e'),.19)
mb.build('leaf')
for c,r in CL[:9]:
    for _ in range(4): t,e=R.uniform(0,2*pi),R.uniform(-.5,.5); ball((c[0]+r*cos(t)*cos(e),c[1]+r*sin(t)*cos(e),c[2]+r*sin(e)),.17,R.choice(['#c8904c','#b8d060']),'plain',1)
fx,fy=x+2.0*cos(A0),y+2.0*sin(A0); lathe(fx,fy,z,[(1.62,0),(1.66,.5),(1.62,1.5),(1.3,2.3),(.7,2.85),(.01,3.0)],'#b06a50','brick',34); lathe(fx,fy,z,[(1.78,0),(1.78,.32),(1.62,.42)],'#c8b494','plain',34); door(fx,fy,z,1.62,A0,2,1.25,1.7,'#1a1420','#d8c8a4',False)
mb=MB()
for j in range(30):
    t0,t1=2*pi*(j+.05)/30,2*pi*(j+.95)/30; f=lambda r,t,h:(fx+r*cos(t),fy+r*sin(t),z+h); mb.q([f(1.60,t0,1.62),f(1.60,t1,1.62),f(1.40,t1,2.12),f(1.40,t0,2.12)],vary(lin('#3a8a5a' if j%2 else '#e8dcc0'),.12))
mb.build('glaze'); mb=MB(); [leaves(mb,(fx+1.5*cos(a),fy+1.5*sin(a),z+h_),.5,46,('#2c6b3c','#8cc850'),.14) for a,h_ in((-2.1,1.9),(-1.9,1.2),(.4,1.8),(.6,.9),(-.2,2.7))]; mb.build('leaf')
for a in(-2.35,.78): lx,ly=x+3.3*cos(a),y+3.3*sin(a); mb=MB(); tubo(mb,(lx,ly,z+7.2),(lx,ly,z+3.9),.025,.025,lin('#4a3a30'),5); mb.build('plain'); ball((lx,ly,z+3.7),.26,'#ffc060','glow'); lathe(lx,ly,z+3.86,[(.3,0),(.16,.16),(.03,.26)],'#3a8a5a','glaze',12)
ALTO[0]=0; [ball((fx+1.9*cos(A0)+R.uniform(-.7,.7),fy+1.9*sin(A0)+R.uniform(-.7,.7),z+.12),R.uniform(.08,.16),R.choice(['#5a5258','#3c363e','#8a8088']),'plain',1) for _ in range(16)]   # cinza fria na boca do forno
# ── as casas da vila ──
G1_,G2_=('#2a6a42','#8cc85a'),('#5a3c7c','#a884d0'); T3=('#1a6a6a','#4cc0a8')
casa_tronco(-15.6,-6.4,1.75,2.9,S,[(F,1.7,True),(F+.75,1.75,True)],G2_); casa_tronco(-15.4,2.6,1.6,3.3,F+.2,[(S-.1,1.7,True),(S-.1,2.75,False)],G1_,'#8a4a2c')
casa_tronco(2.9,-1.6,1.55,2.8,F-.1,[(S,1.6,True)],T3,'#a8501c'); casa_tronco(8.7,-2.8,1.9,3.1,F,[(S,1.7,True),(F+.8,1.8,True)],G2_,'#2c6a78')
casa_noz(-14.4,-13.0,1.75,S-.1,[(F-.05,1.15,True)]); casa_noz(-20.6,-1.0,1.7,S-.2,[(F,1.1,True)],'#2c6a78','#a8743e'); casa_noz(2.6,-14.2,1.65,F+.25,[(S,1.1,True)],'#6b4a9a')
# ── o mercado, a oficina de madeira e as coisas da praça ──
exec(V[V.index('def stall('):V.index('stall(',V.index('def stall(')+12)].rsplit('\n',1)[0])
exec(V[V.index('def bunting('):V.index('if not LUTA: bunting(')])
stall(*xy(-.6,-9.8),Z(-.6,-9.8),0,'#2f8f5a','#f4e8c8',['#c8904c','#e8a03c','#8cc850','#a86a3c'])
def toras(u,v,n=4,a=pi/4):
    x,y=xy(u,v); z=Z(u,v)
    for i in range(n-1):
        for j in range(n-i):
            o=(j+i*.5-(n-1)/2)*.46; dx,dy=rot(0,o,a); mb=MB(); X,Y,Zz=x+dx,y+dy,z+.22+i*.4; ex,ey=rot(.95,0,a); tubo(mb,(X-ex,Y-ey,Zz),(X+ex,Y+ey,Zz),.22,.22,lin(MAD),12)
            for s in(-1,1): d=np.array([ey*s,-ex*s])/.95; mb.q([(X+s*ex*1.005+.20*cos(2*pi*k/12)*-ey/.95,Y+s*ey*1.005+.20*cos(2*pi*k/12)*ex/.95,Zz+.20*sin(2*pi*k/12)) for k in range(12)][::(1 if s>0 else -1)],vary(lin('#e0b880'),.1))
            mb.build('plain')
    OBST.append((x,y,.95,z))
toras(-18.6,-9.6); toras(-20.2,-7.6,3); toras(6.2,-6.2,3,.2)
def totem(u,v,s=1):   # bichinhos talhados em madeira, da oficina
    x,y=xy(u,v); z=Z(u,v); lathe(x,y,z,[(.42,0),(.42,.18),(.34,.2)],'#c8b494','plain',14); lathe(x,y,z+.2,[(.32*s,0),(.38*s,.35*s),(.26*s,.7*s)],'#c08a50','wood',14); ball((x,y,z+.2+.95*s),.36*s,'#d09a5c','plain')
    for q in(-1,1): ball((x+q*.18*s,y+q*.18*s,z+.2+1.3*s),.13*s,'#a87848','plain'); ball((x+.24*s+q*.08*s,y-.24*s+q*.08*s,z+.2+1.0*s),.05*s,'#2a1c24','plain')
    OBST.append((x,y,.5,z))
totem(-1.6,-11.6,.9); totem(-11.7,-9.6); totem(-12.6,-9.0,.75)
for u,v,a in((-9.8,-10.2,.2),(-.4,-2.6,pi/2)): bench(*xy(u,v),Z(u,v),a)
for u,v in((-11.4,-1.6),(-.6,-5.8),(-10.2,-15.6),(1.8,4.0),(11.8,-10.0),(-16.6,-22.6)): lamp(*xy(u,v),Z(u,v))
potes(-17.8,-5.0,5,.5); potes(4.6,-4.6,4,.5); caixa(.9,-11.2,.7,.3); caixa(1.7,-10.6,.55,.8); caixa(-13.6,-3.6,.65,.2)
bunting((*xy(-13.6,-5.6),Z(-13.6,-5.6)+2.9),(*xy(-9.6,-1.0),3.9),.5); bunting((*xy(-5.2,.4),3.9),(*xy(1.6,-2.4),2.9),.5)
placa(-16.2,-24.6,-pi/4+.2); placa(1.6,12.4,-pi/4); placa(12.6,-5.4,-pi/4+.5)
cerca([(-23,3.4),(-19.4,5.8),(-14.4,6.6)]); cerca([(5.6,-10.6),(8.6,-11.4)])
ponte(0,4.9); ponte(15.1,-3.0)
# uma horta de nogueirinhas
for i in range(3):
    for j in range(2): u,v=-20.6+i*1.5,-15.6+j*1.5; x,y=xy(u,v); lathe(x,y,Z(u,v),[(.42,0),(.4,.1),(.01,.14)],'#5a3a2a','plain',12); lathe(x,y,Z(u,v)+.1,[(.05,0),(.03,.6)],MAD,'plain',6); ball((x,y,Z(u,v)+.75),.2,'#5aa040','leaf',1)
# ── a mata funda: cogumelos gigantes, tocos, a roda escondida e a porta das Raízes ──
for u,v,r,h in((4.6,12.6,1.15,2.3),(6.0,13.4,.75,1.5),(-5.6,20.6,1.3,2.6),(-6.9,19.4,.8,1.6),(20.6,14.6,1.25,2.5),(21.6,13.2,.8,1.5),(15.2,23.4,1.0,2.0),(-13.2,14.8,1.0,2.1),(22.4,23.4,1.1,2.2)): cogumelao(u,v,r,h,R.choice([('#6a3a8a','#b070c8'),('#8a2c4c','#e0607c'),('#1f6a7a','#58c0b8')]))
RODA=(-20.6,20.4)
for k in range(11): a=2*pi*k/11; u,v=RODA[0]+2.0*cos(a),RODA[1]+2.0*sin(a); x,y=xy(u,v); z=Z(u,v)-.02; q=R.uniform(.16,.26); lathe(x,y,z,[(q*.45,0),(q*.35,q*1.5)],'#f0e2c8','plain',8); lathe(x,y,z+q*1.4,[(q*1.2,0),(q*.85,q*.6),(.01,q*.9)],'#e8c05c' if k%2 else '#a868c0','glow' if k%2 else 'plain',12)
exec(E[E.index('def toco_('):E.index('for u,v in((3.6,8.4)')]); exec(E[E.index('def cogumelos('):E.index('if not CENA: [cogumelos')])
for u,v in((-3.4,14.8),(12.2,10.6),(19.6,9.0),(-10.6,21.4),(7.4,-15.8),(-3.4,-18.8),(18.8,-17.6)): toco_(u,v,R.uniform(.42,.6))
[cogumelos(u,v) for u,v in((-2.4,15.8),(11.4,11.8),(18.4,20.4),(-15.4,19.2),(8.4,-16.6),(-21.4,-19.4),(23,1.6),(2.4,20.2))]
PR=(10.5,25.4); x,y=xy(*PR); z=Z(10.5,23.6)-.1; ALTO[0]=nova(.42)
lathe(x,y,z,[(2.3,0),(2.25,1.6),(1.9,2.9),(1.0,3.7),(.01,3.9)],'#7c6258','brick',34); door(x,y,z,2.26,A0,2,1.7,2.3,'#4a3a34','#b8a488',False); mb=MB()
for k in range(9):   # raízes trançadas fechando a porta
    s=(k-4)*.24; p=[onwall(x,y,2.3,A0,s*(1+.5*sin(k*2.1+j)),z+.0+j*.8,.28+.08*(k%2),2) for j in range(4)]; [tubo(mb,p[j],p[j+1],.13-.02*j,.11-.02*j,vary(lin('#6a4630'),.2),7) for j in range(3)]
for a in(A0-1.0,A0+1.0,A0-1.5,A0+1.5): tubo(mb,(x+1.2*cos(a),y+1.2*sin(a),z+3.1),(x+3.3*cos(a),y+3.3*sin(a),z-.1),.42,.26,lin('#7a5236'),9)
mb.build('plain',True); ALTO[0]=0; OBST.append((x,y,2.7,z)); [lamp(*xy(10.5+s,22.6),Z(10.5+s,22.6)) for s in(-2.4,2.4)]
# ── as árvores: nogueiras altas, longe dos caminhos, das casas e das clareiras onde se luta ──
GRUPOS=[(-6.6,-21.4),(6.4,-20.4),(17.0,-12.6),(6.6,21.2),(17.4,18.4),(-9.4,15.6),(21.4,3.6),(-16.6,24.0)]
# uma árvore tapa uns 9 m para trás dela na tela: nada de árvore na frente de casa, da praça, do caminho ou de onde se luta
VISTA=[(-15.6,-6.4,3.4,8),(-15.4,2.6,3.2,8),(2.9,-1.6,3.2,8),(8.7,-2.8,3.4,8),(-14.4,-13,3.2,7),(-20.6,-1,3,7),(2.6,-14.2,3.2,7),(MAE[0],MAE[1]-1,5,8),(PRACA[0],PRACA[1]-3,7.4,8),(-.6,-9.8,3,7),(*RODA,3.6,6),(10.5,24,4,8),(0,6,2.4,8),(15.1,-1,2.4,8)]+[(a,b,3.8,10) for a,b in GRUPOS]+[(a,b,1.5,6) for a,b in CP[::4]]+[(a,b,1.6,6) for a,b in CP2[::4]]
tapa=lambda u,v:any(abs(u-a)<l and 0<b-v<f for a,b,l,f in VISTA)
T=[]; dentro_=lambda u,v:(v-Z(u,v)*0)<31 and abs(u)<29 and v>-36
fixos=[(-15.6,-6.4,4),(-15.4,2.6,4),(2.9,-1.6,3.6),(8.7,-2.8,4.2),(-14.4,-13,4),(-20.6,-1,4),(2.6,-14.2,4),(*MAE,7.5),(*RODA,4.4),(10.5,25.4,5.0),(-19.4,-14.6,3.4),(-19,-8.6,3),(4.8,12.8,2.6),(-6,20,2.8),(21,14,2.8),(15.2,23.4,2.4),(-13.2,14.8,2.4),(22.4,23.4,2.4),(-22.6,8.8,4.4),(20.6,-10.6,4.4),(6.2,22.4,4.0),(-.6,-14.6,4.6),(-9.4,-16.0,3.4),(2.8,-19,3.4)]
CORES_=(('#8a3c1c','#f0a038'),)*4+(('#7a2420','#e05c34'),)*3+(('#9a6a1c','#f8d050'),)*3+(('#5c2438','#c85068'),)
def gigante(u,v,h,r,cs):   # uma nogueira velha de outono: tronco de casca que três pessoas não abraçam, raízes que saem do chão, copa em andares
    x,y=xy(u,v); z=Z(u,v)-.08; b=r*.27; OBST.append((x,y,b*1.45,z)); casca(x,y,z,lambda t,k:b*(1+.95*math.exp(-k*h*1.7)*(.45+.55*sin(5*t+u))-.34*k),h,R.choice(['#6a4a3e','#7a5644','#5c4038']),34,14,.07,11)
    mb=MB(); a0=R.uniform(0,6)
    for k in range(6): a=a0+k*pi/3; L_=b*R.uniform(2.2,3.4); p=[(x+b*.9*cos(a),y+b*.9*sin(a),z+b*.75),(x+L_*.55*cos(a+.12),y+L_*.55*sin(a+.12),z+b*.30),(x+L_*cos(a+.3),y+L_*sin(a+.3),z-.10)]; tubo(mb,p[0],p[1],b*.36,b*.25,lin('#6a4a3e'),8); tubo(mb,p[1],p[2],b*.25,b*.10,lin('#6a4a3e'),8)
    C=[]
    for k in range(6): a=a0+k*pi/3+.4; e=r*R.uniform(.52,.66); q=(x+e*cos(a),y+e*sin(a),z+h+R.uniform(-.1,.5)+.5*(k%2)); tubo(mb,(x+b*.4*cos(a),y+b*.4*sin(a),z+h*.74),q,b*.42,b*.2,lin('#6a4a3e'),7); C.append((q,r*R.uniform(.44,.54)))
    mb.build('plain',True); C+=[((x,y,z+h+r*.55),r*.62),((x+.2,y-.2,z+h+r*1.02),r*.42)]; mb=MB()
    for c,q in C: ball(c,q*.86,cs[0],'leaf'); leaves(mb,c,q,int(190*q*q)+40,cs,.19,.8)
    mb.build('leaf')
gigante=alto(gigante,.5)
def tronco_(u,v,a,L,r):   # um gigante caído, oco, com cogumelos em cima
    x,y=xy(u,v); z=Z(u,v)+r*.72; c=lin('#6a4a40'); mb=MB(); K=20; n=int(L/.5); d=(cos(a),sin(a)); f=lambda i,j,q:(x+d[0]*(i/n-.5)*L-d[1]*q*cos(2*pi*j/K),y+d[1]*(i/n-.5)*L+d[0]*q*cos(2*pi*j/K),z+q*sin(2*pi*j/K))
    for i in range(n):
        for j in range(K): e=lambda i,j:r*(1+.06*sin(9*2*pi*j/K+i*.6)+.05*sin(i*1.3)); mb.q([f(i,j,e(i,j)),f(i,j+1,e(i,j+1)),f(i+1,j+1,e(i+1,j+1)),f(i+1,j,e(i+1,j))][::-1],vary(mixc(c,lin('#7a8a3a'),.65*max(0,sin(2*pi*j/K))*(ruido(i*.5,j*.3+u,.9)>.45)),.12)); mb.q([f(i,j,r*.72),f(i,j+1,r*.72),f(i+1,j+1,r*.72),f(i+1,j,r*.72)],lin('#3a2620'))
    for i in(0,n): [mb.q([f(i,j,r*.72),f(i,j+1,r*.72),f(i,j+1,r),f(i,j,r)][::(1 if i else -1)],vary(lin('#d0a070'),.1)) for j in range(K)]
    mb.build('plain'); [OBST.append((x+d[0]*q,y+d[1]*q,r*1.02,Z(u,v))) for q in np.arange(-L/2+.4,L/2,r*.9)]; [ball((x+d[0]*q-d[1]*.2,y+d[1]*q+d[0]*.2,z+r*1.02),R.uniform(.14,.26),R.choice(['#f0e2c8','#e8a05c']),'plain',1) for q in np.arange(-L/3,L/3,.5)]
tronco_=alto(tronco_)
for a in((-22.6,8.8,.55,5.2,.95),(20.6,-10.6,pi/2+.25,4.8,.9),(6.2,22.4,.35,4.4,.8)): tronco_(*a)
t_=0
while len(T)<34 and t_<30000:
    t_+=1; u,v=R.uniform(-28,28),R.uniform(-34,29.5); f=v>12 or v<-24 or abs(u)>22; m=5.0 if f else 6.2
    if not dentro_(u,v) or tapa(u,v) or min(dist(u,v,CP),99)<3.1 or dist(u,v,RP)<2.6 or math.hypot(u-PRACA[0],v-PRACA[1])<8.4: continue
    if any(math.hypot(u-a,v-b)<5.2 for a,b in GRUPOS) or any(math.hypot(u-a,v-b)<c for a,b,c in fixos) or any(math.hypot(u-a,v-b)<m for a,b in T): continue
    T.append((u,v)); c=R.choice(CORES_); gigante(u,v,R.uniform(4.2,5.2) if f else R.uniform(3.6,4.4),R.uniform(2.7,3.4) if f else R.uniform(2.3,2.8),c)
print('ARVORES',len(T))
def livre_(u,v,k=1.6): return dist(u,v,CP)>k and dist(u,v,RP)>1.9 and math.hypot(u-PRACA[0],v-PRACA[1])>6.4 and not any(math.hypot(u-a,v-b)<c-1.4 for a,b,c in fixos) and not any(math.hypot(u-a,v-b)<2.6 for a,b in GRUPOS)
n=0
while n<26:
    u,v=R.uniform(-26,26),R.uniform(-31,27)
    if livre_(u,v,2.1): moita(u,v,R.uniform(.42,.62),R.choice([('#2c6b3c','#8cc850'),('#1f5a44','#6cb868')]),FL if R.random()<.45 else None); n+=1
n=0
while n<16:
    u,v=R.uniform(-26,26),R.uniform(-31,27)
    if livre_(u,v,2.0): pedra(u,v,R.uniform(.35,.7),'#8a9088'); n+=1
for k in range(4,len(RP)-4,5): u,v=RP[k]; s=R.choice([-1,1]); (abs(u)>2.4 and abs(u-15.1)>2.4 and abs(u)<27) and pedra(u+R.uniform(-.4,.4),v+s*1.9,R.uniform(.3,.55),'#8a9088')
# samambaias, capim, folhas caídas e flores
mb=MB()
for _ in range(330):
    u,v=R.uniform(-28,28),R.uniform(-34,28)
    if not livre_(u,v,1.7): continue
    x,y=xy(u,v); z=Z(u,v); L_=R.uniform(.35,.62); c=mixc(lin('#8a5a28'),lin('#e0a840'),R.random())
    for k in range(7):
        a=2*pi*k/7+R.random()*.4; w=.09; p=lambda q,h,s:(x+q*cos(a)-s*sin(a),y+q*sin(a)+s*cos(a),z+h); mb.q([p(.03,.05,-.03),p(L_*.55,L_*.62,-w),p(L_*.55,L_*.62,w),p(.03,.05,.03)],vary(c,.12)); mb.q([p(L_*.55,L_*.62,-w),p(L_,L_*.42,0),p(L_,L_*.42,0),p(L_*.55,L_*.62,w)],vary(c,.12))
for _ in range(5200):
    u,v=R.uniform(-28,28),R.uniform(-34,29)
    if not livre_(u,v,1.7): continue
    x,y=xy(u,v); z=Z(u,v)
    for k in range(4): a=R.uniform(0,2*pi); q=.08; h=R.uniform(.12,.3); mb.q([(x+q*cos(a),y+q*sin(a),z),(x-q*cos(a),y-q*sin(a),z),(x+.12*sin(a),y+.12*cos(a),z+h)],vary(mixc(lin('#a8602c'),lin('#f0b84c'),R.random()),.15))
for _ in range(5200):
    u,v=R.uniform(-28,28),R.uniform(-34,29)
    if dist(u,v,RP)<1.6: continue
    x,y=xy(u,v); z=Z(u,v)+.05; a=R.uniform(0,2*pi); q=R.uniform(.08,.15); mb.q([(x+q*cos(a),y+q*sin(a),z),(x-q*.5*sin(a),y+q*.5*cos(a),z+.03),(x-q*cos(a),y-q*sin(a),z),(x+q*.5*sin(a),y-q*.5*cos(a),z)],vary(lin(R.choice(['#e09838','#c8582c','#f0c050','#a83c30','#d87830'])),.15))
mb.build('leaf')
for _ in range(64):
    u,v=R.uniform(-27,27),R.uniform(-32,26)
    if livre_(u,v,1.8): x,y=xy(u,v); flowers(x,y,Z(u,v),R.uniform(.4,.8),R.randint(4,8),fl=R.choice([FL,['#ffffff','#c8e8ff'],['#c58bff','#ff9ad0']]))
for _ in range(18):
    k=R.randint(6,len(RP)-8); u,v=RP[k]; u,v=u+R.uniform(-.6,.6),v+R.uniform(-.5,.5)
    if min(abs(u),abs(u-15.1))<2.0: continue
    x,y=xy(u,v); lathe(x,y,-.70,[(.3,0),(.3,.03),(.01,.02)],vary(lin('#5fae4a'),.2),'leaf',12); R.random()<.4 and ball((x,y,-.58),.14,'#ffe0a0')
# ── onde dá para andar (como na estrada: 0,25 m por ponto, 0 = não dá, 1..255 = altura) ──
q=.25; nu,nv=int(56/q),int(66/q); m=np.zeros((nv,nu),'u1')
for j in range(nv):
    for i in range(nu):
        u,v=-28+i*q,-33+j*q; h=altura(u,v); s=0
        for u0,v0,L,Bz in PONTES:
            if abs(u-u0)<.95 and v0-.2<v<v0+L+.2: h=max(h,Bz(v)); s=1
            elif abs(u-u0)<1.35 and v0+.5<v<v0+L-.5: s=2
        if s==2 or (not s and dist(u,v,RP)<1.45) or h<-.4 or v>26.4 or v<-31: continue
        m[j,i]=int(np.clip((h+3)/7*254+1,1,255))
np.save(OUT+'_chao.npy',m)
# a tarde de outono: sol baixo e cor de mel, sombra roxa
T_=V[V.index('\nflushballs()'):].replace('sun.energy=4.6; sun.color=(1,.86,.66)','sun.energy=4.5; sun.color=(1,.76,.46)').replace('(.42,.58,1,1)','(.56,.46,.78,1)').replace('inputs[1].default_value=.85','inputs[1].default_value=.72'); CY0=CY_; exec(T_)
