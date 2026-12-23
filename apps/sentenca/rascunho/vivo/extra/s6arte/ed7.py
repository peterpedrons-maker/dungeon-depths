exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
ed(A,[
("[[M.beira, 0], [0.55, 0]","[[M.beira + 0.35, 0], [0.55, 0]"),
("gasto6 = smoothstep(1.15, 0.25, d + (n6 - 1.2) * 0.35);","float t6 = (man6(vP5.xz * 1.4) - 0.5) * 0.5;\n            gasto6 = smoothstep(0.95, 0.2, d + t6);"),
("vP5.z + (n6 - 1.2) * 0.25)","vP5.z + t6)"),
("+ (n6 - 1.2) * 0.3);\n          else","+ (man6(vP5.xz * 1.4) - 0.5) * 0.5);\n          else"),
])
ed(R+'types.ts',[("  // (DESIGN.md §136) a entrada desta sala NÃO vem","  // (cap. 5, a varanda 5→6) a sala seguinte só se vê desta, e esta dela, quando isto diz que sim (uma galeria que dobra duas vezes entre as duas portas)\n  vistaSeguinte?: () => boolean;\n  // (DESIGN.md §136) a entrada desta sala NÃO vem")])
ed(R+'engine/world.ts',[("        portals.push({ a: i, b: i + 1, box });","        portals.push({ a: i, b: i + 1, box, quando: a.vistaSeguinte });")])
ed(R+'rooms/c5ferrovelho.ts',[("    dressCorridor: VARANDA.veste,\n","    dressCorridor: VARANDA.veste,\n    vistaSeguinte: naVaranda,\n")])
