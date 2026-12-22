# monta as falas da faixa pelas MESMAS contas do motor (engine/ambience.ts): onde o jogador anda, o volume de cada coisa
import json,math
def anda(ps,t):
    for (t0,x0,z0),(t1,x1,z1) in zip(ps,ps[1:]):
        if t<=t1:
            k=max(0,(t-t0)/(t1-t0)); return x0+(x1-x0)*k,z0+(z1-z0)*k
    return ps[-1][1:]
def fontes(F,x,z,ey):
    out={}
    for f in F:
        a=f['p']; q=a
        if 'ate' in f:
            u=[b-c for b,c in zip(f['ate'],a)]; n=sum(c*c for c in u); k=max(0,min(1,sum((o-c)*d for o,c,d in zip((x,ey,z),a,u))/n)); q=[c+d*k for c,d in zip(a,u)]
        near=max(0,1-math.dist(q,(x,ey,z))/f['r']); v=f['v']*near**1.4
        if v<.01 or out.get(f['s'],{'v':0})['v']>=v: continue
        out[f['s']]={'v':round(v,4),'pan':round(pan(q,x,z),2),'lp':f.get('lp',900+6600*near*near),**({'tom':f['tom']} if 'tom' in f else {})}
    return out
def pan(q,x,z): # (olhando para o oeste/norte da sala: basta o lado)
    d=math.hypot(q[0]-x,q[2]-z); return 0 if d<.5 else max(-1,min(1,(q[0]-x)/d*min(1,d/2)))
def raro(q,r,x,z,ey): return max(0,1-math.dist(q,(x,ey,z))/r)**1.2
def seg(secs,size,F,ps,feet,ev,mus=False):
    ops=[[0,'vol',1,1 if mus else 0,1],[0,'ambient',{'wind':0,'size':size,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':4,'quarto':{'dripBase':0,'dripEvery':[900,901]},'fontes':fontes(F,*ps[0][1:],feet+1.6)}]]
    if mus: ops.append([0,'scene','game',0])
    t=0
    while t<secs:
        ops.append([round(t,2),'ambient',{'fontes':fontes(F,*anda(ps,t),feet+1.6)}]); t+=.25
    for t,k,q,r in ev:
        x,z=anda(ps,t); v=raro(q,r,x,z,feet+1.6) if q and r>0 else max(0,1-math.hypot(q[0]-x,q[2]-z)/-r) if q else 1
        ops.append([t,'play','lugar4',round(v,3),k,round(pan(q,x,z),2) if q else 0.4]); print(t,k,'v=%.2f'%v)
    return {'secs':secs,'ops':ops}
X0=-3.7
F15=[dict(s='rio',p=(0,5.4,-8),r=26,v=1.3,lp=520),dict(s='queda',p=(0,9.4,-16),r=24,v=.3,lp=380),dict(s='bica',p=(-2.5,.68,-8.9),r=8,v=.8,lp=2400,tom=.84),dict(s='canal',p=(X0+.46,.02,-16),ate=(X0+.46,.02,0),r=5.5,v=.7,lp=1700)]
F16=[dict(s='brilho',p=(1.2,8,-24),r=13,v=.6)]
F17=[dict(s='bica',p=(-7.85,-7.38,-19.85),r=10,v=.9,lp=3600,tom=1.08)]
P=(-.92,.25,-4.02)
S={
'd15':seg(25,.6,F15,[(0,1.4,-13),(5,-1.3,-9.0),(9,-1.3,-9.0),(12,-2.7,-6.5),(15,-2.2,-4.6),(20,-1.2,-4.6),(25,1.4,-2.2)],0,[(16,'pote',P,-7),(19.7,'pote',P,-7),(20.6,'travessa',None,0)]),
'd16':seg(24,.85,F16,[(0,-1.2,-8.5),(7,-1.2,-8.5),(12,-1.8,-18.8),(24,-1.8,-18.8)],0,[(1,'corrente',(-2.5,3.5,-7.9),9),(8,'corrente',(-2.5,3.5,-7.9),9),(13.5,'panoAlto',(-2,7.6,-21),13),(18.5,'panoAlto',(-2,7.6,-21),13)]),
'd17':seg(24,.95,F17,[(0,-3.7,-20.6),(5,-6.3,-19.6),(10,-6.3,-19.6),(17,-1,-16.5),(24,0,-14.3)],-8,[(12,'tiras',(-3.6,-1.5,-19.4),11),(15.5,'tiras',(4.5,-1.5,-19.4),11),(19,'tiras',(-3.6,-1.5,-19.4),11)]),
'mus':{'secs':40,'ops':[[0,'vol',1,1,0],[0,'ambient',{'wind':0,'size':.8,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':4}],[0,'scene','game',0]]}}
json.dump(S,open('demo.json','w'))
