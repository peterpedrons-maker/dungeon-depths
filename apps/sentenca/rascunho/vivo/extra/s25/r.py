p='s25/op2.js'; s=open(p).read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
i=s.index("      if (fala)"); j=s.index("      return d;",i)
s=s[:i]+"""      d = sm(d, cap(x, y, z, [0, -0.84 - 0.1 * fala, 0.3], [0, -0.86 - 0.12 * fala, 0.6], 0.18), 0.16);
      if (fala) d = Math.max(d, -cap(x, y, z, [0, -0.6, 1.3], [0, -0.55, 0.4], 0.2 * fala, 0.1));
"""+s[j:]
r("const h = hash(x, y, seed);","const h = r();")
r("    const den = (x, y) => em(x, y) > -90;","    const den = (x, y) => em(x, y) > -90;\n    const r = rng(seed * 77 + 5);")
i=s.index("      const ponto ="); j=s.index("    });\n  },\n  _noite")
s=s[:i]+"""      const ponto = (x + y) % 2 === 0 && h < 0.34 + pele * 0.7;
      if (g > 0.34 + bayer(x, y) * 0.1) return OU[clamp(Math.floor(0.6 + g * 4.2 + (ponto ? 0.6 : 0)), 1, 5)];
      if (g > 0.13 && (x + y) % 2 === 0 && h < 0.35 + g * 2) return OU[g > 0.24 ? 3 : 2];
      return ponto ? AZ[cima > 0.55 ? 4 : 3] : AZ[clamp(Math.floor(cima * 2.4 + 0.2), 0, 2)];
"""+s[j:]
i=s.index("  e1(a)")
s=s[:i]+"""  e1(a) {
    const L = [36, 25, 6];
    ICONES._noite(a, 36, 26);
    ICONES._eco(a, { cx: 51.5, cy: 19, k: 7.6, yaw: -Math.PI / 2, pitch: 0, claro: 0.6, seed: 3, alcance: 28 }, L);
    ICONES._eco(a, { cx: 48.5, cy: 43.5, k: 6.4, yaw: -Math.PI / 2, pitch: 0.25, seed: 7, alcance: 32 }, L);
    ICONES._eco(a, { cx: 16.5, cy: 21, k: 9.6, yaw: Math.PI / 2, fala: 1, seed: 1 }, L);
    ICONES._dizer(a, 30, 26, 8);
  },
  e2(a) {
    const L = [35, 22, 4];
    ICONES._noite(a, 35, 23);
    ICONES._eco(a, { cx: 17.5, cy: 20, k: 9.8, yaw: 1.12, corpo: 0.35, fala: 1.1, seed: 1 }, L);
    ICONES._dizer(a, 31, 25, 8);
    ICONES._eco(a, { cx: 46, cy: 38, k: 8.6, yaw: Math.PI + 0.35, seed: 5, claro: 0.6 }, L);
  },
`;
"""
open(p,'w').write(s)
