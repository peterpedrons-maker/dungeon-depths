from lib import *
V=[0,'vol',1,0,1]; S={}
def um(k,s=2.6,sala=12,f=P,**q): S[k]={'secs':s,'dry':True,'ops':[V,amb(0,sala),f(.3,k,**q)]}
for i in range(5): S['p%d'%i]={'secs':2.4,'dry':True,'ops':[V,amb(0,11)]+[P(.3+.336*j,'anda%d%d'%(i,j%2)) for j in range(5)]}
S['p_tres']={'secs':3,'dry':True,'ops':[V,amb(0,11)]+sorted([P(.3+.336*j+.09*i,'anda%d%d'%(i,j%2)) for i in range(3) for j in range(7)],key=lambda q:q[0])}
S['p_jogador']={'secs':2.4,'dry':True,'ops':[V,amb(0,11),[.3,'steps','wet',4,.5]]}
for k in ['le11','maos','foi']: um(k,2.8,11)
for k in ['c5pagina','c5pano11','c5pedrinhas','c5tear','c5cuia']: um(k,2.4,11,L,v=.5)
for k in ['lousa','fresta','frestaFecha','larga','no','noL','paraP','paraL','tomba','vaozinho','boca','dadoAgua']: um(k,3.2)
for n in '1234': um('pega'+n,5)
for k,v in [('calha',.8),('calhaL',.6),('ressoa',.5),('ressoa',1)]: S['l_%s%s'%(k,v)]={'secs':3.5,'dry':True,'ops':[V,amb(0,12)]+[P(.3+.03*i,k,0,v) for i in range(100)]}
S['a_11']={'secs':7,'ops':[V,amb(0,11)]}; S['a_12']={'secs':7,'ops':[V,amb(0,12)]}; S['a_12gal']={'secs':9,'ops':[V,gal(0,1)]}
K=list(S); bota('s1.json',{k:S[k] for k in K[:18]}); bota('s2.json',{k:S[k] for k in K[18:]})
