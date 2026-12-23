p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5comlicenca.ts'
s=open(p).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
t("verify_c5_comlicenca.mjs`). Em forma simples: só com ?cap5=1.","verify_c5_comlicenca.mjs`). Só com ?cap5=1. O que se vê: c5comlicencaArte.ts.")
t("import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';","import { andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';\nimport { arteComLicenca, pedraQueAnda, rocha8, type Medidas8 } from './c5comlicencaArte';")
t("""  const ROCHA = rocha5(U, { brilho: 1.2 });
  const LISA = rocha5(U, { claro: 2.5, brilho: 1.6, sulcos: 0, neutra: true }); // (o que anda, a porta também, é da mesma pedra clara; o que não anda é a rocha da parede)
  const BRUTA = rocha5(U, { claro: 0.72, brilho: 0.4 });
""","""  const LJ = SALA.escrivao;
  const MED: Medidas8 = {
    caixa: SALA.caixa, H, cam: CAM, tab: [BX0, BZ0, BX1, Z1, TB.casa], porta: SALA.mundo.saida.x,
    pilares: TB.pilares.map(([c, r]) => [X(c), Z(r)]), pilar: [0.74, MD.altoPilar],
    laje: { z: LJ.laje[1], larg: LJ.larguraDaLaje, alto: LJ.altoDaLaje },
  };
  const ROCHA = rocha8(U, { brilho: 0.8 });
  const LESTE = rocha8(U, { claro: 1.05, brilho: 0.5, sulcos: 0, neutra: true, volta: 1.5, leste: MED }); // (polida: é a que mais devolve a luz do chão)
  const lisa = (i: number) => rocha8(U, { claro: 2.5, brilho: 1.4, sulcos: 0, neutra: true, local: V(i * 1.7, i * 0.9, i * 2.3) }); // (o que anda, a porta também, é da mesma pedra clara; o que não anda é a rocha da parede)
  const BRUTA = rocha8(U, { claro: 0.78, brilho: 0.3 });
""")
t("""  // ══ O CHÃO POLIDO, o caminho em volta (um dedo mais alto), O TETO E AS PAREDES ══
  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, seed: 5801 })));
""","""  // ══ O CHÃO POLIDO, o caminho em volta (um dedo mais alto), O TETO E AS PAREDES ══ (o que se vê do chão, da janela e do leste é da arte)
  const arte = arteComLicenca(kit, U, B, MED, { rocha: ROCHA, leste: LESTE, bruta: BRUTA });
""")
t("solido(B, kit.slab, boxes, [], x0, 0, z0, x1, CAM, z1);\n","{\n    B.stone(x1 - x0, CAM - 0.004, z1 - z0, BRUTA, (x0 + x1) / 2, (CAM - 0.004) / 2, (z0 + z1) / 2);\n    boxes.push({ min: V(x0, 0, z0), max: V(x1, CAM, z1) });\n  }\n")
i=s.index("  // as juntas do chão, uma laje por casa"); j=s.index("  const ceu = ")
s=s[:i]+s[j:]
t("  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte\n","  boxes.push({ min: V(X0 - 0.6, 0, Z0 - 0.6), max: V(X1 + 0.6, H, Z0) }); // o norte\n  rects.push([X0 - 0.6, Z0 - 0.6, X1 + 0.6, Z0, H]);\n")
i=s.index("  const [lz0, lz1, ly] ="); j=s.index("  boxes.push({ min: V(X1, 0, Z0)")
s=s[:i]+s[j:]
t("  for (const [c, r] of TB.pilares) solido(B, BRUTA, boxes, rects, X(c) - 0.74, 0, Z(r) - 0.74, X(c) + 0.74, MD.altoPilar, Math.min(Z1, Z(r) + 0.74));\n",
"""  for (const [c, r] of TB.pilares) {
    const q = [X(c) - 0.74, Z(r) - 0.74, X(c) + 0.74, Math.min(Z1, Z(r) + 0.74)];
    boxes.push({ min: V(q[0], 0, q[1]), max: V(q[2], MD.altoPilar, q[3]) });
    rects.push([q[0], q[1], q[2], q[3], MD.altoPilar]);
  }
""")
t("""    const b = new THREE.Mesh(new THREE.BoxGeometry(2 * a, h, 2 * f), LISA);
    b.position.y = h / 2;
""","""    const b = new THREE.Mesh(pedraQueAnda(a, h, f), lisa(i));
""")
i=s.index("  // ══ A JANELA alta do norte"); j=s.index("  // ══ A LUZ ══")
s=s[:i]+s[j:]
t("""  kit.torch(3.6, 3.0, Z0 + 0.02, 0, 1, 1.4, 0xff9a3c, 16);
  kit.light(0.5, 5.6, -3.4, 0xb8b4d4, 52);
  kit.light(-0.6, 6.0, -9.4, 0xa8b0dc, 56);
""","""  kit.torch(-2.5, 3.3, Z1 - 0.02, 0, -1, 1.4, 0xff9a3c, 16);
  kit.light(2.6, 4.4, -4.0, 0xc4c4dc, 40); // (fria, da janela e do chão: a que chega nele, na espera e no caminho)
  kit.light(2.6, 4.6, -9.2, 0xb8bcdc, 40);
""")
t("    p.pos.set(p.x, 0.8, p.z);\n","    p.pos.set(p.x, 0.8, p.z);\n    arte.peca(k, p.g.position.x, p.g.position.z, p.a, p.f, p.h);\n")
t("alto: ES.altoDaLaje, mat: ROCHA }","alto: ES.altoDaLaje, mat: rocha8(U, { claro: 1.05, brilho: 0.5, sulcos: 0, neutra: true, volta: 1.5, leste: MED, local: V(X1 + 0.08, CAM + ES.altoDaLaje / 2, ES.laje[1]) }) }")
t("      cena.update(dt, t);\n","      cena.update(dt, t);\n      arte.passagem(cena.estado().laje);\n")
open(p,'w').write(s)
