// A ARTE DA s14 «VERDE» (cenógrafo, docs/cap4/arte.md §s14): a GRUTA dos cristais. O que é só lugar, fora do céu do chão e do nicho.
// O LUGAR: uma bolha na rocha. As paredes não são retas: sobem do chão e se fecham para dentro, como a casca de um ovo; uma coluna natural do lado
// leste, pontas que descem do teto. O cristal cresce onde a água fria corre: uma VEIA cruza a parede oeste, do alto do fundo até a poça, com os cachos
// saindo dela; outra faz a volta por cima do fundo; um lustre deles no teto. A água junta numa POÇA rasa embaixo do furo (espelha a gruta) e pinga
// nela. O MUSGO DE LUZ, baixo e fosco, no pé da rocha molhada. Alguém fez obra em três lugares só: o patamar, a laje polida do chão do fundo (o céu) e
// a parede lavrada do sul (o nicho); o resto é rocha.
// O CÉU: uma laje lisa e escura embaixo da moldura e dos colares, sem junta e sem racha (o que se risca nela é só o risco); nada em cima, nada perto.
// Nada aqui passa do tamanho da que vaga; nenhum cristal perto da gema (2,4 m) nem num colar; nada pisca; nada desenha uma forma.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { estalactite, uvMetros, type C4Mats } from './c4kit';
import { mergeInto, rochaMacro, rockMass, rockMat, rockSheet, rockTexture } from '../rocha';
import type { LuzFria } from '../luzfria';
import { corLiquido } from '../luzfria';
import { gotejo, superficie } from '../agua';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ss = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface ArteVerde {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  entrada: { z: number; y: number }; // (a leste, no patamar)
  saida: { z: number }; // (a leste, no chão)
  furo: { x: number; z: number; r: number };
  ceu: { x: number; z: number; m: number }; // o meio e a meia largura da moldura
  folha: number[];
  frio: number;
  lf: LuzFria;
}
export const POCA = { x: -2.15, z: -6.75, r: 1.75 };

// A ROCHA DA GRUTA: não a de estratos das outras salas (as juntas em pé liam como parede de blocos): a pedra que a água lavou, em lascas largas e moles,
// num cinza que puxa para o verde da água, um tom mais claro (a gruta inteira se lê na luz do cristal)
const TOM = ['#363d38', '#3a413b', '#3e453e', '#434942']; // (tons vizinhos: quem dá a forma é a malha, não o remendo de cor)
let grutaM: THREE.MeshLambertMaterial | null = null;
let grutaT: THREE.MeshLambertMaterial | null = null;
const grutaTex = () => rockTexture({ seed: 4117, size: 256, cells: 17, strata: 0.6, cracks: 4, base: TOM, crack: '#0d110f' });
export function gruta() {
  return (grutaM ??= rochaMacro(rockMat(grutaTex(), { bump: 6 }), 0.42));
}
// (a do teto, com a luz pintada na malha: `tetoRocha`)
export function grutaTeto() {
  return (grutaT ??= rochaMacro(Object.assign(rockMat({ map: gruta().map as THREE.CanvasTexture, bump: gruta().bumpMap as THREE.CanvasTexture }, { bump: 6 }), { vertexColors: true }), 0.42, 0.55));
}
// O MUSGO DE LUZ: um tapete baixo, em três verdes chapados do cobre, de beira roída; um brilho fraco e parado
let musgoM: THREE.MeshLambertMaterial | null = null;
export function musgo() {
  if (musgoM) return musgoM;
  const N = 48;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  let s = 1409;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const lobos = Array.from({ length: 7 }, () => [N / 2 + (r() - 0.5) * 22, N / 2 + (r() - 0.5) * 20, 7 + r() * 8]);
  for (let y = 0; y < N; y += 1)
    for (let x = 0; x < N; x += 1) {
      const e = Math.max(...lobos.map(([lx, ly, lr]) => 1 - Math.hypot(x - lx, y - ly) / lr)) + (((x >> 1) * 7 + (y >> 1) * 13) % 5) * 0.03 - 0.06;
      if (e < 0) continue;
      const tufo = (((x >> 1) * 31 + (y >> 1) * 17 + (((x >> 1) * (y >> 1)) % 7)) % 9) / 9;
      g.fillStyle = e < 0.16 ? '#173a2c' : tufo > 0.72 ? '#3f8a63' : tufo > 0.3 ? '#2a6e4e' : '#1e4836';
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  musgoM = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, transparent: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  return musgoM;
}

export function arteVerde(o: ArteVerde) {
  const { kit, B, M, boxes, rects, H, lf } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  let sd = 14011;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) & 0xffff) / 0x10000;

  // ══ 1 · A CASCA: as quatro paredes em folhas que se fecham para dentro com a altura; as folgas: a entrada, a saída, o chão do céu, a parede do nicho ══
  const pende = (y: number, k: number) => k * ss(1.3, H + 0.4, y) ** 1.15;
  const noCeu = (z: number) => 1 - ss(o.ceu.z + o.ceu.m + 0.2, o.ceu.z + o.ceu.m + 1.2, z); // (1 perto da moldura: o pé da rocha fica no plano da parede)
  const folha = (origin: THREE.Vector3, u: THREE.Vector3, lu: number, seed: number, bulge: (a: number, y: number) => number, pin: (a: number, y: number) => number, skip?: (p: THREE.Vector3) => boolean, y0 = 0) => {
    const g = rockSheet({ origin: origin.setY(y0), u, v: V(0, 1, 0), lu, lv: H + 0.5 - y0, cell: 0.5, amp: 0.34, freq: 0.62, seed, bulge: (a, t) => bulge(a, t + y0), pin: (a, t) => pin(a, t + y0), skip });
    const m = new THREE.Mesh(g, gruta());
    m.updateMatrixWorld(true);
    return m;
  };
  const LZ = Z1 - Z0;
  const LX = X1 - X0;
  const pe = (y: number) => 0.45 + 0.55 * ss(0.2, 1.6, y); // (rente ao chão a rocha sai menos)
  // o oeste (u: do sul para o norte)
  const zW = (a: number) => Z1 - a;
  const oeste = folha(V(X0, 0, Z1), V(0, 0, -1), LZ, 14021, (a, y) => {
    const z = zW(a);
    const furo = 1 - 0.3 * (1 - ss(0.8, 1.8, Math.abs(z - o.furo.z)));
    return 0.05 + pende(y, 1.35) * furo + 0.16 * (1 - noCeu(z)) * (1 - ss(0.4, 2.4, y));
  }, (a, y) => pe(y) * (1 - noCeu(zW(a)) * (1 - ss(1.95, 3.0, y)) * 0.85) * Math.min(1, a / 0.5 + 0.2));
  // o norte
  const norte = folha(V(X0, 0, Z0), V(1, 0, 0), LX, 14022, (_a, y) => 0.05 + pende(y, 1.25), (_a, y) => pe(y) * (1 - (1 - ss(1.95, 3.0, y)) * 0.85));
  // o leste (u: do norte para o sul), com as duas bocas e a escada
  const boca = (z: number, y: number) => {
    // 0 dentro das bocas e onde se anda rente à parede; 1 longe
    const a = Math.max(ss(1.35, 2.3, Math.abs(z - o.entrada.z)), ss(o.entrada.y + 2.95, o.entrada.y + 4.0, y));
    const b = Math.max(z > o.saida.z ? 0 : ss(1.3, 2.1, o.saida.z - z), ss(2.95, 3.9, y));
    const esc = Math.max(z > -8.0 ? 1 : 0, ss(3.3, 4.6, y));
    return a * b * esc;
  };
  const leste = folha(V(X1, 0, Z0), V(0, 0, 1), LZ, 14023, (a, y) => {
    const k = boca(Z0 + a, y);
    return 0.02 + k * (pende(y, 1.15) + 0.14 * (1 - ss(0.4, 2.4, y)));
  }, (a, y) => pe(y) * boca(Z0 + a, y), (p) => (Math.abs(p.z - o.entrada.z) < 1.3 && p.y > o.entrada.y - 0.2 && p.y < o.entrada.y + 2.95) || (Math.abs(p.z - o.saida.z) < 1.28 && p.y < 2.95));
  // o sul: a parede lavrada fica à vista até 3,4 m; a rocha fecha por cima e desce de leve nos cantos
  const sul = folha(V(X1, 0, Z1), V(-1, 0, 0), LX, 14024, (_a, y) => 0.06 + 0.95 * ss(3.2, H + 0.4, y), (_a, y) => ss(3.2, 4.0, y), undefined, 3.2);
  const casca = [oeste, norte, leste, sul];
  // (o ponto da rocha e a normal dela, olhando do meio da gruta: onde o cristal nasce)
  const ray = new THREE.Raycaster();
  const naRocha = (de: THREE.Vector3, dir: THREE.Vector3) => {
    ray.set(de, dir.normalize());
    ray.far = 12;
    const h = ray.intersectObjects(casca, false)[0];
    return h ? { p: h.point, n: h.face!.normal.clone() } : null;
  };

  // ══ 2 · A VEIA e os cachos: do alto do fundo, pela parede oeste, até a poça; a volta por cima do fundo; o leste, no alto; o lustre ══
  const brota = (de: THREE.Vector3, dir: THREE.Vector3, tam: number, q: number, abre = 0.65) => {
    const h = naRocha(de, dir);
    if (!h) return null;
    lf.cacho(h.p.clone().addScaledVector(h.n, -0.05), h.n.clone().addScaledVector(dir, -0.6).normalize(), tam, { quantos: q, abre });
    return h;
  };
  const veia = (pts: [THREE.Vector3, THREE.Vector3][], tams: number[]) => {
    let ant: { p: THREE.Vector3; n: THREE.Vector3 } | null = null;
    pts.forEach(([de, dir], i) => {
      const h = tams[i] > 0 ? brota(de, dir, tams[i], tams[i] > 0.7 ? 7 : tams[i] > 0.4 ? 6 : 4) : naRocha(de, dir);
      if (h && ant) lf.crosta(ant.p.clone().addScaledVector(ant.n, 0.01), h.p.clone().addScaledVector(h.n, 0.01), h.n, { tam: 0.15, passo: 0.13, falhas: 0.15 });
      ant = h;
    });
  };
  const W = V(-1, 0, 0);
  veia(
    [[-11.0, 6.3], [-10.3, 5.7], [-9.5, 5.35], [-8.8, 4.5], [-8.1, 4.15], [-7.5, 3.3], [-6.9, 2.75], [-6.3, 2.2], [-5.9, 1.3], [-5.4, 0.75]].map(([z, y]) => [V(-0.2, y, z), W.clone()]),
    [0.55, 0.85, 0.4, 0.95, 0.5, 0.8, 0.42, 0.72, 0.36, 0.5],
  );
  veia([[-3.2, 3.0], [-3.9, 3.7], [-4.7, 4.1], [-5.5, 5.0]].map(([z, y]) => [V(-0.2, y, z), W.clone()]), [0.36, 0.6, 0.34, 0.66]);
  const N = V(0, 0, -1);
  veia([[-2.6, 4.7], [-1.7, 5.3], [-0.8, 5.9], [0.2, 5.75], [1.1, 5.2], [1.9, 4.5], [2.5, 3.6]].map(([x, y]) => [V(x, y, -12.2), N.clone()]), [0.5, 0.8, 0.42, 0.92, 0.45, 0.7, 0.4]);
  const E = V(1, 0, 0);
  veia([[-9.0, 6.2], [-8.0, 5.6], [-7.1, 5.0], [-6.3, 4.2], [-5.0, 4.0]].map(([z, y]) => [V(0.2, y, z), E.clone()]), [0.4, 0.75, 0.38, 0.6, 0.4]);
  // o lustre (o teto, no meio da gruta) e dois menores
  for (const [x, z, t, q] of [[0.75, -5.0, 1.0, 8], [0.35, -5.5, 0.6, 6], [1.2, -4.6, 0.55, 5], [1.05, -5.5, 0.42, 4], [0.5, -10.2, 0.7, 6], [0.95, -9.8, 0.4, 4], [-0.9, -2.9, 0.5, 5]] as const) lf.cacho(V(x, H + 0.12, z), V((rnd() - 0.5) * 0.3, -1, (rnd() - 0.5) * 0.3).normalize(), t, { quantos: q, abre: 0.7 });
  // a beira da poça, do lado da parede: os miúdos que nascem do chão
  for (const [x, z, t] of [[-3.0, -8.25, 0.34], [-3.05, -5.35, 0.46], [-2.6, -4.95, 0.26]] as const) lf.cacho(V(x, 0.0, z), V(0.35, 1, 0.1).normalize(), t, { quantos: 5, abre: 0.6 });
  for (const [a0, a1] of [[1.9, 2.6], [3.5, 4.3]]) lf.crosta(V(POCA.x + Math.cos(a0) * 1.55, 0, POCA.z + Math.sin(a0) * 1.55), V(POCA.x + Math.cos(a1) * 1.55, 0, POCA.z + Math.sin(a1) * 1.55), V(0, 1, 0), { tam: 0.11, passo: 0.12, falhas: 0.25 });
  // o líquido: desce da veia até a poça, e da rocha do leste ao chão
  {
    const a = naRocha(V(-0.2, 2.9, -6.6), W.clone());
    const b = naRocha(V(-0.2, 0.12, -6.7), W.clone());
    if (a && b) lf.fio(a.p.clone().addScaledVector(a.n, 0.05), b.p.clone().addScaledVector(b.n, 0.05), V(1, 0, 0), { w: 0.2 });
  }

  // ══ 3 · A ROCHA SOLTA: a coluna natural do leste, os penedos do chão (longe do caminho e do céu), as pontas do teto ══
  const penedo = (x: number, z: number, w: number, h: number, d: number, seed: number, y0 = -0.12) => {
    const m = new THREE.Mesh(rockMass({ x, y: h / 2 + y0, z, w, h, d, seed, amp: 0.13, round: 0.5, cell: 0.26 }), gruta());
    B.add(m);
    boxes.push({ min: V(x - w / 2 - 0.08, 0, z - d / 2 - 0.08), max: V(x + w / 2 + 0.08, h + y0 + 0.05, z + d / 2 + 0.08) });
    rects.push([x - w / 2 - 0.06, z - d / 2 - 0.06, x + w / 2 + 0.06, z + d / 2 + 0.06, h + y0]);
  };
  penedo(-3.15, -9.75, 1.0, 1.55, 1.1, 14101);
  penedo(-3.1, -4.4, 1.0, 1.05, 1.2, 14102);
  penedo(-2.55, -3.85, 0.55, 0.5, 0.6, 14105);
  penedo(3.05, -13.7, 0.8, 1.3, 1.4, 14103);
  penedo(2.55, -14.3, 0.7, 0.6, 0.6, 14106);
  penedo(-3.05, -1.0, 0.9, 0.75, 1.0, 14104);
  // a coluna: um pé e um alto largos, a cintura fina
  penedo(3.2, -6.1, 1.15, 1.9, 1.3, 14111);
  {
    const alto = new THREE.Mesh(rockMass({ x: 3.3, y: 4.0, z: -6.05, w: 0.95, h: 5.2, d: 1.0, seed: 14112, amp: 0.16, round: 0.3, cell: 0.32 }), gruta());
    B.add(alto);
    const topo = new THREE.Mesh(rockMass({ x: 3.15, y: 7.4, z: -6.1, w: 1.8, h: 2.2, d: 1.9, seed: 14113, amp: 0.18, round: 0.5, cell: 0.36 }), gruta());
    B.add(topo);
    boxes.push({ min: V(2.75, 1.7, -6.65), max: V(X1, H, -5.5) });
  }
  for (const [x, z, h, w, seed] of [[1.9, -4.1, 1.5, 0.75, 14121], [-0.3, -8.9, 1.1, 0.6, 14122], [2.2, -8.8, 1.3, 0.7, 14123], [-0.2, -1.6, 0.9, 0.55, 14124], [-2.3, -11.6, 0.9, 0.6, 14125], [1.6, -13.2, 1.2, 0.65, 14126]] as const) B.add(new THREE.Mesh(estalactite(x, z, H + 0.35, h, seed, w), gruta()));
  for (const m of casca) B.add(m); // (no lote da rocha)
  // a colisão da casca: rente ao chão um palmo (só onde não é o céu, a escada nem as bocas); no alto, mais
  const faixa = (x0: number, z0: number, x1: number, z1: number, fora: number, dir: 'x+' | 'x-') => {
    rects.push(dir === 'x+' ? [x0, z0, x0 + fora, z1] : [x1 - fora, z0, x1, z1]);
    boxes.push({ min: V(dir === 'x+' ? x0 : x1 - fora - 0.12, 0, z0), max: V(dir === 'x+' ? x0 + fora + 0.12 : x1, 2.6, z1) });
  };
  faixa(X0, -10.2, X0, Z1, 0.34, 'x+');
  faixa(X1, -7.9, X1, -3.5, 0.34, 'x-');
  boxes.push(
    { min: V(X0, 0, Z0), max: V(X0 + 0.16, 2.0, -10.2) },
    { min: V(X0, 0, Z0), max: V(X1, 2.0, Z0 + 0.16) },
    { min: V(X0, 2.0, Z0), max: V(X0 + 0.62, 4.2, Z1) },
    { min: V(X0, 2.0, Z0), max: V(X1, 4.2, Z0 + 0.62) },
    { min: V(X0, 4.2, Z0), max: V(X0 + 1.0, H, Z1) },
    { min: V(X0, 4.2, Z0), max: V(X1, H, Z0 + 1.0) },
    { min: V(X1 - 0.8, 4.6, Z0), max: V(X1, H, Z1) },
    { min: V(X0, 3.9, Z1 - 0.5), max: V(X1, H, Z1) },
  );

  // ══ 4 · A LAJE DO CÉU: lisa, escura, inteira; a beira do sul roída, por onde se chega ══
  {
    const k = o.ceu;
    const [xa, xb] = [Math.max(X0 + 0.02, k.x - k.m - 0.14), k.x + k.m + 0.16];
    const [zn, zs] = [Math.max(Z0 + 0.02, k.z - k.m - 0.14), k.z + k.m + 0.22];
    const sh = new THREE.Shape();
    sh.moveTo(xa, -zn);
    sh.lineTo(xb, -zn);
    sh.lineTo(xb, -zs + 0.1);
    for (let i = 1; i < 9; i++) sh.lineTo(xb + ((xa - xb) * i) / 9, -(zs + (i % 2 ? 0.12 : -0.02) + rnd() * 0.1));
    sh.lineTo(xa, -zs + 0.05);
    sh.closePath();
    const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, 0.005, 0);
    const g2 = g.toNonIndexed();
    g.dispose();
    g2.computeVertexNormals();
    uvMetros(g2, 14.3);
    const mat = (M.stone as THREE.MeshLambertMaterial).clone();
    mat.color = new THREE.Color(0x77756e);
    const m = new THREE.Mesh(g2, mat);
    m.receiveShadow = true;
    m.userData.noCollide = true;
    kit.group.add(m);
  }
  // a pedra clara e chata em que a folha caiu (no caminho, para ela se ler de longe)
  {
    const [x, z] = o.folha;
    const g = new THREE.CircleGeometry(0.46, 7).rotateX(-Math.PI / 2).scale(1.15, 1, 0.8).rotateY(0.5).translate(x, 0.007, z).toNonIndexed();
    g.computeVertexNormals();
    uvMetros(g, 14.7);
    const m = new THREE.Mesh(g, M.collar);
    m.userData.noCollide = true;
    B.add(m);
  }

  // ══ 5 · O MUSGO no pé da rocha molhada: em volta da poça, ao pé dos penedos, da coluna e da escada; nunca na laje do céu nem no caminho ══
  {
    const gs: THREE.BufferGeometry[] = [];
    for (const [x, z, t, r] of [[-3.0, -8.7, 1.1, 0.3], [-1.0, -8.35, 0.7, 1.2], [-2.7, -5.0, 1.15, 2.1], [-1.35, -5.05, 0.75, 0.4], [-3.0, -3.0, 0.9, 1.7], [-2.7, -1.75, 0.9, 0.8], [2.75, -7.05, 0.95, 2.6], [2.55, -5.05, 0.85, 0.2], [2.9, -4.2, 0.8, 1.1], [2.55, -12.95, 0.85, 0.9], [1.6, -14.5, 0.9, 2.2], [1.65, -8.6, 0.6, 0.5]] as const) gs.push(new THREE.PlaneGeometry(t, t).rotateX(-Math.PI / 2).rotateY(r).translate(x, 0.011, z));
    const m = mergeInto(gs, musgo());
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    m.renderOrder = 1;
    kit.group.add(m);
  }

  // ══ 6 · A POÇA: um dedo de água fria e clara embaixo do furo, que mostra a pedra e espelha a gruta (no PC, de verdade); as gotas ══
  const agua = superficie(kit, {
    geo: new THREE.PlaneGeometry(POCA.r * 2.1, POCA.r * 2.1).rotateX(-Math.PI / 2).translate(POCA.x, 0.016, POCA.z),
    turb: 0.07,
    scale: 1.7,
    deep: 0x0a2226,
    lit: 0x2f6260,
    env: corLiquido.env,
    f0: 0.24,
    espelha: 1,
    opacidade: 0.86,
    recorte: [POCA.x, POCA.z, POCA.r],
    beam: { x: o.furo.x, z: o.furo.z, r: 0.5, k: 0.35, color: o.frio },
    mirror: { center: V(POCA.x, 0.016, POCA.z), alcance: 6 },
  });
  // a beira: os seixos que a água juntou (a margem se lê de longe)
  for (let k = 0; k < 44; k++) {
    const a = (k / 44) * Math.PI * 2 + (rnd() - 0.5) * 0.1;
    const q = POCA.r * (0.86 + 0.13 * Math.sin(a * 3 + 1.3)) + (rnd() - 0.5) * 0.22;
    const [x, z] = [POCA.x + Math.cos(a) * q, POCA.z + Math.sin(a) * q];
    if (x < X0 + 0.35) continue;
    const t = 0.05 + rnd() * rnd() * 0.16;
    const g = new THREE.IcosahedronGeometry(t, 0).scale(1.2, 0.5, 0.9).rotateY(rnd() * 3).translate(x, t * 0.22, z);
    uvMetros(g, k);
    const m = new THREE.Mesh(g, rnd() < 0.3 ? M.stone : gruta());
    B.add(m);
  }
  kit.zone('water', (x, z) => Math.hypot(x - POCA.x, z - POCA.z) < POCA.r * 0.72);
  const gotas = gotejo(
    kit,
    agua,
    [
      { x: -2.55, z: -7.25, yTop: 3.4, yBot: 0.02, period: 3.7, phase: 0.6 },
      { x: -2.0, z: -6.2, yTop: H - 0.2, yBot: 0.02, period: 5.3, phase: 2.2 },
      { x: -2.7, z: -5.9, yTop: 2.0, yBot: 0.02, period: 6.1, phase: 4.0 },
    ],
    undefined,
    corLiquido.gota,
  );
  kit.fxUpd.push((_dt, t) => {
    agua.update();
    gotas.update(t);
  });

  // ══ 7 · O DESGASTE: da escada ao pé do céu, e da escada à saída ══
  {
    const n0 = kit.group.children.length;
    kit.wear([[2.6, -7.9], [1.6, -6.9], [1.3, -4.6], [2.9, o.saida.z]], 1.0);
    kit.wear([[1.7, -7.6], [0.2, -9.6], [-0.9, -10.9]], 0.95);
    kit.wear([[1.1, -4.2], [-1.6, -1.2]], 0.9);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
  }
}
