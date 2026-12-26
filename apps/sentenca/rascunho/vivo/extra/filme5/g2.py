import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/filme5')
from ed import ed
ed('tamanho.ts',[("[48, 46.5, 47.5, 62]","[48, 46.5, 47.5, 48.6]")])
s=open('parede5.ts').read()
s=s.replace("e: 0.15","e: 0.18").replace("sobe: 0.07","sobe: 0.055").replace("e: 0.13","e: 0.17")
s=s.replace("export const pedaco = junta;","""export const pedaco = junta;
// O `voce` GRANDE DE CADA UM: na letra dele, com o meio em (x, y); `u` = o passo da grade. As horas vão de 0 a 1: `k` é quanto já se escreveu
export const grande5 = (n: number, x: number, y: number, u: number): Texto5 => {
  const L = LETRAS[n];
  const h = u / L.u;
  return aoLongo(umaFrase(['voce'], x - FORMA * u * L.ax, y, h, L), 0, 1);
};""")
open('parede5.ts','w').write(s)
ed('tamanho2.ts',[
(" escrita, escrito, estica,"," estica,"),
("import { cam, caneta, em, lajes, leva, MANGA, pedra, voce, type Cam } from './tamanho';","import { desviaJuntas, grande5, naParede, pagina, ponta5 } from './parede5';\nimport { cam, em, lajes, MANGA, pedra, type Cam } from './tamanho';"),
("const V = { x: 84.5, y: 15.4, u: 4.4 };","const V = { x: 84.5, y: 15.4, u: 4.4 };\nconst VOCE9 = grande5(2, V.x, V.y, V.u); // (na letra do alto: estreita, inclinada)\nconst caneta9 = (k: number) => ponta5(VOCE9, k);"),
("  const v = caneta(V.x, V.y, V.u, k);\n  const par","  const v = caneta9(k);\n  const par"),
("const fundo9 = ","// o que o de camisa escreveu, na letra dele: acaba em «voce esperar sino», «voce fazer grande mesa»\nconst TEXTO9 = pagina(1, -12, [76, 78, 77, 60], [6, 11.7, 19, 24.7], HA);\nconst fundo9 = "),
("...pedra(-6, 126, -18, 66, 13, 23, luz9)","...pedra(-6, 126, -18, 66, 13, 23, luz9, desviaJuntas(TEXTO9))"),
("  ...[0, 1, 2, 3, 4, 5].flatMap((k) => escrito(escrita(-12, 5 + k * 5.4, k === 5 ? 62 : 83 + 3 * Math.sin(k * 5), { alt: 2.5, vao: 1.5, inc: 0, sobe: 0.07, sd: 21 + k }), 1e9, 0.36, 1)),\n",""),
("  const v = caneta(V.x, V.y, V.u, k);\n  const p0","  const v = caneta9(k);\n  const p0"),
("const q = caneta(V.x, V.y, V.u, kB(t0));","const q = caneta9(kB(t0));"),
("() => [cam(CAM, { i: fundo9(), ferve: 0 })]) },","() => [cam(CAM, { i: fundo9(), ferve: 0 }), { i: [], pix: naParede([TEXTO9], CAM, 0, (x, y) => 1.25 * luz9(x, y)) }]) },"),
("pix: voce(...leva(CAM, [V.x, V.y]), V.u * CAM.z, k) }","pix: naParede([VOCE9], CAM, k, () => 1) }"),
])
