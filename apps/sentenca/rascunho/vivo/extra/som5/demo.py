import json,math
from roteiro import *
v0=[0,'vol',1,0,1]; D={}
def anda(F,ps,t0,t1,size,yaw): # o jogador anda de ps[0] a ps[1]: o lugar a cada 0,25 s e os passos na pedra molhada
    ops=[]; t=t0
    while t<=t1:
        k=(t-t0)/(t1-t0); o=(ps[0][0]+(ps[1][0]-ps[0][0])*k,ps[0][1]+(ps[1][1]-ps[0][1])*k,yaw); ops.append(amb(round(t,2),F,o,size)); t+=.25
    return ops+[[t0+.2,'steps','wet',int((t1-t0-.2)/.52),.52]]
A=S1['alavanca']
# 1 · o gesto, na s1: três passos, o dado assenta, três empurrões, um que não sai, o recolher
ops,t=desliza(S1,['L','N','B3','m2'],O1,2.0)
D['1gesto']={'secs':round(t+3.4,2),'ops':[v0,amb(0,F1,O1,.6),[.3,'steps','wet',3,.52],*ops,[t+.3,'entao','nao',pan(*P(S1,'m2')['p'],O1)],[t+1.6,'entao','apaga',pan(*P(S1,'m2')['p'],O1)]]}
# 2 · a s1: a alavanca, a cadeia da solução, o portão e a porta
ops,f=cadeia(S1,[(S1['solucao'][0],0)],O1,.6,'brasa'); oP=(-5.65,-10.2,math.pi)
D['2s1']={'secs':round(f+4.6,2),'ops':[v0,amb(0,F1,O1,.6),[.6,'play','cap5',1,'alavanca',pan(*A,O1)],*ops,amb(f+.6,F1,oP,.6),[f+1.2,'play','cap5',1,'portao',0],[f+1.2,'play','door'],[f+1.25,'play','solved']]}
# 3 · a s2: os dois rastros ao mesmo tempo, a pedra e a porta
ops,f=cadeia(S2,[(S2['solucao'][0],1),(S2['solucao'][1],0)],O2,.6,'palavra'); oQ=(3.6,-14,-math.pi/2)
D['3s2']={'secs':round(f+6,2),'ops':[v0,amb(0,F2,O2,.68),[.6,'play','cap5',1,'alavanca',pan(*S2['alavanca'],O2)],*ops,amb(f+.6,F2,oQ,.68),[f+1.2,'play','cap5',1,'pedra',0],[f+1.25,'play','solved'],[f+2.8,'play','door']]}
# 4 · o lugar: do meio da s1 até o sulco d'água
D['4lugar']={'secs':8,'ops':[v0,*anda(F1,((1,-12),(-6,-12)),0,6,.6,math.pi/2)]}
json.dump(D,open('demo.json','w')); print({k:d['secs'] for k,d in D.items()},sum(d['secs'] for d in D.values()))
