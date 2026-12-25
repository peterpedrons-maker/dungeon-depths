import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
p=R+'c6malcontado.ts'
ed(p,[
("// O CAMPO DOS DADOS DE PEDRA, ao norte da passarela: só o lugar e o volume. Graybox: a arte é do cenógrafo; os textos, do narrador.\n","// O CAMPO DOS DADOS DE PEDRA fica ao norte da passarela. A arte está em c6malcontadoArte.ts (docs/cap6/arte.md); os textos são do narrador.\n"),
("import { c4Mats, solido } from './c4kit';","import { solido } from './c4kit';"),
("import { comeca6, frase, lamina, mats6, TEMA6, type LaminaDef } from './c6kit';","import { corredor6, emCinza, noQuadro, pecasEmCinza } from './c6arte';\nimport { bracosS10, caixaS10, calhaS10, campoS10, comecaS10, correnteS10, pesoS10, saidaS10 } from './c6malcontadoArte';\nimport { Malha } from './c5quasesemsomArte';\nimport { comeca6, frase, lamina, TEMA6, type LaminaDef } from './c6kit';"),
("  const M = mats6();\n","  const A = comecaS10(SALA);\n  const M = { rocha: A.rocha };\n  kit.slab = kit.stone = A.degrau;\n"),
("0, c4Mats().slabs, 2 * ST));","0, A.chao, 2 * ST));"),
("  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte\n","  // o norte: para quem anda e para o dado, uma parede só; do lado do campo ela são três pilares, e o campo segue (a arte)\n  boxes.push({ min: V(X0 - 0.6, 0, Z0 - 0.6), max: V(X1 + 0.6, H, Z0) });\n  rects.push([X0 - 0.6, Z0 - 0.6, X1 + 0.6, Z0, H]);\n  B.stone(SALA.muro[2] - X0 + 0.6, H, 0.6, M.rocha, (X0 - 0.6 + SALA.muro[2]) / 2, H / 2, Z0 - 0.3);\n  B.stone(X1 + 0.6 - SALA.muro[2], H - 9.5, 0.6, M.rocha, (X1 + 0.6 + SALA.muro[2]) / 2, (H + 9.5) / 2, Z0 - 0.3);\n"),
("  const entrance = buildEntrance(","  const dantes = kit.group.children.length;\n  const entrance = buildEntrance("),
("  argolaNaPorta(door);\n  if (!comS11) B.stone(0.12, 2.4, 1.5, M.rocha, X0 - 3.05, 1.2, SALA.mundo.saida.z);\n","  argolaNaPorta(door);\n  pecasEmCinza(kit.group.children.slice(dantes), 0.8, 0.4);\n"),
("  // ══ O CAMPO DOS DADOS DE PEDRA ══ só o volume (o cenógrafo): blocos meio enterrados, tortos\n","  // ══ O CAMPO DOS DADOS DE PEDRA ══ aqui, só o que o dado sente: um cubo cada um (a pedra que se vê, campoS10, cabe nele)\n"),
("new THREE.BoxGeometry(l, l, l), M.clara);","new THREE.BoxGeometry(l, l, l));"),
("    kit.add(d);\n    boxes.push(...cheias(d, l));","    boxes.push(...cheias(d, l));"),
("    solido(B, M.lamina, boxes, rects, x - L, 0, z - L, x + L, c.alto, z + L);\n    for (const [a, b, w, d] of [[0, -1, 2 * L, 0.1], [0, 1, 2 * L, 0.1], [-1, 0, 0.1, 2 * L], [1, 0, 0.1, 2 * L]]) B.stone(w, 0.09, d, M.lamina, x + a * (L - 0.05), c.alto + 0.045, z + b * (L - 0.05));\n","    solido(B, A.cocho, boxes, rects, x - L, 0, z - L, x + L, c.alto, z + L);\n"),
("  const rotas = BR.map(rota);\n","  const rotas = BR.map(rota);\n  const calhas = new Malha(7540);\n"),
("    // a placa do braço, no chão, e a haste que vai dela ao cocho\n    B.stone(0.7, 0.05, 0.7, M.ferro, b.p[0], 0.025, b.p[1]);\n    const de = SALA.cochos[b.de].p;\n    B.stone(0.06, 0.04, de[1] + L - b.p[1] > 0 ? 0.1 : b.p[1] - de[1] - L, M.ferro, b.p[0], 0.03, (b.p[1] + de[1] + L) / 2);\n",""),
("  B.stone(0.9, 0.06, 0.9, M.ferro, sx, 0.03, sz);\n  solido(B, M.lamina, boxes, rects, px - 0.3, 0, pz - 0.15, px + 0.3, 4.6, pz + 0.3);\n  B.stone(0.12, 0.05, sz * -1 + pz, M.ferro, sx, 0.03, (sz + pz) / 2);\n","  solido(B, M.rocha, boxes, rects, px - 0.3, 0, pz - 0.15, px + 0.3, 4.6, pz + 0.3);\n"),
("  kit.inscribe({ words: SALA.verga,","  const verga = kit.inscribe({ words: SALA.verga,"),
("  B.flush(kit);\n  kit.bake();\n","  for (const q of verga.panels) emCinza(q.mat, 1.5);\n  A.U.daFrase(verga, { forca: 2.6, alcance: 3.6 });\n  B.flush(kit);\n  kit.bake();\n  caixaS10(kit, A, SALA);\n  campoS10(kit, A, SALA);\n  const bracos = bracosS10(kit, A, SALA);\n  const fim = comS11 ? null : saidaS10(kit, A, SALA);\n  if (fim) fim.visible = false;\n"),
("  const peso = solto(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), M.clara));\n","  solto(calhas.malha(A.pecas));\n  const peso = solto(new THREE.Mesh(pesoS10(), A.ferro));\n  const corrente = solto(new THREE.Mesh(correnteS10(4.2), A.ferro));\n  const ELO = corrente.geometry.attributes.position.count / Math.round(4.2 / 0.09);\n"),
("  const pedraM = new THREE.MeshLambertMaterial({ color: 0xc9c6bb, emissive: 0x1c1c1b });","  const pedraM = emCinza(new THREE.MeshLambertMaterial({ color: 0xc9c6bb, emissive: 0x3a3a38, flatShading: true }), 1.1, 0.75);"),
("      const m = solto(new THREE.Mesh(pedraG, pedraM));\n      m.position.copy(lugar(i, k));\n      m.rotation.set(k, i, k * 2);\n      m.castShadow = true;\n      return m;","      const m = new THREE.Object3D();\n      m.position.copy(lugar(i, k));\n      m.rotation.set(k, i, k * 2);\n      return m;"),
("  const viajam: { m: THREE.Mesh;","  const viajam: { m: THREE.Object3D;"),
("    const m = solto(new THREE.Mesh(pedraG, pedraM));\n    m.visible = false;\n    return m;\n  });\n","    const m = new THREE.Object3D();\n    m.visible = false;\n    return m;\n  });\n  // (todas num desenho só)\n  const TODAS = [...nosCochos.flat(), ...reserva];\n  const pedras = solto(new THREE.InstancedMesh(pedraG, pedraM, TODAS.length));\n  pedras.frustumCulled = false;\n  const NADA = new THREE.Matrix4().makeScale(0, 0, 0);\n  const assenta = () => {\n    TODAS.forEach((m, i) => {\n      if (m.visible) m.updateMatrix();\n      pedras.setMatrixAt(i, m.visible ? m.matrix : NADA);\n    });\n    pedras.instanceMatrix.needsUpdate = true;\n  };\n"),
("(m.visible = k < n - viajam.filter((v) => v.para === i).length)));\n  poe();","(m.visible = k < n - viajam.filter((v) => v.para === i).length)));\n  poe();\n  assenta();"),
("    const n = leva(b, conta);\n","    const n = leva(b, conta);\n    if (!solved) bracos.age(i);\n"),
("lamina(kit, l, 7460 + i * 20));","lamina(kit, l, 7460 + i * 20, undefined, A.U, { pele: A.pele }));"),
("frase(kit, `c${i}`, ins)),","frase(kit, `c${i}`, ins, { luz: A.U.daFrase(ins, { forca: 1.5, alcance: 1.5 }) })),"),
("    ambience: arDoCampo(SALA.ecos, PAS.y),\n","    ambience: arDoCampo(SALA.ecos, PAS.y),\n    dressCorridor: corredor6(),\n    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[X0, SALA.mundo.saida.z - 1], [X0, SALA.mundo.saida.z + 1]]),\n"),
("      peso.position.set(px, 0.32 + 3.6 * cl(falta / SALA.sino.cada), pz - 0.36);\n","""      // O PESO: cai um dente a cada segundo e meio, e trava (o clique é o de `oPeso`). Bateu: fica meio segundo no chão, e a corrente o ergue em sete décimos (o som dela
      // começa aí); o dente seguinte já o acha lá no alto
      {
        const d = SALA.sino.cada - falta;
        const k = Math.floor(d / 1.5 + 1e-6);
        const desce = 3.92 - 0.45 * (k + suave(cl((d - 1.5 * k - 1.25) / 0.25)));
        const y = batidas && d < 1.2 ? 0.32 + (3.92 - 0.32) * suave(cl((d - 0.5) / 0.7)) : Math.max(0.32, desce);
        peso.position.set(px, y, pz - 0.36);
        corrente.position.set(px, y + 0.24, pz - 0.36);
        corrente.geometry.setDrawRange(0, ELO * Math.max(0, Math.ceil((4.28 - y - 0.24) / 0.09)));
      }
      bracos.anda(dt);
      if (viajam.length || conta.join() !== vista) assenta();
"""),
("        if (u < 1) continue;\n","        if (u < 1) continue;\n") ,
("      for (const l of laminas) l.anda(dt);\n","      for (const l of laminas) l.anda(dt);\n      if (fim) fim.visible = doorK > 0;\n      A.anda(kit);\n"),
])
s=open(p).read()
# a calha vestida
a=s.index("    const calha = new THREE.Mesh("); b=s.index("    // (inclinada: o dado bate nela aos pedaços)")
s=s[:a]+"    calhaS10(calhas, p, q, deitada ? 0.24 : 0.26, PEDRA_R + 0.01);\n"+s[b:]
a=s.index("  for (const [x, y, z, k] of [[-4.5, 4.2, -3.6, 11]"); b=s.index("\n",a)
s=s[:a]+"  // (as luzes de verdade: só para as pedras, a mão e o dado; a pedra da sala tem a dela)\n  for (const [x, y, z, k] of [[-3.6, 3.6, -5.2, 9], [3.6, 3.6, -5.2, 9], [0, 4.6, -11, 8]]) kit.light(x, y, z, 0xe6e6ea, k).shadow = false;"+s[b:]
s=s.replace("      if (viajam.length || conta.join() !== vista) assenta();\n","      assenta();\n")
open(p,'w').write(s)
