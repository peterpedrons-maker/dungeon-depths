import sys
p=sys.argv[1]+'/tools/verify_c7_jogo.mjs'; s=open(p,encoding='utf-8').read()
a="q.lidas.every((x) => x === null) && !q.nascidas && !q.soltos"; assert s.count(a)==1
s=s.replace(a,"q.lidas.every((x) => x === null) && q.nascidas === (q.gemas ? 2 : 0) && !q.soltos")
a="q.lidas.every((x) => x === null) && !q.nascidas && !q.pend"; assert s.count(a)==1
s=s.replace(a,"q.lidas.every((x) => x === null) && q.nascidas === (q.gemas ? 2 : 0) && !q.pend")
open(p,'w',encoding='utf-8').write(s)
