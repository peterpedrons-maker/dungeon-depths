from ed import ed
ed('manto.ts',[
("  return [pano, boca, ...pele, {","  // (e a sombra da manga no braço: ele nasce do escuro, sem corte)\n  const sb: VItem[] = [[0.0, 0.34, 0.9], [0.34, 0.6, 0.62], [0.6, 0.86, 0.34], [0.86, 1.15, 0.15]].map(([g0, g1, k]): VItem => { const [p, q] = [em(Math.min(F, S * 0.98 + g0 * H)), em(Math.min(F, S * 0.98 + g1 * H))]; const w = rp * 1.42; const N = [-u[1] * w, u[0] * w]; return { f: [[p[0] + N[0], p[1] + N[1]], [q[0] + N[0], q[1] + N[1]], [q[0] - N[0], q[1] - N[1]], [p[0] - N[0], p[1] - N[1]]], k, x: true }; });\n  return [pano, boca, ...pele, {"),
("mudo: true, dep: [{ p: oval(0.97, Math.PI","mudo: true, dep: [...sb, { p: oval(0.97, Math.PI"),
])
ed('tamanho2.ts',[("...bt, ancas(B),","ancas(B), ...bt,")])
