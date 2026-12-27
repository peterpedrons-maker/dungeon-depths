p='s25/op2.js'; s=open(p).read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
r("-cap(x, y, z, [0, -0.6, 1.3], [0, -0.55, 0.4], 0.2 * fala, 0.1)","-cap(0, y, z, [0, -0.6, 1.25], [0, -0.52, 0.42], 0.2 * fala, 0.09)")
r("cy: 21, k: 9.6, yaw: Math.PI / 2, fala: 1, seed: 1 }","cy: 20.5, k: 9.6, yaw: Math.PI / 2, fala: 1, seed: 1, mao: [[-1.2, -2.2, -0.3], [-1.25, -3.5, 0.55], [-0.9, -2.95, 1.55], [-0.8, -2.62, 1.95]] }")
r("ICONES._eco(a, { cx: 46, cy: 38, k: 8.6, yaw: Math.PI + 0.35, seed: 5, claro: 0.6 }, L);","ICONES._eco(a, { cx: 47.5, cy: 41, k: 8.6, yaw: Math.PI + 0.5, corpo: Math.PI + 0.2, seed: 5, claro: 0.6 }, L);")
r("    ICONES._dizer(a, 31, 25, 8);","    ICONES._eco(a, { cx: 52, cy: 20.5, k: 5.6, yaw: -1.3, seed: 9, claro: 0.6, alcance: 30 }, L);\n    ICONES._dizer(a, 30.5, 24, 8);")
r("cx: 17.5, cy: 20, k: 9.8","cx: 17.5, cy: 19, k: 9.8")
open(p,'w').write(s)
