p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5cincolinhas.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:90],s.count(a)); s=s.replace(a,b)
r("import { andaLuz5, comeca5, luz5, rocha5, TEMA5 } from './c5arte';\nimport { segura } from './c5bemenceradoArte';","import { andaLuz5, comeca5, luz5, TEMA5 } from './c5arte';\nimport { arteCincoLinhas, copoGeo, fogos16, lajeDasLinhas, pedra16, pocoDoElevador, sulcoDaLuz, TOCHAS16 } from './c5cincolinhasArte';")
a=s.index("  const ROCHA = segura("); b=s.index("  const B = new Batch();")
s=s[:a]+"""  const FOGOS = fogos16();
  const ROCHA = pedra16(U, FOGOS, { tom: 0.86 });
  const LISA = pedra16(U, FOGOS, { tom: 1.0 });
  const CHAO = pedra16(U, FOGOS, { tom: 0.92, liso: 0.3, lajes: [1.9, 1.45], brilho: true });
  const NALAJE = pedra16(U, FOGOS, { geo: true, quente: 0.24 });
  const OCULTA = new THREE.MeshBasicMaterial(); // (o que só segura o dado e a mira: a pedra que se vê está em c5cincolinhasArte.ts)
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x57536a, emissive: 0x0a0a12 });
  const COPO = new THREE.MeshLambertMaterial({ color: 0xb4aed0, emissive: 0x2c2a3a });
  const LATAO = new THREE.MeshLambertMaterial({ color: 0xc8a050, emissive: 0x20160a });
  const INV = new Batch();
"""+s[b:]
# parapeitos, galeria
r("    B.stone(x1 - x0, 0.45, z1 - z0, LISA, (x0 + x1) / 2, PAT.y + 0.225, (z0 + z1) / 2);\n","    INV.stone(x1 - x0, 0.45, z1 - z0, OCULTA, (x0 + x1) / 2, PAT.y + 0.225, (z0 + z1) / 2);\n")
r("  B.stone(0.2, 0.5, Z1 - MU.z1, LISA, GX - 0.1,","  INV.stone(0.2, 0.5, Z1 - MU.z1, OCULTA, GX - 0.1,")
r("  solido(B, ROCHA, boxes, [], X0, F, Z0, GX, 0, Z1);","  solido(B, ROCHA, boxes, [], X0, F, Z0, GX, -0.01, Z1);\n  boxes[boxes.length - 1].max.y = 0;\n  piso(X0, Z0, GX, Z1, 0, CHAO);")
# laje
r("PO.h - 0.02, 0.4), LAJE);","PO.h - 0.02, 0.4), OCULTA);")
r("  folha.add(laje);\n  kit.surfaces.push(laje);","  laje.visible = false; // (a que se vê: `lajeDasLinhas`)\n  folha.add(laje);\n  kit.surfaces.push(laje);\n  folha.add(lajeDasLinhas(NALAJE, { x0: PO.x0, x1: PO.x1, F, h: PO.h, face: FACE_LAJE, ys: LI.y, copos: LI.copos, vez: LI.vez }));")
r("copos.push(new THREE.CylinderGeometry(0.11, 0.06, 0.09, 8).translate(x, F + y - 0.14, FACE_LAJE + 0.12));","copos.push(copoGeo(x, F + y - 0.19, FACE_LAJE + 0.12));")
r("solto(folha, mergeGeometries(copos), LATAO);","solto(folha, mergeGeometries(copos), COPO);")
# placas e sulco
a=s.index("  const placasG: THREE.BufferGeometry[]"); b=s.index("  const placas = Array.from(")
s=s[:a]+"""  const placasG: THREE.BufferGeometry[] = [];
  // (até a primeira placa, por baixo das oito, e da última à porta)
  const sulco = sulcoDaLuz(U, F + 0.02, [...SU.slice(1).map(([c, d], k) => [...SU[k], c, d] as [number, number, number, number]), [CANTO[0], PL.z, PO.x1 - 0.2, PL.z], [PO.x1 - 0.2, PL.z, PO.x1 - 0.2, MU.z1]]);
  kit.group.add(sulco.m);
"""+s[b:]
r("mergeGeometries(placasG), PEDRA);\n  kit.add(placaM);\n  solto(kit.group, mergeGeometries(sulco), SULCO);","mergeGeometries(placasG), OCULTA);\n  placaM.visible = false; // (as que se veem estão na arte)\n  kit.add(placaM);")
r("  B.add(new THREE.Mesh(cx(0.4, 0.3, 0.4, ax, F + 0.15, az), FERRO));\n","  INV.add(new THREE.Mesh(cx(0.4, 0.3, 0.4, ax, F + 0.15, az), OCULTA));\n")
# elevador
a=s.index("  const vao = (lado: 'E' | 'W'"); b=s.index("  const DENTRO = [")
bloco=s[a:b].replace("solido(B, ROCHA,","solido(INV, OCULTA,")
s=s[:a]+bloco+s[b:]
a=s.index("  const cab = new THREE.Group();"); b=s.index("  const mesaBox: Box")
s=s[:a]+"""  const poco = pocoDoElevador(kit, U, { rect: PC.rect, alto: PC.alto, teto: PC.teto, w, embaixo: PC.embaixo, emcima: PC.emcima, h: PC.h });
  const cab = poco.cab;
  const mesa = solto(cab, cx(DENTRO[2] - DENTRO[0] - 0.06, 0.24, DENTRO[3] - DENTRO[1] - 0.06, (px0 + px1) / 2, -0.12, (pz0 + pz1) / 2), OCULTA);
  mesa.visible = false;
  kit.surfaces.push(mesa);
  rects.push([...poco.canto, PC.teto, -1]);
  const cabLuz = kit.light(poco.lampada.x + 0.3, 1.7, poco.lampada.z + 0.3, 0xffb070, 14);
"""+s[b:]
r("  let cabY = 0;\n","  let cabY = 0;\n  const LAMP_Y = 1.7;\n")
r("cabLuz.pos.y = cabY + 2.2;","cabLuz.pos.y = cabY + LAMP_Y;\n      poco.ve(eK > 0 || (aqui && q.x < X0));\n      poco.anda(t, cabY);\n      cabLuz.intensity = eK > 0 ? 14 : 0;")
r("      cab.position.y = cabY;\n","")
# luz
a=s.index("  kit.torch(X1 - 0.02, F + 3.2, -5.0"); b=s.index("  B.flush(kit);\n  kit.bake();")
s=s[:a]+"""  TOCHAS16.forEach(([x, y, z, nx, nz], i) => kit.torch(x, y, z, nx, nz, i * 1.1 + 0.3, 0xff9a3c, 15));
"""+s[b:]
r("  B.flush(kit);\n  kit.bake();","""  B.flush(kit);
  const arte = arteCincoLinhas(kit, U, FOGOS, {
    caixa: SALA.caixa, F, H, pat: PAT, ep: EP, gx: GX, muro: { z0: MU.z0, z1: MU.z1, topo: MU.topo }, porta: PO, escada: ES, placas: PL, alavanca: SALA.alavanca, altar: SALA.altar.z,
    entrada: SALA.mundo.entrada.x, saida: SALA.mundo.saida.z,
  }, boxes, rects);
  for (const m of INV.flush(kit)) {
    m.visible = false;
    m.userData.noShadow = true;
  }
  kit.bake();""")
r("      andaLuz5(U, kit, t);\n","      andaLuz5(U, kit, t);\n      arte.anda(t);\n")
r("      orbeLuz.intensity = orbe.visible ? 7 : 0;","      orbeLuz.intensity = orbe.visible ? 7 : 0;\n      sulco.uOrbe.value.copy(orbe.position);\n      sulco.uK.value += ((orbe.visible ? 1 : 0) - sulco.uK.value) * Math.min(1, dt * 6);")
open(p,'w').write(s)
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quasesemsom.ts'
s=open(p).read()
r("    bonus: () => nicho.taken,","    vistaSeguinte: () => doorK > 0, // (com a porta fechada, a s16 não se desenha atrás dela)\n    bonus: () => nicho.taken,")
open(p,'w').write(s)
