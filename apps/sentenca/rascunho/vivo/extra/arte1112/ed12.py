f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5parapeitoArte.ts'
s=open(f).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
t("pos.push(p.x + cu * m - cy * h * -1 * 0, p.y + cy * m + h + w - cai * (0.35 + i / n), z0 + d);","pos.push(p.x + cu * m + cy * (h + w), p.y + cy * m - cu * (h + w) - cai * (0.35 + i / n), z0 + d); // (o corte, de través no caminho)")
open(f,'w').write(s)
f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5parapeito.ts'
s=open(f).read()
t("import { andaLuz5, chao5, comeca5, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';","import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';\nimport { segura } from './c5bemenceradoArte';\nimport { arteParapeito, chaoDaGaleria, escadaDaGaleria, gotasDaJanela, pedraDaGaleria, pulpitoDaGaleria, rastroDeBrasa, tampaDaBoca } from './c5parapeitoArte';")
t("folhaGeo, fundoY, juntaPedras, pedraDoAbismo, type Boca","folhaGeo, fundoY, juntaPedras, type Boca")
t("const ROCHA = rocha5(U, { brilho: 1.2 });","const ROCHA = segura(rocha5(U, { brilho: 1.2 }), 0.3);")
t("const LISA = rocha5(U, { claro: 1.45, brilho: 1.2, sulcos: 0 });","const LISA = segura(rocha5(U, { claro: 1.4, brilho: 1.0, sulcos: 0 }), 0.3);")
t("const PEDRA = rocha5(U, { claro: 0.7, brilho: 0.7, sulcos: 0 });","const PEDRA = segura(rocha5(U, { claro: 0.66, brilho: 0.4, sulcos: 0 }), 0.12);")
t("const ABIS = pedraDoAbismo();","const ABIS = pedraDaGaleria();")
t("    bloco(GAL.x0 - 0.3, GAL.x1 + 0.3, CHAO - 0.4, CHAO, -0.35, GAL.z1 + 0.45, 0.95, 0.9),","    chaoDaGaleria(GAL.x0 - 0.3, GAL.x1 + 0.3, CHAO - 0.4, CHAO, -0.35, GAL.z1 + 0.45, 5.4, arco.c.x, ESC.xBaixo),")
t("cell: 0.35, amp: 0, furos, k: 0.8 })","cell: 0.35, amp: 0, furos, k: 0.5 })")
t("cell: 0.35, amp: 0, furos: [arco], k: 0.8 })","cell: 0.35, amp: 0, furos: [arco], k: 0.72 })")
a=s.index("    ...Array.from({ length: ESC.n - 1 }, (_, i) => i + 1).flatMap((k) => {"); b=s.index("    caixaG(GAL.x0, ESC.xAlto, CHAO, PUL.y, ESC.z0, GAL.z1, 1.15),")
s=s[:a]+"""    // (as caixas são degrau por degrau, com 40 cm de corrimão: o desenho é o de `escadaDaGaleria`)
    ...escadaDaGaleria({ xBaixo: ESC.xBaixo, xAlto: ESC.xAlto, n: ESC.n, z0: ESC.z0, z1: GAL.z1, chao: CHAO, alto }),
"""+s[b:]
a=s.index("    // a bacia do púlpito, no pé da fresta"); b=s.index("  ]);\n  kit.add(gal);")
s=s[:a]+"    ...pulpitoDaGaleria({ x0: GAL.x0, x1: PUL.x1, xAlto: ESC.xAlto, y: PUL.y, z0: GAL.z0, z1: ESC.z0, fresta: [PUL.fresta[0], PUL.fresta[1]] }),\n"+s[b:]
t("  kit.add(gal);\n","""  kit.add(gal);
  for (let k = 1; k < ESC.n; k++) {
    const y = CHAO + (alto * k) / ESC.n;
    boxes.push({ min: G(degG(k), CHAO, ESC.z0), max: G(degG(k - 1), y, GAL.z1) }, { min: G(degG(k), y, ESC.z0 - 0.04), max: G(degG(k - 1), y + 0.5, ESC.z0 + 0.14) });
  }
  boxes.push({ min: G(PUL.fresta[0] - 0.4, PUL.y, GAL.z0), max: G(PUL.fresta[0] + 0.4, PUL.fresta[1] - 0.1, GAL.z0 + 0.46) });
""")
t("naGaleria([bloco(b13.c.x - 1.4, b13.c.x + 1.4, CHAO, CHAO + 3.25, 0.12, 0.46, 1.2)])","naGaleria(tampaDaBoca(b13.c.x, CHAO))")
# barras
t("  kit.group.add(barras);\n","""  for (const y of [0.5, 1.75]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ARCO.w, 0.07, 0.035), FERRO);
    m.position.set(ARCO.x, y, Z0 - 0.2);
    m.userData.noCollide = true;
    barras.add(m);
  }
  kit.group.add(barras);
""")
# calha pequena: tira as malhas, fica com as caixas
a=s.index("    const L = p.distanceTo(q) + 0.12;\n"); b=s.index("    for (let k = 0; k < 6; k++) {\n      const [c, d] = [p.clone()")
s=s[:a]+s[b:]
t("    if (ENSAIO.partidas.includes(b)) q.lerp(p, 0.1);\n","    // (o desenho é o de `calhaPequena`, em c5parapeitoArte.ts)\n")
# lousas
t("B.stone(w, 0.86, 0.12, LISA, o.x, o.y, z + nz * 0.06);","B.stone(w, 0.86, 0.12, PEDRA, o.x, o.y, z + nz * 0.06);")
# luz
a=s.index("  kit.torch(X0 + 0.06, 3.3, -3.4"); b=s.index("  B.flush(kit);\n  kit.bake();")
s=s[:a]+"""  kit.torch(ARCO.x, 2.75, Z1 - 0.06, 0, -1, 0.4, 0xff9a3c, 17); // (longe da galeria: a luz não faz sombra, e passaria pela parede)
  kit.torch(3.5, 2.75, Z1 - 0.06, 0, -1, 2.1, 0xff9a3c, 17);
  kit.torch(X1 - 0.06, 3.6, -5.2, -1, 0, 1.3, 0xff9a3c, 18);
  // (o claro que entra pela janela: cai na parede de dentro, no chão e no pé da escada; a parede da janela, essa, fica em silhueta)
  kit.light(gx(3.7), 13.7 + AY, gz(0.95), 0xaeb4dc, 9).range = 7;
  arteParapeito(kit, U, B, {
    caixa: SALA.caixa, H, arco: ARCO,
    lousas: [{ ...SALA.lousa, w: SALA.lousa.n * SALA.lousa.passo + 0.24, z: Z1, nz: -1 }, { ...SALA.lousinha, w: SALA.lousinha.n * SALA.lousinha.passo + 0.24, z: Z0, nz: 1 }],
    calha: { x0: -0.62, x1: 6.05, y0: 0.2, y1: 2.72 },
    G,
    janela: { x0: BOCAS.s12.c.x - BOCAS.s12.w / 2, x1: BOCAS.s12.c.x + BOCAS.s12.w / 2, y: BOCAS.s12.c.y, z: GAL.z0 },
  }, { rocha: ROCHA, clara: LISA, escura: PEDRA }, boxes, rects);
  const brasas = rastroDeBrasa(kit);
  const gotas = gotasDaJanela(kit, [[2.3, 1], [4.1, 0], [5.35, 0.6]].map(([x, q]) => { const g = G(x, 15.72 + 0.1 * q, -0.24 - 0.06 * q); return { x: g.x, y: g.y, z: g.z, ate: AY }; }));
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.8, alto: 2.1 }), ROCHA));
"""+s[b:]
t("      if (ensaiou && arcoK < 1) arcoK","""      // (a luz e as brasas dele só na parede do oeste, a que daqui se vê: do sul, nada chega à janela)
      brasas.anda(brilho.visible && naMao.z < gz(-3.4) ? naMao : null, dt);
      gotas(dt, ctx.player.pos.z < Z0 + 0.4);
      if (ensaiou && arcoK < 1) arcoK""")
t("fog: { color: '#0a0814', near: 27, far: 39.2 }","fog: { color: '#0a0814', near: 21, far: 39.2 }")
open(f,'w').write(s)
