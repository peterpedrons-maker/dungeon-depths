B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,L):
    s=open(B+f).read()
    for a,b in L:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:70])
        s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('finais/conf.ts',[
("map: tex, color: 0x6c7484,","map: tex, color: 0xa6aab4,"),
("0xe8e6de, 15);","0xe8e6f0, 26);"),
])
ed('finais/base.ts',[("claro ? { color: 0x3c3a42 }","claro ? { color: 0x64626c }")])
ed('finais/fora.ts',[
("color: 0x96959c })","color: 0xf0ece4, emissive: 0x2a2620 })"),
("new THREE.MeshLambertMaterial({ color: 0x8a7650 })","new THREE.MeshLambertMaterial({ color: 0xc4a878 })"),
])
ed('finais/lancar.ts',[
("  pau.color.setScalar(1.2);","  pau.color.setRGB(1.0, 1.08, 1.3); // (em cinzas, como o resto: o lugar já não tem cor)"),
("map: papelDela(), side: THREE.DoubleSide, color: 0x8c8c8c }));","map: papelDela(), side: THREE.DoubleSide, color: 0x8c8c8c, transparent: true })); // (desenhada depois da coluna de luz, que senão lhe lavava a letra)\n  folha.renderOrder = 6;"),
("if (q.t >= 4.9) q.ar","if (q.t >= 5.2) q.ar"),
])
ed('finais/cubo.ts',[
("(t - 4.9) / 2.2","(t - 4.7) / 2.4"),
("clamp(uLuz, 0.0, 1.0)) * furo","clamp(uLuz * 6.0, 0.0, 1.0)) * furo"),
("         diffuseColor.rgb *= 1.0 - abre;","         diffuseColor.rgb *= (1.0 - abre) * (1.0 - furo * clamp(uLuz * 6.0, 0.0, 1.0));"),
("  const RF = (2.7 / (LADO - 1)) * L;","  const RF = (R1 / (LADO - 1)) * L;"),
("const RACHA = 1.4;","const RACHA = 1.4;\nconst R1 = 3.5; // (o furo do UM no cubo grande, em pixels: come a gema inteira)"),
("      h.arc(x + E / 2 - E, y + E / 2 - E, 2.7 * E, 0, 7);","      const rf = uma && f === 1 ? R1 : 2.7;\n      h.arc(x + E / 2 - E, y + E / 2 - E, rf * E, 0, 7);"),
("        g.arc(x + E / 2 - E, y + E / 2 - E, 2.7 * E, 0, 7);","        g.arc(x + E / 2 - E, y + E / 2 - E, rf * E, 0, 7);"),
])
