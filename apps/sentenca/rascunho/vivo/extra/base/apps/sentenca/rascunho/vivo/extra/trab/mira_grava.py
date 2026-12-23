from mira_leit import *
import subprocess,os
D='/tmp/claude-0/s/744101831698/scratchpad/recuperado/mira/'
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def o(j):
    return next(out(res[b['id']]) for i,t,b in uses if i==j)
def cmp(n,txt):
    a=open(R+n).read().split('\n');b=txt.rstrip('\n').split('\n')
    import difflib
    d=[x for x in difflib.unified_diff(a,b,lineterm='',n=0) if x[:1] in'+-' and x[:3] not in('+++','---')]
    print(n,'repo',len(a),'lido',len(b),'linhas diferentes',len(d));print('\n'.join(x[:200] for x in d[:12]))
for l in o(11).split('\n'):
    if re.search(r'^\s*\d+ src/scene/rooms/c4(rio|rodas|linhas|vida|emb|ceu|quatro)',l) or l.startswith((' M','??')): print(l)
# embaixodorio: inteiro
e=o(19); k=e.index('\n90:## §s16') if '\n90:## §s16' in e else None
ls=e.split('\n'); q=next(i for i,l in enumerate(ls) if re.match(r'\d+:## §s15',l)) ; emb='\n'.join(ls[:q])+'\n'
qd=o(27).split('\n')[:330]; qd2=o(29).split('\n'); assert qd[-1]==qd2[0]
qua='\n'.join(qd+qd2[1:]).rstrip('\n')+'\n'
c=o(31).split('\n'); c2=o(33).split('\n'); assert c[-1]==c2[0],(c[-1],c2[0])
ceu=c+c2[1:]; tail=o(25).split('omitted …]\n')[1].replace('\n</persisted-output>','').split('\n')
print('ceu linhas',len(ceu),'cauda',len(tail)); print(ceu[-3:],tail[:5])
j=None
for i in range(len(ceu)-1,len(ceu)-40,-1):
    if ceu[i]==tail[0] and all(ceu[i+m]==tail[m] for m in range(len(ceu)-i)): j=i
print('emenda',j)
if __name__=='__main__':
    cmp('c4embaixodorio.ts',emb);cmp('c4quatrolinhas.ts',qua)
    rep=open(R+'c4ceupequeno.ts').read().split('\n')
    cmp('c4ceupequeno.ts','\n'.join(ceu))
    print('repo 598-608:','\n'.join(rep[597:608]))
