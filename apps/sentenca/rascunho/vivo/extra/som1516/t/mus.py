from lib import *
a=lambda t,**k: amb(t,16,**k)
bota('m.json',{'mus5':{'secs':138,'ops':[[0,'vol',1,1,0],a(0),[0,'scene','game',0],[0,'musicTest',{'rest':200}]]}})
bota('m4.json',{'trans':{'secs':56,'ops':[[0,'vol',1,1,1],a(0),[0,'scene','game',0],[0,'musicTest',{'rest':8}],[14,'esc','sala',9],a(38,semMusica=True)]}})
