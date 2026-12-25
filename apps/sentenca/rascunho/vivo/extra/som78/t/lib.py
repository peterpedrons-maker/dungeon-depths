import json
base={'semMusica':True,'fontes':{},'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6}
a7=dict(base,size=.46,fontes={'sopro':{'v':.14*(1-7/10)**1.4 if 0 else .05,'pan':-.4,'lp':900}},quarto={'windTone':.06,'caverna':0,'verbLP':3400,'sizeK':.8,'nearK':1,'shaft':.12,'shaftT':.09})
a8=dict(base,size=.52,quiet=True,quarto={'windTone':.03,'caverna':0,'verbLP':5000,'sizeK':1,'nearK':1,'shaft':.18,'shaftT':.06})
V=[0,'vol',1,1,1]; G=[0,'scene','game']; r3=lambda t:round(t,3)
L=lambda t,k,v=1,p=0:[r3(t),'play','lugar4',round(v,3),k,p]
C=lambda t,k,v=1,p=0:[r3(t),'play','cap6',round(v,3),k,p]
E=lambda t,k,v=1,p=0:[r3(t),'play','ecoFala',v,k,p]
PZ=[-.1,-.3,-.5]; PQ=.25
DUR=[1.15,1.15,1.15,.85,1.35]
def le(t,muda,abre,quebra,fecha,poe,fogo=0,tampa=True): # listas de pocos: abre=[(i,cai?)], quebra=[i], fecha=[i], poe=[(i,'porta'|'placa')]
    o=[]; ini=t; T=[]
    for i in range(5):
        T.append(t); m=i in muda; o.append(C(t,('leiMuda_' if m else 'leiLe_')+str(i),1,PQ))
        t+=.3 if m else .4+DUR[i]
    if 0 not in muda:
        for k,(i,c) in enumerate(abre):
            o.append(C(T[0]+.41+.12*k,f'leiAbre_{i}',1,PZ[i]))
            if c:o.append(C(T[0]+.4+.12*k+.68,'leiNaPlaca',1,PZ[i]))
        if tampa:o.append(C(T[0]+.4,'leiAbre_3',1,PQ))
    if 1 not in muda:o+=[C(T[1]+.4,'leiQuebra',1,PZ[i]) for i in quebra]
    if 3 not in muda:
        o+=[C(T[3]+.41+.12*k,f'leiFecha_{i}',1,PZ[i]) for k,i in enumerate(fecha)]
        if tampa:o.append(C(T[3]+.4,'leiFecha_3',1,PQ))
    for k,(i,q) in enumerate(poe):
        o.append(C(T[4]+.41+.12*k,'leiVem',1,PZ[i])); o.append(C(T[4]+.86+.12*k+(.5 if q!='leiNaPorta' else 0),q,1,PZ[i]))
    return o,t
S={}
def solo(n,a,*o,secs=3,dry=True,extra=()): S[n]={'secs':secs,'dry':dry,'ops':[V,[0,'ambient',a],G,*o]}
dist=lambda d,l=True:1/(1+(d-4.5)/22)
