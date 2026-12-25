import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiudaArte.ts',[
("const FRISO = 6.3;\nconst EIXO = { d: 1.0, y: 5.86 };","const FRISO = 6.34;\nconst EIXO = { d: 1.16, y: 5.86 };"),
("(a, b) => cx(0.02, FRISO, a, F + 0.04,","(a, b) => cx(F - 0.2, FRISO, a, F + 0.04,"),
("cx(0, VERGA, a, 0.035, FRISO, b, { k: 0.9","cx(0, VERGA, a, 0.035, H, b, { k: 0.9"),
("    cx(EIXO.d - 0.24, EIXO.y + 0.14, z - w, EIXO.d + 0.42, FRISO, z + w, { k: 0.98 });","    cx(EIXO.d - 0.24, EIXO.y + 0.14, z - w, EIXO.d + 0.37, H, z + w, { k: 0.98 });"),
("cx(EIXO.d - 0.24, VERGA, z - w, EIXO.d + 0.42,","cx(EIXO.d - 0.24, VERGA, z - w, EIXO.d + 0.37,"),
("cx(0, y0 + 0.004, u, 0.045, y1 - 0.004, v, { k: 0.86 + r() * 0.2","cx(0, y0 + 0.004, u, 0.045, y1 - 0.004, v, { k: 0.66 + r() * 0.16"),
("by1, ba - 0.12, { k: 0.95,","by1, ba - 0.12, { k: 0.7,"),
("by1, b, { k: 0.95, q: 0.018 });","by1, b, { k: 0.7, q: 0.018 });"),
("0.045, boca, b, { k: 0.9, q: 0.018 }","0.045, boca, b, { k: 0.68, q: 0.018 }"),
("roda(0.3, 8, 0.1)","roda(0.43, 10, 0.12)"),
("roda(0.38, 12, 0.2)","roda(0.47, 14, 0.24)"),
("EIXO.d - hd - 0.26, 1.03","EIXO.d - hd - 0.36, 1.03"),
("  const TOM = 1.75;","  const TOM = 2.15;"),
])
ed(P+'c6letramiuda.ts',[
("  const bacias = SALA.pocos.map((p) => makeBrazier(kit, ctx, mx0 + 0.42, p.z + 0.52, !!p.fogo, 0.5, MQ.base, 0.8, 0.5));\n",
"""  let frias: THREE.Object3D[] = []; // (o modelo da bacia chega depois: nas que não têm fogo, o ferro dela sai em cinza, para nada nelas parecer brasa)
  const bacias = SALA.pocos.map((p) => {
    const n = kit.group.children.length;
    const b = makeBrazier(kit, ctx, mx0 + 0.42, p.z + 0.52, !!p.fogo, 0.5, MQ.base, 0.8, 0.5);
    if (!p.fogo) frias.push(...kit.group.children.slice(n).filter((o) => !(o as THREE.Mesh).isMesh && !o.children.length && !(o as THREE.Light).isLight));
    return b;
  });
"""),
("      for (const b of bacias) b.update(t);\n","""      for (const b of bacias) b.update(t);
      if (frias.some((o) => o.children.length)) {
        for (const o of frias) o.traverse((q) => (q as THREE.Mesh).isMesh && ((q as THREE.Mesh).material = emCinza(((q as THREE.Mesh).material as THREE.Material).clone())));
        frias = [];
      }
"""),
])
