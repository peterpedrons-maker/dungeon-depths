from s56 import *
a6=ar6(.05)
solo('porta',a6,*[L(.3+.58*i,'c6andaA',1.1) for i in range(5)],*[L(.5+.68*i,'c6andaB',.8) for i in range(4)],secs=4)
solo('fundo_s6',ar6(.1*(1-4.5/12)**1.4),secs=22,dry=False); solo('fundo_s6_aberta',ar6(.2*(1-2/9)**1.4),secs=22,dry=False)
S['faixa']=json.load(open('demo.json'))['faixa']
json.dump(S,open('sol3.json','w'))
