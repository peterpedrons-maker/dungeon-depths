B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def ed(p,prs):
    s=open(B+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+p,'w').write(s)
ed('paredeCena.ts',[("  x1: number;\n  M: THREE.MeshLambertMaterial;","  x1: number;\n  alto?: number; // (m) até onde vai a laje do giz: por baixo do beiral da mureta\n  M: THREE.MeshLambertMaterial;"),
("  const pedra = new THREE.Mesh(new THREE.BoxGeometry(C.x1 - C.x0, 3, 0.02), C.M);\n  pedra.position.set((C.x0 + C.x1) / 2, 1.5, Z + FR / 2);","  const ALTO = C.alto ?? 3;\n  const pedra = new THREE.Mesh(new THREE.BoxGeometry(C.x1 - C.x0, ALTO, 0.02), C.M);\n  pedra.position.set((C.x0 + C.x1) / 2, ALTO / 2, Z + FR / 2);"),
("max: V(C.x1, 3, Z + FR)","max: V(C.x1, ALTO, Z + FR)")])
ed('c7parede.ts',[("x1: X1, M, boxes, mao","x1: X1, alto: SALA.mureta.y - GROSSO, M, boxes, mao")])
