import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6sempreArte.ts',[
("const FUNDO = 0.36;","const FUNDO = 0.2;"),
("poe(pedra(q, k), meio(k) - 0.2), poe(ANDA, meio(k) + 0.075)","poe(pedra(q, k), meio(k) - 0.208), poe(ANDA, meio(k) + 0.03)"),
("  S.pedra.forEach((q, k) => (poe","  // (ele quase no meio do quadro: as pontas da laje cortam-no pelo corpo, e não lhe deixam só uma mão)\n  S.pedra.forEach((q, k) => (poe"),
("const meia = 0.074 - y * 0.026","const meia = 0.067 - y * 0.02"),
("  { f: ovo(0.056, 0.568, 0.05, 0.056, 0.012, 0.042, -0.12), tom: 1 },\n  { f: tubo([[0.098, 0.572, 0.01], [0.112, 0.557, 0.009]], 0.012, 1), tom: 1 },","  { f: ovo(0.058, 0.576, 0.056, 0.063, 0.012, 0.042, -0.14), tom: 1 },\n  { f: tubo([[0.106, 0.582, 0.011], [0.122, 0.564, 0.01]], 0.012, 1), tom: 1 },"),
("  return 0.004 + 0.034 * v(5.5) + 0.016 * v(17);","  return 0.004 + 0.02 * v(5.5) + 0.012 * v(17);"),
("      alb6 = 0.43 * mu.a * mu.b * 1.25 * (0.84 + 0.24 * t6.r);","      // (o campo da palavra: pedra desbastada, com a marca do cinzel; o dos quadros, alisado)\n      float cz = 0.5 + 0.5 * sin((P6.y * 0.8 + P6.z * 0.6) * 95.0 + 5.0 * ru6(P6.zy * 5.0));\n      float bruto = (0.62 + 0.55 * t6.r) * (0.9 + 0.2 * cz * ru6(P6.zy * 3.0 + 4.0));\n      alb6 = 0.43 * mu.b * 1.25 * mix(1.6 * mu.a * bruto, mu.a * (0.84 + 0.24 * t6.r), qd);"),
("      ex6 += (0.16 + 1.7 * fr * fr) * qd;","      ex6 += (0.2 + 2.6 * fr * fr) * qd;"),
])
