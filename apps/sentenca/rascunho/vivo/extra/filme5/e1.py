from ed import ed
ed('manto.ts',[
("trava?: (t: number) => number;","trava?: (t: number) => number; forma?: (t: number) => number;"),
("      const tv = o.trava?.(t) ?? 0.982;\n","      const tv = o.trava?.(t) ?? 0.982;\n      const fm = o.forma?.(t) ?? 0; // (quanto o pano quer voltar ao cair dele, direito)\n"),
("      for (let it = 0; it < 9; it++)\n","""      if (fm > 0) o.pecas.forEach((q, p) => {
        const mx = A[p].reduce((a, b) => a + b[0], 0) / q.n;
        for (let i = 0; i < q.n; i++) for (let j = 1; j < NOS; j++) { const k = (off[p] + i * NOS + j) * 2; const u = j / (NOS - 1); x[k] += (mx + (A[p][i][0] - mx) * mix(1, q.roda ?? 1, u) - x[k]) * fm; x[k + 1] += (Math.min(Y, A[p][i][1] + q.L[i] * u) - x[k + 1]) * fm; }
      });
      for (let it = 0; it < 9; it++)
"""),
("  if (a > b) { const f = [c.pE[2], c.pD[2]]; for (const q of f) poe(q[0], 0.05 * h); }","  if (a > b) { if (y < o[1]) poe(o[0], 0.1 * h); else for (const q of [c.pE[2], c.pD[2]]) poe(q[0], 0.05 * h); }"),
])
ed('tamanho.ts',[
("  trava: (t) => (t > 1.02 && t < 1.5 ? 0.93 : 0.978),\n","  trava: (t) => (t > 1.02 && t < 1.9 ? 0.93 : 0.978),\n  forma: (t) => 0.05 * de(t, 1.42, 1.6) * (1 - de(t, 2.0, 2.5)),\n"),
("yaw > 45 ? -1 : -1]","yaw > 45 || t > 1.14 || t < 0.2 ? -1 : 1]"),
("(t > T4.foge ? -1 : 1) : 1]","(t > T4.foge ? -1 : 1) : t > 1.14 || t < 0.2 ? 1 : -1]"),
("+ 11 * de(t, 4.55, 5.6)","+ 13.5 * de(t, 4.55, 5.75)"),
("  let mE: P2 = [mix(hx - lg, peito[0] - 1.3, fecha), mix(hy, peito[1], fecha)];","  const ja = de(t, 0.1, 0.4); // (a esquerda chega ao pano um pouco depois)\n  let mE: P2 = [mix(mix(x + 1, hx - lg, ja), peito[0] - 1.3, fecha), mix(mix(GY4 - 24, hy, ja), peito[1], fecha)];"),
("  const F = [0, 0.13, 0.32, 0.6, 1];","  const F = [0, 0.13, 0.32, 0.6, 1];\n  const S = 5;"),
("    const m = 3;\n    for (let c = 0; c < m; c++) { const f = [[mix(p[0][0], p[1][0], c / m), p[0][1]], [mix(p[0][0], p[1][0], (c + 1) / m), p[0][1]], [mix(p[3][0], p[2][0], (c + 1) / m), p[2][1]], [mix(p[3][0], p[2][0], c / m), p[2][1]]]; const L = luz((f[0][0] + f[2][0]) / 2, (a + b) / 2)","    const m = 6;\n    const em = (u: number, v: number) => [mix(mix(p[0][0], p[1][0], u), mix(p[3][0], p[2][0], u), v), mix(p[0][1], p[2][1], v)];\n    for (let c = 0; c < m; c++) for (let e = 0; e < S; e++) { const f = [em(c / m, e / S), em((c + 1) / m, e / S), em((c + 1) / m, (e + 1) / S), em(c / m, (e + 1) / S)]; const L = luz((f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2)"),
])
