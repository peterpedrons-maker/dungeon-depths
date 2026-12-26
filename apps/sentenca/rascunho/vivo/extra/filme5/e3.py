from ed import ed
ed('tamanho.ts',[
("  antes: 0.3,\n","  antes: 1 / 96,\n"),
("const corpo4 = (t: number): Corpo => { const q = quem4(t); return pedacos(q.x, GY4, H4, q.p, q.r); };","const corpo4 = (t: number): Corpo => {\n  const q = quem4(t);\n  const u = de(t, 4.4, T4.agarra);\n  if (u <= 0) return pedacos(q.x, GY4, H4, q.p, q.r);\n  // (primeiro o braço que escreve; depois a outra mão vai ter ao pulso dele, onde quer que esteja)\n  const [, a, b] = pedacos(q.x, GY4, H4, q.p, q.r).bD;\n  const e = q.r.pegaE!;\n  return pedacos(q.x, GY4, H4, q.p, { ...q.r, pegaE: [mix(e[0], mix(b[0], a[0], 0.14) - 0.2, u), mix(e[1], mix(b[1], a[1], 0.14) + 0.5, u), -1] });\n};"),
("  mE = vai(mE, [mD[0] - 3.4 - 0.4 * safa, mD[1] + 2.5], de(t, 4.42, T4.agarra), 2);\n",""),
("const em = <T,>","export const em = <T,>"),
])
