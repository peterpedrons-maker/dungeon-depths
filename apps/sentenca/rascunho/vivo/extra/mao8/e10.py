p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/maoDela.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("const LUVA = { luz: 2.6, propria: 1.1 };","const LUVA = { luz: [2.3, 1.9, 3.5] as const, propria: 1.15, tinta: 0xc9b2ff }; // (puxada para o roxo dela: em cinza, perdia-se na pedra)")
r("emissive: 0xffffff, emissiveMap: a.emissiveMap","emissive: LUVA.tinta, emissiveMap: a.emissiveMap")
r("b.color.setScalar(LUVA.luz);","b.color.setRGB(...LUVA.luz);")
open(p,'w').write(s)
s=open('/home/user/dungeon-depths/apps/sentenca/docs/cap7/arte.md').read()
i=s.index("**A mão dela** (`rooms/maoDela.ts`)"); print(repr(s[i-300:i])); print(repr(s[i+500:]))
