from ed import ed
ed('manto.ts',[
("tubo([[mix(o[0], c[0], 0.6), mix(o[1], c[1], 0.6), r * 0.98], [...c, r * 1.02], [mix(c[0], f[0], 0.8), mix(c[1], f[1], 0.8), r * 0.95]])]","tubo([[mix(o[0], c[0], 0.6), mix(o[1], c[1], 0.6), r * 0.98], [...c, r * 1.02]]), tubo([[...c, r * 1.02], [mix(c[0], f[0], 0.8), mix(c[1], f[1], 0.8), r * 0.95]])]"),
])
ed('tamanho2.ts',[
("pegaD: [...mD, lado ? -1 : 1]","pegaD: [...mD, lado > 0 ? -1 : 1]"),
("[x - 5.4, sy + 3.6], frio","[x - 3.6, sy + 7.4], frio"),
("[x - 2, sy + 6.4], frio","[x - 2.6, sy + 10], frio"),
])
ed('tamanho3.ts',[
("[[mix(oE[0], cE[0], 0.75), mix(oE[1], cE[1], 0.75), 3.6], [...cE, 4],","[[mix(cE[0], wE[0], 0.12), mix(cE[1], wE[1], 0.12), 3.7],"),
])
