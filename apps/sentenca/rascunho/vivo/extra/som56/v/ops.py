import json
def le(f):
    L=json.load(open(f))['log']; amb=[[max(0,t),'ambient',{'fontes':None,'quarto':None,**a}] for t,a in L['amb']]
    return L,amb,[o for o in L['ops'] if o[1]!='esc?'],[o[0] for o in L['ops'] if o[1]=='esc?']
if __name__!="__main__": raise SystemExit
L,amb,fx,esc=le('w6.json')
S={}
fim=25.5
S['faixa']={'secs':fim,'ops':[[0,'vol',1,.75,1],*amb,*fx,*[[t,'esc','mudo',60] for t in esc]]}
S['amb']={'secs':fim,'ops':[[0,'vol',1,0,1],*amb]}
# a mesma caminhada sem a varanda (como estava antes): so a s5 e a s6
import copy
velho=copy.deepcopy(amb)
for o in velho:
    a=o[2]
    if a['fontes']:
        a['fontes'].pop('sopro',None); a['wind']=0; a['size']=.7 if a['size']<.95 or a['fontes'] else a['size']
        q=a['fontes'].get('queda'); 
        if q: q.update(v=.1,lp=340)
S['antes']={'secs':fim,'ops':[[0,'vol',1,0,1],*velho]}
json.dump(S,open('r.json','w'))
u=''
for t,_,a in amb:
    f=a['fontes'] or {}
    s='%5.2f vento %.2f tam %.2f queda %s sopro %s'%(t,a['wind'],a['size'],{k:round(v,2) for k,v in f.get('queda',{}).items()},{k:round(v,2) for k,v in f.get('sopro',{}).items()})
    print(s)
