# ── A TORRE AFUNDADA ── quatro bichos do farol, o chefe (Miúdo, que a cidade chama de O Afogado) e o segredo (Nanquim). Carregado por gente.py
def escafolume(ph=0,w=1,t=0):   # Escafolume: o Axolume que achou um escafandro. A 2ª evolução de Água: elmo de cobre aberto, ombreiras, cinto de chumbo e um farolete na ponta da cauda
    r=Rig(1.02); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); reb=lambda u:.7*(np.abs(np.sin(np.arctan2(u[...,0],u[...,1])*5))<.18)*(np.abs(u[...,2])<.25); c=[np.array([sin(ph+a*3)*2.8*a*w+sin(t+a*2)*.8*a,-4.0-a*13.0,7.0-a*2.2+a*a*8.0]) for a in np.linspace(0,1,8)]
    with r.membro(): [r.C('blue',c[i],c[i+1],4.6-.46*i,4.6-.46*(i+1)) for i in range(7)]
    with r.membro(): [r.E('cyan',c[i]+np.array([0,0,2.6]),(.9,2.6,4.1-.35*i),(-.25,0,0),b=.4,liga=1.2,lit=True) for i in range(1,6)]
    r.E('gold',c[7],(2.6,2.6,2.2),liga=.4,b=.2); r.E('glow',c[7]+np.array([0,-1.2,1.4]),(2.4,2.4,2.8),b=1.2+.4*sin(t),lit=True,liga=.4)
    quatro(r,b,ph,w,'blue','cyan',4.4,4.6,6.6,2.7,1.8,2.2,5,1.7,meia=1.1,garra='porc'); r.push((0,0,b)); lombo(r,'blue',[((0,-4.0,8.4),(5.6,5.4,5.0)),((0,1.0,9.2),(6.2,5.8,5.6)),((0,5.0,10.6),(5.0,4.2,4.6))],5); r.P('porc',(0,1.0,4.8),(5.2,10,3.8),sobre='blue',b=.2); [r.P('cyan',(x,y,z),q,sobre='blue',b=.9) for x,y,z,q in((-4.8,-4.4,10.8,1.5),(5.0,-4.0,10.6,1.6),(0,-6.4,12.6,1.6))]
    r.E('boot',(0,-1.8,8.8),(6.6,1.6,5.8),liga=.3); [r.E('gray',(s*3.4,-1.6,14.2),(1.8,2.1,1.5),liga=.3,b=.3) for s in(-1,1)]; [r.E('gold',(s*5.6,2.6,12.6),(3.6,4.0,3.0),(0,s*.5,0),clip=[((0,0,-1),.2)],liga=.4,b=.1,tex=reb) for s in(-1,1)]
    r.push((0,8.4,15.0),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,sin(t)*.03)); R=np.array([8.4,7.0,6.2]); r.E('blue',(0,0,0),R,lit=True,b=.3,liga=4.5); lombo(r,'blue',[((-3.6,2.4,-2.2),(4.0,4.2,3.2)),((3.6,2.4,-2.2),(4.0,4.2,3.2))],3.5,lit=True,b=.3); r.P('porc',(0,4.6,-5.0),(8.4,6.4,3.4),sobre='blue',b=.3); r.eye((0,7.0,-2.5),(0,1,-.15),'smile')
    r.E('gold',(0,-1.8,1.4),(9.8,7.6,8.8),clip=[((0,.86,-.5),.34)],liga=.3,b=.1,tex=reb); r.E('gold',(0,1.4,4.6),(8.4,1.4,6.4),(-.9,0,0),liga=.3,b=.6); r.E('ferrugem',(0,-1.8,10.0),(2.2,2.2,1.4),liga=.3,b=.6); r.E('glow',(0,3.2,9.2),(1.8,1.6,1.8),b=1.0,lit=True,liga=.3); [r.E('gold',(s*9.2,-1.6,1.2),(1.5,3.0,3.0),liga=.3,b=.4) for s in(-1,1)]
    for s in(-1,1):
        n=np.array([s*.58,.80,.10]); r.eye(n*R,n,'doce'); n=np.array([s*.84,.52,-.26]); r.eye(n*R,n,'blush')
        for k,(z,q) in enumerate(((5.0,10.6),(.6,12.4),(-3.2,10.4))):
            d=sin(t*1.2+k*1.3)*.8; A_,B_=np.array([s*8.4,-2.6,z*.8]),np.array([s*(q+2.4),-6.0-k*1.0,z*1.7+2.6+d])
            with r.membro(): r.C('cob',A_,B_,1.7,.6); [r.E('cyan' if k%2 else 'porc',A_*(1-j)+B_*j+np.array([s*.5,-.6,h_*.62]),(1.0,.9,1.8),b=1.0+.4*sin(t+k),lit=True,liga=.7) for j in(.5,.78,1.0) for h_ in(2.4,-2.2)]
    r.pop(); r.pop(); return r
def jacandeia(ph=0,w=1,t=0):   # Jacandeia: o Jacandil que comeu óleo de farol. A 2ª evolução de Fogo: crista de velas, juba de brasa, couraça de telha e rabo de candelabro
    r=Rig(.98); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); fl=sin(t*3+ph*2); esc=lambda u:.55*np.sign(np.sin(u[...,0]*10)*np.sin(u[...,1]*9+u[...,2]*5)); c=[np.array([sin(ph+a*2.6)*2.6*a*w+sin(t+a*2)*.6*a,-5.0-a*11.0,7.4-a*2.4+a*a*12.0]) for a in np.linspace(0,1,7)]
    with r.membro(): [r.C('red',c[i],c[i+1],4.8-.50*i,4.8-.50*(i+1)) for i in range(6)]
    F_=c[-1]; r.C('gold',F_+np.array([-4.2,0,1.0]),F_+np.array([4.2,0,1.0]),.9,.9,bright=.3,liga=.3)
    for x,h in((-4.2,0),(0,2.0),(4.2,0)): q=F_+np.array([x,0,1.4+h]); r.E('gold',q,(1.7,1.7,.8),liga=.3); r.E('lava',q+np.array([0,0,2.6]),(1.9,1.8,2.9),b=.9,lit=True,liga=.3); r.C('lava',q+np.array([0,0,3.6]),q+np.array([fl*.6,-.3,8.4+fl*.5]),1.5,.2,bright=1.0,liga=1.2); r.E('glow',q+np.array([0,.6,2.4]),(1.1,1.4,1.7),b=1.6,lit=True,liga=.3)
    quatro(r,b,ph,w,'red','basalt',4.8,4.9,6.4,3.0,2.1,2.4,4.8,1.6,meia=1.2,garra='gold'); r.push((0,0,b)); lombo(r,'red',[((0,-4.2,8.6),(5.8,5.6,5.2)),((0,1.6,9.6),(6.2,5.8,5.7))],5,tex=esc); r.P('must',(0,2.0,5.0),(4.6,9.8,4.2),sobre='red',tex=bands(9,.5))
    [r.E('basalt',(0,y,11.2-abs(y+1)*.16),(6.0-abs(y+1)*.12,2.7,4.4),(-.2,0,0),liga=.35,b=.4) for y in(-6.2,-2.9,.4)]; [r.P('lava',(0,y-1.5,13),(7,.5,6),sobre='basalt',b=.8+.4*fl) for y in(-6.2,-2.9,.4)]
    for y,h in((-5.6,3.2),(-2.4,4.4),(.8,3.6)): r.C('cream',(0,y,14.4),(0,y-.3,14.4+h),1.6,1.5,bright=.3,liga=.4); r.E('lava',(0,y-.3,16.8+h),(1.3,1.3,2.2),b=1.0,lit=True,liga=.2); r.C('lava',(0,y-.3,17.6+h),(fl*.6,y-.8,21.6+h+fl*.5),1.0,.15,bright=1.2,liga=.8)
    r.push((0,7.6,15.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([7.4,6.4,5.8]); a_=.24 if GESTO.get('boca') else .04
    for a,L in((-1.5,6.0),(-1.0,7.4),(-.5,8.2),(0,8.8),(.5,8.2),(1.0,7.4),(1.5,6.0)): r.C('lava',(6.2*sin(a),-1.6,4.4*cos(a)+.6),((6.2+L*.8)*sin(a)+fl*.4,-5.6,(4.4+L)*cos(a)+1.0+fl*.3),2.6,.3,bright=.4,liga=1.4)
    r.E('red',(0,0,0),R,lit=True,b=.25,liga=4,tex=esc); r.E('red',(0,7.0,-.8),(4.9,7.2,2.6),lit=True,b=.3,liga=3.5); r.E('red',(0,12.2,.4),(3.2,2.7,2.1),lit=True,b=.4,liga=2.5); r.push((0,1.0,-3.2),(-a_,0,0)); r.E('must',(0,5.8,-.4),(4.7,7.0,1.8),b=.1,liga=1.2); r.pop(); r.E('basalt',(0,3.0,3.4),(4.2,5.4,2.2),(.2,0,0),liga=.6,b=.5); r.E('glow',(0,5.6,4.6),(1.3,1.5,1.0),b=1.2,lit=True,liga=.2)
    for s in(-1,1): r.E('boot',(s*1.4,14.3,1.6),(.6,.5,.4),liga=.1); r.E('red',(s*4.0,1.8,4.4),(2.9,2.9,2.8),lit=True,b=.3,liga=1.6); n=np.array([s*.42,.88,.16]); r.eye(np.array([s*4.0,1.8,4.2])+n*2.9,n,'ouro'); r.C('gold',(s*4.6,.4,6.4),(s*7.0,-1.6,11.0),1.4,.3,bright=.4,liga=.6); [r.C('porc',(s*x,y,-2.2),(s*x*1.02,y+.2,-4.6),.8,.2,bright=.8,liga=.1) for x,y in((3.7,6.4),(3.4,9.4),(2.3,12.4))]
    r.pop(); r.pop(); return r
def caramparina(ph=0,w=1,t=0):   # Caramparina: caranguejo-eremita que trocou a concha por uma lamparina. Muito orgulhoso da casa nova
    r=Rig(1.06); b=abs(sin(ph))*1.0*w+(sin(t)*.3 if not w else 0); fl=sin(t*3+ph)
    for x in(-1,1):
        for j,(y,k) in enumerate(((2.6,0),(-.6,pi),(-3.6,0))):
            a=vai(ph+k+(0 if x>0 else pi))*2.4*w; l=max(0,cos(ph+k+(0 if x>0 else pi)))*1.6*w
            with r.membro(): r.C('coral',(x*3.8,y,5.4+b),(x*8.4,y+a*.5,6.6+b*.5+l),1.7,1.3); r.C('coral',(x*8.4,y+a*.5,6.6+b*.5+l),(x*9.8,y+a,1.0+l),1.3,.5); r.E('cream',(x*8.4,y+a*.5,6.6+b*.5+l),1.5,liga=.8,b=.1)
    r.push((0,0,b)); r.E('coral',(0,2.6,6.4),(6.2,5.6,4.2),liga=3); r.P('cream',(0,4.4,3.6),(5.4,6,2.6),sobre='coral')
    # a lamparina nas costas: base de latão, bojo de vidro com a chama, a chaminé e a argola
    r.push((0,-3.2,6.0),(-.20,0,sin(ph)*.05*w)); r.E('gold',(0,0,0),(7.2,6.8,2.4),liga=.6,b=.1); r.E('ferrugem',(0,0,2.0),(5.6,5.4,1.2),liga=.4,b=.8); r.E('glow',(0,0,8.4),(7.0,6.6,6.8),lit=True,b=.35+.2*fl,liga=.4,tex=bands(5,.35)); r.E('lava',(0,3.2,7.6),(2.8,3.6,4.2),b=1.0+.3*fl,lit=True,liga=.5); r.C('lava',(0,4.4,9.0),(fl*.5,4.2,13.2),1.7,.2,bright=1.6,liga=1); [r.C('gold',(5.9*sin(a),5.6*cos(a),2.4),(4.0*sin(a),3.8*cos(a),14.4),.62,.62,bright=.5,liga=.15) for a in(.95,-.95,2.3,-2.3)]; r.E('gold',(0,0,15.0),(4.8,4.6,1.7),liga=.3,b=.3); r.E('teal',(0,0,17.0),(3.8,3.6,2.8),clip=[((0,0,-1),0)],liga=.3,b=.4); r.E('gold',(0,0,20.0),(1.4,1.4,1.2),liga=.3,b=.5); r.C('gold',(-2.4,0,20.2),(0,0,23.4),.6,.6,bright=.4,liga=.4); r.C('gold',(2.4,0,20.2),(0,0,23.4),.6,.6,bright=.4,liga=.4); r.pop()
    for s in(-1,1):   # a pinça grande e a pequena
        g=1.0 if s>0 else .74; m_=GESTO.get('mao',{}).get(s,(0,0)); k_=GESTO.get('asa',0)*.4+.18+.08*sin(t+s); C_=np.array([s*8.0,8.6+m_[0]*.7,6.8+m_[1]*.7+sin(ph+s)*.5*w])
        with r.membro(): r.C('coral',(s*4.6,4.4,6.6),(s*7.8,6.2+m_[0]*.4,6.4+m_[1]*.5),1.9,1.7); r.E('coral',C_,(3.5*g,4.1*g,3.4*g),lit=True,b=.2,liga=1.4); r.C('cream',C_+np.array([s*.9*g,2.6*g,1.4*g]),C_+np.array([s*(.2-k_*2)*g,7.4*g,(3.2+k_*3)*g]),1.9*g,.4,bright=.1,liga=1.4); r.C('cream',C_+np.array([-s*.9*g,2.6*g,-.8*g]),C_+np.array([-s*(1.0+k_)*g,6.8*g,(-.2-k_*2)*g]),1.6*g,.4,bright=.1,liga=1.4)
    r.push((0,6.4,9.6),(GESTO.get('cab',0)*.7,0,0)); R=np.array([5.4,4.8,4.4]); r.E('coral',(0,0,0),R,lit=True,b=.3,liga=3); r.P('cream',(0,3.4,-3.0),(4.8,4.0,2.4),sobre='coral',b=.2); r.eye((0,4.9,-1.4),(0,1,-.1),'smile')
    for s in(-1,1): d=sin(t+s)*.3; r.C('coral',(s*2.2,.6,2.6),(s*3.0,1.6,6.6+d),1.3,1.1,bright=.2); r.E('cream',(s*3.1,1.8,7.6+d),(2.6,2.4,2.7),lit=True,b=.4,liga=.6); n=np.array([s*.10,.98,.06]); r.eye(np.array([s*3.1,1.8,7.6+d])+n*2.6,n,'doce'); r.C('red',(s*1.6,3.6,2.0),(s*5.6,7.6,6.0+d),.5,.25,bright=.6,liga=.3); n=np.array([s*.80,.56,-.16]); r.eye(n*R,n,'blush')
    r.pop(); r.pop(); return r
def medulume(ph=0,w=1,t=0):   # Medulume: água-viva que flutua no ar úmido da torre e acende quando fica contente (voa)
    r=Rig(1.10); k=ph if w else t; h=12.0+sin(k)*1.6; q=1+.07*sin(k*2); r.push((0,0,h),(-.10*w,sin(ph)*.05*w,0)); nerv=lambda u:-.9*(np.abs(np.sin(np.arctan2(u[...,0],u[...,1])*4))<.16)*(u[...,2]<.75)
    for i in range(8):   # os tentáculos, em ondas
        a=i*pi/4+.2; m_=GESTO.get('mao',{}).get(1 if sin(a)>0 else -1,(0,0)) if cos(a)>.2 else (0,0); P_=[np.array([sin(a)*(4.6-j*.45)+sin(k*1.4+j*.9+i)*.7*(j>0)*j*.5,cos(a)*(4.2-j*.35)-1.6*w*j*.3+m_[0]*j*.16,2.6-j*2.5+m_[1]*j*.12]) for j in range(5)]
        with r.membro(): [r.C('lav' if i%2 else 'rose',P_[j],P_[j+1],1.25-.22*j,1.25-.22*(j+1),bright=.5) for j in range(4)]; r.E('glow' if i%2 else 'cyan',P_[4],1.1,b=1.0+.5*sin(t*2+i),lit=True,liga=.3)
    for s in(-1,1):   # os dois babados de renda da frente
        P_=[np.array([s*(1.6+.4*sin(k+j)),1.6+.3*j,2.4-j*2.2]) for j in range(4)]
        with r.membro(): [r.E('porc',P_[j],(1.8-.3*j,1.0,1.6),b=.5,lit=True,liga=1.0) for j in range(4)]
    r.E('glow',(0,.4,6.0),(4.8,4.6,4.2),lit=True,b=1.0+.4*sin(t*1.6),liga=.4); r.E('lav',(0,0,6.6),(9.0*q,8.4*q,7.4/q),clip=[((0,0,-1),.06)],lit=True,b=.4,tex=nerv,liga=.4); r.E('rose',(0,0,6.4),(9.4*q,8.8*q,1.5),lit=True,b=.3,liga=.8,tex=strands(14,.8)); [r.P('glow',(6.0*sin(a),5.6*cos(a),11.6),(1.4,1.4,1.4),sobre='lav',b=1.2) for a in(.7,-.7,2.2,-2.2)]; r.P('porc',(0,0,14.0),(3.4,3.2,1.6),sobre='lav',b=.7)
    R=np.array([9.0*q,8.4*q,7.4]); 
    for s in(-1,1): n=esf(s*.34,.24); r.eye(np.array([0,0,6.6])+n*R,n,'doce'); n=esf(s*.62,.14); r.eye(np.array([0,0,6.6])+n*R,n,'blush')
    n=esf(0,.13); r.eye(np.array([0,0,6.6])+n*R,n,'smile'); r.pop(); return r
def miudo(ph=0,w=1,t=0):   # Miúdo, o chefe: a cidade o chama de O Afogado. Peixe enorme de barbatanas de bengala, com a luz do farol na barriga e uma boia velha no pescoço, com o nome dele
    r=Rig(1.44); b=abs(sin(ph))*.9*w+(sin(t)*.45 if not w else 0); g=.5+.5*sin(t); esc=lambda u:.55*np.sin(u[...,1]*15+np.sin(u[...,2]*9)*1.2)*np.sin(u[...,2]*13); c=[np.array([sin(ph+a*2.6)*2.6*a*w+sin(t+a*2)*1.1*a,-8.0-a*13.0,9.0-a*1.0+a*a*4.0+b*(1-a)]) for a in np.linspace(0,1,6)]
    with r.membro(): [r.C('navy',c[i],c[i+1],6.4-.88*i,6.4-.88*(i+1)) for i in range(5)]; [r.C('teal',c[5]+np.array([0,.8,0]),c[5]+np.array([0,-6.6-abs(z)*.1,z]),1.9,.5,bright=.4,liga=2.4) for z in(-5.4,-2.4,1.4,5.6,9.4)]
    for s,k in((-1,0),(1,pi)):   # as nadadeiras da frente, que ele usa de braço, e as de trás
        a=vai(ph+k)*3.0*w; l=max(0,cos(ph+k))*1.5*w; m_=GESTO.get('mao',{}).get(s,(0,0))
        with r.membro(): r.E('navy',(s*8.0,4.0,7.4+b),(3.6,4.2,3.6)); r.C('navy',(s*8.6,4.2,7.0+b),(s*12.4,5.6+a*.6+m_[0]*.35,3.6+l+m_[1]*.35),3.1,2.3); [r.C('teal',(s*12.4,5.6+a+m_[0]*.35,3.4+l+m_[1]*.35),(s*(12.8+i*2.4),11.4+a-abs(i)*.9+m_[0]*.4,1.1+l+m_[1]*.4),1.9,.9,bright=.35,liga=1.6) for i in(-1,0,1)]
        with r.membro(): r.C('navy',(s*6.4,-6.4,5.4+b),(s*9.4,-7.4-a*.4,2.6),2.4,1.7); [r.C('teal',(s*9.4,-7.4-a*.4,2.4),(s*(10.4+i*1.6),-4.6-a*.6,1.0),1.4,.7,bright=.3,liga=1.2) for i in(-1,0,1)]
    r.push((0,0,b)); lombo(r,'navy',[((0,-6.0,11.4),(8.4,8.0,7.8)),((0,.4,13.0),(10.4,9.4,10.0)),((0,6.6,12.8),(9.4,7.0,8.6))],6,tex=esc); r.P('porc',(0,4.6,6.4),(9.4,13,5.4),sobre='navy',b=-.1,tex=bands(8,.4)); r.P('glow',(0,6.4,7.2),(6.6,8.0,5.2),sobre='porc',b=.5+.7*g,franja=.08); r.P('lava',(0,8.4,7.4),(3.8,7.0,3.4),sobre=('glow','porc'),b=1.2+.6*g,franja=.08)
    [r.P('glow',(s*q_,y,z),(3.0,2.6,3.0),sobre='navy',b=.6+.9*g,franja=.10) for s in(-1,1) for q_,y,z in((9.6,3.0,10.6),(9.8,-1.6,11.4),(8.0,-5.8,10.8))]
    [r.P('teal',(x,y,z),q,sobre='navy',b=.4) for x,y,z,q in((-7.0,-4.6,17.4,2.4),(7.4,-2.4,17.6,2.1),(-3.6,-7.6,18.0,2.0),(4.0,.6,22.0,2.0))]; [r.E('cream',(x,y,z),(q,q,q*.9),clip=[((0,0,1),.45)],liga=.4,b=-.2) for x,y,z,q in((-6.8,1.2,20.0,1.7),(-8.6,-1.0,17.4,1.4),(7.6,-5.6,16.4,1.6),(5.6,-7.4,17.6,1.2),(8.8,1.0,18.0,1.3))]
    v=GESTO.get('asa',0)*2.0+sin(t)*.7
    with r.membro(): [r.C('teal',(0,y,20.6-abs(y+1)*.26),(0,y-3.4,z+v),2.0,.6,bright=.4,liga=3.2) for y,z in((4.0,27.4),(1.0,30.6),(-2.4,30.4),(-5.8,27.4),(-8.8,23.0))]
    # a cara: bocarra de bagre, olhos grandes e tristes, bigodes e a isca de luz
    r.push((0,10.6,14.4),(GESTO.get('cab',0)*.6,0,sin(t*.7)*.02)); R=np.array([9.4,7.0,7.2]); r.E('navy',(0,0,0),R,lit=True,b=.25,liga=5); lombo(r,'navy',[((-4.6,3.0,-2.6),(5.0,4.8,3.8)),((4.6,3.0,-2.6),(5.0,4.8,3.8))],4,lit=True,b=.25); r.P('porc',(0,5.0,-6.2),(9.6,7.0,3.6),sobre='navy',b=.2); r.eye((0,7.4,-3.2),(0,1,-.15),'mouth')
    for s in(-1,1):
        r.E('navy',(s*5.6,2.8,3.8),(3.9,3.7,3.9),lit=True,b=.25,liga=2.2); n=np.array([s*.30,.92,.10]); r.eye(np.array([s*5.6,2.8,3.6])+n*3.9,n,'calmo'); n=np.array([s*.84,.52,-.18]); r.eye(n*R,n,'blush')
        d=sin(t*.9+s)*.8; r.C('must',(s*5.4,6.4,-2.6),(s*10.6,8.6,-4.8+d),1.1,.8,bright=.2,liga=.6); r.C('must',(s*10.6,8.6,-4.8+d),(s*14.0,8.2,-1.6+d*1.6),.8,.3,bright=.4,liga=.6)
    a=sin(t*.8)*.5; r.C('teal',(0,1.2,6.4),(a*.5,3.6,12.4),1.2,.8,bright=.4); r.C('teal',(a*.5,3.6,12.4),(a,8.8,13.6+a*.4),.8,.55,bright=.5); r.E('gold',(a,9.2,12.8+a*.4),(1.7,1.7,.8),liga=.3); r.E('glow',(a,9.4,11.0+a*.4),(2.2,2.2,2.3),lit=True,b=1.0+.7*g,liga=.3); r.pop()
    # a boia no pescoço, apertada, com a plaquinha
    r.push((0,7.4,12.0),(1.12,0,0)); [r.C('red' if (i//2)%2 else 'cream',(10.6*sin(i*pi/8),9.4*cos(i*pi/8),0),(10.6*sin((i+1)*pi/8),9.4*cos((i+1)*pi/8),0),1.75,1.75,bright=.15,liga=.5) for i in range(16)]; r.pop(); r.pop(); return r
def nanquim(ph=0,w=1,t=0):   # Nanquim, o segredo: um polvo muito velho, de chapéu de xícara, que escreve com a própria tinta e coleciona chaves de portas que não existem mais
    r=Rig(1.40); b=abs(sin(ph))*1.0*w+(sin(t)*.5 if not w else 0); g=.5+.5*sin(t*1.3); vent=lambda u:.5*np.sin(u[...,1]*20)
    for i in range(8):   # oito braços; os dois da frente gesticulam
        a=i*pi/4+pi/8; fr=cos(a)>.8; s=1 if sin(a)>0 else -1; m_=GESTO.get('mao',{}).get(s,(0,0)) if fr else (0,0); k_=sin((ph if w else t)+i*pi*.75); L_=11.5; P_=[]
        for j in range(6):
            u_=j/5; q_=4.6+L_*u_; e=.28*sin(u_*3+t*.6+i)*u_; P_.append(np.array([sin(a+e)*q_,cos(a+e)*q_*.92+m_[0]*u_*.55+(k_*2.2*w*u_),max(1.0,6.4-u_*8.4+ (u_>.8)*(2.0+g*1.2)+max(0,k_)*2.0*w*u_)+m_[1]*u_*.7]))
        with r.membro(): [r.C('plum',P_[j],P_[j+1],3.0-.44*j,3.0-.44*(j+1)) for j in range(5)]
        [r.E('pink',P_[j]+np.array([sin(a)*.6,cos(a)*.6+.6,-.6]),(1.1-.12*j,1.1-.12*j,.8),liga=.2,b=.3) for j in(2,3,4)]
        if i in(2,5): r.C('gold',P_[5]+np.array([0,0,.6]),P_[5]+np.array([0,.4,5.2]),.6,.6,bright=.5,liga=.2); r.E('gold',P_[5]+np.array([0,.4,6.4]),(1.6,.6,1.6),liga=.2,b=.5); r.C('gold',P_[5]+np.array([0,.2,1.4]),P_[5]+np.array([1.8,.2,1.4]),.5,.5,bright=.4,liga=.2)
    r.push((0,0,b)); lombo(r,'plum',[((0,0,8.4),(7.6,7.2,5.6)),((0,-.4,15.4),(8.8,8.2,8.8)),((0,-2.6,21.6),(7.8,7.4,6.6))],6); [r.P('lav',(x,y,z),q,sobre='plum',b=.7+.4*g) for x,y,z,q in((-6.4,1.0,20.6,2.0),(6.6,.4,19.4,1.8),(-4.6,-6.0,22.0,1.8),(4.8,-5.4,21.6,2.0),(-7.4,-3.6,14.6,1.6),(7.6,-3.2,14.6,1.5))]
    r.E('gold',(0,7.6,8.4),(1.5,1.2,1.4),liga=.2,b=.3); [r.C('red',(s*1.0,7.4,8.4),(s*4.8,6.8,9.6),1.0,1.9,bright=.3,liga=.3) for s in(-1,1)]   # a gravata-borboleta
    R=np.array([8.8,8.2,8.8]); r.push((0,-.4,15.6),(GESTO.get('cab',0)*.5,0,0)); r.C('pink',(0,8.0,-3.0),(0,9.4,-3.4),1.7,1.3,bright=.2,liga=.8)
    for s in(-1,1): n=esf(s*.42,.10); r.E('plum',n*R*.92,(3.9,2.8,4.2),lit=True,b=.4,liga=1.4); r.E('cream',n*R*1.06,(2.9,1.7,3.1),lit=True,b=.5,liga=.2); r.eye(n*R*1.20,n,'calmo'); n=esf(s*.72,-.18); r.eye(n*R,n,'blush'); r.C('hairS',(s*2.0,8.4,-1.6),(s*6.4,8.6,-3.4+sin(t+s)*.4),1.1,.3,bright=.3,liga=.4)   # o bigode
    r.C('gold',(5.4,8.0,2.6),(5.4,8.6,-1.8),.25,.25,bright=.6,liga=.1); r.pop()
    r.push((1.4,-3.6,27.0),(-.30,.22+sin(ph)*.04*w,0)); r.E('porc',(0,0,0),(8.4,8.0,1.1),liga=.3,b=.1); r.E('porc',(0,0,.6),(5.6,5.4,5.6),clip=[((0,0,-1),0)],liga=.3,b=.2); r.P('cob',(0,0,3.4),(7,7,.9),sobre='porc'); r.P('gold',(0,0,.2),(9,9,.5),sobre='porc'); r.C('porc',(5.2,0,1.6),(8.2,0,3.0),.9,.9,bright=.2,liga=.4); r.C('porc',(8.2,0,3.0),(5.2,0,4.8),.9,.9,bright=.2,liga=.4); r.pop(); r.pop(); return r
