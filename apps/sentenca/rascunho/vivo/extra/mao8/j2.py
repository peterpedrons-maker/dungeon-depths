B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def ed(p,prs):
    s=open(B+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+p,'w').write(s)
ed('c7escrita.ts',[
("const PASSO_CEL = 1.33; // (em células)\n","const VAO = 0.36; // (em células) entre duas palavras; os símbolos da mesma palavra vão juntos\n"),
("  n: number;\n  private N = 40;","  ini: number[] = []; // o 1º símbolo de cada palavra (a contar desta fila)\n  n = 0; // quantos símbolos\n  private N = 40;"),
("""    this.n = palavras.length;
    const un = (this.n - 1) * PASSO_CEL + 1;
""","""    const defs = palavras.map(glyphsOf);
    const x0: number[] = []; // (em células) onde começa cada palavra
    let un = 0;
    for (const d of defs) {
      this.ini.push(this.n);
      this.n += d.length;
      x0.push(un);
      un += d.length + VAO;
    }
    un -= VAO;
"""),
("    const px = (i: number) => PAD + (0.5 + i * PASSO_CEL) * CELL;\n    palavras.forEach((w, i) => {\n      const def = glyphsOf(w)[0];\n","    const todos = defs.flatMap((d, i) => d.map((def, j) => ({ def, x: PAD + (x0[i] + j + 0.5) * CELL })));\n    // (primeiro todas as sombras: a de um símbolo não cobre o traço do vizinho)\n"),
("      drawGlyphPart(g, def, px(i), H / 2, GLYPH_SIZE, 'rgba(12,12,14,0.9)', 1, 12); // (a sombra do traço: lê-se diante da pedra clara)\n      drawGlyphPart(g, def, px(i), H / 2, GLYPH_SIZE, CAL7, 1, 6);\n    });","    for (const q of todos) drawGlyphPart(g, q.def, q.x, H / 2, GLYPH_SIZE, 'rgba(12,12,14,0.9)', 1, 12); // (lê-se diante da pedra clara)\n    for (const q of todos) drawGlyphPart(g, q.def, q.x, H / 2, GLYPH_SIZE, CAL7, 1, 6);"),
("      const base = new THREE.Mesh(new THREE.PlaneGeometry(alto, alto));","      const m = defs[i].length;\n      const base = new THREE.Mesh(new THREE.PlaneGeometry(((m * CELL + 2 * PAD) / CELL) * CEL, alto));"),
("((px(i) - c.width / 2) / CELL) * CEL;","((PAD + (x0[i] + m / 2) * CELL - c.width / 2) / CELL) * CEL;"),
("  xDe(i: number) {\n    return ((PAD + (0.5 + i * PASSO_CEL) * CELL) / CELL) * CEL - this.larga / 2;\n  }\n",""),
("  // `aceso(i)` = 0..1; `ritmo`","  // `aceso(k)` = 0..1, pelo 1º símbolo de cada palavra; `ritmo`"),
("l.update(aceso(i), true,","l.update(aceso(this.ini[i]), true,"),
(" `CEL` = o tamanho de um símbolo na pedra (m); `PASSO_CEL` = de um símbolo ao seguinte"," `CEL` = o tamanho de um símbolo na pedra (m)"),
])
ed('c7juizArte.ts',[
("RULE_Y + 3.62, RULE_Y + 1.28","RULE_Y + 3.85, RULE_Y + 1.3"),
("const PULSOS = C7_LINHAS.map((l, i) => {","const SIMBOLOS = C7_LINHAS.map((l) => l.reduce((a, w) => a + glyphsOf(w).length, 0));\nconst PULSOS = SIMBOLOS.map((n, i) => {"),
("  const f = l.map(() => 0.35 + 0.65 * rnd());","  const f = Array.from({ length: n }, () => 0.35 + 0.65 * rnd());"),
("    const corte = l.length > 2 ? Math.ceil(l.length / 2) : 0; // (a de duas palavras fica toda na fila de baixo, em cima do risco)\n    const filas = [l.slice(0, corte), l.slice(corte)].map((w, f) => (w.length ? new FilaDaEstela(raiz, w, Y_FILA[f], Z_ESTELA, 7300 + i * 40 + f * 20) : null));\n    return { n: l.length, corte, filas, m: marcos7(l.length) };","    const meio = Math.ceil(l.length / 2);\n    const filas = [l.slice(0, meio), l.slice(meio)].map((w, f) => new FilaDaEstela(raiz, w, Y_FILA[f], Z_ESTELA, 7300 + i * 40 + f * 20));\n    return { n: SIMBOLOS[i], corte: filas[0].n, filas, m: marcos7(SIMBOLOS[i]) };"),
("const atras = a && b && f === 0 ? ((a.larga + b.larga) / 2 + 0.7) * AR : 0;","const atras = f === 0 ? ((a.larga + b.larga) / 2 + 0.7) * AR : 0;"),
("-(b!.larga / 2)","-(b.larga / 2)"),
("((a?.larga ?? 0) + b!.larga) * AR","(a.larga + b.larga) * AR"),
("for (const l of linhas) for (const f of l.filas) f?.some();","for (const l of linhas) for (const f of l.filas) f.some();"),
("        for (const f of l.filas) f?.some();\n        return;","        for (const f of l.filas) f.some();\n        return;"),
("        if (!f) return;\n",""),
("marcos7(2).fim","marcos7(SIMBOLOS[6]).fim"),
("import { C7_JUIZ, C7_LINHAS } from '../../story/c7textos';","import { C7_JUIZ, C7_LINHAS } from '../../story/c7textos';\nimport { glyphsOf } from '../../story/lexicon';"),
])
