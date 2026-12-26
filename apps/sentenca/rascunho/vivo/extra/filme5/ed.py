import os
os.chdir('/home/user/dungeon-depths/apps/sentenca/src/ui/conto')
def ed(f,L):
    s=open(f,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s)
