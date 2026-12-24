from lib import *
T=json.load(open('traj.json')); o=[[0,'vol',1,0,1]]; R=[]
nota=lambda t,s:R.append((round(t,2),s)); k01=lambda u:max(0,min(1,u))
def escorre(t,ate=1e9):
    curva=0; onda=-9; ult=0; ua=-9
    o.append(P(t,'senta13'))
    for u,s,v,c,p,g,sg in T['solta']:
        if u>ate: o.append(P(t+u,'sobe13',.2)); return u
        a=curva; curva+=(c-curva)*min(1,.03*6); k=v/4; q=k01(1-abs(s-35)/9); pan=sg*curva*.67
        o.extend([P(t+u,"corpo13",pan,k*(1+.3*curva)),P(t+u,'rego13',pan,k*(.75+.5*curva+.6*q)),P(t+u,'ar13',pan,k*k*(.6+.4*k01(p[1]/11)))])
        if a<.55<=curva and u-onda>1.6: onda=u; o.append(P(t+u,'curva13',pan,min(1.2,k*1.1)))
        if u-ua>.15:
            ua=u; e=(p[0],p[1]+1.1,p[2]); m=amb(t+u,13,e); f=m[2]['fontes']['queda']
            # o lado da queda, com os olhos na descida
            dx,dz=0-p[0],-22.6-p[2]; d=max(1,math.hypot(dx,dz)); f['pan']=round((dx*math.cos(g)-dz*math.sin(g))/d,2); o.append(m)
    o.append(P(t+u+.03,'lago13')); return u
# ══ SALA 13 ══
o.append(amb(0,13)); nota(0,'SALA 13: a boca: o vao em volta e a queda, ao longe')
t=3; nota(t,'o Contador se faz na parede, em batidas surdas de giz'); o.append(P(t,'conta13',.3))
nota(t+2.1,'um risco corta os tres pontos da cabeca, e o anel se fecha'); o.append(P(t+2.1,'corta13',.3))
nota(t+3.6,'o Escrivao se senta e vai; o Contador vira um risco e vai atras'); o.append(P(t+3.6,'eleSenta13',.1,.95))
J=t+7.2; g0=t+4.4; s=6.8; v=0; u=0; foi=False
geo=json.load(open('geo.json')); onde=lambda s:geo[int(max(0,min(65,s)))][1:4]
js=lambda tt:3.0 if tt<J else next((q[1] for q in T['solta'] if q[0]>=tt-J),64)
while s<34.5:
    v+=(4.3-v)*min(1,.03*1.3); s+=v*.03; al=k01((34.5-s)/2.5); d=math.dist(onde(s),onde(js(g0+u))); lo=1/(1+(d/9)**1.6)
    o.append(P(g0+u,'ele13',.1,.7*v/4.3*al*min(1,.25+lo)))
    if not foi and s>7.1: foi=True; o.append(P(g0+u,'risco13',.3))
    u+=.03
nota(J,'o jogador se senta na calha e desce: a velocidade, as curvas'); fim=escorre(J)
for q in T['solta']:
    if q[1]>=28: nota(J+q[0],'por tras da queda d agua'); break
for q in T['solta']:
    if q[1]>=43: nota(J+q[0],'a queda fica para tras'); break
nota(J+fim,'a agua do lago; e ele de pe, junto dela'); t=J+fim+6.5
nota(t,'outra vez na calha, e desta vez ele se agarra a beirada e sobe'); escorre(t,2.6); t+=6; o.append(amb(t-2.5,13,(-11,7.4,-17)))
nota(t,'a tranca: quatro casas'); [o.append(P(t+.5*i,'lousa',-.1+.1*i)) for i in range(5)]
t+=3.2; nota(t,'o punho; a Casa recusa'); o+=[P(t,'punho13',.2),P(t+.05,'error',0,1,'error')]
t+=2.6; nota(t,'o punho; o nicho se abre'); o+=[P(t,'punho13',.2),P(t+.05,'secret',0,1,'secret'),P(t+.05,'nicho13',.3)]
# ══ SALA 14 ══
t+=5; o.append(amb(t,14,fontes={'queda':{'v':.2,'pan':0,'lp':420}})); nota(t,'SALA 14: terra firme: seco e baixo, com um resto do abismo atras da porta; dois passos'); o.append([round(t+2,3),'steps','stone',4,.5]); o.append(amb(t+4,14))
t+=5.5; nota(t,'o achado: a palavra FOGO acende'); o.append(P(t,'palavra14')); nota(t+1.3,'e so entao o fogo pega'); o.append(P(t+1.3,'fogo14'))
t+=4.5; px,pz=-.9,-2.2; pn=lambda x,z:round((x-px)/max(1.5,math.hypot(x-px,z-pz)),2); vo=lambda x,z:1/(1+(math.hypot(x-px,z-pz)/16)**1.5)
def frase(t,n):
    o.append(P(t,'ignite',0,1,'ignite'))
    for i in range(12):
        if i%2==0 or i//2<n: o.append(P(t+1.8*(i+1)/13,'letra%d'%(i%2),.5-.2*((i//2)%3),.8))
nota(t,'a frase arde, mas a luz nao tem por onde ir: apaga-se'); frase(t,5); o.append(P(t+2.15,'pequena'))
t+=4.6; nota(t,'a frase arde inteira'); frase(t,5); t+=3.4
F={f['nome']:f['p'] for f in T['fog']}; nota(t,'a luz chega ao FOGO: a pira; as pedras sobem, tudo volta ao que era antes'); o+=[P(t,'desfaz14',.1,vo(0,-10)),P(t,'pira14',pn(2.3,-10.6),vo(2.3,-10.6))]
t0=t+1.8; arde={}; NOME={'n0':'ZERO','n1':'UM','n2':'DOIS','n3':'TRES','n4':'QUATRO','n5':'CINCO'}; ped={}; est={}
for e in T['ev']:
    a=t0+2.2*e['t']; q=F[e['qual']]
    if e['faz']=='acende': nota(a,NOME[e['qual']]+' pega fogo'); o.append(P(a,'acende14',pn(*q),vo(*q))); est[e['qual']]='arde'; arde[e['qual']]=[a,1e9]
    if e['faz']=='apaga': o.append(P(a,'apaga14',pn(*q),vo(*q))); est[e['qual']]='cinza'; arde[e['qual']][1]=a
    if e['faz']=='cai':
        y=e['em']; r=F[y]; k='naPedra14' if ped.get(y) else {'arde':'noFogo14','cinza':'naCinza14'}.get(est.get(y),'naLenha14'); ped[y]=1; b=a+.51
        nota(a,'a corda se parte, e a pedra cai: '+{'naPedra14':'em cima da outra pedra','noFogo14':'no fogo, e o apaga','naCinza14':'na cinza','naLenha14':'na lenha crua'}[k])
        o+=[P(a,'corda14',pn(*q),vo(*q)),P(b,k,pn(*r),vo(*r))]
        if k=='noFogo14': arde[y][1]=b
J2=t0+2.2*T['fim']; u=t
while u<J2+.2:
    m=0;pp=0
    for n,(a,b) in arde.items():
        if a<=u<b: 
            d=math.hypot(F[n][0]-px,F[n][1]-pz); w=4*min(1,15*k01((u-a)*4)/(40*(1+.12*d*d)))
            if w>m: m,pp=w,pn(*F[n])
    o.append([round(u,2),'fire',round(m,3),pp]); u+=.15
o.append([round(J2+.3,2),'fire',0,0]); nota(J2,'a porta se abre'); o.append(P(J2,'door',.7,1,'door'))
t=J2+6.5; nota(t,'o segredo: o vao da folha, no pe da parede'); o.append(P(t,'vaozinho',-.5)); fim=t+4.5
json.dump(R,open('notas.json','w')); bota('demo.json',{'demo':{'secs':round(fim,1),'ops':sorted(o,key=lambda q:q[0])}})
print('total',round(fim,1)); [print('%d:%02d  %s'%(q[0]//60,q[0]%60,q[1])) for q in R]
