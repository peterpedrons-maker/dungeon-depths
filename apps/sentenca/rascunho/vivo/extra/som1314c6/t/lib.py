import json
base={'semMusica':True,'quiet':True,'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6,'fontes':{}}
a12=dict(base,size=.46,quarto={'windTone':.03,'caverna':0,'verbLP':4400,'sizeK':.9,'nearK':1,'shaft':.14,'shaftT':.07})
a13=dict(base,size=.62,quarto={'windTone':.008,'caverna':0,'dripBase':0,'verbLP':6800,'sizeK':1.15,'nearK':1.5,'shaft':.32,'shaftT':.07,'passos':12})
a14=dict(base,size=.56,quarto={'windTone':.015,'caverna':0,'dripBase':0,'verbLP':5200,'sizeK':1,'nearK':1.2,'shaft':.2,'shaftT':.085,'passos':4})
V=[0,'vol',1,1,1]; G=[0,'scene','game']; r3=lambda t:round(t,3)
L=lambda t,k,v=1,p=0:[r3(t),'play','lugar4',round(v,3),k,round(p,2)]
S={}
def solo(n,a,*o,secs=4,dry=True): S[n]={'secs':secs,'dry':dry,'ops':[V,[0,'ambient',a],G,*o]}
