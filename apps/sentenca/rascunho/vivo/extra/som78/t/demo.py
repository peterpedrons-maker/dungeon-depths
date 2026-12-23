from lib import *
import math
o=[[0,'vol',1,0,1],amb(0,7)]; R=[]
nota=lambda t,s:R.append((t,s))
# ── SALA 7 ── o jogador em (2,-9), virado para o leste (norte = esquerda)
px,pz=2,-9
pn=lambda x,z:round((z-pz)/math.hypot(x-px,z-pz),2)
o.append([.6,'steps','stone',4,.55]); nota(.6,'sala 7: o quarto seco, quatro passos')
# o achado (no patamar, virado para o sul; a lamparina se afasta ate TRES)
t=3.2; nota(t,'o achado de IR: a palavra, a lamparina solta, vai embora ate TRES, para e se apaga la; a chama nova pega aqui')
lg=lambda d:1/(1+(max(0,d-1.5)/4)**1.3)
o+=[P(t,'letra0',.2),P(t+.7,'solta',.35,.6)]
D=(-4.5-.25+15)/2.4
for i in range(int(D/.03)):
    d=2+2.4*i*.03; o.append(P(round(t+.7+i*.03,3),'trilhoP',.45*2/d+.1,lg(d)))
f=t+.7+D; o+=[P(f,'chega',.15,lg(12.2)),P(f+1.2,'pequena',.15,lg(12.2)),P(f+2.0,'pega',.45)]
# a corrida: a pedra ZERO, a QUATRO, e o fim (a porta)
def le(t,z,n=6):
    for k in range(n): o.append(P(round(t+.32*k+.01,3),'letra0' if k%3==0 else 'letra1',pn(7.6,z)))
def pedra(t,z,sobe): le(t,z); o.append(P(t+1.94,'laje',pn(8,sobe))); return t+2.37
def vai(t,a,b):
    global o
    d=abs(b-a)/3.2; o+=corre(t,d,'trilho',pn(6.95,a),pn(6.95,b)); o.append(P(round(t+d,3),'chega',pn(6.95,b))); return t+d
t=f+3.3; nota(t,'a argola solta a lamparina; ela le a pedra ZERO (seis palavras), uma pedra sobe na corrente, ela roda ate a QUATRO, le, outra pedra sobe')
o+=[P(t,'argola',pn(8,-16)),P(t,'solta',pn(6.95,-6.4))]
t=pedra(t,-6.4,-10.8); t=vai(t,-6.4,-2); t=pedra(t,-2,-6.4)
nota(t,'(corte) o fim da corrida: a lamparina chega a porta e a porta de sempre abre')
t=vai(t+.2,-13,-16); o.append(P(t+.05,'door',0,1,'door')); 
t+=3.4; nota(t,'a corrida errada: tres palavras e a luz morre (sempre assim), e a recusa de sempre')
o+=[P(t,'argola',pn(8,-16)),P(t,'solta',pn(6.95,-6.4))]; le(t,-6.4,3); o+=[P(t+.96,'morre',pn(6.95,-6.4)),P(t+.96+1.15,'error',0,1,'error')]
# ── SALA 8 ── de frente para o sul do tabuleiro
t+=4.3; o.append(amb(t,8,5)); nota(t,'sala 8: o quarto polido e o abismo na janela; dois passos')
o.append([t+.4,'steps','stone',2,.55]); t+=2.0
nota(t,'a mao na grande: treme e nao sai'); o.append(P(t,'treme1',0)); t+=1.1
def corrida(t,seq):
    for k,d,a,b,fim in seq: 
        d=d*1.5/6.5; o.extend(corre(round(t,3),d,k,a,b)); t+=d
        if fim: o.append(P(round(t,3),fim,b))
    return t
nota(t,'a leve sai da mao, escorrega, bate na grande: a leve para, a grande segue e encosta'); o.append(P(t,'sai0',.6)); t=corrida(t,[('polida0',3,.6,-.3,'passa01'),('polida1',1,-.35,-.6,'para1')]); t+=1.1
nota(t,'duas encostadas: empurra-se a leve, ela fica, a grande anda seis lajes'); o.append(P(t,'passa01',-.4)); t=corrida(t+.02,[('polida1',6,-.4,-.1,'para1')]); t+=1.1
nota(t,'leve em leve'); o.append(P(t,'sai0',-.5)); t=corrida(t,[('polida0',3,-.5,.2,'passa00'),('polida0',2,.25,.7,'para0')]); t+=1.1
nota(t,'o baque na pedra da porta: ela corre de lado, e o vao fica livre'); o.append(P(t,'passa02',.1)); t=corrida(t+.02,[('polida2',1,.15,.3,'vao')]); t+=2.4
# ── A CENA ── o jogador em (2,-4), virado para o leste
px,pz=2,-4
o.append(amb(t,8,8)); o.append([t,'vol',1,.75,1]); nota(t,'a cena: o tema do Escrivao (a musica ligada so daqui em diante)')
o.append([t,'esc','perto',4.2]); V=t+4.2; nota(V,'ele se vira, o Contador se risca, o tema se desfaz')
o.append([V,'esc','calado',1.6+8.98/.847+4.5]); o.append(P(V,'anel',pn(7.5,-1.25),.6*.55,'ecoFala'))
A=V+1.6; pts=[(4.95,-1),(6.35,-3),(6.5,-7.5),(7.5,-8.6),(8.9,-8.6)]
def onde(m):
    for a,b in zip(pts,pts[1:]):
        L=math.dist(a,b)
        if m<=L: return a[0]+(b[0]-a[0])*m/L,a[1]+(b[1]-a[1])*m/L
        m-=L
    return pts[-1]
nota(A+.7,'catorze passos: o pe e o giz; no 12o a laje abre')
for n in range(1,15):
    s=A+n*.708; x,z=onde(n*.6); cz=-1.25-max(0,n-3)*.559; per=max(0,1-math.hypot(px-7.5,pz-cz)/14)
    o+=[P(round(s,3),'escPasso',pn(x,z),1.25,'lugar4'),P(round(s,3),'ponto',pn(7.5,cz),.4+.3*per,'ecoFala')]
    if n==12: o.append(P(round(s,3),'c5lajeAbre',pn(7.5,-8.6),.55,'lugar4'))
F=A+(8.98)/.847; o.append(P(F,'c5lajeFecha',pn(7.5,-8.6),.7,'lugar4')); nota(F,'a laje fecha atras dele: a pedra e o trinco')
Z=A+14*.708+4; o.append(P(Z,'po',pn(7.5,-7.4),2.2,'ecoFala')); nota(Z,'o Contador se desfaz em po; o silencio; a musica volta')
fim=F+4.5+5.5
print('total',round(fim,1)); [print('%5.1f  %s'%q) for q in R]
bota('demo.json',{'demo':{'secs':round(fim,1),'ops':sorted(o,key=lambda q:q[0])}})
