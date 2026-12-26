p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/maoDela.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("luz: [2.3, 1.9, 3.5] as const, propria: 1.15, tinta: 0xc9b2ff }","luz: [3.1, 2.75, 3.7] as const, propria: 1.0, tinta: 0xe2d6ff }")
r("    if (!ok) return;\n","    if (!ok) return;\n    // (a sombra de contato, aos pés dela, saía da pedra do lado de cá)\n    for (const o of r.group.children) if ((o as THREE.Mesh).isMesh) o.visible = false;\n")
open(p,'w').write(s)
