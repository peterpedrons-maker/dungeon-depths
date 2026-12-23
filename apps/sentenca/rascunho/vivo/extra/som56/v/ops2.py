import json,copy
from lib_ops import le
S={}
_,amb,fx,_=le('w6.json'); v=[0,'vol',1,0,1]
S['faixa']={'secs':25.5,'ops':[v,*amb,*fx]}
S['fx']={'secs':25.5,'dry':True,'ops':[v,[0,'ambient',{'wind':0,'size':.8,'calm':False,'chapter':5,'quarto':{'dripBase':0,'air':0,'caverna':0,'windTone':0,'trickle':0}}],*fx]}
for s in ('queda','sopro'):
    a=copy.deepcopy(amb)
    for o in a:
        o[2].update(wind=0,quarto={'dripBase':0,'air':0,'caverna':0,'windTone':0,'trickle':0},calm=False); o[2]['fontes']={k:q for k,q in (o[2]['fontes'] or {}).items() if k==s}
    S['so_'+s]={'secs':25.5,'dry':True,'ops':[v,*a]}
_,amb,fx,_=le('w0.json'); T=amb[-1][0]; S['direto']={'secs':17,'ops':[v,*amb]}
print('direto: s6 em',[t for t,_,a in amb if a['size']==.95 and not a['fontes']][:1],[o for o in fx if o[1]=='play'])
json.dump(S,open('r2.json','w'))
