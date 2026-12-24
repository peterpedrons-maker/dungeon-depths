from lib import *
D=json.load(open('rota.json')); o=[[0,'vol',1,0,1]]; R=[]
nota=lambda t,s:R.append((round(t,2),s)); pn=lambda x:round(x/9,2)
sala1=lambda t:o.append([round(t,3),'ambient',{'wind':0,'size':.75,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':1,'fala':False,'quiet':False}])
def corre(t,r):
    o.append([t,'entao','sai',0]); T=r['T']; u=0; ant=0
    while u<T:
        q=next((s for s in r['seg'] if s['u0']<=u/T<=s['u1']),r['seg'][-1]); x=q['x0']+(q['x1']-q['x0'])*((u/T-q['u0'])/max(1e-6,q['u1']-q['u0'])); k=q['k']
        if bool(k)!=bool(ant): o.append([round(t+u,3),'entao','labio',pn(x)])
        ant=k
        if k: o.append(P(t+u,'sobe17' if k>0 else 'desce17',pn(x)))
        else: o.append([round(t+u,3),'corre',.03,pn(x),pn(x)])
        u+=.03
    o.append([round(t+T,3),'entao','plataforma',pn(r['seg'][-1]['x1'])]); return t+T
sala1(0); nota(0,'O Fogo que Corre: o dado assenta numa plataforma'); o.append([.6,'entao','pousa',0])
t=1.8; nota(t,'empurrado, ele SOBE pela calha e para na plataforma'); t=corre(t,D['sobe'])
t+=1; nota(t,'e DESCE pela mesma calha'); t=corre(t,D['desce'])
t+=1; nota(t,'outra subida, mais curta'); t=corre(t,D['sobe2'])
t+=2; nota(t,'fogo na mao: um braseiro; o fogo desce pelas canaletas e a luz do rastro sobe pelas calhas'); F=t; T0=D['t0']
o.append([t,'play','ignite'])
for i,a in enumerate(T0):
    if a>0: o.append([round(F+a,3),'play','spread',1])
for a,b,x0,x1 in D['luz']:
    o.append([round(F+a,3),'entao','parte',pn(x0),1])
    if any(abs(b-q)<.01 for q in T0): o.append([round(F+b,3),'entao','chega',pn(x1),1])
# a luz: um laco so, a media dos lados (como no motor)
u=0
while u<6.4:
    LZ=[x0+(x1-x0)*(u-a)/(b-a) for a,b,x0,x1 in D['luz'] if a<=u<b]
    if LZ: o.append([round(F+u,3),'luz',.06,pn(sum(LZ)/len(LZ)),pn(sum(LZ)/len(LZ))])
    # a frente de fogo mais perto de quem esta na entrada
    v=0;pa=0
    for a,b,x0,x1,z0,z1 in D['frente']:
        if a<=u<b:
            k=(u-a)/(b-a); x=x0+(x1-x0)*k; z=z0+(z1-z0)*k; w=max(0,1-math.hypot(x,18.4-z)/9)**1.4
            if w>v: v,pa=w,x/max(1.5,math.hypot(x,18.4-z))
    o.append([round(F+u,3),'trilha',round(v,3),round(pa,2)]); u+=.06
o.append([round(F+6.5,3),'trilha',0,0])
G=F+6.0; nota(G,'os nove ardem juntos, e o nicho se abre'); o+=[P(G,'nove17'),P(G,'vaozinho',.3),[round(G+.02,3),'play','secret']]
t=G+5; o.append(amb(t,15)); nota(t,'Sala 15: a gota toca a agua, de perto; e de longe'); o+=[L(t+1,'c5gota15',.2,1),L(t+5,'c5gota15',-.3,.33)]
t+=9.5; o.append(amb(t,16)); nota(t,'Sala 16: a pedra do elevador sobe'); o.append(P(t,'elevSai16')); y=0; u=0; dt=.03; cr=fr=False
while y<24:
    ant=y; y=min(24,y+dt*max(.25,2*min(1,(y+.12)/1.2,(24-y+.05)/1.2))); a=round(min(1,(y-ant)/(dt*2)),2); o+=[P(t+u,'elev16',0,a),P(t+u,'elevPedra16',0,a)]
    d=abs(24.7-y-(y+1.6))
    if d<6: o.append(P(t+u,'contra16',.5,1/(1+(d/1.7)**2)))
    if not cr and y>=12.1: cr=True; nota(t+u,'o contrapeso cruza com ela'); o.append(P(t+u,'cruza16',.5))
    ey=y+1.6; dy=max(0,15-ey,ey-19.2); n=max(0,1-math.hypot(1.7,dy)/9); vq=1.0*n**1.4
    if round(u/.15,3)==int(round(u/.15)) or True:
        if int(u/.15)!=int((u-dt)/.15): o.append(amb(t+u,16,fontes={'queda':{'v':round(vq,3),'pan':-.6,'lp':2600}} if vq>.01 else {}))
    if not fr and ey>=15: fr=True; nota(t+u,'a queda d agua pela fresta')
    if ant<19<=y: nota(t+u,'a laje do corredor (ja entregue)'); o.append(P(t+u,'corredor16',-.4))
    u+=dt
    if 24-y<.004: break
nota(t+u,'o elevador para'); o.append(P(t+u,'elevPara16')); fim=t+u+3.5
bota('demo.json',{'demo':{'secs':round(fim,1),'ops':sorted(o,key=lambda q:q[0])}})
V=[0,'vol',1,0,1]; S={}
A=[0,'ambient',{'wind':0,'size':.75,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':1}]
for k in ('desce17','sobe17','contra16'): S['l_'+k]={'secs':3,'dry':True,'ops':[V,A]+[P(.2+.03*i,k) for i in range(95)]}
S['l_corre']={'secs':3,'dry':True,'ops':[V,A,[.2,'corre',2.7,0,0]]}; S['l_luz']={'secs':3,'dry':True,'ops':[V,A,[.2,'luz',2.7,0,0]]}
for k in ('labio','plataforma','para'): S[k]={'secs':3,'dry':True,'ops':[V,A,[.3,'entao',k,0]]}
for k in ('nove17','cruza16','vaozinho'): S[k]={'secs':4,'dry':True,'ops':[V,A,P(.3,k)]}
S['l_queda']={'secs':5,'dry':True,'ops':[V,amb(0,16,fontes={'queda':{'v':.73,'pan':-.6,'lp':2600}})]}
bota('s1.json',S); print('total',round(fim,1)); [print('%d:%02d  %s'%(q[0]//60,q[0]%60,q[1])) for q in R]
