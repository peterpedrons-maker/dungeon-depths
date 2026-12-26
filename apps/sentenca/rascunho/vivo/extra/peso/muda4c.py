import sys
R=sys.argv[1]
p=R+'src/scene/rooms/c4osqueficaram.ts'; s=open(p).read()
a="  kit.bake();\n"; assert s.count(a)==1
s=s.replace(a,a+"""  // (a rua e a praça têm 77 m: as malhas grandes que o `bake` juntou vão em pedaços, e de uma porta só se paga a ponta que se vê; fatias.ts, docs/cap6/peso.md)
  kit.group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || kit.surfaces.includes(m) || m.renderOrder || (m.material as THREE.Material).transparent || (m.geometry.index ?? m.geometry.attributes.position).count < 15000) return;
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox!;
    if (b.max.z - b.min.z > 40) m.userData.fatias = [1, 1, 5];
  });
""")
open(p,'w').write(s)
