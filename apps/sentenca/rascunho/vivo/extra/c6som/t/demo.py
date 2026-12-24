import json
o=[[0,'vol',1,0,1]]; R=[]
nota=lambda t,s:R.append((t,s)); C=lambda t,k,p=0,v=1:o.append([round(t,3),'play','cap6',v,k,p])
N=lambda t,e,p=0,v=1,c=True:o.append([round(t,3),'nao',e,p,v,c])
def s1(t,agua,fr,k=1,pa=.3,pf=-.4):
    f={'canal':{'v':.25*agua*k,'pan':pa,'lp':1500 if k==1 else 500},'bica':{'v':.42*agua*k,'pan':pa,'lp':1300 if k==1 else 480,'tom':.7},'sopro':{'v':.4*fr,'pan':pf,'lp':900}}
    o.append([round(t,3),'ambient',{'wind':0,'size':.62,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6,'semMusica':True,'fontes':{a:b for a,b in f.items() if b['v']>.01}}])
ab={'wind':0,'size':1,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'semMusica':True,'fontes':{'queda':{'v':.12,'pan':.6,'lp':500}}}
o.append([0,'ambient',ab]); nota(0,'o abismo: o portao de pedra sobe de dentro da agua e trava em cima'); C(.8,'portao')
t=6.5; nota(t,'Sala 1: a agua entra com o jogador e some na trinca'); s1(t,1,.05); o.append([t+.3,'steps','wet',5,.6])
t=11.5; nota(t,'o dado bate na lamina lisa e quica: pedra nua'); o+=[[t,'nua',7.5],[t+.45,'nua',4],[t+.75,'nua',2.4]]
t=14; nota(t,'o dado se crava numa lamina, e ela deixa de ser'); o.append([t-.3,'play','throw']); N(t,'crava'); N(t+.03,'some')
t=16.2; nota(t,'atravessa; atras da lamina a agua quase some, quando ela volta a ser'); o.append([t,'steps','stone',4,.6]); o.append([t+2.6,'play','recall']); N(t+2.65,'volta',.2); s1(t+2.7,1,.1,.4)
t=21.5; nota(t,'o NAO na pedra da placa: ela para de pesar, a placa sobe, o contrapeso desce'); N(t,'crava'); N(t+.03,'some',0,1,False); o.append([t+.1,'play','plateUp']); C(t+.12,'contraDesce',.3)
t=24.5; nota(t,'recolhido com o eco: o eco fica segurando a riscada'); o+=[[t,'faceMark','echo'],[t,'echoBorn']]; N(t,'eco'); 
t=27; nota(t,'perto da fresta: o ar, e so ele'); s1(t,0,1); 
t=31.5; nota(t,'um eco passa, abafado, atravessa uma lamina, e se ouve melhor (bem baixo)'); s1(t-1,0,.12); o+=[[round(t+.62*i,3),'play','lugar4',[.35,.45,.6,.95,.85,.7,.3][i],'c6passo%s%d'%('MMMLLLM'[i],i%2),round(-.7+.22*i,2)] for i in range(7)]
t=36; nota(t,'Sala 2: quase nada; o dado bate numa frase CONFIRMADA e quica')
o.append([t,'ambient',{'wind':0,'size':.55,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6,'semMusica':True,'quarto':{'windTone':.1,'caverna':0}}]); o.append([t+1.5,'steps','stone',3,.6]); N(t+4,'conf'); o+=[[t+4.4,'nua',3]]
t=42; nota(t,'a calha pende para o outro lado'); C(t,'calha',.3)
t=44; nota(t,'a pedra pequena: cai na calha, corre, para em cima da lamina'); N(t,'crava',.2); N(t+.03,'some',.2); C(t+.46,'s_calha',.2); C(t+.5,'s_corre',.1); C(t+1.1,'s_topo',-.1)
t=47; nota(t,'a lamina deixa de ser e a pequena vira cunha dentro do vao'); N(t,'crava'); N(t+.03,'some'); C(t+.72,'s_vao')
t=49.2; nota(t,'o dado sai, a lamina quer voltar e nao pode: espera'); o.append([t-.05,'play','recall']); N(t,'espera')
t=52; nota(t,'a pedra grande: cai na calha, corre, cai na placa DOIS'); N(t,'crava',.2); N(t+.03,'some',.2); C(t+.46,'b_calha',.2); C(t+.5,'b_corre',.3); C(t+2.05,'b_p2',.4); o.append([t+2.08,'play','plateDown'])
t=57; nota(t,'lado a lado: a pequena cai; a grande cai'); C(t,'s_p2'); C(t+1.3,'b_p2')
t=60.5; nota(t,'a sala 2 quieta')
json.dump({'demo':{'secs':64.5,'ops':sorted(o,key=lambda q:q[0])}},open('demo.json','w'))
print('\n'.join('%d:%04.1f  %s'%(a//60,a%60,b) for a,b in R))
