exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
ed(R+'kit.ts',[
("  connected?: boolean; // true: o corredor desemboca na próxima sala (sem parede nem luz no fim)\n","  connected?: boolean; // true: o corredor desemboca na próxima sala (sem parede nem luz no fim)\n  curto?: number; // o corredor da porta acaba antes (m): dali em diante o caminho é outra coisa (a varanda 5→6 do cap. 5)\n"),
("  const CL = CORRIDOR - t0;\n","  const CORR = o.curto ?? CORRIDOR;\n  const CL = CORR - t0;\n"),
("floorTexture([(2 * DW) / T, CORRIDOR / T], theme)","floorTexture([(2 * DW) / T, CORR / T], theme)"),
("  mk(2 * DW, CORRIDOR, floorM, 0, 0.003, o.z0 - CORRIDOR / 2, -Math.PI / 2, 0);","  mk(2 * DW, CORR, floorM, 0, 0.003, o.z0 - CORR / 2, -Math.PI / 2, 0);"),
("    exitGlow.position.set(0, ARCH_TOP / 2, o.z0 - CORRIDOR);","    exitGlow.position.set(0, ARCH_TOP / 2, o.z0 - CORR);"),
("  const zEnd = o.z0 - CORRIDOR;","  const zEnd = o.z0 - CORR;"),
])
ed(R+'connector.ts',[
("  bare?: boolean;\n  build(","  bare?: boolean;\n  pts?: XZ[]; // (cap. 5, a varanda) o caminho é o da sala, e não o que o motor traçou: os pontos, no mundo\n  build("),
("  const kit = new Kit(theme);\n  const w = 2 * DW;","  if (o.dress?.pts) pts = o.dress.pts;\n  const kit = new Kit(theme);\n  const w = 2 * DW;"),
])
ed(R+'types.ts',[
("  // desenha a outra sala só quando essa caixa está à vista, como as vizinhas\n  views?: { room: string; box: [number, number, number, number, number, number] }[];","  // desenha a outra sala só quando essa caixa está à vista, como as vizinhas (e `quando` diz que sim: a porta aberta, o jogador na varanda)\n  views?: { room: string; box: [number, number, number, number, number, number]; quando?: () => boolean }[];"),
])
ed(R+'engine/world.ts',[
("  const portals: { a: number; b: number; box: THREE.Box3 }[] = [];","  const portals: { a: number; b: number; box: THREE.Box3; quando?: () => boolean }[] = [];"),
("          box.expandByPoint(new THREE.Vector3(wx, cx.places[i].pos.y + y0, wz)).expandByPoint(new THREE.Vector3(wx, cx.places[i].pos.y + y1, wz));\n        }\n        portals.push({ a: i, b: j, box });","          box.expandByPoint(new THREE.Vector3(wx, cx.places[i].pos.y + y0, wz)).expandByPoint(new THREE.Vector3(wx, cx.places[i].pos.y + y1, wz));\n        }\n        portals.push({ a: i, b: j, box, quando: v.quando });"),
])
ed(R+'engine/frame.ts',[
("        linked = true;\n        if (pt.box","        linked = true;\n        if (pt.quando && !pt.quando()) continue;\n        if (pt.box"),
])
ed(R+'abismo.ts',[
("  s6: { c: V(-15.04, 22, -5), n: [1, 0], w: 1.9, h: 2.3, prof: 1.2, aro: 0.28 },","  s6: { c: V(-15.04, 22, -5), n: [1, 0], w: 1.9, h: 2.3, prof: 0.8, aro: 0.28 },"),
("    bloco(x0 - 0.5, x0, V0, T1, z0 - 0.4, z1 + 0.4, 0.62, 1),\n","    // (a parede do fundo, com os vãos das duas portas)\n    ...[[z0 - 0.4, -17], [-15, -6], [-4, z1 + 0.4]].map(([a, b]) => bloco(x0 - 0.5, x0, V0, V0 + 2.44, a, b, 0.62, 1)),\n    bloco(x0 - 0.5, x0, V0 + 2.44, T1, z0 - 0.4, z1 + 0.4, 0.62, 1),\n"),
("  gs.push(bocaGeo({ ...BOCAS.s6, c: V(x0 + 0.01, V0, -16) }));","  gs.push(bocaGeo({ ...BOCAS.s6, c: V(x0 + 0.01, V0, -16) }, true));"),
])
ed(R+'rooms/c5abismo.ts',[("  const ab = makeAbismo(kit, ctx, {});","  const ab = makeAbismo(kit, ctx, { abertas: ['s6'] }); // (a porta no fim da varanda dá mesmo na s6)")])
F=R+'rooms/c5ferrovelho.ts'
ed(F,[
("lamps: 1, connected: comS6,","lamps: 1, connected: comS6, curto: VARANDA.curto,"),
("    fog: { color: '#0a0812', near: 18, far: 42 },","    fog: nevoa,"),
("    boxes: [...boxes, ...kit.boxes],\n    ambience: {","    boxes: [...boxes, ...kit.boxes, ...VARANDA.boxes()],\n    // A VARANDA até a s6 (c5varanda.ts): o abismo só se desenha com a porta aberta à vista, ou de dentro dela\n    dressCorridor: VARANDA.veste,\n    views: [vistaDoAbismo(VARANDA.porta, () => doorK > 0), vistaDoAbismo(VARANDA.tudo, naVaranda)],\n    ambience: {"),
("    clampDie(p, vel, e, R) {\n","    clampDie(p, vel, e, R) {\n      if (p.x > X1 + 0.6) return VARANDA.clampDie(p, vel, e, R);\n"),
("    dieFloor: (x, z) => groundY(x, z),","    dieFloor: (x, z) => (x > X1 + 0.6 ? VARANDA.dieFloor(x, z) : groundY(x, z)),"),
])
s=open(F).read()
i=s.index("import { ARCH_TOP"); s=s[:i]+s[i:].replace("import { ARCH_TOP","import { VARANDA, vistaDoAbismo } from './c5varanda';\nimport { ARCH_TOP",1)
open(F,'w').write(s)
ed(A,[
("V(8.3","V(8.3") if False else ("new THREE.Color(0xd2d0de)]","new THREE.Color(0xaca8c4)]"),
("[3.8, -6.5, 0.95], [5.2, -6.5, 1.0], [6.1, -6.55, 0.78], [6.9, -6.75, 0.42]","[3.8, -6.65, 1.2], [5.2, -6.65, 1.22], [6.1, -6.65, 0.98], [6.9, -6.8, 0.5]"),
("outgoingLight *= 1.0 - smoothstep(10.1, 10.75, vP5.x) * smoothstep(8.7, 7.0, vP5.y) * step(3.4, vP5.y) * step(abs(vP5.z + 6.5), 1.7);\n        outgoingLight *= vec3(0.93, 0.97, 1.05);","outgoingLight *= 1.0 - smoothstep(9.95, 10.45, vP5.x) * smoothstep(8.7, 7.0, vP5.y) * step(3.4, vP5.y) * step(abs(vP5.z + 6.65), 1.5);\n        outgoingLight *= vec3(0.93, 0.97, 1.05 + 0.25 * smoothstep(0.3, 0.06, dot(outgoingLight, vec3(0.3, 0.55, 0.15))));"),
("float c = ${o.lisa ? '0.17'","float c = ${o.lisa ? '0.27'"),
("[[0.75, 0.004], [0.3, 0.0]","[[1.1, -0.03], [0.85, 0.003], [0.3, 0.0]"),
("(j > 4 ? w * 0.12 : 0), M.marg.z1 - d + (j > 1 ? (w + 0.25) * ss(j, 1, 5) * 0.7 : 0)","(j > 5 ? w * 0.12 : 0), M.marg.z1 - d + (j > 2 ? (w + 0.25) * ss(j, 2, 6) * 0.7 : 0)"),
("function lajeGeo(M: Medidas6) {","function lajeGeo(M: Medidas6, de: number, ate: number) {"),
("  return folha(16, pf.length - 1, (i, j) => {\n    const a = (i / 16) * Math.PI;","  return folha(16, ate - de, (i, k) => {\n    const j = k + de;\n    const a = (i / 16) * Math.PI;"),
("    lajeGeo(M),\n","    lajeGeo(M, 0, 5),\n"),
("  const brutas = [rocha, lg.bruto];","  const brutas = [rocha, lg.bruto, lajeGeo(M, 5, 12)];"),
])
s=open(A).read()
a=s.index("  // os dois joelhos na beira"); b=s.index("    const cuia =")
s=s[:a]+"""  // o côncavo na beira, onde muita gente se ajoelhou (é cor: a quina de baixo clara, o fundo escuro), e a cuia emborcada ao lado
  {
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 32;
    const g = c.getContext('2d')!;
    const oval = (cor: string, dy: number, k: number) => {
      g.fillStyle = cor;
      g.beginPath();
      g.ellipse(24, 16 + dy, 21 * k, 13 * k, 0, 0, 7);
      g.fill();
    };
    for (const [cor, dy, k] of [['rgba(150,140,186,0.35)', 1.4, 1], ['rgba(36,31,54,0.5)', -0.5, 0.95], ['rgba(36,31,54,0.35)', -1, 0.8], ['rgba(110,101,140,0.45)', 2, 0.6]] as const) oval(cor, dy, k);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    poe(new THREE.PlaneGeometry(1.15, 0.74).rotateX(-Math.PI / 2).rotateY(0.06).translate(-3.3, M.marg.y + 0.022, M.marg.z1 - 0.62), mat).userData.noPlan = true;
"""+s[b:]
s=s.replace("e, na\n//    beira","e, na\n//    beira").replace("//  · QUEM PASSOU: a argola e, na beira, os dois côncavos de quem se ajoelhou para beber, com uma cuia. Mais nada.","//  · QUEM PASSOU: a argola e, na beira, o côncavo de quem se ajoelhou para beber, com uma cuia. Mais nada.")
open(A,'w').write(s)
ed(B,[
("    fog: { color: '#0a0814', near: 18, far: 40 },","    views: [vistaDoAbismo([X0 - 2.2, SAC.y, ENT - 1, X0, SAC.y + 2.7, ENT + 1])], // (a entrada dá na varanda aberta: c5varanda.ts)\n    fog: { color: '#0a0814', near: 18, far: 40 },"),
("import { cenaNota } from './notaCena';\n","import { vistaDoAbismo } from './c5varanda';\nimport { cenaNota } from './notaCena';\n"),
])
