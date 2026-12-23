from lib import *
S={}
for k,d in (('sul',12),('meio',7),('norte',1.5)): S['a_8'+k]={'secs':6,'ops':[[0,'vol',1,0,1],amb(0,8,d)]}
S['a_passo']={'secs':3,'dry':True,'ops':[[0,'vol',1,0,1],amb(0,8),[.5,'steps','stone',4,.55]]}
# a cena, so a musica: tema 'perto' 0-9 s, 'calado' 9-28,3 (vira 1,6 s antes do 1o passo), e a volta
S['mus']={'secs':44,'ops':[[0,'vol',1,.75,0],amb(0,8),[.1,'esc','perto',8.9],[9,'esc','calado',19.3]]}
bota('m1.json',S)
