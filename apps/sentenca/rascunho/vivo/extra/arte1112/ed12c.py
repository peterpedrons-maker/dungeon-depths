R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,subs):
    s=open(R+f).read()
    for x in subs:
        a,b=x[0],x[1]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('abismo.ts',[("brasa = clamp(brasa * 1.7, 0.0, 1.0);","brasa = clamp(brasa * 1.35, 0.0, 1.0);")])
ed('rooms/c5quemvemlaArte.ts',[
("""const NL = LAMPADAS.length;
const uLamp = { value: LAMPADAS.map((l) => new THREE.Vector4(...l)) };
const GL_LAMP = /* glsl */ `
  uniform vec4 uLamp[${NL}];""","""type Lampadas = [number, number, number, number][];
const uLampDe = (ls: Lampadas) => ({ value: ls.map((l) => new THREE.Vector4(...l)) });
const glLamp = (NL: number) => /* glsl */ `
  uniform vec4 uLamp[${NL}];"""),
("export function casaQuente<M extends THREE.Material>(m: M, U: Luz5): M {","export function casaQuente<M extends THREE.Material>(m: M, U: Luz5, ls: Lampadas = LAMPADAS): M {"),
("export function naCasa(m: THREE.MeshLambertMaterial, U: Luz5) {","export function naCasa(m: THREE.MeshLambertMaterial, U: Luz5, ls: Lampadas = LAMPADAS) {"),
("Object.assign(sh.uniforms, { uLamp, ","Object.assign(sh.uniforms, { uLamp: uLampDe(ls), ",2),
("${GL_LAMP}","${glLamp(ls.length)}",2),
("`casaQuente|${chave}`","`casaQuente|${ls.length}|${chave}`"),
("`naCasa|${chave}`","`naCasa|${ls.length}|${chave}`"),
("const TAPETES: [number, number, number, number, [string, string, string]][] = [","type Tapete = [number, number, number, number, [string, string, string]];\nconst TAPETES: Tapete[] = ["),
("function pintaTapete({ g, px, pz, m, r }: Telas5, [cx, cz, w, d, [campo, barra, fio]]: (typeof TAPETES)[number]) {","export function pintaTapete({ g, px, pz, m, r }: Telas5, [cx, cz, w, d, [campo, barra, fio]]: Tapete) {"),
("const cx = (w: number, h: number, d: number,","export const cx = (w: number, h: number, d: number,"),
("const torno = (p","export const torno = (p"),
("const tigela = (r","export const tigela = (r"),
("const jarro = (r","export const jarro = (r"),
("const COR = { barro","export const COR = { barro"),
])
ed('rooms/c5parapeitoArte.ts',[
("import { arcoDoTeto, dobrada, lustreDeFerro, noEscuro } from './c5quemvemlaArte';","import { arcoDoTeto, COR, cx, dobrada, jarro, lustreDeFerro, naCasa, noEscuro, pintaTapete, tigela, torno } from './c5quemvemlaArte';"),
("//  · A CALHA PEQUENA tem","//  · O CANTO DE QUEM FICOU: a cama, o baú com a luz, o tapete. Quem morou aqui veio pela vista: o resto da sala é da pedra e do frio.\n//  · A CALHA PEQUENA tem"),
("export const pintaParapeito = (trilhos: number[][]) => ({ g, px, pz, m, r }: Telas5) => {\n","""// (as luzes de casa daqui, como as da s11: [x, y, z, o alcance])
export const LAMPADAS12: [number, number, number, number][] = [
  [7.72, 0.8, -1.2, 3.7], // em cima do baú, ao pé da cama
  [4.66, 0.62, -5.3, 2.7], // na ponta do banco
  [-7.95, 1.06, -4.0, 3.5], // no nicho de tábuas do oeste
];
export const pintaParapeito = (trilhos: number[][]) => (T5: Telas5) => {
  const { g, px, pz, m, r } = T5;
"""),
("  // ── O LUSTRE ── no meio da sala; o alcance","""  // ── O CANTO DE QUEM FICOU ──
  const casa = canto(kit, U, M, boxes, rects);
  // ── O LUSTRE ── no meio da sala; o alcance"""),
("  return lustreDeFerro(kit, -0.8, 4.1, -7.4, M.H, 3, 46, 7.4);\n}\n","""  const lustre = lustreDeFerro(kit, -0.8, 4.1, -7.4, M.H, 3, 46, 7.4);
  return { anda(t: number) { lustre.anda(t); casa(t); } };
}

function canto(kit: Kit, U: Luz5, M: Medidas12, boxes: Box[], rects: Rect[]) {
  const gs: THREE.BufferGeometry[] = [];
  const c0 = new THREE.Color();
  const p_ = (g: THREE.BufferGeometry, cor: number, k = 1, tinge?: (x: number, y: number, z: number) => number | null) => {
    const q = g.index ? g.toNonIndexed() : g;
    q.deleteAttribute('uv');
    const p = q.attributes.position;
    const cs: number[] = [];
    for (let i = 0; i < p.count; i += 3) {
      const o = tinge?.((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3);
      c0.set(o ?? cor).multiplyScalar(k * 1.45);
      for (let w = 0; w < 3; w++) cs.push(c0.r, c0.g, c0.b);
    }
    q.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    gs.push(q);
  };
  const solta = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, anda = true) => {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (anda) rects.push([x0, z0, x1, z1, y1]);
  };
  // um pano jogado em cima de alguma coisa: amassado, e a beira que cai
  const jogado = (w: number, d: number, alto: number, cai: number, semente: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 14, 14);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), -p.getY(i)]; // (v = 0,5: a beira que cai)
      const s = (v + 0.5) * (d + cai);
      const [z, y] = s < d ? [s - d / 2, 0] : [d / 2 + 0.02 + 0.012 * Math.sin(u * 21), d - s];
      const am = alto * Math.max(0, 0.45 + noise3(u * 3.4, v * 3.4, semente, 41)) * Math.min(1, (0.5 - Math.abs(u)) * 7) * Math.min(1, Math.max(0, d - s) * 9) * Math.min(1, s * 9);
      p.setXYZ(i, u * w * (1 - 0.07 * Math.abs(noise3(v * 4, semente, 0, 42))) + 0.03 * noise3(v * 3, semente, 5, 43), y + am + 0.008, z);
    }
    g.computeVertexNormals();
    return g;
  };
  const listra = (o: (x: number, y: number, z: number) => number) => (x: number, y: number, z: number) => {
    const u = ((o(x, y, z) % 1) + 1) % 1;
    return u < 0.13 ? COR.osso : u > 0.3 && u < 0.52 ? COR.la2 : null;
  };
  // A CAMA, na quina do leste: um estrado baixo, o colchão de palha, a manta como ela ficou
  {
    const [x0, x1, z0, z1] = [7.25, 8.42, -4.05, -1.85];
    p_(cx(x1 - x0, 0.2, z1 - z0, (x0 + x1) / 2, 0.2, (z0 + z1) / 2), COR.couro);
    for (const x of [x0 + 0.07, x1 - 0.07]) for (const z of [z0 + 0.07, z1 - 0.07]) p_(cx(0.13, 0.42, 0.13, x, 0.21, z), COR.couro, 1.15);
    p_(cx(x1 - x0, 0.42, 0.07, (x0 + x1) / 2, 0.52, z1 - 0.02), COR.couro, 1.1);
    p_(dobrada(x1 - x0 - 0.1, 0.16, z1 - z0 - 0.14).translate((x0 + x1) / 2, 0.29, (z0 + z1) / 2), COR.papel, 0.8);
    p_(dobrada(0.74, 0.15, 0.36).rotateY(0.1).translate(7.86, 0.43, z1 - 0.34), COR.osso);
    p_(jogado(1.5, 1.06, 0.15, 0.3, 3).rotateY(-Math.PI / 2).translate(7.79, 0.45, -3.2), COR.ocre, 1.1, listra((_x, _y, z) => z * 1.9));
    solta(x0 - 0.04, 0, z0, x1 + 0.1, 0.62, z1 + 0.02);
  }
  // O BAÚ, com a luz, o jarro e a tigela
  {
    const [x0, x1, z0, z1, h] = [7.2, 7.98, -1.44, -0.92, 0.6];
    p_(cx(x1 - x0, h - 0.06, z1 - z0, (x0 + x1) / 2, h / 2 - 0.03, (z0 + z1) / 2), COR.couro);
    p_(cx(x1 - x0 + 0.06, 0.07, z1 - z0 + 0.06, (x0 + x1) / 2, h - 0.035, (z0 + z1) / 2), COR.couro, 1.3);
    for (const x of [x0 + 0.14, x1 - 0.14]) p_(cx(0.06, h - 0.07, 0.02, x, h / 2 - 0.03, z0 - 0.006), COR.breu, 2);
    p_(jarro(0.1, 0.27).translate(7.36, h, -1.1), COR.barro);
    p_(tigela(0.1, 0.07).translate(7.44, h, -1.32), COR.osso);
    solta(x0 - 0.03, 0, z0 - 0.03, x1 + 0.03, h + 0.1, z1 + 0.03);
  }
  // AS TÁBUAS DO OESTE: três prateleiras no chão, o que se guarda, e o pano grande em cima
  {
    const [z0, z1, h] = [-5.1, -3.1, 0.9];
    const x = M.caixa.X0;
    for (const y of [0.06, 0.46, h - 0.03]) p_(cx(0.46, 0.06, z1 - z0, x + 0.23, y, (z0 + z1) / 2), COR.couro, 1.15);
    for (const z of [z0 + 0.04, (z0 + z1) / 2, z1 - 0.04]) p_(cx(0.46, h, 0.08, x + 0.23, h / 2, z), COR.couro);
    for (const [z, y, q, k] of [[-4.75, 0.09, 0, 0.27], [-4.4, 0.09, 1, 0.2], [-3.75, 0.09, 2, 0.3], [-3.4, 0.09, 0, 0.24], [-4.7, 0.49, 1, 0.12], [-4.35, 0.49, 0, 0.29], [-3.62, 0.49, 2, 0.22], [-4.82, h, 0, 0.36], [-4.5, h, 1, 0.1], [-3.42, h, 2, 0.24]])
      p_((q === 0 ? jarro(k * 0.4, k) : q === 1 ? tigela(0.13, Math.min(k, 0.11)) : dobrada(0.36, k * 0.9, 0.34)).translate(x + 0.25, y, z), [COR.barro, COR.osso, COR.la2][q]);
    solta(x, 0, z0, x + 0.47, h + 0.3, z1);
    const [w, a] = [2.5, 3.1];
    const g = new THREE.PlaneGeometry(w, a, 12, 31);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 + 0.035 * Math.sin(p.getX(i) * 5.7) * (0.55 - p.getY(i) / a));
    g.computeVertexNormals();
    const cores: (number | null)[] = [COR.la2, COR.la2, COR.osso, null, null, null, COR.tinta, COR.osso, COR.tinta, COR.tinta, COR.tinta, COR.osso, null, null, null, COR.la2, COR.la2, COR.osso];
    p_(g.rotateY(Math.PI / 2).translate(x, 3.5, -7.15), COR.ocre, 0.95, (_x, y) => cores[Math.floor((5.05 - y) / 0.1) % cores.length]);
    p_(new THREE.CylinderGeometry(0.035, 0.035, w + 0.3, 7).rotateX(Math.PI / 2).translate(x + 0.08, 5.06, -7.15), COR.couro);
  }
  // NO BANCO: as velas que se gastaram, uma ao lado da outra, na ponta do oeste
  const vela = (x: number, y: number, z: number, h: number, k = 1) => {
    p_(torno([[0.001, 0], [0.085 * k, 0.001], [0.07 * k, 0.016], [0.036, 0.03], [0.034, h], [0.022, h - 0.008], [0.001, h - 0.012]], 9).translate(x, y, z), COR.papel);
    p_(cx(0.008, 0.022, 0.008, x + 0.004, y + h, z), COR.breu);
  };
  for (const [x, z, h] of [[1.7, -5.22, 0.05], [1.86, -5.38, 0.11], [2.0, -5.2, 0.035]]) vela(x, 0.444, z, h);
  // NA JANELA: o lugar. A manta do jeito que ficou, a caneca, a vela que acabou, e o peitoril riscado por quem não tinha pressa
  {
    const J = M.janela;
    const O = M.G(0, J.y, J.z);
    const x1 = O.x + J.x1;
    p_(dobrada(0.86, 0.06, 0.38).translate(x1 - 0.62, O.y, O.z - 0.25), COR.la2);
    p_(jogado(0.74, 0.4, 0.1, 0.42, 9).rotateY(0.05).translate(x1 - 0.56, O.y + 0.055, O.z - 0.18), COR.ocre, 1.25, listra((x) => x * 4.3));
    vela(x1 - 1.3, O.y, O.z - 0.12, 0.045, 1.2);
    p_(new THREE.CylinderGeometry(0.045, 0.036, 0.085, 9).translate(x1 - 1.55, O.y + 0.043, O.z - 0.2), COR.barro, 1.2);
    for (const [dx, dz, l, a] of [[2.0, 0.1, 0.16, 0.1], [2.07, 0.12, 0.12, -0.15], [2.18, 0.09, 0.19, 0.05], [2.24, 0.13, 0.1, 0.3], [2.4, 0.1, 0.14, -0.1], [2.62, 0.12, 0.17, 0.18], [2.68, 0.1, 0.11, 0]]) p_(cx(0.014, 0.012, l, 0, 0, 0).rotateY(a).translate(x1 - dx, O.y + 0.003, O.z - dz), COR.breu);
    boxes.push({ min: V(x1 - 1.05, O.y, O.z - 0.46), max: V(x1 - 0.16, O.y + 0.17, O.z + 0.03) }, { min: V(x1 - 1.6, O.y, O.z - 0.25), max: V(x1 - 1.22, O.y + 0.085, O.z - 0.04) });
  }
  const m = new THREE.Mesh(mergeGeometries(gs.map((q) => q))!, naCasa(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x07060b }), 'claro'), U, LAMPADAS12));
  m.castShadow = m.receiveShadow = true;
  m.userData.noCollide = m.userData.noPlan = true;
  kit.group.add(m);
  const chamas = LAMPADAS12.map(([x, y, z], i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    sp.center.set(0.5, 0);
    sp.scale.set(0.13, (0.13 * FLAME_H) / FLAME_W, 1);
    sp.position.set(x, y - 0.06, z);
    sp.userData.noCollide = sp.userData.noPlan = true;
    kit.group.add(sp);
    return { sp, i };
  });
  return (t: number) => {
    for (const { sp, i } of chamas) {
      sp.material.map = kit.frame(t * 9 + i * 2.3, true);
      sp.scale.y = ((0.13 * FLAME_H) / FLAME_W) * (0.94 + 0.09 * Math.sin(t * (6 + i) + i));
    }
  };
}
"""),
])
f=R+'rooms/c5parapeitoArte.ts'
s=open(f).read()
i=s.index("  // ── QUEM SE SENTOU NA JANELA"); j=s.index("  // ── O CANTO DE QUEM FICOU",i); s=s[:i]+s[j:]
# lamparinas de barro
a="  // NO BANCO: as velas"
assert s.count(a)==1
s=s.replace(a,"  for (const [x, y, z] of LAMPADAS12) p_(torno([[0.001, 0], [0.07, 0], [0.11, 0.05], [0.1, 0.085], [0.05, 0.07], [0.001, 0.06]]).translate(x, y - 0.16, z), COR.barro);\n"+a)
# tapetes: no fim do pinta
k=s.index("export const pintaParapeito"); e=s.index("\n};\n",k)
s=s[:e]+"\n  pintaTapete(T5, [6.35, -2.95, 1.45, 2.6, ['#6f5a4c', '#8c6a55', '#b4a496']]); // o da cama\n  pintaTapete(T5, [3.2, -6.35, 3.3, 1.15, ['#5f5476', '#8c6a55', '#a79cba']]); // diante do banco"+s[e:]
open(f,'w').write(s)
ed('rooms/c5parapeito.ts',[
("import { segura } from './c5bemenceradoArte';","import { segura } from './c5bemenceradoArte';\nimport { casaQuente } from './c5quemvemlaArte';"),
("import { arteParapeito, beiraDeLonge,","import { arteParapeito, LAMPADAS12, beiraDeLonge,"),
("  const ROCHA = segura(rocha5(U, { brilho: 1.2 }), 0.3);","  const ROCHA = casaQuente(segura(rocha5(U, { brilho: 1.2 }), 0.3), U, LAMPADAS12);"),
("  const LISA = segura(rocha5(U, { claro: 1.4, brilho: 1.0, sulcos: 0 }), 0.3);","  const LISA = casaQuente(segura(rocha5(U, { claro: 1.4, brilho: 1.0, sulcos: 0 }), 0.3), U, LAMPADAS12);"),
])
s=open(R+'rooms/c5parapeito.ts').read()
import re
L=[l for l in s.split('\n') if 'pisoCom(SALA.caixa, [], chao5(' in l][0]
n=L.replace("chao5(U,","casaQuente(chao5(U,",1)
assert n.rstrip().endswith("})));") or print(repr(L[-60:]))
n=n.rstrip(); n=n[:-len(")));") +1]+", U, LAMPADAS12)));" if False else n
open('/tmp/claude-0/s/744101831698/scratchpad/arte1112/L.txt','w').write(L)
