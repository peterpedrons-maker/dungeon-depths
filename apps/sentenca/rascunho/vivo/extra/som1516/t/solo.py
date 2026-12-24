from lib import *
V=[0,'vol',1,0,1]; S={}
def um(k,s=3.4,sala=16,f=P,**q): S[k]={'secs':s,'dry':True,'ops':[V,amb(0,sala),f(.3,k,**q)]}
for k in ['fundo15','dado15','estrelas15']: um(k,4,15)
um('c5gota15',4,15,L)
for k in ['placa16','solta16','le16','denovo16','chama16','apagam16','troca16','iguala16','barra16','chega16','laje16','elevSai16','elevPara16','corredor16','pequena','alavanca','le11','letra1']: um(k,4.5 if k in('laje16','elevSai16') else 3.4)
S['r_door']={'secs':4.5,'dry':True,'ops':[V,amb(0,16),P(.3,'',0,1,'door')]}
S['r_troca']={'secs':3,'dry':True,'ops':[V,amb(0,15),[.3,'troca','troca',-.3,.3]]}
S['r_trocaFundo']={'secs':3,'dry':True,'ops':[V,amb(0,15),[.3,'troca','troca',-.3,.3,True]]}
for k in ('raso','stone','water'): S['p_'+k]={'secs':3.2,'dry':True,'ops':[V,amb(0,15),[.3,'steps',k,4,.55]]}
for k in ('orbe16','elev16','elevPedra16'): S['l_'+k]={'secs':3,'dry':True,'ops':[V,amb(0,16)]+[P(.2+.03*i,k) for i in range(95)]}
S['a_15']={'secs':8,'ops':[V,amb(0,15)]}; S['a_16']={'secs':8,'ops':[V,amb(0,16)]}
K=list(S); bota('s1.json',{k:S[k] for k in K[:17]}); bota('s2.json',{k:S[k] for k in K[17:]})
