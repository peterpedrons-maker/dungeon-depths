from ed import ed
ed('manto.ts',[
("  z.forEach((q, i) => { const f = (q[0] - g.x) / w;","  void z;\n  gola({ ...g, inc: 0, solto: 0 }).p.forEach((q, i) => { const f = (q[0] - g.x) / w;"),
("at(-1.04 * w, 1.1 * R), at(0, 1.5 * R), at(1.04 * w, 1.1 * R)","at(-1.04 * w, 1.1 * R), at(0, mix(0.35, 1.5, Math.abs(Math.sin(Y))) * R), at(1.04 * w, 1.1 * R)"),
])
s=open('manto.ts',encoding='utf8').read()
s=s.replace("export const porFora = (g: Gola, z: P2[], c: Corpo)","export const porFora = (g: Gola, c: Corpo)").replace("  void z;\n","")
open('manto.ts','w',encoding='utf8').write(s)
ed('tamanho.ts',[
("return porFora(g, gola(g).p, c);","return porFora(g, c);"),
("{ x: number; p: Pose; r: Roupa } =>","{ x: number; p: Pose; r: Roupa; m: [number, number, number] } =>"),
("  return { x, p, r: { ...ROUPA4","  return { x, p, m: [hx, hy, lg], r: { ...ROUPA4"),
("  const pg = [q.r.pegaE!, q.r.pegaD!];\n",""),
("larg: Math.abs(pg[1][0] - pg[0][0]) / 2, sx: (pg[0][0] + pg[1][0]) / 2, sy: (pg[0][1] + pg[1][1]) / 2,","larg: q.m[2], sx: q.m[0], sy: q.m[1],"),
("* 0.35 * pux;","* 0.35 * pux - 5 * de(t, 6.0, 6.3);"),
("...baixo, ...ab.frente, cd, ...tronco.slice(0, 1),","...baixo, ...tronco, ...ab.frente, cd, ...tronco.slice(0, 1),"),
])
