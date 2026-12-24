exec(open('/tmp/claude-0/s/744101831698/scratchpad/som1112/t/ed1.py').read().split("ed('src/scene/audioCap4.ts'")[0])
ed('src/scene/kit.ts',[("  lit = 0; // (o motor escreve)","  ouve?: number; // (docs/cap5/som.md) quanto este fogo se OUVE de perto (1 = um braseiro). Sem isto, o motor decide pela cor: só o laranja crepita\n  lit = 0; // (o motor escreve)")])
ed('src/scene/rooms/c5encostaArte.ts',[("  luz.shadow = true;\n","  luz.shadow = true;\n  luz.ouve = 0.42; // (baixo e de perto: quem manda aqui é o silêncio; docs/cap5/som.md)\n")])
ed('src/scene/rooms/c5quemvemla.ts',[
("    soa('pino', V(LUG[l].pedra[0], 1.2, LUG[l].pedra[1]));","    soa('le11', V(LUG[l].pedra[0], 2.4, LUG[l].pedra[1]), 0.35 + 0.65 * perto(LUG[l].pedra[0], LUG[l].pedra[1]));"),
("  const pedras = () => Object.fromEntries(","  const perto = (x: number, z: number) => 1 / (1 + (Math.hypot(x - ctx.player.pos.x, z - ctx.player.pos.z) / 5.5) ** 1.5); // (o som de longe chega mais baixo)\n  const pedras = () => Object.fromEntries("),
("      g.anda.update(g.x, g.z, g.yaw, dt);\n      const base","      g.anda.update(g.x, g.z, g.yaw, dt);\n      const pe = Math.floor(g.anda.phase * 2); // (um pé tocou o chão)\n      if (v && dt > 0 && pe !== g.pisa) soa(`anda${gente.indexOf(g)}${pe}`, V(g.x, 0, g.z), perto(g.x, g.z));\n      g.pisa = pe;\n      const base"),
("x1: 0, z1: 0, vaga: 0, pe: 0 };","x1: 0, z1: 0, vaga: 0, pe: 0, pisa: 0 };"),
("            solved = true;\n            ctx.sfx('door');\n","            solved = true;\n            ctx.sfx('door');\n            soa('maos', V(X0, 1.3, SALA.mundo.saida.z)); // (quem abre é a gente)\n"),
("        sai += dt;\n        gente.forEach((g, i) =>","        const antes = sai;\n        sai += dt;\n        gente.forEach((g, i) => antes < 0.8 + i * 0.5 && sai >= 0.8 + i * 0.5 && soa('foi', V(g.x, 1, g.z), perto(g.x, g.z)));\n        gente.forEach((g, i) =>"),
("    eco: true,\n    entao: true,\n    troca: true,\n","""    // (docs/cap5/som.md) uma casa cheia: seca, usada, e cada um com a sua ocupação, baixinho, enquanto está no lugar dele. Com a alavanca embaixo, só se ouve quem anda
    ambience: {
      size: 0.78,
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.03, dripEvery: [9, 22], dripFar: 0.9, windTone: 0.5, verbLP: 5200, sizeK: 0.9, caverna: 0.03 },
      silencio: () => puxada && !solved,
      raros: ([['c5pagina', 'a', 11, 24], ['c5pano11', 'b', 9, 21], ['c5pedrinhas', 'c', 6, 14], ['c5tear', 'd', 5, 12], ['c5cuia', 'e', 10, 23]] as const).map(([som, q, a, b]) => {
        const [x, z] = LUG[(SALA.gente as Record<string, string>)[q]].p;
        return { som, cada: [a, b] as [number, number], x, y: 0.6, z, r: 17, v: 1.3, quando: () => !puxada && !solved };
      }),
    },
    eco: true,
    entao: true,
    troca: true,
"""),
])
ed('src/scene/rooms/c5parapeito.ts',[
("        ctx.sfx('cap5', 'pino', V(casas[i].x, o.y, zf));","        ctx.sfx('cap5', 'lousa', V(casas[i].x, o.y, zf));"),
("    let k = 0;\n    return {\n      anda(aberta: boolean, dt: number) {\n","    let k = 0;\n    let era: boolean | null = null;\n    return {\n      anda(aberta: boolean, dt: number) {\n        if (era !== null && era !== aberta && ctx.here() && ctx.dark() <= 0.02) ctx.sfx('cap5', aberta ? 'fresta' : 'frestaFecha', p, 0.3 + 0.7 * perto(p, 5));\n        era = aberta;\n"),
("  const parado = () => !desce &&","  const perto = (p: THREE.Vector3, m: number) => 1 / (1 + (Math.hypot(p.x - ctx.player.pos.x, p.y - ctx.feetY() - 1.6, p.z - ctx.player.pos.z) / m) ** 1.6); // (o som de longe chega mais baixo)\n  const parado = () => !desce &&"),
("        ctx.sfx('cap5', 'portinhola', naMao);","        ctx.sfx('cap5', peq ? 'largaP' : 'larga', naMao);"),
("      if (!solved) ctx.sfx('door');\n","      if (!solved) {\n        ctx.sfx('door');\n        ctx.sfx('cap5', 'boca', G(b13.c.x, CHAO + 1.5, GAL.z0));\n      }\n"),
("ctx.sfx('cap5', 'pedra', G(PUL.x1, VAO.y, VAO.z));","ctx.sfx('cap5', 'vaozinho', G(PUL.x1, VAO.y, VAO.z));"),
("  const fogosDeFora = () => {","""  // ══ O SOM DA DESCIDA ══ (docs/cap5/som.md) até a hora da ponta partida (T_PARTIDA) ele soa SEMPRE do mesmo lugar, venha por onde vier, sem nenhuma bifurcação: o ouvido não diz qual
  // palavra errou, nem quantas são de cá. Da parede que se vê em diante, soa de onde está
  const OUVE = pontos(false, trilha(ABISMO, SALA.resposta as Palavra[]));
  const CAIU = G(-9.6, -0.4, -1);
  const ouvido = V(0, 0, 0);
  const soaRolando = (d: Desce) => {
    if (!ctx.here()) return;
    if (d.peq) {
      if (d.t < d.pts[d.tr.via.length - 1][0]) ctx.sfx('cap5', 'calha', naMao, perto(naMao, 5));
      return;
    }
    if (d.t < (d.tr.partida ? T_PARTIDA : d.pts[d.pts.length - 1][0])) {
      const [x, y, z] = d.t < T_PARTIDA ? onde(OUVE, d.t) : naMao.toArray();
      ouvido.set(x, y, z);
      const atras = Math.max(0, 1 - d.t / 1.6); // (some pela fresta: dali em diante há rocha no meio)
      ctx.sfx('cap5', 'calha', ouvido, (0.22 + 0.78 * atras) * perto(ouvido, 3.5));
      ctx.sfx('cap5', 'calhaL', ouvido, (1 - atras) * (0.3 + 0.7 * perto(ouvido, 13)));
    }
    if (d.acesos) ctx.sfx('cap5', 'ressoa', undefined, 0.25 * Math.min(4, d.acesos));
  };
  const fogosDeFora = () => {"""),
("            if (id === 'agua') ctx.sfx('cap5', 'dadoAgua', naMao, 0.9);\n            else if (id === 'chao') ctx.sfx('cap5', 'dadoFundo', naMao, 0.8);\n","            if (id === 'agua') ctx.sfx('cap5', 'dadoAgua', CAIU, 0.9);\n            else if (id === 'chao') ctx.sfx('cap5', 'tomba', naMao, 0.8);\n            else if (id === 'FIM') ctx.sfx('cap5', 'paraL', naMao);\n            else if (d.peq && id === ENSAIO.braseiros[0]) ctx.sfx('cap5', 'paraP', naMao);\n            else if ((d.peq ? ENSAIO : ABISMO).calhas.filter((c) => c[0] === id).length > 1 && (d.peq || d.t > T_PARTIDA)) ctx.sfx('cap5', d.peq ? 'no' : 'noL', naMao);\n            if (id === 'agua' || id === 'chao') continue;\n"),
("            else if (d.fogo && d.peq && id === ENSAIO.braseiros[0]) {","            if (d.fogo && d.peq && id === ENSAIO.braseiros[0]) {"),
("              FOGOS_S12.quieto = false;\n","              ctx.sfx('cap5', `pega${Math.min(4, d.acesos)}`, naMao); // (longe: não é o fogo de um braseiro ao lado)\n"),
("          if (d.t >= d.fim) julga(d);","          soaRolando(d);\n          if (d.t >= d.fim) julga(d);"),
("    ambience: { size: 0.8, fontes: [{ som: 'queda', x: AX, y: AY, z: AZ - 21, r: 60, v: 0.4, lp: 900 }, { som: 'sopro', x: gx(jx0), y: 1.6, z: gz(0), ate: [gx(jx1), 1.6, gz(0)], r: 5.5, v: 0.7 }] },",
"""    // (docs/cap5/som.md) na sala, o abismo é só um grave atrás da pedra; na galeria ele se abre, e na janela o ar sobe. Enquanto o dado desce, nada solto soa
    ambience: {
      size: 0.8,
      wind: (_x, z) => (z < Z0 ? 0.04 + 0.2 * Math.max(0, 1 - (z - gz(0)) / 4) : 0.02),
      silencio: () => !!desce,
      fontes: [QUEDA, { som: 'sopro', x: gx(jx0), y: 1.6, z: gz(0), ate: [gx(jx1), 1.6, gz(0)], r: 5.5, v: 0.8 }],
    },"""),
("  const [jx0, jx1] = [BOCAS.s12","  const QUEDA = { som: 'queda' as const, x: AX, y: AY, z: AZ - 21, r: 60, v: 0.2, lp: 380 };\n  const [jx0, jx1] = [BOCAS.s12"),
("      bz.update(t);\n","      bz.update(t);\n      const naGal = ctx.player.pos.z < Z0;\n      [QUEDA.v, QUEDA.lp] = naGal ? [0.55, 1100] : [0.2, 380];\n"),
])
