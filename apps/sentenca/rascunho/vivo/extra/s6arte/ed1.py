p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5aguaparada.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
r("import { ST } from '../arch';\n","import { ST } from '../arch';\nimport { arteAguaParada, POCA_DE_LUZ, rocha6, type Medidas6 } from './c5aguaparadaArte';\n")
r("import { AGUA5, andaLuz5, comeca5, curvas, luz5, rocha5, TEMA5 } from './c5arte';","import { AGUA5, andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';")
r("""  const ROCHA = rocha5(U, { brilho: 1.5, sulcos: 0.6 });
  const POLIDA = rocha5(U, { claro: 1.5, brilho: 2.2, sulcos: 0 });
""","""  // (a forma da rocha, a luz e os objetos: c5aguaparadaArte.ts. Aqui, o que se pisa, o que segura o jogador e o dado, e a água)
  const M: Medidas6 = { sala: [X0, X1, Z0, Z1, H], agua: AG, marg: MARG, sac: SAC, esc: ESC, laje: LAJE, lingua: LINGUA, para: PARA, porta: SAI };
  const ROCHA = rocha6(U, M, { brilho: 1.2, sulcos: 0.32 });
  const POLIDA = rocha6(U, M, { claro: 1.25, brilho: 1.8, sulcos: 0, lisa: true });
""")
r("""    if (colide) boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    return m;
  };
""","""    if (colide) boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    return m;
  };
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => void boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) }); // (só segura: quem se vê é a arte)
""")
r("  bloco(X0 - 0.6, -1, Z1, X1 + 0.6, H, Z1 + 0.6); // o norte","  caixa(X0 - 0.6, -1, Z1, X1 + 0.6, H, Z1 + 0.6); // o norte")
r("  bloco(X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.4, Z1 + 0.6); // o teto","  caixa(X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.4, Z1 + 0.6); // o teto")
r("""  bloco(X1, -1, Z0 - 0.6, X1 + 0.6, H, FENDA.z0);
  bloco(X1, -1, FENDA.z1, X1 + 0.6, H, Z1 + 0.6);
  bloco(X1, -1, FENDA.z0, X1 + 0.6, LAJE.y, FENDA.z1);
  bloco(X1, yf, FENDA.z0, X1 + 0.6, H, FENDA.z1);
""","""  caixa(X1, -1, Z0 - 0.6, X1 + 0.6, H, FENDA.z0);
  caixa(X1, -1, FENDA.z1, X1 + 0.6, H, Z1 + 0.6);
  caixa(X1, -1, FENDA.z0, X1 + 0.6, LAJE.y, FENDA.z1);
  caixa(X1, yf, FENDA.z0, X1 + 0.6, H, FENDA.z1);
  bloco(X1 - 0.3, LAJE.y - 0.3, FENDA.z0 - 0.35, X1 + 2.2, LAJE.y - 0.004, FENDA.z1 + 0.35, POLIDA, false).userData.noCollide = true; // (o chão da fenda)
""")
a=s.index("  {\n    const breu = new THREE.MeshBasicMaterial"); b=s.index("  kit.add(new THREE.Mesh(curvas(")
s=s[:a]+s[b:]
r("  kit.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 2.6 }), ROCHA));","  curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1 }).dispose(); // (os cantos que seguram)")
r("const mureta = (x0: number, y0: number, z0: number, x1: number, z1: number, alto = 0.62) => {\n    bloco(x0, y0, z0, x1, y0 + alto, z1);","const mureta = (x0: number, y0: number, z0: number, x1: number, z1: number, alto = 0.36) => {\n    caixa(x0, y0, z0, x1, y0 + alto, z1);")
r("  bloco(ESC.x1 - 0.1, -1.1, MARG.z1 - 0.1, X1, -0.9, Z1); // (o fundo)","  bloco(ESC.x1 - 0.1, -1.1, MARG.z1 - 0.1, X1 + 0.6, -0.9, Z1 + 0.6); // (o fundo)")
r("""  const geo = new THREE.PlaneGeometry(X1 - ESC.x1, Z1 - MARG.z1, 1, 1).rotateX(-Math.PI / 2).translate((X1 + ESC.x1) / 2, AG, (Z1 + MARG.z1) / 2);""","""  // (a lâmina passa um pouco das bordas: a rocha em volta é cavada)
  const [BX, BZ] = [X1 + 0.6 - (ESC.x1 - 0.1), Z1 + 0.6 - (MARG.z1 - 0.3)];
  const geo = new THREE.PlaneGeometry(BX, BZ, 1, 1).rotateX(-Math.PI / 2).translate(ESC.x1 - 0.1 + BX / 2, AG, MARG.z1 - 0.3 + BZ / 2);""")
r("""    ...AGUA5,
    mirror: new Espelho(V(1, AG, -6.5), 34),
    sonda: { at: V(1, AG + 1.4, -7), box: [X0, -1, Z0, X1, H, Z1], perto: 30 },
""","""    ...AGUA5,
    beam: { ...POCA_DE_LUZ, r: 3.4, k: 0.16, color: 0x9a94c0 }, // (onde a luz da racha cai)
    mirror: new Espelho(V(1, AG, -6.5), 34, true), // (no celular também: o reflexo é a sala)
    sonda: { at: V(1, AG + 1.4, -7), box: [X0, -1, Z0, X1, H, Z1], perto: 30, esconde: () => gente }, // (sem ele: a foto é uma só, e ele vai embora)
""")
a=s.index("  bloco(LAJE.x0, LAJE.y - 0.5"); b=s.index("    // (para o dado: degraus baixos no lugar da rampa")
s=s[:a]+"""  caixa(LAJE.x0, LAJE.y - 0.5, LAJE.z0, X1, LAJE.y, LAJE.z1);
  {
    const [a, b] = [V(LINGUA.a[0], LINGUA.a[1], LINGUA.a[2]), V(LINGUA.b[0], LINGUA.b[1], LINGUA.b[2])];
    const L = a.distanceTo(b);
"""+s[b:]
r("""  // (dois fogos só, longe da água: na sacada e em cima da porta. O oeste fica na luz fria)
  kit.torch(X0 + 0.06, SAC.y + 2.3, -1.2, 1, 0, 0.7, 0xff9a3c, 20);
  kit.torch(SAI - 2, MARG.y + 2.5, Z0 + 0.06, 0, 1, 0.7, 0xff9a3c, 20);

  const cena""","""  // (um fogo só, às costas de quem chega: o resto é da luz da racha)
  kit.torch(X0 + 0.06, SAC.y + 2.3, -1.2, 1, 0, 0.7, 0xff9a3c, 16);
  boxes.push(...arteAguaParada(kit, U, M, ROCHA, POLIDA).boxes);

  const antes = kit.group.children.length;
  const cena""")
r("    para: [1.4, MARG.y + 0.02, -15.6],","    para: PARA,")
r("""  kit.bake();

  const naAgua""","""  const gente = kit.group.children.slice(antes); // (ele, a folha e o pó)
  kit.bake();

  const naAgua""")
r("const ENT = -3;\n","const PARA: [number, number, number] = [1.4, MARG.y + 0.02, -15.6]; // onde a folha para\nconst ENT = -3;\n")
open(p,'w').write(s)
p='/home/user/dungeon-depths/apps/sentenca/src/scene/agua.ts'
s=open(p).read()
r("    private alcance: number, // (m) mais longe que isto, o reflexo falso basta\n","    private alcance: number, // (m) mais longe que isto, o reflexo falso basta\n    private celular = false, // (o reflexo é o assunto da sala: também no celular e na média, na sala leve que o pedir)\n")
r("    if (q !== 'alta' || coarse) return;","    if (this.celular ? q === 'baixa' : q !== 'alta' || coarse) return;")
open(p,'w').write(s)
