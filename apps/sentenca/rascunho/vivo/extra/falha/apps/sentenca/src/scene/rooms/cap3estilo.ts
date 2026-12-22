// A SALA-QUADRO DE ESTILO DO CAPÍTULO 3 · ECO (?vitrine=cap3; docs/cap3/arte.md). FORA da lista de salas do jogo: não tem puzzle, não é salva,
// não conta furo nenhum (o poço daqui só mostra a cara dos furos do capítulo). É o que a cap2estilo foi para o capítulo 2: a régua do visual.
// O LUGAR: "a galeria das testemunhas". Uma galeria comprida e alta (para o eco), onde a Casa ouvia quem viu. À esquerda, o que ainda é obra:
// a parede de cantaria com pilastras e os bancos de pedra das testemunhas; à direita, a construção cedeu e a rocha tomou o lugar (a escada
// subindo escavada nela). Os arcos de reforço atravessam a galeria; o terceiro caiu, e as aduelas estão no chão. No fundo, um poço comprido e
// estreito (o céu, pequeno, lá no alto) e a porta. A face nova: os ECOS, vultos de pontos de luz repetindo o que aconteceu ali: uma condenada
// de caderno na mão acende um braseiro (hoje frio); uma testemunha aponta para ela; outra, sentada no banco, ergue a cabeça; outra olha o céu.
// Na parede, acima do banco, a contagem de giz de quem esperou, repetida pela parede cada vez mais fraca (o eco do último traço, F3 s5).
// O CAMINHO DO OLHO: o calor das tochas na obra, à esquerda, contra o frio da rocha, à direita; a galeria fugindo; a cena dos ecos no meio do caminho, no azul; a luz do poço
// e a porta no fundo.
import * as THREE from 'three';
import { Kit } from '../kit';
import { flagstones, floorPlane, masonry, reliefMat, ST, stoneBox } from '../arch';
import { makeBrazier } from '../brazier';
import { THEMES } from '../textures';
import { Batch } from '../peso';
import { narrowHole } from '../peso';
import { mergeInto, rockMass, rockMat, rockSheet, rockTexture } from '../rocha';
import { makeEco, type EcoOpts } from '../ecos';
import { PALETTES } from '../palettes';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// A PALETA PROPOSTA (43 cores; registrada só quando esta sala é montada: nenhuma sala do jogo muda sem a chave). "Meio caminho; metade
// cantaria, metade rocha; o azul-escuro do vazio." Os pretos viram azuis; a cantaria fica num cinza quase neutro (o que sobrou da mão humana);
// a pedra acesa pela chama tem dois tons mornos; entra o BRANCO-PALHA FRIO dos ecos (a poeira num feixe: nem dourado, nem cal). Sai do cap. 2:
// o verde da pedra molhada, o ferro azulado (vira o azul do vazio), a madeira, a ferrugem, o limo.
export const PALETTE_CAP3 = [
  // os pretos e o AZUL DO VAZIO (a rocha e o ar das galerias altas), do fundo ao claro; o mais claro é a rocha na luz fria do poço
  '#000000', '#070a10', '#0e131d', '#161e2b', '#20293a', '#2c374b', '#3c4960', '#53627c', '#76849c',
  // a CANTARIA (cinza quase neutro) e a pedra ACESA pela chama (morna, do escuro ao claro: sem ela a pedra perto do fogo caía nos vermelhos
  // da chama e a galeria inteira virava brasa; os quatro marrons queimados seguram o brilho da chama no ar, que sem eles virava xadrez vermelho)
  '#3d3c42', '#5b5960', '#2a180e', '#3a2214', '#4a2c1c', '#6a4028', '#2a221c', '#43362b', '#5e4a3a', '#7d6550', '#9c8264', '#bca484',
  // os ECOS (branco-palha frio), o céu pequeno lá no alto do poço (sem ele o céu caía no roxo dela) e o branco
  '#dcdcc8', '#b4c4dc', '#ffffff',
  // (§268) o claro frio (o espelho, a água acesa): sem estes três, o azul muito claro caía no verde-limão da cal
  '#93a7bd', '#cfe4ec', '#a2dbe4',
  // o FOGO, o DOURADO da escrita acesa, o MARFIM das frases apagadas (nunca saem)
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8', '#d89a5c', '#f0c890',
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  '#d6cbb0',
  // ELA (nunca saem) e a CAL
  '#4a3a7a', '#7a5ab0', '#b18cff', '#4a1020', '#a02840', '#ff4d6d',
  '#7fffb0',
];

const XL = -3.4; // a face da parede de cantaria (esquerda)
const XR = 3.3; // onde a rocha da direita começa (em média)
const Z1 = 2.5; // a frente
const Z0 = -29; // o fundo
const ARCH_Z = [-4, -10, -16, -22];
const SPRING = 4.6; // onde os arcos nascem
const CEIL = 9.2;
const SHAFT = { x: 0.4, z: -21.2 };
const COLD = { x: 1.35, z: -8.7 }; // o braseiro frio (o da condenada)

export function buildCap3Estilo(ctx: Ctx): Room {
  // a pedra da cantaria do capítulo: cinza quase neutro, a argamassa quase preta e azulada. O tema entra só quando a sala é montada: nada do
  // jogo muda sem a chave
  THEMES.eco ??= {
    stone: [[74, 74, 82], [84, 83, 92], [66, 66, 74], [80, 80, 90]],
    mortar: '#0d0f15',
    floor: [[60, 61, 70], [70, 70, 79], [53, 54, 61]],
    floorGap: '#0a0c10',
  };
  PALETTES[3] = PALETTE_CAP3;
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];

  // ══ OS MATERIAIS: três pedras (a parede de cantaria, a pedra lavrada das pilastras, dos bancos e dos arcos, as lajes) e a ROCHA ══
  const wall = reliefMat(masonry({ rows: [16, 26], blocks: [30, 66], seed: 731, theme: 'eco', cracks: 0.4 }), 4.5);
  const dressed = reliefMat(masonry({ rows: [24, 34], blocks: [44, 80], seed: 732, theme: 'eco', tint: 1.12, cracks: 0.18 }), 3);
  const floor = reliefMat(flagstones(733, 'eco'), 4.5);
  const rockT = rockTexture({ seed: 734, base: ['#1c2331', '#232c3c', '#2b3547', '#334055', '#3d4b62'], crack: '#04060a', cells: 16, strata: 0.7, cracks: 4 });
  const rock = rockMat(rockT, { bump: 6 });
  const rockDark = rockMat(rockT, { bump: 6, color: 0x9aa0b0 });
  // os degraus talhados na rocha: a mesma rocha, mais clara (o pé de quem subiu a gastou e limpou)
  const stepM = rockMat(rockTexture({ seed: 735, base: ['#3a4152', '#434b5e', '#4d566a'], crack: '#0a0d14', cells: 8, strata: 0.2, cracks: 1 }), { bump: 3 });

  // ══ ARQUITETURA ══
  // o chão de lajes (a obra), que some embaixo do entulho junto da rocha
  kit.add(floorPlane(XL, XR + 1.2, Z0, Z1, 0, floor, 2 * ST));
  // A PAREDE DE CANTARIA (esquerda): obra até onde a rocha deixou; o alto dela é desigual (as fiadas de cima caíram em degraus)
  const TOPS = [7.4, 7.0, 6.2, 6.6, 5.4, 5.9, 4.9, 5.6, 6.1, 5.2, 4.7];
  const segL = (Z1 - Z0) / TOPS.length;
  TOPS.forEach((h, i) => {
    const za = Z1 - i * segL;
    B.stone(0.6, h, segL, wall, XL - 0.3, h / 2, za - segL / 2);
    // os degraus da quebra: uma ou duas fiadas a mais num pedaço do segmento
    if (i % 3 !== 1) B.stone(0.6, 0.42, segL * 0.45, wall, XL - 0.3, h + 0.21, za - segL * (i % 2 ? 0.25 : 0.7));
  });
  // as PILASTRAS (com base e capitel) onde os arcos nascem, e a CORNIJA que corre entre elas (quebrada em dois lugares)
  for (const z of ARCH_Z) {
    B.stone(0.36, SPRING - 0.7, 0.7, dressed, XL + 0.18, (SPRING - 0.7) / 2 + 0.45, z);
    B.stone(0.5, 0.45, 0.9, dressed, XL + 0.25, 0.225, z); // a base
    B.stone(0.56, 0.28, 0.92, dressed, XL + 0.28, SPRING - 0.11, z); // o capitel
    B.stone(0.46, 0.14, 0.82, dressed, XL + 0.23, SPRING - 0.32, z);
    rects.push([XL, z - 0.45, XL + 0.55, z + 0.45]);
  }
  for (const [za, zb] of [[Z1, -12.6], [-13.8, -19.4], [-20.2, Z0]] as const) B.stone(0.2, 0.18, za - zb, dressed, XL + 0.1, SPRING - 0.09, (za + zb) / 2);
  // OS BANCOS DAS TESTEMUNHAS: pedra lavrada, encostados na parede entre as pilastras; o do terceiro vão partiu (a metade caída no chão)
  const benches: [number, number][] = [[-4.55, -9.45], [-10.55, -13.2], [-16.55, -21.45]];
  for (const [za, zb] of benches) {
    B.stone(0.55, 0.42, za - zb, dressed, XL + 0.275, 0.21, (za + zb) / 2);
    B.stone(0.12, 0.06, za - zb, dressed, XL + 0.56, 0.39, (za + zb) / 2); // a beirada do assento
    kit.contact(XL + 0.35, (za + zb) / 2, 0.9, za - zb + 0.3);
    rects.push([XL, zb, XL + 0.56, za, 0.42]);
  }
  {
    // a metade que partiu: tombada de lado, com as lascas
    const half = stoneBox(0.55, 0.42, 1.6, dressed, XL + 0.95, 0.27, -14.1);
    half.rotation.set(0.08, 0.35, 1.25);
    B.add(half);
    kit.contact(XL + 0.95, -14.1, 1.3, 2.0);
  }
  // A ROCHA DA DIREITA: a construção cedeu; a rocha avança por cima (o alto dela se debruça sobre a galeria)
  const zLen = Z1 - Z0;
  const rightGeo = rockSheet({
    origin: new THREE.Vector3(XR, -0.4, Z1 + 0.5),
    u: new THREE.Vector3(0, 0, -1),
    v: new THREE.Vector3(0, 1, 0),
    lu: zLen + 1,
    lv: CEIL + 1.4,
    cell: 0.38,
    amp: 0.42,
    freq: 0.55,
    seed: 741,
    flip: true,
    bulge: (s, t) => 0.9 * Math.sin(s * 0.33 + 1.2) * Math.min(1, t / 3) * Math.min(1, s / 6) - (s < 4 ? (4 - s) * 0.12 : 0) + (t > 5 ? (t - 5) * 0.32 : 0) - (s > 9.2 && s < 17.5 && t < 4.4 ? 0.9 : 0) * Math.min(1, t / 0.5),
  });
  // O TETO DE ROCHA, alto e irregular, com o buraco do poço
  const ceilGeo = rockSheet({
    origin: new THREE.Vector3(XL - 1, CEIL, Z1 + 0.5),
    u: new THREE.Vector3(1, 0, 0),
    v: new THREE.Vector3(0, 0, -1),
    lu: XR - XL + 2.6,
    lv: zLen + 1,
    cell: 0.6,
    amp: 0.55,
    freq: 0.4,
    seed: 742,
    flip: true,
    bulge: (s, t) => {
      const x = XL - 1 + s;
      const z = Z1 + 0.5 - t;
      const d = Math.hypot(x - SHAFT.x, z - SHAFT.z);
      // (abaulado no meio; desce sobre a parede de cantaria)
      return -0.9 * Math.cos(((x - 0.2) / 4.5) * 1.2) + 0.7 * Math.sin(z * 0.37) + (d < 2.6 ? (2.6 - d) * 0.45 : 0); // (perto do poço a rocha desce até o colar de pedra)
    },
    skip: (p) => Math.hypot(p.x - SHAFT.x, p.z - SHAFT.z) < 1.0,
  });
  // a rocha que se debruça por cima da parede de cantaria (onde a obra acaba, em cima, começa a rocha)
  const overGeo = rockSheet({
    origin: new THREE.Vector3(XL - 0.05, 4.2, Z1 + 0.5),
    u: new THREE.Vector3(0, 0, -1),
    v: new THREE.Vector3(0, 1, 0),
    lu: zLen + 1,
    lv: CEIL - 3.6,
    cell: 0.5,
    amp: 0.35,
    freq: 0.6,
    seed: 743,
    bulge: (s, t) => -0.55 + (t > 3.2 ? (t - 3.2) * 0.5 : 0) + 0.2 * Math.sin(s * 0.7),
  });
  // a parede do fundo: rocha, com a porta de cantaria cravada nela
  const endGeo = rockSheet({
    origin: new THREE.Vector3(XL - 1, -0.4, Z0),
    u: new THREE.Vector3(1, 0, 0),
    v: new THREE.Vector3(0, 1, 0),
    lu: XR - XL + 2.6,
    lv: CEIL + 1.2,
    cell: 0.5,
    amp: 0.4,
    freq: 0.6,
    seed: 744,
    bulge: (s, t) => 0.3 * Math.sin(s * 0.9) + (t > 6 ? (t - 6) * 0.25 : 0),
    skip: (p) => Math.abs(p.x - 0.2) < 1.05 && p.y < 3.05,
  });
  kit.add(mergeInto([rightGeo, endGeo, overGeo], rock));
  kit.add(mergeInto([ceilGeo], rockDark));
  // a PORTA do fundo: batente grosso de pedra lavrada e verga, cravados na rocha; o escuro do outro lado
  {
    const dx = 0.2;
    B.stone(0.55, 2.9, 0.9, dressed, dx - 1.05, 1.45, Z0 + 0.25);
    B.stone(0.55, 2.9, 0.9, dressed, dx + 1.05, 1.45, Z0 + 0.25);
    B.stone(2.75, 0.55, 0.95, dressed, dx, 3.15, Z0 + 0.25);
    B.stone(3.0, 0.2, 1.0, dressed, dx, 0.1, Z0 + 0.7); // a soleira
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.9), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    dark.position.set(dx, 1.45, Z0 - 0.3);
    kit.group.add(dark);
    rects.push([dx - 1.4, Z0 - 0.5, dx + 1.4, Z0 + 0.7]);
  }
  // OS ARCOS DE REFORÇO: aduelas de pedra lavrada, da pilastra (esquerda) a uma mísula cravada na rocha (direita). O terceiro caiu: ficaram as
  // aduelas da esquerda e a mísula; as outras estão no chão
  const CX = (XL + 0.36 + XR - 0.3) / 2;
  const R0 = (XR - 0.3 - (XL + 0.36)) / 2; // o raio de dentro
  const TH = 0.6; // a altura das aduelas
  const NV = 15;
  ARCH_Z.forEach((z, ai) => {
    // a mísula na rocha
    B.stone(0.9, 0.5, 0.82, dressed, XR - 0.05, SPRING - 0.25, z);
    B.stone(0.6, 0.3, 0.7, dressed, XR - 0.1, SPRING - 0.62, z);
    for (let k = 0; k < NV; k++) {
      if (ai === 2 && k > 5) continue; // (o arco que caiu)
      const a0 = Math.PI - (k / NV) * Math.PI;
      const a1 = Math.PI - ((k + 1) / NV) * Math.PI;
      const am = (a0 + a1) / 2;
      const len = (R0 + TH / 2) * (Math.PI / NV) - 0.03;
      const v = stoneBox(len, TH, 0.62, dressed, 0, 0, 0);
      v.position.set(CX + Math.cos(am) * (R0 + TH / 2), SPRING + Math.sin(am) * (R0 + TH / 2), z);
      v.rotation.z = am - Math.PI / 2;
      // (a aduela da ponta do que sobrou do arco caído, solta, meio torta)
      if (ai === 2 && k === 5) v.rotation.z += 0.12;
      B.add(v);
    }
  });
  // as aduelas do arco caído, no chão (umas inteiras, outras partidas), e o entulho
  const fallen: [number, number, number, number, number][] = [
    [0.9, -15.2, 0.3, 0.4, 0.2],
    [1.7, -16.9, 1.2, -0.3, 0.1],
    [0.2, -17.3, 2.4, 0.2, -0.25],
    [2.4, -15.6, 0.7, 0.9, 0.35],
    [1.3, -18.4, 2.0, -0.2, 0.15],
    [-0.4, -15.9, 1.4, 0.15, 0.4],
  ];
  for (const [x, z, ry, rx, rz] of fallen) {
    const v = stoneBox(0.95, 0.6, 0.62, dressed, 0, 0, 0);
    v.position.set(x, 0.28, z);
    v.rotation.set(rx, ry, rz);
    B.add(v);
    kit.contact(x, z, 1.4, 1.2);
    rects.push([x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0.6]);
  }
  // o entulho de rocha no pé da parede da direita (a rocha também cai) e pedras miúdas
  const rubble: THREE.BufferGeometry[] = [];
  const rr = (k: number) => {
    const x = Math.sin(k * 91.7) * 43758.5;
    return x - Math.floor(x);
  };
  for (let k = 0; k < 26; k++) {
    const z = Z1 - 1 - rr(k) * (zLen - 2);
    if (z < -7 && z > -13.4) continue; // (a escada)
    const s = 0.25 + rr(k + 50) * 0.7;
    rubble.push(rockMass({ x: XR - 0.2 - rr(k + 9) * 0.6, y: s * 0.3, z, w: s * 1.3, h: s * 0.8, d: s, seed: 750 + k, amp: 0.08, rotY: rr(k + 3) * 3 }));
  }
  for (let k = 0; k < 12; k++) {
    const s = 0.12 + rr(k + 200) * 0.18;
    rubble.push(rockMass({ x: -0.6 + rr(k + 120) * 3.4, y: s * 0.3, z: -14.6 - rr(k + 140) * 4.6, w: s * 1.4, h: s * 0.9, d: s, seed: 780 + k, amp: 0.03, cell: 0.2 }));
  }
  kit.add(mergeInto(rubble, rock));
  rects.push([XR - 0.9, Z0, XR + 2, Z1]);
  // A ESCADA ESCAVADA: sobe na rocha da direita até uma plataforma (a obra foi por lá); degraus talhados, gastos no meio
  {
    const steps: THREE.BufferGeometry[] = [];
    const N = 12;
    for (let k = 0; k < N; k++) {
      const z = -7.2 - k * 0.5;
      const y = (k + 1) * 0.3;
      steps.push(rockMass({ x: XR - 0.35, y: y / 2, z, w: 1.4, h: y, d: 0.52, seed: 790 + k, amp: 0.035, cell: 0.3, round: 0.06 }));
    }
    steps.push(rockMass({ x: XR - 0.35, y: 1.8, z: -13.4, w: 1.5, h: 3.6, d: 0.9, seed: 805, amp: 0.05, round: 0.08 }));
    kit.add(mergeInto(steps, stepM));
    rects.push([XR - 1.1, -13.9, XR + 1, -6.9]);
  }

  // ══ A LUZ ══
  // O POÇO DO FUNDO: um furo da família dos 21 (o mesmo aro), comprido e estreito: o céu é uma moeda lá no alto
  narrowHole(kit, SHAFT.x, SHAFT.z, CEIL - 0.9, { r: 0.55, tube: 9, floorY: 0, light: 40 });
  kit.lightPool(SHAFT.x, SHAFT.z, 1.3, 0, 0x8fa4d0); // (a moeda de luz no chão, embaixo do poço)
  {
    // o colar de pedra lavrada onde o furo atravessa a rocha (o aro precisa de uma pedra feita em volta: é a mão humana que diz "furo")
    const ringG = new THREE.RingGeometry(0.55, 1.35, 24, 1).rotateX(Math.PI / 2).translate(SHAFT.x, CEIL - 0.95, SHAFT.z);
    kit.add(new THREE.Mesh(ringG, dressed));
  }
  // as tochas: poucas, nas pilastras (a obra ainda tem quem a acenda), longe dos ecos; uma junto da porta, lá no fundo
  kit.torch(XL + 0.36, 2.0, -4, 1, 0, 0.4, 0xff9a3c, 26);
  kit.torch(XL + 0.36, 2.0, -16, 1, 0, 2.2, 0xff9a3c, 20);
  kit.torch(-1.4, 1.9, Z0 + 0.12, 0, 1, 3.7, 0xff9a3c, 18);
  // e uma no meio da escada escavada, na rocha (a obra subiu por ali: alguém ainda passa)
  kit.torch(XR + 0.35, 3.4, -10.4, -1, 0, 5.1, 0xff9a3c, 24);
  for (const [x, y, z, nx, nz] of [[XL + 0.36, 2.5, -4, 1, 0], [XL + 0.36, 2.5, -16, 1, 0]] as const) kit.soot(x - 0.17, y, z, nx, nz, 0.6, 1.6);
  // O BRASEIRO FRIO, o da condenada (a cena dos ecos). (Um braseiro aceso perto da entrada foi tirado: o brilho dele de perto tomava o quadro, e
  // sem ele a galeria se divide sozinha: o calor do lado da obra, nas tochas, e o frio do lado da rocha)
  const cold = makeBrazier(kit, ctx, COLD.x, COLD.z, false, 1, 0);
  boxes.push(...cold.boxes);
  rects.push(cold.rect);
  kit.contact(COLD.x, COLD.z, 1.2, 1.2);

  // ══ O DESGASTE E OS RESTOS (cada um com o seu porquê) ══
  // o caminho gasto no meio da galeria (de quem ia à porta) e a poeira mais clara no pé dos bancos
  kit.wear([[0.6, Z1], [0.4, -8], [0.1, -14], [0.4, -20], [0.2, Z0 + 1]], 1.4);
  // A CONTAGEM DE GIZ acima do primeiro banco: alguém contou os dias em grupos de cinco; a parede repete o último grupo, cada vez mais fraco
  kit.decal(4.4, 0.3, 'c3tally', () => tallyTexture(), XL + 0.015, 1.42, -7.0, 0, Math.PI / 2);
  kit.decal(2.2, 0.3, 'c3tally2', () => tallyTexture(true), XL + 0.015, 1.08, -6.0, 0, Math.PI / 2);
  // a tigela partida e o toco de vela no pé do banco (o dia a dia de quem esperou), e um caderno fechado, caído
  {
    const clay = new THREE.MeshLambertMaterial({ color: 0x6a5a4a });
    for (const [x, z, ry] of [[XL + 0.7, -5.4, 0.3], [XL + 0.95, -5.7, 2.4]] as const) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.09, 8, 1, true, 0, Math.PI), clay);
      h.position.set(x, 0.045, z);
      h.rotation.y = ry;
      kit.add(h, false);
    }
    const wax = new THREE.MeshLambertMaterial({ color: 0xb8b09a });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.08, 6), wax);
    c.position.set(XL + 0.32, 0.46, -10.9);
    kit.add(c, false);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.27), new THREE.MeshLambertMaterial({ color: 0x3a3440 }));
    book.position.set(XL + 1.2, 0.02, -12.2);
    book.rotation.y = 0.7;
    kit.add(book, false);
  }
  kit.aoSides(XL, XR, Z0, Z1, CEIL, 0);

  // ══ OS ECOS (a face nova): o que aconteceu aqui, repetido por quem viu ══
  const STAND = {};
  const ecos: EcoOpts[] = [
    // A CONDENADA de caderno na mão: chega ao braseiro, debruça, estende a mão às brasas, fica, se ergue (o gesto antigo de acender)
    {
      x: COLD.x - 0.55,
      z: COLD.z + 0.5,
      yaw: 2.3,
      period: 9,
      delay: 0,
      seed: 3,
      n: 240,
      keys: [
        [0.0, { book: 1, armL: [0.9, 0.1, 1.2], armR: [0.1, 0.1, 0.2] }],
        [0.25, { book: 1, lean: 0.55, head: 0.2, crouch: 0.25, armL: [0.9, 0.1, 1.2], armR: [1.15, 0.05, 0.15] }],
        [0.6, { book: 1, lean: 0.6, head: 0.25, crouch: 0.3, armL: [0.9, 0.1, 1.2], armR: [1.25, 0.05, 0.1] }],
        [0.8, { book: 1, lean: 0.1, head: -0.1, armL: [0.9, 0.1, 1.2], armR: [0.4, 0.1, 0.3] }],
      ],
    },
    // A TESTEMUNHA: de pé no meio da galeria, ergue o braço e aponta para ela; fica apontando; baixa
    {
      x: -0.9,
      z: -12.6,
      yaw: 0.55,
      period: 8,
      delay: 2.4,
      seed: 7,
      keys: [
        [0.0, { ...STAND, armR: [0.1, 0.1, 0.1] }],
        [0.3, { armR: [1.45, 0.08, 0.05], head: 0.05, lean: 0.05 }],
        [0.75, { armR: [1.5, 0.08, 0.02], head: 0.05, lean: 0.08 }],
        [0.9, { armR: [0.2, 0.1, 0.1] }],
      ],
    },
    // a que espera no banco: sentada, de cabeça baixa; ergue a cabeça (alguém entrou?); baixa de novo
    {
      x: XL + 0.38,
      z: -7.9,
      yaw: Math.PI / 2,
      period: 10,
      delay: 2.8,
      seed: 11,
      n: 200,
      keys: [
        [0.0, { sit: 1, seat: 0.45, head: 0.55, lean: 0.3, armR: [0.7, 0.05, 0.5], armL: [0.7, 0.05, 0.5] }],
        [0.45, { sit: 1, seat: 0.45, head: -0.1, lean: 0.05, headYaw: 0.4, armR: [0.6, 0.05, 0.5], armL: [0.6, 0.05, 0.5] }],
        [0.7, { sit: 1, seat: 0.45, head: -0.1, lean: 0.05, headYaw: 0.4, armR: [0.6, 0.05, 0.5], armL: [0.6, 0.05, 0.5] }],
      ],
    },
    // outra testemunha, longe, no banco do fundo: também aponta (quem viu só repete)
    {
      x: XL + 0.9,
      z: -17.4,
      yaw: 1.9,
      period: 7,
      delay: 1.1,
      seed: 17,
      n: 180,
      keys: [
        [0.0, { armR: [0.1, 0.1, 0.1] }],
        [0.35, { armR: [1.4, 0.0, 0.05], lean: 0.05 }],
        [0.8, { armR: [1.4, 0.0, 0.05], lean: 0.05 }],
      ],
    },
    // a que olha o céu, embaixo do poço: a cabeça para trás, a mão estendida para a luz
    {
      x: SHAFT.x + 0.3,
      z: SHAFT.z + 0.6,
      yaw: Math.PI - 0.3,
      period: 8.5,
      delay: 3.3,
      seed: 23,
      n: 200,
      keys: [
        [0.0, { head: -0.2 }],
        [0.4, { head: -0.95, lean: -0.12, armR: [2.3, 0.15, 0.1] }],
        [0.8, { head: -0.95, lean: -0.12, armR: [2.4, 0.15, 0.05] }],
      ],
    },
  ];
  const figs = ecos.map((o) => makeEco(o));
  for (const f of figs) kit.group.add(f.points);
  upd.push((_dt, t) => {
    const ft = (globalThis as Record<string, unknown>).__ecoT as number | undefined; // (para as capturas: o instante dos gestos)
    for (const f of figs) f.update(ft ?? t);
  });

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;
  // (a mancha de brilho de longe da tocha da escada é um quadrado chapado na parede: na rocha irregular ele sai cortado e lê como um bloco
  // amarelo. Nesta tocha, sem ela: a chama e a luz bastam)
  {
    const at = new THREE.Vector3(XR + 0.32, 3.95, -10.4);
    for (const o of kit.group.children) if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'PlaneGeometry' && o.position.distanceTo(at) < 0.2) o.visible = false;
  }

  return {
    chapter: 3,
    name: 'Quadro de estilo · Capítulo 3',
    subtitle: T('As testemunhas.', 'The witnesses.', 'Los testigos.'),
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    start: new THREE.Vector3(0.8, 0, 1.6),
    startYaw: 0,
    fog: { color: '#05070c', near: 7, far: 36 },
    ambient: { color: 0x44587e, intensity: 1.0 }, // (o azul do vazio aparece onde a chama não chega)
    boxes: [...boxes, ...kit.boxes],
    sockets: [cold.socket],
    ambience: { size: 0.95, drips: [{ x: SHAFT.x, y: 0, z: SHAFT.z }] },
    rects: () => [...rects, ...kit.rects, [XL - 2, Z0, XL, Z1 + 1], [XL - 2, Z1, XR + 2, Z1 + 2]],
    clampDie(p, vel, e, R) {
      if (p.x < XL + R) {
        p.x = XL + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > XR - 0.5 - R) {
        p.x = XR - 0.5 - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R + 0.3) {
        p.z = Z0 + R + 0.3;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      cold.update(t);
      for (const f of upd) f(dt, t);
    },
    reset() {},
    dispose() {},
  };
}

// A CONTAGEM DE GIZ (o giz velho, cinza-amarelado): grupos de cinco (quatro riscos e o que corta), tortos, à mão; os últimos grupos vão
// perdendo pixels (a parede repete o traço, cada vez mais fraco). `echo` = só a repetição (a linha de baixo, mais curta e mais apagada).
// Nunca parecido com glifo: só riscos.
function tallyTexture(echo = false) {
  const W = echo ? 112 : 224;
  const H = 16;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = echo ? 91 : 37;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const groups = echo ? 6 : 12;
  for (let k = 0; k < groups; k++) {
    const x0 = 3 + k * 18;
    const keep = echo ? 0.55 - k * 0.08 : k < 6 ? 1 : 1 - (k - 5) * 0.14; // (os primeiros inteiros; depois, cada vez menos pixels)
    const dot = (x: number, y: number) => {
      if (rnd() > keep) return;
      g.fillStyle = rnd() < 0.3 ? '#a8a490' : '#cfcab2';
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    };
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * 3 + (rnd() - 0.5);
      const tilt = (rnd() - 0.5) * 1.5;
      for (let y = 2; y < 14; y++) dot(x + (tilt * (y - 2)) / 12, y + (rnd() < 0.1 ? 1 : 0));
    }
    for (let i = 0; i <= 14; i++) dot(x0 - 1 + i, 12 - i * 0.65);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
