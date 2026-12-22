import sys,re;sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/trab')
from mira_lista import *
def out(r):
    c=r[1].get('content') if r else ''
    return c if isinstance(c,str) else '\n'.join(x.get('text','') for x in c)
if __name__=='__main__':
    for i in (19,21,23,25,27,29,31,33,56,75,95,167):
        for j,t,b in uses:
            if j!=i: continue
            o=out(res[b['id']]);L=o.split('\n')
            print('=====',i,b['input'].get('command',b['input'].get('file_path')))
            print('linhas',len(L),'chars',len(o),'trunc',[m.group(0)[:80] for m in re.finditer(r'.{0,30}(truncated|persisted|too large).{0,60}',o)], 'linhas no limite de corte:',sum(len(x) in(230,240) for x in L))
            print('\n'.join(x[:110] for x in L[:3]));print('  ...');print('\n'.join(x[:110] for x in L[-3:]))
    # qualquer saida que cite c4vida
    for j,t,b in uses:
        o=out(res.get(b['id']))
        n=o.count('c4vida');k=len(re.findall(r'\bvd\.|\bvida\.',o))
        if (n or k) and j<380: print('vida',j,b['name'],n,k,repr(b['input'].get('command',b['input'].get('file_path',''))[:150]))
