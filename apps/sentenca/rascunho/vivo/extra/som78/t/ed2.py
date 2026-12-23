import sys; sys.argv=['x']
def ed(f,rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/scene/audio.ts',[
("Sem chamada por 0,07 s, calam: a pedra bateu","Sem chamada por 0,15 s, calam;\n  // e na hora, se ela bateu ou chegou (`cap5`, PARA5)"),
("lp: lp * Math.max(0.3, Math.min(1, v)) });\n  }","lp: lp * Math.max(0.3, Math.min(1, v)) });\n    this.entaoTick(now);\n  }"),
("now - c.em < 0.07;","now - c.em < 0.15;"),
("        cap5(this.mesa(), key ?? '', v, pan);\n","        if (key && PARA5.test(key)) {\n          for (const c of Object.values(this.corridaV)) c.em = -9;\n          this.entaoTick(now);\n        }\n        cap5(this.mesa(), key ?? '', v, pan);\n"),
("cap5, CORRE5, deslizar, longe5, lugar5,","cap5, CORRE5, deslizar, longe5, lugar5, PARA5,"),
])
ed('src/scene/audioCap5.ts',[
("  polida2: ['polida', 0.6, 0.74, 1700], // a da porta\n};\n","  polida2: ['polida', 0.6, 0.74, 1700], // a da porta\n};\n// os sons que param os laços na hora: a que bateu tem de calar antes de a outra sair\nexport const PARA5 = /^(passa|para|chega|vao)/;\n"),
])
# as salas: só as linhas de som, relidas agora
ed('src/scene/rooms/c5bocaseca.ts',[
("    soa('dente', V(TR.x, TR.y, zL));","    soa('argola', V(X1, 1.3, zPorta));\n    soa('solta', V(TR.x, TR.y, zL));"),
("soa('emperra', V(TR.x, TR.lamparina, zL), 0.8)","soa('morre', V(TR.x, TR.lamparina, zL))"),
("            soa('palavra', V(LJ.face, 1.6, p.z), 0.6);","            soa(lidas % 3 === 1 ? 'letra0' : 'letra1', V(LJ.face, 1.6, p.z)); // (a primeira de cada linha, um pouco mais forte)"),
("soa('portinhola', V(X1, 3, q.z));","soa('laje', V(X1, 3, q.z));"),
("          if (Math.abs(d) > passo) zL += Math.sign(d) * passo;\n          else {\n            zL = alvo;","          if (Math.abs(d) > passo) {\n            zL += Math.sign(d) * passo;\n            soa('trilho', luzinha.g.position);\n          } else {\n            if (d) soa('chega', luzinha.g.position);\n            zL = alvo;"),
("        if (ir.alvo) soa('palavra', V(ex, ey, AC.face), 0.6);","        if (ir.alvo) soa('letra0', V(ex, ey, AC.face));"),
("        ir.t += dt;\n        if (ir.t > 0.7) ir.z = Math.min(ir.alvo.z - 0.25, ir.z + dt * 2.4);\n        if (ir.z >= ir.alvo.z - 0.26) {\n","        ir.t += dt;\n        const anda = ir.z < ir.alvo.z - 0.26;\n        if (ir.t > 0.7) ir.z = Math.min(ir.alvo.z - 0.25, ir.z + dt * 2.4);\n        if (ir.t > 0.7 && ir.t - dt <= 0.7) soa('solta', pequena.g.position, 0.6);\n        if (ir.t > 0.7 && anda) soa(ir.z < ir.alvo.z - 0.26 ? 'trilhoP' : 'chega', pequena.g.position, longe());\n        if (ir.z >= ir.alvo.z - 0.26) {\n          if (ir.k >= 1 && ir.t - Math.max(ir.usou, 0) > 2.6 && ir.usou) soa('pequena', pequena.g.position, longe());\n"),
("            ir.z = AC.z0;\n            ir.usou = 0;","            ir.z = AC.z0;\n            ir.usou = 0;\n            soa('pega', V(AC.x, yTrilho(AC.z0), AC.z0));"),
("  const le = () => {\n","  const longe = () => 1 / (1 + (Math.max(0, pequena.g.position.distanceTo(ctx.player.pos) - 1.5) / 4) ** 1.3); // (a lamparina do achado se afasta: some aos poucos)\n  const le = () => {\n"),
("    ambience: { size: 0.6, quarto: { trickle: 0, trickleNear: 0, dripBase: 0, dripEvery: [60, 120], dripFar: 1, windTone: 0.4, verbLP: 5200, nearK: 1 } }, // (seca: nenhuma gota)",
"""    // (seca, a única do capítulo: nenhuma gota, nenhum fio, quase nada do vazio; o pó come o claro do eco e a cauda é curta. De vez em quando ela cede: docs/cap5/som.md)
    ambience: {
      size: 0.48,
      quarto: { air: 0, trickle: 0, trickleNear: 0, dripBase: 0, dripEvery: [60, 120], dripFar: 1, windTone: 0.5, verbLP: 3000, sizeK: 0.7, nearK: 1.25, caverna: 0.02 },
      raros: [{ som: 'c5seco', cada: [35, 85], quando: () => !corrida && !ir.alvo }],
    },"""),
])
ed('src/scene/rooms/c5comlicenca.ts',[
("      soa(mov.length ? 'pedra' : 'emperra', pedras[k].pos, 0.6);\n    }\n    if (mov.length) soa('calhaAnda', pedras[mov[0].i].pos, 0.7);",
 "      soa(mov.length ? 'passa' + som(k) + som(mov[0].i) : 'treme' + som(k), pedras[k].pos);\n    } else soa('sai' + som(k), pedras[k].pos);"),
("  // com o vão aberto, ele é como um pilar","  const som = (k: number) => ['leve', 'grande', 'porta'].indexOf(pedras[k].tipo); // (o tamanho dela, para o som)\n  // com o vão aberto, ele é como um pilar"),
("            soa(p.tipo === 'leve' ? 'calhaAssenta' : 'pedra', p.pos);\n","            // (passou o baque a outra, ou parou de vez: dois sons. Quando é a porta que dá passagem, quem soa é o vão)\n            if (fila.length) soa('passa' + som(f.i) + som(fila[0].i), p.pos);\n            else if (solved || !abriu(TB, E)) soa('para' + som(f.i), p.pos);\n"),
("              ctx.sfx('door');","              ctx.sfx('cap5', 'vao', p.pos);"),
("          poe(f.i);\n          if (anda >= L) {","          poe(f.i);\n          if (anda < L) soa('polida' + som(f.i), p.pos);\n          else {"),
("          porta.tranco = 0.001;\n","          porta.tranco = 0.001;\n          soa('argola', porta.pos);\n          soa('treme2', porta.pos);\n"),
("dripFar: 0.9, windTone: 0.5, verbLP: 6800, nearK: 1 },\n      fontes: [{ som: 'queda', x: 0, y: 4, z: -16, r: 30, v: 0.2, lp: 360 }], // (o abismo, pela janela)",
 "dripFar: 0.9, windTone: 0.5, verbLP: 8200, nearK: 1.3 }, // (a mais polida: devolve claro e de perto)\n      // (o abismo, pela janela do norte: a queda, e perto dela o ar que sobe)\n      fontes: [{ som: 'queda', x: 0, y: 4, z: -16, r: 30, v: 0.22, lp: 420 }, { som: 'sopro', x: 0, y: 4.6, z: -14.5, r: 13, v: 0.5 }],"),
])
ed('src/scene/rooms/licencaCena.ts',[
("    if (f !== 'anda' && f !== 'fecha') ctx.temaEscrivao?.(dist < 4 ? 'perto' : 'sala');\n    else ctx.temaEscrivao?.('calado'); // (nenhuma música enquanto os passos contam)",
 "    if (f !== 'vira' && f !== 'anda' && f !== 'fecha') ctx.temaEscrivao?.(dist < 4 ? 'perto' : 'sala');\n    else ctx.temaEscrivao?.('calado'); // (nenhuma música enquanto os passos contam: ela se desfaz enquanto ele se vira, e no 1º passo já não há nada)"),
("ctx.sfx('lugar4', 'c5porta', V(L.x, C.y + 1, L.z), 0.6)","ctx.sfx('lugar4', 'c5lajeAbre', V(L.x, C.y + 1, L.z), 0.9)"),
("ctx.sfx('lugar4', 'c5porta', V(L.x, C.y + 1, L.z), 0.7)","ctx.sfx('lugar4', 'c5lajeFecha', V(L.x, C.y + 1, L.z), 0.9)"),
])
