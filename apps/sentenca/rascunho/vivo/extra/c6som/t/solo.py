import json
V=[0,'vol',1,0,1]
s1={'wind':0,'size':.62,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6,'semMusica':True}
s2=dict(s1,size=.55,quarto={'windTone':.1,'caverna':0})
A=[0,'ambient',s1]; S={}
one=lambda k,ops,secs=2.6,dry=True:S.__setitem__(k,{'secs':secs,'dry':dry,'ops':[V,A]+ops})
for e in ('crava','some','volta','espera','conf','eco'): one('n_'+e,[[.3,'nao',e,0,1,True]])
one('n_somefrase',[[.3,'nao','some',0,1,False]])
one('n_crava_some',[[.3,'nao','crava',0,1,True],[.32,'nao','some',0,1,True]])
one('n_nua7',[[.3,'nua',7]]); one('n_nua3',[[.3,'nua',3]]); one('n_quique7',[[.3,'quique',7]])
for k in ('contraDesce','contraSobe','calha','s_corre','b_corre','s_calha','s_topo','s_vao','s_p2','b_calha','b_topo','b_p2'): one('c_'+k,[[.3,'play','cap6',1,k,0]])
one('c_portao',[[.3,'play','cap6',1,'portao',0]],6)
one('l_eco',[[.3,'play','lugar4',1,'c6eco',0]],5)
one('a_s1agua',[[0,'ambient',dict(s1,fontes={'canal':{'v':.25,'pan':0,'lp':1500},'bica':{'v':.42,'pan':0,'lp':1300,'tom':.7}})]],7,False)
one('a_s1fresta',[[0,'ambient',dict(s1,fontes={'sopro':{'v':.5,'pan':0,'lp':900}})]],7,False)
one('a_s1meio',[[0,'ambient',dict(s1,fontes={'bica':{'v':.1,'pan':.5,'lp':480,'tom':.7},'sopro':{'v':.05,'pan':-.5,'lp':500}})]],7,False)
one('a_s2',[[0,'ambient',s2]],7,False)
json.dump(S,open('solo.json','w'))
