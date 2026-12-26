from ed import ed
ed('manto.ts',[
("a boca, a pele, o escuro","a boca, a mão com o antebraço, o escuro"),
("export const manga = (cam: P2[], L: number, r: number, pele: Parte[], o: { peso?: number; bal?: number; r0?: number; longe?: boolean } = {})","export const manga = (cam: P2[], L: number, r: number, mao: Parte[], o: { peso?: number; bal?: number; r0?: number; longe?: boolean; pulso?: number } = {})"),
("  if (!pele.length) return [pano, boca];\n","""  if (!mao.length) return [pano, boca];
  // (o antebraço, de dentro da boca ao pulso, na mesma massa da mão)
  const F = ac[ac.length - 1];
  const rp = o.pulso ?? r * 0.38;
  const ante = tubo([0, 0.35, 0.7, 1].map((g) => [...em(mix(S * 0.98, F, g)), rp * mix(1.5, 1, g)]));
  const pele = [{ ...mao[0], fs: [ante, ...mao[0].fs] }, ...mao.slice(1)];
"""),
("  fs.push(tubo([[mix(cot[0], pulso[0], 0.1), mix(cot[1], pulso[1], 0.1), 0.0235 * h], [mix(cot[0], pulso[0], 0.45), mix(cot[1], pulso[1], 0.45), 0.0225 * h], [...pulso, 0.0165 * h]]));\n",""),
("h: number, cot: P2, aperta = 1)","h: number, aperta = 1)"),
("export const bracoDe = (c: Corpo,","// só a mão, sem o braço (o braço, quem o faz é a manga)\nexport const maoDe = (c: Corpo, la: number): Parte[] => c.ps.filter((q) => q.la === la).slice(0, 1).map((q) => ({ ...q, fs: q.fs.slice(1), k: 0.86 }));\nexport const bracoDe = (c: Corpo,"),
("return [mix(a / n, l[0], 0.3), mix(b / n, l[1], 0.3)]; };","return [Math.min(a / n, l[0]), Math.max(b / n, l[1])]; };"),
("* 0.045 * c.h); a +=","* 0.06 * c.h); a +="),
])
ed('tamanho.ts',[
("r, D, { peso: 0.04 * H4, bal }","r, maoDe(c, -1), { peso: 0.04 * H4, bal, pulso: 0.0155 * H4 }"),
("  let pE = E;","  let pE = maoDe(c, 1);"),
("agarra(p, u, H4, a).pulso","agarra(p, u, H4).pulso"),
("agarra(q0, u, H4, k, mix","agarra(q0, u, H4, mix"),
("r, pE, { peso: 0.04 * H4, bal: -bal }","r, pE, { peso: 0.04 * H4, bal: -bal, pulso: 0.016 * H4 }"),
("guarda, pedacos,","guarda, maoDe, pedacos,"),
("[x + 3.6, Sy + 13.5], solta);","[x + 3.6 + 4.5 * ag, mix(Sy + 13.5, GY4 - 9.4, ag)], solta);"),
])
