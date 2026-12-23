import json
from rot import Q6
a=lambda calm=True,fala=False:['ambient',{'wind':0,'size':.95,'drip':0,'dripPan':0,'calm':calm,'paused':False,'chapter':5,'quiet':True,'quarto':Q6,'fala':fala}]
o=[[0,'vol',1,.75,1],[0,*a()],[0.8,'steps','stone',4,.55],[.1,'esc','mudo',13],[13.1,'esc','calado',60],
 [15,'play','cap5',1,'folhaCorre',0],[19.5,'play','cap5',1,'folhaPara',.1],[21.5,'play','cap5',.8,'papel',.1],[22.1,'play','bookOpen'],[25.4,'play','uiflip'],[28.5,'play','bookClose']]
T=31
o+=[[T,*a(False,True)],[T+8,*a()]]
for g,t in ((1.1,T+.2),(1.1,T+1.3),(1.1,T+3.0)):
    o+=[[t+.15*i,'play','voz',1,'lago'] for i in range(int((g-.15)/.15+.99))]
V=T+9.3
o+=[[V+.3+.707*i,'play','lugar4',.7*k,'escPasso',-.05] for i,k in enumerate((1,1,1,.8,.35))]
o+=[[50,'play','lugar4',1,'c5porta',.45],[57,'play','lugar4',1.0,'c5gota',.3]]
json.dump({'sala6':{'secs':60,'ops':o}},open('d6.json','w'))
