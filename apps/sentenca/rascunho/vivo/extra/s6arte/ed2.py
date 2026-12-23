import sys
A='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5aguaparadaArte.ts'
B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5aguaparada.ts'
def ed(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
ed(A,[
("float c = 0.15 + 0.06 * n.y;","float c = ${o.lisa ? '0.17' : '0.085 + 0.05 * n.y'};"),
("totalEmissiveRadiance += diffuseColor.rgb * uFrio * (c + f * 0.35 + luz6 * 1.9) * uDimA;","totalEmissiveRadiance += diffuseColor.rgb * (uFrio * (c + f * 0.3) + vec3(1.0, 0.985, 1.13) * luz6 * 2.1) * uDimA; // (a luz da racha é quase sem cor: violeta e forte, a paleta a leva para o roxo que é só dele)"),
("totalEmissiveRadiance += uFrio * exp(-de * de - dv * dv) * (0.03 + 0.13 * gasto6)","totalEmissiveRadiance += vec3(1.0, 0.985, 1.13) * exp(-de * de - dv * dv) * (0.05 + 0.2 * gasto6)"),
("new THREE.Color(0xc2bde4)]","new THREE.Color(0xd2d0de)]"),
("0.45, 2.1, 0xb4aee0, 0.075)","0.45, 2.1, 0xb6b4c8, 0.07)"),
("0xd8d4f0, 0.7)","0xdcdae4, 0.7)"),
("[[-2.9, -2.3, 1.0, 3], [3.5, -1.9, 0.86, 9]]","[[-1.3, -1.9, 0.86, 3], [4.2, -1.7, 0.8, 9]]"),
("const [cx, cy, cz] = [3.42, ARGOLA_Y + 0.12, -2.52];","const [cx, cy, cz] = [4.12, ARGOLA_Y + 0.12, -2.26];"),
("const fria = kit.light(7.5, 8.2, -7.4, 0xc8c4ea, 34);\n  fria.range = 9;","const fria = kit.light(6.7, 7.3, -7.0, 0xe0dee8, 46);\n  fria.range = 8;"),
])
ed(B,[
("    foam: 0,\n","    foam: -0.6, // (nem um floco: a água não se mexe)\n"),
("ambient: { color: 0x7a74a4, intensity: 1.9 }","ambient: { color: 0x7a74a4, intensity: 1.15 }"),
("frio: 1.7,","frio: 1.5,"),
("{ claro: 1.25, brilho: 1.8, sulcos: 0, lisa: true }","{ claro: 1.9, brilho: 1.8, sulcos: 0, lisa: true }"),
])
