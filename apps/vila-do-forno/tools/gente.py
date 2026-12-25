import os
from spr import *
# ── A ANATOMIA ── cada bicho é UM corpo: o tronco são volumes fundidos (lombo), as patas nascem dele (quatro, dois, bracos), e barriga, meias e máscara são pintura na pele (r.P)
esf=lambda x,z:np.array([x,math.sqrt(max(.05,1-x*x-z*z)),z])
def pelo(f=9,a=.22): return lambda u:a*np.sin(u[...,0]*f+3*u[...,2])*np.sin(u[...,2]*f+4*u[...,1]+1)*2
def lombo(r,m,vs,liga=4.5,**k):   # o tronco: uma fila de volumes (centro, raios) que se fundem num só
    for c,q in vs: r.E(m,c,q,liga=liga,**k)
def pata(r,m,c,q,dedos=3,garra=None):   # a pata, com os dedos marcados
    x,y,z=c; r.E(m,c,(q*.96,q*1.22,q*.74),liga=1.6)
    for i in range(dedos):
        d=(i-(dedos-1)/2)*q*.62; r.E(m,(x+d,y+q*1.0-abs(d)*.18,z-q*.12),(q*.40,q*.48,q*.44),liga=.35)
        if garra: r.C(garra,(x+d,y+q*1.34-abs(d)*.2,z-q*.1),(x+d*1.12,y+q*1.85-abs(d)*.2,z-q*.42),q*.22,q*.08,liga=.3)
PASSADA=[1.0]   # quanto o passo se alonga ao andar (folha.py)
def firma(a): return 1-.22*(1-cos(a))   # a perna estica um pouco para o pé ficar no chão, em vez de o corpo inteiro afundar a cada passo (pedido do Pedro: «parece que está pulando»)
def vai(k): return 2/pi*np.arcsin(np.clip(sin(k),-1,1))   # o pé que está no chão recua sempre a mesma medida por quadro: é o que o prende ao chão enquanto o corpo passa
def quatro(r,b,ph,w,m,pe,sx,sy,z,ru,rd,q,passo=5,alto=2.0,meia=None,coxa=1.0,garra=None,dedos=3,cor=None):
    # quatro patas de verdade: ombro ou coxa, joelho que dobra, canela fina e a pata
    for a,c,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        s=vai(ph+k)*passo*w*PASSADA[0]; l=max(0,cos(ph+k))*alto*w; x,y=a*sx,c*sy; tras=c<0; g=1.18*coxa if tras else 1.0; m_=cor if (cor and tras) else m
        with r.membro():
            H=(x*.80,y*(.96 if tras else 1),z+b); J=(x*1.02,y+s*.42+(1.5 if tras else .5),z*.52+l*.75+b*.5); T=(x,y+s*.86+(-1.1 if tras else -.1),z*.27+l); F=(x,y+s,q*.62+l)
            if GESTO.get('encolhe'): e_=GESTO['encolhe']; F=(x*.9,y*(1-.45*e_),F[2]+e_*z*.42); J=(x*1.05,y*(1-.1*e_)+1.2,z*.62+b); T=(F[0],F[1]-.2,F[2]+q*.5)
            if not tras and a in GESTO.get('mao',{}): dy,dz=GESTO['mao'][a]; F=(x*.92,y+dy,q*.62+dz); J=(x*1.02,y+dy*.42+.4,max(z*.50,z*.42+dz*.62)+b*.5); T=(x*.95,y+dy*.86-.1,(q*.62+dz)*.72+J[2]*.28)
            r.E(m,H,(ru*g,ru*1.22*g,ru*1.25*g),(s*-.03,0,0)); r.C(m,H,J,ru*.92*g,rd*1.18); r.C(m,J,T,rd*1.18,rd*.92); r.C(m,T,(F[0],F[1],F[2]+q*.2),rd*.92,rd*1.0); pata(r,m if pe is None else m,(F[0],F[1]+q*.42,F[2]),q,dedos,garra)
            if pe: r.P(pe,(F[0],F[1]+q*.4,F[2]-q*.1),(q*2.2,q*2.6,(meia or q*.95)),sobre=m)
def dois(r,hz,sp,m,pe,ph,amp,L,ru,rd,q,meia=None,dedos=3,sapato=False,abre=0):
    # duas pernas: coxa, joelho, canela e pé (ou sapato, com sola)
    for s in(-1,1):
        k=ph+(0 if s>0 else pi); a=vai(k)*min(max(.80,amp),amp*PASSADA[0]); l=max(0,cos(k))*amp*3.2; H=(s*sp,0,hz); F=(s*(sp+abre),sin(a)*L,hz-firma(a)*L+l); J=((H[0]+F[0])/2+s*.2,(H[1]+F[1])/2+.5+l*.7,(H[2]+F[2])/2+l*.25)
        with r.membro():
            r.C(m,H,J,ru,(ru+rd)/2,tex=folds(6,.25) if sapato else None); r.C(m,J,F,(ru+rd)/2,rd)
            if sapato: r.C(pe,(F[0]*.99+J[0]*.01,F[1]*.72+J[1]*.28,F[2]*.72+J[2]*.28),(F[0],F[1],F[2]+q*.4),rd*1.14,rd*1.22); r.E(pe,(F[0],F[1]+q*.45,F[2]+q*.18),(q*.92,q*1.42,q*.74),liga=1.2); r.E('basalt',(F[0],F[1]+q*.45,F[2]-q*.36),(q*.94,q*1.46,q*.26),liga=.2)
            else:
                pata(r,m,(F[0],F[1]+q*.5,F[2]+q*.2),q,dedos)
                if pe: r.P(pe,(F[0],F[1]+q*.5,F[2]),(q*2.2,q*2.8,meia or q*.95),sobre=m)
# OS GESTOS: o que um membro faz numa pose de luta. mao = {-1 ou 1: (para a frente, para cima)} nas patas da frente · braco = {-1 ou 1: ângulo} (0 abaixado, 1.5 à frente, 2.5 no alto, negativo atrás)
# asa = quanto abre · cab = cabeça para cima (+) ou para baixo (-) · boca = aberta · encolhe = patas recolhidas, 0 a 1
GESTO={}
FESTA=[None]   # as poses de comemoração: (braço direito, braço esquerdo), de 0 (abaixado) a 1 (lá em cima), e o balanço da mão
def bracos(r,sx,sz,m,mao,ph=0,amp=0,L=8,ru=2.0,rd=1.5,hr=1.8,abre=.3,dobra=.35,punho=None,manga=1.0,y=0):
    # dois braços: ombro redondo, cotovelo, pulso mais fino e a mão com polegar. manga > 1 abre a boca da manga
    for s in(-1,1):
        with r.membro():
            if FESTA[0]:
                q,g=FESTA[0][0 if s>0 else 1],FESTA[0][2]; an=.30+q*1.95; O=np.array([s*sx,y,sz]); E_=O+np.array([s*sin(an)*L*.55,.8*q,-cos(an)*L*.55]); a2=an+.30*q+g*s*.5; M=E_+np.array([s*sin(a2)*L*.50,.8*q,-cos(a2)*L*.50]); d=np.array([s*sin(a2),0,-cos(a2)])
            else:
                a=GESTO['braco'][s] if s in GESTO.get('braco',{}) else -sin(ph+(0 if s>0 else pi))*amp; O=np.array([s*sx,y,sz]); G=R3(a,0,0); L_=L; L=L*(1+.34*min(1,max(0,abs(a)-.6))) if s in GESTO.get('braco',{}) and not GESTO.get('encolhe') else L; E_=O+G@np.array([s*sin(abre)*L*.52,0,-cos(abre)*L*.52]); f=dobra+(abs(a)*.7 if s not in GESTO.get('braco',{}) else .15+GESTO.get('encolhe',0)*1.2); d=G@np.array([s*sin(abre*.35),sin(f),-cos(f)*cos(abre*.35)]); M=E_+d*L*.46
            r.E(m,O,(ru*1.08,ru*1.08,ru*1.1)); r.C(m,O,E_,ru,(ru+rd)*.5,tex=folds(6,.3) if punho or manga>1 else None); r.C(m,E_,M,(ru+rd)*.5,rd*manga)
            if punho: r.C(punho,M-d*.45,M+d*.15,rd*manga*1.10,rd*manga*1.10,liga=.3)
            L=L if FESTA[0] else L_; H=M+d*(hr*.95); r.E(mao,H,(hr*.86,hr*.98,hr),liga=.8); r.C(mao,H+np.array([-s*hr*.3,hr*.55,.2]),H+np.array([-s*hr*.55,hr*1.05,-.1]),hr*.42,hr*.32,liga=.5)
def carinha(r,R,olho='doce',ex=.48,ez=.02,boca=None,ruge=True):
    for s in(-1,1):
        n=esf(s*ex,ez); r.eye(n*R,n,olho)
        if ruge: n=np.array([s*.74,.60,ez-.36]); r.eye(n*R,n,'blush')
def focinho(r,m,c,q,nariz='boot',boca='smile',claro=None,nz=.9,liga=2.6):   # focinho que nasce do rosto; claro = pintado de outra cor
    x,y,z=c; r.E(m,c,q,liga=liga)
    if claro: r.P(claro,(x,y+q[1]*.35,z-q[2]*.18),(q[0]*1.12,q[1]*1.15,q[2]*1.08),sobre=m,b=.15)
    if nariz: r.E(nariz,(x,y+q[1]*.92,z+q[2]*.42),(nz*1.25,nz*.85,nz*.9),liga=.3)
    if boca: r.eye((x,y+q[1]*.98,z-q[2]*.45),(0,1,-.15),boca)
def orelha(r,s,a,b,m,dentro,ra,rb,fundo=.8):   # orelha com o lado de dentro pintado
    a,b=np.array(a,float),np.array(b,float); a[0]*=s; b[0]*=s
    with r.membro(): r.C(m,a,b,ra,rb); 
    if dentro: r.C(dentro,a*.72+b*.28+np.array([0,ra*fundo,0]),a*.18+b*.82+np.array([0,rb*fundo*.9,0]),ra*.52,rb*.45,liga=.25)
def legs(r,w,hip,sp,m,boot,L=9,rad=2.3,ph=0,amp=.0,foot=(2.5,3.6,2.1)):
    for s in(-1,1):
        a=vai(ph+(0 if s>0 else pi))*min(max(.80,amp),amp*PASSADA[0]); lift=max(0,cos(ph+(0 if s>0 else pi)))*amp*3.2
        r.push((s*sp,0,hip)); fy,fz=sin(a)*L,-firma(a)*L+lift; r.C(m,(0,0,0),(0,fy*.8,fz*.72),rad+.25,rad,6,tex=folds()); r.C(boot,(0,fy*.75,fz*.68),(0,fy,fz+1.4),rad*.98,rad*1.02,4); r.E(boot,(0,fy+1.1,fz+1.5),foot); r.pop()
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
def quad(r,b,ph,w,m,foot,claw,sx,sy,z,ru,rd,step=6,ft=(2.4,3.2,1.7)):
    for a,c,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        q=vai(ph+k)*.6*w*PASSADA[0]; l=max(0,cos(ph+k))*2.2*w; x,y=a*sx,c*sy; kn=(x*1.05,y+q*step*.5+(1.0 if c>0 else -1.4),z*.5+l*.7+b*.5); f=(x,y+q*step,1.9+l)
        r.C(m,(x*.85,y,z+b),kn,ru,rd*1.05,6); r.C(m,kn,f,rd*1.05,rd,5); r.E(foot,(f[0],f[1]+1,f[2]-.2),ft)
        if claw: [r.E(claw,(f[0]+i*1.6,f[1]+ft[1]+.6,f[2]-.7),(.75,1.3,.8)) for i in(-1,0,1)]
# ── AS EVOLUÇÕES DE LUMARI, BOLOTA E NUVELO ──
# ── OS BICHINHOS DO MATO (os adversários da estrada) ──
def patas(r,b,ph,w,m,pe,sx,sy,z,rad,ft):   # quatro patinhas curtas
    for x,y,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        a=vai(ph+k)*.55*w*PASSADA[0]; l=max(0,cos(ph+k))*1.6*w; r.C(m,(x*sx,y*sy,z+b),(x*sx,y*sy+a*5,1.9+l),rad+.3,rad,5); r.E(pe,(x*sx,y*sy+a*5+.8,1.5+l),ft)
# ── OS BICHOS DE NOGUEIRAL, a mata ──
# ── OS BICHOS DAS RAÍZES, a masmorra de Nogueiral ──
# ── O MENINO (as mesmas tintas da Lia, para a personalização trocar pele, cabelo e roupa) ──
# ── TRISCO (mico) · CAPIM (capivara) · TAMICO (tamanduá), e as evoluções ──
def felino(ph,w,t,G):   # Cobalto: gato de louça pintada. Lazúli: juba de lascas, remendos de ouro (como louça colada com ouro) e cauda dupla
    r=Rig(1.12 if G else 1.0); b=abs(sin(ph))*1.4*w+(sin(t)*.35 if not w else 0)
    quatro(r,b,ph,w,'porc','cob',3.9,6.4,10.6,3.0,1.75,2.25,5.5,2.4,meia=3.4)
    r.push((0,0,b)); lombo(r,'porc',[((0,-6.0,12.4),(4.9,5.0,4.9)),((0,-1.0,12.9),(4.7,6.4,4.6)),((0,4.2,13.4),(5.2,5.0,5.6)),((0,6.6,16.4),(3.6,3.4,4.6))])
    for y,q in((-7.2,1.0),(-3.6,.9),(0,.9)): r.P('cob',(0,y,18.6),(6.6,q,4.4),sobre='porc')                       # as listras do lombo, pintadas
    for s in(-1,1): r.P('cob',(s*5.6,-6.4,13.4),(2.0,2.4,1.7),sobre='porc',todos=True); r.P('porc',(s*5.6,-6.4,13.4),(1.0,1.2,.8),sobre='cob',todos=True)
    if G:
        for A,B in(((-4.4,-3,17),(-5.0,2.5,12.5)),((4.4,-6,16),(5.2,0,16.0)),((4.2,-7.5,15),(4.8,-4.2,9.6))): r.C('gold',A,B,.75,.5,bright=.6,liga=.3)
        for i,(q,z,L,n) in enumerate(((6.4,15.4,5.4,13),(5.2,18.8,4.6,11))):
            for k in range(n): a=2*pi*(k+.5*i)/n; x,y=sin(a),cos(a)*.62; r.C('cob' if k%2 else 'cyan',(x*q*.55,6.2+y*q*.55,z+cos(a*.5)**2*.6),(x*(q+L*.55),5.2+y*(q+L*.4),z-L*.95-1.4),2.2,.45,liga=.5)
    else:
        r.P('cob',(0,8.4,15.6),(4.6,4.2,1.3),sobre='porc'); r.E('gold',(0,10.6,13.8),(1.5,1.3,1.7),liga=.3); r.E('boot',(0,11.6,13.2),(.4,.5,.9),liga=.1)
    for s in((-1,1) if G else (0,)):
        Q=[np.array([s*(1.6+a*11)+(0 if G else a*5)+sin(ph+a*2+s)*2.4*a*(.4+.6*w)+sin(t+s)*a,-9.6-a*6.2+a*a*2.6,14.0+a*(9.5+2*(not G))+2.8*sin(a*3)]) for a in np.linspace(0,1,7)]
        with r.membro():
            for i in range(6): r.C('porc',Q[i],Q[i+1],2.3-.10*i,2.3-.10*(i+1))
            r.E('cob',Q[6]+np.array([0,0,.8]),(2.7,2.7,3.3),liga=1.2)
        for i in(2,4): r.P('cob',Q[i],(3,3,.95),sobre='porc',todos=True)
    r.push((0,9.8,22.0),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([7.8,6.8,6.7]); r.E('porc',(0,0,0),R,lit=True,k=.75); lombo(r,'porc',[((-3.6,1.6,-2.6),(3.8,4.2,3.2)),((3.6,1.6,-2.6),(3.8,4.2,3.2))],3); focinho(r,'porc',(0,5.2,-2.6),(3.0,2.9,2.1),'cob',nz=.85)
    r.P('cob',(0,3.6,6.2),(1.5,5,3.6),sobre='porc'); [r.P('cob',(s*3.3,3.8,6.0),(1.0,4,2.3),(0,s*.3,0),sobre='porc') for s in(-1,1)]
    for s in(-1,1):
        orelha(r,s,(4.2,-.4,3.6),(7.2,-1.4,11.4),'porc','pink',3.3,.7); r.P('cob',(s*7.2,-1.4,11.6),(2.4,2.4,2.9),sobre='porc',todos=True)
        for q in range(2): r.C('porc',(s*6.0,1.2,-2.0-q*1.6),(s*(10.0-q*1.4),-.2,-3.6-q*2.0),1.8,.4,liga=1.4)
    if G: r.E('gold',(0,6.2,3.4),(1.4,1.0,1.8),b=.5,liga=.3); r.C('gold',(0,4.8,5.4),(0,4.4,12.4),1.5,.4,bright=.6,liga=.6)
    carinha(r,R,'gatoO' if G else 'gato',.50,.04); r.pop(); r.pop(); return r
def cobalto(ph=0,w=1,t=0): return felino(ph,w,t,False)
def lazuli(ph=0,w=1,t=0): return felino(ph,w,t,True)
def telhinho(ph=0,w=1,t=0):   # tatu de casco de telha esmaltada
    r=Rig(); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0)
    quatro(r,b,ph,w,'clay','cream',4.7,5.0,6.6,2.7,1.9,2.3,4.2,1.6,meia=1.0,garra='cream'); r.push((0,0,b))
    lombo(r,'cream',[((0,-4,7.8),(5.6,5.4,4.6)),((0,3,8.2),(5.8,5.6,4.8)),((0,7.4,10.4),(4.0,3.6,3.8))]); r.push((0,-1.2,9))
    r.E('teal',(0,0,-.6),(8.4,10.2,8.6),clip=[((0,0,-1),.02)],b=-.5,liga=.2)                                                  # o casco é uma peça só, com as fileiras de telha em cima
    for i,a in enumerate(np.linspace(-1.22,1.22,6)):
        for j,q in enumerate(np.linspace(-1.32,1.32,7 if i%2 else 6)):
            n=np.array([sin(q)*cos(a*.35),sin(a)*cos(q*.45),cos(q)*cos(a)]); n/=np.linalg.norm(n); r.E('gold' if (i+j)%5==0 else 'teal',n*np.array([7.9,9.7,8.1]),(2.7,2.7,1.5),(-a*.95,q*.95,0),tex=escama(1.3))
    r.E('gold',(0,0,-.5),(8.8,10.6,1.0),liga=.3); r.pop()
    with r.membro():
        Q=[np.array([sin(ph)*2.2*w*a,-9.6-a*9.0,7.0-a*3.6+sin(a*3)*1.4]) for a in np.linspace(0,1,5)]; [r.C('teal',Q[i],Q[i+1],3.0-.62*i,3.0-.62*(i+1)) for i in range(4)]
    for i in(1,2,3): r.P('gold',Q[i],(4,.75,4),sobre='teal',todos=True)
    r.push((0,9.8,12.4),(sin(ph*2)*.06*w+GESTO.get('cab',0),0,0)); R=np.array([6.4,6.2,5.9]); r.E('cream',(0,0,0),R,lit=True,b=.2); focinho(r,'cream',(0,5.0,-1.7),(3.0,4.4,2.5),'pink',nz=1.05,liga=3)
    r.E('teal',(0,-.9,1.4),(6.9,6.6,5.9),clip=[((0,1,-.75),.12)],liga=.3,tex=bands(9,.8)); r.E('gold',(0,2.4,5.6),(1.7,2.4,1.1),(-.7,0,0),liga=.3)
    for s in(-1,1): orelha(r,s,(4.2,-1.4,4.0),(6.6,-1.0,11.2),'cream','pink',2.3,1.1)
    carinha(r,R,'doce',.62,.16); r.pop(); r.pop(); return r
def urso(r,ph,w,t,m,G): pass
def bolota(ph=0,w=1,t=0):   # ursinho com casca de bolota na cabeça
    r=Rig(); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.07*w,0)); dois(r,6.4,3.3,'brown',None,ph,.55*w,5.2,3.0,2.3,2.5)
    lombo(r,'brown',[((0,-.4,8.4),(6.2,5.6,4.9)),((0,0,12.6),(5.4,4.8,4.8)),((0,-5.6,7.6),(2.0,2.0,2.0))],tex=pelo(8)); r.P('cream',(0,4.6,9.8),(4.4,3.8,5.6),sobre='brown',franja=.05)
    bracos(r,5.2,14.4,'brown','brown',ph,.6*w,7.2,2.3,1.9,2.1,.62,.55); r.E('leaf',(0,.9,16.4),(5.4,4.9,1.5),tex=folds(8,.7),liga=.4); r.C('leaf',(1.8,5.2,16.0),(3.4,6.6,10.8),1.7,.5,liga=.6); r.C('leaf',(1.4,5.2,16.0),(.6,6.8,12.0),1.4,.4,liga=.6)
    r.push((0,.8,21.8),(GESTO.get('cab',0),sin(ph)*.05*w,0)); R=np.array([8.4,7.4,7.0]); r.E('brown',(0,0,0),R,lit=True,b=.5,tex=pelo(8,.15)); lombo(r,'brown',[((-4.2,1.8,-2.8),(3.8,4.0,3.2)),((4.2,1.8,-2.8),(3.8,4.0,3.2))],3.2,lit=True,b=.5); focinho(r,'brown',(0,5.8,-2.4),(3.5,3.0,2.5),'boot',claro='cream',nz=1.15)
    for s in(-1,1): r.E('brown',(s*7.0,-.4,3.8),(2.8,1.8,2.9),liga=1.6); r.E('pink',(s*7.2,1.0,3.8),(1.5,.9,1.6),liga=.2)
    carinha(r,R,'doce',.50,.06); r.push((0,-1.0,4.6),(.14,0,0)); r.E('straw',(0,0,.2),(8.6,8.0,6.6),clip=[((0,0,-1),0)],b=-.4,liga=.3)
    for i,(q,z) in enumerate(((8.0,.4),(7.5,2.2),(6.2,4.0),(4.0,5.5))):
        c=(13,12,10,6)[i]
        for k in range(c): a=2*pi*(k+.5*(i%2))/c; r.E('straw',(q*sin(a),q*cos(a)*.93,z),(2.3,2.3,1.6),tex=escama(1.2),b=.25 if (k+i)%2 else -.35)
    r.C('boot',(0,0,6.2),(1.4,-.8,10.6),1.5,.9,bright=.5); r.E('leaf',(4.0,-.8,10.8),(3.4,1.7,.8),(0,-.35,.2),liga=.4,tex=lambda u:-1.2*(np.abs(u[...,1])<.14)); r.pop(); r.pop(); r.pop(); return r
def capivara(ph,w,t,G):   # Capim: calma como água parada. Remanso: leva um laguinho com nenúfares nas costas
    r=Rig(1.16 if G else 1.0); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); quatro(r,b,ph,w,'brown','boot',4.3,5.8,7.4,3.0,1.9,2.2,4.2,1.6,meia=1.5); r.push((0,0,b))
    lombo(r,'brown',[((0,-6.6,10.8),(6.6,5.4,6.4)),((0,-1.0,10.8),(7.2,7.0,6.8)),((0,5.0,12.0),(6.0,5.2,6.0))],5,tex=pelo(10,.16)); r.P('straw',(0,0,4.8),(6.8,11,4.4),sobre='brown'); r.P('ferrugem',(0,-3.4,17.6),(5.0,9.4,2.6),sobre='brown',franja=.06)
    r.E('red',(0,6.4,12.8),(6.2,2.6,5.8),(-.42,0,0),liga=.4,tex=lambda u:1.6*((np.sin(u[...,0]*9)>.55)&(np.sin(u[...,2]*9)>.35))); r.C('red',(2.4,8.8,8.8),(4.4,9.8,4.4+sin(ph)*.6*w),1.9,.6,liga=.6); r.C('red',(2.0,8.8,8.8),(1.2,10.2,4.0-sin(ph)*.6*w),1.7,.6,liga=.6)
    if G:
        r.E('teal',(0,-2.2,16.6),(7.8,9.0,2.8),tex=bands(7,.5),liga=.8); r.E('cyan',(0,-2.2,18.0),(6.6,7.8,1.7),tex=lambda u:.9*np.sin(np.hypot(u[...,0],u[...,1])*14-t),b=.3,liga=.3)
        for x,y,q in((-3.4,-6.0,2.5),(3.2,-1.0,2.2),(-2.0,2.4,1.8)): r.E('leaf',(x,y,19.7),(q,q,.6),liga=.1)
        r.E('rose',(-3.4,-6.0,20.8),(1.8,1.8,1.3),liga=.2); r.E('pink',(-3.4,-6.0,21.8),1.0,liga=.2); r.C('leaf',(4.4,-7.4,18),(5.0,-8.4,28),.7,.5); r.C('brown',(4.9,-8.2,25.4),(5.1,-8.6,29.6),1.4,1.3,liga=.2)
        for s in(-1,1): r.C('cyan',(s*6.8,-2.2,17.0),(s*7.4,-1.8,9.6),1.7,1.0,bright=.4,liga=1.2); r.C('cyan',(s*6.4,2.8,16.6),(s*6.8,3.0,12.0),1.3,.9,bright=.4,liga=1.2)
    r.push((0,9.8,16.6),(sin(ph*2)*.04*w+GESTO.get('cab',0),0,0)); R=np.array([6.2,6.8,6.2]); r.E('brown',(0,0,0),R,lit=True,b=.4); r.E('brown',(0,5.6,-1.6),(4.9,4.6,4.4),lit=True,b=.3,liga=5); r.P('straw',(0,8.4,-4.4),(5.2,5,3.0),sobre='brown')
    for s in(-1,1): r.E('boot',(s*1.7,9.8,.4),(.8,.6,.6),liga=.2); r.E('brown',(s*4.4,-2.2,5.4),(1.8,1.4,2.0),liga=1.2); r.E('pink',(s*4.6,-1.2,5.4),(.9,.7,1.1),liga=.2); n=np.array([s*.70,.62,.36]); r.eye(n*R,n,'doce'); n=np.array([s*.90,.42,-.12]); r.eye(n*np.array([6.2,8.4,6.2]),n,'blush')
    r.eye((0,10.0,-3.0),(0,1,-.1),'smile'); r.E('lava',(0,.4,7.6),(2.9,2.9,2.6),b=.7,liga=.2); r.C('leaf',(0,.4,9.8),(.8,.2,12.0),.7,.4); r.E('leaf',(2.4,.2,11.4),(2.3,1.2,.8),(0,-.4,0),liga=.3); r.pop(); r.pop(); return r
def capim(ph=0,w=1,t=0): return capivara(ph,w,t,False)
def remanso(ph=0,w=1,t=0): return capivara(ph,w,t,True)
# ── GENTE ── corpo inteiro numa peça só; roupa com caimento, cabelo em mechas que nascem da cabeça
def cabeca(r,pele,R,olho,ex=.40,ez=-.14,boca='mouth',nariz=.95,ruge=True,queixo=True):
    q=np.array([R,R*.96,R*.96]); r.E(pele,(0,0,0),q,lit=True,b=.15,k=.5)
    if queixo: r.E(pele,(0,1.4,-R*.44),(R*.70,R*.72,R*.56),lit=True,b=.15,k=.5,liga=3)
    for s in(-1,1):
        n=esf(s*ex,ez); r.eye(n*q,n,olho); r.E(pele,(s*R*.96,-.4,-1.2),(1.1,1.5,1.9),liga=.8)
        if ruge: n=esf(s*(ex+.24),ez-.32); r.eye(n*q,n,'blush')
    if nariz: r.E(pele,(0,R*.97,-R*.32),(nariz*.8,nariz,nariz*.8),lit=True,b=.35,k=.5,liga=1.0)
    if boca: n=esf(0,-.60); r.eye(n*q,n,boca)
def mechas(r,m,ls,liga=1.5):
    for a,b,ra,rb in ls: r.C(m,a,b,ra,rb,liga=liga)
def corpo_heroi(r,ph,w,G):   # a mesma roupa para os dois: calça, bota de sola, casaquinho aberto na barra e cachecol de ouro
    amp=.62*w; dois(r,11.2,2.35,'navy','coral',ph,amp,9.8,2.55,1.9,2.2,sapato=True); lombo(r,'navy',[((0,0,11.4),(4.3,3.4,2.6))],2)
    lombo(r,'teal',[((0,0,18.6),(4.5,3.5,3.6)),((0,0,14.6),(4.7,3.7,3.4)),((0,0,11.8),(5.7,4.6,1.9))],3.4,tex=folds(7,.28)); r.P('gold',(0,0,10.6),(8,8,.85),sobre='teal'); r.P('porc',(0,5.0,17.4),(1.15,3,4.6),sobre='teal'); r.E('gold',(0,3.8,13.8),(1.0,.7,.9),liga=.2); r.E('coral',(0,.0,13.6),(5.0,4.0,.85),liga=.4)
    bracos(r,4.5,19.6,'teal' if G else 'porc','skinD',ph,amp*.9,9.0,1.95,1.5,1.7,.42,.32,'gold',1.12)
def lia(ph=0,w=1,t=0):
    r=Rig(massa=1.6); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0); r.push((0,0,b)); corpo_heroi(r,ph,w,False)
    r.E('gold',(0,.3,21.4),(4.5,4.3,1.6),b=.3,liga=.4,tex=folds(6,.4)); [r.C('gold',(q*1.0,-3.6,21.2),(q*2.4,-9.6-abs(sin(ph))*1.6*w,15.8+sin(ph+q)*1.6*w),1.5,.8,liga=.5) for q in(-1,1)]
    r.push((0,.2,29.8),(.06,0,sin(ph)*.05*w)); cabeca(r,'skinD',7.4,'heroi'); r.E('hairS',(0,-1.0,1.2),(8.3,7.9,7.8),clip=[((0,1,-.62),.30)],tex=strands(8,.35),liga=.6)
    mechas(r,'hairS',[((-1.0,5.0,6.2),(-6.4,6.6,1.2),2.6,.7),((.4,5.2,6.4),(-1.8,8.2,1.8),2.4,.6),((1.0,5.0,6.2),(3.0,7.9,1.8),2.4,.6),((2.0,4.6,6.0),(7.0,5.6,.8),2.6,.7),((-7.0,1.8,2.0),(-7.4,3.4,-6.6),1.9,.6),((7.0,1.8,2.0),(7.4,3.4,-6.6),1.9,.6),((-3.6,-6.4,-.6),(-4.4,-6.0,-6.0),2.4,.8),((3.6,-6.4,-.6),(4.4,-6.0,-6.0),2.4,.8),((0,-7.0,-1.0),(0,-6.6,-6.6),2.6,.8)])
    for q in(-1,1): r.E('hairS',(q*5.7,-2.6,8.6),(3.4,3.3,3.3),tex=rosca(.55),liga=.5); r.E('coral',(q*4.7,-1.9,6.4),(2.5,2.5,1.0),liga=.3); r.C('hairS',(q*6.6,-3.4,11.2),(q*8.0,-4.4,13.2),1.0,.3,liga=.8)
    r.pop(); r.pop(); return r
def nico(ph=0,w=1,t=0):
    r=Rig(massa=1.6); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0); r.push((0,0,b)); corpo_heroi(r,ph,w,True)
    r.E('gold',(0,.3,21.4),(4.9,4.7,1.8),b=.3,liga=.4,tex=folds(6,.4)); r.C('gold',(1.8,4.2,20.8),(3.0,5.4+sin(ph)*.6*w,15.0),1.5,.8,liga=.5)
    r.push((0,.2,29.8),(.06,0,sin(ph)*.05*w)); cabeca(r,'skinD',7.4,'heroi'); r.E('hairS',(0,-1.0,1.0),(8.1,7.8,7.4),clip=[((0,1,-.60),.28)],tex=strands(8,.35),liga=.6)
    mechas(r,'hairS',[((-3.6,4.6,5.2),(-7.6,6.8,.6),2.9,.5),((-1.0,5.2,6.2),(-2.8,9.0,1.6),2.9,.5),((1.4,5.2,6.2),(2.6,9.0,2.0),2.7,.5),((3.8,4.4,5.2),(7.8,6.4,1.0),2.9,.5),((-3.8,1.0,6.6),(-8.4,1.4,12.6),3.4,.5),((.2,.8,8.0),(-1.0,3.2,14.8),3.6,.5),((3.8,.4,6.8),(7.4,1.2,13.0),3.4,.5),((-6.0,-3.0,3.0),(-11.4,-5.4,6.0),3.2,.5),((6.0,-3.0,3.0),(11.2,-5.4,6.8),3.2,.5),((0,-5.0,5.0),(.8,-10.6,9.4),3.6,.5),((-3,-6.0,0),(-5.6,-10.2,-1.2),3.0,.5),((3,-6.0,0),(5.8,-10.2,-.4),3.0,.5),((-6.8,1.6,1.6),(-7.6,3.0,-3.8),1.8,.5),((6.8,1.6,1.6),(7.6,3.0,-3.8),1.8,.5)],1.8)
    r.pop(); r.pop(); return r
def ave(ph,w,t,G):   # Vitral: ave de vidro colorido. Rosácea: a cauda abre numa rosácea de vitral
    r=Rig(1.12 if G else 1.0); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0)
    for s in(-1,1):
        k=ph+(0 if s>0 else pi); q=vai(k)*.6*w*PASSADA[0]; l=max(0,cos(k))*2.6*w
        with r.membro():
            r.C('rose',(s*2.8,-.8,12+b),(s*3.3,-1.6+q*3,6.2+l),3.3,1.3); r.C('gold',(s*3.3,-1.6+q*3,6.6+l),(s*3.5,q*6,1.6+l),1.15,1.05); [r.C('gold',(s*3.5,q*6,1.4+l),(s*3.5+i*2.2,q*6+3.9-abs(i)*.6,.9+l),1.0,.55,liga=.5) for i in(-1,0,1)]; r.C('gold',(s*3.5,q*6,1.2+l),(s*3.5,q*6-2.8,1+l),.9,.45)
    r.push((0,0,b))
    if G:   # a rosácea: três anéis de vidro com caixilho dourado
        r.push((0,-7.0,19.0),(-.20,0,0)); op=1+.03*sin(t)+.05*sin(ph)*w; r.E('gold',(0,-.3,0),(17.6*op,.9,17.6*op),clip=[((0,0,-1),.60)],liga=.2)
        for R0,c,rr,mm in((14.4,14,2.9,('cob','rose')),(9.0,10,2.5,('cyan','lava')),(4.6,7,1.8,('rose','cob'))):
            for k in range(c):
                a=2*pi*(k+.5)/c
                if cos(a)<-.70 and R0>5: continue
                for y in(.7,-1.3): r.E(mm[k%2],(sin(a)*R0*op,y,cos(a)*R0*op),(rr*.92,.5,rr*1.25),(0,a,0),b=.6,liga=.1,lit=True)
        r.pop()
    lombo(r,'rose',[((0,-4.6,14.4),(5.0,5.4,4.6)),((0,-.4,15.0),(6.2,6.0,6.2)),((0,3.0,17.2),(4.8,4.4,5.4)),((0,4.6,21.6),(3.9,3.7,4.6))],4.5)
    r.P('gold',(0,6.0,14.6),(5.2,4.8,7.0),sobre='rose',tex=lambda u:.9*(np.sin(u[...,2]*11+3*np.abs(np.sin(u[...,0]*6)))>.3)-.5); r.P('cyan',(0,4.6,21.6),(6,6,1.1),sobre=('rose','gold'),b=.3)
    if not G:
        for i,(m,x) in enumerate((('cyan',-1.7),('gold',-.85),('rose',0),('gold',.85),('cyan',1.7))):
            v=sin(ph+i)*.6*w+sin(t+i)*.4; A,B=(x*1.4,-7.4,15.2),(x*5.2+v*.6,-13.8+abs(x),19.4+v-abs(x)*1.3)
            with r.membro(): r.C(m,A,B,1.2,2.1); r.E('cob',(x*5.6+v*.6,-14.6+abs(x),20.8+v-abs(x)*1.4),(2.6,1.5,3.0),(.5,x*.25,0),liga=1.0)
            r.E('lava',(x*5.6+v*.6,-13.9+abs(x),21.4+v-abs(x)*1.4),(1.3,1.1,1.5),b=.5,liga=.1)
    for s in(-1,1):
        fl=.50+abs(sin(ph))*.45*w+.06*sin(t)+GESTO.get('asa',0); r.push((s*5.0,1.2,18.4),(-.15,-s*fl,0))
        with r.membro():
            r.E('rose',(s*.5,-.6,-1.2),(2.0,4.6,3.8),tex=pelo(7))
            for i,m in enumerate(('cob','cyan','cyan','gold','rose')): r.C(m,(s*.7,1.4-i*1.3,-1.6-.4*i),(s*(2.0+.35*i),-3.4-i*2.0,-9.6+i*1.5),2.1,.7,liga=.7)
        r.pop()
    r.push((0,6.4,27.6),(sin(ph*2)*.07*w+GESTO.get('cab',0),0,0)); R=np.array([6.5,6.1,6.0]); r.E('rose',(0,0,0),R,lit=True,k=.75,liga=4.5); r.P('gold',(0,5.4,-2.8),(4.8,4.2,3.4),sobre='rose'); [r.P('cob',(s*4.2,4.4,1.8),(2.9,3.2,3.4),(0,s*.3,0),sobre=('rose','gold')) for s in(-1,1)]
    r.C('gold',(0,4.6,-.6),(0,10.6,-3.0),2.5,.5,bright=.3,liga=1.4); r.P('boot',(0,8.6,-2.6),(3,3.4,.28),(-.36,0,0),sobre='gold',todos=True)
    if GESTO.get('boca'): r.C('gold',(0,4.6,-2.4),(0,9.2,-6.0),1.8,.4,bright=-.3,liga=.6); r.E('coral',(0,6.6,-3.0),(1.3,1.8,.9),liga=.2)
    for i,(m,L) in enumerate((('gold',9.0),('cyan',8.0),('cob',7.0))):
        for s in((-1,1) if i else(0,)): B=(s*(2.2+i*2.6),-2.2-i*2.4,4.6+L); r.C(m,(s*1.2,1.4-i*1.6,4.4),B,1.3,1.5); r.E('lava',(B[0],B[1],B[2]+.8),(1.4,1.2,1.7),b=.5,liga=.3)
    carinha(r,R,'heroA',.60,.10,ruge=False); r.pop(); r.pop(); return r
def vitral(ph=0,w=1,t=0): return ave(ph,w,t,False)
def rosacea(ph=0,w=1,t=0): return ave(ph,w,t,True)
def fornalho(ph=0,w=1,t=0):   # a evolução do Telhinho: couraça de basalto e telha, forno aceso nas costas
    r=Rig(1.12); b=abs(sin(ph))*1.1*w+(sin(t)*.4 if not w else 0); rk=lambda u:-.7*(np.sin(u[...,0]*7+np.sin(u[...,2]*6))*np.sin(u[...,1]*8+u[...,2]*5)>.5)
    quatro(r,b,ph,w,'basalt',None,6.6,7.4,11.4,4.4,3.0,3.6,5.2,1.8,garra='gold'); r.push((0,0,b)); lombo(r,'basalt',[((0,-6.4,12.6),(7.6,6.4,6.8)),((0,0,13.4),(8.6,8.6,7.6)),((0,6.6,14.2),(7.2,6.0,7.0))],5,tex=rk); r.P('lava',(0,0,5.6),(5.6,9,4.2),sobre='basalt',b=.5)
    r.push((0,-1.4,14.4)); r.E('teal',(0,0,0),(10.4,12.8,9.4),clip=[((0,0,-1),-.12)],b=-.6,liga=.3)
    for i,a in enumerate(np.linspace(-1.2,1.2,6)):
        for j,q in enumerate(np.linspace(-1.35,1.35,7 if i%2 else 6)): n=np.array([sin(q)*cos(a*.35),sin(a)*cos(q*.45),cos(q)*cos(a)]); n/=np.linalg.norm(n); r.E('teal' if (i+j)%3 else 'cob',n*np.array([10.3,12.7,9.3]),(3.4,3.4,1.9),(-a*.95,q*.95,0),tex=escama(1.4))
    r.pop()
    with r.membro(): r.C('clay',(0,-3.0,21),(0,-3.4,30.6),5.0,2.9,tex=lambda u:.4*np.sin(u[...,2]*9)); r.E('gold',(0,-3.2,26.0),(4.4,4.4,1.1),liga=.3); r.E('gold',(0,-3.4,31.2),(3.8,3.8,1.3),liga=.3); r.E('lava',(0,-3.4,32.4),(2.8,2.8,1.1),b=1.5,liga=.1,lit=True); r.E('boot',(0,1.2,24.4),(2.3,1.2,2.8),liga=.2); r.E('lava',(0,1.9,24.2),(1.6,1.0,2.1),b=1.2,liga=.1,lit=True)
    with r.membro(): Q=[np.array([sin(ph)*2.4*w*a,-11.4-a*11,12.4-a*5]) for a in np.linspace(0,1,5)]; [r.C('basalt',Q[i],Q[i+1],4.4-.75*i,4.4-.75*(i+1)) for i in range(4)]; [r.C('gold',Q[4],Q[4]+np.array([s*3.0,-2.0,2.2]),1.3,.3) for s in(-1,1)]
    for i in(1,2,3): r.P('teal',Q[i],(6,1.0,6),sobre='basalt',todos=True)
    r.push((0,12.6,17.0),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([7.6,7.2,6.8]); r.E('basalt',(0,0,0),R,liga=5); r.E('basalt',(0,5.2,-2.2),(5.4,5.0,4.0),liga=4); r.P('cream',(0,6.8,-4.4),(6.6,6,3.2),sobre='basalt'); [r.E('boot',(s*1.7,9.8,-.6),(.9,.6,.6),liga=.2) for s in(-1,1)]; r.C('gold',(0,7.4,.8),(0,11.6,7.6),2.2,.4,liga=.8)
    r.E('teal',(0,-1.0,2.8),(8.0,7.0,6.2),clip=[((0,1,-.7),.16)],tex=bands(9,.5),liga=.3)
    for s in(-1,1): r.C('gold',(s*5.2,-.6,4.4),(s*9.6,.6,8.0),2.4,1.5,liga=.8); r.C('gold',(s*9.6,.6,8.0),(s*10.4,3.0,12.6),1.5,.3); r.C('cream',(s*3.4,8.6,-3.4),(s*3.8,9.6,-7.4),1.1,.35,liga=.4)
    carinha(r,R,'fogo',.56,.10,ruge=False); r.pop(); r.pop(); return r
def carneiro(ph,w,t,G):   # Nuvelo: ovelha de nuvem. Trovelão: carneiro de nuvem de temporal, chifres em dobro e um raio no peito
    r=Rig(1.14 if G else 1.0); b=abs(sin(ph))*1.2*w+(sin(t)*.4 if not w else 0); e=1.16 if G else 1.0; quatro(r,b,ph,w,'navy','gold',3.9*e,4.9*e,8.4,2.6*e,1.7*e,2.0*e,5,1.8,dedos=2,meia=1.1); r.push((0,0,b)); rs=np.random.default_rng(4)
    r.E('wool',(0,-1,12.6),(7.4*e,9.0*e,6.6*e),b=-.2)
    for i in range(34):
        z=1-(i+.5)/34*1.62; a=i*2.39996; q=math.sqrt(max(0,1-z*z)); r.E('wool',(7.0*e*q*sin(a),-1+8.6*e*q*cos(a),12.6+6.2*e*z),(2.9+rs.uniform(-.4,.7))*e,tex=rosca(.55),liga=1.15)
    if G: r.P('lav',(0,-1,6.4),(13,15,6.4),sobre='wool',b=-.2,franja=.05); [r.C('gold',(s*A[0],*A[1:]),(s*B[0],*B[1:]),1.3,.8,bright=1,liga=.2) for s in(-1,1) for A,B in(((9.2,3.4,19),(11.4,.6,14.6)),((11.4,.6,14.6),(9.8,-1.4,14.4)),((9.8,-1.4,14.4),(11.4,-4.0,8.6)))]
    r.E('wool',(0,-10.6*e,13.4*e),2.9*e,tex=rosca(.55),liga=1.2)
    if G: r.C('gold',(0,-14,16.4),(0,-19.6,20.4),1.2,.3,bright=.6)
    else: r.E('red',(0,6.4,12.4),(4.7,3.0,4.6),(-.5,0,0),liga=.4); r.E('gold',(0,9.8,9.0),(2.0,1.9,2.0),b=.4,liga=.3); r.E('boot',(0,11.5,8.4),(.5,.5,.9),liga=.1)
    r.push((0,9.4*e,16.6*e),(sin(ph*2)*.06*w+GESTO.get('cab',0),0,0)); R=np.array([5.7,5.7,6.0])*e; r.E('navy',(0,0,0),R,lit=True,b=.4); r.E('navy',(0,4.0*e,-2.4*e),(3.9*e,3.5*e,3.2*e),b=.6,liga=4); r.eye((0,7.4*e,-1.7*e),(0,1,.1),'nose'); r.eye((0,7.0*e,-3.9*e),(0,1,-.2),'mouth')
    for x,y,z in((-3.6,1.0,4.4),(0,2.0,5.2),(3.6,1.0,4.4),(-1.9,-.6,6.8),(2.0,-.6,6.8),(0,-2.6,6.0)): r.E('wool',(x*e,y*e,z*e),2.7*e,tex=rosca(.5),liga=1.1)
    if G: r.C('gold',(-.8,7.0,4.0),(.8,7.2,1.2),1.0,.6,bright=1,liga=.2)
    for s in(-1,1):
        orelha(r,s,(4.6*e,-.6,1.2),(9.4*e,-.2,-1.6),'navy','pink',1.7,1.0,.7)
        n=20 if G else 13; Q=[np.array([s*(4.9*e+k*.14),-1.2*e-(3.7*e-k*.13)*sin(k/(n-1)*(5.4 if G else 4.9))*.95,2.6*e+(3.7*e-k*.13)*cos(k/(n-1)*(5.4 if G else 4.9))]) for k in range(n)]
        with r.membro(): [r.C('gold',Q[k],Q[k+1],(2.0-k*1.4/n)*e,(2.0-(k+1)*1.4/n)*e,bright=.35*(k%2),liga=.7) for k in range(n-1)]
    carinha(r,R,'fogo' if G else 'ouro',.56,.14,ruge=not G); r.pop(); r.pop(); return r
def nuvelo(ph=0,w=1,t=0): return carneiro(ph,w,t,False)
def trovelao(ph=0,w=1,t=0): return carneiro(ph,w,t,True)
def carvalhao(ph=0,w=1,t=0):   # Bolota evoluído: urso com ombros de tronco, galhada de carvalho e musgo
    r=Rig(1.14); b=abs(sin(ph))*1.3*w+(sin(t)*.4 if not w else 0); cas=lambda f=8:(lambda u:.6*np.sin(np.arctan2(u[...,0],u[...,1])*f+np.sin(u[...,2]*4)*1.3))
    r.push((0,0,b),(0,sin(ph)*.05*w,0)); dois(r,7.6,4.4,'brown',None,ph,.5*w,6.2,4.0,3.2,3.4); lombo(r,'brown',[((0,-.6,10.6),(8.2,7.2,6.4)),((0,0,17.0),(8.4,6.8,6.6)),((0,-7.0,8.8),(2.6,2.4,2.4))],5,tex=pelo(8)); r.P('cream',(0,6.0,12.0),(6.0,4.8,7.6),sobre='brown',franja=.05)
    bracos(r,8.4,19.4,'brown','brown',ph,.55*w,10.4,3.5,2.9,3.2,.60,.55)
    for s in(-1,1):
        r.E('ferrugem',(s*8.6,-.4,20.8),(4.8,4.9,3.9),(0,s*.5,0),tex=cas(7),liga=1.2); r.P('leaf',(s*8.6,-.6,25.0),(6,6,2.6),sobre='ferrugem',b=.2,franja=.12); r.C('ferrugem',(s*10.8,-1,22.4),(s*14.6,-2.0,27.0),1.5,.5); r.E('leaf',(s*14.9,-2.0,27.8),(2.6,1.5,1.4),(0,s*.5,0),liga=.4)
    r.E('leaf',(0,1.6,20.8),(7.4,6.4,2.0),tex=folds(9,.8),liga=.6)
    r.push((0,2.0,27.0),(GESTO.get('cab',0),sin(ph)*.04*w,0)); R=np.array([9.0,8.0,7.5]); r.E('brown',(0,0,0),R,tex=pelo(8,.15),lit=True,b=.5); lombo(r,'brown',[((-4.6,2,-3.0),(4.0,4.4,3.4)),((4.6,2,-3.0),(4.0,4.4,3.4))],3.5,lit=True,b=.5); focinho(r,'brown',(0,6.2,-2.6),(4.0,3.6,3.0),'boot','mouth',claro='cream',nz=1.35); r.E('ferrugem',(0,3.6,5.0),(6.6,4.8,2.4),(-.35,0,0),tex=cas(9),liga=.6); r.P('leaf',(0,1.0,8.4),(6,5,3.0),sobre='ferrugem',franja=.1)
    for s in(-1,1):
        r.E('brown',(s*7.8,-.6,3.6),(2.9,1.9,3.0),liga=1.6); r.E('pink',(s*7.9,.9,3.6),(1.6,.9,1.7),liga=.2)
        with r.membro(): r.C('ferrugem',(s*3.4,-1.4,6.0),(s*7.0,-2.4,13.4),2.0,1.5,tex=cas(6)); r.C('ferrugem',(s*7.0,-2.4,13.4),(s*6.0,-3.0,20.0),1.5,.6); r.C('ferrugem',(s*6.6,-2.4,12.4),(s*12.6,-2.6,17.0),1.4,.6)
        for x,z,q in((6.0,20.6,3.0),(13.0,17.8,3.0),(9.4,17.0,2.5),(7.8,14.4,1.9)): r.E('leaf',(s*x,-2.6,z),(q,q*.8,q*.8),tex=pelo(6,.4),b=.2,liga=.8)
        r.E('straw',(s*11.2,-1.0,14.2),(1.4,1.4,1.8),liga=.2); r.E('boot',(s*11.2,-1.0,15.6),(1.7,1.7,.9),liga=.2)
    carinha(r,R,'fogo',.48,.08,ruge=False); r.pop(); r.pop(); return r
def mariposa(ph,w,t,G):   # Lumari: mariposa-lamparina, flutua de asas erguidas. Luzerna: quatro asas com caixilho de ouro, coroa de chamas e a lanterna cheia
    r=Rig(1.12 if G else 1.0); k=ph if w else t; r.lift=1; r.push((0,0,(12 if G else 10)+sin(k)*1.7)); fl=sin(k*2)*.32-GESTO.get('asa',0)*.35
    veia=lambda u:.9*np.sin(np.arctan2(u[...,1],u[...,0])*9)-1.5*(np.hypot(u[...,0],u[...,1])>.86)
    for s in(-1,1):   # as asas saem das costas, abertas para os lados e para trás, bem visíveis
        r.push((s*1.6,-2.4,8.4),(1.12,-s*(.34+fl),-s*.60)); L=1.16 if G else 1.0
        with r.membro():
            if G: r.E('gold',(s*8.2*L,0,1.4),(9.9*L,7.6*L,.55),(0,0,s*.45),liga=.2,lit=True,k=.5)
            r.E('lav',(s*8.0*L,0,1.4),(8.8*L,6.5*L,1.0),(0,0,s*.45),tex=veia,liga=.3,lit=True,b=.2,k=.42); r.P('gold',(s*10.6*L,1.4,1.4),(3.5*L,2.9*L,3),sobre='lav',b=.5); r.P('plum',(s*10.6*L,1.4,1.4),(1.8*L,1.5*L,3.4),sobre='gold'); r.P('cream',(s*11.0*L,1.9,1.4),(.8,.7,3.6),sobre='plum',b=1)
            if G: r.E('gold',(s*5.6*L,-6.9*L,.2),(6.9*L,5.3*L,.5),(0,0,s*.9),liga=.2,lit=True,k=.5)
            r.E('plum',(s*5.4*L,-6.8*L,.2),(5.8*L,4.3*L,.9),(0,0,s*.9),tex=veia,liga=.3,lit=True,b=.2,k=.42); r.P('glow',(s*6.6*L,-8.4*L,.2),(1.9,1.7,3),sobre='plum',b=.6)
            if G: [r.C('gold',(s*(8.6+q*1.0),-10.6-q*2.4,-.6-q*.4),(s*(9.4+q*1.0),-12.8-q*2.4,-1-q*.4),1.1-.2*q,.9-.2*q,liga=.5) for q in range(3)]
        r.pop()
    with r.membro(): r.E('glow',(0,-3.4,.6),(3.9,4.4,5.2),(.55,0,0),tex=bands(8,.7),b=.9,lit=True,liga=2)
    if G: r.E('gold',(0,-2.6,4.8),(4.0,4.0,1.0),(.4,0,0),liga=.3); r.E('gold',(0,-5.4,-3.8),(2.2,2.2,1.4),(.5,0,0),liga=.4)
    lombo(r,'plum',[((0,-.8,5.6),(4.4,3.9,4.2))]); 
    for q in range(10): a=2*pi*q/10; r.E('cream',(sin(a)*4.7,.8+cos(a)*3.4,7.0+cos(a)*.6),(2.5,2.3,2.3),liga=1.3)   # a gola fofa
    [r.C('plum',(s*2.0,2.0,4.2),(s*2.2,4.2,1.8+.4*sin(k)),1.1,.8) for s in(-1,1)]
    r.push((0,2.4,13.2),(GESTO.get('cab',0),0,0)); R=np.array([7.0,6.4,6.5]); r.E('lav',(0,0,0),R,tex=pelo(8,.15),lit=True,b=.2); lombo(r,'lav',[((-3.6,1.6,-2.4),(3.4,3.6,2.9)),((3.6,1.6,-2.4),(3.4,3.6,2.9))],3,lit=True,b=.2); r.P('cream',(0,5.4,-3.6),(4.6,4,3.0),sobre='lav'); n=np.array([0,.93,-.40]); r.eye(n*np.array([6,7.0,6.6]),n,'mouth')
    if G: r.E('gold',(0,5.4,3.6),(1.5,1.0,1.9),b=.5,liga=.3)
    for s in(-1,1):
        z=11.0+(2.6 if G else 0)+sin(k+s)*.5
        with r.membro(): r.C('gold' if G else 'plum',(s*2.4,1.4,5.0),(s*4.4,2.0,z-2.4),1.0,.8); r.C('gold' if G else 'plum',(s*4.4,2.0,z-2.4),(s*7.2,3.6,z),.8,.6)
        for q in range(3): r.E('lav',(s*(4.6+q*1.0),2.0+q*.5,z-2.6+q*1.0),(1.9-.3*q,.6,.8),(0,-s*.5,0),liga=.4)
        r.E('glow',(s*7.6,3.9,z+.9),2.1 if G else 1.8,b=1,lit=True,liga=.3)
    if G:
        for x,h in((-3.4,8.8),(0,10.8),(3.4,8.8)): r.C('gold',(x,-.6,5.2),(x*1.2,-.8,h-1),1.2,.8); r.C('lava',(x*1.2,-.8,h-.4),(x*1.25,-.8,h+4+sin(t+x)*.5),1.8,.2,bright=1)
    carinha(r,R,'calmo',.54,-.02); r.pop(); r.pop(); return r
def lumari(ph=0,w=1,t=0): return mariposa(ph,w,t,False)
def luzerna(ph=0,w=1,t=0): return mariposa(ph,w,t,True)
def mico(ph,w,t,G):   # Trisco: juba dourada que estala. Trovisco: a juba vira coroa de raios
    r=Rig(1.14 if G else 1.02); b=abs(sin(ph))*1.7*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.06*w,0))
    with r.membro():
        Q=[np.array([sin(ph+a*2)*1.4*a*w+sin(t+a*3)*.6*a+2.5*a,-4.0-7.4*sin(a*2.5),6.4+a*(21 if G else 16)-3*sin(a*3)]) for a in np.linspace(0,1,9)]; [r.C('navy',Q[i],Q[i+1],1.8,1.8) for i in range(8)]; r.E('gold',Q[8],(2.6,2.6,3.2),liga=1.4,b=.3)
    if G: [r.P('gold',Q[i],(3,3,.8),sobre='navy',todos=True) for i in(3,5)]
    dois(r,6.8,2.6,'navy','cream',ph,.65*w,5.8,2.4,1.6,1.9,meia=1.6); lombo(r,'navy',[((0,-.2,8.6),(4.5,4.0,3.9)),((0,.2,13.0),(4.7,3.9,4.2))],4,tex=pelo(8),b=.2); r.P('cream',(0,3.8,10.6),(3.3,3.0,5.4),sobre='navy',franja=.05); bracos(r,4.4,14.8,'navy','cream',ph,.75*w,9.0,1.8,1.4,1.75,.55,.5,'gold')
    r.push((0,1.0,21.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); n0=13 if G else 11; r.E('gold',(0,-1.4,.2),(7.6,6.0,7.2),b=-.2)
    for q in range(2):   # a juba: pontas que nascem de uma bola de pelo só
        for k in range(n0): a=2*pi*(k+.5*q)/n0; R1=(12.4 if G else 10.6)-q*1.3; up=1+.32*max(0,cos(a))*(1.6 if G else 1); r.C('wool' if G and k%3==0 and q==0 else 'gold',(sin(a)*5.4,-1.2-q*2.0,cos(a)*5.4),(sin(a)*R1,-2.8-q*2.6,cos(a)*R1*up+sin(t+k)*.3),2.9,.35,bright=.25-.5*q,liga=1.4)
    R=np.array([6.3,6.6,5.8]); r.E('cream',(0,1.4,-.4),R,lit=True,b=.2,liga=.6); lombo(r,'cream',[((-3.0,3.4,-2.8),(2.9,3.0,2.5)),((3.0,3.4,-2.8),(2.9,3.0,2.5))],2.6,lit=True,b=.2); focinho(r,'cream',(0,6.0,-2.4),(2.7,2.4,2.2),'navy',nz=1.0); r.P('coral',(0,6.8,4.0),(4.4,3.4,1.7),sobre='cream')
    for s in(-1,1): r.E('cream',(s*7.0,.0,.6),(1.9,1.3,2.4),liga=.5); r.E('pink',(s*7.1,.9,.6),(1.0,.7,1.4),liga=.2)
    if G: r.C('wool',(-1.4,5.0,6.0),(1.2,6.2,3.4),1.0,.8,bright=1,liga=.2); r.C('wool',(1.2,6.2,3.4),(-.4,6.8,1.8),.9,.4,bright=1,liga=.2)
    carinha(r,np.array([6.3,7.9,5.8]),'fogo' if G else 'heroA',.56,.02,ruge=not G); r.pop(); r.pop(); return r
def trisco(ph=0,w=1,t=0): return mico(ph,w,t,False)
def trovisco(ph=0,w=1,t=0): return mico(ph,w,t,True)
def tamandua(ph,w,t,G):   # Tamico: colete escuro e cauda de brasa. Fogaréu: a cauda é uma fogueira
    r=Rig(1.14 if G else 1.02); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.06*w,0)); T=1.28 if G else 1.0
    Q=[np.array([sin(ph+a)*1.2*a*w,-3.6-a*9.4*T,6.0+a*a*17*T]) for a in np.linspace(0,1,8)]; q_=lambda a:(2.4+4.4*sin(pi*min(1,a*.86+.08)))*T*.92
    with r.membro(): [r.C('hairR',Q[i],Q[i+1],q_(i/7),q_((i+1)/7),tex=pelo(5,.4)) for i in range(7)]; r.C('hairR',Q[7],Q[7]+np.array([0,-.6,5.0*T]),q_(1),.6)
    r.P('basalt',Q[0],(8,8,4.4),sobre='hairR',todos=True); r.P('lava',Q[5]+np.array([0,0,-1.0]),(12,12,4.6*T),sobre='hairR',b=.5,todos=True,franja=.12); r.P('gold',Q[7]+np.array([0,-.4,2.4*T]),(12,12,6.4*T),sobre=('lava','hairR'),b=.7,todos=True,franja=.14)
    if G: [r.C('lava' if k%2 else 'gold',(sin((k-2)*.42)*4,-16,27),(sin((k-2)*.42)*9,-17.6,35+3*cos((k-2)*.84)+sin(t*2+k)*.7),2.8,.3,bright=.8,liga=1.2) for k in range(5)]
    dois(r,6.8,3.0,'cream','basalt',ph,.55*w,5.6,2.8,2.0,2.3,meia=1.8); lombo(r,'cream',[((0,-.4,9.0),(5.5,5.0,4.6)),((0,0,14.0),(5.1,4.4,4.6))],4.5,tex=pelo(8)); r.P('basalt',(0,-2.6,13.0),(7.6,6.0,5.6),sobre='cream',b=.2); r.E('lava' if G else 'coral',(0,.6,17.2),(4.9,4.5,1.5),tex=folds(7,.5),liga=.4)
    bracos(r,5.0,15.4,'basalt','cream',ph,.55*w,8.6,2.3,1.9,2.2,.50,.6)
    r.push((0,1.6,21.6),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.3,6.1,5.8]); r.E('cream',(0,0,0),R,lit=True,b=.2); r.C('cream',(0,3.0,-.8),(0,13.4,-4.4),4.3,1.6,bright=.2,liga=3); r.E('boot',(0,14.6,-4.6),(1.4,1.1,1.1),liga=.3); r.eye((0,13.6,-5.8),(0,1,-.4),'nose'); [r.P('basalt',(s*4.6,5.6,-.4),(2.2,5.6,1.5),(-.34,0,0),sobre='cream',todos=True) for s in(-1,1)]
    for s in(-1,1): r.E('cream',(s*4.8,-1.6,4.6),(2.3,1.5,2.7),liga=1.4); r.E('pink',(s*4.9,-.4,4.6),(1.2,.7,1.6),liga=.2)
    if G: [r.C('lava' if k%2 else 'gold',(0,2.4-k*2.4,4.8),(0,.8-k*3.4,10.4-k*.6),2.2,.3,bright=.7,liga=1) for k in range(4)]
    carinha(r,R*np.array([1.02,1.02,1]),'fogo' if G else 'doce',.66,.20,ruge=False); r.pop(); r.pop(); return r
def tamico(ph=0,w=1,t=0): return tamandua(ph,w,t,False)
def fogareu(ph=0,w=1,t=0): return tamandua(ph,w,t,True)
def noz(a=1.1): return lambda u:.75*a*np.sin(9*u[...,0]+2.6*np.sin(6*u[...,2]+3*u[...,1]))*np.cos(5*u[...,2]-2*np.sin(6*u[...,1]))-2.2*(np.abs(u[...,0])<.075)   # casca de noz: rugas e a emenda no meio
def folhinha(r,a,b,m='leaf',L=1.7,k=.3): r.C(m,a,b,L,.3,bright=k,liga=.6)
def ourico(ph=0,w=1,t=0):   # Folhiço: ouriço com espinhos de folha de outono
    r=Rig(1.02); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); quatro(r,b,ph,w,'cream','clay',3.8,4.4,6.0,2.3,1.6,1.9,4.4,1.5,meia=1.0); r.push((0,0,b)); lombo(r,'cream',[((0,-3.4,8.0),(5.4,5.0,4.6)),((0,2.6,8.6),(5.4,5.2,4.9))]); r.E('brown',(0,-2.2,10.6),(7.2,7.8,7.0),b=-.8,liga=.5)
    for i,a in enumerate(np.linspace(-1.35,.95,6)):
        for j,q in enumerate(np.linspace(-1.5,1.5,8 if i%2 else 7)): n=np.array([sin(q)*cos(a*.4),sin(a)*cos(q*.35),cos(q)*cos(a)]); n/=np.linalg.norm(n); c=np.array([0,-2,10.4]); r.C(('lava','straw','coral','gold','hairR')[(i*2+j)%5],c+n*np.array([6.2,6.8,6.2]),c+n*np.array([11.8,12.8,11.6])+np.array([0,-1.6,.6+sin(t+i)*.2]),2.7,.25,bright=.15,liga=.6)
    r.push((0,7.6,10.8),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.3,5.9,5.9]); r.E('cream',(0,0,0),R,lit=True,b=.2,k=.8,liga=4); focinho(r,'cream',(0,5.0,-1.6),(2.8,4.0,2.3),'boot',nz=1.15,liga=3)
    for s in(-1,1): r.E('brown',(s*4.8,.2,4.6),(2.2,1.5,2.4),liga=.8); r.E('pink',(s*4.9,1.3,4.5),(1.2,.7,1.4),liga=.2)
    folhinha(r,(0,1.0,5.2),(2.8,2.4,9.6),L=1.9); folhinha(r,(0,1.0,5.2),(-2.8,2.0,8.4),'green',1.7,.5); carinha(r,R,'doce',.56,.10); r.pop(); r.pop(); return r
def lontra(ph=0,w=1,t=0):   # Nenúfa: lontrinha com uma folha de nenúfar na cabeça
    r=Rig(1.02); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0)
    r.push((0,0,b),(0,sin(ph)*.06*w,0))
    with r.membro(): Q=[np.array([sin(ph+a*2)*2.2*a*w+sin(t+a*2)*.5*a,-2.4-a*11.5,6.4-a*4.4+a*a*3.4]) for a in np.linspace(0,1,6)]; [r.C('blue',Q[i],Q[i+1],3.8-.56*i,3.8-.56*(i+1)) for i in range(5)]
    dois(r,6.2,2.9,'blue','cyan',ph,.55*w,5.0,2.9,2.0,2.4,meia=1.2); lombo(r,'blue',[((0,-.4,8.6),(5.8,5.2,4.9)),((0,.2,14.2),(4.9,4.4,5.4))],5); r.P('cream',(0,4.6,11.0),(4.2,3.6,7.6),sobre='blue',franja=.04); r.P('navy',(0,-5.0,12.4),(3.4,2.6,8.0),sobre='blue',b=.5)
    bracos(r,4.6,16.0,'blue','cyan',ph,.6*w,7.8,2.0,1.6,1.8,.50,.8)
    r.push((0,1.0,22.2),(GESTO.get('cab',0),sin(ph)*.05*w,0)); R=np.array([7.8,7.0,6.6]); r.E('blue',(0,0,0),R,lit=True,b=.15,liga=3.4); lombo(r,'blue',[((-3.4,3.8,-2.4),(3.4,3.0,2.8)),((3.4,3.8,-2.4),(3.4,3.0,2.8))],3,lit=True,b=.15); focinho(r,'blue',(0,5.6,-2.0),(3.0,2.8,2.4),'navy',claro=None,nz=1.35); r.P('cream',(0,6.8,-4.0),(6.4,4.8,3.4),sobre='blue')
    for s in(-1,1): r.E('blue',(s*6.6,-.4,3.6),(1.9,1.4,1.9),liga=1); [r.C('cream',(s*3.8,7.0,-2.0-q*1.1),(s*8.2,6.6,-1.4-q*1.9),.45,.2,liga=.1) for q in(0,1)]
    r.E('leaf',(0,-.6,6.6),(8.8,8.2,1.0),(.06,.10,0),tex=lambda u:.8*np.sin(np.arctan2(u[...,0],u[...,1])*9),liga=.3); r.E('rose',(2.6,-1.4,8.2),(2.4,2.4,1.5),liga=.3); r.E('pink',(2.6,-1.4,9.2),(1.6,1.6,1.3),liga=.3); r.E('gold',(2.6,-1.4,10.4),(.8,.8,.7),liga=.2); carinha(r,R,'doce',.52,.12); r.pop(); r.pop(); return r
def esquilo(ph=0,w=1,t=0):   # Faísco: esquilo de rabo de brasa
    r=Rig(1.02); b=abs(sin(ph))*1.6*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.05*w,0))
    Q=[np.array([sin(t+a*2)*.7*a+sin(ph)*1.2*a*w,-3.4-7.4*sin(a*2.5)-1.0*a,6.0+a*20.5]) for a in np.linspace(0,1,9)]; g=lambda a:2.0+4.0*sin(pi*min(1,a*.80+.05))
    with r.membro(): [r.C('hairR',Q[i],Q[i+1],g(i/8),g((i+1)/8),tex=pelo(6,.35)) for i in range(8)]; r.C('hairR',Q[8],Q[8]+np.array([0,2.6,2.6]),g(1),.6)
    r.P('lava',Q[6]+np.array([0,0,1.0]),(9,9,6.0),sobre='hairR',todos=True,b=.3,franja=.12); r.P('gold',Q[8]+np.array([0,.6,1.0]),(9,9,5.6),sobre=('hairR','lava'),todos=True,b=.6,franja=.12)
    dois(r,6.2,2.9,'hairR','cream',ph,.6*w,5.0,2.9,1.8,2.1,meia=1.1); lombo(r,'hairR',[((0,-.4,8.2),(5.2,4.9,4.4)),((0,.2,13.2),(4.5,4.0,4.4))],4.4); r.P('cream',(0,4.2,10.0),(3.7,3.2,6.4),sobre='hairR',franja=.05); bracos(r,4.2,14.6,'hairR','cream',ph,.6*w,7.4,1.8,1.4,1.7,.36,1.0)
    r.push((0,1.0,20.6),(sin(ph*2)*.04*w+GESTO.get('cab',0),0,0)); R=np.array([7.4,6.8,6.5]); r.E('hairR',(0,0,0),R,lit=True,b=.2,liga=3); lombo(r,'hairR',[((-3.8,2.6,-2.6),(3.4,3.4,2.8)),((3.8,2.6,-2.6),(3.4,3.4,2.8))],3,lit=True,b=.2); focinho(r,'hairR',(0,5.4,-2.0),(2.5,2.3,2.0),'boot',nz=1.0); r.P('cream',(0,6.4,-4.2),(6.2,4.6,3.2),sobre='hairR')
    for s in(-1,1): orelha(r,s,(4.2,-.6,4.0),(6.4,-1.2,11.0),'hairR','pink',2.8,.9); r.C('lava',(s*6.2,-1.2,10.4),(s*7.2,-1.6,14.4),1.3,.25,bright=.8,liga=.8)
    r.C('gold',(0,4.4,5.0),(0,1.4,9.4),1.9,.3,bright=.4,liga=1); carinha(r,R,'heroA',.52,.10); r.pop(); r.pop(); return r
def toupeira(ph=0,w=1,t=0):   # Toupim: toupeira de mãozonas, com um broto na cabeça
    r=Rig(1.04); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); r.push((0,0,b),(0,sin(ph)*.07*w,0)); dois(r,4.8,3.6,'brown','pink',ph,.5*w,3.6,2.8,2.2,2.5,meia=1.4); lombo(r,'brown',[((0,-.4,8.0),(7.8,7.0,6.2)),((0,.2,14.6),(7.0,6.3,6.4))],6,tex=pelo(9,.2),lit=True); r.P('straw',(0,5.4,7.4),(5.4,4.6,5.6),sobre='brown',franja=.05); r.P('ferrugem',(0,-6.0,14.0),(5.6,4.0,9.4),sobre='brown',franja=.06)
    for s in(-1,1):
        a=GESTO['braco'][s]*.8 if s in GESTO.get('braco',{}) else sin(ph+(0 if s>0 else pi))*.5*w; r.push((s*6.4,1.2,12.6),(a+.25,s*-.25,0))
        with r.membro(): r.E('brown',(0,0,0),(2.9,3.0,3.2)); r.C('brown',(0,0,0),(s*1.0,1.8,-4.0),2.7,2.2); r.E('pink',(s*1.4,3.0,-5.6),(3.7,2.4,3.4),liga=1.2); [r.C('cream',(s*1.4+i*2.1,4.0,-7.0),(s*1.6+i*2.7,5.8,-10.0),1.1,.3,liga=.4) for i in(-1,0,1)]
        r.pop()
    r.push((0,0,14.6),(GESTO.get('cab',0)*.5,0,0)); R=np.array([7.2,6.6,6.6]); r.C('brown',(0,3.0,-.4),(0,8.6,-1.0),4.2,2.6,bright=.1,liga=3); r.E('pink',(0,9.8,-1.0),(2.6,1.8,2.1),lit=True,liga=.5); [r.E('rose',(2.2*sin(q*1.047),11.2,-1.0+1.8*cos(q*1.047)),(.8,.8,.75),b=.4,liga=.3) for q in range(6)]; carinha(r,R,'doce',.56,.22); r.eye((0,8.0,-4.2),(0,1,-.3),'smile'); r.pop()
    r.C('leaf',(0,0,20.4),(0,-.4,24.8),1.0,.7,liga=.5); r.E('leaf',(3.2,-.4,25.8),(3.6,2.0,1.0),(0,-.5,0),b=.3,liga=.5,tex=lambda u:-1.2*(np.abs(u[...,1])<.14)); r.E('leaf',(-3.0,-.4,25.4),(3.1,1.9,.9),(0,.5,0),liga=.5,tex=lambda u:-1.2*(np.abs(u[...,1])<.14)); r.pop(); return r
def coruja(ph=0,w=1,t=0):   # Pufim: filhote de coruja, uma bola de pluma
    r=Rig(1.02); b=abs(sin(ph))*2.2*w+(sin(t)*.4 if not w else 0)
    for s in(-1,1):
        q=sin(ph+(0 if s>0 else pi))*.6*w
        with r.membro(): r.C('gold',(s*3.0,0,6+b),(s*3.2,q*4,1.6),1.4,1.1); [r.C('gold',(s*3.2,q*4,1.3),(s*3.2+i*2.0,q*4+3.2-abs(i)*.5,.9),1.0,.6,liga=.5) for i in(-1,0,1)]
    r.push((0,0,b),(0,sin(ph)*.06*w,0)); lombo(r,'wool',[((0,-.4,10.0),(8.8,8.0,7.0)),((0,0,16.4),(8.4,7.6,7.0))],6,tex=pelo(8,.2),lit=True,b=.1); [r.C('wool',(x,-6.0,8.4),(x*1.5,-11.4,6.0),2.4,.6,bright=-.3) for x in(-2.0,0,2.0)]
    for x,y,z in((-4.6,4.8,7.2),(0,6.6,6.0),(4.6,4.8,7.2),(-2.4,6.6,9.2),(2.4,6.6,9.2)): r.C('cream',(x,y*.8,z+1.2),(x*1.05,y*1.12,z-2.4),2.6,.5,liga=1.0)
    r.push((0,0,16.0),(GESTO.get('cab',0)*.4,0,0)); R=np.array([8.4,7.6,7.2]); [r.E('cream',(s*3.5,5.4,.6),(4.4,2.6,4.6),(0,0,s*-.35),lit=True,b=.2,k=.6,liga=.6) for s in(-1,1)]; r.C('gold',(0,7.4,.4),(0,9.8,-2.0),1.5,.4,liga=.6)
    if GESTO.get('boca'): r.E('coral',(0,7.8,-2.4),(1.5,1.2,1.9),liga=.2)
    for s in(-1,1):
        n=np.array([s*.42,.90,.10]); r.eye(np.array([s*3.7,8.0,.8]),n,'calmo'); n=np.array([s*.80,.55,-.32]); r.eye(n*R,n,'blush'); r.C('wool',(s*4.6,.6,4.6),(s*8.0,-.6,11.2),2.8,.4,liga=2); r.P('blue',(s*8.0,-.6,11.0),(3,3,3.0),sobre='wool',todos=True,b=.6)
    r.pop()
    for s in(-1,1):
        f=.22+abs(sin(ph))*.7*w+GESTO.get('asa',0); r.push((s*7.6,-.6,15.6),(0,-s*f,0))
        with r.membro(): r.E('wool',(s*.8,-.6,-3.0),(2.1,4.6,5.6)); [r.C('blue',(s*1.2,1.8-q*2.2,-4.4),(s*1.6,.8-q*2.6,-9.6+q*.9),1.8,.5,bright=.6,liga=.6) for q in range(3)]
        r.pop()
    r.pop(); return r
def lebre(ph=0,w=1,t=0):   # Lebrilho: lebrezinha de orelhas que acendem
    r=Rig(1.02); b=abs(sin(ph))*2.6*w+(sin(t)*.35 if not w else 0); quatro(r,b,ph,w,'lav','cream',3.3,4.6,7.2,2.3,1.5,1.9,5.4,2.6,meia=1.2,coxa=1.38); r.push((0,0,b)); lombo(r,'lav',[((0,-4.0,9.4),(5.4,5.2,5.4)),((0,2.0,10.0),(4.6,5.0,4.8)),((0,4.6,13.0),(3.6,3.4,4.2))],4.5,b=.4); r.E('glow',(0,-8.8,11.4),3.3,b=.5,lit=True,liga=.8)
    [r.P('gold',(s*5.0,-3.4+q*3.0,11.8-abs(q)*1.6),(2.0,.95,.95),sobre='lav',todos=True,b=.7) for s in(-1,1) for q in(-1,0,1)]
    for k in range(8): a=2*pi*k/8; r.E('cream',(sin(a)*4.2,4.4+cos(a)*2.4,12.0+cos(a)*.8),(2.4,2.2,2.3),liga=1.3)
    r.push((0,5.4,18.0),(sin(ph*2)*.06*w+GESTO.get('cab',0),0,0)); R=np.array([7.0,6.5,6.2]); r.E('lav',(0,0,0),R,lit=True,b=.5); lombo(r,'lav',[((-3.4,2.6,-2.4),(3.2,3.2,2.6)),((3.4,2.6,-2.4),(3.2,3.2,2.6))],3,lit=True,b=.5); focinho(r,'lav',(0,5.2,-1.8),(2.3,2.2,1.9),'pink',nz=.85); r.P('cream',(0,6.4,-4.0),(5.8,4.4,3.0),sobre='lav')
    for s in(-1,1):
        d=sin(t+s)*.6+sin(ph)*1.2*w
        with r.membro(): r.C('lav',(s*2.8,-.8,4.4),(s*4.0,-2.0+d*.6,11.0),2.0,2.7,bright=.4); r.C('lav',(s*4.0,-2.0+d*.6,11.0),(s*5.2,-3.6+d,19.0),2.7,.6,bright=.4)
        r.C('pink',(s*3.2,1.0,6.6),(s*4.2,.4+d*.6,12.4),1.1,1.3,liga=.2); r.P('glow',(s*5.0,-3.4+d,18.6),(4,4,5.2),sobre='lav',todos=True,b=.9)
    r.E('gold',(0,5.4,3.7),(1.4,.9,1.6),b=.8,liga=.3); carinha(r,R,'calmo',.54,.08); r.pop(); r.pop(); return r
def veado(ph,w,t,G):   # Galhim: veadinho de galhos que ainda brotam; Galhardo: a copa inteira na cabeça e um manto de musgo
    r=Rig(1.16 if G else 1.02); b=abs(sin(ph))*2.0*w+(sin(t)*.35 if not w else 0); P='hairR' if G else 'brown'
    quatro(r,b,ph,w,P,'boot',3.1,5.2,10.2,2.5,1.25,1.6,5.8,2.6,dedos=2,meia=1.5,coxa=1.12); r.push((0,0,b)); lombo(r,P,[((0,-5.4,12.4),(4.7,4.8,4.7)),((0,-.6,12.2),(4.4,6.0,4.3)),((0,4.2,13.2),(4.5,4.2,5.0)),((0,6.2,18.4),(3.0,2.9,4.4))],4.5,b=.3 if G else 0); r.P('cream',(0,1.0,7.6),(4.0,8.4,2.8),sobre=P); r.P('cream',(0,8.4,13.6),(2.9,3.6,6.4),sobre=P,franja=.06)
    if not G:
        for x,y,z in((-4.4,-5.0,15.0),(4.4,-5.0,15.0),(-3.0,-7.6,15.6),(3.0,-7.6,15.6),(-4.0,-1.6,15.0),(4.0,-1.6,15.0),(-1.0,-3.4,17.0),(1.2,-6.0,17.2),(1.4,-.6,16.6)): r.P('cream',(x,y,z),1.45,sobre=P,b=1.0,todos=True)
    else:
        r.E('green',(0,-1.2,14.4),(5.9,7.6,4.4),tex=pelo(7,.5),liga=.8); [r.C('green' if k%2 else 'leaf',(s*4.8,-6.4+k*3.2,14.6),(s*6.2,-6.9+k*3.3,8.0+(k%2)*1.6),2.2,.3,liga=1.0) for s in(-1,1) for k in range(5)]
        for x,y,z,m in((-3.2,-4.6,18.0,'rose'),(3.2,-2.0,18.2,'gold'),(.2,-6.8,17.8,'porc')): r.E(m,(x,y,z),(1.7,1.7,1.1),b=.4,liga=.3); r.E('gold' if m!='gold' else 'lava',(x,y,z+1.0),.7,liga=.1)
        [r.C('cream',(x,7.0,17.0),(x*1.4,10.0,10.4+abs(x)*.5),2.2,.4,liga=1) for x in(-2.0,0,2.0)]
    r.C('cream',(0,-8.6,14.6),(0,-11.4,15.8),2.0,.9,liga=1); folhinha(r,(0,-9.6,16.0),(0,-13.0,19.2+sin(t)*.4))
    r.push((0,8.2,23.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.0,6.0,5.7]); r.E(P,(0,0,0),R,lit=True,b=.45,liga=3); r.C(P,(0,2.6,-1.4),(0,8.2,-2.8),3.7,2.2,bright=.45,liga=3); r.E('boot',(0,10.0,-2.2),(1.2,.9,.9),liga=.3); r.P('cream',(0,8.0,-5.2),(4.4,6,3.0),sobre=P,todos=True); r.P('cream',(0,5.4,4.6),(1.3,3,2.6),sobre=P); r.eye((0,9.6,-4.0),(0,1,-.3),'smile')
    for s in(-1,1):
        orelha(r,s,(4.0,-1.4,2.6),(10.6,-1.8,6.0),P,'pink',2.1,.8,.7); folhinha(r,(s*9.6,-1.6,5.8),(s*12.8,-2.0,7.2),L=1.4)
        if not G:
            with r.membro(): r.C('boot',(s*2.2,-.4,4.6),(s*3.4,-1.2,11.0),1.15,.8,bright=1.2); r.C('boot',(s*3.0,-.9,8.2),(s*5.6,-.4,11.0),.9,.6,bright=1.2)
            folhinha(r,(s*3.4,-1.2,10.8),(s*2.2,-1.2,15.0),L=1.9); folhinha(r,(s*3.6,-1.2,11.0),(s*6.0,-1.6,14.2),'green',1.6,.6); r.E('pink',(s*5.9,-.3,11.4),1.4,b=.3,liga=.3)
        else:
            Q=[np.array([s*x,y,z]) for x,y,z in((2.2,-.6,4.6),(4.4,-2.0,9.2),(7.0,-2.8,13.0),(7.8,-2.6,17.2))]
            with r.membro(): [r.C('boot',Q[q],Q[q+1],1.7-.25*q,1.45-.25*q,bright=1.0) for q in range(3)]; r.C('boot',(s*4.2,-1.8,8.8),(s*7.6,.8,10.6),1.2,.6,bright=1.0); r.C('boot',(s*6.8,-2.8,12.6),(s*11.2,-2.4,13.8),1.2,.6,bright=1.0); r.C('boot',(s*5.4,-2.4,10.8),(s*3.4,-2.6,15.8),1.1,.6,bright=1.0)
            for x,y,z,q,m in((8.0,-2.8,18.2,3.1,'leaf'),(11.4,-2.6,14.6,2.6,'leaf'),(3.4,-3.0,16.8,2.7,'green'),(6.0,-4.2,15.2,2.6,'green'),(8.0,1.0,11.4,1.9,'leaf')): r.E(m,(s*x,y,z+sin(t+x)*.2),(q,q*.9,q*.85),tex=pelo(5,.4),b=.3,liga=.8)
            r.E('gold',(s*10.2,-.8,11.4),(1.4,1.4,1.7),b=.2,liga=.2); r.E('boot',(s*10.2,-.8,12.7),(1.5,1.5,.8),b=.8,liga=.2)
    carinha(r,R,'ouro' if G else 'doce',.66,.10); r.pop(); r.pop(); return r
def galhim(ph=0,w=1,t=0): return veado(ph,w,t,False)
def galhardo(ph=0,w=1,t=0): return veado(ph,w,t,True)
def caranoz(ph=0,w=1,t=0):   # caracol que mora numa noz, com um broto que nasceu na rachadura
    r=Rig(1.04); o=lambda a:max(0,sin(ph+a*5.0))*w; b=(sin(ph)*.5*w if w else sin(t)*.35); Q=[np.array([sin(ph*.5+a*3)*.5*w,-14.0+a*21,1.7+o(a)*1.1+sin(pi*a)*.8]) for a in np.linspace(0,1,8)]
    for i in range(7): r.E('straw',(Q[i]+Q[i+1])/2,(1.4+3.4*sin(pi*min(1,.10+i*.115)),2.9,1.7+.5*sin(pi*i/6)),liga=2.6,tex=bands(5,.25))
    r.push((0,-3.4,13.2+b),(.16+sin(ph)*.04*w,0,sin(ph)*.05*w)); r.E('brown',(0,0,0),(8.8,9.5,9.2),tex=noz(1.25),b=.35,liga=.3); r.P('must',(0,0,0),(1.0,14,14),sobre='brown',b=-.4); r.E('boot',(0,8.2,-4.6),(5.4,2.2,3.6),liga=.4)
    r.C('green',(0,-1.0,8.6),(.4,-1.4,13.6),1.1,.7); r.E('leaf',(3.6,-1.4,14.6),(3.9,2.2,1.0),(0,-.5,0),b=.3,tex=lambda u:-1.2*(np.abs(u[...,1])<.14),liga=.5); r.E('leaf',(-3.0,-1.4,14.0),(3.4,2.0,.9),(0,.5,0),tex=lambda u:-1.2*(np.abs(u[...,1])<.14),liga=.5); r.P('green',(-5.6,2.6,7.4),(3.4,3.6,3.2),sobre='brown',b=.4,franja=.14); r.P('green',(5.6,-3.6,7.4),(3.2,3.4,3.0),sobre='brown',b=.4,franja=.14); r.pop()
    r.C('straw',(0,4.6,3.0),(0,8.4,11.4+b),3.6,3.2,bright=.1,liga=4); r.push((0,9.4,15.0+b),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,sin(ph)*.05*w)); R=np.array([6.3,5.9,5.6]); r.E('straw',(0,0,0),R,lit=True,b=.45,k=.7,liga=4); r.P('cream',(0,4.8,-3.4),(4.8,4,2.6),sobre='straw',todos=True); r.eye((0,5.9,-2.0),(0,1,-.2),'smile')
    for s in(-1,1): d=sin(t+s)*.6+sin(ph+s)*.8*w; r.C('straw',(s*2.4,.4,4.0),(s*4.8+d*.4,1.2,10.6),1.4,.8,bright=.4); r.E('leaf',(s*4.9+d*.4,1.3,11.6),1.9,b=.5,liga=.4)
    carinha(r,R,'doce',.54,.12); r.pop(); return r
def quebranoz(ph=0,w=1,t=0):   # caititu de colar branco: o elmo e a couraça são cascas de noz
    r=Rig(1.12); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); quatro(r,b,ph,w,'basalt','boot',4.4,5.8,7.6,3.0,1.8,2.1,4.6,1.7,dedos=2,meia=1.4); r.push((0,0,b)); lombo(r,'basalt',[((0,-6.0,10.8),(6.4,5.4,6.0)),((0,0,11.4),(7.0,7.4,6.6)),((0,5.4,12.6),(6.2,5.4,6.6))],5,tex=pelo(10,.3),b=.4); r.P('wool',(0,6.4,12.6),(11,1.8,11),(-.35,0,0),sobre='basalt',b=.2,franja=.03)
    r.E('brown',(0,-3.2,13.0),(7.9,8.6,7.0),clip=[((0,.25,-1),.05)],tex=noz(1.2),b=.4,liga=.4); r.P('leaf',(-4.4,-2.6,19.4),(2.8,3.0,3.0),sobre='brown',franja=.14)
    for k in range(6): a=k/5; r.C('straw',(0,-9.6+a*7,17.6+sin(a*3)*1.6),(0,-12.4+a*7,20.6+sin(a*3)*1.8),1.7,.25,bright=.2,liga=.8)
    r.push((0,11.0,14.6),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.6,6.6,6.2]); r.E('basalt',(0,0,0),R,lit=True,b=.6,liga=4.5); r.C('basalt',(0,3.0,-1.4),(0,10.0,-3.0),4.2,2.7,bright=.7,liga=3); r.E('pink',(0,12.2,-3.1),(2.7,1.2,2.4),lit=True,b=.2,liga=.4); [r.E('boot',(s*1.1,13.2,-3.0),(.55,.4,.8),liga=.1) for s in(-1,1)]
    r.E('brown',(0,-.8,1.8),(7.1,6.8,6.0),clip=[((0,.75,-1),.02)],tex=noz(1.0),b=.5,liga=.3); r.C('leaf',(0,-1.0,7.4),(2.8,-1.6,10.6),1.3,.3,liga=.4)
    for s in(-1,1): r.C('cream',(s*2.8,8.2,-4.2),(s*4.6,9.6,-.6),1.1,.3,bright=.6,liga=.4); orelha(r,s,(4.6,-2.0,3.6),(7.6,-2.6,9.2),'basalt','pink',2.2,.7)
    carinha(r,R,'bravo',.62,.10,ruge=False); r.pop(); r.pop(); return r
def sapumelo(ph=0,w=1,t=0):   # sapinho com um cogumelo de luz na cabeça
    r=Rig(1.04); b=max(0,sin(ph))*3.0*w+(sin(t)*.4 if not w else 0); e=max(0,sin(ph))*w; r.push((0,0,b))
    for s in(-1,1):
        with r.membro(): r.E('leaf',(s*5.4,-2.6-e*1.6,5.2),(3.3,5.0,3.8),(.25,0,s*-.25),b=.1); r.C('leaf',(s*6.4,-4.6-e*2,3.4),(s*6.8,-1.4-e*4,1.8),2.0,1.5); r.E('leaf',(s*7.0,1.6-e*4.0,1.5),(2.4,3.6,1.2),(0,0,s*-.3)); [r.C('leaf',(s*7.0,2.6-e*4,1.3),(s*7.4+i*1.9,5.8-e*4,1.0),1.0,.8,liga=.5) for i in(-1,0,1)]
        with r.membro(): r.C('leaf',(s*4.4,3.0,8.0),(s*5.2,5.6+e*1.2,2.2),2.2,1.5); [r.C('leaf',(s*5.2,6.0+e*1.2,1.7),(s*5.2+i*1.9,8.2+e*1.2-abs(i)*.4,1.1),1.1,.8,liga=.5) for i in(-1,0,1)]
    lombo(r,'leaf',[((0,-1.6,7.0),(6.8,6.6,5.4)),((0,2.0,9.4),(6.2,5.4,5.8))],5); r.P('cream',(0,6.0,6.6),(5.0,4.6,5.4),sobre='leaf',tex=bands(7,.4)); [r.P('green',(x,y,z),(1.9,1.9,1.9),sobre='leaf',b=.4) for x,y,z in((-4.6,-5.0,10.8),(4.8,-4.4,10.8),(0,-7.4,9.6))]
    r.push((0,2.4,15.0),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([8.4,6.9,5.7]); r.E('leaf',(0,0,0),R,lit=True,b=.2,liga=4.5); [r.E('leaf',(s*4.7,2.4,3.2),(3.2,3.2,3.2),lit=True,b=.2,liga=2) for s in(-1,1)]; r.P('cream',(0,4.4,-4.6),(8.6,6.4,3.4),sobre='leaf',b=.4); r.eye((0,6.6,-1.8),(0,1,-.2),'smile')
    for s in(-1,1): n=np.array([s*.42,.88,.18]); r.eye(np.array([s*4.7,2.4,3.0])+n*3.2,n,'calmo'); n=np.array([s*.80,.56,-.14]); r.eye(n*R,n,'blush')
    d=sin(t)*.05+sin(ph)*.07*w; r.push((0,-1.8,4.4),(0,d,0)); r.C('porc',(0,0,-1.0),(0,0,5.6),3.5,2.9,bright=.2); r.E('glow',(0,0,5.2),(8.4,8.0,1.6),b=.9,tex=lambda u:1.1*np.sin(np.arctan2(u[...,0],u[...,1])*18),lit=True,liga=.2); r.E('plum',(0,0,5.6),(10.2,9.6,7.4),clip=[((0,0,-1),.02)],b=-.1,liga=.3)
    for x,y,q in((0,7.0,2.5),(-6.0,4.0,2.1),(6.2,3.4,2.3),(-2.8,-1.6,2.7),(3.6,-2.8,2.3),(-7.4,-3.6,2.0),(7.4,-4.4,2.0),(0,-7.6,2.3)): r.P('glow',(x,y,5.6+7.4*math.sqrt(max(0,1-(x/10.2)**2-(y/9.6)**2))),q,sobre='plum',b=1.2)
    r.pop(); r.pop(); r.pop(); return r
def bicatoco(ph=0,w=1,t=0):   # pica-pau de topete vermelho, que bate na madeira para conversar
    r=Rig(1.03); b=abs(sin(ph))*2.6*w+(sin(t)*.4 if not w else 0)
    for s in(-1,1):
        q=sin(ph+(0 if s>0 else pi))*.55*w
        with r.membro(): r.C('gold',(s*2.8,0,7+b),(s*3.0,q*4,1.6),1.4,1.0); [r.C('gold',(s*3.0,q*4,1.3),(s*3.0+i*2.0,q*4+3.3-abs(i)*.5,.9),.95,.5,liga=.5) for i in(-1,0,1)]
    r.push((0,0,b),(-.06,sin(ph)*.06*w,0)); [r.C('navy' if i else 'wool',(i*1.6,-4.6,8.4),(i*3.0,-14.6,4.0+abs(i)*.6+sin(t)*.3),2.6,.9,bright=.3,liga=.8) for i in(-1,1,0)]
    lombo(r,'navy',[((0,-1.4,9.6),(5.8,6.0,5.8)),((0,.2,14.2),(5.8,5.6,5.8)),((0,1.0,18.6),(4.6,4.4,4.4))],5,b=.1); r.P('wool',(0,6.0,10.8),(4.6,4.4,7.4),sobre='navy',tex=lambda u:-2.2*(np.sin(u[...,2]*11+np.abs(u[...,0])*3)>.5))
    for s in(-1,1):
        f=.16+abs(sin(ph))*.8*w+GESTO.get('asa',0); r.push((s*5.4,-.6,16.4),(.12,-s*f,0))
        with r.membro(): r.E('navy',(s*.6,-.8,-2.6),(1.9,4.4,4.6),b=.4); [r.C('navy',(s*.9,1.0-q*1.9,-3.6),(s*1.4,-1.8-q*2.4,-10.4+q*1.6),2.0,.4,bright=.4,liga=.7) for q in range(3)]
        for q in range(3): r.P('wool',(s*1.6,-1.4+q*.3,-3.4-q*2.4),(4,6.4,.62),sobre='navy',todos=True,b=.4)
        r.pop()
    r.push((0,1.4,23.2),(sin(ph*2)*.10*w+GESTO.get('cab',0),0,0)); R=np.array([6.6,6.4,6.2]); r.E('navy',(0,0,0),R,lit=True,b=.2,liga=4); [r.P('wool',(s*4.4,4.6,-1.4),(3.7,4.0,4.0),sobre='navy',b=.4) for s in(-1,1)]; [r.P('red',(s*5.4,3.4,-4.6),(2.0,2.4,1.5),sobre=('navy','wool'),b=.3) for s in(-1,1)]
    r.C('must',(0,4.8,-1.0),(0,14.8,-2.6),2.5,.45,bright=.2,liga=1.4)
    if GESTO.get('boca'): r.C('must',(0,4.6,-2.8),(0,11.8,-7.2),1.8,.4,bright=-.4,liga=.6); r.E('coral',(0,7.4,-3.4),(1.2,2.2,.9),liga=.2)
    for k in range(6): a=k/5; r.C('red',(0,3.6-a*7.6,4.0+1.2*sin(pi*a)),(0,1.8-a*13.4,12.6+2.6*sin(pi*a)-a*4.4+sin(t+k)*.3),3.0,.35,bright=.3 if k%2 else -.2,liga=1.1)
    carinha(r,R,'heroi',.64,.10,ruge=False); r.pop(); r.pop(); return r
def salamandra(ph,w,t,G):   # Tiritico: salamandrinha que treme de frio. Tiritão, o chefe: bebeu o calor do forno, que brilha na barriga dele, e continua com frio
    r=Rig(1.52 if G else 1.04); tr=sin(t*9)*.22+(sin(ph*3)*.15 if w else 0); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); P,Q=('blue','cyan') if G else ('cyan','porc')
    c=[np.array([sin(ph+a*3)*3.0*a*w+sin(t+a*2)*.9*a+tr*a,-4.0-a*15.0,6.6-a*3.6+a*a*6.0]) for a in np.linspace(0,1,8)]
    with r.membro(): [r.C(P,c[i],c[i+1],4.6-.56*i,4.6-.56*(i+1)) for i in range(7)]; [r.C(Q,c[i]+np.array([0,0,1.4]),c[i]+np.array([0,-1.8,5.4-.36*i+2.0*sin(i*.5)]),1.7,.3,bright=.4,liga=1) for i in range(1,8)]
    for x,y,k in((-1,1,0),(1,1,pi),(-1,-1,pi),(1,-1,0)):
        a=sin(ph+k)*.6*w; l=max(0,cos(ph+k))*1.4*w
        with r.membro(): r.E(P,(x*4.0,y*4.4,6.4+b),(2.6,3.0,2.6)); r.C(P,(x*4.4,y*4.4,6.2+b),(x*7.4,y*4.8+a*2.5,4.6+l+b*.5),2.4,1.8); r.C(P,(x*7.4,y*4.8+a*2.5,4.6+l+b*.5),(x*7.2,y*4.8+a*5,1.6+l),1.8,1.5); [r.C(P,(x*7.2,y*4.8+a*5+.4,1.3+l),(x*7.2+i*2.0,y*4.8+a*5+3.2-abs(i)*.5,1.0+l),1.05,.75,liga=.5) for i in(-1,0,1)]
        r.P(Q,(x*7.2,y*4.8+a*5+1.6,.6+l),(4,4,1.7),sobre=P,todos=True)
    r.push((tr,0,b)); lombo(r,P,[((0,-4.4,7.4),(5.2,5.4,4.6)),((0,1.0,7.8),(5.8,5.8,5.0)),((0,5.4,9.6),(4.9,4.4,4.6))],5); r.P(Q,(0,1.0,3.2),(5.6,10,3.4),sobre=P,b=.2)
    if G: r.P('lava',(0,.6,4.4),(9,7.4,4.6),sobre=(P,Q),b=.6+.5*sin(t),franja=.06); r.P('gold',(0,2.6,3.2),(8,5.4,4.2),sobre=('lava',Q,P),b=1.0+.5*sin(t),franja=.06); [r.C('porc',(s*x,y,11.0-abs(x)*.4),(s*x*1.6,y-1.4,16.6-abs(y)*.3),1.7,.2,bright=.7,liga=.7) for s in(-1,1) for x,y in((2.4,-1.0),(2.2,-4.6),(1.9,2.4))]
    else: r.E('red',(0,5.6,9.8),(4.9,2.3,4.0),(-.35,0,0),tex=bands(6,.8),liga=.4); r.C('red',(2.6,7.0,8.0),(4.2,8.4,3.6+tr),1.6,.6,liga=.6)
    r.push((tr*.6,9.0,13.0),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,tr*.10)); R=np.array([8.4,7.2,6.2]); r.E(P,(0,0,0),R,lit=True,b=.3,liga=4.5); r.E(P,(0,3.2,-2.2),(6.8,5.4,3.6),lit=True,b=.3,liga=4); r.P(Q,(0,4.6,-5.0),(8.4,7,3.4),sobre=P,b=.2); r.eye((0,8.4,-2.4),(0,1,-.2),'mouth' if G else 'smile'); [r.E('boot',(s*1.4,8.4,-.4),(.5,.4,.4),liga=.1) for s in(-1,1)]
    for s in(-1,1):
        n=np.array([s*.62,.76,.22]); r.eye(n*R,n,'calmo' if G else 'doce'); n=np.array([s*.84,.54,-.18]); r.eye(n*R,n,'blush')
        for k,(z,q) in enumerate(((4.2,9.4),(1.0,10.8),(-2.2,8.8))):   # as brânquias, três plumas de cada lado
            d=sin(t*1.3+k)*.7; A,B=np.array([s*6.2,-1.6,z*.7]),np.array([s*(q+2.0),-6.4-k*1.6,z*1.5+2.0+d])
            with r.membro(): r.C('rose' if not G else 'lav',A,B,1.6,.4,bright=.2); [r.C('pink' if not G else 'porc',A*(1-j)+B*j,A*(1-j)+B*j+np.array([s*.6,-.8,h_]),.8,.2,bright=.4,liga=.5) for j in(.42,.70,.96) for h_ in(2.8,-2.6)]
    if G: [r.C('porc',(x,1.2,5.0),(x*1.4,.4,h_),1.8,.2,bright=.8,liga=.7) for x,h_ in((-2.7,10.8),(0,13.0),(2.7,10.8))]
    r.pop(); r.pop(); return r
def tiritico(ph=0,w=1,t=0): return salamandra(ph,w,t,False)
def tiritao(ph=0,w=1,t=0): return salamandra(ph,w,t,True)
def besolume(ph=0,w=1,t=0):   # besourinho com um lampião atrás
    r=Rig(1.04); b=abs(sin(ph))*1.2*w+(sin(t)*.35 if not w else 0)
    for x in(-1,1):
        for j,y in enumerate((4.6,.4,-3.8)):
            a=sin(ph+(0 if (x>0)==(j%2==0) else pi))*.6*w
            with r.membro(): r.C('boot',(x*4.0,y,6.6+b),(x*7.8,y+a*4,6.2+b),1.6,1.2,bright=.6); r.C('boot',(x*7.8,y+a*4,6.2+b),(x*8.6,y+a*5+.4,1.4),1.2,.8,bright=.6); r.E('boot',(x*8.8,y+a*5+1.1,1.0),(1.1,1.7,.9),b=.6)
    r.push((0,0,b)); r.E('boot',(0,-1.0,8.0),(6.0,8.0,4.4),b=.4); r.E('glow',(0,-9.6,8.2),(4.7,5.4,4.6),lit=True,b=1.0+.6*sin(t),tex=bands(7,.5),liga=1.5)
    r.E('teal',(0,-2.2,9.6),(7.2,8.6,6.4),clip=[((0,0,-1),.12)],b=.3,liga=.5); r.P('boot',(0,-2.2,14),(.5,12,6),sobre='teal'); [r.P('leaf',(s*3.8,y,14.2-abs(y+2)*.16),(1.9,2.1,3.0),sobre='teal',b=.8) for s in(-1,1) for y in(-5.6,.2)]; r.P('gold',(0,-2.2,8.6),(12,14,.8),sobre='teal',b=.4)
    r.push((0,8.2,10.6),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([6.6,6.0,5.8]); r.E('teal',(0,0,0),R,lit=True,b=.7,liga=1.2); r.E('teal',(0,2.8,-2.0),(4.9,4.0,3.4),lit=True,b=.7,liga=3); r.P('cream',(0,5.0,-2.8),(5.4,4.6,3.2),sobre='teal',b=.2); r.eye((0,6.6,-2.4),(0,1,-.1),'smile')
    for s in(-1,1): d=sin(t+s)*.6+sin(ph+s)*.8*w; r.C('boot',(s*2.2,.8,4.6),(s*3.6,1.6,8.0+d),.9,.7,bright=.8); r.C('boot',(s*3.6,1.6,8.0+d),(s*5.8,3.0,9.8+d),.7,.6,bright=.8); r.E('glow',(s*6.2,3.2,10.4+d),1.8,b=1.0,lit=True,liga=.3)
    r.C('gold',(0,4.0,3.8),(0,7.0,8.0),1.5,.3,bright=.4,liga=.8); carinha(r,R,'doce',.58,.10); r.pop(); r.pop(); return r
def morcefolha(ph=0,w=1,t=0):   # morcego de asas de folha, que dorme pendurado e voa de cabeça para baixo por engano
    r=Rig(1.08); q=t*1.0+ph; h=6.0+sin(q)*1.0; f=sin(q*2+.6)*.45+GESTO.get('asa',0)*.5; r.push((0,0,h),(0,sin(ph)*.06*w,0)); nerv=lambda u:-1.4*(np.abs(u[...,0])<.13)-.4*(np.sin(u[...,2]*9+np.abs(u[...,0])*6)>.6)
    for s in(-1,1):
        r.push((s*3.8,-1.4,12.4),(0,-s*(.06+f),s*.28))
        with r.membro():
            r.C('brown',(0,0,0),(s*6.0,-.6,4.4),1.4,1.0,bright=.6); r.C('brown',(s*6.0,-.6,4.4),(s*15.4,-1.6,4.4),1.0,.4,bright=.6)
            for k,(x,z,l) in enumerate(((3.4,1.6,6.4),(7.2,4.0,8.4),(11.0,4.4,7.4),(14.2,4.4,5.0))): r.E('leaf' if k%2 else 'green',(s*x,-1.4,z-l*.55),(3.0,.8,l*.82),(0,s*.12,0),b=.3,tex=nerv,liga=.5,lit=True,k=.55)
        r.pop()
    for s in(-1,1): r.C('boot',(s*2.0,.4,4.4),(s*2.2,2.0,.6),1.1,.7,bright=.5); 
    lombo(r,'plum',[((0,-.2,7.6),(5.2,4.8,4.8)),((0,.4,12.0),(5.0,4.6,4.4))],5); r.P('lav',(0,4.6,8.4),(3.9,3.6,5.8),sobre='plum',b=.2,franja=.06); [r.E('wool',(x,2.6-abs(x)*.3,14.8),(2.4,2.3,2.2),liga=1.2) for x in(-4,-2,0,2,4)]
    r.push((0,1.6,19.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([7.2,6.6,6.3]); r.E('plum',(0,0,0),R,lit=True,b=.5); lombo(r,'plum',[((-3.6,2.4,-2.4),(3.2,3.4,2.7)),((3.6,2.4,-2.4),(3.2,3.4,2.7))],3,lit=True,b=.5); focinho(r,'plum',(0,5.4,-1.6),(2.4,2.0,1.9),'boot',nz=1.0); r.P('lav',(0,6.2,-3.8),(5.8,4.4,3.0),sobre='plum',b=.3); [r.C('cream',(s*1.5,7.0,-3.2),(s*1.6,7.4,-5.2),.6,.2,bright=.6,liga=.1) for s in(-1,1)]
    for s in(-1,1): r.push((s*4.4,-.6,3.8),(0,s*.42,0)); r.E('green',(0,0,5.4),(3.5,1.2,6.8),b=.5,tex=nerv,liga=1); r.E('pink',(0,.9,3.8),(1.7,.7,4.2),liga=.2); r.pop()
    folhinha(r,(0,1.0,5.6),(1.8,.4,10.2),L=1.5,k=.4); carinha(r,R,'ouro',.54,.08); r.pop(); r.pop(); return r
def saia(r,m,z0,r0,z1,r1,liga=.5,tex=None,b=0,ph=0,w=0,n=9):   # saia ou capa com pregas que balançam: um cone franzido, aberto embaixo
    for k in range(n): a=2*pi*(k+.5)/n; v=sin(ph+a)*.5*w; r.C(m,(sin(a)*r0*.45,cos(a)*r0*.40,z0),(sin(a)*(r1-1.7)+v*.4,cos(a)*(r1-1.7)*.90+v,z1),r0*.60,r1*.40,tex=tex,bright=b,liga=1.6)
def pes(r,ph,amp,sp=2.4,m='boot',q=2.0):
    for s in(-1,1):
        a=sin(ph+(0 if s>0 else pi))*amp; l=max(0,cos(ph+(0 if s>0 else pi)))*amp*2
        with r.membro(): r.C(m,(s*sp,a*4,5.5),(s*sp,a*5,2+l),q*.85,q*.85); r.E(m,(s*sp,a*5+q*.45,q*.8+l),(q*.92,q*1.45,q*.8),liga=1.2)
def tome(ph=0,w=1,t=0):   # Tomé: o vendedor da feira, chapéu de palha e um cesto de jarros nas costas
    r=Rig(massa=1.6); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); amp=.58*w; r.push((0,0,b)); dois(r,11.0,2.35,'blue','boot',ph,amp,9.6,2.5,1.9,2.1,sapato=True); lombo(r,'blue',[((0,0,11.4),(4.3,3.4,2.6))],2)
    lombo(r,'porc',[((0,0,18.2),(4.5,3.5,3.8)),((0,0,14.0),(4.6,3.6,3.2))],3.4,tex=folds(7,.25)); r.E('green',(0,-.1,15.8),(5.2,4.2,5.6),clip=[((0,0,-1),.82)],tex=folds(7,.25),liga=.4); r.P('porc',(0,5.0,17.0),(1.3,3,5.6),sobre='green'); r.E('red',(0,0,12.2),(4.9,3.9,1.2),liga=.4); r.C('red',(-3.2,2.8,12.0),(-4.0,3.4,8.0+sin(ph)*.6*w),1.2,.6,liga=.5)
    r.P('skinL',(0,3.6,21.4),(2.2,2.6,1.9),sobre='porc'); bracos(r,4.4,19.2,'porc','skinL',ph,amp*.9,8.8,1.95,1.5,1.7,.38,.32,None,1.15)
    r.push((0,-6.2,14.2)); r.E('straw',(0,0,0),(4.9,4.0,6.6),clip=[((0,0,1),.52)],tex=weave(.45),liga=.4); r.E('straw',(0,0,3.6),(4.7,3.8,1.0),liga=.3); r.E('teal',(-2.1,0,5.6),(2.4,2.3,2.7),liga=.2); r.E('teal',(-2.1,0,8.4),(1.4,1.4,.8),liga=.3); r.E('clay',(2.1,.5,5.2),(2.3,2.2,2.5),liga=.2); r.E('gold',(2.1,.5,7.6),(1.5,1.5,.7),liga=.2); r.pop(); [r.C('boot',(s*2.9,2.9,19.4),(s*3.2,2.4,13.0),.7,.7,liga=.2) for s in(-1,1)]
    r.push((0,.2,27.4),(.02,0,0)); cabeca(r,'skinL',7.0,'heroG',.42,-.16); r.E('hairK',(0,-.9,.6),(7.6,7.4,7.2),clip=[((0,1,-.55),.24)],tex=strands(8,.3),liga=.6)
    mechas(r,'hairK',[((-3.0,4.6,4.6),(-6.6,5.8,-.4),2.5,.5),((-.6,5.2,5.0),(-2.4,7.9,.6),2.4,.5),((1.4,5.2,5.0),(2.6,7.8,.8),2.3,.5),((3.4,4.4,4.6),(6.8,5.4,.2),2.4,.5),((-6.4,-1.0,-.6),(-6.8,-.6,-5.4),2.3,.6),((6.4,-1.0,-.6),(6.8,-.6,-5.4),2.3,.6),((0,-6.0,-1.0),(0,-7.0,-6.0),2.8,.7)])
    r.push((0,-1.6,5.2),(.24,0,0)); r.E('straw',(0,0,-.3),(11.4,11.0,1.3),tex=lambda u:.45*np.sin(np.hypot(u[...,0],u[...,1])*24),liga=1.2); r.E('straw',(0,0,.8),(6.4,6.2,5.4),clip=[((0,0,-1),0)],tex=lambda u:.35*np.sin(u[...,2]*17),liga=1.2); r.P('red',(0,0,1.7),(7.4,7.2,1.1),sobre='straw'); r.pop(); r.pop(); r.pop(); return r
def bras(ph=0,w=1,t=0):   # Brás: o ferreiro do forno, grandão, de barba ruiva e avental de couro
    r=Rig(massa=1.8); b=abs(sin(ph))*1.0*w+(sin(t)*.4 if not w else 0); amp=.5*w; r.push((0,0,b)); dois(r,11.0,3.4,'navy','boot',ph,amp,9.6,3.2,2.5,2.6,sapato=True); lombo(r,'gray',[((0,-.2,19.6),(7.4,5.2,5.4)),((0,0,14.4),(6.8,5.2,4.6)),((0,0,11.4),(5.8,4.6,2.6))],4,tex=folds(6,.3))
    r.E('boot',(0,.5,14.6),(7.0,5.8,9.6),clip=[((0,-1,0),-.20),((0,0,1),.58),((1,0,0),.66),((-1,0,0),.66)],b=.3,liga=.4); r.E('boot',(0,0,13.0),(7.1,5.5,1.0),liga=.3); r.E('gold',(0,5.6,13.0),(1.3,.7,1.2),liga=.2); [r.C('boot',(s*3.4,4.6,19.6),(s*3.6,-1.0,24.0),.9,.9,liga=.3) for s in(-1,1)]; r.C('brown',(-4.6,4.6,11.4),(-4.8,5.4,6.4),.7,.6,liga=.2); r.E('cinza',(-4.8,5.4,6.0),(1.2,1.0,1.6),liga=.2)
    bracos(r,7.6,22.2,'skinL','boot',ph,amp*.9,11.4,3.2,2.4,2.6,.36,.38,'boot',1.05); [r.P('gray',(s*7.6,0,23.6),(4.6,4.6,3.2),sobre='skinL',todos=True) for s in(-1,1)]
    r.push((0,.4,30.4)); cabeca(r,'skinL',6.7,'velho',.40,.08,boca=None,nariz=1.35,ruge=False); lombo(r,'hairR',[((0,3.0,-5.4),(5.6,4.2,4.0)),((0,3.8,-9.4),(3.8,3.2,3.6))],3,tex=strands(7,.35)); r.C('hairR',(0,4.0,-11.0),(0,4.8,-14.4),2.4,.7,liga=2); r.E('gold',(0,4.4,-12.2),(1.8,1.8,.8),liga=.2)
    [r.C('hairR',(s*.5,6.9,-2.9),(s*4.6,5.6,-5.0),1.5,.5,bright=.4,liga=.5) for s in(-1,1)]; [r.C('hairR',(s*4.4,5.4,2.4),(s*1.4,6.6,2.2),.85,.7,liga=.2) for s in(-1,1)]; [r.C('hairR',(s*6.2,.4,2),(s*5.8,2.2,-4.6),1.6,1.6,liga=1.5) for s in(-1,1)]
    r.E('red',(0,-.4,2.0),(7.2,7.1,6.2),clip=[((0,.15,-1),-.28)],tex=lambda u:-1.6*((np.sin(u[...,0]*13)>.55)&(np.sin(u[...,1]*13)>.2)),liga=.4); r.C('red',(3.6,-6.0,3.4),(6.5,-9.5,-1.4),1.8,.6,liga=.8); r.C('red',(3.2,-6.2,3.2),(3.6,-10.2,-.6),1.6,.5,liga=.8); r.pop(); r.pop(); return r
def jatoba(ph=0,w=1,t=0):   # Dona Jatobá: a carpinteira de Nogueiral, de coque branco e avental de ferramentas
    r=Rig(massa=1.6); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); amp=.42*w; pes(r,ph,amp); r.push((0,0,b)); saia(r,'plum',13.4,4.6,3.6,6.8,ph=ph,w=w); lombo(r,'must',[((0,0,18.4),(4.7,3.7,3.9)),((0,0,14.6),(4.7,3.8,3.0))],3.4,tex=folds(6,.25))
    r.E('green',(0,1.2,9.6),(5.6,5.6,8.4),clip=[((0,-1,0),-.30),((1,0,0),.70),((-1,0,0),.70),((0,0,-1),.62),((0,0,1),.66)][:3],b=.2,liga=.5); r.E('boot',(0,0,14.0),(5.0,4.1,1.1),liga=.3)
    for x,m in((-3.0,'gray'),(2.6,'gold')): r.C('brown',(x,4.6,14.0),(x,5.8,10.6),.8,.7,liga=.2); r.C(m,(x,5.8,10.6),(x*1.05,6.2,8.0),.9,.6,liga=.2)
    bracos(r,4.5,19.4,'must','skinE',ph,amp*.9,8.8,2.0,1.5,1.75,.36,.55,'cream',1.05); r.E('red',(0,.3,21.8),(4.6,4.4,1.5),b=.2,liga=.4); r.C('red',(-1.6,4.0,21.2),(-2.4,5.2,17.8),1.3,.5,liga=.5)
    r.push((0,.2,29.4),(.05,0,sin(ph)*.03*w)); cabeca(r,'skinE',6.9,'heroi',.40,-.14); r.E('hairS',(0,-1.0,.9),(7.6,7.3,7.0),clip=[((0,1,-.60),.26)],tex=strands(9,.35),liga=.6); mechas(r,'hairS',[((0,4.6,5.4),(-6.6,5.0,.0),2.4,.6),((0,4.6,5.4),(6.6,5.0,.0),2.4,.6)]); r.E('hairS',(0,-2.4,8.4),(3.9,3.8,3.5),tex=rosca(.6),liga=.5); r.E('red',(0,-2.0,6.0),(3.0,3.0,1.0),liga=.3)
    r.C('gold',(6.8,3.2,2.4),(7.0,-3.6,3.6),.7,.65,liga=.2); r.C('coral',(7.0,-3.6,3.6),(7.0,-4.8,3.8),.75,.6,liga=.2); r.pop(); r.pop(); return r
def pinho(ph=0,w=1,t=0):   # Pinho: vende nozes na feira, com meia casca na cabeça e um cesto cheio
    r=Rig(massa=1.6); b=abs(sin(ph))*1.3*w+(sin(t)*.4 if not w else 0); amp=.6*w; r.push((0,0,b)); dois(r,10.2,2.3,'boot','cream',ph,amp,8.8,2.6,2.0,2.1,sapato=True); lombo(r,'boot',[((0,0,11.0),(4.6,3.6,2.8))],2,b=.4); lombo(r,'lava',[((0,0,17.0),(4.5,3.5,3.8)),((0,0,13.4),(4.6,3.7,2.8))],3.4,tex=bands(9,.7),b=-.5)
    r.E('boot',(0,3.0,13.6),(3.4,1.6,2.6),b=.4,liga=.5); [r.C('boot',(s*2.4,3.8,15.4),(s*2.8,1.0,20.0),.85,.85,bright=.5,liga=.3) for s in(-1,1)]; [r.E('gold',(s*2.4,4.2,15.6),(.8,.6,.8),liga=.1) for s in(-1,1)]; bracos(r,4.4,18.4,'lava','skinL',ph,amp*.9,8.4,1.9,1.45,1.7,.42,.6,None,1.1)
    r.push((0,-6.0,13.4)); r.E('straw',(0,0,0),(4.8,3.9,5.8),clip=[((0,0,1),.5)],tex=weave(.45),liga=.4); r.E('straw',(0,0,3.0),(4.7,3.8,1.0),liga=.3); [r.E('brown',(x,y,4.6+z),2.0,tex=noz(1.0),liga=.1) for x,y,z in((-2.4,.4,0),(2.2,.8,.2),(0,-1.0,.6),(0,1.2,1.8))]; r.pop()
    r.push((0,.2,26.6),(.04,0,sin(ph)*.05*w)); cabeca(r,'skinL',7.0,'heroG',.42,-.18); r.E('hairR',(0,-.9,.4),(7.6,7.4,7.0),clip=[((0,1,-.5),.26)],tex=strands(7,.3),liga=.6)
    for k in range(9): a=-1.9+k*.475; r.E('hairR',(6.4*sin(a),5.9*cos(a)-.4,2.0+.5*(k%2)),(2.3,2.1,2.2),tex=rosca(.5),b=.2,liga=.9)
    r.E('brown',(0,-1.2,3.8),(8.4,8.2,6.8),clip=[((0,0,-1),-.02)],tex=noz(1.2),b=.5,liga=.4); r.E('must',(0,-1.2,4.0),(8.7,8.5,.9),b=-.2,liga=.3); r.C('green',(0,-.8,10.0),(.4,-1.0,13.2),1.0,.7,liga=.5); r.E('leaf',(2.6,-1.0,13.8),(3.1,1.7,.9),(0,-.5,0),b=.3,liga=.5); r.pop(); r.pop(); return r
def ivo(ph=0,w=1,t=0):   # o mascarado: capa escura de capuz, cachecol comprido e uma máscara branca, sem rosto nenhum
    r=Rig(massa=1.6); b=abs(sin(ph))*1.1*w+(sin(t)*.35 if not w else 0); amp=.6*w; r.push((0,0,b)); v=sin(ph)*.10*w; dois(r,11.8,2.3,'gray','boot',ph,amp,10.4,2.4,1.8,2.1,sapato=True); lombo(r,'gray',[((0,0,18.6),(4.4,3.4,3.8)),((0,0,14.0),(4.3,3.4,3.4))],3.4,tex=folds(6,.25)); r.E('brown',(0,0,12.8),(4.7,3.8,1.0),liga=.3); r.E('gold',(0,3.8,12.8),(1.0,.6,.9),liga=.2)
    bracos(r,4.5,20.0,'gray','brown',ph,amp*.8,9.4,1.8,1.4,1.7,.34,.3)
    for k in range(7): a=-1.35+k*.45; r.C('navy',(sin(a)*3.6,-1.2-cos(a)*2.0,21.6),(sin(a)*(7.4+abs(v)*6),-3.0-cos(a)*(4.0+abs(v)*14)+sin(ph+a*2)*.5*w,5.0+(k%2)*1.0),2.8,2.4,tex=folds(5,.3),liga=1.8)   # a capa, em pregas
    lombo(r,'navy',[((0,-.2,21.0),(6.2,5.0,3.0))],2,tex=folds(7,.3)); r.E('coral',(0,.6,22.6),(4.9,4.7,1.7),b=.3,liga=.4,tex=folds(6,.4)); [r.C('coral',(-3.2,-3.4,22.2),(-5.4+k*1.6,-9.2,13.4-k*2+sin(ph+k)*1.6*w),1.6,.7,liga=.6) for k in(0,1)]
    r.push((0,0,30.4),(.05,0,sin(ph)*.04*w)); r.E('navy',(0,-.8,.4),(8.2,8.1,8.3),clip=[((0,1,-.12),.42)],tex=folds(6,.35),liga=1.2); r.C('navy',(0,-4.4,6.4),(0,-10.4,3.6),3.6,.5,liga=2.5); r.E('porc',(0,1.6,-.4),(6.2,5.8,6.9),lit=True,b=.55,k=.3,liga=.2); r.C('gold',(-1.6,6.8,-5.4),(1.6,6.8,-5.4),.45,.45,liga=.1)
    r.C('hairK',(-1.0,6.0,6.0),(-5.2,6.0,2.8),1.7,.4,liga=.5); r.C('hairK',(1.0,6.2,6.2),(4.8,6.2,3.4),1.6,.4,liga=.5); r.pop(); r.pop(); return r
def ola(ph=0,w=1,t=0):   # Dona Olá: a velhinha que varre a praça e pergunta o seu nome
    r=Rig(massa=1.6); b=abs(sin(ph))*.7*w+(sin(t)*.3 if not w else 0); amp=.34*w; pes(r,ph,amp,2.3,q=1.9); r.push((0,0,b)); saia(r,'teal',11.6,4.6,3.2,6.6,ph=ph,w=w); r.E('porc',(0,1.4,8.4),(5.2,5.6,6.6),clip=[((0,-1,0),-.34)],tex=folds(7,.3),liga=.5); lombo(r,'coral',[((0,-.2,16.2),(4.9,4.0,3.8)),((0,.2,12.8),(4.8,4.0,2.8))],3.2,tex=weave(.3)); r.E('coral',(0,3.4,13.0),(1.8,1.2,2.6),b=.3,liga=.5)
    v=sin(t+ph)*1.6; r.C('brown',(6.2,5.4,21.0),(6.0+v*.5,8.0+v*.4,4.4),.8,.8,liga=.1); r.C('straw',(6.0+v*.5,8.0,6.0),(5.8+v,9.0,.8),1.4,3.2,tex=strands(9,.6),liga=.3); r.P('red',(6.0+v*.45,7.8,5.4),(3,3,.8),sobre='straw',todos=True)
    for s,h in((1,(6.0,6.0,15.4)),(-1,(4.4,7.0,12.0))):
        with r.membro(): O=np.array([s*4.2,.2,17.4]); M=np.array(h); C_=(O+M)/2+np.array([s*1.4,-.6,-1.6]); r.C('coral',O,C_,2.0,1.8,tex=weave(.3)); r.C('coral',C_,M,1.8,1.5,tex=weave(.3)); r.E('skinL',M+(M-C_)*.16,1.75,liga=.6)
    r.push((0,1.6,24.4),(.12,0,sin(ph)*.03*w)); cabeca(r,'skinL',6.6,'heroi',.42,-.10); r.E('hairS',(0,-1.0,.7),(7.1,6.9,6.7),clip=[((0,1,-.58),.36)],tex=strands(9,.35),b=.4,liga=.6); mechas(r,'hairS',[((0,4.6,5.0),(-6.2,4.8,-.4),2.3,.6),((0,4.6,5.0),(6.2,4.8,-.4),2.3,.6)]); r.E('hairS',(0,-4.4,6.0),(3.5,3.4,3.2),tex=rosca(.6),b=.4,liga=.5); r.C('gold',(-2.8,-5.6,9.4),(3.4,-3.6,5.0),.45,.45,liga=.1); r.E('red',(3.7,-3.4,4.8),1.1,liga=.1)
    r.pop(); r.pop(); return r
def filo(ph=0,w=1,t=0):   # Dona Filó: a mãe do Tomé, de lenço de bolinhas, avental e colher de pau
    r=Rig(massa=1.7); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); amp=.42*w; pes(r,ph,amp,2.6); r.push((0,0,b)); saia(r,'coral',13.6,5.2,3.4,7.6,ph=ph,w=w); lombo(r,'must',[((0,0,18.4),(5.4,4.3,4.2)),((0,0,14.4),(5.5,4.5,3.2))],3.6,tex=folds(6,.25)); r.E('porc',(0,1.4,10.0),(6.0,6.2,8.0),clip=[((0,-1,0),-.34)],b=.2,tex=folds(7,.3),liga=.5); r.E('porc',(0,0,14.2),(5.8,4.8,1.0),liga=.3)
    bracos(r,5.2,19.6,'must','skinL',ph,amp*.9,8.8,2.2,1.7,1.85,.40,.6,'cream',1.05); r.C('brown',(7.4,4.6,12.2),(9.2,7.6,19.4),.75,.65,liga=.1); r.E('brown',(9.6,8.2,20.8),(1.7,1.0,2.3),liga=.5)
    r.push((0,.2,29.2),(.04,0,sin(ph)*.03*w)); cabeca(r,'skinL',7.0,'heroG',.42,-.16); r.E('hairK',(0,-.8,.4),(7.5,7.3,7.0),clip=[((0,1,-.55),.28)],tex=strands(8,.3),liga=.6); mechas(r,'hairK',[((-.6,4.8,5.0),(-6.4,5.0,-.6),2.2,.6),((.6,4.8,5.0),(6.4,5.0,-.6),2.2,.6)])
    r.E('red',(0,-1.0,2.2),(8.0,7.8,6.7),clip=[((0,.42,-1),-.12)],tex=lambda u:1.6*((np.sin(u[...,0]*13)>.55)&(np.sin(u[...,1]*13)>.2)),liga=.4); r.C('red',(-1.0,-7.4,1.4),(-5.0,-10.8,-3.0),2.0,.5,liga=.8); r.C('red',(1.0,-7.4,1.4),(4.6,-11.0,-2.2),2.0,.5,liga=.8); r.pop(); r.pop(); return r
def damiao(ph=0,w=1,t=0):   # Seu Damião: o barqueiro velho, de bigode branco, gorro e suéter listrado
    r=Rig(massa=1.7); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0); amp=.48*w; r.push((0,0,b)); dois(r,11.0,2.6,'gray','boot',ph,amp,9.6,2.7,2.1,2.4,sapato=True); lombo(r,'gray',[((0,0,11.2),(4.7,3.8,2.4))],2); lombo(r,'navy',[((0,0,18.4),(5.2,4.1,4.4)),((0,.2,14.0),(5.4,4.4,3.4))],3.6,tex=folds(6,.2)); [r.P('porc',(0,0,z),(9,9,.72),sobre='navy',todos=True) for z in(13.6,16.6,19.6)]; r.E('straw',(0,0,11.6),(5.1,4.2,1.0),liga=.3); r.E('gold',(0,4.2,11.6),(1.1,.7,1.0),liga=.2)
    bracos(r,5.0,19.8,'navy','skinL',ph,amp*.9,9.4,2.2,1.7,1.9,.36,.4,'porc',1.05); r.E('coral',(0,.4,22.0),(5.0,4.7,1.6),b=.2,liga=.4,tex=folds(6,.4))
    r.push((0,.2,29.2),(.05,0,0)); cabeca(r,'skinL',6.9,'velho',.42,.02,boca=None,nariz=1.4); [r.C('hairS',(s*.5,7.0,-3.0),(s*5.2,5.4,-4.8),1.7,.4,bright=.4,liga=.4) for s in(-1,1)]; [r.C('hairS',(s*4.4,5.5,2.7),(s*1.6,6.8,2.3),.85,.7,liga=.2) for s in(-1,1)]
    r.E('hairS',(0,-1.0,-.4),(7.2,6.8,6.0),clip=[((0,1,0),.2)],tex=strands(8,.35),liga=.6); r.E('teal',(0,-.5,3.0),(7.5,7.3,6.6),clip=[((0,.1,-1),-.06)],tex=strands(13,.35),liga=.4); r.E('teal',(0,-.4,3.4),(7.9,7.7,1.5),b=.4,tex=strands(13,.3),liga=.4); r.E('porc',(0,-1.0,10.0),(2.2,2.2,2.0),tex=weave(.4),liga=.4); r.pop(); r.pop(); return r
# ── CANDEIA, o brejo das luzes ── seis bichos do anoitecer
def axolume(ph=0,w=1,t=0):   # Axolume: axolote cor-de-rosa que acende as brânquias quando fica curioso
    r=Rig(1.06); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0); c=[np.array([sin(ph+a*3)*2.8*a*w+sin(t+a*2)*.8*a,-4.0-a*13.0,7.0-a*2.6+a*a*5.0]) for a in np.linspace(0,1,7)]
    with r.membro(): [r.C('pink',c[i],c[i+1],4.4-.52*i,4.4-.52*(i+1)) for i in range(6)]
    with r.membro(): [r.E('lav',c[i]+np.array([0,0,2.6]),(.9,2.6,3.9-.35*i),(-.25,0,0),b=.4,liga=1.2,lit=True) for i in range(1,7)]
    quatro(r,b,ph,w,'pink','rose',4.0,4.4,6.4,2.4,1.5,1.9,5,1.6,meia=1.1); r.push((0,0,b)); lombo(r,'pink',[((0,-4.0,8.0),(5.2,5.2,4.8)),((0,1.0,8.6),(5.8,5.6,5.2)),((0,5.0,10.0),(4.8,4.2,4.6))],5); r.P('cream',(0,1.0,4.6),(5.2,10,3.8),sobre='pink',b=.3); [r.P('cyan',(x,y,z),q,sobre='pink',b=.9) for x,y,z,q in((-4.4,-3.6,10.8,1.5),(4.6,-2.2,10.6,1.6),(0,-5.4,12.6,1.5),(-3.4,1.6,13.0,1.2),(3.0,2.2,13.0,1.2))]
    r.push((0,8.6,14.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,sin(t)*.03)); R=np.array([9.0,7.2,6.4]); r.E('pink',(0,0,0),R,lit=True,b=.25,liga=4.5); lombo(r,'pink',[((-3.8,2.4,-2.4),(4.2,4.2,3.2)),((3.8,2.4,-2.4),(4.2,4.2,3.2))],3.5,lit=True,b=.25); r.P('cream',(0,4.6,-5.2),(8.8,6.4,3.2),sobre='pink',b=.3); r.eye((0,7.0,-2.6),(0,1,-.15),'smile')
    for s in(-1,1):
        n=np.array([s*.60,.78,.14]); r.eye(n*R,n,'doce'); n=np.array([s*.84,.52,-.24]); r.eye(n*R,n,'blush')
        for k,(z,q) in enumerate(((4.4,9.6),(.8,11.4),(-2.8,9.2))):   # as brânquias: um galho e as plumas acesas
            d=sin(t*1.2+k*1.3)*.8; A_,B_=np.array([s*6.8,-1.4,z*.7]),np.array([s*(q+2.4),-5.4-k*1.2,z*1.6+2.6+d])
            with r.membro(): r.C('rose',A_,B_,1.7,.7); [r.E('cyan' if k%2 else 'lav',A_*(1-j)+B_*j+np.array([s*.5,-.6,h_*.62]),(1.0,.9,1.7),b=1.0+.4*sin(t+k),lit=True,liga=.7) for j in(.45,.72,1.0) for h_ in(2.4,-2.2)]
    r.pop(); r.pop(); return r
def taboruga(ph=0,w=1,t=0):   # Taboruga: cágado com um pedaço de brejo no casco, taboa e tudo
    r=Rig(1.04); b=abs(sin(ph))*.8*w+(sin(t)*.3 if not w else 0); quatro(r,b,ph,w,'leaf','green',5.4,5.0,5.4,2.8,2.1,2.4,4.2,1.4,meia=1.2)
    with r.membro(): r.C('leaf',(0,-7.6,6.0+b),(sin(ph)*1.2*w,-12.4,3.4+b+sin(t)*.3),2.2,.5)
    r.push((0,0,b)); r.E('leaf',(0,0,6.6),(6.6,8.2,3.4),b=.1); r.P('cream',(0,0,3.8),(6.4,9,2.4),sobre='leaf'); casco=lambda u:-1.6*((np.abs(np.sin(np.arctan2(u[...,0],u[...,1])*3.0))<.16)&(np.hypot(u[...,0],u[...,1])>.42))-1.6*(np.abs(np.hypot(u[...,0],u[...,1])-.42)<.05)+.35*np.sin(np.hypot(u[...,0],u[...,1])*22)
    r.E('brown',(0,-.6,8.2),(9.2,10.2,8.0),clip=[((0,0,-1),.0)],tex=casco,b=.2,liga=.4); r.E('must',(0,-.6,8.2),(9.8,10.8,1.5),liga=.6,b=-.2)
    [r.E('green',(x,y,z),(q*1.5,q*1.4,q*.7),tex=fur(9,.4),b=.3,liga=.8) for x,y,z,q in((-3.6,-4.6,14.4,2.0),(3.4,-5.0,14.2,1.9),(0,.6,16.0,2.0))]
    for x,y,h,d,sp in((-2.8,-4.4,24.5,-.16,1),(.6,-2.6,28.5,.05,1),(3.6,-5.2,23.5,.18,1),(-4.6,-2.2,21.0,-.3,0),(2.2,-.4,21.5,.22,0),(-.8,-6.4,22.0,-.06,0)):
        v=sin(t+x)*.5+sin(ph+x)*.8*w; T_=(x+d*12+v,y,h)
        with r.membro():
            if sp: r.C('green',(x,y,14.0),T_,.75,.6,bright=.8); r.C('brown',(T_[0]-d*2,y,h-2.4),(T_[0]+d*2.2,y,h+2.6),1.65,1.5,bright=.1,liga=.3); r.C('gold',(T_[0]+d*2.2,y,h+3.2),(T_[0]+d*3.4,y,h+5.0),.6,.3,liga=.2)
            else: r.C('leaf',(x,y,14.0),((x+T_[0])/2,y,18.0),1.2,1.1,bright=.3); r.C('leaf',((x+T_[0])/2,y,18.0),T_,1.1,.2,bright=.6)
    r.push((0,10.4,11.6),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); r.C('leaf',(0,-5.4,-4.0),(0,-1.0,-1.6),3.4,3.6); R=np.array([6.4,6.0,5.6]); r.E('leaf',(0,0,0),R,lit=True,b=.2,liga=3.5); lombo(r,'leaf',[((0,3.6,-1.6),(4.8,3.8,3.2))],3.5,lit=True,b=.2); r.P('cream',(0,4.8,-4.0),(5.8,4.8,2.8),sobre='leaf',b=.3); r.E('cream',(0,6.8,-.6),(1.5,1.0,1.1),b=.4,liga=.8); r.eye((0,7.0,-2.6),(0,1,-.1),'smile'); [r.P('green',(s*4.0,.6,4.6),(2.0,2.4,1.6),sobre='leaf',b=.2) for s in(-1,1)]; carinha(r,R,'calmo',.58,.16); r.pop(); r.pop(); return r
def jacandil(ph=0,w=1,t=0):   # Jacandil: jacarezinho de rabo aceso, que não apaga nem debaixo d'água
    r=Rig(1.02); b=abs(sin(ph))*.9*w+(sin(t)*.35 if not w else 0); esc=lambda u:.55*np.sign(np.sin(u[...,0]*10)*np.sin(u[...,1]*9+u[...,2]*5)); c=[np.array([sin(ph+a*2.6)*2.6*a*w+sin(t+a*2)*.6*a,-5.0-a*11.0,7.2-a*2.4+a*a*11.0]) for a in np.linspace(0,1,7)]
    with r.membro(): [r.C('teal',c[i],c[i+1],4.5-.52*i,4.5-.52*(i+1)) for i in range(6)]
    [r.C('must',c[i]+np.array([0,-.2,3.2-.4*i]),c[i]+np.array([0,-1.6,6.2-.6*i]),1.5-.12*i,.3,bright=.3,liga=.7) for i in range(1,6)]
    F_=c[-1]; fl=sin(t*3+ph*2); r.E('gold',F_+np.array([0,0,.6]),(2.2,2.2,1.0),liga=.4); r.E('lava',F_+np.array([0,0,4.0]),(3.2,3.0,4.2),b=.9,lit=True,liga=.3); r.C('lava',F_+np.array([0,0,5.8]),F_+np.array([fl*.9,-.4,12.4+fl*.6]),2.5,.2,bright=1.0,liga=1.5); r.E('glow',F_+np.array([0,.8,3.6]),(1.9,2.4,2.6),b=1.6,lit=True,liga=.4)
    quatro(r,b,ph,w,'teal','leaf',4.4,4.8,6.2,2.7,1.9,2.2,4.8,1.6,meia=1.0,garra='cream'); r.push((0,0,b)); lombo(r,'teal',[((0,-4.2,8.2),(5.4,5.4,4.9)),((0,1.6,9.0),(5.7,5.6,5.2))],5,tex=esc); r.P('cream',(0,2.0,4.8),(4.4,9.6,4.0),sobre='teal',tex=bands(9,.5)); [r.C('must',(x,y,12.0-abs(x)*.5),(x*1.2,y-1.0,15.6-abs(x)*.6),1.5,.3,bright=.3,liga=.7) for y in(-6.0,-3.0,0.2,3.2) for x in(-1.7,1.7)]
    r.push((0,7.4,14.6),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([7.4,6.4,5.8]); a_=.24 if GESTO.get('boca') else .04; r.E('teal',(0,0,0),R,lit=True,b=.25,liga=4,tex=esc); r.E('teal',(0,7.0,-.8),(4.7,7.0,2.5),lit=True,b=.3,liga=3.5); r.E('teal',(0,12.0,.4),(3.0,2.6,2.0),lit=True,b=.4,liga=2.5); r.push((0,1.0,-3.2),(-a_,0,0)); r.E('cream',(0,5.8,-.4),(4.5,6.8,1.7),b=.1,liga=1.2); r.pop()
    for s in(-1,1): r.E('boot',(s*1.4,14.0,1.6),(.6,.5,.4),liga=.1); r.E('teal',(s*4.0,1.6,4.6),(2.9,2.9,2.8),lit=True,b=.3,liga=1.6); n=np.array([s*.42,.88,.16]); r.eye(np.array([s*4.0,1.6,4.4])+n*2.9,n,'ouro'); n=np.array([s*.86,.48,-.2]); r.eye(n*R,n,'blush'); [r.C('porc',(s*x,y,-2.2),(s*x*1.02,y+.2,-4.4),.8,.2,bright=.8,liga=.1) for x,y in((3.6,6.4),(3.3,9.4),(2.2,12.2))]
    [r.C('must',(0,y,5.2+y*.1),(0,y-1.4,8.2),1.4,.3,bright=.4,liga=.7) for y in(-3.6,-.8)]; r.pop(); r.pop(); return r
def libelim(ph=0,w=1,t=0):   # Libelim: libélula de asas de vitral fino; para no ar e olha você de cabeça torta
    r=Rig(1.10); k=ph if w else t; h=11.0+sin(k)*1.4; fl=sin(k*3.0)*.34+GESTO.get('asa',0)*.4; r.push((0,0,h),(-.10,sin(ph)*.07*w,0)); veia=lambda u:-1.5*(np.abs(np.sin(u[...,0]*8+u[...,1]*4))<.20)-1.2*(np.hypot(u[...,0],u[...,1])>.88)
    c=[np.array([sin(k+a*2)*.9*a,-3.4-a*15.0,4.4-a*1.0+a*a*4.4]) for a in np.linspace(0,1,8)]
    with r.membro(): [r.C('cob' if i%2 else 'cyan',c[i],c[i+1],2.5-.14*i,2.5-.14*(i+1),bright=.3) for i in range(7)]; r.E('cyan',c[7],(1.9,2.4,1.7),b=.9,lit=True); [r.C('cyan',c[7],c[7]+np.array([s*2.0,-3.0,1.0]),1.0,.2,bright=.8) for s in(-1,1)]
    for s in(-1,1):
        for y,z,L,a in((1.2,8.0,1.0,.30),(-2.4,7.6,.86,-.26)):
            r.push((s*2.4,y,z),(.95,-s*(.42+fl*(1 if y>0 else -.7)),-s*a))
            with r.membro(): r.E('wool',(s*8.8*L,0,0),(9.6*L,3.1*L,.8),(0,0,s*.10),tex=veia,lit=True,b=.2,liga=.4,k=.45); r.P('cyan',(s*3.4*L,0,0),(5.0*L,4,2),sobre='wool',b=.7,tex=veia); r.P('cob',(s*15.2*L,1.6*L,0),(2.2*L,1.6*L,2),sobre='wool',b=.4)
            r.pop()
    lombo(r,'cob',[((0,-.6,6.0),(4.2,4.6,4.4)),((0,2.0,7.6),(3.9,3.8,3.8))],4); [r.E('cyan',(x,3.8-abs(x)*.4,8.6),(2.1,1.9,1.7),tex=pelo(9,.2),b=.6,liga=1.2) for x in(-2.8,0,2.8)]; r.P('cream',(0,4.4,5.0),(3.0,3.0,3.4),sobre='cob')
    for s in(-1,1): [r.C('navy',(s*2.2,y,3.2),(s*3.4,y+1.6,-.4+.3*sin(k+y)),.9,.55,bright=.5) for y in(2.4,.2,-2.0)]
    r.push((0,4.8,13.2),(GESTO.get('cab',0),sin(t*.7)*.08,0)); R=np.array([6.6,6.0,5.7]); r.E('cob',(0,0,0),R,lit=True,b=.4); lombo(r,'cob',[((-3.2,2.2,-2.4),(3.0,3.2,2.6)),((3.2,2.2,-2.4),(3.0,3.2,2.6))],3,lit=True,b=.4); r.P('cream',(0,5.2,-3.4),(5.2,4.2,3.0),sobre='cob',b=.2); r.eye((0,6.0,-2.7),(0,1,-.2),'smile')
    for s in(-1,1): r.E('cyan',(s*4.6,.6,2.6),(3.6,3.3,4.0),lit=True,b=.5,liga=.8); n=np.array([s*.50,.86,-.04]); r.eye(np.array([s*3.7,1.9,1.4])+n*3.7,n,'doce'); r.C('navy',(s*1.4,1.6,5.0),(s*2.8,3.0,8.8+sin(t+s)*.4),.6,.4,bright=.6); r.E('glow',(s*2.9,3.1,9.4+sin(t+s)*.4),1.1,b=1.0,lit=True,liga=.2)
    r.pop(); r.pop(); return r
def sapolume(ph=0,w=1,t=0):   # Sapolume: o Sapumelo que cresceu por dentro: papo de lanterna, coroa de cogumelos e um manto de musgo
    r=Rig(1.02); b=max(0,sin(ph))*2.6*w+(sin(t)*.4 if not w else 0); e=max(0,sin(ph))*w; p=1+.10*sin(t*1.0)+.22*(1 if GESTO.get('boca') else 0); r.push((0,0,b))
    for s in(-1,1):
        with r.membro(): r.E('teal',(s*6.0,-2.8-e*1.6,5.6),(3.8,5.4,4.3),(.25,0,s*-.25),b=.1); r.C('teal',(s*7.0,-4.8-e*2,3.6),(s*7.4,-1.4-e*4,1.9),2.3,1.7); r.E('teal',(s*7.6,1.8-e*4.0,1.6),(2.7,3.8,1.3),(0,0,s*-.3)); [r.C('teal',(s*7.6,2.8-e*4,1.3),(s*8.0+i*2.1,6.2-e*4,1.0),1.1,.9,liga=.5) for i in(-1,0,1)]
        with r.membro(): r.C('teal',(s*5.0,3.2,8.6),(s*6.0,6.2+e*1.2,2.4),2.5,1.7); [r.C('teal',(s*6.0,6.4+e*1.2,1.8),(s*6.0+i*2.1,8.9+e*1.2-abs(i)*.4,1.1),1.2,.9,liga=.5) for i in(-1,0,1)]
    lombo(r,'teal',[((0,-1.8,7.6),(7.6,7.2,6.0)),((0,2.2,10.0),(6.9,5.8,6.4))],5); r.P('cream',(0,6.4,5.4),(5.0,4.6,4.6),sobre='teal',tex=bands(7,.4)); r.E('glow',(0,6.4,10.0),(5.6*p,4.6*p,4.0*p),lit=True,b=.7+.5*sin(t),tex=bands(6,.5),liga=1.0)
    [r.E('green',(x,y,z),(q*1.3,q*1.2,q*.8),tex=fur(9,.5),b=.2,liga=1.0) for x,y,z,q in((-5.0,-4.6,12.4,3.0),(5.0,-4.6,12.4,3.0),(0,-6.6,12.4,3.4),(-6.2,-.2,12.6,2.3),(6.2,-.2,12.6,2.3))]
    r.push((0,2.6,17.4),(sin(ph*2)*.05*w+GESTO.get('cab',0),0,0)); R=np.array([9.4,7.4,6.0]); r.E('teal',(0,0,0),R,lit=True,b=.25,liga=4.5); [r.E('teal',(s*5.2,2.6,3.6),(3.5,3.5,3.5),lit=True,b=.25,liga=2) for s in(-1,1)]; r.P('cream',(0,5.0,-4.8),(9.4,6.6,3.0),sobre='teal',b=.4); r.eye((0,7.2,-2.0),(0,1,-.2),'mouth'); [r.P('gold',(s*7.4,1.0,.4),(1.6,3.0,1.2),sobre='teal',b=.3) for s in(-1,1)]
    for s in(-1,1): n=np.array([s*.42,.88,.18]); r.eye(np.array([s*5.2,2.6,3.4])+n*3.5,n,'ouro'); n=np.array([s*.82,.54,-.16]); r.eye(n*R,n,'blush')
    for x,y,h,q,c_ in((0,-3.4,7.4,4.6,'plum'),(-5.6,-4.4,5.4,3.1,'rose'),(5.6,-4.4,5.4,3.1,'rose'),(-2.8,-6.2,5.0,2.8,'lav'),(2.8,-6.2,5.0,2.8,'lav')):   # a coroa de cogumelos
        d=sin(t+x)*.04+sin(ph)*.06*w; r.push((x,y,3.4),(0,d+x*.04,0)); r.C('porc',(0,0,-.6),(0,0,h),q*.36,q*.30,bright=.3); r.E('glow',(0,0,h),(q*.86,q*.84,.9),b=1.0,lit=True,liga=.2); r.E(c_,(0,0,h+.2),(q,q*.96,q*.84),clip=[((0,0,-1),.02)],liga=.3,b=.2); [r.P('glow',(q*.55*sin(a),q*.55*cos(a),h+.2+q*.66),q*.24,sobre=c_,b=1.2) for a in(.2,2.3,4.4)]; r.pop()
    r.pop(); r.pop(); return r
def lodim(ph=0,w=1,t=0):   # Lodim: peixinho de lama que anda nas barbatanas e tem muita pressa de contar uma coisa
    r=Rig(1.10); b=abs(sin(ph))*1.6*w+(sin(t)*.4 if not w else 0); c=[np.array([sin(ph+a*3)*2.4*a*w+sin(t+a*2)*.6*a,-3.6-a*12.0,6.4-a*2.0+a*a*3.6+b*(1-a)]) for a in np.linspace(0,1,7)]
    with r.membro(): [r.C('brown',c[i],c[i+1],4.4-.50*i,4.4-.50*(i+1)) for i in range(6)]; r.E('cyan',c[6]+np.array([0,-2.0,.8]),(.9,3.4,4.0),tex=strands(8,.6),b=.3,liga=.6)
    for s,k in((-1,0),(1,pi)):   # as duas barbatanas da frente fazem de braço
        a=vai(ph+k)*3.4*w*PASSADA[0]; l=max(0,cos(ph+k))*1.6*w; g_=GESTO.get('mao',{}).get(s,(0,0))
        with r.membro(): r.E('brown',(s*4.4,2.4,6.6+b),(2.4,2.8,2.6)); r.C('brown',(s*4.8,2.6,6.2+b),(s*7.2,3.4+a*.6+g_[0]*.6,3.2+l+g_[1]*.7),2.1,1.6); r.E('cyan',(s*8.0,4.6+a+g_[0],1.6+l+g_[1]),(2.7,3.5,1.0),(0,0,-s*.35),tex=strands(9,.5),b=.3,liga=.8)
    r.push((0,0,b)); lombo(r,'brown',[((0,-2.6,7.4),(4.9,5.6,4.8)),((0,2.0,8.8),(5.4,5.2,5.2))],5); r.P('cream',(0,2.6,4.8),(4.8,8.4,3.6),sobre='brown',b=.2); [r.P('must',(x,y,z),1.5,sobre='brown',b=.6) for x,y,z in((-4.0,-3.4,10.0),(4.2,-2.6,10.0),(-3.4,1.4,12.4),(3.2,2.0,12.6))]
    v=GESTO.get('asa',0)*1.4+sin(t)*.4
    with r.membro(): [r.C('cyan',(0,y,11.0-abs(y+1)*.2),(0,y-2.6,z+v),1.3,.4,bright=.6,liga=2.2) for y,z in((3.0,17.4),(.8,19.0),(-1.6,18.0),(-3.8,15.8))]; [r.P('rose',(0,y,z),(3,1.6,1.2),sobre='cyan',b=.4) for y,z in((-1.8,17.0),(-3.8,15.4),(.0,16.4))]
    r.push((0,6.4,13.0),(sin(ph*2)*.06*w+GESTO.get('cab',0),0,0)); R=np.array([7.6,6.6,6.2]); r.E('brown',(0,0,0),R,lit=True,b=.35,liga=4); lombo(r,'brown',[((-3.4,3.0,-2.6),(3.8,3.8,3.0)),((3.4,3.0,-2.6),(3.8,3.8,3.0))],3.5,lit=True,b=.35); r.P('cream',(0,5.4,-4.4),(7.0,5.4,3.2),sobre='brown',b=.3); r.eye((0,7.0,-2.4),(0,1,-.1),'mouth')
    for s in(-1,1): r.E('brown',(s*3.3,.8,5.8),(3.3,3.2,3.5),lit=True,b=.4,liga=1.4); n=np.array([s*.34,.90,.20]); r.eye(np.array([s*3.3,.8,5.8])+n*3.4,n,'doce'); n=np.array([s*.84,.52,-.16]); r.eye(n*R,n,'blush'); r.C('must',(s*4.6,4.8,-2.8),(s*8.2,6.2,-4.6+sin(t+s)*.5),.6,.3,bright=.4,liga=.3)
    r.pop(); r.pop(); return r
# ── a gente de Candeia ──
def cira(ph=0,w=1,t=0):   # Dona Cira: a mestra da Candeia-Mãe, de turbante cor de fogo, xale e um molho de pavios na cinta
    r=Rig(massa=1.7); b=abs(sin(ph))*.8*w+(sin(t)*.35 if not w else 0); amp=.40*w; pes(r,ph,amp,2.4); r.push((0,0,b)); saia(r,'navy',13.6,5.0,3.2,7.4,ph=ph,w=w); r.P('gold',(0,0,5.0),(12,12,1.0),sobre='navy',todos=True); lombo(r,'coral',[((0,0,18.6),(5.0,4.0,4.0)),((0,0,14.6),(5.1,4.2,3.0))],3.4,tex=folds(6,.25)); r.E('gold',(0,0,13.6),(5.3,4.4,1.1),liga=.3); [r.C('porc',(x,4.4,13.4),(x*1.1,5.4,9.4),.55,.45,liga=.2) for x in(-3.0,-1.8,2.4)]
    bracos(r,4.9,19.6,'coral','skinE',ph,amp*.9,8.8,2.0,1.55,1.75,.36,.62,'gold',1.05); r.E('must',(0,-.2,20.4),(6.2,5.0,2.6),b=.2,tex=weave(.4),liga=.8); r.C('must',(-3.4,3.0,19.8),(-1.0,5.2,14.6),2.0,.6,tex=weave(.4),liga=.8); r.C('must',(3.4,3.0,19.8),(.6,5.2,15.4),2.0,.6,tex=weave(.4),liga=.8)
    r.push((0,.2,29.4),(.05,0,sin(ph)*.03*w)); cabeca(r,'skinE',6.9,'heroA',.41,-.14); r.E('hairK',(0,-1.0,.0),(7.3,7.0,6.6),clip=[((0,1,-.5),.24)],tex=strands(8,.3),liga=.6); r.E('lava',(0,-.8,3.0),(7.9,7.7,5.6),clip=[((0,.34,-1),-.10)],tex=strands(9,.7),b=-.7,liga=.5); lombo(r,'lava',[((-1.6,-1.6,8.6),(3.6,3.4,3.0)),((1.8,-1.2,9.6),(3.0,2.9,2.8))],2,tex=strands(7,.6),b=-.7); r.E('gold',(0,5.6,4.6),(1.4,.9,1.4),b=.4,liga=.3); [r.E('gold',(s*6.9,1.0,-3.2),(.8,.8,1.7),liga=.1) for s in(-1,1)]; r.pop(); r.pop(); return r
def anselmo(ph=0,w=1,t=0):   # Seu Anselmo: pescador grandão de chapéu de palha furado, barba grisalha e colete de cortiça
    r=Rig(massa=1.7); b=abs(sin(ph))*1.0*w+(sin(t)*.35 if not w else 0); amp=.50*w; r.push((0,0,b)); dois(r,11.0,2.8,'must','boot',ph,amp,9.6,2.9,2.2,2.5,sapato=True); lombo(r,'must',[((0,0,11.4),(5.0,4.0,2.6))],2,b=-.4); lombo(r,'teal',[((0,0,18.8),(5.7,4.4,4.6)),((0,.3,14.2),(5.8,4.7,3.6))],3.6,tex=folds(6,.2)); r.E('straw',(0,-.2,17.0),(6.4,5.1,5.4),clip=[((0,1,0),.62),((0,0,1),.70)],tex=bands(6,.8),b=-.2,liga=.4); r.E('boot',(0,0,12.0),(5.6,4.7,1.0),liga=.3); r.E('gold',(0,4.6,12.0),(1.1,.7,1.0),liga=.2)
    bracos(r,5.6,20.2,'teal','skinD',ph,amp*.9,9.8,2.4,1.9,2.1,.38,.42,'cream',1.05); r.C('brown',(7.8,4.8,2.0),(7.0,3.8,36.0),.62,.40,liga=.1); r.C('porc',(7.0,3.8,36.0),(8.6,6.0,24.0),.22,.2,liga=.1); r.E('red',(8.6,6.0,23.4),.9,liga=.1)
    r.push((0,.2,29.6),(.05,0,0)); cabeca(r,'skinD',7.0,'velho',.42,.02,boca=None,nariz=1.45); r.E('hairS',(0,-1.0,-.4),(7.3,6.9,6.0),clip=[((0,1,0),.2)],tex=strands(8,.35),b=-.7,liga=.6); lombo(r,'hairS',[((0,3.2,-5.4),(5.2,3.8,3.0)),((0,4.0,-8.0),(3.2,2.6,2.4))],3,tex=strands(7,.35),b=-.6); [r.C('hairS',(s*.5,7.0,-3.0),(s*4.6,5.5,-4.6),1.5,.5,bright=-.4,liga=.4) for s in(-1,1)]; [r.C('hairS',(s*4.4,5.5,2.7),(s*1.6,6.8,2.3),.85,.7,bright=-.4,liga=.2) for s in(-1,1)]
    r.push((0,-1.0,5.0),(.16,0,.1)); r.E('straw',(0,0,-.3),(11.0,10.6,1.3),tex=lambda u:.45*np.sin(np.hypot(u[...,0],u[...,1])*24),liga=1.2); r.E('straw',(0,0,.8),(6.2,6.0,4.4),clip=[((0,0,-1),0)],liga=1.2); r.P('teal',(0,0,1.5),(7.2,7.0,1.1),sobre='straw'); r.C('leaf',(5.4,2.0,2.0),(7.4,3.0,6.4),1.0,.3,bright=.5,liga=.4); r.pop(); r.pop(); r.pop(); return r
def girino(ph=0,w=1,t=0):   # Girino: o vendedor magrela, de óculos redondos na testa, colete cheio de bolsos e uma lanterna na ponta da vara
    r=Rig(massa=1.6); b=abs(sin(ph))*1.2*w+(sin(t)*.4 if not w else 0); amp=.58*w; r.push((0,0,b)); dois(r,12.0,2.2,'brown','boot',ph,amp,10.6,2.3,1.8,2.1,sapato=True); lombo(r,'brown',[((0,0,12.4),(4.2,3.4,2.4))],2); lombo(r,'porc',[((0,0,19.2),(4.2,3.3,3.8)),((0,0,14.8),(4.2,3.3,3.2))],3.4,tex=folds(6,.25)); r.E('plum',(0,-.2,17.0),(5.0,4.0,5.6),clip=[((0,1,0),.70),((0,0,-1),.80)],b=.2,liga=.4)
    [r.E(m,(s*3.0,3.2,z),(1.5,.9,1.3),liga=.2) for s,z,m in((-1,18.0,'must'),(1,18.0,'must'),(-1,14.4,'teal'),(1,14.4,'red'))]; bracos(r,4.3,20.4,'porc','skinL',ph,amp*.8,9.0,1.75,1.4,1.6,.36,.55,None,1.1); r.C('brown',(-5.6,-3.0,8.0),(-7.4,-1.0,38.0),.7,.5,liga=.1); r.C('brown',(-7.4,-1.0,38.0),(-10.6,.4,38.6),.5,.4,liga=.2); r.E('glow',(-10.8,.5,34.6),(2.5,2.5,2.9),b=1.0,lit=True,liga=.2); r.E('gold',(-10.8,.5,37.4),(1.6,1.6,.7),liga=.2); r.E('gold',(-10.8,.5,31.8),(1.3,1.3,.6),liga=.2)
    r.push((0,.2,28.4),(.04,0,sin(ph)*.05*w)); cabeca(r,'skinL',6.8,'heroG',.42,-.16); r.E('hairR',(0,-.9,.6),(7.4,7.2,7.0),clip=[((0,1,-.55),.24)],tex=strands(8,.3),liga=.6); mechas(r,'hairR',[((-2.4,4.8,4.8),(-6.2,5.4,.0),2.3,.5),((1.6,5.0,5.0),(5.8,5.8,.8),2.3,.5),((0,0,7.0),(-1.6,2.0,11.4),2.2,.4),((1.6,-1.0,7.0),(3.8,-.4,11.0),2.0,.4),((-2.2,-2.4,6.6),(-5.4,-3.6,10.2),2.0,.4)])
    [r.E('gold',(s*2.9,5.8,4.2),(2.5,1.2,2.4),(.5,0,0),liga=.2) for s in(-1,1)]; [r.E('cyan',(s*2.9,6.5,4.6),(1.8,1.0,1.7),(.5,0,0),b=.6,liga=.1) for s in(-1,1)]; r.C('boot',(-5.0,4.0,4.2),(-6.8,-2.0,3.6),.8,.8,liga=.2); r.C('boot',(5.0,4.0,4.2),(6.8,-2.0,3.6),.8,.8,liga=.2); r.pop(); r.pop(); return r
def nina(ph=0,w=1,t=0):   # Nina: menina de capa de chuva amarela grande demais e botas vermelhas
    r=Rig(massa=1.5); b=abs(sin(ph))*1.3*w+(sin(t)*.35 if not w else 0); amp=.6*w; pes(r,ph,amp,2.1,'red',2.2); r.push((0,0,b)); saia(r,'glow',11.6,4.4,4.6,6.8,ph=ph,w=w,b=-.5); lombo(r,'glow',[((0,0,14.4),(4.8,3.9,3.6)),((0,0,11.6),(5.0,4.2,2.8))],3.2,tex=folds(6,.25),b=-.5); [r.E('boot',(0,4.4-k*.1,14.6-k*2.6),(.8,.5,.8),liga=.1) for k in(0,1,2)]; bracos(r,4.4,15.4,'glow','skinE',ph,amp*.8,7.2,2.0,1.8,1.5,.40,.5,None,1.25)
    r.push((0,.2,23.0),(.04,0,sin(ph)*.05*w)); cabeca(r,'skinE',6.9,'heroi',.44,-.18); r.E('hairK',(0,-.6,.4),(7.4,7.2,6.8),clip=[((0,1,-.5),.24)],tex=strands(8,.3),liga=.6); mechas(r,'hairK',[((-1.0,5.0,4.8),(-5.6,5.8,.2),2.2,.5),((1.6,5.0,4.8),(5.4,5.6,.6),2.1,.5)]); r.E('glow',(0,-1.4,1.2),(8.4,8.2,7.8),clip=[((0,1,-.25),.30)],b=-.5,tex=folds(6,.3),liga=1.0); r.C('glow',(0,-2.0,7.6),(0,-4.6,11.4),2.8,.6,bright=-.5,liga=2.0); [r.E('boot',(s*3.8,2.4,7.0),(1.2,1.0,1.2),liga=.2) for s in(-1,1)]
    [r.C('hairK',(s*5.8,2.6,-3.4),(s*6.6,4.2,-9.0),1.7,.9,tex=bands(8,.6),liga=.6) for s in(-1,1)]; [r.E('red',(s*6.6,4.2,-9.4),1.2,liga=.2) for s in(-1,1)]; r.pop(); r.pop(); return r
def pavio(ph=0,w=1,t=0):   # Pavio: um vaga-lume muito velho e muito educado, de colete, cachecol e bengala. A luz dele já foi mais forte
    r=Rig(1.10,massa=2.2); b=abs(sin(ph))*.8*w+(sin(t)*.35 if not w else 0); amp=.40*w
    with r.membro(): r.E('glow',(0,-6.4,9.4+b),(4.4,5.4,5.2),(.5,0,0),b=.1+.7*sin(t*1.0),lit=True,tex=bands(6,.9),liga=1.5)
    r.push((0,0,b)); dois(r,9.0,2.2,'boot','boot',ph,amp,7.6,1.5,1.1,1.8,dedos=2)
    for s in(-1,1): r.push((s*2.2,-4.0,17.6),(.30,-s*.10,s*.16)); r.E('brown',(s*1.8,-1.6,-6.0),(3.6,1.3,9.4),b=.3,tex=strands(6,.4),liga=.5); r.P('gold',(s*1.8,-1.6,-6.0),(4.4,3,.7),sobre='brown'); r.pop()
    lombo(r,'boot',[((0,-.6,10.4),(4.6,4.2,3.8))],3,b=.4); lombo(r,'plum',[((0,.2,14.6),(4.9,4.1,4.4)),((0,.2,11.4),(4.8,4.2,2.6))],3.4,tex=folds(6,.2)); r.P('porc',(0,4.4,16.4),(1.6,2.4,3.0),sobre='plum'); [r.E('gold',(0,4.6,z),(.7,.5,.7),liga=.1) for z in(12.6,14.6)]; r.E('red',(0,.4,18.6),(4.7,4.4,1.7),b=-.2,tex=folds(6,.4),liga=.4); r.C('red',(2.4,3.8,18.0),(3.8,4.8,11.6+sin(ph)*.6*w),1.5,.8,liga=.6)
    bracos(r,4.6,16.8,'boot','boot',ph,amp*.8,7.8,1.4,1.1,1.4,.44,.7); r.C('brown',(7.4,5.6,12.0),(7.8,6.4,.6),.8,.6,liga=.1); r.E('gold',(7.3,5.4,12.6),1.5,liga=.2)
    r.push((0,1.2,24.6),(.10+GESTO.get('cab',0),0,sin(ph)*.03*w)); R=np.array([7.4,6.8,6.4]); r.E('boot',(0,0,0),R,lit=True,b=.7); r.E('cream',(0,1.4,-.8),(6.4,6.2,5.4),lit=True,b=.1,liga=1.2); [r.C('hairS',(s*.4,7.2,-2.6),(s*5.0,5.8,-4.4),1.3,.3,bright=.4,liga=.4) for s in(-1,1)]; [r.C('hairS',(s*4.8,5.4,3.2),(s*1.6,7.0,2.4),.9,.6,bright=.4,liga=.2) for s in(-1,1)]; r.E('brown',(0,7.4,-1.4),(1.0,.8,.8),liga=.2)
    for s in(-1,1): n=np.array([s*.46,.86,.02]); r.eye(np.array([0,1.4,-.8])+n*np.array([6.4,6.2,5.4]),n,'velho'); r.C('boot',(s*2.2,.6,5.4),(s*4.4,1.8,9.4),.8,.6,bright=.8); r.C('boot',(s*4.4,1.8,9.4),(s*7.4,3.4,9.0+sin(t+s)*.6),.6,.5,bright=.8); r.E('glow',(s*7.8,3.6,9.0+sin(t+s)*.6),1.2,b=.6,lit=True,liga=.2)
    r.E('basalt',(0,-.4,5.4),(6.4,6.2,1.0),b=.3,liga=.4); r.E('basalt',(0,-.6,6.0),(4.8,4.6,5.4),clip=[((0,0,-1),0)],b=.3,liga=.5); r.P('red',(0,-.6,6.8),(6,6,1.0),sobre='basalt'); r.pop(); r.pop(); return r
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bichos_torre.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bichos_segundas.py')).read())
# cada folha tem seis personagens de 8 direções; o número do personagem no jogo é folha×6 + linha
FOLHAS=dict(gente=[lia,nico,tome,bras,jatoba,pinho],
 feitos1=[vitral,rosacea,cobalto,lazuli,trisco,trovisco],      # o time ofensivo
 feitos2=[telhinho,fornalho,capim,remanso,nuvelo,trovelao],    # o defensivo
 feitos3=[bolota,carvalhao,lumari,luzerna,tamico,fogareu],     # o equilibrado
 mato=[ourico,lontra,esquilo,toupeira,coruja,lebre],
 mato2=[galhim,galhardo,caranoz,quebranoz,sapumelo,bicatoco],   # a mata de Nogueiral: Galhardo e Quebranoz são 1ªs evoluções
 mato3=[tiritico,tiritao,besolume,morcefolha],
 gente2=[ivo,ola,filo,damiao,cira,anselmo],
 mato4=[axolume,taboruga,jacandil,libelim,sapolume,lodim],     # o brejo de Candeia
 gente3=[girino,nina,pavio],
 mato5=[escafolume,jacandeia,caramparina,medulume,miudo,nanquim],     # a Torre Afundada
 feitos4=[solvitral,maresia,trovaurora,vulcasco,matriarvo,estelume])   # as primeiras 2ªs evoluções do time   # As Raízes: Tiritão é o chefe, o único fora da régua dos tamanhos
BICHOS=[f for n in('feitos1','feitos2','feitos3','mato','mato2','mato3','mato4','mato5','feitos4') for f in FOLHAS[n]]
# ── A RÉGUA DOS TAMANHOS ── quanto cada figura cresce na célula do mapa, para todas caberem no mesmo padrão (em pixels):
#   gente 54 a 61 de altura · os Feitos, em QUALQUER fase, têm quase o mesmo tamanho: até 45, e as evoluções no máximo 50 (pedido do Pedro:
#   evoluir deixa mais forte e mais detalhado, não maior)
# ao criar uma figura: ponha 1.0 aqui, desenhe, rode mede.py e acerte até ele aprovar
ESCALA={'lia': 1.25, 'nico': 1.24, 'tome': 1.45, 'bras': 1.54, 'jatoba': 1.42, 'pinho': 1.4, 'vitral': 1.02, 'rosacea': 0.95, 'cobalto': 1.09, 'lazuli': 1.04, 'trisco': 1.2, 'trovisco': 1.1, 'telhinho': 1.25, 'fornalho': 0.9, 'capim': 1.23, 'remanso': 1.11, 'nuvelo': 1.23, 'trovelao': 1.04, 'bolota': 1.1, 'carvalhao': 0.85, 'lumari': 1.3, 'luzerna': 1.09, 'tamico': 1.13, 'fogareu': 0.95, 'ourico': 1.22, 'lontra': 1.22, 'esquilo': 1.12, 'toupeira': 1.31, 'coruja': 1.31, 'lebre': 1.14, 'galhim': 1.17, 'galhardo': 0.97, 'caranoz': 1.16, 'quebranoz': 1.17, 'sapumelo': 1.1, 'bicatoco': 1.22, 'tiritico': 1.14, 'tiritao': 1.21, 'besolume': 1.25, 'morcefolha': 1.13, 'ivo': 1.36, 'ola': 1.36, 'filo': 1.39, 'damiao': 1.42, 'axolume': 1.18, 'taboruga': 1.18, 'jacandil': 1.2, 'libelim': 1.32, 'sapolume': 1.15, 'lodim': 1.3, 'cira': 1.38, 'anselmo': 1.42, 'girino': 1.38, 'nina': 1.3, 'pavio': 1.2, 'escafolume': 1.19, 'jacandeia': 1.12, 'caramparina': 1.26, 'medulume': 1.42, 'miudo': 1.14, 'nanquim': 1.12, 'solvitral': 1.1, 'maresia': 1.19, 'trovaurora': 1.19, 'vulcasco': 1.27, 'matriarvo': 1.16, 'estelume': 1.1}
