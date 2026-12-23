import json
Q7={'air':0,'trickle':0,'trickleNear':0,'dripBase':0,'dripEvery':[60,120],'dripFar':1,'windTone':.5,'verbLP':3000,'sizeK':.7,'nearK':1.25,'caverna':.02}
Q8={'trickle':0,'trickleNear':0,'dripBase':.04,'dripEvery':[14,30],'dripFar':.9,'windTone':.5,'verbLP':8200,'nearK':1.3}
def amb(t,sala,dn=8.0,pan=0,**k):
    q={7:Q7,8:Q8}[sala]; a={'wind':0,'size':{7:.48,8:.66}[sala],'drip':0,'dripPan':0,'calm':True,'paused':False,'chapter':5,'quarto':q,'fala':False}
    if sala==8:
        nq=max(0,1-(dn+2)/30); ns=max(0,1-(dn+.8)/13)
        a['fontes']={'queda':{'v':.22*nq**1.4,'pan':pan,'lp':420},**({'sopro':{'v':.5*ns**1.4,'pan':pan,'lp':900}} if ns>0 else {})}
    a.update(k); return [t,'ambient',a]
P=lambda t,key,pan=0,v=1,n='cap5':[t,'play',n,v,key,pan]
def corre(t0,d,key,p0,p1,v0=1,v1=None,dt=.03):
    v1=v0 if v1 is None else v1; o=[]; k=0
    while k*dt<d: u=k*dt/d; o.append(P(round(t0+k*dt,3),key,p0+(p1-p0)*u,v0+(v1-v0)*u)); k+=1
    return o
def bota(f,d): json.dump(d,open(f,'w'))
