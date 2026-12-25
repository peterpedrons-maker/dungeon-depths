p='src/scene/rooms/c6retratoMural.ts'
s=open(p).read()
def troca(a,b,n):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+n+s[j:]
troca("interface Quem {","const PELE = 1;","""interface Quem {
  formas: { f: Forma; tom: number; k?: number }[];
  risca: (x: number, y: number) => number; // o que se tira (os sulcos)
  tinta: (x: number, y: number) => number; // o que se escurece na pele: os traços do rosto (1 = nada)
  furos: C[]; // x, y, raio
}
""")
troca("const CABELO = 0.56;","// a mão, fechada de leve","""const CABELO = 0.4;

// A CABEÇA, de frente. É a mesma nas três idades, e reconhece-se: o cabelo com a risca ao meio, a cair dos dois lados até o queixo; o remoinho que nunca assentou, no alto; o
// nariz direito, da testa à ponta. `sobe` = para onde o queixo aponta; `velha` = a testa subiu, o cabelo clareou, as pálpebras pesam
interface Cabeca {
  formas: Quem['formas'];
  tinta: Quem['tinta'];
  em: (u: number, v: number) => P; // (−1..1 no rosto → no nicho)
}
function cabeca(cx: number, cy: number, rx: number, ry: number, base: number, o: { giro?: number; sobe?: number; idade: 0 | 1 | 2 }): Cabeca {
  const g = o.giro ?? 0;
  const [c, s] = [Math.cos(g), Math.sin(g)];
  const p = (u: number, v: number): P => [cx + u * rx * c - v * ry * s, cy + u * rx * s + v * ry * c];
  const local = (x: number, y: number): P => [((x - cx) * c + (y - cy) * s) / rx, (-(x - cx) * s + (y - cy) * c) / ry];
  const S = (o.sobe ?? 0) * 0.1;
  const A = 0.056; // (o quanto a cabeça sai)
  const velha = o.idade === 2;
  const crianca = o.idade === 0;
  const testa = velha ? 0.8 : crianca ? 0.6 : 0.68;
  const olho = (crianca ? -0.08 : 0.03) + S; // (a criança tem os olhos mais baixos e maiores)
  const boca = -0.56 + S * 0.7;
  const nariz = (crianca ? -0.3 : -0.26) + S;
  const rosto = ovo(cx, cy, rx, ry, base, A, g);
  // onde o cabelo começa, de cada lado, àquela altura
  const beira = (v: number) => (v > testa ? 0 : 0.84 * Math.sqrt(cl((testa - v) / 0.62)));
  const fora = (v: number) => (v > 0 ? 1.17 * Math.sqrt(Math.max(0, 1 - (v / 1.15) ** 2)) : 1.17 + 0.05 * Math.sin(-v * 3));
  const FIM = velha ? -0.62 : -0.78;
  const cabelo: Forma = (x, y) => {
    const [u, v] = local(x, y);
    const [a, e, f] = [Math.abs(u), beira(v), fora(v)];
    if (v < FIM - 0.14 * Math.cos((a - 1) * 9) || a > f || a < e) return FORA;
    const t = (a - e) / Math.max(0.05, f - e); // (0 na testa, 1 na beira de fora)
    const cheio = v > 0.3 ? Math.sqrt(cl(1 - (a / 1.2) ** 2 - (v / 1.2) ** 2, 0.02)) : 0.45 + 0.4 * Math.sin(Math.PI * cl(t, 0.08, 0.92));
    const risca = 0.012 * ss(0.07, 0.02, a) * ss(testa - 0.05, testa + 0.1, v);
    return base + 0.012 + (A + 0.004) * cheio * ss(1.0, 0.86, t * (v > 0.3 ? 0 : 1)) - risca + 0.003 * Math.sin((v > 0.3 ? a * 9 + v * 4 : a * 26) + 1);
  };
  const formas: Quem['formas'] = [
    { f: rosto, tom: PELE },
    { f: tubo([[...p(0, olho + 0.16), rx * 0.07], [...p(0, nariz), rx * 0.13]], base + A - 0.012, 1.2), tom: PELE, k: 0.01 },
    { f: tubo([[...p(-0.14, boca - 0.11), rx * 0.07], [...p(0.14, boca - 0.11), rx * 0.07]], base + A * 0.78, 0.9), tom: PELE, k: 0.012 }, // (o lábio)
    { f: cabelo, tom: velha ? 0.8 : CABELO, k: 0.001 },
    // o remoinho
    { f: tubo([[...p(0.06, 1.06), rx * 0.1], [...p(0.2, 1.22), rx * 0.085], [...p(0.36, 1.27), rx * 0.03]], base + 0.012, 0.9), tom: velha ? 0.8 : CABELO, k: 0.004 },
  ];
  const linha = (d: number, e: number) => ss(e, e * 0.45, Math.abs(d));
  const tinta = (x: number, y: number) => {
    const [u, v] = local(x, y);
    const a = Math.abs(u);
    if (a > 1.3 || v < -1 || v > 1.3) return 1;
    if (v > beira(v) * 0 + testa || a > beira(v)) return velha ? 1 - 0.42 * ss(0.1, 0.75, Math.sin((v > 0.3 ? a * 13 + v * 7 : a * 30) + 0.6)) : 1; // (os fios brancos, entre os que não são)
    let t = 1;
    const poe = (k: number, forca: number) => void (t = Math.min(t, 1 - k * forca));
    const du = (a - 0.41) / (crianca ? 0.22 : 0.2);
    if (Math.abs(du) < 1) {
      const arco = (crianca ? 0.12 : 0.1) * (1 - du * du);
      const palpebra = olho + arco * (velha ? 0.35 : 1);
      poe(linha(v - palpebra, crianca ? 0.055 : 0.05) * ss(1, 0.8, Math.abs(du)), 0.86); // (a linha de cima)
      if (v < palpebra && v > olho - arco * 0.75) poe(ss(1, 0.7, Math.hypot(du * 1.0, (v - olho) / 0.13) / 0.52), 0.86); // (a íris)
      if (velha) poe(linha(v - (olho - 0.13 + 0.05 * du * du), 0.035) * ss(1, 0.6, Math.abs(du)), 0.42); // (a dobra embaixo)
    }
    const sob = olho + (crianca ? 0.3 : 0.26) - 0.35 * (a - 0.4) ** 2;
    poe(linha(v - sob, 0.05) * ss(0.14, 0.22, a) * ss(0.72, 0.6, a), velha ? 0.4 : crianca ? 0.5 : 0.62); // (a sobrancelha)
    poe(linha(v - (nariz - 0.13), 0.045) * ss(0.17, 0.1, a), 0.55); // (embaixo do nariz)
    poe(ss(0.045, 0.02, Math.abs(a - 0.13)) * ss(nariz - 0.12, nariz + 0.02, v) * ss(olho + 0.1, olho - 0.12, v) * (u < 0 ? 1 : 0.4), 0.32); // (o lado dele que a luz não pega)
    poe(linha(v - (boca + (velha ? 0.12 : 0.35) * a * a), 0.05) * ss(crianca ? 0.27 : 0.33, crianca ? 0.2 : 0.25, a), 0.78);
    if (velha) {
      const q = 0.25 + (nariz - v) * 0.5; // (as rugas: do nariz à boca, e a testa)
      poe(linha(a - q, 0.04) * ss(nariz + 0.02, nariz - 0.08, v) * ss(boca - 0.12, boca, v), 0.5);
      poe(linha(v - (olho + 0.44 + 0.04 * Math.cos(a * 6)), 0.03) * ss(0.42, 0.3, a), 0.32);
    }
    return t;
  };
  return { formas, tinta, em: (u, v) => p(u, v + S) };
}
""")
troca("function pequena(): Quem {","function grande(): Quem {","""// (a altura dela: quatro cabeças e pouco. A roupa é a da grande: a gola cai-lhe de um ombro, a manga passa da mão e dobra-se, a barra faz uma poça de um lado)
function pequena(): Quem {
  const F: Quem['formas'] = [];
  // os pés, de pé no chão: um inteiro, do outro só a ponta, por baixo da poça
  F.push({ f: tubo([[-0.075, 0.17, 0.036], [-0.078, 0.07, 0.034], [-0.098, 0.03, 0.043]], 0.02, 0.9), tom: PELE });
  F.push({ f: tubo([[0.075, 0.17, 0.036], [0.078, 0.07, 0.034], [0.1, 0.03, 0.043]], 0.02, 0.9), tom: PELE });
  // o pescoço, curto, e o ombro que a gola deixou de fora
  F.push({ f: tubo([[0, 0.86, 0.05], [0, 0.98, 0.045]], 0.026, 0.7), tom: PELE });
  F.push({ f: tubo([[0.0, 0.885, 0.045], [-0.085, 0.868, 0.046], [-0.142, 0.825, 0.047], [-0.165, 0.73, 0.04]], 0.024, 0.8), tom: PELE, k: 0.02 });
  const dob = (u: number, y: number) => 0.0085 * Math.cos(u * 7 + 0.7 + 1.2 * Math.sin(y * 4)) * ss(0.56, 0.3, y) + (y > 0.56 && y < 0.72 ? 0.01 * Math.sin((0.72 - y) * 20) : 0) + 0.006 * Math.cos((y + u * 0.09) * 46) * ss(0.7, 0.76, y);
  F.push({ f: pano([[0.105, -0.205, 0.24], [0.25, -0.185, 0.205], [0.44, -0.158, 0.165], [0.52, -0.142, 0.145], [0.56, -0.165, 0.17], [0.66, -0.175, 0.178], [0.75, -0.178, 0.176], [0.8, -0.13, 0.175], [0.86, -0.045, 0.165], [0.905, 0.01, 0.125], [0.94, 0.045, 0.075]], 0.026, 0.05, dob), tom: ROUPA });
  F.push({ f: tubo([[0.066, 0.948, 0.013], [0.0, 0.89, 0.016], [-0.09, 0.81, 0.017], [-0.19, 0.755, 0.016]], 0.056, 1), tom: 0.8, k: 0.004 }); // (a beira da gola)
  // a barra que sobra, para o lado: rolos de pano no chão, uns por cima dos outros
  for (const [a, b, y0, y1, r, z] of [[0.13, 0.43, 0.04, 0.03, 0.042, 0.03], [0.1, 0.36, 0.085, 0.07, 0.038, 0.036], [0.0, 0.3, 0.13, 0.112, 0.034, 0.042], [-0.37, -0.16, 0.026, 0.04, 0.032, 0.012], [-0.29, -0.13, 0.075, 0.1, 0.03, 0.02]] as number[][])
    F.push({ f: tubo([[a, y0, r * 0.55], [a * 0.5 + b * 0.5, (y0 + y1) / 2 - 0.006, r], [b, y1, r * 0.5]], z, 0.8), tom: ROUPA, k: 0.006 });
  // a manga que pende: acaba a mão, e o pano ainda desce um palmo, vazio, e dobra-se
  F.push({ f: tubo([[0.145, 0.85, 0.05], [0.2, 0.68, 0.052], [0.218, 0.5, 0.056]], 0.022, 0.78), tom: ROUPA, k: 0.02 });
  F.push({ f: tubo([[0.218, 0.5, 0.058], [0.232, 0.42, 0.056], [0.278, 0.365, 0.046]], 0.034, 0.7), tom: ROUPA, k: 0.004 });
  // a da mão no peito: três dedos de fora, e a ponta da manga a cair
  F.push({ f: tubo([[-0.165, 0.735, 0.052], [-0.225, 0.57, 0.054], [-0.075, 0.64, 0.054]], 0.03, 0.8), tom: ROUPA, k: 0.016 });
  F.push({ f: tubo([[-0.075, 0.645, 0.054], [-0.03, 0.6, 0.05], [-0.02, 0.51, 0.034]], 0.056, 0.7), tom: ROUPA, k: 0.006 });
  for (const v of [-0.019, 0.001, 0.021]) F.push({ f: tubo([[-0.045, 0.665 + v, 0.013], [0.022, 0.692 + v, 0.011]], 0.082, 0.9), tom: PELE, k: 0.002 });
  const c = cabeca(0.005, 1.118, 0.142, 0.158, 0.05, { idade: 0, sobe: 0.6, giro: 0.05 });
  F.push(...c.formas);
  const onda = (x: number) => 0.012 * Math.sin(x * 15);
  return {
    formas: F,
    risca: (x, y) => (y > 0.13 && y < 0.34 && x > -0.2 && x < 0.205 ? serra(x + 0.02, y - onda(x), 0.175) : 0)
      + (y > 0.46 && y < 0.57 && Math.abs(x) < 0.15 ? 0.009 * ss(0.011, 0.005, Math.min(Math.abs(y - 0.5 + 0.012 * Math.cos(x * 9)), Math.abs(y - 0.538 + 0.012 * Math.cos(x * 9)))) : 0)
      + (x > 0.15 && y > 0.4 && y < 0.66 ? 0.007 * ss(0.009, 0.004, Math.min(Math.abs(y - 0.6 + (x - 0.2) * 0.3), Math.abs(y - 0.55 - (x - 0.2) * 0.3), Math.abs(y - 0.5))) : 0),
    tinta: c.tinta,
    furos: [],
  };
}
""")
def t1(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
# grande: a manga até o cotovelo
t1("[0.232, 1.722, 0.072], [0.292, 1.53, 0.078]], 0.022, 0.74), tom: ROUPA, k: 0.05","[0.232, 1.722, 0.07], [0.3, 1.5, 0.074], [0.326, 1.345, 0.08]], 0.024, 0.74), tom: ROUPA, k: 0.03")
t1("[-0.232, 1.722, 0.072], [-0.31, 1.53, 0.078]], 0.022, 0.74), tom: ROUPA, k: 0.05","[-0.232, 1.722, 0.07], [-0.315, 1.53, 0.076], [-0.352, 1.41, 0.08]], 0.024, 0.74), tom: ROUPA, k: 0.03")
t1("  F.push(...cabeca(hx, hy, 0.128, 0.17, 0.036, { idade: 0.4 }));\n","  const c = cabeca(hx, hy, 0.142, 0.178, 0.04, { idade: 1 });\n  F.push(...c.formas);\n")
t1("    furos: [\n      [0, 2.095, 1], [-0.076, 1.952, 1], [0.076, 1.952, 1], // o rosto\n","    tinta: c.tinta,\n    furos: [\n      ...ROSTO.map(([u, v]): C => [...c.em(u, v), 0.72]), // o rosto\n")
t1("[0.327, 1.39, 1], [0.333, 1.3, 1], [0.33, 1.21, 1], [0.322, 1.12, 0.9], // o braço que pende","[0.332, 1.225, 1], [0.329, 1.155, 1], [0.325, 1.085, 1], [0.32, 1.02, 0.9], // o braço que pende")
t1("[-0.31, 1.42, 1], [-0.225, 1.465, 1], [-0.145, 1.51, 0.9], // o do peito","[-0.245, 1.455, 1], [-0.19, 1.485, 1], [-0.135, 1.515, 0.9], // o do peito")
t1("function grande(): Quem {","// (os pontos do rosto: a testa e as duas faces, longe dos olhos e da boca)\nconst ROSTO: P[] = [[0, 0.44], [-0.64, -0.36], [0.64, -0.36]];\nfunction grande(): Quem {")
# velha
t1("  F.push(...cabeca(hx, hy, 0.122, 0.162, 0.062, { idade: 1, giro: g, sobe: -0.9 }));\n","  const c = cabeca(hx, hy, 0.138, 0.17, 0.064, { idade: 2, giro: g, sobe: -0.9 });\n  F.push(...c.formas);\n")
i=s.index("  const rot = (u: number, v: number): P =>"); j=s.index("\n",i)+1; s=s[:i]+s[j:]
t1("      ...([[0, 0.074], [-0.072, -0.066], [0.072, -0.066]] as P[]).map(([u, v]): C => [...rot(u, v), 1]),\n","      ...ROSTO.map(([u, v]): C => [...c.em(u, v), 0.72]),\n")
t1("([[-0.05, 0.05], [0.05, 0.05], [0, -0.125], [-0.095, -0.012], [0.095, -0.012]] as P[]).map(([u, v]): C => [...rot(u, v), 0.9])","([[-0.3, 0.6], [0.3, 0.6], [0, -0.83], [-0.46, -0.66], [0.46, -0.66]] as P[]).map(([u, v]): C => [...c.em(u, v), 0.66])")
i=s.index("    furos: [\n      // os da grande, nos mesmos lugares"); s=s[:i]+"    tinta: c.tinta,\n"+s[i:]
t1("const poe = (F: Quem['formas'], risca: Quem['risca'],","const poe = (F: Quem['formas'], risca: Quem['risca'], tinta: Quem['tinta'],")
t1("A.tom[k] = t;\n      }","A.tom[k] = t * tinta(x, y);\n      }")
t1("poe(g.formas, g.risca, cx[i]","poe(g.formas, g.risca, g.tinta, cx[i]")
t1("poe(coisas(), () => 0, cx[i]","poe(coisas(), () => 0, () => 1, cx[i]")
s=s.replace("sobra na pequena (as mangas passam das mãos, a barra dobra-se no chão)","sobra na pequena (a gola cai de um ombro, a manga passa da mão, a barra dobra-se no chão)")
open(p,'w').write(s)
