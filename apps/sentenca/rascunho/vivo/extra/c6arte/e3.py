import re
def ed(p,subs):
    s=open(p).read()
    for a,b in subs:
        assert a in s,(p,a[:80]); s=s.replace(a,b,1)
    open(p,'w').write(s)
A='src/scene/rooms/c6arte.ts'
ed(A,[
("export const NL = 16;\n",""),
("  uLa = { value: Array.from({ length: NL }","  uLa = { value: Array.from({ length: this.nl }"),
("  uLb = { value: Array.from({ length: NL }","  uLb = { value: Array.from({ length: this.nl }"),
("  uLn = { value: Array.from({ length: NL }","  uLn = { value: Array.from({ length: this.nl }"),
("  private n = 0;\n","  private n = 0;\n  constructor(readonly nl = 16) {} // (quantas linhas de luz cabem: é o laço do shader)\n"),
("    if (i >= NL) {","    if (i >= this.nl) {"),
("const LUZES = /* glsl */ `\n  uniform vec4 uLa[${NL}]; uniform vec4 uLb[${NL}]; uniform vec4 uLn[${NL}];","const LUZES = (NL: number) => /* glsl */ `\n  uniform vec4 uLa[${NL}]; uniform vec4 uLb[${NL}]; uniform vec4 uLn[${NL}];"),
("        ${LUZES}","        ${LUZES(U.nl)}"),
("|${U.extra}`;","|${U.nl}|${U.extra}`;"),
("${f1(o.amb ?? 0.3)}","${f1(o.amb ?? 0.2)}"),
("float te = ${f1(o.teto ?? 0.42)}","float te = ${f1(o.teto ?? 0.5)}"),
("""export function pedraQueSome(U: Luz6, forma: THREE.BufferGeometry, w: number, h: number, d: number, o: Pedra6 = {}) {""","""// (`passa` = ela sai do caminho (o dado, a mira): `pedra` vai no corpo da sala, e aqui ficam a cópia que se abre e os pontos)
export function pedraQueSome(U: Luz6, forma: THREE.BufferGeometry, w: number, h: number, d: number, o: Pedra6 & { passa?: boolean } = {}) {"""),
("""  const pedra = new THREE.Mesh(medeFaces(forma, w, h, d), pedra6(U, { geo: true, ...o, desfaz: D }));""","""  const { passa, ...oP } = o;
  const pedra = new THREE.Mesh(medeFaces(forma, w, h, d), pedra6(U, { geo: true, ...oP, desfaz: D }));
  const resto = passa ? enfeite(new THREE.Mesh(pedra.geometry, pedra.material)) : null;
  if (resto) resto.visible = false;"""),
("  g.add(pedra, pontos);","  g.add(resto ?? pedra, pontos);"),
("      D.risca(on, on ? [D.w / 2, h / 2] : undefined);\n      pontos.visible = true;","      D.risca(on, on ? [D.w / 2, h / 2] : undefined);\n      pontos.visible = true;\n      if (resto) resto.visible = on;"),
("      pedra.visible = !D.aberta;\n","      if (!resto) pedra.visible = !D.aberta;\n      else if (D.aberta) resto.visible = false;\n"),
])
s=open(A).read()
s+='''
// (as paredes de folhas) os lugares que ficam de rocha lisa: [a0, h0, a1, h1]
export const fora6 = (r: number[][]) => (a0: number, a1: number, h0: number, h1: number) => !r.some(([x0, y0, x1, y1]) => a1 > x0 && a0 < x1 && h1 > y0 && h0 < y1);

// ══ O QUE SE VÊ POR UMA PORTA ══ (`ctx` = o da sala dona; os pontos nela) alguma das beiras está no quadro, ou quem olha está em cima dela?
export function noQuadro(ctx: Ctx, pts: [number, number][]) {
  const { d } = ctx.aim();
  const L = Math.hypot(d.x, d.z);
  if (L < 0.35) return true; // (olhando para o chão ou para o teto)
  const { x, z } = ctx.player.pos;
  return pts.some(([a, b]) => {
    const [u, v] = [a - x, b - z];
    const D = Math.hypot(u, v);
    return D < 1.6 || (u * d.x + v * d.z) / (D * L) > 0.45;
  });
}

// ══ OS CORREDORES do capítulo ══ de lâmina em lâmina: as mesmas folhas, o chão de lajes, e a luz que vem das duas pontas
export function corredor6(): (pts: [number, number][], y: number) => CorridorDress {
  return (pts, y) => ({
    plain: true,
    build(c) {
      const U = new Luz6(4); // (o grupo do corredor fica na origem do mundo)
      const geo = pedra6(U, { geo: true, amb: 0.17 });
      const chao = pedra6(U, { lajes: [0.9, 0.95], tom: 0.95 });
      const M = new Malha(6400 + Math.round(pts[0][0]));
      const W = c.w / 2;
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.05) continue;
        const [dx, dz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const p = (u: number, h: number, lado: number) => V(a[0] + dx * u - dz * lado, y + h, a[1] + dz * u + dx * lado);
        for (const s of [-1, 1]) paredeDeFolhas(M, (u, h, d) => p(u, h, s * (W - d)), 0, L, 0, c.h, { larg: 0.7, alt: 2.2, sai: 0.035 });
        for (let u = 0; u < L - 0.01; ) {
          const t = Math.min(L, u + 0.5 + M.r() * 0.6);
          M.bloco([[u, -W], [t, -W], [t, W], [u, W]], -0.02, 0.01 + M.r() * 0.05, (q, l, d) => p(q, c.h - d, l), { k: 0.8, q: 0.02 });
          u = t;
        }
        const g = new THREE.PlaneGeometry(dx ? L : 2 * W, dx ? 2 * W : L).rotateX(-Math.PI / 2).translate((a[0] + b[0]) / 2, y + 0.006, (a[1] + b[1]) / 2);
        c.kit.group.add(enfeite(new THREE.Mesh(g, chao)));
      }
      for (const [i, s] of [[0, -1], [pts.length - 1, 1]] as const) {
        const [q, o] = [pts[i], pts[i + (i ? -1 : 1)]];
        const L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
        const f = V(q[0] + ((q[0] - o[0]) / L) * 0.5, y + 0.5, q[1] + ((q[1] - o[1]) / L) * 0.5);
        U.linha(f, f.clone().setY(y + 2.3), null, { forca: s > 0 ? 1.3 : 0.8, alcance: 3.2 });
      }
      c.kit.group.add(enfeite(M.malha(geo)));
    },
  });
}
'''
s=s.replace("import type { Kit } from '../kit';","import type { Kit } from '../kit';\nimport type { CorridorDress } from '../connector';\nimport type { Ctx } from '../types';")
open(A,'w').write(s)

ed('src/scene/rooms/c6kit.ts',[("{ forca: 1.15, alcance: 6, frases: n }","{ forca: l.palavras.at(-1) === 'conf' ? 1.7 : 2.1, alcance: 5.4, frases: n }")])

K='src/scene/kit.ts'
ed(K,[
("  curto?: number; // o corredor da porta","  fria?: boolean; // (cap. 6) a luz do corredor é fria, e sem sala do outro lado ele acaba no escuro (a sala põe o fecho), e não numa luz de fogo\n  curto?: number; // o corredor da porta"),
("  if (!o.connected) {\n    const exitGlow","  if (!o.connected && !o.fria) {\n    const exitGlow"),
("FZ + clz, 0xffe2b0, 0);","FZ + clz, o.fria ? 0xdedee4 : 0xffe2b0, 0);"),
("corridorLight.intensity = v * (o.curto ? 4 : 28);","corridorLight.intensity = v * (o.curto ? 4 : o.fria ? 10 : 28);"),
])

P='src/scene/rooms/c6papelempe.ts'
ed(P,[
("connected: comS2, wallMat","connected: comS2, fria: true, wallMat"),
("import { blocoBruto, enfeite, pedra6, pedraQueSome } from './c6arte';","import { blocoBruto, corredor6, enfeite, noQuadro, pedra6, pedraQueSome } from './c6arte';\nimport { ABISMO_A_VISTA } from './c6portao';"),
("    start: V(X1 - 0.9, PAT.y","    // (a s2 só se desenha pela porta aberta; ao norte da parede dela, a s1 não se vê mais)\n    vistaSeguinte: () => doorK > 0 && ctx.player.pos.z > Z0 - 14 && noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z0], [SALA.mundo.saida.x + 1, Z0]]),\n    dressCorridor: corredor6(),\n    start: V(X1 - 0.9, PAT.y"),
("      A.U.anda(kit);\n","      A.U.anda(kit);\n      // (o abismo só se desenha para quem o vê pela boca do patamar: a faixa do leste, ou a sala toda com a lâmina do caminho riscada)\n      ABISMO_A_VISTA.v = (ctx.player.pos.x > SALA.laminas[0].c - 0.4 || ctx.nao.naoE('A')) && noQuadro(ctx, [[X1, PAT.z0 + 0.4], [X1, PAT.z1 - 0.4]]);\n"),
])
