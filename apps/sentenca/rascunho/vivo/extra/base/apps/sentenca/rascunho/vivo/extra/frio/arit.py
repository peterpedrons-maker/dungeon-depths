# pedras W(+) / E(-), tolerancia T: quantas sequencias (uma de cada vez, menos as que a mao nao pode) nunca pendem mais que T
import itertools
from functools import lru_cache
def seqs(st,T,tie):   # st: lista de pesos com sinal; tie = conjunto (indices) que cai junto; o resto, um por vez
    n=len(st); res=[]
    ev=[tuple(tie)]+[(i,) for i in range(n) if i not in tie]
    def go(rest,d,seq):
        if not rest: res.append(seq) if d==0 else None; return
        for e in rest:
            nd=d+sum(st[i] for i in e)
            if abs(nd)<=T: go([x for x in rest if x!=e],nd,seq+[e])
    go(ev,0,[]); return res
out=[]
for n in (4,5,6):
  for comb in itertools.combinations_with_replacement(range(1,6),n):
    if 5 not in comb or max(comb.count(k) for k in comb)>2: continue
    if sum(comb)%2: continue
    for sg in set(itertools.product((1,-1),repeat=n)):
      st=[a*b for a,b in zip(comb,sg)]
      if sum(st) or st[comb.index(5)]<0: continue
      if len(set(st))<n and any(st.count(x)>1 for x in st): continue  # sem pedras iguais do mesmo lado
      for T in (1,2,3):
        # 5 (indice(s)) sozinho nunca cabe?
        tot={}
        idx=[i for i in range(n)]
        i5=[i for i in idx if abs(st[i])==5]
        for r in range(1,4):
          for t in itertools.combinations(idx,r):
            if not all(i in t for i in i5): continue
            q=seqs(st,T,t)
            if q: tot[tuple(st[i] for i in t)]=[[tuple(st[i] for i in e) for e in s] for s in q]
        if tot and not any(len(t)==1 for t in tot):
          out.append((sum(len(v) for v in tot.values()),sorted(st,reverse=True),T,{k:len(v) for k,v in tot.items()}))
out.sort(key=lambda x:(x[0]))
seen=set()
for o in out:
  k=(tuple(o[1]),o[2])
  if k in seen: continue
  seen.add(k); print(o)
