import json,math
base={'semMusica':True,'quiet':True,'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6}
def a11(f,boca=99,aberta=False,x=.0):
    u=max(0,min(1,f/22)); i=round(u*11)/11
    nb=max(0,1-math.hypot(boca,0)/9) if aberta else 0
    d=math.hypot(boca if boca<90 else 6,22-f)
    fo={'sopro':{'v':(.4 if aberta else .2)*max(0,1-d/20)**1.4,'pan':x,'lp':900+6600*max(0,1-d/20)**2}}
    if aberta: fo['queda']={'v':.3*max(0,1-d/15)**1.4,'pan':x,'lp':2200}
    return dict(base,size=.42+.48*u,wind=.1*max(0,(u-.4)/.6)**1.5+.06*nb,fontes=fo,quarto={'windTone':.05+.17*i*i,'caverna':.02*i*i,'verbLP':1700+2900*i,'sizeK':.85+.3*i,'nearK':1-.3*i,'shaft':.42-.22*i,'shaftT':.13})
a12=dict(base,size=.46,fontes={},quarto={'windTone':.03,'caverna':0,'verbLP':4400,'sizeK':.9,'nearK':1,'shaft':.14,'shaftT':.07})
V=[0,'vol',1,1,1]; G=[0,'scene','game']; r3=lambda t:round(t,3)
L=lambda t,k,v=1,p=0:[r3(t),'play','lugar4',round(v,3),k,round(p,2)]
C=lambda t,k,v=1,p=0:[r3(t),'play','cap6',round(v,3),k,round(p,2)]
def folhas(t,fora=(),v=.9,lado=1): return [C(t,'folhaLuz',v)]+[C(t,f'folhaAcende_{i}',v,lado*(i-2)*.38) for i in range(5) if i not in fora]
S={}
def solo(n,a,*o,secs=4,dry=True): S[n]={'secs':secs,'dry':dry,'ops':[V,[0,'ambient',a],G,*o]}
