from lib import *
for k in('leiPuxa','leiLe_0','leiLe_4','leiMuda_1','leiFecha_1','leiFecha_3','leiAbre_1','leiQuebra','leiVem','leiNaPorta','leiNaPlaca','leiRola'):solo(k,a7,C(.3,k),secs=2.5)
solo('c6ferroFrio',a7,L(.3,'c6ferroFrio'),secs=2)
solo('quebra2',a7,C(.3,'leiQuebra',1,-.1),C(.3,'leiQuebra',1,-.5),secs=2.5)
o,t=le(.5,(),[(0,1),(2,1)],[0,2],[0,2],[(0,'leiNaPorta'),(2,'leiNaPorta')]); solo('leitura',a7,*o,secs=t+1,dry=False)
tk=lambda k,v,n=9:[L(.3+.35*i,k,v) for i in range(n)]
solo('giz_perto',a8,*tk('c5gizPonto',.8),secs=4); solo('giz_6m',a8,*tk('c6gizL',dist(6)),secs=4)
solo('giz_17L',a8,*tk('c6gizL',dist(17)),secs=4); solo('giz_porta',a8,*tk('c6gizM',dist(19,False)),secs=4)
for k in('c6traco','c6dedo','c6peito','c6maoFecha','c6braco','c6baixa','c6pano','c6capuz','c6gizCalca','c6lencol','c5gizCurva'):solo(k,a8,L(.3,k),secs=2.5)
solo('ponto',a8,E(.3,'ponto'),secs=2);solo('po',a8,E(.3,'po'),secs=3)
solo('fundo7',a7,secs=20,dry=False); solo('fundo8',a8,secs=20,dry=False)
json.dump(S,open('solos.json','w')); print(t,len(S))
