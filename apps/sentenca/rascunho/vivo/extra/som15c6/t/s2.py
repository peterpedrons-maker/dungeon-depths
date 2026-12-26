from lib15 import *
solo('comum',[1,'play','door',1],[1,'play','solved'],secs=6); solo('muro',[1,'play','door',1,'muro',0],[1,'play','solved'],secs=6)
json.dump(S,open('s2.json','w'))
