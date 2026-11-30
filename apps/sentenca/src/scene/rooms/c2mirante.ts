// CAPÍTULO 2 · SALA 11 · O MIRANTE DOS PESOS (respiro 2: área livre, sem trava; docs/cap2/puzzles.md §s11 e §3.2; DESIGN.md §137).
// O LUGAR: a galeria de onde se ASSISTIA às pesagens. Uma loggia de verga (pilares quadrados, a viga reta da borda) na borda sul do SALÃO DE
// PESOS, o poço largo que desce 23 m até a Balança Grande (o volume da s18; aqui, um cenário provisório: `HALL`, mais abaixo). Bancos de pedra
// virados para o vão, como numa arquibancada, e uma VARANDA que avança 2,6 m sobre ele, com o portão trancado da escada de serviço, que desce
// rente às paredes do salão até o fundo (o atalho que abre depois da s18). A oeste, rebaixado 2,25 m, o PÁTIO da lousa velha de placas (a
// constelação C8, camada 2: volta-se depois da Lousa de Giz, s13), visto inteiro do parapeito da galeria, onde alguém que contava deixou os
// riscos de giz (a pista). Uma passarela rente à parede sul leva ao TERRAÇO do oeste: o furo da face 4, o mural da Balança grande (o achado de
// PENA), o nicho da folha p24 e a porta para a s12.
// O CAMINHO DO OLHO: da entrada, por cima da galeria, o vazio do salão (as portas acesas em alturas diferentes, a corrente que pende do teto e,
// lá no fundo, a balança); a varanda bem em frente. À esquerda, a passarela, e no fim dela o mural, com o facho frio do furo ao lado e a porta.
// Os pés: a entrada, a varanda (opcional), a galeria para o oeste, a passarela (o pátio da lousa à direita, embaixo), o terraço, a porta.
// O QUE NÃO É MEU (cenógrafo): a REGRA da C8 (as placas, quais cordas queimam, as pedras caindo, a leitura dos pontos e do giz, o braseiro que sobe
// e o nicho) é do enigmista, `src/scene/c8.ts` (`makeC8`, `C8_GEO`); aqui só o desenho das pedras, das barras, das cordas e da trave, o chão da
// lousa e a pista, entregues pelo gancho `C8Hook`.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert, lightEnv } from '../kit';
import { floorPlane, ST } from '../arch';
import { stainTexture } from '../textures';
import { ceilingWithHoles } from '../skyhole';
import { traces } from './dress';
import { wedge } from './shell';
import { Batch, catenary, chainGeometry, corbel, counterweight, narrowHole, perMeter, pesoMats, pier, ringBolt, shallowPool, stoneBeam, wetPatch } from '../peso';
import { achadoRelief } from '../achados';
import { C8_GEO, makeC8, type C8GroupState, type C8Hook } from '../c8';
import { chalkAlong, chalkDot, CHALK_RGB, type Plot } from '../chalkdraw';
import { bat } from '../critters';
import { mistBank } from '../fx';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

// ── a caixa (planta_cap2.py, S[111]: origem 74 · 6 no plano, anda para o norte; a entrada na parede sul, a porta na parede oeste) ──
const X0 = -26;
const X1 = 6;
const Z0 = -8; // (a borda do salão de pesos: aberta entre GX e HX1)
const Z1 = 2;
const CEIL = 4.7; // o fundo das lajes do teto (no mundo, +12)
const TW = 0.45;
const LOW = -2.25; // o chão do pátio da lousa (no mundo, +5,05: o 2º andar do mapa)
const EXIT_Z = -3; // a porta, na parede oeste, no terraço (`exitDy` 0: a s12 começa a +7,3)
// AS TRÊS PARTES em cima (todas em 0) e o pátio embaixo:
const GX = -10; // a borda oeste da GALERIA (x de GX a X1): o parapeito sobre o pátio
const TX = -20.5; // a borda leste do TERRAÇO (x de X0 a TX)
const WZ = 0.2; // a borda norte da PASSARELA (z de WZ a Z1, x de TX a GX)
const PAR_H = 0.92; // o parapeito de pedra (a capa)
const RAIL_H = 1.0; // o guarda-corpo de ferro
// A ESCADA DO PÁTIO: rente à parede de arrimo da galeria (x de SX0 a GX), desce para o norte da passarela (WZ) até o pé (SZ_FOOT)
const SX0 = -11.6;
const SZ_FOOT = WZ - 13 * 0.3;
const STEPS = 13;
// O SALÃO DE PESOS (o volume da s18, `planta_cap2.py` SALAO; aqui só o cenário visto daqui): x de HX0 a HX1, z de HZ0 a HZ1, o fundo em HY
const HX0 = -16;
const HX1 = 4;
const HZ0 = -28;
const HZ1 = -8.4; // (a face norte da borda: o parapeito fica em cima da laje, de Z0 a Z0 + 0,4)
const HY = -23.3; // (no mundo, -16)
// A VARANDA (no eixo da entrada) e o PATAMAR da escada de serviço, ao lado dela; a ESCADA DE SERVIÇO desce rente à parede leste e à norte
const SAC = { x0: -1.6, x1: 1.6, z0: -11.0 };
const LAND = { x0: 1.6, x1: 4.0 };
const SVC = { x0: 2.4, x1: 4.0, slope: 0.72 };
const HOLE = { x: -22, z: -2 }; // o furo da face 4 (no plano, 52 · 4: a planta), no terraço
// O MURAL da Balança grande (o achado de PENA), na parede oeste, no fim da passarela; o nicho da p24 na parede sul, perto dele
const MURAL = { z: 0.55, y: 1.85, w: 2.0 };
const P24 = { x: -24.2, y: 0.95, w: 0.56, h: 0.46, d: 0.3 };

// ── A CONSTELAÇÃO C8 (a REGRA é do enigmista: src/scene/c8.ts, `makeC8`, a geometria em `C8_GEO`) ──
// A lousa no pátio, alinhada aos eixos: quem olha do parapeito da galeria (em GX) olha para o OESTE; a fileira 0-1-2 é a de lá (o oeste), a 6-7-8 a
// de cá; a coluna 0-3-6 é a da esquerda de quem olha (o sul). As cordas se prendem na TRAVE (`C8_GEO.corda` acima do chão do pátio): três ferros
// em z, um em cima de cada fileira, pendurados por tirantes nas vigas do teto.
const C8 = {
  CX: -16.2, // o meio da lousa (a placa 4)
  CZ: -3.9,
  RISER: [-19.7, -3.9] as [number, number], // as rachaduras frias: na cabeceira da lousa (do lado de lá), no eixo, fora da grade
  NICHE: [TX, LOW + 1.15, -6.3, 1, 0] as [number, number, number, number, number], // o nicho da gema: na face do arrimo do terraço
};
const P8 = C8_GEO.passo;
const cellXZ = (i: number): [number, number] => {
  const r = Math.floor(i / 3); // 0 = a fileira de lá (oeste)
  const c = i % 3; // 0 = a coluna da esquerda de quem olha do parapeito (o sul)
  return [C8.CX + (r - 1) * P8, C8.CZ - (c - 1) * P8];
};
const ROPE_TOP = LOW + C8_GEO.corda; // (o fundo da trave)

const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};

export function buildC2Mirante(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(960);
  const B = new Batch(); // (a sala)
  const BH = new Batch(); // (o salão de pesos lá embaixo: fora da planta da sala, `noPlan`)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const interactables: Interactable[] = [];
  const PD = planDoors('O Mirante dos Pesos'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'L' || Math.abs(PD.exit.at - EXIT_Z) > 0.01)) console.warn('O Mirante dos Pesos: a planta não põe a porta na parede oeste em z -3', PD.exit); // i18n-ok
  // o alto da Casa é SECO (o pó, não a água, como no Arquivo; a água só embaixo do furo)
  const dryFloor = lambert(M.floorT.map, 0xb8bab2);
  const corbelBox = (x: number, y: number, z: number, nx: number, nz: number, w: number): Box =>
    nx ? box(Math.min(x, x + nx * 0.5), y - 0.55, z - w / 2, Math.max(x, x + nx * 0.5), y, z + w / 2) : box(x - w / 2, y - 0.55, Math.min(z, z + nz * 0.5), x + w / 2, y, Math.max(z, z + nz * 0.5));

  // ══ AS PAREDES, O TETO E OS CHÃOS ══
  // a parede norte do terraço e do pátio (do fundo do salão até o teto: do outro lado, de HX0 a GX, ela é a parede sul do salão), a leste e o
  // toco do canto nordeste (do outro lado da parede leste do salão)
  B.stone(GX - X0 + TW, CEIL - LOW, 0.4, M.wall, (X0 - TW + GX) / 2, (LOW + CEIL) / 2, Z0 - 0.2);
  boxes.push(box(X0 - TW, LOW, Z0 - 0.4, GX, CEIL, Z0));
  rects.push([X0 - TW, Z0 - 0.4, GX, Z0]);
  B.stone(TW, CEIL, Z1 - Z0 + 0.4 + TW, M.wall, X1 + TW / 2, CEIL / 2, (Z0 - 0.4 + Z1 + TW) / 2);
  boxes.push(box(X1, 0, Z0 - 0.4, X1 + TW, CEIL, Z1 + TW));
  rects.push([X1, Z0 - 0.4, X1 + TW, Z1 + TW]);
  B.stone(X1 - HX1, CEIL, 0.4, M.wall, (HX1 + X1) / 2, CEIL / 2, Z0 - 0.2);
  boxes.push(box(HX1, 0, Z0 - 0.4, X1, CEIL, Z0));
  rects.push([HX1, Z0 - 0.4, X1, Z0]);
  const entrance = buildEntrance(kit, { x0: 0, x1: 0, z: 0, h: CEIL, wallMat: M.wall, uvScale: ST, thick: TW, frame: entryFrame('F', 0, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: 0, h: CEIL, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('L', EXIT_Z, X0, X1, Z0, Z1) });
  door.setOpen(1); // (área livre: a porta já está aberta)
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0 - 0.4, Z1, CEIL, [[HOLE.x, HOLE.z]], ceilM, 0.5));
  // os chãos: o terraço, a passarela e a galeria em 0; o pátio embaixo (é nele que o giz risca as linhas da C8: `chalkFloor`)
  kit.add(floorPlane(X0, TX, Z0, Z1, 0, dryFloor, 2 * ST));
  kit.add(floorPlane(TX, GX, WZ, Z1, 0, dryFloor, 2 * ST));
  kit.add(floorPlane(GX, X1, Z0 - 0.4, Z1, 0, dryFloor, 2 * ST));
  const courtFloor = kit.add(floorPlane(TX, GX, Z0, WZ, LOW, dryFloor, 2 * ST));
  kit.aoSides(X0, X1, Z0, Z1, CEIL, 0, { L: [EXIT_Z] });
  // AS TRÊS PAREDES DE ARRIMO do pátio (pedra lavrada grande): a do terraço, a da passarela e a da galeria. As plataformas são cheias para o dado
  B.stone(0.5, -LOW, WZ - Z0, M.dressed, TX - 0.25, LOW / 2, (Z0 + WZ) / 2);
  B.stone(GX - TX, -LOW, 0.5, M.dressed, (TX + GX) / 2, LOW / 2, WZ + 0.25);
  B.stone(0.5, -LOW, WZ - Z0, M.dressed, GX + 0.25, LOW / 2, (Z0 + WZ) / 2);
  boxes.push(box(X0, LOW, Z0, TX, 0, Z1), box(TX, LOW, WZ, GX, 0, Z1), box(GX, HY, Z0 - 0.4, X1, 0, Z1));
  // (o jogador no pátio não sobe nelas; em cima, não descem: os parapeitos)
  rects.push([X0, Z0, TX, Z1, 0], [TX, WZ, GX, Z1, 0], [GX, Z0, X1, Z1, 0]);

  // ══ O PÁTIO DA LOUSA (o salão de baixo): a ESCADA, os PARAPEITOS ══
  // a escada: 13 degraus de pedra lavrada rente ao arrimo da galeria, da passarela para o norte; o pé a 4,3 m da parede norte, virado para ela e
  // para a lousa (à esquerda)
  const stepTop = (k: number) => LOW + ((0 - LOW) * (k + 1)) / STEPS; // (o degrau k, de baixo: 0 é o do pé)
  const stepAt = (z: number) => Math.min(STEPS - 1, Math.max(0, Math.floor((z - SZ_FOOT) / 0.3)));
  for (let k = 0; k < STEPS; k++) {
    const za = SZ_FOOT + k * 0.3;
    const top = stepTop(k);
    B.stone(GX - SX0, top - 0.06 - LOW, 0.3, M.wall, (SX0 + GX) / 2, (LOW + top - 0.06) / 2, za + 0.15);
    B.stone(GX - SX0, 0.06, 0.35, M.dressed, (SX0 + GX) / 2, top - 0.03, za + 0.15 - 0.025);
    boxes.push(box(SX0, LOW, za - 0.05, GX, top, za + 0.3));
    // (só no lado aberto, uma faixa fina: quem está no pátio, do lado, não entra no degrau; quem sobe pela frente pisa um de cada vez. A faixa na
    // largura toda travava a subida: com o raio de 0,3 m, o jogador encostava no degrau de cima antes de pisar no de baixo)
    rects.push([SX0, za, SX0 + 0.08, za + 0.3, top]);
  }
  // a MURETA do lado aberto da escada (acompanha os degraus; acaba onde a escada fica a meio metro do chão)
  const stairY = (z: number) => (z <= SZ_FOOT ? LOW : z >= WZ ? 0 : LOW + ((0 - LOW) * (z - SZ_FOOT)) / (WZ - SZ_FOOT));
  const MUR_Z0 = SZ_FOOT + 0.9;
  {
    const sideM = perMeter(M.dressed, 2);
    kit.add(wedge(SX0 - 0.25, MUR_Z0, SX0, WZ, (_x, z) => stairY(z) + PAR_H, sideM, sideM, LOW));
    for (let k = 0; k < 6; k++) {
      const za = MUR_Z0 + ((WZ - MUR_Z0) * k) / 6;
      const zb = MUR_Z0 + ((WZ - MUR_Z0) * (k + 1)) / 6;
      boxes.push(box(SX0 - 0.25, LOW, za, SX0, stairY(zb) + PAR_H, zb));
      rects.push([SX0 - 0.25, za, SX0, zb, stairY(zb) + PAR_H]);
    }
  }
  // O PARAPEITO DA GALERIA sobre o pátio (pedra, 0,92: por cima dele se vê a lousa inteira, de 23° a 40° abaixo do olho), a capa larga onde se
  // apoia; e o do TERRAÇO, do outro lado. Na capa da galeria, no eixo da lousa, os riscos de giz de quem contava (a pista)
  const parapet = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, PAR_H - 0.07, z1 - z0, M.dressed, (x0 + x1) / 2, (PAR_H - 0.07) / 2, (z0 + z1) / 2);
    const alongZ = z1 - z0 > x1 - x0;
    B.stone(x1 - x0 + (alongZ ? 0.1 : 0), 0.08, z1 - z0 + (alongZ ? 0 : 0.1), M.dressed, (x0 + x1) / 2, PAR_H - 0.04, (z0 + z1) / 2);
    // (a capa sai 5 cm para cada lado do parapeito)
    boxes.push(box(x0 - (alongZ ? 0.05 : 0), 0, z0 - (alongZ ? 0 : 0.05), x1 + (alongZ ? 0.05 : 0), PAR_H + 0.05, z1 + (alongZ ? 0 : 0.05)));
    rects.push([x0, z0, x1, z1, PAR_H]);
  };
  const PIER_W = 0.9;
  const PIERS_X = [GX + 0.55, -4.0]; // (os pilares da borda do salão: o do canto e o do meio)
  parapet(GX, -7.0 + 0.0, GX + 0.35, WZ);
  parapet(TX - 0.35, Z0, TX, WZ);
  // A PISTA: na capa do parapeito da galeria, onde quem olha a lousa encosta as mãos (x GX..GX+0,35), duas barras e um ponto em giz: os riscos de
  // contagem de alguém que esteve aqui, na disposição do glifo (as barras apontam para a lousa; o ponto à direita, no meio). Decalque, não escrita:
  // não vai ao caderno
  {
    // (sem luz, como o pó de giz da s10: com o Fogo na mão, a luz da câmera deixava o ponto laranja aceso, e ele lia como brasa, §138; a cor
    // acompanha a luz geral da Casa, para o giz não ficar aceso no escuro, que é o lugar da cal)
    const S = 0.42;
    const tallyM = new THREE.MeshBasicMaterial({ map: tallyClueTexture(), transparent: true, alphaTest: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(S, S), tallyM);
    d.position.set(GX + 0.175, PAR_H + 0.002, C8.CZ);
    d.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    d.renderOrder = 2;
    kit.group.add(d);
    upd.push(() => tallyM.color.setScalar(0.62 * lightEnv.scale));
    // o toco de giz esquecido ao lado (gasto, quase acabado): quem contava tinha giz
    // (o mesmo giz sem luz: com o Fogo na mão, iluminado, o toco claro virava um cubinho laranja, uma brasa)
    const stubM = new THREE.MeshBasicMaterial({ color: 0xb9b6aa });
    const stub = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.035), stubM);
    stub.position.set(GX + 0.2, PAR_H + 0.018, C8.CZ + 0.42);
    stub.rotation.y = 0.5;
    kit.group.add(stub);
    upd.push(() => stubM.color.setRGB(0.5 * lightEnv.scale, 0.5 * lightEnv.scale, 0.48 * lightEnv.scale));
    stub.userData.noCollide = true; // (um toco de giz em cima da capa: dentro da caixa do parapeito)
    stub.userData.noShadow = true;
  }
  // a GUARDA de ferro da passarela, sobre o pátio (vazada: andando, vê-se a lousa embaixo), no meio-fio de pedra
  const railSegs: [number, number, number, number][] = [];
  const ironRail = (ax: number, az: number, bx: number, bz: number, y: number, n: number, curb = 0.25, mid = true) => {
    const alongX = Math.abs(bx - ax) > Math.abs(bz - az);
    const x0 = Math.min(ax, bx) - (alongX ? 0 : 0.15);
    const x1 = Math.max(ax, bx) + (alongX ? 0 : 0.15);
    const z0 = Math.min(az, bz) - (alongX ? 0.15 : 0);
    const z1 = Math.max(az, bz) + (alongX ? 0.15 : 0);
    if (curb > 0.1) B.stone(x1 - x0, curb, z1 - z0, M.dressed, (x0 + x1) / 2, y + curb / 2, (z0 + z1) / 2);
    else B.add(placed(new THREE.BoxGeometry(alongX ? x1 - x0 : 0.06, curb, alongX ? 0.06 : z1 - z0), M.ironDark, (x0 + x1) / 2, y + curb / 2, (z0 + z1) / 2));
    for (let k = 0; k <= n; k++) {
      const x = ax + ((bx - ax) * k) / n;
      const z = az + ((bz - az) * k) / n;
      B.add(placed(new THREE.BoxGeometry(0.07, RAIL_H - curb, 0.07), M.iron, x, y + curb + (RAIL_H - curb) / 2, z));
    }
    const L = Math.hypot(bx - ax, bz - az);
    B.add(placed(new THREE.BoxGeometry(alongX ? L : 0.09, 0.06, alongX ? 0.09 : L), M.iron, (ax + bx) / 2, y + RAIL_H, (az + bz) / 2));
    if (mid) B.add(placed(new THREE.BoxGeometry(alongX ? L : 0.04, 0.035, alongX ? 0.04 : L), M.ironDark, (ax + bx) / 2, y + 0.62, (az + bz) / 2));
    boxes.push(box(x0, y, z0, x1, y + RAIL_H + 0.05, z1));
    rects.push([x0, z0, x1, z1, y + RAIL_H]);
    railSegs.push([x0, z0, x1, z1]);
  };
  ironRail(TX, WZ + 0.15, SX0 - 0.25, WZ + 0.15, 0, 9);

  // ══ A LOUSA VELHA (o desenho da C8): a TRAVE, as pedras, as barras e as cordas; o gancho do enigmista ══
  const pale = paleStone();
  const iron = barIron();
  const ropeM0 = 0x8a7550;
  // a trave: três ferros em I deitados em z, um em cima de cada fileira, com o fundo em ROPE_TOP, pendurados por dois tirantes nas vigas do teto
  // (que correm em cima deles); nos olhais embaixo, as cordas. Velha: teias nos cantos, a fuligem das cordas queimadas antes no teto, em cima
  const TRAVE_Z = [C8.CZ - P8 - 0.6, C8.CZ + P8 * 0.5 + 0.6];
  const rowX = [0, 1, 2].map((r) => C8.CX + (r - 1) * P8);
  for (const x of rowX) {
    const L = TRAVE_Z[1] - TRAVE_Z[0];
    const zc = (TRAVE_Z[0] + TRAVE_Z[1]) / 2;
    B.add(placed(new THREE.BoxGeometry(0.16, 0.03, L), M.ironDark, x, ROPE_TOP + 0.015, zc));
    B.add(placed(new THREE.BoxGeometry(0.04, 0.16, L), M.ironDark, x, ROPE_TOP + 0.11, zc));
    B.add(placed(new THREE.BoxGeometry(0.16, 0.03, L), M.ironDark, x, ROPE_TOP + 0.205, zc));
    for (const z of TRAVE_Z) {
      const zz = z + (z < zc ? 0.25 : -0.25);
      B.add(placed(new THREE.BoxGeometry(0.035, CEIL - 0.45 - ROPE_TOP - 0.22, 0.035), M.iron, x, (ROPE_TOP + 0.22 + CEIL - 0.45) / 2, zz));
      B.add(placed(new THREE.BoxGeometry(0.12, 0.05, 0.1), M.iron, x, CEIL - 0.47, zz));
    }
    boxes.push(box(x - 0.08, ROPE_TOP, TRAVE_Z[0], x + 0.08, ROPE_TOP + 0.22, TRAVE_Z[1]));
  }
  kit.web(rowX[0] - 0.05, ROPE_TOP + 0.3, TRAVE_Z[0] + 0.05, 0, 1, false, 0.6);
  kit.web(rowX[2] + 0.05, ROPE_TOP + 0.3, TRAVE_Z[1] - 0.05, 0, -1, true, 0.55);
  // os grupos: a mesma família da Lousa de Pedra (s5): a pedra aferida (lisa e clara) com o estribo de ferro, a barra de ferro liso com a orelha
  // e a argola no meio; uma corda, um olhal. Pendurados ficam fora da colisão (acima da cabeça, e o arremesso de Fogo até as cordas passa ali);
  // caídos, as caixas são as do módulo
  interface GDraw {
    g: THREE.Group;
    rope: THREE.Mesh;
    ropeMat: THREE.MeshLambertMaterial;
    stub: THREE.Mesh;
    flame: THREE.Sprite;
    rx: number;
    rz: number;
    yTop: number;
    state: C8GroupState;
  }
  const ropeGeo = new THREE.BoxGeometry(0.05, 1, 0.05);
  const W = C8_GEO.pedra.w;
  const Hs = C8_GEO.pedra.h;
  const yHang = LOW + C8_GEO.pendura;
  const draws: GDraw[] = C8_GEO.grupos.map((cells) => {
    const g = new THREE.Group();
    kit.group.add(g);
    const parts: THREE.Mesh[] = [];
    const stone = (x: number, z: number, eye: boolean) => {
      parts.push(placed(new THREE.BoxGeometry(W, Hs, W), pale, x, yHang + Hs / 2, z));
      parts.push(placed(new THREE.BoxGeometry(0.07, 0.016, W + 0.03), M.ironDark, x, yHang + Hs + 0.008, z));
      for (const s of [-1, 1]) parts.push(placed(new THREE.BoxGeometry(0.07, Hs * 0.72, 0.016), M.ironDark, x, yHang + Hs - (Hs * 0.72) / 2, z + s * (W / 2 + 0.008)));
      if (eye) {
        parts.push(placed(new THREE.BoxGeometry(0.035, 0.1, 0.16), iron, x, yHang + Hs + 0.05, z));
        const t = placed(new THREE.TorusGeometry(0.06, 0.02, 5, 10), iron, x, yHang + Hs + 0.13, z);
        t.rotation.y = Math.PI / 2;
        parts.push(t);
      }
    };
    const cs = cells.map(cellXZ);
    for (const [x, z] of cs) stone(x, z, cells.length === 1);
    let rx = cs[0][0];
    let rz = cs[0][1];
    let yTop = yHang + Hs;
    if (cells.length === 2) {
      // a barra corre em z (de uma coluna à outra, na mesma fileira), deitada nas duas pedras, com a orelha e a argola no meio
      rx = (cs[0][0] + cs[1][0]) / 2;
      rz = (cs[0][1] + cs[1][1]) / 2;
      yTop = yHang + Hs + C8_GEO.barra;
      const len = Math.abs(cs[1][1] - cs[0][1]) + W * 0.6;
      const yb = yHang + Hs + C8_GEO.barra / 2;
      parts.push(placed(new THREE.BoxGeometry(0.15, C8_GEO.barra, len), iron, rx, yb, rz));
      for (const [x, z] of cs) parts.push(placed(new THREE.BoxGeometry(0.2, C8_GEO.barra + 0.03, 0.2), M.ironDark, x, yb + 0.005, z));
      parts.push(placed(new THREE.BoxGeometry(0.24, 0.13, 0.045), iron, rx, yTop + 0.065, rz));
      parts.push(placed(new THREE.BoxGeometry(0.3, 0.03, 0.22), M.ironDark, rx, yTop + 0.012, rz));
      parts.push(placed(new THREE.TorusGeometry(0.085, 0.026, 5, 10), iron, rx, yTop + 0.13, rz));
    }
    bakeParts(parts, g, kit.surfaces);
    g.traverse((o) => (o.userData.noCollide = true)); // (pendurado: acima da cabeça, fora da colisão; caído, as caixas do módulo, `C8.boxes`)
    const ropeMat = lambert(null, ropeM0);
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true; // (fina; o dado de Fogo a atravessa e a queima)
    kit.group.add(rope);
    // o toco que fica preso no olhal da trave depois de a corda queimar
    const stub = new THREE.Mesh(ropeGeo, lambert(null, 0x2a2018));
    stub.scale.y = 0.32;
    stub.position.set(rx, ROPE_TOP - 0.16, rz);
    stub.visible = false;
    stub.userData.noCollide = true;
    kit.group.add(stub);
    // o olhal na trave
    B.add(placed(new THREE.TorusGeometry(0.05, 0.016, 4, 8).rotateX(Math.PI / 2), M.iron, rx, ROPE_TOP - 0.02, rz));
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.22, 0.34, 1);
    flame.visible = false;
    kit.group.add(flame);
    // a fuligem velha no teto, em cima da corda (de quem queimou antes: a fumaça sobe e assenta)
    kit.decal(0.9, 0.9, 'p2sootc8', sootTexture, rx, CEIL - 0.005, rz, Math.PI / 2, 0, rx * 1.7);
    const d: GDraw = { g, rope, ropeMat, stub, flame, rx, rz, yTop, state: 'hang' };
    return d;
  });
  const setRope = (d: GDraw, bottom: number) => {
    const len = ROPE_TOP - bottom;
    d.rope.visible = len > 0.02;
    d.rope.scale.y = Math.max(0.01, len);
    d.rope.position.set(d.rx, bottom + len / 2, d.rz);
  };
  draws.forEach((d) => setRope(d, d.yTop));
  // O GANCHO DA C8 (os nomes que o `makeC8` usa: src/scene/c8.ts, `C8Hook`)
  //   cell(i)      → [x, z] do meio da placa i (0-2 a fileira de lá, a oeste; 0, 3, 6 a coluna da esquerda de quem olha do parapeito, a sul)
  //   floorY       → o chão do pátio
  //   setGroup     → o desenho de cada grupo pendurado (pedras, barra, corda, a chama no olhal, o toco)
  //   chalkFloor   → o chão do pátio (o giz risca nele)
  //   riserAt      → as rachaduras frias, na cabeceira da lousa (do lado de lá), no eixo
  //   nicheAt      → o nicho da gema, na face do arrimo do terraço, perto do canto noroeste da lousa
  const hook: C8Hook = {
    cell: cellXZ,
    floorY: LOW,
    setGroup(k, s) {
      const d = draws[k];
      d.state = s.state;
      d.g.position.y = -s.drop;
      const hanging = s.state === 'hang' || s.state === 'burn' || s.state === 'up';
      if (hanging) setRope(d, d.yTop - s.drop);
      else d.rope.visible = false;
      d.stub.visible = !hanging;
      d.flame.visible = s.state === 'burn';
      if (s.state === 'burn') d.ropeMat.color.setHex(s.burn > 0.5 ? 0x2a2018 : 0x5a4630);
      else d.ropeMat.color.setHex(s.aimed ? 0xe0b878 : ropeM0);
    },
    chalkFloor: [courtFloor],
    riserAt: C8.RISER,
    nicheAt: C8.NICHE,
    batch: B,
  };
  const c8 = makeC8(kit, ctx, hook, { gem: 'c8' });

  // ══ A GALERIA: a borda do salão (os pilares, a viga, a guarda de ferro), a VARANDA, o PATAMAR da escada de serviço, os bancos ══
  // A VIGA DA BORDA, de pedra lavrada, do pilar do canto até a parede leste, nos dois pilares (o do meio levou uma cinta: o vão do salão pesa)
  for (const [k, px] of PIERS_X.entries()) {
    const p = pier(kit, B, M, px, Z0 + PIER_W / 2, 0, CEIL - 0.75, { w: PIER_W, band: k === 1 ? 2.1 : undefined });
    boxes.push(p.box, p.foot);
    if (k === 1) boxes.push(box(px - PIER_W / 2 - 0.07, 2.0, Z0 - 0.07, px + PIER_W / 2 + 0.07, 2.2, Z0 + PIER_W + 0.07)); // (a cinta de ferro)
    rects.push(p.rect);
  }
  boxes.push(stoneBeam(kit, B, M, [GX, Z0 + 0.05], [X1, Z0 + 0.05], CEIL - 0.75, { h: 0.75, w: 0.9, cracks: [0.62] }));
  // a GUARDA de ferro sobre o vão (vazada: o salão inteiro se vê pelas barras), de pilar a pilar e até a varanda; e a da varanda, em volta dela
  const RZ = Z0 - 0.2; // (o meio do meio-fio: a borda da laje)
  ironRail(PIERS_X[0] + 0.7, RZ, PIERS_X[1] - 0.7, RZ, 0, 6);
  ironRail(PIERS_X[1] + 0.7, RZ, SAC.x0 - 0.15, RZ, 0, 2);
  ironRail(LAND.x0 + 0.15, RZ, HX1, RZ, 0, 3);
  // A VARANDA: a laje que avança sobre o vão, em três mísulas grandes na parede sul do salão; o patamar da escada de serviço ao lado, na mesma laje
  {
    const sx0 = SAC.x0;
    const sx1 = LAND.x1;
    B.stone(sx1 - sx0, 0.32, Z0 - 0.4 - SAC.z0, M.dressed, (sx0 + sx1) / 2, -0.16, (SAC.z0 + Z0 - 0.4) / 2);
    kit.add(floorPlane(sx0, sx1, SAC.z0, Z0 - 0.4, 0, dryFloor, 2 * ST));
    boxes.push(box(sx0, -0.32, SAC.z0, sx1, 0, Z0 - 0.4));
    for (const cx of [-1.1, 1.1, 3.3]) {
      for (const [d, hh, ww, yy] of [[1.4, 0.4, 0.7, -0.52], [1.0, 0.4, 0.6, -0.92], [0.6, 0.4, 0.5, -1.32]] as const) BH.stone(ww, hh, d, M.dressed, cx, yy, HZ1 - d / 2);
    }
    // (na varanda, a guarda sem o meio-fio de pedra e sem a travessa do meio, só a chapa de ferro no pé: debruçado, o olho desce a ~70°, e a
    // linha dele cruzava a travessa bem na balança lá do fundo)
    ironRail(SAC.x0, HZ1 - 0.1, SAC.x0, SAC.z0 + 0.15, 0, 3, 0.05, false);
    ironRail(SAC.x0, SAC.z0 + 0.15, SVC.x0, SAC.z0 + 0.15, 0, 4, 0.05, false);
    // o lado leste da varanda: o PORTÃO da escada de serviço (trancado: a corrente com o cadeado; abre depois da s18, de lá de baixo)
    ironRail(SAC.x1, HZ1 - 0.1, SAC.x1, -9.0, 0, 1, 0.05);
    ironRail(SAC.x1, -10.2, SAC.x1, SAC.z0 + 0.15, 0, 1, 0.05);
    const gz0 = -10.2;
    const gz1 = -9.0;
    for (let k = 0; k <= 6; k++) B.add(placed(new THREE.BoxGeometry(0.045, 1.55, 0.045), M.iron, SAC.x1, 0.82, gz0 + ((gz1 - gz0) * k) / 6));
    for (const y of [0.12, 0.85, 1.58]) B.add(placed(new THREE.BoxGeometry(0.06, 0.06, gz1 - gz0), M.ironDark, SAC.x1, y, (gz0 + gz1) / 2));
    for (const z of [gz0, gz1]) B.add(placed(new THREE.BoxGeometry(0.1, 1.75, 0.1), M.ironDark, SAC.x1, 0.875, z));
    const ch = new THREE.Mesh(chainGeometry(catenary(V3(SAC.x1 - 0.06, 0.95, gz1 - 0.02), V3(SAC.x1 - 0.06, 0.9, gz1 - 0.45), 0.18), 0.08, 0.015), M.iron);
    ch.userData.merge = true;
    ch.userData.noCollide = true; // (a corrente do cadeado, encostada no portão: dentro da caixa dele)
    kit.group.add(ch);
    B.add(placed(new THREE.BoxGeometry(0.06, 0.12, 0.09), M.ironDark, SAC.x1 - 0.08, 0.78, gz1 - 0.28));
    boxes.push(box(SAC.x1 - 0.1, 0, gz0 - 0.06, SAC.x1 + 0.1, 1.78, gz1 + 0.06));
    rects.push([SAC.x1 - 0.1, gz0, SAC.x1 + 0.1, gz1, 1.75]);
  }
  // OS BANCOS de quem assistia (pedra, sem encosto, virados para o vão), em duas fileiras a oeste do corredor da varanda e uma a leste
  {
    const bench = (x0: number, x1: number, z: number) => {
      const L = x1 - x0;
      B.stone(L, 0.09, 0.42, M.dressed, (x0 + x1) / 2, 0.42, z);
      for (const t of [0.12, 0.5, 0.88]) B.stone(0.3, 0.38, 0.34, M.wall, x0 + L * t, 0.19, z);
      kit.contact((x0 + x1) / 2, z, L + 0.5, 0.8, 0);
      boxes.push(box(x0, 0, z - 0.21, x1, 0.47, z + 0.21));
      rects.push([x0, z - 0.21, x1, z + 0.21, 0.47]);
    };
    bench(-8.6, -2.4, -4.6);
    bench(-8.6, -2.4, -2.7);
    bench(2.2, 5.4, -4.6);
    // (um banco tem a ponta partida, caída no chão: a pedra cansou)
    const chip = kit.box(0.26, 0.14, 0.3, M.dressed, 5.62, 0.07, -4.4, false);
    chip.rotation.y = 0.4;
    boxes.push(box(5.42, 0, -4.6, 5.82, 0.14, -4.2));
  }
  // o chão gasto: da entrada à varanda, ao longo dos bancos para o oeste, a passarela, o terraço até a porta
  kit.wear([[0, 1.6], [0, -7.6]], 1.4, 0);
  kit.wear([[0, 0.6], [-9.0, 0.9], [-20.0, 1.0], [-24.5, -2.6], [X0, EXIT_Z]], 1.2, 0);
  kit.wear([[GX + 0.8, -5.8], [GX + 0.8, -1.8]], 0.9, 0); // (no parapeito sobre a lousa: quem olhava ficava ali)
  // (duas velas gastas no canto da entrada; sem riscos de contagem na parede: aqui os únicos riscos de quem contava são a pista da C8)
  traces(kit, 2, 5.3, 1.45, { x: X1, z: 1.2, nx: -1, nz: 0 }, 13);
  kit.web(X1 - 0.05, CEIL - 0.4, Z1 - 0.05, -1, 0, false, 0.8);
  kit.web(X0 + 0.05, CEIL - 0.4, Z0 + 0.05, 1, 0, true, 0.9);

  // ══ O TETO: as vigas de pedra que correm de sul a norte (as do pátio seguram a trave), nas mísulas ══
  for (const x of [-23.5, rowX[0], rowX[1], rowX[2], -7.0, 2.0]) {
    const zN = x < GX ? Z0 : Z0 + 0.5; // (no pátio e no terraço, até a parede norte; na galeria, até a viga da borda)
    boxes.push(stoneBeam(kit, B, M, [x, Z1], [x, zN], CEIL - 0.45, { h: 0.45, w: 0.36 }));
    corbel(B, M, x, CEIL - 0.45, Z1, 0, -1, 0.5);
    boxes.push(corbelBox(x, CEIL - 0.45, Z1, 0, -1, 0.5));
    if (x < GX) {
      corbel(B, M, x, CEIL - 0.45, Z0, 0, 1, 0.5);
      boxes.push(corbelBox(x, CEIL - 0.45, Z0, 0, 1, 0.5));
    }
  }

  // ══ O TERRAÇO: o FURO, o MURAL da Balança grande, o nicho da p24, os contrapesos de reserva ══
  narrowHole(kit, HOLE.x, HOLE.z, CEIL, { r: 0.5, tube: 1.4, floorY: 0, light: 13 });
  {
    const bounce = kit.light(HOLE.x - 1.6, 1.2, HOLE.z + 1.2, 0xa8bcd8, 6); // (o claro frio no chão do terraço)
    bounce.range = 5;
  }
  // a chuva que entra pelo furo: a poça, o chão encharcado, o limo (o único lugar molhado do alto da Casa)
  shallowPool(kit, HOLE.x + 0.1, 0, HOLE.z + 0.1, 0.8, 0.6, 21, 0.5);
  wetPatch(kit, HOLE.x, 0, HOLE.z, 1.7, 1.4, 22, 0.3);
  for (const [mx, mz, s] of [[-0.85, 0.5, 0.8], [0.9, -0.6, 0.6], [0.4, 0.9, 0.55], [-0.5, -0.9, 0.6]] as const) kit.decal(s, s, 'p2moss', () => stainTexture('moss'), HOLE.x + mx, 0.011, HOLE.z + mz, -Math.PI / 2, 0, mx * 2);
  {
    const d = (() => {
      const fn = dripAt(kit.group, HOLE.x + 0.25, CEIL - 0.02, HOLE.z - 0.15, 2.9, 0);
      return fn;
    })();
    upd.push((_dt, t) => d(t));
  }
  // O MURAL (o achado de PENA, textos.md §4): a tábua de pedra lavrada na parede oeste, no fim da passarela; os rótulos talhados embaixo de cada
  // parte, como a ficha pede (PENA embaixo do prato da esquerda, IGUAL embaixo do fiel, CRIME embaixo do da direita; sem marca). Quem olha para
  // o oeste tem a esquerda no sul (+z)
  {
    const SZ = 0.24;
    const r = achadoRelief(kit, B, M, 'pena', { x: X0, y: MURAL.y, z: MURAL.z, nx: 1, nz: 0, w: MURAL.w, words: ['igual'], wordSize: SZ, tone: 0.42, age: 0.3, seed: 311 });
    boxes.push(r.box);
    rects.push(r.rect);
    const h = (MURAL.w * 100) / 160;
    const ly = MURAL.y - h / 2 - 0.1 - SZ / 2;
    const off = (MURAL.w * 50) / 160; // (os pratos ficam a 50 px do meio, num desenho de 160)
    kit.inscribe({ words: ['pena'], x: X0 + 0.125, y: ly, z: MURAL.z + off, nx: 1, nz: 0, size: SZ, age: 0.3, seed: 312 });
    kit.inscribe({ words: ['crime'], x: X0 + 0.125, y: ly, z: MURAL.z - off, nx: 1, nz: 0, size: SZ, age: 0.3, seed: 313 });
  }
  // O NICHO DA FOLHA p24 (na parede sul, perto do mural: «no caminho», textos.md §1; sem corpo, ele fica vazio, com a vela gasta)
  const P24P = HER_PAGES.find((p) => p.id === 'p24');
  const hasP24 = !!P24P && P24P.body.length > 0;
  {
    const { x, y, w, h, d } = P24;
    B.stone(w + 0.36, y, d, M.dressed, x, y / 2, Z1 - d / 2);
    B.stone(w + 0.36, 0.2, d + 0.04, M.dressed, x, y + h + 0.1, Z1 - (d + 0.04) / 2);
    for (const s of [-1, 1]) B.stone(0.18, h, d, M.dressed, x + s * (w / 2 + 0.09), y + h / 2, Z1 - d / 2);
    B.stone(w + 0.5, 0.07, d + 0.1, M.dressed, x, y + h + 0.235, Z1 - (d + 0.1) / 2);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lambert(null, 0x1a1c1c));
    back.position.set(x, y + h / 2, Z1 - 0.01);
    back.rotation.y = Math.PI;
    kit.group.add(back);
    boxes.push(box(x - w / 2 - 0.25, 0, Z1 - d - 0.05, x + w / 2 + 0.25, y + h + 0.27, Z1));
    rects.push([x - w / 2 - 0.25, Z1 - d - 0.05, x + w / 2 + 0.25, Z1]);
    const wax = lambert(null, 0x6e665a);
    const c = kit.box(0.06, 0.07, 0.06, wax, x - w / 2 + 0.09, y + 0.035, Z1 - d + 0.07, false);
    c.userData.noCollide = true; // (dentro da caixa do nicho)
    c.userData.noShadow = true;
    if (hasP24) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.006), lambert(null, 0xc9c2ae));
      leaf.position.set(x + 0.05, y + 0.135, Z1 - 0.07);
      leaf.rotation.set(0.28, Math.PI + 0.08, 0.04);
      leaf.userData.noCollide = true; // (uma folha de papel encostada dentro do vão do nicho)
      kit.group.add(leaf);
      let taken = (diaryStore.get().pages ?? []).includes('p24');
      leaf.visible = !taken;
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && Math.abs(ctx.feetY()) < 0.4,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage('p24');
          ctx.sfx('gem');
        },
      });
    }
  }
  // os contrapesos de reserva, no canto noroeste do terraço (pedra escura, sem marca: não é peso de puzzle), com a argola e a corrente frouxa
  {
    for (const [x, z, ry, s] of [[-25.1, -7.15, 0.08, 0.75], [-24.05, -7.2, -0.12, 0.62]] as const) {
      const c = counterweight(M, s, s * 0.9, s);
      c.position.set(x, 0, z);
      c.rotation.y = ry;
      B.addGroup(c);
      kit.contact(x, z, s + 0.6, s + 0.6, 0);
    }
    boxes.push(box(-25.55, 0, -7.6, -23.65, 0.97, -6.7)); // (com a orelha de ferro em cima)
    rects.push([-25.55, -7.6, -23.65, -6.7, 0.72]);
    ringBolt(B, M, -25.4, 1.5, Z0, 0, 1);
    ringBolt(B, M, -23.6, 1.5, Z0, 0, 1);
    const loose = new THREE.Mesh(chainGeometry(catenary(V3(-25.4, 1.43, Z0 + 0.07), V3(-23.6, 1.43, Z0 + 0.07), 0.5), 0.09, 0.017), M.iron);
    loose.userData.merge = true;
    loose.userData.noCollide = true; // (rente à parede, por cima dos contrapesos: dentro da caixa deles)
    kit.group.add(loose);
    for (const x of [-25.4, -23.6]) {
      boxes.push(box(x - 0.15, 1.35, Z0, x + 0.15, 1.65, Z0 + 0.18));
      rects.push([x - 0.15, Z0, x + 0.15, Z0 + 0.18]);
    }
  }

  // ══ O SALÃO DE PESOS (o cenário provisório da s18, visto daqui; `noPlan`). Quando a s18 existir, ela é a dona deste volume: este bloco sai e a
  // sala ganha `views: [{ room: 'A Balança Grande', box: … }]` (a boca da borda), como a grade do Arquivo Alto ══
  const hallUpd = buildHall(kit, BH, M, boxes);
  upd.push(hallUpd);

  // ══ A LUZ ══
  // Tochas nas paredes, a 1,6 m ou mais das escritas (o mural, a pista) e acima delas; nenhuma na lousa (ela é lida, não acesa): na galeria, três na
  // parede da entrada e uma na leste (a galeria fica na meia-luz: quem assiste fica no escuro, a luz é do salão); na passarela, uma; no pátio,
  // duas na parede norte, de frente para quem olha do parapeito e longe dele (perto, a chama queimava a capa e a pista de laranja); no terraço,
  // uma só, na parede norte: o MURAL fica na luz fria do furo (na luz da tocha, a cal da tábua pegava o laranja e lia quase dourada, a cor da
  // escrita acesa)
  for (const [x, y, z, nx, nz] of [
    [-3.3, 2.3, Z1 - 0.06, 0, -1],
    [3.3, 2.3, Z1 - 0.06, 0, -1],
    [-8.2, 2.3, Z1 - 0.06, 0, -1],
    [X1 - 0.06, 2.3, -2.2, -1, 0],
    [-15.3, 2.3, Z1 - 0.06, 0, -1],
    [-19.3, LOW + 2.35, Z0 + 0.06, 0, 1],
    [-14.6, LOW + 2.35, Z0 + 0.06, 0, 1],
    [-23.0, 2.3, Z0 + 0.06, 0, 1],
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.0);
  }

  // ══ O MOVIMENTO: um morcego que cruza o alto do salão, de vez em quando; a névoa fria no fundo ══
  kit.fxUpd.push(bat(kit, V3(HX0 + 1.5, 2.6, HZ0 + 2), V3(HX1 - 1.5, 1.2, -11.5), 70));
  kit.fxUpd.push(mistBank(kit.group, { x0: HX0 + 1, x1: HX1 - 1, z0: HZ0 + 1, z1: HZ1 - 1, y0: HY + 0.4, y1: HY + 3.0, n: 6, size: [4, 7], opacity: 0.3 }));

  B.flush(kit);
  for (const m of BH.flush(kit, false)) m.userData.noPlan = true;
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O CHÃO DE CADA PONTO ══
  const inStair = (x: number, z: number) => x > SX0 && x < GX && z > SZ_FOOT && z < WZ;
  const groundY = (x: number, z: number) => {
    if (x < TX || x >= GX || z >= WZ) return 0;
    if (inStair(x, z)) return stepTop(stepAt(z));
    return LOW;
  };
  // (o dado: o salão lá embaixo, a varanda e a escada de serviço; as placas e as pedras caídas são caixas do módulo)
  const dieFloor = (x: number, z: number) => {
    if (z < HZ1) {
      if (x >= SAC.x0 && x <= LAND.x1 && z >= SAC.z0) return 0;
      if (x >= SVC.x0 && x <= SVC.x1 && z < SAC.z0 && z > HZ0 + 1.6) return -SVC.slope * (SAC.z0 - z);
      return HY;
    }
    return groundY(x, z);
  };

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__c2mirante = () => ({
      // (para as capturas: x, z da sala, yaw (0 olha para -z), pitch; o estado da C8 é o do módulo: `__c8()`)
      views: {
        entrada: [0, 1.4, 0, -0.18],
        varanda: [0, -10.2, 0.35, -0.85],
        fundo: [-1.15, -10.55, 0.58, -1.2],
        galeria: [-1.5, -0.5, 1.2, -0.12],
        parapeito: [GX + 0.7, C8.CZ, 1.5708, -0.62],
        pista: [GX + 0.65, C8.CZ, 1.5708, -1.05],
        passarela: [-12.5, 1.1, 1.5708, -0.1],
        mural: [-22.4, 0.9, 1.5708, 0.02],
        furo: [-18.5, 1.0, 1.0, 0.15],
        patio: [-13.0, -1.0, 1.2, -0.25],
        lousaDeLa: [TX - 0.6, -3.9, -1.5708, -0.6],
      },
    });
  }

  return {
    chapter: 2,
    name: 'O Mirante dos Pesos',
    // (narrador, 30/11: o que se vê da entrada, os bancos entre ele e o vão. Constata que alguém assistia, sem dizer a quê; o "vazio" é o vão e
    // o que sobrou dele. O salão inteiro a tela já mostra)
    subtitle: T('Bancos virados para o vazio.', 'Benches facing the void.', 'Bancos de cara al vacío.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables: [...interactables, ...c8.interactables],
    // (a ponta da VARANDA, que avança sobre o salão: o motor acha a sala do jogador entre a frente e o `doorZ`; com a parede norte, quem estava na
    // varanda caía na sala de trás)
    doorZ: SAC.z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    exitDy: 0,
    skyHoles: [[HOLE.x, HOLE.z]],
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    calm: (x, z) => x < TX + 0.2 && z > -6 && z < 1.5, // (o terraço, na frente do mural: o dado pode fazer uma pergunta aqui)
    // (a névoa começa longe: o fundo do salão fica a ~25 m da varanda e tem de se ver, apagado)
    fog: { color: '#0a0c0c', near: 16, far: 60 },
    ambient: { color: 0x5c7c76, intensity: 1.15 },
    boxes: [...boxes, ...kit.boxes, ...c8.boxes],
    ambience: {
      quiet: true, // (respiro: menos música, §79)
      size: (_x, z) => (z < Z0 + 1.5 ? 1.0 : 0.8),
      drips: [{ x: HOLE.x, y: 0, z: HOLE.z }],
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true), ...c8.rects()],
    fireAim: (o, d) => c8.fireAim(o, d),
    fireNear: (p, r) => c8.fireNear(p, r),
    clampDie(p, vel, e, r) {
      c8.probe(p);
      if (p.y > CEIL - r) {
        p.y = CEIL - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      // no salão (do outro lado da borda): as paredes dele; na sala, as dela
      const inHall = p.z < HZ1;
      const xa = inHall ? HX0 : X0;
      const xb = inHall ? HX1 : X1;
      if (p.x < xa + r) {
        p.x = xa + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > xb - r) {
        p.x = xb - r;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (inHall && p.z < HZ0 + r) {
        p.z = HZ0 + r;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (!inHall && p.z > Z1 - r) {
        p.z = Z1 - r;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor,
    holdsDie: () => c8.holdsDie(),
    bonus: () => c8.bonus(),
    // o fim da demonstração (DESIGN.md §137): pela porta do terraço, para a s12
    exitReached: () => ctx.player.pos.x < X0 - 1.2 && Math.abs(ctx.player.pos.z - EXIT_Z) < 1.5,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      c8.update(dt, t);
      for (const [k, d] of draws.entries())
        if (d.state === 'burn') {
          d.flame.material.map = kit.frame(t * 9 + k * 2);
          d.flame.position.set(d.rx, d.yTop + 0.02, d.rz + 0.03);
        }
    },
    skip() {},
    isSolved: () => true,
    reset() {
      c8.reset();
    },
    dispose() {},
  };
}

// ══ O SALÃO DE PESOS, visto do Mirante (o cenário provisório da s18) ══
// Um poço largo de cantaria, 28 m do fundo ao teto, com as cornijas de cada andar (lê-se a fundura contando as faixas), as vigas de ferro no teto
// e duas correntes de carga penduradas, que balançam devagar. Nas paredes, as PORTAS das salas da espiral (s12 a s16), cada uma na altura dela, com
// um balcãozinho e uma tocha; em cima de cada uma, o título a giz, ilegível daqui, menos na da s16 (sem título: o Escrivão o escreve na s15,
// HISTORIA.md F2); as GRADES da s17 e da s5 rente ao fundo; a ESCADA DE SERVIÇO que desce do patamar da varanda rente à parede leste e à norte; e
// lá no fundo, entre duas tochas, a BALANÇA GRANDE (pedra e bronze) num pouco de luz. Tudo com as caixas do dado (o dado jogado da galeria cai
// até o fundo e volta para a mão); ninguém chega lá.
function buildHall(kit: Kit, BH: Batch, M: ReturnType<typeof pesoMats>, boxes: Box[]) {
  const H = CEIL - HY;
  // as paredes (a do sul até a borda da galeria; de HX0 a GX ela é a parede norte do pátio, já posta)
  BH.stone(0.5, H, HZ1 - HZ0 + 0.5, M.wall, HX0 - 0.25, (HY + CEIL) / 2, (HZ0 + HZ1) / 2 - 0.25);
  BH.stone(0.5, H, HZ1 - HZ0 + 0.5, M.wall, HX1 + 0.25, (HY + CEIL) / 2, (HZ0 + HZ1) / 2 - 0.25);
  BH.stone(HX1 - HX0 + 1, H, 0.5, M.wall, (HX0 + HX1) / 2, (HY + CEIL) / 2, HZ0 - 0.25);
  // (a parede sul: embaixo da galeria, do fundo até a borda; de HX0 a GX, do fundo até o pátio, onde começa a parede norte dele)
  BH.stone(HX1 - GX, -HY, 0.4, M.wall, (GX + HX1) / 2, HY / 2, HZ1 + 0.2);
  BH.stone(GX - HX0, LOW - HY, 0.4, M.wall, (HX0 + GX) / 2, (HY + LOW) / 2, HZ1 + 0.2);
  // o fundo e o teto
  const floor = floorPlane(HX0, HX1, HZ0, HZ1, HY, M.floor, 2 * ST);
  BH.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HX1 - HX0, HZ1 - HZ0), M.ceil);
  {
    const uv = ceil.geometry.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (HX1 - HX0)) / ST, (uv.getY(i) * (HZ1 - HZ0)) / ST);
  }
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set((HX0 + HX1) / 2, CEIL, (HZ0 + HZ1) / 2);
  BH.add(ceil);
  // AS CORNIJAS (uma faixa de pedra lavrada a cada andar da espiral): +2, -2, -6, -10 no mundo (aqui, -5,3, -9,3, -13,3, -17,3)
  for (const y of [-5.3, -9.3, -13.3, -17.3]) {
    BH.stone(HX1 - HX0, 0.22, 0.2, M.dressed, (HX0 + HX1) / 2, y, HZ0 + 0.1);
    BH.stone(0.2, 0.22, HZ1 - HZ0, M.dressed, HX0 + 0.1, y, (HZ0 + HZ1) / 2);
    BH.stone(0.2, 0.22, HZ1 - HZ0, M.dressed, HX1 - 0.1, y, (HZ0 + HZ1) / 2);
    BH.stone(HX1 - HX0, 0.22, 0.2, M.dressed, (HX0 + HX1) / 2, y, HZ1 - 0.1);
  }
  // AS VIGAS DE FERRO do teto (em x, de parede a parede) e as duas CORRENTES DE CARGA, com o gancho
  for (const z of [-13.5, -18.5, -23.5]) {
    BH.add(placed(new THREE.BoxGeometry(HX1 - HX0, 0.06, 0.4), M.ironDark, (HX0 + HX1) / 2, CEIL - 0.62, z));
    BH.add(placed(new THREE.BoxGeometry(HX1 - HX0, 0.56, 0.08), M.ironDark, (HX0 + HX1) / 2, CEIL - 0.31, z));
    corbel(BH, M, HX0, CEIL - 0.62, z, 1, 0, 0.6);
    corbel(BH, M, HX1, CEIL - 0.62, z, -1, 0, 0.6);
  }
  const hooks: THREE.Group[] = [];
  const lanterns: { g: THREE.Group; at: THREE.Vector3; flame: THREE.Sprite; light: ReturnType<Kit['light']>; ph: number }[] = [];
  for (const [x, z, L] of [[-11.5, -18.5, 12.5], [-2.5, -23.5, 2.7]] as const) {
    const g = new THREE.Group();
    g.position.set(x, CEIL - 0.64, z);
    const ch = new THREE.Mesh(chainGeometry([V3(0, 0, 0), V3(0, -L, 0)], 0.2, 0.035), M.iron);
    g.add(ch);
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 5, 10, Math.PI * 1.3), M.iron);
    hk.position.set(0.1, -L - 0.2, 0);
    hk.rotation.z = Math.PI * 0.85;
    g.add(hk);
    // O LAMPIÃO DE CARGA no gancho (a gaiola de ferro com a chama): uma luz que flutua no vazio. É ela que mostra, de cima, que o salão é fundo:
    // as paredes acendem em volta dela, longe de tudo
    const ly = -L - 0.55;
    for (const [dx, dz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) g.add(placed(new THREE.BoxGeometry(0.035, 0.5, 0.035), M.ironDark, dx, ly, dz));
    g.add(placed(new THREE.BoxGeometry(0.42, 0.05, 0.42), M.ironDark, 0, ly + 0.27, 0));
    g.add(placed(new THREE.BoxGeometry(0.38, 0.05, 0.38), M.ironDark, 0, ly - 0.27, 0));
    g.add(placed(new THREE.BoxGeometry(0.05, 0.25, 0.05), M.iron, 0, ly + 0.42, 0));
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0, true), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.2, 0.36, 1);
    flame.position.set(0, ly - 0.22, 0);
    g.add(flame);
    const glow = kit.flameGlow(0, 0, 0, 1.6);
    kit.group.remove(glow);
    glow.position.set(0, ly - 0.05, 0);
    g.add(glow);
    const light = kit.light(x, CEIL - 0.64 + ly, z, 0xffa850, 34);
    light.range = 13;
    lanterns.push({ g, at: V3(0, ly, 0), flame, light, ph: x });
    g.traverse((o) => {
      o.userData.noCollide = true; // (no ar, no meio do salão, longe de qualquer chão que se pisa: o dado que cai pode passar por ela)
      o.userData.noPlan = true;
    });
    kit.group.add(g);
    hooks.push(g);
  }
  // as tochas do alto do salão, na parede norte, na altura da galeria: de quem entra, são a outra margem (o vazio tem 20 m)
  for (const x of [-12.0, -1.0]) kit.torch(x, 1.2, HZ0 + 0.06, 0, 1, x * 1.3);
  // AS PORTAS DA ESPIRAL (cenário: cada sala a desenha de verdade quando existir; a posição é a da planta, a altura é a do chão dela)
  const arch = (w: number, h: number) => {
    const s = new THREE.Shape();
    const r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, h - r);
    s.absarc(0, h - r, r, 0, Math.PI, false);
    s.lineTo(-r, 0);
    return new THREE.ShapeGeometry(s, 8);
  };
  const dark = new THREE.MeshBasicMaterial({ color: 0x050606 });
  const titleTex = chalkTitleTexture();
  const door = (x: number, y: number, z: number, nx: number, nz: number, o: { title: boolean; balcony: boolean; grate?: boolean }) => {
    const ry = Math.atan2(nx, nz);
    const at = (a: number, d: number, yy: number) => V3(x + nx * d + Math.cos(ry) * a, yy, z + nz * d - Math.sin(ry) * a);
    const w = o.grate ? 1.4 : 1.9;
    const h = o.grate ? 1.3 : 2.65;
    const hole = new THREE.Mesh(arch(w, h), dark);
    const p = at(0, 0.012, y + (o.grate ? 0.5 : 0));
    hole.position.copy(p);
    hole.rotation.y = ry;
    hole.userData.noPlan = true;
    kit.group.add(hole);
    // o aro de pedra lavrada (as ombreiras e a verga) e a soleira
    for (const s of [-1, 1]) {
      const q = at(s * (w / 2 + 0.15), 0.12, y + (o.grate ? 0.5 : 0) + h / 2);
      BH.add(rotated(new THREE.BoxGeometry(0.3, h + 0.2, 0.24), M.dressed, q.x, q.y, q.z, ry));
    }
    {
      const q = at(0, 0.12, y + (o.grate ? 0.5 : 0) + h + 0.14);
      BH.add(rotated(new THREE.BoxGeometry(w + 0.6, 0.28, 0.24), M.dressed, q.x, q.y, q.z, ry));
    }
    if (o.grate) {
      for (let k = -3; k <= 3; k++) {
        const q = at((k * w) / 7.5, 0.05, y + 0.5 + h / 2);
        BH.add(rotated(new THREE.BoxGeometry(0.05, h, 0.05), M.iron, q.x, q.y, q.z, ry));
      }
      const q = at(0, 0.05, y + 0.5 + h * 0.55);
      BH.add(rotated(new THREE.BoxGeometry(w, 0.05, 0.05), M.ironDark, q.x, q.y, q.z, ry));
    }
    if (o.balcony) {
      // o balcãozinho: a laje em duas mísulas e o parapeito cheio (de longe, um parapeito de pedra lê melhor que uma grade fina)
      const q = at(0, 0.6, y - 0.12);
      BH.add(rotated(new THREE.BoxGeometry(w + 0.8, 0.24, 1.2), M.dressed, q.x, q.y, q.z, ry));
      for (const s of [-1, 1]) {
        const c = at(s * (w / 2 + 0.1), 0.45, y - 0.5);
        BH.add(rotated(new THREE.BoxGeometry(0.3, 0.5, 0.9), M.dressed, c.x, c.y, c.z, ry));
      }
      const f = at(0, 1.12, y + 0.45);
      BH.add(rotated(new THREE.BoxGeometry(w + 0.8, 0.9, 0.16), M.dressed, f.x, f.y, f.z, ry));
      for (const s of [-1, 1]) {
        const sd = at(s * (w / 2 + 0.32), 0.66, y + 0.45);
        BH.add(rotated(new THREE.BoxGeometry(0.16, 0.9, 1.0), M.dressed, sd.x, sd.y, sd.z, ry));
      }
    }
    if (!o.grate) {
      // a tocha ao lado (a 1,6 m do título), e o título a giz em cima (ilegível daqui; a s16, sem)
      const tp = at(-(w / 2 + 1.0), 0.06, y + 1.9);
      kit.torch(tp.x, tp.y, tp.z, nx, nz, x + z);
      if (o.title) {
        const tt = at(0, 0.25, y + h + 0.5);
        const dcl = kit.decal(1.1, 0.34, 'c2hallTitle', () => titleTex, tt.x, tt.y, tt.z, 0, ry);
        dcl.userData.noPlan = true;
      }
    }
  };
  door(HX0, -5.3, -14.0, 1, 0, { title: true, balcony: true }); // s12, a oeste, a +2
  door(-8.0, -9.3, HZ0, 0, 1, { title: true, balcony: true }); // s13, ao norte, a -2
  door(HX1, -13.3, -20.0, -1, 0, { title: true, balcony: true }); // s14, a nordeste, a -6
  door(HX1, -15.3, -12.5, -1, 0, { title: true, balcony: true }); // s15, a leste, a -8
  door(-8.0, -15.3, HZ1, 0, -1, { title: false, balcony: true }); // s16, ao sul (embaixo do Mirante), a -8, SEM TÍTULO
  door(HX0, -19.3 - 0.5, -21.0, 1, 0, { title: false, balcony: false, grate: true }); // s17, a grade rente ao fundo
  door(0.0, -21.3 - 0.5, HZ0, 0, 1, { title: false, balcony: false, grate: true }); // s5, a grade da Lousa de Pedra
  // A ESCADA DE SERVIÇO: do patamar da varanda, desce rente à parede leste (para o norte), vira no canto e desce rente à norte (para o oeste)
  // até o fundo. Degraus de pedra lavrada num banzo cheio, em mísulas, e o parapeito do lado do vão
  {
    const s = SVC.slope;
    const zTurn = HZ0 + 1.6;
    const yTurn = -s * (SAC.z0 - zTurn);
    const sideM = perMeter(M.dressed, 2);
    const yEast = (_x: number, z: number) => -s * (SAC.z0 - Math.max(zTurn, Math.min(SAC.z0, z)));
    const xEnd = HX0 + 2.0;
    const s2 = (yTurn - HY) / (SVC.x0 - xEnd);
    const yNorth = (x: number) => yTurn - s2 * (SVC.x0 - Math.max(xEnd, Math.min(SVC.x0, x)));
    const legE = wedge(SVC.x0, zTurn, SVC.x1, SAC.z0, yEast, sideM, sideM, (x, z) => yEast(x, z) - 0.55);
    const legN = wedge(xEnd, HZ0, SVC.x0, zTurn, (x) => yNorth(x), sideM, sideM, (x) => yNorth(x) - 0.55);
    const land = wedge(SVC.x0, HZ0, SVC.x1, zTurn, () => yTurn, sideM, sideM, yTurn - 0.55);
    for (const m of [legE, legN, land]) BH.add(m);
    // os degraus (a cada 0,3 m)
    for (let z = SAC.z0 - 0.3; z > zTurn; z -= 0.3) BH.stone(SVC.x1 - SVC.x0, 0.05, 0.08, M.dressed, (SVC.x0 + SVC.x1) / 2, yEast(0, z) + 0.01, z);
    for (let x = SVC.x0 - 0.3; x > xEnd; x -= 0.3) BH.stone(0.08, 0.05, zTurn - HZ0, M.dressed, x, yNorth(x) + 0.01, (HZ0 + zTurn) / 2);
    // o parapeito do lado do vão
    kit.add(wedge(SVC.x0 - 0.16, zTurn, SVC.x0, SAC.z0, (x, z) => yEast(x, z) + 0.9, sideM, sideM, (x, z) => yEast(x, z) - 0.55), false);
    kit.add(wedge(xEnd, zTurn, SVC.x0, zTurn + 0.16, (x) => yNorth(x) + 0.9, sideM, sideM, (x) => yNorth(x) - 0.55), false);
    // as mísulas embaixo, a cada 3 m
    for (let z = SAC.z0 - 1.5; z > zTurn; z -= 3) corbel(BH, M, HX1, yEast(0, z) - 0.55, z, -1, 0, 0.6);
    for (let x = SVC.x0 - 1.5; x > xEnd; x -= 3) corbel(BH, M, x, yNorth(x) - 0.55, HZ0, 0, 1, 0.6);
    // as caixas do dado (em pedaços que acompanham a descida)
    for (let z = SAC.z0; z > zTurn; z -= 1) boxes.push(box(SVC.x0 - 0.16, yEast(0, z) - 0.55, Math.max(zTurn, z - 1), SVC.x1, yEast(0, Math.max(zTurn, z - 1)) + 0.9, z));
    boxes.push(box(SVC.x0, yTurn - 0.55, HZ0, SVC.x1, yTurn, zTurn));
    for (let x = SVC.x0; x > xEnd; x -= 1) boxes.push(box(Math.max(xEnd, x - 1), yNorth(Math.max(xEnd, x - 1)) - 0.55, HZ0, x, yNorth(x) + 0.9, zTurn + 0.16));
  }
  // A BALANÇA GRANDE lá no fundo (cenário: a s18 faz a de verdade, «em pedra e bronze», a do mural): o plinto, o poste, o travessão de bronze, os
  // dois pratos nas correntes e o fiel; duas tochas na parede norte, atrás, e a poça de luz no chão
  {
    const bx = -6;
    const bz = -18.6;
    const bronze = lambert(null, 0x8a6e42);
    const bronzeDk = lambert(null, 0x5a4830);
    BH.stone(2.6, 0.6, 2.6, M.dressed, bx, HY + 0.3, bz);
    BH.stone(1.9, 0.3, 1.9, M.dressed, bx, HY + 0.75, bz);
    BH.stone(0.62, 5.0, 0.62, M.drum, bx, HY + 0.9 + 2.5, bz);
    BH.stone(0.9, 0.3, 0.9, M.dressed, bx, HY + 6.05, bz);
    BH.add(placed(new THREE.BoxGeometry(7.4, 0.3, 0.34), bronze, bx, HY + 6.4, bz));
    BH.add(placed(new THREE.BoxGeometry(0.16, 1.3, 0.12), bronze, bx, HY + 7.1, bz)); // o fiel
    for (const s of [-1, 1]) {
      const px = bx + s * 3.4;
      const py = HY + 2.3;
      BH.add(placed(new THREE.CylinderGeometry(1.1, 0.9, 0.22, 14), bronzeDk, px, py, bz));
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.3;
        const ax = px + Math.cos(a) * 1.0;
        const az = bz + Math.sin(a) * 1.0;
        const top = V3(px, HY + 6.25, bz);
        const L = Math.hypot(ax - px, py + 0.1 - top.y, az - bz);
        const m = placed(new THREE.BoxGeometry(0.06, L, 0.06), M.ironDark, (ax + px) / 2, (py + 0.1 + top.y) / 2, (az + bz) / 2);
        m.lookAt(top);
        m.rotateX(Math.PI / 2);
        BH.add(m);
      }
    }
    boxes.push(box(bx - 1.3, HY, bz - 1.3, bx + 1.3, HY + 0.9, bz + 1.3), box(bx - 0.31, HY, bz - 0.31, bx + 0.31, HY + 6.2, bz + 0.31), box(bx - 3.7, HY + 6.25, bz - 0.17, bx + 3.7, HY + 6.55, bz + 0.17));
    for (const s of [-1, 1]) boxes.push(box(bx + s * 3.4 - 1.1, HY + 2.19, bz - 1.1, bx + s * 3.4 + 1.1, HY + 2.41, bz + 1.1));
    for (const x of [bx - 3.2, bx + 3.2]) kit.torch(x, HY + 2.6, HZ0 + 0.06, 0, 1, x);
    // O CHÃO ACESO em volta dela: a luz pintada no pontilhado (não somada: a poça de luz somada, vista de 25 m, caía nos vermelhos da paleta e
    // lia como brasa ou sangue). Sempre à vista, com ou sem luz de verdade lá embaixo (de longe, o motor dá as luzes às chamas de perto)
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a7656, alphaMap: litFloorTexture(), alphaTest: 0.5, fog: true }));
    lit.position.set(bx, HY + 0.02, bz + 0.6);
    lit.userData.noPlan = true;
    lit.userData.noShadow = true;
    kit.group.add(lit);
    const glow = kit.light(bx, HY + 2.8, bz + 2.0, 0xffa050, 30); // (o calor lá embaixo: de cima, o fundo é o lugar mais quente do salão)
    glow.range = 9;
  }
  // as caixas das paredes do salão (o dado que cai lá embaixo bate nelas; `clampDie` segura o resto)
  boxes.push(box(HX0 - 0.5, HY, HZ0 - 0.5, HX1 + 0.5, HY, HZ0)); // (o fundo é o `dieFloor`)
  // o balanço das correntes de carga (o ar do salão mexe nelas, devagar)
  const tmp = new THREE.Vector3();
  return (_dt: number, t: number) => {
    for (const ln of lanterns) {
      ln.g.updateMatrix();
      tmp.copy(ln.at).applyMatrix4(ln.g.matrix);
      ln.light.pos.copy(tmp);
      ln.flame.material.map = kit.frame(t * 8 + ln.ph, true);
      ln.light.intensity = 34 * (0.92 + 0.08 * Math.sin(t * 7.3 + ln.ph));
    }
    hooks[0].rotation.z = 0.012 * Math.sin(t * 0.37);
    hooks[0].rotation.x = 0.008 * Math.sin(t * 0.29 + 1);
    hooks[1].rotation.z = 0.015 * Math.sin(t * 0.43 + 2);
    hooks[1].rotation.x = 0.01 * Math.sin(t * 0.31);
  };
}

const rotated = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry: number) => {
  const m = placed(g, mat, x, y, z);
  m.rotation.y = ry;
  return m;
};

// as malhas de uma peça que anda (um grupo pendurado), juntadas numa malha por material dentro do grupo dela (um desenho por material)
function bakeParts(parts: THREE.Mesh[], parent: THREE.Object3D, surfaces: THREE.Object3D[]) {
  const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const m of parts) {
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const list = by.get(m.material as THREE.Material) ?? [];
    list.push(g);
    by.set(m.material as THREE.Material, list);
    m.geometry.dispose();
  }
  by.forEach((geos, mat) => {
    const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
    geos.forEach((g) => g.dispose());
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    surfaces.push(m);
  });
}

// uma gota que cai do teto (o mesmo desenho do `drip` de arch.ts, aqui com o chão do terraço)
function dripAt(parent: THREE.Object3D, x: number, yTop: number, z: number, period: number, floorY: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, 0.025), new THREE.MeshBasicMaterial({ color: 0x9fb4c4, fog: true }));
  m.userData.noCollide = true; // (uma gota)
  m.userData.noShadow = true;
  m.visible = false;
  parent.add(m);
  return (t: number) => {
    const k = (t % period) / period;
    const fall = Math.sqrt((2 * (yTop - floorY)) / 9.8);
    const tt = k * period;
    if (tt > fall) {
      m.visible = false;
      return;
    }
    m.visible = true;
    m.position.set(x, yTop - 0.5 * 9.8 * tt * tt, z);
  };
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const rngOf = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};
// a PEDRA AFERIDA das pedras penduradas (a mesma família da Lousa de Pedra: lisa e clara, a borda mais escura)
let paleM: THREE.MeshLambertMaterial | null = null;
function paleStone() {
  if (paleM) return paleM;
  const r = rngOf(5311);
  const N = 32;
  const t = canvasTex(N, N, (g) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const v = r();
        const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1;
        g.fillStyle = edge ? (v < 0.5 ? '#8e9890' : '#96a098') : v < 0.02 ? '#8c968e' : v < 0.2 ? '#a0aaa2' : v < 0.86 ? '#aab4ac' : v < 0.985 ? '#b4beb6' : '#c2ccc4';
        g.fillRect(x, y, 1, 1);
      }
  });
  paleM = lambert(t);
  paleM.color.setScalar(0.76);
  return paleM;
}
let barM: THREE.MeshLambertMaterial | null = null;
const barIron = () => (barM ??= lambert(null, 0x6e7b8e));
// a fuligem velha no teto (macia, transparente, nunca preta: preta e recortada, lia como um buraco)
let sootT: THREE.CanvasTexture | null = null;
function sootTexture() {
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
      const edge = 0.5 * (1 + 0.18 * Math.sin(a * 3 + 1.3) + 0.1 * Math.sin(a * 5 + 4.1));
      const k = Math.max(0, Math.min(1, (1 - Math.hypot(u, v) / edge) * 1.3));
      const o = (y * N + x) * 4;
      img.data[o] = 12;
      img.data[o + 1] = 10;
      img.data[o + 2] = 9;
      // (o alphaTest do decalque recorta a borda: a fuligem é um borrão pontilhado, mais denso no meio)
      img.data[o + 3] = ((x * 7 + y * 13) % 5) / 5 < k * k * 0.9 ? 255 : 0;
    }
  g.putImageData(img, 0, 0);
  sootT = new THREE.CanvasTexture(c);
  sootT.magFilter = sootT.minFilter = THREE.NearestFilter;
  sootT.colorSpace = THREE.SRGBColorSpace;
  return sootT;
}
// A PISTA DA C8: os riscos de contagem de quem olhava a lousa, a giz, na capa do parapeito. Na disposição do glifo CONTAR, visto de quem olha a
// lousa: duas barras de cima a baixo (as colunas da esquerda e do meio) e um ponto à direita, no meio. Giz frio, falhado, um pouco torto (mão de
// gente, não de Casa). A textura fica de pé (y para baixo = para perto de quem olha); a sala a deita girada.
let tallyT: THREE.CanvasTexture | null = null;
function tallyClueTexture() {
  if (tallyT) return tallyT;
  const N = 40;
  const data = new Uint8ClampedArray(N * N * 4);
  const plot: Plot = (px, py, k) => {
    if (px < 0 || py < 0 || px >= N || py >= N || k < 0) return;
    const o = (py * N + px) * 4;
    const c = CHALK_RGB[k];
    // (frio: de perto, debaixo da luz que anda com a câmera e da tocha, o giz claro puxava para o laranja; o azul a mais o deixa cinza-giz)
    data[o] = c[0] * 255 * 0.93;
    data[o + 1] = c[1] * 255 * 0.97;
    data[o + 2] = Math.min(255, c[2] * 255 * 1.06);
    data[o + 3] = 255;
  };
  chalkAlong(plot, [[9, 5], [10, 20], [9.5, 35]], 0, 40, 2.4);
  chalkAlong(plot, [[20.5, 6], [20, 21], [21, 34]], 0, 40, 2.4);
  chalkDot(plot, 31, 20, 3);
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  img.data.set(data);
  g.putImageData(img, 0, 0);
  tallyT = new THREE.CanvasTexture(c);
  tallyT.magFilter = tallyT.minFilter = THREE.NearestFilter;
  tallyT.generateMipmaps = false;
  tallyT.colorSpace = THREE.SRGBColorSpace;
  return tallyT;
}
// o TÍTULO A GIZ em cima de uma porta do salão, visto de 20 m: uma faixa de riscos curtos (ilegível daqui; cada sala põe o dela, de verdade)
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
  // (só traços curtos e tortos, em duas linhas, como escrita vista de longe: nada que forme um glifo)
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
// o CHÃO ACESO lá no fundo (a máscara): um disco em pontilhado ordenado, cheio no meio e ralo na borda (o pixel do jogo faz o degradê)
let litT: THREE.CanvasTexture | null = null;
function litFloorTexture() {
  if (litT) return litT;
  const N = 48;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  litT = canvasTex(N, N, (g) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const d = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2);
        const k = Math.max(0, 1 - d) ** 0.8 * 0.85;
        g.fillStyle = k > B4[(y & 3) * 4 + (x & 3)] / 16 ? '#ffffff' : '#000000';
        g.fillRect(x, y, 1, 1);
      }
  });
  litT.colorSpace = THREE.NoColorSpace;
  return litT;
}
