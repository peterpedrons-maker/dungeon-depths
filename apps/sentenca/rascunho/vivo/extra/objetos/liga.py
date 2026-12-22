import re
R='/home/user/dungeon-depths/apps/sentenca/'
S=R+'src/scene/rooms/'
def troca(f,pares):
    s=open(f,encoding='utf-8').read()
    for a,b in pares:
        assert s.count(a)==1,(f,s.count(a),a[:70])
        s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
troca(S+'vestibulo.ts',[
 ("import { windNear } from '../ambience';\n","import { windNear } from '../ambience';\nimport { propsVestibulo } from './cap1Props';\nimport { rarosFila } from '../sonsCap1';\n"),
 ("  kit.bake();\n  if (A2) {\n","  if (A2) propsVestibulo(kit, X0, X1, Z1); // (22/12, docs/props_salas.md: a fila de quem esperava a vez; o último tramo fica vazio)\n  kit.bake();\n  if (A2) {\n"),
 ("            ],\n          }\n        : undefined,\n    dieFloor","            ],\n          }\n        : A2\n          ? { raros: rarosFila(X0) } // (o banco e a corda da fila, de longe em longe)\n          : undefined,\n    dieFloor"),
])
troca(S+'chamaCurta.ts',[
 ("import { mkBox, roomShell } from './shell';\n","import { mkBox, roomShell } from './shell';\nimport { propsGrades } from './cap1Props';\nimport { rarosGrades, somTrapos } from '../sonsCap1';\n"),
 ("  // colunas em zigue-zague na galeria (fora dos labirintos)\n  S.pillar(1.6, zs(12), 0.8);\n  S.pillar(-0.6, zs(19.5), 0.8);\n  S.pillar(2.6, zs(16.5), 0.8);\n","  // colunas em zigue-zague na galeria (fora dos labirintos)\n  const COLUNAS: [number, number][] = [[1.6, zs(12)], [-0.6, zs(19.5)], [2.6, zs(16.5)]];\n  for (const [x, z] of COLUNAS) S.pillar(x, z, 0.8);\n"),
 ("  S.decorate();\n","  S.decorate();\n  // (22/12, docs/props_salas.md) quem visitava, deste lado do portão; quem ficava, do outro. Rente às paredes: longe do óleo, dos braseiros e da corrida\n  propsGrades(kit, { X0, X1, H, gateZ: GATE_Z, portao: grate, colunas: COLUNAS.map(([, z]) => z) });\n"),
 ("ctx.here()) ctx.sfx('latchOpen', 'grade', new THREE.Vector3(0, 1.6, GATE_Z), 0.8);\n","ctx.here()) {\n        ctx.sfx('latchOpen', 'grade', new THREE.Vector3(0, 1.6, GATE_Z), 0.8);\n        somTrapos(ctx, GATE_Z); // (e os trapos atados nas barras roçam junto)\n      }\n"),
 ("    surfaceAt: (x, z) => kit.surfaceAt(x, z),\n","    surfaceAt: (x, z) => kit.surfaceAt(x, z),\n    ambience: { raros: rarosGrades(X1) }, // (a corrente da tarimba caída, de longe em longe)\n"),
])
troca(S+'respiro2.ts',[
 ("import { muralTex } from '../murais';\n","import { muralTex } from '../murais';\nimport { propsBanhos } from './cap1Props';\nimport { rarosBanhos } from '../sonsCap1';\n"),
 ("  kit.bake();\n\n  return {\n    skyHoles: SKY,","  propsBanhos(kit, { HALL, EY, pools: POOLS }); // (22/12, docs/props_salas.md: o que os banhistas deixaram; a piscina funda fica limpa)\n  kit.bake();\n\n  return {\n    skyHoles: SKY,"),
 ("ambience: { quiet: true },","ambience: { quiet: true, raros: rarosBanhos(HALL) },"),
])
