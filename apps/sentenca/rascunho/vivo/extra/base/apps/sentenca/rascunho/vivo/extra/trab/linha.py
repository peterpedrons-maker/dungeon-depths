import sys,re
p='/home/user/dungeon-depths/apps/sentenca/docs/AUTOMIRA_PAINEL.md'
pref,nova=sys.argv[1:3]
s=open(p).read(); L=s.split('\n'); k=[i for i,l in enumerate(L) if l.startswith('| '+pref)]
assert len(k)==1,k
L[k[0]]=nova; open(p,'w').write('\n'.join(L)); print(nova)
