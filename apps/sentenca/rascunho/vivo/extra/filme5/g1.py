import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/filme5')
from ed import ed
ed('tamanho.ts',[
("sd: number, luz: (x: number, y: number) => number): VItem[] => {\n  const i: VItem[] = [];\n  const n = Math.ceil((y1 - y0) / H);","sd: number, luz: (x: number, y: number) => number, junta: (ya: number, yb: number, x: number) => number = (_a, _b, x) => x): VItem[] => {\n  const i: VItem[] = [];\n  const n = Math.ceil((y1 - y0) / H);"),
("      const w = H * (1.5 + 1.3 * hash(k * 3 + r * 17, sd + 1));\n","      const w = Math.max(3, junta(ya, yb, x + H * (1.5 + 1.3 * hash(k * 3 + r * 17, sd + 1))) - x); // (`junta`: a junta em pé desvia-se dos glifos)\n"),
(" escrita, escrito, giz, gola,"," giz, gola,"),
(", TIRAS, type Gola, type Letra, type Risco } from './manto';",", TIRAS, type Gola } from './manto';\nimport { desviaJuntas, naParede, pagina } from './parede5';"),
("const letra1: Letra = { alt: 1.9, vao: 1.15, inc: 0, sobe: 0, sd: 3 };\n",""),
("const linhas1 = [0, 1, 2, 3, 4].map((k): Risco[] => escrita(-14, 4.2 + k * 4.1, k === 4 ? 60 : 74 + 3 * hash(k, 9), { ...letra1, sd: 3 + k }));\n","// o que o 1º deixou escrito, na letra dele; acaba em «voce ver ninguem», ao pé do banco\nconst TEXTO4 = pagina(0, -14, [48, 46.5, 47.5, 62], [9.2, 14.1, 19.6, 24.5], H4);\n"),
("...pedra(-12, 134, -14, 48, 10.4, 5, luz4)","...pedra(-12, 134, -14, 48, 10.4, 5, luz4, desviaJuntas(TEXTO4))"),
(" + 0.12 * luz4(x, 40)), ...linhas1.flatMap((l) => escrito(l, 1e9, 0.3, 1))];"," + 0.12 * luz4(x, 40))];"),
("() => [cam(C, { i: fundo4(), ferve: 0 })]) },","() => [cam(C, { i: fundo4(), ferve: 0 }), { i: [], pix: naParede([TEXTO4], C, 0, (x, y) => 1.25 * luz4(x, y)) }]) },"),
])
