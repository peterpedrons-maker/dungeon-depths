# O mapa-múndi (original), em maquete: a ilha do Forno-Mãe, com as regiões em volta da montanha, e Lonjura, o continente do outro lado do mar. x = leste, y = norte
#   blender -b --factory-startup -P mundo.py -- 2 48 $PWD/m.exr          → o mapa (1760×840), depois post.py e cópia para ../public/mundo.png
#   blender -b --factory-startup -P mundo.py -- 2 32 $PWD/nuv.exr nuvens → as nuvens que cobrem o que ainda não se conhece (nuvens.py recorta)
import os
V=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vila.py')).read(); exec(V[:V.index('# ══ O TERRENO ══')]); E=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'estrada.py')).read()
W,H,PPM,MX=1760,840,44,7.6; NUV='nuvens' in A; exec(E[E.index('def curva('):E.index('CP,RP=')]); exec(E[E.index('def dist('):E.index('BAR=')]); rs=np.random.default_rng(11); G=rs.random((90,90)); exec(E[E.index('def ruido('):E.index('P=.2; NU')])
R.seed(21); N=dict(vila=(-8.4,-5.9),estrada=(-3.9,-4.9),nogueiral=(1.1,-4.5),candeia=(6.5,-3.9),vidraca=(7.7,1.1),altala=(3.0,5.0),bigorna=(-5.9,3.4),forno=(.1,.7),coralia=(17.0,-4.6),ventania=(17.6,3.4),breu=(23.6,2.9),primeira=(22.8,-3.6))
if not NUV:
    ILHAS=[(-8.4,-5.9,2.0,1.6),(10.6,-7.6,.95,.75),(-10.7,-.4,.8,.7),(11.6,7.4,.9,.8),(13.0,.7,.95,.75)]
    RIO=curva([(2.4,3.4),(3.5,1.9),(3.7,-.4),(3.0,-2.0),(3.6,-3.6),(3.2,-5.4),(3.9,-8.5)])
    def terra(x,y):
        n=(ruido(x,y,.42)-.5)*.62+(ruido(x+30,y+9,1.2)-.5)*.24; f=1-((x-.2)/9.6)**2-((y-.1)/6.9)**2+n; f=min(f,((x+6.1)*.62+(y+5.6)*.9)*.62+.05+n*.4) if x<-4.2 and y<-2.6 else f
        f=max(f,.62*(1-((x+3.5)/2.1)**2-((y+4.7)/1.5)**2)+n*.35)
        f=max(f,1-((x-20.4)/6.1)**2-((y+.3)/6.7)**2+n*1.25-.62*max(0,1-math.hypot((x-15.2)/1.9,(y+.5)/1.7)))
        for a,b,p,q in ILHAS: f=max(f,.75*(1-((x-a)/p)**2-((y-b)/q)**2)+n*.45)
        return f
    pico=lambda x,y,a,b,r,h:h*max(0,1-math.hypot(x-a,(y-b))/r)**1.15
    PICOS=[(1.2,6.3,1.7,1.9),(3.0,6.9,1.9,2.6),(4.9,6.1,1.7,2.0),(6.3,4.8,1.3,1.3),(-.6,5.6,1.3,1.2),(-7.9,5.0,1.2,.9),(-4.6,5.2,1.2,1.0),(20.6,.3,1.5,1.5),(21.4,1.9,1.3,1.3),(20.0,-1.2,1.1,.9),(24.6,4.4,1.5,1.5),(25.2,.6,1.1,.9),(9.4,2.6,.75,.55),(9.9,1.9,.6,.45)]
    def altura(x,y):
        f=terra(x,y); h=.34*ss(-.02,.16,f)-.55*(1-ss(-.14,.0,f))+.05*sin(x*1.7)*cos(y*1.9)*ss(.1,.3,f)
        if f>.02:
            for p in PICOS: h=max(h,.3+pico(x,y,*p)*(1+.35*(ruido(x,y,2.2)-.5)))
            r=math.hypot(x-N['forno'][0],y-N['forno'][1]); h=max(h,.3+3.5*max(0,1-r/2.75)**1.25*(1+.13*sin(7*atan2(y-.7,x-.1)))) if r>.46 else 2.35
            d=math.hypot(x-N['vidraca'][0],(y-N['vidraca'][1])*1.1)
            if d<2.4: h+=.17*(1-ss(1.6,2.4,d))*sin(x*4.2+1.6*sin(y*1.8))
            d=math.hypot(x-N['candeia'][0],y-N['candeia'][1]); 
            if d<2.3: h-=.36*(1-ss(1.6,2.3,d))*ss(.46,.60,ruido(x,y,1.25))
            h-=.42*(1-ss(.05,.20,dist(x,y,RIO)))*(h<.8)
            if x>12: d=math.hypot(x-17.6,y-3.4); h+=.45*(1-ss(1.7,2.0,d+.3*sin(5*atan2(y-3.4,x-17.6))))                # o planalto de Ventania
            d=math.hypot(x+5.1,(y+3.7)*1.1); 
            for k in range(3): h-=.10*(1-ss(.80-k*.24-.05,.80-k*.24,d))
        return h
    C_=lambda a,b:(lin(a),lin(b)); COR=dict(vila=C_('#5a9a48','#a4cc5a'),estrada=C_('#5a9a40','#a8cc54'),nogueiral=C_('#2a6a3a','#6aa848'),candeia=C_('#2c5a50','#5c9070'),vidraca=C_('#d8a060','#f8d8a0'),altala=C_('#c8d8ea','#ffffff'),bigorna=C_('#5e6a58','#a8a884'),forno=C_('#4a3a44','#8a6a62'),coralia=C_('#5aaa6a','#b0dc80'),ventania=C_('#c89038','#f0cc68'),breu=C_('#2c2450','#5a4888'),primeira=C_('#1f6a4a','#58a858'))
    P=.09; X0,Y0=-13.4,-12.9; NU,NV=int(41.6/P),int(25.4/P); HH=np.array([[altura(X0+i*P,Y0+j*P) for i in range(NU+1)] for j in range(NV+1)]); VT=[];CO=[]; print('TERRENO',HH.max())
    def regiao(x,y): w=1.7*(ruido(x+3,y+7,.7)-.5)+.8*(ruido(x+9,y,2.6)-.5)+R.uniform(-.09,.09); w2=1.7*(ruido(x+40,y+17,.7)-.5)+.8*(ruido(x,y+23,2.6)-.5)+R.uniform(-.09,.09); return min(N,key=lambda k:math.hypot(x+w-N[k][0],y+w2-N[k][1])*(1.18 if k=='forno' else 1.0))
    for j in range(NV+1):
        for i in range(NU+1):
            x,y=X0+i*P,Y0+j*P; h=HH[j,i]; n=ruido(x,y,1.0)*.6+ruido(x,y,3.0)*.4; k=regiao(x,y); a,b=COR[k]; c=mixc(a,b,min(1,max(0,n*1.5-.25))); inc=max(abs(HH[j,min(i+1,NU)]-h),abs(HH[min(j+1,NV),i]-h))/P; r=math.hypot(x-N['forno'][0],y-N['forno'][1])
            if r<2.9 and h>.42: c=mixc(lin('#3a2c38'),lin('#8a6258'),min(1,n*.9+(.35 if inc<1 else 0))); c=mixc(c,lin('#e8602a'),max(0,1-(r-.4)/.55)) if r<.95 else c
            elif h>.85 and x>12: c=mixc(lin('#3a3060'),lin('#7a68a8'),n) if k=='breu' else mixc(lin('#7a6458'),lin('#b8a088'),n)
            elif h>.62 and y>3.0 and x<12: c=mixc(lin('#6a6478'),lin('#a49aa8'),n) if inc>1.5 and h<1.5 or (k=='bigorna') else mixc(lin('#c4d4ec'),lin('#ffffff'),min(1,n*1.6))
            elif h<.22 and k!='candeia' and dist(x,y,RIO)>.3: c=mixc(lin('#e8c888'),lin('#fbe8b8'),n)
            elif k=='candeia' and h<.12: c=lin('#2a4a44')
            if math.hypot(x+5.1,(y+3.7)*1.1)<.92: c=mixc(lin('#a84c2c'),lin('#e0884c'),n)
            if math.hypot(x-9.6,(y-2.2))<.95 and h>.36: c=lin(['#e07858','#f0b050','#d8587c','#f4d088'][int(h*16)%4])
            VT.append((x,y,h)); CO.append((*vary(c,.05),1))
    def malha(nome,VT,CO,m): FC=[(k,k+1,k+NU+2,k+NU+1) for j in range(NV) for k in range(j*(NU+1),j*(NU+1)+NU)]; me=bpy.data.meshes.new(nome); me.from_pydata(VT,[],FC); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',[x for c in CO for x in c]); me.materials.append(M[m]); me.polygons.foreach_set('use_smooth',[True]*len(FC)); sc.collection.objects.link(bpy.data.objects.new(nome,me))
    malha('terra',VT,CO,'plain'); S=[]
    d1,d2,d3,es=map(lin,('#125a86','#1f8fae','#4cc8c0','#e8fff4'))
    for j in range(NV+1):
        for i in range(NU+1):
            x,y=X0+i*P,Y0+j*P; f=terra(x,y); n=ruido(x,y,.9); t=ss(-.95,-.05,f+(n-.5)*.16); c=mixc(d1,d2,min(1,t*1.7)) if t<.6 else mixc(d2,d3,(t-.6)/.4); o=(f+(n-.5)*.05); c=mixc(c,es,.75) if -.13<o<-.095 or -.24<o<-.222 else c; S.append((*c,1))
    malha('mar',[(x,y,.02) for x,y,_ in VT],S,'water'); Z=lambda x,y:altura(x,y)
    # ── miniaturas ──
    def arvorinha(x,y,s=.2,cols=('#23603a','#9ccf4a')): z=Z(x,y); lathe(x,y,z-.02,[(.05,0),(.035,s*1.1)],'#6a4630','plain',5); mb=MB(); [(ball(c,s*k*.85,cols[0],'leaf',1),leaves(mb,c,s*k,16,cols,.055)) for c,k in(((x,y,z+s*1.7),1),((x+s*.6,y-s*.3,z+s*1.35),.7),((x-s*.6,y-.02,z+s*1.4),.72))]; mb.build('leaf')
    def pinheiro(x,y,s=.2,c='#2c6a5a'):
        z=Z(x,y); [lathe(x,y,z+s*(.4+k*.7),[(s*(1-.24*k),0),(.01,s*1.15)],c,'leaf',7) for k in range(3)]; lathe(x,y,z+s*1.9,[(s*.5,0),(.01,s*.75)],'#f4faff','plain',7)
    def casinha(x,y,r=.17,p='#f0dcb8',t='#1f8f8f',h=.24,z=None): z=Z(x,y)-.02 if z is None else z; lathe(x,y,z,[(r,0),(r,h)],p,'plaster',10); lathe(x,y,z+h-.02,[(r*1.5,0),(r*.9,r*.8),(.01,r*1.7)],t,'glaze',10); ball((x+.02,y-r*1.0,z+h*.42),.05,'#ffc060','glow',1)
    def perto(k,r,cond=lambda x,y:True,tent=60):
        for _ in range(tent):
            a,q=R.uniform(0,2*pi),r*sqrt(R.random()); x,y=N[k][0]+q*cos(a),N[k][1]+q*sin(a)*.85
            if terra(x,y)>.12 and all(math.hypot(x-o[0],y-o[1])>o[2] for o in OC) and min(dist(x,y,q_) for q_ in CAM_)>.26 and dist(x,y,RIO)>.32 and cond(x,y): return x,y
    LUG=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lugares.json'))); OC=[(a,b,.27) for _,_,t,a,b in LUG if t!='c']; CAM_=[curva(p) for p in ([(-6.9,-5.6),(-5.6,-5.8),(-4.9,-5.2),N['estrada'],(-2.6,-4.4),(-.8,-4.9),(.6,-5.2),(1.6,-5.3)],[(1.6,-5.3),(3.2,-4.4),(4.6,-4.7),(6.2,-4.7),(6.8,-4.6)],[(6.8,-4.6),(8.2,-3.4),(8.2,-1.4),(7.4,.2),(7.6,.5)],[(7.6,.5),(6.4,1.9),(5.6,3.2),(4.0,3.6),(3.0,4.2)],[(3.0,4.2),(1.2,3.9),(-1.4,3.9),(-3.6,3.0),(-5.6,2.6)],[(-5.6,2.6),(-7.8,1.2),(-8.6,-1.6),(-8.6,-4.6)],[(-3.2,1.9),(-2.4,.4),(-1.4,-1.0),(.0,-1.75)])]
    for c in CAM_[:5]+[CAM_[6]]:
        L=0; u=c[0]
        for a,b in zip(c,c[1:]):
            for t in np.linspace(0,1,8)[1:]:
                p=a+(b-a)*t; L+=math.hypot(*(p-u)); u=p
                if L>.26: L=0; z=max(Z(*p),.03); lathe(p[0],p[1],z-.03,[(.075,0),(.075,.07),(.01,.075)],'#fff0c8','plain',8)
    c=CAM_[5]; L=0; u=c[0]
    for a,b in zip(c,c[1:]):
        for t in np.linspace(0,1,8)[1:]:
            p=a+(b-a)*t; L+=math.hypot(*(p-u)); u=p
            if L>.34: L=0; lathe(p[0],p[1],max(Z(*p),.03)-.02,[(.06,0),(.06,.05),(.01,.055)],'#ffffff','plain',8)
    barco=lambda x,y,c='#d8483c',a=0:(lathe(x,y,.02,[(.10,0),(.2,.09),(.17,.09)],'#8a5a38','plain',12),lathe(x,y,.08,[(.02,0),(.015,.6)],'#6a4630','plain',5),(lambda mb:(mb.q([(x+.02,y,.16),(x+.38,y-.05,.18),(x+.02,y,.66)],lin(c)),mb.build('cloth')))(MB()))
    # 1 a Vila do Forno: a garrafa do forno no meio das casas
    x,y=N['vila']; z=Z(x,y); lathe(x,y,z,[(.36,0),(.37,.2),(.33,.42),(.2,.72),(.13,.98),(.12,1.1),(.16,1.12),(.16,1.18),(.08,1.18)],'#b8603e','brick',20); lathe(x,y,z+.3,[(.375,0),(.35,.1)],'#1f8f8f','glaze',20); lathe(x,y,z+.62,[(.27,0),(.23,.08)],'#f0c050','glaze',20); ball((x,y-.36,z+.1),.09,'#ff9a3a','glow',1); OC.append((x,y,.6))
    for a,t in((.3,'#1f8f8f'),(1.4,'#8a4a8a'),(2.4,'#e8a838'),(3.4,'#4a80d0'),(4.1,'#5aa050'),(5.4,'#1f8f8f')): px,py=x+.92*cos(a),y+.66*sin(a); casinha(px,py,.17,'#f0dcb8',t); OC.append((px,py,.34))
    box(-6.72,-5.9,.05,.9,.14,.05,'#a87444','plain',.1,.01); barco(-6.3,-6.4); barco(-10.2,-7.6,'#f0c050'); barco(-9.9,-2.9,'#1f8f8f')
    # 2 a Estrada do Barreiro: o campo, a cava de barro e o forno velho
    for a,b in((-4.5,-3.5),(-5.4,-3.3)): box(a,b,Z(a,b),.22,.14,.1,'#c8603c','plain',.4,.01)
    x,y=-2.2,-3.4; lathe(x,y,Z(x,y),[(.26,0),(.27,.2),(.2,.36)],'#94604c','brick',14); OC.append((x,y,.4)); [arvorinha(*p,R.uniform(.15,.2),R.choice([('#23603a','#9ccf4a'),('#8a3a5a','#ffb0c0')])) for p in filter(None,(perto('estrada',2.3) for _ in range(20)))]
    # 3 Nogueiral: a Nogueira-Mãe
    x,y=N['nogueiral']; z=Z(x,y); lathe(x,y,z-.05,[(.34,0),(.2,.18),(.17,.7),(.15,.95)],'#80583c','plain',12); mb=MB(); [(ball(c,r*.86,'#23603a','leaf'),leaves(mb,c,r,int(330*r*r)+30,('#23603a','#a4d24e'),.075)) for c,r in [((x+.46*cos(a),y+.4*sin(a),z+1.15+.1*(k%2)),.36) for k,a in enumerate(np.arange(6)*1.047)]+[((x,y,z+1.5),.46)]]; mb.build('leaf'); OC.append((x,y,.85)); ball((x+.05,y-.32,z+.12),.09,'#2a1c28','plain',1)
    for a,b,t in((-.95,-.35,'#e0903c'),(.95,-.1,'#3aa088'),(-.5,-.85,'#e0903c')): casinha(x+a,y+b,.16,'#8a6040',t); OC.append((x+a,y+b,.32))
    [arvorinha(*p,R.uniform(.2,.29),R.choice([('#1f5a38','#8cc24a')]*3+[('#8a4a1c','#f0b040')])) for p in filter(None,(perto('nogueiral',2.35) for _ in range(62)))]; [(lathe(a,b,Z(a,b),[(.05,0),(.04,.2)],'#f0e2c8','plain',6),lathe(a,b,Z(a,b)+.18,[(.16,0),(.1,.1),(.01,.14)],c,'glaze',9)) for a,b,c in((2.2,-3.2,'#a868c0'),(-.2,-3.1,'#e0607c'),(2.5,-5.6,'#58c0b8'))]
    # 4 Candeia, o brejo das luzes: palafitas, lampiões e a torre-lamparina
    x,y=N['candeia']; z=.05; lathe(x,y,z,[(.26,0),(.18,.25),(.14,.95),(.24,1.0)],'#4a6a74','plain',12); lathe(x,y,z+1.0,[(.17,0),(.19,.18),(.17,.34)],'#ff9a30','glow',12); lathe(x,y,z+1.34,[(.3,0),(.14,.16),(.02,.36)],'#6a3a8a','glaze',12); OC.append((x,y,.5))
    for a,b,t in((-1.0,.35,'#6a4a9a'),(.95,.5,'#3a7a8a'),(-.75,-.75,'#3a7a8a'),(.85,-.8,'#6a4a9a'),(.1,1.05,'#8a4a8a')): [lathe(x+a+s*.1,y+b+q*.1,-.1,[(.02,0),(.02,.4)],'#5a4438','plain',5) for s in(-1,1) for q in(-1,1)]; casinha(x+a,y+b,.17,'#c8a878',t,.2,.24); OC.append((x+a,y+b,.32))
    for _ in range(34):
        p=perto('candeia',2.2)
        if p: a,b=p; h=max(Z(a,b),.02); (lathe(a,b,h,[(.018,0),(.014,.3)],'#5a4438','plain',5),ball((a,b,h+.36),.07,R.choice(['#ff9a30','#ffb040','#a060f0']),'glow',1)) if R.random()<.5 else [lathe(a+R.uniform(-.1,.1),b+R.uniform(-.1,.1),h,[(.016,0),(.008,R.uniform(.2,.34))],'#7a9a58','leaf',4) for _ in range(4)]
    # 5 Vidraça, as dunas de vidro: agulhas coloridas e a torre dos vitrais
    x,y=N['vidraca']; z=Z(x,y); lathe(x,y,z,[(.3,0),(.24,.6),(.2,1.0)],'#f0d8a8','plaster',8,smooth=False); [lathe(x,y,z+.15+k*.28,[(.292-.03*k,0),(.272-.03*k,.18)],c,'glaze',8,smooth=False) for k,c in enumerate(('#e0507c','#4cb8d8','#f0b83c'))]; lathe(x,y,z+1.0,[(.26,0),(.27,.1),(.14,.4),(.01,.66)],'#58c8d8','glaze',8,smooth=False); OC.append((x,y,.6))
    for a,b,h,c in((-1.35,.5,.8,'#e87ca0'),(-1.15,.72,.5,'#f0c050'),(1.0,.95,.95,'#5cc8d8'),(1.22,.7,.55,'#a080e0'),(.95,-1.1,.7,'#70d0a0'),(-.9,-1.25,.6,'#58a8e8'),(.2,1.65,.6,'#e87ca0'),(-1.7,-.5,.45,'#a080e0')): lathe(x+a,y+b,Z(x+a,y+b)-.05,[(.19,0),(.15,h*.85),(.01,h*1.4)],c,'glaze',5,smooth=False); OC.append((x+a,y+b,.3))
    for a,b,t in((-.62,.1,'#e87ca0'),(.62,-.3,'#4cb8d8'),(.1,.75,'#f0b83c')): casinha(x+a,y+b,.17,'#f4e0b4',t); OC.append((x+a,y+b,.3))
    x,y=6.1,.0; lathe(x,y,Z(x,y)+.02,[(.3,0),(.01,.01)],'#3cc0c0','glaze',14); [lathe(x+.3*cos(a),y+.24*sin(a),Z(x,y),[(.03,0),(.025,.34)],'#8a6040','plain',5) or [ball((x+.3*cos(a)+.1*cos(q),y+.24*sin(a)+.1*sin(q),Z(x,y)+.36),.07,'#5aa040','leaf',1) for q in(0,2,4)] for a in(.6,2.4,4.6)]
    # 6 Alta Lã, a serra: casas de telhado de lã, o teleférico e as ovelhas
    x,y=N['altala']
    for a,b,t in((0,-.1,'#f0a0b0'),(.75,-.45,'#a0c0f0'),(-.72,-.4,'#f0d890'),(.1,-.85,'#c0a0e8'),(-1.4,-.75,'#a0e0c0')): px,py=x+a,y+b; h=Z(px,py)-.02; lathe(px,py,h,[(.18,0),(.18,.2)],'#b88a60','plain',10); ball((px,py,h+.26),.23,t,'cloth'); ball((px,py,h+.47),.08,'#ffffff','cloth',1); ball((px+.02,py-.19,h+.09),.05,'#ffc060','glow',1); OC.append((px,py,.34))
    p,q=(4.7,3.6),(4.9,5.9); mb=MB(); a,b=(*p,Z(*p)+.55),(*q,Z(*q)+.5); [lathe(u[0],u[1],u[2]-.6,[(.03,0),(.03,.62)],'#6a4a3a','plain',5) for u in(a,b)]; mb.q([(a[0]-.012,a[1],a[2]),(a[0]+.012,a[1],a[2]),(b[0]+.012,b[1],b[2]),(b[0]-.012,b[1],b[2])],lin('#4a3a40')); mb.build('plain')
    for t in(.3,.68): c=[a[i]+(b[i]-a[i])*t for i in range(3)]; lathe(c[0],c[1],c[2]-.26,[(.07,0),(.09,.13)],'#d8483c','cloth',8)
    [pinheiro(*p,R.uniform(.12,.17)) for p in filter(None,(perto('altala',2.7,lambda a,b:Z(a,b)<1.0) for _ in range(40)))]; [(ball((a,b,Z(a,b)+.07),.08,'#ffffff','cloth',1),ball((a+.07,b-.03,Z(a,b)+.08),.04,'#3a3248','plain',1)) for a,b in((2.0,3.5),(2.2,3.7),(4.0,4.3),(1.6,4.6))]
    # 7 Bigorna, o porto de ferro: a rocha em forma de bigorna, as chaminés e os navios
    x,y=N['bigorna']; z=Z(x,y); box(x,y+.4,z-.05,1.05,.5,.16,'#4a4a5a','plain',0,.04,.8); box(x,y+.4,z+.10,.55,.4,.45,'#565668','plain',0,.04,.85); box(x-.05,y+.4,z+.55,1.5,.55,.36,'#8088a0','plain',0,.05); lathe(x+.98,y+.4,z+.60,[(.22,.0),(.2,.12),(.03,.30)],'#8088a0','plain',10); ball((x-.2,y+.2,z+.95),.13,'#ff7a20','glow',1); OC.append((x,y+.3,1.05))
    for a,b,h in((-1.35,.2,.7),(-1.1,.55,.95),(1.45,-.2,.8)): h0=Z(x+a,y+b); lathe(x+a,y+b,h0,[(.12,0),(.09,h),(.12,h+.03),(.12,h+.09),(.07,h+.09)],'#8a5a50','brick',10); ball((x+a,y+b,h0+h+.08),.07,'#ff9a40','glow',1); OC.append((x+a,y+b,.3))
    for a,b,t in((-.55,-.55,'#c85a3c'),(.35,-.6,'#6a7a9a'),(.95,-.85,'#c85a3c'),(-1.2,-.65,'#6a7a9a')): casinha(x+a,y+b,.18,'#c0b0a0',t); OC.append((x+a,y+b,.32))
    box(-8.1,2.6,.06,.9,.13,.05,'#8a6a4a','plain',.3,.01); box(-8.0,3.1,.06,.8,.13,.05,'#8a6a4a','plain',.3,.01); barco(-8.9,2.8,'#c85a3c'); barco(-8.8,3.6,'#8a90a8'); barco(-11.0,2.4,'#e8dcc0')
    # 8 o Forno-Mãe: a montanha que é um forno, a boca acesa e as seis piras
    x,y=N['forno']; lathe(x,y,2.42,[(.44,0),(.01,.03)],'#ffa040','glow',22); L=bpy.data.lights.new('m','POINT'); L.energy=420; L.color=(1,.42,.14); L.shadow_soft_size=.3; o=bpy.data.objects.new('m',L); o.location=(x,y-.15,4.2); sc.collection.objects.link(o)
    a0=F; r0=2.2; px,py=x,y-r0; h=Z(px,py); mb=MB()
    for w,t,c,m,d in((.36,.62,'#d8b890','plain',.0),(.24,.48,'#ff8a34','glow',.03)): P_=[(-w,0),(w,0)]+[(w*cos(k*pi/10),t-w+w*sin(k*pi/10)) for k in range(11)]; mb=MB(); mb.q([(px+u,py-.12-d,h-.05+v) for u,v in P_],lin(c)); mb.build(m)
    for k in range(6): a=-pi/2+(k-2.5)*.42; q=2.62; u,v=x+q*cos(a),y+q*sin(a); h=Z(u,v); lathe(u,v,h,[(.05,0),(.04,.2),(.1,.26),(.09,.3)],'#8a7a80','plain',8); ball((u,v,h+.34),.075,('#ff8a3a','#8cd850','#ffe070','#58c8f0','#c8b0ff','#f06a8a')[k],'glow',1)
    for k in range(7): a=R.uniform(0,2*pi); q=.46; mb=MB(); pts=[(x+(q+j*.24)*cos(a+.10*sin(j*1.3+k)),y+(q+j*.24)*sin(a+.10*sin(j*1.3+k))) for j in range(5+k%3)]; [mb.q([(u0-.035,v0,Z(u0,v0)+.03),(u0+.035,v0,Z(u0,v0)+.03),(u1+.03,v1,Z(u1,v1)+.03),(u1-.03,v1,Z(u1,v1)+.03)],lin('#ff9040')) for (u0,v0),(u1,v1) in zip(pts,pts[1:])]; mb.build('glow')
    # ── os outros lugares de cada região ──
    def arco(x,y,s=.2,c='#7a6a72',b='#1a1220'): z=Z(x,y)-.03; lathe(x,y+s*.6,z,[(s*1.5,0),(s*1.3,s*1.0),(s*.7,s*1.7),(.01,s*1.9)],c,'plain',9,smooth=False); mb=MB(); mb.q([(x+u*s,y-s*.95,z+v*s) for u,v in [(-.55,0),(.55,0)]+[(.55*cos(k*pi/8),.7+.55*sin(k*pi/8)) for k in range(9)]],lin(b)); mb.build('dark'); OC.append((x,y,s*2))
    def disco(x,y,r,c,m='glaze',dz=.03): lathe(x,y,Z(x,y)+dz,[(r,0),(r*.9,.012),(.01,.014)],c,m,20); OC.append((x,y,r+.12))
    arco(-9.7,-6.5,.17); arco(-.1,-2.75,.2,'#7a5236'); disco(-1.0,-5.9,.42,'#2f9fc0'); [arvorinha(-1.0+.6*cos(a),-5.9+.5*sin(a),.17) for a in(.5,1.6,2.8)]
    disco(5.0,-2.9,.2,'#ffe060','glow',.1); lathe(5.0,-2.9,Z(5,-2.9),[(.26,0),(.27,.12),(.2,.12)],'#6a7a80','brick',14); lathe(8.35,-4.8,-.06,[(.2,0),(.15,.5),(.13,.8)],'#c8b8a0','plaster',10); lathe(8.35,-4.8,.74,[(.2,0),(.1,.16),(.01,.3)],'#3a7a8a','glaze',10); OC.append((8.35,-4.8,.4))
    [lathe(9.0+.13*sin(k*1.9),-.75+.13*cos(k*1.9),Z(9,-.75)+k*.2,[(.25-.03*k,0),(.2-.03*k,.24)],c,'glaze',6,smooth=False) for k,c in enumerate(('#a080e0','#4cb8d8','#70d0a0','#f0c050','#e87ca0'))]; OC.append((9.0,-.75,.5))
    disco(.9,4.7,.42,'#b8e8ff'); arco(4.9,4.75,.17,'#a8c8e8','#24406a'); x,y=3.0,6.9; z=Z(x,y); lathe(x,y,z-.12,[(.2,0),(.34,.16),(.26,.18)],'#b08850','plain',12); [ball((x+u,y+v,z+.2),.17,'#ffffff','cloth',1) for u,v in((-.14,0),(.14,.02),(0,-.1),(0,.1))]
    for k in range(4): lathe(-4.1,4.2,Z(-4.1,4.2)-.28+k*.1,[(.66-.15*k,0),(.66-.15*k,.1)],['#8a8494','#a49eac'][k%2],'plain',7,smooth=False) if 0 else None
    arco(-3.7,4.5,.2,'#6a6a78'); x,y=-8.2,1.0; z=Z(x,y); lathe(x,y,z-.02,[(.12,0),(.3,.16),(.27,.2)],'#7a4a30','plain',9); box(x,y,z+.1,.95,.3,.16,'#8a5a3c','plain',.35,.05); [lathe(x+q,y,z+.2,[(.025,0),(.02,.62)],'#5a4030','plain',5) for q in(-.22,.2)]; OC.append((x,y,.6))
    x,y=-7.7,4.0; h0=Z(x,y); box(x,y,h0-.03,.9,.5,.36,'#6a5a60','brick',0,.03); [lathe(x-.28+k*.28,y+.1,h0+.3,[(.09,0),(.07,.55),(.09,.58)],'#8a5a50','brick',8) for k in range(3)]; [ball((x-.28+k*.28,y+.1,h0+.95),.06,'#ff8a30','glow',1) for k in range(3)]; ball((x,y-.27,h0+.12),.1,'#ff7a20','glow',1); OC.append((x,y,.6))
    for a,b in((-3.0,2.2),(-2.65,1.75),(-3.3,1.6),(-2.4,2.35)): h0=Z(a,b)-.02; lathe(a,b,h0,[(.16,0),(.16,.2)],'#8a7c84','plaster',8); lathe(a,b,h0+.18,[(.23,0),(.12,.12),(.01,.24)],'#54465a','plain',8); OC.append((a,b,.3))
    # ── LONJURA, o continente do outro lado do mar ──
    x,y=N['coralia']   # casas de concha na areia, corais e palmeiras
    for a,b,c,q in((0,.1,'#ff9ab0',.3),(-.75,.35,'#ffd8a0',.21),(.7,.35,'#a8e0f0',.21),(-.5,-.55,'#f0b0e0',.2),(.55,-.5,'#ffc890',.2),(1.3,-.1,'#ff9ab0',.19)): px,py=x+a,y+b; h=Z(px,py)-.02; [lathe(px+.03*k,py,h+k*q*.42,[(q*(1-.24*k),0),(q*(.92-.24*k),q*.3),(q*(.6-.18*k),q*.5)],c if k%2==0 else '#fff0e4','glaze',12) for k in range(4)]; ball((px,py-q*.95,h+.09),.05,'#ffb040','glow',1); OC.append((px,py,q+.16))
    def palmeira(x,y,s=.3): z=Z(x,y); lathe(x,y,z,[(.04,0),(.028,s*1.5)],'#a87c4c','plain',5); mb=MB(); [mb.q([(x,y,z+s*1.5),(x+s*.5*cos(a)-.05*sin(a),y+s*.5*sin(a)+.05*cos(a),z+s*1.72),(x+s*1.05*cos(a),y+s*1.05*sin(a),z+s*1.3),(x+s*.5*cos(a)+.05*sin(a),y+s*.5*sin(a)-.05*cos(a),z+s*1.72)],vary(lin('#4cb058'),.15)) for a in np.arange(7)*.9]; mb.build('leaf')
    for _ in range(26):
        p=perto('coralia',2.2); p and (palmeira(*p,R.uniform(.24,.34)),OC.append((*p,.2)))
    for a,b,c in((14.7,-5.9,'#ff6a8a'),(15.1,-6.5,'#ffa050'),(14.2,-5.0,'#c070e0'),(15.8,-7.1,'#ff6a8a'),(14.0,-4.2,'#ffa050'),(18.4,-7.2,'#c070e0')): [lathe(a+.16*cos(q),b+.13*sin(q),-.05,[(.05,0),(.035,.22+.1*(q%2)),(.055,.3+.1*(q%2))],c,'plain',6) for q in(0,1.3,2.5,3.9,5.1)]
    lathe(14.6,-7.0,-.12,[(.42,0),(.4,.16),(.24,.34),(.01,.42)],'#58c8d8','glaze',16); [lathe(14.6+.52*cos(q),-7.0+.42*sin(q),-.1,[(.05,0),(.05,.4),(.08,.42)],'#f0e4d0','plain',7) for q in(.4,1.6,2.8,4.0,5.2)]
    x,y=N['ventania']   # moinhos, pipas, capim dourado e pedras que flutuam
    def moinho(x,y,s,c): z=Z(x,y)-.02; lathe(x,y,z,[(.17*s,0),(.12*s,.62*s)],'#f8ecd0','plaster',10); lathe(x,y,z+.6*s,[(.17*s,0),(.01,.26*s)],c,'glaze',10); mb=MB(); [mb.q([(x+.02*cos(a+1.57),y-.17*s,z+.62*s+.02*sin(a+1.57)),(x+.5*s*cos(a),y-.18*s,z+.62*s+.5*s*sin(a)),(x+.5*s*cos(a+.3),y-.18*s,z+.62*s+.5*s*sin(a+.3)),(x+.1*s*cos(a+.7),y-.17*s,z+.62*s+.1*s*sin(a+.7))],lin('#fff4dc' if k%2 else c)) for k,a in enumerate(np.arange(4)*1.571+.4+x)]; mb.build('cloth'); OC.append((x,y,.36*s))
    moinho(x,y+.1,1.5,'#d8483c'); moinho(x-1.0,y+.35,.95,'#e8a030'); moinho(x+1.0,y+.45,1.0,'#3a90a8')
    for a,b,t in((-.6,-.45,'#d8483c'),(.55,-.5,'#e8a030'),(0,-.85,'#3a90a8'),(-1.25,-.45,'#8a5aa0'),(1.25,-.4,'#d8483c')): casinha(x+a,y+b,.17,'#f8ecd0',t); OC.append((x+a,y+b,.32))
    for a,b,c in((16.2,5.0,'#e0507c'),(18.9,5.2,'#4cb8d8'),(19.5,3.0,'#f0c050')): z=Z(a,b); mb=MB(); mb.q([(a,b,z+1.0),(a+.16,b-.02,z+1.24),(a,b,z+1.52),(a-.16,b-.02,z+1.24)],lin(c)); mb.q([(a-.008,b,z),(a+.008,b,z),(a+.008,b,z+1.0),(a-.008,b,z+1.0)],lin('#fff4dc')); mb.build('cloth')
    for a,b,h,q in((15.6,2.2,.8,.24),(16.1,1.7,1.15,.17),(15.2,2.9,1.2,.15)): z=Z(a,b)+h; lathe(a,b,z-q*1.3,[(.01,0),(q*.7,q*.7),(q,q*1.3)],'#a07858','plain',8,smooth=False); lathe(a,b,z,[(q*1.04,0),(q*.8,.06),(.01,.08)],'#8cc850','leaf',10)
    for _ in range(26):
        p=perto('ventania',2.4)
        if p: a,b=p; z=Z(a,b); lathe(a,b,z,[(.03,0),(.02,.26)],'#8a5a34','plain',5); lathe(a,b,z+.22,[(.05,0),(.24,.07),(.16,.13),(.01,.15)],R.choice(['#b8a030','#90a838','#d8a838']),'leaf',8); OC.append((a,b,.26))
    x,y=N['breu']   # a terra sem sol: cristais que acendem e árvores roxas
    for a,b,t in((0,-.1,'#40306a'),(-.75,.1,'#2a4a7a'),(.7,.15,'#5a2a6a'),(-.4,-.7,'#5a2a6a'),(.45,-.75,'#2a4a7a')): casinha(x+a,y+b,.19,'#8a7ab0',t); ball((x+a,y+b,Z(x+a,y+b)+.62),.05,'#50e0ff','glow',1); OC.append((x+a,y+b,.33))
    def cristal(x,y,s,c): z=Z(x,y)-.04; [lathe(x+u*s,y+v*s,z,[(.10*s,0),(.12*s,h*s*.75),(.01,h*s)],c,'glow' if u==0 else 'glaze',5,smooth=False) for u,v,h in((0,0,1.1),(-.2,.03,.7),(.2,-.04,.8))]; OC.append((x,y,.3*s))
    for a,b,q,c in((22.2,3.9,.75,'#30c0f0'),(25.2,2.0,.8,'#c050f0'),(22.4,1.6,.6,'#30c0f0'),(24.9,3.4,.55,'#50f0b0'),(23.4,4.7,.6,'#c050f0'),(25.4,3.0,.5,'#30c0f0')): cristal(a,b,q,c)
    arco(24.4,3.95,.27,'#4a3c70','#50e0ff'); arco(22.0,2.6,.18,'#4a3c70')
    for _ in range(44):
        p=perto('breu',2.4); p and (arvorinha(*p,R.uniform(.19,.27),R.choice([('#2a1c50','#6a50b0'),('#1c2a58','#4a70c0')])),OC.append((*p,.22)))
    x,y=N['primeira']   # as ruínas da primeira cidade, com o templo em degraus
    z=Z(x,y)-.05; [box(x,y+.3,z+k*.24,1.7-.36*k,1.3-.28*k,.25,['#d8b878','#c8a468'][k%2],'plain',0,.02) for k in range(4)]; box(x,y+.3,z+.96,.42,.36,.3,'#e0c48c','plain',0,.02); mb=MB(); mb.q([(x-.16,y-.40,z),(x+.16,y-.40,z),(x+.12,y+.10,z+.98),(x-.12,y+.10,z+.98)],lin('#f0dcac')); mb.build('plain'); ball((x,y+.1,z+1.08),.1,'#ff9030','glow',1); lathe(x,y+.3,z+1.24,[(.3,0),(.2,.14),(.01,.3)],'#2f9f8f','glaze',4,smooth=False); OC.append((x,y+.2,1.1))
    for a,b,h in((-1.35,-.35,.5),(-1.1,-.75,.3),(1.3,-.4,.55),(1.05,-.8,.4),(-1.5,.4,.25),(1.55,.35,.45)): lathe(x+a,y+b,Z(x+a,y+b)-.03,[(.08,0),(.07,h),(.1,h+.03),(.1,h+.08)],'#e0cc9c','plain',8); OC.append((x+a,y+b,.2))
    for a,b,t in((-.7,-1.05,'#2f9f8f'),(0,-1.25,'#c8803c'),(.7,-1.1,'#2f9f8f')): casinha(x+a,y+b,.17,'#e8d4a4',t); OC.append((x+a,y+b,.32))
    for _ in range(60):
        p=perto('primeira',2.6); p and ((palmeira(*p,R.uniform(.26,.36)) if R.random()<.35 else arvorinha(*p,R.uniform(.2,.28),('#145a40','#5cb850'))),OC.append((*p,.22)))
    CAM_L=[curva(p) for p in ([(16.4,-5.4),(17.2,-5.4),(19.2,-5.0),(21.0,-5.1),(22.8,-5.0)],[(17.0,-3.9),(16.8,-2.2),(17.4,-.2),(17.4,1.6),(17.5,2.3)],[(22.8,-5.0),(24.8,-3.8),(25.0,-1.6),(23.9,.0),(23.5,1.7)],[(18.9,3.0),(20.4,3.7),(22.0,3.2),(22.8,2.8)])]
    MAR=curva([(-7.2,-7.0),(-4.6,-8.8),(1.0,-9.6),(6.6,-9.2),(10.4,-9.6),(13.4,-8.6),(15.2,-5.4)])
    for c,esp,r,cor in [(q,.27,.078,'#fff0c8') for q in CAM_L]+[(MAR,.42,.07,'#ffffff')]:
        L=0; u=c[0]
        for a,b in zip(c,c[1:]):
            for t in np.linspace(0,1,8)[1:]:
                p=a+(b-a)*t; L+=math.hypot(*(p-u)); u=p
                if L>esp: L=0; lathe(p[0],p[1],max(Z(*p),.03)-.03,[(r,0),(r,.07),(.01,.075)],cor,'plain',8)
    # quem leva a gente pelo mar: um Feito-tartaruga com uma vela no casco (ainda por desenhar em bicho)
    x,y=4.2,-9.1; ball((x,y,.05),.34,'#2f8f9f','glaze'); lathe(x,y,.1,[(.36,0),(.30,.16),(.14,.28),(.01,.31)],'#c8803c','glaze',9,smooth=False); ball((x+.42,y-.06,.16),.14,'#58c8c0','plain'); ball((x+.50,y-.17,.20),.03,'#1c1024','plain',1); lathe(x-.02,y,.36,[(.02,0),(.015,.62)],'#7a5236','plain',5); mb=MB(); mb.q([(x+.0,y,.46),(x+.42,y-.05,.5),(x+.02,y,.98)],lin('#fff0d0')); mb.build('cloth'); [ball((x+u,y+v,.04),.1,'#58c8c0','plain',1) for u,v in((-.3,-.24),(.2,-.3))]
    x,y=13.0,.7; h0=Z(x,y); lathe(x,y,h0-.1,[(.66,0),(.56,.24),(.3,.44),(.01,.5)],'#6a8a4a','plain',9,smooth=False); [lathe(x+.3*cos(a),y+.24*sin(a),h0+.18,[(.15,0),(.01,.05)],'#a8c060','plain',6) for a in(.4,1.6,2.8,4.1,5.3)]; palmeira(x,y,.3); ball((x+.95,y-.25,.1),.17,'#8aa860','plain')
    for a,b in((9.6,-10.6),(-3.0,9.6),(15.0,9.0)): ball((a,b,.0),.22,'#2a5a8a','glaze'); lathe(a,b,.2,[(.03,0),(.02,.14),(.09,.24)],'#d8f4ff','plain',7)
    # ── um marco para cada lugar que ainda não tem miniatura própria (a lista vem de src/mapa.js: tools/lugares.json) ──
    TEM={'Estrada do Barreiro','Cava de Barro','Forno Velho','Gruta da Maré','Mata Funda','Lago das Nozes','As Raízes','Brejo Baixo','Poço dos Vaga-lumes','Torre Afundada','Oásis','Cânion das Cores','Torre dos Vitrais','Lago Gelado','Gruta de Gelo','Ninho da Nuvem','Teleférico','Minas Fundas','Navio Encalhado','A Grande Forja','O Coração','Praia das Palmeiras','Palácio Submerso','Campo das Pipas','Pedras no Ar','Moinho-Rei','Floresta sem Sol','Gruta dos Cristais','O Fundo','Jardim das Colunas','Templo do Primeiro Fogo','Copa da Nogueira','Ilha do Farol','As Três Pedras','Ilha-Casco','Ilha da Roda','Rota das Baleias','Escada das Brasas','Rio de Lava','Seis Piras','Selva Velha'}
    TOM=dict(costa=('#c8603c','#f0dcb8'),nogueiral=('#e0903c','#8a6040'),candeia=('#6a4a9a','#c8a878'),vidraca=('#4cb8d8','#f4e0b4'),altala=('#a0c0f0','#b88a60'),bigorna=('#c85a3c','#c0b0a0'),forno=('#54465a','#8a7c84'),coralia=('#ff9ab0','#fff0e4'),ventania=('#d8483c','#f8ecd0'),breu=('#5a2a6a','#8a7ab0'),primeira=('#2f9f8f','#e8d4a4'),mar=('#4a80d0','#f4ece0'))
    def pedras(x,y,c,n=5): [lathe(x+.17*cos(k*1.3),y+.13*sin(k*1.3),max(Z(x,y),0)-.03,[(.07,0),(.05,.10+.07*(k%3)),(.01,.13+.07*(k%3))],vary(lin(c),.15),'plain',6,smooth=False) for k in range(n)]
    def tenda(x,y,c): z=Z(x,y); [lathe(x+u,y+v,z,[(.13*k,0),(.01,.22*k)],c if i%2==0 else '#fff4dc','cloth',7) for i,(u,v,k) in enumerate(((-.12,0,1),(.13,.05,.8),(.03,-.13,.7)))]
    def ponta(x,y,c): z=max(Z(x,y),.02); [box(x-.24+k*.12,y,z+.07+.05*sin(pi*k/4),.1,.16,.04,vary(lin(c),.12),'plain',0,.005) for k in range(5)]
    def torre(x,y,c1,c2): z=Z(x,y)-.02; lathe(x,y,z,[(.13,0),(.10,.42),(.14,.45),(.14,.52)],c2,'plaster',9); lathe(x,y,z+.52,[(.17,0),(.01,.24)],c1,'glaze',9); ball((x,y-.12,z+.28),.04,'#ffb040','glow',1)
    def portao(x,y,c='#50e0ff'):   # os trancados: um arco de pedra com a porta acesa de azul
        z=max(Z(x,y),.0)-.02; [box(x+q,y,z,.09,.11,.36,'#b8b0c8','plain',0,.01) for q in(-.15,.15)]; box(x,y,z+.34,.46,.14,.10,'#d0c8dc','plain',0,.01); mb=MB(); mb.q([(x-.105,y-.02,z),(x+.105,y-.02,z),(x+.105,y-.02,z+.34),(x-.105,y-.02,z+.34)],lin(c)); mb.build('glow'); ball((x,y,z+.50),.055,c,'glow',1)
    for n,(k,nome,t,x,y) in enumerate(LUG):
        if nome in TEM or t=='c': continue
        c1,c2=TOM[k]; agua=terra(x,y)<.02
        if nome in('Ninhal','Ilha no Céu'): z=Z(x,y)+.7; lathe(x,y,z-.2,[(.01,0),(.14,.12),(.22,.2)],'#a07858','plain',8,smooth=False); lathe(x,y,z,[(.23,0),(.16,.05),(.01,.07)],'#8cc850','leaf',10)
        if t=='f': [lathe(x+(.2+.13*j)*cos(a),y+(.16+.1*j)*sin(a),.03,[(.05,0),(.01,.03)],'#e8fff4','plain',6) for j in range(3) for a in np.arange(9)*.7+j*.5] if agua else portao(x,y)
        elif t=='m': arco(x,y,.2,'#7a6a72','#ff6a30'); torre(x+.34,y+.12,c1,c2)
        elif agua: [lathe(x+.3*cos(a),y+.24*sin(a),-.05,[(.05,0),(.04,.24),(.06,.3)],['#ff6a8a','#ffa050','#c070e0'][int(a)%3],'plain',6) for a in(0,1.2,2.4,3.6,4.9)] if k in('coralia','mar') else ponta(x,y,'#8a5a3c')
        else: (lambda q:(tenda(x,y,c1) if q==0 else pedras(x,y,c2) if q==1 else torre(x,y,c1,c2) if q==2 else (ponta(x,y,'#a87848'),pedras(x+.1,y+.2,c2,3))))({'Ponte':3,'Cais':3,'Trilha':1,'Passo':2,'Mirante':2,'Praia':0,'Campo':0,'Feira':0,'Mercado':0,'Porto':3,'Pedreira':1}.get(nome.split()[0],n%3))
    # as ilhas do mar, os segredos
    a,b=10.6,-7.6; [(lathe(a+.42*cos(t),b+.3*sin(t),Z(a+.42*cos(t),b+.3*sin(t)),[(.03,0),(.02,.1)],'#f0e2c8','plain',5),ball((a+.42*cos(t),b+.3*sin(t),Z(a,b)+.12),.07,'#c890e0','glow' if k%2 else 'plain',1)) for k,t in enumerate(np.arange(7)*.9)]
    a,b=-10.7,-.4; lathe(a,b,Z(a,b),[(.14,0),(.1,.7),(.15,.72),(.15,.76)],'#f4ece0','plaster',10); lathe(a,b,Z(a,b)+.25,[(.128,0),(.115,.16)],'#d8483c','glaze',10); ball((a,b,Z(a,b)+.84),.09,'#ffe090','glow',1); lathe(a,b,Z(a,b)+.92,[(.14,0),(.01,.16)],'#d8483c','glaze',8)
    a,b=11.6,7.4; [lathe(a+u,b+v,Z(a,b)-.05,[(.09,0),(.07,h),(.01,h+.05)],'#8a8a9a','plain',6) for u,v,h in((-.3,0,.6),(.3,0,.6),(0,.2,.75))]; box(a,b,Z(a,b)+.55,.85,.14,.12,'#9a9aaa','plain',0,.02)
    for k,r_,q in(('vila',1.6,6),('candeia',2.3,8),('bigorna',2.4,9)): [arvorinha(*p,R.uniform(.13,.18),('#2c5a50','#6aa880') if k=='candeia' else ('#23603a','#8cb84a')) for p in filter(None,(perto(k,r_) for _ in range(q)))]
    for _ in range(130):
        x,y=R.uniform(-9,9),R.uniform(-7,3.4); k=regiao(x,y)
        if k in('vidraca','altala','forno') or Z(x,y)>.55 or terra(x,y)<.14 or any(math.hypot(x-o[0],y-o[1])<o[2] for o in OC) or min(dist(x,y,c) for c in CAM_)<.28 or dist(x,y,RIO)<.32 or math.hypot(x+5.1,y+3.7)<1.05: continue
        arvorinha(x,y,R.uniform(.14,.2),('#1f5a38','#8cc24a')); OC.append((x,y,.24))
else:
    W,H,PPM=1200,750,50
    for k in range(6):
        cx,cy=-7.6+(k%3)*7.6,4.2-(k//3)*8.4
        for i in range(11): t=i/10*2-1; h=(1-t*t); ball((cx+t*2.3+R.uniform(-.15,.15),cy+R.uniform(-.55,.55)*h,.0+h*.55+R.uniform(-.1,.2)),.42+.52*h*R.uniform(.75,1.15),'#f4f0fa','cloth',3)
        for i in range(8): t=R.uniform(-.9,.9); ball((cx+t*2.2,cy-.25+R.uniform(-.25,.15),-.35),R.uniform(.4,.62),'#e4e0f2','cloth',3)
# a câmera olha do sul, de cima: 50 graus
T_=V[V.index('\nflushballs()'):]; T_=T_[:T_.index('CY=globals()')]; exec(T_)
el_=math.radians(50); cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=W/PPM; cam.clip_end=300; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; d=Vector((0,-cos(el_),sin(el_))); co.rotation_euler=d.to_track_quat('Z','Y').to_euler(); co.location=d*100+Vector((MX if not NUV else 0,0,0))
T_=V[V.index("r=sc.render; r.engine"):]; exec(T_[:T_.index('# as peças altas')]); json.dump({k:[round(W/2+(a-MX)*PPM),round(H/2-(b*sin(el_)+.35*cos(el_))*PPM)] for k,(a,b) in N.items()},open(OUT+'.json','w')); bpy.ops.render.render(write_still=True)
