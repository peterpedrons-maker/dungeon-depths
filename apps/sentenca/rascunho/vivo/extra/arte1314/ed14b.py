p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5cinzafriaArte.ts'
s=open(p).read()
def t(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a))
    s=s.replace(a,b)
a=s.index("  // LAJES COMPRIDAS empilhadas"); b=s.index("  // ── A ABÓBADA ── de fora a fora")
s=s[:a]+"""  // A ROCHA VIVA, cavada em degraus deitados e gasta pela fumaça: sem junta nenhuma. `reta(a, h)` = 1 onde ela é lisa e não sai (a palavra, a porta, a tocha)
  const rocha = (m: Malha, em: Em, s: number, a0: number, a1: number, topo: (a: number) => number, alto: number, reta: (a: number, h: number) => number, fora: (a: number, h: number) => boolean) => {
    const cols = Math.round((a1 - a0) / (baixa ? 0.8 : 0.5));
    const A = Array.from({ length: cols + 1 }, (_, i) => a0 + ((a1 - a0) * (i + (i && i < cols ? (m.r() - 0.5) * 0.5 : 0))) / cols);
    const Y = [0];
    while (Y[Y.length - 1] < alto + 0.2) Y.push(Y[Y.length - 1] + 0.24 + m.r() * 0.46);
    // (a altura de cada degrau ondula; perto do que é liso, não)
    const yDe = (i: number, j: number) => (j === 0 ? 0 : Math.min(topo(A[i]) + 0.3, Y[j] + 0.3 * noise3(A[i] * 0.33, j * 0.7, s, 3) + (m.r() - 0.5) * 0.03));
    const g = Y.map((_, j) => A.map((_a, i) => yDe(i, j)));
    const dDe = (i: number, j: number) => {
      const [x, h] = [A[i], (g[j][i] + g[j + 1][i]) / 2];
      const n = noise3(x * 0.45, j * 2.7, s, 7);
      const canto = 1 - ss(0.1, 1.5, Math.min(x - a0, a1 - x));
      const pe = 1 - ss(0.15, 0.75, h);
      const d = 0.075 + 0.07 * n + 0.05 * pe + (0.1 + 0.1 * n) * canto + ss(1.9, 3.9, h) * (0.24 + 0.2 * noise3(x * 0.4, j * 1.9, s, 9));
      return Math.max(0.006, d) * (1 - reta(x, h)) + 0.006;
    };
    const D = Y.slice(1).map((_, j) => A.map((_a, i) => dDe(i, j)));
    const [ou, ov] = [m.r() * 3, m.r() * 3];
    const pt = (i: number, h: number, d: number) => em(A[i], h, d);
    const uv = (i: number, h: number, d = 0): [number, number] => [A[i] / 4 + ou, (h + d) / 4 + ov];
    const n = em(0, 0, 1).sub(em(0, 0, 0));
    for (let j = 0; j < Y.length - 1; j++) {
      const k0 = 0.92 + m.r() * 0.34;
      for (let i = 0; i < cols; i++) {
        const [h0, h1, h2, h3] = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
        const [am, hm] = [(A[i] + A[i + 1]) / 2, (h0 + h1 + h2 + h3) / 4];
        if (h3 - h0 < 0.02 && h2 - h1 < 0.02) continue;
        if (fora(am, hm)) continue;
        const k = k0 * (0.93 + m.r() * 0.14);
        const q = Math.min(0.06, (h3 - h0) * 0.3);
        const [d0, d1] = [D[j][i], D[j][i + 1]];
        m.face([pt(i, h0, d0), pt(i + 1, h1, d1), pt(i + 1, h2 - q, d1), pt(i, h3 - q, d0)], n, k, [uv(i, h0), uv(i + 1, h1), uv(i + 1, h2 - q), uv(i, h3 - q)], 0.5);
        if (j >= D.length - 1) continue;
        const [e0, e1] = [D[j + 1][i], D[j + 1][i + 1]];
        const sobe = e0 + e1 < d0 + d1; // (o de cima recua: um degrau, que pega a luz; senão, a barriga dele, na sombra)
        m.face([pt(i, h3 - q, d0), pt(i + 1, h2 - q, d1), pt(i + 1, h2, sobe ? (d1 + e1) / 2 : d1), pt(i, h3, sobe ? (d0 + e0) / 2 : d0)], n.clone().add(V(0, 0.5, 0)), k * (sobe ? 1.35 : 0.8), [uv(i, h3), uv(i + 1, h2), uv(i + 1, h2, q), uv(i, h3, q)], 0.5);
        m.face([pt(i, h3, sobe ? (d0 + e0) / 2 : d0), pt(i + 1, h2, sobe ? (d1 + e1) / 2 : d1), pt(i + 1, h2, e1), pt(i, h3, e0)], V(0, sobe ? 1 : -1, 0), k * (sobe ? 1.5 : 0.5), [uv(i, h3), uv(i + 1, h2), uv(i + 1, h2, 0.1), uv(i, h3, 0.1)], 0.5);
      }
    }
  };
  // (quanto um ponto está dentro de um retângulo, com uma beira de `e` m)
  const quadro = (a: number, h: number, x0: number, x1: number, y0: number, y1: number, e = 0.5) => 1 - ss(0, e, Math.max(x0 - a, a - x1, y0 - h, h - y1));
  const tocha = (a: number, h: number, c: number, y: number) => quadro(a, h, c - 0.22, c + 0.22, y - 0.45, y + 0.6, 0.55);
  const porta = (a: number, h: number, c: number, y: number) => quadro(a, h, c - 1.3, c + 1.3, y, y + 3.0, 0.7);
  const reto = () => PE + 0.15;

  // ── AS PAREDES ── (onde se escreve, a pedra é lisa e não sai: nada tapa a palavra)
  {
    const m = new Malha(1401);
    const nada = () => false;
    rocha(m, norte, 1, X0, X1, altoDaAbobada, TOPO, (a, h) => tocha(a, h, -4.6, 3.6), nada);
    const F = M.frase;
    const O = M.vao;
    rocha(m, sul, 2, X0, X1, altoDaAbobada, TOPO, (a, h) => Math.max(tocha(a, h, 5.2, 3.4), quadro(a, h, F.x0, F.x1, F.y0, F.y1), quadro(a, h, O.x0 - 0.5, O.x1 + 0.5, 0, O.y1 + 0.5)), (a, h) => (a > F.x0 && a < F.x1 && h > F.y0 && h < F.y1) || (a > O.x0 - 0.5 && a < O.x1 + 0.5 && h < O.y1 + 0.52));
    // a laje lisa em que a frase foi talhada, e a do vão
    for (let i = 0; i < 3; i++) m.ret(F.x0 - 0.3 + (i * (F.x1 - F.x0 + 0.6)) / 3, F.x0 - 0.3 + ((i + 1) * (F.x1 - F.x0 + 0.6)) / 3, F.y0 - 0.25, F.y1 + 0.25, -0.05, 0.007, sul, { k: 1.0 + 0.1 * m.r(), q: 0.012, liso: 0.75, lascas: 0 });
    for (const [a0, a1, h0, h1] of [[O.x0 - 0.75, O.x0, 0, O.y1], [O.x1, O.x1 + 0.75, 0, O.y1], [O.x0 - 0.75, O.x1 + 0.75, O.y1, O.y1 + 0.62], [O.x0, O.x1, 0, O.y0]]) m.ret(a0, a1, h0, h1, -0.02, 0.007, sul, { k: 1.1, q: 0.01, liso: 0.7, lascas: 0 });
    rocha(m, oeste, 3, Z0, Z1, reto, PE, (a, h) => Math.max(tocha(a, h, -4.2, 3.4), porta(a, h, M.entrada, M.pat.y), quadro(a, h, -0.5, 0, 0, 0)), (a, h) => vao(a, h, M.entrada, M.pat.y));
    const v = M.verga;
    // o leste já é da cidade: a cantaria da sala seguinte nasce em volta da porta e se perde na rocha
    const obra = (a: number, h: number) => Math.abs(a - M.porta) + 0.45 * noise3(a, h * 1.3, 4) < 2.25 && h < v.y - 0.42;
    rocha(m, leste, 4, Z0, Z1, reto, PE, (a, h) => Math.max(porta(a, h, M.porta, 0), quadro(a, h, M.porta - v.meia - 0.3, M.porta + v.meia + 0.3, v.y - 0.42, v.y + 0.5, 0.4)), (a, h) => vao(a, h, M.porta, 0));
    m.fiadas(leste, { a0: M.porta - 3, a1: M.porta + 3, h0: 0, h1: v.y - 0.42, tem: (a, h) => obra(a, h) && !vao(a, h, M.porta, 0) && a > Z0 && a < Z1, k: 1.35, d: 0.07, larg: 0.9 });
    m.ret(M.porta - v.meia - 0.3, M.porta + v.meia + 0.3, v.y - 0.42, v.y + 0.42, -0.05, 0.008, leste, { k: 0.75, q: 0.02, liso: 0.6 });
    kit.group.add(m.malha(P));
  }

"""+s[b:]
t("k: 1.25 + m.r() * 0.3, raso: true,","k: 1.25 + m.r() * 0.3, liso: 0.45, raso: true,")
# lajes do chao: so algumas
t("      via(1);\n","      const [cx, cz] = [x + w / 2, z + h / 2];\n      const cidade = cx > 4.6 && cz < -11.4; // (perto da porta do leste as lajes são inteiras: ali começa a cidade)\n      x += w;\n      if (!cidade && noise3(cx * 0.5, cz * 0.5, 23) + (r() - 0.5) * 0.7 < 0.12) continue;\n      via(1);\n")
t("      g.lineWidth = 1;\n      g.stroke();\n      x += w;\n","      g.lineWidth = 1;\n      g.stroke();\n")
t("rgba(15,12,21,0.8)","rgba(15,12,21,0.62)")
# cinza do chao mais baixa, com carvao miudo
t("g.fillStyle = a > 0.72 ? 'rgba(206,198,208,0.62)' : a > 0.48 ? 'rgba(186,176,192,0.4)' : 'rgba(170,160,180,0.2)'; g.fillRect(q, y, P, P); }","g.fillStyle = a > 0.55 && r() < 0.05 ? 'rgba(24,20,28,0.7)' : a > 0.72 ? 'rgba(196,186,192,0.46)' : a > 0.48 ? 'rgba(178,168,176,0.3)' : 'rgba(166,156,170,0.15)'; g.fillRect(q, y, P, P); }")
# monte liso
t("""  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
// a cinza inteira""","""  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const N = p.flatMap((_, i) => (i % 3 ? [] : V(p[i] * h, R * 0.9 * (plano ? 3 : 1), p[i + 2] * h).normalize().toArray())); // (macia: sem faceta)
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return g;
}
// a cinza inteira""")
t("(y < 0.05 ? C14.po2 : r() < 0.2 ? 0xd8d2dc : C14.po)","(y < 0.045 ? C14.po2 : r() < 0.12 ? 0xe2dce4 : C14.po)")
t("casca: 0x80512c, casca2: 0x5a3720","casca: 0x94683e, casca2: 0x6e4a2c")
open(p,'w').write(s)
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5cinzafria.ts'
s=open(p).read()
t("const ROCHA = pedra14(U, FOGOS, SUJA);","const ROCHA = pedra14(U, FOGOS, SUJA, { liso: 0.5 });")
t("{ tom: 1.9, liso: 0.4 }","{ tom: 1.9, liso: 0.8 }")
open(p,'w').write(s)
