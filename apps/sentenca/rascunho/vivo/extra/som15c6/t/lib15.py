import json,sys
r3=lambda t:round(t,3)
W=['escuro','fogo','dizer','tempo','sino']; COM='escuro ir fogo vir sino dizer tempo'.split()
def amb(f=0,larga=False,**k):
    d=max(3,abs(18.5-(f+1.6))); s={'sopro':{'v':(.32 if larga else .16)*max(0,1-d/19)**1.4,'pan':.5,'lp':900+6600*max(0,1-d/19)**2}}
    return dict({'semMusica':True,'quiet':True,'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6,'fontes':s,'size':.9,'quarto':{'trickle':0,'trickleNear':0,'dripBase':0,'air':0,'windTone':.035,'caverna':.003,'verbLP':4600,'sizeK':1.1,'nearK':1,'shaft':.3,'shaftT':.134}},**k)
B=[[0,'vol',1,1,1],[0,'ambient',amb(1)],[0,'scene','game']]
C=lambda t,k,v=1,p=0:[r3(t),'play','cap6',v,k,p]
def ordem(porta,a,b): return '_'.join(str(W.index(w)) for w in sorted((a,b),key=porta.index))
S={}
def solo(n,*o,secs=4,dry=True): S[n]={'secs':secs,'dry':dry,'ops':B+list(o)}
