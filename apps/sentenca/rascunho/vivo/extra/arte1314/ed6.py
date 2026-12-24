p='src/scene/abismo.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r("1.0 - smoothstep(0.012, 0.045, lD)","0.92 * (1.0 - smoothstep(0.025, 0.085, lD))")
open(p,'w').write(s)
p='src/scene/rooms/contador.ts'
s=open(p).read()
i=s.index("// ══ O CONTADOR QUE NÃO TEM O QUE CONTAR"); j=s.index("// o relevo da pedra a partir dos MAPAS")
h,b,t=s[:i],s[i:j],s[j:]
s=b
r("""  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo""","""  deLonge(tex);
  const geo""")
s=s.replace("""  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;""","""  deLonge(tex);""")
r("const CAB = 1.62;","""// (visto a 9 m, um ponto da folha é menos que um pixel do jogo: sem as versões menores da textura, o risco se desfazia em pontos soltos)
const deLonge = (tex: THREE.DataTexture) => {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
};
const CAB = 1.62;""")
s=s.replace("  mat.emissive.set(0xb4b4b0);\n","  mat.emissive.set(0xc8c8c4);\n  mat.alphaTest = 0.3;\n")
r("""    poe(x + 1, y, c, k);
    poe(x, y + 1, c, k);
""","""    poe(x + 1, y, c, k);
    poe(x, y + 1, c, k);
    poe(x + 1, y + 1, c, k);
""")
r("[[p.x, p.y], [p.x + 1, p.y], [p.x, p.y + 1]]","[[p.x, p.y], [p.x + 1, p.y], [p.x, p.y + 1], [p.x + 1, p.y + 1]]")
r("const R = 1.6 + 1.5 * aperta;","const R = 2 + 1.3 * aperta;")
s=h+s+t
open(p,'w').write(s)
p='src/scene/rooms/c5abismoCena.ts'
s=open(p).read()
r("const GIZ = 1.26; // (a escala do Contador)","const GIZ = 1.6; // (a escala do Contador: maior que gente, porque se lê da boca do tobogã)")
r("addScaledVector(g0.lat, 2.04)","addScaledVector(g0.lat, 1.98)")
r("addScaledVector(o.lat, 2.05)","addScaledVector(o.lat, 1.98)")
r("fm.alphaTest = 0.45 + 0.6","fm.alphaTest = 0.3 + 0.75")
r("/ 0.3, 'YXZ')","/ 0.5, 'YXZ')")
open(p,'w').write(s)
