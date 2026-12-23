# os pedidos de gravação: os tempos são os das salas (a luz a 2,5 m/s), os lados e a distância saem das mesmas contas do motor (scene.ts, engine/ambience.ts)
import json,math,re,sys
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def sala(f): return json.loads(re.search(r'\nconst SALA = (.*?); // fim da SALA',open(R+f).read(),re.S).group(1))
S1,S2=sala('c5pedramolhada.ts'),sala('c5escorregao.ts')
V=2.5
def pan(x,z,o): # o = (x, z, yaw)
    dx,dz=x-o[0],z-o[1]; d=math.hypot(dx,dz)
    return 0 if d<.3 else round(max(-1,min(1,(dx*math.cos(o[2])-dz*math.sin(o[2]))/d))*min(1,d/1.5),2)
def fontes(F,o,ey=1.6):
    out={}
    for f in F:
        q=list(f['p'])
        if 'ate' in f:
            u=[b-a for a,b in zip(q,f['ate'])]; n=sum(c*c for c in u); k=max(0,min(1,sum((e-a)*c for e,a,c in zip((o[0],ey,o[1]),q,u))/n)); q=[a+c*k for a,c in zip(q,u)]
        near=max(0,1-math.dist(q,(o[0],ey,o[1]))/f['r']); v=f['v']*near**1.4
        if v<.01 or out.get(f['s'],{'v':0})['v']>=v: continue
        out[f['s']]={'v':round(v,4),'pan':pan(q[0],q[2],o),'lp':f['lp']}
    return out
F1=[dict(s='canal',p=(-7.05,0,-16),ate=(-7.05,0,-1.05),r=8,v=.8,lp=2600),dict(s='canal',p=(-7.05,0,-1.05),ate=(-1,0,-1.05),r=8,v=.8,lp=2600),dict(s='queda',p=(14.5,-8,10),r=44,v=.35,lp=340)]
F2=[dict(s='queda',p=(-4,-8,10),r=34,v=.42,lp=420)]
def amb(t,F,o,size,ch=5): return [t,'ambient',{'wind':0,'size':size,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':ch,'fontes':fontes(F,o)}]
def P(S,i): return next(p for p in S['paradas'] if p['id']==i)
def desliza(S,ids,o,t,pausa=.35):
    ops=[[t,'entao','pousa',pan(*P(S,ids[0])['p'],o)]]; t+=.7
    for a,b in zip(ids,ids[1:]):
        pa,pb=P(S,a)['p'],P(S,b)['p']; d=math.dist(pa,pb)/V; x,y=pan(*pa,o),pan(*pb,o)
        ops+=[[t,'entao','sai',x],[t,'corre',round(d,3),x,y],[round(t+d,3),'entao','para',y]]; t+=d+pausa
    return ops,t
def cadeia(S,rastros,o,t,chave,lig=()): # rastros = [(ids, r)]; uma peça de estado só acontece uma vez
    ev=[]
    for ids,r in rastros:
        s=t
        for a,b in zip(ids,ids[1:]):
            pa,pb=P(S,a),P(S,b); d=math.dist(pa['p'],pb['p'])/V; ev.append((s,d,pa,pb,r)); s+=d
    ops=[[t,'entao','parte',pan(*P(S,rastros[0][0][0])['p'],o),rastros[0][1]]]; fim=max(e[0]+e[1] for e in ev)
    ops.append([t,'luz',round(fim-t,3),0,0])
    for s,d,pa,pb,r in ev:
        z=round(s+d,3); x=pan(*pb['p'],o)
        if pb['tipo']=='marco': ops.append([z,'entao','passa',x,r])
        else:
            q=pb.get('braseiro') or pb['p']; ops+=[[z,'entao','chega',x,r],[z,'play','cap5',1,chave,pan(*q,o)]]
    return ops,fim
O1=(-2.2,-12.2,math.pi); O2=(-4,-9,-math.pi/2) # s1: ao pé da alavanca, olhando para o sul; s2: do pé do patamar, olhando para o leste
silencio=[0,'ambient',{'wind':0,'size':.6,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':5,'quarto':{'dripBase':0,'trickle':0,'air':0,'caverna':0,'windTone':0}}]
vol=[0,'vol',1,1,1]
if __name__=='__main__':
    med={}
    um=lambda *op: {'secs':2.6,'dry':True,'ops':[vol,silencio,*op]}
    for e in ('pousa','sai','para','nao','parte','passa','chega','apaga'): med['e_'+e]=um([.5,'entao',e,0,0])
    med['e_chegaEco']=um([.5,'entao','chega',0,1])
    med['corre']=um([.5,'corre',1.2,0,0]); med['luz']=um([.5,'luz',1.5,0,0])
    for k in ('alavanca','brasa','palavra','portao','pedra'): med['k_'+k]=um([.3,'play','cap5',1,k,0])
    med['r_porta']=um([.3,'play','door']); med['r_passo']=um([.5,'steps','wet',1,1]); med['r_placa']=um([.3,'play','plateDown']); med['r_troca']=um([.5,'troca','marca',0,0]); med['r_quique']=um([.5,'sample','bounce1',.5,1,.2])
    med['a_s1agua']={'secs':14,'ops':[vol,amb(0,F1,(-5.6,-11,math.pi),.6)]}
    med['a_s1meio']={'secs':14,'ops':[vol,amb(0,F1,(2,-12,math.pi),.6)]}
    med['a_s2']={'secs':14,'ops':[vol,amb(0,F2,(-4,-9,-math.pi/2),.68)]}
    med['a_s2sul']={'secs':14,'ops':[vol,amb(0,F2,(0,-1.5,math.pi),.68)]}
    med['a_c4']={'secs':14,'ops':[vol,amb(0,[],(0,0,0),.65,4)]}
    med['a_musica']={'secs':30,'ops':[[0,'vol',1,1,0],amb(0,[],(0,0,0),.65,4),[0,'scene','game',0]]}
    json.dump(med,open(sys.argv[1],'w'))
    m2={}
    v0=[0,'vol',1,0,1]
    for k in list(med):
        if k.startswith('a_') and k!='a_musica': m2[k]=med[k]; m2[k]['ops'][0]=v0
    ops,_=cadeia(S1,[(S1['solucao'][0],0)],O1,1,'brasa'); m2['cad_s1']={'secs':12,'dry':True,'ops':[v0,silencio,*ops]}
    ops,_=cadeia(S2,[(S2['solucao'][0],1),(S2['solucao'][1],0)],O2,1,'palavra'); m2['cad_s2']={'secs':12,'dry':True,'ops':[v0,silencio,*ops]}
    ops,_=desliza(S1,['L','N','B3','m2','m6'],O1,.5); m2['gesto']={'secs':8,'dry':True,'ops':[v0,silencio,*ops]}
    print([ (o[0],o[2],o[3]) for o in m2['cad_s2']['ops'] if o[1]=='entao'])
    json.dump(m2,open('med2.json','w'))
