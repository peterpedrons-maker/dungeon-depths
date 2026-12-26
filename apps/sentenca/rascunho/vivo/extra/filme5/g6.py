import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/filme5')
from ed import ed
ed('parede5.ts',[("ax: 1.3, ay: 1, inc: 0, sobe: 0, torta: 0, e: 0.24, letra: 0.95, pal: 1.9, frase: 6.4","ax: 1.2, ay: 1, inc: 0, sobe: 0, torta: 0, e: 0.24, letra: 0.85, pal: 1.65, frase: 6")])
ed('tamanho3.ts',[
(" escrita, escrito, giz, gola, manga, ponta, simula, TIRAS, type Gola, type Letra } from './manto';"," giz, gola, manga, simula, TIRAS, type Gola } from './manto';\nimport { PAREDE5 } from '../../story/c6contador';\nimport { aoLongo, desviaJuntas, LETRAS, naParede, pagina, pedaco, ponta5, umaFrase } from './parede5';"),
("const letra5: Letra = { alt: 3.3, vao: 2.5, inc: 0, sobe: 0, sd: 71 };\nconst NOVA = escrita(78.5, 3.4, 60, letra5, 1.6, -1.2);","""// O QUE ELE ESCREVEU, na letra larga: em cima, «voce abrir porta», «voce colocar livro dentro»; embaixo, «voce ver todos ir», e «voce esperar agora», que escreve à nossa frente. Nenhum
// glifo passa por trás do capuz; o último risco de `agora` cai quando o giz se cala
const LINHA14 = [0.4, 8.7];
const VELHO14 = pedaco([pagina(4, -14, [103], [LINHA14[0]], 66, { ult: 1 }), pagina(4, -14, [52.5], [LINHA14[1]], 66, { ult: 2 })]);
const NOVA = aoLongo(umaFrase(PAREDE5[4][3], 72.4, LINHA14[1], 66, LETRAS[4]), -1.1, T14.cala);"""),
("0.05 * (ponta(NOVA, u)[0] - 86)","0.05 * (ponta5(NOVA, u)[0] - 86)"),
("  ...pedra(-8, 130, -20, 64, 17, 41, luz14),\n  ...escrito(escrita(-10, -4.6, 140, { ...letra5, sd: 72 }), 1e9, 0.55, 1),\n  ...escrito(escrita(-10, 3.4, 85.5, { ...letra5, sd: 73 }), 1e9, 0.55, 1),\n","  ...pedra(-8, 130, -20, 64, 17, 41, luz14, desviaJuntas(pedaco([VELHO14, NOVA]))),\n"),
("  const pt = ponta(NOVA, u);","  const pt = ponta5(NOVA, u);"),
("const q = ponta(NOVA, t0);","const q = ponta5(NOVA, t0);"),
("() => [cam(C, { i: fundo14(), ferve: 0 })]) },\n      cam(C, { i: [...dele, ...escrito(NOVA, u, 0.6, 3), ...som,","() => [cam(C, { i: fundo14(), ferve: 0 }), { i: [], pix: naParede([VELHO14], C, 0, (x, y) => 1.1 * luz14(x, y)) }, { i: [], pix: naParede([NOVA], C, u, () => 1) }]) },\n      cam(C, { i: [...dele, ...som,"),
])
