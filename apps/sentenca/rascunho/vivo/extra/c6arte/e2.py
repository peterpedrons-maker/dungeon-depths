p='src/scene/rooms/c6arte.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1,(p,a[:70]); s=s.replace(a,b,n)
sub("uS: { value: new THREE.Vector2(D.w, D.h) }, ","")
sub("vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl","vertexShader: 'attribute vec2 aQ; varying vec2 vQ; attribute vec2 aS; varying vec2 uS; void main(){ vQ = aQ; uS = aS; gl")
sub("uniform sampler2D uTx; uniform vec2 uS; uniform float uDim; uniform float uEsp;","uniform sampler2D uTx; varying vec2 uS; uniform float uDim; uniform float uEsp;")
sub("""// ══ AS PAREDES DE FOLHAS ══""","""// o desenho de cada face (`aQ` = o ponto dela, em metros a partir do canto; `aS` = o tamanho dela), para uma caixa ou uma pedra de w × h × d no meio do zero
export function medeFaces(g: THREE.BufferGeometry, w: number, h: number, d: number) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  const q: number[] = [];
  const t: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    if (ay >= ax && ay >= az) q.push(p.getX(i) + w / 2, p.getZ(i) + d / 2), t.push(w, d);
    else if (ax >= az) q.push(p.getZ(i) + d / 2, p.getY(i) + h / 2), t.push(d, h);
    else q.push(p.getX(i) + w / 2, p.getY(i) + h / 2), t.push(w, h);
  }
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(t, 2));
  return g;
}
// UMA PEDRA QUE SE RISCA (o peso de uma placa, uma prateleira): `forma` = a pedra inteira; riscada, fica a caixa dela em pontos
export function pedraQueSome(U: Luz6, forma: THREE.BufferGeometry, w: number, h: number, d: number, o: Pedra6 = {}) {
  const D = new Desfaz(Math.max(w, d), h);
  const g = new THREE.Group();
  const pedra = new THREE.Mesh(medeFaces(forma, w, h, d), pedra6(U, { geo: true, ...o, desfaz: D }));
  pedra.castShadow = pedra.receiveShadow = true;
  const pontos = pontosDoQueNaoE(D, medeFaces(new THREE.BoxGeometry(w, h, d).toNonIndexed(), w, h, d), { passo: 0.12, alto: 99 });
  pontos.visible = false;
  g.add(pedra, pontos);
  g.userData.noPlan = true;
  pedra.userData.noPlan = true;
  return {
    grupo: g,
    pedra,
    risca(on: boolean) {
      D.risca(on, on ? [D.w / 2, h / 2] : undefined);
      pontos.visible = true;
    },
    anda(dt: number) {
      if (!D.anda(dt)) return;
      pedra.visible = !D.aberta;
      pontos.visible = !D.inteira;
    },
  };
}
// a forma de uma pedra bruta: um bloco de quinas quebradas, em `n` camadas que não fecham certo
export function blocoBruto(w: number, h: number, d: number, seed: number, o: { k?: number; camadas?: number; q?: number } = {}) {
  const M = new Malha(seed);
  const n = o.camadas ?? 1;
  let y = -h / 2;
  for (let i = 0; i < n; i++) {
    const t = i === n - 1 ? h / 2 : y + (h / n) * (0.8 + M.r() * 0.4);
    const e = () => M.r() * 0.05;
    M.caixa(-w / 2 + e(), y, -d / 2 + e(), w / 2 - e(), t, d / 2 - e(), { k: (o.k ?? 1) * (0.94 + M.r() * 0.14), q: o.q ?? 0.06, fundo: true });
    y = t;
  }
  return M.geo();
}

// ══ AS PAREDES DE FOLHAS ══""")
open(p,'w').write(s)

p='src/scene/rooms/c6kit.ts'; s=open(p).read()
sub("vulto.geometry.setAttribute('aQ', new THREE.Float32BufferAttribute([0, h, D.w, h, 0, 0, D.w, 0], 2));","vulto.geometry.setAttribute('aQ', new THREE.Float32BufferAttribute([0, h, D.w, h, 0, 0, D.w, 0], 2));\n    vulto.geometry.setAttribute('aS', new THREE.Float32BufferAttribute([D.w, h, D.w, h, D.w, h, D.w, h], 2));")
sub("export function frase(kit: Kit, id: string, ins: Inscription, o: { confirmado?: boolean; riscar?: (on: boolean) => void } = {})","export function frase(kit: Kit, id: string, ins: Inscription, o: { confirmado?: boolean; riscar?: (on: boolean) => void; luz?: Fio6 } = {})")
sub("""  apagada(ins, corpo, some);
  some.visible = false;
  const b""","""  if (o.luz) for (const q of ins.panels) emCinza(q.mat, 1.5);
  apagada(ins, corpo, some, !!o.luz);
  some.visible = false;
  const b""")
sub("      o.riscar?.(on);","      o.luz?.liga(on ? 0 : 1);\n      o.riscar?.(on);")
open(p,'w').write(s)

p='src/scene/rooms/c6papelempe.ts'; s=open(p).read()
sub("import type { Box, Ctx, Rect, Riscavel, Room } from '../types';","import { emCinza, pedraQueSome, blocoBruto } from './c6arte';\nimport { aguaS1, caixaS1, comecaS1, correnteS1, frestaS1, misulaS1, vidaS1 } from './c6papelempeArte';\nimport type { Box, Ctx, Rect, Riscavel, Room } from '../types';")
sub("import { aguaDeitada, solido } from './c4kit';","import { solido } from './c4kit';")
sub("import { glyphStrip } from '../fundo';\n","")
sub("""  const kit = new Kit(TEMA6);
  const M = mats6();""","""  const kit = new Kit(TEMA6);
  const A = comecaS1(); // (a pedra e a luz: c6papelempeArte.ts)
  const M = { ferro: mats6().ferro, rocha: A.rocha, clara: A.degrau, lamina: A.lisa };
  kit.slab = kit.stone = A.degrau;""")
sub("floorPlane(X0, X1, Z0, Z1, 0, kit.stone, 2 * ST)","floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST)")
a=s.index("  for (const [y0, z0, y1, z1] of [[FY0 - 0.4, FZ0 - 0.6"); b=s.index("  boxes.push({ min: V(X0 - 4.2, FY0, FZ0)")
s=s[:a]+"""  for (const [y0, z0, y1, z1] of [[FY0 - 0.4, FZ0 - 0.6, FY1 + 0.4, FZ0], [FY0 - 0.4, FZ1, FY1 + 0.4, FZ1 + 0.6], [FY0 - 0.4, FZ0, FY0, FZ1], [FY1, FZ0, FY1 + 0.4, FZ1]]) boxes.push({ min: V(X0 - 4, y0, z0), max: V(X0 - 0.14, y1, z1) });
"""+s[b:]
a=s.index("  B.flush(kit);\n  kit.bake();"); b=s.index("  // ══ AS LÂMINAS ══")
s=s[:a]+"""  B.flush(kit);
  kit.bake();
  caixaS1(kit, A, SALA);
  frestaS1(kit, A, SALA);
  // ══ A ÁGUA do abismo: um fio que entra pela rocha e some numa trinca do chão, do lado de cá da primeira lâmina ══
  const agua = aguaS1(kit, SALA, A);
  const ecos = vidaS1(kit);

"""+s[b:]
sub("lamina(kit, l, 6100 + i * 20));","lamina(kit, l, 6100 + i * 20, undefined, A.U));")
sub("""  const laje = bloco(mx1 - mx0, SALA.misula.alto, mz1 - mz0, M.clara, (mx0 + mx1) / 2, MY - SALA.misula.alto / 2, (mz0 + mz1) / 2);""","""  const laje = misulaS1(A, SALA);
  kit.group.add(laje);
  kit.surfaces.push(laje);""")
a=s.index("  const PEDRA = new THREE.MeshLambertMaterial"); b=s.index("  const pedraBox: Box")
s=s[:a]+"""  const pesa = pedraQueSome(A.U, blocoBruto(sw, sh, sd, 6131, { k: 1.55, camadas: 3 }), sw, sh, sd);
  const pedra = pesa.grupo;
  pedra.position.set(px, MY + sh / 2, pz);
  kit.group.add(pedra);
  kit.surfaces.push(pesa.pedra);
"""+s[b:]
sub("""  const corrente = bloco(0.06, 5, 0.06, M.ferro, mx1 + 0.45, MY + 5.2, -0.35);
  const contrapeso = bloco(0.55, 0.8, 0.5, M.ferro, mx1 + 0.45, MY + 2.4, -0.35);""","""  const FERRO = pedra6(A.U, { tom: 0.62, liso: 0.6 });
  const corrente = new THREE.Mesh(correnteS1(5), FERRO);
  corrente.position.set(mx1 + 0.45, MY + 5.2, -0.35);
  kit.group.add(enfeite(corrente));
  const contrapeso = bloco(0.55, 0.8, 0.5, FERRO, mx1 + 0.45, MY + 2.4, -0.35);""")
sub("import { emCinza, pedraQueSome, blocoBruto }","import { blocoBruto, enfeite, pedra6, pedraQueSome }")
sub("frase(kit, 'porta', insPorta);","frase(kit, 'porta', insPorta, { luz: A.U.daFrase(insPorta, { alcance: 4.6, forca: 1.1 }) });")
sub("""  const nome = frase(kit, 'nome', kit.inscribe({""","""  const insNome = kit.inscribe({""")
sub("size: 0.36, age: 0.08, seed: 6192 }));","size: 0.36, age: 0.08, seed: 6192 });\n  const nome = frase(kit, 'nome', insNome, { luz: A.U.daFrase(insNome, { alcance: 2.6 }) });")
sub("riscar: (on) => void (PEDRA.opacity = on ? 0.4 : 1) },","riscar: (on) => pesa.risca(on), semPontos: true },")
sub("  for (const [x, y, z, k] of [[5, 5, -9, 20], [5, 3.4, -2.6, 10], [0.4, 5.2, -13.5, 20], [0.4, 4.4, -4.4, 16], [-5, 6.4, -4.2, 20], [-5.2, 4.2, -13.4, 12]]) {","  // (as de verdade são para o dado, a mão, as placas e as letras; a da pedra é a conta de c6arte.ts)\n  for (const [x, y, z, k] of [[5, 3.8, -11.5, 9], [5, 3, -3, 6], [0.6, 3.6, -14.5, 9], [0.4, 3, -4.4, 8], [-5.4, 3.4, -4.4, 8], [-4.4, 3, -13.4, 7]]) {")
sub("""      kit.tick(dt, t);
      plate.update(dt);""","""      kit.tick(dt, t);
      A.U.anda(kit);
      for (const l of laminas) l.anda(dt);
      pesa.anda(dt);
      A.U.uX.value.x = luzDaC(ctx.nao.naoE('C') ? 1 : 0, dt);
      agua.update();
      for (const q of ecos) q.anda(dt, t, ctx.here() && ctx.dark() <= 0);
      plate.update(dt);""")
sub("  let solved = false;","""  let abertaC = 0; // (a réstia da fresta passa pela lâmina do oeste quando ela não é)
  const luzDaC = (q: number, dt: number) => (abertaC += Math.sign(q - abertaC) * Math.min(Math.abs(q - abertaC), dt * 1.6));
  let solved = false;""")
a=s.index("// a parede do fundo da s15 vista da fresta"); s=s[:a].rstrip()+"\n"
open(p,'w').write(s)
