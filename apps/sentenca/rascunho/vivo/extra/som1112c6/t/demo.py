from lib import *
D={}
def am(t,a): return [t,'ambient',a]
def cena(n,a,secs,*o): D[n]={'secs':secs,'dry':False,'ops':[V,[0,'ambient',a],G]+[x for q in o for x in (q if q and isinstance(q[0],list) else [q])]}
N=lambda t,e,p=0,v=.9:[t,'nao',e,p,v,1]
# s11
cena('a',a11(0),9,[1.5,'steps','stone',5,.55],L(6,'c6carta',.8,.1))
cena('b',a11(7.3),8.5,[N(1,'crava',-.1),N(1,'some',-.1)],C(1,'lajeTomba',.95,-.2),[5,'steps','stone',5,.55])
cena('c',a11(11),8,[N(1,'crava',.1),N(1,'some',.1)],C(1,'lajeParte',.85,.2))
cena('d',a11(22),15,[1,'steps','stone',5,.55],[6.5,'play','door',1,'corrente',-.6])
cena('e',a11(22,1,False),6,[N(5,'crava'),N(5,'some')])
cena('f',a11(22,1,True),14,C(.05,'bocaCai',1),[8.5,'steps','stone',7,.6])
# s12
B=lambda i,ts,p,v=.6:[L(t,f'c6brasa_{i}',v,p) for t in ts]
cena('g',a12,14,[0,'fire',.35,-.2],[1.5,'steps','stone',4,.6],B(0,(2.4,6.1,11.2),-.2),L(6.8,'c6canto',.75,.5),L(10.3,'c6canto',.75,-.6))
cena('h',a12,14,[0,'fire',.4,.2],B(0,(.8,),.2),[2,'troca','marca',.3],[4,'troca','troca',.3,-.2],[4,'play','cap4',1,'fogo',-.2],[4.1,'fire',.2,-.2],folhas(4.05,(),.85,1),B(1,(7.5,11.8),-.2))
cena('i',a12,14,[0,'fire',.3,0],[N(1.5,'crava',.35,.85),N(1.5,'someFina',.35,.85)],[N(6,'crava',-.4,.85),N(6,'someFina',-.4,.85)],[N(9.8,'voltaFina',.35,.85)],B(1,(3.6,8.2,12.3),0))
cena('j',a12,8,[0,'fire',.3,0],[1.2,'nao','crava',0,.9,1],[1.2,'nao','some',0,.9,0],C(1.25,'fogoCala',.9),[1.4,'fire',0,0],C(1.3,'folhaApaga',.85),[4.5,'nao','volta',0,.9,0],C(4.55,'fogoVolta',.9),[4.8,'fire',.3,0],folhas(4.5,(),.85,1))
t=0
for k,d in D.items():
    m=int(t//60);print(k,f'{m}:{t-60*m:04.1f}');t+=d['secs']
print(t);K=list(D)
for n,g in(('d1',K[:4]),('d2',K[4:7]),('d3',K[7:])):json.dump({k:D[k] for k in g},open(n+'.json','w'))
json.dump({k:D[k]['secs'] for k in K},open('secs.json','w'))
