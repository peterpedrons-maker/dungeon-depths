from lib import *
S={}; V=[0,'vol',1,0,1]
for k in ['dente0','dente1','dente3','cai0','cai3','alavancaRelogio','alavancaSobe','lajeNicho']: S['r_'+k]={'secs':2.8,'dry':True,'ops':[V,amb(0,9),P(.3,k)]}
S['r_dentebaixo']={'secs':2,'dry':True,'ops':[V,amb(0,9),P(.3,'dente0',0,.4)]}
for k in ['c5forte','c5fraco','c5lustra']: S['s_'+k]={'secs':7,'dry':True,'ops':[V,amb(0,9),L(.3,k,0,.7)]}
S['t_murmura4']={'secs':3.4,'dry':True,'ops':[V,amb(0,10)]+[L(.3+.45*i,'c5murmura') for i in range(4)]}
S['t_murmuraEscreve']={'secs':2.4,'dry':True,'ops':[V,amb(0,10),L(.3,'c5murmuraEscreve')]}
S['t_ponto3']={'secs':2.2,'dry':True,'ops':[V,amb(0,10)]+[L(.3+.35*i,'c5gizPonto',0,.8) for i in range(3)]}
S['t_curva6']={'secs':4.6,'dry':True,'ops':[V,amb(0,10)]+[L(.3+.55*i,'c5gizCurva') for i in range(6)]}
for k in ['c5manga','c5mangaLonga','c5pano','c5gizPousa','c5maoNoGiz']: S['t_'+k]={'secs':2.8,'dry':True,'ops':[V,amb(0,10),L(.3,k)]}
S['t_assento']={'secs':3,'dry':True,'ops':[V,amb(0,10)]+[L(.3+.03*i,'c5assento',0,min(1,i/12,(66-i)/12)) for i in range(66)]}
S['a_9']={'secs':8,'ops':[V,amb(0,9)]}
S['a_10']={'secs':8,'ops':[V,amb(0,10)]}
S['a_passo']={'secs':3,'dry':True,'ops':[V,amb(0,9),[.5,'steps','stone',4,.55]]}
S['a_chega']={'secs':2,'dry':True,'ops':[V,amb(0,9),[.3,'entao','chega',0,0]]}
bota('solo.json',S)
