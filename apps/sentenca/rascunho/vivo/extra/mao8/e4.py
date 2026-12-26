p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/maoDela.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("      rest: 1,\n","      rest: Math.abs(vel) > 1.2 ? 0 : 1,\n      restAt: [mix(0.24, 0.44, desce), CINTURA + 0.055, mix(0.27, 0.2, desce)], // (a outra mão, no alto da mureta, segura o peso)\n")
r("estado: () => ({ t: q0?.t ?? -1, x:","estado: () => ({ ...mede(), t: q0?.t ?? -1, x:")
r("longe, ...mede() }","longe }")
open(p,'w').write(s)
