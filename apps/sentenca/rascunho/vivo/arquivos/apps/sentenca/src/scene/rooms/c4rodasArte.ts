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
import { arcoAduelas, blocoGeo, escadaDeMao, uvMetros, vara, type C4Mats } from './c4kit';
import { lanternaMalha } from './c4obraparada';
import { ecoParado, rodaPartida, TOM, Vida } from './c4vida';
import { rockSheet } from '../rocha';
import { bat } from '../critters';
import { makeEco, type EcoPose } from '../ecos';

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
  som?: (chave: string, onde: THREE.Vector3, alcance: number) => void; // (a batida do eco na bancada; a sala sabe se é hora)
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

  casaDeMaquinas(o);
}

// ══ 7 · A CASA DE MÁQUINAS, e quem vinha tomar LUZ ══ (22/12, o Pedro: «dê mais vida»). A galeria tem três lugares, cada um com a sua luz: a BANCADA de quem
// cuidava da máquina (a lanterna dele), a máquina, e o FURO: em volta da última luz do céu, os potes virados para ela, o banco, a esteira, e a TORRE que
// alguém ergueu para chegar mais perto e parou a três metros do teto. Tudo do lado oeste e nas pontas, a mais de 5 m do quadro; na frente dele, só o estrado
// rente ao chão. O que sobrou de RODA (maior que as do quadro, partida) fica no canto do sudoeste, o mais longe dela
function casaDeMaquinas(o: ArteRodas) {
  const { kit, B, M, boxes, rects } = o;
  const { X0, X1, Z0 } = o.caixa;
  const vd = new Vida(kit, B, M, boxes, rects, 16701);
  const rnd = vd.rnd;
  const roda = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, r: [number, number, number], seed: number) => {
    const m = new THREE.Mesh(uvMetros(g, seed), mat);
    m.position.set(x, y, z);
    m.rotation.set(...r, 'YXZ');
    B.add(m);
  };

  // ── as TRAVES de um lado ao outro, com a mão-francesa: é delas que as polias pendem ──
  for (const z of [-2.0, -7.9, -18.7, -26.0]) {
    B.stone(X1 - X0, 0.28, 0.26, M.wood, 0, 8.86, z);
    boxes.push({ min: V(X0, 8.7, z - 0.14), max: V(X1, 9.02, z + 0.14) });
    for (const s of [-1, 1]) {
      const xw = s < 0 ? X0 + 0.25 : X1;
      vara(B, M.woodV, V(xw, 7.55, z), V(xw - s * 1.15, 8.74, z), 0.17);
      B.stone(0.34, 0.3, 0.34, M.dressed, xw - s * 0.1, 7.45, z);
      boxes.push({ min: V(Math.min(xw, xw - s * 0.62), 7.3, z - 0.18), max: V(Math.max(xw, xw - s * 0.62), 8.4, z + 0.18) });
    }
  }
  // as correntes de talha, em laço (nada na ponta): balançam devagar
  vd.corrente(-2.5, 8.75, 3.5, -7.9, { amp: 0.13 });
  vd.corrente(0.3, 8.75, 4.2, -26.0, { amp: 0.1, abre: 0.12 });
  vd.corrente(-1.4, 8.75, 5.4, -2.0, { amp: 0.07, abre: 0.12 });

  { // ── A BANCADA, entre duas janelas tapadas: o tampo grosso, a tábua na morsa, as ferramentas, a lanterna ──
    const [x0, z0, z1] = [X0 + 0.05, -13.32, -11.24];
    const x1 = x0 + 0.78;
    const zc = (z0 + z1) / 2;
    vd.peca(M.wood, 0.78, 0.1, z1 - z0, (x0 + x1) / 2, 0.83, zc);
    for (const z of [z0 + 0.2, z1 - 0.2]) {
      for (const x of [x0 + 0.1, x1 - 0.1]) vd.peca(M.woodV, 0.12, 0.8, 0.12, x, 0.4, z);
      vd.peca(M.wood, 0.6, 0.08, 0.07, (x0 + x1) / 2, 0.24, z);
    }
    vd.peca(M.wood, 0.56, 0.04, z1 - z0 - 0.3, (x0 + x1) / 2, 0.3, zc);
    vd.solido(x0, 0, z0, x1 + 0.06, 0.88, z1 + 0.18);
    kit.contact(x1 - 0.2, zc, 1.5, 2.8);
    // na prateleira de baixo: o cesto dos dentes por cravar, o pote do sebo, as barras
    vd.cesto(x0 + 0.4, z0 + 0.55, { r: 0.19, h: 0.22, y: 0.32, cheio: TOM.tabua });
    vd.pote(x0 + 0.42, zc + 0.05, 0.26, { tipo: 'pote', y: 0.32, cor: TOM.barro2 });
    for (let k = 0; k < 4; k++) vara(B, M.iron, V(x0 + 0.24 + k * 0.09, 0.345, zc + 0.3), V(x0 + 0.26 + k * 0.08, 0.345 + (k % 2) * 0.03, z1 + 0.14), 0.045);
    // a tábua que ele aplainava, em pé na morsa, com o canto por serrar (nada redondo: não é peça da máquina)
    const y = 0.88;
    const dz = zc - 0.42;
    vd.peca(M.wood, 0.1, 0.52, 0.86, x0 + 0.42, y + 0.27, dz);
    vd.peca(M.wood, 0.1, 0.16, 0.5, x0 + 0.42, y + 0.6, dz - 0.18);
    for (const s of [-1, 1]) vd.peca(M.wood, 0.13, 0.22, 0.5, x0 + 0.42 + s * 0.13, y + 0.1, dz);
    boxes.push({ min: V(x0 + 0.2, y, dz - 0.5), max: V(x0 + 0.64, y + 0.7, dz + 0.5) });
    // o malho, a tenaz, os formões, o trapo sujo, a tigela da graxa
    const zf = zc + 0.42;
    B.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.2, 8).rotateX(Math.PI / 2).rotateY(0.5).translate(x0 + 0.56, y + 0.08, zf - 0.1), M.wood));
    vara(B, M.woodV, V(x0 + 0.52, y + 0.07, zf - 0.16), V(x0 + 0.22, y + 0.03, zf - 0.32), 0.04);
    for (let k = 0; k < 4; k++) {
      vara(B, M.iron, V(x0 + 0.18, y + 0.02, zf + 0.06 + k * 0.1), V(x0 + 0.42, y + 0.02, zf + 0.08 + k * 0.105), 0.03, 0.02);
      vara(B, M.wood, V(x0 + 0.4, y + 0.024, zf + 0.08 + k * 0.105), V(x0 + 0.54 + (k % 2) * 0.04, y + 0.024, zf + 0.09 + k * 0.11), 0.042);
    }
    vd.pote(x0 + 0.6, z1 - 0.2, 0.09, { tipo: 'tigela', y, cor: TOM.graxa });
    vd.pano(V(x1 + 0.012, y + 0.02, z1 - 0.62), V(x1 + 0.012, y + 0.02, z1 - 0.32), V(x1 + 0.03, 0.5, z1 - 0.6), V(x1 + 0.03, 0.46, z1 - 0.36), V(1, 0, 0), TOM.linho.map((v) => v * 0.16), { pregas: 4, solta: 0.012 });
    // o painel das ferramentas compridas, presas por uma tira de couro
    const px = X0 + 0.05;
    for (let k = 0; k < 6; k++) vd.peca(M.woodV, 0.05, 1.18 + (k % 3) * 0.07, 0.28, px, 1.72, z0 + 0.32 + k * 0.29);
    vd.geo(new THREE.BoxGeometry(0.012, 0.05, 1.66).translate(px + 0.1, 1.86, zc), TOM.couro);
    vd.geo(new THREE.BoxGeometry(0.012, 0.04, 1.66).translate(px + 0.1, 1.42, zc), TOM.couro);
    const cabo = (z: number, h: number, ponta: [number, number, number], mt: THREE.Material) => {
      vara(B, M.woodV, V(px + 0.07, 1.25, z), V(px + 0.07, 1.25 + h, z + 0.02), 0.04);
      vd.peca(mt, 0.06, ponta[1], ponta[0], px + 0.08, 1.25 + h + ponta[1] / 2 - 0.02, z + ponta[2]);
    };
    cabo(z0 + 0.34, 0.8, [0.3, 0.12, 0.02], M.iron); // a marreta
    cabo(z0 + 0.72, 0.66, [0.16, 0.26, 0.05], M.iron); // a enxó
    cabo(z0 + 1.0, 0.9, [0.07, 0.1, 0], M.iron);
    vd.peca(M.iron, 0.02, 0.9, 0.15, px + 0.07, 1.75, z0 + 1.36, 0, 0.05); // a serra
    vd.peca(M.wood, 0.045, 0.18, 0.2, px + 0.07, 1.27, z0 + 1.33);
    for (const s of [-1, 1]) vara(B, M.iron, V(px + 0.075, 1.22, z0 + 1.72 + s * 0.05), V(px + 0.075, 2.05, z0 + 1.72 - s * 0.05), 0.028); // a tenaz
    boxes.push({ min: V(X0, 1.1, z0), max: V(px + 0.16, 2.42, z1) });
    // a lanterna de quem trabalhava, num braço cravado na rocha por cima da bancada
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(X0 + 0.62, 3.04, zc + 0.3);
    lt.children.filter((c) => (c as THREE.Mesh).isMesh && c.position.y < -0.4).forEach((c) => lt.remove(c)); // (o bico de latão, atrás do vidro, não se vê daqui: um desenho a menos)
    kit.group.add(lt);
    B.stone(0.66, 0.05, 0.05, M.iron, X0 + 0.32, 3.06, zc + 0.3);
    vara(B, M.iron, V(X0 + 0.02, 2.72, zc + 0.3), V(X0 + 0.4, 3.04, zc + 0.3), 0.035);
    boxes.push({ min: V(X0, 2.44, zc + 0.12), max: V(X0 + 0.8, 3.1, zc + 0.48) });
    const luz = kit.light(X0 + 2.1, 2.9, zc + 0.1, 0xffb070, 27);
    luz.range = 9.5;
    luz.moth = V(X0 + 0.95, 2.85, zc + 0.3); // (e as mariposas dela)
    luz.mothN = V(1, 0, 0);
    // o banquinho, os cavacos embaixo, o tapete de serragem
    vd.banquinho(x1 + 0.42, zc - 0.5, { h: 0.44 });
    vd.roda([[0.8, 0.004], [0.42, 0.03], [0.001, 0.06]], 11, (k, i) => TOM.linho.map((v) => v * (0.3 + ((i + k) % 3) * 0.05)), vd.em(x1 + 0.12, 0, zc - 0.3));
    for (let k = 0; k < 22; k++) vd.peca(M.wood, 0.04 + rnd() * 0.13, 0.02, 0.03 + rnd() * 0.05, x1 - 0.2 + rnd() * 1.3, 0.02 + rnd() * 0.03, zc - 1.1 + rnd() * 2.1, rnd() * 3, 0, rnd() * 0.3);
  }
  { // ── A SUCATA, no canto do sudoeste, o mais longe da máquina que a galeria deixa (a 8 m do quadro, atrás de quem desce): as rodas velhas partidas, quase o
    // dobro das de lá, meio cobertas por uma lona. Ninguém as toma por peça de reserva
    const x = X0 + 0.05;
    roda(rodaPartida(0.98, 17, 0.25, 3.3, 0.24, 0.12, 0.42), M.stone, x + 0.3, 0.12, -2.6, [0, Math.PI / 2, -0.2], 21);
    roda(rodaPartida(0.86, 15, 0.1, 2.2, 0.2, 0.11, 0.42), M.dressed, x + 0.62, 0.16, -2.0, [-0.18, Math.PI / 2 + 0.14, 0.35], 22);
    for (let k = 0; k < 3; k++) roda(rodaPartida(0.7 + k * 0.1, 13, 0, 0.5 + k * 0.16, 0.18, 0.1, 0.6), k === 1 ? M.wood : M.stone, x + 0.9 + k * 0.12, 0.1, -2.35 + k * 0.42, [-Math.PI / 2, k * 2.1, 0], 24 + k);
    { // (a lona: deitada em cima da roda de trás, dobra na coroa e cai até o chão)
      const lona = TOM.linho.map((v) => v * 0.2);
      vd.pano(V(x + 0.02, 1.34, -3.46), V(x + 0.02, 1.3, -2.42), V(x + 0.56, 1.13, -3.52), V(x + 0.56, 1.08, -2.38), V(0.2, 0.98, 0), lona, { pregas: 9, fundo: 0.03 });
      vd.pano(V(x + 0.545, 1.14, -3.52), V(x + 0.545, 1.09, -2.38), V(x + 0.86, 0.02, -3.68), V(x + 0.94, 0.3, -2.2), V(0.96, 0.27, 0), lona, { pregas: 9, fundo: 0.055, fiadas: 3 });
    }
    vd.solido(X0, 0, -3.6, x + 0.75, 1.3, -1.1);
    vd.solido(X0, 0, -3.7, x + 1.45, 0.42, -0.95);
    kit.contact(x + 0.6, -2.4, 2.2, 3.0);
    const d = kit.damp(x + 1.0, 0.012, -2.2, 0, 0, 2.2);
    d.rotation.set(-Math.PI / 2, 0, 0.4);
    d.userData.merge = true;
  }
  { // ── A MADEIRA de quem vinha consertar, entre duas janelas tapadas, ao pé de quem desce: as tábuas, as varas em pé, o rolo de corda, o cesto ──
    const x = X0 + 0.05;
    vd.tabuas(x + 0.62, -7.75, { n: 5, L: 1.7, larg: 0.27, ry: 0.04 });
    for (let k = 0; k < 5; k++) {
      const z = -8.62 + k * 0.19;
      vara(B, M.woodV, V(x + 0.2 + (k % 2) * 0.08, k < 4 ? 0.0 : 0.38, z), V(x + 0.06, 2.3 + ((k * 7) % 4) * 0.24, z + 0.1), 0.075 + (k % 3) * 0.02);
    }
    vd.solido(X0, 0, -8.75, x + 0.36, 1.9, -7.7);
    boxes.push({ min: V(X0, 1.9, -8.7), max: V(x + 0.2, 3.1, -7.65) });
    vd.rolo(x + 0.45, -6.42, 0.26, 4);
    vd.cesto(x + 1.3, -6.75, { r: 0.24, h: 0.3, cheio: TOM.tabua });
  }
  { // ── A GRAXA, no vão entre a máquina e o patamar: os barris, a pá, o cocho de untar ──
    vd.tina(X1 - 0.4, -8.1, { r: 0.33, h: 0.86, barriga: 1.1, suja: true, tampo: true });
    vd.tina(X1 - 0.42, -7.32, { r: 0.33, h: 0.8, barriga: 1.1, suja: true, nivel: 0.82 });
    vd.vara(M.woodV, V(X1 - 0.52, 0.5, -7.3), V(X1 - 0.2, 1.5, -7.02), 0.05);
    boxes.push({ min: V(X1 - 0.52, 0.8, -7.3), max: V(X1, 1.55, -6.95) });
    vd.balde(X1 - 1.05, -7.62, { r: 0.18, h: 0.28 });
    const d = kit.damp(X1 - 1.2, 0.012, -7.9, 0, 0, 1.9);
    d.rotation.set(-Math.PI / 2, 0, 1.2);
    d.userData.merge = true;
  }
  { // ── O ESTRADO de quem tocava a máquina: ripas rentes ao chão ao longo do quadro (não se tropeça), gastas no meio; os pingos da graxa ──
    for (let z = o.quadro.z0 + 0.35, k = 0; z < o.quadro.z1 - 0.2; z += 0.33, k++) {
      if (k === 6 || k === 15) continue; // (as que se foram)
      vd.peca(M.wood, 1.05 + rnd() * 0.12, 0.03, 0.27, X1 - 1.42 + (rnd() - 0.5) * 0.06, 0.03, z, (rnd() - 0.5) * 0.05);
    }
    for (const q of [-0.4, 0.4]) vd.peca(M.woodV, 0.09, 0.025, o.quadro.z1 - o.quadro.z0 - 0.5, X1 - 1.42 + q, 0.012, (o.quadro.z0 + o.quadro.z1) / 2);
    for (const [z, t] of [[-16.0, 1.3], [-13.6, 1.0], [-11.2, 1.2]] as const) {
      const d = kit.damp(X1 - 1.0, 0.05, z, 0, 0, t);
      d.rotation.set(-Math.PI / 2, 0, z);
      d.userData.merge = true;
    }
  }

  // ══ O FURO: quem vinha tomar luz ══
  const F = V(o.furo.x, 0, o.furo.z);
  { // os POTES em volta da luz, virados para ela: os de dentro vivos, os que ficaram fora, secos (o meio da mancha fica livre: ali se fica de pé)
    const vivos: [number, number, number][] = [[2.55, 0.62, 0.26], [3.1, 0.7, 0.2], [3.65, 0.6, 0.3], [4.25, 0.72, 0.22], [4.85, 0.66, 0.26], [2.05, 0.78, 0.2]]; // (o ângulo em volta do furo, a distância, a altura)
    for (const [a, d, h] of vivos) {
      const [x, z] = [F.x + Math.cos(a) * d, F.z + Math.sin(a) * d];
      vd.pote(x, z, h, { tipo: 'pote', solido: false });
      kit.contact(x, z, h * 2.2, h * 2.2);
      vd.planta(x, h * 0.8, z, 0.3 + rnd() * 0.24, 1, F);
    }
    for (const [x, z, h] of [[-4.12, -20.55, 0.26], [-3.78, -20.8, 0.2], [-4.15, -18.0, 0.22]] as const) {
      vd.pote(x, z, h, { tipo: 'pote', cor: TOM.barro2 });
      vd.planta(x, h * 0.8, z, 0.3, 0, F);
    }
    vd.pote(-3.42, -21.0, 0.24, { tipo: 'pote', tomba: 1, cor: TOM.barro });
    // o que nasceu sozinho: o musgo em meia-lua no chão, a parede verde do lado da luz
    for (const [x, z, r] of [[-3.6, -19.9, 0.5], [-3.75, -19.1, 0.42], [-2.95, -20.45, 0.4], [-4.1, -19.6, 0.44], [-2.45, -18.85, 0.26], [-2.15, -19.75, 0.2]] as const) vd.musgo(x, z, r);
    vd.hera(X0, 0.05, -19.55, V(1, 0, 0), V(0, 0, 1), { talos: 9, alto: 3.4, abre: 1.5 });
    vd.hera(X0, 0.05, -20.7, V(1, 0, 0), V(0, 0, 1), { talos: 4, alto: 1.7, abre: 0.7 });
  }
  { // o BANCO comprido encostado na rocha (de tábua, gasto), a esteira ao norte, a fila de banquinhos ao sul: cada um esperava a sua vez
    const x = X0 + 0.42;
    vd.peca(M.woodV, 0.36, 0.07, 1.7, x, 0.42, -17.15);
    for (const z of [-17.8, -16.5]) vd.peca(M.dressed, 0.3, 0.39, 0.26, x, 0.195, z);
    vd.solido(X0, 0, -18.02, x + 0.2, 0.46, -16.28);
    kit.contact(x, -17.15, 0.9, 2.3);
    vd.dobrado(x, 0.455, -16.6, TOM.ocre.map((v) => v * 0.6), 0.28, 0.34);
    vd.sandalias(x + 0.5, 0.0, -17.75, 1.4);
    vd.banquinho(-2.35, -17.55, { h: 0.34 });
    vd.banquinho(-2.75, -16.75, { h: 0.38 });
    vd.banquinho(-2.2, -15.9, { tomba: true });
    vd.esteira(-2.05, -20.55, 0.8, 1.5, 0.75, TOM.ferrugem);
    vd.pote(-1.35, -20.75, 0.3, { cor: TOM.barro });
    vd.pote(-1.62, -21.05, 0.12, { tipo: 'tigela', solido: false });
  }
  { // A TORRE: três andares de sobras, cada um mais estreito e mais torto; em cima, um banquinho e o pano na ponta da vara
    const [xa, xb, za, zb] = [X0 + 0.3, X0 + 2.0, -23.7, -21.9];
    const pes = [V(xa, 7.0, za), V(xb, 6.3, za), V(xb, 7.7, zb), V(xa, 5.5, zb)];
    for (const [i, p] of pes.entries()) vara(B, M.woodV, V(p.x, 0, p.z), V(p.x + (i % 2 ? 0.05 : -0.04), p.y, p.z + (i < 2 ? 0.06 : -0.05)), 0.13);
    const andar = (y: number, x0: number, x1: number, z0: number, z1: number, falta: number) => {
      for (const z of [za, zb]) vara(B, M.wood, V(xa - 0.12, y - 0.1, z), V(xb + 0.15, y - 0.1 + (rnd() - 0.5) * 0.06, z), 0.1);
      const n = Math.round((x1 - x0) / 0.27);
      for (let k = 0; k < n; k++) if (k !== falta) vd.peca(M.woodV, 0.25, 0.05, z1 - z0 + 0.25 + rnd() * 0.25, x0 + (k + 0.5) * ((x1 - x0) / n), y - 0.02 + rnd() * 0.02, (z0 + z1) / 2 + (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.04);
    };
    andar(2.15, xa, xb, za, zb, 4);
    andar(4.1, xa, xb, za, zb, 1);
    andar(5.5, xa + 0.5, xb, za, zb, 9);
    // as amarras em cada nó e as cruzes que a seguram
    for (const y of [2.05, 4.0, 5.4]) for (const [x, z] of [[xa, za], [xb, za], [xb, zb], [xa, zb]]) vd.geo(new THREE.BoxGeometry(0.19, 0.13, 0.19).translate(x, y, z), TOM.corda.map((v) => v * (0.75 + rnd() * 0.4)));
    vara(B, M.wood, V(xa, 0.15, zb + 0.08), V(xb, 2.0, zb + 0.08), 0.07);
    vara(B, M.wood, V(xb + 0.08, 2.2, za), V(xb + 0.08, 4.0, zb), 0.07);
    vara(B, M.wood, V(xb, 2.25, zb + 0.08), V(xa, 4.0, zb + 0.08), 0.07);
    vara(B, M.wood, V(xb + 0.08, 0.15, zb), V(xb + 0.08, 2.0, za), 0.07);
    escadaDeMao(B, M, V(xb - 0.35, 0, zb + 0.55), V(xb - 0.35, 2.75, zb + 0.12), V(1, 0, 0), { larg: 0.44 });
    escadaDeMao(B, M, V(xa + 0.5, 2.15, zb - 0.55), V(xa + 0.5, 4.7, zb - 0.1), V(1, 0, 0), { larg: 0.4, falta: [3] });
    // em cima: a vara com o pano, que nem assim chega
    vara(B, M.woodV, V(xb, 5.4, zb), V(xb + 0.55, 8.1, zb + 0.75), 0.05);
    const p = V(xb + 0.53, 8.0, zb + 0.72);
    vd.pano(p, p.clone().add(V(0.05, -0.1, 0.42)), p.clone().add(V(-0.02, -0.95, 0.04)), p.clone().add(V(0.02, -0.75, 0.4)), V(1, 0, 0), TOM.ocre, { pregas: 4, fiadas: 3, solta: 0.16 });
    vd.banquinho(xb - 0.45, zb - 0.5, { y: 5.5, h: 0.4 });
    vd.pote(xa + 0.95, za + 0.5, 0.3, { y: 2.18 });
    vd.rolo(xb - 0.5, za + 0.5, 0.2, 3, 4.13);
    vd.pano(V(xb + 0.16, 4.06, za + 0.5), V(xb + 0.16, 4.06, zb - 0.3), V(xb + 0.2, 2.9, za + 0.55), V(xb + 0.2, 3.1, zb - 0.35), V(1, 0, 0), TOM.anil.map((v) => v * 0.8), { pregas: 8, solta: 0.05 });
    vd.corda([V(xb + 0.1, 5.45, za + 0.2), V(xb + 0.22, 3.4, za + 0.22), V(xb + 0.16, 1.3, za + 0.18)], 0.04, 0.09);
    vd.solido(xa - 0.12, 0, za - 0.12, xb + 0.16, 5.62, zb + 0.14);
    boxes.push({ min: V(xa - 0.1, 5.6, za - 0.1), max: V(xa + 0.1, 7.0, za + 0.12) }, { min: V(xb - 0.1, 5.6, za - 0.1), max: V(xb + 0.12, 6.3, za + 0.12) }, { min: V(xb - 0.1, 5.6, zb - 0.1), max: V(xb + 0.12, 7.7, zb + 0.1) });
    vd.solido(xb - 0.6, 0, zb + 0.14, xb - 0.1, 1.6, zb + 0.6);
    boxes.push({ min: V(xa - 0.14, 1.6, za - 0.38), max: V(xb + 0.18, 5.62, zb + 0.4) });
    kit.contact((xa + xb) / 2, (za + zb) / 2, 2.8, 3.0);
  }
  { // ── O FUNDO DO NORTE: a RODA DE ANDAR (3,9 m), a força da casa antes do prato: quem andava dentro dela erguia as pedras. O aro partido, as tábuas de pisar
    // que faltam; nos dois cavaletes dela, sem dente nenhum. Grande demais para ser peça de outra coisa. Em volta, o que sobrou da torre ──
    const [cx, cy, z0, z1, R] = [-0.1, 2.1, Z0 + 0.42, Z0 + 1.02, 1.95];
    const N = 20;
    const p = (k: number, r: number, z: number) => V(cx + Math.cos((k / N) * Math.PI * 2 + 0.1) * r, cy + Math.sin((k / N) * Math.PI * 2 + 0.1) * r, z);
    const some = (k: number) => k === 5 || k === 6; // (o pedaço do aro que caiu)
    for (const z of [z0, z1])
      for (let k = 0; k < N; k++) {
        if (!some(k)) vara(B, M.wood, p(k - 0.06, R, z), p(k + 1.06, R, z), 0.17, 0.09);
        if (!(k % 5) && k !== 5) vara(B, M.woodV, p(k, 0.12, z), p(k, R - 0.05, z), 0.13, 0.08);
      }
    for (let k = 0; k < N; k++) {
      if (some(k) || k === 11 || k === 14) continue;
      const a = p(k + 0.5, R - 0.07, z0 - 0.04);
      vara(B, M.wood, a, p(k + 0.5, R - 0.07, z1 + 0.06), 0.05, 0.24);
    }
    vara(B, M.woodV, V(cx, cy, Z0 + 0.1), V(cx, cy, z1 + 0.42), 0.26);
    for (const z of [z0 - 0.02, z1]) vara(B, M.iron, V(cx, cy, z - 0.05), V(cx, cy, z + 0.05), 0.34);
    for (const s of [-1, 1]) vara(B, M.woodV, V(cx + s * 1.05, 0, z1 + 0.28), V(cx + s * 0.08, cy + 0.02, z1 + 0.28), 0.17);
    vara(B, M.wood, V(cx - 0.62, 0.85, z1 + 0.36), V(cx + 0.62, 0.85, z1 + 0.36), 0.11);
    // o pedaço caído, encostado nela; a corda que ainda dá duas voltas no eixo e pende
    vara(B, M.wood, V(cx + 1.35, 0.06, z1 + 0.62), V(cx + 1.95, 0.62, z1 + 0.18), 0.17, 0.09);
    vd.roda([[0.17, 0], [0.185, 0.06], [0.17, 0.12], [0.185, 0.18], [0.17, 0.24]], 9, (k) => TOM.corda.map((v) => v * (k % 2 ? 0.7 : 1)), new THREE.Matrix4().makeTranslation(cx, cy, z1 + 0.13).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)));
    vd.corda([V(cx + 0.18, cy, z1 + 0.22), V(cx + 0.2, 1.2, z1 + 0.22), V(cx + 0.16, 0.3, z1 + 0.24)], 0.05, 0.1);
    vd.solido(cx - R - 0.08, 0, Z0, cx + R + 0.08, cy + R + 0.1, z1 + 0.1);
    vd.solido(cx - 1.15, 0, z1 + 0.1, cx + 1.15, 1.2, z1 + 0.44);
    boxes.push({ min: V(cx - 0.7, 1.2, z1 + 0.1), max: V(cx + 0.7, 2.35, z1 + 0.5) });
    vd.solido(cx + 1.2, 0, z1 + 0.1, cx + 2.05, 0.7, z1 + 0.72);
    kit.contact(cx, Z0 + 0.9, 4.6, 1.8);
    vd.tabuas(-3.8, -26.25, { n: 6, L: 1.5, larg: 0.26, cols: 2 });
    vd.tina(2.45, -25.75, { r: 0.36, h: 0.58 });
    vd.cesto(1.75, -25.65, { r: 0.26, h: 0.33, cheio: TOM.tabua2 });
    vd.cavalete(-1.1, -25.3, { L: 0.8, h: 0.6, ry: 1.3 });
    vd.solido(-1.6, 0, -25.6, -0.6, 0.62, -25.0);
    kit.contact(-1.1, -25.3, 1.4, 1.0);
  }

  // ── OS ECOS: três, cada um com a sua vez na luz. Um sentado no banco, o rosto para cima; um de joelhos na esteira, com a mão no feixe; e o que cuidava
  // da máquina, na bancada. Não falam, não leem, não são peça de nada ──
  {
    const poe = (x: number, z: number, yaw: number, keys: [number, EcoPose][], period: number, seed: number, delay: number, y = 0) => {
      const e = makeEco({ x, y, z, yaw, keys, period, delay, n: 240, seed, gain: 1.5, limbs: 2.4 });
      ecoParado(e.points);
      kit.group.add(e.points);
      kit.fxUpd.push((_dt, t) => e.update(t));
    };
    const sol: EcoPose = { sit: 1, seat: 0.46, lean: -0.2, head: -0.55, armR: [0.35, 0.18, 0.3], armL: [0.35, 0.18, 0.3], legR: [-0.25, -0.5], legL: [-0.15, -0.3] };
    poe(X0 + 0.46, -17.45, 2.3, [[0, sol], [0.4, { ...sol, head: -0.62, headYaw: 0.15 }], [0.7, { ...sol, lean: -0.12, head: -0.35 }]], 11, 16801, 0);
    const mao: EcoPose = { crouch: 0.95, lean: 0.12, head: -0.35, armR: [1.25, 0.05, 0.15], armL: [0.5, 0.1, 0.8] };
    const recolhe: EcoPose = { crouch: 0.95, lean: 0.2, head: 0.35, armR: [0.75, 0.05, 1.5], armL: [0.75, 0.05, 1.4] }; // (olha a mão)
    poe(-2.2, -20.35, Math.atan2(F.x + 2.2, F.z + 20.35), [[0, mao], [0.45, { ...mao, head: -0.45 }], [0.6, recolhe], [0.85, recolhe]], 9, 16821, 2);
    const bate: EcoPose = { lean: 0.28, head: 0.4, armR: [1.0, 0.05, 1.3], armL: [0.95, 0.12, 0.6] };
    const k: [number, EcoPose][] = [];
    for (let i = 0; i < 4; i++) k.push([0.05 + i * 0.12, bate], [0.1 + i * 0.12, { ...bate, lean: 0.34, armR: [0.85, 0.05, 0.6] }]);
    k.push([0.6, { ...bate, lean: 0.12, head: 0.3, armR: [0.4, 0.08, 0.6] }], [0.85, { ...bate, lean: 0.42, head: 0.5, armR: [0.8, 0.05, 0.9] }]);
    poe(X0 + 1.2, -11.95, -Math.PI / 2, k, 7, 16841, 1);
    let bat0 = -1;
    kit.fxUpd.push((_dt, t) => {
      const f = ((t + 1) / 7) % 1; // (o mesmo laço dele: quatro batidas, no fim de cada descida do braço)
      const n = f < 0.1 || f > 0.52 ? -1 : Math.floor((f - 0.1) / 0.12);
      if (n > bat0) o.som?.('bancada', V(X0 + 0.6, 0.95, -11.95), 9);
      bat0 = n;
    });
  }
  kit.fxUpd.push(bat(kit, V(1.2, 7.6, -1.5), V(-0.6, 7.9, -27.0), 75));
  vd.fim();
}
