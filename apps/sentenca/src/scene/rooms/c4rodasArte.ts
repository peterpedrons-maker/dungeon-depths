// A ARTE DA s16 «CÉU PEQUENO» (cenógrafo, docs/cap4/arte.md §s16): o lugar, e a FORMA das peças da máquina (onde ficam, para que lado viram e quem
// encosta em quem é da sala e da regra).
// O LUGAR: a última galeria, comprida. Na parede oeste, uma fila de JANELAS TAPADAS: alguém quis janela aqui, e a Casa mandou fechar com pedra. A única
// luz do céu é o furo, o menor dos seis. Na leste, a máquina num quadro de cantaria: as travessas de ferro em que os eixos estão cravados.
// O QUE SE LÊ DO OUTRO LADO DA GALERIA (8 m):
//  · a roda de PEDRA é um disco cheio, com quatro furos redondos e um aro; a de MADEIRA é outra silhueta: quatro raios largos, vãos abertos, a cor quente e a
//    cruz de ferro (é a que queima);
//  · as PRESAS têm a face de ferro; as que puxam um cabo têm o tambor e, em volta dele, a SETA chata e clara (não vira com a roda);
//  · a do grampo está entre as mandíbulas da GARRA, com a barra e o cadeado;
//  · o eixo VAGO é um pino de ponta clara no escuro.
// OS DENTES encaixam: doze, a altura do dente menor que a folga (raio de fora 0,555 e de dentro 0,435, eixos a 1 m), a vizinha virada meio dente.
// NADA SE ATRAVESSA: as rodas, os tambores, as setas e os cabos ficam em planos diferentes (a tabela em `PLANO`); cada cabo sai do lado do tambor para
// onde a roda o enrola, corre na garganta das polias e entra na peça que puxa.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { arcoAduelas, blocoGeo, uvMetros, vara, type C4Mats } from './c4kit';
import { rockSheet } from '../rocha';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// (a corda, clara: a do prato tem de se ver do outro lado da galeria)
let cordaM: THREE.MeshLambertMaterial | null = null;
const corda = () => (cordaM ??= new THREE.MeshLambertMaterial({ color: 0xd0a05c, emissive: 0x2a1c0c }));
const junta = (gs: THREE.BufferGeometry[]) => {
  const l = gs.map((q) => {
    const n = q.index ? q.toNonIndexed() : q;
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
    return n;
  });
  return mergeGeometries(l)!;
};
// as distâncias ao plano do meio das rodas, para o lado de quem olha (o oeste): nada ocupa o plano do outro
const PLANO = { face: 0.125, placa: 0.14, seta: 0.165, tambor: [0.14, 0.29], cabo: 0.21 };

// ══ AS RODAS ══ (o eixo em x, quem olha está a oeste; `r`, `dentes` e `esp` são da sala)
function dentada(r: number, n: number, furos: (s: THREE.Shape) => void) {
  const s = new THREE.Shape();
  const ro = r + 0.055;
  const ri = r - 0.065;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const w = Math.PI / n;
    for (const [i, [q, t]] of ([[ri, a - w * 0.6], [r + 0.02, a - w * 0.42], [ro, a - w * 0.24], [ro, a + w * 0.24], [r + 0.02, a + w * 0.42], [ri, a + w * 0.6]] as const).entries()) {
      const [x, y] = [Math.cos(t) * q, Math.sin(t) * q];
      if (k === 0 && i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
  }
  s.closePath();
  furos(s);
  return s;
}
const deita = (g: THREE.BufferGeometry, seed: number) => uvMetros(g.rotateY(-Math.PI / 2), seed); // (o eixo em x)
const disco = (r: number, h: number, x: number, seg = 16) => new THREE.CylinderGeometry(r, r, h, seg).rotateZ(Math.PI / 2).translate(x, 0, 0);
export function rodasArte(M: C4Mats, RD: { r: number; dentes: number; esp: number }) {
  const he = RD.esp / 2;
  const mad = M.wood.clone(); // (a madeira das rodas: mais quente e mais clara que a das vigas; de longe tem de se ler que não é pedra)
  mad.color.setHex(0xffb878);
  // a de pedra: quatro furos redondos; o aro em relevo e o cubo
  const cheia = dentada(RD.r, RD.dentes, (s) => {
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      s.holes.push(new THREE.Path().absarc(Math.cos(a) * 0.235, Math.sin(a) * 0.235, 0.075, 0, Math.PI * 2, true) as unknown as THREE.Path);
    }
  });
  const aro = new THREE.Shape().absarc(0, 0, 0.4, 0, Math.PI * 2, false) as unknown as THREE.Shape;
  aro.holes.push(new THREE.Path().absarc(0, 0, 0.345, 0, Math.PI * 2, true) as unknown as THREE.Path);
  const pedraG = junta([
    deita(new THREE.ExtrudeGeometry(cheia, { depth: RD.esp, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -he), 5),
    deita(new THREE.ExtrudeGeometry(aro, { depth: 0.022, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, he), 6),
  ]);
  const cuboG = junta([disco(0.125, RD.esp + 0.05, 0, 10), disco(0.075, RD.esp + 0.09, 0, 8)]);
  // a de madeira: quatro raios largos, os vãos abertos; a cruz de ferro em cima dos raios, com os cravos
  const raiada = dentada(RD.r, RD.dentes, (s) => {
    for (let k = 0; k < 4; k++) {
      const a0 = (k * Math.PI) / 2 + 0.36;
      const a1 = ((k + 1) * Math.PI) / 2 - 0.36;
      const h = new THREE.Path();
      h.absarc(0, 0, 0.335, a0, a1, false);
      h.absarc(0, 0, 0.17, a1 - 0.08, a0 + 0.08, true);
      h.closePath();
      s.holes.push(h);
    }
  });
  const madG = deita(new THREE.ExtrudeGeometry(raiada, { depth: RD.esp, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -he), 7);
  const ferros: THREE.BufferGeometry[] = [disco(0.125, RD.esp + 0.05, 0, 10), disco(0.075, RD.esp + 0.09, 0, 8)];
  for (const a of [0, Math.PI / 2]) {
    ferros.push(new THREE.BoxGeometry(0.018, 0.075, 0.76).translate(-he - 0.009, 0, 0).rotateX(a));
    for (const s of [-1, 1]) ferros.push(new THREE.BoxGeometry(0.02, 0.04, 0.04).translate(-he - 0.024, 0, s * 0.33).rotateX(a));
  }
  const cruzG = junta(ferros);
  // a presa: a mesma roda de pedra com a face de ferro
  const faceG = junta([disco(0.385, 0.03, -he - 0.006, 20), disco(0.125, RD.esp + 0.03, 0, 10)]);
  const monta = (g1: THREE.BufferGeometry, m1: THREE.Material, g2: THREE.BufferGeometry) => {
    const g = new THREE.Group();
    const a = new THREE.Mesh(g1, m1);
    a.castShadow = true;
    const b = new THREE.Mesh(g2, M.iron);
    b.userData.noShadow = true;
    g.add(a, b);
    return g;
  };
  return { pedra: () => monta(pedraG, M.stone, cuboG), madeira: () => monta(madG, mad, cruzG), presa: () => monta(pedraG, M.stone, faceG) };
}
// AS SETAS (todas num desenho só): um arco chato por cima do tambor, com a ponta para o lado em que a roda vira (`lado` 1 = a ponta para o sul, +z)
export function setasArte(kit: Kit, XR: number, l: { z: number; y: number; lado: number }[]) {
  const gs = l.map(({ z, y, lado }) => {
    const s = new THREE.Shape();
    const [r0, r1] = [0.235, 0.345];
    const fim = -0.12; // (o arco vai de um lado ao outro, por cima, e desce um pouco)
    const n = 14;
    const ang = (k: number) => Math.PI + 0.12 - ((Math.PI + 0.12 - fim) * k) / n;
    for (let k = 0; k <= n; k++) {
      const p = [Math.cos(ang(k)) * r1, Math.sin(ang(k)) * r1] as const;
      if (k) s.lineTo(...p);
      else s.moveTo(...p);
    }
    const m = (r0 + r1) / 2;
    const [ux, uy] = [Math.cos(fim), Math.sin(fim)];
    const [tx, ty] = [Math.sin(fim), -Math.cos(fim)]; // (para onde a seta anda)
    s.lineTo(ux * (r1 + 0.075), uy * (r1 + 0.075));
    s.lineTo(ux * m + tx * 0.2, uy * m + ty * 0.2);
    s.lineTo(ux * (r0 - 0.075), uy * (r0 - 0.075));
    for (let k = n; k >= 0; k--) s.lineTo(Math.cos(ang(k)) * r0, Math.sin(ang(k)) * r0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
    if (lado < 0) {
      g.scale(-1, 1, 1);
      const p = g.attributes.position as THREE.BufferAttribute; // (o espelho vira as faces do avesso: troca-se a ordem)
      for (let i = 0; i < p.count; i += 3) for (let q = 0; q < 3; q++) {
        const t = p.array[(i + 1) * 3 + q];
        p.array[(i + 1) * 3 + q] = p.array[(i + 2) * 3 + q];
        p.array[(i + 2) * 3 + q] = t;
      }
      g.computeVertexNormals();
    }
    return g.rotateY(-Math.PI / 2).translate(XR - PLANO.placa, y, z);
  });
  const m = new THREE.Mesh(junta(gs), new THREE.MeshLambertMaterial({ color: 0xe6dcbc, emissive: 0x4a4434 }));
  m.userData.noCollide = m.userData.noShadow = true;
  kit.group.add(m);
}

// UMA POLIA com a garganta, a forquilha e o tirante até o teto; `eixoX`: ela roda em torno de x (o cabo corre em z). O raio da garganta mais o cabo dá 0,2
export function poliaArte(B: Batch, M: C4Mats, x: number, y: number, z: number, eixoX: boolean, teto: number) {
  const em = (g: THREE.BufferGeometry, mat: THREE.Material) => {
    if (!eixoX) g.rotateY(Math.PI / 2);
    B.add(Object.assign(new THREE.Mesh(g.translate(x, y, z), mat)));
  };
  em(new THREE.CylinderGeometry(0.182, 0.182, 0.06, 14).rotateZ(Math.PI / 2), M.wood);
  for (const s of [-1, 1]) {
    em(new THREE.CylinderGeometry(0.235, 0.235, 0.02, 14).rotateZ(Math.PI / 2).translate(s * 0.036, 0, 0), M.iron);
    em(new THREE.BoxGeometry(0.02, 0.36, 0.07).translate(s * 0.07, 0.13, 0), M.iron);
  }
  em(new THREE.CylinderGeometry(0.03, 0.03, 0.19, 6).rotateZ(Math.PI / 2), M.iron);
  em(new THREE.BoxGeometry(0.17, 0.04, 0.09).translate(0, 0.32, 0), M.iron);
  em(new THREE.BoxGeometry(0.045, Math.max(0.05, teto - y - 0.33), 0.045).translate(0, 0.33 + Math.max(0.05, teto - y - 0.33) / 2, 0), M.iron);
}
// O PRATO: a laje com a cinta de ferro, os quatro olhais e as varas até o anel (a ponta do cabo; o cabo dele, `caboPrato`, estica e encolhe à parte)
export const PRATO_ANEL = 1.9;
export function pratoArte(B: Batch, M: C4Mats, L: number) {
  const h = L / 2;
  const l = new THREE.Mesh(blocoGeo(L - 0.05, 0.14, L - 0.05, 16101), M.stone);
  l.position.y = -0.07;
  B.add(l);
  for (const s of [-1, 1]) {
    B.stone(L, 0.07, 0.03, M.iron, 0, -0.075, s * (h - 0.015));
    B.stone(0.03, 0.07, L - 0.06, M.iron, s * (h - 0.015), -0.075, 0);
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const p = V(a * (h - 0.05), 0.02, b * (h - 0.05));
    B.stone(0.11, 0.05, 0.11, M.iron, p.x, 0.012, p.z);
    vara(B, M.iron, p, V(a * 0.035, PRATO_ANEL - 0.06, b * 0.035), 0.028);
  }
  const an = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 5, 12), M.iron);
  an.position.y = PRATO_ANEL;
  B.add(an);
}
// A CORDA que amarra o prato à parede: três pernas torcidas, o nó no olhal do prato e a volta na argola da parede
export function cordaPrato(B: Batch, a: THREE.Vector3, b: THREE.Vector3) {
  const n = 9;
  const d = b.clone().sub(a).normalize();
  const u = new THREE.Vector3().crossVectors(d, V(0, 0, 1)).normalize();
  const v = new THREE.Vector3().crossVectors(d, u);
  const p = (k: number, q: number) => {
    const t = (k / n) * Math.PI * 3 + (q * Math.PI * 2) / 3;
    return a.clone().lerp(b, k / n).addScaledVector(u, Math.cos(t) * 0.026).addScaledVector(v, Math.sin(t) * 0.026);
  };
  for (let q = 0; q < 3; q++) for (let k = 0; k < n; k++) vara(B, corda(), p(k, q), p(k + 1, q), 0.045);
  for (const [t, r] of [[0.0, 0.09], [0.03, 0.075], [0.97, 0.08], [1.0, 0.095]] as const) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), corda());
    m.position.copy(a.clone().lerp(b, t));
    B.add(m);
  }
}

export interface ArteRodas {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  quadro: { z0: number; z1: number; y0: number; y1: number }; // o vão
  eixos: [number, number][]; // (z, y) de cada um
  XR: number;
  grampo: [number, number];
  patamar: { x0: number; z0: number; z1: number };
  furo: { x: number; z: number };
}
export function arteRodas(o: ArteRodas) {
  const { kit, B, M, boxes, rects, H, XR } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  const q = o.quadro;
  const peca = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = false) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ 1 · O QUADRO: as travessas de ferro em que os eixos estão cravados (cada fileira, uma), as cantoneiras; a cantaria em volta, com a verga e a cornija ══
  const linhas = [...new Set(o.eixos.map(([, y]) => +y.toFixed(3)))];
  for (const y of linhas) B.stone(0.03, 0.11, q.z1 - q.z0, M.iron, X1 - 0.045, y, (q.z0 + q.z1) / 2);
  for (const z of [q.z0 + 0.22, (q.z0 + q.z1) / 2 + 0.25, q.z1 - 0.22]) B.stone(0.025, q.y1 - q.y0, 0.09, M.iron, X1 - 0.035, (q.y0 + q.y1) / 2, z);
  for (const [z, y] of o.eixos) {
    // a ponta do pino, clara (o eixo vago se vê no escuro)
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.05, 0.05, 8).rotateZ(Math.PI / 2).translate(X1 - 0.405, y, z), M.chain);
    m.userData.noCollide = true;
    B.add(m);
  }
  for (const s of [-1, 1]) {
    const z = s < 0 ? q.z0 - 0.52 : q.z1 + 0.52;
    peca(M.dressed, X1 - 0.3, 0, z - 0.34, X1, 6.05, z + 0.34, true);
    peca(M.collar, X1 - 0.38, 0, z - 0.42, X1, 0.28, z + 0.42, true);
    peca(M.collar, X1 - 0.38, 5.75, z - 0.42, X1, 6.05, z + 0.42);
  }
  peca(M.dressed, X1 - 0.34, 6.05, q.z0 - 0.98, X1, 6.32, q.z1 + 0.98);
  peca(M.collar, X1 - 0.44, 6.32, q.z0 - 1.06, X1, 6.44, q.z1 + 1.06);
  peca(M.dressed, X1 - 0.12, q.y1 + 0.18, q.z0 - 0.18, X1, 6.05, q.z1 + 0.18);

  // ══ 2 · A GARRA (a roda do grampo não vira): as mandíbulas com a ponta entre os dentes, a barra, o cadeado; em ferro claro, à frente da roda ══
  {
    const [z, y] = o.grampo;
    const claro = new THREE.MeshLambertMaterial({ color: 0xaeb4c2 }); // (ferro claro e frio: contra a pedra parda, lê-se de longe que esta está presa)
    for (const s of [-1, 1]) {
      B.stone(0.44, 0.13, 0.52, claro, XR - 0.05, y + s * 0.625, z);
      B.stone(0.12, 0.16, 0.12, claro, XR + 0.02, y + s * 0.51, z); // (a ponta que entra no vão do dente)
      B.stone(0.07, 0.52, 0.16, claro, XR - 0.255, y + s * 0.4, z);
      for (const k of [-0.18, 0.18]) B.stone(0.03, 0.05, 0.05, M.iron, XR - 0.285, y + s * 0.625, z + k);
    }
    B.stone(0.06, 0.15, 1.24, claro, XR - 0.315, y, z);
    for (const s of [-1, 1]) B.stone(0.34, 0.2, 0.09, claro, XR - 0.12, y, z + s * 0.6);
    // o cadeado pendurado na barra
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 5, 12).rotateY(Math.PI / 2).translate(XR - 0.37, y - 0.09, z), M.iron);
    B.add(c);
    B.stone(0.07, 0.17, 0.16, M.iron, XR - 0.37, y - 0.22, z);
    // (justa: a barra com o cadeado, e as mandíbulas; uma caixa só tapava a roda de baixo, e o dado que ia para ela batia no vão)
    boxes.push({ min: V(XR - 0.41, y - 0.32, z - 0.65), max: V(X1, y + 0.12, z + 0.65) }, { min: V(XR - 0.3, y - 0.7, z - 0.27), max: V(X1, y + 0.7, z + 0.27) });
  }

  // ══ 3 · A PAREDE OESTE: as janelas tapadas (a sala não tem nenhuma; já teve onde pôr) ══
  const janela = (z: number, r: number, yb: number, yv: number) => {
    arcoAduelas(B, M.collar, { eixo: 'z', a: z, y: yv, face: X0 - 0.03, dir: 1, r, e: 0.3, prof: 0.19, n: 9, seed: Math.round(-z * 10) });
    for (const s of [-1, 1]) peca(M.collar, X0, yb, z + s * (r + 0.13) - 0.13, X0 + 0.16, yv, z + s * (r + 0.13) + 0.13);
    peca(M.collar, X0, yb - 0.17, z - r - 0.36, X0 + 0.26, yb, z + r + 0.36);
    // o que a tapou: blocos crus, um tico para dentro, em fiadas desencontradas
    let y = yb;
    let k = 0;
    while (y < yv + r - 0.05) {
      const h = Math.min(0.42, yv + r - y);
      const w = y < yv ? r : Math.sqrt(Math.max(0.01, r * r - (y + h * 0.35 - yv) ** 2));
      const corta = k % 2 ? -0.25 * r : 0.28 * r;
      for (const [a, b] of [[-w, corta], [corta, w]]) if (b - a > 0.12) B.stone(0.09, h - 0.02, b - a - 0.02, M.stone, X0 + 0.035 + (k % 3) * 0.008, y + h / 2, z + (a + b) / 2);
      y += h;
      k++;
    }
    boxes.push({ min: V(X0, yb - 0.17, z - r - 0.36), max: V(X0 + 0.26, yv + r + 0.4, z + r + 0.36) });
    rects.push([X0, z - r - 0.36, X0 + 0.2, z + r + 0.36, undefined, 0.35]);
  };
  for (const z of [-24.3, -14.6, -10.0, -5.4]) janela(z, 0.78, 1.55, 3.3);

  // ══ 4 · A ROCHA por cima da cantaria: o oeste e o sul acima de 5 m, o norte inteiro acima da cabeça ══
  {
    const folha = (origin: THREE.Vector3, u: THREE.Vector3, lu: number, lv: number, seed: number) =>
      B.add(new THREE.Mesh(rockSheet({ origin, u, v: V(0, 1, 0), lu, lv, cell: 0.85, amp: 0.3, freq: 0.6, seed, bulge: (_a, t) => 0.08 + 0.09 * t, pin: (a, t) => Math.min(1, a / 0.6, (lu - a) / 0.6, t / 0.6, (lv - t) / 0.4 + 0.3) }), M.rock));
    folha(V(X0, 4.9, Z1), V(0, 0, -1), Z1 - Z0, H - 4.8, 16811);
    folha(V(X0, 2.6, Z0), V(1, 0, 0), X1 - X0, H - 2.5, 16812);
    boxes.push({ min: V(X0, 4.9, Z0), max: V(X0 + 0.75, H, Z1) }, { min: V(X0, 2.55, Z0), max: V(X1, H, Z0 + 0.9) });
  }

  // ══ 5 · O FUNDO DO NORTE: o que sobrou de quem montou a máquina (a madeira empilhada, o rolo de corda, o pote da graxa); nenhuma roda ══
  {
    const z = Z0 + 0.5;
    for (const [x, y, k] of [[3.0, 0.14, 0], [3.35, 0.14, 1], [3.7, 0.14, 2], [3.18, 0.4, 3], [3.52, 0.4, 4]] as const) B.stone(0.27, 0.25, 0.8 + (k % 3) * 0.05, M.woodV, x, y, z + 0.02 * k);
    boxes.push({ min: V(2.84, 0, Z0), max: V(3.88, 0.54, Z0 + 1.02) });
    rects.push([2.84, Z0, 3.88, Z0 + 1.02, 0.54]);
    for (let k = 0; k < 3; k++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.26 - k * 0.02, 0.045, 5, 14).rotateX(Math.PI / 2).translate(2.2, 0.05 + k * 0.08, Z0 + 0.7), corda());
      B.add(t);
    }
    boxes.push({ min: V(1.88, 0, Z0 + 0.38), max: V(2.52, 0.28, Z0 + 1.02) });
    rects.push([1.88, Z0 + 0.38, 2.52, Z0 + 1.02, 0.28]);
    const b = new THREE.Mesh(blocoGeo(0.9, 0.5, 0.6, 1621), M.dressed);
    b.position.set(-3.7, 0.24, Z0 + 0.55);
    b.rotation.y = 0.15;
    B.add(b);
    const c = new THREE.Mesh(blocoGeo(0.6, 0.4, 0.5, 1623), M.dressed);
    c.position.set(-2.8, 0.19, Z0 + 0.5);
    c.rotation.y = -0.3;
    B.add(c);
    boxes.push({ min: V(-4.25, 0, Z0), max: V(-2.4, 0.52, Z0 + 0.98) });
    rects.push([-4.25, Z0, -2.4, Z0 + 0.98, 0.52]);
    kit.contact(3.35, Z0 + 0.5, 1.6, 1.4);
    kit.contact(-3.3, Z0 + 0.5, 2.3, 1.3);
  }

  // ══ 6 · O DESGASTE: os degraus → a máquina → o prato; os degraus → a porta; o caminho até a luz do furo ══
  {
    const n0 = kit.group.children.length;
    const zp = (o.patamar.z0 + o.patamar.z1) / 2;
    kit.wear([[X1 - 0.2, zp], [o.patamar.x0 + 0.2, zp]], 1.1, 2.0);
    kit.wear([[-1.1, zp], [-0.8, -8.0], [0.6, -13.6], [1.6, -20.6]], 1.35);
    kit.wear([[-1.4, zp + 0.3], [0.1, Z1 - 0.7]], 1.15);
    kit.wear([[-0.2, -15.0], [o.furo.x + 0.3, o.furo.z + 0.5]], 1.0);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
    for (const [x, z, nx, nz] of [[X0, -17.2, 1, 0], [X0, -7.7, 1, 0], [0.6, Z0, 0, 1]] as const) kit.damp(x, 0.6, z, nx, nz, 1.6).userData.merge = true;
  }
}
