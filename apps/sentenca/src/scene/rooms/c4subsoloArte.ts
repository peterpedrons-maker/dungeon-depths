// A ARTE DA s13 «DEBAIXO DO TEMPLO» (cenógrafo, docs/cap4/arte.md §s13): o que é só lugar, e o acabamento das peças da máquina (a FORMA delas; onde
// ficam, quanto pesam e onde se tocam é da sala).
// O LUGAR: o templo inteiro pesa aqui. Quatro PILARES-RAIZ no norte, que se abrem no pé como raiz de árvore; de cada um sai uma VIGA-MESTRA de pedra que
// atravessa a sala inteira por cima da cabeça até a parede sul. Entre os pilares, ARCOS CEGOS tapados com a obra mais antiga (as pedras mais grossas, a
// parede que já estava ali e acaba em degrau); na parede sul, arcos de descarga embutidos na cantaria. A água fria desce pelas juntas dos arcos cegos,
// seca em cristal e molha o pé. De tempo em tempo, o pó cai das juntas da viga: sempre dos três mesmos pontos, IGUAIS e SIMÉTRICOS em volta do meio (a
// viga nunca diz para que lado pende).
// A MÁQUINA é a única pedra clara: a viga é uma pedra só (sem junta: junta e corte da régua se confundiam), os cortes são fundos e largos, e as cintas dos
// ganchos deixam o corte à vista no meio. Os tambores têm caneluras (são fustes do templo). O FARDO é amarrado de verdade: a corda dá a volta inteira nas
// três pedras, encostada nelas, e sobe até a argola; nada atravessa nada.
// Nada aqui é casa: nenhum tambor solto, nada pendurado além do que é da máquina, nenhum prato; o cristal fica a 1,5 m das casas.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { blocoGeo, caixaM, entulho, topoPartido, uvCilindro, uvMetros, vara, type C4Mats } from './c4kit';
import { rockSheet } from '../rocha';
import { criaLuzFria } from '../luzfria';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ══ AS PEÇAS DA MÁQUINA ══
// O TAMBOR CANELADO: um pedaço de fuste (a faixa lisa no pé e no alto, as caneluras no meio), o raio e a altura de sempre
export function tamborCanelado(M: C4Mats, r: number, h: number) {
  const N = r > 0.35 ? 18 : 14; // (as caneluras: a mesma largura na grossa e na fina)
  const fundo = 0.032;
  const S = N * 2;
  const pf: [number, number, boolean][] = [
    [r - 0.035, 0, false],
    [r, 0.035, false],
    [r, 0.13, false],
    [r - 0.012, 0.16, true],
    [r - 0.012, h - 0.16, true],
    [r, h - 0.13, false],
    [r, h - 0.035, false],
    [r - 0.035, h, false],
  ];
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  pf.forEach(([rr, y, can]) => {
    for (let i = 0; i <= S; i++) {
      const a = (i / S) * Math.PI * 2;
      const q = rr - (can && i % 2 ? fundo : 0);
      pos.push(Math.cos(a) * q, y - h / 2, Math.sin(a) * q);
      uv.push(i / S, y / h);
    }
  });
  for (let j = 0; j + 1 < pf.length; j++)
    for (let i = 0; i < S; i++) {
      const a = j * (S + 1) + i;
      idx.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2);
    }
  const g0 = new THREE.BufferGeometry();
  g0.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g0.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g0.setIndex(idx);
  uvCilindro(g0, r, h, r * 31);
  const g1 = g0.toNonIndexed();
  g0.dispose();
  g1.computeVertexNormals(); // (as faces chapadas: cada canelura pega a luz de um lado)
  const tampas = [-1, 1].map((s) => {
    const t = new THREE.CircleGeometry(r - 0.035, S).rotateX((-s * Math.PI) / 2).translate(0, (s * h) / 2, 0).toNonIndexed();
    return uvMetros(t, r * 17 + s);
  });
  const all = [g1, ...tampas];
  const n = all.reduce((k, g) => k + g.attributes.position.count, 0);
  const out = new THREE.BufferGeometry();
  for (const [nome, tam] of [['position', 3], ['normal', 3], ['uv', 2]] as const) {
    const arr = new Float32Array(n * tam);
    let o = 0;
    for (const g of all) {
      arr.set(g.attributes[nome].array as Float32Array, o);
      o += g.attributes[nome].array.length;
    }
    out.setAttribute(nome, new THREE.BufferAttribute(arr, tam));
  }
  all.forEach((g) => g.dispose());
  const m = new THREE.Mesh(out, M.stone);
  m.castShadow = true;
  const g = new THREE.Group();
  g.add(m);
  return g;
}

let cordaM: THREE.MeshLambertMaterial | null = null;
export const corda = () => (cordaM ??= new THREE.MeshLambertMaterial({ color: 0x8c6a3c }));
// a CORDA que passa por uma lista de pontos (fechada ou não)
function laco(B: Batch, pts: THREE.Vector3[], fecha: boolean, w = 0.05) {
  for (let i = 0; i + (fecha ? 0 : 1) < pts.length; i++) vara(B, corda(), pts[i], pts[(i + 1) % pts.length], w);
}
// AS AMARRAS DO FARDO: três pedras deitadas ao longo de z, de raio r e centros `c` (duas embaixo, uma em cima). Duas voltas de corda encostadas nelas
// (os trechos retos e os arcos em volta de cada pedra), o nó em cima, e as duas pernas que sobem até a argola (y 0 do grupo)
export function amarrasFardo(B: Batch, M: C4Mats, r: number, c: [number, number][]) {
  const e = r + 0.024;
  const [A, D, T] = c; // (esquerda, direita, alto)
  const cx = 0;
  const volta: [number, number][] = [];
  // no sentido: embaixo da esquerda (-90°) → embaixo da direita → o lado → o alto → o lado → a esquerda
  const arco = (o: [number, number], a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
      volta.push([o[0] + Math.cos(a) * e, o[1] + Math.sin(a) * e]);
    }
  };
  arco(D, -90, 30, 6);
  arco(T, 30, 150, 6);
  arco(A, 150, 270, 6);
  for (const z of [-0.52, 0.52])
    for (const dz of [-0.03, 0.03]) laco(B, volta.map(([x, y]) => V(x + cx, y, z + dz)), true, 0.046);
  // o nó no alto de cada volta e as pernas até a argola
  const yt = T[1] + e;
  for (const z of [-0.52, 0.52]) {
    const no = new THREE.Mesh(caixaM(0.13, 0.085, 0.15, 3), corda());
    no.position.set(0, yt + 0.02, z);
    B.add(no);
    for (const dx of [-0.028, 0.028]) vara(B, corda(), V(dx, yt + 0.03, z), V(dx * 0.4, -0.075, Math.sign(z) * 0.05), 0.036);
  }
  // o topo da amarra passa dentro da argola
  vara(B, corda(), V(0, -0.075, -0.07), V(0, -0.075, 0.07), 0.05);
  void M;
}
// O GANCHO embaixo da viga: a chapa cravada, o olhal e a argola; e a CINTA, em duas tiras que deixam o corte da régua à vista
export function ganchoViga(B: Batch, M: C4Mats, x: number, y0: number, y1: number, z: number, larg: number) {
  const h = y1 - y0;
  for (const s of [-1, 1]) {
    const cx = x + s * 0.115;
    for (const [w, hh, d, y, dz] of [[0.075, 0.022, larg + 0.05, y0 - 0.011, 0], [0.075, 0.022, larg + 0.05, y1 + 0.011, 0], [0.075, h, 0.025, (y0 + y1) / 2, larg / 2 + 0.0125], [0.075, h, 0.025, (y0 + y1) / 2, -larg / 2 - 0.0125]]) B.add(em(new THREE.BoxGeometry(w, hh, d), M.iron, cx, y, z + dz));
    for (const dz of [-1, 1]) for (const yy of [y0 + 0.07, y1 - 0.07]) B.add(em(new THREE.BoxGeometry(0.036, 0.036, 0.02), M.chain, cx, yy, z + dz * (larg / 2 + 0.032)));
  }
  B.add(em(new THREE.BoxGeometry(0.32, 0.03, 0.2), M.iron, x, y0 - 0.03, z)); // a chapa entre as duas tiras
  B.add(em(new THREE.TorusGeometry(0.075, 0.021, 6, 14), M.iron, x, y0 - 0.075, z));
}
const em = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};

// ══ O PÓ QUE CAI das juntas: `fontes` (x, z, do alto y0 até y1); um punhado de grãos por vez, os três pontos JUNTOS e iguais. Um desenho ══
export function poQueCai(kit: Kit, fontes: [number, number, number, number][]) {
  const N = 34;
  const n = fontes.length * N;
  const arr = new Float32Array(n * 3);
  let s = 13907;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const g = Array.from({ length: N }, () => [r(), r() - 0.5, r() - 0.5, 0.6 + r() * 0.5]);
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb4a88e, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8, depthWrite: false, fog: true }));
  pts.frustumCulled = false;
  pts.userData.noPlan = pts.userData.noCollide = true;
  kit.group.add(pts);
  const VOLTA = 9.5; // (s) entre um punhado e outro
  kit.fxUpd.push((_dt, t) => {
    const u = t % VOLTA;
    pts.visible = u < 4.2;
    if (!pts.visible) return;
    fontes.forEach(([x, z, y0, y1], f) =>
      g.forEach(([a, dx, dz, v], i) => {
        const tt = u - a * 2.2;
        const cai = tt < 0 ? 0 : 0.35 * tt * tt * v * 3 + 0.25 * tt; // (o pó: mais devagar que a pedra)
        const y = y0 - cai;
        const o = (f * N + i) * 3;
        arr[o] = x + dx * (0.12 + cai * 0.12);
        arr[o + 1] = tt < 0 || y < y1 ? -50 : y;
        arr[o + 2] = z + dz * (0.12 + cai * 0.12);
      }),
    );
    geo.attributes.position.needsUpdate = true;
  });
}

export interface ArteSubsolo {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  BY: number; // o alto do banco
  banco: { x0: number; z0: number; lx0: number; lz0: number };
  muro: { x0: number; x1: number; vao: number[]; h: number };
  pil: number[]; // o x dos quatro pilares do norte
  furo: { x: number; z: number; r: number };
  casas: [number, number, number, number][]; // (longe)
  escada: { x0: number; z0: number };
}
export function arteSubsolo(o: ArteSubsolo) {
  const { kit, B, M, boxes, rects, H, BY } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  const MU = o.muro;
  const peca = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = false) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };
  // UM ARCO numa parede: aduelas (n) em volta de (a, y) com o raio r e a altura `e`, saindo `prof` da face; `eixo` = para onde a parede corre
  const arco = (eixo: 'x' | 'z', a: number, y: number, face: number, dir: number, r: number, e: number, prof: number, n: number, mat: THREE.Material, achata = 1) => {
    for (let k = 0; k < n; k++) {
      const chave = k === (n - 1) / 2;
      const t0 = Math.PI * (1 - k / n) - 0.006;
      const t1 = Math.PI * (1 - (k + 1) / n) + 0.006;
      const r1 = r + e * (chave ? 1.25 : 1);
      const sh = new THREE.Shape();
      sh.moveTo(Math.cos(t0) * r, Math.sin(t0) * r * achata);
      sh.lineTo(Math.cos(t0) * r1, Math.sin(t0) * (r * achata + r1 - r));
      sh.lineTo(Math.cos(t1) * r1, Math.sin(t1) * (r * achata + r1 - r));
      sh.lineTo(Math.cos(t1) * r, Math.sin(t1) * r * achata);
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: prof + (k % 2) * 0.015 + (chave ? 0.04 : 0), bevelEnabled: false });
      uvMetros(g, 300 + k * 7 + Math.round(a * 3));
      if (eixo === 'x') g.rotateY(dir > 0 ? 0 : Math.PI).translate(a, y, face);
      else g.rotateY((dir * Math.PI) / 2).translate(face, y, a);
      B.add(new THREE.Mesh(g, mat));
    }
  };

  // ══ 1 · OS PILARES-RAIZ: o pé que se abre em três degraus tortos, a cinta a meia altura; em cima do ábaco, a VIGA-MESTRA de parede a parede ══
  for (const [i, x] of o.pil.entries()) {
    peca(M.dressed, x - 0.87, 0.4, Z0, x + 0.87, 0.86, Z0 + 1.1);
    peca(M.dressed, x - 0.82, 0.86, Z0, x + 0.82, 1.18, Z0 + 1.05);
    // a sapata: o bloco cru em que ele nasce, maior que o plinto (só na frente: rente ao chão, um degrau)
    const b = new THREE.Mesh(blocoGeo(2.02, 0.17, 0.5, 1310 + i), M.stone);
    b.position.set(x + (i % 2 ? 0.05 : -0.04), 0.06, Z0 + 1.2);
    b.rotation.y = (i % 2 ? 1 : -1) * 0.025;
    B.add(b);
    // a viga-mestra: a pedra que carrega o templo, com o berço em cima do pilar e a mísula na parede sul
    const zs = Z1;
    peca(M.dressed, x - 0.52, 6.95, Z0 + 0.7, x + 0.52, H + 0.02, zs);
    peca(M.dressed, x - 0.6, 6.7, Z0 + 0.7, x + 0.6, 6.95, Z0 + 1.7);
    peca(M.dressed, x - 0.55, 6.35, Z0 + 0.7, x + 0.55, 6.7, Z0 + 1.35);
    peca(M.dressed, x - 0.6, 6.62, zs - 0.95, x + 0.6, 6.95, zs);
    peca(M.dressed, x - 0.52, 6.22, zs - 0.6, x + 0.52, 6.62, zs);
    peca(M.dressed, x - 0.42, 5.85, zs - 0.3, x + 0.42, 6.22, zs);
  }

  // ══ 2 · OS ARCOS CEGOS entre os pilares: o arco grosso, o canto cheio até a parede de cima, e por trás a OBRA ANTIGA, que acaba em degrau ══
  const vaos: [number, number][] = [];
  for (let i = 0; i + 1 < o.pil.length; i++) vaos.push([o.pil[i] + 0.75, o.pil[i + 1] - 0.75]);
  for (const [i, [a, b]] of vaos.entries()) {
    const c = (a + b) / 2;
    const r = (b - a) / 2 - 0.42;
    const y = 5.17 - r * 0.92 - 0.44;
    for (const s of [-1, 1]) {
      // o canto (o que o arco segura), e a imposta
      const sh = new THREE.Shape();
      const R = r + 0.2;
      const lado = s > 0 ? b : a;
      sh.moveTo(lado, y);
      sh.lineTo(lado, 5.2);
      sh.lineTo(c, 5.2);
      for (let k = 0; k <= 9; k++) sh.lineTo(c + s * R * Math.sin((k / 9) * (Math.PI / 2)), y + R * 0.92 * Math.cos((k / 9) * (Math.PI / 2)));
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: false }).translate(0, 0, Z0 + 0.12);
      uvMetros(g, 340 + i);
      B.add(new THREE.Mesh(g, M.dressed));
      const l0 = s > 0 ? c + r : a;
      const l1 = s > 0 ? b : c - r;
      peca(M.dressed, Math.min(l0, l1), 0, Z0, Math.max(l0, l1), y - 0.2, Z0 + 0.62, true);
      peca(M.collar, Math.min(l0, l1) - 0.05, y - 0.2, Z0, Math.max(l0, l1) + 0.05, y, Z0 + 0.76);
    }
    arco('x', c, y, Z0 + 0.1, 1, r, 0.42, 0.68, 9, M.collar, 0.92);
    boxes.push({ min: V(a, y + r * 0.8, Z0), max: V(b, 5.2, Z0 + 0.8) });
    // a obra antiga: as fiadas grossas, a parede quebrada em degrau; atrás dela, a rocha
    const alto = [[3, 4, 4, 5, 4, 3], [5, 5, 4, 3, 3, 2], [2, 3, 5, 5, 6, 5]][i];
    topoPartido(B, M.stone, { eixo: 'x', a0: c - r, a1: c + r, c: Z0 + 0.17, prof: 0.3 + (i % 2) * 0.05, y0: 0, fiada: 0.56, bloco: 0.86, alto: (t) => alto[Math.min(5, Math.floor(t * 6))] });
    boxes.push({ min: V(c - r, 0, Z0), max: V(c + r, 3.4, Z0 + 0.36) });
    rects.push([c - r, Z0, c + r, Z0 + 0.36]);
  }

  // ══ 3 · A PAREDE SUL (em cima do banco): os arcos de descarga embutidos na cantaria e a cornija por onde a carga passa ══
  for (const x of [-2.5, 1.7, 5.9]) arco('x', x, 3.55, Z1 + 0.02, -1, 1.25, 0.36, 0.09, 11, M.collar);
  for (const [x0, x1] of [[MU.x1, 10.4]]) {
    peca(M.dressed, x0, 5.45, Z1 - 0.14, x1, 5.68, Z1);
    peca(M.collar, x0, 5.68, Z1 - 0.22, x1, 5.8, Z1);
  }
  // a testa do banco: a cornija embaixo da beira (vista do chão, na sombra da viga)
  peca(M.collar, o.banco.x0, BY - 0.17, o.banco.z0 - 0.07, o.banco.lx0, BY - 0.03, o.banco.z0);

  // ══ 4 · O MURO do vestíbulo: o arco de descarga em cima da passagem, dos dois lados (a verga não carrega sozinha), e a cinta do alto ══
  const zv = (MU.vao[0] + MU.vao[1]) / 2;
  for (const [face, dir] of [[MU.x1, 1], [MU.x0, -1]] as const) {
    arco('z', zv, MU.h + 0.34, face - dir * 0.02, dir, 0.72, 0.3, 0.11, 9, M.collar, 0.62);
    B.stone(0.2, 0.26, Z1 - Z0, M.dressed, face + dir * 0.1, 5.58, (Z0 + Z1) / 2);
    boxes.push({ min: V(Math.min(face, face + dir * 0.2), 5.45, Z0), max: V(Math.max(face, face + dir * 0.2), 5.71, Z1) });
  }

  // ══ 5 · A ROCHA onde o templo não chegou: o leste em cima da entrada, o canto nordeste, e o vestíbulo por cima de 3,4 m ══
  {
    const folha = (origin: THREE.Vector3, u: THREE.Vector3, lu: number, lv: number, seed: number, skip?: (p: THREE.Vector3) => boolean, sai = 0.05) =>
      B.add(new THREE.Mesh(rockSheet({ origin, u, v: V(0, 1, 0), lu, lv, cell: 0.8, amp: 0.26, freq: 0.6, seed, bulge: (_a, t) => sai + 0.05 * Math.sin(t * 1.4), pin: (a, t) => Math.min(1, a / 0.6, (lu - a) / 0.6, t / 0.5, (lv - t) / 0.5), skip }), M.rock));
    folha(V(X1, BY + 3.1, Z0), V(0, 0, 1), Z1 - Z0, H - BY - 3.1, 13811);
    folha(V(8.8, 2.6, Z0), V(1, 0, 0), X1 - 8.8, H - 2.6, 13812);
    folha(V(X0, 3.4, Z1), V(0, 0, -1), Z1 - Z0, H - 3.4, 13813);
    folha(V(X0, 2.4, Z0), V(1, 0, 0), MU.x0 - X0, H - 2.4, 13814, undefined, 0.16);
    folha(V(MU.x0, 2.4, Z1), V(-1, 0, 0), MU.x0 - X0, H - 2.4, 13815, undefined, 0.24);
    boxes.push(
      { min: V(X1 - 0.38, BY + 3.1, Z0), max: V(X1, H, Z1) },
      { min: V(8.8, 2.55, Z0), max: V(X1, H, Z0 + 0.4) },
      { min: V(X0, 3.4, Z0), max: V(X0 + 0.38, H, Z1) },
      { min: V(X0, 2.35, Z0), max: V(MU.x0, H, Z0 + 0.5) },
      { min: V(X0, 2.35, Z1 - 0.58), max: V(MU.x0, H, Z1) },
    );
  }

  // ══ 6 · A OBRA QUE FICOU: os blocos do conserto que ninguém acabou, na boca do arco do meio e no canto do vestíbulo; as escoras ══
  {
    const cubo = (w: number, h: number, d: number, x: number, y: number, z: number, ry: number, seed: number) => {
      const m = new THREE.Mesh(blocoGeo(w, h, d, seed), M.dressed);
      m.position.set(x, y + h / 2, z);
      m.rotation.y = ry;
      B.add(m);
    };
    // as duas escoras de madeira no 1º arco cego (a obra antiga cedeu ali), com as cunhas no pé
    const [a, b] = vaos[0];
    const c = (a + b) / 2;
    for (const s of [-1, 1]) {
      vara(B, M.woodV, V(c + s * 0.62, 0.08, Z0 + 0.95), V(c + s * 0.3, 2.9, Z0 + 0.46), 0.15);
      const q = new THREE.Mesh(caixaM(0.4, 0.09, 0.32, 5), M.wood);
      q.position.set(c + s * 0.62, 0.045, Z0 + 0.95);
      B.add(q);
      boxes.push({ min: V(c + s * 0.62 - 0.2, 0, Z0 + 0.36), max: V(c + s * 0.62 + 0.2, 1.5, Z0 + 1.12) }, { min: V(c + s * 0.42 - 0.2, 1.4, Z0 + 0.36), max: V(c + s * 0.42 + 0.2, 3.0, Z0 + 0.82) });
    }
    rects.push([c - 0.84, Z0, c + 0.84, Z0 + 1.12]);
    vara(B, M.wood, V(c - 0.62, 2.86, Z0 + 0.44), V(c + 0.62, 2.86, Z0 + 0.44), 0.14);
    // os blocos: no canto sudoeste do vestíbulo
    cubo(0.95, 0.52, 0.6, X0 + 0.62, 0, Z1 - 0.42, 0.06, 1321);
    cubo(0.7, 0.46, 0.55, X0 + 0.55, 0.52, Z1 - 0.4, -0.16, 1323);
    cubo(0.6, 0.42, 0.5, X0 + 1.55, 0, Z1 - 0.4, 0.3, 1325);
    boxes.push({ min: V(X0, 0, Z1 - 0.8), max: V(X0 + 1.15, 0.98, Z1) }, { min: V(X0 + 1.15, 0, Z1 - 0.78), max: V(X0 + 1.95, 0.42, Z1) });
    rects.push([X0, Z1 - 0.8, X0 + 1.95, Z1, 0.98]);
    kit.contact(X0 + 0.9, Z1 - 0.4, 2.3, 1.2);
    // no 3º arco cego: dois blocos caídos da obra antiga, encostados nela
    const [a3, b3] = vaos[2];
    cubo(0.8, 0.44, 0.42, (a3 + b3) / 2 - 0.42, 0, Z0 + 0.62, 0.1, 1327);
    cubo(0.5, 0.36, 0.38, (a3 + b3) / 2 + 0.35, 0, Z0 + 0.6, -0.3, 1329);
    boxes.push({ min: V((a3 + b3) / 2 - 0.88, 0, Z0 + 0.3), max: V((a3 + b3) / 2 + 0.68, 0.45, Z0 + 0.88) });
    rects.push([(a3 + b3) / 2 - 0.88, Z0, (a3 + b3) / 2 + 0.68, Z0 + 0.88, 0.45]);
    entulho(B, M.dressed, 13609, -2.7, Z0 + 1.2, -1.7, Z0 + 1.45, 4, -0.05);
    entulho(B, M.dressed, 13611, X0 + 0.5, Z0 + 0.4, X0 + 1.5, Z0 + 0.8, 5, -0.05);
  }

  // ══ 7 · A ÁGUA FRIA NAS JUNTAS: desce pelos arcos cegos, seca em crosta na beira da obra antiga e molha o pé ══
  const lf = criaLuzFria({ seed: 13501, longe: o.casas });
  {
    const [v1, v2, v3] = vaos.map(([a, b]) => (a + b) / 2);
    lf.fio(V(v2 + 0.35, 3.9, Z0 + 0.03), V(v2 + 0.5, 1.7, Z0 + 0.03), V(0, 0, 1), { w: 0.16 });
    lf.fio(V(v2 + 0.5, 1.68, Z0 + 0.36), V(v2 + 0.42, 0.05, Z0 + 0.36), V(0, 0, 1), { w: 0.15, poca: 0.34, chao: 0.004 });
    lf.fio(V(v3 - 0.5, 3.7, Z0 + 0.03), V(v3 - 0.42, 1.9, Z0 + 0.03), V(0, 0, 1), { w: 0.14 });
    lf.crosta(V(v2 - 0.1, 1.7, Z0 + 0.22), V(v2 + 0.8, 1.7, Z0 + 0.22), V(0, 1, 0.3), { tam: 0.13, passo: 0.16, falhas: 0.2 });
    lf.crosta(V(v3 - 0.85, 1.69, Z0 + 0.2), V(v3 - 0.2, 1.69, Z0 + 0.2), V(0, 1, 0.3), { tam: 0.12, passo: 0.18 });
    lf.cacho(V(v2 + 0.3, 4.0, Z0 + 0.06), V(0, -0.2, 1), 0.42, { quantos: 4 });
    lf.cacho(V(v3 - 0.55, 3.85, Z0 + 0.06), V(0, -0.2, 1), 0.36, { quantos: 4 });
    lf.cacho(V(v1 + 0.75, 3.6, Z0 + 0.06), V(-0.2, -0.2, 1), 0.3, { quantos: 3 });
    // no teto, entre as vigas-mestras: de onde a luz fria vem
    lf.cacho(V(5.9, H + 0.05, -7.4), V(0, -1, 0), 0.85, { quantos: 7, abre: 0.6 });
    lf.cacho(V(5.2, H + 0.05, -6.6), V(0, -1, 0), 0.4, { quantos: 4, abre: 0.6 });
    lf.cacho(V(-2.5, H + 0.05, -7.0), V(0, -1, 0), 0.62, { quantos: 6, abre: 0.6 });
    lf.cacho(V(10.3, H + 0.05, -8.4), V(0, -1, 0), 0.45, { quantos: 4 });
    // a boca do poço do furo
    lf.crosta(V(o.furo.x - o.furo.r - 0.34, H, o.furo.z - 0.3), V(o.furo.x + 0.1, H, o.furo.z - o.furo.r - 0.36), V(0, -1, 0), { tam: 0.08 });
    for (const [x, y] of [[v1 + 0.4, 0.9], [v2 + 0.45, 0.8], [v3 - 0.4, 0.9]]) kit.damp(x, y, Z0 + 0.38, 0, 1, 1.5).userData.merge = true;
    for (const [x, z] of [[v2 + 0.45, Z0 + 0.8]]) {
      const d = kit.damp(x, 0.012, z, 0, 0, 1.7);
      d.rotation.set(-Math.PI / 2, 0, 0.6);
      d.userData.merge = true;
    }
    kit.moss(o.furo.x - 1.55, 0.35, Z1 - 0.62, 0, -1, 0.8).userData.merge = true;
  }

  // ══ 8 · O DESGASTE: o banco (da entrada, ao lado da viga, até a ponta), a escada, o chão do norte, o vestíbulo ══
  {
    const n0 = kit.group.children.length;
    const yb = BY + 0.006;
    kit.wear([[X1 - 0.2, -6], [11.35, -5.6], [11.3, -1.9]], 1.0, yb);
    kit.wear([[11.2, -1.75], [o.banco.x0 + 0.6, -1.75]], 1.1, yb);
    kit.wear([[11.3, o.escada.z0 - 0.3], [9.4, -8.6], [-3.6, -8.4]], 1.25);
    kit.wear([[-6.9, zv], [-9.2, -5.6], [X0 + 0.6, -7]], 1.1);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
  }
  return lf;
}
