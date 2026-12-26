from lib15 import *
V=2.6 # (só para a luz e o dado que corre; o tempo do jogo está em entaoRegra)
o=list(B); T=0; log=[]; porta=list(COM); f=1
def m(txt): log.append(('%d:%04.1f'%(T//60,T%60),txt))
def e(*op): o.append([r3(T)]+list(op))
def cap(k,v=1,p=0,d=0): o.append([r3(T+d),'play','cap6',round(v,2),k,p])
def pe(n,d=.5,t='stone'):
    global T; o.append([r3(T),'steps',t,n,d]); T+=n*d
def alt(h):
    global f; f=h; e('ambient',amb(h))
def troca(a,b,longe,p,preso=None):
    global porta
    k=ordem(porta,a,b)
    cap(('presa_' if preso in(a,b) else 'pedras_')+k,longe,p)
    if preso in(a,b): return
    i,j=porta.index(a),porta.index(b); porta[i],porta[j]=b,a
def arco(a,b,perto,longe,pp,preso=None): cap('arcoFala_'+ordem(porta,a,b),1,perto); troca(a,b,longe,pp,preso)
def volta(ate): # do 2º arco à laje
    global T
    alt(2.7); pe(7,.42,'stair'); alt(1); pe(2,.45)
def laje():
    global T; cap('lajeEscuta'); T+=.75
def luz(): # o pulso do ENTÃO, do 1º arco ao entaipado
    global T
    o.append([r3(T),'entao','parte',.3,0]); o.append([r3(T),'luz',.8,.3,-.4]); T+=.8; o.append([r3(T),'entao','chega',-.4,0])
# ── 1. entra; sobe e desce sem nada: a volta desfaz a ida
T=.6; m('entra; a laje cede, e nada'); pe(2); cap('lajeEscuta'); T+=1.0; pe(2)
m('passa o 1º arco, às escuras: ele não fala'); cap('arcoMudo',1,.1); pe(1); alt(2.2); pe(6,.45,'stair')
m('2º arco: diz TEMPO e SINO; as duas pedras trocam na porta, lá atrás'); arco('tempo','sino',.05,.75,-.75); T+=1.6; pe(3,.45,'stair'); alt(4.5); T+=1.4
m('desce por baixo do mesmo arco: a mesma troca, ao contrário'); pe(3,.42,'stair'); arco('tempo','sino',.05,.75,.6); T+=1.3; volta(0); cap('arcoMudo'); pe(1)
m('a laje: igual ao começo, e nada'); laje(); T+=1.6
# ── 2. os preparos
m('põe o Peso em cima de uma pedra da porta'); e('play','put',1); T+=1.6
m('acende a lamparina do 1º arco; a pedra escrita estala'); e('play','ignite',.8,'tocha'); e('fire',.35,.2); cap('folhaAcende_1',1.2,.2); T+=2.2
m('ENTÃO: o dado corre pelo chão polido até o arco entaipado'); e('entao','pousa',.3,0); T+=.8; e('entao','sai',.3,0); e('corre',.8,.3,-.4); T+=.8; e('entao','para',-.4,0); T+=1.6
# ── 3. a fila
m('1º arco: diz DIZER e TEMPO; a do Peso não sai'); arco('dizer','tempo',.1,1,-.3,'dizer'); luz()
m('o pulso chega: o arco entaipado diz TEMPO e ESCURO; as duas trocam'); arco('tempo','escuro',-.5,1,-.3); T+=1.5
pe(1); e('fire',.15,-.4); alt(2.2); pe(6,.45,'stair')
m('2º arco, que agora diz TEMPO e FOGO'); arco('tempo','fogo',.05,.75,-.75); T+=1.4; pe(2,.45,'stair'); alt(4.5); T+=.6
m('o NÃO crava-se no 2º arco; desce por baixo dele, calado'); e('nao','crava',0,.9,True); e('nao','some',0,.9,True); T+=1.6; pe(3,.42,'stair'); volta(0); e('fire',.35,.2); T+=.3
m('1º arco outra vez: a do Peso não sai; o pulso; ESCURO e TEMPO voltam ao contrário'); arco('dizer','tempo',.1,1,-.3,'dizer'); luz(); arco('tempo','escuro',-.5,1,-.3); T+=.56
m('a laje; e a porta desce para dentro do muro'); laje(); print(' '.join(porta)); e('play','door',1,'muro',0); e('play','solved'); T+=5
# ── 4. e a errada
m('(à parte) a laje com a porta errada: a recusa de sempre'); laje(); e('play','error',1); T+=3.6
fim=T
for l in log: print(*l)
# a parede que vira escada, com a música por cima
b=list(B); b.append([.2,'ambient',amb(1)])
for i in range(20): b+=[[r3(1+.4*i),'volta','fileira',i,20],[r3(1+.4*i),'play','cap6',1,'lance',round(-.8+.08*i,2)]]
b+=[[9,'volta','abre'],[9,'play','cap6',1,'fresta',.6],[9.3,'ambient',amb(1,True)]]
S={'puzzle':{'secs':round(fim+.5,2),'dry':False,'ops':o},'parede':{'secs':22,'dry':False,'ops':b},'parede_sem':{'secs':22,'dry':False,'ops':[q for q in b if q[1]!='play']}}
print('fim',fim); json.dump(S,open('d15.json','w'))
