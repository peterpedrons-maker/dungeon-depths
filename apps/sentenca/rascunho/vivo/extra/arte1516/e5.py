B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
p=B+'c5cincolinhasArte.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
r("0.01, o.h - 0.01, -0.4, 0, em,","0.01, o.h - 0.01, -0.4, -0.014, em,")
r("h0: F, h1: MU.topo, fiada: 0.5, larg: 0.95, d: 0.04, k: 0.9,","h0: F, h1: MU.topo, fiada: 0.5, larg: 0.95, d: 0.04, k: 0.76,")
r("k: i === 0 ? 1.2 : 1.05 + 0.2 * m.r(), q: 0.045","k: i === 0 ? 1.5 : 1.35 + 0.2 * m.r(), q: 0.045")
r("{ k: 0.98 + 0.22 * m.r(), q: 0.045 });\n        h += g;","{ k: 1.25 + 0.22 * m.r(), q: 0.045 });\n        h += g;")
r("[BACIAS16[1][0] - 0.5, 3.7, -12.7, 7.0]","[BACIAS16[1][0] - 0.8, 3.5, -12.7, 6.2]")
r("h0: F, h1: 5.4, fiada: 0.5, larg: 0.95, engole: engole(4.6, 3)","h0: F, h1: 7.0, fiada: 0.5, larg: 0.95, engole: engole(6.4, 3)")
r("  // ══ AS BACIAS ══","""  // ══ QUEM VEIO ATÉ AQUI ══ os tocos de vela ao pé do arco do altar, já gastos
  {
    const g = [[-1.86, 0.5, 0.17], [-1.97, 0.62, 0.08], [-1.72, 0.7, 0.05], [1.84, 0.52, 0.06], [1.98, 0.6, 0.13]].map(([z, x, h]) =>
      torno([[0.001, 0], [0.085, 0.002], [0.07, 0.014], [0.037, 0.022], [0.034, h], [0.02, h - 0.012], [0.001, h - 0.016]], 8).translate(X0 + x, 0.004, M.altar + z),
    );
    const v = new THREE.Mesh(mergeGeometries(g)!, new THREE.MeshLambertMaterial({ color: 0xb8ac98, emissive: 0x0c0a10 }));
    v.userData.noCollide = v.userData.noPlan = v.userData.noShadow = true;
    kit.group.add(v);
  }

  // ══ AS BACIAS ══""")
open(p,'w').write(s)
