from spr import *
def legs(r,w,hip,sp,m,boot,L=9,rad=2.3,ph=0,amp=.0,foot=(2.5,3.6,2.1)):
    for s in(-1,1):
        a=sin(ph+(0 if s>0 else pi))*amp; lift=max(0,cos(ph+(0 if s>0 else pi)))*amp*3.2
        r.push((s*sp,0,hip)); fy,fz=sin(a)*L,-cos(a)*L+lift; r.C(m,(0,0,0),(0,fy*.8,fz*.72),rad+.25,rad,6,tex=folds()); r.C(boot,(0,fy*.75,fz*.68),(0,fy,fz+1.4),rad*.98,rad*1.02,4); r.E(boot,(0,fy+1.1,fz+1.5),foot); r.pop()
FESTA=[None]   # as poses de comemoração: (braço direito, braço esquerdo), de 0 (abaixado) a 1 (lá em cima), e o balanço da mão
def arms(r,sx,sz,up,hand,ph=0,amp=0,L=8,rad=1.9,hr=2.1,out=.28,bend=.25,cuff=None):
    for s in(-1,1):
        if FESTA[0]:
            q,g_=FESTA[0][0 if s>0 else 1],FESTA[0][2]; an=.35+q*2.35; r.push((s*sx,0,sz)); e=(s*sin(an)*L*.6,.8*q,-cos(an)*L*.6); an2=an+.35*q+g_*s*.5; h=(e[0]+s*sin(an2)*L*.5,1.6*q,e[2]-cos(an2)*L*.5); r.C(up,(0,0,0),e,rad+.35,rad,5,tex=folds()); r.C(up,e,h,rad,rad*.92,5)
            if cuff: r.E(cuff,h,(rad+.35,rad+.35,1.1))
            r.E(hand,(h[0]+s*sin(an2)*1.2,h[1],h[2]-cos(an2)*1.2),hr); r.pop(); continue
        a=-sin(ph+(0 if s>0 else pi))*amp; r.push((s*sx,0,sz),(a+.0,0,0)); e=(s*sin(out)*L*.55,0,-cos(out)*L*.55); h=(e[0]+s*sin(out*.5)*L*.45,e[1]+sin(bend+abs(a)*.6)*L*.45,e[2]-cos(bend)*L*.45)
        r.C(up,(0,0,0),e,rad+.35,rad,5,tex=folds()); r.C(up,e,h,rad,rad*.92,5)
        if cuff: r.E(cuff,h,(rad+.35,rad+.35,1.1))
        r.E(hand,(h[0]+s*.2,h[1]+.5,h[2]-1.3),hr); r.pop()
def face(r,skin,z,R,eye,ex=.42,ez=-.12,ears=True,cheek=True,mouth='mouth'):
    r.E(skin,(0,0,z),(R,R*.97,R*.98),lit=True,b=.15,k=.45); f=lambda x,zz:np.array([x,math.sqrt(max(.05,1-x*x-zz*zz)),zz])
    for s in(-1,1):
        n=f(s*ex,ez); r.eye(np.array([0,0,z])+n*R,n,eye)
        if cheek: n=f(s*(ex+.22),ez-.3); r.eye(np.array([0,0,z])+n*R,n,'blush')
        if ears: r.E(skin,(s*R*.98,-.2,z-.8),(1.2,1.5,1.9))
    if mouth: n=f(0,-.52); r.eye(np.array([0,0,z])+n*R,n,mouth)
def lia(ph=0,w=1,t=0):
    r=Rig(); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0); amp=.62*w; r.push((0,0,b))
    legs(r,0,10.6,2.6,'navy','coral',9.4,2.25,ph,amp,(2.6,3.8,2.2)); r.E('navy',(0,0,11),(4.7,3.7,3.0))
    r.E('porc',(0,0,16.4),(5.2,4.2,5.6),tex=folds()); r.E('teal',(0,-.1,16.6),(6.0,4.9,6.4),clip=[((0,0,-1),.86)],tex=lambda u:folds(9,.4)(u)-2.4*((np.abs(u[...,0])<.09)&(u[...,1]>0))); r.E('gold',(0,4.7,17.6),(1.0,.8,1.0)); r.E('gold',(0,4.9,14.8),(1.0,.8,1.0)); r.E('gold',(0,0,12.0),(5.5,4.4,1.3)); r.E('coral',(0,4.0,12.0),(1.5,1.2,1.5))
    arms(r,5.5,19.2,'porc','skinD',ph,amp*.9,9,1.65,1.9,.40,.3,'gold'); r.E('gold',(0,.1,21.0),(5.0,4.8,1.3),b=.4)
    for q in(-1,1): r.C('gold',(q*1.4,-4.6,20.8),(q*2.6,-9.6,15.4+sin(ph+q)*1.4*w),1.4,.8,6)
    r.push((0,0,29.4),(.08,0,sin(ph)*.05*w)); face(r,'skinD',0,7.8,'olho',.36,-.20,mouth=None)
    r.E('hairS',(0,-.7,1.0),(8.7,8.4,8.2),clip=[((0,1,-.55),.36)],tex=strands(9,.55))
    for x,z in((-5.2,3.6),(-2.0,5.4),(1.6,5.6),(5.0,4.2)): r.C('hairS',(x*.85,5.2,z+1.2),(x*1.12,7.4,z-1.8),2.2,.8,5)
    for q in(-1,1):
        r.C('hairS',(q*7.6,1.6,1),(q*7.9,2.8,-6.2),1.8,.7,6); r.E('hairS',(q*5.6,-2.6,8.2),(3.5,3.4,3.3),tex=strands(6,.7)); r.E('coral',(q*4.8,-1.9,6.2),(2.5,2.5,1.1))
    r.pop(); r.pop(); return r
def tome(ph=0,w=1,t=0):
    r=Rig(); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); amp=.58*w; r.push((0,0,b))
    legs(r,0,10.5,2.6,'blue','skinL',9.2,2.2,ph,amp,(2.4,3.6,1.9)); r.E('blue',(0,0,11),(4.9,3.8,3.2)); r.E('porc',(0,0,15.6),(5.3,4.2,5.8),tex=folds()); 
    r.E('green',(0,-.1,16),(5.9,4.7,5.6),clip=[((0,0,-1),.8)],tex=lambda u:folds(9,.4)(u)-2.4*((np.abs(u[...,0])<.09)&(u[...,1]>0))); r.E('red',(0,0,12.2),(5.4,4.3,1.5)); arms(r,5.3,18.8,'porc','skinL',ph,amp*.9,8.6,1.75,1.95,.34,.3)
    # cesto com jarros nas costas
    r.push((0,-7.0,13.5)); r.E('straw',(0,0,1),(5.6,4.6,7),clip=[((0,0,1),.55)],tex=weave(.8)); r.E('straw',(0,0,4.7),(5.5,4.5,1.2)); r.E('teal',(-2.4,0,7.2),(2.7,2.6,3)); r.E('teal',(-2.4,0,10.2),(1.5,1.5,.9)); r.E('clay',(2.4,.6,6.8),(2.6,2.5,2.8)); r.E('gold',(2.4,.6,9.4),(1.6,1.6,.8)); r.pop()
    r.push((0,0,26.0),(.02,0,0)); face(r,'skinL',0,7.4,'olhg',.38,-.20,mouth=None); r.E('hairK',(0,-.6,.6),(7.8,7.8,7.6),clip=[((0,1,-.45),.26)],tex=strands(9,.6))
    for x,z in((-4.6,3.4),(-1.2,4.2),(2.2,4.0),(5.0,3.2)): r.C('hairK',(x*.9,5.2,z+2),(x*1.1,6.9,z-1.8),2.0,.7,5)
    r.push((0,-1.9,5.4),(.30,0,0)); r.E('straw',(0,0,0),(11.6,11.2,1.5),tex=lambda u:.55*np.sin(np.hypot(u[...,0],u[...,1])*26)); r.E('red',(0,0,1.4),(7.2,7.0,1.8)); r.E('straw',(0,0,2.0),(6.9,6.7,5.6),clip=[((0,0,-1),0)],tex=lambda u:.6*np.sin(u[...,2]*17)); r.pop()
    r.pop(); r.pop(); return r
def bras(ph=0,w=1,t=0):
    r=Rig(); b=abs(sin(ph))*1.0*w+(sin(t)*.4 if not w else 0); amp=.5*w; r.push((0,0,b))
    legs(r,0,11,3.7,'navy','gray',10,3.0,ph,amp,(3.4,4.5,2.6)); r.E('gray',(0,-.2,18),(8.6,6.4,9),tex=folds(7,.4)); r.E('boot',(0,.8,15.0),(9.0,6.7,11.5),clip=[((0,-1,0),-.35),((0,0,1),.62),((1,0,0),.62),((-1,0,0),.62)],b=.2,tex=lambda u:.4*np.sin(u[...,2]*7)); r.E('gold',(0,6.6,12.4),(1.5,.8,1.4)); r.E('boot',(0,0,12.4),(8.4,6.5,1.4))
    arms(r,8.6,22.4,'skinL','teal',ph,amp*.9,11,2.9,3.1,.3,.35,'boot'); r.push((0,0,30.6)); face(r,'skinL',0,6.9,'man',.38,.14,mouth=None,cheek=False); r.E('skinL',(0,7.0,-1.6),(1.5,1.5,1.3))
    r.E('hairR',(0,2.0,-5.4),(6.9,5.6,6.4),clip=[((0,-.3,1),.38)],tex=strands(8,.9)); r.C('hairR',(-4.4,5.4,-2.7),(4.4,5.4,-2.7),1.4,1.4,8); r.E('hairR',(0,3.8,-10.4),(3.4,3.0,3.6),tex=strands(6,.8)); r.E('gold',(0,4.8,-10.8),(2.2,2.2,.9))
    for s in(-1,1): r.C('hairR',(s*4.6,5.9,2.9),(s*1.5,7.0,2.3),.9,.8,4); r.C('hairR',(s*6.8,.5,1),(s*6.6,2.4,-4.6),1.6,1.8,5)
    r.E('red',(0,-.4,2.0),(7.6,7.5,6.6),clip=[((0,.15,-1),-.28)],tex=lambda u:-1.8*((np.sin(u[...,0]*13)>.55)&(np.sin(u[...,1]*13)>.2))); r.C('red',(4,-6.5,3.4),(6.5,-9.5,-1.0),1.7,1.0,5); r.pop(); r.pop(); return r
def jatoba(ph=0,w=1,t=0):   # Dona Jatobá: a carpinteira de Nogueiral, de coque branco e avental de ferramentas
    r=Rig(); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); amp=.42*w
    for s in(-1,1): q=sin(ph+(0 if s>0 else pi))*amp; r.E('boot',(s*2.6,1.4+q*5,1.9),(2.4,3.6,1.9))
    r.push((0,0,b)); r.E('plum',(0,0,4.4),(7.4,6.6,13.2),clip=[((0,0,-1),0)],tex=folds(9,.7)); r.E('must',(0,0,17.0),(5.9,4.7,6.0),tex=folds(7,.4)); r.E('green',(0,.7,11.4),(6.9,6.4,10.6),clip=[((0,-1,0),-.40),((1,0,0),.66),((-1,0,0),.66),((0,0,-1),.62)],b=.3,tex=lambda u:-1.6*((np.abs(u[...,2]+.05)<.05)&(np.abs(u[...,0])<.45))); r.E('boot',(0,0,14.0),(6.4,5.3,1.3))
    for x,m in((-3.4,'gray'),(3.0,'gold')): r.C('brown',(x,5.3,13.8),(x,5.8,10.6),.8,.7,4); r.C(m,(x,5.8,10.6),(x*1.05,6.0,8.4),.9,.6,4)
    arms(r,5.7,20.2,'must','skinE',ph,amp*.9,9,1.85,2.0,.34,.55,'cream'); r.E('red',(0,.3,22.0),(5.2,5.0,1.6),b=.2)
    r.push((0,0,29.2),(.05,0,sin(ph)*.03*w)); face(r,'skinE',0,7.3,'olho',.38,-.12); r.E('hairS',(0,-.9,.9),(7.9,7.7,7.5),clip=[((0,1,-.50),.26)],tex=strands(10,.7)); r.E('hairS',(0,-2.2,8.6),(4.0,3.9,3.6),tex=rosca(.9)); r.E('red',(0,-1.8,6.0),(3.0,3.0,1.1))
    for s in(-1,1): r.C('hairS',(s*5.0,5.0,3.6),(s*7.0,3.4,-1.6),1.7,.8,5)
    r.C('gold',(7.2,3.6,2.4),(7.4,-3.6,3.6),.75,.7,6); r.C('coral',(7.4,-3.6,3.6),(7.4,-4.8,3.8),.8,.6,3); r.pop(); r.pop(); return r
def pinho(ph=0,w=1,t=0):   # Pinho: vende nozes na feira, com meia casca na cabeça e um cesto cheio
    r=Rig(); b=abs(sin(ph))*1.3*w+(sin(t)*.4 if not w else 0); amp=.6*w; r.push((0,0,b))
    legs(r,0,9.6,2.6,'boot','cream',8.4,2.3,ph,amp,(2.6,3.7,2.0)); r.E('boot',(0,0,10.2),(5.1,4.1,3.2),b=.4); r.E('lava',(0,0,15.2),(5.5,4.4,5.6),tex=bands(10,1.2),b=-.6); r.E('boot',(0,1.2,13.0),(4.4,4.2,3.4),b=.4); [r.C('boot',(s*2.8,4.0,14.4),(s*3.0,1.6,20.2),1.0,1.0,6,bright=.5) for s in(-1,1)]; [r.E('gold',(s*2.8,4.7,15.0),(.9,.7,.9)) for s in(-1,1)]
    arms(r,5.4,18.2,'lava','skinL',ph,amp*.9,8.2,1.75,1.95,.38,.6)
    r.push((0,-6.6,13.0)); r.E('straw',(0,0,0),(5.4,4.4,6.0),clip=[((0,0,1),.5)],tex=weave(.8)); r.E('straw',(0,0,3.2),(5.3,4.3,1.1)); [r.E('brown',(x,y,5.0+z),2.1,tex=noz(1.0)) for x,y,z in((-2.6,.4,0),(2.4,.8,.2),(0,-1.0,.6),(0,1.2,1.8))]; r.pop()
    r.push((0,0,26.2),(.04,0,sin(ph)*.05*w)); face(r,'skinL',0,7.6,'olhg',.38,-.18); r.E('hairR',(0,-.7,.4),(8.0,7.9,7.6),clip=[((0,1,-.45),.26)],tex=strands(8,.7))
    for k in range(9): a=-1.9+k*.475; r.E('hairR',(7.0*sin(a),6.4*cos(a)-.4,2.2+.5*(k%2)),(2.2,2.0,2.1),tex=rosca(.8),b=.2)
    r.E('brown',(0,-1.2,4.2),(8.9,8.7,7.0),clip=[((0,0,-1),-.02)],tex=noz(1.3),b=.5); r.E('must',(0,-1.2,4.4),(9.1,8.9,1.0),b=-.2); r.C('green',(0,-.8,10.4),(.4,-1.0,13.4),.9,.7,4); r.E('leaf',(2.6,-1.0,14.0),(2.9,1.6,.9),(0,-.5,0),b=.3); r.pop(); r.pop(); return r
def telhinho(ph=0,w=1,t=0):   # tatu de casco de telha esmaltada
    r=Rig(); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0); 
    for sx,sy,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        a=sin(ph+k)*.5*w; l=max(0,cos(ph+k))*1.6*w; x,y=sx*4.6,sy*5.0; r.C('clay',(x,y,7+b),(x,y+a*5,2.2+l),2.6,2.2,5); r.E('clay',(x,y+a*5+.9,1.7+l),(2.5,3.0,1.7)); [r.E('cream',(x+i*1.5,y+a*5+3.4,1.1+l),(.75,1.1,.8)) for i in(-1,0,1)]
    r.push((0,0,b)); r.E('cream',(0,0,8),(6.4,8.8,5.6),tex=bands(12,.5)); r.push((0,-1.2,9),(0,0,0))
    # fileiras de telhas sobrepostas
    for i,a in enumerate(np.linspace(-1.25,1.25,6)):
        for j,q in enumerate(np.linspace(-1.35,1.35,7 if i%2 else 6)):
            n=np.array([sin(q)*cos(a*.35),sin(a)*cos(q*.45),cos(q)*cos(a)*1.0]); n/=np.linalg.norm(n); m='gold' if (i+j)%5==0 else('teal'); r.E(m,n*np.array([7.8,9.6,8.2]),(2.6,2.6,1.6),(-a*.95,q*.95,0),tex=escama(1.9))
    r.E('teal',(0,0,0),(7.4,9.2,7.6),clip=[((0,0,-1),.1)],b=-1.4); r.pop()
    for k in range(7): a=k/6; r.E('teal' if k%2 else 'gold',(sin(ph)*2.2*w*a,-10.4-a*7.5,6.6-a*2.8+sin(a*3)*1.5),(2.8-1.9*a,1.9,2.6-1.7*a))
    r.push((0,9.6,12.0),(sin(ph*2)*.06*w,0,0)); r.E('cream',(0,0,0),(6.3,6.2,5.9),lit=True,b=.2); r.E('cream',(0,5.2,-1.9),(3.6,3.6,2.8)); r.E('pink',(0,8.6,-1.1),(1.5,1.1,1.1)); r.E('teal',(0,-1.0,1.6),(6.7,6.4,5.6),clip=[((0,1,-.75),.2)],tex=bands(12,1.6)); [r.E('coral',(s*4.9,3.0,-1.9),(1.5,1.2,1.2)) for s in(-1,1)]; r.E('gold',(0,2.6,5.4),(1.9,2.6,1.3),(-.7,0,0))
    for s in(-1,1):
        r.push((s*4.6,-1.4,4.6),(.15,s*.42,0)); r.E('cream',(0,0,3.4),(2.4,1.3,5.0)); r.E('pink',(0,.75,3.2),(1.4,.9,3.6)); r.pop(); n=np.array([s*.62,.76,.18]); r.eye(n*np.array([6.3,6.2,5.9]),n,'doce'); n=np.array([s*.74,.6,-.3]); r.eye(n*6.1,n,'blush')
    r.pop(); r.pop(); return r
def lumari(ph=0,w=1,t=0):   # mariposa-lamparina: flutua
    r=Rig(); k=ph if w else t; r.lift=1; r.push((0,0,13+sin(k)*1.6)); fl=sin(k*2)*.55
    for s in(-1,1):
        r.push((s*2.6,-1.8,6.0),(.95,-s*(.28+fl*.8),s*.12)); r.E('lav',(s*8.2,-.8,1.0),(8.4,5.8,.9),(0,0,s*.35),tex=lambda u:2.3*(u[...,2]<0)-1.7*(np.abs(np.hypot(u[...,0]*1.0,u[...,1])-.80)<.10)+.7*np.sin(np.arctan2(u[...,1],u[...,0])*11)); r.E('gold',(s*10.2,-.2,1.7),(2.7,2.2,.75)); r.E('plum',(s*10.2,-.2,2.2),(1.3,1.1,.6)); r.E('plum',(s*6.2,-6.6,-.6),(5.6,4.6,.8),(0,0,s*.7),tex=lambda u:2.0*(u[...,2]<0)+.8*np.sin(np.arctan2(u[...,1],u[...,0])*9)); r.E('gold',(s*10.2,-.2,.3),(2.7,2.2,.75),b=1.2); r.E('plum',(s*10.2,-.2,-.2),(1.3,1.1,.6),b=1); r.pop()
    r.E('glow',(0,-4.6,1.0),(4.0,5.4,4.4),tex=bands(8,.9),b=1.0); r.E('plum',(0,-1.2,4.2),(4.4,3.8,4.0),tex=fur(9,.5)); r.E('cream',(0,1.4,4.6),(5.6,4.2,3.4),tex=fur(10,1.0))
    r.push((0,3.4,9.6),(0,0,0)); r.E('lav',(0,0,0),(6.6,6.0,6.0),tex=fur(9,.35),lit=True,b=.2); r.E('cream',(0,3.6,-2.0),(3.9,3.0,2.7)); n=np.array([0,.93,-.36]); r.eye(n*np.array([6,6.6,6.4]),n,'mouth')
    for s in(-1,1):
        n=np.array([s*.52,.85,-.02]); r.eye(n*np.array([6.6,6.0,6.0]),n,'calmo'); n=np.array([s*.72,.6,-.36]); r.eye(n*6.2,n,'blush'); r.C('plum',(s*2.6,1.4,5.2),(s*6.4,3.8,11.0+sin(k+s)*.5),1.0,.7,8)
        for q in range(4): r.E('lav',(s*(4.2+q*.9),2.4+q*.5,8.2+q*1.05),(2.3-.25*q,.7,1.0),(0,-s*.5,0))
        r.E('glow',(s*6.8,4.1,11.8),1.6,b=1)
    r.pop(); r.pop(); return r
def bolota(ph=0,w=1,t=0):   # ursinho com casca de bolota na cabeça
    r=Rig(); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.07*w,0)); legs(r,0,6.6,3.6,'brown','brown',5.6,2.9,ph,.55*w,(3.1,3.7,2.1)); r.E('brown',(0,0,10.6),(7.4,6.6,7.4),tex=fur(9,.45)); r.E('cream',(0,1.7,10.0),(5.4,5.5,5.9),tex=fur(9,.4)); r.E('brown',(0,-6.8,8),(2.4,2.2,2.2),tex=fur(6,.4))
    arms(r,6.6,14.4,'brown','brown',ph,.6*w,6.6,2.3,2.6,.5,.5); r.E('leaf',(0,1.6,16.2),(6.6,5.6,1.7),tex=folds(9,1.2)); r.C('leaf',(2.2,6.4,15.8),(3.6,7.8,10.6),1.8,.7,5)
    r.push((0,.8,21.6),(0,sin(ph)*.05*w,0)); r.E('brown',(0,0,0),(8.4,7.6,7.2),tex=fur(9,.45),lit=True,b=.6); r.E('cream',(0,5.6,-2.0),(4.4,3.4,3.3),b=.3); r.E('boot',(0,8.7,-.8),(1.5,.9,1.1)); r.eye((0,8.9,-.9),(0,1,0),'nose'); r.eye((0,8.7,-3.0),(0,1,-.2),'smile')
    for s in(-1,1): r.E('brown',(s*7.0,-.6,4.0),(2.9,1.9,2.9)); r.E('pink',(s*7.1,.8,3.9),(1.6,1.1,1.6)); n=np.array([s*.5,.86,.08]); r.eye(n*np.array([8.4,7.6,7.2]),n,'doce'); n=np.array([s*.72,.62,-.3]); r.eye(n*np.array([8.4,7.6,7.2]),n,'blush')
    r.push((0,-1.1,5.0),(.16,0,0)); 
    for i,(q,z) in enumerate(((7.7,0),(7.2,1.8),(5.9,3.5),(3.7,4.9))):
        c=[13,12,10,6][i]
        for k in range(c): a=2*pi*(k+.5*(i%2))/c; r.E('straw' if (k+i)%2 else 'boot',(q*sin(a),q*cos(a)*.95,z),(2.2,2.2,1.8),b=.3,tex=escama(1.6))
    r.E('straw',(0,0,.8),(7.2,6.9,5.4),b=-1); r.C('boot',(0,0,6),(1.6,-.8,10.4),1.4,.9,5); r.E('leaf',(4.2,-.8,10.4),(3.5,1.6,.9),(0,-.35,.2)); r.pop(); r.pop(); r.pop(); return r
def nuvelo(ph=0,w=1,t=0):   # ovelha de nuvem
    r=Rig(); b=abs(sin(ph))*1.2*w+(sin(t)*.4 if not w else 0)
    for sx,sy,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)): a=sin(ph+k)*.55*w; l=max(0,cos(ph+k))*1.6*w; x,y=sx*3.9,sy*4.9; r.C('navy',(x,y,8+b),(x,y+a*5,1.8+l),2.0,1.7,6); r.E('gold',(x,y+a*5+.6,1.3+l),(2.0,2.4,1.4))
    r.push((0,0,b)); r.E('wool',(0,-1,12.4),(8,9.4,7.0),b=-.8); rs=np.random.default_rng(4)
    for i in range(30):
        z=1-(i+.5)/30*1.55; a=i*2.39996; q=math.sqrt(max(0,1-z*z)); r.E('wool',(7.2*q*sin(a),-1+8.6*q*cos(a),12.4+6.2*z),2.9+rs.uniform(-.3,.7),tex=rosca(1.2))
    r.E('wool',(0,-11,13),2.8); r.E('red',(0,6.6,12.6),(4.9,3.4,4.6),(-.5,0,0)); r.E('gold',(0,10.0,8.9),(2.0,1.9,2.0),b=.4); r.E('boot',(0,11.6,8.4),(.6,.5,.9)); r.push((0,9.2,16.4),(sin(ph*2)*.06*w,0,0)); r.E('navy',(0,0,0),(5.6,5.6,6.0),lit=True,b=.4); r.E('navy',(0,4.0,-2.6),(3.8,3.4,3.0),b=.6); r.eye((0,7.3,-1.8),(0,1,.1),'nose')
    for x,z in((-3.4,4.6),(0,5.8),(3.4,4.6),(-1.8,7),(1.9,7)): r.E('wool',(x,-.2+(z<6)*1.4,z),2.8)
    for s in(-1,1):
        n=np.array([s*.6,.78,.12]); r.eye(n*np.array([5.6,5.6,6]),n,'ouro'); r.push((s*6.6,-1.2,1.0),(0,s*.5,0)); r.E('navy',(s*2.2,0,-1.2),(3.2,1.3,1.5)); r.pop(); r.part+=1
        for k in range(15): a=k/14*4.9; q=3.9-k*.17; r.E('gold',(s*(5.8+k*.12),-1.0-q*sin(a)*.9,3.0+q*cos(a)*.85),1.75-k*.075,b=.5*(k%2),same=True)
    r.pop(); r.pop(); return r
def quad(r,b,ph,w,m,foot,claw,sx,sy,z,ru,rd,step=6,ft=(2.4,3.2,1.7)):
    for a,c,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        q=sin(ph+k)*.6*w; l=max(0,cos(ph+k))*2.2*w; x,y=a*sx,c*sy; kn=(x*1.05,y+q*step*.5+(1.0 if c>0 else -1.4),z*.5+l*.7+b*.5); f=(x,y+q*step,1.9+l)
        r.C(m,(x*.85,y,z+b),kn,ru,rd*1.05,6); r.C(m,kn,f,rd*1.05,rd,5); r.E(foot,(f[0],f[1]+1,f[2]-.2),ft)
        if claw: [r.E(claw,(f[0]+i*1.6,f[1]+ft[1]+.6,f[2]-.7),(.75,1.3,.8)) for i in(-1,0,1)]
def felino(ph,w,t,G):
    # G = forma evoluída: juba de lascas, remendos de ouro (como louça colada com ouro) e cauda dupla
    r=Rig(1.16 if G else 1.0); b=abs(sin(ph))*1.4*w+(sin(t)*.35 if not w else 0)
    pt=lambda f=8,o=0:(lambda u:-2.7*(np.abs(np.sin(u[...,1]*5.2+o+np.abs(u[...,0])*2.4))<.26)*(u[...,2]>-.25)*(np.abs(np.sin(u[...,2]*f*.6+o))>.25))
    quad(r,b,ph,w,'porc','cob','gold',5.0 if G else 4.7,6.6,11.4,3.4 if G else 3.1,2.2,6,(3.0,3.6,2.0))
    for a_,c_,k_ in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)): r.E('cob',(a_*4.6,c_*6.6+sin(ph+k_)*.6*w*2.4,6.6+max(0,cos(ph+k_))*1.2*w+b*.5),(2.9,2.9,1.0))
    r.push((0,0,b))
    r.E('porc',(0,-5.0,12.8),(5.7,6.4,5.4),tex=pt()); r.E('porc',(0,3.0,13.6),(6.8,6.8,6.6),tex=pt(6,1)); r.E('porc',(0,7.4,13.4),(5.4,3.6,5.4),b=.3)
    if G:
        for (x0,y0,z0),(x1,y1,z1) in(((-4.8,-3,17),(-5.9,2.5,13.5)),((5,-6,16),(6.2,1,16.6)),((4.6,-7.5,15),(5.6,-4.2,10.6))): r.C('gold',(x0,y0,z0),(x1,y1,z1),.85,.65,9,bright=.6)
    for i,(q,z,L) in enumerate(((7.4,15.8,5.2),(6.2,18.6,4.4)) if G else ((5.6,16.4,2.8),)):
        c=13-2*i if G else 11
        for k in range(c):
            a=2*pi*(k+.5*i)/c; x,y=sin(a),cos(a)*.62; r.C('cob' if k%2==0 else('cyan' if G else 'cob'),(x*q*.6,6.4+y*q*.6,z+cos(a*.5)**2*.6),(x*(q+L*.55),5.4+y*(q+L*.4),z-L*.95-(1.5 if G else .6)),2.1,.6,6)
    r.E('gold',(0,11.4,12.2),(1.6,1.1,1.9))
    for s in((-1,1) if G else (0,)):
        for k in range(10): a=k/9; r.E('cob' if k in(3,6,8,9) else 'porc',(s*(2+a*12)+(0 if G else a*7)+sin(ph+a*2+s)*2.4*a*(.4+.6*w)+sin(t+s)*a,-10.4-a*6.4+a*a*2.4,14.5+a*(8.5+3*(not G))+2.5*sin(a*3)),(2.5-.5*a+(1.3 if k>7 else 0),)*3)
    r.push((0,10.2,22.6),(sin(ph*2)*.05*w,0,0)); r.E('porc',(0,0,0),(7.8,6.6,6.6),lit=True,k=.7); r.E('porc',(0,5.0,-2.4),(4.2,3.6,2.8),b=.5,k=.6); r.E('cob',(0,8.4,-1.4),(1.5,.9,1.0)); r.eye((0,8.7,-3.4),(0,1,-.1),'smile')
    r.C('cob',(0,5.4,4.0),(0,-3.0,6.2),1.8,2.0,5)
    if G: r.E('gold',(0,5.6,3.6),(1.7,1.4,2.0),b=.5); r.C('gold',(0,5.0,5.2),(0,4.6,11.6),1.5,.5,6)
    for s in(-1,1):
        r.C('porc',(s*4.8,-.6,4.0),(s*7.4,-1.6,10.6),3.2,1.1,7); r.C('pink',(s*5.2,1.2,5.0),(s*7.2,.2,9.0),1.6,.7,5); r.C('cob',(s*7.2,-1.6,10.2),(s*8.4,-2.2,14.4),1.2,.6,5)
        for q in range(3): r.C('cob' if q%2==0 else 'porc',(s*6.4,1.6,-1.0-q*1.6),(s*(10.2-q*1.2),.2,-3.2-q*2.2),1.9,.7,5)
        n=np.array([s*.50,.86,.05]); r.eye(n*np.array([7.8,6.6,6.6]),n,'frio'); n=np.array([s*.72,.6,-.3]); r.eye(n*np.array([7.8,6.6,6.6]),n,'blush')
    r.pop(); r.pop(); return r
def cobalto(ph=0,w=1,t=0): return felino(ph,w,t,False)
def lazuli(ph=0,w=1,t=0): return felino(ph,w,t,True)
def ave(ph,w,t,G):
    # G = forma evoluída: a cauda abre numa rosácea de vitral
    r=Rig(1.14 if G else 1.0); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); pen=lambda f=9:(lambda u:.8*np.sin(u[...,2]*f+np.abs(np.sin(np.arctan2(u[...,0],u[...,1])*6))*2.2))
    for s in(-1,1):
        q=sin(ph+(0 if s>0 else pi))*.6*w; l=max(0,cos(ph+(0 if s>0 else pi)))*2.6*w; r.C('rose',(s*3.4,-.6,11+b),(s*3.7,-1.8+q*3,6.4+l),3.0,1.6,5); r.C('gold',(s*3.7,-1.8+q*3,6+l),(s*3.8,q*6,1.6+l),1.4,1.3,5); [r.C('gold',(s*3.8,q*6,1.3+l),(s*3.8+i*2.3,q*6+3.8-abs(i)*.6,1.0+l),1.15,.7,4) for i in(-1,0,1)]; r.C('gold',(s*3.8,q*6,1.2+l),(s*3.8,q*6-2.8,1+l),1.0,.6,3)
    r.push((0,0,b))
    if G:   # a rosácea: dois anéis de pétalas de vidro com caixilho dourado
        r.push((0,-7.4,19.5),(-.18,0,0)); op=1+.03*sin(t)+.05*sin(ph)*w
        for R0,m2,c,rr,mm in((16.2,1.9,12,3.6,('cob','rose')),(10.6,1.5,10,3.2,('cyan','lava')),(5.6,1.2,7,2.6,('rose','cob'))):
            for k in range(c):
                a=2*pi*(k+.5)/c
                if cos(a)<-.72 and R0>6: continue
                x,z=sin(a)*R0*op,cos(a)*R0*op; r.E('gold',(x,0,z),(rr*1.02,.7,rr*1.02)); r.E(mm[k%2],(x,0,z),(rr*.74,1.5,rr*.74),b=.7); r.E('glow',(x-.5,1.0,z+.6),(rr*.2,.5,rr*.2),b=1)
        for k in range(12):
            a=2*pi*k/12
            if cos(a)>-.7: r.C('gold',(sin(a)*6,0,cos(a)*6),(sin(a)*19.5*op,0,cos(a)*19.5*op),1.3,.8,12)
        r.pop()
    r.E('rose',(0,-1.0,15.2),(6.8,7.8,6.8),(.3,0,0),tex=pen()); r.E('gold',(0,3.8,15.6),(5.4,4.6,5.8),tex=lambda u:1.5*(np.sin(u[...,2]*13+3*np.abs(np.sin(u[...,0]*7)))>.2)-.8); r.E('cyan',(0,6.2,20.0),(3.4,2.6,1.6),b=.4)
    if not G:
        for i,(m,x) in enumerate((('cyan',-1.7),('gold',-.85),('rose',0),('gold',.85),('cyan',1.7))):
            v=sin(ph+i)*.6*w+sin(t+i)*.4; r.C(m,(x*1.6,-7.4,15.6),(x*5.4+v*.6,-13.5+abs(x),19.0+v-abs(x)*1.3),1.6,2.2,7); r.E('cob',(x*5.7+v*.6,-14.0+abs(x),20.2+v-abs(x)*1.4),(2.3,1.5,2.5)); r.E('lava',(x*5.7+v*.6,-13.0+abs(x),20.4+v-abs(x)*1.4),(1.2,1.0,1.4),b=.5)
    for s in(-1,1):
        fl=.62+abs(sin(ph))*.45*w+.06*sin(t); r.push((s*5.8,1.0,18.8),(-.15,-s*fl,0))
        for i,m in enumerate(('cob','cyan','cyan','gold','rose')): r.C(m,(s*.4,.8-i*1.3,-.5*i),(s*(2.0+.4*i),-2.6-i*1.7,-9.0+i*1.2),2.4,1.1,7); r.E('gold',(s*(2.1+.4*i),-2.8-i*1.7,-9.4+i*1.2),(1.1,1.2,1.4))
        r.E('rose',(s*.4,-.6,-.4),(2.7,4.4,3.4),tex=pen(7)); r.pop()
    r.C('rose',(0,4.0,19.5),(0,5.8,25.6),4.2,3.8,6,tex=pen(4)); r.push((0,6.8,28.0),(sin(ph*2)*.07*w,0,0)); r.E('rose',(0,0,0),(6.4,6.0,5.9),lit=True,k=.75); r.E('gold',(0,3.6,-1.4),(4.4,3.6,3.2),k=.7); [r.E('cob',(s*3.6,3.4,1.4),(2.9,2.7,3.2),(0,s*.3,0)) for s in(-1,1)]; r.C('gold',(0,5.4,-1.0),(0,10.4,-3.4),2.5,.7,7,bright=.3)
    for i,(m,L) in enumerate((('gold',8.5),('cyan',7.5),('cob',6.5))):
        for s in((-1,1) if i else(0,)): r.C(m,(s*1.4,1.0-i*1.6,4.6),(s*(2.2+i*2.6),-1.6-i*2.2,4.6+L),1.8,.9,7); r.E('lava',(s*(2.3+i*2.7),-1.7-i*2.3,5.2+L),1.5,b=.5)
    for s in(-1,1): n=np.array([s*.62,.76,.12]); r.eye(n*np.array([6.4,6.0,5.9]),n,'bravo')
    r.pop(); r.pop(); return r
def vitral(ph=0,w=1,t=0): return ave(ph,w,t,False)
def rosacea(ph=0,w=1,t=0): return ave(ph,w,t,True)
def fornalho(ph=0,w=1,t=0):   # a evolução do Telhinho: couraça de basalto e telha, forno aceso nas costas
    r=Rig(1.14); b=abs(sin(ph))*1.1*w+(sin(t)*.4 if not w else 0); rk=lambda u:-1.0*(np.sin(u[...,0]*7+np.sin(u[...,2]*6))*np.sin(u[...,1]*8+u[...,2]*5)>.45)
    quad(r,b,ph,w,'basalt','basalt','gold',7.4,7.6,12,4.6,3.6,5.5,(4.0,4.4,2.6)); r.push((0,0,b)); r.E('basalt',(0,-.6,14),(9.4,12.4,8.2),tex=rk); r.E('lava',(0,.6,10.4),(7.6,10.4,5.6),b=.2,k=.6); 
    r.push((0,-1.4,15.4))
    for i,a in enumerate(np.linspace(-1.2,1.2,6)):
        for j,q in enumerate(np.linspace(-1.35,1.35,7 if i%2 else 6)):
            n=np.array([sin(q)*cos(a*.35),sin(a)*cos(q*.45),cos(q)*cos(a)]); n/=np.linalg.norm(n); r.E('teal' if (i+j)%3 else 'cob',n*np.array([10.6,13.0,9.4]),(3.3,3.3,2.0),(-a*.95,q*.95,0),tex=escama(2.0))
    r.pop()
    r.C('clay',(0,-3.0,22),(0,-3.6,31.0),5.0,2.9,8,tex=lambda u:.7*np.sin(u[...,2]*9)); r.E('gold',(0,-3.3,26.4),(4.5,4.5,1.2)); r.E('gold',(0,-3.6,32.0),(3.7,3.7,1.4)); r.E('lava',(0,-3.6,33.4),(2.7,2.7,1.2),b=1.5); r.E('lava',(0,1.0,25.2),(1.9,1.5,2.3),b=1.0)
    for k in range(6): a=k/5; r.E('basalt' if k%2 else 'teal',(sin(ph)*2.4*w*a,-13-a*8.0,11.6-a*3.6),(4.2-2.0*a,2.8,3.8-1.6*a))
    for s in(-1,1): r.C('gold',(s*1.6,-21,8.4),(s*4.8,-23.4,10.4),1.4,.5,4)
    r.push((0,13.0,17.4),(sin(ph*2)*.05*w,0,0)); r.E('basalt',(0,0,0),(7.8,7.2,6.8),tex=rk); r.E('cream',(0,4.6,-2.6),(5.6,5.2,3.6),k=.7); r.E('basalt',(0,8.6,-.6),(2.2,1.8,1.6)); r.C('gold',(0,6.6,1.6),(0,11.2,8.4),2.3,.6,7); r.E('teal',(0,-1.4,3.2),(8.2,7.0,5.6),clip=[((0,1,-.7),.25)],tex=bands(10,.8))
    for s in(-1,1):
        r.C('gold',(s*5.6,-1.0,4.6),(s*10.4,2.0,11.0),2.5,.6,8); r.E('cream',(s*3.0,8.8,-4.6),(1.0,1.0,1.9)); r.E('lava',(s*7.2,1.4,-1.6),(1.2,2.4,1.0),b=.6); n=np.array([s*.56,.80,.10]); r.eye(n*np.array([7.8,7.2,6.8]),n,'fogo')
    r.pop(); r.pop(); return r
# ── AS EVOLUÇÕES DE LUMARI, BOLOTA E NUVELO ──
def luzerna(ph=0,w=1,t=0):   # Lumari evoluída: quatro asas com caixilho de ouro, coroa de chamas e a lanterna cheia
    r=Rig(1.12); k=ph if w else t; r.lift=1; r.push((0,0,15+sin(k)*1.8)); fl=sin(k*2)*.45
    ast=lambda u:2.3*(u[...,2]<0)-1.9*(np.abs(np.hypot(u[...,0],u[...,1])-.78)<.10)+.8*np.sin(np.arctan2(u[...,1],u[...,0])*13)
    for s in(-1,1):
        r.push((s*2.8,-1.8,7.4),(.95,-s*(.36+fl*.8),s*.12)); r.E('gold',(s*10.4,-.4,.6),(11.4,7.4,.6),(0,0,s*.42)); r.E('plum',(s*10.4,-.3,1.0),(10.2,6.3,.9),(0,0,s*.42),tex=ast); r.E('lav',(s*10.4,-.3,.2),(10.2,6.3,.9),(0,0,s*.42),tex=ast); r.E('glow',(s*13.4,1.4,-.8),(3.2,2.7,.8),b=.6); r.E('rose',(s*13.4,1.4,-1.4),(1.5,1.3,.6)); r.E('glow',(s*13.4,1.4,1.9),(3.2,2.7,.8),b=.6); r.E('rose',(s*13.4,1.4,2.5),(1.5,1.3,.6)); r.E('gold',(s*6.6,1.6,1.8),(1.6,1.4,.7))
        r.E('gold',(s*8.4,-9.4,-.9),(7.6,5.6,.7),(0,0,s*.85)); r.E('lav',(s*8.4,-9.3,-.5),(6.6,4.6,.9),(0,0,s*.85),tex=ast); r.E('plum',(s*8.4,-9.3,-1.3),(6.6,4.6,.9),(0,0,s*.85),tex=ast); r.E('glow',(s*10.6,-11.4,.2),(1.9,1.6,.7),b=.6)
        for q in range(6): r.E('gold' if q%2 else 'plum',(s*(12.2+q*.7),-14.6-q*1.8,-1.6-q*.3),(1.5-.12*q,1.6,.8),same=q>0)
        r.pop()
    r.E('glow',(0,-5.2,.4),(5.2,6.6,5.8),tex=bands(9,1.1),b=1.0); r.E('gold',(0,-4.4,5.0),(4.4,4.6,1.3)); r.E('gold',(0,-6.4,-4.8),(2.6,2.8,1.6)); r.E('plum',(0,-1.2,5.6),(5.0,4.2,4.4),tex=fur(9,.5))
    for q in range(11): a=2*pi*q/11; r.E('cream',(sin(a)*5.4,1.0+cos(a)*3.6,5.6+cos(a)*1.0),(2.4,2.2,2.4),tex=fur(8,.8))
    r.push((0,3.6,11.6)); r.E('lav',(0,0,0),(7.0,6.3,6.4),tex=fur(9,.35),lit=True,b=.2); r.E('cream',(0,3.8,-2.1),(4.1,3.1,2.8)); n=np.array([0,.93,-.36]); r.eye(n*np.array([6,6.9,6.8]),n,'mouth'); r.E('gold',(0,5.6,3.4),(1.5,1.0,1.9),b=.5)
    for s in(-1,1):
        n=np.array([s*.52,.85,-.02]); r.eye(n*np.array([7.0,6.3,6.4]),n,'calmo'); n=np.array([s*.72,.6,-.36]); r.eye(n*6.6,n,'blush'); r.C('gold',(s*2.8,1.4,5.4),(s*8.4,3.4,14.0+sin(k+s)*.5),1.1,.7,10)
        for q in range(5): r.E('plum',(s*(4.4+q*1.0),2.2+q*.45,8.6+q*1.25),(2.9-.3*q,.7,1.1),(0,-s*.5,0))
        r.E('glow',(s*8.8,3.6,15.2),2.2,b=1)
    for x,h in((-3.4,8.6),(0,10.6),(3.4,8.6)): r.C('gold',(x,-.6,5.4),(x*1.2,-.8,h-1),1.1,.8,4); r.C('lava',(x*1.2,-.8,h),(x*1.25,-.8,h+3.6+sin(t+x)*.5),1.7,.4,5,bright=1)
    r.pop(); r.pop(); return r
def carvalhao(ph=0,w=1,t=0):   # Bolota evoluído: urso com ombros de tronco, galhada de carvalho e musgo
    r=Rig(1.16); b=abs(sin(ph))*1.3*w+(sin(t)*.4 if not w else 0); cas=lambda f=8:(lambda u:.95*np.sin(np.arctan2(u[...,0],u[...,1])*f+np.sin(u[...,2]*4)*1.3))
    r.push((0,0,b),(0,sin(ph)*.05*w,0)); legs(r,0,7.6,4.8,'brown','brown',6.6,4.2,ph,.5*w,(4.2,4.8,2.5)); r.E('brown',(0,-.4,13.2),(9.8,8.4,9.6),tex=fur(9,.5)); r.E('cream',(0,2.6,12.2),(6.8,6.4,7.4),tex=fur(9,.4)); r.E('brown',(0,-8.6,9),(3,2.6,2.6),tex=fur(6,.4))
    arms(r,9.4,18.6,'brown','brown',ph,.55*w,9.0,3.5,3.9,.5,.55)
    for s in(-1,1):
        r.E('ferrugem',(s*9.0,-.4,20.4),(5.4,5.4,4.4),(0,s*.5,0),tex=cas(7)); r.E('leaf',(s*8.8,-.8,23.6),(4.4,4.4,1.7),(0,s*.45,0),tex=fur(8,1.1)); r.C('ferrugem',(s*11.6,-1,21.4),(s*16.0,-2.0,26.4),1.5,.6,6); r.E('leaf',(s*16.2,-2.0,27.2),(2.5,1.6,1.4),(0,s*.5,0)); r.E('straw',(s*13.4,1.8,18.4),(1.6,1.6,2.0)); r.E('boot',(s*13.4,1.8,20.2),(1.9,1.9,1.0))
    r.E('leaf',(0,2.4,20.2),(8.0,6.8,2.1),tex=folds(11,1.3))
    r.push((0,2.0,26.4),(0,sin(ph)*.04*w,0)); r.E('brown',(0,0,0),(9.2,8.2,7.8),tex=fur(9,.45),lit=True,b=.6); r.E('cream',(0,6.2,-2.3),(4.9,4.0,3.6)); r.eye((0,9.9,-1.0),(0,1,0),'nose'); r.eye((0,9.7,-3.4),(0,1,-.2),'mouth'); r.E('ferrugem',(0,4.6,4.4),(6.8,4.6,2.6),(-.35,0,0),tex=cas(9))
    for s in(-1,1):
        r.E('brown',(s*7.8,-.8,4.0),(3.1,2.0,3.1)); r.E('pink',(s*7.9,.8,3.9),(1.7,1.1,1.7)); n=np.array([s*.48,.87,.06]); r.eye(n*np.array([9.2,8.2,7.8]),n,'fogo')
        r.C('ferrugem',(s*3.6,-1.4,6.2),(s*7.6,-2.4,13.6),2.1,1.5,7,tex=cas(6)); r.C('ferrugem',(s*7.6,-2.4,13.6),(s*6.4,-3.0,20.0),1.5,.7,6); r.C('ferrugem',(s*7.0,-2.4,12.4),(s*13.2,-2.6,17.2),1.5,.7,7)
        for x,z,q in((6.4,20.6,3.0),(13.6,17.8,3.0),(9.8,16.8,2.5),(8.2,14.2,1.9)): r.E('leaf',(s*x,-2.6,z),(q,q*.75,q*.8),tex=fur(7,1.1),b=.2)
        r.E('straw',(s*11.6,-1.2,14.4),(1.3,1.3,1.7)); r.E('boot',(s*11.6,-1.2,15.8),(1.6,1.6,.9))
    r.E('leaf',(0,-1.6,7.4),(5.2,4.6,1.8),tex=fur(8,1.2)); r.pop(); r.pop(); return r
def trovelao(ph=0,w=1,t=0):   # Nuvelo evoluído: carneiro de nuvem de temporal, chifres em dobro e um raio no peito
    r=Rig(1.16); b=abs(sin(ph))*1.2*w+(sin(t)*.4 if not w else 0)
    for sx,sy,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)): a=sin(ph+k)*.55*w; l=max(0,cos(ph+k))*1.6*w; x,y=sx*4.8,sy*5.8; r.C('navy',(x,y,9+b),(x,y+a*5,2.2+l),2.8,2.2,6); r.E('gold',(x,y+a*5+.6,1.6+l),(2.6,3.0,1.8)); r.E('wool',(x,y+a*2.4,6.4+l*.5+b*.5),(3.3,3.3,2.0),b=-.4)
    r.push((0,0,b)); r.E('navy',(0,-1,14.4),(9.2,11,8.0),b=.2); rs=np.random.default_rng(9)
    for i in range(36):
        z=1-(i+.5)/36*1.6; a=i*2.39996; q=math.sqrt(max(0,1-z*z)); r.E('wool' if z>.12 else 'lav',(8.6*q*sin(a),-1+10.2*q*cos(a),14.6+7.4*z),3.3+rs.uniform(-.3,.8),tex=rosca(1.3),b=-.5 if z<.3 else .1)
    for s in(-1,1):
        for (x0,y0,z0),(x1,y1,z1) in(((9.6,3.4,19),(11.8,.6,14.6)),((11.8,.6,14.6),(10.2,-1.4,14.4)),((10.2,-1.4,14.4),(12.0,-4.0,8.6))): r.C('gold',(s*x0,y0,z0),(s*x1,y1,z1),1.3,.9,6,bright=1)
    r.E('wool',(0,-13,15),(3.4,3.2,3.2)); r.C('gold',(0,-15,16),(0,-20,20),1.2,.5,5,bright=.6)
    r.push((0,11.0,19.4),(sin(ph*2)*.05*w,0,0)); r.E('navy',(0,0,0),(6.6,6.6,7.0),lit=True,b=.4); r.E('navy',(0,4.8,-3.0),(4.4,4.0,3.5),b=.6); r.eye((0,8.7,-2.0),(0,1,.1),'nose'); r.C('gold',(-.8,6.4,4.6),(.8,6.6,1.6),1.1,.7,4,bright=1)
    for x,y,z in((-4,1,5.4),(0,1.8,6.8),(4,1,5.4),(-2.2,-1,8.6),(2.2,-1,8.6),(0,-2,10)): r.E('wool',(x,y,z),3.2)
    for s in(-1,1):
        n=np.array([s*.6,.78,.12]); r.eye(n*np.array([6.6,6.6,7]),n,'fogo'); r.push((s*7.6,-1.2,-.6),(0,s*.6,0)); r.E('navy',(s*2.4,0,-1.4),(3.6,1.4,1.7)); r.pop(); r.part+=1
        for k in range(22): a=k/21*5.6; q=5.8-k*.18; r.E('gold',(s*(6.6+k*.22),-1.2-q*sin(a)*.9,3.4+q*cos(a)*.9),2.3-k*.075,b=.6*(k%2),same=True)
    r.pop(); r.pop(); return r
# ── OS BICHINHOS DO MATO (os adversários da estrada) ──
def patas(r,b,ph,w,m,pe,sx,sy,z,rad,ft):   # quatro patinhas curtas
    for x,y,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        a=sin(ph+k)*.55*w; l=max(0,cos(ph+k))*1.6*w; r.C(m,(x*sx,y*sy,z+b),(x*sx,y*sy+a*5,1.9+l),rad+.3,rad,5); r.E(pe,(x*sx,y*sy+a*5+.8,1.5+l),ft)
def carinha(r,R,olho='doce',ex=.48,ez=.02,boca='smile',nz=-.24,nariz='nose'):
    for s in(-1,1): n=np.array([s*ex,math.sqrt(max(.05,1-ex*ex-ez*ez)),ez]); r.eye(n*R,n,olho); n=np.array([s*.72,.62,ez-.34]); r.eye(n*R,n,'blush')
def ourico(ph=0,w=1,t=0):   # Folhiço: ouriço com espinhos de folha de outono
    r=Rig(1.04); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); patas(r,b,ph,w,'cream','clay',4.0,4.4,6.4,2.0,(2.2,2.8,1.4)); r.push((0,0,b)); r.E('cream',(0,.8,8.6),(6.8,8.0,5.8),tex=fur(9,.4)); r.E('brown',(0,-2.0,10.8),(7.6,8.0,7.4),b=-.8)
    for i,a in enumerate(np.linspace(-1.35,.95,6)):
        for j,q in enumerate(np.linspace(-1.5,1.5,8 if i%2 else 7)):
            n=np.array([sin(q)*cos(a*.4),sin(a)*cos(q*.35),cos(q)*cos(a)]); n/=np.linalg.norm(n); c=np.array([0,-2,10.4]); r.C(('lava','straw','coral','gold','brown')[(i*2+j)%5],c+n*np.array([7.0,7.6,7.0]),c+n*np.array([11.6,12.4,11.4])+np.array([0,-1.4,.6+sin(t+i)*.2]),2.3,.5,5,bright=.2)
    r.push((0,8.2,10.6),(sin(ph*2)*.05*w,0,0)); R=np.array([6.4,5.9,5.9]); r.E('cream',(0,0,0),R,lit=True,b=.2,k=.8); r.E('cream',(0,5.0,-1.6),(3.2,3.6,2.5),k=.7); r.E('boot',(0,8.5,-.9),(1.4,1.1,1.1)); carinha(r,R)
    for s in(-1,1): r.E('brown',(s*5.0,-.4,4.4),(2.2,1.4,2.3)); r.E('pink',(s*5.1,.5,4.3),(1.2,.8,1.3))
    r.C('leaf',(0,1.0,5.2),(2.4,2.4,9.2),1.7,.4,5); r.C('leaf',(0,1.0,5.2),(-2.6,2.0,8.2),1.6,.4,5); r.pop(); r.pop(); return r
def lontra(ph=0,w=1,t=0):   # Nenúfa: lontrinha com uma folha de nenúfar na cabeça
    r=Rig(1.04); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0)
    for k in range(9): a=k/8; r.E('blue',(sin(ph+a*2)*2.2*a*w+sin(t+a*2)*.5*a,-4.6-a*9.5,4.6+a*a*4.0),(3.3-1.7*a,2.6,2.7-1.3*a),same=k>0)
    r.push((0,0,b),(0,sin(ph)*.06*w,0)); legs(r,0,6.4,3.4,'blue','cyan',5.4,2.5,ph,.55*w,(2.9,3.9,1.6)); r.E('blue',(0,0,11.6),(6.8,6.0,8.4),tex=fur(9,.35)); r.E('cream',(0,1.9,11.0),(4.8,4.8,6.9),tex=bands(9,1.5)); r.E('navy',(0,-2.2,12.6),(5.4,4.6,7.0),tex=fur(9,.5)); arms(r,6.0,15.4,'blue','cyan',ph,.6*w,7.0,1.9,2.2,.45,.7)
    r.push((0,1.0,22.0),(0,sin(ph)*.05*w,0)); R=np.array([8.0,7.2,6.8]); r.E('blue',(0,0,0),R,lit=True,b=.15); r.E('cream',(0,5.0,-2.2),(4.6,3.4,3.1),k=.7); r.E('navy',(0,8.2,-.7),(1.7,1.0,1.1)); r.eye((0,8.4,-3.2),(0,1,-.2),'smile'); carinha(r,R,'doce',.50,.10)
    for s in(-1,1): r.E('blue',(s*6.9,-.6,3.6),(2.0,1.4,2.0)); [r.C('cream',(s*3.6,6.8,-2.0-q*1.2),(s*8.4,6.4,-1.6-q*2.0),.6,.4,6) for q in(0,1)]
    r.E('leaf',(0,-.6,6.6),(8.6,8.0,1.2),(.06,.10,0),tex=lambda u:.9*np.sin(np.arctan2(u[...,0],u[...,1])*9)); r.E('rose',(2.6,-1.4,8.4),(2.2,2.2,1.5)); r.E('pink',(2.6,-1.4,9.4),(1.4,1.4,1.2)); r.E('gold',(2.6,-1.4,10.4),(.8,.8,.7)); r.pop(); r.pop(); return r
def esquilo(ph=0,w=1,t=0):   # Faísco: esquilo de rabo de brasa
    r=Rig(1.04); b=abs(sin(ph))*1.6*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.05*w,0))
    for k in range(15): a=k/14; an=a*3.5; m=('hairR','hairR','lava','gold')[min(3,int(a*4.2))]; r.E(m,(sin(t+a*2)*.7*a+sin(ph)*1.2*a*w,-6.0-6.6*sin(an*.62)-1.4*a,6.4+a*21),(3.2+3.2*sin(pi*min(1,a*1.15)),3.4+2.4*sin(pi*a),3.0),tex=fur(6,.7),b=.8*(a>.72),same=k%4!=0)
    legs(r,0,6.2,3.2,'hairR','cream',5.2,2.5,ph,.6*w,(2.5,3.8,1.6)); r.E('hairR',(0,0,10.4),(6.0,5.6,7.2),tex=fur(9,.4)); r.E('cream',(0,1.8,10.0),(4.3,4.4,5.9),tex=fur(9,.5)); [r.C('boot' if s else 'cream',(s*2.4,-3.9,16.0),(s*2.8,-5.0,6.4),1.5,1.4,7) for s in(-1,0,1)]; arms(r,5.4,14.0,'hairR','cream',ph,.6*w,6.6,1.8,2.1,.30,.9)
    r.push((0,1.0,20.2),(sin(ph*2)*.04*w,0,0)); R=np.array([7.6,6.9,6.6]); r.E('hairR',(0,0,0),R,lit=True,b=.2); r.E('cream',(0,4.6,-2.2),(5.0,3.2,3.2),k=.7); r.E('boot',(0,7.9,-.9),(1.2,.9,.9)); r.eye((0,7.9,-3.0),(0,1,-.2),'smile'); carinha(r,R,'doce',.50,.08)
    for s in(-1,1): r.C('hairR',(s*4.6,-.6,4.4),(s*6.2,-1.0,9.6),2.6,1.2,6); r.C('lava',(s*6.2,-1.0,9.6),(s*7.0,-1.2,13.2),1.3,.4,5,bright=.8); r.C('pink',(s*4.8,.9,5.0),(s*5.9,.5,8.6),1.3,.6,4)
    r.C('gold',(0,4.2,5.4),(0,1.6,8.8),1.7,.5,5,bright=.4); r.pop(); r.pop(); return r
def toupeira(ph=0,w=1,t=0):   # Toupim: toupeira de mãozonas, com um broto na cabeça
    r=Rig(1.06); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.07*w,0)); legs(r,0,5.2,3.8,'brown','pink',4.2,2.4,ph,.5*w,(2.8,3.8,1.5)); r.E('brown',(0,0,11.4),(8.6,7.8,9.6),tex=fur(10,.4),lit=True); r.E('straw',(0,2.4,8.8),(6.2,6.0,6.2),tex=fur(9,.5)); r.E('ferrugem',(0,-2.6,13.0),(7.8,6.2,8.6),tex=fur(11,.6)); R=np.array([8.6,7.8,9.0])
    for s in(-1,1):
        a=sin(ph+(0 if s>0 else pi))*.5*w; r.push((s*8.0,2.0,10.6),(a+.25,s*-.25,0)); r.E('brown',(0,0,0),(3.0,3.0,3.8)); r.E('pink',(s*1.0,2.4,-3.6),(3.8,2.6,3.8)); [r.C('cream',(s*1.0+i*2.1,3.4,-5.6),(s*1.2+i*2.7,5.2,-8.6),1.1,.5,4) for i in(-1,0,1)]; r.pop()
    r.E('pink',(0,8.6,13.6),(3.6,3.0,2.6),lit=True); [r.E('rose',(2.3*sin(q*1.047),11.0,13.6+1.9*cos(q*1.047)),(1.0,1.0,.9),b=.4) for q in range(6)]; r.push((0,0,13.4)); carinha(r,R*np.array([1,1,.86]),'doce',.46,.30); r.pop(); r.eye((0,8.4,10.0),(0,1,-.2),'smile')
    r.C('leaf',(0,0,20.4),(0,-.4,24.6),1.0,.8,5); r.E('leaf',(3.2,-.4,25.6),(3.5,1.9,1.1),(0,-.5,0),b=.3); r.E('leaf',(-3.0,-.4,25.2),(3.1,1.8,1.0),(0,.5,0)); r.pop(); return r
def coruja(ph=0,w=1,t=0):   # Pufim: filhote de coruja, uma bola de pluma
    r=Rig(1.04); b=abs(sin(ph))*2.2*w+(sin(t)*.4 if not w else 0)
    for s in(-1,1): q=sin(ph+(0 if s>0 else pi))*.6*w; r.C('gold',(s*3.2,0,5+b),(s*3.4,q*4,1.6),1.4,1.2,4); [r.E('gold',(s*3.4+i*1.6,q*4+2.2-abs(i)*.5,1.0),(.9,1.9,.9)) for i in(-1,0,1)]
    r.push((0,0,b),(0,sin(ph)*.06*w,0)); R=np.array([10.2,9.2,9.8]); r.E('wool',(0,0,13.0),R,tex=fur(11,.45),lit=True,b=.1); rs=np.random.default_rng(6)
    for i in range(22):
        z=.95-(i+.5)/22*1.7; a=i*2.39996; q=math.sqrt(max(0,1-z*z)); x,y=q*sin(a),q*cos(a)
        if y>.35 and z>-.35: continue
        r.E('wool',(9.6*x,8.6*y,13+9.2*z),2.6+rs.uniform(-.3,.6),tex=fur(6,.6),b=.1)
    r.E('cream',(0,4.6,9.0),(6.4,5.4,5.2),tex=lambda u:2.0*np.sin(u[...,2]*11+np.abs(np.sin(u[...,0]*8))*2)-.6); r.push((0,0,14.6))
    for s in(-1,1): r.E('cream',(s*3.9,7.6,1.4),(4.2,2.3,4.4),k=.6,b=.2); n=np.array([s*.40,.90,.12]); r.eye(np.array([s*3.8,10.0,1.4]),n,'calmo'); n=np.array([s*.74,.62,-.24]); r.eye(n*R,n,'blush')
    r.C('gold',(0,9.2,.4),(0,11.4,-1.6),1.5,.6,4); r.pop()
    for s in(-1,1):
        f=.35+abs(sin(ph))*.7*w; r.push((s*9.0,-.6,15.6),(0,-s*f,0)); r.E('blue',(s*.8,-.6,-3.4),(2.2,4.4,5.4),tex=bands(12,2.0),b=.7); r.E('wool',(s*1.4,-.4,-1.6),(2.0,3.8,3.6),b=.1); r.pop(); r.C('wool',(s*5.6,.4,20.6),(s*8.4,-.4,26.0),2.2,.6,5); r.C('blue',(s*7.4,-.1,24.0),(s*8.8,-.5,27.0),1.2,.4,3,bright=.8)
    r.pop(); return r
def lebre(ph=0,w=1,t=0):   # Lebrilho: lebrezinha de orelhas que acendem
    r=Rig(1.04); b=abs(sin(ph))*2.6*w+(sin(t)*.35 if not w else 0); patas(r,b,ph,w,'lav','cream',3.6,4.0,6.4,2.1,(2.1,3.2,1.5)); r.push((0,0,b)); r.E('lav',(0,-1.0,9.4),(6.2,8.0,6.4),tex=fur(10,.35),b=.5); r.E('cream',(0,4.4,9.0),(4.6,4.2,4.8),tex=fur(9,.6)); r.E('glow',(0,-9.4,11.0),3.5,tex=fur(6,.6),b=.4); [r.E('gold',(s*5.9,-2.6+q*2.6,11.4-q*1.9),(.9,1.3-.2*q,1.3-.2*q),b=.7) for s in(-1,1) for q in(0,1,-1)]
    for k in range(9): a=2*pi*k/9; r.E('cream',(sin(a)*5.4,3.6+cos(a)*2.2,12.0+cos(a)*.8),(2.3,2.1,2.0),tex=fur(6,.7))
    r.push((0,5.4,17.4),(sin(ph*2)*.06*w,0,0)); R=np.array([7.2,6.6,6.4]); r.E('lav',(0,0,0),R,lit=True,b=.5); r.E('cream',(0,4.8,-2.2),(3.8,3.0,2.7),k=.7); r.E('pink',(0,7.8,-1.0),(1.1,.9,.8)); r.eye((0,7.8,-3.0),(0,1,-.2),'smile'); carinha(r,R,'calmo',.50,.06)
    for s in(-1,1): d=sin(t+s)*.6+sin(ph)*1.2*w; r.C('lav',(s*3.0,-.8,4.8),(s*4.6,-2.4+d,13.6),2.5,2.4,8,bright=.5); r.C('pink',(s*3.2,.9,6.4),(s*4.6,-.4+d,12.6),1.3,1.4,6); r.C('glow',(s*4.6,-2.4+d,13.6),(s*5.4,-3.4+d,18.4),2.5,.7,6,bright=1)
    r.E('gold',(0,5.2,3.9),(1.5,.9,1.5),b=.8); r.pop(); r.pop(); return r
# ── OS BICHOS DE NOGUEIRAL, a mata ──
def noz(a=1.1): return lambda u:a*np.sin(9*u[...,0]+2.6*np.sin(6*u[...,2]+3*u[...,1]))*np.cos(5*u[...,2]-2*np.sin(6*u[...,1]))-2.6*(np.abs(u[...,0])<.075)   # casca de noz: rugas e a emenda no meio
def folhinha(r,a,b,m='leaf',L=1.7,k=.3): r.C(m,a,b,L,.4,5,bright=k)
def veado(ph,w,t,G):   # Galhim: veadinho de galhos que ainda brotam; Galhardo: a copa inteira na cabeça e um manto de musgo
    r=Rig(1.2 if G else 1.04); b=abs(sin(ph))*2.0*w+(sin(t)*.35 if not w else 0); P='hairR' if G else 'brown'
    patas(r,b,ph,w,P,'boot',3.5,4.8,8.8,1.75,(1.9,2.4,1.5)); r.push((0,0,b)); r.E(P,(0,-1.0,12.4),(6.1,8.6,5.8),tex=fur(10,.3),b=.4 if G else -.1); r.E('cream',(0,.2,9.8),(4.6,7.2,3.9),tex=fur(9,.4))
    if not G:
        for x,y,z in((-4.6,-3.6,15.0),(4.6,-3.6,15.0),(-3.0,-6.6,15.6),(3.0,-6.6,15.6),(-5.3,-.4,14.0),(5.3,-.4,14.0),(0,-4.6,17.6),(-1.9,-1.6,17.6),(2.0,-1.8,17.5)): r.E('cream',(x,y,z),(1.5,1.5,1.2),b=1.2,lit=True)
    else:
        r.E('green',(0,-1.4,14.8),(6.9,8.2,4.7),tex=fur(8,1.0)); [r.C('green' if k%2 else 'leaf',(s*6.0,-6.6+k*3.3,13.8),(s*6.9,-6.9+k*3.3,8.4+(k%2)*1.4),1.9,.6,5,tex=fur(5,.6)) for s in(-1,1) for k in range(5)]
        for x,y,z,m in((-3.6,-4.6,18.2,'rose'),(3.4,-2.0,18.6,'gold'),(.2,-6.8,18.0,'porc')): r.E(m,(x,y,z),(1.5,1.5,1.2),b=.4); r.E('gold' if m!='gold' else 'lava',(x,y,z+1.0),.7)
    r.E('cream',(0,-9.4,14.4),(2.2,2.4,2.9),tex=fur(5,.6)); folhinha(r,(0,-9.6,16.4),(0,-12.4,19.2+sin(t)*.4))
    r.C(P,(0,4.6,14.4),(0,6.8,20.0),3.7,3.1,6); r.C('cream',(0,7.0,12.6),(0,9.0,17.6),2.8,2.3,5,tex=fur(6,.6))
    if G: [r.C('cream',(x,8.0,16.4),(x*1.5,10.4,11.2+abs(x)*.5),1.9,.6,5,tex=fur(4,.6)) for x in(-2.4,0,2.4)]
    r.push((0,7.8,22.8),(sin(ph*2)*.05*w,0,0)); R=np.array([6.7,6.2,6.0]); r.E(P,(0,0,0),R,lit=True,b=.45); r.E('cream',(0,5.2,-2.5),(3.6,3.8,2.8),k=.7); r.E('boot',(0,8.8,-1.5),(1.4,1.0,1.1)); r.E('cream',(0,4.6,3.0),(1.5,1.6,2.2),b=.3); r.eye((0,8.6,-3.6),(0,1,-.2),'smile'); carinha(r,R,'ouro' if G else 'doce',.56,.06)
    for s in(-1,1):
        r.push((s*5.6,-1.0,2.6),(0,s*.95,0)); r.E(P,(0,0,2.9),(2.2,1.3,4.6),b=.3); r.E('pink',(0,.9,2.9),(1.2,.8,3.2)); r.pop(); folhinha(r,(s*9.2,-1.2,5.4),(s*12.0,-1.6,6.6),L=1.5)
        if not G:
            r.C('boot',(s*2.4,-.4,5.2),(s*3.6,-1.2,10.8),1.25,1.0,6,bright=1.2); r.C('boot',(s*3.2,-.9,8.6),(s*5.6,-.4,10.8),.95,.8,4,bright=1.2); folhinha(r,(s*3.6,-1.2,10.8),(s*2.4,-1.2,14.4),L=1.9); folhinha(r,(s*3.8,-1.2,11.0),(s*6.0,-1.6,13.6),'green',1.6,.6); r.E('pink',(s*5.9,-.3,11.2),1.3,b=.3)
        else:
            Q=[(2.4,-.6,5.0),(4.6,-2.0,9.4),(7.2,-2.8,13.0),(8.0,-2.6,17.2)]
            for q in range(3): r.C('boot',tuple(np.array(Q[q])*[s,1,1]),tuple(np.array(Q[q+1])*[s,1,1]),1.7-.25*q,1.5-.25*q,6,bright=1.0)
            r.C('boot',(s*4.4,-1.8,9.0),(s*7.6,.8,10.4),1.2,.8,5,bright=1.0); r.C('boot',(s*7.0,-2.8,12.6),(s*11.2,-2.4,13.8),1.2,.8,5,bright=1.0); r.C('boot',(s*5.6,-2.4,11.0),(s*3.6,-2.6,15.8),1.1,.8,5,bright=1.0)
            for x,y,z,q,m in((8.2,-2.8,18.0,3.0,'leaf'),(11.4,-2.6,14.6,2.5,'leaf'),(3.6,-3.0,16.8,2.6,'green'),(6.2,-4.2,15.2,2.6,'green'),(8.0,1.0,11.2,1.8,'leaf')): r.E(m,(s*x,y,z+sin(t+x)*.2),(q,q*.9,q*.85),tex=fur(4,1.0),b=.3)
            r.E('gold',(s*10.2,-.8,11.6),(1.4,1.4,1.7),b=.2); r.E('boot',(s*10.2,-.8,12.9),(1.4,1.4,.8),b=.8)
    r.pop(); r.pop(); return r
def galhim(ph=0,w=1,t=0): return veado(ph,w,t,False)
def galhardo(ph=0,w=1,t=0): return veado(ph,w,t,True)
def caranoz(ph=0,w=1,t=0):   # caracol que mora numa noz, com um broto que nasceu na rachadura
    r=Rig(1.06); o=lambda a:sin(ph+a*5.0)*w
    for k in range(13): a=k/12; r.E('straw',(sin(ph*.5+a*3)*.5*w,-12.5+a*20,2.0+max(0,o(a))*1.1),(2.2+3.2*sin(pi*min(1,.12+a*.8)),2.6,2.0+.6*sin(pi*a)),tex=bands(5,.6),same=k>0)
    b=(sin(ph)*.5*w if w else sin(t)*.35); r.push((0,-3.4,13.4+b),(.16+sin(ph)*.04*w,0,sin(ph)*.05*w)); r.E('brown',(0,0,0),(8.9,9.6,9.2),tex=noz(1.25),b=.35); r.E('must',(0,0,0),(1.0,9.9,9.6),b=-.5,tex=lambda u:-1.2*((u[...,1]*9)%2>1)); r.E('boot',(0,9.0,-3.6),(5.8,2.0,4.0))
    r.C('green',(0,-1.0,8.6),(.4,-1.4,13.4),1.1,.8,5); r.E('leaf',(3.6,-1.4,14.4),(3.8,2.1,1.2),(0,-.5,0),b=.3,tex=lambda u:-1.2*(np.abs(u[...,1])<.14)); r.E('leaf',(-3.0,-1.4,13.8),(3.3,1.9,1.1),(0,.5,0),tex=lambda u:-1.2*(np.abs(u[...,1])<.14)); r.E('green',(-5.4,2.6,6.6),(2.8,2.8,1.9),tex=fur(5,1.0),b=.5); r.E('green',(5.2,-3.6,6.8),(2.4,2.6,1.8),tex=fur(5,1.0),b=.5); r.pop()
    r.C('straw',(0,5.6,4.0),(0,8.6,11.0+b),3.7,3.4,6,bright=.1); r.push((0,9.4,14.6+b),(sin(ph*2)*.05*w,0,sin(ph)*.05*w)); R=np.array([6.3,5.8,5.6]); r.E('straw',(0,0,0),R,lit=True,b=.45,k=.7); r.E('cream',(0,3.8,-2.0),(3.8,2.6,2.5),b=.2,k=.6); r.eye((0,6.4,-1.8),(0,1,-.1),'smile'); carinha(r,R,'doce',.52,.10)
    for s in(-1,1): d=sin(t+s)*.6+sin(ph+s)*.8*w; r.C('straw',(s*2.6,.2,4.4),(s*4.8+d*.4,1.2,10.4),1.25,.9,6,bright=.4); r.E('leaf',(s*4.9+d*.4,1.3,11.4),1.8,b=.5)
    r.pop(); return r
def quebranoz(ph=0,w=1,t=0):   # caititu de colar branco: o elmo e a couraça são cascas de noz
    r=Rig(1.16); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); patas(r,b,ph,w,'basalt','boot',4.8,5.4,7.0,2.5,(2.6,3.0,1.8)); r.push((0,0,b)); r.E('basalt',(0,-1.4,11.8),(8.2,10.0,7.6),tex=fur(12,.8),b=.5); r.E('cinza',(0,-.4,8.0),(6.6,8.4,4.6),tex=fur(9,.5),b=.4)
    r.E('brown',(0,-3.6,14.2),(8.6,8.4,6.6),clip=[((0,0,-1),.12)],tex=noz(1.3),b=.3); r.E('must',(0,-3.6,13.4),(8.8,8.6,1.1),b=-.2,tex=lambda u:-1.5*(np.sin(np.arctan2(u[...,0],u[...,1])*12)>.4))
    for k in range(5): r.C('boot',(0,-9.6+k*3.0,20.0-abs(k-2)*.7),(0,-12.0+k*3.0,24.0-abs(k-2)*1.0),1.8,.4,5,bright=.5)
    r.C('leaf',(2.8,-6.6,19.4),(6.0,-8.2,23.8+sin(t)*.3),1.8,.4,5,bright=.3); r.E('green',(-4.6,-1.6,19.0),(2.8,3.0,1.6),tex=fur(5,1.0),b=.4)
    for k in range(6): a=-1.25+k*.5; r.C('wool',(sin(a)*7.2,5.6,12.0+cos(a)*6.4),(sin(a)*8.6,7.0,11.0+cos(a)*7.6),2.4,1.5,4,tex=fur(4,.7))
    r.C('basalt',(0,-10.6,13),(1.8+sin(ph)*w,-13.6,15.6),1.1,.7,4)
    r.push((0,9.6,14.2),(sin(ph*2)*.05*w,0,0)); R=np.array([7.4,6.8,6.8]); r.E('basalt',(0,0,0),R,lit=True,b=.9,tex=fur(9,.4),k=.8); r.C('basalt',(0,4.4,-2.0),(0,8.4,-2.8),4.0,3.2,5,bright=.9); r.E('pink',(0,10.6,-2.8),(3.5,1.3,2.9),lit=True); [r.E('m' if 0 else 'boot',(s*1.3,11.8,-2.6),(.7,.5,1.0)) for s in(-1,1)]
    for s in(-1,1): r.C('porc',(s*3.4,7.6,-4.2),(s*5.6,9.6,-.4),1.3,.5,6,bright=.4); r.push((s*6.2,-1.6,4.4),(0,s*.6,0)); r.E('basalt',(0,0,1.8),(2.3,1.3,3.4),b=.6); r.E('pink',(0,.9,1.8),(1.2,.7,2.2)); r.pop(); n=np.array([s*.62,.74,.10]); r.eye(n*R,n,'bravo'); n=np.array([s*.80,.52,-.28]); r.eye(n*R,n,'blush')
    r.E('brown',(0,-.6,2.2),(7.7,7.2,6.6),clip=[((0,.25,-1),-.16)],tex=noz(1.3),b=.5); r.C('gold',(0,5.2,5.4),(0,-1.6,9.4),1.3,1.1,6); r.C('leaf',(0,-1.8,9.0),(-1.6,-2.8,14.0),1.7,.4,5,bright=.4); r.pop(); r.pop(); return r
def sapumelo(ph=0,w=1,t=0):   # sapinho com um cogumelo de luz na cabeça
    r=Rig(1.06); h=max(0,sin(ph))*3.4*w+(sin(t)*.35 if not w else 0); e=cos(ph)*w; r.push((0,0,h))
    for s in(-1,1): r.E('leaf',(s*6.0,-3.0-max(0,sin(ph))*1.6*w,5.0),(3.4,5.0,3.7),(.2,0,s*-.25),b=.1); r.E('green',(s*7.0,.4-max(0,sin(ph))*4.0*w,1.7),(2.4,4.4,1.4),(0,0,s*-.35),b=.8); r.C('leaf',(s*4.8,3.6,6.8),(s*5.6,5.8+e*1.2,2.0),2.0,1.6,5); [r.E('green',(s*5.6+i*1.5,7.2+e*1.2-abs(i)*.4,1.2),(1.0,1.8,1.0),b=.9) for i in(-1,0,1)]
    r.E('leaf',(0,-.6,8.0),(7.6,7.2,6.4),tex=fur(5,.25)); r.E('cream',(0,2.2,7.2),(5.6,5.4,5.2),b=.1,tex=bands(8,.7)); [r.E('green',(x,y,z),(1.5,1.5,1.0),b=.3) for x,y,z in((-4.6,-5.0,11.4),(4.8,-4.4,11.4),(0,-6.8,10.6))]
    r.push((0,2.4,14.6),(sin(ph*2)*.05*w,0,0)); R=np.array([8.8,7.0,5.9]); r.E('leaf',(0,0,0),R,lit=True,b=.2); r.E('cream',(0,2.0,-3.0),(7.4,5.5,3.2),k=.6,b=.5); r.eye((0,7.4,-2.6),(0,1,-.2),'smile'); carinha(r,R*np.array([1,1.02,1]),'calmo',.50,.22)
    d=sin(t)*.05+sin(ph)*.07*w; r.push((0,-1.4,4.4),(0,d,0)); r.C('porc',(0,0,-.6),(0,0,4.6),3.4,3.0,5,bright=.2); r.E('glow',(0,0,4.8),(8.6,8.2,1.9),b=.9,tex=lambda u:1.1*np.sin(np.arctan2(u[...,0],u[...,1])*18),lit=True); r.E('plum',(0,0,5.4),(10.4,9.8,7.6),clip=[((0,0,-1),.02)],b=-.35)
    for x,y,q in((0,7.0,2.3),(-6.0,4.0,2.0),(6.2,3.4,2.2),(-2.8,-1.6,2.5),(3.6,-2.8,2.2),(-7.4,-3.6,1.9),(7.4,-4.4,1.9),(0,-7.6,2.2)): z=5.4+7.6*math.sqrt(max(0,1-(x/10.4)**2-(y/9.8)**2)); n=np.array([x/10.4**2,y/9.8**2,(z-5.4)/7.6**2]); n/=np.linalg.norm(n); r.E('glow',(x,y,z),(q,q,q*.6),(-math.asin(n[1]),math.atan2(n[0],n[2]),0),b=1.4,lit=True)
    r.pop(); r.pop(); r.pop(); return r
def bicatoco(ph=0,w=1,t=0):   # pica-pau de topete vermelho, que bate na madeira para conversar
    r=Rig(1.05); b=abs(sin(ph))*2.6*w+(sin(t)*.4 if not w else 0)
    for s in(-1,1): q=sin(ph+(0 if s>0 else pi))*.55*w; r.C('gold',(s*3.0,0,6+b),(s*3.2,q*4,1.6),1.35,1.1,4); [r.E('gold',(s*3.2+i*1.6,q*4+2.2-abs(i)*.5,1.0),(.9,2.0,.9)) for i in(-1,0,1)]
    r.push((0,0,b),(-.06,sin(ph)*.06*w,0)); [r.C('navy' if i else 'wool',(i*1.8,-6.0,8.0),(i*3.2,-14.6,4.4+abs(i)*.6+sin(t)*.3),2.4,1.2,6,bright=.3) for i in(-1,1,0)]
    r.E('navy',(0,-.8,11.8),(7.0,7.2,8.4),tex=fur(9,.3),b=.1); r.E('wool',(0,2.6,10.8),(5.4,5.2,6.9),tex=lambda u:-2.6*(np.sin(u[...,2]*13+np.abs(u[...,0])*3)>.45))
    for s in(-1,1):
        f=.22+abs(sin(ph))*.8*w; r.push((s*6.6,-1.0,15.8),(.12,-s*f,0)); r.E('navy',(s*.9,-1.0,-4.4),(2.0,5.0,6.6),b=.6); [r.E('wool',(s*2.2,-1.2+q*.3,-2.6-q*2.5),(1.1,3.7-q*.5,.75),b=.4) for q in range(3)]; r.E('blue',(s*1.7,-.4,-.4),(1.7,3.4,2.4),b=.4); r.pop()
    r.push((0,1.0,22.2),(sin(ph*2)*.10*w,0,0)); R=np.array([7.0,6.6,6.4]); r.E('navy',(0,0,0),R,lit=True,b=.2)
    for s in(-1,1): r.E('wool',(s*3.9,3.9,-1.4),(3.7,3.6,4.2),k=.5,b=.5,lit=True); n=np.array([s*.56,.80,.10]); r.eye(np.array([s*4.2,6.5,-.2]),n,'doce'); r.C('red',(s*5.4,3.6,-4.4),(s*6.4,.6,-4.8),1.4,.9,4,bright=.3)
    r.C('must',(0,5.4,-1.2),(0,14.6,-3.0),2.3,.6,9,bright=.2); r.E('basalt',(0,8.2,-3.4),(1.4,3.2,.8),b=.6)
    for k in range(6): a=k/5; r.C('red',(0,4.2-a*8.4,4.6+1.4*sin(pi*a)),(0,1.8-a*13.4,12.2+2.4*sin(pi*a)-a*4.4+sin(t+k)*.3),2.8,.6,6,bright=.5 if k%2 else -.4)
    r.pop(); r.pop(); return r
# ── OS BICHOS DAS RAÍZES, a masmorra de Nogueiral ──
def salamandra(ph,w,t,G):   # Tiritico: salamandrinha que treme de frio. Tiritão, o chefe: bebeu o calor do forno, que brilha na barriga dele, e continua com frio
    r=Rig(1.55 if G else 1.06); tr=sin(t*9)*.22+(sin(ph*3)*.15 if w else 0); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); P,Q=('blue','cyan') if G else ('cyan','porc')
    for k in range(12): a=k/11; r.E(P,(sin(ph+a*3)*3.0*a*w+sin(t+a*2)*.9*a+tr*a,-6.0-a*12.0,4.6+a*a*5.5),(4.0-2.6*a,2.6,4.2-1.6*a),same=k>0,tex=bands(5,.4))
    for k in range(6): a=k/5; r.C(Q,(sin(ph+a*3)*3.0*a*w,-7.0-a*9.5,8.0+a*a*5),(sin(ph+a*3)*3.0*a*w,-8.4-a*9.5,11.4+a*a*5-abs(a-.5)),1.3,.3,4,bright=.5)
    for x,y,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        a=sin(ph+k)*.6*w; l=max(0,cos(ph+k))*1.4*w; r.C(P,(x*4.6,y*4.4,5.6+b),(x*7.0,y*4.8+a*5,1.8+l),2.3,1.7,5); [r.E(Q,(x*7.0+i*1.3,y*4.8+a*5+1.8-abs(i)*.4,1.1+l),(.9,1.5,.8)) for i in(-1,0,1)]
    r.push((tr,0,b)); r.E(P,(0,-1.0,7.6),(6.6,9.0,5.2),tex=fur(5,.25)); r.E(Q,(0,.4,5.9),(5.4,8.2,4.0),b=.2)
    if G: r.E('lava',(0,.6,6.3),(7.0,7.8,4.1),lit=True,b=.7+.5*sin(t)); r.E('gold',(0,3.4,5.6),(5.6,6.6,3.6),lit=True,b=1.0+.5*sin(t)); [r.C('porc',(s*x,y,11.4-abs(x)*.4),(s*x*1.5,y-1.0,16.0-abs(y)*.3),1.5,.3,5,bright=.7) for s in(-1,1) for x,y in((2.6,-1.0),(2.4,-4.6),(2.0,2.4))]
    else: r.E('red',(0,5.6,9.2),(4.8,2.2,3.6),(-.3,0,0),tex=bands(6,1.4)); r.C('red',(2.6,7.0,7.6),(4.2,8.2,3.8+tr),1.5,.8,5)
    r.push((tr*.6,9.0,12.4),(sin(ph*2)*.05*w,0,tr*.10)); R=np.array([8.6,7.2,6.4]); r.E(P,(0,0,0),R,lit=True,b=.3); r.E(Q,(0,2.4,-2.6),(7.2,5.4,3.6),k=.6,b=.2); r.eye((0,7.6,-2.4),(0,1,-.2),'mouth' if G else 'smile'); [r.E('boot',(s*1.3,7.3,-.4),(.5,.4,.4)) for s in(-1,1)]
    for s in(-1,1):
        n=np.array([s*.60,.78,.20]); r.eye(n*R,n,'calmo' if G else 'doce'); n=np.array([s*.80,.52,-.16]); r.eye(n*R,n,'blush')
        for k,(z,q) in enumerate(((4.2,9.4),(1.0,10.6),(-2.2,8.6))):   # as brânquias, três plumas de cada lado
            d=sin(t*1.3+k)*.7; A,B=(s*6.6,-1.6,z*.7),(s*(q+3.0),-4.4,z*1.5+2.0+d); r.C('rose' if not G else 'lav',A,B,1.5,.7,7,bright=.2); [r.C('pink' if not G else 'porc',tuple(np.array(A)*(1-j)+np.array(B)*j),tuple(np.array(A)*(1-j)+np.array(B)*j+np.array([s*.4,-.6,h_])),.85,.35,3,bright=.4) for j in(.45,.72,.98) for h_ in(2.4,-2.2)]
    if G: r.C('porc',(-2.6,1.0,5.6),(-3.6,.4,10.4),1.4,.3,5,bright=.8); r.C('porc',(0,1.6,6.0),(0,1.0,12.0),1.7,.3,5,bright=.8); r.C('porc',(2.6,1.0,5.6),(3.6,.4,10.4),1.4,.3,5,bright=.8)
    r.pop(); r.pop(); return r
def tiritico(ph=0,w=1,t=0): return salamandra(ph,w,t,False)
def tiritao(ph=0,w=1,t=0): return salamandra(ph,w,t,True)
def besolume(ph=0,w=1,t=0):   # besourinho com um lampião atrás
    r=Rig(1.06); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0)
    for x in(-1,1):
        for j,y in enumerate((4.6,.4,-3.8)): a=sin(ph+(0 if (x>0)==(j%2==0) else pi))*.6*w; r.C('boot',(x*4.6,y,6.4+b),(x*8.0,y+a*4,5.0+b),1.2,1.0,4,bright=.6); r.C('boot',(x*8.0,y+a*4,5.0+b),(x*8.8,y+a*5+.6,1.0),1.0,.8,4,bright=.6)
    r.push((0,0,b)); r.E('glow',(0,-9.4,8.0),(5.0,5.4,4.8),lit=True,b=1.0+.6*sin(t),tex=bands(7,.8)); r.E('boot',(0,-.6,8.0),(6.4,8.2,4.6),b=.4)
    for s in(-1,1): r.E('teal',(s*2.4,-2.4,10.2),(5.6,8.0,5.8),(0,s*.14,s*.05),b=.3,tex=lambda u:-2.2*(np.hypot(u[...,0]*1.0,(u[...,1]-.2)*1.2)<.32)+.3); 
    r.C('gold',(0,5.0,13.8),(0,-9.6,12.2),.7,.6,8,bright=.4); r.push((0,8.2,10.2),(sin(ph*2)*.05*w,0,0)); R=np.array([6.8,6.0,5.8]); r.E('teal',(0,0,0),R,lit=True,b=.7); r.E('cream',(0,3.0,-1.6),(5.0,3.8,3.6),k=.6,b=.2); r.eye((0,6.6,-2.4),(0,1,-.1),'smile'); carinha(r,R,'doce',.54,.08)
    for s in(-1,1): d=sin(t+s)*.6+sin(ph+s)*.8*w; r.C('boot',(s*2.4,.6,5.0),(s*4.6,2.4,9.8+d),.9,.7,6,bright=.8); r.E('glow',(s*4.8,2.6,10.8+d),1.7,b=1.0,lit=True)
    r.C('gold',(0,4.2,3.8),(0,6.8,7.4),1.3,.5,5,bright=.4); r.pop(); r.pop(); return r
def morcefolha(ph=0,w=1,t=0):   # morcego de asas de folha, que dorme pendurado e voa de cabeça para baixo por engano
    r=Rig(1.12); q=t*1.0+ph; h=6.0+sin(q)*1.0; f=sin(q*2+.6)*.5; r.push((0,0,h),(0,sin(ph)*.06*w,0))
    for s in(-1,1):
        r.push((s*4.6,-1.6,12.0),(0,-s*(.10+f),0)); B=(s*15.0,-2.4,5.6); r.C('brown',(0,0,0),B,1.2,.7,8,bright=.6)
        for k,(x,z,l) in enumerate(((3.6,1.0,5.0),(7.2,2.6,6.6),(10.8,4.0,6.0),(14.0,5.0,4.2))): r.E('leaf' if k%2 else 'green',(s*x,-2.0,z-l*.55),(2.7,.9,l*.86),(0,s*.10,0),b=.5,tex=lambda u:-1.5*(np.abs(u[...,0])<.13)-.5*(np.sin(u[...,2]*9+np.abs(u[...,0])*6)>.6))
        r.pop()
    for s in(-1,1): r.C('boot',(s*2.2,.4,3.6),(s*2.4,1.6,.4),1.1,.9,4,bright=.5)
    r.E('plum',(0,0,9.4),(6.4,5.8,7.0),tex=fur(10,.5)); r.E('lav',(0,2.2,8.8),(4.6,4.2,5.4),tex=fur(9,.6),b=.2); [r.E('wool',(x,3.6-abs(x)*.3,14.2),(2.4,2.2,2.2),tex=fur(6,.6)) for x in(-4,-2,0,2,4)]
    r.push((0,1.4,18.4),(sin(ph*2)*.05*w,0,0)); R=np.array([7.4,6.7,6.4]); r.E('plum',(0,0,0),R,lit=True,b=.5); r.E('lav',(0,4.4,-1.8),(4.4,3.0,3.0),k=.7,b=.3); r.E('boot',(0,7.4,-1.0),(1.3,.9,.9)); r.eye((0,7.6,-3.0),(0,1,-.2),'smile'); [r.C('cream',(s*1.3,7.2,-3.4),(s*1.4,7.4,-5.0),.6,.25,3,bright=.6) for s in(-1,1)]; carinha(r,R,'ouro',.52,.06)
    for s in(-1,1): r.push((s*4.8,-.6,4.2),(0,s*.42,0)); r.E('green',(0,0,4.6),(3.3,1.2,6.4),b=.5,tex=lambda u:-1.5*(np.abs(u[...,0])<.12)); r.E('pink',(0,.8,3.6),(1.7,.8,4.2)); r.pop()
    r.C('leaf',(0,1.0,5.8),(1.8,.4,9.8),1.5,.4,5,bright=.4); r.pop(); r.pop(); return r
# ── O MENINO (as mesmas tintas da Lia, para a personalização trocar pele, cabelo e roupa) ──
def nico(ph=0,w=1,t=0):
    r=Rig(); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0); amp=.62*w; r.push((0,0,b))
    legs(r,0,10.6,2.7,'navy','coral',9.4,2.35,ph,amp,(2.7,3.9,2.2)); r.E('navy',(0,0,11),(5.0,3.9,3.0)); r.E('porc',(0,0,16.2),(5.4,4.3,5.6),tex=folds())
    r.E('teal',(0,-.1,16.4),(6.3,5.1,6.2),clip=[((0,0,-1),.84)],tex=lambda u:folds(9,.4)(u)-2.4*((np.abs(u[...,0])<.09)&(u[...,1]>0))); r.E('gold',(0,0,11.8),(5.6,4.5,1.3)); r.E('coral',(0,4.2,11.8),(1.5,1.2,1.5)); arms(r,5.8,19.0,'teal','skinD',ph,amp*.9,9,1.85,2.0,.38,.3,'gold')
    r.E('gold',(0,.3,20.8),(5.4,5.2,1.7),b=.3); r.C('gold',(2.0,4.6,20.2),(3.4,5.6+sin(ph)*.6*w,15.6),1.5,1.0,6)
    r.push((0,0,29.2),(.08,0,sin(ph)*.05*w)); face(r,'skinD',0,7.8,'olho',.36,-.20,mouth=None); r.E('hairS',(0,-.8,1.0),(8.5,8.2,7.9),clip=[((0,1,-.55),.34)],tex=strands(9,.6))
    for x,y,z,X,Y,Z in((-5.2,5.0,4.6,-7.6,6.6,2.2),(-2.0,5.8,6.0,-2.6,8.6,3.4),(1.8,5.8,6.0,3.0,8.4,3.6),(5.0,4.8,4.8,7.6,6.4,2.6),(-4.2,0,7.4,-8.2,1.0,11.6),(0,.6,8.4,-1.4,1.8,13.6),(3.8,0,7.6,6.8,.8,12.4),(-6.4,-3.6,4.4,-10.6,-5.0,6.4),(6.4,-3.6,4.4,10.4,-5.0,7.2),(0,-5.6,5.6,.8,-9.6,9.0),(-3,-6.6,1,-4.6,-9.8,-.6),(3,-6.6,1,4.8,-9.8,.2)): r.C('hairS',(x,y,z),(X,Y,Z),2.7,.7,6)
    for s in(-1,1): r.C('hairS',(s*7.4,1.4,1),(s*7.6,2.4,-3.2),1.7,.8,5)
    r.pop(); r.pop(); return r
# ── TRISCO (mico) · CAPIM (capivara) · TAMICO (tamanduá), e as evoluções ──
def mico(ph,w,t,G):   # juba dourada que estala; evoluído, a juba vira coroa de raios
    r=Rig(1.2 if G else 1.04); b=abs(sin(ph))*1.7*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.06*w,0))
    for k in range(13): a=k/12; r.E(('navy','navy','gold')[2 if k in(9,10,11,12) or G and k%4==3 else 0],(sin(ph+a*2)*1.4*a*w+sin(t+a*3)*.6*a+2.5*a,-4.6-7.4*sin(a*2.5),5.4+a*(22 if G else 17)-3*sin(a*3)),(1.9+.7*(k>9),)*3,tex=fur(5,.5),same=k%5!=0,b=.4*(k>9))
    legs(r,0,6.6,3.2,'navy','cream',5.6,2.2,ph,.65*w,(2.4,3.8,1.5)); r.E('navy',(0,0,10.6),(5.6,5.0,6.8),tex=fur(9,.4),b=.3); r.E('cream',(0,1.7,10.0),(3.9,3.9,5.3),tex=fur(9,.4)); arms(r,5.0,14.4,'navy','cream',ph,.75*w,8.2,1.7,2.1,.5,.5,'gold')
    r.push((0,1.0,20.8),(sin(ph*2)*.05*w,0,0)); n0=13 if G else 11
    for q in range(2):
        for k in range(n0):
            a=2*pi*(k+.5*q)/n0; R0,R1=(6.4,(12.8 if G else 10.4)-q*1.4); up=1+.32*max(0,cos(a))*(1.6 if G else 1); r.C(('gold','straw')[(k+q)%2] if not(G and k%3==0 and q==0) else 'wool',(sin(a)*R0,-1.4-q*2.2,cos(a)*R0),(sin(a)*R1,-2.8-q*2.6,cos(a)*R1*up+sin(t+k)*.3),2.5,.5,5,tex=fur(4,.4),bright=.2)
    R=np.array([7.2,6.6,6.6]); r.E('gold',(0,-.6,0),(7.6,6.6,7.0),tex=fur(9,.5),b=-.3); r.E('cream',(0,1.0,-.6),(6.2,6.2,5.6),lit=True,b=.2); r.E('cream',(0,5.2,-2.4),(3.5,2.7,2.6),k=.7); [r.C('coral',(s*1.2,7.0,2.2),(s*4.6,5.2,3.4),.9,.6,4) for s in(-1,1)]; r.E('navy',(0,7.6,-1.6),(1.2,.9,.8)); r.eye((0,7.7,-3.5),(0,1,-.2),'smile'); carinha(r,np.array([6.4,7.2,5.8]),'fogo' if G else 'doce',.50,.02)
    for s in(-1,1): r.E('cream',(s*7.6,-.4,1.0),(1.8,1.2,2.2)); r.E('pink',(s*7.7,.4,1.0),(1.0,.7,1.3)); 
    if G: r.C('wool',(-1.4,5.0,5.4),(1.2,5.4,3.2),1.0,.8,4,bright=1); r.C('wool',(1.2,5.4,3.2),(-.4,5.8,1.6),.9,.5,4,bright=1)
    r.pop(); r.pop(); return r
def capivara(ph,w,t,G):   # calma como água parada; evoluída, leva um laguinho com nenúfares nas costas
    r=Rig(1.2 if G else 1.02); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); patas(r,b,ph,w,'brown','boot',4.4,5.6,7.6,2.4,(2.6,3.2,1.6)); r.push((0,0,b)); r.E('brown',(0,-1.6,11.0),(8.0,10.4,7.6),tex=fur(11,.45),b=.4); r.E('straw',(0,-.8,7.4),(6.6,8.8,4.8),tex=fur(9,.4)); r.E('ferrugem',(0,-3.4,14.2),(5.4,8.2,4.9),tex=fur(12,.6)); r.E('red',(0,6.0,12.6),(6.5,3.2,6.0),(-.35,0,0),tex=lambda u:-1.8*((np.sin(u[...,0]*11)>.5)&(np.sin(u[...,2]*11)>.3))); r.C('red',(2.6,8.8,8.6),(4.6,9.8,4.4+sin(ph)*.6*w),2.0,.8,5); r.C('red',(2.2,8.8,8.6),(1.4,10.2,4.0-sin(ph)*.6*w),1.8,.8,5)
    if G:
        r.E('teal',(0,-2.2,16.4),(8.6,9.8,3.2),tex=bands(7,.7)); r.E('cyan',(0,-2.2,18.0),(7.2,8.4,1.9),tex=lambda u:.9*np.sin(np.hypot(u[...,0],u[...,1])*14-t*1.0),b=.3)
        for x,y,q in((-3.6,-6.0,2.6),(3.4,-1.0,2.3),(-2.2,2.6,1.9)): r.E('leaf',(x,y,20.0),(q,q,.6))
        r.E('rose',(-3.6,-6.0,21.0),(1.7,1.7,1.3)); r.E('pink',(-3.6,-6.0,22.0),(1.0,1.0,1.0)); r.C('leaf',(4.8,-7.4,18),(5.4,-8.4,28),.7,.5,7); r.C('brown',(5.3,-8.2,26),(5.5,-8.6,30),1.3,1.2,4)
        for s in(-1,1): r.E('cyan',(s*7.8,2.0,12.0),(1.4,3.6,3.6),b=.4)
    r.push((0,9.4,16.4),(sin(ph*2)*.04*w,0,0)); R=np.array([6.4,6.6,6.4]); r.E('brown',(0,0,0),R,lit=True,b=.5,tex=fur(9,.3)); r.E('brown',(0,5.4,-1.8),(5.0,4.6,4.4),lit=True,b=.3,k=.8); r.E('straw',(0,7.0,-3.4),(4.0,3.0,2.7),k=.8); [r.E('boot',(s*1.6,9.7,-.6),(.9,.6,.6)) for s in(-1,1)]; r.eye((0,9.9,-3.2),(0,1,-.1),'smile')
    for s in(-1,1): n=np.array([s*.66,.66,.34]); r.eye(n*R,n,'doce'); n=np.array([s*.84,.42,-.16]); r.eye(n*np.array([6.4,7.6,6.4]),n,'blush'); r.E('brown',(s*4.8,-2.0,5.6),(1.9,1.4,2.1)); r.E('pink',(s*4.9,-1.2,5.6),(1.0,.8,1.2))
    r.E('lava',(0,.4,8.0),(3.0,3.0,2.7),b=.7); r.C('leaf',(0,.4,10.2),(.8,.2,12.2),.7,.5,3); r.E('leaf',(2.4,.2,11.6),(2.3,1.2,.8),(0,-.4,0)); r.pop(); r.pop(); return r
def tamandua(ph,w,t,G):   # colete escuro e cauda de brasa; evoluído, a cauda é uma fogueira
    r=Rig(1.2 if G else 1.04); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.06*w,0)); T=1.35 if G else 1.0
    for k in range(12): a=k/11; m=('basalt','hairR','lava','gold')[min(3,int(a*4))]; r.E(m,(sin(ph+a)*1.2*a*w,-5.0-a*8.0*T,5.0+a*a*17*T),((3.0+4.2*sin(pi*min(1,a*.95)))*T,(2.6+2.4*a)*T,(3.0+1.6*a)*T),tex=fur(7,.8),b=.9*(a>.7),same=k%3!=0)
    if G:
        for k in range(5): a=(k-2)*.42; r.C('lava' if k%2 else 'gold',(sin(a)*4,-17,27),(sin(a)*10,-18.5,36+3*cos(a*2)+sin(t*2+k)*.7),2.6,.5,6,bright=.8)
    legs(r,0,6.6,3.6,'cream','basalt',5.4,2.6,ph,.55*w,(2.8,3.9,1.6)); r.E('cream',(0,0,11.0),(6.6,5.9,7.6),tex=fur(9,.4)); r.E('basalt',(0,-.2,11.4),(7.0,6.0,6.2),clip=[((0,1,0),.55)],tex=fur(9,.4),b=.3); r.E('lava' if G else 'coral',(0,.4,16.4),(5.8,5.2,1.7),tex=folds(8,.8))
    for s in(-1,1):
        a=-sin(ph+(0 if s>0 else pi))*.55*w; r.push((s*6.2,0,14.8),(a,0,0)); r.C('basalt',(0,0,0),(s*2.6,2.6,-6.0),2.5,2.4,6); r.E('cream',(s*2.8,3.2,-7.0),(2.5,2.5,2.2)); [r.C('gold' if G else 'boot',(s*2.8+i*1.5,4.8,-7.2),(s*2.8+i*1.8,7.4 if G else 6.6,-8.6),.9,.4,4) for i in(-1,0,1)]; r.pop()
    r.push((0,1.4,21.6),(sin(ph*2)*.05*w,0,0)); R=np.array([6.6,6.2,6.0]); r.E('cream',(0,0,0),R,lit=True,b=.2); [r.C('basalt',(s*4.4,4.0,1.4),(s*2.4,9.6,-2.4),1.6,.7,7) for s in(-1,1)]; r.C('cream',(0,4.6,-1.0),(0,13.6,-4.6),3.8,1.7,10,bright=.2); r.E('boot',(0,15.0,-5.0),(1.5,1.2,1.2)); carinha(r,R*np.array([1.02,1.02,1]),('fogo' if G else 'doce'),.62,.16)
    for s in(-1,1): r.E('cream',(s*5.0,-1.4,5.0),(2.3,1.5,2.7)); r.E('pink',(s*5.1,-.4,5.0),(1.3,.8,1.6)); r.C('basalt',(s*5.8,2.4,-.6),(s*5.6,-3.0,-1.6),1.4,1.6,5)
    if G: [r.C('lava' if k%2 else 'gold',(0,2.4-k*2.4,5.6),(0,.8-k*3.2,10.2-k*.6),1.8,.5,5,bright=.7) for k in range(4)]
    r.pop(); r.pop(); return r
def trisco(ph=0,w=1,t=0): return mico(ph,w,t,False)
def trovisco(ph=0,w=1,t=0): return mico(ph,w,t,True)
def capim(ph=0,w=1,t=0): return capivara(ph,w,t,False)
def remanso(ph=0,w=1,t=0): return capivara(ph,w,t,True)
def tamico(ph=0,w=1,t=0): return tamandua(ph,w,t,False)
def fogareu(ph=0,w=1,t=0): return tamandua(ph,w,t,True)
def ivo(ph=0,w=1,t=0):   # o mascarado: capa escura de capuz, cachecol comprido e uma máscara branca, sem rosto nenhum
    r=Rig(); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); amp=.6*w; r.push((0,0,b)); v=sin(ph)*.10*w
    legs(r,0,11.4,2.6,'gray','boot',10.2,2.2,ph,amp,(2.6,3.9,2.2)); r.E('gray',(0,0,16.6),(5.0,4.0,6.0),tex=folds()); r.E('brown',(0,.1,12.6),(5.3,4.3,1.2)); r.E('gold',(0,4.3,12.6),(1.1,.7,1.0))
    arms(r,5.2,20.2,'gray','brown',ph,amp*.8,9.4,1.7,1.8,.30,.3)
    r.push((0,-1.4,21.6),(-.10-abs(v),0,0)); r.E('navy',(0,-.4,-6.2),(8.4,5.0,12.6),clip=[((0,1,0),.18),((0,0,1),.52),((0,0,-1),.80)],tex=folds(10,.8)); r.pop()
    r.E('navy',(0,-.2,21.2),(7.2,5.8,3.4),tex=folds(8,.5)); r.E('coral',(0,.6,22.8),(5.4,5.2,1.9),b=.3); [r.C('coral',(-3.6,-3.6,22.4),(-5.4+k*1.6,-8.8,14.4-k*2+sin(ph+k)*1.6*w),1.6,.9,7) for k in(0,1)]
    r.push((0,0,30.6),(.05,0,sin(ph)*.04*w)); r.E('navy',(0,-.8,.4),(8.6,8.5,8.7),clip=[((0,1,-.12),.42)],tex=folds(6,.6)); r.C('navy',(0,-5.4,6.6),(0,-9.6,4.0),3.0,.9,6)
    r.E('porc',(0,1.6,-.4),(6.5,6.0,7.2),lit=True,b=.55,k=.3); r.C('gold',(-1.6,7.0,-5.6),(1.6,7.0,-5.6),.5,.5,5)
    r.C('hairK',(-1.6,6.4,6.6),(-5.6,5.4,4.2),1.3,.6,5); r.C('hairK',(1.0,6.6,6.8),(5.2,5.8,4.8),1.2,.6,5); r.pop(); r.pop(); return r
def ola(ph=0,w=1,t=0):   # Dona Olá: a velhinha que varre a praça e pergunta o seu nome
    r=Rig(); b=abs(sin(ph))*.7*w+(sin(t)*.3 if not w else 0); amp=.34*w
    for s in(-1,1): q=sin(ph+(0 if s>0 else pi))*amp; r.E('boot',(s*2.5,1.5+q*5,1.7),(2.2,3.3,1.7))
    r.push((0,0,b)); r.E('teal',(0,0,3.6),(7.2,6.6,11.8),clip=[((0,0,-1),0)],tex=folds(9,.7)); r.E('porc',(0,1.0,8.4),(6.4,6.2,8.2),clip=[((0,-1,0),-.36),((0,0,-1),.70),((0,0,1),.62)],tex=folds(8,.6),b=-.1); r.E('coral',(0,-.2,15.2),(6.6,5.4,5.4),tex=weave(.7)); r.E('coral',(0,3.6,12.2),(2.4,1.6,3.4),tex=weave(.7),b=.2)
    v=sin(t+ph)*1.6; r.C('brown',(6.6,5.4,21.0),(6.2+v*.5,8.0+v*.4,4.4),.85,.85,12); r.E('red',(6.25+v*.45,7.7,5.6),(1.6,1.6,1.0)); r.C('straw',(6.2+v*.5,8.0,5.2),(6.0+v,9.0,.8),1.7,3.4,7,tex=strands(9,.9))
    for s,h in((1,(6.4,6.0,15.6)),(-1,(4.6,7.0,12.0))): r.C('coral',(s*5.0,.6,17.0),h,2.0,1.7,7); r.E('skinL',h,1.9)
    r.push((0,1.8,24.4),(.12,0,sin(ph)*.03*w)); face(r,'skinL',0,6.9,'olho',.40,-.10); r.E('hairS',(0,-.8,.7),(7.4,7.3,7.2),clip=[((0,1,-.50),.40)],tex=strands(10,.7),b=.5); r.E('hairS',(0,-4.4,6.4),(3.4,3.3,3.2),tex=rosca(.9),b=.5); r.C('gold',(-2.6,-5.6,9.4),(3.2,-3.6,5.2),.5,.5,7); r.E('red',(3.6,-3.4,4.8),1.1)
    r.pop(); r.pop(); return r
def filo(ph=0,w=1,t=0):   # Dona Filó: a mãe do Tomé, de lenço de bolinhas, avental e colher de pau
    r=Rig(); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); amp=.42*w
    for s in(-1,1): q=sin(ph+(0 if s>0 else pi))*amp; r.E('boot',(s*2.8,1.4+q*5,1.9),(2.5,3.6,1.9))
    r.push((0,0,b)); r.E('coral',(0,0,4.4),(8.2,7.4,13.4),clip=[((0,0,-1),0)],tex=folds(9,.8)); r.E('must',(0,0,17.0),(6.9,5.6,6.2),tex=folds(7,.4)); r.E('porc',(0,1.0,10.6),(7.4,7.0,9.8),clip=[((0,-1,0),-.40),((1,0,0),.62),((-1,0,0),.62),((0,0,-1),.64)],b=.2,tex=folds(8,.5)); r.E('porc',(0,0,13.8),(7.2,6.2,1.2))
    arms(r,6.7,20.4,'must','skinL',ph,amp*.9,9,2.1,2.1,.36,.6,'cream'); r.C('brown',(8.6,4.6,12.2),(10.0,7.6,19.4),.8,.7,7); r.E('brown',(10.3,8.2,20.8),(1.7,1.2,2.3))
    r.push((0,0,29.4),(.04,0,sin(ph)*.03*w)); face(r,'skinL',0,7.6,'olhg',.38,-.14); r.E('hairK',(0,-.6,.6),(8.0,7.8,7.6),clip=[((0,1,-.50),.30)],tex=strands(9,.7)); [r.C('hairK',(s*2.2,6.4,4.2),(s*6.2,4.6,1.0),1.7,.9,6) for s in(-1,1)]
    r.E('red',(0,-1.0,2.6),(8.4,8.2,7.0),clip=[((0,.42,-1),-.12)],tex=lambda u:-1.8*((np.sin(u[...,0]*13)>.55)&(np.sin(u[...,1]*13)>.2))); r.C('red',(-1.2,-8.4,1.6),(-4.8,-10.4,-2.6),1.8,1.0,5); r.C('red',(1.2,-8.4,1.6),(4.4,-10.6,-1.8),1.8,1.0,5); r.pop(); r.pop(); return r
def damiao(ph=0,w=1,t=0):   # Seu Damião: o barqueiro velho, de bigode branco, gorro e suéter listrado
    r=Rig(); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0); amp=.48*w; r.push((0,0,b))
    legs(r,0,10.6,2.9,'gray','boot',9.4,2.5,ph,amp,(2.8,3.9,2.3)); r.E('navy',(0,0,16.6),(6.5,5.2,7.2),tex=bands(9,1.1)); r.E('porc',(0,.05,15.4),(6.6,5.3,.9)); r.E('porc',(0,.05,18.6),(6.2,5.0,.8)); r.E('straw',(0,0,11.2),(6.0,4.9,1.3)); r.E('gold',(0,4.9,11.2),(1.2,.8,1.1))
    arms(r,6.3,20.6,'navy','skinL',ph,amp*.9,9.4,2.0,2.1,.32,.4,'porc'); r.E('coral',(0,.4,22.0),(5.6,5.3,1.7),b=.2)
    r.push((0,0,29.0),(.05,0,0)); face(r,'skinL',0,7.2,'olho',.38,.02,mouth=None); r.E('skinL',(0,7.2,-1.6),(1.6,1.6,1.4),b=.2); [r.C('hairS',(s*.6,6.9,-3.2),(s*5.0,5.6,-4.6),1.7,.8,6,bright=.3) for s in(-1,1)]; r.E('hairS',(0,2.8,-6.0),(4.8,4.2,3.2),tex=strands(7,.7),b=.2)
    [r.C('hairS',(s*4.4,5.7,2.7),(s*1.7,6.8,2.4),.9,.8,4) for s in(-1,1)]; r.E('hairS',(0,-1.0,-.4),(7.6,7.2,6.2),clip=[((0,1,0),.2)],tex=strands(9,.7)); r.E('teal',(0,-.5,3.4),(7.9,7.7,6.8),clip=[((0,.1,-1),-.06)],tex=strands(14,.6)); r.E('teal',(0,-.4,3.6),(8.3,8.1,1.7),b=.4); r.E('porc',(0,-1.2,10.8),(2.1,2.1,1.9),tex=weave(.6)); r.pop(); r.pop(); return r
# cada folha tem seis personagens de 8 direções; o número do personagem no jogo é folha×6 + linha
FOLHAS=dict(gente=[lia,nico,tome,bras,jatoba,pinho],
 feitos1=[vitral,rosacea,cobalto,lazuli,trisco,trovisco],      # o time ofensivo
 feitos2=[telhinho,fornalho,capim,remanso,nuvelo,trovelao],    # o defensivo
 feitos3=[bolota,carvalhao,lumari,luzerna,tamico,fogareu],     # o equilibrado
 mato=[ourico,lontra,esquilo,toupeira,coruja,lebre],
 mato2=[galhim,galhardo,caranoz,quebranoz,sapumelo,bicatoco],   # a mata de Nogueiral: Galhardo e Quebranoz são 1ªs evoluções
 mato3=[tiritico,tiritao,besolume,morcefolha],
 gente2=[ivo,ola,filo,damiao])   # As Raízes: Tiritão é o chefe, o único fora da régua dos tamanhos
BICHOS=[f for n in('feitos1','feitos2','feitos3','mato','mato2','mato3') for f in FOLHAS[n]]
# ── A RÉGUA DOS TAMANHOS ── quanto cada figura cresce na célula do mapa, para todas caberem no mesmo padrão (em pixels):
#   gente 54 a 61 de altura · os Feitos, em QUALQUER fase, têm quase o mesmo tamanho: até 45, e as evoluções no máximo 50 (pedido do Pedro:
#   evoluir deixa mais forte e mais detalhado, não maior)
# ao criar uma figura: ponha 1.0 aqui, desenhe, rode mede.py e acerte até ele aprovar
ESCALA={'filo': 1.36, 'damiao': 1.4, 'ivo': 1.36, 'ola': 1.32, 'lia': 1.27, 'nico': 1.26, 'tome': 1.45, 'bras': 1.5, 'jatoba': 1.4, 'pinho': 1.42, 'vitral': 1.03, 'rosacea': 0.89, 'cobalto': 1.03, 'lazuli': 0.94, 'trisco': 1.18, 'trovisco': 1.04, 'telhinho': 1.27, 'fornalho': 0.88, 'capim': 1.23, 'remanso': 1.08, 'nuvelo': 1.28, 'trovelao': 1.0, 'bolota': 1.1, 'carvalhao': 0.83, 'lumari': 1.44, 'luzerna': 1.06, 'tamico': 1.12, 'fogareu': 0.89, 'ourico': 1.21, 'lontra': 1.18, 'esquilo': 1.12, 'toupeira': 1.25, 'coruja': 1.22, 'lebre': 1.13, 'galhim': 1.18, 'galhardo': 0.94, 'caranoz': 1.13, 'quebranoz': 1.1, 'sapumelo': 1.07, 'bicatoco': 1.14, 'tiritico': 1.15, 'tiritao': 1.2, 'besolume': 1.2, 'morcefolha': 1.09}
