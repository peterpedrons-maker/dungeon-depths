// CAPÍTULO 2 · SALA 11 · O MIRANTE DOS PESOS (respiro 2: área livre, sem trava; docs/cap2/puzzles.md §s11 e §3.2; DESIGN.md §137).
// O LUGAR: a galeria de onde se ASSISTIA às pesagens. Uma loggia de verga (pilares quadrados, a viga reta da borda) na borda sul do SALÃO DE
// PESOS, o poço largo que desce 23 m até a Balança Grande (é a s18, desenhada daqui pela borda: `views`; c2salao.ts). Bancos de pedra
// virados para o vão, como numa arquibancada, e uma VARANDA que avança 2,6 m sobre ele, com o portão trancado da escada de serviço, que desce
// rente às paredes do salão até o fundo (o atalho que abre depois da s18). A oeste, rebaixado 2,25 m, o PÁTIO de içar pesos, com uma lona velha
// no chão (embaixo dela, a lousa velha de placas da constelação C8, escondida: DESIGN.md §156), visto inteiro do parapeito da galeria, cuja capa
// está polida onde as mãos de quem assistia apoiavam (a pista, que só o giz mostra). Uma passarela rente à parede sul leva ao TERRAÇO do oeste: o furo da face 4, o mural da Balança grande (o achado de
// PENA), o nicho da folha p24 e a porta para a s12.
// O CAMINHO DO OLHO: da entrada, por cima da galeria, o vazio do salão (as portas acesas em alturas diferentes, a corrente que pende do teto e,
// lá no fundo, a balança); a varanda bem em frente. À esquerda, a passarela, e no fim dela o mural, com o facho frio do furo ao lado e a porta.
// Os pés: a entrada, a varanda (opcional), a galeria para o oeste, a passarela (o pátio da lousa à direita, embaixo), o terraço, a porta.
// O QUE NÃO É MEU (cenógrafo): a REGRA da C8 (a lona que queima, as placas que travam, a leitura dos pontos e do giz, o braseiro que sobe e o
// nicho) é do enigmista, `src/scene/c8.ts` (`makeC8`, `C8_GEO`); aqui a trave vazia, o chão da lousa e a pista polida (`polishedClue`, que o
// enigmista escreveu junto), entregues pelo gancho `C8Hook`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert, lightEnv } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { stainTexture } from '../textures';
import { ceilingWithHoles } from '../skyhole';
import { traces } from './dress';
import { wedge } from './shell';
import { salaoBoxesMirante } from './c2salao';
import { Batch, catenary, chainGeometry, corbel, counterweight, narrowHole, perMeter, pesoMats, pier, ringBolt, shallowPool, stoneBeam, wetPatch } from '../peso';
import { achadoRelief } from '../achados';
import { C8_GEO, makeC8, type C8Hook } from '../c8';
import { chalkAlong, chalkDot, CHALK_RGB, type Plot } from '../chalkdraw';
import { bat } from '../critters';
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
// de cá; a coluna 0-3-6 é a da esquerda de quem olha (o sul). Em cima, as três TRAVES de içar (vazias: só os tocos de corda queimada nos olhais),
// penduradas por tirantes nas vigas do teto.
const C8 = {
  CX: -16.2, // o meio da lousa (a placa 4)
  CZ: -3.9,
  RISER: [-19.7, -3.9] as [number, number], // as rachaduras frias: na cabeceira da lousa (do lado de lá), no eixo, fora da grade
  NICHE: [TX, LOW + 1.15, -6.3, 1, 0] as [number, number, number, number, number], // o nicho da gema: na face do arrimo do terraço
  TARP: [TX + 0.15, -6.75, -13.3, -1.05] as [number, number, number, number], // a lona velha (x0, z0, x1, z1): a lousa e as rachaduras embaixo
};
const P8 = C8_GEO.passo;
const cellXZ = (i: number): [number, number] => {
  const r = Math.floor(i / 3); // 0 = a fileira de lá (oeste)
  const c = i % 3; // 0 = a coluna da esquerda de quem olha do parapeito (o sul)
  return [C8.CX + (r - 1) * P8, C8.CZ - (c - 1) * P8];
};
const ROPE_TOP = LOW + 4.2; // (o fundo da trave de içar)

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
  // A PISTA DA C8 (2ª versão, §156): na capa do parapeito, onde quem assistia encostava as mãos, a pedra está POLIDA, mais clara e lisa que o
  // resto da capa. Quem contava riscou ali as contas com a unha (duas barras e um ponto, na disposição de CONTAR, de quem olha a lousa) e as mãos
  // gastaram o risco até sumir. Esfregado o giz (a tábua gasta da s10), o sulco aparece ESCURO no meio do giz. Nada à vista; num canto, um nada de
  // giz velho, de quem esfregou antes, mostra a ponta de uma barra
  const clue = polishedClue(kit, ctx, GX + 0.175, PAR_H, C8.CZ);
  upd.push(clue.update);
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

  // ══ A LOUSA VELHA (o desenho da C8): a TRAVE de içar, vazia; o gancho do enigmista ══
  // (2ª versão, §156) Nada pende: em cima do pátio ficaram as três traves de ferro de içar pesos, com um olhal em cima de cada placa e um toco de
  // corda queimada em cada olhal, e a fuligem velha no teto: alguém queimou tudo isso há muito tempo e levou as pedras. A lousa está embaixo da LONA
  // velha (o módulo a faz e a queima: `C8Hook.tarp`)
  const TRAVE_Z = [C8.CZ - P8 - 0.6, C8.CZ + P8 + 0.6];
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
  {
    // (os nove olhais e os nove tocos de corda queimada fora do lote da sala e SEM sombra, §156: a tocha da passarela fica acima da trave e, no
    // celular, com o mapa de sombra grosso, cada olhal virava um losango escuro na lona, nove em grade: o tabuleiro que a lona esconde. Os tocos
    // numa malha só, os olhais em outra)
    const stubM = lambert(null, 0x2a2018);
    const SB = new Batch();
    for (let i = 0; i < 9; i++) {
      const [rx, rz] = cellXZ(i);
      SB.add(placed(new THREE.TorusGeometry(0.05, 0.016, 4, 8).rotateX(Math.PI / 2), M.iron, rx, ROPE_TOP - 0.02, rz));
      const len = 0.18 + ((i * 7) % 5) * 0.05;
      SB.add(placed(new THREE.BoxGeometry(0.05, len, 0.05), stubM, rx, ROPE_TOP - 0.04 - len / 2, rz));
      kit.decal(0.9, 0.9, 'p2sootc8', sootTexture, rx, CEIL - 0.005, rz, Math.PI / 2, 0, rx * 1.7);
    }
    for (const m of SB.flush(kit, false)) {
      m.userData.noCollide = true; // (tocos de corda de 5 cm presos nos olhais, a 3,9 m do chão do pátio)
      m.userData.noShadow = true;
      m.castShadow = false;
    }
  }
  // O GANCHO DA C8 (os nomes que o `makeC8` usa: src/scene/c8.ts, `C8Hook`)
  //   cell(i)      → [x, z] do meio da placa i (0-2 a fileira de lá, a oeste; 0, 3, 6 a coluna da esquerda de quem olha do parapeito, a sul)
  //   floorY       → o chão do pátio
  //   chalkFloor   → o chão do pátio (o giz risca nele)
  //   riserAt      → as rachaduras frias, na cabeceira da lousa (do lado de lá), no eixo, embaixo da lona
  //   nicheAt      → o nicho da gema, na face do arrimo do terraço, perto do canto noroeste da lousa
  //   tarp         → a lona: as nove placas e as rachaduras, a 0,2 m do arrimo do terraço, longe da escada e das tochas
  const hook: C8Hook = {
    cell: cellXZ,
    floorY: LOW,
    chalkFloor: [courtFloor],
    riserAt: C8.RISER,
    nicheAt: C8.NICHE,
    tarp: C8.TARP,
    batch: B,
  };
  const c8 = makeC8(kit, ctx, hook, { gem: 'c8' });
  // (cenógrafo, §156) quem largou a lona ali prendeu os cantos de lá e de cá do sul com dois cacos de pedra lavrada (os do norte, um ficou
  // dobrado, o outro rente ao nicho): é o que faz dela um pano de cobrir entulho, não uma coisa. Os cacos ficam na bainha, longe das placas
  // (a 0,5 m ou mais) e do pé da escada; queimada a lona, ficam no chão
  for (const [x, z, w, h, d, ry] of [
    [C8.TARP[0] + 0.24, C8.TARP[3] - 0.22, 0.36, 0.17, 0.26, 0.35],
    [C8.TARP[2] - 0.26, C8.TARP[3] - 0.2, 0.27, 0.14, 0.22, -0.5],
  ] as const) {
    const s = stoneBox(w, h, d, M.dressed, x, LOW + 0.012 + h / 2, z);
    s.rotation.y = ry;
    B.add(s);
    kit.contact(x, z, w + 0.35, d + 0.35, LOW);
    const rr = Math.max(w, d) / 2 + 0.03;
    boxes.push(box(x - rr, LOW, z - rr, x + rr, LOW + 0.012 + h, z + rr));
    rects.push([x - rr, z - rr, x + rr, z + rr, LOW + 0.012 + h]);
  }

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

  // ══ O SALÃO DE PESOS é a s18 (A Balança Grande, rooms/c2balancagrande.ts e c2salao.ts): o motor a desenha daqui pela borda da galeria (`views`),
  // com a balança de verdade lá embaixo, as portas da espiral, a corrente do lampião e a escada de serviço que desce do portão da varanda. O cenário
  // provisório que ficava aqui (`buildHall`) saiu (cenógrafo, DESIGN.md §160). Para o DADO jogado da galeria ficam as caixas das massas de lá (os
  // pilares, os lintéis, o patamar) e o fundo em `dieFloor`; as paredes do salão, o `clampDie` ══
  boxes.push(...salaoBoxesMirante());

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

  // ══ O MOVIMENTO: um morcego que cruza o alto do salão, de vez em quando. (A névoa fria que ficava no fundo do salão saiu com o cenário provisório:
  // o fundo agora é a s18, uma sala de leitura, e a névoa ficava em cima das tábuas dela) ══
  kit.fxUpd.push(bat(kit, V3(HX0 + 1.5, 2.6, HZ0 + 2), V3(HX1 - 1.5, 1.2, -11.5), 70));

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
        lona: [-12.6, 1.0, 1.15, -0.55],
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
    // o salão de pesos (a s18) pela borda da galeria e pela varanda, que avança sobre ele. A caixa é só a da boca, na altura da galeria (não o poço
    // inteiro): a passagem vale dos dois lados, e uma caixa da altura do salão punha o Mirante no desenho da s18 o tempo todo
    views: [{ room: 'A Balança Grande', box: [GX, -0.6, SAC.z0 - 0.3, HX1, CEIL, Z0] }],
    ambience: {
      quiet: true, // (respiro: menos música, §79)
      size: (_x, z) => (z < Z0 + 1.5 ? 1.0 : 0.8),
      drips: [{ x: HOLE.x, y: 0, z: HOLE.z }],
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true), ...c8.rects()],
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
    },
    skip() {},
    isSolved: () => true,
    reset() {
      c8.reset();
    },
    dispose() {},
  };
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
// A PISTA DA C8 (2ª versão, DESIGN.md §156): a capa POLIDA do parapeito, onde quem assistia apoiava as mãos, e embaixo do polido o risco que
// alguém fez com a unha e as mãos gastaram: as contas dele, duas barras e um ponto, na disposição de CONTAR de quem olha a lousa (as barras
// apontam para ela; o ponto à direita, no meio). Nada se vê: o polido é mais claro e mais liso que a capa, e só. O giz esfregado em cima mostra o
// sulco ESCURO no meio do giz (a frotagem da s10), casinha por casinha de 5 cm: onde há giz, o risco aparece. Num canto, o giz velho de alguém que
// esfregou antes e desistiu mostra a ponta de uma barra (`OLD`). Desenho em 40 × 40 px, 1 cm cada; de pé, y para baixo = para perto de quem olha
const CLUE = { S: 0.4, N: 40, CELL: 5 };
const OLD: [number, number][] = [[1, 0], [1, 1], [2, 0]]; // (casinhas já esfregadas: a ponta de cima da barra da esquerda)
function polishedClue(kit: Kit, ctx: Ctx, cx: number, y: number, cz: number) {
  const { S, N, CELL } = CLUE;
  // o sulco: as duas barras e o ponto (a mão de gente, um pouco torta)
  const groove = new Uint8Array(N * N);
  const plot: Plot = (px, py) => {
    if (px >= 0 && py >= 0 && px < N && py < N) groove[py * N + px] = 1;
  };
  chalkAlong(plot, [[9, 5], [10, 20], [9.5, 35]], 0, 40, 2.4);
  chalkAlong(plot, [[20.5, 6], [20, 21], [21, 34]], 0, 40, 2.4);
  chalkDot(plot, 31, 20, 3);
  // a pedra polida: uma laje fina por cima da capa (é superfície: o giz risca nela). (cenógrafo, §156) NÃO é uma chapa mais clara: é um VÉU
  // meio transparente, de cor de pedra um nada mais clara e sem grão, que só tira o grão e o escuro da capa onde as mãos gastaram, com a borda
  // desfeita (duas palmas e o meio, mais gasto onde se apoiava mais). Não escreve a profundidade (o contorno do jogo não desenha a borda dela)
  // e fica na luz da sala como a capa: de longe, a capa; de perto, curioso, um trecho mais liso. Com o Fogo na mão, a capa e o polido pegam o
  // mesmo laranja (a chapa clara de antes ficava dourada, a cor da escrita acesa, §138)
  const r = rngOf(4471);
  const SW = 24;
  const SH = 45;
  const polT = canvasTex(SW, SH, (g) => {
    const img = g.createImageData(SW, SH);
    // (as duas palmas: de pé no parapeito, olhando a lousa; a textura de pé no comprimento da capa, `v` ao longo de z)
    const lobes: [number, number, number, number, number][] = [
      [0.46, 0.27, 0.3, 0.2, 1.0],
      [0.52, 0.73, 0.3, 0.21, 1.0],
      [0.5, 0.5, 0.36, 0.42, 0.75],
    ];
    for (let yy = 0; yy < SH; yy++)
      for (let xx = 0; xx < SW; xx++) {
        const u = (xx + 0.5) / SW;
        const v = (yy + 0.5) / SH;
        let k = 0;
        for (const [lu, lv, ru, rv, w] of lobes) {
          const a = Math.atan2(v - lv, u - lu);
          const edge = 1 + 0.16 * Math.sin(a * 3 + lu * 9) + 0.08 * Math.sin(a * 7 + lv * 5);
          const d = Math.hypot((u - lu) / ru, (v - lv) / rv) / edge;
          k = Math.max(k, w * Math.max(0, 1 - d));
        }
        const o = (yy * SW + xx) * 4;
        const n = (r() - 0.5) * 6;
        img.data[o] = 164 + n;
        img.data[o + 1] = 159 + n;
        img.data[o + 2] = 147 + n;
        img.data[o + 3] = Math.round(255 * Math.min(0.42, Math.pow(k, 0.8) * 0.55));
      }
    g.putImageData(img, 0, 0);
  });
  const polM = lambert(polT, 0xffffff);
  polM.transparent = true;
  polM.depthWrite = false;
  polM.alphaTest = 0.02;
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.68), polM);
  strip.position.set(cx, y + 0.003, cz);
  strip.receiveShadow = true;
  strip.renderOrder = 3;
  kit.add(strip); // (é superfície: o giz risca nela; dentro da caixa do parapeito, 6 mm acima da capa)
  // o giz velho de quem esfregou antes (decalque frio, sem luz própria, como o pó de giz da s10)
  const oldC = document.createElement('canvas');
  oldC.width = oldC.height = N;
  const og = oldC.getContext('2d')!;
  for (const [ccx, ccy] of OLD)
    for (let k = 0; k < 14; k++) {
      const px = ccx * CELL + Math.floor(r() * CELL);
      const py = ccy * CELL + Math.floor(r() * CELL);
      const c = CHALK_RGB[Math.floor(r() * 3)];
      og.fillStyle = `rgb(${c[0] * 240},${c[1] * 246},${Math.min(255, c[2] * 270)})`;
      og.fillRect(px, py, 1 + Math.floor(r() * 2), 1);
    }
  const oldT = new THREE.CanvasTexture(oldC);
  oldT.magFilter = oldT.minFilter = THREE.NearestFilter;
  oldT.generateMipmaps = false;
  oldT.colorSpace = THREE.SRGBColorSpace;
  const oldM = new THREE.MeshBasicMaterial({ map: oldT, transparent: true, alphaTest: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  // o sulco revelado (escuro, por cima do giz do jogador)
  const carvC = document.createElement('canvas');
  carvC.width = carvC.height = N;
  const cg = carvC.getContext('2d')!;
  const carvT = new THREE.CanvasTexture(carvC);
  carvT.magFilter = carvT.minFilter = THREE.NearestFilter;
  carvT.generateMipmaps = false;
  const carvM = new THREE.MeshBasicMaterial({ map: carvT, color: 0x2a2622, transparent: true, alphaTest: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 });
  // (a mesma posição do decalque antigo: a textura de pé, o alto dela para o oeste, a lousa; a esquerda para o sul)
  const flat = (m: THREE.Material, dy: number, ro: number) => {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(S, S), m);
    d.position.set(cx, y + 0.006 + dy, cz);
    d.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    d.renderOrder = ro;
    d.userData.noCollide = true; // (decalque deitado na laje polida)
    d.userData.noShadow = true;
    kit.group.add(d);
    return d;
  };
  flat(oldM, 0.0006, 4);
  flat(carvM, 0.0012, 7);
  const NC = N / CELL;
  const shown = new Uint8Array(NC * NC);
  for (const [a, b] of OLD) shown[b * NC + a] = 1;
  const draw = () => {
    const img = cg.createImageData(N, N);
    for (let py = 0; py < N; py++)
      for (let px = 0; px < N; px++) {
        const o = (py * N + px) * 4;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = 255;
        img.data[o + 3] = groove[py * N + px] && shown[Math.floor(py / CELL) * NC + Math.floor(px / CELL)] ? 255 : 0;
      }
    cg.putImageData(img, 0, 0);
    carvT.needsUpdate = true;
  };
  draw();
  let rev = -1;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c8pista = () => ({ casinhas: [...shown].reduce((a, b) => a + b, 0), de: NC * NC, sulco: [...shown].filter((v, k) => v && groove.some((g, q) => g && Math.floor(Math.floor(q / N) / CELL) * NC + Math.floor((q % N) / CELL) === k)).length, at: [cx, y, cz, S] });
  return {
    update: () => {
      oldM.color.setScalar(0.62 * lightEnv.scale);
      if (ctx.chalk.revision === rev) return;
      rev = ctx.chalk.revision;
      let changed = false;
      for (const d of ctx.chalk.dotsOn(strip)) {
        // (de pé: o alto da textura é o oeste, -x; a esquerda é o sul, +z)
        const px = Math.floor(((cz + S / 2 - d.z) / S) * N);
        const py = Math.floor(((d.x - (cx - S / 2)) / S) * N);
        if (px < 0 || py < 0 || px >= N || py >= N) continue;
        const k = Math.floor(py / CELL) * NC + Math.floor(px / CELL);
        if (!shown[k]) {
          shown[k] = 1;
          changed = true;
        }
      }
      if (changed) draw();
    },
  };
}
