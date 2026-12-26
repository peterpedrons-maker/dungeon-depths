from ed import ed
ed('manto.ts',[("// só a pele do braço (sem a manga","// (o mesmo corpo é pedido várias vezes no mesmo instante: a gola, o que o pano não atravessa, o desenho)\nexport const guarda = (f: (t: number) => Corpo): ((t: number) => Corpo) => {\n  let a = NaN;\n  let b = NaN;\n  let c: Corpo | null = null;\n  return (t) => { if (!c || t !== a || HORA.t !== b) { a = t; b = HORA.t; c = f(t); } return c; };\n};\n// só a pele do braço (sem a manga"),
("import { cl, mix, suave, type P2","import { cl, HORA, mix, suave, type P2")])
ed('tamanho.ts',[("const corpo4 = (t: number): Corpo => {","const corpo4 = guarda((t: number): Corpo => {"),("-1] });\n};\n","-1] });\n});\n"),("giz, gola,","giz, gola, guarda,")])
ed('tamanho2.ts',[("const corpoA = (t: number): Corpo => { const q = quemA(t); return pedacos(q.x, GY, HA, q.p, q.r); };","const corpoA = guarda((t) => { const q = quemA(t); return pedacos(q.x, GY, HA, q.p, q.r); });"),
("const corpoB = (t: number): Corpo => {","const corpoB = guarda((t) => {"),("q.r.pegaE![2]] }), q.x, FINO); };","q.r.pegaE![2]] }), q.x, FINO); });"),("giz, gola,","giz, gola, guarda,")])
ed('tamanho3.ts',[("[[1.3, 0.28], [0.55, 0.45], [0, 0.92]]","[[1.5, 0.16], [1.15, 0.2], [0.8, 0.24], [0.45, 0.32], [0, 0.92]]"),("[[1.6, 0.3], [0.2, 0.42]]","[[1.7, 0.18], [1, 0.22], [0.2, 0.36]]")])
