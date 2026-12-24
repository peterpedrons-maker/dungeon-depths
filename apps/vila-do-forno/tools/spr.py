# escultor de sprites: as formas de um bicho se fundem num corpo só (corpo.c) -> pixel art com rampas, contorno e olhos carimbados
import numpy as np, math, ctypes, subprocess, hashlib, tempfile
from math import sin,cos,pi
from PIL import Image
import os
ESC=int(os.environ.get('ESC','1'))   # 1 = tamanho do mapa; 2 = tamanho da batalha
CELL=96 if ESC==1 else 152; SS=5 if ESC==1 else 4; PH=math.radians(24); GY=82 if ESC==1 else 132      # linha do chão na célula
def _escultor():   # compila corpo.c uma vez e guarda na pasta temporária
    c=os.path.join(os.path.dirname(os.path.abspath(__file__)),'corpo.c'); so=os.path.join(tempfile.gettempdir(),'corpo_'+hashlib.sha1(open(c,'rb').read()).hexdigest()[:12]+'.so')
    if not os.path.exists(so): t=f'{so}.{os.getpid()}'; subprocess.run(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC',c,'-o',t,'-lm'],check=True); os.replace(t,so)
    l=ctypes.CDLL(so).esculpe; D=np.ctypeslib.ndpointer(float,flags='C'); I=np.ctypeslib.ndpointer(np.int32,flags='C'); l.argtypes=[ctypes.c_int,D,ctypes.c_int]+[ctypes.c_double]*3+[D,D,D,I,D,D,D,D]; l.restype=None; return l
ESCULPE=_escultor()
TAM=[1.0]   # quanto o corpo cresce na célula: os Feitos usam 1.2 no mapa, a gente fica em 1
LV=np.array([-.50,.56,.66]); LV/=np.linalg.norm(LV)
hx=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
RAMP={k:np.array([hx(x) for x in v.split()]) for k,v in dict(
 skinD='4a2230 7a3a34 a85a40 cf8152 eaa56c ffcf96', skinL='6a3040 a4564c d08462 f0ae84 ffd0a8 fff0d4',
 skinE='28141c 4c2424 74402e 965a3a b87a50 dca878', hairS='3c3460 5e5490 8a80bc b4aede dcd8f4 ffffff', hairK='17142c 27244a 3a3c6c 545c92 8088ba c0c8ea',
 hairR='40141e 74222a a83a2c d45c30 f28a40 ffc070', must='5a2a1c 8e4a1a c07420 e49e2c f8c848 fff0a0',
 teal='0c2c40 10505c 188078 28ac98 5cd4b4 b8f8dc', red='480c28 801a30 b82c34 e04a3c f87c5c ffc0a0',
 boot='2a1620 482628 6e3c30 96583e bc8058 e4b488', cream='5c4050 946c64 c4967a e6c398 f8e2ba fffaea',
 straw='583018 8a5420 bc8030 dcaa48 f4d070 fff4b0', green='10302c 1c5234 30783c 54a044 88c850 ccf088',
 blue='141c50 203480 3058b4 4c86dc 80b8f4 d0ecff', gray='24222e 403c4c 646074 8c8a9c b8b8c8 f0f0f8',
 plum='2c1240 4c1e64 743488 a054ac cc84cc f4c4ec', lav='2c2464 4c3c98 7460c8 9c84ea c8b4fc f0e8ff',
 brown='2c141c 54281f 82482c b0703e d89c5c f8d49c', navy='10122c 1c2048 2e3468 484e8c 6c76b0 a8b4dc',
 wool='3c4a80 5c78b0 8ca8d8 b6cef0 dceafc ffffff', gold='5c2c10 985414 d08820 f4b834 ffe068 fffcc8',
 glow='c04c14 e87420 f89c2c fcc444 fce47c fffbd0', clay='4c1824 7c2c2c ac4a34 d06c44 ec9864 ffd0a0',  porc='343f70 6272ac 98aed8 c6d8f2 e6f0fc ffffff', cob='0c1454 142488 2040c0 3c70e8 70a8f8 c0e0ff', basalt='14121e 28242e 443c46 645a62 8c8086 c4b8b8', lava='901808 d83c10 f87820 ffb030 ffe060 fffcd0', coral='5c1830 94283c cc4440 ec6c50 fc9c74 ffd4b0', rose='500c34 90184c d02c60 f05c80 fc98a8 ffd8dc', cyan='0c3858 106888 18a0b4 40d0d0 90f4e4 e4fffa',
 cinza='1c1a28 34323e 504c58 706c76 94909a bcb8c0', ferrugem='20141c 40242a 643c34 8a5840 a87c5c c8a88c',
 pink='702448 a83c60 dc6484 f894a4 ffc4c8 ffeef0',
 leaf='143828 206038 3c9040 6cbc48 a8e060 e8ffa0').items()}
# mais contraste e cor viva: os dois tons de sombra descem, os claros ficam, e tudo ganha saturação
for k,c in RAMP.items():
    for j,(v,q) in enumerate(((.74,1.10),(.82,1.18),(.95,1.18),(1.02,1.14),(1.03,1.06),(1.0,1.0))): m=c[j].mean(); c[j]=np.clip((m+(c[j]-m)*q)*v,0,255).round()
LINHA=lambda c:c*.30+np.array([10,5,18])   # a cor da linha: quase preta, puxada para a cor da peça
MATS=list(RAMP)
def R3(ax,ay,az):
    cx,sx,cy,sy,cz,sz=cos(ax),sin(ax),cos(ay),sin(ay),cos(az),sin(az)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
POSE=[(0,0,0),(0,0,0),(1,1,1)]   # inclinação, deslocamento e achatamento do corpo inteiro (usado no golpe)
class Rig:
    # local: x = lado, y = frente, z = cima · massa: até quantos pixels duas partes se fundem no encontro (0 = peças soltas)
    def __init__(s,sc=1,massa=3.0): s.p=[]; s.eyes=[]; s.st=[(R3(*POSE[0])*sc*ESC*TAM[0]@np.diag(POSE[2]),np.array(POSE[1],float)*ESC)]; s.part=0; s.lift=0; s.massa=massa*sc*ESC*TAM[0]; s.mb=0; s.nm=0; s._mp=None; s.tinta=[]
    def push(s,c=(0,0,0),r=(0,0,0)): A,t=s.st[-1]; s.st.append((A@R3(*r),A@np.array(c,float)+t)); return s
    def pop(s): s.st.pop()
    def new(s): s.part+=1
    # um membro (perna, braço, rabo) se funde com o tronco, mas nunca com outro membro: with r.membro(): ...
    def membro(s): return Membro(s)
    def _novo(s): s.nm+=1; return s.nm
    def E(s,m,c,r,rot=(0,0,0),clip=(),tex=None,b=0,same=False,lit=False,k=1,liga=None):
        if not same: s.part+=1; s._mp=None
        A,t=s.st[-1]; r=(r,)*3 if np.isscalar(r) else r; B=A@R3(*rot)@np.diag(r)
        if same and not s.mb and s._mp is None: s._mp=s._novo()
        s.p.append(dict(t=0,A=B,c=A@np.array(c,float)+t,m=MATS.index(m),clip=[(np.array(n,float),d) for n,d in clip],tex=tex,b=b,part=s.part,lit=lit,k=k,mb=s.mb or (s._mp if same else 0),liga=liga))
    def C(s,m,a,b,ra,rb,n=7,tex=None,bright=0,liga=None):   # um membro cônico, liso de ponta a ponta
        s.part+=1; A,t=s.st[-1]; a,b=A@np.array(a,float)+t,A@np.array(b,float)+t; q=abs(np.linalg.det(A))**(1/3); s._mp=None
        s.p.append(dict(t=1,A=A*max(ra,rb),a=a,b=b,ra=ra*q,rb=rb*q,c=(a+b)/2,m=MATS.index(m),clip=[],tex=tex,b_=0,part=s.part,lit=False,k=1,mb=s.mb or s._novo(),liga=liga)); s.p[-1]['b']=bright; s.p[-1]['bb']=b
    # PINTURA: tudo o que estiver dentro deste volume muda de cor, sem virar outra peça (barriga, meias, máscara). sobre = só em cima destas cores; todos = também nos membros
    def P(s,m,c,r,rot=(0,0,0),sobre=None,b=0,todos=False,tex=None,franja=0):
        A,t=s.st[-1]; r=(r,)*3 if np.isscalar(r) else r; s.tinta.append(dict(A=A@R3(*rot)@np.diag(r),c=A@np.array(c,float)+t,m=MATS.index(m),sobre=None if sobre is None else [MATS.index(x) for x in((sobre,) if isinstance(sobre,str) else sobre)],b=b,mb=None if todos else s.mb,tex=tex,franja=franja))
    def eye(s,c,n,kind): A,t=s.st[-1]; s.eyes.append((A@np.array(c,float)+t,A@np.array(n,float),kind))
class Membro:
    def __init__(s,r): s.r=r
    def __enter__(s): s.v=s.r.mb; s.r.mb=s.v or s.r._novo(); return s.r
    def __exit__(s,*a): s.r.mb=s.v
def render(rig,yaw,pisca=False,boca=False):
    c_,s_=cos(yaw),sin(yaw); V=np.array([[c_,s_,0],[s_*sin(PH),-c_*sin(PH),cos(PH)],[-s_*cos(PH),c_*cos(PH),sin(PH)]])
    N=CELL*SS; ps=sorted(rig.p,key=lambda P:P['mb']); D=np.zeros((len(ps),44)); u1=ESC*TAM[0]
    for q,P in zip(D,ps):
        tx_=getattr(P['tex'],'solto',None); q[1]=P['mb']; q[2]=P['m']; q[35]=P['b']; q[36]=P['k']; q[37]=P['lit']
        if P['t']==0:
            A=V@P['A']; c=V@P['c']; Ai=np.linalg.inv(A); e=np.linalg.norm(A,axis=1); rm=1/np.linalg.norm(Ai,2); q[4:13]=Ai.ravel(); q[13:16]=c; lo,hi=c-e,c+e; q[39]=np.linalg.norm(A,2); q[40:43]=c; P['Ai']=Ai; P['cv']=c
            for i_,(n_,d_) in enumerate(P['clip']): w_=Ai.T@n_; l_=np.linalg.norm(w_); q[23+4*i_:27+4*i_]=[*(w_/l_),(d_+w_@c)/l_]
            q[22]=len(P['clip'])
        else:
            a,b=V@P['a'],V@P['bb']; q[0]=1; q[4:7]=a; q[7:10]=b; q[10:12]=P['ra'],P['rb']; rm=max(P['ra'],P['rb']); R_=np.array([P['ra'],P['rb']]); lo=np.minimum(a-R_[0],b-R_[1]); hi=np.maximum(a+R_[0],b+R_[1]); q[39]=np.linalg.norm(b-a)/2+rm; q[40:43]=(a+b)/2; P['Ai']=np.linalg.inv(V@P['A']); P['cv']=(a,b)
        q[16:22]=lo[0],hi[0],lo[1],hi[1],lo[2],hi[2]; q[43]=rm
        q[3]=min(rig.massa,rm*.62)*(1 if tx_ is None else tx_) if P['liga'] is None else P['liga']*u1; q[38]=min(rig.massa,rm*1.05) if P['liga'] is None else P['liga']*u1
    for m_ in {P['mb'] for P in ps}-{0}: i_=[i for i,P in enumerate(ps) if P['mb']==m_]; D[i_,38]=max(D[i_,38]) if ps[i_[0]]['liga'] is None else D[i_[0],38]
    best=np.full((N,N),-1e9); nr=np.zeros((N,N,3)); qm=np.full((N,N),-1,np.int32); luz=np.ones((N,N)); oc=np.zeros((N,N)); bb=np.zeros((N,N)); fk=np.ones((N,N))
    ESCULPE(len(ps),D,N,SS,CELL,GY,LV,best,nr,qm,luz,oc,bb,fk); ys,xs=np.nonzero(qm>=0); Q=qm[ys,xs]; mt=np.full((N,N),-1); mt[ys,xs]=np.array([P['m'] for P in ps])[Q]; pt=np.zeros((N,N),int); pt[ys,xs]=np.array([P['mb'] for P in ps])[Q]
    n=nr[ys,xs]; O=np.stack([(xs+.5)/SS-CELL/2,GY-(ys+.5)/SS,best[ys,xs]],-1); tx=bb[ys,xs].copy()
    for i,P in enumerate(ps):   # a textura de cada peça, em coordenadas dela
        if not P['tex']: continue
        k=Q==i
        if not k.any(): continue
        o=O[k]
        if P['t']==0: u=(o-P['cv'])@P['Ai'].T
        else: a,b=P['cv']; h=np.clip((o-a)@(b-a)/max(1e-9,(b-a)@(b-a)),0,1)[:,None]; u=(o-a-(b-a)*h)@P['Ai'].T; u=u+np.array([0,0,1.])*(h-.5)*.0
        u=u/np.maximum(1e-6,np.linalg.norm(u,axis=-1,keepdims=True))*np.minimum(1,np.linalg.norm(u,axis=-1,keepdims=True)); tx[k]+=P['tex'](u)
    for P in rig.tinta:
        u=(O-V@P['c'])@np.linalg.inv(V@P['A']).T; q=np.linalg.norm(u,axis=-1)
        if P['franja']: q=q+P['franja']*np.sin(np.arctan2(u[:,0],u[:,2])*11)
        k=q<1; mm_=mt[ys,xs]
        if P['sobre'] is not None: k&=np.isin(mm_,P['sobre'])
        if P['mb'] is not None: k&=pt[ys,xs]==P['mb']
        mt[ys[k],xs[k]]=P['m']; tx[k]=P['b']+(P['tex'](u[k]) if P['tex'] else 0)
    dif=n@LV; H=LV+np.array([0,0,1]); H/=np.linalg.norm(H); sp=np.clip(n@H,0,1)**22; cl=np.clip(luz[ys,xs]*1.35-.18,0,1); esc=np.clip(oc[ys,xs]-.16,0,1.5)
    v=2.05+2.35*(cl*dif+(1-cl)*(np.minimum(dif*.25,.12)-.12))+cl*sp*1.5+n[:,1]*.25+np.clip(-n[:,0],0,1)*.1; v=2.52+(v-2.75)*1.36+(1-cl)*-.25+cl*np.clip(n@np.array([.78,-.30,.10]),0,1)**3*.9; v=v-esc*1.15; v=3.4+(v-3.4)*fk[ys,xs]; S=np.zeros((N,N)); S[ys,xs]=v+tx
    rim=np.zeros((N,N)); 
    # ── para pixels ──
    C=CELL; bl=lambda a:a.reshape(C,SS,C,SS).transpose(0,2,1,3).reshape(C,C,-1); M_,S_,Z_,P_,K_,NX,NY,NZ=map(bl,(mt,S,best,mt*1000+pt,fk,nr[...,0],nr[...,1],nr[...,2])); a=(M_>=0).mean(-1)>=.45
    out=np.zeros((C,C,4)); mm=np.full((C,C),-1); zz=np.full((C,C),-1e9); tone=np.zeros((C,C)); inc=np.zeros((C,C,2)); pp=np.zeros((C,C),int); kk=np.ones((C,C))
    for y,x in zip(*np.nonzero(a)):
        ps=P_[y,x][M_[y,x]>=0]; u,cn=np.unique(ps,return_counts=True); q=u[cn.argmax()]; k=(P_[y,x]==q)&(M_[y,x]>=0); mm[y,x]=M_[y,x][k][0]; kk[y,x]=K_[y,x][k][0]; pp[y,x]=q; tone[y,x]=S_[y,x][k].mean(); zz[y,x]=Z_[y,x][k].mean(); nz_=max(.12,NZ[y,x][k].mean()); inc[y,x]=NX[y,x][k].mean()/nz_,NY[y,x][k].mean()/nz_
    B=np.array([[0,2],[3,1]])/4-.375; tq=np.zeros((C,C),int)
    for y,x in zip(*np.nonzero(a)):
        tn=tone[y,x]+B[y%2,x%2]*(.22 if kk[y,x]>.7 else .05)
        for dy,dx in((-1,0),(1,0),(0,-1),(0,1)):
            j,i=y+dy,x+dx
            if not(0<=j<C and 0<=i<C and a[j,i]): continue
            d=(zz[j,i]-zz[y,x])/ESC; liso=abs(inc[y,x,0]*dx-inc[y,x,1]*dy)/ESC*ESC   # quanto a própria pele subiria até ali: só há linha onde uma parte passa NA FRENTE da outra
            if d>1.7+1.5*min(liso,2.5): tn=min(tn-1.2,-1 if d>5.5 else .3 if d>3.2 else 1.1)
        tq[y,x]=int(np.clip(round(tn),-1,5))
    # tira pontinhos soltos: um pixel sem nenhum vizinho parecido vira o tom do meio dos vizinhos
    t0=tq.copy()
    for y,x in zip(*np.nonzero(a)):
        v=[t0[j,i] for j,i in((y-1,x),(y+1,x),(y,x-1),(y,x+1),(y-1,x-1),(y+1,x+1),(y-1,x+1),(y+1,x-1)) if 0<=j<C and 0<=i<C and a[j,i] and mm[j,i]==mm[y,x]]
        if tq[y,x]>=0 and len(v)>=4 and min(abs(q-t0[y,x]) for q in v)>=1: tq[y,x]=max(0,sorted(v)[len(v)//2])
        R_=RAMP[MATS[mm[y,x]]]; out[y,x,:3]=R_[tq[y,x]] if tq[y,x]>=0 else LINHA(R_[0]); out[y,x,3]=255
    # olhos
    for c,nn,kind in rig.eyes:
        if boca and kind in('smile','mouth'): kind='aberta'
        p=V@c; q=V@nn; fx=q[2]; X0=p[0]+CELL/2; Y0=GY-p[1]; 
        if fx<.12: continue
        x,y=int(math.floor(X0)),int(math.floor(Y0))
        if not(0<=x<C and 0<=y<C) or not a[y,x] or zz[y,x]-p[2]>2.2*ESC: continue
        T=EYES[kind][0 if fx>.62 else 1]; w=len(T[0]); hgt=len(T); mir=q[0]<0 if fx<=.62 else c_*0>1; ox=x-(w//2 if w>1 else 0); oy=y-hgt//2
        if w==2: ox=int(round(X0-1))
        if pisca and hgt>=3: T=[None,['n'*w],['n..','.nn','n..'],['.nn.','n..n'] if w>3 else ['.n.','n.n']][int(pisca)]; w=len(T[0]); hgt=len(T); oy=y-hgt//2+(pisca==1)
        for j,row in enumerate(T):
            for i,ch in enumerate(row[::-1] if mir else row):
                if ch=='.': continue
                for dj in range(ESC):
                    for di in range(ESC):
                        Y1,X1=y+(oy-y+j)*ESC+dj,x+(ox-x+i)*ESC+di
                        if 0<=Y1<C and 0<=X1<C and a[Y1,X1]: out[Y1,X1,:3]=hx(EC[ch])
    # contorno externo, tingido pela cor vizinha
    o2=out.copy()
    for y in range(C):
        for x in range(C):
            if a[y,x]: continue
            for dy,dx in((1,0),(0,1),(0,-1),(-1,0)):
                j,i=y+dy,x+dx
                if 0<=j<C and 0<=i<C and a[j,i]: 
                    o2[y,x,:3]=LINHA(RAMP[MATS[mm[j,i]]][0]); o2[y,x,3]=255; break
    return o2.round().astype('u1')
EC=dict(k='1c1024',w='ffffff',b='2c50c8',c='58a8f8',g='1c8c50',a='f0a020',r='c83828',y='ffe070',p='7a3cc0',m='4c2038',h='f8a0a0',n='30203c')
EYES=dict( # [de frente, de lado]
 olho=[['kk','wb','wb'],['kk','wb','.b']], olhg=[['kk','wg','wg'],['kk','wg','.g']], fera=[['kk.','aka','.aa'],['kk','ak','.a']], gelo=[['kk.','cwk','.cc'],['kk','cw','.c']], brasa=[['kk.','yky','.yy'],['kk','yk','.y']],

 gato=[['.kkkk','kwcck','.wkc.','.ccb.'],['kkk','kwc','kkc','.b.']], gatoO=[['.kkkk','kwyyk','.wky.','.yya.'],['kkk','kwy','kky','.a.']],
 heroi=[['kkk','wkb','wkb','.cb'],['kk','kb','kb','.c']], heroG=[['kkk','wkg','wkg','.gg'],['kk','kg','kg','.g']], heroA=[['kkk','wka','wka','.aa'],['kk','ka','ka','.a']], velho=[['kkk','w.k','.k.'],['kk','.k','k.']],
 kid=[['kk','wb','bb'],['k','w','b']], man=[['kk','ka'],['k','k']], boy=[['kk','wg','gg'],['k','w','g']],
 big=[['kkk','kwa','kaa','aay'],['kk','wa','ay']], moth=[['kkk','kwp','kpp','.pc'],['kk','wp','pc']], dot=[['kw','kk'],['w','k']], sheep=[['yyy','ywk','ykk'],['yy','wk','kk']],
 feraG=[['kkk.','ayka','.aaa'],['kkk','ayk','.aa']], geloG=[['kkk.','cwkc','.ccc'],['kkk','cwk','.cc']], brasaG=[['kkk.','ywky','.yyy'],['kkk','ywk','.yy']],
 doce=[['.kkk','kwwk','kwak','kaak','.yy.'],['kkk','kww','kwa','kaa','.y.']], calmo=[['.kkk','kwwk','kwpk','kppk','.cc.'],['kkk','kww','kwp','kpp','.c.']], ouro=[['yyyy','ywwk','ywkk','ykkk','.aa.'],['yyy','yww','ywk','ykk','.a.']],
 bravo=[['kk...','akkk.','.wak.','.aak.','..y..'],['kk..','kkkk','.wak','.aak','..y.']], frio=[['kk...','ckkk.','.wck.','.cck.','..b..'],['kk..','kkkk','.wck','.cck','..b.']], fogo=[['kk...','ykkk.','.wyk.','.yak.','..r..'],['kk..','kkkk','.wyk','.yak','..r.']],
 aberta=[['kkkk','kmmk','krrk','.kk.'],['kkk','kmk','krk','.kk']], blush=[['hh'],['h']], nose=[['nn'],['n']], mouth=[['mm'],['m']], smile=[['m.m','.m.'],['m']])
# ── texturas (em coordenadas do volume) ──
def _solto(k,f): f.solto=k; return f   # textura de peças que se encostam mas continuam uma a uma (telhas, cachos)
def strands(f=7,a=.9): return lambda u:a*np.sin(np.arctan2(u[...,0],u[...,1])*f+2*u[...,2])
def folds(f=9,a=.6): return lambda u:1.4*a*np.sin(np.arctan2(u[...,0],u[...,1])*f)*np.clip(.5-u[...,2],0,1)
def fur(f=11,a=.6): return lambda u:1.9*a*np.sin(u[...,0]*f+3*u[...,2])*np.sin(u[...,2]*f+4*u[...,1]+1)*np.cos(u[...,1]*f)
def weave(a=.7): return lambda u:a*np.sign(np.sin(np.arctan2(u[...,0],u[...,1])*16)*np.sin(u[...,2]*22+np.hypot(u[...,0],u[...,1])*20))
def zig(z0,z1,d=2.2): return lambda u:np.where((u[...,2]>z0)&(u[...,2]<z1),-d*(np.sin(np.arctan2(u[...,0],u[...,1])*14)>0),0)
def bands(f=9,a=1.): return lambda u:a*(np.sin(u[...,2]*f)>0)-a/2
def escama(a=1.7,r=.72): return _solto(.12,lambda u:-a*(np.hypot(u[...,0],u[...,1])>r)+.5*(np.hypot(u[...,0]+.25,u[...,1]-.25)<.3))   # telha com a beirada escura e um brilho
def rosca(a=1.0): return _solto(.5,lambda u:a*np.sin(np.hypot(u[...,0],u[...,2])*9+np.arctan2(u[...,2],u[...,0])))              # cacho de lã
