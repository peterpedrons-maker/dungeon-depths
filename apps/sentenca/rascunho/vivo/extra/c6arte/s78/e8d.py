import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6fundoArte.ts',[
("    pecas: pedra6(U, { geo: true, amb: 0.09 }),","    casa: pedra6(U, { tom: 1.5, liso: 0.9, amb: 0.1, extra: PANO(0.55) }), // (o caixilho das casas de giz)\n    pecas: pedra6(U, { geo: true, amb: 0.09 }),"),
("          c = 0.135 *","          c = 0.3 *"),
("float fr = 0.2 + 0.8 *","float fr = 0.3 + 0.7 *"),
("float k = 0.01 + c * fr + 0.05 * (1.0 - smoothstep(0.004, 0.03, b));","float me = 1.0 - smoothstep(0.012, 0.03, b + 0.008 * sin(vP.x * 9.0 + vP.z * 7.0)); // (a água sobe um nada na pedra)\n        float k = 0.012 + c * fr + 0.16 * me;"),
])
ed(P+'c6fundo.ts',[
("collar: emCinza(c4Mats().collar.clone()) }; // (o colarinho das casas, em cinza: o bronze dele caía no dourado)","collar: A.casa as unknown as THREE.MeshLambertMaterial }; // (o caixilho das casas, na pedra daqui: o bronze dele caía no dourado)"),
("import { corredor6, emCinza, noQuadro } from './c6arte';","import { corredor6, noQuadro } from './c6arte';"),
])
