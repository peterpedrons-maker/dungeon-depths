from s56 import *
a5=ar5(1);a6=ar6()
for k in('c6sai','c6para','c6cruza','c6gente','c6canto'):solo(k,a5,L(.3,k),secs=4)
solo('escrita',a5,L(.3,'escrita',.4),secs=4)
solo('c6seco',a5,L(.3,'c6seco'),L(2,'c6seco'),secs=4)
solo('elevAbre',a5,C(.3,'elevAbre'),secs=4); solo('acham',a6,C(.3,'acham'),secs=5)
solo('passoL_4m',a6,*passos(.3,6,False,4,.2)); solo('passoM_8m',a6,*passos(.3,6,True,8,.2,laj=.6)); solo('passoMM_14m',a6,*passos(.3,6,True,14,.2,laj=.4))
r=lambda d,v:v*max(0,1-d/26)**1.2
solo('porta_10m',a6,*[L(.3+.58*i,'c6andaA',r(11,1.5)) for i in range(4)],*[L(.5+.68*i,'c6andaB',r(13,1.5)) for i in range(4)],secs=4)
v,t=viagem(.5,1,abre=True); solo('viagem',a5,*v,secs=t+3,dry=False)
v,t=viagem(.5,1,ouvinte=(36,3)); solo('vem_buscar',ar5(36),*v,secs=t+3,dry=False)
solo('fundo_s5',ar5(1),secs=22,dry=False); solo('fundo_alto',ar5(36),secs=22,dry=False)
solo('fundo_s6',ar6(.16*(1-4.5/12)**1.4),secs=22,dry=False); solo('fundo_s6_aberta',ar6(.32*(1-2/9)**1.4),secs=22,dry=False)
S={k:S[k] for k in ('viagem','c6sai','c6para','acham','fundo_alto','fundo_s6','fundo_s6_aberta')}
json.dump(S,open('solos.json','w'))
