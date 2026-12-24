p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quasesemsom.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80],s.count(a))
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r("import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';","import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';\nimport { makeInscription } from '../inscription';")
r("import { stairs } from './shell';\nimport { andaLuz5, comeca5, curvas, luz5, rocha5, TEMA5 } from './c5arte';","import { andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';\nimport { aguaParada, arteQuaseSemSom, estrelaGeo, fogos, lanternaGeo, pedra15 } from './c5quasesemsomArte';")
r("import { segura } from './c5bemenceradoArte';\n","")
r("import { trocaPalavras } from '../inscription';\n","")
r("import { makeInscription } from '../inscription';","import { makeInscription, trocaPalavras } from '../inscription';")
a=s.index("  const ROCHA = segura("); b=s.index("  const FERRO =")
s=s[:a]+"""  // os fogos que a pedra sente: as cinco lanternas (as de cada mundo na altura delas) e as três tochas
  const TOCHAS = [[X0 + 0.25, 3.9, -19.1, 4.6], [X0 + 0.25, 3.9, -3.6, 4.6], [4.2, 4.1, Z0 + 0.25, 4.6]];
  const deLanternas = (h: Record<string, number>) => Object.entries(h).sort().map(([n, y]) => [SALA.lanternas.x + 0.1, y, SALA.lanternas.z[n as '0'], 2.7]);
  const FOGOS = fogos([...deLanternas(SALA.lanternas.cima), ...TOCHAS], [...deLanternas(SALA.lanternas.baixo), ...TOCHAS]);
  const ROCHA = pedra15(U, FOGOS, { tom: 0.86 });
  const LISA = pedra15(U, FOGOS, { tom: 1.25, liso: 0.5 });
  const OCULTA = new THREE.MeshBasicMaterial(); // (o que só segura o dado e a mira: a pedra que se vê está em c5quasesemsomArte.ts)
"""+s[b:]
r("const FERRO = new THREE.MeshLambertMaterial({ color: 0x57536a, emissive: 0x0a0a12 });","const FERRO = new THREE.MeshLambertMaterial({ color: 0x3a3446, emissive: 0x08070c });")
r("""  const VIDRO = new THREE.MeshLambertMaterial({ color: 0x3a3040, emissive: 0x4a2c12 });
""","""  const FRESTA = new THREE.MeshLambertMaterial({ color: 0x000000, emissive: 0xd89048 });
""")
a=s.index("  const chao = new THREE.Mesh("); b=s.index("  // ══ O TETO E AS PAREDES ══")
s=s[:a]+"""  const { chao, uGota } = aguaParada(U, FOGOS, SALA.caixa, [{ x: -3.4, z: -18.2, de: H, cada: 11 }], [5, 6, 7]);
  kit.add(chao);
  soCima.add(chao);

"""+s[b:]
r("(chave da planta: sem a s16, o corredor da porta acaba numa luz)\n","(chave da planta: sem a s16, o corredor da porta acaba numa luz)\n")
a=s.index("  for (const y of [2.65, 3.55, 4.45, 5.35]) B.stone("); b=s.index("  // ══ O PATAMAR, o parapeito")
s=s[:a]+s[b:]
r("solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);\n  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: ESC.n }));","solido(INV, OCULTA, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);")
r("    for (const x of [ESC.x0, ESC.x1 - 0.08]) rects.push([x, zb - dp, x + 0.08, zb, top]);","    solido(INV, OCULTA, boxes, [], ESC.x0, 0, zb - dp, ESC.x1, top, zb);\n    solido(INV, OCULTA, boxes, [], ESC.x0, top - 0.07, zb - dp, ESC.x1, top, zb + 0.05); // (e o focinho do piso)\n    for (const x of [ESC.x0, ESC.x1 - 0.08]) rects.push([x, zb - dp, x + 0.08, zb, top]);")
r("    B.stone(x1 - x0, 0.45, z1 - z0, LISA, (x0 + x1) / 2, PAT.y + 0.225, (z0 + z1) / 2);\n","    INV.stone(x1 - x0, 0.45, z1 - z0, OCULTA, (x0 + x1) / 2, PAT.y + 0.225, (z0 + z1) / 2);\n")
r("  const B = new Batch();","  const B = new Batch();\n  const INV = new Batch();")
# lanternas
a=s.index("    const [ferro, vidro, nomes]"); b=s.index("      nomes.push(")
s=s[:a]+"""    const [ferro, luz, nomes]: THREE.BufferGeometry[][] = [[], [], []];
    for (const [n, y] of Object.entries(alturas)) {
      const [x, z] = [SALA.lanternas.x, SALA.lanternas.z[n as '0']];
      const q = lanternaGeo(x, y, z, H);
      ferro.push(...q.ferro);
      luz.push(...q.luz);
"""+s[b:]
r("s.position.set(x, y + 0.34, z);","s.position.set(x, y + 0.44, z); // (sai da coroa)")
r("poeEm(g, mergeGeometries(ferro.map((q) => (q.index ? q.toNonIndexed() : q))), FERRO), poeEm(g, mergeGeometries(vidro), VIDRO)","poeEm(g, mergeGeometries(ferro), FERRO), poeEm(g, mergeGeometries(luz), FRESTA)")
r("new THREE.OctahedronGeometry(so ? 0.3 : 0.19)","estrelaGeo(so ? 0.46 : 0.3)")
# luz
a=s.index("  kit.torch(X0 + 0.02, 3.4, -19.4"); b=s.index("  B.add(new THREE.Mesh(curvas(")
s=s[:a]+"""  kit.torch(X0 + 0.05, 3.3, -19.1, 1, 0, 0.3, 0xff9a3c, 14);
  kit.torch(X0 + 0.05, 3.3, -3.6, 1, 0, 1.2, 0xff9a3c, 14);
  kit.torch(4.2, 3.5, Z0 + 0.05, 0, 1, 2.1, 0xff9a3c, 14);
  kit.light(5.4, 3.6, -11.9, 0xffb070, 16); // (a das lanternas, para o que não é pedra: o dado, a mão, os sapatos)
"""+s[b:]
r("  B.flush(kit);\n","""  B.flush(kit);
  const { pingo } = arteQuaseSemSom(kit, U, FOGOS, {
    caixa: SALA.caixa, H, pat: PAT, esc: ESC, porta: SALA.mundo.saida.x, entrada: SALA.mundo.entrada.z, verga: { y: 3.6, meia: 1.95 }, nicho: [C11.nicho[0], C11.nicho[1]],
    linha: { z0: SALA.nichos.x - 0.6, z1: SALA.nichos.y + 0.6, y: L.y }, alturas: [2.65, 3.55, 4.45, 5.35],
  }, boxes, rects);
  for (const m of INV.flush(kit)) {
    m.visible = false;
    m.userData.noShadow = true;
    soCima.add(m);
  }
  // o título dos autos (docs/cap5/textos.md §17.2): a sala o escreve ANTES de se copiar, para ele estar também no reflexo
  const titulo = makeInscription(kit.group, { words: ['espelho'], x: X0 + 0.025, y: PAT.y + 3.25, z: SALA.mundo.entrada.z, nx: 1, nz: 0, size: 0.5, age: 0.2, seed: 990, chalk: true }, []);
  titulo.chalk = titulo.autos = true;
  kit.inscriptions.push(titulo);
""")
# update
r("      for (const c of chamas) c.s.material.map","""      for (let i = 0; i < 8; i++) FOGOS.uFk.value[i] = 0.93 + 0.05 * Math.sin(t * (3.1 + i * 0.7) + i * 2.3) + 0.04 * Math.sin(t * (7.3 + i) + i);
      // a gota: cai do teto, some, e o anel fica
      {
        const u = (t + 4) % 11;
        const cai = H - 4.9 * u * u;
        pingo.visible = cai > 0;
        pingo.position.set(-3.4, Math.max(0.05, cai), -18.2);
        uGota.value[0].z = u - Math.sqrt(H / 4.9);
        if (uGota.value[0].z < 0) uGota.value[0].z = 99;
      }
      for (const c of chamas) c.s.material.map""")
open(p,'w').write(s)
