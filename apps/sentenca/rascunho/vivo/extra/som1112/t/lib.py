import json
Q11={'trickle':0,'trickleNear':0,'dripBase':.03,'dripEvery':[9,22],'dripFar':.9,'windTone':.5,'verbLP':5200,'sizeK':.9,'caverna':.03}
def amb(t,sala,**k):
    a={'wind':0,'size':{10:.34,11:.78,12:.8}[sala],'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':Q11 if sala==11 else {},'fala':False,'quiet':False}
    if sala==12: a['fontes']={'queda':{'v':.056,'pan':0,'lp':380}}
    if sala==13: pass
    a.update(k); return [t,'ambient',a]
def gal(t,s=.6): return amb(t,12,wind=.04+.2*s,fontes={'queda':{'v':.33,'pan':0,'lp':1100},'sopro':{'v':.8*s,'pan':0,'lp':900}})
P=lambda t,key,pan=0,v=1,n='cap5':[round(t,3),'play',n,round(v,3),key,round(pan,2)]
L=lambda t,key,pan=0,v=1:P(t,key,pan,v,'lugar4')
def bota(f,d): json.dump(d,open(f,'w'))
