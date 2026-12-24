R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
p=R+'rooms/contador.ts'
s=open(p).read()
for a,b in [("const R = 1.2 + 1.5 * aperta;","const R = 2 + 1.5 * aperta;"),("< 0.09 ? 0.12 : 1)","< 0.07 ? 0.12 : 1)")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w').write(s)
p=R+'rooms/c5abismoCena.ts'
s=open(p).read()
a="anel.scale.x = 1 + 1.3 * Math.min(1, ate * 1.6);"
assert s.count(a)==1
s=s.replace(a,"anel.scale.set(1.15 + 1.9 * Math.min(1, ate * 1.6), 1.15 + 0.5 * Math.min(1, ate * 1.6), 1);")
open(p,'w').write(s)
