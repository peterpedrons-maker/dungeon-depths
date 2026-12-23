def ed(f,subs):
    s=open(f).read()
    for a,b in subs: assert s.count(a)==1,(f,a[:80],s.count(a))
    for a,b in subs: s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/scene/rooms/c5bemencerado.ts',[
("soa(r.bate ? 'tranca' : 'dente', t.p, r.bate ? 1 : 0.7);","soa(`${r.bate ? 'cai' : 'dente'}${tambores.indexOf(t)}`, t.p); // (docs/cap5/som.md: o dente e a queda; nunca se o número está certo)"),
("soa('pedra', laje.position);","soa('lajeNicho', laje.position);"),
("soa('alavanca', V(","soa('alavancaRelogio', V("),
("if (volta >= 0 && Math.floor(q.ang) > de) soa('dente', q.p, 0.5);","if (volta >= 0 && Math.floor(q.ang) > de) soa(`${Math.floor(q.ang) % DENTES ? 'dente' : 'cai'}${tambores.indexOf(q)}`, q.p, 0.4);"),
("if (morta > 3) poeInicio(true);","if (morta > 3) {\n              soa('alavancaSobe', V(SALA.alavanca[0], 1, SALA.alavanca[1]));\n              poeInicio(true);\n            }"),
("""      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.02, dripEvery: [20, 40], dripFar: 0.9, windTone: 0.5, verbLP: 7000, nearK: 1 },
""","""      // (docs/cap5/som.md) seco e cuidado: nenhuma gota; a pedra encerada devolve claro e de perto
      quarto: { air: 0.01, trickle: 0, trickleNear: 0, dripBase: 0, windTone: 0.45, verbLP: 9000, nearK: 1.35, sizeK: 0.85, caverna: 0.03 },
      // (junto do nicho, nada solto soa: quem pega a folha não pode ouvir coisa nenhuma atrás de si)
      silencio: () => Math.hypot(ctx.player.pos.x - NI.x, ctx.player.pos.z - PAT.z1) < 4,
      raros: [
        { som: 'c5lustra', cada: [45, 100], x: X0 - 1, y: 0.5, z: Z1 + 1, r: 34, v: 1.3, quando: () => !puxada },
        { som: 'c5forte', cada: [30, 75], x: -7.1, y: 3, z: SALA.correntes[0].z, r: 13, v: 1.2, quando: () => !puxada },
        { som: 'c5fraco', cada: [26, 70], x: -6.4, y: 0.1, z: SALA.correntes[1].z, r: 11, v: 1.2, quando: () => !puxada },
      ],
"""),
])
ed('src/scene/rooms/c5encosta.ts',[
("ambience: { size: 0.5, quiet: true, quarto: { air: 0.006, trickle: 0, trickleNear: 0, dripBase: 0, windTone: 0.4, verbLP: 3200, caverna: 0.02 } },",
 "// (enquanto ele está ali, nada solto soa: nem a Casa respira)\n    ambience: { size: 0.34, quiet: true, quarto: { air: 0, trickle: 0, trickleNear: 0, dripBase: 0, windTone: 0.35, verbLP: 2400, sizeK: 0.5, nearK: 0.85, caverna: 0.01 }, silencio: () => cena.presente() },"),
])
ed('src/scene/rooms/sofaCena.ts',[
("        som('c5gizPonto', mao, 0.8);\n      }\n    });\n    risca = 0;\n  }","        som('c5gizPonto', mao, 0.8);\n        if (q % 3 === 0 && (ate - v) * n > 0.4) som('c5murmuraEscreve', cabeca(), 1); // (escrevendo, murmura junto do giz)\n      }\n    });\n    risca = 0;\n  }"),
("    toco.visible = false;\n    ajuda = faz === 'fica';","    if (toco.visible) som('c5gizPousa', toco.position, 0.5); // (pega o giz outra vez)\n    toco.visible = false;\n    ajuda = faz === 'fica';"),
("som('c5manga', naCasa(2), 1);","som('c5mangaLonga', naCasa(2), 1);"),
("    z += vz * passa;\n","    z += vz * passa;\n    if (passa > 0 && Math.abs(vz) > 0.1) som('c5assento', V(HX, C.assento.y, z), Math.abs(vz) / VEL); // (a túnica no banco, enquanto ele desliza)\n"),
("ctx.temaEscrivao?.(ocupado ? 'calado' : pronto || perto() < 4 ? 'perto' : 'sala'); // (cala quando ele lê; volta depois da resposta)","ctx.temaEscrivao?.(ocupado ? 'calado' : 'mudo'); // (baixo, como na s6; cala quando ele lê; volta depois da resposta)"),
])
