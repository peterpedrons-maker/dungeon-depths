// A ARTE DA s17 «QUATRO LINHAS» (cenógrafo, docs/cap4/arte.md §s17): o que é só lugar.
// O LUGAR: o fim do capítulo. Embaixo, o salão mais alto da obra: pilastras de parede inteira, arcos cegos, uma nervura de pedra de lado a lado. No sul, a
// porta. Depois dela, a escada longa num corte entre dois paredões, com dois arcos que os escoram por cima da cabeça. Em cima, o ALTAR, sozinho numa
// abside de cantaria, com o cristal em coroa por cima dele: a única luz fria que alguém pôs num lugar de propósito.
// A REGRA QUE MANDA AQUI: CADA COISA A MAIS PERTO DA PORTA PODE SER LIDA COMO DITA POR ELA. No muro da porta não há arco, moldura, marca, prego, fileira nem
// par de nada que não estivesse antes (as pilastras das pontas ganharam só base e capitel); as ombreiras onde moram as marcas do escuro ficam iguais ao resto
// da parede. Na sala inteira, nada escrito, nada riscado. As três maneiras de escrever se distinguem pela PEDRA: a laje é escura, o talhado mora num
// encaixe raso, o bloco que gira é claro, sai da laje e tem um vão preto atrás, a casa do giz é a de sempre.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { arcoAduelas, blocoGeo, entulho, pilastra, uvMetros, type C4Mats } from './c4kit';
import { rockSheet } from '../rocha';
import type { LuzFria } from '../luzfria';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export interface ArteLinhas {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  F: number; // o chão do salão
  H: number;
  muro: { z0: number; z1: number; topo: number };
  porta: { x0: number; x1: number };
  escada: { x0: number; x1: number; z0: number; z1: number };
  altar: { z: number; w: number; d: number };
  saidaZ: number;
  entradaX: number;
  lf: LuzFria;
}
export function arteLinhas(o: ArteLinhas) {
  const { kit, B, M, boxes, rects, F, H, lf } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  const MU = o.muro;
  const peca = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = false) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ 1 · O SALÃO: as pilastras gigantes dos lados e do norte, a nervura de lado a lado, os arcos cegos entre elas, o soco e a cornija ══
  const TOP = 0.35; // onde a nervura nasce
  const gigante = (x: number, z: number, nx: number, nz: number, topo: number) => {
    // (a base em dois degraus, o fuste, o capitel em três)
    const ao = Math.abs(nz) > 0.5;
    const cx = (w: number, d: number, y0: number, y1: number, mat: THREE.Material, r = false) =>
      ao
        ? peca(mat, x - w / 2, y0, Math.min(z, z + nz * d), x + w / 2, y1, Math.max(z, z + nz * d), r)
        : peca(mat, Math.min(x, x + nx * d), y0, z - w / 2, Math.max(x, x + nx * d), y1, z + w / 2, r);
    cx(1.3, 0.55, F, F + 0.5, M.collar, true);
    cx(1.12, 0.45, F + 0.5, F + 0.8, M.dressed);
    cx(0.96, 0.36, F + 0.8, topo - 0.95, M.dressed);
    cx(1.08, 0.44, topo - 0.95, topo - 0.62, M.collar);
    cx(1.2, 0.56, topo - 0.62, topo - 0.3, M.dressed);
    cx(1.34, 0.72, topo - 0.3, topo, M.collar);
  };
  const zN = -17.5;
  gigante(X0, zN, 1, 0, TOP);
  gigante(X1, zN, -1, 0, TOP);
  gigante(-6.9, Z0, 0, 1, TOP);
  gigante(6.9, Z0, 0, 1, TOP);
  gigante(0.9, Z0, 0, 1, TOP);
  arcoAduelas(B, M.dressed, { eixo: 'x', a: 0, y: TOP, face: zN - 0.46, dir: 1, r: 7.6, e: 0.68, prof: 0.92, n: 25, achata: 0.56, seed: 171 });
  boxes.push({ min: V(X0, TOP, zN - 0.5), max: V(X0 + 1.6, H, zN + 0.55) }, { min: V(X1 - 1.6, TOP, zN - 0.5), max: V(X1, H, zN + 0.55) });
  // os arcos cegos do salão (oeste, leste e norte): o fundo de pedra lisa, um tico para fora
  const cego = (eixo: 'x' | 'z', a: number, face: number, dir: 1 | -1, r: number, yv: number) => {
    arcoAduelas(B, M.collar, { eixo, a, y: yv, face: face - dir * 0.02, dir, r, e: 0.4, prof: 0.2, n: 11, seed: Math.round(a * 7) });
    const d0 = Math.min(face, face + dir * 0.18);
    const d1 = Math.max(face, face + dir * 0.18);
    for (const s of [-1, 1]) {
      const c = a + s * (r + 0.2);
      if (eixo === 'z') peca(M.dressed, d0, F, c - 0.2, d1, yv - 0.16, c + 0.2);
      else peca(M.dressed, c - 0.2, F, d0, c + 0.2, yv - 0.16, d1);
      if (eixo === 'z') peca(M.collar, Math.min(face, face + dir * 0.24), yv - 0.16, c - 0.26, Math.max(face, face + dir * 0.24), yv, c + 0.26);
      else peca(M.collar, c - 0.26, yv - 0.16, Math.min(face, face + dir * 0.24), c + 0.26, yv, Math.max(face, face + dir * 0.24));
    }
    if (eixo === 'z') rects.push([d0, a - r - 0.42, d1, a + r + 0.42, yv]);
    else rects.push([a - r - 0.42, d0, a + r + 0.42, d1, yv]);
  };
  for (const [x, dir] of [[X0, 1], [X1, -1]] as const) for (const z of [-15.15, -19.85]) cego('z', z, x, dir, 1.25, F + 3.5);
  cego('x', 3.95, Z0, 1, 1.55, F + 3.6);
  // a cinta que corre o salão, em três paredes (na do sul, a da porta, não)
  for (const [x0, z0, x1, z1] of [[X0, Z0, X0 + 0.16, MU.z0], [X1 - 0.16, Z0, X1, MU.z0], [X0, Z0, X1, Z0 + 0.16]]) peca(M.dressed, x0, F + 5.9, z0, x1, F + 6.2, z1);
  // as pilastras das pontas do muro (já estavam ali): a base e o capitel
  for (const x of [-6.9, 6.9]) {
    peca(M.collar, x - 0.64, F, MU.z0 - 0.5, x + 0.64, F + 0.5, MU.z0, true);
    peca(M.collar, x - 0.62, MU.topo - 0.75, MU.z0 - 0.48, x + 0.62, MU.topo - 0.3, MU.z0);
  }
  // o entulho e os blocos, só nos cantos do norte
  entulho(B, M.dressed, 17301, 7.2, -21.5, 7.9, -20.9, 4, F - 0.06);
  entulho(B, M.dressed, 17305, -7.9, -21.5, -7.6, -21.0, 3, F - 0.06);

  // ══ 2 · A BOCA DO ALTO: o arco por cima do muro da porta; quem entra vê, lá em cima, que a sala continua ══
  const zm = (MU.z0 + MU.z1) / 2;
  for (const s of [-1, 1]) {
    peca(M.dressed, s < 0 ? X0 : X1 - 0.95, MU.topo, MU.z0, s < 0 ? X0 + 0.95 : X1, 1.5, MU.z1);
    peca(M.collar, s < 0 ? X0 : X1 - 1.1, 1.5, MU.z0 - 0.08, s < 0 ? X0 + 1.1 : X1, 1.75, MU.z1 + 0.08);
  }
  boxes.push({ min: V(X0, 1.75, MU.z0), max: V(X0 + 1.7, 3.6, MU.z1) }, { min: V(X1 - 1.7, 1.75, MU.z0), max: V(X1, 3.6, MU.z1) });
  arcoAduelas(B, M.dressed, { eixo: 'x', a: 0, y: 1.75, face: zm - 0.3, dir: 1, r: 7.4, e: 0.6, prof: 0.6, n: 25, achata: 0.43, seed: 173 });

  // ══ 3 · A ESCADA: os dois arcos que escoram os paredões, a cinta que sobe com os degraus ══
  const E = o.escada;
  const hw = (E.x1 - E.x0) / 2;
  const alto = (z: number) => F + ((z - E.z0) / (E.z1 - E.z0)) * -F;
  for (const [z, y, ach] of [[-10.7, -3.55, 0.5], [-7.5, -1.42, 0.38]] as const) {
    arcoAduelas(B, M.collar, { eixo: 'x', a: 0, y, face: z - 0.3, dir: 1, r: hw - 0.02, e: 0.42, prof: 0.6, n: 9, achata: ach, seed: Math.round(z * 9) });
    const c = y + hw * ach;
    boxes.push({ min: V(E.x0, y, z - 0.32), max: V(E.x0 + 0.8, c + 0.4, z + 0.36) }, { min: V(E.x1 - 0.8, y, z - 0.32), max: V(E.x1, c + 0.4, z + 0.36) }, { min: V(E.x0 + 0.7, c - 0.25, z - 0.32), max: V(E.x1 - 0.7, c + 0.5, z + 0.36) });
  }
  for (const s of [-1, 1]) {
    // (a cinta inclinada nos paredões, a 1,1 m dos degraus: a mão vai por ela)
    // (acaba antes da borda do alto: o paredão ainda está atrás dela)
    const za0 = E.z0 + 0.35;
    const zb0 = E.z0 + (E.z1 - E.z0) * 0.82;
    const L = Math.hypot(zb0 - za0, alto(zb0) - alto(za0));
    const g = new THREE.BoxGeometry(0.07, 0.15, L);
    uvMetros(g, 9);
    const m = new THREE.Mesh(g, M.collar);
    const zc = (za0 + zb0) / 2;
    m.position.set(s * (hw - 0.035), alto(zc) + 1.12, zc);
    m.rotation.x = -Math.atan2(-F, E.z1 - E.z0);
    m.userData.noCollide = true;
    B.add(m);
    for (let k = 0; k < 7; k++) {
      const za = E.z0 + ((E.z1 - E.z0) * k) / 8;
      const zb = E.z0 + ((E.z1 - E.z0) * (k + 1)) / 8;
      boxes.push({ min: V(s < 0 ? E.x0 : E.x1 - 0.08, alto(za) + 0.95, za), max: V(s < 0 ? E.x0 + 0.08 : E.x1, alto(zb) + 1.3, zb) });
    }
  }

  // ══ 4 · O ALTO: a abside do altar (o arco grande, as pilastras, a pedra lisa atrás dele, a coroa de cristal), o estrado raso; a rocha no sul ══
  {
    const z = o.altar.z;
    const R = 1.7;
    const yv = 2.35;
    // a pedra lisa do fundo, em arco
    const sh = new THREE.Shape();
    sh.moveTo(-R, 0);
    sh.lineTo(-R, yv);
    sh.absarc(0, yv, R, Math.PI, 0, true);
    sh.lineTo(R, 0);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 14 });
    uvMetros(g, 177);
    B.add(new THREE.Mesh(g.rotateY(Math.PI / 2).translate(X0 + 0.005, 0, z), M.stone));
    for (const [r, e, prof, y] of [[R, 0.34, 0.24, yv], [R + 0.34, 0.3, 0.14, yv]] as const) arcoAduelas(B, r === R ? M.collar : M.dressed, { eixo: 'z', a: z, y, face: X0, dir: 1, r, e, prof, n: r === R ? 13 : 15, seed: 180 });
    for (const s of [-1, 1]) {
      const c = z + s * (R + 0.32);
      peca(M.dressed, X0, 0, c - 0.32, X0 + 0.26, yv - 0.24, c + 0.32);
      peca(M.collar, X0, 0, c - 0.4, X0 + 0.36, 0.34, c + 0.4);
      peca(M.collar, X0, yv - 0.24, c - 0.4, X0 + 0.36, yv, c + 0.4);
      rects.push([X0, c - 0.4, X0 + 0.36, c + 0.4, undefined, -1]);
    }
    boxes.push({ min: V(X0, yv, z - R - 0.7), max: V(X0 + 0.26, yv + R + 0.7, z + R + 0.7) });
    // o estrado: duas lajes rentes ao chão, a de cima menor (não se tropeça)
    B.stone(2.7, 0.05, 4.2, M.dressed, X0 + 1.35, 0.012, z);
    B.stone(2.15, 0.05, 3.3, M.collar, X0 + 1.075, 0.034, z);
    // a coroa: o cristal no alto do arco (a 3,5 m do tampo)
    lf.cacho(V(X0 + 0.2, yv + R + 0.75, z), V(1, 0.25, 0), 0.85, { quantos: 8, abre: 0.75 });
    lf.cacho(V(X0 + 0.16, yv + R + 0.45, z - 0.85), V(1, 0.1, -0.35), 0.5, { quantos: 5 });
    lf.cacho(V(X0 + 0.16, yv + R + 0.45, z + 0.85), V(1, 0.1, 0.35), 0.5, { quantos: 5 });
    kit.light(X0 + 1.7, yv + R + 0.1, z, 0x9ad8bc, 26).range = 8;
  }
  {
    // as pilastras do alto (o oeste e o leste, longe da porta da rua) e a rocha do sul, de onde a escada parece ter sido cavada
    for (const [x, z, nx, ph] of [[X0, -9.6, 1, 5.2], [X1, -5.6, -1, 3.9]] as const) {
      pilastra(B, M, x, z, nx, 0, ph, { boxes });
      rects.push([Math.min(x, x + nx * 0.32), z - 0.42, Math.max(x, x + nx * 0.32), z + 0.42, undefined, -1]);
    }
    const folha = (origin: THREE.Vector3, u: THREE.Vector3, lu: number, y0: number, seed: number, sai = 0.08) =>
      B.add(new THREE.Mesh(rockSheet({ origin: origin.setY(y0), u, v: V(0, 1, 0), lu, lv: H - y0 + 0.2, cell: 0.8, amp: 0.3, freq: 0.6, seed, bulge: (_a, t) => sai + 0.1 * t, pin: (a, t) => Math.min(1, a / 0.6, (lu - a) / 0.6, t / 0.6) }), M.rock));
    folha(V(X1, 0, Z1), V(-1, 0, 0), X1 - X0, 1.9, 17811);
    folha(V(X1, 0, -9.3), V(0, 0, 1), 9.3, 3.9, 17812, 0.26);
    boxes.push({ min: V(X0, 1.9, Z1 - 0.6), max: V(X1, H, Z1) }, { min: V(X1 - 0.75, 3.9, -9.3), max: V(X1, H, Z1) });
    // no canto sudeste, a pedra que sobrou da obra
    for (const [w, h, d, x, y, z, r, sd] of [[1.1, 0.55, 0.7, 7.3, 0, -0.55, 0.08, 1781], [0.75, 0.45, 0.6, 7.45, 0.55, -0.5, -0.2, 1783], [0.7, 0.42, 0.55, 6.25, 0, -0.5, 0.3, 1785]] as const) {
      const m = new THREE.Mesh(blocoGeo(w, h, d, sd), M.dressed);
      m.position.set(x, y + h / 2, z);
      m.rotation.y = r;
      B.add(m);
    }
    boxes.push({ min: V(6.7, 0, -1.0), max: V(7.95, 1.02, Z1) }, { min: V(5.8, 0, -0.95), max: V(6.72, 0.44, Z1) });
    rects.push([5.8, -1.0, 7.95, Z1, undefined, -1]);
    kit.contact(7.0, -0.5, 2.6, 1.5);
  }

  // ══ 5 · O DESGASTE: a entrada → a porta; a escada → o altar → a porta da rua (a pedra gasta mostra para onde se ia) ══
  {
    const n0 = kit.group.children.length;
    kit.wear([[o.entradaX, Z0 + 0.6], [-2.2, -18.2], [0, -14.6], [0, MU.z0 - 0.2]], 1.5, F);
    kit.wear([[0, E.z1 + 0.2], [-0.4, -1.5], [-3.2, -1.9], [X0 + 2.2, o.altar.z]], 1.2, 0.006);
    kit.wear([[0.4, -1.5], [3.4, -2.0], [4.6, -8.6], [X1 - 0.6, o.saidaZ]], 1.2, 0.006);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
    kit.damp(X0, F + 0.7, -18.5, 1, 0, 1.6).userData.merge = true;
  }
}
