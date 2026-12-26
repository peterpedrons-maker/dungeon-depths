R='/home/user/dungeon-depths/apps/sentenca/'
def ed(p,prs):
    s=open(R+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('src/scene/scribe.ts',[("  direto?: boolean; // o pulso vai a `holdAt` sem atraso (quem chama já o leva macio)\n","  direto?: boolean; // o pulso, a dobra e o passo vão ao que se pede sem atraso (quem chama já os leva macios)\n  cotovelo?: [number, number, number]; // com `hold`: para que lado o cotovelo dobra (um ponto, local)\n")])
ed('src/scene/scribeRig.ts',[
("    const lean = vai(M.lean, Math.min(1, pose.lean ?? 0), 3.2);","    if (pose.direto) M.lean.poe(Math.min(1, pose.lean ?? 0));\n    const lean = vai(M.lean, Math.min(1, pose.lean ?? 0), 3.2);"),
("        noMundo(_v4);\n        const w2","        if (pose.cotovelo) _v4.fromArray(pose.cotovelo);\n        noMundo(_v4);\n        const w2"),
("    const [pL, pR] = passos.pes;","    if (pose.direto) M.wW.poe(THREE.MathUtils.clamp(anda0 / 0.45, 0, 1));\n    const [pL, pR] = passos.pes;"),
("    const wW = M.wW.passo(","    let wW = M.wW.passo("),
])
ed('src/scene/scribeRig.ts',[("    if (pose.direto) M.wW.poe(THREE.MathUtils.clamp(anda0 / 0.45, 0, 1));\n","    if (pose.direto) M.wW.poe((wW = THREE.MathUtils.clamp(anda0 / 0.45, 0, 1)));\n")])
ed('src/scene/rooms/c7parede.ts',[('"mureta": {"y": 3.1,','"mureta": {"y": 2.1,'),
("import { arteParede7, BEIRAL, pedraParede7 }","import { arteParede7, BEIRAL, GROSSO, pedraParede7 }"),
("SALA.mureta.y - 0.3, Z0)","SALA.mureta.y - GROSSO, Z0)")])
s=open(R+'src/scene/rooms/c7paredeArte.ts').read()
a=s.index("  // ══ ELA ══ o corpo de sempre, com a chave"); b=s.index("  let t = 0;\n  let sombraT",a)
s=s[:a]+"""  // ══ ELA ══ o corpo de sempre, com a chave: o que ela faz na mureta está em maoDela.ts
  let pe = false;
  const ela = elaNaMureta(kit.group, { z: z0 + 0.02, topo: Y, x: 0.15, x0, x1, pisa: (p) => ctx.sfx('lugar4', (pe = !pe) ? 'c7corre_l' : 'c7corre_r', p, 1) });
  void ela.rig.ready.then((ok) => ok && adoptLayers(kit.group, ela.rig.group));
  const olho = V();

"""+s[b:]
a=s.index("  let pisa = 0;\n"); b=s.index("  const andou",a)
s=s[:a]+"  let passo = 0;\n"+s[b:]
a=s.index("  if (import.meta.env.DEV) (window"); b=s.index("// ══ A CASA VAZIA ══")
s=s[:a]+"""  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__arte7 = { ela, luz, estado: () => ({ t, mao: ela.estado() }) };
  return {
    luz,
    mao: ela.cena,
    gizComEla: () => ela.temGiz(),
    ela: ela.rig,
    update(dt: number) {
      const aqui = ctx.here();
      ela.mostra(true);
      if (!aqui && t > 0) return;
      t += dt;
      // (a luz fica longe da parede: a sala é que avisa quando a sombra dele, ou a dela, se mexeu)
      sombraT -= dt;
      if (sombraT <= 0 && (ela.mexe() || andou.distanceToSquared(ctx.player.pos) > 1e-4 || (passo = (passo + 1) % 10) === 0)) {
        andou.copy(ctx.player.pos);
        luz.mexe = true;
      }
      if (sombraT <= 0) sombraT = 0.1;
      const p = ctx.player.pos;
      ela.move(Math.max(1e-4, dt), t + 40, olho.set(p.x, p.y + 1.5, p.z));
    },
  };
}

"""+s[b:]
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("const PASSO = { corre: 3.4, anda: 0.7 }; // (m/s) ela, ao longo da mureta\n","")
r("export const BEIRAL = 0.15; // (m) o que a mureta sai da parede\n","export { BEIRAL };\nexport const GROSSO = 0.1; // (m) o beiral, do alto à parte de baixo: fino, para não tocar a moldura da casa\n")
r("import { makeScribeRig } from '../scribeRig';\nimport { fazGiz } from '../finais/base';\n","")
r("import { maoDela } from './maoDela';","import { BEIRAL, CINTURA, elaNaMureta } from './maoDela';")
r("""  cx([x0, Y - 0.12, z0 - 0.47], [x1, Y, z0 + BEIRAL]);
  cx([x0, Y - 0.2, z0 - 0.1], [x1, Y - 0.12, z0 + BEIRAL * 0.62]);
  cx([x0, Y - 0.27, z0 - 0.1], [x1, Y - 0.2, z0 + BEIRAL * 0.3]);
""","""  cx([x0, Y - 0.06, z0 - MURO - 0.02], [x1, Y, z0 + BEIRAL]);
  cx([x0, Y - GROSSO, z0 - 0.1], [x1, Y - 0.06, z0 + BEIRAL * 0.5]);
""")
r("em três degraus","em dois degraus")
r("Y - 0.27 - 0.3, z0 + 0.0215","Y - GROSSO - 0.3, z0 + 0.0215")
r("const PISO = Y - 0.8;","const PISO = Y - CINTURA;")
r("cx([x0, 0, z0 - 0.43], [x1, Y - 0.12, z0], L.M);","cx([x0, 0, z0 - MURO], [x1, Y - 0.06, z0], L.M);")
r("[x1, PISO, z0 - 0.43], M2)","[x1, PISO, z0 - MURO], M2)")
r("export interface LugarParede7","const MURO = 0.17; // (m) a espessura da mureta: ela chega-se à frente até à pedra\n\nexport interface LugarParede7")
r("que acaba à altura de 3,1 m numa mureta","que acaba à altura de 2,1 m numa mureta, ao alcance do braço dela")
open(R+'src/scene/rooms/c7paredeArte.ts','w').write(s)
