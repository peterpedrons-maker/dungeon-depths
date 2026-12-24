R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,subs):
    s=open(R+f).read()
    for x in subs:
        a,b=x[0],x[1]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('rooms/c5parapeitoArte.ts',[
("  [-7.95, 1.06, -4.0, 3.5], // no nicho de tábuas do oeste\n","  [-8.12, 1.06, -4.0, 3.7], // nas tábuas do oeste\n  [-7.45, 0.98, -10.95, 3.0], // no barril, na quina do arco\n"),
("tinge?: (x: number, y: number, z: number) => number | null) => {\n    const q = g.index","tinge?: (tri: number, y: number) => number | null) => {\n    const q = g.index"),
("tinge?.((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)","tinge?.(i / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3)"),
("""  const listra = (o: (x: number, y: number, z: number) => number) => (x: number, y: number, z: number) => {
    const u = ((o(x, y, z) % 1) + 1) % 1;
    return u < 0.13 ? COR.osso : u > 0.3 && u < 0.52 ? COR.la2 : null;
  };
""","""  const listra = (tri: number) => [COR.osso, null, COR.la2, COR.la2, null, COR.osso, null, null, COR.osso, null, COR.la2, COR.la2, null, COR.osso][(tri >> 1) % 14]; // (uma cor por coluna da malha: a listra segue o pano)
"""),
("listra((_x, _y, z) => z * 1.9)","listra"),
("listra((x) => x * 4.3)","listra"),
("const [w, a] = [2.5, 3.1];","const [w, a] = [2.5, 2.5];"),
("new THREE.PlaneGeometry(w, a, 12, 31)","new THREE.PlaneGeometry(w, a, 12, 25)"),
("p_(g.rotateY(Math.PI / 2).translate(x, 3.5, -7.15), COR.ocre, 0.95, (_x, y) => cores[Math.floor((5.05 - y) / 0.1) % cores.length]);","p_(g.rotateY(Math.PI / 2).translate(x, 2.95, -4.1), COR.barro, 1, (_t, y) => cores[Math.floor((4.2 - y) / 0.1) % cores.length]);"),
(".translate(x + 0.08, 5.06, -7.15), COR.couro);",".translate(x + 0.08, 4.22, -4.1), COR.couro);"),
("const cores: (number | null)[] = [COR.la2, COR.la2, COR.osso, null, null, null, COR.tinta, COR.osso, COR.tinta, COR.tinta, COR.tinta, COR.osso, null, null, null, COR.la2, COR.la2, COR.osso];",
 "const cores: (number | null)[] = [null, null, COR.osso, COR.tinta, COR.tinta, COR.tinta, COR.tinta, COR.osso, null, null, null, null, null, COR.osso, COR.barro2, COR.barro2, COR.barro2, COR.osso, null, null, COR.tinta, COR.tinta, COR.tinta, COR.osso, null];"),
("  // NO BANCO: as velas","""  // NA QUINA DO ARCO: o barril da água e o pote
  {
    const [x, z] = [-7.45, -10.95];
    p_(torno([[0.001, 0], [0.26, 0], [0.32, 0.27], [0.33, 0.43], [0.32, 0.58], [0.27, 0.82], [0.001, 0.82]], 12).translate(x, 0, z), COR.couro, 1.2);
    for (const y of [0.17, 0.65]) p_(new THREE.CylinderGeometry(0.308, 0.302, 0.05, 12, 1, true).translate(x, y, z), COR.breu, 2);
    p_(jarro(0.24, 0.62).translate(x - 0.42, 0, z + 0.72), COR.barro);
    p_(tigela(0.17, 0.11).translate(x + 0.2, 0, z + 0.62), COR.osso);
    solta(x - 0.33, 0, z - 0.33, x + 0.33, 0.95, z + 0.33);
    solta(x - 0.67, 0, z + 0.33, x + 0.38, 0.62, z + 0.98);
  }
  // NO BANCO: as velas"""),
])
