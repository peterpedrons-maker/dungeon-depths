import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6vistacansada.ts',[
("// Graybox: a arte é do cenógrafo; os textos, do narrador.\n","// A arte está em c6vistacansadaArte.ts (docs/cap6/arte.md); os textos são do narrador.\n"),
("import { c4Mats, solido } from './c4kit';","import { solido } from './c4kit';"),
("import { comeca6, lamina, mats6, TEMA6, type LaminaDef } from './c6kit';","import { corredor6, emCinza, enfeite, noQuadro } from './c6arte';\nimport { biomboS9, caixaS9, comecaS9, trilhosS9 } from './c6vistacansadaArte';\nimport { comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';"),
("  const M = mats6();\n","  const som = new Sombra9();\n  const A = comecaS9(SALA, som);\n  const M = { rocha: A.rocha };\n  kit.slab = kit.stone = A.degrau;\n"),
("  const som = new Sombra9();\n\n  // ══ O CHÃO","\n  // ══ O CHÃO"),
("0, c4Mats().slabs, 2 * ST));\n  {\n    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);\n    c.rotation.x = Math.PI / 2;\n    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);\n    kit.add(c);\n  }\n","0, A.chao, 2 * ST)); // (o teto é da arte)\n"),
("  for (const [a, b] of faixaZ) B.stone(0.1, 1.3, b - a, M.clara,","  for (const [a, b] of faixaZ) B.stone(0.1, 1.3, b - a, A.faixa,"),
("  B.stone(0.1, 1.7, ez1 - ez0, M.clara,","  B.stone(0.1, 1.7, ez1 - ez0, A.faixa,"),
("new THREE.BoxGeometry(LO.larg, 1.1, 0.08), M.lamina);","new THREE.BoxGeometry(LO.larg, 1.1, 0.08), A.lousa);"),
("  kit.inscribe({ words: C12.titulo, x: LO.x, y: LO.y + 0.86,","  const titulo = kit.inscribe({ words: C12.titulo, x: LO.x, y: LO.y + 0.86,"),
("f.aceso, 1, 0, 1.4, 0.55));\n  kit.bake();\n","f.aceso, 1, 0, 0.01, 0.55)); // (a poça de luz do braseiro, não: a luz no chão é a da regra)\n  for (const l of kit.emitters) l.shadow = false; // (nem a sombra de verdade: a pedra não a vê, e custava seis desenhos da sala por chama)\n  for (const q of titulo.panels) emCinza(q.mat, 1.5);\n  kit.bake();\n  caixaS9(kit, A, SALA, { oeste: faixaZ, alto: 1.3, leste: C12.faixa, altoL: 1.7 });\n  trilhosS9(kit, A, SALA);\n"),
("  // ══ A SOMBRA, no chão e nas faixas; e A CAL ══\n","  // ══ A CAL ══ (a sombra está na pedra: c6vistacansadaArte.ts)\n"),
("    const m = new THREE.Mesh(new THREE.BoxGeometry(r[2] - r[0], SALA.biomboAlto, r[3] - r[1]), M.rocha);","    const m = new THREE.Mesh(biomboS9(r[2] - r[0], SALA.biomboAlto, r[3] - r[1], 7310 + i), A.biombo);"),
("SALA.biombos.map((b) => {","SALA.biombos.map((b, i) => {"),
("lamina(kit, l, 7320 + i * 20));","lamina(kit, l, 7320 + i * 20, undefined, A.U, { pele: A.pele }));"),
("  const fundoM = new THREE.MeshBasicMaterial({ color: 0x030304 });\n  const tampaM = new THREE.MeshLambertMaterial({ color: 0xe4e4e0, emissive: 0x3a3a38 });","  const fundoM = new THREE.MeshBasicMaterial({ color: 0x030304 });\n  const tampaM = emCinza(new THREE.MeshLambertMaterial({ color: 0xe4e4e0, emissive: 0x3a3a38 }));"),
("    ambience: somDoFogo.ar,\n","    ambience: somDoFogo.ar,\n    dressCorridor: corredor6(),\n    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[X0, SALA.mundo.saida.z - 1], [X0, SALA.mundo.saida.z + 1]]),\n"),
("fogos[i].arde() ? 1 - ctx.dark() : 0]), L);","fogos[i].arde() ? 1 - ctx.dark() : 0]), L, t);\n      A.anda(kit);"),
])
s=open(R+'c6vistacansada.ts').read()
a=s.index("  {\n    const ch = solto("); b=s.index("  const linha = F.palavras.map(")
s=s[:a]+s[b:]
a=s.index("    // (o trilho, no chão)\n"); b=s.index("    return { g, box: { min: V(0, 0, 0)")
s=s[:a]+s[b:]
s=s.replace("const luzes = (corpo = true): Luzes","// (na placa, o patamar e os dois degraus altos são uma caixa só, que é o que são juntos; cada caixa com a altura dela)\n  const JUNTAS = [Math.min(...FIXAS.map((r) => r[0])), PAT.z0, Math.max(...FIXAS.map((r) => r[2])), PAT.z1];\n  const naPlaca = (L: Luzes): Luzes => ({ ...L, caixas: [JUNTAS, ...L.caixas.slice(FIXAS.length)] });\n  SALA.laminas.forEach((l, i) => (som.alturas.value[1 + biombos.length + i] = l.alto));\n  const luzes = (corpo = true): Luzes",1)
s=s.replace("1 - ctx.dark() : 0]), L, t);","1 - ctx.dark() : 0]), naPlaca(L), t);")
open(R+'c6vistacansada.ts','w').write(s)
