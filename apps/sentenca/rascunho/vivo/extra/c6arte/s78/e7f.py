import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiudaArte.ts',[
("const EIXO = { d: 1.16, y: 5.86 };","const EIXO = { d: 1.2, y: 5.76 };"),
("  const [mx0, mz0, mx1] = S.maquina.rect;\n  const meio = S.maquina.largura / 2 + 0.01;","  const [mx0, mz0, mx1, mz1] = S.maquina.rect;\n  const meio = S.maquina.largura / 2 + 0.01;"),
("ex6 += P6.x < ${n3(mx0 + 0.1)} ? 1.25 *","ex6 += P6.x < ${n3(mx0 + 0.1)} || (N6.y < -0.5 && P6.x < ${n3(mx1 - 0.35)}) ? 1.3 *"),
("      ${S.pocos.map((p) => `else if (abs","      else if (P6.z > ${n3(mz1)} && P6.y > ${n3(S.quadro.alto + 0.1)}) ex6 += 1.1 * smoothstep(${n3(S.quadro.alto - 0.1)}, ${n3(VERGA + 0.1)}, P6.y); // (e o que escorre por trás da verga, para cima do quadro)\n      ${S.pocos.map((p) => `else if (abs"),
("ex6 += mix(0.3, 0.95, a * a)","ex6 += mix(0.5, 1.15, a)"),
("ex6 += 0.17 * smoothstep(-0.5, 5.5, P6.y)","ex6 += 0.07 * smoothstep(-0.5, 5.5, P6.y)"),
("roda(0.43, 10, 0.12)","roda(0.37, 10, 0.12)"),
("roda(0.47, 14, 0.24)","roda(0.4, 12, 0.24)"),
("h.caixa(-0.028, -0.75, -0.028, 0.028, 1.02, 0.028, { k: FERRO * 1.9,","h.caixa(-0.028, -0.75, -0.028, 0.028, 0.92, 0.028, { k: FERRO * 1.2,"),
("h.caixa(-0.028, 0.96, -0.035, EIXO.d - hd - 0.36, 1.03,","h.caixa(-0.028, 0.86, -0.035, EIXO.d - hd - 0.3, 0.93,"),
])
