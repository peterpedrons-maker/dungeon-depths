from lib import *
import math
o=[[0,'vol',1,0,1],amb(0,11)]; R=[]
nota=lambda t,s:R.append((t,s))
dist=lambda *a:math.hypot(*a)
# ── s10: o fogo de chao ── (o jogador chega perto e se afasta)
o[1]=amb(0,10,quarto={'air':0,'trickle':0,'trickleNear':0,'dripBase':0,'windTone':.35,'verbLP':2400,'sizeK':.5,'nearK':.85,'caverna':.01},quiet=True)
nota(0,'SALA 10: o fogo de chao, longe; o jogador chega perto dele e se afasta')
for i in range(60):
    t=i*.15; d=2+6*abs(t-4.2)/4.2; o.append([round(t,2),'fire',round(.55*min(1,84/(40*(1+.12*d*d))),3),-.3])
o.append([9,'fire',0,0])
# ── s11 ── em (1,-10), de frente para o norte (leste = direita)
s=9.6; px,pz=1,-10; o.append(amb(s,11)); nota(s,'SALA 11: a casa cheia: uma pagina, a lancadeira de um tear, pedrinhas, um pano, uma cuia')
pn=lambda x,z:round((x-px)/max(1.2,dist(x-px,z-pz)),2); pe=lambda x,z:1/(1+(dist(x-px,z-pz)/5.5)**1.5)
gv=lambda x,z:round(1.3*max(0,1-dist(x-px,z-pz)/17)**1.2,2)
for t,k,x,z in [(1,'c5tear',-1,-5.3),(3,'c5pedrinhas',-.6,-18.4),(4.4,'c5pagina',6.4,-12.4),(6,'c5cuia',4.3,-17.1),(7.4,'c5tear',-1,-5.3),(8.6,'c5pano11',7.3,-6.9),(10,'c5pedrinhas',-.6,-18.4)]: o.append(L(s+t,k,pn(x,z),gv(x,z)))
t=s+12.4; nota(t,'para comparar: quatro passos do jogador; depois um eco, sozinho, passando perto'); o.append([t,'steps','wet',4,.5])
G=json.load(open('gente.json'))
def anda(t0,q,a,b,d,ini=0,fim=1e9):
    n=0; m=0
    while m<d*1.25:
        u=m/(d*1.25); x=a[0]+(b[0]-a[0])*u; z=a[1]+(b[1]-a[1])*u; tt=t0+m/1.25
        if ini<=tt-t0<=fim: o.append(P(tt,'anda%d%d'%(q,n%2),pn(x,z),pe(x,z)))
        n+=1; m+=.42
anda(t+2.6,0,(-3,-9),(5,-11.5),6.4)
t+=10; V0=t; nota(t,'a alavanca; a volta certa (com cortes): a 1a pedra se le, um eco parte'); o.append(P(t,'alavanca',pn(-.95,-8.75)))
le=lambda t,p:o.append(P(t,'le11',pn(p[0],p[1]),.35+.65*pe(p[0],p[1])))
le(t+.8,G['le'][0][1]); e=G['V'][0]; anda(t+.8,e[1],e[2],e[3],e[4],0,3.4)
t+=5; nota(t,'dois andam juntos'); le(t,G['le'][3][1]); 
for e in G['V'][4:6]: anda(t,e[1],e[2],e[3],e[4]+.0)
t+=G['le'][4][0]-G['le'][3][0]; nota(t,'a pedra da porta se le, e tres vem de longe ate ela'); le(t,G['le'][4][1])
px,pz=-4,-15
for i,e in enumerate(G['V'][6:9]): anda(t+.07*i,e[1],e[2],e[3],e[4],4.5)
# (corte de 4,5 s: puxa tudo para tras)
base=t
for q in o:
    if q[0]>base+4.4: q[0]=round(q[0]-4.2,3)
t+=G['fim']-G['le'][4][0]-4.2+.9; nota(t,'os cinco poem as maos na porta, e ela abre'); o+=[P(t,'door',pn(-9,-18),1,'door'),P(t,'maos',pn(-9,-18))]
nota(t+2.6,'e se desfazem, um depois do outro')
for i in range(5): o.append(P(t+2.6+.5*i,'foi',pn(-6.2,-18)+.1*(i-2),.6))
# ── s12 ──
s=t+7; o.append(amb(s,12)); nota(s,'SALA 12: a sala; duas casas da lousa pequena, a portinhola, e o dado na calha pequena: duas bifurcacoes, o braseiro')
for i in range(3): o.append(P(s+.8+.5*i,'lousa',.2))
o.append(P(s+2.0,'fresta',.1)); t=s+3.2; o.append(P(t,'largaP',.4)); pe_=json.load(open('desc.json')); q=pe_['pe']; T=q[-1][0]
i=0.0
while i<T:
    o.append(P(t+i,'calha',.4-.9*i/T,.62)); i+=.03
for a,id,_ in q:
    if id in('E1','E2'): o.append(P(t+a,'no',.4-.9*a/T))
o+=[P(t+T,'paraP',-.5),P(t+T,'ignite',-.5,1,'ignite')]
t+=T+3; nota(t,'a lousa de onze: onze casas; na ultima, longe, a portinhola do pulpito sobe')
for i in range(11): o.append(P(t+.34*i,'lousa',-.4+.08*i))
o.append(P(t+3.5,'fresta',.3,.4))
t+=6; o.append(gal(t,.8)); nota(t,'a galeria: o vento do abismo na janela e a queda, longe')
t+=5; D0=t
def desce(t,certa=True):
    o.append(P(t,'larga',-.1)); C=pe_['certa']; ox,oy,oz=(-.3,18.2,1.3)
    jan=lambda u:min(1,max(0,(u-1.2)/3))
    for q in C['o']:
        u=q[0]
        if u>(C['fim'] if certa else 4.2): break
        k=jan(u); lx,ly,lz=ox+(3.2-ox)*k,oy+(12.6-oy)*k,oz+(.95-oz)*k # do pulpito para a janela
        d=dist(q[1]-lx,q[2]-ly,q[3]-lz); a=max(0,1-u/1.6); p=(q[1]-lx)/max(1.5,d)
        n=lambda m:1/(1+(d/m)**1.6)
        o.append(P(t+u,'calha',p,(.22+.78*a)*n(3.5))); o.append(P(t+u,'calhaL',p,(1-a)*(.3+.7*n(13))))
    if not certa: o.append(P(t+5.7,'dadoAgua',-.7,.9)); return
    n=0; fogos=[]
    for a,id,p3,bif in C['ev']:
        if id in 'ABCD': n+=1; fogos.append(a); o.append(P(t+a,'pega%d'%n,-.8+.1*n))
        elif id=='FIM': o.append(P(t+a,'paraL',-.6))
        elif bif and a>4.2: o.append(P(t+a,'noL',-.75))
    u=fogos[0]
    while u<21.5: o.append(P(t+u,'ressoa',0,.25*sum(1 for f in fogos if f<=u))); u+=.05
    return fogos
nota(t,'O ERRO: o dado e solto, rola, some; 1,5 s de nada; a agua, la embaixo (sempre assim, seja qual for o erro)'); desce(t,False)
t+=9.5; nota(t,'(corte do silencio) a recusa de sempre'); o.append(P(t,'error',0,1,'error'))
t+=4.5; nota(t,'A DESCIDA CERTA, inteira: perto, por tras da rocha, e cada vez mais longe'); f=desce(t)
for i,a in enumerate(f): nota(t+a,['o 1o braseiro','o 2o','o 3o','o 4o: o coro e o sino'][i])
nota(t+20.17,'o dado para no fundo'); t+=21.5; nota(t,'a boca do tobogã se abre'); o+=[P(t,'door',.5,1,'door'),P(t,'boca',.5)]
t+=6; nota(t,'o segredo: o vao pequeno da folha'); o.append(P(t,'vaozinho',-.4)); fim=t+4
print('total',round(fim,1)); [print('%d:%04.1f  %s'%(q[0]//60,q[0]%60,q[1])) for q in R]
json.dump(R,open('notas.json','w')); bota('demo.json',{'demo':{'secs':round(fim,1),'ops':sorted(o,key=lambda q:q[0])}})
