p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6pescocoArte.ts';s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
sub("  const VEIO = (k: number, raro: number) =>","""  // OS LANCES: a luz do alto desce pelos buracos. Cada degrau lê-se pela beira: o piso mais claro que o espelho, a quina gasta mais clara que os dois, e sombra onde o piso
  // encontra o degrau de cima. (`g11` = 1 só dentro da pedra dos lances; o resto dos bancos fica como estava)
  const LANCES = /* glsl */ `{
    float g11 = 0.0, u11 = 0.0, s11 = 0.0;
    ${S.lances
      .map(([k, , a, b, p, q, n]) => {
        const [y, f] = [S.base + k * S.andar, Math.abs(q - p) / n];
        const t = `(${n3(p)} - P6.z) * ${n3(Math.sign(p - q))} / ${n3(f)}`;
        return `if (P6.x > ${n3(a - 0.02)} && P6.x < ${n3(b + 0.02)} && P6.z > ${n3(Math.min(p, q) - 0.02)} && P6.z < ${n3(Math.max(p, q) + 0.03)} && P6.y > ${n3(y + 0.02)} && P6.y < ${n3(y + S.andar + 0.02)}) { g11 = ${n3(k === 2 ? 0.86 : 1)}; u11 = ${t}; s11 = (P6.y - ${n3(y)}) / ${n3(S.andar / n)}; }`;
      })
      .join('\\n    ')}
    if (g11 > 0.0) {
      float r11 = ru6(P6.xz * 5.0 + P6.y * 3.0);
      float alto11 = mix(0.8, 1.12, clamp(s11 / ${n3(S.lances[0][6])}, 0.0, 1.0)); // (mais perto do buraco, mais luz)
      if (N6.y > 0.75) {
        float t11 = clamp(u11 - floor(u11 + 0.04), 0.0, 1.0); // (0 na beira, 1 no fundo do piso)
        ex6 = max(ex6, g11 * alto11 * (0.52 - 0.3 * smoothstep(0.55, 1.0, t11) + 0.2 * r11 * smoothstep(0.35, 0.05, t11)));
      } else if (N6.y > 0.22 && N6.z > 0.2) ex6 = max(ex6, g11 * alto11 * (0.85 + 0.4 * r11)); // (a quina)
      else if (N6.z > 0.6) {
        float h11 = clamp(fract(s11 - 0.02), 0.0, 1.0);
        ex6 = mix(ex6, min(max(ex6, 0.1), 0.2), 0.75) * mix(0.55, 1.0, smoothstep(0.0, 0.45, h11)) * g11;
      } else if (abs(N6.x) > 0.6) ex6 = max(ex6, 0.12 * g11 * alto11);
    }
  }`;
  const VEIO = (k: number, raro: number) =>""")
sub("    banco: pedra6(U, { ...b, geo: true, tom: 0.78, amb: 0.05 }),","    banco: pedra6(U, { ...b, geo: true, tom: 0.78, amb: 0.05, extra: LANCES }),")
sub("// lajes de um piso: em fiadas ao longo de z\n","""// UM DEGRAU tirado da rocha: a quina partida e gasta (mais no meio, onde se pisa), o flanco e o ventre brutos. `f` = a frente, `t` = o fundo do piso; `livre` = o lado sem parede;
// `b0`, `b1` = o ventre, à frente e atrás
function degrauDeRocha(M: Malha, x0: number, x1: number, f: number, t: number, y0: number, y: number, b0: number, b1: number, livre: 1 | -1, k: number) {
  const r = M.r;
  const s = Math.sign(f - t); // (para onde a frente olha)
  const n = 7;
  // a beira, de ponta a ponta: quanto cada ponto dela recua e desce
  const P = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const ponta = livre > 0 ? i === n : i === 0;
    const lasca = r() < 0.24 ? 0.02 + r() * 0.028 : 0;
    const pisado = Math.exp(-(((u - 0.5) / 0.26) ** 2));
    return { x: x0 + (x1 - x0) * (u + (i && i < n ? (r() - 0.5) * 0.09 : 0)) - (ponta ? livre * (0.008 + r() * 0.022) : 0), e: 0.022 + r() * 0.014 + lasca + (ponta ? 0.02 : 0), h: 0.016 + r() * 0.012 + lasca * 0.9 + 0.01 * pisado, d: 0.011 * pisado, c: 0.003 + r() * 0.016 };
  });
  const [ou, ov] = [r() * 3, r() * 3];
  const face = (p: THREE.Vector3[], fora: THREE.Vector3, kk: number) => {
    const e = Math.abs(fora.y) > 0.8 ? (q: THREE.Vector3) => [q.x / 4 + ou, q.z / 4 + ov] : Math.abs(fora.x) > 0.8 ? (q: THREE.Vector3) => [q.z / 4 + ou, q.y / 4 + ov] : (q: THREE.Vector3) => [q.x / 4 + ou, (q.y + q.z) / 4 + ov];
    M.face(p, fora, kk, p.map((q) => e(q) as [number, number]));
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [P[i], P[i + 1]];
    const topo = (q: typeof a) => V(q.x, y + 0.004 - q.d, f - s * q.e);
    const quina = (q: typeof a) => V(q.x, y - q.h - q.d, f - s * q.c);
    const kk = k * (0.94 + r() * 0.12);
    face([topo(a), topo(b), V(b.x, y + 0.004, t - s * 0.01), V(a.x, y + 0.004, t - s * 0.01)], V(0, 1, 0), kk);
    face([topo(a), topo(b), quina(b), quina(a)], V(0, 0.7, 0.7 * s), k * 1.2);
    face([quina(a), quina(b), V(b.x, y0, f - s * 0.002), V(a.x, y0, f - s * 0.002)], V(0, 0, s), kk * 0.95);
    face([V(a.x, b0, f), V(b.x, b0, f), V(b.x, b1, t), V(a.x, b1, t)], V(0, -1, 0), kk * 0.8);
  }
  // o flanco: de cima ao ventre, com uma lasca saltada
  const q = P[livre > 0 ? n : 0];
  const xi = q.x;
  const c = [V(xi, y + 0.004, t - s * 0.01), V(xi, y + 0.004 - q.d, f - s * q.e), V(xi, y - q.h - q.d, f - s * q.c), V(xi, b0, f), V(xi, b1, t - s * 0.01)];
  const m = V(xi - livre * (0.012 + r() * 0.014), y - 0.17 - r() * 0.08, f + (t - f) * (0.35 + r() * 0.3));
  for (let i = 0; i < 5; i++) face([c[i], c[(i + 1) % 5], m], V(livre, 0, 0), k * (0.8 + r() * 0.2));
}
// lajes de um piso: em fiadas ao longo de z
""")
i=s.index("  // os lances: degraus tirados da própria rocha"); j=s.index("  // os pilares, e os arcos: duas ombreiras")
s=s[:i]+"""  // os lances: degraus tirados da própria rocha, por baixo um ventre só, em rampa; e a beira do buraco por onde cada um passa, em pedra partida
  for (const [k, , a, b, p, q, n, fz] of S.lances) {
    const livre = b > X1 - 0.1 ? -1 : 1; // (o outro lado é a parede)
    const g = S.andar / n;
    for (let s = 0; s < n; s++) {
      const [u, v] = [p + ((q - p) * s) / n, p + ((q - p) * (s + 1)) / n];
      const y = Y(k) + g * (s + 1);
      const ventre = (h: number) => Math.max(Y(k) - 0.1, h);
      degrauDeRocha(M, a, b, u, v, Math.max(Y(k), y - g - 0.03), y, ventre(y - g - 0.34), ventre(y - 0.34), livre, 0.95 + M.r() * 0.25);
    }
    const x = livre > 0 ? b : a;
    const y = Y(k + 1);
    const borda = (em: Em, u0: number, u1: number) => {
      for (let u = u0; u < u1 - 0.01; ) {
        const t = u1 - u < 0.55 ? u1 : u + 0.28 + M.r() * 0.3;
        const h = 0.1 + M.r() * 0.08;
        M.ret(u, t, y - S.laje + 0.004, y - h, -0.01, 0.004 + M.r() * 0.016, em, { k: 0.72 + M.r() * 0.2, q: 0.022, lascas: 0.5 });
        M.ret(u, t, y - h, y - 0.012 - M.r() * 0.014, -0.01, 0.006 + M.r() * 0.016, em, { k: 0.95 + M.r() * 0.25, q: 0.026, lascas: 0.55 });
        u = t;
      }
    };
    borda((c, h, d) => V(x - livre * d, h, c), Math.min(fz, q), Math.max(fz, q));
    borda((c, h, d) => V(c, h, fz + Math.sign(q - fz) * d), a, b);
  }
"""+s[j:]
open(p,'w').write(s)
