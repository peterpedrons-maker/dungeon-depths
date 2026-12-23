import json,math,sys
sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/som5')
from roteiro import pan
Q=json.loads('{"trickle":0,"trickleNear":0,"dripBase":0.05,"dripEvery":[8,20],"dripFar":0.8,"windTone":0.55,"verbLP":7600,"nearK":1}')
S=math.pi # de frente para a balança
def queda(x,z,ey=1.6): n=max(0,1-math.dist((-12,-12,9),(x,ey,z))/34); return .22*n**1.4
def amb(t,x,z,ey=1.6,**k):
    v=queda(x,z,ey); return [t,'ambient',{'wind':0,'size':.74,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':Q,'fontes':{'queda':{'v':round(v,4),'pan':pan(-12,9,(x,z,S)),'lp':320}} if v>=.01 else {},**k}]
O=(0,-12.1,S) # ao pé da corrente
C,Pn=(3.2,-1.3),(-5.2,-1.3); X=(-1,-.72)
pino=dict(C5=(-4.62,-14.62),C2=(2.62,-3.38),C1=(-.62,-6.62),P3=(6.62,-4.62),P2=(6.62,-7.38),P1=(4.62,-6.62)); par=dict(C5=(-4,-14),C2=(2,-4),C1=(0,-6),P3=(6,-4),P2=(6,-8),P1=(4,-6))
def cai(t,ids,dk,o=O,de0=0):
    ops=[]
    for i in ids:
        pr=C if i[0]=='C' else Pn; q=pan(*par[i],o)
        ops+=[[t,'entao','chega',q,0],[t,'play','cap5',1,'pino',q],[t,'play','cap5',1,'foge',pan(*pr,o)],[round(t+.45,3),'play','cap5',1,'cacho'+i[1],pan(*pr,o)]]
    if dk: ops+=[[round(t+.46,3),'play','cap5',min(1,.4+.6*dk),'pende',pan(*X,o)]]+([[round(t+.46+.75,3),'play','cap5',1,'assenta',pan(*X,o)]] if dk<1 or len(ids)>1 else [])
    return ops
v0=[0,'vol',1,0,1]
q0=[0,'ambient',{'wind':0,'size':.74,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':{**Q,'dripBase':0,'air':0,'caverna':0,'windTone':0}}]
um=lambda s,*op:{'secs':s,'dry':True,'ops':[v0,q0,*op]}
if __name__=='__main__':
    m={}
    for k in ('pino','foge','cacho1','cacho2','cacho3','cacho5','pende','assenta','encosta','corrente','correnteVolta','alavanca','pedra','tampa'): m['k_'+k]=um(2.6,[.5,'play','cap5',1,k,0])
    J=lambda *q:[[.5,'play','cap5',1,k,p] for k,p in q]
    m['j_5+2+1']=um(3,*J(('cacho5',.42),('cacho2',-.45),('cacho1',-.45))); m['j_2+3']=um(3,*J(('cacho2',.42),('cacho3',-.45)))
    m['j_tudo']=um(4,*cai(.5,['C5','P2','P1'],1)); m['j_soCinco']=um(4,*cai(.5,['C5'],1))
    m['j_soUm']=um(4,*cai(.5,['C1'],.5))
    m['j_chega1']=um(2,[.5,'entao','chega',0,0]); m['j_chega3']=um(2,*[[.5,'entao','chega',p,0] for p in (.6,-.5,-.6)])
    m['r_porta']=um(3,[.3,'play','door']); m['r_passo']=um(2,[.5,'steps','wet',1,1]); m['r_placa']=um(2.5,[.3,'play','plateDown']); m['r_peso']=um(2.5,[.3,'play','weightDown']); m['r_erro']=um(2.5,[.5,'play','error'])
    m['r_encErro']=um(2.5,[.5,'play','cap5',1,'encosta',.4],[.53,'play','error'])
    for k,p in dict(corrente=(0,-12.1),porta=(-1,-1.6),patamar=(-7,-14)).items(): m['a_'+k]={'secs':12,'ops':[v0,amb(0,*p,1.6 if k!='patamar' else 4.6)]}
    json.dump(m,open('med.json','w'))
