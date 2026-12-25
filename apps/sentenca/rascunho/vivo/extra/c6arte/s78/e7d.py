import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiudaArte.ts',[
("    if (P6.x < ${n3(mx1 - 0.015)}) {\n      if (P6.y > ${n3(VERGA - 0.01)}) ex6 += 0.62 * (0.45 + 0.55 * max(N6.y, 0.0)) * (P6.x < ${n3(mx0 + 0.2)} ? 1.5 : 1.0);",
"""    if (P6.x < ${n3(mx1 - 0.015)} && P6.z > ${n3(mz0 - 0.02)}) {
      if (P6.y > ${n3(VERGA - 0.01)}) ex6 += P6.x < ${n3(mx0 + 0.1)} ? 1.25 * mix(0.55, 1.0, ru6(P6.zy * vec2(0.7, 1.1))) : 0.5 * (0.3 + 0.7 * max(N6.y, 0.0));"""),
("  const [mx0, , mx1] = S.maquina.rect;\n  const meio = S.maquina.largura / 2 + 0.01;","  const [mx0, mz0, mx1] = S.maquina.rect;\n  const meio = S.maquina.largura / 2 + 0.01;"),
("ex6 += mix(0.62, 1.15, a) * (0.5 + 0.5 * max(N6.y, 0.0) + 0.45 * max(N6.x, 0.0));","ex6 += mix(0.3, 0.95, a * a) * (0.42 + 1.15 * max(N6.y, 0.0) + 0.6 * max(N6.x, 0.0));"),
("ex6 += 2.1 * exp(-1.5 * d) * (0.35 + 0.65 * max(dot(N6, l / d), 0.0));","ex6 += 1.7 * exp(-1.9 * d) * (0.35 + 0.65 * max(dot(N6, l / d), 0.0));"),
("    // (onde se fica a mandar)","    // (a frente dela, de cima para baixo: o que chega da escrita e do alto)\n    else if (P6.x < ${n3(mx1 + 0.09)} && P6.z > ${n3(mz0 - 0.02)}) ex6 += 0.17 * smoothstep(-0.5, 5.5, P6.y) + 0.12 * max(N6.y, 0.0);\n    // (onde se fica a mandar)"),
("0.95 * smoothstep(0.1, 0.55, exp(-0.95 * length(P6 - ${FOGO})))","0.95 * smoothstep(0.16, 0.6, exp(-1.05 * length(P6 - ${FOGO})))"),
])
