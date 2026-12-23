# todas as ordens fracas (com empates de qualquer tamanho) que nunca saem de [-1,1], com o peso 2 posto/tirado entre os passos; fim: d=0 com tudo
import itertools,sys
from functools import lru_cache
def conta(st):
    n=len(st); full=(1<<n)-1; T=1
    s=[sum(st[i] for i in range(n) if m>>i&1) for m in range(full+1)]
    # estados (F, w) w em -2,0,2 ; fecho pelas trocas de peso
    def fecha(ds):
        ds=set(ds)
        while 1:
            nv={ (d+e) for d in ds for e in (-2,2)}
            return ds
    @lru_cache(None)
    def seqs(F,W):  # W: frozenset de pesos w possiveis agora
        out=[]
        if F==full: return ((),) if any(s[F]+w==0 for w in W) else ()
        rest=full&~F; g=rest
        while g:
            N=set()
            for w in W:
                d=s[F]+w+s[g]
                if abs(d)<=T: N.add(w)
            # trocas de peso
            ok=True
            while ok:
                ok=False
                for w in list(N):
                    for w2 in (w-2,w+2):
                        if abs(w2)<=2 and w2 not in N and abs(s[F|g]+w2)<=T: N.add(w2); ok=True
            if N:
                for q in seqs(F|g,frozenset(N)): out.append((g,)+q)
            g=(g-1)&rest
        return tuple(out)
    W0={0}
    return seqs(0,frozenset(W0))
if __name__=='__main__':
    res=[]
    for n in (5,6):
      for comb in itertools.combinations_with_replacement(range(1,6),n):
        for sg in itertools.product((1,-1),repeat=n):
          st=[a*b for a,b in zip(comb,sg)]
          if sum(st)!=2 or max(comb)<4: continue
          if len(set(st))<n: continue
          q=conta(tuple(st))
          if q: res.append((len(q),sorted(st),min(max(bin(g).count('1') for g in x) for x in q)))
    seen=set()
    for r in sorted(res,key=lambda r:(len(r[1]),r[0])):
        if str(r) in seen: continue
        seen.add(str(r)); print(r)
