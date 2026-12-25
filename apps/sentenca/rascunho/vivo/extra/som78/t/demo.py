from lib import *
P=lambda t,n,g=.6:[t,'steps','stone',n,g]
o=[V,[0,'ambient',a7],G,[0,'fire',.12,-.35],P(.5,4),L(4,'c6ferroFrio',1,-.3)]
m=lambda n,t:print(n,int(t//60),round(t%60,1))
t=5.5;m('1a leitura (sozinha)',t);q,t=le(t,(),[(0,1),(2,1)],[0,2],[0,2],[(0,'leiNaPorta'),(2,'leiNaPorta')]);o+=q
t+=1.5;m('risca QUEBRAR',t);o+=[[r3(t),'nao','crava',.25,1,False],[r3(t+.03),'nao','some',.25,1,False]]
t+=2.2;m('alavanca, 2 caladas',t);o.append(C(t,'leiPuxa',1,.1));q,t=le(t,(1,2),[(0,1),(2,1)],[],[0,2],[(0,'leiNaPorta'),(2,'leiNaPorta')]);o+=q
t+=1.2;m('alavanca outra vez: rola',t);o.append(C(t,'leiPuxa',1,.1));q,t=le(t,(1,2),[(0,0),(2,0)],[],[0,2],[(0,'leiNaPorta'),(2,'leiNaPorta')])
for k in(0,1):q.append(C(q[0][0]+.4+.12*k+.68,'leiRola',1,PZ[2*k]))
o+=q
t+=2;m('S8 porta',t);s=t;o+=[[s,'ambient',a8],[s,'fire',0,0]]
o+=[P(s+1.2,5),P(s+7,4)]
giz=[] # (t0,t1,d,livre,pan)
def dela(t0,t1,d,l,pan):
    t=t0;n=0
    while t<t1:
        o.append(L(t,'c6gizL' if l else 'c6gizM',dist(d),pan) if d>=4.5 else L(t,'c5gizPonto',.8,pan)); n+=1; t+=.35+(.85 if n%6==0 else 0)
dela(s,s+9,19,False,-.1)
k=s+9.6;m('Contador vira',k);dela(s+9,k+31.5,16.7,True,-.35)
pc=.05
t=k+.8;o.append(E(t,'po',.9,pc));t+=1.2;m('a cabeca vira palavra',t)
for i in range(4):
    o+=[E(t+.17*j,'ponto',.9,pc) for j in range(4)]; o.append(L(t+.9,'c6traco',.9,pc-.15)); t+=1.2
t+=2.6;m('dedos',t)
for i in range(5):o.append(L(t,'c6dedo',.9,pc+.1));t+=.8
m('peito',t);o.append(L(t,'c6peito',.9,pc));t+=2.2;m('fecha',t);o+=[L(t,'c6maoFecha',.9,pc),E(t+.5,'anel',.9,pc)];t+=1.8
m('aponta',t);o.append(L(t,'c6braco',.9,pc-.1));t+=5;o.append(L(t,'c6baixa',.9,pc));print('fim dele',t-k)
w=t+1.5;dela(k+31.5,w+1.5,14,True,-.2) if w+1.5>k+31.5 else None
m('anda ate ela',w);o.append(P(w,14,.55));dela(max(w+1.5,k+31.5),w+3.5,10,True,-.1);dela(w+3.5,w+5.2,7,True,0);dela(w+5.2,w+7.6,4.2,True,0)
t=w+8;m('para',t);o.append(L(t,'c6pano',1,-.1))
t+=5;m('le',t);o+=[L(t+.45*i,'c5murmura',1,-.1) for i in range(3)];t+=1.35+2.4;m('responde',t)
for i in range(12):o.append(L(t+.35*i,'c5gizPonto',.8,.1))
t+=6;m('afasta',t);o.append(P(t,4));t+=3.2;m('o ponto',t);o.append(L(t,'c6pano',.8,-.05));t+=.8;o.append(L(t,'c5gizCurva',1,-.05));t+=1.6;o.append(L(t,'c6gizCalca',1,-.05));t+=1.4;o.append(L(t,'c6capuz',1,-.1));t+=2.4
m('volta as fileiras',t);dela(t,t+5,7,True,-.1);t+=5.5;m('foram-se',t);o.append(L(t+2,'c6lencol',1,.3));t+=5;m('fim',t)
json.dump({'faixa':{'secs':t,'ops':sorted(o,key=lambda q:q[0])}},open('demo.json','w'))
S['faixa']={'secs':t,'ops':sorted(o,key=lambda q:q[0])}
a=a8;tk=lambda k,v,n=9:[L(.3+.35*i,k,v) for i in range(n)]
solo('giz_6m',a8,*tk('c6gizL',dist(6)),secs=4);solo('giz_17L',a8,*tk('c6gizL',dist(17)),secs=4);solo('giz_porta',a8,*tk('c6gizM',dist(19)),secs=4)
for k in('leiPuxa','leiLe_0','leiLe_4','leiMuda_1','leiFecha_1','leiAbre_1','leiQuebra','leiVem','leiNaPorta','leiNaPlaca','leiRola'):solo(k,a7,C(.3,k),secs=2.5)
for k in('c6braco','c6capuz','c6gizCalca','c6lencol','c5gizCurva'):solo(k,a8,L(.3,k),secs=2.5)
solo('ponto',a8,E(.3,'ponto'),secs=2);solo('po',a8,E(.3,'po'),secs=3)
solo('fundo7',a7,secs=20,dry=False); solo('fundo8',a8,secs=20,dry=False)
json.dump(S if __import__('sys').argv[1:]==[] else {'faixa':S['faixa']},open('d.json' if __import__('sys').argv[1:]==[] else 'f.json','w'))
