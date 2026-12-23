p='src/scene/rooms/c5encosta.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70])
    s=s.replace(a,b)
r("import { andaLuz5, comeca5, curvas, luz5, rocha5, TEMA5 } from './c5arte';","import { andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';\nimport { arteEncosta, rocha10 } from './c5encostaArte';")
r("// Nada aponta a fila","// O que se vê: c5encostaArte.ts. Nada aponta a fila")
r("rocha5(U, { claro: 0.95 })","rocha10(U)")
r("rocha5(U, { claro: 1.4, sulcos: 0 })","rocha10(U, { claro: 1.3, sulcos: 0 })")
r("  bloco(X0 - 0.6, -0.5, Z0 - 0.6, X1 + 0.6, 0, Z1 + 0.6, LISA); // o chão\n","  boxes.push({ min: V(X0 - 0.6, -0.5, Z0 - 0.6), max: V(X1 + 0.6, 0, Z1 + 0.6) }); // o chão (o desenho: a arte)\n")
r("curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1 }).dispose();","kit.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 3.3 }), ROCHA));")
a=s.index("  bloco(SOFA.x0, 0, SOFA.z0, X1, SOFA.y, SOFA.z1, LISA);"); b=s.index("  rects.push([SOFA.x0 - 0.04, SOFA.z0 - 0.28")
s=s[:a]+"""  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  caixa(SOFA.x0, 0, SOFA.z0, X1, SOFA.y, SOFA.z1);
  caixa(X1 - 0.12, SOFA.y, SOFA.z0, X1, SOFA.encosto, SOFA.z1);
  for (const z of [SOFA.z0 - 0.28, SOFA.z1]) caixa(SOFA.x0 - 0.04, 0, z, X1, SOFA.y + 0.24, z + 0.28);
"""+s[b:]
a=s.index("  // ══ A PAREDE DELE ══"); b=s.index("  kit.torch(X0 + 0.06")
s=s[:a]+"  // ══ A PAREDE DELE ══ uma laje lisa e escura. Não é superfície: o giz do jogador não pega nela. E o resto do que se vê\n  const arte = arteEncosta(kit, U, { caixa: { X0, X1, Z0, Z1 }, sofa: SOFA, dele: DELE }, boxes, rects);\n\n"+s[b:]
r("  kit.torch(X1 - 0.06, 2.7, -3.9, -1, 0, 0.8, 0xff9a3c, 20);\n","")
r("      cena.update(dt, t);\n","      arte.anda(t);\n      cena.update(dt, t);\n")
open(p,'w').write(s)
