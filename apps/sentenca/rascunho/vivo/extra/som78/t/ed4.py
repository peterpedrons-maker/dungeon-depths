def ed(f,rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/scene/types.ts',[("  quarto?: Partial<import('./ambience').ChapterRoom>;\n","  quarto?: Partial<import('./ambience').ChapterRoom>;\n  // (docs/cap5/som.md) uma cena que se acompanha de ouvido: enquanto for verdade, nada solto soa (a Casa não respira, nenhum `raros`)\n  silencio?(): boolean;\n")])
ed('src/scene/engine/ambience.ts',[("cx.darkK === 0 && !dialogueStore.get() && !chatterStore.get();\n    // (docs/cap4","cx.darkK === 0 && !dialogueStore.get() && !chatterStore.get() && !a?.silencio?.();\n    // (docs/cap4")])
ed('src/scene/rooms/licencaCena.ts',[("    presente: () => f !== 'fim',\n","    presente: () => f !== 'fim',\n    conta: () => f === 'vira' || f === 'anda' || f === 'fecha', // (os passos contam: o lugar cala, docs/cap5/som.md)\n")])
ed('src/scene/rooms/c5comlicenca.ts',[
("      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.04, dripEvery: [14, 30], dripFar: 0.9, windTone: 0.5, verbLP: 8200, nearK: 1.3 }, // (a mais polida: devolve claro e de perto)\n",
"      get quarto() {\n        return cena.conta() ? QUARTO_CONTA : QUARTO8;\n      },\n      silencio: () => cena.conta(), // (enquanto os passos contam, nenhuma gota nem respiro da Casa entra no meio da conta)\n"),
("export function buildC5ComLicenca(","// o quarto da sala: a mais polida do capítulo, devolve claro e de perto; gota rara e longe (docs/cap5/som.md)\nconst QUARTO8 = { trickle: 0, trickleNear: 0, dripBase: 0.04, dripEvery: [14, 30] as [number, number], dripFar: 0.9, windTone: 0.5, verbLP: 8200, nearK: 1.3 };\nconst QUARTO_CONTA = { ...QUARTO8, dripBase: 0 };\n\nexport function buildC5ComLicenca("),
])
