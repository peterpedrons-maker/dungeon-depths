import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6fundoArte.ts',[
("""  float s = 0.5 + 0.5 * dot(N6, normalize(vec3(0.86, 0.16, 0.0)));
  ex6 += ${n3(k)} * (0.34 + 1.35 * s * s) *""",
"""  float a = abs(N6.y) > 0.7 ? 0.5 : abs(vG6.x) > abs(vG6.z) ? -N6.z : N6.x; // (para que lado a prega se vira)
  float s = clamp(0.5 + 1.75 * a, 0.0, 1.0);
  ex6 += ${n3(k)} * (0.3 + 1.15 * s * s * (3.0 - 2.0 * s)) *"""),
("""{ ...o, forca: (o.forca ?? 1) * 0.42 });
  // (o que o pano claro devolve ao chão e às coisas: igual em todos, com escrita ou sem)
  for (const l of [...S.laminas.filter((q) => !q.palavras.length), S.fronha])
    for (const s of [-1, 1]) linha(V(l.de + 0.3, 1.9, l.c + s * 0.07), V(l.ate - 0.3, 1.9, l.c + s * 0.07), V(0, 0, s), { forca: 0.85, alcance: 5 });
""",
"""{ ...o, forca: (o.forca ?? 1) * 0.3 });
  // (o que o pano claro devolve ao chão: igual em todos, com escrita ou sem)
  const CLARO = [...S.laminas, S.fronha].map((l) => `{ vec2 q = P6.${l.eixo === 'x' ? 'zx' : 'xz'}; q.x -= clamp(q.x, ${n3(l.de)}, ${n3(l.ate)}); q.y -= ${n3(l.c)}; c8 += exp(-1.25 * length(q)); }`).join(' ');
"""),
("new Luz6(14)","new Luz6(8)"),
("tom: 0.95, amb: 0.055 }),\n    degrau","tom: 0.95, amb: 0.055, extra: `{ float c8 = 0.0; ${CLARO} ex6 += 0.55 * c8; }` }),\n    degrau"),
("PANO(DOS_DOIS.includes(id) ? 0.42 : 0.62)","PANO(DOS_DOIS.includes(id) ? 0.46 : 0.6)"),
("const b = Math.sin(u * 5.4 + f0 + 0.8 * Math.sin(u * 1.3 + f1)) * 0.62 + Math.sin(u * 9.7 + f2) * 0.38;","const b = Math.sin(u * 5.4 + f0 + 0.8 * Math.sin(u * 1.3 + f1)) * 0.6 + Math.sin(u * 11.7 + f2 + 1.1 * Math.sin(u * 2.1 + f0)) * 0.4;"),
("return l.palavras.length ? 0.86 *","return l.palavras.length ? 0.6 *"),
("cava = 0.05)","cava = 0.062)"),
("u: number, k: number) => {\n    // em cima","u: number, k: number) => {\n    // em cima") if False else ("Math.ceil(L / 0.115)","Math.ceil(L / 0.085)"),
])
ed(P+'c6fundo.ts',[
("  const M4 = c4Mats();\n","  const M4 = { ...c4Mats(), collar: emCinza(c4Mats().collar.clone()) }; // (o colarinho das casas, em cinza: o bronze dele caía no dourado)\n"),
("import { corredor6, noQuadro } from './c6arte';","import { corredor6, emCinza, noQuadro } from './c6arte';"),
])
