import re
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6retratoMural.ts'
s=open(p).read()
# --- cabeca
a=s.index("  const cova = (u: number"); b=s.index("// a mão, fechada de leve")
s=s[:a]+'''  const local = (x: number, y: number): P => [((x - cx) * c + (y - cy) * s) / rx, (-(x - cx) * s + (y - cy) * c) / ry];
  const velha = o.idade > 0.7;
  const rosto = ovo(cx, cy, rx, ry, base, A, g);
  // o rosto: a testa sai um tico por cima dos olhos; os olhos fechados, em arco; a boca, um risco
  const cavado = (x: number, y: number) => {
    const [u, w] = local(x, y);
    const v = w - S;
    const au = Math.abs(u);
    const orb = 0.015 * ss(0.17, 0.07, v) * ss(-0.32, 0.02, v) * ss(0.12, 0.26, au) * ss(0.86, 0.6, au); // (a cova dos olhos, com a beira dura em cima)
    const palp = 0.007 * ss(0.045, 0.012, Math.abs(v + 0.1 - 0.5 * (au - 0.41) ** 2 * 3)) * ss(0.25, 0.17, Math.abs(au - 0.41));
    const boca = 0.008 * ss(0.045, 0.012, Math.abs(v + 0.53 - (velha ? 0.25 : 0.4) * u * u)) * ss(0.36, 0.24, au);
    const face = velha ? 0.012 * ss(0.24, 0, Math.hypot(au - 0.52, (v + 0.42) * 0.8)) : 0;
    return orb + palp + boca + face;
  };
  const out: Quem['formas'] = [
    { f: tubo([[...p(-0.97, 0.0), rx * 0.15], [...p(-0.95, -0.16), rx * 0.11]], base - 0.01, 0.8), tom: PELE },
    { f: tubo([[...p(0.97, 0.0), rx * 0.15], [...p(0.95, -0.16), rx * 0.11]], base - 0.01, 0.8), tom: PELE },
    { f: (x, y) => { const h = rosto(x, y); return h < 0 ? h : h - cavado(x, y); }, tom: PELE },
    { f: tubo([[...p(0, 0.12 + S), rx * 0.07], [...p(0, -0.24 + S), rx * 0.15]], topo - 0.013, 1.15), tom: PELE, k: 0.012 },
  ];
  // o cabelo: a mesma risca no meio; na velha, a testa subiu
  out.push({ f: (x, y) => {
    const [u0, v0] = local(x, y);
    const [u, v] = [u0 / 1.1, v0 / 1.07];
    if (u * u + v * v > 1) return FORA;
    const linha = (velha ? 0.66 : 0.52) - 1.05 * Math.abs(u) ** (velha ? 3 : 2.2);
    if (v < Math.max(-0.12, linha)) return FORA;
    return base + (A + 0.008) * Math.sqrt(1 - u * u - v * v) + 0.005 - 0.006 * ss(0.05, 0.02, Math.abs(u)) + 0.002 * Math.sin((Math.abs(u) * 3 + v) * 15);
  }, tom: CABELO, k: 0.002 });
  return out;
}
'''+s[b:]
s=s.replace("  const nariz = [p(0, 0.2 + S), p(0, -0.18 + S)];\n","")
# ombros macios
s=s.replace("[0.292, 1.52, 0.084]], 0.032, 0.72), tom: ROUPA, k: 0.012","[0.292, 1.53, 0.078]], 0.022, 0.74), tom: ROUPA, k: 0.05").replace("[-0.31, 1.52, 0.082]], 0.032, 0.72), tom: ROUPA, k: 0.012","[-0.31, 1.53, 0.078]], 0.022, 0.74), tom: ROUPA, k: 0.05")
s=s.replace("[0.31, 0.27, 0.074]], 0.024, 0.74), tom: ROUPA, k: 0.01 }","[0.31, 0.27, 0.074]], 0.02, 0.74), tom: ROUPA, k: 0.03 }").replace("[-0.03, 0.845, 0.062]], 0.04, 0.8), tom: ROUPA, k: 0.012","[-0.03, 0.845, 0.062]], 0.03, 0.8), tom: ROUPA, k: 0.03")
# --- a velha
a=s.index("function velha(): Quem {"); b=s.index("// as três coisas paradas")
s=s[:a]+'''function velha(): Quem {
  const F: Quem['formas'] = [];
  const g = 0.13; // (a cabeça pende para o lado de onde ela veio)
  const [hx, hy] = [0.035, 1.555];
  // a bengala, no braço que antes pendia
  F.push({ f: tubo([[0.45, 0.0, 0.02], [0.425, 0.6, 0.021], [0.41, 1.04, 0.024]], 0.03, 1.1), tom: 0.9 });
  F.push({ f: tubo([[0.41, 1.04, 0.024], [0.395, 1.1, 0.027], [0.335, 1.115, 0.022]], 0.03, 1.1), tom: 0.9 });
  for (const l of [-1, 1]) F.push({ f: tubo([[l * 0.115, 0.08, 0.046], [l * 0.135, 0.032, 0.054]], 0.03, 0.95), tom: PELE });
  const dob = (u: number, y: number) => {
    const b = ss(1.1, 0.4, y);
    return (0.015 * Math.cos(u * 9.5 + 1.1 + 0.8 * Math.sin(y * 2.6)) + 0.007 * Math.cos(u * 17 + y * 3)) * (0.3 + 0.7 * b) * (1 - ss(1.2, 1.5, y)) + (y > 0.86 && y < 1.04 ? 0.013 * Math.sin((1.04 - y) * 22) : 0);
  };
  // (as costas curvas: por trás da cabeça, o pano faz um arco, e o queixo fica abaixo dos ombros)
  F.push({ f: pano([[0.07, -0.31, 0.35], [0.3, -0.3, 0.33], [0.6, -0.265, 0.285], [0.8, -0.215, 0.235], [0.87, -0.2, 0.225], [0.98, -0.245, 0.27], [1.18, -0.245, 0.275], [1.34, -0.215, 0.26], [1.47, -0.15, 0.22], [1.56, -0.07, 0.16], [1.61, 0.0, 0.09]], 0.026, 0.062, dob), tom: ROUPA });
  // o braço da bengala
  F.push({ f: tubo([[0.25, 1.3, 0.055], [0.365, 1.03, 0.042], [0.4, 1.02, 0.036]], 0.026, 0.8), tom: PELE, k: 0.01 });
  F.push({ f: tubo([[0.352, 0.955, 0.034], [0.405, 1.07, 0.03]], 0.045, 0.85), tom: PELE, k: 0.01 });
  F.push(...mao(0.385, 1.085, 0.15, 0.052, 0.78));
  F.push({ f: tubo([[0.225, 1.33, 0.068], [0.325, 1.03, 0.082], [0.335, 0.92, 0.07]], 0.024, 0.74), tom: ROUPA, k: 0.045 }); // (a manga, que escorre)
  // a mão no peito
  F.push({ f: tubo([[-0.19, 1.31, 0.068], [-0.325, 1.0, 0.082], [-0.305, 0.94, 0.074]], 0.024, 0.74), tom: ROUPA, k: 0.045 });
  F.push({ f: tubo([[-0.32, 0.995, 0.05], [-0.21, 1.065, 0.041], [-0.09, 1.145, 0.03]], 0.054, 0.8), tom: PELE, k: 0.01 });
  F.push(...mao(-0.06, 1.162, 0.5, 0.066, 0.95));
  F.push(...cabeca(hx, hy, 0.122, 0.162, 0.062, { idade: 1, giro: g, sobe: -0.9 }));
  const rot = (u: number, v: number): P => [hx + u * Math.cos(g) - v * Math.sin(g), hy + u * Math.sin(g) + v * Math.cos(g)];
  return {
    formas: F,
    risca: (x, y) => (y > 0.07 && y < 0.3 && Math.abs(x) < 0.34 && !(x > 0.12 && x < 0.2) ? serra(x + 0.02, y + 0.02 * Math.cos(x * 4), 0.13) * (0.6 + 0.4 * vn(x * 9, 4)) : 0)
      + (y > 0.74 && y < 0.94 && Math.abs(x) < 0.23 ? 0.008 * ss(0.01, 0.005, Math.min(Math.abs(y - 0.815 + 0.02 * Math.cos(x * 7)), Math.abs(y - 0.865 + 0.02 * Math.cos(x * 7)))) : 0),
    furos: [
      // os da grande, nos mesmos lugares
      ...([[0, 0.074], [-0.072, -0.066], [0.072, -0.066]] as P[]).map(([u, v]): C => [...rot(u, v), 1]),
      [-0.285, 1.02, 1], [-0.215, 1.065, 1], [-0.145, 1.11, 0.9],
      [0.392, 1.045, 1],
      // e os que vieram depois
      ...([[-0.05, 0.05], [0.05, 0.05], [0, -0.125], [-0.095, -0.012], [0.095, -0.012]] as P[]).map(([u, v]): C => [...rot(u, v), 0.9]),
      [-0.25, 1.07, 0.9], [-0.18, 1.045, 0.9], [-0.175, 1.115, 0.9], [-0.105, 1.155, 0.9],
      [-0.055, 1.185, 0.8], [-0.028, 1.155, 0.8], [-0.07, 1.148, 0.8],
      [0.37, 1.01, 0.9], [0.4, 1.085, 0.8], [0.366, 1.085, 0.8],
      [-0.14, 0.055, 0.9], [-0.105, 0.05, 0.9], [0.14, 0.055, 0.9], [0.105, 0.05, 0.9],
    ],
  };
}
'''+s[b:]
s=s.replace("[0, 2.1, 1], [-0.074, 1.962, 1], [0.074, 1.962, 1], // o rosto","[0, 2.095, 1], [-0.076, 1.952, 1], [0.076, 1.952, 1], // o rosto")
s=s.replace("A.tom[k] = d < 0 ? 0.5 : 0.72;","A.tom[k] = d < 0 ? 0.36 : 0.66;")
open(p,'w').write(s)
