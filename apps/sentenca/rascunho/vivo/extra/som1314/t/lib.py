import json,math
Q14={'trickle':0,'trickleNear':0,'dripBase':0,'air':0,'caverna':.012,'windTone':.4,'verbLP':4200,'sizeK':.7,'nearK':1}
Q13={'windTone':.5,'caverna':.085}
def seg(p,a,b):
    u=[b[i]-a[i] for i in range(3)]; k=max(0,min(1,sum((p[i]-a[i])*u[i] for i in range(3))/sum(q*q for q in u))); return math.dist(p,[a[i]+u[i]*k for i in range(3)])
def f13(p): # p = olhos
    f={}
    d=seg(p,(0,-.3,-21.4),(0,21,-25.4)); n=max(0,1-d/40); f['queda']={'v':round(1.05*n**1.4,3),'pan':0,'lp':900+6600*n*n}
    d=seg(p,(0,3,-13),(0,21,-13)); n=max(0,1-d/21); f['sopro']={'v':round(.95*n**1.4,3),'pan':0,'lp':900}
    return f
def amb(t,sala,p=(8,12.6,0),**k):
    a={'wind':0,'size':{13:1,14:.46}[sala],'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':{13:Q13,14:Q14}[sala],'fala':False,'quiet':False}
    if sala==13: a['fontes']=f13(p); a['wind']=.05+.2*max(0,min(1,(p[1]-1.6)/11))
    a.update(k); return [round(t,3),'ambient',a]
P=lambda t,key,pan=0,v=1,n='cap5':[round(t,3),'play',n,round(v,3),key,round(pan,2)]
L=lambda t,key,pan=0,v=1:P(t,key,pan,v,'lugar4')
def bota(f,d): json.dump(d,open(f,'w'))
