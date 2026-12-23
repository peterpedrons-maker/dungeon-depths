import json
from rot import *
D={}
o=O; a0=amb(0,o[0],o[1])
D['1']={'secs':11,'ops':[v0,a0,[.3,'steps','wet',3,.52],[2.6,'play','cap5',1,'corrente',0],[2.7,'entao','parte',0,0],[2.7,'luz',2.4,-.3,pan(*par['C1'],o)],[3.5,'entao','passa',-.5,0],[4.3,'entao','passa',-.4,0],
  *cai(5.1,['C1'],.5),[8.2,'entao','apaga',0,0],[8.25,'play','cap5',1,'correnteVolta',0]]}
D['2']={'secs':5,'ops':[v0,a0,*cai(1,['C5'],0)]}
c5=cai(1,['C5'],0); h=1.45
D['3']={'secs':6.5,'ops':[v0,a0,*c5,[h+.01,'play','cap5',1,'pende',pan(*X,o)],[round(h+.367,3),'play','cap5',1,'encosta',pan(*C,o)],[round(h+.4,3),'play','error'],[round(h+.42,3),'play','dark']]}
D['4']={'secs':9.5,'ops':[v0,a0,*cai(1,['C5','P2','P1'],1),*cai(4.6,['C2','P3'],.5)]}
D['5']={'secs':6,'ops':[v0,a0,[1,'play','cap5',1,'corrente',0],[3.4,'play','cap5',1,'correnteVolta',0]]}
json.dump(D,open('demo.json','w')); t=0
for k,d in D.items(): print(k,t); t+=d['secs']
print(t)
