import sys
R=sys.argv[1]
p=R+'src/scene/pe.ts'; s=open(p).read()
a="    m.receiveShadow = true;\n    grupo.add(m);\n"; assert s.count(a)==1
s=s.replace(a,"""    m.receiveShadow = true;
    // (na cidade o lote tem 77 m e dezenas de milhares de triângulos: vai em pedaços, e de cada ponto só se paga o que está no quadro; fatias.ts)
    geo.computeBoundingBox();
    const t = geo.boundingBox!.getSize(new THREE.Vector3());
    if (Math.max(t.x, t.z) > 40 && geo.index!.count > 45000) m.userData.fatias = [Math.ceil(t.x / 40), 1, Math.ceil(t.z / 20)];
    grupo.add(m);
""")
open(p,'w').write(s)
