import sys
R=sys.argv[1]
p=R+'src/scene/engine/corteporta.ts'; s=open(p).read()
def r(a,b):
    global s; assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r("interface Cone { nx: number; nz: number; d: number; lados: THREE.Vector3[] }","interface Cone { nx: number; nz: number; d: number; lados: THREE.Vector3[]; cego?: boolean }")
r("  // e o de uma janela:","""  // de costas para a passagem inteira (para lá do plano da primeira boca, e fora do corredor): por ela não se vê nada da sala de lá
  const deCostas = (p: Passagem, s: 1 | -1): Cone | null => {
    const l = p.bocas;
    if (!l || l.length < 2 || p.box.containsPoint(olho)) return null;
    const [perto, longe] = s > 0 ? [l[0], l[l.length - 1]] : [l[l.length - 1], l[0]];
    if (((perto.x - olho.x) * perto.dx + (perto.z - olho.z) * perto.dz) * s > -0.3) return null;
    return { nx: longe.dx * s, nz: longe.dz * s, d: (longe.x * longe.dx + longe.z * longe.dz) * s, lados: [], cego: true };
  };
  // e o de uma janela:""")
r("(vem para cá da boca: pode ver-se sem ser por ela)\n","(vem para cá da boca: pode ver-se sem ser por ela)\n      if (k.cego) return true;\n")
r("    for (const p of portas)\n      for (const b of p.bocas ?? []) {\n        const s = p.a === cx.curRoom ? 1 : -1;\n","    for (const p of portas) {\n      const s = p.a === cx.curRoom ? 1 : -1;\n      if (deCostas(p, s)) return 'nada';\n      for (const b of p.bocas ?? []) {\n")
r("        m[3] = Math.min(m[3], d[3]);\n      }\n    if (!(m[1]","        m[3] = Math.min(m[3], d[3]);\n      }\n    }\n    if (!(m[1]")
r("        const k = (p.janela ? [coneDaCaixa(p.box)]","        const costas = p.janela ? null : deCostas(p, p.a === a ? 1 : -1);\n        const k = (costas ? [costas] : p.janela ? [coneDaCaixa(p.box)]")
open(p,'w').write(s)
