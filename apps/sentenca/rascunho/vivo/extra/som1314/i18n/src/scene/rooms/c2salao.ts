// O SALÃO DE PESOS: a arte da s18, A Balança Grande (cenógrafo, DESIGN.md §160, «A arte»). O puzzle fica em `c2balancagrande.ts`; aqui só o lugar.
// PARA QUE SERVIA: o fundo do poço de 28 m onde a Casa pesava os condenados. Quem esperava descia a espiral (as portas de 12 a 16 abrem para o vão,
// cada uma na altura dela, com um balcãozinho e uma tocha), quem assistia ficava lá em cima, na galeria do Mirante, e os carregadores desciam pela
// ESCADA DE SERVIÇO rente às paredes do fundo e da esquerda. No meio, a armação de pedra e bronze. O CLIMA: peso e altura; pedra molhada e escura,
// o bronze gasto. O PONTO FOCAL: a balança, acesa de cima e da frente pelo LAMPIÃO DE CARGA, que pende de uma corrente de 16 m na frente da armação (as plaquetas,
// as bandejas e a lisa olham para ele; e de cima, do Mirante, ele não fica entre quem olha e a balança). A luz que conta a altura: em
// volta dele, longe de tudo, as paredes acendem). O CAMINHO DO OLHO, do patamar: o lampião, a corrente que some no escuro, a armação, os pratos;
// o dos pés: a escada da direita, a volta em torno da armação (lendo os pilares), os boatos, a lei, a porta.
// O QUE NÃO É MEU: tudo o que a sala de puzzle declara no bloco SALA (as cordas, os ganchos, os pratos, as pernas, os textos e onde estão). Nada
// aqui pisca, nada aponta lado, nenhuma luz cai numa coisa só do puzzle (o lampião acende a máquina inteira, os três pratos por igual).
// AS COORDENADAS: as da s18 (x para a direita de quem entra, -z para o fundo, y = 0 no chão). O Mirante (s11) é a mesma caixa vista de cima, com
// outra origem: x_m = -13,8 - z, z_m = x - 18, y_m = y - 23,3 (`toMirante`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, lambert } from '../kit';
import { floorPlane, masonry, reliefMat } from '../arch';
import { Batch, catenary, chainGeometry, corbel, perMeter, seep, type PesoMats } from '../peso';
import { chalkAlong, CHALK_RGB, type Plot } from '../chalkdraw';
import { traces } from './dress';
import { achadoRelief } from '../achados';
import type { Box, Rect } from '../types';

// ── A CAIXA (a mesma do bloco SALA) e o que vem de fora ──
const X0 = -10;
const X1 = 10;
const Z0 = -17.8;
const Z1 = 2.0;
const TETO = 28;
const TW = 0.4;
// A GALERIA DO MIRANTE lá em cima, na parede da direita (c2mirante.ts: a borda aberta de GX a HX1; o pátio de LOW a oeste dela): de z -3,8 ao
// fundo, a borda (o chão da galeria a 23,3); de -3,8 à entrada, o pátio da lousa (a 21,05). A face de dentro das paredes do Mirante fica 0,4 m
// para dentro da nossa (x 9,6): uma CORNIJA EM MÍSULAS faz a borda de pedra em que a galeria pousa
export const GALERIA = { z: -3.8, y: 23.3, patio: 21.05, face: 9.6 };
// A ESCADA DE SERVIÇO (planta_cap2.py, ATALHOS2: (76,5, -3,5) → (76,5, -20,5) → (59,5, -20,5)): do patamar da varanda do Mirante (x 7, a 23,3)
// desce rente à parede do FUNDO até o canto, vira e desce rente à da ESQUERDA até o chão, no canto da entrada. Trancada embaixo (o atalho abre
// depois da s18). O perfil é o do Mirante (0,72 no fundo), para os dois lados verem a mesma escada
export const ESC = { w: 1.6, xTop: 7, yTop: 23.3, xCorner: -8.4, zCorner: -16.2, zFoot: 0.2, rise: 0.72 };
const yCorner = ESC.yTop - ESC.rise * (ESC.xTop - ESC.xCorner); // 12,21
export const escBack = (x: number) => ESC.yTop - ESC.rise * (ESC.xTop - Math.max(ESC.xCorner, Math.min(ESC.xTop, x)));
export const escLeft = (z: number) => (yCorner * (ESC.zFoot - Math.max(ESC.zCorner, Math.min(ESC.zFoot, z)))) / (ESC.zFoot - ESC.zCorner);
// a BOCA da grade da s5 (o atalho da Lousa de Pedra: o corredor de 11 m chega na parede da esquerda, a 2 m do chão; fechada lá do outro lado)
export const BOCA_S5 = { z: -13.8, y: 2.0, w: 2.0, h: 2.9 };

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  return m;
};

// O BRONZE (a balança, as cintas e as sapatas da armação): o corpo escuro, oliva (o azinhavre da pedra molhada), e o gasto um pouco mais claro nas
// bordas e por cima, onde as mãos e as correntes passaram. Pouco saturado de propósito: sob as tochas, um bronze quente vira laranja-vermelho na
// paleta, e as bandejas (onde o dado pousa) liam como brasa; e nunca o ouro (dourado claro, aqui, é a escrita acesa)
export function bronzeMats() {
  const tex = bronzeTexture();
  return {
    body: lambert(tex, 0x6c6a58),
    worn: lambert(tex, 0xae9f78),
    dark: lambert(tex, 0x46463a),
  };
}
let bronzeT: THREE.CanvasTexture | null = null;
function bronzeTexture() {
  if (bronzeT) return bronzeT;
  const N = 32;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  let s = 9127;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4;
      // o metal batido: manchas grandes de azinhavre (mais verdes e escuras) e o grão fino
      const blot = 0.5 + 0.5 * Math.sin(x * 0.41 + Math.sin(y * 0.33) * 2.1) * Math.cos(y * 0.27 + x * 0.12);
      const n = (r() - 0.5) * 22;
      const k = 200 + n - blot * 34;
      img.data[o] = Math.max(0, Math.min(255, k));
      img.data[o + 1] = Math.max(0, Math.min(255, k + blot * 10));
      img.data[o + 2] = Math.max(0, Math.min(255, k - 12 + blot * 6));
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  bronzeT = new THREE.CanvasTexture(c);
  bronzeT.magFilter = bronzeT.minFilter = THREE.NearestFilter;
  bronzeT.generateMipmaps = false;
  bronzeT.wrapS = bronzeT.wrapT = THREE.RepeatWrapping;
  bronzeT.colorSpace = THREE.SRGBColorSpace;
  return bronzeT;
}
// a TÁBUA ESCURA dos boatos e da porta: pedra lavrada de um bloco só, mais escura que a parede (a cal branca da escrita salta dela)
export function tabuaMat(seed: number) {
  return reliefMat(masonry({ rows: [128, 128], blocks: [128, 128], seed, theme: 'umida', tint: 0.74, streaks: 2, cracks: 0.35 }), 2.6, 0x8a8e88);
}

// ══ A ARMAÇÃO EM PEDRA E BRONZE: as sapatas e as cintas dos pilares, as braçadeiras dos lintéis sobre as cabeças, as pontas e a peça do gancho ══
export function dressArmacao(B: Batch, BZ: ReturnType<typeof bronzeMats>, o: { pilares: number[][]; w: number; h: number; ly: number; lh: number; lw: number; zf: number; zb: number; xl: number; xr: number; hookX: number; hookZ: number }) {
  const { w, h, ly, lh, lw } = o;
  for (const [x, z] of o.pilares) {
    // a SAPATA de bronze no pé (em cima da base de pedra) e duas CINTAS (acima da tábua da confirmada e da tocha: 3,8 e 6,0 m)
    B.add(placed(new THREE.BoxGeometry(w + 0.05, 0.16, w + 0.05), BZ.body, x, 0.38, z));
    B.add(placed(new THREE.BoxGeometry(w + 0.07, 0.03, w + 0.07), BZ.worn, x, 0.47, z));
    for (const y of [3.8, 6.0]) {
      B.add(placed(new THREE.BoxGeometry(w + 0.05, 0.13, w + 0.05), BZ.body, x, y, z));
      B.add(placed(new THREE.BoxGeometry(w + 0.07, 0.025, w + 0.07), BZ.worn, x, y + 0.06, z));
    }
    // a CABEÇA: a chapa de bronze entre o capitel e o lintel, e as duas braçadeiras que abraçam o lintel em cima do pilar
    B.add(placed(new THREE.BoxGeometry(w + 0.36, 0.06, w + 0.36), BZ.dark, x, h - 0.27, z));
    for (const s of [-1, 1]) {
      const sx = x + s * (w / 2 - 0.1);
      B.add(placed(new THREE.BoxGeometry(0.16, lh + 0.08, lw + 0.08), BZ.body, sx, ly + lh / 2, z));
      B.add(placed(new THREE.BoxGeometry(0.18, 0.05, lw + 0.1), BZ.worn, sx, ly + lh + 0.04, z));
      for (const t of [0.25, 0.7]) for (const f of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.07, 0.07, 0.04), BZ.dark, sx, ly + lh * t, z + f * (lw / 2 + 0.05)));
    }
  }
  // as PONTAS dos lintéis, encapadas
  for (const z of [o.zf, o.zb])
    for (const [x, s] of [[o.xl - 0.5, -1], [o.xr + 0.5, 1]] as const) B.add(placed(new THREE.BoxGeometry(0.1, lh + 0.06, lw + 0.06), BZ.body, x + s * 0.04, ly + lh / 2, z));
  // a PEÇA DO GANCHO da balança: um olhal de bronze grande montado na barra do meio (o que segura tudo é a coisa mais pesada que se vê)
  B.add(placed(new THREE.BoxGeometry(0.34, 0.24, 0.5), BZ.body, o.hookX, ly - 0.22, o.hookZ));
  B.add(placed(new THREE.BoxGeometry(0.38, 0.04, 0.54), BZ.worn, o.hookX, ly - 0.1, o.hookZ));
  B.add(placed(new THREE.TorusGeometry(0.13, 0.04, 5, 10), BZ.dark, o.hookX, ly - 0.44, o.hookZ));
}

// ══ AS VIGAS DA BALANÇA em bronze: a capa da viga (mais alta que a barra de ferro do motor, afinando para as pontas), o cubo do eixo e os nós das
// pontas. Vai DENTRO do grupo que gira com a viga; sem caixa (o dado bate na `barBox` do motor). Fica entre as chapas do estribo (±0,06) e abaixo
// da cartela do IGUAL ══
export function dressBeam(beam: THREE.Group, A: number, BZ: ReturnType<typeof bronzeMats>) {
  const parts: [THREE.BufferGeometry, THREE.Material, number, number][] = [];
  const L = A - 0.16; // (até antes do gancho da ponta: o nó dele fica à mostra)
  // o corpo em três trechos de cada lado, mais alto no meio (o perfil de uma viga de balança fundida)
  for (const s of [-1, 1])
    for (const [a, b, hh] of [[0.18, L * 0.45, 0.2], [L * 0.45, L * 0.8, 0.16], [L * 0.8, L, 0.13]] as const) {
      const len = b - a;
      parts.push([new THREE.BoxGeometry(len, hh, 0.1), BZ.body, s * (a + len / 2), -0.02]);
      parts.push([new THREE.BoxGeometry(len, 0.025, 0.11), BZ.worn, s * (a + len / 2), -0.02 + hh / 2]);
    }
  parts.push([new THREE.BoxGeometry(0.36, 0.3, 0.11), BZ.body, 0, -0.02]); // o cubo do eixo
  parts.push([new THREE.BoxGeometry(0.4, 0.03, 0.115), BZ.worn, 0, 0.13]);
  for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(0.12, 0.2, 0.115), BZ.dark, s * (L + 0.04), -0.03]); // os nós das pontas
  // (uma malha por material: a capa inteira são três desenhos)
  const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const [g, m, x, y] of parts) {
    const l = by.get(m) ?? [];
    l.push(g.toNonIndexed().translate(x, y, 0));
    g.dispose();
    by.set(m, l);
  }
  by.forEach((gs, m) => {
    const mesh = new THREE.Mesh(mergeGeometries(gs)!, m);
    gs.forEach((g) => g.dispose());
    mesh.castShadow = false; // (a barra de ferro do motor, dentro dela, já faz a sombra da viga)
    mesh.userData.noCollide = true; // (dentro da caixa da viga, alto: §124)
    beam.add(mesh);
  });
}

// ══ O SALÃO: as paredes (o rodapé, as cornijas dos andares da espiral, a borda da galeria em mísulas), o teto (as vigas de ferro), as portas da
// espiral, a corrente e os lampiões, a escada de serviço, o chão (o lajeado da armação, o gasto, a água), o que contam os que passaram ══
export function buildSalao(kit: Kit, M: PesoMats, o: { boxes: Box[]; rects: Rect[]; upd: ((dt: number, t: number) => void)[]; pat: number; pz: number; px0: number; stairX0: number }) {
  // UM LOTE SÓ, `noCollide` (desempenho: um desenho por material): o que fica alto não precisa de caixa, e o que fica embaixo (o rodapé, os degraus
  // baixos, o portão, o peitoril da boca da s5) tem a caixa e o retângulo dele, postos à mão, ou encosta numa parede de fora (o rodapé: 8 cm)
  const H = new Batch();
  const B = H;
  const sideM = perMeter(M.dressed, 2);
  const { boxes, rects } = o;

  // ── O RODAPÉ: uma fiada de pedra lavrada em toda parede, rente (8 cm: a parede segura o dado; §124), fora da porta e da escada ──
  const plinth = (x0: number, z0: number, x1: number, z1: number) => B.stone(x1 - x0, 0.42, z1 - z0, M.dressed, (x0 + x1) / 2, 0.21, (z0 + z1) / 2);
  plinth(X0, Z0, X0 + 0.08, -0.2); // a esquerda (até o pé da escada de serviço)
  plinth(X1 - 0.08, -6.8, X1, Z0); // a direita (do pé da escada ao fundo)
  plinth(X0, Z0, -1.35, Z0 + 0.08); // o fundo, dos dois lados da porta
  plinth(1.35, Z0, X1, Z0 + 0.08);
  plinth(o.px0, o.pz - 0.08, o.stairX0 - 0.3, o.pz); // (a face do bloco do patamar)
  boxes.push(bx(o.px0, 0, o.pz - 0.09, o.stairX0 - 0.3, 0.42, o.pz)); // (a do patamar não encosta numa parede de fora: caixa própria)
  plinth(X0 + 1.7, Z1 - 0.08, o.px0, Z1); // (a parede da entrada, do pé da escada de serviço ao patamar)
  // ── AS CORNIJAS: uma faixa de pedra lavrada em cada andar da espiral (no mundo -10, -6, -2, +2: aqui 6, 10, 14, 18). Contando as faixas, lê-se a
  // fundura. Elas param nos vãos (as portas da espiral, a entrada, o vão do Ensaio, a boca da s5, a tábua da porta): [o meio, a meia largura, de, até]
  const VAOS: Record<'F' | 'B' | 'L' | 'R', [number, number, number, number][]> = {
    F: [[4.0, 1.7, 17.6, 21.2], [0, 1.5, 4, 7.2], [-6.5, 2.2, 4, 7.3]],
    B: [[-2.0, 1.7, 9.6, 13.2], [5.5, 1.7, 7.6, 11.2], [0, 2.2, 0, 5.6]],
    L: [[-5.8, 1.7, 13.6, 17.2], [BOCA_S5.z, 1.5, 1.8, 5.4]],
    R: [[-5.8, 1.7, 7.6, 11.2]],
  };
  const cornice = (side: 'F' | 'B' | 'L' | 'R', y: number) => {
    const alongX = side === 'F' || side === 'B';
    const a = alongX ? X0 : Z0;
    const b = alongX ? X1 : Z1;
    const cuts = VAOS[side].filter(([, , y0, y1]) => y > y0 - 0.3 && y < y1 + 0.4).map(([c, hw]) => [c - hw, c + hw]).sort((p, q) => p[0] - q[0]);
    let cur = a;
    const spans: [number, number][] = [];
    for (const [c0, c1] of cuts) {
      if (c0 > cur) spans.push([cur, c0]);
      cur = Math.max(cur, c1);
    }
    if (cur < b) spans.push([cur, b]);
    for (const [p0, p1] of spans) {
      const L = p1 - p0;
      const m = (p0 + p1) / 2;
      if (L < 0.1) continue;
      if (side === 'F') (H.stone(L, 0.24, 0.22, M.dressed, m, y, Z1 - 0.11), H.stone(L, 0.08, 0.3, M.dressed, m, y + 0.14, Z1 - 0.15));
      else if (side === 'B') (H.stone(L, 0.24, 0.22, M.dressed, m, y, Z0 + 0.11), H.stone(L, 0.08, 0.3, M.dressed, m, y + 0.14, Z0 + 0.15));
      else if (side === 'L') (H.stone(0.22, 0.24, L, M.dressed, X0 + 0.11, y, m), H.stone(0.3, 0.08, L, M.dressed, X0 + 0.15, y + 0.14, m));
      else (H.stone(0.22, 0.24, L, M.dressed, X1 - 0.11, y, m), H.stone(0.3, 0.08, L, M.dressed, X1 - 0.15, y + 0.14, m));
    }
  };
  for (const y of [6, 10, 14, 18]) for (const side of ['F', 'B', 'L', 'R'] as const) cornice(side, y);
  // ── A BORDA DA GALERIA (na parede da direita, lá em cima): a cornija grossa em que pousa o chão do Mirante, e as mísulas embaixo dela ──
  {
    const f = GALERIA.face;
    H.stone(X1 - f, 1.7, GALERIA.z - Z0, M.dressed, (f + X1) / 2, GALERIA.y - 0.02 - 0.85, (GALERIA.z + Z0) / 2);
    H.stone(X1 - f, 1.45, Z1 + TW - GALERIA.z, M.dressed, (f + X1) / 2, GALERIA.patio - 0.02 - 0.725, (Z1 + TW + GALERIA.z) / 2);
    // (as mísulas da varanda do Mirante já estão lá, de z -12,2 ao fundo: as nossas ficam fora delas)
    for (const z of [-5.0, -7.2, -9.4, -11.4]) corbel(H, M, X1, GALERIA.y - 1.72, z, -1, 0, 0.7);
    for (const z of [1.0, -1.4]) corbel(H, M, X1, GALERIA.patio - 1.47, z, -1, 0, 0.7);
  }

  // O ALTO DA PAREDE DA DIREITA, visto daqui: a galeria e o pátio do Mirante NÃO são desenhados da s18 (o Mirante inteiro custava ~190 desenhos a
  // cada olhada para cima, e no celular não cabia). No lugar, a boca da galeria no escuro: um pano escuro de UM LADO SÓ, virado para cá (do Mirante,
  // que fica do outro lado, ele não existe), e embaixo dele a laje e as mísulas da varanda (um nada menores que as do Mirante, por dentro delas:
  // quando as duas salas aparecem juntas, a dele cobre a nossa)
  {
    const voidM = new THREE.MeshBasicMaterial({ color: 0x0b0c0c, fog: true }); // (a cor da névoa do Mirante: a galeria apagada, longe)
    const pv = (z0: number, z1: number, y0: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, TETO - y0), voidM);
      m.rotation.y = -Math.PI / 2;
      m.position.set(X1 - 0.01, (y0 + TETO) / 2, (z0 + z1) / 2);
      m.userData.noCollide = true; // (o fundo de uma abertura, a 21 m)
      m.userData.noPlan = true;
      m.userData.flat = true;
      kit.group.add(m);
    };
    pv(Z0, GALERIA.z, GALERIA.y);
    pv(GALERIA.z, Z1 + TW, GALERIA.patio);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(X1 - GALERIA.face, Z1 + TW - Z0), voidM);
    strip.rotation.x = Math.PI / 2;
    strip.position.set((GALERIA.face + X1) / 2, TETO - 0.01, (Z0 + Z1 + TW) / 2);
    strip.userData.noCollide = true;
    strip.userData.noPlan = true;
    kit.group.add(strip);
    // a laje da varanda (x 7 a 9,6; z -12,2 ao fundo; 22,98 a 23,3) e as três mísulas dela
    H.stone(2.58, 0.3, 5.58, M.dressed, 8.3, GALERIA.y - 0.17, -15.0);
    for (const cz of [-12.7, -14.9, -17.1])
      for (const [d, hh, ww, yy] of [[1.4, 0.4, 0.7, -0.52], [1.0, 0.4, 0.6, -0.92], [0.6, 0.4, 0.5, -1.32]] as const) H.stone(d - 0.02, hh - 0.02, ww - 0.02, M.dressed, GALERIA.face - d / 2, GALERIA.y + yy, cz);
  }
  // ── O TETO: três vigas de ferro de parede a parede (de frente para trás), nas mísulas; a do meio segura a corrente do lampião ──
  for (const x of [-5, 0, 5]) {
    H.add(placed(new THREE.BoxGeometry(0.4, 0.06, Z1 - Z0), M.ironDark, x, TETO - 0.62, (Z0 + Z1) / 2));
    H.add(placed(new THREE.BoxGeometry(0.08, 0.56, Z1 - Z0), M.ironDark, x, TETO - 0.31, (Z0 + Z1) / 2));
    corbel(H, M, x, TETO - 0.62, Z0, 0, 1, 0.6);
    corbel(H, M, x, TETO - 0.62, Z1, 0, -1, 0.6);
  }

  // ── A CORRENTE DE CARGA E O LAMPIÃO: o grande, na frente da armação, a 9,4 m (acima do mais alto que um arremesso chega) (a luz que conta a altura); o outro, curto, lá em cima, no canto do fundo ──
  const lanterns: { g: THREE.Group; at: THREE.Vector3; flame: THREE.Sprite; light: ReturnType<Kit['light']>; ph: number; base: number }[] = [];
  for (const [x, z, L, I, R] of [[0, -2.0, 17.2, 90, 20]] as const) {
    const g = new THREE.Group();
    g.position.set(x, TETO - 0.64, z);
    const ly = -L - 0.55;
    // (a corrente e a gaiola: duas malhas, uma por material)
    const cage: THREE.BufferGeometry[] = [];
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cage.push(new THREE.BoxGeometry(0.04, 0.56, 0.04).toNonIndexed().translate(dx, ly, dz));
    cage.push(new THREE.BoxGeometry(0.48, 0.06, 0.48).toNonIndexed().translate(0, ly + 0.3, 0));
    cage.push(new THREE.BoxGeometry(0.3, 0.12, 0.3).toNonIndexed().translate(0, ly + 0.38, 0));
    cage.push(new THREE.BoxGeometry(0.44, 0.06, 0.44).toNonIndexed().translate(0, ly - 0.3, 0));
    for (const c of cage) c.deleteAttribute('uv');
    g.add(new THREE.Mesh(mergeGeometries(cage)!, M.ironDark));
    const ch = chainGeometry([V(0, 0, 0), V(0, -L, 0)], 0.3, 0.04); // (elos de 30 cm: lá em cima, a 10 m ou mais, metade dos triângulos)
    const ring = new THREE.TorusGeometry(0.09, 0.025, 4, 8).toNonIndexed().translate(0, ly + 0.5, 0);
    const chN = ch.index ? ch.toNonIndexed() : ch;
    for (const gg of [chN, ring]) for (const k of Object.keys(gg.attributes)) if (k !== 'position' && k !== 'normal') gg.deleteAttribute(k);
    g.add(new THREE.Mesh(mergeGeometries([chN, ring])!, M.iron));
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0, true), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.22, 0.4, 1);
    flame.position.set(0, ly - 0.25, 0);
    g.add(flame);
    const glow = kit.flameGlow(0, 0, 0, 1.8);
    kit.group.remove(glow);
    glow.position.set(0, ly - 0.05, 0);
    g.add(glow);
    const light = kit.light(x, TETO - 0.64 + ly, z, 0xffa850, I);
    light.range = R;
    // (sem sombra de verdade: uma luz de ponto com sombra redesenha o salão inteiro seis vezes a cada passo; no celular, não cabe. A armação pousa
    // no chão pelas sombras de contato da sala)
    lanterns.push({ g, at: V(0, ly, 0), flame, light, ph: x + z, base: I });
    g.traverse((m) => (m.userData.noCollide = true)); // (no ar, a 11 m do chão ou mais: nada chega lá)
    kit.group.add(g);
  }
  // a fuligem do lampião no teto, em cima da corrente (o fogo que queima ali há muito tempo)
  kit.decal(1.6, 1.6, 's18soot', () => sootDiscTexture(), 0, TETO - 0.005, -2.0, Math.PI / 2, 0, 0.4);

  // ── AS PORTAS DA ESPIRAL (cenário: a posição e a altura são as do Mirante, que as via daqui; cegas, com o balcãozinho e a tocha) ──
  const dark = new THREE.MeshBasicMaterial({ color: 0x050606 });
  const titleTex = chalkTitleTexture();
  const door = (x: number, y: number, z: number, nx: number, nz: number, o2: { title: boolean; grate?: boolean; w?: number; h?: number; torch?: boolean }) => {
    const ry = Math.atan2(nx, nz);
    const at = (a: number, d: number, yy: number) => V(x + nx * d + Math.cos(ry) * a, yy, z + nz * d - Math.sin(ry) * a);
    const w = o2.w ?? (o2.grate ? 1.4 : 1.9);
    const h = o2.h ?? (o2.grate ? 1.3 : 2.65);
    const hole = new THREE.Mesh(archShape(w, h), dark);
    hole.position.copy(at(0, 0.012, y));
    hole.rotation.y = ry;
    hole.userData.noCollide = true; // (o fundo escuro do vão, rente à parede)
    hole.userData.flat = true;
    kit.group.add(hole);
    for (const s of [-1, 1]) {
      const q = at(s * (w / 2 + 0.15), 0.12, y + h / 2);
      H.add(placed(new THREE.BoxGeometry(0.3, h + 0.2, 0.24), M.dressed, q.x, q.y, q.z, ry));
    }
    const q = at(0, 0.12, y + h + 0.14);
    H.add(placed(new THREE.BoxGeometry(w + 0.6, 0.28, 0.24), M.dressed, q.x, q.y, q.z, ry));
    if (o2.grate) return;
    // o balcãozinho: a laje em duas mísulas e o parapeito cheio
    const p = at(0, 0.6, y - 0.12);
    H.add(placed(new THREE.BoxGeometry(w + 0.8, 0.24, 1.2), M.dressed, p.x, p.y, p.z, ry));
    for (const s of [-1, 1]) {
      const c = at(s * (w / 2 + 0.1), 0.45, y - 0.5);
      H.add(placed(new THREE.BoxGeometry(0.3, 0.5, 0.9), M.dressed, c.x, c.y, c.z, ry));
    }
    const f = at(0, 1.12, y + 0.45);
    H.add(placed(new THREE.BoxGeometry(w + 0.8, 0.9, 0.16), M.dressed, f.x, f.y, f.z, ry));
    for (const s of [-1, 1]) {
      const sd = at(s * (w / 2 + 0.32), 0.66, y + 0.45);
      H.add(placed(new THREE.BoxGeometry(0.16, 0.9, 1.0), M.dressed, sd.x, sd.y, sd.z, ry));
    }
    if (o2.torch !== false) {
      const tp = at(-(w / 2 + 1.0), 0.06, y + 1.9);
      kit.torch(tp.x, tp.y, tp.z, nx, nz, x + z);
      kit.soot(tp.x, tp.y + 0.35, tp.z, nx, nz, 0.7, 1.2);
    }
    if (o2.title) {
      const tt = at(0, 0.25, y + h + 0.5);
      kit.decal(1.1, 0.34, 'c2hallTitle', () => titleTex, tt.x, tt.y, tt.z, 0, ry);
    }
  };
  door(4.0, 18.0, Z1, 0, -1, { title: true, torch: false }); // s12, na parede da entrada, a +2 no mundo (sem tocha: quem a vê é o Mirante, e lá o lampião alto basta)
  door(X0, 14.0, -5.8, 1, 0, { title: true }); // s13, na esquerda, a -2
  // (as duas do fundo ficam SEM tocha: do patamar, as chamas delas caíam bem atrás da balança e disputavam o olho com ela; apagadas, a parede do
  // fundo fica no escuro e a máquina se recorta nela)
  door(-2.0, 10.0, Z0, 0, 1, { title: true, torch: false }); // s14, no fundo, a -6
  door(5.5, 8.0, Z0, 0, 1, { title: true, torch: false }); // s15, no fundo, a -8
  door(X1, 8.0, -5.8, -1, 0, { title: false, torch: false }); // s16, na direita (embaixo do Mirante), a -8, SEM TÍTULO (o Escrivão o escreve na s15, HISTORIA.md F2); sem tocha (embaixo da galeria, apagada)
  // a BOCA do atalho da s5 (o corredor que vem da Lousa de Pedra; a grade fica lá no fim dele, fechada): escura, a 2 m do chão, com o peitoril
  door(X0, BOCA_S5.y, BOCA_S5.z, 1, 0, { title: false, grate: true, w: BOCA_S5.w, h: BOCA_S5.h });
  B.stone(0.4, 0.14, BOCA_S5.w + 0.5, M.dressed, X0 + 0.2, BOCA_S5.y - 0.07, BOCA_S5.z);
  boxes.push(bx(X0, BOCA_S5.y - 0.14, BOCA_S5.z - BOCA_S5.w / 2 - 0.25, X0 + 0.4, BOCA_S5.y + BOCA_S5.h + 0.3, BOCA_S5.z + BOCA_S5.w / 2 + 0.25));
  // (o ar frio do corredor desce pela parede: o escorrido embaixo da boca)
  seep(kit, X0, BOCA_S5.y - 0.14, BOCA_S5.z + 0.4, 1, 0, 1.8, 0.7);

  // ── A ESCADA DE SERVIÇO: degraus de pedra lavrada em balanço (cada um um bloco, a 0,3 m), as mísulas na parede, o parapeito do lado do vão ──
  {
    const RUN = 0.3;
    const SLAB = 0.5; // (a altura de cada bloco embaixo do piso dele)
    const W = ESC.w;
    // o lance do fundo: de x 7 (o patamar do Mirante) ao canto, em z de Z0 a Z0 + W
    const zb0 = Z0;
    const zb1 = Z0 + W;
    for (let x = ESC.xTop; x > ESC.xCorner + 1e-6; x -= RUN) {
      const xa = Math.max(ESC.xCorner, x - RUN);
      const top = escBack(xa);
      H.stone(x - xa + 0.02, SLAB, W, M.dressed, (x + xa) / 2, top - SLAB / 2, (zb0 + zb1) / 2);
    }
    // o patamar do canto
    H.stone(ESC.xCorner - X0, 0.4, W, M.dressed, (X0 + ESC.xCorner) / 2, yCorner - 0.2, (zb0 + zb1) / 2);
    // o lance da esquerda: do canto ao pé, em x de X0 a X0 + W
    const xl0 = X0;
    const xl1 = X0 + W;
    for (let z = ESC.zCorner; z < ESC.zFoot - 1e-6; z += RUN) {
      const za = Math.min(ESC.zFoot, z + RUN);
      const top = escLeft(z);
      const hh = Math.min(SLAB, top);
      H.stone(xl1 - xl0, hh, za - z + 0.02, M.dressed, (xl0 + xl1) / 2, top - hh / 2, (z + za) / 2);
    }
    // o parapeito do lado do vão (acompanha os degraus) e o corrimão de ferro nele
    const pb = (x: number) => escBack(x) + 0.95;
    const plf = (z: number) => escLeft(z) + 0.95;
    H.add(wedgeX(ESC.xCorner, ESC.xTop, zb1, zb1 + 0.16, pb, (x) => escBack(x) - SLAB, sideM));
    H.add(wedgeZ(ESC.zCorner, 0.55, xl1, xl1 + 0.16, plf, (z) => Math.max(0, escLeft(z) - SLAB), sideM));
    // (o pé do parapeito: o pilarete onde ele acaba, rente ao chão, com o portão)
    // as mísulas embaixo, a cada 3 m
    for (let x = ESC.xTop - 1.5; x > ESC.xCorner; x -= 3) corbel(H, M, x, escBack(x) - SLAB, Z0, 0, 1, 0.6);
    for (let z = ESC.zCorner + 1.5; z < -6; z += 3) corbel(H, M, X0, escLeft(z) - SLAB, z, 1, 0, 0.6);
    corbel(H, M, X0, yCorner - 0.4, ESC.zCorner - W / 2, 1, 0, 0.9);
    // o portão no pé (trancado: abre depois da s18, como o do Mirante): o pilarete de pedra, as barras, a corrente com o cadeado
    const gz = 0.75;
    B.stone(0.36, 1.95, 0.36, M.dressed, xl1 + 0.06, 0.975, gz);
    B.stone(0.44, 0.12, 0.44, M.dressed, xl1 + 0.06, 2.0, gz);
    for (let k = 0; k <= 7; k++) B.add(placed(new THREE.BoxGeometry(0.045, 1.7, 0.045), M.iron, X0 + 0.1 + ((xl1 - 0.18 - X0 - 0.1) * k) / 7, 0.9, gz));
    for (const y of [0.14, 0.92, 1.7]) B.add(placed(new THREE.BoxGeometry(xl1 - X0 - 0.1, 0.06, 0.06), M.ironDark, (X0 + xl1) / 2 - 0.05, y, gz));
    {
      const ch = new THREE.Mesh(chainGeometry(catenary(V(xl1 - 0.12, 1.0, gz + 0.06), V(xl1 - 0.12, 0.95, gz + 0.06 + 0.001), 0.2), 0.08, 0.015), M.iron);
      B.add(placed(new THREE.BoxGeometry(0.07, 0.13, 0.1), M.ironDark, xl1 - 0.2, 0.84, gz + 0.08));
      ch.userData.noCollide = true; // (a corrente do cadeado, encostada nas barras: dentro da caixa do portão)
      kit.group.add(ch);
    }
    boxes.push(bx(X0, 0, gz - 0.2, xl1 + 0.26, 2.06, gz + 0.2));
    rects.push([X0, gz - 0.2, xl1 + 0.28, gz + 0.22]);
    // o jogador não entra embaixo da escada onde ela é baixa (até ela passar de 2,1 m); o dado bate nos degraus
    rects.push([X0, -3.4, xl1 + 0.18, gz]);
    for (let z = ESC.zCorner; z < ESC.zFoot; z += 1.5) {
      const zz = Math.min(ESC.zFoot, z + 1.5);
      boxes.push(bx(X0, Math.max(0, escLeft(zz) - SLAB - 0.05), z, xl1 + 0.16, escLeft(z) + 0.95, zz));
    }
  }

  // ── O CHÃO: o LAJEADO da armação (lajes grandes, mais claras: o lugar das pesagens), o GASTO de quem andou em volta lendo, a ÁGUA no canto ──
  {
    const lajeT = M.floorT;
    const laje = lambert(lajeT.map, 0xc6c4b8);
    laje.polygonOffset = true;
    laje.polygonOffsetFactor = -1;
    laje.polygonOffsetUnits = -1;
    const p = floorPlane(-6.6, 6.6, -12.2, -3.4, 0.004, laje, 3.6);
    p.userData.noCollide = true; // (rente ao chão: é o chão)
    kit.add(p);
    // a moldura do lajeado: uma faixa de pedra lavrada escura, rente
    const rim = lambert(lajeT.map, 0x7a7a70);
    rim.polygonOffset = true;
    rim.polygonOffsetFactor = -2;
    rim.polygonOffsetUnits = -2;
    for (const [x0, z0, x1, z1] of [[-6.6, -3.65, 6.6, -3.4], [-6.6, -12.2, 6.6, -11.95], [-6.6, -11.95, -6.35, -3.65], [6.35, -11.95, 6.6, -3.65]] as const) {
      const r = floorPlane(x0, x1, z0, z1, 0.006, rim, 1.2);
      r.userData.noCollide = true;
      kit.add(r);
    }
  }
  kit.wear([[9.1, -6.9], [7.6, -8.4], [7.4, -12.6], [4.2, -14.2], [0, -14.6], [-4.2, -14.0], [-7.9, -11.4], [-7.6, -7.8], [-7.9, -4.2], [-4.2, -2.4], [0, -2.0], [4.2, -2.4], [7.8, -4.4], [9.1, -6.9]], 1.2, 0);
  kit.wear([[0, -14.6], [0, -17.2]], 1.0, 0);
  kit.wear([[-1.8, -5.2], [1.8, -5.0]], 0.8, 0); // (na frente dos pratos, onde se posicionava o dado)
  // a água: a varanda do Mirante pinga lá de cima (23 m), no canto do fundo à direita; a poça e o escorrido na parede
  kit.puddle(8.7, -16.6, 1.5, 0.6);
  o.upd.push(((d) => (_dt: number, t: number) => d(t))(dripFn(kit.group, 8.75, GALERIA.y - 1.7, -16.6, 3.4)));
  for (const [x, y, z, nx, nz, s] of [[X1, 0.7, -16.8, -1, 0, 1.8], [X0, 0.6, -2.2, 1, 0, 1.6], [6.5, 0.6, Z0, 0, 1, 1.5], [-6.0, 0.5, Z0, 0, 1, 1.4], [X0, 0.7, -10.8, 1, 0, 1.4]] as const) kit.damp(x, y, z, nx, nz, s);
  kit.web(X0 + 0.05, 5.2, Z1 - 0.05, 1, 0, false, 0.9);
  kit.web(X1 - 0.05, 7.6, Z0 + 0.05, -1, 0, true, 0.9);
  // quem esperou embaixo do patamar: uma vela gasta e os riscos de quem contava os dias (na face do bloco do patamar, de frente para a armação)
  traces(kit, 1, -1.4, o.pz - 0.35, { x: -1.6, z: o.pz, nx: 0, nz: -1 }, 31);

  // ── O RELEVO DE JULGAR acima do altar do Eco (docs/cap2/textos.md §4, «como reforço»; o achado é a s13, A Lousa de Giz): a mesma tábua da série
  // dos achados (a balança cuja haste e travessão desenham o glifo, o vulto num prato, a tábua de sentença no outro), com o rótulo `julgar`
  // embaixo. Fica entre o tampo do altar e a lei, como um retábulo: o altar embaixo, quem julga no meio, a lei em cima. A tábua nasce atrás do
  // tampo (a 0,93 m, escondida nele) e a capa dela para 11 cm embaixo da lei. O rótulo fica a 1,28 m (acima do tampo, onde está a linha 2 a giz,
  // deitada: um não se confunde com o outro) e a ~2,6 m da tocha da lei. Tom baixo (0,62; a s13, mais clara, usa 0,5): a cal não pode ler como
  // escrita acesa, e longe da tocha o relevo precisa de um pouco mais para os vultos aparecerem
  // (o altar está em SALA.altar: x da parede -10, z -7,8; a lei em SALA.lei, y 2,75, 0,48 de altura)
  {
    const r = achadoRelief(kit, H, M, 'julgar', { x: X0, y: 1.816, z: -7.8, nx: 1, nz: 0, w: 1.1, words: ['julgar'], wordSize: 0.18, tone: 0.62, age: 0.3, seed: 1851 });
    boxes.push(r.box);
    rects.push(r.rect);
  }

  // ── O MOVIMENTO: os lampiões balançam devagar na corrente (o ar do poço) ──
  const tmp = new THREE.Vector3();
  o.upd.push((_dt, t) => {
    for (const ln of lanterns) {
      ln.g.rotation.z = 0.01 * Math.sin(t * 0.37 + ln.ph);
      ln.g.rotation.x = 0.007 * Math.sin(t * 0.29 + ln.ph * 1.3);
      ln.g.updateMatrix();
      tmp.copy(ln.at).applyMatrix4(ln.g.matrix);
      ln.light.pos.copy(tmp);
      ln.flame.material.map = kit.frame(t * 8 + ln.ph, true);
      ln.light.intensity = ln.base * (0.93 + 0.07 * Math.sin(t * 7.3 + ln.ph));
    }
  });

  // (as cornijas, a borda da galeria, as portas lá no alto, a escada, o rodapé, o portão: as caixas e os retângulos estão em `boxes` e `rects`).
  // SEM SOMBRA PROJETADA (desempenho): o lote cobre o salão inteiro, e cada luz com sombra o redesenhava seis vezes por mapa; a sombra dele, a 6 m
  // ou mais do chão ou rente às paredes, não se via
  for (const m of H.flush(kit, false)) {
    m.userData.noCollide = true;
    m.castShadow = false;
  }
}

// a parede do Mirante e as massas da s18 vistas de lá, para o DADO jogado da galeria (no Mirante, nas coordenadas dele): os pilares, os lintéis e
// o patamar. A balança e as cordas não: o dado cai entre elas
export function salaoBoxesMirante(): Box[] {
  const toM = (x: number, y: number, z: number) => V(-13.8 - z, y - 23.3, x - 18);
  const m = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => {
    const a = toM(x0, y0, z0);
    const b = toM(x1, y1, z1);
    return { min: a.clone().min(b), max: a.max(b) };
  };
  const out: Box[] = [];
  for (const [x, z] of [[-5.8, -4.2], [5.8, -4.2], [-5.8, -11.4], [5.8, -11.4]]) out.push(m(x - 0.7, 0, z - 0.7, x + 0.7, 7.8, z + 0.7));
  for (const z of [-4.2, -11.4]) out.push(m(-6.3, 7.8, z - 0.35, 6.3, 8.4, z + 0.35));
  out.push(m(-3.0, 0, 0.2, 10, 4.0, 2.0));
  return out;
}

function archShape(w: number, h: number) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return new THREE.ShapeGeometry(s, 8);
}
// uma rampa de pedra que sobe em x (o parapeito do lance do fundo) e outra em z (o da esquerda): o alto e o pé seguem as funções
function wedgeX(x0: number, x1: number, z0: number, z1: number, top: (x: number) => number, bot: (x: number) => number, mat: THREE.Material) {
  return ramp([x0, z0, x1, z1], (x) => top(x), (x) => bot(x), 'x', mat);
}
function wedgeZ(z0: number, z1: number, x0: number, x1: number, top: (z: number) => number, bot: (z: number) => number, mat: THREE.Material) {
  return ramp([x0, z0, x1, z1], (_x, z) => top(z), (_x, z) => bot(z), 'z', mat);
}
function ramp(r: [number, number, number, number], top: (x: number, z: number) => number, bot: (x: number, z: number) => number, axis: 'x' | 'z', mat: THREE.Material) {
  // (em pedaços de 1 m: o alto e o pé são retas entre as pontas de cada pedaço; a escada do fundo e a da esquerda são retas, então um pedaço basta)
  const [x0, z0, x1, z1] = r;
  const geo = new THREE.BoxGeometry(x1 - x0, 1, z1 - z0, axis === 'x' ? 8 : 1, 1, axis === 'z' ? 8 : 1).toNonIndexed();
  geo.translate((x0 + x1) / 2, 0.5, (z0 + z1) / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = p.getY(i) > 0.5 ? top(x, z) : bot(x, z);
    p.setY(i, y);
    if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z / 1.2, y / 1.2);
    else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x / 1.2, z / 1.2);
    else uv.setXY(i, x / 1.2, y / 1.2);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
// uma gota que cai (o desenho do `drip` de arch.ts, com o chão em 0)
function dripFn(parent: THREE.Object3D, x: number, yTop: number, z: number, period: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.07, 0.025), new THREE.MeshBasicMaterial({ color: 0x9fb4c4, fog: true }));
  m.userData.noCollide = true; // (uma gota)
  m.userData.noShadow = true;
  m.visible = false;
  parent.add(m);
  const fall = Math.sqrt((2 * yTop) / 9.8);
  return (t: number) => {
    const tt = t % period;
    if (tt > fall) {
      m.visible = false;
      return;
    }
    m.visible = true;
    m.position.set(x, yTop - 0.5 * 9.8 * tt * tt, z);
  };
}
// a fuligem redonda e macia no teto (pontilhada: o alphaTest do decalque recorta a borda)
let sootT: THREE.CanvasTexture | null = null;
function sootDiscTexture() {
  if (sootT) return sootT;
  const N = 32;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N - 0.5;
      const v = (y + 0.5) / N - 0.5;
      const a = Math.atan2(v, u);
      const edge = 0.5 * (1 + 0.16 * Math.sin(a * 3 + 0.7) + 0.1 * Math.sin(a * 5 + 2.3));
      const k = Math.max(0, Math.min(1, (1 - Math.hypot(u, v) / edge) * 1.3));
      const o = (y * N + x) * 4;
      img.data[o] = 12;
      img.data[o + 1] = 10;
      img.data[o + 2] = 9;
      img.data[o + 3] = ((x * 7 + y * 13) % 5) / 5 < k * k * 0.9 ? 255 : 0;
    }
  g.putImageData(img, 0, 0);
  sootT = new THREE.CanvasTexture(c);
  sootT.magFilter = sootT.minFilter = THREE.NearestFilter;
  sootT.colorSpace = THREE.SRGBColorSpace;
  return sootT;
}
// o TÍTULO A GIZ em cima de uma porta da espiral, visto de longe: riscos curtos e tortos (nada que forme um glifo; cada sala põe o dela)
let titleT: THREE.CanvasTexture | null = null;
function chalkTitleTexture() {
  if (titleT) return titleT;
  const Wd = 44;
  const Hd = 14;
  const data = new Uint8ClampedArray(Wd * Hd * 4);
  const plot: Plot = (px, py, k) => {
    if (px < 0 || py < 0 || px >= Wd || py >= Hd || k < 0) return;
    const o = (py * Wd + px) * 4;
    const c = CHALK_RGB[k];
    data[o] = c[0] * 200;
    data[o + 1] = c[1] * 200;
    data[o + 2] = c[2] * 196;
    data[o + 3] = 255;
  };
  for (const [x0, y0, x1, y1] of [[4, 5, 11, 4], [14, 5, 19, 6], [22, 4, 30, 5], [33, 5, 39, 4], [7, 9, 15, 10], [18, 9, 27, 9], [30, 10, 36, 9]] as const) chalkAlong(plot, [[x0, y0], [x1, y1]], 0, 20, 1.6);
  const c = document.createElement('canvas');
  c.width = Wd;
  c.height = Hd;
  const g = c.getContext('2d')!;
  const img = g.createImageData(Wd, Hd);
  img.data.set(data);
  g.putImageData(img, 0, 0);
  titleT = new THREE.CanvasTexture(c);
  titleT.magFilter = titleT.minFilter = THREE.NearestFilter;
  titleT.generateMipmaps = false;
  titleT.colorSpace = THREE.SRGBColorSpace;
  return titleT;
}
// ══ A PLACA DA PORTA SUBINDO DO CHÃO (cenógrafo, DESIGN.md §161 «A arte»). Do altar, a 11 m e com o olho a 1,6 m, uma placa de 7 cm de altura
// é um risco: o que a recorta do lajeado é a JUNTA ESCURA em volta (o vão no chão de onde ela saiu, 5 cm de cada lado, que só existe com ela em
// cima) e o PÓ que ela levanta ao subir (do vão para fora e para cima, 1,6 s, junto com o olhar da câmera). Nenhuma luz nela, nada que pulse: a
// placa é a de sempre (a mesma cara, `pressurePlate`); e embaixo do chão, antes do «PLACA», nada disto existe. Devolve o `update(k, dt)` (k = o
// quanto ela subiu, 0 a 1) ══
export function plateReveal(kit: Kit, x: number, z: number, half: number) {
  const G = 0.05;
  const o = half + G;
  const seam: THREE.BufferGeometry[] = [];
  for (const [cx, cz, w, d] of [[0, -half - G / 2, 2 * o, G], [0, half + G / 2, 2 * o, G], [-half - G / 2, 0, G, 2 * half], [half + G / 2, 0, G, 2 * half]]) {
    seam.push(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x + cx, 0.004, z + cz));
  }
  const ring = new THREE.Mesh(mergeGeometries(seam)!, new THREE.MeshBasicMaterial({ color: 0x050404, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  seam.forEach((g) => g.dispose());
  ring.visible = false;
  ring.userData.noCollide = true; // (rente ao chão: é a junta)
  ring.userData.noShadow = true;
  kit.group.add(ring);
  // o PÓ ASSENTADO em volta: o que a placa empurrou para fora do vão ao subir fica no lajeado, uma mancha clara e fosca (com luz de verdade, Lambert:
  // é pó, não brilho) que dobra o tamanho do que se vê de longe. Fica depois que o pó do ar baixa
  const patchM = new THREE.MeshLambertMaterial({ map: settledDustTexture(), transparent: true, opacity: 0, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(2 * half + 1.3, 2 * half + 1.3).rotateX(-Math.PI / 2), patchM);
  patch.position.set(x, 0.003, z);
  patch.renderOrder = 1;
  patch.visible = false;
  patch.userData.noCollide = true;
  patch.userData.noShadow = true;
  kit.group.add(patch);
  const N = 56;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xb8ab98, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const dust = new THREE.Points(geo, mat);
  dust.frustumCulled = false;
  dust.visible = false;
  dust.userData.noCollide = true;
  kit.group.add(dust);
  let life = 0;
  let prev = 0;
  return (k: number, dt: number) => {
    ring.visible = k > 0.01;
    patch.visible = k > 0.01;
    patchM.opacity = Math.min(1, k * 1.2);
    if (k > 0.01 && prev <= 0.01 && k - prev < 0.3) {
      // (só quando ela SOBE: num jogo carregado com o Eco, ela já aparece em cima, sem pó)
      // o pó sai do vão, nos quatro lados, para fora e para cima
      for (let i = 0; i < N; i++) {
        const side = i % 4;
        const t = Math.random() * 2 - 1;
        const nx = side === 0 ? -1 : side === 1 ? 1 : 0;
        const nz = side === 2 ? -1 : side === 3 ? 1 : 0;
        pos[i * 3] = x + (nx ? nx * (half + G / 2) : t * half);
        pos[i * 3 + 1] = 0.03;
        pos[i * 3 + 2] = z + (nz ? nz * (half + G / 2) : t * half);
        vel[i * 3] = nx * (0.25 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.15;
        vel[i * 3 + 1] = 0.35 + Math.random() * 0.55;
        vel[i * 3 + 2] = nz * (0.25 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.15;
      }
      life = 1.6;
    }
    prev = k;
    dust.visible = life > 0;
    if (life <= 0) return;
    life -= dt;
    for (let i = 0; i < N; i++) {
      vel[i * 3 + 1] -= 0.7 * dt;
      vel[i * 3] *= 1 - 1.2 * dt;
      vel[i * 3 + 2] *= 1 - 1.2 * dt;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] = Math.max(0.02, pos[i * 3 + 1] + vel[i * 3 + 1] * dt);
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.min(0.85, life * 0.9);
  };
}

// o pó assentado em volta da placa (o quadrado do meio, onde ela está, vazio; a mancha mais densa rente à junta e esgarçada para fora, pontilhada)
let settledT: THREE.CanvasTexture | null = null;
function settledDustTexture() {
  if (settledT) return settledT;
  const N = 48;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  let s = 6151;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // (a placa ocupa 1,4 de 2,7 m: o meio, de 12,4 a 35,6 px, fica vazio)
  const IN = (1.4 / 2.7) * N * 0.5;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = Math.abs(x + 0.5 - N / 2);
      const dy = Math.abs(y + 0.5 - N / 2);
      const d = Math.max(dx, dy) - IN; // (a distância à borda da placa, em px: o pó segue o quadrado dela)
      const ang = Math.atan2(dy, dx);
      const reach = N / 2 - IN - 1.5 - 2.5 * (0.5 + 0.5 * Math.sin(ang * 7 + x * 0.3));
      const k = d < 0 ? 0 : Math.max(0, 1 - d / reach);
      const o = (y * N + x) * 4;
      const v = 126 + Math.round(r() * 26); // (o cinza da pedra moída: sob as tochas, um cinza quente já vira laranja)
      img.data[o] = v;
      img.data[o + 1] = v - 2;
      img.data[o + 2] = v - 6;
      img.data[o + 3] = r() < k * k * 1.15 ? Math.round(150 + 80 * k) : 0;
    }
  g.putImageData(img, 0, 0);
  settledT = new THREE.CanvasTexture(c);
  settledT.magFilter = settledT.minFilter = THREE.NearestFilter;
  settledT.generateMipmaps = false;
  settledT.colorSpace = THREE.SRGBColorSpace;
  return settledT;
}

// JUNTA OS DECALQUES (desempenho, como na s17): o que a sala pôs no grupo desde `before` e é chapado na superfície (fuligem, gasto, umidade, teias,
// a poça, o escorrido, os títulos a giz, os fundos escuros das portas) vira um desenho por material, com a mesma ordem de desenho. Os brilhos das
// tochas (um material cada, que a chama mexe) e o que tem uma peça só ficam como estão
export function mergeFlatSince(kit: Kit, before: Set<THREE.Object3D>) {
  const by = new Map<string, THREE.Mesh[]>();
  for (const o of kit.group.children) {
    const m = o as THREE.Mesh;
    if (before.has(m) || !m.isMesh || Array.isArray(m.material) || m.userData.merge) continue;
    const mat = m.material as THREE.Material;
    const flat = mat.polygonOffset || m.userData.flat;
    if (!flat) continue; // (os brilhos das tochas têm um material cada: não se juntam com nada)
    const key = `${mat.uuid}|${m.renderOrder}`;
    const l = by.get(key) ?? [];
    l.push(m);
    by.set(key, l);
  }
  by.forEach((ms) => {
    if (ms.length < 2) return;
    const geos = ms.map((m) => {
      m.updateMatrix();
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      return g;
    });
    const merged = mergeGeometries(geos);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const out = new THREE.Mesh(merged, ms[0].material);
    out.renderOrder = ms[0].renderOrder;
    out.userData.noCollide = true; // (decalques e fundos escuros, rentes às superfícies)
    out.userData.noShadow = true;
    out.userData.noPlan = ms.every((m) => m.userData.noPlan);
    kit.group.add(out);
    for (const m of ms) {
      kit.group.remove(m);
      m.geometry.dispose();
    }
  });
}
