import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/filme5')
from ed import ed
ed('tamanho2.ts',[
("// ── a gola, de uns ombros para os outros ──\n","// ── a gola, de uns ombros para os outros ──\n// (primeiro escorrega-lhe dos ombros: a gola desce pelos braços, a camisa aparece, as mangas vão-se franzindo até aos pulsos; só depois sai do corpo)\nconst desce9 = (t: number) => de(t, 2.26, 2.72);\n"),
("  if (dono && t < 2.5) P[0] = a;\n  const u = cl((t - 2.3) / (T9.veste - 0.12 - 2.3)) * (P.length - 1);","  if (dono && t < 2.8) P[0] = [a[0], a[1] + 9.5];\n  const u = cl((t - 2.6) / (T9.veste - 0.1 - 2.6)) * (P.length - 1);"),
("P: P2[] = [[69.5, 29], [68, 28.5],","P: P2[] = [[69.5, 38], [67, 33],"),
("  return { ...g, solto: de(t, T9.solta, 2.55)","  if (dono) { const d = desce9(t); g.y += 9.5 * d; g.rx *= 1 + 0.12 * d; g.rz *= 1 + 0.35 * d; }\n  return { ...g, solto: de(t, 2.6, 2.84)"),
("larg: 9.5 - 2.5 * Math.sin(Math.PI * de(t, 2.4, 3.8))","larg: 9.5 - 2.5 * Math.sin(Math.PI * de(t, 2.6, 3.8))"),
("if (u > 2.4 && u < 3.55)","if (u > 2.68 && u < 3.55)"),
("0.012 * de(t, 2.4, 2.7)","0.012 * de(t, 2.65, 2.9)"),
("  if (noA) {\n","""  const d9 = desce9(t);
  if (noA && d9 > 0.02) {
    const cz = capuz(A.cab[0] + 7, A.cab[1] + 7.5 + 9.5 * d9, RC * 0.85, { yaw, ang: A.ang + 50 + 40 * d9 });
    // (a manga de cada braço, a partir do sítio aonde o ombro do pano já desceu)
    const mg = (la: 1 | -1) => {
      const [o, k, w] = la > 0 ? A.bE : A.bD;
      const [l1, l2] = [Math.hypot(k[0] - o[0], k[1] - o[1]), Math.hypot(w[0] - k[0], w[1] - k[1])];
      const s = 0.8 * d9 * (l1 + l2);
      const at = (q: number): P2 => (q < l1 ? [mix(o[0], k[0], q / l1), mix(o[1], k[1], q / l1)] : [mix(k[0], w[0], (q - l1) / l2), mix(k[1], w[1], (q - l1) / l2)]);
      return manga([at(s), at(mix(s, l1 + l2, 0.5)), w], Math.min(L, (l1 + l2 - s) * 0.9), r * (1 + 0.15 * d9), maoDe(A, la), { peso: 0.04 * HA * (1 + d9), bal: bal * la, r0: 1.05, pulso: 0.0155 * HA });
    };
    ga = bloco([...ab.tras, ...cz, ...bracoDe(A, 1), ...mg(1), ...sa.baixo, ...sa.tronco, ...ab.frente, ...sa.tronco.slice(0, 1), ...sa.cabeca, ...bracoDe(A, -1), ...mg(-1)], HA, 0.0105, 0.0052);
  } else if (noA) {
"""),
("    const cai = de(t, T9.solta - 0.12, T9.solta + 0.14);","    const cai = de(t, T9.solta - 0.28, T9.solta + 0.02);"),
])
