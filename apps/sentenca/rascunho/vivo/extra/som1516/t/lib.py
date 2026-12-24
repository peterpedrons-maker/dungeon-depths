import json,math
Q={15:{'trickle':0,'trickleNear':0,'dripBase':0,'air':0,'caverna':.008,'windTone':.3,'verbLP':5200,'sizeK':1.1,'nearK':1},16:{'trickle':0,'trickleNear':0,'dripBase':0,'air':0,'caverna':.006,'windTone':.3,'verbLP':4600,'sizeK':1.15,'nearK':1}}
def amb(t,sala,**k):
    a={'wind':0,'size':{15:.9,16:1}[sala],'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':Q[sala],'fala':False,'quiet':False}
    a.update(k); return [round(t,3),'ambient',a]
P=lambda t,key,pan=0,v=1,n='cap5':[round(t,3),'play',n,round(v,3),key,round(pan,2)]
L=lambda t,key,pan=0,v=1:P(t,key,pan,v,'lugar4')
def bota(f,d): json.dump(d,open(f,'w'))
