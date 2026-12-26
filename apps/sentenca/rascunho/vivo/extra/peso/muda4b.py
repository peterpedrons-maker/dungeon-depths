import sys
R=sys.argv[1]
def ed(p,l):
    s=open(R+p).read()
    for a,b in l:
        assert s.count(a)==1,(p,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('src/scene/engine/corteporta.ts',[
("readonly mode: string })","readonly mode: string; readonly bounds: THREE.Box3[]; toL(i: number, p: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 })"),
("(para lá do plano da primeira boca, e fora do corredor): por ela não se vê nada da sala de lá\n","(para lá do plano da primeira boca, e fora do corredor): por ela não se vê nada da sala de lá. Só com o olho\n  // dentro da própria sala: num corredor que é dela, a de lá pode ver-se por outra passagem\n"),
("p.box.containsPoint(olho)) return null;","p.box.containsPoint(olho) || !cx.bounds[cx.curRoom]?.containsPoint(cx.toL(cx.curRoom, olho, aqui))) return null;"),
("  const deCostas =","  const aqui = new THREE.Vector3();\n  const deCostas ="),
])
ed('src/scene/engine/frame.ts',[("  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;","  readonly bounds: THREE.Box3[];\n  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;")])
