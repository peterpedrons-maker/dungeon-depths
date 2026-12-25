import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiuda.ts',[
("  alav.veste((m) => emCinza(m, 1.5));\n  const maquina = maquinaS7(kit, A, SALA);\n  kit.bake();\n",
 "  for (const g of alav.corpo()) g.traverse((o) => (o as THREE.Mesh).isMesh && emCinza((o as THREE.Mesh).material as THREE.Material, 1.5));\n  kit.bake();\n  const maquina = maquinaS7(kit, A, SALA);\n"),
("      daCorrente(kit.group.worldToLocal(OLHO.copy(olho)), ctx.here());\n      costas(OLHO);\n","      daCorrente(olho, ctx.here());\n      costas(olho);\n"),
])
ed(P+'c6corte.ts',[
("""// `dir`: para que lado, em x, fica a sala de quem olha pela porta (+1: a porta é a do oeste); `solta`: o que se mexe, e nunca se corta
export function pelaPortaX(kit: Kit, P: { x: number; z: number; y: number; dir: 1 | -1 }, solta: (o: THREE.Object3D) => boolean) {
  const pecas""",
"""// `dir`: para que lado, em x, fica a sala de quem olha pela porta (+1: a porta é a do oeste); `solta`: o que se mexe, e nunca se corta
export const pelaPortaX = (kit: Kit, P: { x: number; z: number; y: number; dir: 1 | -1 }, solta: (o: THREE.Object3D) => boolean) => pelaPorta(kit, { eixo: 'x', c: P.x, m: P.z, y: P.y, dir: P.dir }, solta);
// a porta em qualquer parede: no plano `eixo` = `c`, com o meio dela em `m` no outro eixo
export function pelaPorta(kit: Kit, P: { eixo: 'x' | 'z'; c: number; m: number; y: number; dir: 1 | -1 }, solta: (o: THREE.Object3D) => boolean) {
  const [e0, e1] = P.eixo === 'x' ? (['x', 'z'] as const) : (['z', 'x'] as const);
  const pecas"""),
("P.dir > 0 ? c.min.x - P.x : P.x - c.max.x;","P.dir > 0 ? c.min[e0] - P.c : P.c - c.max[e0];"),
("P.dir > 0 ? c.max.x - P.x : P.x - c.min.x], z: [c.min.z - F, c.max.z + F]","P.dir > 0 ? c.max[e0] - P.c : P.c - c.min[e0]], z: [c.min[e1] - F, c.max[e1] + F]"),
("P.dir * (P.x - olho.x);","P.dir * (P.c - olho[e0]);"),
("[P.z - DW - F - olho.z, P.z + DW + F - olho.z,","[P.m - DW - F - olho[e1], P.m + DW + F - olho[e1],"),
("cruza(d, olho.z, p.z, z0, z1)","cruza(d, olho[e1], p.z, z0, z1)"),
])
