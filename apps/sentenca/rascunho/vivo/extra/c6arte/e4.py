def ed(p,subs):
    s=open(p).read()
    for a,b in subs:
        assert a in s,(p,a[:80]); s=s.replace(a,b,1)
    open(p,'w').write(s)
ed('src/scene/rooms/c6porumtriz.ts',[
("import { apagada, caixa, comeca6, frase, lamina, mats6, seis, TEMA6, type LaminaDef } from './c6kit';","import { apagada, caixa, comeca6, frase, lamina, seis, TEMA6, type LaminaDef } from './c6kit';\nimport { emCinza } from './c6arte';\nimport { caixaS2, calhaS2, cavaletesS2, comecaS2, correnteS2, fechoS2, pedraDaTres, pedraGrande, pedraPequena, prateleira, vidaS2 } from './c6porumtrizArte';"),
("  const M = mats6();\n","  const A = comecaS2(); // (a pedra e a luz: c6porumtrizArte.ts)\n  const M = { rocha: A.rocha, clara: A.degrau };\n  kit.slab = kit.stone = A.degrau;\n"),
("floorPlane(X0, X1, Z0, Z1, 0, kit.stone, 2 * ST)","floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST)"),
("connected: comS3, wallMat","connected: comS3, fria: true, wallMat"),
("""    for (let x = a + 0.2; x < d; x += 0.4) B.stone(0.05, y1 - y0, 0.05, M.ferro, x, (y0 + y1) / 2, (c + f) / 2);
    for (let y = y0 + 0.05; y < y1; y += 2.15) B.stone(d - a, 0.07, 0.07, M.ferro, (a + d) / 2, y, (c + f) / 2);
""",""),
("  kit.bake();\n","  kit.bake();\n  caixaS2(kit, A, SALA);\n  if (!comS3) fechoS2(kit, A.U, SALA.mundo.saida.x, Z0 - 3.2);\n  const ecos = vidaS2(kit);\n"),
("""  const bloco = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, pai: THREE.Object3D = kit.group) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.userData.noPlan = true;
    pai.add(m);
    kit.surfaces.push(m);
    return m;
  };
""","""  const peca = (m: THREE.Mesh, pai: THREE.Object3D = kit.group) => {
    m.userData.noPlan = true;
    if (m.parent !== pai) pai.add(m);
    kit.surfaces.push(m);
    return m;
  };
"""),
("{ s: bloco(LADO.s, LADO.s, LADO.s, M.clara, 0, 0, ZP), b: bloco(LADO.b, LADO.b, 2, M.clara, 0, 0, ZP) }","{ s: peca(pedraPequena(A, LADO.s)), b: peca(pedraGrande(A, LADO.b, LADO.b, 2)) }"),
("l.id === 'L' ? () => dentroDe(LBOX)() : undefined));","l.id === 'L' ? () => dentroDe(LBOX)() : undefined, A.U));"),
("""    bloco(x1 - x0, y1 - y0, z1 - z0, M.lamina, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, corpo);
    const v = bloco(x1 - x0, y1 - y0, z1 - z0, M.nada, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, some);
    kit.surfaces.pop();
    v.userData.noCollide = v.userData.noShadow = true;
    apagada(kit.inscribe({ words: p.palavras, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: z1 + 0.012, nx: 0, nz: 1, size: 0.42, age: 0.08, seed: 6300 + i }), corpo, some);
""","""    const pq = prateleira(A, p.caixa, i);
    pq.grupo.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    pq.pedra.position.copy(pq.grupo.position);
    peca(pq.pedra, corpo);
    kit.group.add(pq.grupo); // (a cópia que se abre, e os pontos do que ela era)
    abrem.push(pq);
    const ins = kit.inscribe({ words: p.palavras, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: z1 + 0.012, nx: 0, nz: 1, size: 0.42, age: 0.08, seed: 6300 + i });
    const luz = A.U.daFrase(ins, { forca: 1.5, alcance: 3 });
    for (const q of ins.panels) emCinza(q.mat, 1.5);
    apagada(ins, corpo, some, true);
"""),
("  const prats = SALA.prateleiras.map(","  const abrem: { anda(dt: number): void }[] = [];\n  const prats = SALA.prateleiras.map("),
("        some.visible = on;\n        box.min.y","        some.visible = on;\n        pq.risca(on);\n        luz.liga(on ? 0 : 1);\n        box.min.y"),
("      ocupado: dentroDe(solidoP),","      semPontos: true,\n      ocupado: dentroDe(solidoP),"),
("  bloco(2.9, 0.16, 2.0, M.ferro, 0, 0, 0, calha).userData.noCollide = true;","  peca(calhaS2(A, calha), calha).userData.noCollide = true;\n  cavaletesS2(kit, A, calha.position);"),
("""  const PEDRA3 = new THREE.MeshLambertMaterial({ color: 0xa8a8a4, emissive: 0x0c0c0e, transparent: true });
  const pedra3 = bloco(D3, D3, D3, PEDRA3, P3.p[0], D3 / 2, P3.p[1]);
""","""  const pesa3 = pedraDaTres(A, D3);
  const pedra3 = pesa3.grupo;
  pedra3.position.set(P3.p[0], D3 / 2, P3.p[1]);
  kit.group.add(pedra3);
  peca(pesa3.pedra, pedra3);
  abrem.push(pesa3);
"""),
("""    return frase(kit, p.nome[1], kit.inscribe({ words: p.nome, x, y, z, nx, nz, size: 0.36, age: 0.08, seed: 6320 + i }));""","""    const ins = kit.inscribe({ words: p.nome, x, y, z, nx, nz, size: 0.36, age: 0.08, seed: 6320 + i });
    return frase(kit, p.nome[1], ins, { luz: A.U.daFrase(ins, { forca: 1.5, alcance: 3.4 }) });"""),
("""  bloco(0.05, 4.9, 0.05, M.ferro, 7.9, 2.45, -8.7).userData.noCollide = true;
  bloco(6.4, 0.05, 0.05, M.ferro, 4.7, 4.9, -8.9).userData.noCollide = true;
""","  correnteS2(kit, A);\n"),
("""  const linhas = SALA.porta.map((w, i) => frase(kit, `porta${i}`, kit.inscribe({ words: w, x: SALA.mundo.saida.x, y: 4.75 - i * 0.6, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.46, age: 0.05, seed: 6340 + i }), { confirmado: true })); // i18n-ok (um id)""","""  const linhas = SALA.porta.map((w, i) => {
    const ins = kit.inscribe({ words: w, x: SALA.mundo.saida.x, y: 4.75 - i * 0.6, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.46, age: 0.05, seed: 6340 + i });
    return frase(kit, `porta${i}`, ins, { confirmado: true, luz: i === 1 ? A.U.daFrase(ins, { forca: 1.6, alcance: 5 }) : undefined }); // i18n-ok (um id)
  });
  for (const l of linhas) for (const m of l.corpo!()) m.traverse((q) => (q as THREE.Mesh).isMesh && emCinza((q as THREE.Mesh).material as THREE.Material, 1.5));"""),
("riscar: (on) => void (PEDRA3.opacity = on ? 0.4 : 1) },","riscar: (on) => pesa3.risca(on), semPontos: true },"),
("  for (const [x, y, z, k] of [[-2, 6.6, -5.4, 26], [4.6, 3.9, -6.9, 20], [1.2, 9.6, -7, 14], [-2.2, 5.6, -14.8, 24], [-6.4, 3.6, -1.4, 10], [3.9, 3.2, -9.9, 8]])","  // (as de verdade são para o dado, a mão, as placas e as letras; a da pedra é a conta de c6arte.ts)\n  for (const [x, y, z, k] of [[-2, 5.6, -5.4, 12], [4.6, 3.6, -6.9, 9], [1.2, 9.6, -7, 8], [-2.2, 4.6, -14.8, 11], [-6.4, 3.6, -1.4, 6], [3.9, 3.2, -9.9, 5]])"),
("      kit.tick(dt, t);\n","      kit.tick(dt, t);\n      A.U.anda(kit);\n      for (const l of laminas) l.anda(dt);\n      for (const q of abrem) q.anda(dt);\n      for (const q of ecos) q.anda(dt, t, ctx.here() && ctx.dark() <= 0);\n"),
])
