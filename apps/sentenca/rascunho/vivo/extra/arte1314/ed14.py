p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5cinzafria.ts'
s=open(p).read()
def t(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80],s.count(a))
    if n==1: assert s.count(a)==1,(a[:80],s.count(a))
    s=s.replace(a,b)
t("import { stairs } from './shell';\n","")
t("import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';","import { andaLuz5, chao5, comeca5, luz5, pisoCom, TEMA5 } from './c5arte';")
t("import { segura } from './c5bemenceradoArte';\n","import { fogos } from './c5quasesemsomArte';\nimport { achasPretas, arteCinzaFria, cinzaInteira, coisas14, corda, corrente as correnteGeo, junta, lenhaCrua, pedra14, pedraPendurada, pinta, pinta14, viga as vigaGeo, type Medidas14 } from './c5cinzafriaArte';\n")
a=s.index("  const ROCHA = segura(rocha5(U, { brilho: 1.1 }), 0.3);"); b=s.index("  const M = c4Mats();")
s=s[:a]+"""  // A ARTE (c5cinzafriaArte.ts): a pedra seca, com os fogos que ela sente (as três tochas, o achado, a pira; os três últimos lugares são das fogueiras que ardem agora)
  // e a fuligem de quem já ardeu
  const ardeu = (n: string) => TEMPOS_ANTES[n] ?? 0;
  const TOCHAS = [[X0 + 0.02, 3.4, -4.2], [5.2, 3.4, Z1 - 0.02], [-4.6, 3.6, Z0 + 0.02]];
  const FOGOS = fogos([[X0 + 0.28, 3.75, -4.2, 4.0], [5.2, 3.75, Z1 - 0.28, 4.0], [-4.6, 3.95, Z0 + 0.28, 4.0], [SALA.achado.p[0], PAT.y + 1.75, SALA.achado.p[1], 3.4], [SALA.pira[0], 1.5, SALA.pira[1], 6.5], [0, 1.1, 0, 5.5], [0, 1.1, 0, 5.5], [0, 1.1, 0, 5.5]]);
  const SUJA = [...SALA.fogueiras.filter((f) => ardeu(f.nome)).map((f) => [f.p[0], f.p[1], 0.9 + 0.62 * ardeu(f.nome), 1]), ...TOCHAS.map(([x, , z]) => [x, z, 0.75, 0.9])];
  const ROCHA = pedra14(U, FOGOS, SUJA);
  const LISA = pedra14(U, FOGOS, SUJA, { tom: 1.9, liso: 0.4 });
  const PEDRAS = pedra14(U, FOGOS, SUJA, { geo: true });
  const COISA = coisas14(U);
  const CORRENTE = coisas14(U, VIGA - 0.18);
  const OCULTA = new THREE.MeshBasicMaterial(); // (o que só segura o dado e a mira: a pedra que se vê está em c5cinzafriaArte.ts)
"""+s[b:]
a=s.index("  const FERRO = new THREE.MeshLambertMaterial({ color: 0x57536a"); b=s.index("  const B = new Batch();")
s=s[:a]+s[b:]
t("  const B = new Batch();\n","  const B = new Batch();\n  const INV = new Batch();\n")
# chao
t("larg: SALA.larg, seed: 6401 })));","larg: SALA.larg, seed: 6401, pinta: pinta14(MED) })));")
a=s.index("  const ceu = new THREE.Mesh("); b=s.index("  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6")
s=s[:a]+s[b:]
t("  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte","  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte (a rocha lisa por trás das lajes)")
t("solido(B, MESA, boxes, [], v0, VAO.y, Z1 + 0.5","solido(B, LISA, boxes, [], v0, VAO.y, Z1 + 0.5")
# patamar
t("  solido(B, kit.slab, boxes, rects, PAT.x0,","  solido(INV, OCULTA, boxes, rects, PAT.x0,")
t("  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: ESC.n }));\n","")
t("    const top = ((k + 1) * PAT.y) / ESC.n;\n","    const top = ((k + 1) * PAT.y) / ESC.n;\n    solido(INV, OCULTA, boxes, [], ESC.x0, 0, zb - dp, ESC.x1, top, zb);\n    solido(INV, OCULTA, boxes, [], ESC.x0, top - 0.07, zb - dp, ESC.x1, top, zb + 0.05); // (e o focinho do piso)\n")
t("    B.stone(x1 - x0, 0.6, z1 - z0, LISA,","    INV.stone(x1 - x0, 0.6, z1 - z0, OCULTA,")
# fogueiras
t("    solido(B, MESA, boxes, rects, x - m, 0, z - m, x + m, ALTO, z + m);","    solido(INV, OCULTA, boxes, rects, x - m, 0, z - m, x + m, ALTO, z + m);")
t("quatro(f.nome, 0.42, m + 0.012)","quatro(f.nome, 0.42, m + 0.014)")
a=s.index("    const L = 2 * m * 0.86;"); b=s.index("    return { ...f, x, z, m, crua, meia, cinza,")
s=s[:a]+"""    const semente = 6470 + Number(f.nome[1]);
    const [crua, meia, cinza] = [lenhaCrua(m, f.achas, semente), achasPretas(m, f.achas, semente), cinzaInteira(m, semente)].map((g) => solto(kit.group, g, COISA, x, ALTO, z));
"""+s[b:]
a=s.index("    const dir = b.clone().sub(a);"); b=s.index("    return { de: f.nome, em: f.cai!, a, b, inteira,")
s=s[:a]+"""    ferros.push(...vigaGeo(a, b));
    const inteira = solto(kit.group, corda(ALTO, VIGA - 0.2), COISA, a.x, 0, a.z);
    const toco = solto(kit.group, corda(VIGA - 1.3, VIGA - 0.2, true), COISA, a.x, 0, a.z); // (com a ponta queimada)
    const pedra = solto(kit.group, pedraPendurada(PEDRA, 6480 + Number(f.nome[1])), PEDRAS, b.x, 0, b.z);
    pedra.rotation.y = n % 2 ? 0.12 : -0.2;
    solto(pedra, mergeGeometries(quatro(f.nome, 0.36, PEDRA / 2 + 0.01)), NUM); // (o nome de quem a segurava)
    const corrente = solto(kit.group, correnteGeo(VIGA), CORRENTE, b.x, 0, b.z);
"""+s[b:]
t("  const nDaPilha: Record<string, number> = {};\n","  const nDaPilha: Record<string, number> = {};\n  const ferros: THREE.BufferGeometry[] = [];\n")
t("""    const topo = VIGA - 0.2;
    p.corrente.scale.y = topo - p.y;
    p.corrente.position.y = (topo + p.y) / 2;
""","""    p.corrente.position.y = p.y + PEDRA * 0.43; // (o que passa da roldana não se desenha)
""")
t("  const NO_ALTO = 3.0;\n","  solto(kit.group, junta(ferros), COISA).userData.noShadow = true;\n  const NO_ALTO = 3.0;\n")
# tigela da frase, pira, achado
t("  solido(B, MESA, boxes, rects, tx - 0.2, 0, tz - 0.2, tx + 0.2, ty - 0.14, tz + 0.2);","  solido(B, LISA, boxes, rects, tx - 0.2, 0, tz - 0.2, tx + 0.2, ty - 0.14, tz + 0.2);")
t("  solido(B, MESA, boxes, rects, px - 0.35, 0, pz - 0.35, px + 0.35, 0.5, pz + 0.35);","  solido(B, LISA, boxes, rects, px - 0.35, 0, pz - 0.35, px + 0.35, 0.5, pz + 0.35);")
t("new THREE.CylinderGeometry(0.28, 0.16, 0.12, 10).translate(ax, PAT.y + 1.4, az), MESA)","new THREE.CylinderGeometry(0.28, 0.16, 0.12, 10).translate(ax, PAT.y + 1.4, az), LISA)")
# luz
t("  kit.light(0.6, 6.6, -12.4, 0xb8b4d0, 36);\n  kit.light(1.6, 6.6, -5.6, 0xb8b4d0, 32);\n  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.8, alto: 1.4, altoS: 0.8 }), ROCHA));\n  B.flush(kit);\n",
"""  kit.light(0.2, 5.2, -11.6, 0xb8b4d0, 30);
  kit.light(1.4, 5.0, -5.4, 0xb8b4d0, 24);
  arteCinzaFria(kit, PEDRAS, COISA, MED, boxes, rects);
  INV.flush(kit).forEach((m) => (m.visible = false));
  B.flush(kit);
""")
t("      for (const f of fog) f.fogo.poe(f.arde ? 1 : 0, dt, t);\n","""      for (const f of fog) f.fogo.poe(f.arde ? 1 : 0, dt, t);
      // (a pedra sente quem arde agora: no máximo três de uma vez; a pira e o achado, sempre no lugar deles)
      const ardem = fog.filter((f) => f.fogo.k > 0.02);
      for (let i = 0; i < 3; i++) {
        const f = ardem[i];
        FOGOS.uFk.value[5 + i] = f ? f.fogo.k * (1 + 0.05 * Math.sin(t * 11 + f.x)) : 0;
        if (f) FOGOS.uFg.value[5 + i].set(f.x, 1.3, f.z, f.achas === 3 ? 6 : 5);
      }
      FOGOS.uFk.value[3] = fogoAchado.k;
      FOGOS.uFk.value[4] = fogoPira.k;
""")
t("    isSolved: () => solved,\n    dispose() {},","    isSolved: () => solved,\n    vistaSeguinte: () => doorK > 0, // (com a porta fechada, a s15 não se desenha atrás dela, nem esta sala vista de lá)\n    dispose() {},")
# medidas
t("export function buildC5CinzaFria(ctx: Ctx): Room {\n","""// quantos tempos cada fogueira ardeu no fogo que passou (a fuligem e a cinza do chão contam o mesmo que as marcas; DOIS, nenhum)
const TEMPOS_ANTES: Record<string, number> = (() => {
  const R = corre(SALA, SALA.antes);
  return Object.fromEntries(SALA.fogueiras.map((f) => {
    const e = R.marcas.find((m) => m.nome === f.nome)!.est;
    return [f.nome, e === CRUA ? 0 : e === MEIA ? 1 : f.achas];
  }));
})();
const MED: Medidas14 = {
  caixa: SALA.caixa, pat: PAT, esc: ESC, entrada: SALA.mundo.entrada.z, porta: SALA.mundo.saida.z, verga: { y: 3.6, meia: 1.45 },
  frase: { x0: -1.6, x1: 4.2, y0: 0.7, y1: 2.6 }, vao: { x0: VAO.x - VAO.w / 2, x1: VAO.x + VAO.w / 2, y0: VAO.y, y1: VAO.y + VAO.h }, alto: ALTO,
  fogueiras: SALA.fogueiras.map((f) => ({ nome: f.nome, achas: f.achas, x: f.p[0], z: f.p[1], m: lado(f.achas), ardeu: TEMPOS_ANTES[f.nome] })),
  caminhos: [[[-6.6, -5.4], [-5.2, -4.2], [-1.1, -3.4], [-1.1, -1.2], [4.4, -1.4]], [[-1.1, -3.4], [-1.1, -10.6], [1.1, -10.6]], [[-1.1, -9.6], [-4.9, -11.2], [-4.9, -16.2], [-0.8, -16.6]], [[1.0, -10.6], [3.0, -13.9], [7.6, -14]], [[3.0, -8.6], [6.9, -9.6], [6.9, -4.6], [3.2, -3.6]]],
  pegadas: [[[-6.6, -5.3], [-5.4, -4.4], [-4.8, -8.6], [-4.7, -12.8]], [[-6.9, -3.4], [-3.0, -4.3], [0.4, -3.6]], [[-4.0, -12.0], [-1.2, -12.2], [3.4, -13.6], [7.2, -14.0]]],
};

export function buildC5CinzaFria(ctx: Ctx): Room {
""")
open(p,'w').write(s)
