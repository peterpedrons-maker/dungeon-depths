P='/tmp/claude-0/s/744101831698/scratchpad/pad/'
def ed(f,l):
    s=open(P+f).read()
    for a,b in l:
        assert a in s,(f,a[:90]); s=s.replace(a,b)
    open(P+f,'w').write(s)
ed('novo_dado.js',[
("for (const [i, j] of [[x - d + 1, y - d + 1], [x + M - d - 1, y - d + 1], [x - d + 1, y + M - d - 1], [x + 1, y + M - 1], [x + M - 1, y + M - 1], [x + M - 1, y], [x, y]]) cravo(a, i, j);",
 "// (rentes às quinas: o vértice fica redondo)\n  for (const [i, j] of [[x - d + 2, y - d + 2], [x + M - d - 2, y - d + 2], [x - d + 2, y + M - d - 2], [x + 2, y + M - 2], [x + M - 2, y + M - 2], [x + M - 2, y + 1], [x + 1, y + 1]]) cravo(a, i, j);"),
("(a.px(x + k, y, LACA.quina), a.px(x, y + k, LACA.quinaF), a.px(x + k - d, y - d, LACA.fundo), a.px(x - d, y + k - d, LACA.quinaF));","(a.px(x + k, y, LACA.quina), a.px(x, y + k, LACA.quinaF));"),
("  for (let k = 1; k <= d; k++) (a.px(x - k, y - k, LACA.quina), a.px(x + M - k, y - k, LACA.fundo));\n","  for (let k = 1; k <= d; k++) a.px(x - k, y - k, LACA.quinaF);\n"),
(", quina: '#5d5674', quinaF: '#3c374e', fundo: '#46405a' }",", quina: '#565070', quinaF: '#3a354c' }"),
("['..lllll..', '.lhhlllm.', 'lhhlllmmm', 'lhlllmmmm', 'llllmmmmd', 'lllmmmmdd', 'lmmmmmddd', '.mmmmddd.', '..mdddd..']","['..lll..', '.lhhlm.', 'lhhlmmm', 'lhlmmmd', 'llmmmdd', '.mmmdd.', '..mdd..']"),
("(a, x, y, g = 0) => { const c = CRAVO[g]; const r = (c.length - 1) / 2; a.disco(x, y, r + 0.6, LATAO.k);","(a, x, y, g = 0) => { const c = CRAVO[g]; const r = (c.length - 1) / 2; a.disco(x, y, r + 0.7, LATAO.k);"),
("raio 4, na face","raio 3, na face"),
("[M / 2 + u * N * 0.25, M / 2 + v * N * 0.25]","[M / 2 + u * N * (f === 'frente' ? 0.25 : 0.2), M / 2 + v * N * 0.25]"),
("m: '#cc8640', d: '#86501f'","m: '#c47c38', d: '#7c481c'"),
])
ed('novo_face.js',[("[IN0 + 5, IN1 - 5]","[IN0 + 4, IN1 - 4]"),("[IN0 + 3, IN1 - 3]) for (const y of [IN0 + 3, IN1 - 3])","[IN0 + 3, IN1 - 3]) for (const y of [IN0 + 3, IN1 - 3])")])
ed('novo_resto.js',[
("[0.16, 0.38, 0.62, 0.84]","[0.2, 0.5, 0.8]"),
("else if ((k === -2 || k === 3) && (u + v) % 2) return R.ouro[3];",""),
("return Math.abs(r - 8.6) < 0.5 ? O : r > 9.6 && r < 11.7 && Math.abs(an - Math.round(an)) * r * 0.39 < 0.42 && Math.abs(p) < 10.4 ? o : null; });","return Math.abs(r - 9.4) < 0.5 ? O : null; });"),
(" const an = Math.atan2(q, p) / (Math.PI / 8);",""),
("o DADO de cinco pontos no sol","o DADO de cinco pontos no aro"),("// o sol e o DADO","// o aro e o DADO"),
])
s=open(P+'patch.py').read()
def e(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b)
e("caderno(a, 20, 18, 30, 35, 11);","caderno(a, 20, 19, 30, 34, 11);")
e("racha([[8, 24], [11, 28], [10, 32], [13, 36]]);\n    ","")
e("const racha = (l) => (a.tracos(l.map(([x, y]) => [x + 1, y + 1]), LACA.quina), a.tracos(l, K));\n    racha([[20, 41], [23, 43], [22, 46], [25, 49], [24, 52]]);\n    racha([[23, 43], [27, 42]]);","for (const l of [[[20, 40], [23, 43], [22, 45], [25, 48], [25, 52]], [[23, 43], [27, 42]]]) (a.tracos(l.map(([x, y]) => [x + 1, y]), '#4a4560'), a.tracos(l, K));")
e("5.6 - ((x + y) % 5 === 0 ? 1.6 : 0) + (ruido(x / 2, y / 2) - 0.5) * 1.4","5.2 + (ruido(x / 3, y / 3) - 0.5) * 1.2")
e("const b = braseiro(bx, 34, 5.6);","const b = braseiro(bx, 34, 6.6);")
e("a.tracos(CHAMA.slice(1, -1).map(([u, v]) => [bx + u * 7.6, 33 - v * 7]), VERMELHO);","a.tracos([[bx - 3, 32], [bx - 4, 30], [bx - 1, 26], [bx + 1, 29], [bx + 3, 28], [bx + 3, 32]], VERMELHO);\n    a.px(bx, 31, VERMELHO);\n    a.px(bx, 32, VERMELHO);")
e("    linha(47, 6, 19, 9);\n    linha(50, 5, 15, 11);","    linha(50, 5, 16, 11);")
e("dado(a, 25, 27, { N: 25, expr: 'medo_p' });\\n\"","dado(a, 25, 28, { N: 25, expr: 'medo_p' });\\n\"")
e("# S34\n","# S34\ndentro('S34',\"[[25, 12, 11], [32, 8, 14], [39, 11, 12], [46, 17, 8], [18, 19, 7]]\",\"[[19, 9, 6], [25, 7, 9], [31, 8, 8], [37, 9, 8], [44, 11, 12]]\")\n")
open(P+'patch.py','w').write(s)
