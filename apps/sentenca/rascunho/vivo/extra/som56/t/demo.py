from s56 import *
r=lambda d,v:v*max(0,1-d/26)**1.2
P=lambda t,n,g=.6:[t,'steps','stone',n,g]
o=[V,[0,'ambient',ar5(1)],G,P(.6,4),L(4.2,'c6seco',1,-.4),P(6,3)]
v,t=viagem(9,1,abre=True); o+=v; print('chega',t)
o+=[[t+.2,'ambient',ar5(36)],P(t+1.4,5),L(t+5,'escrita',.5,-.4),L(t+7.6,'c6gente',.8,-.4)]
d=t+12; v,t=viagem(d,-1); o+=v; print('desce',d,t)
o+=[[t+.2,'ambient',ar5(1)],P(t+1.6,3)]
s=t+7; print('s6',s); o.append([s,'ambient',ar6(.03)])
# o corredor: ele anda, e alguem anda la dentro
for i in range(10): o.append(L(s+1+.58*i,'c6andaA',r(15-i*.75,2.2),.15))
for i in range(8): o.append(L(s+1.35+.68*i,'c6andaB',r(18.5-i*.85,2.2),-.15))
o+=[P(s+.6,3,.62),P(s+5,3,.62)]; e=s+6.8; print('porta',e); o+=[P(e+.1,2)]
v=e+3; print('V',v); o+=[N(v,'crava'),N(v+.03,'some'),[v+1,'ambient',ar6(.08)],P(v+1.6,4),[v+4.6,'play','recall',.3],N(v+5.1,'volta')]
a=v+7.5; print('L1',a); o+=[N(a,'crava',.2),N(a+.03,'some',.2),[a+.8,'ambient',ar6(.1)]]
o+=passos(a+.9,14,False,4,.3,.1)+passos(a+1.05,14,False,6,-.4,-.2,p0=1)
o+=[[a+6,'play','recall',.3],N(a+6.5,'volta',.2)]; print('esperam',a+6)
b=a+9.5; o+=[N(b,'crava',-.2),N(b+.03,'some',-.2)]+passos(b+.9,10,False,6,-.4,-.2)+passos(b+1.02,10,True,9,-.1,-.2,laj=.6,p0=1)+[C(b+4.1,'acham',1,-.25)]; print('acham',b+4.1)
c=b+10; o+=[L(c,'c6canto',1,-.4)]; print('canto',c); fim=c+4
json.dump({'faixa':{'secs':fim,'ops':sorted(o,key=lambda q:q[0])}},open('demo.json','w')); print('fim',fim)
