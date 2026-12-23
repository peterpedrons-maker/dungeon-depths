exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
ed(R+'engine/frame.ts',[("  readonly portals: { a: number; b: number; box: THREE.Box3; }[];","  readonly portals: { a: number; b: number; box: THREE.Box3; quando?: () => boolean }[];")])
ed(R+'kit.ts',[
("  const [clx, clz] = frameDir(q, 0, o.z0 - 1.4);","  const [clx, clz] = frameDir(q, 0, o.z0 - Math.min(1.4, CORR * 0.6));"),
("  mk(CL, ARCH_TOP, cm, -DW, ARCH_TOP / 2, zc, 0, Math.PI / 2);\n  mk(CL, ARCH_TOP, cm, DW, ARCH_TOP / 2, zc, 0, -Math.PI / 2);\n  mk(2 * DW, CL, ceilM, 0, ARCH_TOP, zc, Math.PI / 2, 0);","  if (!o.curto) {\n    // (curto: as paredes e o teto são de quem veste o caminho)\n    mk(CL, ARCH_TOP, cm, -DW, ARCH_TOP / 2, zc, 0, Math.PI / 2);\n    mk(CL, ARCH_TOP, cm, DW, ARCH_TOP / 2, zc, 0, -Math.PI / 2);\n    mk(2 * DW, CL, ceilM, 0, ARCH_TOP, zc, Math.PI / 2, 0);\n  }"),
("      corridorLight.intensity = v * 28;","      corridorLight.intensity = v * (o.curto ? 4 : 28); // (num corredor curto ela fica colada na pedra)"),
])
ed(A,[
("[3.8, -6.65, 1.2], [5.2, -6.65, 1.22], [6.1, -6.65, 0.98], [6.9, -6.8, 0.5]","[3.8, -6.42, 1.45], [5.2, -6.42, 1.46], [6.1, -6.5, 1.15], [6.9, -6.72, 0.55]"),
("step(abs(vP5.z + 6.65), 1.5)","step(abs(vP5.z + 6.42), 1.8)"),
("1.05 + 0.25 * smoothstep(0.3, 0.06,","1.05 + 0.1 * smoothstep(0.3, 0.06,"),
("float c = ${o.lisa ? '0.27'","float c = ${o.lisa ? '0.33'"),
("mix(0.62, 1.5, gasto6)","mix(0.58, 1.75, gasto6)"),
("[[1.1, -0.03], [0.85, 0.003], [0.3, 0.0]","[[M.beira, 0], [0.55, 0], [0.3, 0]"),
("  porta: number; // o x da porta do sul\n","  porta: number; // o x da porta do sul\n  beira: number; // (m) a margem desenhada acaba esta distância antes da água, e a beira gasta continua dali\n"),
])
ed(B,[
("para: PARA, porta: SAI };","para: PARA, porta: SAI, beira: 0.85 };"),
("  bloco(X0, -1, MARG.z1, ESC.x1, MARG.y, ESC.zLow, POLIDA);\n  bloco(X0, -1, Z0, X1, MARG.y, MARG.z1, POLIDA);","  caixa(X0, -1, MARG.z1, ESC.x1, MARG.y, ESC.zLow);\n  caixa(X0, -1, Z0, X1, MARG.y, MARG.z1);\n  bloco(X0, 0, MARG.z1 - M.beira, ESC.x1, MARG.y, ESC.zLow, POLIDA, false);\n  bloco(X0, 0, Z0, X1 + 0.3, MARG.y, MARG.z1 - M.beira, POLIDA, false);"),
])
