R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def subs(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
f='c6papeldesedaArte.ts'
s=open(R+f).read()
a=s.index("// ══ AS FIGURAS DA VIGA ══"); s=s[:a]+open('/tmp/claude-0/s/744101831698/scratchpad/c6arte/fig12.ts').read()
open(R+f,'w').write(s)
subs(f,[
("    float fogo12(vec3 P, vec3 N){\n      float s","    float fg12 = 0.0;\n    float fogo12(vec3 P, vec3 N){\n      float s"),
("(1.0 + 0.085 * d2)","(1.0 + 0.055 * d2)"),
("U.extra = 'ex6 += 1.5 * fogo12(P6, N6);';","U.extra = 'fg12 = fogo12(P6, N6); ex6 += 1.5 * fg12;';"),
("  const b = { luz: 0,","""  // (onde a luz do fogo bate de verdade, a pedra aquece; no resto da sala continua cinza)
  const aquece = <T extends THREE.Material>(m: T): T => {
    const [antes, chave] = [m.onBeforeCompile.bind(m), m.customProgramCacheKey.bind(m)];
    m.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('outgoingLight = v6 * uTin;', 'outgoingLight = v6 * uTin * mix(vec3(1.0), vec3(1.72, 0.82, 0.42), 0.85 * smoothstep(0.1, 0.42, fg12 + 0.05 * (ru6(P6.xz * 3.0 + P6.y * 2.0) - 0.5)));');
    };
    m.customProgramCacheKey = () => `${chave()}|quente12`;
    return m;
  };
  const b = { luz: 0,"""),
("    rocha: pedra6(U, { ...b, tom: 0.85, amb: 0.045 }),","    rocha: aquece(pedra6(U, { ...b, tom: 0.85, amb: 0.045 })),"),
("    parede: pedra6(U, { ...b, geo: true, tom: 1.0, liso: 0, amb: 0.05, relevo: 0.07 }),","    parede: aquece(pedra6(U, { ...b, geo: true, tom: 1.05, amb: 0.062, relevo: 0.12, extra: UMIDA, veios: { v: new THREE.Vector2(0.5, 5.3), k: 0.42, raro: 0.52 } })),"),
("    chao: pedra6(U, { ...b, lajes: [1.9, 1.5], tom: 1.0, amb: 0.045, relevo: 0.06, extra: gasto }),","    chao: aquece(pedra6(U, { ...b, lajes: [1.9, 1.5], tom: 1.0, amb: 0.045, relevo: 0.06, extra: gasto })),"),
("    pecas: pedra6(U, { ...b, geo: true, amb: 0.055 }),","    pecas: aquece(pedra6(U, { ...b, geo: true, amb: 0.055 })),\n    // (a viga: uma luz rasante que é só dela, a mesma das figuras, para o talhe da pedra se ver também do lado sem fogo)\n    viga: aquece(pedra6(U, { ...b, geo: true, amb: 0.055, relevo: 0.14, extra: 'if (P6.y > 3.0) { float f9 = max(dot(vec3(N6.z < 0.0 ? -N6.x : N6.x, N6.y, abs(N6.z)), normalize(vec3(0.4, 0.66, 0.62))), 0.0); ex6 += 0.05 + 0.5 * f9 * f9; }' })),"),
("// ══ A LUZ ══\n","""// a parede: escura e húmida no pé, e riscos claros onde a água desceu
const UMIDA = /* glsl */ `{
  float a12 = abs(vG6.x) > abs(vG6.z) ? P6.z + 30.0 : P6.x;
  alb6 *= mix(0.52, 1.0, smoothstep(0.0, 1.1, P6.y - 0.7 * ru6(vec2(a12 * 0.9, 3.0))));
  float es = ru6(vec2(a12 * 2.6, P6.y * 0.16 + 5.0)) * 0.6 + ru6(vec2(a12 * 7.0, P6.y * 0.3)) * 0.4;
  alb6 *= 1.0 + 0.55 * smoothstep(0.56, 0.74, es) - 0.4 * smoothstep(0.44, 0.28, es);
}`;

// ══ A LUZ ══
"""),
# a caixa
("  // (folhas largas e lisas: a sombra da fila tem de se ler nelas)\n  const o = { larg: 1.35, alt: 4.2, sai: 0.03 };","  const o = { larg: 1.05, alt: 2.7, sai: 0.085 };"),
("  // o teto: lajes de parede a parede\n","""  // a meia altura, a rocha recua: um degrau comido, com a borda partida, em volta da sala toda
  const degrauDaRocha = (em: Em, a0: number, a1: number, fora: [number, number][]) => {
    for (let a = a0; a < a1 - 0.01; ) {
      const e = a1 - a < 1 ? a1 : a + 0.5 + M.r() * 1.1;
      const [m, y, d] = [(a + e) / 2, 4.95 + (M.r() - 0.5) * 0.16, 0.13 + M.r() * 0.15];
      if (M.r() > 0.12 && !fora.some(([p, q]) => m > p && m < q)) {
        M.ret(a, e, y, y + 0.3 + M.r() * 0.2, -0.02, d, em, { k: 1.05 + M.r() * 0.2, q: 0.045, lascas: 0.45 });
        if (M.r() > 0.35) M.ret(a + 0.06, e - 0.05, y - 0.22 - M.r() * 0.25, y, -0.02, d * 0.55, em, { k: 0.9 + M.r() * 0.15, q: 0.035, lascas: 0.4 });
      }
      a = e;
    }
  };
  degrauDaRocha(norte, X0, X1, [[xe - 2.1, xe + 2.1]]);
  degrauDaRocha(sul, X0, X1, []);
  degrauDaRocha(leste, Z0, Z1, []);
  degrauDaRocha(oeste, Z0, Z1, []);
  // o teto: quatro nervuras de pedra de parede a parede, e entre elas as lajes, umas mais fundas que outras
  for (let z = Z0 + 1.9; z < Z1 - 1; z += 3.2)
    for (let x = X0; x < X1 - 0.01; ) {
      const e = X1 - x < 3 ? X1 : x + 1.9 + M.r() * 1.3;
      M.ret(x, e, z - 0.28, z + 0.28, 0, 0.46 + M.r() * 0.03, (a, l, d) => V(a, H - d, l), { k: 1.1 + M.r() * 0.2, q: 0.05, lascas: 0.3 });
      x = e;
    }
"""),
("      M.ret(x, g, z, e, 0, 0.03 + M.r() * 0.08,","      M.ret(x, g, z, e, 0, 0.03 + M.r() * 0.16,"),
("  const juntas = [G.x0, G.x0 + 2.35, G.x1 - 2.35, G.x1];\n","""  const W = new Malha(7824);
  const [ca, cb] = [(G.x0 + G.x1) / 2 - FL / 2, (G.x0 + G.x1) / 2 + FL / 2];
  const [yv0, yv1] = [G.y0 + 0.004, G.y1 - 0.14];
  W.caixa(ca - 0.004, yv0, vz0 + 0.02, cb + 0.004, yv1, vz1 - 0.02, { k: 0.8, q: 0.02, fundo: true });
  // dos dois lados da figura, cantaria picada: cada pedra com o filete liso em volta e o miolo a sair, partido aqui e ali
  for (const [x0, x1, corte] of [[G.x0, ca, 0.42], [cb, G.x1, 0.6]]) {
    const ym = yv0 + 0.8;
    for (const [y0, y1, cs] of [[yv0, ym, [0, corte, 1]], [ym, yv1, [0, 1 - corte * 0.55, 1]]] as [number, number, number[]][])
      for (let i = 0; i < cs.length - 1; i++) {
        const [a, b] = [x0 + (x1 - x0) * cs[i], x0 + (x1 - x0) * cs[i + 1]];
        W.caixa(a + 0.005, y0 + 0.004, vz0 + 0.03, b - 0.005, y1 - 0.004, vz1 - 0.03, { k: 1.0 + W.r() * 0.12, q: 0.016, fundo: true, liso: 0.5 });
        for (const s of [-1, 1]) {
          const em: Em = (u, h, d) => V(u, h, s < 0 ? vz0 + 0.03 - d : vz1 - 0.03 + d);
          const f = 0.075;
          const [p, q] = [a + f, b - f];
          const m = p + (q - p) * (0.35 + W.r() * 0.3);
          const t = (W.r() - 0.5) * 0.12;
          for (const [u, v, e, g] of [[p, m, 0, t], [m, q, t, 0]]) // (o miolo, em dois planos)
            W.bloco([[u, y0 + f], [v - (g ? 0 : 0), y0 + f], [v + g, y1 - f], [u + (u === m ? e : 0), y1 - f]], -0.01, 0.028 + W.r() * 0.03, em, { k: 0.92 + W.r() * 0.22, q: 0.03, lascas: 0.4 });
        }
      }
  }
"""),
("  for (let i = 0; i < 3; i++) P.caixa(juntas[i] + 0.004, G.y0 + 0.004, vz0 + 0.02, juntas[i + 1] - 0.004, G.y1 - 0.14, vz1 - 0.02, { k: 0.92 + P.r() * 0.1, q: 0.03, fundo: true, liso: 0.35 });\n",""),
("    P.caixa(u + 0.003, G.y1 - 0.15, vz0 - 0.02, t - 0.003, G.y1, vz1 + 0.02, { k: 1.08 + P.r() * 0.1, q: 0.028, fundo: true });","    W.caixa(u + 0.003, G.y1 - 0.15, vz0 - 0.05, t - 0.003, G.y1, vz1 + 0.05, { k: 1.08 + P.r() * 0.16, q: 0.032, fundo: true });"),
("{ k: (y === 0 ? 0.8 : 1) * (0.92 + P.r() * 0.14), q: 0.024, liso: 0.3 });","{ k: (y === 0 ? 0.8 : 1) * (0.92 + P.r() * 0.14), q: 0.03 });"),
("  kit.group.add(enfeite(P.malha(A.pecas)));","  kit.group.add(enfeite(P.malha(A.pecas)), enfeite(W.malha(A.viga)));"),
("float g = 0.75 + 4.1 * perto","float g = 1.0 + 4.35 * perto"),
("'#c4702a', '#ffb02e'","'#c4702a', '#ffb636'"),
])
# o braseiro em cinza
subs('c6papeldeseda.ts',[
("    const brasas = kit.group.children.slice(antes).filter(","    // (e a pedra dele em cinza, como a das outras salas)\n    pecasEmCinza(kit.group.children.slice(antes).filter((o) => (o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type !== 'DodecahedronGeometry'), 0.9, 0.5);\n    const brasas = kit.group.children.slice(antes).filter("),
])
