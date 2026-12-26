B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,L):
    s=open(B+f).read()
    for a,b in L:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:70])
        s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('engine/frame.ts',[
("accentLight.intensity = 6 * cx.accentK * cx.accentNear * lightScale();","accentLight.intensity = cx.cineCam && cx.devNoHud ? 0 : 6 * cx.accentK * cx.accentNear * lightScale(); // (numa cena de final não há mão, nem a luz dela)\n    //"),
])
ed('finais/base.ts',[
("vec3(0.88, 0.91, 1.0) * (0.13 + min(l, 0.4) * 0.3)","vec3(0.96, 0.96, 1.0) * (0.16 + min(l, 0.5) * 0.34)"),
])
ed('finais/subida.ts',[
("side: THREE.BackSide, transparent: true }));\n  {","side: THREE.BackSide }));\n  {"),
("      pedra.material.opacity = 1;\n",""),
])
ed('finais/cubo.ts',[
("  cubo.add(new THREE.Mesh(poco, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));","  const parede = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false });\n  cubo.add(new THREE.Mesh(poco, parede));"),
("      poe(t);\n      po(t);\n","      poe(t);\n      po(t);\n      parede.color.setScalar(9); // (de longe, o ponto é só luz)\n"),
("      const cx3Dummy","      const cx3Dummy"),
] if False else [
("  cubo.add(new THREE.Mesh(poco, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));","  const parede = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false });\n  cubo.add(new THREE.Mesh(poco, parede));"),
("      poe(t);\n      po(t);\n","      poe(t);\n      po(t);\n      parede.color.setScalar(9); // (de longe, o ponto é só luz)\n"),
("      const vira = 0.5 * q.t;\n","      const vira = 0.5 * q.t;\n      parede.color.setScalar(entre(9, 1, passa(q.t, 0.6, 2.6))); // (de perto, vê-se que é um furo)\n"),
])
ed('finais/lancar.ts',[
("  pau.color.setRGB(2.1, 1.25, 0.65); // (a única cor do corredor)","  pau.color.setScalar(1.2);"),
("ali.z + 0.02)","ali.z + 0.05)"),
])
