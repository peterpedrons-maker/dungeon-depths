from lib import *
V=[0,'vol',1,0,1]; S={}
def um(k,s=3.4,sala=14,f=P,**q): S[k]={'secs':s,'dry':True,'ops':[V,amb(0,sala),f(.3,k,**q)]}
for k in ['senta13','curva13','lago13','sobe13','eleSenta13','conta13','corta13','risco13','punho13','nicho13']: um(k,5 if k=='risco13' else 3.4)
for k in ['desfaz14','pira14','acende14','apaga14','corda14','naLenha14','noFogo14','naCinza14','naPedra14','palavra14','fogo14','pequena','vaozinho']: um(k)
for k in ['corpo13','rego13','ar13']:
    for v in (.45,.85,1.15): S['l_%s_%s'%(k,v)]={'secs':3,'dry':True,'ops':[V,amb(0,14)]+[P(.2+.03*i,k,0,v) for i in range(95)]}
S['l_ele13']={'secs':3,'dry':True,'ops':[V,amb(0,14)]+[P(.2+.03*i,'ele13',0,.75) for i in range(95)]}
S['l_todos']={'secs':3,'dry':True,'ops':[V,amb(0,14)]+[P(.2+.03*i,k,0,v) for i in range(95) for k,v in (('corpo13',.85),('rego13',.64),('ar13',.6))]}
S['a_boca']={'secs':8,'ops':[V,amb(0,13)]}; S['a_queda']={'secs':8,'ops':[V,amb(0,13,(0,7.2,-24.5))]}; S['a_lago']={'secs':8,'ops':[V,amb(0,13,(-2,2,-11))]}; S['a_14']={'secs':8,'ops':[V,amb(0,14)]}
K=list(S); bota('s1.json',{k:S[k] for k in K[:19]}); bota('s2.json',{k:S[k] for k in K[19:]})
