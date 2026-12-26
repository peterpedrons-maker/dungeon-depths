from ed import ed
ed('manto.ts',[
("  const sb: VItem[] = [[0.0","  const Hs = Math.min(H, (F - S * 0.98) * 0.62); // (nunca chega à mão)\n  const sb: VItem[] = [[0.0"),
("S * 0.98 + g0 * H)), em(Math.min(F, S * 0.98 + g1 * H))]","S * 0.98 + g0 * Hs)), em(Math.min(F, S * 0.98 + g1 * Hs))]"),
])
ed('tamanho.ts',[
("yaw > 45 || t > 1.14 || t < 0.2 ? -1 : 1]","yaw > 45 || t > VOLTA4 || t < 0.2 ? -1 : 1]"),
("t > 1.14 || t < 0.2 ? 1 : -1]","t > VOLTA4 || t < 0.2 ? 1 : -1]"),
("const quem4 = (t: number)","const VOLTA4 = 1.62; // (os cotovelos, que iam em baixo, sobem para os lados ao fechar o manto)\nconst quem4 = (t: number)"),
("  // a esquerda: fica no joelho,","""  // (foge pela frente dele, de braço esticado: não é ele quem a leva)
  if (t > T4.foge && t < T4.parede) {
    const o: P2 = [x + 1.2, Sy + 0.6];
    const d: P2 = [mD[0] - o[0], mD[1] - o[1]];
    const l = Math.hypot(d[0], d[1]);
    const f = mix(1, Math.max(1, 13.9 / l), Math.sin(Math.PI * cl((t - T4.foge) / (T4.parede - T4.foge))) ** 0.5);
    mD = [o[0] + d[0] * f, o[1] + d[1] * f];
  }
  // a esquerda: fica no joelho,"""),
("Math.max((0.42 * R) ** 2,","Math.max((0.64 * R) ** 2,"),
("  const mD4 = manga(daGola(c.pesc, c.bD),","""  const vira = de(t, 1.5, 1.74);
  // (o cotovelo passa de baixo para o lado: vem à frente dele, e o braço nunca salta)
  const dobra = (b: P2[], la: 1 | -1): P2[] => {
    if (t < 1.4 || t > 1.8) return b;
    const [k0, k1] = [1, -1].map((s) => cotovelo(b[0], b[2], 0.168 * H4, 0.15 * H4, s * la));
    return [b[0], [mix(k0[0], k1[0], vira), mix(k0[1], k1[1], vira)], b[2]];
  };
  const mD4 = manga(daGola(c.pesc, dobra(c.bD, -1)),"""),
("  let bE = c.bE;","  let bE = dobra(c.bE, 1);"),
("...cabeca, ...vazias, ...ab.frente, bolsa, ...E, ...D], H4)]","...cabeca, ...D, ...(t < 0.4 ? [] : E), ...vazias, ...ab.frente, bolsa, ...(t < 0.4 ? E : maoDe(c, 1)), ...maoDe(c, -1)], H4)]"),
("bloco([...baixo, ...tronco, ...cabeca, ...E, ...D], H4)]","bloco([...baixo, ...tronco, ...E, ...D, ...cabeca], H4)]"),
])
ed('tamanho2.ts',[
("sobe: 3.7, veste: 4.0, capuz: 4.32,","sobe: 3.4, veste: 3.72, capuz: 4.36,"),
("if (u > 2.4 && u < 3.8) return []","if (u > 2.4 && u < 3.55) return []"),
("0.033 * de(t, 3.75, 3.95)","0.033 * de(t, 3.48, 3.66)"),
("const s = de(t, T9.veste, T9.capuz);","const s = de(t, 4.0, T9.capuz);"),
("...(comA ? giz9 : [])","...(comA && (t < 0.36 || t > 0.56) ? giz9 : [])"),
])
