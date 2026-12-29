import numpy as np, json, mmap, time, sys
t=time.time(); f=open(sys.argv[1],'rb'); m=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ)
def seg(k):
    i=m.find(b'"'+k+b'":['); a=i+len(k)+4; return a, m.find(b']',a)
a,b=seg(b'nodes'); N=np.fromstring(m[a:b],dtype=np.int64,sep=',').reshape(-1,6)
a,b=seg(b'edges'); E=np.fromstring(m[a:b],dtype=np.int64,sep=',').reshape(-1,3)
i=m.find(b'"strings":['); S=json.loads(m[i+10:m.rfind(b'}')].decode('utf8','replace'),strict=False)
print('lido',round(time.time()-t),len(N),len(E))
ini=np.concatenate([[0],np.cumsum(N[:,4])]); de=np.repeat(np.arange(len(N)),N[:,4]); pa=E[:,2]//6
# largura a partir da raiz, sem as fracas
import collections
fort=E[:,0]!=6
nome_int=(E[:,0]==3)
pai=np.full(len(N),-1,np.int64); via=np.full(len(N),-1,np.int64); pai[0]=0; fr=np.array([0])
while len(fr):
    c=ini[fr+1]-ini[fr]; tot=int(c.sum())
    if not tot: break
    ei=np.repeat(ini[fr]-np.concatenate([[0],np.cumsum(c)[:-1]]),c)+np.arange(tot)
    ei=ei[fort[ei]]; to=pa[ei]; ok=pai[to]<0; ei=ei[ok]; to=to[ok]; u,ix=np.unique(to,return_index=True)
    pai[u]=de[ei[ix]]; via[u]=ei[ix]; fr=u
print('andado',round(time.time()-t))
T=['context','element','property','internal','hidden','shortcut','weak']
strs={i:s for i,s in enumerate(S) if s.startswith('MORTA_')}
alvo=[n for n in np.nonzero(np.isin(N[:,1],list(strs)))[0] if N[n,0] in(2,10,11)]
vistos=collections.Counter(); ex={}
for n in alvo:
    for e in np.nonzero(pa==n)[0]:
        if E[e,0]!=2 or S[E[e,1]]!='name': continue
        o=int(de[e])
        if pai[o]<0: print(S[N[n,1]],'solta'); continue
        cam=[]; x=o
        while x!=0 and len(cam)<40:
            ed=E[via[x]]; r=S[ed[1]] if ed[0] not in(1,4) else '['+str(ed[1])+']'
            cam.append(f"{r}→{S[N[x,1]][:40]}"); x=int(pai[x])
        k=' < '.join(cam[:14]); print(S[N[n,1]],len(cam),k[:900]); print()
