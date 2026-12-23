from spr import *
def legs(r,w,hip,sp,m,boot,L=9,rad=2.3,ph=0,amp=.0,foot=(2.5,3.6,2.1)):
    for s in(-1,1):
        a=sin(ph+(0 if s>0 else pi))*amp; lift=max(0,cos(ph+(0 if s>0 else pi)))*amp*3.2
        r.push((s*sp,0,hip)); fy,fz=sin(a)*L,-cos(a)*L+lift; r.C(m,(0,0,0),(0,fy*.8,fz*.72),rad+.25,rad,6,tex=folds()); r.C(boot,(0,fy*.75,fz*.68),(0,fy,fz+1.4),rad*.98,rad*1.02,4); r.E(boot,(0,fy+1.1,fz+1.5),foot); r.pop()
def arms(r,sx,sz,up,hand,ph=0,amp=0,L=8,rad=1.9,hr=2.1,out=.28,bend=.25,cuff=None):
    for s in(-1,1):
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
def telhinho(ph=0,w=1,t=0):   # tatu de casco de telha esmaltada
    r=Rig(); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0); 
    for sx,sy,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        a=sin(ph+k)*.5*w; l=max(0,cos(ph+k))*1.6*w; x,y=sx*4.6,sy*5.0; r.C('clay',(x,y,7+b),(x,y+a*5,2.2+l),2.6,2.2,5); r.E('clay',(x,y+a*5+.9,1.7+l),(2.5,3.0,1.7)); [r.E('cream',(x+i*1.5,y+a*5+3.4,1.1+l),(.75,1.1,.8)) for i in(-1,0,1)]
    r.push((0,0,b)); r.E('cream',(0,0,8),(6.4,8.8,5.6),tex=bands(12,.5)); r.push((0,-1.2,9),(0,0,0))
    # fileiras de telhas sobrepostas
    for i,a in enumerate(np.linspace(-1.25,1.25,6)):
        for j,q in enumerate(np.linspace(-1.35,1.35,7 if i%2 else 6)):
            n=np.array([sin(q)*cos(a*.35),sin(a)*cos(q*.45),cos(q)*cos(a)*1.0]); n/=np.linalg.norm(n); m='gold' if (i+j)%5==0 else('teal'); r.E(m,n*np.array([7.8,9.6,8.2]),(2.5,2.5,1.5),(-a*.95,q*.95,0))
    r.E('teal',(0,0,0),(7.4,9.2,7.6),clip=[((0,0,-1),.1)],b=-1.4); r.pop()
    for k in range(7): a=k/6; r.E('teal' if k%2 else 'gold',(sin(ph)*2.2*w*a,-10.4-a*7.5,6.6-a*2.8+sin(a*3)*1.5),(2.8-1.9*a,1.9,2.6-1.7*a))
    r.push((0,9.6,12.0),(sin(ph*2)*.06*w,0,0)); r.E('cream',(0,0,0),(6.3,6.2,5.9),lit=True,b=.2); r.E('cream',(0,5.2,-1.9),(3.6,3.6,2.8)); r.E('pink',(0,8.6,-1.1),(1.5,1.1,1.1)); r.E('teal',(0,-1.0,1.6),(6.7,6.4,5.6),clip=[((0,1,-.75),.2)],tex=bands(12,.7)); r.E('gold',(0,2.6,5.4),(1.9,2.6,1.3),(-.7,0,0))
    for s in(-1,1):
        r.push((s*4.6,-1.4,4.6),(.15,s*.42,0)); r.E('cream',(0,0,3.4),(2.4,1.3,5.0)); r.E('pink',(0,.75,3.2),(1.4,.9,3.6)); r.pop(); n=np.array([s*.62,.76,.18]); r.eye(n*np.array([6.3,6.2,5.9]),n,'big'); n=np.array([s*.74,.6,-.3]); r.eye(n*6.1,n,'blush')
    r.pop(); r.pop(); return r
def lumari(ph=0,w=1,t=0):   # mariposa-lamparina: flutua
    r=Rig(); k=ph if w else t; r.lift=1; r.push((0,0,13+sin(k)*1.6)); fl=sin(k*2)*.55
    for s in(-1,1):
        r.push((s*2.6,-1.8,6.0),(.95,-s*(.28+fl*.8),s*.12)); r.E('lav',(s*8.2,-.8,1.0),(8.4,5.8,.9),(0,0,s*.35),tex=lambda u:2.3*(u[...,2]<0)-1.7*(np.abs(np.hypot(u[...,0]*1.0,u[...,1])-.80)<.10)+.7*np.sin(np.arctan2(u[...,1],u[...,0])*11)); r.E('gold',(s*10.2,-.2,1.7),(2.7,2.2,.75)); r.E('plum',(s*10.2,-.2,2.2),(1.3,1.1,.6)); r.E('plum',(s*6.2,-6.6,-.6),(5.6,4.6,.8),(0,0,s*.7),tex=lambda u:2.0*(u[...,2]<0)+.8*np.sin(np.arctan2(u[...,1],u[...,0])*9)); r.E('gold',(s*10.2,-.2,.3),(2.7,2.2,.75),b=1.2); r.E('plum',(s*10.2,-.2,-.2),(1.3,1.1,.6),b=1); r.pop()
    r.E('glow',(0,-4.6,1.0),(4.0,5.4,4.4),tex=bands(8,.9),b=1.0); r.E('plum',(0,-1.2,4.2),(4.4,3.8,4.0),tex=fur(9,.5)); r.E('cream',(0,1.4,4.6),(5.6,4.2,3.4),tex=fur(10,1.0))
    r.push((0,3.4,9.6),(0,0,0)); r.E('lav',(0,0,0),(6.6,6.0,6.0),tex=fur(9,.35),lit=True,b=.2); r.E('cream',(0,3.6,-2.0),(3.9,3.0,2.7)); n=np.array([0,.93,-.36]); r.eye(n*np.array([6,6.6,6.4]),n,'mouth')
    for s in(-1,1):
        n=np.array([s*.52,.85,-.02]); r.eye(n*np.array([6.6,6.0,6.0]),n,'moth'); n=np.array([s*.72,.6,-.36]); r.eye(n*6.2,n,'blush'); r.C('plum',(s*2.6,1.4,5.2),(s*6.4,3.8,11.0+sin(k+s)*.5),1.0,.7,8)
        for q in range(4): r.E('lav',(s*(4.2+q*.9),2.4+q*.5,8.2+q*1.05),(2.3-.25*q,.7,1.0),(0,-s*.5,0))
        r.E('glow',(s*6.8,4.1,11.8),1.6,b=1)
    r.pop(); r.pop(); return r
def bolota(ph=0,w=1,t=0):   # ursinho com casca de bolota na cabeça
    r=Rig(); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.07*w,0)); legs(r,0,6.6,3.6,'brown','brown',5.6,2.9,ph,.55*w,(3.1,3.7,2.1)); r.E('brown',(0,0,10.6),(7.4,6.6,7.4),tex=fur(9,.45)); r.E('cream',(0,1.7,10.0),(5.4,5.5,5.9),tex=fur(9,.4)); r.E('brown',(0,-6.8,8),(2.4,2.2,2.2),tex=fur(6,.4))
    arms(r,6.6,14.4,'brown','brown',ph,.6*w,6.6,2.3,2.6,.5,.5); r.E('leaf',(0,1.6,16.2),(6.6,5.6,1.7),tex=folds(9,1.2)); r.C('leaf',(2.2,6.4,15.8),(3.6,7.8,10.6),1.8,.7,5)
    r.push((0,.8,21.6),(0,sin(ph)*.05*w,0)); r.E('brown',(0,0,0),(8.4,7.6,7.2),tex=fur(9,.45),lit=True); r.E('cream',(0,5.6,-2.0),(4.2,3.4,3.2)); r.eye((0,8.9,-.9),(0,1,0),'nose'); r.eye((0,8.7,-3.0),(0,1,-.2),'smile')
    for s in(-1,1): r.E('brown',(s*7.0,-.6,4.0),(2.9,1.9,2.9)); r.E('pink',(s*7.1,.8,3.9),(1.6,1.1,1.6)); n=np.array([s*.5,.86,.08]); r.eye(n*np.array([8.4,7.6,7.2]),n,'big'); n=np.array([s*.72,.62,-.3]); r.eye(n*np.array([8.4,7.6,7.2]),n,'blush')
    r.push((0,-1.1,5.0),(.16,0,0)); 
    for i,(q,z) in enumerate(((7.7,0),(7.2,1.8),(5.9,3.5),(3.7,4.9))):
        c=[13,12,10,6][i]
        for k in range(c): a=2*pi*(k+.5*(i%2))/c; r.E('straw' if (k+i)%2 else 'boot',(q*sin(a),q*cos(a)*.95,z),(2.1,2.1,1.7),b=.3)
    r.E('straw',(0,0,.8),(7.2,6.9,5.4),b=-1); r.C('boot',(0,0,6),(1.6,-.8,10.4),1.4,.9,5); r.E('leaf',(4.2,-.8,10.4),(3.5,1.6,.9),(0,-.35,.2)); r.pop(); r.pop(); r.pop(); return r
def nuvelo(ph=0,w=1,t=0):   # ovelha de nuvem
    r=Rig(); b=abs(sin(ph))*1.2*w+(sin(t)*.4 if not w else 0)
    for sx,sy,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)): a=sin(ph+k)*.55*w; l=max(0,cos(ph+k))*1.6*w; x,y=sx*3.9,sy*4.9; r.C('navy',(x,y,8+b),(x,y+a*5,1.8+l),2.0,1.7,6); r.E('gold',(x,y+a*5+.6,1.3+l),(2.0,2.4,1.4))
    r.push((0,0,b)); r.E('wool',(0,-1,12.4),(8,9.4,7.0),b=-.8); rs=np.random.default_rng(4)
    for i in range(30):
        z=1-(i+.5)/30*1.55; a=i*2.39996; q=math.sqrt(max(0,1-z*z)); r.E('wool',(7.2*q*sin(a),-1+8.6*q*cos(a),12.4+6.2*z),2.9+rs.uniform(-.3,.7),tex=lambda u:.55*np.sin(np.hypot(u[...,0],u[...,2])*8))
    r.E('wool',(0,-11,13),2.8); r.push((0,9.2,16.4),(sin(ph*2)*.06*w,0,0)); r.E('navy',(0,0,0),(5.6,5.6,6.0),lit=True,b=.4); r.E('navy',(0,4.0,-2.6),(3.8,3.4,3.0),b=.6); r.eye((0,7.3,-1.8),(0,1,.1),'nose')
    for x,z in((-3.4,4.6),(0,5.8),(3.4,4.6),(-1.8,7),(1.9,7)): r.E('wool',(x,-.2+(z<6)*1.4,z),2.8)
    for s in(-1,1):
        n=np.array([s*.6,.78,.12]); r.eye(n*np.array([5.6,5.6,6]),n,'sheep'); r.push((s*6.6,-1.2,1.0),(0,s*.5,0)); r.E('navy',(s*2.2,0,-1.2),(3.2,1.3,1.5)); r.pop(); r.part+=1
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
    quad(r,b,ph,w,'porc','cob','gold',5.0 if G else 4.7,6.6,11.4,3.4 if G else 3.1,2.2,6,(3.0,3.6,2.0)); r.push((0,0,b))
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
        n=np.array([s*.50,.86,.05]); r.eye(n*np.array([7.8,6.6,6.6]),n,'geloG'); n=np.array([s*.72,.6,-.3]); r.eye(n*np.array([7.8,6.6,6.6]),n,'blush')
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
    r.E('rose',(0,-1.0,15.2),(6.8,7.8,6.8),(.3,0,0),tex=pen()); r.E('gold',(0,3.8,15.6),(5.4,4.6,5.8),tex=pen(8)); r.E('cyan',(0,6.2,20.0),(3.4,2.6,1.6),b=.4)
    if not G:
        for i,(m,x) in enumerate((('cyan',-1.7),('gold',-.85),('rose',0),('gold',.85),('cyan',1.7))):
            v=sin(ph+i)*.6*w+sin(t+i)*.4; r.C(m,(x*1.6,-7.4,15.6),(x*5.4+v*.6,-13.5+abs(x),19.0+v-abs(x)*1.3),1.6,2.2,7); r.E('cob',(x*5.7+v*.6,-14.0+abs(x),20.2+v-abs(x)*1.4),(2.3,1.5,2.5)); r.E('lava',(x*5.7+v*.6,-13.0+abs(x),20.4+v-abs(x)*1.4),(1.2,1.0,1.4),b=.5)
    for s in(-1,1):
        fl=.62+abs(sin(ph))*.45*w+.06*sin(t); r.push((s*5.8,1.0,18.8),(-.15,-s*fl,0))
        for i,m in enumerate(('cob','cyan','cyan','gold','rose')): r.C(m,(s*.4,.8-i*1.3,-.5*i),(s*(2.0+.4*i),-2.6-i*1.7,-9.0+i*1.2),2.4,1.1,7)
        r.E('rose',(s*.4,-.6,-.4),(2.7,4.4,3.4),tex=pen(7)); r.pop()
    r.C('rose',(0,4.0,19.5),(0,5.8,25.6),4.2,3.8,6,tex=pen(4)); r.push((0,6.8,28.0),(sin(ph*2)*.07*w,0,0)); r.E('rose',(0,0,0),(6.4,6.0,5.9),lit=True,k=.75); r.E('gold',(0,3.6,-1.4),(4.4,3.6,3.2),k=.7); r.C('gold',(0,5.4,-1.0),(0,10.4,-3.4),2.5,.7,7,bright=.3)
    for i,(m,L) in enumerate((('gold',8.5),('cyan',7.5),('cob',6.5))):
        for s in((-1,1) if i else(0,)): r.C(m,(s*1.4,1.0-i*1.6,4.6),(s*(2.2+i*2.6),-1.6-i*2.2,4.6+L),1.8,.9,7); r.E('lava',(s*(2.3+i*2.7),-1.7-i*2.3,5.2+L),1.5,b=.5)
    for s in(-1,1): n=np.array([s*.62,.76,.12]); r.eye(n*np.array([6.4,6.0,5.9]),n,'feraG')
    r.pop(); r.pop(); return r
def vitral(ph=0,w=1,t=0): return ave(ph,w,t,False)
def rosacea(ph=0,w=1,t=0): return ave(ph,w,t,True)
def fornalho(ph=0,w=1,t=0):   # a evolução do Telhinho: couraça de basalto e telha, forno aceso nas costas
    r=Rig(1.14); b=abs(sin(ph))*1.1*w+(sin(t)*.4 if not w else 0); rk=lambda u:-1.0*(np.sin(u[...,0]*7+np.sin(u[...,2]*6))*np.sin(u[...,1]*8+u[...,2]*5)>.45)
    quad(r,b,ph,w,'basalt','basalt','gold',7.4,7.6,12,4.6,3.6,5.5,(4.0,4.4,2.6)); r.push((0,0,b)); r.E('basalt',(0,-.6,14),(9.4,12.4,8.2),tex=rk); r.E('lava',(0,.6,10.4),(7.6,10.4,5.6),b=.2,k=.6); 
    r.push((0,-1.4,15.4))
    for i,a in enumerate(np.linspace(-1.2,1.2,6)):
        for j,q in enumerate(np.linspace(-1.35,1.35,7 if i%2 else 6)):
            n=np.array([sin(q)*cos(a*.35),sin(a)*cos(q*.45),cos(q)*cos(a)]); n/=np.linalg.norm(n); r.E('teal' if (i+j)%3 else 'cob',n*np.array([10.6,13.0,9.4]),(3.2,3.2,1.9),(-a*.95,q*.95,0))
    r.pop()
    r.C('clay',(0,-3.0,22),(0,-3.6,31.0),5.0,2.9,8,tex=lambda u:.7*np.sin(u[...,2]*9)); r.E('gold',(0,-3.3,26.4),(4.5,4.5,1.2)); r.E('gold',(0,-3.6,32.0),(3.7,3.7,1.4)); r.E('lava',(0,-3.6,33.4),(2.7,2.7,1.2),b=1.5); r.E('lava',(0,1.0,25.2),(1.9,1.5,2.3),b=1.0)
    for k in range(6): a=k/5; r.E('basalt' if k%2 else 'teal',(sin(ph)*2.4*w*a,-13-a*8.0,11.6-a*3.6),(4.2-2.0*a,2.8,3.8-1.6*a))
    for s in(-1,1): r.C('gold',(s*1.6,-21,8.4),(s*4.8,-23.4,10.4),1.4,.5,4)
    r.push((0,13.0,17.4),(sin(ph*2)*.05*w,0,0)); r.E('basalt',(0,0,0),(7.8,7.2,6.8),tex=rk); r.E('cream',(0,4.6,-2.6),(5.6,5.2,3.6),k=.7); r.E('basalt',(0,8.6,-.6),(2.2,1.8,1.6)); r.C('gold',(0,6.6,1.6),(0,11.2,8.4),2.3,.6,7); r.E('teal',(0,-1.4,3.2),(8.2,7.0,5.6),clip=[((0,1,-.7),.25)],tex=bands(10,.8))
    for s in(-1,1):
        r.C('gold',(s*5.6,-1.0,4.6),(s*10.4,2.0,11.0),2.5,.6,8); r.E('cream',(s*3.0,8.8,-4.6),(1.0,1.0,1.9)); r.E('lava',(s*7.2,1.4,-1.6),(1.2,2.4,1.0),b=.6); n=np.array([s*.56,.80,.10]); r.eye(n*np.array([7.8,7.2,6.8]),n,'brasaG')
    r.pop(); r.pop(); return r
# ── OS DESFEITOS (e, com viva=True, como ficam depois de consertados) ──
def emaranho(ph=0,w=1,t=0,viva=False):   # novelo embolado com duas agulhas: era uma manta de bebê
    r=Rig(1.05); b=abs(sin(ph))*1.6*w+(sin(t)*.5 if not w else 0); A,B,F=('rose','cream','cyan') if viva else ('cinza','lav','cinza'); olho='botao' if viva else 'vazio'
    fio=lambda q:(lambda u:1.1*np.sin(q*np.arctan2(u[...,2]+.3*u[...,0],u[...,1])+9*u[...,0]))
    for s in(-1,1):
        q=sin(ph+(0 if s>0 else pi))*.6*w; r.C(A,(s*5,0,8+b),(s*6,q*6+1,1.8),2.6,2.2,6,tex=fio(3)); r.E(B,(s*6.2,q*6+2.4,1.6),(3.0,3.8,1.7))
    r.push((0,0,b)); r.E(A,(0,0,14.5),(11.6,10.8,11),tex=fio(7)); r.E(B,(0,.6,15),(11.9,9.4,6.0),(.5,.5,0),tex=fio(9)); r.E(F,(0,-.6,14),(6.2,11.2,11.2),(0,-.7,.3),tex=fio(8))
    for k in range(9):
        a=k*2.4; v=sin(t+k)*.6; x,z=sin(a),cos(a); r.C((A,B,F)[k%3],(x*10,-3+k%4*2.2,14.5+z*9),(x*(14.5+k%3*1.5)+v,-4+k%4*2.4,13.0+z*13),1.3,.7,6)
    for s in(-1,1): r.C('straw' if viva else 'ferrugem',(s*2,-4,18),(s*12,-7,34),1.0,.8,14); r.E('gold' if viva else 'cinza',(s*12.4,-7.1,34.8),1.9)
    for s in(-1,1): n=np.array([s*.40,.90,.16]); r.eye(np.array([0,0,14.5])+n*np.array([11.7,10.9,11]),n,olho)
    if viva: r.eye((0,10.8,12),(0,1,-.1),'smile')
    else: r.E('cinza',(0,9.2,10.4),(4.6,2.4,1.5),b=-2.5)
    r.pop(); return r
def toco(ph=0,w=1,t=0,viva=False):   # cadeira de balanço de pé: era da avó de alguém
    r=Rig(1.05); q=sin(ph)*.12*w+sin(t)*.05; M,E,P=('brown','straw','rose') if viva else ('cinza','ferrugem','cinza'); g=lambda f=9:(lambda u:.7*np.sin(u[...,2]*f+u[...,0]*3))
    r.push((0,0,1.5+abs(sin(ph))*1.2*w),(q,0,0))
    for s in(-1,1):
        for k in range(12): a=-1+k/11*2; r.E(M,(s*7,a*11,1.2+a*a*3.4),(1.6,1.6,1.5),same=k>0)
        r.C(M,(s*7,6,2),(s*6.6,5.6,11),1.6,1.5,8,tex=g()); r.C(M,(s*7,-6,2),(s*6.6,-5.6,11),1.6,1.5,8,tex=g())
        r.C(E,(s*7.4,-5,17),(s*8.6,8.2,17.6+(1.6*sin(t+s) if not viva else 0)),1.8,2.2,9,tex=g(7)); r.C(M,(s*7.4,6,11),(s*8,6.6,17),1.3,1.3,6)
        r.C(M,(s*6.6,-6,11),(s*7.0,-9.2,36),1.7,1.5,18,tex=g(6)); r.E(E,(s*7.0,-9.4,37.4),2.3)
    for k in range(5): r.C(M,(-7,-5+k*2.7,11.6),(7,-5+k*2.7,11.6),1.6,1.6,9,tex=g(5))
    if viva: r.E(P,(0,.6,13.4),(6.4,6.0,1.9),tex=folds(8,.6))
    for z,rr in((33.6,2.3),(29.8,2.1),(26,2.1),(22,1.9)): 
        if not viva and z==26: r.C(M,(-7,-8.4,z),(-1.5,-7.6,z-1.6),1.8,1.2,5); continue
        r.C(E if z>33 else M,(-6.8,-8.9+(36-z)*.13,z),(6.8,-8.9+(36-z)*.13,z),rr,rr,9,tex=g(5))
    for s in(-1,1): r.eye((s*3.2,-5.6,29.8),(0,1,.05),'botao' if viva else 'vazio')
    if viva: r.eye((0,-5.8,25.4),(0,1,0),'smile')
    r.pop(); return r
def chaleirao(ph=0,w=1,t=0,viva=False):   # chaleira de ferro enorme: servia chá para seis
    r=Rig(1.12); b=abs(sin(ph))*1.4*w+(sin(t)*.4 if not w else 0); M,D=('coral','gold') if viva else ('ferrugem','cinza')
    man=lambda u:-1.3*(np.sin(u[...,0]*6+np.sin(u[...,2]*7)*1.4)*np.sin(u[...,1]*7+u[...,2]*4)>.38)*(not viva)+.5*np.sin(u[...,2]*7)
    for k in range(3):
        a=(k-1)*2.1; q=sin(ph+k*2.1)*w; x,y=sin(a)*9,cos(a)*8; r.C(D,(x*.8,y*.8,9+b),(x*1.15,y*1.1+q*3.4,2+max(0,q)*1.5),3.0,2.3,6); r.E(D,(x*1.18,y*1.15+q*3.4,1.7),(3.2,3.6,1.8))
    r.push((0,0,b)); r.E(M,(0,0,17),(15.4,14.6,11.6),tex=man); r.E(D,(0,0,12.4),(15.2,14.4,2.0),tex=bands(9,.6)); r.E(M,(0,-.4,26.4),(10.2,9.8,4.4),(-.10-.05*sin(t),0,0),tex=man); r.E(D,(0,0,24.6),(11.2,10.8,1.7)); r.E(D,(0,-.8,31.6),(2.6,2.6,2.5))
    r.C(M,(0,12,14),(0,20.5,18.4),4.6,3.0,8,tex=man); r.C(M,(0,20.5,18.4),(0,24.6,25.4),3.0,2.2,7,tex=man); r.E(D,(0,24.9,26.4),(3.1,3.1,1.4),(.5,0,0)); r.E('basalt',(0,25.2,27.2),(2.0,2.0,.9),(.5,0,0),b=-2)
    for s in(-1,1):
        for k in range(13): a=k/12*1.57; r.E(D,(s*13.4*cos(a),-1.6,24+17*sin(a)),(1.7,2.0,1.7),same=k>0)
        n=np.array([s*.62,.74,.24]); r.eye(np.array([0,0,17])+n*np.array([15.5,14.7,11.6]),n,'botao' if viva else 'vazio')
        if viva: n=np.array([s*.74,.62,-.06]); r.eye(np.array([0,0,17])+n*np.array([15.5,14.7,11.6]),n,'blush')
    r.E('straw' if viva else 'basalt',(0,-1.6,41),(5.4,2.3,2.2)); r.pop(); return r
viva=lambda f:(lambda ph=0,w=1,t=0:f(ph,w,t,True))
FEITOS=[emaranho,toco,chaleirao,viva(emaranho),viva(toco),viva(chaleirao)]
CAST=[lia,tome,bras,telhinho,fornalho,cobalto,lazuli,vitral,rosacea,lumari,bolota,nuvelo]
