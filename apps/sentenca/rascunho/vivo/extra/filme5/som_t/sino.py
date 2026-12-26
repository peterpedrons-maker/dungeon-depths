import json
B=[[0,'vol',.8,1,.8],[0,'ambient',{'chapter':6,'size':.8,'semMusica':True,'quiet':True,'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False}],[0,'scene','game']]
json.dump({'a5fora':{'secs':22,'dry':True,'ops':B+[[1,'play','sino',.55,'a5',.3]]},'a5cidade':{'secs':22,'dry':True,'ops':B+[[1,'play','sino',.9,'a5',.1]]},'a4fora':{'secs':22,'dry':True,'ops':B+[[1,'play','sino',.55,'a4',.3]]}},open('/tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/sino.json','w'))
