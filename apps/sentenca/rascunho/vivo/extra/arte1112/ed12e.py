R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,subs):
    s=open(R+f).read()
    for x in subs:
        a,b=x[0],x[1]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('rooms/c5parapeitoArte.ts',[
("[7.72, 0.8, -1.2, 3.7]","[7.72, 0.8, -1.2, 3.1]"),
("0.06 + 0.035 * Math.sin(p.getX(i) * 5.7) * (0.55 - p.getY(i) / a));","0.09 + 0.07 * Math.sin(p.getX(i) * 5.7) * (0.55 - p.getY(i) / a));"),
("[COR.barro, COR.osso, COR.la2][q]","[COR.barro, COR.papel, COR.couro][q]"),
("  const gs: THREE.BufferGeometry[] = [];\n  const c0 = new THREE.Color();","  let gs: THREE.BufferGeometry[] = [];\n  const c0 = new THREE.Color();"),
("  // NA JANELA: o lugar.","  const daSala = gs;\n  gs = [];\n  // NA JANELA: o lugar."),
("    p_(jogado(0.74, 0.4, 0.1, 0.42, 9).rotateY(0.05).translate(x1 - 0.56, O.y + 0.055, O.z - 0.18), COR.ocre, 1.25, listra);\n","""    // (a manta: do fundo do peitoril, por cima da quina gasta, até pender para dentro)
    const perfil = [[-0.38, 0.075], [-0.02, 0.085], [0.15, 0.045], [0.29, -0.12], [0.3, -0.2], [0.27, -0.44]];
    const g = new THREE.PlaneGeometry(1, 1, 14, 20);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), (0.5 - p.getY(i)) * (perfil.length - 1)];
      const k = Math.min(perfil.length - 2, Math.floor(v));
      const [a, b] = [perfil[k], perfil[k + 1]];
      const am = 0.05 * Math.max(0, 0.3 + noise3(u * 3.6, v * 1.1, 9, 41)) * Math.min(1, (0.5 - Math.abs(u)) * 8);
      p.setXYZ(i, u * 0.74 + 0.04 * noise3(v * 0.9, 2, 5, 43), a[1] + (b[1] - a[1]) * (v - k) + am, a[0] + (b[0] - a[0]) * (v - k) + (v > 2.5 ? 0.014 * Math.sin(u * 23) + 0.012 : 0));
    }
    g.computeVertexNormals();
    p_(g.translate(x1 - 0.6, O.y, O.z), COR.ocre, 1.1, listra);
"""),
("p_(cx(0.014, 0.012, l, 0, 0, 0).rotateY(a).translate(x1 - dx, O.y + 0.003, O.z - dz), COR.breu);","p_(cx(0.016, 0.02, l, 0, 0, 0).rotateY(a).rotateX(0.93).translate(x1 - dx, O.y - 0.09, O.z + 0.2 + dz * 0.1), COR.breu);"),
("O.y + 0.17, O.z + 0.03) }","O.y + 0.17, O.z + 0.3) }"),
("""  const m = new THREE.Mesh(mergeGeometries(gs.map((q) => q))!, naCasa(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x07060b }), 'claro'), U, LAMPADAS12));
  m.castShadow = m.receiveShadow = true;
  m.userData.noCollide = m.userData.noPlan = true;
  kit.group.add(m);
""","""  // (o que está na janela não volta ao violeta no escuro: é a única coisa quente daquele lugar, e fala baixo)
  for (const [q, mat] of [
    [daSala, naCasa(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x07060b }), 'claro'), U, LAMPADAS12)],
    [gs, segura(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x0b0705 }), 0.13)],
  ] as [THREE.BufferGeometry[], THREE.Material][]) {
    const m = new THREE.Mesh(mergeGeometries(q)!, mat);
    m.castShadow = m.receiveShadow = true;
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
  }
"""),
("import { rocha5, type Luz5, type Telas5 } from './c5arte';","import { rocha5, type Luz5, type Telas5 } from './c5arte';\nimport { segura } from './c5bemenceradoArte';"),
])
