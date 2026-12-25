# O INTERIOR DAS CASAS (cenário original), uma sala por vez, aberta na frente como uma casa de boneca
#   blender -b --factory-startup -P casas.py -- 2 48 $PWD/k.exr casa=heroi && python3 post.py k.exr 2 k && python3 empacota.py k casa_heroi
#   (ou `bash casas.sh`, que faz todas). As salas: heroi, tome, ola, pier, forno, jatoba, pinho, cira, anselmo
# A sala é um retângulo alinhado com o mundo: x de -a a a, y de -b a b. As paredes do fundo são a da ESQUERDA ('e', em x=-a) e a da DIREITA ('d', em y=b).
# A porta fica na frente, no lado para onde a casa olha lá fora: 'S' (x=a) ou 'F' (y=-b). CAIXAS = onde não se pisa.
import sys,os
D_=os.path.dirname(os.path.abspath(__file__)); V=open(D_+'/vila.py').read(); N_=open(D_+'/nogueiral.py').read()
exec(V[:V.index('# ══ O TERRENO ══')]); exec(V[V.index('def ground('):V.index('def slab(')])
QUAL=next(k[5:] for k in A if k.startswith('casa=')); W,H,CY_=800,800,.9; R.seed(sum(map(ord,QUAL))); CAIXAS=[]; REDONDA=0
exec(N_[N_.index('def tubo('):N_.index('def casca(')])
def luz(x,y,z,e,c=(1,.66,.34),r=.35): L=bpy.data.lights.new('l','POINT'); L.energy=e; L.color=c; L.shadow_soft_size=r; o=bpy.data.objects.new('l',L); o.location=(x,y,z); sc.collection.objects.link(o)
def caixa(x0,x1,y0,y1): CAIXAS.append([round(v,2) for v in (min(x0,x1),max(x0,x1),min(y0,y1),max(y0,y1))])
def P(w,p,d,z): return (-a+d,p,z) if w=='e' else (p,b-d,z)          # um ponto a d metros da parede w
def bw(w,p,d,z,L,prof,alt,c,m='plain',bev=.03,bate=False):           # uma caixa encostada na parede: L ao longo dela, prof para dentro
    x,y,_=P(w,p,d+prof/2,z); o=box(x,y,z,*((prof,L) if w=='e' else (L,prof)),alt,c,m,bev=bev)
    if bate: caixa(*((-a,-a+d+prof,p-L/2,p+L/2) if w=='e' else (p-L/2,p+L/2,b-d-prof,b)))
    return o
def quad(w,p,z,L,h,d,c,m='plain'):                                   # um retângulo pintado na parede
    f=lambda s,zz:P(w,p+(s if w=='d' else -s),d,zz); mb=MB(); mb.q([f(-L/2,z),f(L/2,z),f(L/2,z+h),f(-L/2,z+h)],lin(c) if isinstance(c,str) else c); mb.build(m)
AW=-pi/4
# ── a casca da sala ──
def sala(A_,B_,porta,piso,parede,barra,alt=2.75,madeira='#7a4e34',tom='#8a5a3a',lambri=1.0):
    global a,b,PORTA; a,b=A_,B_; PORTA=porta
    ground(-60,60,-60,60,-2.6,'dark','#0c2730',.2)
    mb=MB(); boxf(mb,0,0,-.5,2*a+.1,2*b+.1,.46,lin('#4a3038')); mb.build('plain')
    mb=MB(); k=round(2*b/.36)                                         # tábuas, correndo em x
    for i in range(k):
        y0,y1=-b+2*b*i/k,-b+2*b*(i+1)/k; x=-a-R.uniform(0,1.6)
        while x<a: x1=min(a,x+R.uniform(1.6,2.8)); x0=max(-a,x); x1>x0 and mb.q([(x0+.012,y0+.012,0),(x1-.012,y0+.012,0),(x1-.012,y1-.012,0),(x0+.012,y1-.012,0)],vary(lin(piso),.17),[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]); x=x1
    mb.build('plain'); mb=MB(); mb.q([(-a,-b,-.02),(a,-b,-.02),(a,b,-.02),(-a,b,-.02)],lin('#38222a')); mb.build('dark')
    for w,L in(('e',2*b),('d',2*a)):                                  # as duas paredes do fundo: rodapé, lambri, reboco, viga e a grossura cortada em cima
        bw(w,0,-.32,-.3,L+(.64 if w=='e' else 0),.32,alt+.3,parede,'plaster',bev=0)
        n=round(L/.42)
        for i in range(n): q=-L/2+(i+.5)*L/n; bw(w,q,0,0,L/n-.025,.05,lambri,vary(lin(barra),.09),'plain',bev=.012)
        bw(w,0,0,lambri,L,.10,.09,madeira,bev=.02); bw(w,0,0,0,L,.09,.16,madeira,bev=.02); bw(w,0,0,alt-.22,L,.12,.22,madeira,bev=.03)
        for q in(-L/2+.09,0 if L>7.2 else None,L/2-.09): q is not None and bw(w,q,0,0,.18,.14,alt,tom,bev=.03)
    box(-a-.16,.0,alt-.02,.42,2*b+.74,.12,'#5a3a40',bev=.02); box(0,b+.16,alt-.02,2*a+.74,.42,.12,'#5a3a40',bev=.02); box(-a-.16,b+.16,alt-.02,.44,.44,.13,'#5a3a40',bev=.02)
    # a frente, cortada baixinha, com o vão da porta e a soleira de pedra
    lado,p=porta
    box(a+.13,-b-.13,-.5,.34,.34,.82,tom,bev=.03)
    for w,L in(('S',2*b),('F',2*a)):
        partes=[(-L/2,L/2)] if w!=lado else [(-L/2,p-.75),(p+.75,L/2)]
        for q0,q1 in partes:
            m,c=(q0+q1)/2,q1-q0
            if w=='S': box(a+.13,m,-.5,.26,c,.72,parede,'plaster',bev=.02); box(a+.13,m,.20,.32,c,.09,madeira,bev=.02)
            else: box(m,-b-.13,-.5,c,.26,.72,parede,'plaster',bev=.02); box(m,-b-.13,.20,c,.32,.09,madeira,bev=.02)
        if w==lado:
            for s in(-.75,.75): x,y=(a+.13,p+s) if w=='S' else (p+s,-b-.13); box(x,y,-.5,.34,.34,1.0,tom,bev=.04); ball((x,y,.62),.15,'#1f8f8f','glaze')
            x,y=(a+.55,p) if w=='S' else (p,-b-.55); box(x,y,-.5,*((1.3,1.5) if w=='S' else (1.5,1.3)),.47,'#c8b494','plain',bev=.05)
            x,y=(a-.55,p) if w=='S' else (p,-b+.55); tapete(x,y,*((.75,1.15) if w=='S' else (1.15,.75)),'#b8583a','#f0dcb0',z=.012)
def tapete(x,y,L,C,c,d,z=.012,fr=True):
    mb=MB()
    for i in range(5): k=1-i*.19; cc=lin(c if i%2==0 else d); e=z+i*.003; mb.q([(x-L/2*k,y-C/2*k,e),(x+L/2*k,y-C/2*k,e),(x+L/2*k,y+C/2*k,e),(x-L/2*k,y+C/2*k,e)],cc)
    mb.build('cloth')
def redondo(x,y,r,cs,z=.012):                                         # tapete redondo, em anéis trançados
    mb=MB(); n=round(r/.17)
    for i in range(n):
        r0,r1=r*i/n,r*(i+1)/n; k=max(8,round(2*pi*r1/.2))
        for j in range(k): t0,t1=2*pi*j/k,2*pi*(j+.9)/k; mb.q([(x+q*cos(t),y+q*sin(t),z) for q,t in((r0,t0),(r1-.015,t0),(r1-.015,t1),(r0,t1))],vary(lin(cs[i%len(cs)]),.12))
    mb.build('cloth')
# ── nas paredes ──
def janela(w,p,z=1.25,L=1.15,h=1.05,cort='#d8483c',ceu='#ffe2a0'):
    bw(w,p,0,z-.10,L+.28,.09,h+.22,'#e8d0a0',bev=.03); quad(w,p,z,L,h,.10,ceu,'glow'); bw(w,p,.09,z,.06,.03,h,'#8a5a38',bev=0); bw(w,p,.09,z+h*.52,L,.03,.06,'#8a5a38',bev=0); bw(w,p,0,z-.17,L+.42,.26,.09,'#8a5a38',bev=.02)
    for s in(-1,1):
        for i in range(4): bw(w,p+s*(L/2+.13-i*.085),.10,z-.14,.075,.07+.03*(i%2),h+.26,vary(lin(cort),.10),'cloth',bev=.02)
    bw(w,p,.09,z+h+.10,L+.62,.07,.07,'#6e4628',bev=.02); x,y,_=P(w,p,.9,z); luz(x,y,z+.5,16,(1,.86,.6),.5)
    for k in range(3): x,y,_=P(w,p-.32+k*.32,.13,z); pot(x,y,z-.08,.085,R.choice(GC),None,False); flowers(x,y,z+.08,.07,2)
def quadro(w,p,z,L,h,fundo,des=None):
    bw(w,p,0,z,L,.05,h,'#c8903c',bev=.015); quad(w,p,z+.05,L-.10,h-.10,.056,fundo)
    for (s,zz,l,hh,c) in des or []: quad(w,p+s,z+.05+zz,l,hh,.062+R.random()*.004,c)
def prateleira(w,p,z,L,itens='pot',n=5,c='#8a5a38'):
    bw(w,p,0,z,L,.34,.07,c,bev=.015); [bw(w,p+s*L*.38,0,z-.18,.06,.22,.18,c,bev=.01) for s in(-1,1)]
    for i in range(n):
        q=p+(i-(n-1)/2)*(L-.2)/n; x,y,_=P(w,q,.17,z); s=R.uniform(.085,.13)
        if itens=='pot': pot(x,y,z+.07,s*1.1,R.choice(GC),R.choice(GC+['#f0e0b0']),False)
        elif itens=='mel': lathe(x,y,z+.07,[(.09,0),(.10,.16),(.07,.2),(.08,.22),(.08,.27),(.01,.28)],['#f0a828','#f0a828','#f0a828','#e8dcc0','#e8dcc0'],'glaze',12)
        elif itens=='pao': ball((x,y,z+.13),s*1.1,R.choice(['#d8934a','#c87c34','#e8b060']),'plain')
        elif itens=='livro': [bw(w,q-.09+k*.06,.06,z+.07,.05,.2,R.uniform(.22,.32),R.choice(['#b8405a','#1f8f8f','#6b4a9a','#d98a2b','#2c66a8']),bev=.008) for k in range(4)]
        elif itens=='porc': pot(x,y,z+.07,s*1.05,'#f2f4fa','#4a78d0',False)
        elif itens=='bicho': bicho(x,y,z+.07,.5)
        elif itens=='lume': c_=R.choice(['#b8583a','#2c66a8','#6b4a9a','#1f8f8f','#c8a050']); lathe(x,y,z+.07,[(.05,0),(.09,.05),(.085,.10),(.04,.12)],c_,'glaze',10); aceso_=(i*7+int(p*10))%5!=2; ball((x,y,z+.23),.045,'#ffb040' if aceso_ else '#3a2a30','glow' if aceso_ else 'plain',1)
def bicho(x,y,z,s=1,c='#c08a50'): lathe(x,y,z,[(.18*s,0),(.22*s,.2*s),(.14*s,.4*s)],c,'plain',10); ball((x,y,z+.52*s),.20*s,c,'plain'); [ball((x+q*.11*s,y+q*.11*s,z+.72*s),.07*s,c,'plain') for q in(-1,1)]; [ball((x+.13*s+q*.06*s,y-.13*s+q*.06*s,z+.55*s),.032*s,'#2a1c24','plain',1) for q in(-1,1)]
def arandela(w,p,z=1.85): x,y,_=P(w,p,.2,z); bw(w,p,0,z-.1,.12,.2,.08,'#3c4a5a',bev=.01); ball((x,y,z+.1),.14,'#ffc060','glow'); luz(*P(w,p,.55,z)[:2],z+.1,20)
def ervas(w,p,z,L,n=6):
    bw(w,p,.12,z,L,.04,.04,'#8a5a38',bev=0)
    for i in range(n): x,y,_=P(w,p+(i-(n-1)/2)*L/n,.14,z); mb=MB(); leaves(mb,(x,y,z-.22),.15,26,R.choice([('#2c6b3c','#8cc850'),('#7a5a2a','#d8b050'),('#6a3a6a','#c890d0')]),.07,1.5); mb.build('leaf')
# ── os móveis ──
def cama(w,p,c,d,feita=True,L=1.25,C=2.15,mad='#9a6238',trav='#f4ecd8'):
    X=lambda s,dd:P(w,p+s,dd,0)[:2]; q=lambda s,dd,z,l,pr,h,cc,m='plain',bev=.05:(lambda xy_:box(xy_[0],xy_[1],z,*((pr,l) if w=='e' else (l,pr)),h,cc,m,bev=bev))(X(s,dd+pr/2))
    q(0,0,0,L+.12,.12,1.15,mad,bev=.05); q(0,C,0,L+.12,.12,.68,mad); q(0,.05,.18,L,C,.22,mad); q(0,.08,.38,L-.08,C-.06,.20,'#e8dcc8','cloth',.08); q(0,.18,.56,L-.36,.46,.17,trav,'cloth',.09)
    if feita: q(0,.78,.50,L+.05,C-.74,.17,c,'cloth',.07); q(0,.70,.52,L+.06,.24,.18,d,'cloth',.06); [q(0,1.12+k*.34,.672,L+.055,.09,.012,d,'cloth',0) for k in range(3)]
    else: q(.08,.95,.50,L+.02,C-.92,.20,c,'cloth',.09); q(-.20,.66,.54,L*.62,.46,.23,d,'cloth',.11); q(.22,1.35,.64,L*.5,.5,.12,c,'cloth',.06)
    caixa(*((-a,-a+C+.12,p-L/2-.05,p+L/2+.05) if w=='e' else (p-L/2-.05,p+L/2+.05,b-C-.12,b)))
def mesa(x,y,r=.72,c='#a8683a',h=.74,toalha=None):
    lathe(x,y,0,[(.34,0),(.30,.07),(.10,.14),(.09,h-.1),(.24,h-.04)],'#7a4e34','plain',14); lathe(x,y,h-.05,[(r,0),(r+.03,.03),(r,.08),(.01,.081)],c,'plain',28)
    if toalha: lathe(x,y,h+.033,[(r*.66,0),(r*.64,.012),(.01,.013)],toalha,'cloth',24)
    caixa(x-r*.82,x+r*.82,y-r*.82,y+r*.82); return h+.045
def mesaq(x,y,l,p,h=.76,c='#a8683a'):
    box(x,y,h-.08,l,p,.09,c,'plain',bev=.025); [box(x+s*(l/2-.1),y+t*(p/2-.1),0,.1,.1,h-.08,'#7a4e34',bev=.015) for s in(-1,1) for t in(-1,1)]; caixa(x-l/2,x+l/2,y-p/2,y+p/2); return h+.01
def banco(x,y,c='#b8583a',h=.44,bate=True): [box(x+s*.14,y+t*.14,0,.06,.06,h-.04,'#7a4e34',bev=.01) for s in(-1,1) for t in(-1,1)]; lathe(x,y,h-.05,[(.24,0),(.26,.04),(.24,.09),(.01,.10)],c,'cloth',16); bate and caixa(x-.16,x+.16,y-.16,y+.16)
def caneca(x,y,z,c='#4680d6'): lathe(x,y,z,[(.055,0),(.062,.12),(.05,.12),(.045,.03)],[c,'#d8eeff','#5a3a30'],'glaze',12); box(x+.075,y-.02,z+.03,.05,.025,.07,c,bev=.008)
def prato(x,y,z,c='#f0e4c8',co=None): lathe(x,y,z,[(.08,0),(.15,.025),(.13,.03),(.01,.015)],c,'glaze',16); co and [ball((x+R.uniform(-.05,.05),y+R.uniform(-.05,.05),z+.06),.05,co,'plain',1) for _ in range(4)]
def fogao(w,p,c='#1f8f8f',d='#f0e2c0',aceso=True,cano=True):          # o fogão de lenha, de azulejo, com a boca acesa
    bw(w,p,.02,0,1.35,.86,.12,'#6a5a60',bev=.03,bate=True); bw(w,p,.04,.12,1.25,.78,.74,'#b8684a','brick',bev=.03)
    for i in range(6):
        for j in range(3): abs(i-2.5)>1.1 and quad(w,p-.5+i*.2,.16+j*.22,.18,.20,.826,vary(lin(c if (i+j)%2 else d),.10),'glaze')
    bw(w,p,.02,.86,1.42,.88,.09,'#4a4450',bev=.03); quad(w,p,.24,.40,.42,.828,'#2a1820','dark'); aceso and (quad(w,p,.25,.32,.26,.834,'#ff8a30','glow'),quad(w,p-.03,.25,.16,.34,.838,'#ffd060','glow'),luz(*P(w,p,1.25,0)[:2],.45,26,(1,.5,.18),.2))
    if cano: x,y,_=P(w,p+.36,.26,0); lathe(x,y,.95,[(.13,0),(.13,1.95),(.17,1.95),(.17,2.05)],'#4a4450','plain',12)
    x,y,_=P(w,p-.26,.42,0); lathe(x,y,.95,[(.19,0),(.21,.10),(.20,.26),(.16,.28),(.02,.33)],'#b8583a','glaze',16); ball((x,y,1.30),.04,'#f0c060')
def estante(w,p,L=1.2,h=1.9,itens=('livro','pot','pot'),c='#8a5a38'):
    bw(w,p,0,0,L,.42,.10,c,bate=True); [bw(w,p+s*(L/2-.04),0,0,.08,.42,h,c,bev=.015) for s in(-1,1)]; bw(w,p,0,0,L-.1,.05,h,'#5a3828',bev=0); bw(w,p,0,h-.05,L+.1,.46,.09,c,bev=.02)
    for i,t in enumerate(itens): prateleira(w,p,.12+i*(h-.15)/len(itens),L-.16,t,4,c)
def bau(x,y,ang=0,c='#9a5a34'): box(x,y,0,.92,.56,.40,c,'wood',ang,.03); box(x,y,.40,.96,.60,.18,vary(lin(c),.05),'wood',ang,.08); [box(x+rot(s,0,ang)[0],y+rot(s,0,ang)[1],.0,.08,.62,.60,'#d8a84c',a=ang,bev=.01) for s in(-.32,.32)]; u,v=rot(0,-.31,ang); box(x+u,y+v,.32,.14,.05,.16,'#f0c050',a=ang,bev=.01); r=.42; caixa(x-r,x+r,y-r+.08,y+r-.08)
def barril(x,y,cor='#9a6238',co=None): lathe(x,y,0,[(.25,0),(.32,.36),(.27,.74),(.23,.74),(.22,.62),(.01,.62)],[cor,cor,'#6e4628','#3a2430',co or '#3a2430'],'wood',18); [lathe(x,y,z,[(q,0),(q,.05)],'#5a5a68','plain',18) for z,q in((.14,.292),(.54,.306))]; co and [ball((x+R.uniform(-.14,.14),y+R.uniform(-.14,.14),.68),.09,co,'plain',1) for _ in range(9)]; caixa(x-.28,x+.28,y-.28,y+.28)
def cesto(x,y,co,r=.26,bate=True): lathe(x,y,0,[(r*.8,0),(r,.24),(r*1.04,.27),(r*.86,.27),(r*.8,.2),(.01,.2)],['#c89a54','#a87838','#c89a54','#8a5a30','#8a5a30'],'plain',16); [ball((x+R.uniform(-.6,.6)*r,y+R.uniform(-.6,.6)*r,.28+R.uniform(0,.06)),r*.30,R.choice(co),'plain',1) for _ in range(11)]; bate and caixa(x-r*.8,x+r*.8,y-r*.8,y+r*.8)
def saco(x,y,c='#e0cfa8',s=1): lathe(x,y,0,[(.24*s,0),(.30*s,.16*s),(.26*s,.40*s),(.11*s,.50*s),(.16*s,.58*s),(.02,.56*s)],c,'cloth',14); caixa(x-.24*s,x+.24*s,y-.24*s,y+.24*s)
def planta(x,y,s=.3,c=('#2c6b3c','#9ccf4a'),p='#1f8f8f'): pot(x,y,0,s,p,'#f0e2c0',False); mb=MB(); leaves(mb,(x,y,s*2.7),s*1.25,int(230*s),c,.14,1.25); mb.build('leaf'); caixa(x-s*.8,x+s*.8,y-s*.8,y+s*.8)
def lenha(x,y,n=3,ang=0):
    mb=MB()
    for i in range(n):
        for j in range(n-i): u=(j+i*.5-(n-1)/2)*.22; dx,dy=rot(0,u,ang); ex,ey=rot(.34,0,ang); tubo(mb,(x+dx-ex,y+dy-ey,.11+i*.19),(x+dx+ex,y+dy+ey,.11+i*.19),.105,.105,vary(lin('#a8794a'),.2),9)
    mb.build('plain'); caixa(x-.36,x+.36,y-.36,y+.36)
def vela(x,y,z,e=10): lathe(x,y,z,[(.09,0),(.09,.02),(.035,.03),(.035,.15),(.01,.15)],'#f4ecd8','plain',10); ball((x,y,z+.20),.045,'#ffd060','glow',1); luz(x,y,z+.42,e)
def vassoura(w,p,c='#d8b050'): mb=MB(); q=P(w,p,.30,0); t=P(w,p+.10,.06,0); tubo(mb,(q[0],q[1],.34),(t[0],t[1],1.62),.025,.025,lin('#8a5a38'),6); tubo(mb,(q[0],q[1],.02),(q[0]*.9+t[0]*.1,q[1]*.9+t[1]*.1,.40),.15,.05,lin(c),9); mb.build('plain')

if QUAL=='heroi':
    sala(4.1,3.5,('S',-1.5),'#b87c4a','#f0dcb8','#3f8f8c')
    cama('e',2.25,'#2f9a94','#f0e2c0',False); cama('e',-1.05,'#c8583c','#f4d890',True)                         # a sua, desarrumada; a outra, feita há muito tempo
    bw('e',.62,.02,0,.62,.5,.62,'#9a6238',bev=.03,bate=True); x,y,_=P('e',.62,.28,0); vela(x,y,.63,16); janela('e',.62,1.42,.9,.85,'#1f8f8f'); arandela('e',-2.75)
    quadro('e',2.3,1.45,.62,.5,'#8cc8e0',[(0,0,.52,.14,'#5a9a4a'),(-.1,.12,.12,.2,'#b8583a'),(.12,.1,.1,.14,'#f0dcb0')])
    fogao('d',.35); janela('d',-1.75,1.25,1.1,.95,'#e8b050'); bw('d',-1.75,.02,0,1.5,.6,.72,'#a8683a',bev=.03,bate=True); x,y,_=P('d',-2.1,.32,0); pot(x,y,.72,.14,'#b8583a','#f0e0b0',False); [bw('d',-1.55+k*.07,.12,.72,.055,.22,.26,c,bev=.008) for k,c in enumerate(('#b8405a','#2c66a8','#d98a2b','#6b4a9a'))]
    prateleira('d',2.0,1.72,1.3,'bicho',4); bw('d',2.0,.02,0,1.35,.55,.80,'#8a5a38',bev=.03,bate=True); x,y,_=P('d',1.7,.3,0); pot(x,y,.80,.16,'#1f8f8f','#f0c060',False); x,y,_=P('d',2.3,.3,0); prato(x,y,.80,co='#e8903a')
    # o batente com as alturas riscadas: duas colunas
    bw('d',3.28,0,0,.46,.12,2.2,'#d8a86a',bev=.02); [quad('d',3.28+s*.11,z,.13,.035,.126,c) for s,c,Z_ in((-1,'#c8402c',(.72,.86,1.0,1.12,1.22,1.33)),(1,'#1f5f9a',(.95,1.10,1.24,1.36,1.47,1.56))) for z in Z_]
    redondo(1.35,-.55,1.5,('#c8583c','#f0dcb0','#2f8f8c','#f0dcb0','#d98a2b')); h=mesa(1.35,-.55,.70,toalha='#f4ecd8'); caneca(1.12,-.72,h); caneca(1.60,-.36,h,'#4680d6'); prato(1.38,-.5,h,co='#d8934a'); banco(.40,-1.0,'#2f8f8c'); banco(2.25,-.10,'#2f8f8c')
    bau(-1.9,-2.9,0); planta(3.55,2.75,.27); cesto(-3.6,-2.8,['#d8483c','#1f8f8f','#f0c050','#f4ecd8'],.30); [box(3.45,.45+k*.42,0,.34,.15,.16,c,bev=.05) for k,c in enumerate(('#7a4630','#7a4630'))]
elif QUAL=='tome':
    sala(4.1,3.5,('S',-.4),'#c08a52','#f4d0a0','#d98a2b',tom='#7a5236')
    cama('e',2.35,'#e8a03c','#fff0d0',False); janela('e',.55,1.25,1.05,.95,'#2c6a78')
    quadro('e',-1.35,1.12,1.7,1.15,'#e8d4a0',[(-.45,.30,.5,.36,'#9ac070'),(.35,.45,.55,.4,'#9ac070'),(.05,.12,.4,.2,'#b8a060'),(-.1,.62,.7,.035,'#d8402c'),(.24,.36,.035,.28,'#d8402c'),(-.42,.2,.035,.44,'#d8402c'),(-.05,.2,.7,.035,'#d8402c'),(.55,.8,.1,.1,'#d8402c')])   # o mapa da vila, com a rota de entrega em nó
    cesto(-3.6,-.5,['#ff7a3a','#ffd24a'],.32); cesto(-3.55,-1.35,['#d8384a','#ff8a5a'],.32); cesto(-3.6,-2.2,['#8cc850','#c8e070'],.32); crate(-3.5,-3.05,0,.7,.1); caixa(-3.9,-3.1,-3.45,-2.65); [ball((-3.5+R.uniform(-.2,.2),-3.05+R.uniform(-.2,.2),.76),.10,R.choice(['#ff7a3a','#ffb03a'])) for _ in range(8)]
    fogao('d',1.1,'#d98a2b','#fff0d8'); prateleira('d',-.65,1.70,1.4,'mel',5); bw('d',-.65,.02,0,1.4,.62,.82,'#a8683a',bev=.03,bate=True); [ball((*P('d',-1.0+k*.18,.32,0)[:2],.90),.09,c) for k,c in enumerate(('#ff7a3a','#d8384a','#ffd24a','#8cc850','#ff7a3a'))]; ervas('d',2.75,2.2,1.5); barril(2.45,3.0,co='#d8384a'); barril(3.2,3.0,co='#ffb03a'); saco(3.55,2.2)
    [ (lathe(*P('d',-2.0-k*.55,.16,0)[:2],1.75-k*.05,[(.30,0),(.28,.03),(.15,.05),(.14,.18),(.02,.2)],c,'plain',18)) for k,c in enumerate(('#e8c050','#d8a040','#f0d070'))]; bw('d',-2.55,0,1.68,1.8,.05,.06,'#7a4e34',bev=0)   # os chapéus
    tapete(.7,-.7,3.0,2.3,'#1f8f8f','#fff0d8'); h=mesaq(.7,-.7,1.7,1.0); [prato(.7+s*.5,-.7+t*.24,h,co=c) for s,t,c in((-1,-1,'#d8384a'),(1,1,'#ffb03a'),(-1,1,'#8cc850'))]; vela(.72,-.7,h,14); banco(-.5,-.7,'#d8483c'); banco(1.9,-.95,'#d8483c'); banco(.7,.25,'#d8483c')
    mb=MB(); [ (lambda x,y,t,c:mb.q([(x+rot(u,v,t)[0],y+rot(u,v,t)[1],.02) for u,v in((-.16,-.05),(.04,-.05),(.04,-.13),(.20,0),(.04,.13),(.04,.05),(-.16,.05))],lin(c)))(x,y,t,c) for x,y,t,c in((3.2,-.9,pi,'#f4ecd8'),(2.5,-1.9,pi+.5,'#f4ecd8'),(1.2,-2.3,pi,'#f4ecd8'),(-.2,-2.2,pi-.3,'#f4ecd8'),(-1.4,-1.5,pi/2+.4,'#f4ecd8'),(-1.75,-.2,pi/2,'#f4ecd8'),(-1.7,1.1,pi/2+.2,'#f4ecd8'))]; mb.build('plain')   # setas de papel no chão, da porta até a cama
elif QUAL=='ola':
    sala(4.0,3.6,('F',1.0),'#a87850','#eef0f4','#5a7ab8',madeira='#6a5a78',tom='#7a6a88')
    cama('e',2.35,'#6a4a9a','#e8dff4',True); janela('e',.55,1.25,1.1,.95,'#6b4a9a'); arandela('e',-3.1)
    bw('e',-1.4,.02,0,2.3,.60,.86,'#8a6a58',bev=.03,bate=True); prateleira('e',-1.4,1.55,2.2,'porc',7); prateleira('e',-1.4,2.05,2.2,'porc',6)
    x,y,_=P('e',-1.0,.32,0); lathe(x,y,.86,[(.10,0),(.20,.07),(.23,.17),(.20,.17),(.08,.05)],'#f2f4fa','glaze',18); [box(x+.14*cos(t),y+.14*sin(t),.90,.16,.018,.13,'#f0c040',a=t,bev=0) for t in(-.9,-.2,.7)]   # a tigela colada com ouro
    x,y,_=P('e',-1.9,.34,0); lathe(x,y,.86,[(.12,0),(.15,.12),(.09,.26),(.05,.44),(.05,.55)],'#f6f7fc','glaze',16); ball((x,y,1.47),.105,'#f6f7fc','glaze')   # a boneca de porcelana sem rosto
    # os bilhetes: um em cada coisa
    for k in range(17): w=R.choice('ed'); p=R.uniform(-3.4,3.2); z=R.uniform(1.12,2.3); quad(w,p,z-.02,.27,.21,.134+k*.001,'#8a86a8'); quad(w,p,z,.25,.19,.136+k*.001,R.choice(['#fff4c8','#ffe8e0','#e4f0ff','#f4ffe0'])); quad(w,p,z+.115,.17,.028,.138+k*.001,'#4a4a68'); quad(w,p,z+.05,.13,.028,.138+k*.001,'#4a4a68')
    fogao('d',-1.9,'#4a78d0','#f2f4fa'); [vassoura('d',-.65+k*.24,R.choice(['#d8b050','#c89a40','#e8c868'])) for k in range(5)]; janela('d',1.35,1.25,1.0,.95,'#6b4a9a'); estante('d',2.95,1.3,1.95,('livro','porc','porc'))
    # a roda de oleiro, parada, com um pano por cima
    lathe(1.9,1.35,0,[(.46,0),(.46,.08),(.10,.12),(.10,.55),(.36,.58),(.36,.66),(.01,.66)],'#8a6a58','plain',20); lathe(1.9,1.35,.64,[(.40,-.22),(.38,0),(.20,.04),(.16,.26),(.05,.34),(.01,.35)],'#e4e0ec','cloth',18); caixa(1.5,2.3,.95,1.75)
    redondo(-.35,-.75,1.5,('#5a7ab8','#eef0f4','#6b4a9a','#eef0f4')); h=mesa(-.35,-.75,.68,'#8a6a58',toalha='#eef0f4'); caneca(-.6,-.85,h,'#6b4a9a'); pot(-.2,-.6,h,.12,'#f2f4fa','#4a78d0',False); mb=MB(); [mb.q([(-.2+.02*cos(t),-.6+.02*sin(t),h+.2),(-.2+.13*cos(t)+.03*sin(t),-.6+.13*sin(t)-.03*cos(t),h+.45),(-.2+.2*cos(t),-.6+.2*sin(t),h+.62),(-.2+.13*cos(t)-.03*sin(t),-.6+.13*sin(t)+.03*cos(t),h+.45)],lin('#fbfcff')) for t in(-2.2,-1.2,-.2,.9)]; mb.build('cloth'); banco(-1.35,-1.05,'#6b4a9a')   # as penas brancas no vaso
    lathe(-2.9,-2.85,0,[(.50,0),(.56,.12),(.46,.22),(.30,.16),(.01,.14)],['#4a78d0','#4a78d0','#6a94e0','#6a94e0'],'cloth',22); planta(3.5,-1.4,.26,('#4a6a8a','#a8c8d8'),'#4a78d0'); planta(3.55,-2.4,.22,('#6a3a6a','#c890d0'),'#f2f4fa')
elif QUAL=='pier':
    sala(3.5,3.1,('F',.6),'#9a7a5a','#d8e4dc','#4a7a98',madeira='#5a5a68',tom='#6a5a4a')
    janela('e',1.1,1.25,1.05,.95,'#f4f0e0','#c8f0ff'); quadro('d',-1.7,1.35,1.3,.95,'#7ac0d8',[(-.3,.3,.4,.25,'#c8b878'),(.3,.5,.3,.2,'#8aa858'),(.1,.12,.2,.1,'#c8b878'),(0,.42,.5,.02,'#f4f0e0')])
    # a rede de pesca na parede, com boias
    mb=MB(); n=9
    for i in range(n+1):
        for q0,q1 in(((i/n,0),(max(0,i/n-.35),1)),((i/n,0),(min(1,i/n+.35),1))): f=lambda s,t:P('e',-2.6+2.4*s,.10+.05*sin(s*9),2.3-(1.15-.3*sin(pi*s))*t); tubo(mb,f(*q0),f(*q1),.014,.014,lin('#c8b890'),4)
    mb.build('plain'); [ball(P('e',-2.6+.6*k,.16,2.28-.05*(k%2)),.11,c,'glaze') for k,c in enumerate(('#d8483c','#f4f0e0','#d8483c','#f4f0e0','#d8483c'))]
    # a cama-rede: dois mourões e o pano
    for q in(-2.55,.15): x,y,_=P('e',q,.5,0); lathe(x,y,0,[(.16,0),(.09,.12),(.08,1.45),(.11,1.5),(.02,1.55)],'#7a5a3a','plain',10)
    mb=MB(); n=14; f=lambda s,t:(P('e',-2.55+2.7*s,.5+(t-.5)*1.0*sin(pi*s)**.6,0)[0],P('e',-2.55+2.7*s,0,0)[1],1.30-.72*sin(pi*s)**.8+(.30*(2*t-1)**2)*sin(pi*s))
    for i in range(n):
        for j in range(6): mb.q([f(i/n,j/6),f((i+1)/n,j/6),f((i+1)/n,(j+1)/6),f(i/n,(j+1)/6)],lin(['#d8483c','#f4f0e0','#2c7a98'][j%3]))
    mb.build('cloth'); caixa(-a,-a+1.05,-2.75,.35)
    fogao('d',.25,'#2c7a98','#f4f0e0'); mb=MB(); [tubo(mb,P('d',1.55+k*.22,.32,.02),P('d',1.75+k*.22,.08,2.35),.03,.03,lin('#c89a5c'),7) for k in range(2)]; mb.build('plain'); [bw('d',1.73+k*.22,.08,1.95,.17,.05,.55,'#d8b070',bev=.04) for k in range(2)]
    bw('d',-1.7,.02,0,1.3,.55,.78,'#8a6a4a',bev=.03,bate=True); x,y,_=P('d',-1.9,.3,0); mb=MB(); tubo(mb,(x-.2,y-.05,.92),(x+.28,y+.05,1.05),.06,.09,lin('#d8a84c'),12); mb.build('glaze'); lathe(x,y,.78,[(.12,0),(.03,.04),(.03,.14)],'#8a5a38','plain',10)
    # peixes secando num cordão
    mb=MB(); p0,p1=P('d',1.1,.25,2.35),P('d',2.95,.25,2.35); tubo(mb,p0,p1,.012,.012,lin('#e8dcc0'),4); mb.build('plain'); [ (ball((p0[0]+.25+k*.26,p0[1],2.14),.085,'#8ac0d0','glaze'),box(p0[0]+.25+k*.26,p0[1],1.92,.14,.03,.11,'#6aa0b8',bev=.02)) for k in range(6)]
    barril(2.95,2.55); barril(2.95,1.8,co='#8ac0d0'); tapete(.7,-.5,2.6,2.0,'#2c7a98','#f4f0e0'); h=mesaq(.7,-.5,1.35,.95,c='#9a7a58'); vela(.35,-.35,h,14); caneca(.9,-.7,h,'#d8483c'); prato(.95,-.3,h,co='#8ac0d0'); banco(-.35,-.55,'#d8483c'); banco(1.85,-.35,'#d8483c')
    lathe(3.0,-1.0,0,[(.34,0),(.38,.10),(.34,.2),(.18,.2),(.14,.1)],'#c8b080','cloth',18); caixa(2.68,3.3,-1.3,-.7); [lathe(-3.0+k*.28,-2.75,0,[(.12,0),(.13,.3),(.09,.32),(.02,.32)],c,'glaze',12) for k,c in enumerate(('#d8483c','#f4f0e0','#2c7a98'))]; caixa(-3.2,-2.3,-2.95,-2.55)
    # o barquinho de papel, na janela
    x,y,_=P('e',1.1,.16,0); mb=MB(); mb.q([(x-.05,y-.17,1.32),(x+.05,y,1.30),(x-.05,y+.17,1.32),(x-.05,y,1.22)],lin('#ffffff')); mb.q([(x,y-.07,1.31),(x,y+.07,1.31),(x,y,1.46)],lin('#eef4ff')); mb.build('cloth')
elif QUAL=='forno':
    a=b=4.3; REDONDA=4.15; PORTA=('S',-.6); ground(-60,60,-60,60,-2.6,'dark','#0c2730',.2); K=48; lathe(0,0,-.5,[(4.5,0),(4.5,.46),(.01,.46)],'#5a3a34','brick',K)
    mb=MB()   # o piso de tijolos em anéis
    for i in range(13):
        r0,r1=4.2*i/13,4.2*(i+1)/13; k=max(6,round(2*pi*r1/.52))
        for j in range(k): t0,t1=2*pi*(j+.5*(i%2)+.02)/k,2*pi*(j+.5*(i%2)+.98)/k; mb.q([(q*cos(t),q*sin(t),0) for q,t in((r0+.012,t0),(r1-.012,t0),(r1-.012,t1),(r0+.012,t1))],vary(lin('#b87454' if i%4 else '#c89a68'),.16))
    mb.build('plain'); mb=MB(); rows=11
    def anel(t0,t1,z0,z1,c,r0=4.2,r1=4.55): f=lambda r,t,z:(r*cos(t),r*sin(t),z); mb.q([f(r0,t1,z0),f(r0,t0,z0),f(r0-.0,t0,z1),f(r0,t1,z1)],c); mb.q([f(r0,t0,z1),f(r1,t0,z1),f(r1,t1,z1),f(r0,t1,z1)],lin('#4a3038')); mb.q([f(r1,t0,z0),f(r1,t1,z0),f(r1,t1,z1),f(r1,t0,z1)],vary(lin('#a8583c'),.1))
    for j in range(72):   # a parede: inteira atrás, baixa na frente
        t0,t1=2*pi*j/72,2*pi*(j+1)/72; tm=(t0+t1)/2; fr=cos(tm)-sin(tm)
        if cos(tm)>.9 and abs(4.2*sin(tm)+.6)<.80: continue
        n=rows if fr<.10 else 1
        for i in range(n): z0=i*.27-(.4 if n==1 else 0); anel(t0,t1,z0,(i+1)*.27+(-.03 if n==1 else 0),vary(lin('#f0c050' if i==7 and n>1 and j%2 else '#1f8f8f' if i==7 and n>1 else '#b8603e'),.15))
    atras=[j for j in range(72) if cos(2*pi*(j+.5)/72)-sin(2*pi*(j+.5)/72)<.10]   # as duas pontas da parede alta, fechadas
    for t in(2*pi*atras[0]/72,2*pi*(atras[-1]+1)/72):
        for i in range(rows): f=lambda r,z:(r*cos(t),r*sin(t),z); q=[f(4.2,i*.27),f(4.55,i*.27),f(4.55,(i+1)*.27),f(4.2,(i+1)*.27)]; c=vary(lin('#9a5038'),.12); mb.q(q,c); mb.q([(x*.9999,y*.9999,z) for x,y,z in q[::-1]],c)
    mb.build('plain')
    for s in(-.82,.82): box(4.35,-.6+s,-.5,.4,.4,1.05,'#dccaa6',bev=.05); ball((4.35,-.6+s,.68),.16,'#1f8f8f','glaze')
    box(4.75,-.6,-.5,1.3,1.5,.47,'#c8b494',bev=.05); tapete(3.45,-.6,.75,1.15,'#b8583a','#f0dcb0')
    # a fornalha no fundo: um forno dentro do forno
    gx,gy=-1.75,1.75; lathe(gx,gy,0,[(1.62,0),(1.62,.3),(1.45,.36),(1.4,1.2),(1.12,1.95),(.6,2.5),(.42,2.6),(.42,3.3),(.5,3.3)],['#8a7a80','#8a7a80','#a8583c','#a8583c','#a8583c','#a8583c','#8a4a34','#8a4a34'],'brick',36); caixa(gx-1.5,gx+1.25,gy-1.25,gy+1.5)
    A0=-pi/4; g=lambda u,z,d:onwall(gx,gy,1.46,A0,u,z,d,2); arco=lambda w,h,d,c,m:(lambda mb_:(mb_.q([g(u,z+.32,d) for u,z in[(-w/2,0),(w/2,0)]+[(w/2*cos(t*pi/10),h-w/2+w/2*sin(t*pi/10)) for t in range(11)]],lin(c)),mb_.build(m)))(MB())
    arco(1.35,1.32,.08,'#dccaa6','plain'); arco(1.05,1.12,.10,'#ff7a24','glow'); arco(.72,.86,.12,'#ffb040','glow'); arco(.40,.56,.14,'#fff0a0','glow'); x,y=gx+1.95*cos(A0)*1.15,gy+1.95*sin(A0)*1.15; luz(x,y,.95,150,(1,.48,.16),.4); [ball((gx+1.75*cos(A0+t),gy+1.75*sin(A0+t),.06),R.uniform(.05,.10),R.choice(['#ff8a30','#5a4a50','#3c343c']),'glow' if t in(0,.2) else 'plain',1) for t in(-.35,-.2,-.05,0,.12,.2,.3,.42)]
    # as prateleiras de jarros secando, em volta
    for t,cs in((-2.75,GC),(-3.10,GC),(1.62,GC),(1.27,['#f2f4fa','#4a78d0'])):
        tx,ty=-sin(t),cos(t); cx_,cy_=3.75*cos(t),3.75*sin(t)
        for z in(.35,.95,1.55): box(cx_,cy_,z,.42,1.25,.06,'#8a5a38',a=t,bev=.015); [pot(cx_+tx*q,cy_+ty*q,z+.06,R.uniform(.12,.17),R.choice(cs),R.choice(cs+['#f0e0b0']),False) for q in(-.42,-.14,.14,.42)]
        for q in(-.6,.6): box(cx_+tx*q,cy_+ty*q,0,.4,.07,1.75,'#7a4e34',a=t,bev=.015)
        caixa(cx_-.42,cx_+.42,cy_-.55,cy_+.55)
    # o canto do Brás: a cama curta demais, o caderno, as pás
    box(-.4,-3.05,.12,1.9,.85,.2,'#8a5a38',bev=.04); box(-.4,-3.05,.32,1.84,.8,.16,'#e8dcc8','cloth',bev=.06); box(-.1,-3.05,.44,1.25,.84,.13,'#a83c34','cloth',bev=.05); box(-1.08,-3.05,.46,.36,.6,.14,'#f4ecd8','cloth',bev=.06); caixa(-1.4,.6,-3.5,-2.6)
    h=mesaq(1.55,-2.75,.8,.7,.70,'#8a5a38'); box(1.5,-2.75,h,.34,.26,.05,'#b8405a',a=.3,bev=.01); vela(1.78,-2.6,h,12); banco(2.3,-2.4,'#a83c34'); lenha(-3.05,-1.55,4,1.0); mb=MB()
    for k in range(3): t=.72+k*.13; x,y=3.98*cos(t),3.98*sin(t); tubo(mb,(x*.94,y*.94,.38),(x,y,1.65),.028,.028,lin('#8a5a38'),6); box(x*.93,y*.93,.02,.05,.28,.40,'#6a6a78',a=t,bev=.04)
    mb.build('plain'); barril(2.35,2.55,co='#4a3c44'); saco(1.75,3.0,'#b8683c')
    box(1.0,.2,0,1.5,.62,.05,'#c89a54','cloth',bev=.02)
elif QUAL=='jatoba':
    sala(4.0,3.5,('S',.2),'#a8743e','#c89a64','#7a5030',madeira='#5a3a28',tom='#6a4630')
    fogao('d',-2.35,'#3a8a5a','#f4e8c8'); prateleira('d',-.35,1.55,1.9,'pao',6); prateleira('d',-.35,2.05,1.9,'pao',5); bw('d',-.35,.02,0,1.95,.66,.84,'#8a5a38',bev=.03,bate=True); [ball((*P('d',-1.0+k*.33,.36,0)[:2],.93),.13,c) for k,c in enumerate(('#e8c890','#d8934a','#e8c890','#c87c34','#d8934a'))]; saco(1.1,3.05); saco(1.1,2.45,'#d8c49a',.9); janela('d',2.4,1.25,1.1,.95,'#2f8f5a')
    # a bancada de carpintaria
    bw('e',-1.75,.02,0,2.2,.78,.86,'#b8804a','wood',bev=.03,bate=True); bw('e',-1.75,0,1.35,1.9,.05,.75,'#6e4628',bev=.01); [bw('e',-2.4+k*.26,.05,1.45,.06,.05,R.uniform(.3,.5),R.choice(['#8a8a98','#c88a4c','#5a5a68']),bev=.01) for k in range(6)]; bicho(-3.55,-2.35,.87,.75,'#d09a5c'); bicho(-3.5,-1.6,.87,.55,'#b87c44'); [box(-3.5+R.uniform(-.2,.25),-1.0+R.uniform(-.2,.2),.87,.18,.03,.02,'#f0d8a0',a=R.uniform(0,3),bev=0) for _ in range(7)]
    mb=MB(); [mb.q([(x+.10*cos(t),y+.10*sin(t),.014),(x-.04*sin(t),y+.04*cos(t),.03),(x-.10*cos(t),y-.10*sin(t),.014),(x+.04*sin(t),y-.04*cos(t),.02)],vary(lin('#f0d8a0'),.1)) for x,y,t in((R.uniform(-3,-1.6),R.uniform(-2.9,-.6),R.uniform(0,6)) for _ in range(40))]; mb.build('plain')
    cama('e',2.3,'#2f8f5a','#f4e8c8',True); arandela('e',.55); ervas('e',.55,2.35,1.3,5)
    # o berço
    cx_,cy_=1.55,-2.55; mb=MB()
    for s in(-.44,.44):
        for i in range(8): t0,t1=-.55+i*1.1/8,-.55+(i+1)*1.1/8; tubo(mb,(cx_+s,cy_+.62*sin(t0),.62-.60*cos(t0)),(cx_+s,cy_+.62*sin(t1),.62-.60*cos(t1)),.035,.035,lin('#7a4e34'),6)
    mb.build('plain'); box(cx_,cy_,.16,1.0,.56,.12,'#c08a50',bev=.02); [box(cx_,cy_+s*.27,.2,1.0,.05,.34,'#c89058',bev=.02) for s in(-1,1)]; box(cx_-.5,cy_,.2,.06,.58,.56,'#c89058',bev=.03); box(cx_+.5,cy_,.2,.06,.58,.40,'#c89058',bev=.03); box(cx_,cy_,.28,.9,.46,.10,'#f4ecd8','cloth',bev=.04); caixa(cx_-.55,cx_+.55,cy_-.42,cy_+.42)
    redondo(.75,.35,1.45,('#2f8f5a','#f4e8c8','#c8904c','#f4e8c8')); h=mesa(.75,.35,.72,'#b8804a',toalha='#f4e8c8'); [ball((.62+k*.13,.42-k*.08,h+.06),.10,'#d8934a') for k in range(3)]; caneca(1.05,.15,h,'#3a8a5a'); banco(-.25,.05,'#c8904c'); banco(1.55,1.05,'#c8904c'); banco(.65,-.62,'#c8904c'); lenha(3.45,2.75,3,.2); planta(3.5,1.75,.24)
elif QUAL=='pinho':
    sala(3.3,3.0,('F',.7),'#b8864e','#d8b078','#6b4a9a',madeira='#6e4628',tom='#8a5a34')
    # a cama numa meia casca de noz
    lathe(-1.95,1.65,0,[(.55,0),(.95,.20),(1.12,.52),(1.02,.52),(.86,.30),(.01,.28)],['#a8743e','#b8834c','#d8a868','#7a5030','#7a5030'],'plain',30); lathe(-1.95,1.65,.30,[(.92,0),(.90,.18),(.5,.26),(.01,.27)],'#6b4a9a','cloth',26); box(-2.35,2.02,.54,.62,.42,.18,'#f4ecd8','cloth',a=pi/4,bev=.08); caixa(-2.95,-.95,.65,2.65)
    janela('e',-.75,1.25,.95,.9,'#6b4a9a'); prateleira('d',-1.7,1.72,1.4,'mel',5); estante('d',.35,1.25,1.95,('mel','pot','pot')); fogao('d',1.95,'#6b4a9a','#f4e0b0'); arandela('d',-.6)
    for x,y,s in((-2.75,-1.75,1),(-2.2,-2.35,.8),(-2.8,-2.5,.7),(-2.15,-1.75,.55)): ball((x,y,.30*s),.33*s,'#b8834c'); ball((x,y,.60*s),.12*s,'#8cc84a')   # as nozes do estoque
    caixa(-3.1,-1.85,-2.8,-1.45); tapete(.6,-.4,2.5,1.9,'#6b4a9a','#f4e0b0'); h=mesaq(.6,-.4,1.3,.9,c='#b8834c'); box(.45,-.35,h,.42,.32,.03,'#f4ecd8',a=.2,bev=.01); box(.45,-.35,h+.03,.02,.3,.012,'#b8405a',a=.2,bev=0); [lathe(.95+k*.10,-.6+k*.05,h,[(.045,0),(.045,.02*(k+2)),(.01,.02*(k+2))],'#f0c040','glaze',10) for k in range(3)]; vela(.9,-.15,h,12); banco(-.5,-.4,'#8cc84a'); banco(1.7,-.6,'#8cc84a'); cesto(2.85,-1.2,['#b8834c','#c89a5c'],.28); saco(2.8,.35,'#c8a878')
elif QUAL=='cira':
    sala(4.1,3.5,('F',.8),'#9a6a4a','#c89a8a','#2c5a78',madeira='#5a3a34',tom='#6e4a3c')
    # a parede das lamparinas: uma para cada pessoa de Candeia, com o nome embaixo
    for k,z in enumerate((1.12,1.52,1.92)): prateleira('e',-1.0,z,3.4,'lume',9,'#7a5038')
    for z in(1.12,1.52,1.92): [quad('e',-1.0+(i-4)*3.2/9,z+.005,.17,.055,.345,'#e8d8a8') for i in range(9)]
    luz(-3.0,-1.0,1.6,34,(1,.56,.22),.6); bw('e',-1.0,.02,0,3.3,.5,.78,'#8a5a3c',bev=.03,bate=True); [lathe(*P('e',-2.2+k*.55,.28,0)[:2],.78,[(.09,0),(.12,.10),(.06,.2),(.07,.24)],c,'glaze',12) for k,c in enumerate(('#c8a050','#b8583a','#2c66a8','#c8a050','#6b4a9a'))]
    cama('e',2.35,'#d8683c','#f0d080',True); arandela('e',1.35)
    fogao('d',-1.1,'#2c66a8','#f0e2c0'); janela('d',.55,1.25,1.05,.95,'#d8683c','#5a78c8'); bw('d',.55,.02,0,1.5,.6,.72,'#8a5a3c',bev=.03,bate=True); [prato(*P('d',.10+k*.42,.32,0)[:2],.72,co='#e8b060') for k in range(3)]
    quadro('d',1.75,1.35,.62,.72,'#3a4a6a',[(-.08,.12,.12,.34,'#e87c4a'),(.09,.12,.13,.40,'#e8dcc0'),(0,.02,.5,.08,'#6a8ac0')]); vassoura('d',2.35)
    # os dois pares de sapatos de dançar, embaixo da janela
    for k,(x,c,q) in enumerate(((2.45,'#d8483c',.9),(3.15,'#3a3040',1.15))): [box(x+t*.13,2.95,0,.10*q,.30*q,.10*q,c,bev=.04) for t in(-1,1)]
    caixa(2.2,3.4,2.75,3.2); barril(3.6,1.55,'#7a5a3c'); barril(3.6,.75,'#7a5a3c')
    redondo(.8,-.5,1.55,('#d8683c','#f0dcb0','#2c66a8','#f0dcb0','#c8a050')); h=mesa(.8,-.5,.74,'#9a6a44',toalha='#f0dcb0'); prato(.62,-.45,h,co='#e8b060'); vela(1.05,-.7,h,22); caneca(.95,-.2,h,'#d8683c'); banco(-.25,-.8,'#d8683c'); banco(1.75,.1,'#2c66a8'); planta(-3.55,-3.0,.26,('#1f5a4a','#8ab85a'),'#c8a050')
elif QUAL=='anselmo':
    sala(3.6,3.1,('F',.2),'#8a6a50','#8aa8a8','#3a6a78',madeira='#4a3a38',tom='#5a4640')
    # duas camas, uma em cima da outra: a de baixo desarrumada, a de cima pequena e lisinha
    cama('e',1.95,'#3a7a8a','#e8dcc0',False); [box(*P('e',1.95+s*.66,q,0)[:2],0,.09,.09,1.75,'#6a4a3c',bev=.02) for s in(-1,1) for q in(.08,2.1)]; bw('e',1.95,.06,1.32,1.3,2.05,.12,'#7a5642',bev=.03); bw('e',1.95,.10,1.44,1.16,1.95,.13,'#e8dcc8','cloth',bev=.05); bw('e',1.95,.62,1.50,1.2,1.42,.12,'#e8c050','cloth',bev=.05); bw('e',1.95,.18,1.55,.7,.36,.12,'#f4ecd8','cloth',bev=.05)
    janela('e',-.35,1.25,.95,.9,'#3a7a8a','#5a78c8')
    # a rede na parede e as duas varas: a grande e a pequena
    mb=MB(); f=lambda s_,z:P('e',-1.95+s_,.07,z)
    for i in range(8): s_=-.75+i*.19; tubo(mb,f(s_,2.1),f(min(.75,s_+.55),1.05),.012,.012,lin('#c8d0b0'),4); tubo(mb,f(s_,1.05),f(min(.75,s_+.55),2.1),.012,.012,lin('#c8d0b0'),4)
    tubo(mb,f(-.85,2.12),f(.85,2.12),.03,.03,lin('#7a5642'),6); [ball(f(-.7+k*.35,1.02),.055,'#d8683c','plain',1) for k in range(5)]
    q=P('d',2.75,.25,0); tubo(mb,(q[0],q[1],0),(q[0]+.1,q[1]+.18,2.35),.025,.015,lin('#9a6a44'),6); q=P('d',2.45,.25,0); tubo(mb,(q[0],q[1],0),(q[0]+.06,q[1]+.18,1.25),.022,.014,lin('#d8a050'),6); mb.build('plain')
    fogao('d',-.85,'#3a6a78','#e8dcc0'); prateleira('d',.45,1.6,1.1,'pot',4); quadro('d',1.55,1.3,.8,.6,'#6a9ac8',[(0,.05,.7,.14,'#2c5a78'),(-.02,.16,.36,.08,'#c8683c'),(.02,.24,.04,.24,'#e8dcc0'),(.1,.26,.14,.16,'#f4ecd8')]); arandela('e',.62)
    h=mesaq(.55,.0,1.6,1.0,c='#8a6048'); caixa(-.25,1.35,-.5,.5)
    # o barquinho em cima da mesa, com o nome pintado
    mb=MB(); n=10; sec=[]
    for i in range(n+1): t=i/n*2-1; w=.17*(1-abs(t)**2.4)+.01; zt=.14+.10*abs(t)**3; X=.55+t*.46; sec.append([(X,-w,h+zt),(X*.94+.033,-w*.5,h+.02),(X*.94+.033,w*.5,h+.02),(X,w,h+zt)])
    for s_,t_ in zip(sec,sec[1:]): [mb.q([s_[k],t_[k],t_[k+1],s_[k+1]],vary(lin('#c8683c' if k!=1 else '#7a5236'),.08)) for k in range(3)]
    mb.build('plain'); lathe(.50,0,h+.05,[(.014,0),(.010,.62)],'#8a5a38','plain',6); mb=MB(); mb.q([(.50,0,h+.16),(.86,.05,h+.18),(.50,0,h+.62)],lin('#f4ecd8')); mb.build('cloth'); box(.0,-.36,h,.13,.05,.05,'#f0c050',bev=.01); banco(-.55,.05,'#3a7a8a'); banco(1.75,-.1,'#e8c050',.34)
    barril(3.15,-1.1); cesto(3.1,-2.0,['#8ab0c0','#a8c8d0'],.30); saco(-3.1,-2.55,'#c8b890'); bau(2.95,1.2,pi/2,'#6a5a50'); vela(.95,.28,h,18)

flushballs()
# ── a luz de dentro: o sol entra pela frente aberta, morno e mais fraco; o fogo e as velas fazem o resto ──
NOITE=QUAL in('cira','anselmo'); T_=V[V.index('\nflushballs()')+13:]; T_=T_.replace("sun.energy=4.6; sun.color=(1,.86,.66); sun.angle=.035",f"sun.energy={1.5 if NOITE else 2.2 if QUAL=='forno' else 3.5}; sun.color={(.74,.72,1) if NOITE else (1,.84,.64)}; sun.angle=.22").replace("(.42,.58,1,1)","(.62,.62,.86,1)").replace("inputs[1].default_value=.85",f"inputs[1].default_value={.68 if NOITE else .55 if QUAL=='forno' else .86}"); CY0=CY_
T_=T_.replace("1+max(p['g'] for p in L_)","0"); i=T_.index("json.dump(dict(obst=OBST"); T_=T_[:i]+"json.dump(dict(obst=[],a=a,b=b,redonda=REDONDA,porta=PORTA,caixas=CAIXAS,W=W,H=H,cy=CY),open(OUT+'.json','w'))\n"+T_[T_.index("\n",i)+1:]; exec(T_)
