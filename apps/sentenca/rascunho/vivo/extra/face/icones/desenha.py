# desenha os seis e grava o faceicon.ts (argumento: caminho de saida)
import sys
class G:
    def __init__(s): s.g=[['.']*24 for _ in range(24)]
    def p(s,x,y,c):
        if 0<=x<24 and 0<=y<24: s.g[y][x]=c
    def r(s,x0,y0,x1,y1,c):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): s.p(x,y,c)
    def art(s,x,y,rows):
        for j,r in enumerate(rows):
            for i,c in enumerate(r):
                if c==' ': continue
                s.p(x+i,y+j,c)
    def ink(s):  # contorno em volta de tudo (4 vizinhos)
        o=[r[:] for r in s.g]
        for y in range(24):
            for x in range(24):
                if s.g[y][x]!='.': continue
                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                    X,Y=x+dx,y+dy
                    if 0<=X<24 and 0<=Y<24 and s.g[Y][X] not in '.a': o[y][x]='a'
        s.g=o
    def rows(s): return [''.join(r) for r in s.g]
INK='#05040a'
# o dado: cubo visto de frente e um pouco de cima. L=luz b=aresta s=sombra k=corpo t=tampo e=olhos
def die(g,x,y,w=11,d=2,L='l',b='b',s='s',k='k',t='t',e='e'):
    for i in range(1,d+1):
        g.r(x+i,y-i,x+w-1+i,y-i,t)            # tampo
        g.r(x+w-1+i,y-i,x+w-1+i,y+w-1-i,s)    # lado
    g.r(x+d,y-d,x+w-1+d,y-d,b)
    g.r(x,y,x+w-1,y+w-1,k)
    g.r(x,y,x+w-1,y,L); g.r(x,y,x,y+w-1,L)
    g.r(x+w-1,y+1,x+w-1,y+w-1,b); g.r(x+1,y+w-1,x+w-1,y+w-1,b)
    m=y+w//2-1; h=(w-2-2)//4
    g.r(x+w//2-3,m,x+w//2-2,m+1,e); g.r(x+(w+1)//2+1,m,x+(w+1)//2+2,m+1,e)
I={}
# 1 eco
g=G()
die(g,1,3,10,2,'m','g','h','k','h','m')
for y in range(4,12):
    for x in range(2,10):
        if (x+y)%2 and g.g[y][x]=='k': g.p(x,y,'h')
g.ink()
F=G(); die(F,11,12,10,2); F.ink()
for y in range(24):
    for x in range(24):
        if F.g[y][x]!='.': g.g[y][x]=F.g[y][x]
I[1]=('eco: o dado e a copia dele, que fica atras',dict(a=INK,b='#5be7ff',l='#d2fbff',s='#2f93a8',k='#141a2c',t='#2f93a8',g='#3f9fb2',m='#62bccb',h='#235c6a',e='#d2fbff'),g)
# 2 peso
g=G()
def row(y,x0,x1,l=2,f=2,c='b'):
    g.r(x0,y,x1,y,c); g.r(x0,y,x0+l-1,y,'d'); g.p(x0,y,'l'); g.r(x1-f+1,y,x1,y,'s'); g.p(x1,y,'f')
for y,x0,x1 in((1,9,14),(2,8,15),(3,8,15),(4,8,15),(5,8,15),(6,9,14)): row(y,x0,x1)
g.r(8,1,15,1,'.'); g.r(9,1,14,1,'l'); g.r(10,3,13,4,'.'); g.r(10,2,13,2,'b')
for y in range(3,5): g.p(8,y,'l');g.p(9,y,'b');g.p(14,y,'b');g.p(15,y,'f')
g.r(7,7,16,7,'l'); g.r(14,7,16,7,'b')
for i,y in enumerate(range(8,20)):
    x0=6-(i+1)//3; row(y,x0,23-x0,3,3)
g.r(3,20,20,20,'s'); g.r(2,21,21,21,'f'); g.r(2,20,2,20,'l'); g.r(21,20,21,20,'f')
g.r(9,11,14,11,'g');g.r(9,12,14,12,'d')
g.r(8,15,15,15,'g');g.r(8,16,15,16,'d')
g.ink(); I[2]=('peso: o de ferro da balanca',dict(a=INK,l='#fffaf0',d='#d6d0c5',b='#a9a49b',s='#7c7973',f='#55534f',g='#383642'),g)
# 3 fogo: o desenho aprovado, com a borda da luz e a brasa
g=G()
import re
R=re.findall(r"'([^']{24})'",re.search(r'  3: \{.*?\n  \},\n',open('antes.ts').read(),re.S).group(0))
for y,r in enumerate(R):
    for x,c in enumerate(r):
        if c in 'bcde': g.p(x,y+1,c)
for x,y in((12,3),(11,4),(10,6),(9,7),(6,9),(5,10),(5,11),(4,12),(4,13),(4,14),(4,15)): 
    if g.g[y][x]!='.': g.p(x,y,'f')
for y in range(12,22):   # a sombra da borda direita
    xs=[x for x in range(24) if g.g[y][x]!='.']
    if xs: g.p(xs[-1],y,'s')
g.r(9,21,15,21,'s')
g.r(17,3,17,4,'c');g.p(19,7,'b');g.p(5,4,'b')
g.ink(); I[3]=('fogo: a chama',dict(a=INK,s='#9c2d18',b='#d6481c',f='#ff6a2a',c='#ff8a3d',d='#ffd36b',e='#fff6d2'),g)
# 4 troca
g=G()
g.art(1,1,[
'llllllllm',
'lmmmmmmmn',
'lmmmmmmmn',
'lmmmmmmmn',
'nnnnnnnnn',
'lllmlllln',
'mmmnlmmmn',
'mmmnlmmmn',
'mnnnnnnnn'])
g.art(14,14,[
'  bbbbb  ',
' bbbbbbs ',
'bbeebbbss',
'bbeebbbss',
'bbbbbbbss',
'bbbbbbbss',
'bbbbbbsss',
' bbbssss ',
'  sssss  '])
def arr(x,y): return (x,y)
A=set()
for x in range(12,19):
    A|={(x,4),(x,5)}
for y in range(4,9): A|={(17,y),(18,y)}
A.discard((18,4))
for i,y in enumerate((8,9,10)):
    for x in range(15+i,21-i): A.add((x,y))
for x,y in A: g.p(x,y,'w'); g.p(23-x,23-y,'w')
g.ink(); I[4]=('troca',dict(a=INK,b='#b18cff',s='#6f4fc0',e='#f6efff',l='#d9d2dc',m='#968ca0',n='#5c5468',w='#f6efff'),g)
# 5 deslizar
g=G()
die(g,10,5,11,2)
g.r(4,5,8,6,'s');g.r(6,5,8,6,'b')
g.r(1,9,8,10,'s');g.r(4,9,8,10,'b')
g.r(3,13,8,14,'s');g.r(6,13,8,14,'b')
g.r(1,17,22,17,'b');g.r(9,17,21,17,'l')
g.r(1,18,22,21,'t')
g.r(10,18,20,19,'s');g.r(12,20,18,20,'s')   # o dado no polido
for x in (3,6): g.p(x+1,18,'s');g.p(x,19,'s');g.p(x-1,20,'s')
g.ink(); I[5]=('deslizar: o dado correndo no chao polido',dict(a=INK,b='#7fffb0',l='#e2fff0',s='#46a271',k='#14202a',t='#235443',e='#e2fff0'),g)
# 6a de lado
def bricks(g,x0,y0,x1,y1):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            row=(y)//4; j=y%4
            off=0 if row%2 else 4
            c='m'
            if j==3 or (x+off)%8==7: c='n'
            elif j==0: c='l'
            g.p(x,y,c)
W1=['lllllnllllln','mmmmmnmmmmmn','nnnnnnnnnnnn','llnlllllnlll','mmnmmmmmnmmm','mmnmmmmmnmmm']
W2=['llnlllllnlll','mmnmmmmmnmmm','nnnnnnnnnnnn','lllllnllllln','mmmmmnmmmmmn','nnnnnnnnnnnn']
def muro(ys):
    g=G(); g.art(6,1,W1); g.art(6,17,W2); g.ink()
    for y in ys: g.p(6,y,'p');g.p(17,y,'p')
    return g
P6=dict(a=INK,b='#ff7fb0',p='#ff7fb0',k='#1d1428',l='#b9b0c2',m='#968ca0',n='#5c5468',w='#ffdceb')
g=muro(())
g.r(1,10,16,13,'b');g.r(1,10,16,10,'w')
for i in range(5): g.r(18+i,7+i,18+i,16-i,'b');g.p(18+i,7+i,'w')
g.r(17,10,17,13,'b');g.p(17,10,'w')
g.r(6,7,15,16,'a')
g.r(7,8,14,15,'k');g.r(7,8,14,8,'w');g.r(7,8,7,15,'w');g.r(14,9,14,15,'b');g.r(8,15,14,15,'b')
g.r(9,11,9,12,'w');g.r(12,11,12,12,'w')
g.ink()
I[6]=('atravessar: a parede some onde o dado esta cravado, e o caminho passa por ela',P6,g)
g=muro((8,15))
g.r(1,10,16,13,'b');g.r(1,10,16,10,'w')
for i in range(5): g.r(18+i,7+i,18+i,16-i,'b');g.p(18+i,7+i,'w')
g.r(17,10,17,13,'b');g.p(17,10,'w')
g.ink();I['6c']=('c',P6,g)
# 6b de frente
g=G()
bricks(g,1,1,22,22)
g.r(5,5,18,18,'.')
g.ink()
for i in (5,6,9,10,13,14,17,18):
    for a in (5,18): g.p(i,a,'p');g.p(a,i,'p')
die(g,7,10,8,2)
I['6b']=('b',dict(a=INK,b='#ff7fb0',l='#ffdceb',p='#ff7fb0',s='#a84a78',k='#1d1428',t='#6b3355',e='#ffdceb',m='#968ca0',n='#5c5468'),g)
import re
old=open('antes.ts').read()
def fire():
    m=re.search(r'  3: \{.*?\n  \},\n',old,re.S).group(0); return m
if len(sys.argv)>1:
    head=old[:old.index('  1: {')]
    s=head
    for n in range(1,7):
        nm,pal,g=I[sys.argv[2] if n==6 and len(sys.argv)>2 else n]; R=g.rows(); used=set(''.join(R))
        s+=f'  {n}: {{\n    // {nm}\n    pal: {{ '+', '.join(f"{k}: '{v}'" for k,v in pal.items() if k in used)+' },\n    rows: [\n'+''.join(f"      '{r}',\n" for r in R)+'    ],\n  },\n'
    s+='};\n'; open(sys.argv[1],'w').write(s)
