import sys;sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/trab')
from mira_lista import *
def out(r):
    c=r[1].get('content') if r else '(sem resultado)'
    return c if isinstance(c,str) else '\n'.join(x.get('text','') for x in c)
for i,t,b in uses:
    s=b['input'].get('command','')
    if 'python3 -' in s and ("src/" in s or "docs/" in s) and i<380:
        print('#####',i,t);print(s);print('--- RESULTADO:',out(res.get(b['id']))[:700])
