# Confere as contas do plano dos bichos (BICHOS.md): o total por elemento e o exemplo de evolução do Cobalto. Uso: python3 evolui.py
import random
EL={'Fogo':(4,7,4,1),'Água':(4,7,4,1),'Folha':(4,7,4,1),'Terra':(4,7,4,1),'Céu':(4,6,5,1),'Luz':(4,6,5,1)}
t=[sum(v[i] for v in EL.values()) for i in range(4)]; assert t==[24,40,26,6] and sum(t)+4==100 and all(sum(v)==16 for v in EL.values()); print('total',t,'+ 4 sem elemento = 100; desenhados 24, faltam 76')
# o Cobalto no nível 12, sem treino, e as formas dele: cada uma pede três ou quatro coisas
BASE=dict(vida=111,forca=32,defesa=24,rapidez=25,saber=23); PONTOS=33; MINIMO=.88
FORMAS={'Lazúli':dict(forca=48,rapidez=32,lutas=25),'Geadon':dict(defesa=42,vida=141,firme=1),'Aurelince':dict(saber=44,rapidez=33,laco=60),'Marulho':dict(forca=40,defesa=33,saber=32,agua=40)}
def nota(f,c): return sum(min(1,c[k]/v) for k,v in FORMAS[f].items())/len(FORMAS[f])   # a média do quanto já cumpriu de cada pedido
def ficha(p,**e): return {**{k:BASE[k]+p.get(k,0)*(3 if k=='vida' else 1) for k in BASE},**dict(lutas=30,firme=1,laco=40,agua=40),**e}
def vira(c): n,f=max((nota(f,c),f) for f in FORMAS); return f if n>=MINIMO else 'comum'
if __name__=='__main__':
    for n,p,e,quer in(('só Força',dict(forca=33),{},'Lazúli'),('Força e Rapidez',dict(forca=20,rapidez=13),{},'Lazúli'),('Defesa e Vida',dict(defesa=20,vida=13),{},'Geadon'),('Saber, com carinho',dict(saber=24,rapidez=9),dict(laco=70),'Aurelince'),('um pouco de tudo',dict(vida=3,forca=8,defesa=9,rapidez=4,saber=9),{},'Marulho'),('só Vida, sem cuidado',dict(vida=33),dict(agua=10,firme=0),'comum')):
        assert sum(p.values())==PONTOS; c=ficha(p,**e); print(n.ljust(22),vira(c).ljust(10),' · '.join(f'{f} {100*nota(f,c):.0f}%' for f in FORMAS)); assert vira(c)==quer,n
    random.seed(1); q={}
    for _ in range(20000):
        w=[random.random()**2 for _ in range(5)]; s=sum(w); c=ficha(dict(zip(BASE,[PONTOS*x/s for x in w])),laco=random.uniform(10,90),agua=random.uniform(5,60),firme=random.random()<.5,lutas=random.uniform(12,40)); k=vira(c); q[k]=q.get(k,0)+1
    print('treinando ao acaso:',{k:f'{v/200:.0f}%' for k,v in q.items()}); assert all(v>600 for v in q.values()) and len(q)==5
