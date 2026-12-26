import sys
R=sys.argv[1]
p=R+'src/scene/rooms/c4nave.ts'; s=open(p).read()
a="  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)\n"; assert s.count(a)==1
s=s.replace(a,a+"""  // (o pano da parede da porta vê-se da sala seguinte por uma fresta da rocha, ao lado do corredor e não por ele: fica sempre desenhado, corteporta.ts)
  for (const o of door.slab.parent!.children) {
    const m = o as THREE.Mesh;
    if (!m.isMesh) continue;
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox!;
    if (b.max.x - b.min.x > 15) m.userData.fica = () => true;
  }
""")
open(p,'w').write(s)
