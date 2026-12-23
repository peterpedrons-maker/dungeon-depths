import json
amb={'wind':0,'size':.8,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':1}
def solo(evs,gap=4,size=.8):
    ops=[[0,'vol',1,0,1],[0,'ambient',{**amb,'size':size}]]
    for i,e in enumerate(evs): ops.append([1+i*gap,'play',*e])
    return {'secs':1+len(evs)*gap+1,'ops':ops,'dry':True}
N=['varal','cortina','graxa','lonaObra','andaime','lonaAbrigo','carroca','capas','gotaPote','cinza','avental','poteGrande']
V=['bancoRange','cordaRange','correnteRange','gotaSeca','tina','pote','tiras']
P=[('chainRun',1),('weightDown',1),('door',1),('error',1),('ropeSnap',1),('drawbridge',1,'desce'),('drawbridge',1,'deita'),('slab',1,'para'),('tribunal',1,'chama'),('tribunal',1,'g1:150'),('tribunal',1,'a1'),('memoria',1,'passo'),('memoria',1,'brasa'),('memoria',1,'escreve'),('casaRisco',1),('burnout',1),('ignite',1),('cap4',1,'pedra'),('swap',1),('sweep',1),('plateDown',1)]
json.dump({'novos':solo([('lugar4',1,k) for k in N for _ in (0,1)]),'velhos':solo([('lugar4',1,k) for k in V for _ in (0,1)]),'puzzle':solo(P)},open('solo.json','w'))
json.dump({'novos':[k for k in N for _ in (0,1)],'velhos':[k for k in V for _ in (0,1)],'puzzle':['/'.join(map(str,p)) for p in P]},open('solo_nomes.json','w'))
