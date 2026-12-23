import json,math,sys
sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/som5')
from roteiro import pan
def sm(v,a,b): t=max(0,min(1,(v-a)/(b-a))); return t*t*(3-2*t)
def lugar(x,z,yaw,pes=0):
    k=0 if pes>.5 else sm(z,-3.6,-.6); ey=pes+1.6
    F=[('sopro',(-12,1.6,0),(12,1.6,0),5.5,1,1),('bica',(3.17,0,-4.5),(3.27,0,-.42),6.5,.8,3000),('queda',(0,-23,3),None,60,.38+.34*k,380+1500*k*k)]
    out={}
    for s,a,b,r,v,lp in F:
        q=a
        if b:
            u=[j-i for i,j in zip(a,b)]; t=max(0,min(1,sum((e-i)*c for e,i,c in zip((x,ey,z),a,u))/sum(c*c for c in u))); q=[i+c*t for i,c in zip(a,u)]
        n=max(0,1-math.dist(q,(x,ey,z))/r); v*=n**1.4
        if v>=.01: out[s]={'v':round(v,4),'pan':pan(q[0],q[2],(x,z,yaw)),'lp':lp,**({'tom':1.12} if s=='bica' else {})}
    d2=(x+6.3)**2+(z+4.3)**2+(ey-4.6)**2; fogo=min(1,24/(40*(1+.12*d2)))
    return {'wind':round(.04+(0 if pes>.5 else .22*k0(z)),3),'size':1,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'fontes':out},fogo,pan(-6.3,-4.3,(x,z,yaw))
def k0(z): return sm(z,-3.6,-.6)
def amb(t,*a):
    A,f,p=lugar(*a); return [[t,'ambient',A],[t,'fire',round(f,3),p]]
S=math.pi # de frente para o abismo
v0=[0,'vol',1,0,1]
if __name__=='__main__':
    m={}
    for k,a in dict(borda=(-1.6,-.45,S),bordaFio=(3.2,-.45,S),meio=(-1.6,-2.25,S),parede=(-1.6,-4.2,S),paredeFio=(3.2,-4.2,S),escada=(-6.3,-3.8,S,1.5)).items(): m['a_'+k]={'secs':12,'ops':[v0,*amb(0,*a)]}
    m['b_nada']={'secs':12,'ops':[v0,[0,'ambient',{**lugar(-1.6,-4.2,S)[0],'fontes':{},'wind':0}]]}
    for k in ('sopro','bica','queda'):
        A=lugar(1.6,-.45,S)[0]; m['c_so_'+k]={'secs':12,'dry':True,'ops':[v0,[0,'ambient',{**A,'wind':0,'fontes':{k:A['fontes'][k]},'quarto':{'dripBase':0,'trickle':0,'air':0,'caverna':0,'windTone':0}}]]}
    q=[0,'ambient',{'wind':0,'size':1,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':{'dripBase':0,'trickle':0,'air':0,'caverna':0,'windTone':0}}]
    um=lambda s,*op:{'secs':s,'dry':True,'ops':[v0,q,*op]}
    m['e_sino']=um(12,[.5,'play','sino',.5,'a3',.3]); m['e_tampa']=um(4,[.5,'play','cap5',1,'tampa',0]); m['e_agua']=um(4,[.5,'play','cap5',1,'dadoAgua',0])
    m['e_gole']=um(6,[.5,'play','lugar4',.88,'c5gole',.3]); m['e_passo']=um(2,[.5,'steps','stone',1,1]); m['e_porta']=um(4,[.5,'play','door'])
    m['e_alcapao']=um(4,[.5,'play','latchOpen',1,'alcapao'],[1.8,'play','gateSill',1,'alcapao'])
    json.dump(m,open('med.json','w'))
    for n,z in (('borda',-.45),('meio',-2.25)):
        m['f_sino_'+n]={'secs':16,'ops':[v0,*amb(0,1.6,z,S),[4,'play','sino',.5,'a3',pan(-9,-10.5,(1.6,z,S))]]}
    json.dump(m,open('med.json','w'))
    def fundo(t,i,k=.6,p=.1): return [[t,'play','cap5',k,'dadoFundo',p],[round(t+.012,3),'quique',i]]
    m['g_pedra']=um(4,*fundo(.5,28),*fundo(1.7,9),*fundo(2.3,4)); m['g_perto']=um(2,[.5,'quique',7])
    # a faixa
    D={}
    def anda(ps,t0,t1,yaw,piso='stone',vel=.52):
        o=[]; t=t0
        while t<=t1+1e-6:
            k=(t-t0)/(t1-t0); a=[p+(q-p)*k for p,q in zip(ps[0],ps[1])]; o+=amb(round(t,2),a[0],a[1],yaw,*(a[2:] or [0])); t+=.25
        return o+[[t0+.2,'steps',piso,int((t1-t0-.2)/vel),vel]]
    x=1.6
    D['1']={'secs':21,'ops':[v0,*anda(((-1,-4.2),(x,-.45)),3,6.6,S),*amb(0,-1,-4.2,S),[11,'play','lugar4',.93,'c5gole',pan(3.27,.1,(x,-.45,S))],[16.4,'play','lugar4',.93,'c5gole',pan(3.27,.1,(x,-.45,S))]]}
    D['2']={'secs':9.5,'ops':[v0,*amb(0,x,-.45,S),[.6,'play','throw',1],[2.9,'play','cap5',1,'dadoAgua',.1],[5.6,'play','throw',1],*fundo(7.8,26),*fundo(8.7,8)]}
    D['3']={'secs':12.5,'ops':[v0,*amb(0,x,-.45,S),[2,'play','sino',.5,'a3',pan(-9,-10.5,(x,-.45,S))]]}
    y=math.pi/2
    D['4']={'secs':12.5,'ops':[v0,*anda(((-3.6,-3.8,.2),(-7.9,-3.8,2.5)),0,5.4,y,'stair'),*[[t,'ambient',{**lugar(-9,-6,0,2.5)[0],'wind':0,'size':.35,'fontes':{}}] for t in (6.6,)],[6.6,'fire',.05,0],[8.6,'play','cap5',1,'tampa',0]]}
    json.dump(m,open('med.json','w')); json.dump(D,open('demo.json','w')); print(sum(d['secs'] for d in D.values()))
