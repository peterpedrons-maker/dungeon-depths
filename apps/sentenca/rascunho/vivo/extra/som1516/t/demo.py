from lib import *
S=json.load(open('passos.json')); o=[[0,'vol',1,0,1]]; R=[]
nota=lambda t,s:R.append((round(t,2),s)); X=lambda t,n,v=1,key='',pan=0:o.append([round(t,3),'play',n,v,key,pan])
o.append(amb(0,15)); nota(0,'SALA 15: o ar'); 
t=1.6; nota(t,'desce do patamar: pedra, degraus, e os pes na agua'); o+=[[t,'steps','stone',2,.55],[t+1.1,'steps','stair',4,.55],[t+3.3,'steps','raso',8,.6]]
t=9.6; nota(t,'uma gota'); o.append(L(t,'c5gota15',.4))
t=13.4; nota(t,'a Troca entre duas casas: em cima, e depois no reflexo'); o+=[[t-1.1,'troca','marca',-.3],[t,'troca','troca',-.3,.3],P(t,'fundo15',.3)]
t=17.6; nota(t,'com o nicho que so existe em cima: so em cima'); o+=[[t-1.1,'troca','marca',.4],[t,'troca','troca',.4,-.1]]
t=21.4; nota(t,'com o que so existe no reflexo: so la embaixo'); o+=[[t-1.1,'troca','marca',.4],[t,'troca','troca',.4,-.1,True]]
t=25.2; nota(t,'a Casa recusa'); X(t,'error')
t=28.8; nota(t,'o dado cai na agua'); o+=[[t,'play','throw',.6],[t+.75,'quique',4.2],P(t+.75,'dado15'),[t+1.2,'quique',1.8]]
t=32; nota(t,'a constelacao se fecha, e o nicho da gema se abre'); o.append(P(t,'estrelas15')); X(t+.7,'secret'); o.append(P(t+.7,'vaozinho'))
t=37; nota(t,'a gema'); X(t,'gem')
t=41.5; o.append(amb(t,16)); nota(t,'SALA 16: o dado para numa placa lisa, e a palavra fica nela; e em outra'); o+=[[t+.2,'quique',3.2],P(t+.9,'placa16',-.4),[t+2.6,'quique',3.2],P(t+3.3,'placa16',.1)]
xs=[-.6,-.43,-.26,-.09,.09,.26,.43,.6]
def le(t,ps):
    o.extend([P(t,'alavanca',-.7),P(t,'solta16',-.7)]); t+=1.6
    for k,(i,a,b) in enumerate(ps):
        q=t+.5*(k+1); o.append(P(q,a,xs[i],.8)); 
        if b: o.append(P(q,b,.25))
    return t+.5*len(ps)
t=47; nota(t,'a alavanca; a luz le quatro palavras e morre numa placa lisa; a Casa recusa'); e=le(t,S['erro']); X(e+1.6,'error')
t=e+5.4; nota(t,'a alavanca; a luz le as oito placas'); c0=t; e=le(t,S['certo'])
NM={'chama16':'uma chama acende','apagam16':'a linha se apaga','troca16':'duas linhas trocam de chamas','iguala16':'uma linha fica igual a de cima','barra16':'a barra passa para a linha seguinte','denovo16':'DE NOVO: a luz volta ao comeco'}
visto=set()
for k,(i,a,b) in enumerate(S['certo']):
    for w in (a,b):
        if w in NM and w not in visto: visto.add(w); nota(c0+1.6+.5*(k+1),NM[w])
o.append(P(e,'chega16',.3)); t=e+1.4; nota(t,'a porta das cinco linhas desce'); o.append(P(t,'laje16',.2))
t+=6; nota(t,'o altar racha, a pedra e empurrada'); X(t,'altarCrack'); X(t+2,'altarPush')
t+=4.2; nota(t,'o ritual de sempre; as notas dele agora descem'); X(t+1.8,'altarSlide'); X(t+5.2,'altarShut'); nota(t+6.1,'a face nova'); X(t+6.1,'altarGlow',1,'f6'); X(t+8.6,'altarOpen')
t+=13.2; nota(t,'o elevador de pedra sai'); o.append(P(t,'elevSai16')); y=0; u=0; dt=.03; meio=False; VEL=2
while y<24:
    ant=y; y=min(24,y+dt*max(.25,VEL*min(1,(y+.12)/1.2,(24-y+.05)/1.2))); a=round(min(1,(y-ant)/(dt*VEL)),2); o+=[P(t+u,'elev16',0,a),P(t+u,'elevPedra16',0,a)]
    if ant<19<=y: nota(t+u,'la em cima, a laje do corredor sai do caminho'); o.append(P(t+u,'corredor16',-.4))
    u+=dt
    if 24-y<.004: break
nota(t+u,'o elevador para'); o.append(P(t+u,'elevPara16')); fim=t+u+4
json.dump(R,open('notas.json','w')); bota('demo.json',{'demo':{'secs':round(fim,1),'ops':sorted(o,key=lambda q:q[0])}})
print('total',round(fim,1)); [print('%d:%02d  %s'%(q[0]//60,q[0]%60,q[1])) for q in R]
