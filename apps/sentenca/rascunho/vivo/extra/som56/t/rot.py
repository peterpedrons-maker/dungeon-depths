import json,math
v0=[0,'vol',1,0,1]
Q5=dict(trickle=0,trickleNear=0,dripBase=0.05,dripEvery=[9,24],dripFar=0.8,windTone=0.6,verbLP=6000,nearK=1.1)
Q6=dict(trickle=0,trickleNear=0,dripBase=0,air=0.012,caverna=0.05,windTone=0.4,verbLP=7600)
def seco(sz,q): return [0,'ambient',{'wind':0,'size':sz,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':{**q,'dripBase':0,'air':0,'caverna':0,'windTone':0}}]
s5=seco(.7,Q5); s6=seco(.95,Q6)
um=lambda s,a,*op:{'secs':s,'dry':True,'ops':[v0,a,*op]}
if __name__=='__main__':
    m={}
    for k in ('tecla','teclaSobe','emperra','calhaAnda','calhaAssenta','dente','portinhola','garra','tranca','alavanca',*[a+t for a in ('chapa','grade','taca','aro','sucata') for t in '012']): m['5_'+k]=um(2.6,s5,[.5,'play','cap5',1,k,0])
    for t in '012':
        for q in 'cgl': m[f'5_rola{t}{q}']=um(2,s5,*[[.5+i/30,'play','cap5',1,f'rola{t}{q}',0] for i in range(30)])
    for i in range(3): m[f'5_ferro{i}']=um(3.5,s5,*[[.4,'play','lugar4',0,'c5ferro',0]]*i,[.5,'play','lugar4',1,'c5ferro',.3])
    m['6_folhaCorre']=um(6,s6,[.5,'play','cap5',1,'folhaCorre',0],[5,'play','cap5',1,'folhaPara',0])
    m['6_papel']=um(2.5,s6,[.5,'play','cap5',.8,'papel',0]); m['6_porta']=um(5.5,s6,[.5,'play','lugar4',1,'c5porta',0]); m['6_gota']=um(4,s6,[.5,'play','lugar4',1,'c5gota',0])
    m['6_passo']=um(2.5,s6,[.5,'play','lugar4',.7,'escPasso',0])
    m['6_giz']=um(6,s6,*[[.5+.15*i,'play','voz',1,'lago'] for i in range(14)],*[[3.5+.15*i,'play','voz',1,'lago'] for i in range(7)])
    json.dump(m,open('m1.json','w'))
