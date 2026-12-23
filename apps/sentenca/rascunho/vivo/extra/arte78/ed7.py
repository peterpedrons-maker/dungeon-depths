p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5bocaseca.ts'
s=open(p).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
t("verify_c5_bocaseca.mjs`). Em forma simples: só com ?cap5=1.","verify_c5_bocaseca.mjs`). Só com ?cap5=1. O que se vê: c5bocasecaArte.ts.")
t("import { CASA_F, CASA_S,","import { arteBocaSeca, chaoGeo7, ferragem7, ferro7, FOLHA7, fundo7, lamparinaGeo7, pedraFraseGeo, pinta7, rocha7, trilhoGeo7 } from './c5bocasecaArte';\nimport { CASA_F, CASA_S,")
t("import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 }","import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, TEMA5 }")
t("""  const ROCHA = rocha5(U, { brilho: 1.1 });
  const LISA = rocha5(U, { claro: 1.5, brilho: 1.2, sulcos: 0 });
  const LAJE = rocha5(U, { claro: 0.8, brilho: 0.6, sulcos: 0 });
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x4c4856, emissive: 0x07060a });
""","""  const ROCHA = rocha7(U, { sal: true });
  const LISA = rocha7(U, { claro: 1.35, sulcos: 0 });
  const LAJE = rocha7(U, { claro: 0.95, sulcos: 0, local: true, seca: 0.7 }); // (as pedras-frase e as placas do achado)
  const LESTE = rocha7(U, { claro: 0.62, sulcos: 0.12, brilho: 0 }); // (atrás das pedras: lisa e escura)
  const FERRO = ferro7();
""")
t("  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, lajeado: [Z0, Z1], seed: 5701 })));\n",
"""  const CHAO = chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, lajeado: [Z0, Z1], seed: 5701, pinta: pinta7 });
  kit.add(pisoCom(SALA.caixa, [FOLHA7], CHAO));
  const relevo = new THREE.Mesh(chaoGeo7(), CHAO); // (a bacia e a calha secas)
  relevo.receiveShadow = true;
  relevo.userData.noShadow = true;
  kit.add(relevo);
""")
t("  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul\n",
"""  boxes.push({ min: V(X0 - 0.6, -0.5, Z1), max: V(X1 + 0.6, H, Z1 + 0.6) }); // o sul: a parede, com a boca, é da arte
  rects.push([X0 - 0.6, Z1, X1 + 0.6, Z1 + 0.6, H]);
  for (const [x0, y0, z0, x1, y1, z1] of arteBocaSeca(kit, U, B, ROCHA, { X0, X1, H, patZ: PAT.z1 }).solidos) {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    rects.push([x0, z0, x1, z1]);
  }
""")
t("h: H, lamps: 1, connected: comS8, wallMat: ROCHA","h: H, lamps: 1, connected: comS8, wallMat: LESTE")
t("""    p(new THREE.BoxGeometry(0.05 * s, 0.24 * s, 0.05 * s), FERRO, 0.24);
    p(new THREE.CylinderGeometry(0.06 * s, 0.15 * s, 0.08 * s, 6), FERRO, 0.13);
    p(new THREE.CylinderGeometry(0.14 * s, 0.11 * s, 0.05 * s, 6), FERRO, -0.15);
""","""    p(lamparinaGeo7(s, rodas), FERRO, 0);
""")
t("const lamparina = (s: number, forca: number) => {","const lamparina = (s: number, forca: number, rodas: number) => {")
t("lamparina(1, 17)","lamparina(1, 17, TR.y - TR.lamparina)")
t("lamparina(0.85, 14)","lamparina(0.85, 14, 0.36)")
t("""  solido(B, LISA, boxes, rects, 7.5, 0, -14.1, X1, 0.5, -0.9);
""","""  solido(B, LISA, boxes, rects, 7.5, 0, -14.1, X1, 0.5, -0.9);
  viga(0.3, 0.012, 12.9, 7.78, 0.502, -7.5, new THREE.MeshLambertMaterial({ color: 0x14111c })); // (o rego dele, vazio)
""")
t("    Bl.stone(LJ.fundo - LJ.face, LJ.y1 - LJ.y0, LJ.w, LAJE, (LJ.face + LJ.fundo) / 2, (LJ.y0 + LJ.y1) / 2, p.z);\n","    Bl.add(new THREE.Mesh(pedraFraseGeo(LJ, p.z, 5720 + i), LAJE));\n")
t("""    const correntes = [-0.7, 0.7].map((d) => {
      const q = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5).translate(0, 0.5, 0), FERRO);
      q.position.set((LJ.face + LJ.fundo) / 2, LJ.y1, p.z + d);
      q.userData.noCollide = q.userData.noPlan = true;
      kit.group.add(q);
      return q;
    });
""","""    ferragem7(LJ, p.z, H, FERRO, g); // (as correntes somem no teto)
""")
t("y1: c.max.y })), correntes, centros,","y1: c.max.y })), centros,")
t("""    for (const c of p.correntes) {
      c.position.y = LJ.y1 + dy;
      c.scale.y = H - LJ.y1 - dy;
    }
""","")
# a viga vai para antes das pedras
v="""  const viga = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), FERRO);
    q.position.set(x, y, z);
    q.userData.noCollide = q.userData.noPlan = true;
    kit.group.add(q);
    return q;
  };
"""
t(v,"")
t("""  viga(0.07, 0.1, 16.2, TR.x, TR.y, -8.8);
  for (const z of [-16.8, -11.9, -7.5, -3.1, -0.8]) viga(X1 - TR.x, 0.07, 0.07, (X1 + TR.x) / 2, TR.y + 0.08, z);
""","""  B.add(new THREE.Mesh(trilhoGeo7(TR.x, TR.y, -16.9, -0.7, X1, [-16.8, -11.9, -7.5, -3.1, -0.8]), FERRO));
""")
v=v.replace("z: number) =>","z: number, m: THREE.Material = FERRO) =>").replace("BoxGeometry(w, h, d), FERRO","BoxGeometry(w, h, d), m")
t("  // ══ AS SEIS PEDRAS ══",v+"  // ══ AS SEIS PEDRAS ══")
# dieFloor / groundY
t("    if (x < ESC.x0 || x > ESC.x1 || z >= ESC.zLow || z <= PAT.z1) return 0;\n","    if (x < ESC.x0 || x > ESC.x1 || z >= ESC.zLow || z <= PAT.z1) return fundo7(x, z);\n")
t("kit.torch(-1.5, 3.2, Z1 - 0.02,","kit.torch(-2.9, 3.2, Z1 - 0.02,")
open(p,'w').write(s)
