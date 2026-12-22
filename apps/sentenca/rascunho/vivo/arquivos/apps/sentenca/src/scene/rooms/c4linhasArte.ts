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
import { aguaMiuda, TOM, Vida } from './c4vida';
import { makeEco, type EcoPose } from '../ecos';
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
    kit.wear([[o.entradaX, Z0 + 0.6], [-1.9, -18.4], [-0.2, -15.6], [0, MU.z0 - 0.2]], 1.5, F);
    kit.wear([[0, E.z1 + 0.2], [-0.4, -1.5], [-3.2, -1.9], [X0 + 2.2, o.altar.z]], 1.2, 0.006);
    kit.wear([[0.4, -1.5], [3.4, -2.0], [4.6, -8.6], [X1 - 0.6, o.saidaZ]], 1.2, 0.006);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
    kit.damp(X0, F + 0.7, -18.5, 1, 0, 1.6).userData.merge = true;
  }

  quemVinhaLer(o);
}

// ══ 6 · AQUI SE VINHA LER A PORTA ══ (22/12, o Pedro: «dê mais vida»). Da entrada vê-se a cena inteira: os bancos em dois arcos de frente para a porta, o adro
// no pé dela, quem ainda está sentado lendo. Nos arcos cegos, a água (a fonte que corre, a que secou), o que cada um deixou, a cama de quem ficou dias.
// A menos de 3,5 m da laje só há chão; no muro dela, nada. Nenhum objeto vem em três nem em cinco iguais, nada riscado, nada aceso (o fogo é do puzzle)
function quemVinhaLer(o: ArteLinhas) {
  const { kit, B, M, boxes, rects, F, lf } = o;
  const { X0, X1, Z0 } = o.caixa;
  const PZ = o.muro.z0; // (o pé da porta: o meio de tudo)
  const vd = new Vida(kit, B, M, boxes, rects, 17701, F);
  const ag = aguaMiuda(kit);
  const rnd = vd.rnd;
  // um ponto em volta da porta: o ângulo (graus; 0 = de frente para ela, + = leste) e a distância
  const no = (g: number, r: number, f: (x: number, z: number, a: number) => void) => {
    const a = (g * Math.PI) / 180;
    f(Math.sin(a) * r, PZ - Math.cos(a) * r, a);
  };
  const bloco = (w: number, h: number, d: number, x: number, y: number, z: number, ry: number, mat: THREE.Material, seed: number, rz = 0) => {
    const m = new THREE.Mesh(blocoGeo(w, h, d, seed), mat);
    m.position.set(x, F + y, z);
    m.rotation.set(0, ry, rz, 'YXZ');
    B.add(m);
  };

  { // ── OS BANCOS de pedra: o assento em lajes sobre calços; o caminho gasto passa pelos vãos. Um trecho afundou, outro se partiu ──
    const arco = (r: number, g0: number, g1: number, sd: number) => {
      const n = Math.max(1, Math.round(((g1 - g0) * Math.PI * r) / 180 / 0.92));
      const dg = (g1 - g0) / n;
      const L = (dg * Math.PI * r) / 180;
      for (let k = 0; k < n; k++)
        no(g0 + (k + 0.5) * dg, r, (x, z, a) => {
          bloco(L - 0.015, 0.13, 0.46 + (k % 2) * 0.03, x, 0.395 + (((k + sd) % 3) - 1) * 0.008, z, -a, M.dressed, sd * 31 + k);
          for (let q = 0; q < 3; q++) no(g0 + (k + (q + 0.5) / 3) * dg, r, (u, v) => vd.solido(u - 0.21, 0, v - 0.21, u + 0.21, 0.46, v + 0.21));
          kit.contact(x, z, L * 1.25, 1.0, F);
        });
      for (let k = 0; k <= n; k++) no(g0 + Math.min(n - 0.18, Math.max(0.18, k)) * dg, r, (x, z, a) => bloco(0.3, 0.34, 0.36, x, 0.165, z, -a, M.stone, sd * 17 + k));
    };
    arco(4.5, 12, 50, 1);
    arco(4.5, -53, -31, 2);
    arco(6.45, 4, 27, 3);
    arco(6.45, 34, 47, 4);
    arco(6.45, -50, -39, 5);
    // o trecho partido do de dentro: o calço sozinho, com a laje tombada nele; o do de fora, no chão
    no(5, 4.55, (x, z, a) => {
      bloco(0.5, 0.42, 0.46, x, 0.2, z, -a + 0.2, M.stone, 1741);
      vd.solido(x - 0.27, 0, z - 0.27, x + 0.27, 0.45, z + 0.27);
      kit.contact(x, z, 0.95, 0.95, F);
      vd.pote(x, z, 0.1, { tipo: 'tigela', y: 0.41, solido: false });
    });
    no(30.5, 6.42, (x, z, a) => {
      bloco(0.62, 0.13, 0.44, x, 0.17, z, -a, M.dressed, 1743, 0.42);
      vd.solido(x - 0.3, 0, z - 0.25, x + 0.3, 0.34, z + 0.25);
      kit.contact(x, z, 0.95, 0.8, F);
    });
    no(-36.6, 4.95, (x, z, a) => bloco(0.24, 0.14, 0.2, x, 0.06, z, a, M.dressed, 1745));
    // o que ficou nos bancos e ao pé deles
    no(45, 6.45, (x, z, a) => vd.dobrado(x, 0.462, z, TOM.anil, 0.34, 0.28, -a));
    no(24.4, 6.45, (x, z) => vd.pote(x, z, 0.24, { y: 0.462, cor: TOM.barro }));
    no(-49, 5.5, (x, z) => vd.pote(x, z, 0.42));
    no(47, 5.35, (x, z) => vd.pote(x, z, 0.32, { cor: TOM.barro2 }));
    no(37, 3.95, (x, z, a) => vd.sandalias(x, 0, z, -a + 0.3));
    no(18, 5.55, (x, z, a) => vd.esteira(x, z, 0.62, 1.1, -a + 1.4, TOM.ferrugem.map((v) => v * 0.7)));
  }
  { // ── O ADRO: as lajes claras em leque no pé da porta, rentes ao chão (não se tropeça), gastas pelo meio ──
    const gs: THREE.BufferGeometry[] = [];
    for (const [r0, r1, n, d] of [[0.62, 1.7, 5, 0], [1.74, 2.52, 7, 0.4], [2.56, 3.3, 9, 0]] as const)
      for (let k = 0; k < n; k++) {
        if (rnd() < 0.09) continue; // (a que se foi)
        const w = (Math.PI - 0.06) / n;
        const j = 0.02 / r0;
        const a0 = 0.03 + k * w + j + (k ? (rnd() - 0.5) * 0.05 * (1 + d) : 0);
        const a1 = 0.03 + (k + 1) * w - j;
        const sh = new THREE.Shape();
        const e = r1 - rnd() * 0.1;
        for (let q = 0; q <= 4; q++) sh[q ? 'lineTo' : 'moveTo'](Math.cos(a0 + ((a1 - a0) * q) / 4) * e, Math.sin(a0 + ((a1 - a0) * q) / 4) * e);
        for (let q = 4; q >= 0; q--) sh.lineTo(Math.cos(a0 + ((a1 - a0) * q) / 4) * r0, Math.sin(a0 + ((a1 - a0) * q) / 4) * r0);
        sh.closePath();
        const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
        uvMetros(g, 1750 + k * 3 + r0 * 10);
        gs.push(g.translate(0, F + 0.011, PZ - 0.06));
      }
    for (const g of gs) {
      const m = new THREE.Mesh(g, M.collar);
      m.userData.noCollide = true;
      B.add(m);
    }
  }
  { // ── AS TIRAS: trapos atados nas cordas entre os capitéis, cada um de alguém que veio ──
    const corda = (a: THREE.Vector3, b: THREE.Vector3, cai: number, n: number) => {
      const at = (t: number) => a.clone().lerp(b, t).add(V(0, -cai * 4 * t * (1 - t), 0));
      vd.corda(Array.from({ length: 13 }, (_, k) => at(k / 12)), 0.035);
      const d = b.clone().sub(a).setY(0).normalize();
      const nrm = V(-d.z, 0, d.x);
      let t = 0.05;
      for (let k = 0; k < n && t < 0.95; k++) {
        const p = at(t);
        const [w, L] = [0.07 + rnd() * 0.13, 0.28 + rnd() ** 2 * 0.95];
        const cor = [TOM.linho, TOM.ocre, TOM.anil, TOM.ferrugem, TOM.linho, TOM.oliva][Math.floor(rnd() * 6)].map((v) => v * (0.28 + rnd() * 0.3));
        const u = d.clone().multiplyScalar(w / 2);
        const [q, s] = [(rnd() - 0.5) * 0.08, rnd() * 0.12];
        vd.pano(p.clone().sub(u), p.clone().add(u), p.clone().addScaledVector(u, -0.8).add(V(q, -L, 0)), p.clone().addScaledVector(u, 0.8).add(V(q, -L - s, 0)), nrm, cor, { pregas: 2, fiadas: 2, fundo: 0.012, solta: 0.05 + L * 0.05 });
        t += (0.55 + rnd() * 1.5) / n;
      }
    };
    const y = 7.2;
    corda(V(X0 + 0.42, y, -17.55), V(0.75, y + 0.1, Z0 + 0.42), 0.9, 14);
    corda(V(1.05, y + 0.1, Z0 + 0.42), V(X1 - 0.42, y, -17.55), 0.75, 11);
    corda(V(X0 + 0.42, y - 0.25, -17.45), V(X1 - 0.42, y - 0.2, -17.45), 1.05, 19);
  }

  // ── AS DUAS FONTES, nos arcos do norte: a do oeste corre; a do leste secou, e o cristal cresceu na bacia ──
  const fonte = (face: number, s: 1 | -1, z: number) => {
    const p = (mat: THREE.Material, d0: number, y0: number, z0: number, d1: number, y1: number, z1: number) => {
      const [a, b] = [Math.min(face + s * d0, face + s * d1), Math.max(face + s * d0, face + s * d1)];
      B.stone(b - a, y1 - y0, z1 - z0, mat, (a + b) / 2, F + (y0 + y1) / 2, (z0 + z1) / 2);
    };
    p(M.stone, 0, 0.7, z - 0.72, 0.1, 2.05, z + 0.72); // o espelho de pedra lisa
    p(M.collar, 0, 2.05, z - 0.8, 0.2, 2.17, z + 0.8);
    p(M.collar, 0, 1.5, z - 0.16, 0.34, 1.74, z + 0.16); // a bica
    p(M.dark, 0.335, 1.56, z - 0.055, 0.345, 1.64, z + 0.055);
    p(M.dressed, 0.6, 0, z - 0.78, 0.8, 0.7, z + 0.78); // a bacia: um tanque de quatro paredes
    for (const q of [-1, 1]) p(M.dressed, 0, 0, z + q * 0.69 - 0.09, 0.62, 0.7, z + q * 0.69 + 0.09);
    p(M.collar, 0.56, 0.68, z - 0.82, 0.85, 0.77, z + 0.82);
    p(M.stone, 0, 0, z - 0.6, 0.6, 0.4, z + 0.6);
    vd.solido(Math.min(face, face + s * 0.85), 0, z - 0.82, Math.max(face, face + s * 0.85), 0.77, z + 0.82);
    boxes.push({ min: V(Math.min(face, face + s * 0.36), F + 0.77, z - 0.72), max: V(Math.max(face, face + s * 0.36), F + 2.17, z + 0.72) });
    kit.contact(face + s * 0.5, z, 1.6, 2.3, F);
  };
  {
    const [face, z] = [X0, -19.85];
    fonte(face, 1, z);
    ag.corre(V(face + 0.3, F + 0.61, z - 0.6), V(face + 0.3, F + 0.61, z + 0.6), 0.6);
    const cai = ag.bica(V(face + 0.35, F + 1.6, z), F + 0.62, { w: 0.08, sai: V(0.1, 0, 0) });
    ag.flor(cai.x - 0.02, F + 0.622, z, 0.16, { ferve: true });
    // transborda por um lascado da beira, e escorre até o chão
    const lado = (y: number) => ({ p: V(face + (y > 0.67 ? 0.855 : 0.805), F + y, z + 0.42), n: V(1, 0, 0) });
    ag.veio([{ p: V(face + 0.56, F + 0.772, z + 0.42), n: V(0, 1, 0) }, { p: V(face + 0.84, F + 0.772, z + 0.42), n: V(0.5, 0.8, 0) }], 0.16);
    ag.veio([lado(0.765), lado(0.68)], 0.16);
    ag.veio([lado(0.67), lado(0.3), lado(0.01)], 0.2);
    for (const [x, q, t] of [[face + 1.35, z + 0.3, 1.9], [face + 1.1, z - 0.8, 1.3]] as const) {
      const d = kit.damp(x, F + 0.012, q, 0, 0, t);
      d.rotation.set(-Math.PI / 2, 0, x + q);
      d.userData.merge = true;
    }
    vd.musgo(face + 0.98, z + 0.78, 0.24);
    vd.musgo(face + 1.0, z - 0.95, 0.17);
    vd.pote(face + 1.25, z - 1.02, 0.4);
    vd.pote(face + 0.71, z - 0.55, 0.1, { tipo: 'tigela', y: 0.77, solido: false });
    lf.crosta(V(face + 0.12, F + 2.18, z - 0.7), V(face + 0.12, F + 2.18, z + 0.3), V(0.3, 1, 0), { tam: 0.07, falhas: 0.45 });
  }
  {
    const [face, z] = [X1, -19.85];
    fonte(face, -1, z);
    lf.cacho(V(face - 0.3, F + 0.4, z - 0.12), V(-0.15, 1, 0.1), 0.52, { quantos: 7, abre: 0.7 });
    lf.cacho(V(face - 0.36, F + 0.4, z + 0.36), V(-0.1, 1, 0.3), 0.3, { quantos: 5 });
    lf.crosta(V(face - 0.6, F + 0.775, z - 0.55), V(face - 0.6, F + 0.775, z + 0.6), V(-0.2, 1, 0), { tam: 0.07, falhas: 0.4 });
    lf.crosta(V(face - 0.36, F + 1.5, z - 0.1), V(face - 0.36, F + 1.5, z + 0.12), V(-0.3, -1, 0), { tam: 0.1, falhas: 0.1 });
    vd.balde(face - 1.2, z + 0.98, { r: 0.17, h: 0.27, tomba: true, ry: 2.4 });
  }
  { // ── O DEGRAU DAS COISAS DEIXADAS, no arco do oeste mais perto da porta: dois degraus de pedra com a cera de muitas velas; nada aceso ──
    const z = -15.15;
    B.stone(0.74, 0.34, 2.1, M.dressed, X0 + 0.37, F + 0.17, z);
    B.stone(0.4, 0.34, 1.9, M.dressed, X0 + 0.2, F + 0.51, z);
    vd.solido(X0, 0, z - 1.05, X0 + 0.74, 0.34, z + 1.05);
    vd.solido(X0, 0.34, z - 0.95, X0 + 0.4, 0.68, z + 0.95);
    kit.contact(X0 + 0.4, z, 1.5, 2.8, F);
    vd.pote(X0 + 0.2, z - 0.72, 0.36, { y: 0.68 });
    vd.pote(X0 + 0.22, z - 0.38, 0.1, { tipo: 'tigela', y: 0.68, cor: TOM.barro2 });
    vd.pote(X0 + 0.2, z + 0.7, 0.28, { tipo: 'pote', y: 0.68, cor: TOM.barro2 });
    vd.dobrado(X0 + 0.2, 0.68, z + 0.3, TOM.ferrugem.map((v) => v * 0.8), 0.24, 0.32, 0.1);
    vd.pote(X0 + 0.57, z + 0.76, 0.09, { tipo: 'tigela', y: 0.34 });
    vd.sandalias(X0 + 0.57, 0.34, z - 0.72, 1.5);
    vd.sandalias(X0 + 0.56, 0.34, z + 0.38, 1.7, 0.66); // (as de uma criança)
    for (let k = 0; k < 9; k++) {
      const alto = k % 3 === 0;
      vd.toco(X0 + (alto ? 0.12 + rnd() * 0.18 : 0.48 + rnd() * 0.18), alto ? 0.68 : 0.34, z - 0.42 + rnd() * 0.62, 0.025 + rnd() * 0.07);
    }
    // os bastões de quem subiu até aqui apoiado, e desceu sem
    for (const [q, h, w] of [[-0.98, 1.75, 0.05], [0.98, 2.0, 0.045], [1.1, 1.6, 0.055]] as const) vd.vara(M.woodV, V(X0 + 0.5 + rnd() * 0.12, 0.0 + (Math.abs(q) < 1 ? 0.0 : 0), z + q * 1.12), V(X0 + 0.22, h, z + q * 1.06), w);
    boxes.push({ min: V(X0, F, z - 1.2), max: V(X0 + 0.62, F + 1.75, z - 1.04) }, { min: V(X0, F, z + 1.04), max: V(X0 + 0.62, F + 2.0, z + 1.28) });
  }
  { // ── A CAMA de quem ficou dias, no arco do leste: a esteira, a manta, a trouxa, a bilha ──
    const z = -15.15;
    vd.esteira(X1 - 0.62, z, 0.78, 1.85, 0.03, TOM.linho.map((v) => v * 0.5));
    vd.esteira(X1 - 0.6, z + 0.42, 0.86, 0.95, 0.1, TOM.anil.map((v) => v * 0.9), 0.025);
    vd.saco(X1 - 0.55, 0.02, z - 0.74, 0.15, TOM.linho, 0.8);
    vd.pote(X1 - 1.42, z - 0.72, 0.46);
    vd.pote(X1 - 1.4, z - 0.3, 0.1, { tipo: 'tigela', solido: false });
    vd.banquinho(X1 - 1.75, z + 0.45, { h: 0.36 });
    vd.cesto(X1 - 0.35, z + 1.08, { r: 0.2, h: 0.26, cheio: TOM.linho });
    kit.contact(X1 - 0.6, z, 1.3, 2.4, F);
  }
  { // ── AS TALHAS de água, no arco do norte: uma vinha da rua do canal a cada subida ──
    const z = Z0 + 0.62;
    vd.pote(3.15, z, 0.98, { cor: TOM.barro });
    vd.pote(4.08, z - 0.05, 1.12, { cor: TOM.barro2 });
    vd.pote(4.9, z + 0.12, 0.62, { cor: TOM.barro, tipo: 'pote' });
    vd.pote(5.42, z + 0.2, 0.13, { tipo: 'tigela', solido: false });
    const d = kit.damp(3.9, F + 0.012, z + 0.6, 0, 0, 1.8);
    d.rotation.set(-Math.PI / 2, 0, 0.7);
    d.userData.merge = true;
  }

  // ── QUEM AINDA LÊ: sentados, de costas para quem entra; um é criança; outro lava as mãos na fonte. Não falam, não são peça ──
  {
    const poe = (x: number, y: number, z: number, yaw: number, keys: [number, EcoPose][], period: number, seed: number, delay: number, s = 1) => {
      const e = makeEco({ x, y, z, yaw, keys, period, delay, n: 230, seed, gain: 1.4, limbs: 1.8 });
      e.points.scale.setScalar(s);
      kit.group.add(e.points);
      kit.fxUpd.push((_dt, t) => e.update(t));
    };
    const le: EcoPose = { sit: 1, seat: 0.5, lean: 0.12, head: -0.22, armR: [0.55, 0.06, 0.9], armL: [0.55, 0.06, 0.9] };
    const olhar = (g: number, r: number, keys: [number, EcoPose][], T: number, sd: number, dl: number, s = 1) => no(g, r, (x, z) => poe(x, F, z, Math.atan2(-x, PZ - z), keys, T, sd, dl, s));
    olhar(16, 6.45, [[0, le], [0.4, { ...le, head: -0.3, headYaw: 0.18 }], [0.7, { ...le, lean: 0.3, head: -0.4, headYaw: -0.12 }]], 12, 17801, 0);
    olhar(-43, 4.5, [[0, { ...le, lean: 0.34, head: -0.45, armR: [0.8, 0.04, 1.7] }], [0.5, { ...le, lean: 0.28, head: -0.4, armR: [0.8, 0.04, 1.7], headYaw: 0.2 }]], 14, 17811, 3);
    const c: EcoPose = { ...le, seat: 0.7, legR: [-0.1, -0.35], legL: [0.12, -0.1] };
    olhar(36, 4.5, [[0, c], [0.25, { ...c, legR: [0.12, 0.1], legL: [-0.1, -0.35] }], [0.5, { ...c, headYaw: 0.7, head: -0.35 }], [0.75, { ...c, legR: [0.1, 0], head: -0.1 }]], 7, 17821, 1, 0.7);
    const lava: EcoPose = { lean: 0.62, head: 0.25, armR: [0.85, 0.02, 0.35], armL: [0.8, 0.02, 0.45] };
    poe(X0 + 1.28, F, -19.72, -Math.PI / 2, [[0, lava], [0.15, { ...lava, armR: [0.75, 0, 0.5], armL: [0.9, 0, 0.3] }], [0.3, lava], [0.45, { ...lava, armR: [0.75, 0, 0.5], armL: [0.9, 0, 0.3] }], [0.65, { ...lava, lean: 0.4, head: 0.1, armR: [1.0, 0.02, 1.7], armL: [1.0, 0.02, 1.7] }], [0.85, { ...lava, lean: 0.45 }]], 9, 17831, 2);
  }

  // ── EM CIMA: os vasos dos dois lados do altar (os ramos secaram), o banco de quem esperava, o carrinho de água que veio da rua do canal ──
  const va = new Vida(kit, B, M, boxes, rects, 17901, 0);
  {
    const z = o.altar.z;
    for (const [q, h] of [[-1, 0.62], [1, 0.56]] as const) {
      const [x, zz] = [X0 + 0.5, z + q * 1.42];
      va.pote(x, zz, h, { cor: q < 0 ? TOM.barro : TOM.barro2 });
      va.planta(x, h * 0.9, zz, 0.62, 0, V(x, 0, zz + 1));
      va.planta(x, h * 0.9, zz, 0.5, 0, V(x + 1, 0, zz));
    }
    const zb = -3.3;
    va.peca(M.woodV, 0.38, 0.07, 2.1, X1 - 0.3, 0.42, zb);
    for (const q of [-0.8, 0.8]) va.peca(M.dressed, 0.32, 0.39, 0.26, X1 - 0.3, 0.195, zb + q);
    va.solido(X1 - 0.56, 0, zb - 1.1, X1, 0.46, zb + 1.1);
    kit.contact(X1 - 0.32, zb, 1.0, 2.6);
    va.dobrado(X1 - 0.3, 0.455, zb + 0.7, TOM.oliva, 0.3, 0.36);
    const [cx, cz] = [X1 - 0.95, -7.75];
    va.carrinho(cx, cz, 1);
    va.pote(cx - 0.18, cz - 0.28, 0.6, { y: 0.545 });
    va.pote(cx + 0.2, cz + 0.2, 0.5, { y: 0.545, cor: TOM.barro2 });
    va.balde(cx - 0.75, cz - 0.95, { r: 0.17, h: 0.27 });
    boxes.push({ min: V(cx - 0.42, 0.75, cz - 0.55), max: V(cx + 0.42, 1.12, cz + 0.45) });
  }
  vd.fim();
  va.fim();
  ag.fim();
}
