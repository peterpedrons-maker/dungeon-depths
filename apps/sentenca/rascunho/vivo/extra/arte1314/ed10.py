R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'rooms/c5abismoArte.ts',[
("    s.scale.set(T, (T * FLAME_H) / FLAME_W, 1);","    const k = p === DO_MURO ? 1.7 : 1;\n    s.scale.set(T * k, (T * k * FLAME_H) / FLAME_W, 1);\n    s.userData.k = k;"),
("chamas[i].scale.y = ((T * FLAME_H) / FLAME_W) *","chamas[i].scale.y = ((T * chamas[i].userData.k * FLAME_H) / FLAME_W) *"),
("2.4 * f * Math.min(1, Math.max(0, (perto[NL].d - d) / 2)));","(x.s === -3 ? 5 : 2.4) * f * Math.min(1, Math.max(0, (perto[NL].d - d) / 2)));"),
])
s=open(R+'rooms/c5abismoCena.ts').read()
a=s.index("  // O CONTADOR (contador.ts, `makeContadorCorta`"); b=s.index("  // a LINHA em que ele se deita")
s=s[:a]+"""  // O CONTADOR (contador.ts, `makeContadorCorta`: o traço de sempre, com o ponto do giz mais grosso, porque se vê a 6 m): na laje do muro da boca
  // (abismoMuro.ts), com os pés no chão de giz dela
  const parede = noMuro(0, PES, 0.004);
  const giz = makeContadorCorta({ origin: parede, u: V(0, 0, 1), n: V(-1, 0, 0), esc: GIZ, dir: -1 }); // (a direita de quem olha é o sul; quem desce vai para a esquerda)
  giz.mesh.userData.noCollide = giz.mesh.userData.noPlan = giz.mesh.userData.noShadow = true;
  kit.group.add(giz.mesh);
"""+s[b:]
a=s.index("  const naParede = (s: number) => {"); b=s.index("  const fm = linhaDeGiz(")
s=s[:a]+"""  // (a linha é giz NA pedra: cada ponto dela é achado na superfície, por cima dos blocos, das fendas e das costelas dos arcos)
  const pele = peleDoLeste(ab, C.risco);
  const naParede = (s: number, dh = 0) => {
    const o = noS(s);
    const y = parede.y + CAB_CORTA * GIZ + (o.p.y - noS(C.risco[0]).p.y) + dh;
    return { p: V(pele(y, o.p.z) - 0.02, y, o.p.z), lat: o.lat, giro: o.giro };
  };
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const F = 4; // (faixas de altura)
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= F; j++) {
      const { p } = naParede(C.risco[0] + ((C.risco[1] - C.risco[0]) * i) / N, (j / F - 0.5) * ALTO);
      pos.push(p.x, p.y, p.z);
      uv.push(i / N, 1 - j / F);
    }
    if (i < N)
      for (let j = 0; j < F; j++) {
        const q = i * (F + 1) + j;
        idx.push(q, q + F + 1, q + 1, q + 1, q + F + 1, q + F + 2);
      }
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  fg.setIndex(idx);
  fg.computeVertexNormals();
  fg.setDrawRange(0, 0);
"""+s[b:]
s=s.replace("Math.floor(ate * N) * 6)","Math.floor(ate * N) * 6 * F)")
s=s.replace("const GIZ = 1.5; // (a escala do Contador: maior que gente, porque se lê da boca do tobogã)","const GIZ = 1.32; // (a escala do Contador: maior que gente, porque se lê da boca do tobogã)\nconst PES = 0.42; // (os pés dele, no muro: na linha de chão da laje)\n// a superfície da parede do leste ao longo do risco: `x` da primeira pedra que se encontra saindo da calha para fora, naquela altura e naquele lugar\nfunction peleDoLeste(ab: Abismo, [s0, s1]: [number, number]) {\n  const g = ab.partes.rocha.geometry;\n  const p = g.attributes.position;\n  const I = g.index!;\n  const [za, zb] = [noS(s1).p.z - 0.6, noS(s0).p.z + 0.6];\n  const T: number[] = [];\n  for (let i = 0; i < I.count; i += 3) {\n    const v = [I.getX(i), I.getX(i + 1), I.getX(i + 2)];\n    if (v.every((k) => p.getX(k) < 11.4 || p.getY(k) < 9 || p.getY(k) > 15.5) || v.every((k) => p.getZ(k) < za) || v.every((k) => p.getZ(k) > zb)) continue;\n    T.push(...v);\n  }\n  return (y: number, z: number) => {\n    let x = MURO.x;\n    for (let i = 0; i < T.length; i += 3) {\n      const [a, b, c] = [T[i], T[i + 1], T[i + 2]];\n      const [ay, az, by, bz, cy, cz] = [p.getY(a), p.getZ(a), p.getY(b), p.getZ(b), p.getY(c), p.getZ(c)];\n      const D = (bz - cz) * (ay - cy) + (cy - by) * (az - cz);\n      if (Math.abs(D) < 1e-7) continue;\n      const u = ((bz - cz) * (y - cy) + (cy - by) * (z - cz)) / D;\n      const v = ((cz - az) * (y - cy) + (ay - cy) * (z - cz)) / D;\n      if (u < 0 || v < 0 || u + v > 1) continue;\n      const q = u * p.getX(a) + v * p.getX(b) + (1 - u - v) * p.getX(c);\n      if (q > 11.4 && (q < x || x === MURO.x)) x = q;\n    }\n    return x;\n  };\n}")
s=s.replace("import { AB, BOCAS, LINHA,","import { MURO, noMuro } from '../abismoMuro';\nimport { AB, BOCAS, LINHA,",1)
open(R+'rooms/c5abismoCena.ts','w').write(s)
