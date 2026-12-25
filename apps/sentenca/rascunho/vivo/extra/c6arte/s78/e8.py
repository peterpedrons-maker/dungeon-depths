import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6kit.ts',[
("export function lamina(kit: Kit, l: LaminaDef, seed: number, ocupado?: () => boolean, luz?: Luz6): Lamina {",
 "// (`o`: a sala que veste as lâminas de outro jeito: a pele, e a forma, que não pode sair da caixa)\nexport function lamina(kit: Kit, l: LaminaDef, seed: number, ocupado?: () => boolean, luz?: Luz6, o: { pele?: Pedra6; forma?: (w: number, h: number, d: number) => THREE.BufferGeometry } = {}): Lamina {"),
("  const geo = new THREE.BoxGeometry(w, h, d);\n  {","  const geo = o.forma?.(w, h, d) ?? new THREE.BoxGeometry(w, h, d);\n  if (!o.forma) {"),
("(l.nivel ?? 1.9) + 0.75), k: 1 } })","(l.nivel ?? 1.9) + 0.75), k: 1 }, ...o.pele })"),
("import { Desfaz, emCinza, pedra6, pontosDoQueNaoE, type Fio6, type Luz6 } from './c6arte';","import { Desfaz, emCinza, pedra6, pontosDoQueNaoE, type Fio6, type Luz6, type Pedra6 } from './c6arte';"),
])
ed(P+'c6fundo.ts',[
("Nada aponta a fila de casas nem o vão. Graybox: a arte é do cenógrafo; os textos, do narrador.\n",
 "Nada aponta a fila de casas nem o vão.\n// O CAMINHO (docs/cap6/arte.md): o `tanque`, baixo, vai da ponta da lâmina dele à do oeste: quem entra passa diante dele antes de chegar ao meio da sala, de onde ela já se\n// vê; e a `fronha`, ao lado da V3, tapa-a a quem segue dali para a saída. O vão dele até ela fica igual. A arte: c6fundoArte.ts; os textos, do narrador.\n"),
("""  "contador": {"x": 4.1,""","""  "tanque": {"alto": 0.8, "rects": [[-1.1, -15.05, 2.53, -14.15], [-1.5, -14.15, -0.7, -12.07]]},
  "fronha": {"id": "fronha", "eixo": "z", "c": -6.4, "de": -3.5, "ate": -1.6, "alto": 3.3, "palavras": []},
  "contador": {"x": 4.1,"""),
("import { caixa, comeca6, lamina, mats6, TEMA6, type LaminaDef } from './c6kit';","import { corredor6, noQuadro } from './c6arte';\nimport { pelaPorta, semCostas } from './c6corte';\nimport { caixa, comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';\nimport { caixasDasPilhas, caixaS8, comecaS8, lencolDe, tanqueS8, varaisS8 } from './c6fundoArte';\nimport { saida78 } from './c6letramiudaArte';"),
("  const M = mats6();\n  const M4 = c4Mats();\n","  const A = comecaS8(SALA);\n  const M = { rocha: A.rocha };\n  kit.slab = kit.stone = A.degrau;\n  const M4 = c4Mats();\n"),
("0, M4.slabs, 2 * ST)","0, A.chao, 2 * ST)"),
("  if (!comS9) B.stone(1.5, 2.4, 0.12, M.lamina, SALA.mundo.saida.x, 1.2, Z1 + 3.05);\n",""),
("solido(B, kit.slab, boxes, rects, PAT.x0","solido(B, A.chao, boxes, rects, PAT.x0"),
("  B.flush(kit);\n  kit.bake();\n\n  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 7000 + i * 20));\n",
"""  // ══ O TANQUE ══ o de lavar e a pedra de bater, à altura da cinta: vê-se por cima
  for (const [x0, z0, x1, z1] of SALA.tanque.rects) solido(semDesenho, A.rocha, boxes, rects, x0, 0, z0, x1, SALA.tanque.alto, z1);
  boxes.push(...caixasDasPilhas(SALA));

  B.flush(kit);
  kit.bake();
  caixaS8(kit, A, SALA);
  tanqueS8(kit, A, SALA);
  varaisS8(kit, A, SALA);
  saida78(kit, A, SALA, !comS9);

  const laminas = ([...SALA.laminas, SALA.fronha] as LaminaDef[]).map((l, i) => lamina(kit, l, 7000 + i * 20, undefined, A.U, { pele: A.pele(l.id), forma: (w, h, d) => lencolDe(l, 7230 + i, w, h, d) }));
"""),
("  const B = new Batch();\n","  const B = new Batch();\n  const semDesenho = new Batch(); // (o que a arte desenha: daqui ficam só as caixas)\n"),
("  const cena = cenaVaral(","  const antes = kit.group.children.length;\n  const cena = cenaVaral("),
("  const groundY = (x: number, z: number) => {","""  // ══ O QUE SE DESENHA ══ (docs/cap6/arte.md) da s7, só o que a porta dela deixa ver
  void antes;
  const daMiuda = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, () => false);
  const costas = semCostas(kit);

  const groundY = (x: number, z: number) => {"""),
("    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),","    vistaSeguinte: () => noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z1], [SALA.mundo.saida.x + 1, Z1]]),\n    dressCorridor: corredor6(),\n    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),"),
("      for (const l of laminas) l.anda(dt);\n","      for (const l of laminas) l.anda(dt);\n      A.anda(kit);\n      const olho = ctx.aim().o;\n      daMiuda(olho, ctx.here());\n      costas(olho);\n"),
])
