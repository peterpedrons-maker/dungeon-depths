# ── AS PRIMEIRAS 2ªs EVOLUÇÕES DO TIME ── seis formas, uma por elemento; cada uma recebe três das primeiras. Do mesmo tamanho, muito mais enfeitadas. Carregado por gente.py
def solvitral(ph=0,w=1,t=0):   # Solvitral (Fogo): a ave que carrega um sol de vitral nas costas; as penas são cacos acesos presos com ouro
    r=Rig(.94); b=abs(sin(ph))*1.1*w+(sin(t)*.4 if not w else 0); v=GESTO.get('asa',0); g=.5+.5*sin(t*1.4); caco=lambda u:-1.5*(np.abs(np.sin(u[...,0]*7+u[...,2]*5))<.18)-1.0*(np.abs(np.sin(u[...,2]*8))<.12)
    dois(r,9.5+b,3.4,'gold',None,ph,.85*w,9.5,1.6,1.1,1.9,dedos=3)
    r.push((0,-7.2,20.0+b),(-.12,0,sin(t*.5)*.05)); r.E('lava',(0,-.4,0),(7.4,.9,7.4),b=.5+.4*g,lit=True,liga=.2)   # o sol: miolo, anel de ouro e os raios de vidro
    for i in range(16): a=i*pi/8; [r.C('gold',(8.6*sin(a),0,8.6*cos(a)),(8.6*sin(a+pi/8),0,8.6*cos(a+pi/8)),1.0,1.0,bright=.3,liga=.3)]; L=6.4 if i%2 else 8.8; r.C(('red','must','rose','lava')[i%4],(9.2*sin(a),-.2,9.2*cos(a)),((9.2+L)*sin(a),-.8,(9.2+L)*cos(a)),1.9,.35,bright=.5,liga=.3)
    r.pop(); r.push((0,0,b)); lombo(r,'red',[((0,-3.0,13.0),(6.2,6.4,6.4)),((0,1.6,15.2),(6.8,6.2,7.0)),((0,4.0,20.0),(4.8,4.4,5.2))],5); r.P('must',(0,5.4,13.4),(5.2,5.4,7.4),sobre='red',b=.3,tex=caco); [r.E('gold',(0,6.8-abs(i)*.5,19.4-abs(i)*.2),(5.4,1.4,1.0),liga=.3,b=.2) for i in(0,)]
    for i,(x,z,c) in enumerate(((-6.5,1.0,'rose'),(-3.4,-1.0,'must'),(0,-2.0,'red'),(3.4,-1.0,'must'),(6.5,1.0,'rose'))):
        d=sin(t+i)*.8+sin(ph+i)*.9*w
        with r.membro(): r.C(c,(x*.4,-7.0,11.0),(x*1.4+d*.4,-14.0,6.0+z+d*.4),2.4,1.7,bright=.2); r.E('gold',(x*1.5+d*.4,-15.0,5.4+z+d*.4),(1.9,2.1,1.2),b=.3,liga=.3); r.E('lava',(x*1.5+d*.4,-14.6,6.4+z+d*.4),(1.0,1.3,.9),b=1.2,lit=True,liga=.2)
    for s in(-1,1):   # as asas, de três fileiras de cacos
        r.push((s*6.0,.6,18.6),(.10,-s*(.20+v*.95+(.10*sin(ph*2)*w)),s*.12))
        with r.membro():
            r.E('red',(s*2.4,-.6,-2.0),(3.6,3.4,4.6),liga=1.4)
            for k,(L,c) in enumerate(((13.0,'lava'),(12.0,'must'),(10.4,'rose'),(8.6,'red'))): a=.18+k*.30; r.C(c,(s*2.4,-1.2-k*.3,-2.6),(s*(2.4+L*sin(a)),-3.0-k*.4,-2.6-L*cos(a)),2.0,.7,bright=.35,liga=1.0,tex=None)
        r.P('gold',(s*2.2,1.6,.6),(3.4,2.4,1.1),sobre='red',b=.4); r.pop()
    r.push((0,5.8,26.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.2,5.8,5.8]); r.E('red',(0,0,0),R,lit=True,b=.4,liga=3.5); r.P('cream',(0,3.6,-1.4),(5.0,4.0,3.4),sobre='red',b=.3); r.C('gold',(0,4.6,-.8),(0,8.6,-2.4 if not GESTO.get('boca') else -1.4),1.9,.4,bright=.3,liga=.8)
    [r.C(c,(x*.5,-.6,4.4),(x*1.5+sin(t+x)*.3,-3.6,10.6+h),1.4,.35,bright=.5,liga=.6) for x,h,c in((-3.0,0,'rose'),(-1.5,2.0,'must'),(0,3.2,'lava'),(1.5,2.0,'must'),(3.0,0,'rose'))]; [r.E('gold',(x*1.5,-3.6,10.8+h),1.1,b=.6,liga=.2) for x,h in((-3.0,0),(0,3.2),(3.0,0))]; carinha(r,R,'ouro',.60,.10); r.pop(); r.pop(); return r
def maresia(ph=0,w=1,t=0):   # Maresia (Água): cavalo-marinho de quatro patas, com crina de onda que nunca quebra, chifre de concha e cauda de véu
    r=Rig(.98); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); c=[np.array([sin(ph+a*3)*2.4*a*w+sin(t+a*2)*.9*a,-5.0-a*11.0,10.4-a*3.0+a*a*6.4]) for a in np.linspace(0,1,7)]
    with r.membro(): [r.C('cob',c[i],c[i+1],4.6-.50*i,4.6-.50*(i+1),bright=.1) for i in range(6)]
    with r.membro(): [r.C('cyan',c[6],c[6]+np.array([x,-6.4+abs(x)*.4,z+sin(t*1.2+x)*.7]),2.0,.4,bright=.5,liga=1.8) for x,z in((-5.6,3.0),(-3.0,6.4),(0,8.0),(3.0,6.4),(5.6,3.0))]
    quatro(r,b,ph,w,'cob','porc',4.2,5.0,9.2,2.6,1.6,2.0,5.4,2.0,meia=1.6,dedos=2); r.push((0,0,b)); esc=lambda u:.5*np.sin(u[...,1]*14)*np.sin(u[...,2]*14); lombo(r,'cob',[((0,-4.4,11.4),(5.4,5.6,5.2)),((0,.6,12.0),(5.8,5.6,5.6)),((0,4.8,14.6),(4.8,4.2,5.4))],5,tex=esc); r.P('porc',(0,3.0,8.8),(4.8,9.0,4.6),sobre='cob',b=.2,tex=bands(9,.45)); r.C('cob',(0,5.2,16.0),(0,7.2,22.0),4.4,3.6)
    for i in range(7):   # a crina: uma onda com espuma na ponta
        u_=i/6; y=6.4-u_*12.0; z=29.0-u_*12.6; d=sin(t*1.3+i*.8)*.7+sin(ph+i)*.7*w
        with r.membro(): r.C('cyan',(0,y,z-2.0),(d*.4,y-4.4,z+3.6+d*.3),2.6-.18*i,1.3,bright=.3,liga=2.0); r.E('wool',(d*.4,y-5.2,z+4.0+d*.3),(1.9-.1*i,1.7,1.5),b=.4,lit=True,liga=.8); r.E('wool',(d*.4+1.4*(-1)**i,y-4.4,z+3.0),(1.1,1.1,1.0),b=.4,lit=True,liga=.6)
    [r.E('porc',(s*4.6,4.2,15.6),(2.6,3.0,3.2),tex=strands(7,.7),liga=.5,b=.3) for s in(-1,1)]; [r.E('gold',(s*5.2,6.0,15.0),(.9,.9,.9),liga=.2,b=.6) for s in(-1,1)]
    r.push((0,8.6,25.0),(sin(ph*2)*.05*w+GESTO.get('cab',0)-.10,0,0)); R=np.array([5.8,5.4,5.4]); r.E('cob',(0,0,0),R,lit=True,b=.3,liga=4); r.E('cob',(0,5.2,-2.2),(3.4,4.4,2.9),lit=True,b=.35,liga=3); r.P('porc',(0,7.4,-3.2),(3.6,3.6,2.4),sobre='cob',b=.3); r.eye((0,9.2,-2.8),(0,1,-.1),'smile'); [r.E('boot',(s*1.2,9.2,-1.2),(.5,.4,.4),liga=.1) for s in(-1,1)]
    P_=[np.array([.5*sin(i*1.1),1.6+i*.5,4.0+i*1.9]) for i in range(6)]; [r.C('must' if i%2 else 'cream',P_[i],P_[i+1],1.7-.24*i,1.7-.24*(i+1),bright=.4,liga=.3) for i in range(5)]   # o chifre de concha, em espiral
    for s in(-1,1): orelha(r,s,(3.4,-.6,3.2),(7.4,-1.8,7.4),'cyan','rose',1.9,.5); [r.C('cyan',(s*4.8,-1.0,.4),(s*(8.6+j),-3.0,-1.0-j*1.6+sin(t+j)*.4),1.2,.3,bright=.5,liga=.8) for j in(0,1)]
    carinha(r,R,'doce',.62,.10); r.pop(); r.pop(); return r
def trovaurora(ph=0,w=1,t=0):   # Trovaurora (Céu): meio carneiro, meio dragão de nuvem; galhada de raio e a aurora boreal presa no rabo
    r=Rig(.98); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0); fl=sin(t*4); cor=('leaf','cyan','lav','rose')
    for j,x in enumerate((-4.2,-1.4,1.4,4.2)):   # as fitas da aurora
        P_=[np.array([x*(1+a*.9)+sin(t*.9+a*4+j)*1.4*a+sin(ph+a*3+j)*1.6*a*w,-6.0-a*14.0,13.0+sin(a*5+t*.8+j*.7)*2.4*a+a*5.0]) for a in np.linspace(0,1,7)]
        with r.membro(): [r.C(cor[j],P_[i],P_[i+1],1.9-.12*i,1.9-.12*(i+1),bright=.5+.1*i,liga=1.0) for i in range(6)]
    quatro(r,b,ph,w,'navy','gold',4.4,4.8,8.6,2.7,1.7,2.0,5.2,1.9,meia=1.2,dedos=2); r.push((0,0,b)); lombo(r,'navy',[((0,-4.0,10.6),(5.6,5.6,5.2)),((0,1.4,11.4),(6.0,5.6,5.6)),((0,5.2,13.8),(4.8,4.0,4.8))],5); r.P('lav',(0,2.0,7.6),(4.8,9.0,3.8),sobre='navy',b=.4,tex=bands(8,.4)); [r.P('ouro' if False else 'gold',(s*5.4,y,z),(.9,1.4,2.2),(.5*s,0,0),sobre='navy',b=.9) for s in(-1,1) for y,z in((-3.6,12.0),(-1.0,10.4))]
    for x,y,z,q in((0,-6.0,16.0,4.2),(-4.4,-3.6,15.6,3.7),(4.4,-3.6,15.6,3.7),(0,-1.4,17.4,4.4),(-4.8,1.4,16.2,3.6),(4.8,1.4,16.2,3.6),(0,4.0,18.4,4.0),(-4.0,5.4,15.4,3.2),(4.0,5.4,15.4,3.2)): r.E('wool',(x,y,z+sin(t+x)*.2),(q,q*.95,q*.86),tex=fur(6,.5),lit=True,b=.15,liga=1.8)
    r.C('gold',(0,7.6,15.0),(1.8,8.6,12.4),1.0,.8,bright=.8+.3*fl,liga=.2); r.C('gold',(1.8,8.6,12.4),(-.6,9.0,12.0),.8,.8,bright=.8+.3*fl,liga=.2); r.C('gold',(-.6,9.0,12.0),(1.0,9.4,8.8),.8,.2,bright=.8+.3*fl,liga=.2)
    r.push((0,8.6,21.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.4,5.8,5.6]); r.E('navy',(0,0,0),R,lit=True,b=.4,liga=4); r.E('navy',(0,4.8,-1.8),(4.0,4.4,3.0),lit=True,b=.4,liga=3); r.P('lav',(0,7.0,-2.8),(4.0,3.6,2.6),sobre='navy',b=.6); r.E('boot',(0,8.8,-.4),(1.3,.8,.8),liga=.2); r.eye((0,8.8,-2.6),(0,1,-.1),'smile'); [r.E('wool',(x,-.6,4.8+h),(q,q*.9,q*.8),tex=fur(6,.5),lit=True,b=.2,liga=1.4) for x,h,q in((-2.6,0,2.8),(2.6,0,2.8),(0,1.4,3.0))]
    for s in(-1,1):   # a galhada de raio
        P_=[np.array([s*2.6,-1.0,5.0]),np.array([s*6.4,-2.2,8.4]),np.array([s*5.4,-2.4,10.6]),np.array([s*10.0,-3.4,15.0])]
        with r.membro(): [r.C('gold',P_[i],P_[i+1],1.5-.32*i,1.5-.32*(i+1),bright=.5+.3*fl*(i==2),liga=.4) for i in range(3)]; r.C('gold',P_[1],P_[1]+np.array([s*4.0,1.0,.6]),1.0,.2,bright=.6,liga=.4); r.C('gold',P_[2],P_[2]+np.array([-s*1.4,.6,4.4]),.9,.2,bright=.6,liga=.4)
        orelha(r,s,(5.0,-.8,1.6),(9.6,-1.4,-.6),'navy','lav',1.9,.6)
    carinha(r,R,'ouro',.60,.12); r.pop(); r.pop(); return r
def vulcasco(ph=0,w=1,t=0):   # Vulcasco (Terra): um vulcãozinho com pernas. O casco de basalto racha em lava, e a cratera solta fumaça quando ele ri
    r=Rig(.90); b=abs(sin(ph))*.8*w+(sin(t)*.3 if not w else 0); fl=sin(t*3); g=.6+.4*sin(t*1.3); rach=lambda u:-1.8*((np.abs(np.sin(np.arctan2(u[...,0],u[...,1])*4+u[...,2]*5))<.13)&(u[...,2]<.8))
    quatro(r,b,ph,w,'clay','basalt',6.0,5.6,6.6,3.4,2.7,3.0,4.4,1.5,meia=1.8,garra='gold'); 
    with r.membro(): r.C('clay',(0,-8.6,7.0+b),(sin(ph)*1.4*w,-14.0,4.6+b+sin(t)*.4),3.2,1.9); r.E('basalt',(sin(ph)*1.4*w,-15.0,4.8+b),(2.8,2.8,2.6),liga=.4,b=.4); [r.C('gold',(sin(ph)*1.4*w+x,-15.6,5.0+b),(sin(ph)*1.4*w+x*2.2,-17.6,6.6+b),1.0,.2,bright=.4,liga=.2) for x in(-1.4,0,1.4)]
    r.push((0,0,b)); r.E('clay',(0,.4,7.6),(8.0,9.0,4.8)); r.P('must',(0,2,4.4),(7.2,9,2.8),sobre='clay',b=.2)
    r.E('basalt',(0,-1.4,9.4),(10.6,10.8,9.6),clip=[((0,0,-1),0)],tex=rach,b=.25,liga=.5); [r.P('lava',(10.4*sin(a),-1.4+10.4*cos(a),11.5),(1.0,1.0,6.4),sobre='basalt',b=.9*g+.3) for a in np.arange(8)*pi/4+.35]; r.E('gold',(0,-1.4,9.4),(11.2,11.4,1.4),liga=.4,b=.1)
    r.C('basalt',(0,-1.8,17.0),(0,-2.0,21.6),6.2,4.4,bright=.35,liga=1.6); r.E('gold',(0,-2.0,21.8),(4.9,4.8,1.0),liga=.3,b=.3); r.E('lava',(0,-2.0,22.2),(3.7,3.6,1.7),b=1.1,lit=True,liga=.2); r.C('lava',(-.8,-2.0,22.6),(-1.6+fl*.5,-2.4,27.4+fl),1.7,.3,bright=1.1,liga=.8); r.C('lava',(1.2,-1.6,22.6),(2.2+fl*.3,-2.0,25.6-fl*.6),1.2,.2,bright=1.2,liga=.8); [r.C('lava',(x,y,21.6),(x*1.7,y*1.35,16.0),1.1,.5,bright=.9,liga=.3) for x,y in((3.6,1.8),(-3.8,1.4))]
    for s in(-1,1):
        for y,z in((3.4,13.4),(-1.6,15.0),(-6.4,13.4)): r.C('gold',(s*8.4,y,z),(s*12.2,y-.8,z+3.4),1.7,.3,bright=.3,liga=.5)
    r.push((0,10.2,12.6),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); r.C('clay',(0,-5.0,-3.0),(0,-1.0,-1.0),4.6,4.6); R=np.array([7.2,6.4,6.0]); r.E('clay',(0,0,0),R,lit=True,b=.25,liga=4); lombo(r,'clay',[((0,4.0,-2.0),(5.4,4.2,3.4))],3.5,lit=True,b=.25); r.P('must',(0,5.8,-3.6),(5.8,4.6,2.8),sobre='clay',b=.3); r.eye((0,8.0,-2.6),(0,1,-.1),'smile'); r.E('basalt',(0,.4,4.0),(6.4,5.8,3.4),liga=.6,b=.45,tex=rach); r.E('lava',(0,5.2,3.8),(1.5,1.2,1.3),b=1.1,lit=True,liga=.2); [r.C('gold',(s*3.4,2.0,5.4),(s*5.4,3.0,10.4),1.5,.3,bright=.4,liga=.5) for s in(-1,1)]; r.C('gold',(0,6.8,-.6),(0,9.4,2.6),1.4,.3,bright=.4,liga=.5); carinha(r,R,'calmo',.60,.04); r.pop(); r.pop(); return r
def matriarvo(ph=0,w=1,t=0):   # Matriarvo (Folha): urso-árvore que carrega uma mata pequena nas costas; os galhos dão flor quando alguém ganha a luta
    r=Rig(.86); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); casca=lambda u:.8*np.sin(u[...,0]*11+2*np.sin(u[...,2]*4))*np.cos(u[...,2]*3); quatro(r,b,ph,w,'brown','leaf',5.8,5.6,8.4,3.5,2.6,3.0,5.0,1.7,meia=2.2,garra='cream')
    r.push((0,0,b)); lombo(r,'brown',[((0,-4.8,11.0),(7.2,6.8,6.6)),((0,1.2,12.0),(7.8,6.8,7.4)),((0,5.8,13.6),(6.4,4.8,6.4))],6,tex=casca); r.P('cream',(0,4.0,7.6),(5.4,9,4.6),sobre='brown',b=.1); [r.E('green',(x,y,z),(q*1.3,q*1.2,q*.8),tex=fur(9,.5),b=.2,liga=1.2) for x,y,z,q in((-6.2,-4.4,15.4,3.2),(6.2,-4.4,15.4,3.2),(-6.6,1.6,16.2,3.0),(6.6,1.6,16.2,3.0),(0,5.6,18.6,3.4),(0,-8.4,14.6,3.4))]
    for x,y,h,q,cs in((0,-3.0,30.0,6.4,'leaf'),(-6.2,-4.6,25.4,4.7,'green'),(6.2,-4.6,25.4,4.7,'green'),(0,-8.8,24.4,4.4,'green')):   # a mata: troncos e copas
        v=sin(t+x)*.4+sin(ph+x)*.6*w
        with r.membro(): r.C('boot',(x*.7,y,15.0),(x+v,y,h-q*.5),1.9,1.3,bright=.3); [r.E(cs,(x+v+q*.62*sin(a),y+q*.55*cos(a),h+dz),(q*.72,q*.68,q*.58),tex=fur(7,.8),b=.15+.25*(dz>0),liga=1.0,lit=True) for a,dz in((0,0),(2.1,0),(4.2,0),(1.0,q*.62))]
        [r.E(k_,(x+v+q*.95*sin(a),y+q*.90*cos(a),h+q*e),1.25,b=.5,lit=True,liga=.2) for a,e,k_ in((.4,.2,'pink'),(2.0,.5,'cream'),(-1.0,.35,'pink'),(3.4,.1,'cream'),(-.2,.9,'pink'))]
    r.push((0,10.4,17.0),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([7.6,6.6,6.4]); r.E('brown',(0,0,0),R,lit=True,b=.25,liga=4.5); focinho(r,'brown',(0,5.6,-1.8),(3.8,3.4,2.8),claro='cream',nz=1.1); r.E('leaf',(0,1.4,4.4),(5.8,5.0,2.2),tex=fur(8,.5),b=.3,liga=1.0); r.E('gold',(0,6.0,3.6),(1.4,1.0,1.4),liga=.2,b=.5)
    for s in(-1,1): 
        orelha(r,s,(4.6,-.4,3.8),(7.2,-.6,7.2),'brown','cream',2.6,2.0); P_=[np.array([s*2.6,-1.6,5.4]),np.array([s*5.8,-2.6,10.0]),np.array([s*9.6,-2.4,13.4])]
        with r.membro(): [r.C('boot',P_[i],P_[i+1],1.4-.35*i,1.4-.35*(i+1),bright=.5,liga=.4) for i in range(2)]; r.C('boot',P_[1],P_[1]+np.array([s*.2,0,5.4]),1.0,.4,bright=.5,liga=.4); [r.E('leaf',q_,(1.9,1.7,1.4),tex=fur(8,.6),b=.5,lit=True,liga=.4) for q_ in(P_[2],P_[1]+np.array([s*.2,0,6.0]))]
    carinha(r,R,'calmo',.58,.08); r.pop(); r.pop(); return r
def estelume(ph=0,w=1,t=0):   # Estelume (Luz): a lanterna virou céu. Flutua com seis asas finas, coroa de estrelas e um vestido de noite que acaba em faíscas (voa)
    r=Rig(1.00); k=ph if w else t; h=9.0+sin(k)*1.3; g=.5+.5*sin(t*1.5); fl=sin(k*2)*.16+GESTO.get('asa',0)*.45; ceu=lambda u:1.6*((np.sin(u[...,0]*17+u[...,2]*7)*np.sin(u[...,2]*19+u[...,1]*5))>.86); r.push((0,0,h),(-.08*w,sin(ph)*.05*w,0))
    for s in(-1,1):
        for j,(z,L,a,c) in enumerate(((13.0,14.5,.62,'porc'),(10.4,13.0,.02,'lav'),(7.6,10.5,-.52,'rose'))):
            r.push((s*3.0,-3.4,z),(.16,-s*(a+fl*(1-.3*j)),-s*.22))
            with r.membro(): r.E(c,(s*L*.56,0,0),(L*.56,.9,3.9-.5*j),(0,0,s*.05),tex=lambda u:-1.3*(np.abs(np.sin(u[...,0]*6))<.14)-1.0*(np.hypot(u[...,0],u[...,2])>.90),lit=True,b=.3,liga=.4); r.E('gold',(s*L*1.02,.4,0),(1.2,1.0,1.2),b=.8,lit=True,liga=.3); r.P('glow',(s*L*.70,0,0),(L*.18,2,1.7),sobre=c,b=.9)
            r.pop()
    saia(r,'navy',8.0,4.6,-1.6,7.6,tex=ceu,b=.25,ph=ph,w=w*.6); [r.E('glow',(7.4*sin(a),7.2*cos(a),-2.0+sin(t*2+a*3)*.6),1.05,b=1.0+.4*sin(t*2+a),lit=True,liga=.2) for a in np.arange(9)*2*pi/9]
    [r.C('glow',(3.6*sin(a),3.4*cos(a),-2.0),(3.0*sin(a+.4),2.8*cos(a+.4),-5.4+sin(t*1.6+a)*.8),.9,.15,bright=.8,liga=.3) for a in np.arange(5)*2*pi/5]
    lombo(r,'lav',[((0,0,8.4),(4.8,4.4,3.6)),((0,.2,11.6),(4.6,4.0,3.6))],3); r.E('gold',(0,0,8.6),(5.2,4.8,1.0),liga=.3,b=.3); r.E('glow',(0,3.6,11.4),(2.1,1.6,2.1),b=1.0+.5*g,lit=True,liga=.3); [r.C('gold',(s*2.0,3.6,13.4),(0,4.6,11.4),.5,.5,bright=.5,liga=.2) for s in(-1,1)]
    bracos(r,4.4,12.8,'lav','cream',ph,.35*w,L=7.4,ru=1.6,rd=1.2,hr=1.5,abre=.55,punho='gold'); r.push((0,1.6,19.8),(sin(ph*2)*.04*w+GESTO.get('cab',0),0,sin(t*.6)*.04)); R=np.array([7.4,6.8,6.6]); r.E('lav',(0,0,0),R,lit=True,b=.45,liga=1.6,tex=fur(8,.25)); r.P('cream',(0,4.2,-1.4),(6.2,4.6,4.6),sobre='lav',b=.4); r.eye((0,6.8,-2.6),(0,1,-.15),'smile')
    [r.E('gold',(6.6*sin(a),6.0*cos(a),4.0),(1.5,1.3,.9),liga=.4,b=.3) for a in np.arange(10)*pi/5]; [r.C('gold',(5.6*sin(a),5.0*cos(a),4.4),(6.2*sin(a),5.6*cos(a),9.4+q),1.0,.2,bright=.5,liga=.4) for a,q in((0,3.0),(.8,1.0),(-.8,1.0),(1.7,0),(-1.7,0),(2.7,0),(-2.7,0))]
    [r.E('glow',(8.6*sin(a+t*.35),7.8*cos(a+t*.35),12.6+sin(t+a*2)*.7),(1.2,1.2,1.2),b=1.1,lit=True,liga=.1) for a in np.arange(5)*2*pi/5]; r.E('glow',(0,5.4,8.6),(1.5,1.1,1.5),b=1.2,lit=True,liga=.2)
    for s in(-1,1): P_=[np.array([s*2.6,3.0,5.6]),np.array([s*5.0,4.4,9.4]),np.array([s*8.6,4.6,10.4+sin(t+s)*.5])]; [r.C('lav',P_[i],P_[i+1],.9-.2*i,.9-.2*(i+1),bright=.8,liga=.3) for i in range(2)]; r.E('glow',P_[2],1.4,b=1.0,lit=True,liga=.2)
    carinha(r,R,'doce',.46,.04); r.pop(); r.pop(); return r
