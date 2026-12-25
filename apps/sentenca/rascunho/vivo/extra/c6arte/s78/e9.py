import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6fundoArte.ts'
ed(P,[
("  const vs = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84, 0.92, 0.97, 1];",
 "  const vs = [0, 0.04, 0.09, 0.15, 0.21, 0.27, 0.33, 0.39, 0.45, 0.51, 0.58, 0.66, 0.74, 0.83, 0.91, 0.97, 1];"),
("""  // (K e a dela: planas em quase toda a altura de uma pessoa, na parte em que os dois riscam; as outras, na faixa da frase)
  const uso: Record<string, [number, number]> = { K: [0.1, 4.2], ela: [1.7, 8.2] };
""","""  // (K e a dela: planas só onde os dois riscam, ou o jogador; as outras, na faixa da frase) [u0, y0, u1, y1]
  const uso: Record<string, number[][]> = {
    K: [[0.7, 0, 2.3, 2.15], [2.2, 1.1, 4.3, 1.95]], // (ele, e a frase que lhe fica ao lado)
    ela: [[1.5, 0, 4.0, 1.65], [3.9, 1.05, 8.0, 1.85]], // (as fileiras e a resposta dela; as seis casas)
  };
"""),
("    if (q) return (1 - suave(2.5, 3.1, y)) * suave(q[0] - 0.5, q[0], u) * (1 - suave(q[1], q[1] + 0.3, u));\n",
 "    if (q) return Math.max(...q.map((z) => suave(z[0] - 0.3, z[0], u) * (1 - suave(z[2], z[2] + 0.3, u)) * (z[1] ? suave(z[1] - 0.45, z[1], y) : 1) * (1 - suave(z[3], z[3] + 0.55, y))));\n"),
("export const DOS_DOIS = ['K', 'ela'];","""export const DOS_DOIS = ['K', 'ela'];
// (as lâminas dos dois: mesmo esticado, o pano guarda a sombra larga das dobras; e a bainha, cosida embaixo)
const DOBRAS = /* glsl */ `{
  float w = 0.5 + 0.5 * sin(P6.x * 3.3 + 1.2 * sin(P6.x * 1.1 + 0.7) + 0.35 * P6.y) * (0.75 + 0.25 * sin(P6.x * 7.9 + P6.y * 0.5));
  ex6 *= 0.7 + 0.42 * w;
  float b = P6.y - 0.13;
  ex6 *= 1.0 - 0.5 * step(abs(b), 0.012) + 0.12 * step(b, -0.012);
}`;"""),
("extra: PANO(DOS_DOIS.includes(id) ? 0.46 : 0.6) }),","extra: DOS_DOIS.includes(id) ? PANO(0.5) + DOBRAS : PANO(0.6) }),"),
])
