# (parte de torre.py) o que há em cada andar do farol
P0=lambda t,d=1.2:((21.8-d)*cos(t*pi),-1.0+(21.8-d)*sin(t*pi))   # um ponto encostado na parede de fora, no ângulo t (em meias voltas), a d metros dela
P1=lambda t,d=1.0:(lambda c,r:((r-d)*cos(t*pi),c+(r-d)*sin(t*pi)))(*AND[1][:2]); P2=lambda t,d=1.0:(lambda c,r:((r-d)*cos(t*pi),c+(r-d)*sin(t*pi)))(*AND[2][:2]); P3=lambda t,d=1.0:(lambda c,r:((r-d)*cos(t*pi),c+(r-d)*sin(t*pi)))(*AND[3][:2])
BURACO=[]; FIX=[(-19.0,-3.6,3.0),(2.4,17.6,2.4),(-6.0,17.6,3.4),(-13.6,-5.6,2.4),(14.6,-8.0,2.6),(-1.0,9.6,2.6),(8.4,-9.4,2.4),(0.0,-10.2,7.0),(7,10,1.6)]
def mesa(u,v,a,L=1.5,C=.95,h=.72,c='#a8703c'): x,y=xy(u,v); z=Z(u,v); box(x,y,z+h-.08,L,C,.10,c,'wood',a,.03); [box(x+rot(i*(L/2-.12),j*(C/2-.12),a)[0],y+rot(i*(L/2-.12),j*(C/2-.12),a)[1],z,.11,.11,h-.06,'#7a4e34','plain',a,.02) for i in(-1,1) for j in(-1,1)]; [OBST.append((x+rot(s*L*.28,0,a)[0],y+rot(s*L*.28,0,a)[1],.62,z)) for s in(-1,1)]; return x,y,z+h+.02
def cadeira(u,v,a,c='#8a5c3c'):
    x,y=xy(u,v); z=Z(u,v); box(x,y,z+.42,.52,.52,.08,c,'wood',a,.02); [box(x+rot(i*.2,j*.2,a)[0],y+rot(i*.2,j*.2,a)[1],z,.08,.08,.44,'#6a4630','plain',a,.01) for i in(-1,1) for j in(-1,1)]; b=rot(-.23,0,a); [box(x+b[0],y+b[1],z+h,.08,.5,.12,c,'wood',a,.02) for h in(.62,.86,1.06)]; OBST.append((x,y,.34,z))
def cama_(u,v,a,C=1.35,colcha='#3c6c9c',dois_=False):
    x,y=xy(u,v); z=Z(u,v); box(x,y,z,2.3,C,.42,'#8a5c3c','wood',a,.03); box(x,y,z+.42,2.2,C-.1,.20,'#f0e8d4','cloth',a,.08); b=rot(-.22,0,a); box(x+b[0],y+b[1],z+.53,1.66,C-.04,.16,colcha,'cloth',a,.07)
    for s in((-1,1) if dois_ else (0,)): b=rot(.85,s*C*.24,a); box(x+b[0],y+b[1],z+.58,.42,C*(.42 if dois_ else .7),.18,'#fff4e0','cloth',a,.08)
    [OBST.append((x+rot(s,0,a)[0],y+rot(s,0,a)[1],C*.52,z)) for s in(-.75,0,.75)]
def roda(u,v,r,c='#c08a48',dentes=14,em_pe=None):
    x,y=xy(u,v); z=Z(u,v)
    if em_pe is None: lathe(x,y,z,[(r,0),(r,.16),(r*.72,.16),(r*.72,.05),(.2,.05),(.2,.24),(.01,.24)],vary(lin(c),.06),'plain',30); [box(x+(r+.08)*cos(k*2*pi/dentes),y+(r+.08)*sin(k*2*pi/dentes),z,.24,.20,.16,vary(lin(c),.08),'plain',k*2*pi/dentes,.02) for k in range(dentes)]; [box(x+r*.42*cos(k*pi/2+.4),y+r*.42*sin(k*pi/2+.4),z+.05,r*.8,.13,.08,vary(lin(c),.08),'plain',k*pi/2+.4,.02) for k in range(4)]; OBST.append((x,y,r*.9,z))
    else:   # de pé, encostada na murada: os dentes viram para quem olha
        mb=MB(); K=dentes*2; a=em_pe; f=lambda t,q,d:(x+q*cos(t)*-sin(a)+d*cos(a),y+q*cos(t)*cos(a)+d*sin(a),z+r+.1+q*sin(t))
        for i in range(K):
            t0,t1=2*pi*i/K,2*pi*(i+1)/K; q=r*(1.12 if i%2 else 1.0); [mb.q([f(t0,r*.66,d),f(t1,r*.66,d),f(t1,q,d),f(t0,q,d)][::(1 if d>0 else -1)],vary(lin(c),.06)) for d in(.09,-.09)]; mb.q([f(t0,q,-.09),f(t1,q,-.09),f(t1,q,.09),f(t0,q,.09)],vary(lin(c),.1))
        for i in range(5): t=i*2*pi/5+.3; tubo(mb,f(t,.05,0),f(t,r*.7,0),.09,.09,vary(lin(c),.08),7)
        mb.build('plain'); ball(f(0,0,.05),r*.2,'#e8c070','plain'); OBST.append((x,y,r*.7,z))
def estante(u,v,a,L=2.4,h=2.1,lou=True):
    x,y=xy(u,v); z=Z(u,v); [box(x+rot(s*L/2,0,a)[0],y+rot(s*L/2,0,a)[1],z,.12,.5,h,'#7a4e34','wood',a,.02) for s in(-1,1)]; [box(x,y,z+k,L,.52,.08,'#9a6a44','wood',a,.02) for k in(.12,.78,1.44,h-.04)]
    for k in(.20,.86,1.52):
        for i in range(5):
            if R.random()<.15: continue
            p=rot((i-2)*L/5.4,0,a); s=R.uniform(.42,.56); lathe(x+p[0],y+p[1],z+k,[(.20*s,0),(.34*s,.22*s),(.36*s,.46*s),(.20*s,.80*s),(.25*s,.9*s),(.01,.88*s)],R.choice([['#2c5c8c','#f0e4c8','#2c5c8c','#d8a848','#ffc848'],['#b84c3c','#f0e4c8','#b84c3c','#d8a848','#ffc848'],['#2c8c7c','#f0e4c8','#2c8c7c','#d8a848','#ffc848']]),'glaze',12)
    [OBST.append((x+rot(s*L/2.8,0,a)[0],y+rot(s*L/2.8,0,a)[1],.5,z)) for s in(-1,0,1)]
estante=alto(estante); face=lambda t:t*pi+pi/4+pi/2   # de costas para a parede no ângulo t
# ── ANDAR 0: a casa do faroleiro. Entra-se pela porta de cima, à esquerda, de um barco amarrado do lado de fora ──
x,y=xy(-20.2,-1.2); ALTO[0]=nova(.42); mb=MB(); [tubo(mb,(x+q*.32,y+q*.32,3.4),(x+q*.32-.5,y+q*.32+.5,9.6),.05,.05,lin('#e0c898'),7) for q in(-1,1)]; [tubo(mb,(x-.32-.5*h/6.2,y-.32+.5*h/6.2,3.4+h),(x+.32-.5*h/6.2,y+.32+.5*h/6.2,3.4+h),.05,.05,lin('#a87848'),6) for h in np.arange(.35,6.1,.42)]; mb.build('plain',True); ALTO[0]=0   # a escada de corda, que vem da claraboia: lá em cima ficou o barco
luz(x,y,8.4,90,(1,.92,.74),.8); caixa(-20.3,2.6,.8,.4); caixa(-20.6,3.8,.62,1.0); jarra(-18.2,-4.6,.85,False); lanterna_(-17.6,-4.7,0); FIX.append((-20.2,-1.2,2.2))
# a cozinha
u,v=P0(.90,.75); x,y=xy(u,v); b=.90*pi+pi/4; box(x,y,3.4,.9,1.5,.95,'#3c8c8c','brick',b,.04); box(x,y,4.35,.98,1.58,.10,'#e8dcc0','plain',b,.03); lathe(x,y,4.4,[(.20,0),(.24,.16),(.22,.24),(.01,.20)],'#5c4a48','plain',14); lathe(x+.35*cos(b),y+.35*sin(b),4.4,[(.12,0),(.12,1.5)],'#8a7a78','plain',10); OBST.append((x,y,.9,3.4)); luz(*xy(*P0(.90,1.9)),4.0,22,(1,.6,.3)); estante(*P0(.80,.5),face(.80)); lanterna_(*P0(.85,3.9),pi*-.1)
# a mesa do faroleiro, com o caderno; a cama; o baú; o registro âmbar
x,y,z=mesa(-6.4,17.0,face(.60)); box(x,y,z,.44,.34,.05,'#fff6dc','plain',.7,.01); box(x+.02,y,z+.05,.02,.32,.02,'#b84c3c','plain',.7,0); lampadinha(-6.0,17.2,'#ffc860',.8,True,z); cadeira(-5.8,15.8,pi/4+pi/2+.2); cama_(*P0(.52,1.3),.52*pi+pi/4+pi/2,1.35); tapete(-3.0,15.6,pi/4,3.6,2.2,'#2c7c94','#f0c868'); estante(*P0(.70,.5),face(.70),2.0)
registro(2.6,17.8,AMB); jarra(*P0(.40,.9),1); jarra(*P0(.38,1.7),.75); lanterna_(4.6,16.0,0)
u,v=P0(.33,.42); ALTO[0]=nova(.42); x,y=xy(u,v); b=.33*pi+pi/4; box(x,y,3.4,.46,.8,2.2,'#8a4c34','wood',b,.04); ball((x-.20*cos(b),y-.20*sin(b),5.15),.28,'#fff4d8','plain'); mb=MB(); tubo(mb,(x-.46*cos(b),y-.46*sin(b),5.15),(x-.46*cos(b),y-.46*sin(b),5.33),.02,.02,lin('#3a2a28'),5); tubo(mb,(x-.46*cos(b),y-.46*sin(b),5.15),(x-.46*cos(b)-.1*sin(b),y-.46*sin(b)+.1*cos(b),5.10),.02,.02,lin('#3a2a28'),5); mb.build('plain'); ALTO[0]=0; OBST.append((x,y,.5,3.4))
# roupa de mergulho, varas, boias e o barco pequeno
for t,cs in((.265,('#e86a4c','#f4ecd8')),(.225,('#f4ecd8','#3c8ca4')),(.24,('#e8b048','#f4ecd8'))): u,v=P0(t,.30); x,y=xy(u,v); mb=MB(); b=t*pi+pi/4; K=20; f=lambda i,q:(lambda s:(x-q*cos(s)*sin(b)-.1*cos(b),y+q*cos(s)*cos(b)-.1*sin(b),4.6+(.5 if t==.24 else 0)+q*sin(s)))(2*pi*i/K); [tubo(mb,f(i,.36),f(i+1,.36),.11,.11,lin(cs[(i//5)%2]),7) for i in range(K)]; mb.build('plain',True)
estante(*P0(.15,.5),face(.15),2.6); jarra(*P0(.09,.9),1); jarra(*P0(.075,1.8),.8); caixa(*P0(.05,1.0),.8,.2); lanterna_(*P0(.03,3.6),pi*.8); caixa(*P0(-.03,1.1),.7,.8)
def bandeirola(p,q,sag=.5,cs=('#e8a848','#d86a58','#58b0a8','#f4ecd8')): k=11; mb=MB(); f=lambda t:(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t-sag*4*t*(1-t)); [tubo(mb,f(i/k),f((i+1)/k),.018,.018,lin('#c8b890'),4) for i in range(k)]; [mb.q([f((i+.2)/k),f((i+.8)/k),tuple(np.array(f((i+.5)/k))-np.array([0,0,.36]))],vary(lin(cs[i%4]),.10)) for i in range(k)]; mb.build('cloth')
bandeirola=alto(bandeirola,0); [bandeirola((*xy(*P0(a,.15)),6.0),(*xy(*P0(b,.15)),6.0)) for a,b in((.92,.79),(.60,.47),(.31,.17))]
# ── ANDAR 1: a casa das máquinas. Rodas dentadas do tamanho de gente, canos de latão, óleo ──
for t,r_,c in((.80,1.25,'#c08a48'),(.725,.85,'#d8a858'),(.60,1.05,'#a87440'),(.36,1.3,'#c08a48'),(.285,.8,'#d8a858'),(.20,1.0,'#a87440')): roda(*P1(t,.28),r_,c,14,t*pi+pi/4+pi)
def canos(k,PF,t0,t1,h,c,r_=.11): z=AND[k][2]; n=max(2,int(abs(t1-t0)*30)); mb=MB(); Q=[(*xy(*PF(t0+(t1-t0)*i/n,.16)),z+h) for i in range(n+1)]; [tubo(mb,a,b,r_,r_,lin(c),9) for a,b in zip(Q,Q[1:])]; [tubo(mb,(q[0],q[1],z),q,r_,r_,lin(c),9) for q in(Q[0],Q[-1])]; mb.build('plain',True); [ball(q,r_*1.5,c,'plain',1) for q in Q[::3]]
canos(1,P1,.97,.55,1.55,TEAL); canos(1,P1,.50,.10,1.35,LAT); canos(2,P2,.95,.52,1.5,CORAL); canos(2,P2,.42,.08,1.3,LAT)
registro(-13.8,-5.8,TEAL); u,v=P1(.50,1.3); x,y=xy(u,v); z=1.4; lathe(x,y,z,[(1.25,0),(1.25,.3),(1.0,.4),(1.0,1.5),(.8,1.8),(.3,1.95)],['#8a5c44','#c89a58','#3c8c8c','#c89a58','#d8a848'],'plain',28); [ball((x-1.0*cos(.5*pi+pi/4+s*.5),y-1.0*sin(.5*pi+pi/4+s*.5),z+1.0),.17,'#ffe890','glow') for s in(-1,0,1)]; OBST.append((x,y,1.35,z)); luz(x-1.4,y-1.4,z+1,30,(1,.8,.4))
[jarra(*P1(t,d),s,ok) for t,d,s,ok in((.92,.9,1,True),(.895,1.6,.8,True),(.66,.9,.9,True),(.43,.8,1,True),(.415,1.6,.7,False),(.12,.9,1,True),(.09,1.5,.75,True))]; caixa(*P1(.05,1.0),.8,.5); [lanterna_(*P1(t,3.9),0,1.45) for t in(.86,.30)]; lanterna_(19.8,-11.6,pi,1.45)
tapete(*P1(.70,2.6),.70*pi+pi/4+pi/2,2.8,1.8,'#7a4c6c','#e0b860') if False else None
# ── ANDAR 2: o jardim das lamparinas e a casa que alguém montou. Tudo o que a cidade perdeu na água, arrumado ──
for q,n in((.7,26),(1.5,17)):
    for i in range(n):
        t=.30+i*.42/(n-1); u,v=P2(t,q)
        if .455<t<.545 and q>1: continue
        lampadinha(u,v,R.choice(['#ffc050','#ff9a50','#ffd870','#a8f0c8','#ff8a8a']),R.uniform(.8,1.3)); i%2==0 and OBST.append((*xy(u,v),.3,-.6))
cama_(*P2(.86,1.6),.86*pi+pi/4+pi/2,1.9,'#c8604c',True); x,y,z=mesa(-6.6,-1.4,pi/4); lampadinha(-6.6,-1.4,'#ffc860',.9,True,z); [lathe(x+a,y+b,z,[(.10,0),(.17,.03),(.14,.04),(.01,.02)],'#f4ecd8','glaze',14) for a,b in((-.35,.25),(.35,-.25))]; cadeira(-8.2,-1.6,pi/4); cadeira(-5.0,-1.2,pi+pi/4); tapete(-6.6,-1.5,pi/4,4.6,2.8,'#8c3c54','#f0c868')
estante(*P2(.16,.5),face(.16),2.2); registro(8.6,-9.6,CORAL)
def casco(u,v,a,c1,c2,s=1):
    x,y=xy(u,v); z=Z(u,v); mb=MB(); K=12; f=lambda t,k:(lambda w:(x+rot((t-.5)*3.0*s,w*cos(k*pi/6),a)[0],y+rot((t-.5)*3.0*s,w*cos(k*pi/6),a)[1],z+.05+w*.95*sin(k*pi/6)))(max(.02,.62*s*max(0,sin(pi*t))**.6))
    for i in range(K):
        for k in range(6): mb.q([f(i/K,k),f((i+1)/K,k),f((i+1)/K,k+1),f(i/K,k+1)],vary(lin(c1 if k in(2,3) else c2),.06))
    mb.build('plain',True); [OBST.append((x+q*cos(a),y+q*sin(a),.62*s,z)) for q in(-.8*s,0,.8*s)]
casco(*P2(.06,1.3),pi/4+pi/2-.2,'#d8543c','#f4ecd8',.95); casco(*P2(-.06,1.2),pi/4+pi/2-.5,'#3c9ca4','#f0c868',.8); [lathe(*xy(*P2(.97,1.0+k*.5)),-.6,[(.20,0),(.22,.5),(.17,.52)],'#4a4038','plain',12) for k in(0,1)]; OBST.append((*xy(*P2(.97,1.2)),.45,-.6))
for i,c in enumerate(('#b84c3c','#3c8c94','#e0b050')): u,v=P2(1.02+i*.028,.9); x,y=xy(u,v); box(x,y,-.6,.14,.9,1.75,c,'wood',(1.02+i*.028)*pi+pi/4+.2,.03); ball((x-.12,y-.1,.2),.06,'#ffe080','plain',1); OBST.append((x,y,.5,-.6))
# ── ANDAR 3: o fundo. O tanque de óleo, dourado, aberto no meio da laje, e o vão da lente ──
mb=MB(); x,y=xy(0,-6.6); a_,b_=6.2,2.5; f=lambda t,q,h:(*xy(a_*q*cos(t),-6.0+b_*q*sin(t)),h); K=56
for i in range(K):
    for j in range(8): n=ruido(i*.3*j/8,j*.7,.8); mb.q([f(2*pi*i/K,j/8,-2.56),f(2*pi*(i+1)/K,j/8,-2.56),f(2*pi*(i+1)/K,(j+1)/8,-2.56),f(2*pi*i/K,(j+1)/8,-2.56)],vary(mixc(mixc(lin('#b06a18'),lin('#f0a830'),n),lin('#ffe88a'),max(0,n-.6)*1.7),.05))
mb.build('water'); [box(*f(2*pi*(i+.5)/40,1.05,0)[:2],-2.62,.92,.40,R.uniform(.24,.34),vary(lin('#f0e4c8' if i%2 else '#d8a848'),.07),'plain',atan2(b_*cos(2*pi*(i+.5)/40),-a_*sin(2*pi*(i+.5)/40))+pi/4,.05) for i in range(40)]; [luz(*xy(a,-6.4),-1.4,60,(1,.68,.25),1.0) for a in(-4,0,4)]; [ball(f(R.uniform(0,6.28),R.uniform(.1,.92),-2.50),R.uniform(.05,.13),R.choice(['#fff0a0','#ffd858']),'glow',1) for _ in range(46)]
BURACO+=[(a_*.9*cos(t)*q,-6.0+b_*.9*sin(t)*q,1.15) for t in np.arange(0,2*pi,.35) for q in(1,.55)]+[(a,-6.0,2.2) for a in(-4,-2,0,2,4)]
canos(3,P3,.80,.62,1.2,CORAL); canos(3,P3,.38,.20,1.2,LAT); [jarra(*P3(t,d),s) for t,d,s in((1.02,.9,1.1),(1.05,1.7,.8),(-.02,.9,1.1))]; lanterna_(-6.8,-14.6,0,1.45)
