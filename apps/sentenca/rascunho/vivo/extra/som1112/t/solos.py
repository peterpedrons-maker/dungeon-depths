from lib import *
A={}
solo('tomba',a11(7),C(.3,'lajeTomba'));solo('parte',a11(7),C(.3,'lajeParte'));solo('boca',a11(22),C(.3,'bocaCai'),secs=6)
solo('corrente',a11(22),[.3,'play','door',1,'corrente',-.6],secs=6);solo('porta',a11(0),[.3,'play','door',1],secs=4)
solo('carta',a11(0),L(.3,'c6carta'));A.update(S);json.dump(S,open('s1.json','w'));S.clear()
solo('acende',a12,*folhas(.3));solo('luz',a12,C(.3,'folhaLuz'));solo('apaga',a12,C(.3,'folhaApaga'),secs=2)
for e in('some','volta','someFina','voltaFina'):solo(e,a12,[.3,'nao',e,0,1,1],secs=2)
json.dump(S,open('s2.json','w'));S.clear()
solo('ar0',a11(0),secs=12,dry=False);solo('ar11',a11(11),secs=12,dry=False);solo('ar22',a11(22),secs=12,dry=False);solo('arboca',a11(22,1,True),secs=12,dry=False);solo('ar12',a12,secs=12,dry=False)
json.dump(S,open('s3.json','w'))
