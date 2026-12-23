# monta os pedidos: por posicao, o ambiente que o jogo tinha ali (vivo_*.json), so o fundo ('f_') e o fundo com os sons ('c_'); e a faixa
import json,glob,sys
out={}
for f in sorted(glob.glob('vivo_*.json'),key=lambda f:'56,61' in f): out.update(json.load(open(f)))
def amb(o):
    a=dict(o['amb']); a['calm']=False; a.pop('fala',None); return a
def seg(o,secs,ev):
    fg=o.get('fogo') or [0,0]
    ops=[[0,'vol',1,0,1],[0,'ambient',amb(o)],[0,'fire',fg[0],fg[1] or 0]]
    for t,k,v,pan in ev: ops.append([t,'play','lugar4',v,k,pan])
    return {'secs':secs,'ops':ops}
def acha(o,k):
    for p in o['passos']:
        for r in p:
            if r['k']==k: return r['v'],r['pan']
    assert k=='cinza'; return 0.637,0.55
S={}
if sys.argv[1]=='medida':
    for k,o in out.items():
        if not o['foco']: continue
        v,pan=acha(o,o['foco']); n=k.replace(' ','_')
        S['f_'+n]=seg(o,14,[]); 
        s=seg(o,10,[(1+4*i,o['foco'],v,pan) for i in (0,1)]); s['dry']=True; s['ops'][1][2]={**s['ops'][1][2],'wind':0,'drip':0,'chapter':1,'quarto':None,'fontes':None}; s['ops'][2]=[0,'fire',0,0]; s['ops'][1][2].pop('quarto'); s['ops'][1][2].pop('fontes'); S['s_'+n]=s
json.dump(S,open(sys.argv[2],'w')); print(len(S),list(S))
def dist(a,r,o): 
    import math
    p=o['p']; return round(max(0,1-math.dist(a,p)/r)**1.2,3)
if sys.argv[1]=='faixa':
    G={ '28 diante do varal':(11,[(3,'varal'),(7.5,'varal')]), '29 diante da cortina':(9.5,[(3,'cortina'),(6.5,'cortina')]), '29 junto da tina':(9,[(3,'graxa'),(6,'graxa')]),
        '37 embaixo do andaime':(16.5,[(3,'lonaObra'),(7,'andaime'),(10,'lonaObra'),(13.5,'andaime')]), '45 diante do abrigo':(11,[(3,'lonaAbrigo'),(7,'lonaAbrigo')]), '45 junto da carroça':(9,[(3,'carroca'),(6,'carroca')]),
        '46 diante da régua':(8.5,[(3,'capas'),(5.8,'capas')]), '46 junto do pote':(8.5,[(3,'gotaPote'),(5.8,'gotaPote')]), '56 diante do monte':(9.5,[(3,'cinza'),(6.3,'cinza')]), '56 diante da armação':(8.5,[(3,'avental'),(5.8,'avental')]),
        '61 diante da régua':(8.5,[(3,'capas'),(5.8,'capas')]), '70 junto do pote':(9.5,[(3,'poteGrande'),(6,'poteGrande')]) }
    S={}
    for k,(secs,ev) in G.items():
        o=out[k]; e=[(t+1.5,q,*acha(o,q)) for t,q in ev]; S[k.replace(' ','_')]=seg(o,secs+1.5,e)
        d=seg(o,secs+1.5,e); d['dry']=True; d['ops']=[d['ops'][0],[0,'ambient',{'wind':0,'size':o['amb']['size'],'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':1}]]+d['ops'][3:]; S['so_'+k.replace(' ','_')]=d
    json.dump(S,open(sys.argv[2],'w')); json.dump(G,open('faixa_g.json','w')); print(sum(a for a,_ in G.values()))
