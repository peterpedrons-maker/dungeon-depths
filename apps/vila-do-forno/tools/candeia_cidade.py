# A cidade de Candeia: lido por candeia.py (lugar=candeia). As casas ficam em cima dos tablados; no meio, a Candeia-Mãe, a lamparina gigante que é o forno daqui
def palafita(u,v,r,h,a,wins,tab,teto,dc,rh=2.5,luz_=True):   # casa redonda de tábuas em pé, teto de palha em camadas, com a lanterna na porta
    x,y=xy(u,v); z=DZ; OBST.append((x,y,r+.28,z)); K=30; mb=MB(); c=lin(tab)
    for i in range(K):
        t0,t1=2*pi*(i+.03)/K,2*pi*(i+.97)/K; f=lambda q,t,k:(x+q*cos(t),y+q*sin(t),z+k); cc=vary(c,.16); [mb.q([f(r*(1+.03*k0/h),t0,k0),f(r*(1+.03*k0/h),t1,k0),f(r*(1+.03*k1/h),t1,k1),f(r*(1+.03*k1/h),t0,k1)],vary(cc,.05)) for k0,k1 in((0,h*.5),(h*.5,h))]
    mb.build('plain'); lathe(x,y,z,[(r*.985,0),(r*.985,h)],[v_*.4 for v_ in c],'plain',30); [lathe(x,y,z+k,[(r+.03,0),(r+.11,.04),(r+.11,.15),(r+.03,.19)],'#5a4038','plain',32) for k in(.0,h-.26)]
    door(x,y,z,r*1.01,a,2,1.08,2.04,dc,'#c8a878',False)
    for b,zz,g in wins: window(x,y,r*1.015,b,z+zz,2,.36,glow=g)
    c1,c2=map(lin,teto); ox,oy=.12*cos(u),.12*sin(v)   # o teto de palha: quatro saias, cada uma saindo de baixo da outra
    for q in range(4):
        r0,r1=(r+.72)*(1-q*.235),(r+.72)*(1-q*.235-.36); z0,z1=z+h-.22+rh*q*.235,z+h-.22+rh*(q*.235+.36); mb=MB(); n=int(44-7*q)
        for i in range(n*2):
            t=2*pi*i/(n*2)+R.uniform(-.02,.02); w=pi/n*.62; e=R.uniform(-.10,.07); f=lambda qq,tt,k:(x+ox*k+qq*cos(tt),y+oy*k+qq*sin(tt),z0+(z1-z0)*k); cc=vary(mixc(c1,c2,min(1,max(0,.35+.13*q+R.uniform(-.28,.28)))),.12); a0,b0,a1=f(r0-e,t-w,-.06+e*.2),f(r0-e,t+w,-.06+e*.2),f(max(.05,r1),t,1); m0,m1=f((r0+r1)*.5+.09,t-w*.8,.5),f((r0+r1)*.5+.09,t+w*.8,.5); mb.q([a0,b0,m1,m0],cc); mb.q([m0,m1,a1],[k*1.08 for k in cc])
        mb.build('leaf'); lathe(x,y,z0-.03,[(r0-.10,0),(max(.05,r1-.08),z1-z0)],[k*.35 for k in c1],'plain',24)
    lathe(x+ox*.9,y+oy*.9,z+h-.3+rh,[(.20,0),(.27,.10),(.16,.22),(.22,.34),(.03,.62)],'#c8a050','glaze',12)
    p=onwall(x,y,r*1.01,a,.95,z+1.95,.42,2); q=onwall(x,y,r*1.01,a,.95,z+2.2,0,2); mb=MB(); tubo(mb,q,(p[0],p[1],p[2]+.25),.035,.03,lin('#5a4038'),6); mb.build('plain'); lanterna(p[0],p[1],p[2]-.12,.85,'#f59a34',34 if luz_ else 0,.26)
palafita=alto(palafita,.42)
def varal(p,q,cs):   # roupa no varal, entre duas casas
    mb=MB(); n=10; P_=[(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t-.5*4*t*(1-t)) for t in[i/n for i in range(n+1)]]; [tubo(mb,P_[i],P_[i+1],.018,.018,lin('#c8a878'),4) for i in range(n)]; mb.build('plain'); mb=MB()
    for i in range(1,n-1,2): a_,b_=P_[i],P_[i+1]; L_=R.uniform(.5,.85); mb.q([a_,b_,(b_[0]+.05,b_[1],b_[2]-L_),(a_[0]+.05,a_[1],a_[2]-L_*.95)],vary(lin(cs[i//2%len(cs)]),.06))
    mb.build('cloth')
varal=alto(varal,0)
def rede(u,v,a):   # a rede de pesca secando numa armação
    x,y=xy(u,v); z=Z(u,v); dx,dy=xy(cos(a),sin(a)); mb=MB(); [tubo(mb,(x+dx*s,y+dy*s,z-.2),(x+dx*s,y+dy*s,z+1.7),.06,.05,lin('#6a4a3c'),7) for s in(-1.1,1.1)]; tubo(mb,(x-dx*1.2,y-dy*1.2,z+1.62),(x+dx*1.2,y+dy*1.2,z+1.62),.045,.045,lin('#7a5642'),6); g=lambda s,k:(x+dx*s,y+dy*s,z+1.6-k-.18*(1-s*s)*(k>0))
    for i in range(9): s=-1+i*.25; tubo(mb,g(s,0),g(min(1,s+.25),1.15),.014,.014,lin('#b8c8b0'),4); tubo(mb,g(s,1.15),g(min(1,s+.25),0),.014,.014,lin('#b8c8b0'),4)
    [ball(g(s,1.2),.07,'#d8683c','plain',1) for s in(-.9,-.45,0,.45,.9)]; mb.build('plain'); [OBST.append((x+dx*s,y+dy*s,.32,z)) for s in(-1.1,-.4,.4,1.1)]
rede=alto(rede,0)
PAL,PAZ,PRX=('#7a5a34','#d8b468'),('#2c4a78','#6a9ac8'),('#5a3468','#b07cc0')
palafita(-14.4,-1.2,1.85,2.75,F+.1,[(S-.15,1.6,True),(F+1.0,1.65,True)],'#a8643c',('#7a3a2c','#e08a50'),'#2c6a78',2.8)          # Dona Cira
palafita(13.6,-11.0,1.85,2.65,F,[(S-.1,1.55,True)],'#4a7a8a',PAZ,'#c8683c',2.6)                                                   # Seu Anselmo
palafita(-13.6,-12.2,1.7,2.6,S-.1,[(F,1.55,True)],'#8a7a5a',PAL,'#7a3a5a')
palafita(14.6,1.8,1.75,2.7,F-.05,[(S,1.6,True)],'#7a5a7a',PRX,'#c8a050')
palafita(-9.4,12.4,1.7,2.6,S,[(F-.1,1.55,True)],'#6a8a6a',PAL,'#4a5a8a')
palafita(8.6,13.6,1.7,2.65,F+.1,[(S,1.55,False)],'#8a6a5a',PAZ,'#5a4038',2.5,True)
# ── a Candeia-Mãe: a base de tijolo com a boca do forno, o bojo esmaltado, o vidro e a chama ──
ALTO[0]=nova(.62); x,y=xy(*MAE); z=DZ; A0=-pi/4; OBST.append((x,y,2.55,z)); lathe(x,y,z,[(2.45,0),(2.45,.28),(2.25,.36)],'#8a8698','plain',40); lathe(x,y,z,[(2.2,.3),(2.15,1.9),(1.75,2.5)],'#a8604a','brick',38)
door(x,y,z+.05,2.2,A0,2,1.35,1.75,'#1a1420','#d8c8a4',False); lathe(x,y,z+2.45,[(1.75,0),(1.95,.10),(1.95,.24),(1.35,.34),(1.15,.55),(1.55,.95),(1.95,1.5),(1.9,1.95),(1.35,2.35),(1.05,2.45)],['#c8a050']*4+['#1f7a86']*4+['#c8a050']*2,'glaze',42)
mb=MB()
for j in range(18):   # os desenhos do bojo: gotas de ouro e faixas claras
    t0,t1=2*pi*(j+.12)/18,2*pi*(j+.88)/18; f=lambda r_,t,h_:(x+r_*cos(t),y+r_*sin(t),z+2.45+h_); tm=(t0+t1)/2; mb.q([f(1.79,tm,1.18),f(1.90,t1,1.42),f(1.985,tm,1.74),f(1.90,t0,1.42)],lin('#f0d080' if j%2 else '#e8f0e0'))
mb.build('glaze')
for s in(-1,1):   # as duas alças
    q=[(1.7,3.4),(2.35,3.7),(2.6,4.3),(2.25,4.75),(1.6,4.7)]; an=A0+pi/2*s; mb=MB(); [tubo(mb,(x+q[i][0]*cos(an),y+q[i][0]*sin(an),z+q[i][1]),(x+q[i+1][0]*cos(an),y+q[i+1][0]*sin(an),z+q[i+1][1]),.15,.14,lin('#c8a050'),10) for i in range(4)]; mb.build('glaze',True)
lathe(x,y,z+4.88,[(.98,0),(1.02,.12),(.92,.2)],'#c8a050','glaze',30); mb=MB()
for j in range(8): t=2*pi*j/8+.2; q=[(.92,5.05),(1.18,5.7),(1.05,6.5),(.62,7.0)]; [tubo(mb,(x+q[i][0]*cos(t),y+q[i][0]*sin(t),z+q[i][1]),(x+q[i+1][0]*cos(t),y+q[i+1][0]*sin(t),z+q[i+1][1]),.05,.045,lin('#c8a050'),6) for i in range(3)]
mb.build('glaze',True); [ball((x,y,z+k),q,c,'glow') for k,q,c in((5.6,.54,'#e8641c'),(5.95,.42,'#f59024'),(6.3,.27,'#ffc850'),(6.58,.13,'#ffe890'))]; lathe(x,y,z+7.0,[(.78,0),(.86,.10),(.5,.42),(.2,.6),(.26,.76),(.03,1.1)],'#1f7a86','glaze',26); luz(x,y,z+5.9,260,(1,.62,.28),.6); LUMES.append([round(x,2),round(y,2),round(z+5.9,2),.55,170]); ALTO[0]=0
for a in range(7):   # as lamparinas miúdas em volta do pé: cada uma é de alguém
    t=A0-1.9+a*.62+(.0 if a<3 else .1); 
    if abs(t-A0)<.5: continue
    X,Y=x+2.95*cos(t),y+2.95*sin(t); lathe(X,Y,z,[(.13,0),(.17,.08),(.10,.14),(.05,.16)],R.choice(['#b8583a','#2c66a8','#6b4a9a','#1f8f8f']),'glaze',10); ball((X,Y,z+.24),.07,'#ffc860','glow',1)
# ── a venda do Girino, os barcos, as redes e as coisas da rua ──
stall(*xy(5.0,-7.0),DZ,0,'#3a5a98','#e8dcc0',['#ffc860','#e8a03c','#8cc850','#d8683c']); lx,ly=xy(5.0,-7.0); [lanterna(lx+s,ly-1.0,DZ+1.75,.62,c,18 if s else 0,.2) for s,c in((-1.2,'#f59a34'),(0,'#ff8a5a'),(1.2,'#b0e0a0'))]
for b_ in((19.6,-25.6,.2),(14.6,-26.6,.9),(-7.6,-26.6,-.3),(20.6,-16.8,1.1)): boat(*xy(b_[0],b_[1]),b_[2])
rede(19.0,-22.2,pi/2) if False else None; rede(-20.4,-24.0,.3); crate(*xy(16.0,-24.9),DZ,.62,.2); crate(*xy(15.7,-24.1),DZ,.5,.7); potes(18.2,-24.6,3,.3); potes(-4.6,-7.6,4,.4); crate(*xy(-5.7,-6.2),DZ,.6,.3); crate(*xy(2.9,-8.4),DZ,.6,.5); bench(*xy(-3.9,.4),DZ,pi/2); bench(*xy(3.9,.6),DZ,0)
varal((*xy(-13.0,-2.4),DZ+2.5),(*xy(-7.0,-6.6),DZ+2.2),['#e8dcc0','#c8683c','#6a9ac8','#f0d080']) if False else None
varal((*xy(-12.0,-11.6),DZ+2.4),(*xy(-8.2,-10.2),DZ+2.3),['#e8dcc0','#c8683c','#6a9ac8','#f0d080']); ALTO[0]=nova(.3); X,Y=xy(-8.2,-10.2); lathe(X,Y,-1.6,[(.10,0),(.08,4.4)],'#6a4a3c','plain',8); ALTO[0]=0
for a,b in(((-4.9,-6.6),(4.9,-8.2)),): bunting((*xy(*a),DZ+2.7),(*xy(*b),DZ+2.9),.55)
poste(-5.4,-7.3,0); poste(6.4,-2.9,pi); poste(-6.3,-.4,0); poste(6.3,-.2,pi); poste(-19.6,-23.4,0); poste(18.7,-22.4,pi); poste(.2,20.9,0); poste(5.6,22.6,pi); poste(-14.4,9.8,pi)
placa(-14.2,-25.6,-pi/4+.2); placa(-.4,21.4,-pi/4)
# ── a Vila Afogada: só os telhados de fora, e uma luz que ninguém acendeu ──
def afogada(u,v,r,ent,cor,g=True):
    x,y=xy(u,v); z=AGUA-ent; lathe(x,y,z,[(r,0),(r,1.7)],'#4a4a4e','plain',26); roof(x,y,z+1.65,lambda t:(r+.45)*(1-t)**.85+.06,lambda t:1.9*t,2,*cor,tw=.42); mb=MB(); [leaves(mb,(x+(r+.1)*cos(a)*.8,y+(r+.1)*sin(a)*.8,z+1.9+R.uniform(0,.8)),.36,40,('#1f5a4a','#6a9a50'),.13) for a in(-1.9,-.6,.4,2.2)]; mb.build('leaf'); OBST.append((x,y,r+.4,0))
    if g: window(x,y,r*.98,F+.6,AGUA+.02,2,.34,glow=True); luz(x,y-r-.5,AGUA+.25,22,(.45,.9,1)); LUMES.append([round(x+.5*r,2),round(y-r,2),AGUA+.3,.2,56])
afogada=alto(afogada,.2)
for a_ in((-24.0,6.4,1.6,1.0,('#3a3a5a','#7a7aa0')),(-23.4,20.6,1.5,.8,('#4a3a3a','#8a6a60')),(-5.8,29.6,1.5,.9,('#3a3a5a','#7a7aa0')),(-4.6,17.2,1.35,1.15,('#3a4a4a','#6a8a84')),(24.2,4.6,1.4,1.0,('#4a3a3a','#8a6a60')),(10.8,20.0,1.3,1.2,('#3a3a5a','#7a7aa0'))): afogada(*a_)
# ── a Torre Afundada: torta, metade dentro da água, com uma luz verde lá embaixo ──
ALTO[0]=nova(.2); x,y=xy(*TORRE); inc=(.20,-.10); f=lambda q,t,k:(x+inc[0]*k+q*cos(t),y+inc[1]*k+q*sin(t),AGUA-1.2+k); mb=MB(); K=26; c=lin('#7c7a92')
for i in range(17):
    k0,k1=i*.36,(i+1)*.36
    for j in range(K):
        if i>13 and (j*7+i*3)%K<(i-13)*7: continue   # o alto está quebrado
        t0,t1=2*pi*(j+.5*(i%2)+.05)/K,2*pi*(j+.5*(i%2)+.95)/K; e=1.9-.04*i; mb.q([f(e,t0,k0+.02),f(e,t1,k0+.02),f(e-.03,t1,k1-.02),f(e-.03,t0,k1-.02)],vary(mixc(c,lin('#4a7a6a'),max(0,.5-i*.07)),.2)); mb.q([f(e-.10,t0-.1,k0),f(e-.10,t1+.1,k0),f(e-.10,t1+.1,k1),f(e-.10,t0-.1,k1)],lin('#2a2838'))
mb.build('plain'); mb=MB()
for t,k in((-1.9,2.3),(-.4,2.9),(-1.2,4.2),(.1,4.5)): mb.q([f(1.93,t+w_/1.9,k+h_) for w_,h_ in((-.26,0),(.26,0),(.26,.6),(0,.95),(-.26,.6))],lin('#8af0c0'))
mb.build('glow'); mb=MB(); [mb.q([f(e_,2*pi*j/24,k),f(e_,2*pi*(j+1)/24,k),f(e_,2*pi*(j+1)/24,k+.2),f(e_,2*pi*j/24,k+.2)],lin('#a8a4b8')) for e_,k in((1.79,1.9),(1.60,3.6)) for j in range(24)]; mb.build('plain'); mb=MB(); [leaves(mb,f(1.95,t,k),.42,46,('#1f5a4a','#6aa85a'),.14) for t,k in((-2.3,1.8),(-2.1,2.6),(-1.6,1.6),(-.9,1.7),(.4,2.0),(.5,3.0),(-.1,1.5))]; mb.build('leaf'); ALTO[0]=0
luz(x-.6,y-2.6,AGUA+.3,70,(.3,1,.7),.6); luz(x+1.9,y-1.4,AGUA+.3,50,(.3,1,.7),.6); LUMES.append([round(x+.6,2),round(y-1.8,2),1.4,.32,130]); OBST.append((x,y,2.4,0))
# ── a Casa sem Porta, numa ilha só dela ──
ALTO[0]=nova(.42); x,y=xy(22.6,-25.4); z=altura(22.6,-25.4)-.05; lathe(x,y,z,[(1.72,0),(1.72,.4),(1.62,.46)],'#8a8698','plain',30); lathe(x,y,z,[(1.62,.4),(1.66,1.5),(1.6,2.6)],'#e8e0d4','plaster',34); [window(x,y,1.63,b,z+1.55,2,.34,glow=True) for b in(F-.55,F+.55,S+.1)]; roof(x,y,z+2.55,lambda t:(1.62+.5)*(1-t)**.62*(1+.16*sin(pi*t))+.1*t,lambda t:2.1*t**1.15,2,'#24305a','#5a78b8'); lathe(x,y,z+4.55,[(.2,0),(.26,.12),(.04,.5)],'#ffcf5a','glaze',12); ALTO[0]=0; OBST.append((x,y,2.0,z))
FIX=[(-17,-25,3.6),(22.6,-25.4,3.4),(*TORRE,3.6),(-24,6.4,2.6),(-23.4,20.6,2.6),(-5.8,29.6,2.5),(-4.6,17.2,2.4),(24.2,4.6,2.5),(10.8,20,2.4),(2,23,3.4),(19.6,-25.6,3),(14.6,-26.6,3),(-7.6,-26.6,3),(20.6,-16.8,3),(-8.2,-10.2,1.4)]; VISTA_=[(4.6,-7.0,3.4,10),(TORRE[0]-.4,TORRE[1],3.6,9)]   # nada de chorão na frente da venda nem da torre
