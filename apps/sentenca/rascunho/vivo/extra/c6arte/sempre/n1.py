R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
p=R+'c6sempreArte.ts'; s=open(p).read()
# cabeçalho
a=s.index("//  · UM PEDAÇO"); b=s.index("// O relevo é uma conta de alturas")
s=s[:a]+"""//  · CINCO QUADROS INTEIROS. Em todos, a mesma pessoa bate o mesmo pilão: um molde só, a mesma altura de pedra, a mesma luz. Uma túnica curta e mais nada: é qualquer um.
//  · ATRÁS DELA, A ÁRVORE, também uma só (os mesmos galhos): nua, em brotos, cheia, a perder as folhas, nua outra vez. Rasa e apagada: é o fundo, e a pessoa é o assunto.
"""+s[b:]
# as figuras
a=s.index("// ══ QUEM ANDA ══"); b=s.index("// a fratura da laje")
s=s[:a]+"""// ══ QUEM BATE O PILÃO ══ de lado, para o lado que cresce; 0 = o chão, entre os pés. O braço e a perna de lá ficam mais fundos que os de cá
const MAO = 0.208; // (onde fica a mão do pilão, à frente dele)
const PILA: Peca[] = [
  { f: tubo([[0.035, 0.462, 0.026], [0.112, 0.436, 0.022], [0.196, 0.548, 0.018]], 0, 0.8), tom: 0.8 },
  { f: tubo([[0.02, 0.3, 0.046], [0.062, 0.172, 0.036], [0.034, 0.05, 0.025]], 0, 0.7), tom: 0.74 },
  { f: tubo([[0.032, 0.024, 0.022], [0.07, 0.02, 0.019], [0.094, 0.015, 0.013]], 0, 0.8), tom: 0.74 },
  { f: tubo([[-0.018, 0.3, 0.05], [-0.036, 0.178, 0.039], [-0.082, 0.05, 0.027]], 0.012, 0.8), tom: 1 },
  { f: tubo([[-0.086, 0.024, 0.023], [-0.048, 0.022, 0.021], [-0.02, 0.016, 0.014]], 0.012, 0.9), tom: 1 },
  // a túnica: curta, cingida
  { f: cabe((x, y) => {
    const t = (y - 0.212) / 0.27;
    if (t < 0 || t > 1) return -1;
    const [e, d] = [-0.092 + 0.064 * Math.min(1, t * 1.75) - 0.012 * cl(t * 2.4 - 1.4), 0.088 - 0.028 * Math.sin(Math.PI * Math.min(1, t * 1.6) * 0.5) + 0.02 * cl(t * 2 - 1)];
    if (x < e || x > d) return -1;
    const u = (x - (e + d) / 2) / ((d - e) / 2);
    const prega = t < 0.4 ? 0.005 * Math.sin((x + 0.12 * t) * 120) * (1 - t / 0.4) : 0;
    const cinto = Math.abs(t - 0.44) < 0.045 ? -0.012 : 0;
    return 0.014 + 0.032 * Math.sqrt(Math.max(0.02, 1 - u * u)) + prega + cinto;
  }, -0.12, 0.21, 0.12, 0.49), tom: 0.86 },
  { f: tubo([[0.036, 0.485, 0.026], [0.05, 0.53, 0.023]], 0.012, 0.9), tom: 0.95 },
  { f: ovo(0.058, 0.576, 0.056, 0.063, 0.012, 0.042, -0.14), tom: 1 },
  { f: tubo([[0.106, 0.574, 0.01], [0.115, 0.56, 0.009]], 0.012, 1), tom: 1 }, // (o nariz: diz para onde ele olha)
  // o cabelo, curto: da testa à nuca, pela orelha
  { f: cabe((x, y) => {
    const [u, v] = [(x - 0.05) / 0.062, (y - 0.584) / 0.063];
    const q = 1 - u * u - v * v;
    return q <= 0 || v < 0.42 + 0.95 * u || v < -0.75 ? -1 : 0.018 + 0.042 * Math.sqrt(q);
  }, -0.015, 0.52, 0.115, 0.65), tom: 0.52 },
  { f: tubo([[0.012, 0.456, 0.031], [0.078, 0.356, 0.025], [0.192, 0.404, 0.019]], 0.032, 0.8), tom: 1 },
  // a mão do pilão, a pique: a vara, e a cabeça grossa dela no alto; e as duas mãos dele, fechadas nela
  { f: tubo([[MAO, 0.2, 0.017], [MAO, 0.7, 0.017]], 0.014, 0.9), tom: 0.9 },
  { f: tubo([[MAO, 0.628, 0.024], [MAO, 0.645, 0.034], [MAO, 0.715, 0.034]], 0.014, 0.8), tom: 0.9 },
  { f: tubo([[MAO - 0.012, 0.552, 0.026], [MAO + 0.008, 0.558, 0.024]], 0.024, 0.9), tom: 1 },
  { f: tubo([[MAO - 0.012, 0.406, 0.027], [MAO + 0.008, 0.412, 0.025]], 0.032, 0.8), tom: 1 },
  // o pilão: um tronco cavado, de boca larga, cintura fina e pé; a boca vê-se um pouco de cima, escura
  { f: cabe((x, y) => {
    const u0 = (x - MAO) / 0.088;
    const boca = BOCA + 0.02 * Math.sqrt(Math.max(0, 1 - u0 * u0));
    if (y < 0 || y > boca || Math.abs(u0) > 1) return -1;
    if (y > BOCA - 0.02 * Math.sqrt(Math.max(0, 1 - u0 * u0)) + 0.012 && Math.abs(u0) < 0.84 && y < boca - 0.009) return -1; // (o oco)
    const t = y / BOCA;
    const meia = t > 0.46 ? 0.043 + 0.045 * Math.pow(Math.min(1, (t - 0.46) / 0.4), 0.7) : t < 0.12 ? 0.076 : 0.043 + 0.026 * Math.pow((0.46 - t) / 0.34, 1.4);
    const u = (x - MAO) / meia;
    if (Math.abs(u) > 1) return -1;
    const anel = Math.abs(t - 0.46) < 0.05 ? 0.008 : Math.abs(t - 0.86) < 0.025 ? -0.008 : 0;
    return 0.012 + 0.04 * Math.sqrt(Math.max(0.02, 1 - u * u)) + anel;
  }, MAO - 0.09, 0, MAO + 0.09, 0.29), tom: 0.94 },
  { f: cabe((x, y) => (((x - MAO) / 0.076) ** 2 + ((y - BOCA) / 0.017) ** 2 < 1 ? 0.003 : -1), MAO - 0.08, BOCA - 0.02, MAO + 0.08, BOCA + 0.02), tom: 0.09 },
];
// (do molde para o quadro: menor, e sempre por cima da árvore)
const ESCALA = 0.72;
const DELE = 0.225; // (onde ele fica no quadro)
const ELE: Peca[] = PILA.map(({ f, tom }) => {
  const [x0, y0, x1, y1] = f.ate!;
  return { f: cabe((x, y) => {
    const z = f(x / ESCALA, y / ESCALA);
    return z < 0 ? -1 : 0.013 + z * 0.68;
  }, x0 * ESCALA, y0 * ESCALA, x1 * ESCALA, y1 * ESCALA), tom };
});

// ══ A ÁRVORE ══ os mesmos galhos nos cinco quadros; muda o que têm. Medidas do quadro (0 = a beira dele)
const TRONCO = 0.09;
const MADEIRA = 0.34;
const FOLHA = 0.4;
const GALHOS: [number, number][][] = [
  [[0.092, 0.27], [0.058, 0.39], [0.026, 0.47]],
  [[0.092, 0.27], [0.066, 0.43], [0.05, 0.57]],
  [[0.094, 0.3], [0.1, 0.46], [0.098, 0.665]],
  [[0.094, 0.3], [0.132, 0.44], [0.158, 0.635]],
  [[0.094, 0.29], [0.15, 0.42], [0.212, 0.555]],
  [[0.061, 0.41], [0.03, 0.54]],
  [[0.1, 0.48], [0.07, 0.635]],
  [[0.1, 0.5], [0.13, 0.665]],
  [[0.14, 0.49], [0.196, 0.62]],
  [[0.16, 0.445], [0.222, 0.49]],
];
const MADEIRAS: Peca[] = [
  { f: tubo([[TRONCO - 0.004, 0, 0.022], [TRONCO, 0.05, 0.016], [0.092, 0.3, 0.011]], 0, 0.6), tom: MADEIRA },
  ...GALHOS.map((g) => ({ f: tubo(g.map(([x, y], i) => [x, y, 0.0085 - 0.0018 * i - (g.length < 3 ? 0.001 : 0)] as [number, number, number]), 0, 0.8), tom: MADEIRA })),
];
// uma folha: comprida, com a nervura
const folha = (x: number, y: number, giro: number, c: number, tom = FOLHA, z = 0.003): Peca => {
  const [a, b] = [Math.cos(giro), Math.sin(giro)];
  return { f: cabe((px, py) => {
    const [u, v] = [((px - x) * a + (py - y) * b) / c, (-(px - x) * b + (py - y) * a) / c];
    const m = 0.5 * (1 - u * u);
    return Math.abs(u) > 1 || Math.abs(v) > m ? -1 : z + 0.007 * (1 - Math.abs(v) / m) * (Math.abs(v) < 0.08 ? 0.5 : 1);
  }, x - c, y - c, x + c, y + c), tom };
};
// (a copa cheia: folhas por toda a volta dos galhos; as que caem são destas)
const COPA = Array.from({ length: 150 }, (_, i) => {
  const [r, t] = [Math.sqrt(hs(i, 1)), hs(i, 2) * Math.PI * 2];
  const [x, y] = [0.124 + 0.108 * r * Math.cos(t), 0.555 + 0.118 * r * Math.sin(t)];
  return { x, y, giro: Math.atan2(y - 0.4, x - 0.11) + (hs(i, 3) - 0.5) * 1.8, tom: FOLHA * (0.72 + 0.4 * hs(i, 4)), z: 0.002 + 0.005 * hs(i, 5) };
});
function arvore(fase: Fase): Peca[] {
  const P = [...MADEIRAS];
  if (fase === 'brotos')
    for (const g of GALHOS) {
      const [p, q] = [g[g.length - 1], g[g.length - 2]];
      const vai = Math.atan2(p[1] - q[1], p[0] - q[0]);
      // (duas folhinhas abertas na ponta, e uma no meio do galho)
      for (const s of [-1, 1]) P.push(folha(p[0] + 0.012 * Math.cos(vai + s * 0.75), p[1] + 0.012 * Math.sin(vai + s * 0.75), vai + s * 0.75, 0.0145, FOLHA * 1.1));
      P.push(folha((p[0] + q[0]) / 2 + 0.011, (p[1] + q[1]) / 2 + 0.004, 0.5, 0.0115, FOLHA * 1.1));
    }
  if (fase === 'cheia') {
    P.push({ f: cabe((x, y) => {
      const [u, v] = [(x - 0.124) / 0.106, (y - 0.555) / 0.116];
      return u * u + v * v < 0.86 ? 0.003 : -1;
    }, 0.01, 0.42, 0.24, 0.69), tom: FOLHA * 0.62 });
    for (const c of COPA) P.push(folha(c.x, c.y, c.giro, 0.021, c.tom, c.z));
  }
  if (fase === 'cai') {
    // (meia despida: umas poucas folhas soltas ainda nos galhos, outras no ar, e o monte no chão)
    for (const [g, t, s] of [[0, 0.8, 1], [1, 0.5, -1], [2, 0.75, 1], [3, 0.3, 1], [4, 0.7, -1], [5, 0.7, -1], [7, 0.9, 1], [8, 0.6, 1], [9, 0.8, -1]] as const) {
      const [q, p] = GALHOS[g].slice(-2);
      P.push(folha(q[0] + (p[0] - q[0]) * t + s * 0.012, q[1] + (p[1] - q[1]) * t - 0.008, -1.2 + s * 0.5, 0.016, FOLHA * 1.05));
    }
    for (const [x, y, r] of [[0.03, 0.36, 0.5], [0.15, 0.375, -0.6], [0.036, 0.25, -0.4], [0.13, 0.27, 0.9], [0.05, 0.14, 0.3], [0.026, 0.075, -0.7], [0.4, 0.6, 0.5], [0.29, 0.6, -0.5], [0.425, 0.44, -0.3], [0.27, 0.51, 0.7]]) P.push(folha(x, y, r, 0.0165, FOLHA * 1.1));
    for (let i = 0; i < 26; i++) {
      const u = hs(i, 11);
      P.push(folha(0.016 + u * 0.27, 0.007 + 0.022 * hs(i, 12) * Math.sin(Math.PI * cl(u + 0.12)), (hs(i, 13) - 0.5) * 1.1, 0.0165, FOLHA * (0.75 + 0.4 * hs(i, 14)), 0.002 + 0.004 * hs(i, 15)));
    }
  }
  return P;
}

"""+s[b:]
s=s.replace("const FUNDO = 0.115;","const BOCA = 0.25; // (a altura da boca do pilão, no molde)\nconst FUNDO = 0.115;")
s=s.replace("import type { Sempre } from","import type { Fase, Sempre } from")
s=s.replace("  return 0.004 + 0.02 * v(5.5) + 0.012 * v(17);","  return 0.002 + 0.012 * v(5.5) + 0.008 * v(17); // (só a beira da pedra: os quadros estão inteiros)")
s=s.replace("  const n = S.pedra.length;\n","  const n = S.arvore.length;\n")
s=s.replace("  const poe = (P: Peca[], ca: number) => {","  const poe = (P: Peca[], ca: number, quem = 1) => {").replace("          figura[q] = 1;\n","          figura[q] = quem;\n")
a=s.index("  // (ele quase no meio do quadro"); b=s.index("  // (o chão, a beira de cima e os filetes entram")
s=s[:a]+"""  const beira = (k: number) => meio(k) - S.quadro / 2;
  S.arvore.forEach((f, k) => poe(arvore(f), beira(k), 2));
  S.arvore.forEach((_, k) => poe(ELE, beira(k) + DELE));
  // (à volta dele a pedra foi rebaixada: a árvore não lhe toca, nem se confunde com ele)
  const F = 2;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (figura[j * w + i] !== 2) continue;
      let perto = false;
      for (let g = -F; g <= F && !perto; g++) for (let v = -F; v <= F && !perto; v++) perto = figura[cl(j + g, 0, h - 1) * w + cl(i + v, 0, w - 1)] === 1;
      if (perto) (A.z[j * w + i] = 0, A.tom[j * w + i] = FUNDO, figura[j * w + i] = 3);
    }
"""+s[b:]
s=s.replace("  const filetes = S.pedra.slice(1)","  const filetes = S.arvore.slice(1)")
open(p,'w').write(s)
p=R+'c6sempre.ts'; s=open(p).read()
a=s.index("// Alguém anda"); b=s.index("// Não mostra o NÃO")
s=s[:a]+"""// Cinco quadros inteiros. Em todos, a mesma pessoa bate o mesmo pilão, sem mudar em nada; atrás dela, a mesma árvore, rasa e apagada, passa de nua a brotos, a cheia, a perder as
// folhas, e a nua outra vez. O ano dá a volta inteira, e aquilo não muda: SEMPRE. (A 1ª figura, alguém a andar ao pé de uma pedra que se gasta, lia-se CRESCER, ATRÁS ou MAIS.)
"""+s[b:]
s=s.replace("""  pedra: number[]; // a altura da pedra, quadro a quadro (o 1º e o último, cortados)
""","""  arvore: Fase[]; // como está a árvore, quadro a quadro
""").replace("export interface Sempre {","export type Fase = 'nua' | 'brotos' | 'cheia' | 'cai';\nexport interface Sempre {")
open(p,'w').write(s)
p=R+'c6vistacansada.ts'; s=open(p).read()
v='"quadro":0.6,"pedra":[0.6,0.56,0.36,0.1,0]'; assert v in s
s=s.replace(v,'"quadro":0.466,"arvore":["nua","brotos","cheia","cai","nua"]'); open(p,'w').write(s)
