import json
q={'semMusica':True,'quarto':None,'fontes':{},'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6}
s3=dict(q,size=.48,quarto={'windTone':.08,'caverna':0}); cel=dict(s3,size=.12)
s4=dict(q,size=.85,quarto={'windTone':.02,'caverna':0,'verbLP':6500,'sizeK':1.15,'nearK':1.2,'shaft':.4,'shaftT':.085})
V=[0,'vol',1,1,1]; C=lambda t,k,p=0,v=1:[round(t,3),'play','cap6',v,k,p]; N=lambda t,e,p=0,c=False:[round(t,3),'nao',e,p,1,c]
L=lambda t,k:[t,'play','lugar4',1,k,0]
d=[V,[0,'ambient',s3],[0,'scene','game'],[.5,'steps','stone',3,.6],
 N(3,'crava'),N(3.03,'some'),
 N(6,'crava'),N(6.03,'somePedaco'),[8.4,'play','recall',.3],N(8.42,'voltaPedaco'),[8.95,'play','catch'],
 C(10.5,'peca_mesa_2',-.2),C(12,'peca_chave_1',-.1),C(13.5,'peca_giz_2',.1),C(15,'peca_sino_1',.2),
 C(16.8,'livro',-.3),C(18.3,'pessoa',.3),
 [19.6,'ambient',cel],[19.8,'steps','stone',2,.6],[21.4,'play','bounce'],C(21.9,'dadoFica'),L(22.6,'c6ouvido'),
 [28.6,'ambient',s4],[29.4,'steps','stone',4,.62],N(33.2,'conf',.1),C(33.2,'tabuaCala',.1)]
S={'faixa':{'secs':38.5,'ops':d}}
def solo(n,a,*o,secs=3,dry=True): S[n]={'secs':secs,'dry':dry,'ops':[V,[0,'ambient',a],[0,'scene','game'],*o]}
solo('some_frase',s3,N(.3,'some')); solo('somePedaco',s3,N(.3,'somePedaco')); solo('voltaPedaco',s3,N(.3,'voltaPedaco')); solo('volta_frase',s3,N(.3,'volta'))
for k in ('peca_mesa_1','peca_chave_1','peca_giz_1','peca_sino_1','peca_mesa_2','livro','pessoa','dadoFica'): solo(k,s3,C(.3,k))
solo('conf',s4,N(.3,'conf')); solo('conf_tabua',s4,N(.3,'conf'),C(.3,'tabuaCala')); solo('ouvido',cel,L(.3,'c6ouvido'),secs=8)
solo('fundo_s3',s3,secs=24,dry=False); solo('fundo_cela',cel,secs=24,dry=False); solo('fundo_s4',s4,secs=24,dry=False)
solo('passos_s3',s3,[12,'steps','stone',2,.6],secs=15,dry=False); solo('passos_s4',s4,[12,'steps','stone',2,.6],secs=15,dry=False)
json.dump(S,open('s34.json','w'))
