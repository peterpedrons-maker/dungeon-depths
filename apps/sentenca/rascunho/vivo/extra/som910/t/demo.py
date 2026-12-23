from lib import *
import math
o=[[0,'vol',1,0,1],amb(0,9)]; R=[]
nota=lambda t,s:R.append((t,s))
# ── SALA 9 ── em (0,-12.6), de frente para o sul (oeste = direita)
px,pz=0,-12.6
pn=lambda x,z:round(max(-1,min(1,-(x-px)/max(1,math.hypot(x-px,z-pz)))),2)
lg=lambda x,z:round(1/(1+max(0,math.hypot(x-px,z-pz)-3)*.06),2)
T=[(-2,-6.95,3,5),(3,-6.95,5,3),(5.2,-7.6,0,4),(5.2,-10.2,0,3)] # x,z,memoria,comeco
nota(.6,'SALA 9: a sala vazia, quatro passos'); o.append([.6,'steps','stone',4,.55])
t=3.2; nota(t,'a corrente FORTE'); o.append(L(t,'c5forte',.5,.8))
t=6.0; nota(t,'a corrente FRACO'); o.append(L(t,'c5fraco',.5,.8))
t=8; nota(t,'do outro lado da pedra, alguma coisa macia passa no chao e vai embora'); o.append(L(t,'c5lustra',-.6,1))
t=14.4; nota(t,'os tambores perdem os numeros da estela e rolam ate o comeco (os quatro juntos)')
for j,(x,z,m,c) in enumerate(T):
    for k in range(1,((c-m)%6 or 6)+1): o.append(P(t+k/5.5,'dente%d'%j if (m+k)%6 else 'cai%d'%j,pn(x,z),.4*lg(x,z)))
t=17.4; nota(t,'um tambor so: um dente'); o.append(P(t,'dente0',0))
nota(t+1,'o mesmo tambor cai de CINCO em ZERO'); o.append(P(t+1,'cai0',0))
nota(t+2.2,'os quatro tambores, um por um: dente e queda de cada')
for j in range(4): o+=[P(t+2.2+j*1.3,'dente%d'%j,pn(*T[j][:2])),P(t+2.8+j*1.3,'cai%d'%j,pn(*T[j][:2]))]
t=26.4; nota(t,'a alavanca, e a volta certa inteira: 18 dentes e 5 quedas, cada vez mais depressa')
o.append(P(t,'alavancaRelogio',pn(-4.95,-10)))
D=json.load(open('relogio.json')); K={'parte':0,'passa':0,'chega':0}
for e in D['ev']:
    if e[1] in K: o.append([round(t+e[0],3),'entao',e[1],pn(e[2],e[3]),0])
    else: o.append(P(t+e[0],'%s%d'%(e[1],e[4]),pn(e[2],e[3]),lg(e[2],e[3])))
q=D['luz']
for a,b in zip(q,q[1:]): o.append([round(t+a[0],3),'luz',round(b[0]-a[0],3),pn(*a[1][0]),pn(*b[1][0])])
f=t+D['fim']; nota(f,'a luz chega ao fecho: a porta de sempre'); o.append(P(f+.05,'door',pn(8,-9),1,'door'))
t=f+4.6; nota(t,'o segredo: a laje do nicho desce'); o.append(P(t,'lajeNicho',.2))
t+=4; nota(t,'a alavanca sobe sozinha'); o.append(P(t,'alavancaSobe',pn(-4.95,-10)))
# ── SALA 10 ── em (6,-9), de frente para o leste (norte = esquerda)
s=t+4; nota(s,'SALA 10: o quarto mais seco; o tema do Escrivao baixinho'); o+=[amb(s,10),[s,'vol',1,.75,1]]
px,pz=5.6,-8.4; H=8.5
pn=lambda z:round((z-pz)/math.hypot(H-px,z-pz),2)
casa=lambda i:-9.6+(i-2.5)*.6
esc0=s
o.append([s+.5,'steps','stone',2,.4])
def pontos(t,n,z0,ds=.35,murm=True):
    for k in range(n):
        o.append(L(t+k*ds,'c5gizPonto',pn(z0+k*.07),.8))
        if murm and k%3==0: o.append(L(t+k*ds,'c5murmuraEscreve',pn(z0)))
    return t+n*ds
def desl(t,a,b):
    d=abs(b-a); o.append(L(t,'c5pano',pn(a),min(1,.5+d/3))); T_=d/.62+.5; n=int(T_/.03)
    for i in range(n):
        u=i/n; o.append(L(t+i*.03,'c5assento',pn(a+(b-a)*u),round(min(1,u*T_/.35,(1-u)*T_/.35),3)))
    return t+T_
t=s+3.2; nota(t,'ele acaba de escrever um simbolo'); 
for k in range(5): o.append(L(t+.32*k,'c5gizPonto',pn(casa(3)),.8))
t+=3.4; nota(t,'a manga apaga a frase dele (duas passadas), e ele desliza no banco para dar lugar'); o.append(L(t,'c5mangaLonga',pn(casa(2)))); t=desl(t+1.45,casa(3)+.4,-5.75)
t+=2.4; nota(t,'o tema cala: ele le o que o jogador escreveu, murmurando (quatro simbolos)'); o.append([s,'esc','mudo',t-s]); C0=t; t+=.6
for i in range(4): o.append(L(t+.45*i,'c5murmura',pn(-5.75)))
t+=4*.45+1.6; nota(t,'depois de um silencio, desliza ate a parede dele e responde a giz, murmurando junto mais baixo; para; e escreve o ultimo risco')
t=desl(t,-5.75,-7.05); t=pontos(t,3,-7.5); t=pontos(t,6,-7.2); t+=1.2; t=pontos(t,3,-6.7,.35,False); t=desl(t+.4,-6.4,-5.75)
o.append([C0,'esc','calado',t-C0]); nota(t,'o tema volta, baixinho'); o.append([t,'esc','mudo',5]); t+=5; C1=t
nota(t,'(corte) letras soltas na parede: ele encosta a mao no risco'); o.append(L(t+.5,'c5maoNoGiz',pn(casa(1)))); t+=3.4
nota(t,'(corte) uma frase de cinco simbolos, lida; a manga apaga simbolo por simbolo, para, e apaga o ultimo')
for i in range(5): o.append(L(t+.45*i,'c5murmura',pn(-7.6)))
t+=5*.45+1.2
for j in range(5):
    if j==4: t+=.6
    o.append(L(t,'c5manga',pn(casa(j)),.9)); t+=.95
t+=1.4; nota(t,'(corte) a oferta de ajuda, lida; e ele pousa o giz')
for i in range(4): o.append(L(t+.45*i,'c5murmura',pn(-7.6)))
t+=4*.45+1; o.append(L(t,'c5gizPousa',pn(-7.8))); t+=2.6
px=3.4; nota(t,'o jogador se afasta: a mao escreve a palavra sozinha, sem bater, correndo')
for i in range(6): o.append(L(t+.55*i,'c5gizCurva',pn(-7.6+i*.2),.85))
t+=3.3+1.2+2; nota(t,'silencio; ele encosta a mao na palavra'); o.append(L(t,'c5maoNoGiz',pn(-7.6),.7)); t=desl(t+1.7,-6.9,-5.75)
o.append([C1,'esc','calado',t-C1]); nota(t,'o tema volta e a faixa acaba'); o.append([t,'esc','mudo',5]); fim=t+5.5
print('total',round(fim,1)); [print('%d:%04.1f  %s'%(q[0]//60,q[0]%60,q[1])) for q in R]
bota('demo.json',{'demo':{'secs':round(fim,1),'ops':sorted(o,key=lambda q:q[0])}})
