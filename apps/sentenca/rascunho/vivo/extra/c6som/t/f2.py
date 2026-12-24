import json
q={'semMusica':False,'quarto':None,'fontes':{},'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False}
s1=dict(q,size=.62,chapter=6,semMusica=True,fontes={'canal':{'v':.15,'pan':.3,'lp':1500},'bica':{'v':.3,'pan':.3,'lp':1300,'tom':.7}})
s2=dict(q,size=.55,chapter=6,semMusica=True,quarto={'windTone':.1,'caverna':0}); ab=dict(q,size=1,chapter=5)
V=[0,'vol',1,1,1]; C=lambda t,k,p=0:[round(t,3),'play','cap6',1,k,p]; N=lambda t,e,p=0:[round(t,3),'nao',e,p,1,True]
S={}
d=[V,[0,'ambient',s1],[0,'scene','game'],[.5,'steps','stone',3,.6],C(2.2,'cartao'),[12,'ambient',s2],
 N(13,'crava'),N(13.03,'some'),[15,'play','recall',.3],N(15.02,'volta',.2),[15.55,'play','catch'],
 N(17,'crava'),N(17.03,'some'),[18.6,'play','recall',.3],N(18.62,'espera'),[19.15,'play','catch'],
 C(21,'s_corre',.1),C(21.85,'s_p2',.2),C(23.5,'b_corre',.2),C(24.35,'b_p2',.3),[24.38,'play','plateDown']]
S['faixa']={'secs':28,'ops':d}
A=[0,'ambient',s2]
S['nota']={'secs':12,'dry':True,'ops':[V,A,[0,'scene','game'],C(.3,'cartao')]}
S['grande']={'secs':3,'dry':True,'ops':[V,A,C(.3,'b_p2')]}
S['pequena']={'secs':3,'dry':True,'ops':[V,A,C(.3,'s_p2')]}
S['assobio']={'secs':2,'dry':True,'ops':[V,A,[.3,'play','recall',.3]]}
S['assobio_cheio']={'secs':2,'dry':True,'ops':[V,A,[.3,'play','recall']]}
S['volta_junto']={'secs':2.5,'dry':True,'ops':[V,A,[.3,'play','recall',.3],N(.32,'volta')]}
json.dump(S,open('f2.json','w'))
json.dump({'ida_volta':{'secs':95,'dry':True,'ops':[V,[0,'ambient',ab],[0,'scene','game'],[35,'ambient',s1|{'fontes':{}}],[60,'ambient',ab]]}},open('iv.json','w'))
