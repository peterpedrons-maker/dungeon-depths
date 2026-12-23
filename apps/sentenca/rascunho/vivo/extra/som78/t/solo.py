from lib import *
S={}
for k in ['argola','solta','chega','letra0','letra1','laje','morre','pequena','pega','sai0','treme0','treme1','para0','para1','passa00','passa01','passa11','passa02','vao']:
    S['x_'+k]={'secs':2.6,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,7 if k in('argola','solta','chega','letra0','letra1','laje','morre','pequena','pega') else 8),P(.3,k)]}
for k,s in [('trilho',7),('trilhoP',7),('polida0',8),('polida1',8),('polida2',8)]: S['l_'+k]={'secs':2.2,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,s)]+corre(.3,1.4,k,0,0)}
for k,v in [('escPasso',.75),('c5lajeAbre',.9),('c5lajeFecha',.9),('c5seco',1)]: S['z_'+k]={'secs':3,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,8),P(.3,k,0,v,'lugar4')]}
for v in (.35,.7,1): S['z_ponto%d'%(v*100)]={'secs':2,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,8),P(.3,'ponto',0,v,'ecoFala')]}
S['z_anel']={'secs':2,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,8),P(.3,'anel',0,.8,'ecoFala')]}
S['z_po']={'secs':3,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,8),P(.3,'po',0,.9,'ecoFala')]}
S['a_7']={'secs':8,'ops':[[0,'vol',1,0,1],amb(0,7)]}
S['a_8sul']={'secs':8,'ops':[[0,'vol',1,0,1],amb(0,8,12)]}
S['a_8meio']={'secs':8,'ops':[[0,'vol',1,0,1],amb(0,8,7)]}
S['a_8norte']={'secs':8,'ops':[[0,'vol',1,0,1],amb(0,8,1.5)]}
S['a_passo']={'secs':3,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,8),[.5,'steps','stone',4,.55]]}
bota('t/solo.json',S)
