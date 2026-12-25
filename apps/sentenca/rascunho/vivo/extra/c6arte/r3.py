R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def subs(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
subs('fundo.ts',[("a do 6 com quatro tons entre a brasa e a chama, para a pedra fina que o fogo atravessa e a luz que passa pelos vãos dela.","a do 6 com três tons entre a brasa e a chama, para a pedra fina que o fogo atravessa, e três de pedra morna, para a luz que passa pelos vãos dela."),
("'#3e2a24', '#7c4424', '#c4702a', '#ffd46a']","'#7c4424', '#c4702a', '#ffd46a', '#44302a', '#735943', '#9a785a']")])
subs('rooms/c6papeldesedaArte.ts',[
("const RAMPA = ['#1e1e22', '#3e2a24', '#7c4424', '#c4702a', '#ffb636', '#ffd46a', '#fff3a8'].map((h) => `vec3(${new THREE.Color(h).toArray().map(n3).join(', ')})`);",
"""// (o quarto tom vai um pouco abaixo do dele: com o brilho em volta das coisas claras, no canto escuro de uma pedra, caía num ponto vermelho)
const RAMPA = ['#1e1e22', '#44302a', '#7c4424', '#c4702a', '#ffb636', '#ffd46a', '#fff3a8'].map((h, k) => `vec3(${new THREE.Color(h).multiplyScalar(k === 4 ? 0.8 : k === 5 ? 0.92 : 1).toArray().map(n3).join(', ')})`);
// o pontilhado de 4 × 4 do jogo, para passar de um tom a outro dentro de um material
const PONTO = /* glsl */ `
  float ponto12(){
    vec2 a = floor(mod(gl_FragCoord.xy, 4.0)), b = floor(a * 0.5), c = mod(a, 2.0);
    return fract(b.x * 0.5 + b.y * b.y * 0.75) * 0.25 + fract(c.x * 0.5 + c.y * c.y * 0.75) + 0.03;
  }`;"""),
("""        vec2 bp = floor(mod(gl_FragCoord.xy, 4.0));
        vec2 b2 = floor(bp * 0.5), b1 = mod(bp, 2.0);
        float by = fract(b2.x * 0.5 + b2.y * b2.y * 0.75) * 0.25 + fract(b1.x * 0.5 + b1.y * b1.y * 0.75) + 0.03;
        float gi = floor(g) + step(by, ""","""        float gi = floor(g) + step(ponto12(), """),
("  U.pars = /* glsl */ `\n","  U.pars = /* glsl */ `${PONTO}\n"),
("'outgoingLight = v6 * uTin * mix(vec3(1.0), vec3(1.72, 0.82, 0.42), 0.85 * smoothstep(0.1, 0.42, fg12 + 0.05 * (ru6(P6.xz * 3.0 + P6.y * 2.0) - 0.5)));'",
"'outgoingLight = v6 * uTin * (ponto12() < smoothstep(0.07, 0.2, fg12 + 0.05 * (ru6(P6.xz * 2.2 + P6.y * 1.6) - 0.5)) * smoothstep(6.6, 3.6, P6.y) ? vec3(1.52, 0.87, 0.5) : vec3(1.0));'"),
("    viga: aquece(pedra6(U, { ...b, geo: true, amb: 0.055, relevo: 0.14,","    viga: aquece(pedra6(U, { ...b, geo: true, amb: 0.055, relevo: 0.05,"),
("ex6 += 0.05 + 0.5 * f9 * f9; }' })),","ex6 += 0.04 + 0.62 * f9 * f9; }' })),"),
# figuras: o tom também se desenha
("  f: Forma;\n  tom: number;","  f: Forma;\n  tom: number;\n  t?: (x: number, y: number) => number; // o tom em cada ponto (o veio, a junta)"),
("const [CORTE, VAO, CAMPO, CLARO] = [0.5, 0.05, 0.13, 1];","const [CORTE, VAO, CAMPO, CLARO] = [0.5, 0.03, 0.082, 1];"),
("    for (const { f, tom, vao } of pecas) {\n      const [a0, b0","    for (const { f, tom, vao, t: pinta } of pecas) {\n      const [a0, b0"),
("(R.z[q] = z), (R.tom[q] = tom);","(R.z[q] = z), (R.tom[q] = tom * (pinta ? pinta((i + 0.5) / PPM, (j + 0.5) / PPM) : 1));"),
("float fig = smoothstep(0.2, 0.3, mu.a) + step(mu.a, 0.08);","float fig = smoothstep(0.12, 0.2, mu.a) + step(mu.a, 0.05);"),
("(0.6 + 0.6 * t6.r) * (0.86 + 0.3 * cz * ru6(q9 * 3.0 + 4.0))","(0.45 + 0.8 * t6.r) * (0.8 + 0.5 * cz * ru6(q9 * 3.0 + 4.0))"),
("""  return -0.0042 * Math.pow(Math.abs(Math.sin(g)), 6) - 0.002 * vn(u * 9, v * 90 + s);
};""","""  return Math.pow(Math.abs(Math.sin(g)), 5);
};
const escuro = (k: number) => 1 - 0.42 * k; // (o veio, mais escuro que a tábua)"""),
("+ veio(y, u, s + l) * 0.8;\n  }, cx - 0.76, PISO, cx + 0.76, PISO + 0.8), tom: 0.92 })),","- 0.004 * veio(y, u, s + l);\n  }, cx - 0.76, PISO, cx + 0.76, PISO + 0.8), tom: 0.92, t: (x, y) => escuro(veio(y, l * (x - cx), s + l)) })),"),
("cheia(d, 0.014, 0.018, 0.018) + veio(x - cx + 0.7, y - PISO - 0.67, s + 5);\n  }, cx - 0.62, PISO + 0.64, cx + 0.62, PISO + 0.83), tom: 0.72 },","cheia(d, 0.014, 0.018, 0.018) - 0.003 * veio(x - cx + 0.7, y - PISO - 0.67, s + 5);\n  }, cx - 0.62, PISO + 0.64, cx + 0.62, PISO + 0.83), tom: 0.6, t: (x, y) => escuro(veio(x - cx + 0.7, y - PISO - 0.67, s + 5)) },"),
("""    const d = Math.min(x - cx + 0.85, cx + 0.85 - x, h, 0.175 - h) - gasto(x, y);
    if (d < 0) return -1;
    // (a fenda entre as duas tábuas, e a cabeça de um prego em cada ponta)
    const fenda = Math.abs(h - 0.088 - 0.004 * vn(x * 4, s)) < 0.005 ? -0.016 : 0;
    return Math.max(0.03, cheia(d, 0.034, 0.05, 0.05) + fenda + veio(x - cx + 0.85, h, s + 11) * 1.25);
  }, cx - 0.86, PISO + 0.78, cx + 0.86, PISO + 0.98), tom: CLARO },""","""    // (visto um pouco de cima: a grossura da tábua, de frente, e o tampo a fugir para trás)
    const foge = 0.05 * cl((h - TAB) / (TAMPO - TAB));
    const d = Math.min(x - cx + 0.85 - foge, cx + 0.85 - foge - x, h, TAMPO - h) - gasto(x, y);
    if (d < 0) return -1;
    if (h < TAB) return cheia(Math.min(d, TAB - h + 0.012), 0.03, 0.062, 0.042) - 0.004 * veio(x - cx + 0.85, h, s + 11);
    return 0.104 - 0.62 * (h - TAB) - (Math.abs(h - TAB - 0.036) < 0.004 ? 0.01 : 0);
  }, cx - 0.86, PISO + 0.78, cx + 0.86, PISO + 1.01), tom: CLARO, t: (x, y) => {
    const h = y - PISO - 0.79;
    return h < TAB ? 0.8 * escuro(veio(x - cx + 0.85, h, s + 11)) : Math.abs(h - TAB - 0.036) < 0.0045 ? 0.5 : 1 - 0.2 * veio(x - cx + 0.85, h * 2.2, s + 17);
  } },"""),
("const mesa = (cx: number, s: number): Peca[] => [","const [TAB, TAMPO] = [0.125, 0.205]; // (a grossura da tábua, e o que se vê do tampo por cima dela)\nconst mesa = (cx: number, s: number): Peca[] => ["),
("x1 + d, y1 + d), tom: 0.62 },","x1 + d, y1 + d), tom: 0.44 },"),
("  }, SX0, 0, SX1, SY1), tom: CORTE },\n","  }, SX0, 0, SX1, SY1), tom: CORTE, t: (x, y) => (junta(x, y) < 0 ? 0.4 : 0.82 + 0.36 * vn(x * 9, y * 9)) },\n"),
("  }, SX0, 0, SX1, PISO), tom: CORTE },","  }, SX0, 0, SX1, PISO), tom: CORTE, t: (x, y) => (junta(x, PISO + 0.1) < 0 ? 0.4 : 0.82 + 0.36 * vn(x * 9, y * 9)) },"),
("tom: CLARO },\n    { f: cabe((x, y) => {\n      const v = (x - x1) / d;","tom: CLARO, t: osso },\n    { f: cabe((x, y) => {\n      const v = (x - x1) / d;"),
("    }, x0, y0, x1, y1), tom: 0.95 },","    }, x0, y0, x1, y1), tom: 0.9, t: osso },"),
("// O DADO, pousado","const osso = (x: number, y: number) => 0.9 + 0.12 * vn(x * 7, y * 7) - (vn(x * 31 + 5, y * 31) > 0.86 ? 0.35 : 0); // (picado do uso)\n// O DADO, pousado"),
])
