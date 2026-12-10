// A SALA-QUADRO DE ESTILO DO CAPÍTULO 4 · TROCA (?vitrine=cap4; docs/cap4/arte.md). FORA da lista de salas do jogo: não tem puzzle, não é
// salva, não conta furo nenhum. A régua do visual do capítulo, como a cap2estilo foi para o 2.
// O LUGAR: "a pedra de origem". Uma caverna (a Casa já não é obra: é rocha, com veios de cobre que brilham verde no escuro), e no meio dela um
// pedaço de construção ISOLADO, sem parede nenhuma em volta: um tablado de lajes e um arco sozinho, de pé no nada. Pelo arco se vê a pedra mais
// velha da Casa, com a frase talhada «ALGUÉM ACENDER CASA ?» (HISTORIA.md F4, s9), ao lado do único fogo, o que o jogador acendeu. No fundo,
// cavado na rocha, o arquivo: centenas de tábuas iguais, em nichos, sem nome nenhum.
// A face nova (a TROCA): as duas estelas da frente trocaram de lugar. Cada uma está em pé na marca clara que a OUTRA deixou nas lajes (a alta e
// estreita numa marca larga e baixa; a larga numa marca estreita), e os riscos de arrasto das duas se cruzam no meio. No arquivo, duas tábuas
// também trocaram de nicho (uma alta num nicho baixo, saindo para fora; uma baixa num nicho alto, sobrando vão).
// O CAMINHO DO OLHO: o arco no meio do quadro; dentro dele, o calor do braseiro na pedra de origem e a frase; em volta, o escuro da caverna e
// o verde dos cristais; na frente, as estelas e as marcas (quem olha de perto descobre a troca).
import * as THREE from 'three';
import { Kit } from '../kit';
import { flagstones, floorPlane, masonry, reliefMat, ST, stoneBox } from '../arch';
import { makeBrazier } from '../brazier';
import { THEMES } from '../textures';
import { Batch } from '../peso';
import { mergeInto, rockDome, rockMass, rockMat, rockSheet, rockTexture } from '../rocha';
import { PALETTES } from '../palettes';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// A PALETA PROPOSTA (38 cores; registrada só quando esta sala é montada: nenhuma sala do jogo muda sem a chave). "Abaixo do meio; cavernas
// com trechos construídos isolados; rocha bruta, veios minerais, o verde-cobre; só o fogo que o jogador acende e os brilhos minerais." A rocha
// é um cinza-terra quase sem cor; a única cor do lugar é o VERDE-COBRE dos cristais (do veio apagado ao cristal aceso). Sai do cap. 3: o azul do
// vazio, o cinza da cantaria (o pouco que foi construído usa os tons da rocha clara), o branco dos ecos, o céu (aqui não há furo de céu à vista).
export const PALETTE_CAP4 = [
  // os pretos e a ROCHA (cinza-terra), do fundo ao claro
  '#000000', '#0a0a0b', '#141413', '#1f1e1c', '#2d2b28', '#3e3b36', '#55504a', '#726a60',
  // a pedra ACESA pela chama (morna; os marrons queimados seguram o brilho da chama no ar)
  '#2a180e', '#3a2214', '#5e4a3a', '#8a7056', '#b09878',
  // o VERDE-COBRE dos cristais (do veio no escuro ao cristal aceso)
  '#0e2624', '#17443e', '#2a7466', '#4fb89c', '#a6f0d6',
  // o FOGO, o DOURADO da escrita acesa, o MARFIM das frases apagadas (nunca saem)
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8', '#d89a5c', '#f0c890',
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  '#d6cbb0',
  // ELA (nunca saem), a CAL e o branco (a cal das escritas comuns)
  '#4a3a7a', '#7a5ab0', '#b18cff', '#4a1020', '#a02840', '#ff4d6d',
  '#7fffb0', '#ffffff',
];

const ISL = { x0: -3.0, x1: 3.0, z0: -10.6, z1: -3.6, y: 0.18 }; // o tablado de lajes
const ARCH = { z: -6.0, half: 1.25, spring: 2.5, pier: 0.62 };
const ORIGEM = { x: 0, z: -9.3 }; // a pedra de origem
const BRAZ = { x: -1.9, z: -8.6 }; // (à esquerda da pedra, dentro do arco para quem vem pela frente)
const ST_L = { x: -2.35, z: -4.25 }; // a estela alta (estava à direita)
const ST_R = { x: 2.35, z: -4.25 }; // a estela larga (estava à esquerda)
const ARQ_Z = -19.2; // a parede do arquivo

export function buildCap4Estilo(ctx: Ctx): Room {
  // a pedra lavrada do pouco que foi construído aqui: a mesma rocha da caverna, cortada (cinza-terra claro, argamassa quase preta). O tema
  // entra só quando a sala é montada: nada do jogo muda sem a chave
  THEMES.troca ??= {
    stone: [[92, 86, 76], [102, 95, 84], [84, 79, 70], [98, 92, 82]],
    mortar: '#100e0c',
    floor: [[82, 77, 68], [92, 86, 76], [74, 70, 62]],
    floorGap: '#0c0b09',
  };
  PALETTES[4] = PALETTE_CAP4;
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];

  // ══ OS MATERIAIS: a rocha (com os veios de cobre que brilham), a rocha do chão, a pedra lavrada do arco e das estelas, as lajes ══
  const rockT = rockTexture({ seed: 841, base: ['#1c1a17', '#23211d', '#2b2823', '#34302a', '#3d3831'], crack: '#050403', cells: 18, strata: 0.8, cracks: 5, vein: { color: '#2a6a5c', glow: '#5fd0b0', n: 1 } });
  const rock = rockMat(rockT, { bump: 6, glowK: 0.5 });
  // (a cúpula sem veio: o ladrilho da textura se repete a cada 2,4 m e, no teto inteiro, o veio virava chuva riscada. O veio fica nos penedos,
  // nas estalactites e no chão, onde o cobre aflora junto dos cristais)
  const domeM = rockMat(rockTexture({ seed: 848, base: ['#1c1a17', '#23211d', '#2b2823', '#34302a', '#3d3831'], crack: '#050403', cells: 18, strata: 0.8, cracks: 5 }), { bump: 6 });
  const floorRockT = rockTexture({ seed: 842, base: ['#22201c', '#292620', '#302c26', '#37332c'], crack: '#060504', cells: 22, strata: 0.3, cracks: 3, vein: { color: '#24564c', glow: '#3fa08a', n: 1 } });
  const floorRock = rockMat(floorRockT, { bump: 4, glowK: 0.35 });
  const dressed = reliefMat(masonry({ rows: [22, 32], blocks: [40, 76], seed: 843, theme: 'troca', tint: 1.05, cracks: 0.3 }), 3);
  const slabs = reliefMat(flagstones(844, 'troca'), 4);

  // ══ A CAVERNA ══
  const dome = rockDome({ x: 0, y: -1.5, z: -8.5, rx: 12.5, ry: 10.5, rz: 13.5, amp: 1.1, freq: 0.28, seed: 845, seg: 56, floorY: -0.3 });
  kit.add(mergeInto([dome], domeM));
  const floorG = rockSheet({
    origin: new THREE.Vector3(-14, -0.05, 6),
    u: new THREE.Vector3(1, 0, 0),
    v: new THREE.Vector3(0, 0, -1),
    lu: 28,
    lv: 29,
    cell: 0.6,
    amp: 0.12,
    freq: 0.5,
    seed: 846,
    // (o chão desce um pouco em volta do tablado e sobe para as paredes)
    bulge: (s, t) => {
      const x = -14 + s;
      const z = 6 - t;
      const r = Math.hypot(x / 12, (z + 8.5) / 13);
      return -0.12 + Math.max(0, r - 0.72) * 2.4;
    },
  });
  kit.add(mergeInto([floorG], floorRock));
  // os penedos e as colunas naturais (a caverna tem chão de verdade: o que caiu do teto ficou)
  const masses: THREE.BufferGeometry[] = [];
  const bould: [number, number, number, number, number, number][] = [
    [-6.4, -2.2, 2.6, 1.9, 2.2, 0.4],
    [-7.8, -6.0, 1.8, 3.4, 1.6, 1.2],
    [6.8, -3.4, 2.2, 1.5, 1.8, 2.1],
    [7.6, -11.5, 2.0, 4.2, 2.0, 0.3],
    [-5.0, -14.6, 1.4, 1.1, 1.2, 1.7],
    [4.4, 0.6, 1.6, 1.0, 1.4, 0.9],
    [-3.9, 1.4, 1.1, 0.7, 1.0, 2.5],
  ];
  bould.forEach(([x, z, w, h, d, ry], i) => {
    masses.push(rockMass({ x, y: h / 2 - 0.15, z, w, h, d, seed: 850 + i, amp: 0.22, freq: 1.1, rotY: ry, round: 0.45, cell: 0.32 }));
    kit.contact(x, z, w * 1.5, d * 1.5);
    rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]);
  });
  // as estalactites que descem do teto (poucas, grossas, longe do arco)
  for (const [x, z, h] of [[-5.5, -9.5, 2.6], [5.8, -7.2, 3.2], [-2.8, -15.2, 2.0], [3.6, -14.0, 2.4]] as const) masses.push(rockMass({ x, y: 8.4 - h / 2, z, w: 0.7, h, d: 0.7, seed: 870 + x * 3, amp: 0.1, round: 0.6, cell: 0.25 }));
  kit.add(mergeInto(masses, rock));

  // ══ O PEDAÇO DE OBRA ISOLADO: o tablado de lajes (com a borda partida) e o ARCO sozinho ══
  {
    // o miolo, inteiro, e a borda: lajes soltas, umas faltando, umas tortas
    kit.add(floorPlane(ISL.x0 + 0.6, ISL.x1 - 0.6, ISL.z0 + 0.6, ISL.z1 - 0.6, ISL.y, slabs, 2 * ST));
    B.add(stoneBox(ISL.x1 - ISL.x0 - 1.2, ISL.y + 0.2, ISL.z1 - ISL.z0 - 1.2, dressed, 0, ISL.y / 2 - 0.1 - 0.005, (ISL.z0 + ISL.z1) / 2));
    let k = 0;
    const edge = (x: number, z: number) => {
      k++;
      const miss = [3, 8, 13, 14, 21].includes(k);
      if (miss) return;
      const s = stoneBox(0.58, ISL.y + 0.18, 0.58, dressed, x, ISL.y / 2 - 0.09, z);
      s.rotation.set(Math.sin(k * 3.1) * 0.05, Math.sin(k * 1.7) * 0.08, Math.sin(k * 2.3) * 0.05);
      if (k % 5 === 2) s.position.y -= 0.06;
      B.add(s);
    };
    for (let x = ISL.x0 + 0.3; x < ISL.x1; x += 0.6) {
      edge(x, ISL.z1 - 0.3);
      edge(x, ISL.z0 + 0.3);
    }
    for (let z = ISL.z1 - 0.9; z > ISL.z0 + 0.6; z -= 0.6) {
      edge(ISL.x0 + 0.3, z);
      edge(ISL.x1 - 0.3, z);
    }
    rects.push([ISL.x0, ISL.z0, ISL.x1, ISL.z1, ISL.y]);
  }
  // O ARCO: dois pés de pedra lavrada, aduelas, e em cima do lado esquerdo um resto de parede (a obra ia continuar e parou)
  const y0 = ISL.y;
  {
    const { z, half, spring, pier } = ARCH;
    for (const sx of [-1, 1]) {
      const cx = sx * (half + pier / 2);
      B.stone(pier + 0.16, 0.3, 0.86, dressed, cx, y0 + 0.15, z); // a base
      B.stone(pier, spring - 0.5, 0.72, dressed, cx, y0 + 0.3 + (spring - 0.5) / 2, z);
      B.stone(pier + 0.18, 0.22, 0.86, dressed, cx, y0 + spring - 0.09, z); // a imposta
      rects.push([cx - pier / 2 - 0.1, z - 0.45, cx + pier / 2 + 0.1, z + 0.45]);
    }
    const NV = 11;
    const TH = 0.5;
    for (let k = 0; k < NV; k++) {
      const a0 = Math.PI - (k / NV) * Math.PI;
      const a1 = Math.PI - ((k + 1) / NV) * Math.PI;
      const am = (a0 + a1) / 2;
      const len = (half + TH / 2) * (Math.PI / NV) - 0.025;
      const v = stoneBox(len, TH, 0.7, dressed, 0, 0, 0);
      v.position.set(Math.cos(am) * (half + TH / 2), y0 + spring + Math.sin(am) * (half + TH / 2), z);
      v.rotation.z = am - Math.PI / 2;
      if (k === 5) v.position.y -= 0.07; // (a chave escorregou um dedo: o arco não tem parede que o segure)
      B.add(v);
    }
    // o tímpano de cima, só de um lado e em degraus (a parede que ia nascer do arco)
    const top = y0 + spring + half + TH;
    B.stone(1.3, 0.5, 0.7, dressed, -1.55, top - 0.15, z);
    B.stone(0.8, 0.45, 0.7, dressed, -1.85, top + 0.32, z);
    B.stone(0.62, 1.5, 0.7, dressed, -(half + pier / 2) - 0.0, y0 + spring + 0.75, z);
    B.stone(0.62, 1.1, 0.7, dressed, half + pier / 2, y0 + spring + 0.55, z);
    // as pedras que caíram dele, no tablado e fora
    for (const [x, zz, ry] of [[1.9, -6.8, 0.5], [3.4, -5.6, 1.2]] as const) {
      const s = stoneBox(0.55, 0.4, 0.7, dressed, 0, 0, 0);
      s.position.set(x, x > 3 ? 0.18 : y0 + 0.2, zz);
      s.rotation.set(0.1, ry, 0.08);
      B.add(s);
      kit.contact(x, zz, 1.0, 1.0, x > 3 ? 0 : y0);
    }
  }
  // A PEDRA DE ORIGEM: um bloco velho, mais escuro e mais gasto que o resto, com a frase talhada na face; o fogo ao lado
  {
    const o = rockMass({ x: ORIGEM.x, y: y0 + 1.25, z: ORIGEM.z, w: 2.3, h: 2.5, d: 0.75, seed: 881, amp: 0.05, round: 0.12, cell: 0.3 });
    const oldM = reliefMat(masonry({ rows: [128, 128], blocks: [128, 128], vjoint: false, seed: 882, theme: 'troca', tint: 0.8, cracks: 0.8 }), 2.5);
    kit.add(mergeInto([o], oldM));
    // a face lisa onde a frase foi talhada (um plano encostado, para a escrita assentar)
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1), oldM);
    face.position.set(ORIGEM.x, y0 + 1.6, ORIGEM.z + 0.39);
    kit.add(face);
    kit.inscribe({ words: ['alguem', 'acender', 'casa', 'perg'], x: ORIGEM.x, y: y0 + 1.62, z: ORIGEM.z + 0.4, nx: 0, nz: 1, size: 0.3, age: 0.55, seed: 883 });
    kit.contact(ORIGEM.x, ORIGEM.z, 3.0, 1.4, y0);
    rects.push([ORIGEM.x - 1.2, ORIGEM.z - 0.45, ORIGEM.x + 1.2, ORIGEM.z + 0.45]);
  }
  const braz = makeBrazier(kit, ctx, BRAZ.x, BRAZ.z, true, 1, y0, 1.6);
  boxes.push(...braz.boxes);
  rects.push(braz.rect);

  // ══ A TROCA: as duas estelas e as marcas de quem estava onde ══
  {
    // a alta e estreita (à esquerda) e a larga e baixa (à direita); as duas da mesma pedra, gastas igual
    B.stone(0.48, 1.95, 0.28, dressed, ST_L.x, y0 + 0.975, ST_L.z);
    B.stone(0.56, 0.1, 0.36, dressed, ST_L.x, y0 + 1.98, ST_L.z); // a capa
    B.stone(1.15, 1.05, 0.3, dressed, ST_R.x, y0 + 0.525, ST_R.z);
    B.stone(1.23, 0.1, 0.38, dressed, ST_R.x, y0 + 1.08, ST_R.z);
    rects.push([ST_L.x - 0.3, ST_L.z - 0.2, ST_L.x + 0.3, ST_L.z + 0.2], [ST_R.x - 0.6, ST_R.z - 0.2, ST_R.x + 0.6, ST_R.z + 0.2]);
    // em cada uma, UMA palavra (o nome que a pedra dava): ALGUÉM na alta, VOCÊ na larga. Trocadas as pedras, trocaram-se os nomes (F4: a Troca
    // põe VOCÊ no lugar de ALGUÉM). Gastas, sem moldura (moldura é a marca do confirmado)
    kit.inscribe({ words: ['alguem'], x: ST_L.x, y: y0 + 1.45, z: ST_L.z + 0.145, nx: 0, nz: 1, size: 0.3, age: 0.45, seed: 861 });
    kit.inscribe({ words: ['voce'], x: ST_R.x, y: y0 + 0.62, z: ST_R.z + 0.155, nx: 0, nz: 1, size: 0.3, age: 0.45, seed: 862 });
    // a MARCA CLARA nas lajes onde cada uma ficou muito tempo (a poeira não pegou ali): debaixo da alta, a marca larga da outra; debaixo da
    // larga, a marca estreita da alta. A marca sobra para os lados (ou falta): o olho acha que não encaixa
    const mark = new THREE.MeshBasicMaterial({ color: 0x8a8070, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
    const plate = (w: number, d: number, x: number, z: number) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mark);
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, y0 + 0.012, z);
      p.renderOrder = 2;
      kit.group.add(p);
    };
    plate(1.2, 0.36, ST_L.x, ST_L.z); // (a da larga, debaixo da alta)
    plate(0.5, 0.32, ST_R.x, ST_R.z); // (a da alta, debaixo da larga: escondida embaixo dela, só a sombra mostra)
    // os RISCOS DE ARRASTO: cada pedra foi arrastada até o lugar da outra; os dois rastros se cruzam no meio do tablado (um passa pela frente
    // do arco, o outro faz a curva por dentro dele)
    kit.decal(4.6, 1.1, 'c4drag', () => dragTexture(1), 0, y0 + 0.014, ST_L.z - 0.15, -Math.PI / 2, 0, 0.16);
    kit.decal(4.6, 1.1, 'c4drag2', () => dragTexture(2), 0, y0 + 0.016, ST_L.z - 0.2, -Math.PI / 2, 0, -0.16);
  }

  // ══ O ARQUIVO NA ROCHA (o fundo): nichos cavados em fileiras, uma tábua igual em cada; ninguém tem nome ══
  {
    const geos: THREE.BufferGeometry[] = [];
    const holes: THREE.BufferGeometry[] = [];
    const tabM = reliefMat(masonry({ rows: [128, 128], blocks: [128, 128], vjoint: false, seed: 890, theme: 'troca', tint: 0.95, cracks: 0.5 }), 2);
    const COLS = 15;
    const ROWS = 6;
    const W = 0.42;
    const H = 0.55;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const x = -((COLS - 1) * W * 1.25) / 2 + c * W * 1.25 + (r % 2) * 0.1;
        const y = 0.7 + r * H * 1.3;
        // (a parede é curva: as pontas recuam)
        const z = ARQ_Z + 0.3 + Math.abs(x) * Math.abs(x) * 0.03;
        const swapTall = r === 2 && c === 9; // a alta no nicho baixo (sai para fora)
        const swapShort = r === 3 && c === 9; // a baixa no nicho alto (sobra vão)
        const nh = swapShort ? H * 1.25 : H;
        const hole = new THREE.PlaneGeometry(W + 0.08, nh + 0.08);
        hole.translate(x, y, z + 0.01);
        holes.push(hole);
        if ((r * 7 + c * 3) % 11 === 0 && !swapTall && !swapShort) continue; // (vazios)
        const th = swapTall ? H * 1.35 : swapShort ? H * 0.7 : H * (0.9 + ((r + c) % 3) * 0.02);
        const g = new THREE.BoxGeometry(W, th, 0.08);
        g.rotateY(((r * 5 + c) % 7) * 0.012 - 0.03);
        g.translate(x, y - nh / 2 + th / 2 + 0.02, z + 0.06 + (swapTall ? 0.08 : 0));
        geos.push(g);
      }
    const holeMesh = mergeInto(holes.map((h) => {
      const g = h.toNonIndexed();
      g.computeVertexNormals();
      return g;
    }), new THREE.MeshBasicMaterial({ color: 0x050404 }));
    kit.group.add(holeMesh);
    const tabMesh = mergeInto(geos.map((g) => {
      const q = g.toNonIndexed();
      q.computeVertexNormals();
      return q;
    }), tabM);
    kit.add(tabMesh);
    // a parede do arquivo: rocha aplainada (marcas de talhadeira), e a rocha bruta em volta
    const wallG = rockSheet({ origin: new THREE.Vector3(-8, -0.3, ARQ_Z), u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, 1, 0), lu: 16, lv: 8.5, cell: 0.5, amp: 0.06, freq: 0.9, seed: 891, bulge: (s) => -Math.pow(s - 8, 2) * 0.03 });
    kit.light(0, 3.2, ARQ_Z + 3.5, 0x4fd8b0, 16); // (o arquivo no verde dos cristais do pé dele)
    kit.add(mergeInto([wallG], reliefMat(masonry({ rows: [10, 14], blocks: [128, 128], vjoint: false, seed: 892, theme: 'troca', tint: 0.75, cracks: 0.4 }), 3)));
  }

  // ══ OS CRISTAIS (o verde-cobre: a única cor do lugar, e a única luz além do fogo) ══
  {
    const cryM = new THREE.MeshLambertMaterial({ color: 0x2a7466, emissive: 0x2fa88c, emissiveIntensity: 0.55, flatShading: true });
    const geos: THREE.BufferGeometry[] = [];
    const cluster = (x: number, y: number, z: number, n: number, s: number, seed: number, up = new THREE.Vector3(0, 1, 0)) => {
      let q = seed;
      const r = () => ((q = (q * 16807) % 2147483647) & 0xffff) / 0x10000;
      for (let i = 0; i < n; i++) {
        const h = s * (0.5 + r() * 0.9);
        const w = s * (0.08 + r() * 0.07);
        const g = new THREE.CylinderGeometry(w * 0.15, w, h, 6, 1);
        g.translate(0, h / 2, 0);
        const dir = up.clone().add(new THREE.Vector3((r() - 0.5) * 1.2, (r() - 0.5) * 0.4, (r() - 0.5) * 1.2)).normalize();
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
        g.translate(x + (r() - 0.5) * s * 0.5, y, z + (r() - 0.5) * s * 0.5);
        geos.push(g.toNonIndexed());
      }
      kit.light(x + up.x * s * 0.6, y + up.y * s * 0.6, z + up.z * s * 0.6, 0x4fd8b0, s * 10);
    };
    cluster(-6.0, 1.6, -2.4, 9, 1.0, 11); // (no penedo da esquerda, na frente: a moldura do quadro)
    cluster(-5.2, 0.0, -0.6, 6, 0.7, 13);
    cluster(-3.6, 0.0, -3.2, 5, 0.75, 41); // (no pé das estelas, fora do tablado: a luz verde de baixo nas pedras e nos nomes)
    cluster(3.7, 0.0, -3.4, 5, 0.7, 43);
    cluster(6.6, 1.3, -3.6, 7, 0.9, 17);
    cluster(7.3, 0.2, -9.0, 8, 1.1, 19, new THREE.Vector3(-0.6, 0.8, 0));
    cluster(-5.8, 0.0, -15.6, 9, 1.3, 23);
    cluster(4.8, 0.0, -17.2, 8, 1.2, 29);
    cluster(2.3, 0.0, -17.6, 5, 0.8, 47);
    // (no pé das paredes, virados para dentro: a luz deles sobe pela rocha e desenha a cúpula no escuro. Pendurados no teto, sem a rocha em
    // volta à vista, liam como bichos voando)
    cluster(-9.2, 0.3, -9.5, 8, 1.2, 53, new THREE.Vector3(0.6, 0.8, 0));
    cluster(9.4, 0.3, -6.0, 7, 1.1, 59, new THREE.Vector3(-0.6, 0.8, 0));
    const m = mergeInto(geos.map((g) => (g.computeVertexNormals(), g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)), g)), cryM);
    kit.group.add(m);
    // o brilho deles no ar (bem pouco: o pontilhado o desfaz em degraus)
    for (const [x, y, z, s] of [[-6.0, 2.0, -2.4, 1.6], [6.6, 1.7, -3.6, 1.4], [7.0, 0.8, -9.0, 1.6], [-5.8, 0.4, -15.6, 1.3], [4.8, 0.4, -17.2, 1.2]] as const) kit.flameGlow(x, y, z, s, 0x3fc8a0);
  }

  // ══ O DESGASTE E OS OBJETOS (quase nada: só o que alguém trouxe de muito longe) ══
  // o caminho gasto no tablado, da frente ao arco e do arco à pedra; a fuligem velha na pedra, acima do braseiro
  kit.wear([[0, ISL.z1 - 0.2], [0, ARCH.z], [0.2, ORIGEM.z + 0.7]], 1.2, y0);
  kit.soot(BRAZ.x + 0.15, y0 + 1.3, ORIGEM.z + 0.4, 0, 1, 0.8, 1.1);
  // uma lamparina de barro apagada e um embrulho de pano no pé da pedra (alguém veio de longe, sentou aqui e deixou)
  {
    const clay = new THREE.MeshLambertMaterial({ color: 0x6a5240 });
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.08, 8), clay);
    lamp.position.set(1.25, y0 + 0.04, ORIGEM.z + 0.75);
    kit.add(lamp, false);
    const cloth = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), new THREE.MeshLambertMaterial({ color: 0x4a3e34, flatShading: true }));
    cloth.scale.set(1.3, 0.55, 1.0);
    cloth.position.set(0.9, y0 + 0.1, ORIGEM.z + 0.85);
    kit.add(cloth, false);
    kit.contact(1.1, ORIGEM.z + 0.8, 0.9, 0.6, y0);
  }

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;
  void upd;

  return {
    chapter: 4,
    name: 'Quadro de estilo · Capítulo 4',
    subtitle: T('O nome.', 'The name.', 'El nombre.'),
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: -20,
    entranceZ: 4,
    start: new THREE.Vector3(0, 0, 2),
    startYaw: 0,
    fog: { color: '#040404', near: 10, far: 40 },
    ambient: { color: 0x3e3c36, intensity: 1.1 }, // (quase nada: o que se vê é o fogo e os cristais)
    boxes: [...boxes, ...kit.boxes],
    sockets: [braz.socket],
    ambience: { size: 0.9, drips: [{ x: -5.5, y: 0, z: -9.5 }, { x: 5.8, y: 0, z: -7.2 }] },
    rects: () => [...rects, ...kit.rects],
    clampPlayer(p) {
      // (a caverna: um elipse no chão)
      const ex = p.x / 10.5;
      const ez = (p.z + 8.5) / 11.5;
      const r = Math.hypot(ex, ez);
      if (r > 1) {
        p.x /= r;
        p.z = (p.z + 8.5) / r - 8.5;
      }
    },
    clampDie(p, vel, e, R) {
      if (p.y < R) {
        p.y = R;
        if (vel.y < 0) vel.y = -vel.y * e;
      }
    },
    groundY: (x, z) => (x > ISL.x0 && x < ISL.x1 && z > ISL.z0 && z < ISL.z1 ? ISL.y : 0),
    dieFloor: (x, z) => (x > ISL.x0 && x < ISL.x1 && z > ISL.z0 && z < ISL.z1 ? ISL.y : 0),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      braz.update(t);
      for (const f of upd) f(dt, t);
    },
    reset() {},
    dispose() {},
  };
}

// OS RISCOS DE ARRASTO nas lajes: dois sulcos paralelos (as quinas da pedra arrastada), finos e claros (a pedra raspada), num arco raso de
// uma estela à outra. `k` escolhe a curva (1: pela frente; 2: por dentro). Pixel a pixel, com falhas (a laje não é lisa).
function dragTexture(k: number) {
  const W = 192;
  const H = 44;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = 13 * k;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let x = 8; x < W - 8; x++) {
    const u = (x - 8) / (W - 16);
    const bow = Math.sin(u * Math.PI) * (k === 1 ? 12 : -12);
    for (const off of [-4, 4]) {
      if (rnd() < 0.18) continue;
      const y = Math.round(H / 2 + bow + off + (rnd() < 0.15 ? 1 : 0));
      g.fillStyle = rnd() < 0.3 ? '#cfc4ae' : '#a89c86';
      g.fillRect(x, y, 1, 1);
      if (rnd() < 0.25) {
        g.fillStyle = '#3a342c';
        g.fillRect(x, y + 1, 1, 1);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
