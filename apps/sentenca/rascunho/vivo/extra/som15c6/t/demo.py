import json
r3=lambda t:round(t,3)
amb={'semMusica':True,'quiet':True,'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6,'fontes':{},'size':.8,'quarto':{'windTone':.03,'caverna':0,'verbLP':4800,'sizeK':1,'nearK':1,'shaft':.18,'shaftT':.1}}
B=[[0,'vol',1,1,1],[0,'ambient',amb],[0,'scene','game']]
P=lambda t,k,v=1,key='':[r3(t),'play',k,v]+([key] if key else [])
S={}
def cena(n,passo=.4,fala=True,T=7.0,fim=134):
    o=list(B)
    if fala: o+=[[.8,'steps','stone',6,.55],P(4.4,'altarPush')]
    o+=[P(T+1.8,'altarSlide'),P(T+5.2,'altarShut'),P(T+8.6,'altarOpen'),P(T+11.2,'recall'),P(T+11.7,'catch')]
    o+=[P(T+12.7+.1*i,'write') for i in range(5)]
    t=T+15.9
    for i in range(n): o.append([r3(t+passo*i),'volta','fileira',i,n])
    a=t+passo*n; o.append([r3(a),'volta','abre'])
    if fala: o+=[[a+6,'steps','stone',5,.55],[a+9,'steps','stair',10,.6],[a+34,'steps','stair',9,.6],[a+62,'steps','stone',8,.55]]
    return {'secs':fim,'dry':False,'ops':o},a
S['cena'],A=cena(20,fim=137)
for n,p in((12,.4),(16,.4),(20,.15)):
    c,_=cena(n,p,False,-14.0,24); c['ops']=[q for q in c['ops'] if q[0]>=0]; S[f'n{n}_{int(p*100)}']=c
so=dict(S['cena']); so['ops']=[q for q in so['ops'] if q[1] in('vol','ambient','scene','volta')]; so['dry']=True; S['so_musica']=so
print('abre em',A); json.dump(S,open('d.json','w'))
# sair do capítulo no meio (a 60 s); a fala da sala parada por 3 s no meio das fileiras (o jogo pausado)
b=[q for q in S['so_musica']['ops']]
S={k:S[k] for k in('cena','so_musica')}
c,_=cena(20,.4,False,-14.0,40); c['ops']=[q for q in c['ops'] if q[0]>=0]+[[20,'ambient',dict(amb,chapter=5)]]; c['dry']=True; S['sai']=c
c,_=cena(20,.4,False,-14.0,24); c['ops']=[[q[0]+(3 if q[0]>5 else 0)]+q[1:] for q in c['ops'] if q[0]>=0]; c['dry']=True; S['pausa']=c
json.dump(S,open('d.json','w'))
