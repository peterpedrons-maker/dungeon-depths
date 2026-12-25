import sys; sys.path.insert(0,'..'); sys.path.insert(0,'.')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiuda.ts',[
("// Graybox: a arte é do cenógrafo; os textos, do narrador.\n","// A arte: c6letramiudaArte.ts (docs/cap6/arte.md); os textos, do narrador.\n"),
("import { c4Mats, solido } from './c4kit';","import { solido } from './c4kit';"),
("import { comeca6, frase, lamina, mats6, naoDeDentro, TEMA6, type LaminaDef } from './c6kit';","import { corredor6, emCinza, noQuadro } from './c6arte';\nimport { pelaPorta, semCostas } from './c6corte';\nimport { comeca6, frase, lamina, naoDeDentro, TEMA6, type LaminaDef } from './c6kit';\nimport { caixaS7, comecaS7, folhaS7, maquinaS7, meiaPedra, placaS7 } from './c6letramiudaArte';\nimport { saidaS6 } from './c6correnteArte';"),
("  const M = mats6();\n  const B = new Batch();\n  const FUNDO = new THREE.MeshLambertMaterial({ color: 0x18181b });\n  const PEDRA = new THREE.MeshLambertMaterial({ color: 0xb4b2aa, emissive: 0x1a1a1a });\n",
 "  const A = comecaS7(SALA);\n  const M = { rocha: A.rocha };\n  kit.slab = kit.stone = A.degrau;\n  const B = new Batch();\n  const semDesenho = new Batch(); // (o que a arte desenha: daqui ficam só as caixas)\n"),
("0, c4Mats().slabs, 2 * ST)","0, A.chao, 2 * ST)"),
("  if (!comS8) B.stone(1.5, 2.4, 0.12, M.rocha, SALA.mundo.saida.x, 1.2, Z1 + 3.05);\n",""),
("solido(B, kit.slab, boxes, rects, PAT.x0","solido(B, A.chao, boxes, rects, PAT.x0"),
("""  const meio = MQ.largura / 2;
  const muros = [mz1, ...SALA.pocos.flatMap((p) => [p.z + meio, p.z - meio]), mz0];
  for (let i = 0; i < muros.length; i += 2) B.stone(mx1 - mx0, H, muros[i] - muros[i + 1], M.lamina, (mx0 + mx1) / 2, H / 2, (muros[i] + muros[i + 1]) / 2);
  B.stone(mx1 - mx0, MQ.base, mz1 - mz0, M.lamina, (mx0 + mx1) / 2, MQ.base / 2, (mz0 + mz1) / 2);
  B.stone(mx1 - mx0, H - MQ.boca, mz1 - mz0, M.lamina, (mx0 + mx1) / 2, (H + MQ.boca) / 2, (mz0 + mz1) / 2);
""",""),
("""  for (const p of SALA.pocos) {
    for (let k = 1; k < 5; k++) B.stone(0.03, MQ.boca - MQ.base, 0.03, M.ferro, mx1 - 0.04, (MQ.boca + MQ.base) / 2, p.z - meio + (k * MQ.largura) / 5);
    B.stone(0.05, 0.05, MQ.largura, M.ferro, mx1 - 0.04, 2.3, p.z);
    B.stone(0.04, MQ.boca - MQ.base, MQ.largura, FUNDO, mx0 + 0.02, (MQ.boca + MQ.base) / 2, p.z);
  }
""",""),
("  solido(B, M.lamina, boxes, rects, Q.rect[0], 0.8, Q.rect[1], Q.rect[2], Q.alto, Q.rect[3]);\n",
 "  solido(semDesenho, M.rocha, boxes, rects, Q.rect[0], 0.8, Q.rect[1], Q.rect[2], Q.alto, Q.rect[3]);\n  // (a laje do quadro vai do canto da sala à máquina: as linhas compridas passavam da beira dela, no ar. Ali ninguém cabe; o dado bate nela)\n  for (const [a, b] of [[mz1, Q.rect[1]], [Q.rect[3], Z1]]) boxes.push({ min: V(Q.rect[0], 0.8, a), max: V(Q.rect[2], Q.alto, b) });\n"),
("  kit.inscribe({ words: SALA.verga, x: SALA.mundo.saida.x, y: 3.5, z: Z1 - 0.03, nx: 0, nz: -1, size: 0.42, age: 0.05, seed: 6950 });\n",
 "  {\n    const ins = kit.inscribe({ words: SALA.verga, x: SALA.mundo.saida.x, y: 3.5, z: Z1 - 0.03, nx: 0, nz: -1, size: 0.42, age: 0.05, seed: 6950 });\n    A.U.daFrase(ins, { forca: 1.7, alcance: 4.4 });\n    for (const q of ins.panels) emCinza(q.mat, 1.5);\n  }\n"),
("  kit.bake();\n","  alav.veste((m) => emCinza(m, 1.5));\n  const maquina = maquinaS7(kit, A, SALA);\n  kit.bake();\n  caixaS7(kit, A, SALA);\n  const forro = saidaS6(kit, A, SALA, !comS8);\n"),
("""      const f = solto(new THREE.Mesh(new THREE.BoxGeometry(fundo, alto, larg / 2 - 0.015), M.ferro));
      f.position.set(x, y, z + (s * larg) / 4);
      f.castShadow = true;
      return f;""",
"""      const f = solto(folhaS7(A, fundo, alto, larg / 2 - 0.015, s, 7120 + s, alto > 0.4));
      f.position.set(x, y, z + (s * larg) / 4);
      return f;"""),
("new THREE.MeshBasicMaterial({ color: 0xffe6b4, transparent","new THREE.MeshBasicMaterial({ color: 0xf0eee8, transparent"),
("  const poePorta = (p: Porta) => p.folhas.forEach((f, i) => (f.position.z = p.z + (i ? -1 : 1) * (p.larg / 4 + (p.k * p.larg) / 2)));\n",
"""  // (a folha entra no pilar; nos dois das pontas, que são estreitos, a parte que já não se vê encolhe lá dentro)
  const poePorta = (p: Porta) =>
    p.folhas.forEach((f, i) => {
      const s = i ? -1 : 1;
      const meia = p.larg / 2 - 0.015;
      const perto = p.z + s * (0.0075 + (p.k * p.larg) / 2);
      const cabe = p === tampa ? meia : Math.min(meia, s * ((s > 0 ? mz1 : mz0) - perto) - 0.05);
      f.scale.z = cabe / meia;
      f.position.z = perto + (s * cabe) / 2;
    });
"""),
("    const m = solto(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 1.0), M.lamina));\n    m.position.set(mx1 - 0.62, MQ.placa, p.z - 0.28);",
 "    const m = solto(placaS7(A, 7130));\n    m.position.set(mx1 - 0.62, MQ.placa, p.z - 0.28);"),
("    const e = 0.035;","    const e = 0.042;"),
("""    const meia = (s: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(PED, PED, PED / 2), PEDRA);
      m.position.z = (s * PED) / 4;
      m.castShadow = true;
      g.add(m);
      return m;
    };""",
"""    const meia = (s: 1 | -1) => {
      const m = meiaPedra(A, PED, s, 7140); // (as duas, no lugar delas, encaixam em degrau)
      g.add(m);
      return m;
    };"""),
("    p.a.position.set(0, 0, PED / 4);\n    p.b.position.set(0, 0, -PED / 4);\n","    p.a.position.set(0, 0, 0);\n    p.b.position.set(0, 0, 0);\n"),
("      p.a.position.set(0, -0.25 * k, PED / 4 + 0.35 * k);\n      p.b.position.set(0, -0.25 * k, -PED / 4 - 0.35 * k);\n",
 "      p.a.position.set(0, -0.25 * k, (0.35 + PED / 4) * k); // (cada metade cai para o lado dela e encolhe)\n      p.b.position.set(0, -0.25 * k, -(0.35 + PED / 4) * k);\n"),
("lamina(kit, l, 6920 + i * 20));\n","lamina(kit, l, 6920 + i * 20, undefined, A.U));\n"),
("    const f = frase(kit, id, ins);\n","    const f = frase(kit, id, ins, { luz: { liga: (k) => void (dita7[i] = k) } });\n"),
("  const RISC: Riscavel[] = [];\n","  const RISC: Riscavel[] = [];\n  const dita7 = LEIS.map(() => 1); // (a luz de cada linha: apagada com o NÃO nela, tapada pela portinhola, mais forte quando a Casa a lê)\n  const fios = linhas.map((ins) => A.U.daFrase(ins, { forca: 0.62, alcance: 2.9 }));\n"),
("[[-4.6, 5.2, -2.7, 12], [-4.9, 3.4, -6.8, 6], [-4.9, 3.4, -9.45, 6], [-4.9, 3.4, -12.1, 6], [1.4, 4.6, -4, 11], [1.4, 4.6, -10, 10], [0.4, 5, -15.6, 9], [6, 4.4, -7.6, 8], [6, 4.4, -2.4, 7], [6, 4.4, -14, 7]]",
 "[[-3, 4.2, -4, 6], [1.4, 4, -9, 6], [0.4, 5, -15.6, 5], [6, 4, -7.6, 5]]"),
("  const groundY = (x: number, z: number) => {","  // ══ O QUE SE DESENHA ══ (docs/cap6/arte.md) da s6, só o que a porta dela deixa ver\n  const daCorrente = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, (o) => movem.has(o));\n  const costas = semCostas(kit);\n\n  const groundY = (x: number, z: number) => {"),
("    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),","    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z1], [SALA.mundo.saida.x + 1, Z1]]),\n    dressCorridor: corredor6(),\n    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),"),
("  const solto = <T extends THREE.Object3D>(o: T): T => {\n    o.userData.noPlan = o.userData.noCollide = true;\n","  const movem = new Set<THREE.Object3D>();\n  const solto = <T extends THREE.Object3D>(o: T): T => {\n    o.userData.noPlan = o.userData.noCollide = true;\n    movem.add(o);\n"),
("      for (const l of laminas) l.anda(dt);\n","""      for (const l of laminas) l.anda(dt);
      fios.forEach((f, i) => f.liga(dita7[i] * (i === iTampa ? tampa.k : 1) * (1 + 1.1 * brilho[i])));
      maquina.anda(dt, !!lendo, (i) => !!lendo && acesa[i] && (lendo.i > i || lendo.fez));
      A.anda(kit);
      forro.visible = doorK > 0;
      const olho = ctx.aim().o;
      daCorrente(kit.group.worldToLocal(OLHO.copy(olho)), ctx.here());
      costas(OLHO);
"""),
])
