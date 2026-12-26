from lib15 import *
solo('ida',C(1,'pedras_3_4')) ; solo('volta',C(1,'pedras_4_3')); solo('escuro_tempo',C(1,'pedras_0_3')); solo('fala',C(1,'arcoFala_4_3')); solo('presa',C(1,'presa_2_3'))
solo('mudo',C(1,'arcoMudo')); solo('laje',C(1,'lajeEscuta')); solo('lance',C(1,'lance')); solo('fresta',C(1,'fresta')); solo('porta',[1,'play','door',1,'muro',0],secs=6)
solo('alto',[1,'play','lugar4',1,'c6alto',-.4]); solo('sino_sino',C(1,'pedras_4_4'));solo('volta_far',C(1,'pedras_4_3',.7),secs=4)
json.dump(S,open('s15.json','w'))
