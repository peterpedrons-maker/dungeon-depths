exec(open('demo.py').read().split('# sair do')[0])
c,_=cena(20,.4,False,-14.0,40); q=[x for x in c['ops'] if x[0]>=0]
f=[x if x[1]!='ambient' else [0,'ambient',dict(amb,semMusica=False)] for x in q]
S={'regra':{'secs':40,'dry':True,'ops':f},'normal':{'secs':40,'dry':True,'ops':q},
 'placa':{'secs':4,'dry':True,'ops':B+[P(1,'plateDown',.7)]},'nota':{'secs':4,'dry':True,'ops':B+[[1,'volta','fileira',8,20]]},'porta':{'secs':5,'dry':True,'ops':B+[P(1,'door',1)]}}
json.dump(S,open('x.json','w'))
