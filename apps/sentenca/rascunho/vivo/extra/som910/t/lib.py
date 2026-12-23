import json
Q9={'air':.01,'trickle':0,'trickleNear':0,'dripBase':0,'windTone':.45,'verbLP':9000,'nearK':1.35,'sizeK':.85,'caverna':.03}
Q10={'air':0,'trickle':0,'trickleNear':0,'dripBase':0,'windTone':.35,'verbLP':2400,'sizeK':.5,'nearK':.85,'caverna':.01}
def amb(t,sala,**k):
    a={'wind':0,'size':{9:.7,10:.34}[sala],'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':{9:Q9,10:Q10}[sala],'fala':False,'quiet':sala==10}
    a.update(k); return [t,'ambient',a]
P=lambda t,key,pan=0,v=1,n='cap5':[round(t,3),'play',n,v,key,pan]
L=lambda t,key,pan=0,v=1:P(t,key,pan,v,'lugar4')
def bota(f,d): json.dump(d,open(f,'w'))
