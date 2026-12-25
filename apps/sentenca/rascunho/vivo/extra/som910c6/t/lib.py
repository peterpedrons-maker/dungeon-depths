import json
base={'semMusica':True,'quiet':True,'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6}
a9=dict(base,size=.6,fontes={},quarto={'windTone':.05,'caverna':0,'verbLP':3600,'sizeK':.9,'nearK':1,'shaft':.14,'shaftT':.08})
a10=dict(base,size=.85,fontes={'sopro':{'v':.18*(1-10/18)**1.4,'pan':0,'lp':800}},quarto={'windTone':.08,'caverna':.012,'verbLP':3000,'sizeK':1.1,'nearK':.7,'shaft':.24,'shaftT':.12})
V=[0,'vol',1,1,1]; G=[0,'scene','game']; r3=lambda t:round(t,3)
L=lambda t,k,v=1,p=0:[r3(t),'play','lugar4',round(v,3),k,round(p,2)]
C=lambda t,k,v=1,p=0:[r3(t),'play','cap6',round(v,3),k,round(p,2)]
S={}
def solo(n,a,*o,secs=3,dry=True): S[n]={'secs':secs,'dry':dry,'ops':[V,[0,'ambient',a],G,*o]}
# a corrente da s10: posicoes (x,z) e tempos da luz a 2,5 m/s
P={'S':(.5,-1.5),'ma':(1.9,-1.5),'a1':(1.9,-4.4),'a2':(4.7,-4.4),'a3':(6.9,-4.4),'mb':(-1.9,-1.5),'b1':(-1.9,-4.4),'b2':(-4.8,-4.4),'b3':(-7,-4.4)}
RA=[['S','ma','a1','a2','a3'],['S','mb','b1','b2','b3']]
BR={'a1':(2,3),'a2':(1,-1),'a3':(1,2),'b1':(3,-1),'b2':(0,1),'b3':(0,2)}
CX=[-5.6,5.6,1.9,-1.9]
def ciclo(t0,conta,ouve=(0,-3),olha=1,corta=(),dentes=True,cheio=12):
    """uma volta da maquina: bate em t0. olha=1: de frente para o norte. devolve ops e a conta"""
    o=[];ev=[]
    def pan(x,z=-4.4):
        import math; d=math.hypot(x-ouve[0],z-ouve[1]); return olha*max(-1,min(1,(x-ouve[0])/max(1.2,d)))*.95
    import math
    dv=1/(1+(math.hypot(.5-ouve[0],-.45-ouve[1])/13)**2)
    o.append(L(t0,'c6contaSino',dv,pan(.5,-.45)))
    for r,ids in enumerate(RA):
        t=t0
        for a,b in zip(ids,ids[1:]):
            if (a,b) in corta: break
            d=math.dist(P[a],P[b])/2.5
            t+=d
            ev.append((t,r,b))
    for t,r,b in sorted(ev):
        pp=pan(P[b][0],P[b][1])
        o.append([r3(t),'entao','passa' if b[0]=='m' else 'chega',round(pp,2),r+2])
        if b in BR:
            de,pa=BR[b]
            if not conta[de]: o.append(L(t,'c6contaNada',1,pp)); continue
            conta[de]-=1
            if pa>=0: conta[pa]+=1
            d=1.2 if pa<0 else .5+(abs(CX[de]-CX[pa])-.4)/9
            o.append(L(t,f'c6contaBraco_{round(10*d)}',1,pp))
            o.append(L(t+d,'c6contaCampo' if pa<0 else 'c6contaCocho',1,pan(CX[de]+.72,-11.4) if pa<0 else pan(CX[pa],-6.4)))
    ult=max([e[0] for e in ev],default=t0)
    # o fio de luz
    o.append([r3(t0),'luz',round(ult-t0,2),0,0])
    if dentes:
        for k in range(1,8): o.append(L(t0+1.5*k,f'c6contaDente_{k-1}',dv,pan(.5,-.45)))
    return o,conta
def fogo(t0,t1,lista,seed=1):
    """estalos: lista=[(i,vol,pan)]"""
    import random; R=random.Random(seed); o=[]
    for i,v,p in lista:
        t=t0+R.random()*2
        while t<t1: o.append(L(t,f'c6brasa_{i}',v,p)); t+=R.uniform(1.7+.23*i,4.6+.37*i)
    return o
