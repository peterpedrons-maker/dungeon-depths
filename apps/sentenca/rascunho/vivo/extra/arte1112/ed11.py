f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemla.ts'
s=open(f).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
t("import { alavanca, polidoDe } from './c5kit';","import { alavanca, polidoDe } from './c5kit';\nimport { segura } from './c5bemenceradoArte';\nimport { arteCasaCheia, biombo, chamasDosLugares, pedraDoLugar, pintaCasa } from './c5quemvemlaArte';")
t('"alavanca": [-0.95, -8.75]','"alavanca": [-1.7, -8.75]')
t('"pedra": [5.2, -13.2, 0, 1]','"pedra": [7.3, -13.7, -1, 0]')
# a gente sentada ao lado do lugar
t("export function buildC5QuemVemLa","""// onde fica, em casa, quem senta ou trabalha ao lado do lugar dele (m, a partir do ponto): o banco e a arca não podem estar no caminho de quem chega. Só o que se vê:
// ao sair, ele dá esse passo primeiro; os caminhos, os tempos e os lugares são os do bloco SALA
const EM_CASA: Record<string, [number, number]> = { a: [0.6, -0.12], b: [0, 0], c: [-0.03, -0.62], d: [0.02, 0.62], e: [0, -0.55] };

export function buildC5QuemVemLa""")
t("const ROCHA = rocha5(U, { brilho: 1.2 });","const ROCHA = segura(rocha5(U, { brilho: 1.2 }), 0.3);")
t("const LISA = rocha5(U, { claro: 1.45, brilho: 1.2, sulcos: 0 });","const LISA = segura(rocha5(U, { claro: 1.45, brilho: 1.2, sulcos: 0 }), 0.32);")
t("const PEDRA = rocha5(U, { claro: 0.7, brilho: 0.7, sulcos: 0 });","const PEDRA = segura(rocha5(U, { claro: 0.62, brilho: 0.3, sulcos: 0 }), 0.12); // (escura e chata: é ela que faz a palavra saltar)")
t("larg: SALA.larg, seed: 6101 })","larg: SALA.larg, seed: 6101, pinta: pintaCasa(SALA.caixa) })")
t("""  const CHAMA = new THREE.MeshBasicMaterial({ color: 0xffb45a });
  const chama: Record<string, THREE.Mesh> = {};
""","")
t("""    const [w, d] = nz ? [larg, 0.3] : [0.3, larg];
    B.stone(w, 1.5, d, PEDRA, x, 0.75, z);
""","""    const [w, d] = nz ? [larg, 0.3] : [0.3, larg];
    pedraDoLugar(B, PEDRA, x, z, nz, larg);
""")
t("    B.stone(nz ? 0.8 : 0.3, 0.8, nz ? 0.3 : 0.8, LISA, x, 1.93, z);\n","")
t("""    const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 7), CHAMA);
    c.position.set(x, 2.48, z);
    c.visible = false;
    c.userData.noCollide = c.userData.noPlan = true;
    kit.group.add(c);
    chama[l] = c;
  }
""","""  }
  const chamas = chamasDosLugares(kit, Object.fromEntries(IDS.map((l) => [l, [LUG[l].pedra[0], 2.36, LUG[l].pedra[1]] as const])));
""")
a=s.index("  // os bancos de quem está sentado"); b=s.index("  // a verga: o que a porta pede")
s=s[:a]+s[b:]
a=s.index("  const comp = BI.z1 - BI.z0;"); b=s.index("  const figuras = (")
s=s[:a]+"""  const CHAOS = [1.5, 0.35]; // (o chão de cada casa)
  const fundo = biombo(B, boxes, LISA, PEDRA, BI, CHAOS);
  rects.push([BI.x, BI.z0, BI.x + 0.4, BI.z1]);
"""+s[b:]
t("    const y = 1.5 - i * 1.15;\n","    const y = CHAOS[i];\n")
a=s.index("    B.stone(0.1, 0.09, comp - 0.16"); b=s.index("    kit.inscribe({ words: [w], x: BI.x - 0.008")
s=s[:a]+s[b:]
t("x: BI.x - 0.008, y: y + 0.52","x: fundo - 0.012, y: y + 0.52")
t("makeEco({ x: BI.x - 0.14, y: y + 0.05","makeEco({ x: BI.x + 0.1, y: y + 0.05")
t("""  // ══ A LUZ ══
  kit.torch(X0 + 0.06, 4.4, -6.4, 1, 0, 0.4, 0xff9a3c, 16);""","""  const casa = arteCasaCheia(kit, B, { caixa: SALA.caixa, H, bancos: Object.entries(SALA.gente).filter(([q]) => GESTOS[q].keys[0][1].sit).map(([q, l]) => [LUG[l].p[0] + EM_CASA[q][0], 0.43, LUG[l].p[1] + EM_CASA[q][1]] as const), biombo: BI, muro: D.muro, porta: SALA.mundo.saida.z }, { rocha: ROCHA, clara: LISA, escura: PEDRA }, boxes, rects);

  // ══ A LUZ ══ (a mais forte é a da mesa, em `casa`)
  kit.torch(X0 + 0.06, 3.3, -5.3, 1, 0, 0.4, 0xff9a3c, 16);""")
t("kit.torch(X1 - 0.06, 3.2, -10.4, -1, 0, 2.2, 0xff9a3c, 18);","kit.torch(X1 - 0.06, 3.3, -10.25, -1, 0, 2.2, 0xff9a3c, 18);\n  kit.torch(2.7, 3.2, Z0 + 0.06, 0, 1, 3.1, 0xff9a3c, 16);")
t("    chama[l].visible = true;\n","    chamas.poe(l, true);\n")
t("for (const l of IDS) chama[l].visible = false;","for (const l of IDS) chamas.poe(l, false);")
t("      for (const l of IDS) if (chama[l].visible) chama[l].scale.y = 1 + 0.18 * Math.sin(t * 9 + +l * 2.1);\n","      chamas.anda(dt, t);\n      casa.anda(t);\n")
t("      g.e.points.position.set(g.x, 0, g.z);","      const [ex, ez] = EM_CASA[g.q];\n      const em = (1 - g.pe) ** 2;\n      g.e.points.position.set(g.x + ex * em, 0, g.z + ez * em);")
# gestos
t("d: { period: 6.4, yaw: 2.4,","d: { period: 6.4, yaw: 0.72,")
t("e: { period: 8, yaw: -0.6,","e: { period: 8, yaw: Math.PI,")
open(f,'w').write(s)
