from lib import *
D={}
def cena(n,a,secs,*o,fade=True): D[n]={'secs':secs,'dry':False,'ops':[V,[0,'ambient',a],G]+[x for q in o for x in (q if q and isinstance(q[0],list) else [q])]}
v=lambda d:1/(1+(d/11)**2)
b=lambda d:max(0,1-d/19)**1.2
# s9 · parado perto do f3 (à esquerda), f4 à direita, dois ao fundo
F=[(0,b(10),-.25),(1,b(4.5),-.1),(2,b(2.5),-.8),(3,b(4.5),.85)]
cena('a',a9,15,[0,'fire',.55,-.35],[1.5,'steps','stone',4,.52],fogo(2,15,F))
# o biombo, duas paradas
cena('b',a9,9,[0,'fire',.3,.1],C(1.5,'biombo',1,.2),C(4.4,'biombo',1,.35),fogo(0,9,F,3))
# riscar o fogo da esquerda e recolher
cena('c',a9,17,[0,'fire',.55,-.7],fogo(0,2.9,F,5),[3,'nao','crava',-.6,1,0],[3,'nao','some',-.6,1,0],C(3.05,'fogoCala',1,-.6),[3.3,'fire',.22,.7],fogo(3.8,10.4,[F[0],F[1],F[3]],6),[11,'nao','volta',-.6,1,0],C(11.05,'fogoVolta',1,-.6),[11.4,'fire',.55,-.7],fogo(12.5,17,F,7))
# o frio acende; a porta; ele se apaga
cena('d',a9,14,[0,'fire',.2,.1],[1.5,'play','ignite',1,'x',0],[1.9,'fire',.6,.3],fogo(3,9,[(4,.8,.4),(0,.4,-.6)],8),[6.5,'play','door',1],C(8.35,'fogoMorre',.7,.4),[8.6,'fire',.2,0])
cena('e',a9,5.5,[0,'fire',.3,.3],C(1,'tampaoTira',1,-.1),C(1.9,'tampaoTira',1,0),C(2.9,'tampaoPoe',1,0),C(3.8,'tampaoTira',1,.1))
# s10
import math
o1,c=ciclo(3.5,[4,1,3,0]); pre=[L(.5,'c6contaDente_5',.9,.1),L(2,'c6contaDente_6',.9,.1)]
o2,c=ciclo(15.5,c)
cena('f',a10,27,pre,o1,o2)
# cortada: o leste riscado; so o oeste
o3,c3=ciclo(5,[3,2,2,0],corta=[('ma','a1')])
cena('g',a10,12.5,[1.5,'nao','crava',.4,1,0],[1.5,'nao','some',.4,1,0],L(.5,'c6contaDente_4',.9,.1),L(2,'c6contaDente_5',.9,.1),L(3.5,'c6contaDente_6',.9,.1),[q for q in o3 if q[0]<12.4])
cena('h',a10,5,L(.7,'c6contaDente_3',.9,.1),L(1.5,'c6contaEnche'),L(2.2,'c6contaDente_4',.9,.1),L(3.7,'c6contaDente_5',.9,.1))
cena('i',a10,10,L(.5,'c6contaDente_1',.8,.2),[1.2,'play','door',1],L(1.2,'c6contaPara',.8,.2),L(6.5,'c6campo',.8,.2),L(8.6,'c6canto',.7,-.5))
K=list(D);T=0
import sys
print({k:D[k]['secs'] for k in K},sum(D[k]['secs'] for k in K))
for n,g in(('d1',K[:4]),('d2',K[4:7]),('d3',K[7:])):json.dump({k:D[k] for k in g},open(n+'.json','w'))
