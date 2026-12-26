def ed(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
ed(B+'audioCap7.ts',[
# contador
("""    // O Contador: a mão de cinco riscos passa pela cabeça, e os pontos somem. Pano na pedra, e o giz que cai
    case 'c7apaga':
      passa(M, 1.15 * v, 0, p, 2600, 0.92);
      M.m('erase', 0.1 * v, 0.7, p, { delay: 0.05, off: 0.05, dur: 0.8, hp: 300, lp: 2400, sala: 0.3 });
      if (arg === '0') po(M, 0.8 * v, 0.35, 0.8, p, 5);
      return;
""","""    // O Contador risca-se na parede quando ele entra: um risco a cada 0,035 s (contador.ts, `risca`), o giz numa corrida só, e o ponto da cabeça
    case 'c7risca': {
      const d = Math.max(0.3, Math.min(1.2, +arg / 100));
      toque(M, 0.8 * v, 0, p, 1);
      M.t('pro_giz', 0.24 * v, 0.8, 0.02, 0.35, p, 2300, 0.8, d);
      toque(M, 1.1 * v, d + 0.02, p, 0, 0.35);
      return;
    }
    // e no fim a mão de cinco riscos passa pela cabeça, para lá e para cá, duas vezes; na segunda passada (0) os pontos somem; a última (1) leva o que ficou. Pano na pedra, e o giz que cai
    case 'c7apaga': {
      const fim = arg === '1';
      passa(M, (arg === '2' ? 0.85 : 1.15) * v, 0, p, 2600, arg === '2' ? 1.45 : fim ? 1 : 1.3);
      M.m('erase', (arg === '2' ? 0.07 : 0.1) * v, arg === '2' ? 0.76 : 0.7, p, { off: 0.05, dur: fim ? 0.8 : 0.42, hp: 300, lp: 2400, sala: 0.3 });
      if (arg === '0') po(M, 0.8 * v, 0.2, 0.9, p, 5);
      return;
    }
"""),
# blocos
("""    // A PEDRA SOLTA-SE: um bloco de cada vez. No começo da volta ainda é pedra que larga a parede; no fim já é só o símbolo que acende, um toque de giz. `arg` = 0 a 9, quanto já se desfez
    case 'c7bloco': {
      const u = +arg / 9;
      const k = blocos++ % 4;
      const pedra = 1 - u;
      if (pedra > 0.1) {
        M.s(k % 2 ? 'step_stair_r' : 'step_stair_l', 0.2 * pedra * v, [0.62, 0.7, 0.56, 0.66][k], 0, 0.35 + 0.2 * u, p, 900);
        M.s(k % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.09 * pedra * v, 1.2 + 0.9 * u, 0.07, 0.35, p, 2600);
      }
      toque(M, (0.25 + 0.95 * u) * v, 0.18, p, k, 0.2, 2300);
      return;
    }
""","""    // A PEDRA SOLTA-SE, um bloco atrás do outro, sem parar enquanto ele desce: a JUNTA acorda (o símbolo na face: um toque de giz), e meio segundo depois o bloco larga a parede, sem cair
    // (só o corpo de uma pedra grande que se mexe, e uns grãos). `arg` = 0 a 9, quão longe: a galeria começa a desfazer-se no fundo e vem ao encontro dele
    case 'c7bloco': {
      const longe = +arg / 9;
      const k = blocos++ % 4;
      const lp = 1 - 0.6 * longe;
      const f = v * (1 - 0.62 * longe) * [1, 0.62, 0.84, 0.55][k];
      toque(M, 0.55 * f, 0, p, k, 0.25 + 0.5 * longe, 2500 * lp);
      M.s(k % 2 ? 'step_stair_r' : 'step_stair_l', 0.27 * f, [0.62, 0.7, 0.56, 0.66][k], 0.5, 0.35 + 0.45 * longe, p, 1000 * lp);
      if (longe < 0.7) M.s(k % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.1 * f, [1.3, 1.6, 1.45, 1.75][k], 0.58, 0.35, p, 2600 * lp);
      return;
    }
"""),
("fica, em três toques de giz (1,5 s, com o desenho)","fica, em três toques de giz (1,2 s, com o desenho)"),
("""      po(M, 1.1 * v, 0.35, 0.95, p, 6);
      for (let i = 0; i < 3; i++) toque(M, 0.75 * v, 0.95 + 0.17 * i, p, i);
""","""      po(M, 1.1 * v, 0.15, 0.8, p, 6);
      for (let i = 0; i < 3; i++) toque(M, 0.75 * v, 0.62 + 0.2 * i, p, i);
"""),
# juiz
("""
    // ══ S3, «DE CARA PARA A PAREDE» ══""","""    case 'c7corta': // o branco apaga-se de repente: o ar do lugar também, em seco. Fica o que ele pisa
      M.corta(4);
      return;
    case 'c7cadeira': // e a cadeira vazia respira: o ar de uma sala enorme que sai devagar (a metade de baixo do sopro, 3,8 s), e o pó que sobe da beira. Não é gente
      M.s('gust', 0.12 * v, 0.46, 0, 0.9, p, 420, 0, 0, true);
      M.m('gust', 0.05 * v, 0.62, p, { delay: 0.25, off: 0, dur: 3.4, hp: 220, lp: 900, sala: 0.7 });
      po(M, 0.6 * v, 1.3, 2.2, p, 5);
      return;

    // ══ S3, «DE CARA PARA A PAREDE» ══"""),
# mao
("dedos abrem-se um a um; a mão sobe. (Os tempos são os da cena: rooms/paredeCena.ts, `maoProvisoria`)","dedos abrem-se um a um; a mão sobe. (Os tempos são os dela: rooms/maoDela.ts, `fecha`)"),
("""    case 'c7mao': {
      const [fecha, apaga, abre] = arg === '1' ? [1, 3.6, 5.05] : [0.3, 1.1, 2.4];
      M.abre(abre + 1);
      if (arg === '1') M.t('c4_pano', 0.34 * v, 1.25, 0.25, 0.25, p, 2800, C4_AT.tunica[0], 0.68);
""","""    case 'c7mangaVai': // (o ponto que faltava não veio: ela recolhe a mão)
      M.t('c4_pano', 0.12 * v, 0.95, 0, 0.3, p, 1800, C4_AT.tunica[0], 0.8);
      return;
    case 'c7corre': // e os pés dela na mureta, a correr para cima da casa: leves, sem salto, atrás da pedra. O esquerdo e o direito
      M.s(arg === 'r' ? 'step_stone_r' : 'step_stone_l', 0.17 * v, arg === 'r' ? 1.2 : 1.14, 0, 0.4, p, 1500);
      M.s('c5_gente', 0.1 * v, 1.05, 0.01, 0.3, p, 1300, arg === 'r' ? 0.22 : 0, 0.18);
      return;
    case 'c7mao': {
      const [fecha, apaga, abre, dedo, sobe] = arg === '1' ? [1, 3.6, 5.08, 0.13, 5.7] : [0.3, 1.1, 2.54, 0.065, 2.85];
      M.abre(sobe + 1);
      M.corta(apaga - fecha, fecha); // (a mão fechou-se: não se ouve mais nada, nem o fundo da Casa, até ela apagar)
      if (arg === '1') M.t('c4_pano', 0.34 * v, 1.25, 0.02, 0.25, p, 2800, C4_AT.tunica[0], 0.7);
"""),
("      passa(M, 0.9 * v, apaga + 0.66, p);","      passa(M, 0.9 * v, apaga + 0.63, p);"),
("""      for (let i = 0; i < 4; i++) M.s('catch', (0.07 - 0.01 * i) * v, 0.9 + 0.05 * i, abre + 0.13 * i, 0.12, p, 1500);
      M.t('c4_pano', 0.15 * v, 0.95, abre + 0.5, 0.3, p, 1900, C4_AT.tunica[0], 0.8);
""","""      for (let i = 0; i < 4; i++) M.s('catch', (0.07 - 0.01 * i) * v, 0.9 + 0.05 * i, abre + dedo * i, 0.12, p, 1500);
      M.s('catch', 0.05 * v, 0.8, abre + 3.6 * dedo, 0.12, p, 1300); // (o polegar)
      M.t('c4_pano', 0.15 * v, 0.95, sobe, 0.3, p, 1900, C4_AT.tunica[0], 0.8);
"""),
])
ed(B+'rooms/c7som.ts',[
("import { C7_LINHAS } from '../../story/c7textos';\n","import { C7_LINHAS } from '../../story/c7textos';\nimport { brancoEm } from './c7escrita';\nimport { exhaleAt } from './juiz';\n"),
("//    deixam de devolver o som, o passo passa de laje a giz, e o que cresce é o FUNDO DA CASA","//    deixam de devolver o som, o passo passa de laje a giz (quando o degrau debaixo dele já se desfez), e o que cresce, com o branco, é o FUNDO DA CASA"),
("  // a volta: sem paredes não há volta do som\n","  // a volta: sem paredes não há volta do som. As contas são as de c7descidaArte.ts (`inicio`): os degraus que ele pisa soltam-se entre os 12 e os 18 m; e, dos 37 aos 21 m da luz, o branco\n  const LZ = S.luz.p[1];\n"),
("return { windTone: lerp(0.25, 1.15, u), sizeK: lerp(0.8, 0.1, ss(u, 0.05, 0.85)), nearK: lerp(1, 0.12, ss(u, 0.05, 0.85)), verbLP: lerp(4200, 2200, u), caverna: 0, giz: ss(u, 0.08, 0.85) };",
 "const m = u * LW;\n    const some = ss(m, 1, 16);\n    return { windTone: fundoEm(LZ - (S.volta.z0 + m), lerp(0.25, 0.8, u)), sizeK: lerp(0.8, 0.1, some), nearK: lerp(1, 0.12, some), verbLP: lerp(4200, 2200, u), caverna: 0, giz: ss(m, 11, 19) };"),
("const TRECHOS = 6;\n","// o fundo da Casa, à distância `d` (m) da luz: `antes` = quanto havia, antes de tudo começar a ficar branco. A s1 e a s2 usam a mesma conta (a do véu, `brancoEm`)\nconst BRANCO_CHEIO = 2.2;\nconst fundoEm = (d: number, antes: number) => lerp(antes, BRANCO_CHEIO, brancoEm(d));\nconst TRECHOS = 6;\n"),
("  const LT = (S.ida.z0 - S.ida.z1) / TRECHOS;\n  const LW = S.volta.z1 - S.volta.z0;\n  const V","  const LT = (S.ida.z0 - S.ida.z1) / TRECHOS;\n  const V"),
("  let bloco = 0;\n","  let bloco = 0;\n  let sai = 1.6; // (a que `G` se solta o próximo)\n"),
("    for (const c of coisas) if (g0 < c.u - 3 && G >= c.u - 3)","    for (const c of coisas) if (g0 < c.u - 2.3 && G >= c.u - 2.3) // (a mesma distância do desenho: c7descidaArte.ts, `coisas`)\n     "),
("""    // um bloco a cada 1,3 m, à frente dele, de um lado e do outro
    while (bloco * 1.3 < G) {
      const z = S.volta.z0 + bloco * 1.3 + 2.5;
      ctx.sfx('lugar4', `c7bloco_${Math.round(9 * Math.min(1, (bloco * 1.3) / (0.9 * LW)))}`, V.set(cx + (bloco % 2 ? 2.2 : -2.2), piso(cx, z) + 1.4, z), 1);
      bloco++;
    }
""","""    // os blocos: a frente do que se solta está a 24 - G metros do começo (c7descidaArte.ts, `inicio`): começa 20 m à frente dele, cruza-o a meio e acaba atrás. Um a cada metro e pouco, nunca a
    // compasso, de um lado e do outro
    while (sai < G && sai < 27) {
      const u = Math.max(0.5, 24 - sai);
      const z = S.volta.z0 + u;
      ctx.sfx('lugar4', `c7bloco_${Math.round(9 * Math.min(1, Math.abs(z - p.z) / 20))}`, V.set(cx + (bloco % 2 ? 2.2 : -2.2), piso(cx, z) + 1.4, z), 1);
      sai += ESPACO[bloco++ % ESPACO.length];
    }
"""),
("  let trecho = 0;\n","  const ESPACO = [1.1, 1.5, 0.9, 1.7, 1.3, 1.0, 1.8];\n  let trecho = 0;\n"),
("  const BRANCO: Quarto = { ...NADA, windTone: 1.3, giz: 1 };\n","  // (na garganta: segue de onde a s1 vinha, dos 29 aos 21 m)\n  const BRANCO: Quarto[] = Array.from({ length: 9 }, (_, i) => ({ ...NADA, windTone: fundoEm(21 + i, 0.8), giz: 1 }));\n  const GARG: Quarto = { ...NADA, windTone: 0.85, giz: 1 };\n"),
("      if (f !== 'concha') return f === 'escuro' ? ESCURO : BRANCO;\n      return ctx.player.pos.z > 11 ? BRANCO : CONCHA;","      const z = ctx.player.pos.z;\n      if (f !== 'concha') return f === 'escuro' ? ESCURO : BRANCO[Math.max(0, Math.min(8, Math.round(z - 21)))];\n      return z > 11 ? GARG : CONCHA;"),
("  const BOCA = new THREE.Vector3(0, 3.2, 10);\n","  const BOCA = new THREE.Vector3(0, 3.2, 10);\n  const CADEIRA = new THREE.Vector3(0, 2, -9);\n  let sopros = 0;\n  let ex0 = 1;\n"),
("    luz: () => uma('luz', 'c7luz', FRENTE),\n","    luz: () => uma('luz', 'c7luz', FRENTE),\n    corta: () => uma('corta', 'c7corta', FRENTE),\n    // a cadeira, a cada quadro depois de tudo: ouve-se quando o pó dela começa a subir (juiz.ts, `exhaleAt`, a cada 9 s), três vezes, cada uma mais longe; depois só se vê\n    respira(t: number) {\n      const ex = exhaleAt(t);\n      if (ex > 0 && ex0 <= 0 && sopros < 3 && ctx.here()) ctx.sfx('lugar4', 'c7cadeira', CADEIRA, [1, 0.65, 0.4][sopros++]);\n      ex0 = ex;\n    },\n"),
])
ed(B+'rooms/c7juizArte.ts',[
("const muda = (f: Fase) => ((fase = f), (tf = 0));","const muda = (f: Fase) => ((fase = f), (tf = 0), f === 'escuro' && som.corta());"),
("      const resp = feito && calou > 3 ? undefined : 0;\n","      const resp = feito && calou > 3 ? undefined : 0;\n      if (resp === undefined && calou < 99) som.respira(t);\n"),
])
ed(B+'rooms/c7descidaCena.ts',[
("        livre = t + anda.risca(t) + 0.6;\n","        const d = anda.risca(t);\n        livre = t + d + 0.6;\n        conta7('lugar4', `c7risca_${Math.round(d * 100)}`);\n"),
("passa(0.7, () => conta.gesto('baixa', t));","passa(0.7, () => (conta.gesto('baixa', t), conta7('lugar4', 'c6baixa')));"),
("passa(2.0, () => conta.gesto('apaga0', t));","passa(2.0, () => (conta.gesto('apaga0', t), conta7('lugar4', 'c7apaga_2')));"),
("passa(2.95, () => conta.gesto('apaga0', t));","passa(2.95, () => (conta.gesto('apaga0', t), conta7('lugar4', 'c7apaga_2')));"),
("  let foi = ctx.flag('mureta7');\n","  let foi = ctx.flag('mureta7');\n  let tema = 0; // (s) o tema dela, ao longe, uma vez só: a pergunta inteira, e cala (musicEscrivao.ts)\n"),
("      dele.visible = cima && !ctx.flag('parede7');\n","      dele.visible = cima && !ctx.flag('parede7');\n      if (tema > 0 && dele.visible) {\n        if (!ctx.paused()) tema -= dt;\n        ctx.temaEscrivao?.('longe');\n      }\n"),
("            foi = true;\n            if (ctx.milestone('mureta7'))","            foi = true;\n            tema = 11;\n            if (ctx.milestone('mureta7'))"),
])
ed(B+'rooms/paredeCena.ts',[("(vindo = false), mao.volta?.();","(vindo = false), mao.volta?.(), som('c7mangaVai', casas[0].c, 1);")])
ed(B+'rooms/c7paredeArte.ts',[
("      if (chama !== null || !mao.visivel()) P.x += v * dt;\n","      if (chama !== null || !mao.visivel()) P.x += v * dt;\n      // (o som dos pés dela, só quando corre: um a cada 0,62 m, a começar no primeiro)\n      if (chama !== null && Math.abs(v) > 1.2) {\n        if ((pisa -= Math.abs(v) * dt) <= 0) (pisa = 0.62), ctx.sfx('lugar4', (pe = !pe) ? 'c7corre_l' : 'c7corre_r', P, 1);\n      } else pisa = 0;\n"),
("  let sombraT = 0;\n","  let sombraT = 0;\n  let pisa = 0;\n  let pe = false;\n"),
])
