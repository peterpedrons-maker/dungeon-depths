// CAPÍTULO 2 · SALA 4 · A CASA DAS MÁQUINAS (respiro 1: área livre, sem trava; docs/cap2/puzzles.md §s4 e §3.2; DESIGN.md §129).
// O LUGAR: a casa das máquinas do peso, a sala-quadro do capítulo (rooms/cap2estilo.ts) em grande. Onde a Casa subia e descia coisas: um salão
// fundo de verga (pilares grossos, vigas retas, vigas de ferro no teto), com a grande descida do capítulo (7,6 m, do patamar da entrada ao salão
// de baixo). Entra-se pelo PATAMAR alto, com guarda-corpo de ferro: dali se vê o salão inteiro. A RAMPA DE CARGA desce rente às paredes (a do oeste
// até o descanso no canto noroeste, a do norte até o pé, junto da porta), sempre com o salão à direita. No meio do salão, a grade de NOVE POSTES
// DE TOCHA da constelação C7, com as duas vigas de canaleta e os dois postes afundados (o 0 e o 8) nas correntes com cesto. No canto sudeste, o
// FURO estreito (um dos quatro da face 4) deixa cair um facho de 11 m e a chuva, e ao lado dele a RODA GRANDE segura o contrapeso no ar, por cima
// do poço dele (a máquina do outro lado respira: ele sobe e desce dois dedos).
// O CAMINHO DO OLHO: da entrada, por cima do guarda-corpo, o salão lá embaixo (a grade dos postes e as duas vigas, que de cima são as duas barras
// do IGUAL), o facho à direita com o contrapeso pendurado, a rampa à esquerda (o relevo do E na parede, bem na cabeça dela) e, no fundo, a porta
// com as duas luzes. Os pés: o patamar, a rampa do oeste, o descanso (a folha p20), a rampa do norte, o pé, a porta.
// O QUE NÃO É MEU (cenógrafo): a LÓGICA da C7 (quais tochas contam, a canaleta que pega fogo, as correntes dos postes, o braseiro que sobe e o
// nicho) é do enigmista. Aqui só o cenário, com os ganchos no objeto `c7` (procure por [enigmista]); a ficha não dá números de distância, e os
// daqui (a grade, as alturas, o curso dos postes) estão em `C7`, no topo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { drip, floorPlane, ST } from '../arch';
import { stainTexture } from '../textures';
import { ceilingWithHoles } from '../skyhole';
import { traces } from './dress';
import { wedge } from './shell';
import { Batch, catenary, chainGeometry, corbel, counterweight, narrowHole, perMeter, pesoMats, pier, pulley, ringBolt, seep, shallowPool, stoneBeam, tideLine, wetPatch } from '../peso';
import { achadoRelief } from '../achados';
import { C7_MASS, makeC7, type C7Hook } from '../c7';
import { makeTorch, type Torch } from '../firegrid';
import { arcOver, rodaChain, rodaWheel } from '../pesoRoda';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { propsMaquinas } from './cap2Props';
import { RAROS_MAQUINAS } from '../sonsObjetos';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

// ── a caixa (planta_cap2.py, S[104]: origem 40,5 · -26 no plano, anda para o norte; a entrada no meio da parede sul, a porta na parede leste) ──
const X0 = -5.5;
const X1 = 17.5;
const Z0 = -20;
const Z1 = 2;
const CEIL = 3.5; // o fundo das lajes do teto (no mundo, -2,9: em cima vêm a Lacuna e a Lousa de Giz)
const LOW = -7.6; // o chão do salão de baixo (no mundo, -14: o subsolo fundo)
const TW = 0.45;
const EXIT_Z = -12; // a porta, na parede leste, no chão do salão (`exitDy` = LOW)
// O PATAMAR (em 0): x de X0 a PX1, z de PZ0 a Z1. A RAMPA 1 (oeste) desce para o norte, rente à parede oeste (x de X0 a RW), de PZ0 (0) a LZ
// (YL); o DESCANSO no canto noroeste (em YL); a RAMPA 2 (norte) desce para o leste, rente à parede norte (z de Z0 a LZ), de RW (YL) a RE (LOW).
// As duas com 1:4 (14°), a de cap2estilo; 2,3 m úteis por dentro do guarda-corpo.
const PX1 = 8.0;
const PZ0 = -3.0;
const RW = -2.9;
const LZ = -17.4;
const YL = -3.6;
const RE = 13.1;
const RAIL = 0.3; // o meio-fio do guarda-corpo (a largura)
const RAIL_H = 0.97;
const r1Y = (z: number) => (z >= PZ0 ? 0 : z <= LZ ? YL : (YL * (PZ0 - z)) / (PZ0 - LZ));
const r2Y = (x: number) => (x <= RW ? YL : x >= RE ? LOW : YL + ((LOW - YL) * (x - RW)) / (RE - RW));
// (o guarda-corpo da rampa 2 acaba onde ela fica a 0,3 m do chão: dali até o pé, desce-se pelo lado também)
const R2_RAIL_END = RE - 0.3 / ((YL - LOW) / (RE - RW));
const HOLE = { x: 11.5, z: -2 }; // o furo da face 4 (no plano, 52 · -28: a planta)
// a RODA GRANDE e o CONTRAPESO pendurado (enfeite: não é peso de puzzle; o monólito escuro, sem marca)
const WHEEL = { x: 15.4, y: 2.2, z: -0.8, r: 0.8 };
const CW_X = WHEEL.x - WHEEL.r - 0.02;
const CW_Y = LOW + 4.6; // o pé dele, no ar, por cima do poço
const SHAFT = { x: CW_X, z: WHEEL.z, half: 0.75 };
const GIRDER_Y = CEIL - 0.62; // o fundo das vigas de ferro do teto
const GIRDERS_Z = [-3.4, -8.17, -14.17]; // (a do patamar e as duas das vigas da C7, por cima dos pilares: beamZ(2) e beamZ(0))
const PILLAR_X = 11.6;
// o relevo do E (na parede oeste do patamar, de frente para quem vai à cabeça da rampa) e a folha p20 (no descanso, num nicho da parede norte)
const RELIEF = { z: -0.5, y: 1.62, w: 1.6 };
const NICHE = { x: -4.35, y: YL + 1.05, w: 0.56, h: 0.46, d: 0.3 };
const DRIP_X = -1.2; // (a goteira da viga da frente)

// ── A CONSTELAÇÃO C7 (puzzles.md §3.2; a LÓGICA é do enigmista: src/scene/c7.ts, `makeC7`, conferida em tools/verify_c2_constelacoes.mjs) ──
// A sala faz o desenho (os postes, as vigas com a canaleta, as rodas, as correntes, os cestos, os poços) e passa ao `makeC7` onde fica cada coisa;
// o módulo põe as tochas (as nove e as três iscas), as correntes na roda dos postes afundados, o fogo das canaletas, o braseiro das rachaduras
// frias e o nicho da gema. Os números da grade e das alturas são os que o enigmista conferiu contra o motor (o alcance do dado, o tempo das
// tochas): o passo de 3 m, o poste a 1,8 m (a chama a 2,55), a viga a 3,0, o curso de 1,3, o fundo do cesto a 0,9.
// A grade 3×3 no salão de baixo, vista do patamar (ao SUL): a fileira 0-1-2 é a do FUNDO (norte), a 6-7-8 a da FRENTE (sul); 0, 3, 6 a coluna
// oeste. Os postes 0 e 8 estão AFUNDADOS, cada um numa corrente que passa por uma roda (com a catraca e a cartela do IGUAL, a gramática da
// corrente na roda, s3) até um CESTO de ferro ao lado, para fora da grade (o do 0 a oeste, o do 8 a leste). O peso se lê no tamanho (a pedra
// aferida, lisa e clara): cada poste afundado leva um GRANDE preso ao lado; o cesto do 0, DOIS PEQUENOS (IGUAL: fica onde está); o do 8, UM
// PEQUENO (o poste pesa mais: desce; com o dado, sobe; tirado o dado, desce de novo).
// As VIGAS correm em x por cima das duas fileiras, com a CANALETA de ferro na face sul, bem em cima das chamas (o `makeTorch` de pé põe a chama
// 16 cm ao sul do poste); vão da parede de arrimo da rampa 1 (num contraforte) até os pilares grandes (numa mísula).
const C7 = {
  CX: [1.4, 4.4, 7.4],
  CZ: [-14, -11, -8],
  POST_H: 0.25, // a meia largura do poste
  POST_TOP: 1.8, // o alto do poste NA ALTURA, acima do chão do salão
  TORCH_Y: 1.98, // o `y` do makeTorch de pé (a chama 0,57 acima: 2,55)
  TORCH_DZ: 0.16, // (a tocha de pé fica 16 cm ao sul do meio do poste)
  SINK: 1.3,
  BEAM_Y: 3.0, // o fundo da viga e da canaleta, acima do chão do salão
  BEAM_H: 0.5,
  BEAM_W: 0.5,
  BASKET_DX: 1.5, // o cesto, a 1,5 m do poste, para fora da grade
  BASKET_W: 1.0,
  BASKET_RIM: 0.5,
  BASKET_UP: 0.9, // o fundo do cesto em cima (o poste embaixo)
  STONES: 0.3, // a faixa de trás do cesto onde ficam as pedras dele (o dado pousa na da frente)
  WHEEL_Y: 2.3, // o eixo da roda (pendurada no garfo, debaixo da viga)
  RISER: [4.4, -5.6] as [number, number], // as rachaduras frias: na frente da grade, no eixo dela (fora das passagens entre os postes)
  NICHE_Z: -11, // o nicho da gema: na face do arrimo da rampa 1, na fileira do meio
};
const cellXZ = (i: number): [number, number] => [C7.CX[i % 3], C7.CZ[Math.floor(i / 3)]];
const beamZ = (row: 0 | 2) => C7.CZ[row] + C7.TORCH_DZ - 0.08 - C7.BEAM_W / 2; // (o meio da viga: a face sul 8 cm antes da linha das chamas)

export function buildC2Maquinas(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(740);
  const B = new Batch();
  const boxes: Box[] = []; // (as paradas)
  const rects: Rect[] = []; // (as paradas)
  const upd: ((dt: number, t: number) => void)[] = [];
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
  const R = ctx.die.R;
  // a caixa de uma mísula (`corbel` do peso.ts: três degraus que saem até 0,5 m da parede e descem 0,54 abaixo do topo)
  const corbelBox = (x: number, y: number, z: number, nx: number, nz: number, w: number): Box =>
    nx ? box(Math.min(x, x + nx * 0.5), y - 0.55, z - w / 2, Math.max(x, x + nx * 0.5), y, z + w / 2) : box(x - w / 2, y - 0.55, Math.min(z, z + nz * 0.5), x + w / 2, y, Math.max(z, z + nz * 0.5));
  const PD = planDoors('A Casa das Máquinas');
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'R' || Math.abs(PD.exit.at - EXIT_Z) > 0.01)) console.warn('A Casa das Máquinas: a planta não põe a porta na parede leste em z -12', PD.exit); // i18n-ok

  // ══ AS PAREDES, O TETO E O CHÃO ══
  B.stone(TW, CEIL - LOW, Z1 - Z0 + 2 * TW, M.wall, X0 - TW / 2, (LOW + CEIL) / 2, (Z0 + Z1) / 2); // oeste
  B.stone(X1 + TW - X0, CEIL - LOW, TW, M.wall, (X0 + X1 + TW) / 2, (LOW + CEIL) / 2, Z0 - TW / 2); // norte
  B.stone(X1 + TW - PX1, -LOW, TW, M.wall, (PX1 + X1 + TW) / 2, LOW / 2, Z1 + TW / 2); // o pé da parede sul, abaixo da entrada (no canto sudeste)
  rects.push([X0 - TW, Z0 - TW, X0, Z1 + TW], [X0, Z0 - TW, X1, Z0]);
  const entrance = buildEntrance(kit, { x0: 0, x1: 0, z: 0, h: CEIL, wallMat: M.wall, uvScale: ST, thick: TW, frame: entryFrame('F', 0, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: LOW, h: CEIL - LOW, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('R', EXIT_Z, X0, X1, Z0, Z1) });
  door.setOpen(1); // (área livre: a porta já está aberta)
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide; // (o `ceilingWithHoles` sai virado para cima)
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, CEIL, [[HOLE.x, HOLE.z]], ceilM, 0.5));
  // o chão do salão de baixo (uma forma só, com as bocas dos poços recortadas); o patamar e o descanso em cima, cada um com o seu
  const pitHoles: [number, number, number][] = []; // (x, z, meia largura)
  const floorShape = () => {
    const sh = new THREE.Shape();
    sh.moveTo(X0, -Z1);
    sh.lineTo(X1, -Z1);
    sh.lineTo(X1, -Z0);
    sh.lineTo(X0, -Z0);
    sh.closePath();
    for (const [x, z, h] of pitHoles) {
      const p = new THREE.Path();
      p.moveTo(x - h, -z - h);
      p.lineTo(x - h, -z + h);
      p.lineTo(x + h, -z + h);
      p.lineTo(x + h, -z - h);
      p.closePath();
      sh.holes.push(p);
    }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 2), perMeter(M.floor, 2 * ST));
    m.rotation.x = -Math.PI / 2;
    m.position.y = LOW;
    return m;
  };
  kit.add(floorPlane(X0, PX1, PZ0, Z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(X0, RW, Z0, LZ, YL, M.floor, 2 * ST));
  kit.aoSides(X0, X1, Z0, Z1, CEIL, LOW, { R: [EXIT_Z] });

  // ══ O PATAMAR, A RAMPA E O DESCANSO (o muro de arrimo de pedra lavrada grande; as rampas são cunhas) ══
  B.stone(PX1 - X0, -LOW - 0.01, Z1 - PZ0, M.dressed, (X0 + PX1) / 2, (LOW - 0.01) / 2, (PZ0 + Z1) / 2);
  boxes.push(box(X0, LOW, PZ0, PX1, 0, Z1));
  rects.push([X0, PZ0, PX1, Z1, 0.1]);
  B.stone(RW - X0, YL - LOW - 0.01, LZ - Z0, M.dressed, (X0 + RW) / 2, (LOW + YL - 0.01) / 2, (Z0 + LZ) / 2);
  boxes.push(box(X0, LOW, Z0, RW, YL, LZ));
  rects.push([X0, Z0, RW, LZ, YL + 0.1]);
  const sideM = perMeter(M.dressed, 2); // (a UV do `wedge` é metro ÷ 1,2)
  const topM = perMeter(M.floor, 4);
  kit.add(wedge(X0, LZ, RW, PZ0, (_x, z) => r1Y(z), sideM, topM, LOW));
  kit.add(wedge(RW, Z0, RE, LZ, (x) => r2Y(x), sideM, topM, LOW));
  // (os blocos das rampas, em pedaços que descem: a altura de cada um é a da ponta BAIXA + 10 cm; quem desce passa, quem está no salão não sobe)
  {
    const N = 16;
    for (let k = 0; k < N; k++) {
      const za = PZ0 + ((LZ - PZ0) * k) / N;
      const zb = PZ0 + ((LZ - PZ0) * (k + 1)) / N;
      rects.push([X0, zb, RW, za, r1Y(zb) + 0.1]);
      boxes.push(box(X0, LOW, zb, RW, r1Y(za), za));
      const xa = RW + ((RE - RW) * k) / N;
      const xb = RW + ((RE - RW) * (k + 1)) / N;
      rects.push([xa, Z0, xb, LZ, r2Y(xb) + 0.1]);
      boxes.push(box(xa, LOW, Z0, xb, r2Y(xa), LZ));
    }
    // os FRISOS de pedra atravessados (o pé não escorrega com o fardo nas costas), um a cada 0,62 m
    for (let z = PZ0 - 0.45; z > LZ + 0.3; z -= 0.62) B.stone(RW - RAIL - X0 - 0.06, 0.05, 0.12, M.dressed, (X0 + RW - RAIL) / 2, r1Y(z) + 0.012, z);
    for (let x = RW + 0.45; x < RE - 0.3; x += 0.62) B.stone(0.12, 0.05, LZ - RAIL - Z0 - 0.06, M.dressed, x, r2Y(x) + 0.012, (Z0 + LZ - RAIL) / 2);
  }
  // O GUARDA-CORPO de ferro sobre o meio-fio: na borda do patamar (norte e leste), na de dentro da rampa 1 e na da rampa 2 até perto do pé. De
  // ferro e vazado: do patamar e das rampas se vê o salão inteiro pelas barras (um parapeito cheio esconderia a grade lá embaixo)
  {
    const dr = perMeter(M.dressed, 2);
    const posts: THREE.Vector3[] = []; // (o pé de cada pilarete, em cima do meio-fio)
    const bar = (a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, mat: THREE.Material) => {
      const d = b.clone().sub(a);
      const m = new THREE.Mesh(new THREE.BoxGeometry(d.length(), h, w), mat);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(V3(1, 0, 0), d.normalize());
      B.add(m);
    };
    // um trecho reto: de (ax, az) a (bx, bz) com o chão `y(t)` (t de 0 a 1); o meio-fio é uma cunha, o corrimão e a travessa acompanham
    const run = (ax: number, az: number, bx: number, bz: number, y: (x: number, z: number) => number, n: number) => {
      const alongX = Math.abs(bx - ax) > Math.abs(bz - az);
      const x0 = Math.min(ax, bx) - (alongX ? 0 : RAIL / 2);
      const x1 = Math.max(ax, bx) + (alongX ? 0 : RAIL / 2);
      const z0 = Math.min(az, bz) - (alongX ? RAIL / 2 : 0);
      const z1 = Math.max(az, bz) + (alongX ? RAIL / 2 : 0);
      const cy = (x: number, z: number) => y(Math.min(x1, Math.max(x0, x)), Math.min(z1, Math.max(z0, z)));
      kit.add(wedge(x0, z0, x1, z1, (x, z) => cy(x, z) + 0.28, dr, dr, (x, z) => cy(x, z) - 0.02));
      for (let k = 0; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n;
        const z = az + ((bz - az) * k) / n;
        posts.push(V3(x, y(x, z) + 0.28, z));
      }
      bar(V3(ax, y(ax, az) + RAIL_H, az), V3(bx, y(bx, bz) + RAIL_H, bz), 0.09, 0.06, M.iron);
      bar(V3(ax, y(ax, az) + 0.62, az), V3(bx, y(bx, bz) + 0.62, bz), 0.04, 0.035, M.ironDark);
    };
    const flat = () => 0;
    const RC = RW - RAIL / 2; // (o meio do meio-fio da rampa 1)
    const ZC = LZ - RAIL / 2; // (o da rampa 2)
    run(RC, PZ0 + RAIL / 2, PX1 - RAIL / 2, PZ0 + RAIL / 2, flat, 11);
    run(PX1 - RAIL / 2, PZ0 + RAIL / 2, PX1 - RAIL / 2, Z1, flat, 5);
    run(RC, PZ0 + RAIL / 2, RC, ZC, (_x, z) => r1Y(z), 15);
    run(RC, ZC, R2_RAIL_END, ZC, (x) => r2Y(x), 15);
    for (const p of posts) {
      B.add(placed(new THREE.BoxGeometry(0.07, RAIL_H - 0.28, 0.07), M.iron, p.x, p.y + (RAIL_H - 0.28) / 2, p.z));
      B.add(placed(new THREE.BoxGeometry(0.12, 0.05, 0.12), M.ironDark, p.x, p.y + 0.02, p.z));
    }
    // a colisão: o jogador (um retângulo por trecho, até o corrimão) e o dado (do chão de baixo até o corrimão)
    rects.push([RW - RAIL, PZ0, PX1, PZ0 + RAIL, RAIL_H], [PX1 - RAIL, PZ0, PX1, Z1, RAIL_H]);
    boxes.push(box(RW - RAIL, 0, PZ0, PX1, RAIL_H + 0.05, PZ0 + RAIL), box(PX1 - RAIL, 0, PZ0, PX1, RAIL_H + 0.05, Z1));
    const N = 12;
    for (let k = 0; k < N; k++) {
      const za = PZ0 + ((LZ - RAIL - PZ0) * k) / N;
      const zb = PZ0 + ((LZ - RAIL - PZ0) * (k + 1)) / N;
      rects.push([RW - RAIL, zb, RW, za, r1Y(za) + RAIL_H]);
      boxes.push(box(RW - RAIL, r1Y(zb) - 0.02, zb, RW, r1Y(za) + RAIL_H + 0.05, za));
      const xa = RW - RAIL + ((R2_RAIL_END - RW + RAIL) * k) / N;
      const xb = RW - RAIL + ((R2_RAIL_END - RW + RAIL) * (k + 1)) / N;
      rects.push([xa, LZ - RAIL, xb, LZ, r2Y(xa) + RAIL_H]);
      boxes.push(box(xa, r2Y(xb) - 0.02, LZ - RAIL, xb, r2Y(xa) + RAIL_H + 0.05, LZ));
    }
  }
  // o dreno do patamar, na face do arrimo (a água do patamar sai por ele: o escorrido e a poça embaixo, no salão)
  {
    const dx = 3.0;
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: 0x030404 }));
    hole.position.set(dx, -0.62, PZ0 - 0.006);
    hole.rotation.y = Math.PI;
    kit.group.add(hole);
    for (const ox of [-0.16, -0.05, 0.06, 0.17]) B.add(placed(new THREE.BoxGeometry(0.03, 0.3, 0.03), M.ironDark, dx + ox, -0.62, PZ0 - 0.02));
    B.stone(0.74, 0.1, 0.16, M.dressed, dx, -0.42, PZ0 - 0.08);
    boxes.push(box(dx - 0.37, -0.47, PZ0 - 0.16, dx + 0.37, -0.37, PZ0));
    seep(kit, dx, -0.78, PZ0, 0, -1, 6.6, 0.5);
    wetPatch(kit, dx + 0.2, LOW, PZ0 - 0.6, 1.2, 0.9, 11, 0.2);
    shallowPool(kit, dx + 0.25, LOW, PZ0 - 0.75, 0.55, 0.36, 12, 0.3);
  }

  // ══ A ESTRUTURA: os pilares grandes, as vigas de ferro do teto e os barrotes ══
  for (const [k, gz] of GIRDERS_Z.entries()) {
    // a viga de ferro em I (mesa de baixo, alma, mesa de cima), de parede a parede, nas mísulas das paredes; nos pilares, a chapa aparafusada
    const L = X1 - X0;
    B.add(placed(new THREE.BoxGeometry(L, 0.05, 0.34), M.ironDark, (X0 + X1) / 2, GIRDER_Y + 0.025, gz));
    B.add(placed(new THREE.BoxGeometry(L, 0.52, 0.07), M.ironDark, (X0 + X1) / 2, GIRDER_Y + 0.31, gz));
    B.add(placed(new THREE.BoxGeometry(L, 0.05, 0.34), M.ironDark, (X0 + X1) / 2, CEIL - 0.025, gz));
    for (let x = X0 + 1.2; x < X1 - 0.6; x += 2.4) B.add(placed(new THREE.BoxGeometry(0.04, 0.46, 0.2), M.iron, x, GIRDER_Y + 0.31, gz)); // (os enrijecedores)
    corbel(B, M, X0, GIRDER_Y, gz, 1, 0, 0.6);
    corbel(B, M, X1, GIRDER_Y, gz, -1, 0, 0.6);
    boxes.push(corbelBox(X0, GIRDER_Y, gz, 1, 0, 0.6), corbelBox(X1, GIRDER_Y, gz, -1, 0, 0.6));
    boxes.push(box(X0, GIRDER_Y, gz - 0.17, X1, CEIL, gz + 0.17));
    // os pilares: só debaixo das duas vigas de dentro (as mesmas linhas das vigas da C7); o da frente rachou e levou uma cinta
    if (k > 0) {
      const p = pier(kit, B, M, PILLAR_X, gz, LOW, GIRDER_Y, { w: 1.2, band: k === 1 ? 5.2 : undefined });
      boxes.push(p.box, p.foot);
      rects.push(p.rect);
      B.add(placed(new THREE.BoxGeometry(1.5, 0.06, 0.5), M.iron, PILLAR_X, GIRDER_Y - 0.03, gz)); // (a chapa entre o pilar e a viga de ferro)
    }
  }
  // (o patamar: a viga da borda, a 2,88 m, fica por cima do vão, logo depois do guarda-corpo)
  {
    // os BARROTES de pedra entre as vigas de ferro (correm em z; as lajes do teto assentam neles), com o furo e a roda grande livres
    const bays: [number, number][] = [[Z1, GIRDERS_Z[0]], [GIRDERS_Z[0], GIRDERS_Z[1]], [GIRDERS_Z[1], GIRDERS_Z[2]], [GIRDERS_Z[2], Z0]];
    for (const [za, zb] of bays)
      for (let x = X0 + 0.9; x < X1 - 0.5; x += 1.6) {
        if (za === Z1 && (Math.abs(x - HOLE.x) < 1.0 || Math.abs(x - WHEEL.x) < 0.6)) continue;
        B.stone(0.26, 0.24, za - zb - 0.34, M.dressed, x, CEIL - 0.12, (za + zb) / 2);
      }
  }

  // ══ O FURO (um dos quatro da face 4: `skyHoles`) e o que a chuva fez embaixo dele ══
  narrowHole(kit, HOLE.x, HOLE.z, CEIL, { r: 0.5, tube: 4.0, floorY: LOW, light: 18 });
  {
    const bounce = kit.light(HOLE.x, LOW + 1.2, HOLE.z, 0xa8bcd8, 7); // (o claro frio que o facho deixa no chão: a luz de cima não chega 11 m abaixo)
    bounce.range = 6;
  }
  shallowPool(kit, HOLE.x + 0.15, LOW, HOLE.z + 0.1, 0.95, 0.7, 7, 0.4);
  wetPatch(kit, HOLE.x, LOW, HOLE.z, 2.0, 1.6, 9, 0.3);
  for (const [mx, mz, s] of [[-0.95, 0.6, 0.9], [1.05, -0.7, 0.7], [0.55, 0.95, 0.6], [-0.6, -0.95, 0.65], [-1.5, -0.2, 0.5]] as const) kit.decal(s, s, 'p2moss', () => stainTexture('moss'), HOLE.x + mx, LOW + 0.011, HOLE.z + mz, -Math.PI / 2, 0, mx * 2);
  {
    const d = drip(kit.group, HOLE.x + 0.32, CEIL - 0.02, HOLE.z - 0.18, 2.3, LOW);
    upd.push((_dt, t) => d(t));
  }

  // ══ A RODA GRANDE E O CONTRAPESO (o marco do canto sudeste: a máquina do outro lado da parede leste) ══
  const shaft = (() => {
    const s = weightPit();
    return s;
  })();
  function weightPit() {
    pitHoles.push([SHAFT.x, SHAFT.z, SHAFT.half]);
    const T = 0.3;
    const out = SHAFT.half + T;
    const depth = 5.5;
    for (const [px, pz, sx, sz] of [[SHAFT.x, SHAFT.z - SHAFT.half - 0.1, 2 * out, 0.2], [SHAFT.x, SHAFT.z + SHAFT.half + 0.1, 2 * out, 0.2], [SHAFT.x - SHAFT.half - 0.1, SHAFT.z, 0.2, 2 * SHAFT.half], [SHAFT.x + SHAFT.half + 0.1, SHAFT.z, 0.2, 2 * SHAFT.half]] as const) B.stone(sx, depth, sz, M.wall, px, LOW - depth / 2, pz);
    const bottom = new THREE.Mesh(new THREE.PlaneGeometry(2 * SHAFT.half, 2 * SHAFT.half), new THREE.MeshBasicMaterial({ color: 0x030404 }));
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.set(SHAFT.x, LOW - depth + 0.01, SHAFT.z);
    kit.group.add(bottom);
    const ch = 0.9;
    for (const [px, pz, sx, sz] of [[SHAFT.x, SHAFT.z - SHAFT.half - T / 2, 2 * out, T], [SHAFT.x, SHAFT.z + SHAFT.half + T / 2, 2 * out, T], [SHAFT.x - SHAFT.half - T / 2, SHAFT.z, T, 2 * SHAFT.half], [SHAFT.x + SHAFT.half + T / 2, SHAFT.z, T, 2 * SHAFT.half]] as const) {
      B.stone(sx, ch - 0.1, sz, M.dressed, px, LOW + (ch - 0.1) / 2, pz);
      B.stone(sx + (sx > sz ? 0.1 : 0.14), 0.1, sz + (sz > sx ? 0.1 : 0.14), M.dressed, px, LOW + ch - 0.05, pz);
    }
    kit.contact(SHAFT.x, SHAFT.z, 2 * out + 0.8, 2 * out + 0.8, LOW);
    const o = out + 0.07;
    rects.push([SHAFT.x - o, SHAFT.z - o, SHAFT.x + o, SHAFT.z + o]);
    const hf = SHAFT.half;
    const hi = hf - 0.08; // (a capa do meio-fio avança uns dedos para dentro da boca)
    boxes.push(box(SHAFT.x - o, LOW, SHAFT.z - o, SHAFT.x + o, LOW + ch, SHAFT.z - hi), box(SHAFT.x - o, LOW, SHAFT.z + hi, SHAFT.x + o, LOW + ch, SHAFT.z + o), box(SHAFT.x - o, LOW, SHAFT.z - hi, SHAFT.x - hi, LOW + ch, SHAFT.z + hi), box(SHAFT.x + hi, LOW, SHAFT.z - hi, SHAFT.x + o, LOW + ch, SHAFT.z + hi));
    return { inside: (x: number, z: number) => Math.abs(x - SHAFT.x) < hf && Math.abs(z - SHAFT.z) < hf, floor: LOW - depth };
  }
  const bigWheel = pulley(kit, B, M, WHEEL.x, WHEEL.y, WHEEL.z, WHEEL.r, CEIL);
  boxes.push(box(WHEEL.x - WHEEL.r - 0.08, WHEEL.y - WHEEL.r - 0.08, WHEEL.z - 0.24, WHEEL.x + WHEEL.r + 0.08, CEIL, WHEEL.z + 0.24));
  const cwTop = WHEEL.y + WHEEL.r + 0.02;
  {
    // a corrente que vem da parede leste (a boca de ferro) e passa por cima da roda
    const arc: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI / 2 + (i / 8) * (Math.PI / 2);
      arc.push(V3(WHEEL.x + Math.cos(a) * (WHEEL.r + 0.02), WHEEL.y + Math.sin(a) * (WHEEL.r + 0.02), WHEEL.z));
    }
    for (const g of [chainGeometry([V3(X1, cwTop, WHEEL.z), V3(WHEEL.x + 0.06, cwTop, WHEEL.z)], 0.15, 0.03), chainGeometry(arc, 0.15, 0.03)]) {
      const m = new THREE.Mesh(g, M.iron);
      m.userData.merge = true;
      m.userData.noCollide = true; // (lá no alto, dentro da caixa da roda e acima de onde alguém alcança)
      kit.group.add(m);
    }
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ color: 0x020303 }));
    mouth.position.set(X1 - 0.012, cwTop, WHEEL.z);
    mouth.rotation.y = -Math.PI / 2;
    kit.group.add(mouth);
    for (const [dy, dz, h, d] of [[0.25, 0, 0.06, 0.56], [-0.25, 0, 0.06, 0.56], [0, 0.25, 0.56, 0.06], [0, -0.25, 0.56, 0.06]] as const) B.add(placed(new THREE.BoxGeometry(0.06, h, d), M.iron, X1 - 0.03, cwTop + dy, WHEEL.z + dz));
    seep(kit, X1, cwTop - 0.28, WHEEL.z + 0.1, -1, 0, 3.0, 0.5);
  }
  const CW = counterweight(M, 0.9, 1.25, 0.9);
  CW.position.set(CW_X, CW_Y, WHEEL.z);
  CW.rotation.y = Math.PI / 2;
  CW.traverse((o) => (o.userData.noCollide = true)); // (no ar, a 4,6 m do chão: a caixa dele está abaixo, parada; anda só dois dedos)
  kit.group.add(CW);
  boxes.push(box(CW_X - 0.55, CW_Y, WHEEL.z - 0.55, CW_X + 0.55, CW_Y + 1.45, WHEEL.z + 0.55));
  const hangLen0 = WHEEL.y - (CW_Y + 1.25 + 0.2);
  const hang = new THREE.Mesh(chainGeometry([V3(0, 0, 0), V3(0, -hangLen0, 0)], 0.15, 0.03), M.iron);
  hang.position.set(CW_X, WHEEL.y, WHEEL.z);
  hang.userData.noCollide = true; // (a corrente reta até a orelha: no ar, dentro da caixa da roda e do contrapeso)
  kit.group.add(hang);
  boxes.push(box(CW_X - 0.05, CW_Y + 1.25, WHEEL.z - 0.05, CW_X + 0.05, WHEEL.y, WHEEL.z + 0.05));
  upd.push((_dt, t) => {
    // (respira: alguém, longe, mexe na máquina do outro lado; sobe e desce dois dedos num ciclo de 13 s, e a roda gira junto)
    const dy = 0.035 * Math.sin((t / 13) * Math.PI * 2);
    CW.position.y = CW_Y + dy;
    CW.rotation.y = Math.PI / 2 + 0.01 * Math.sin(t * 0.6);
    hang.scale.y = (hangLen0 - dy) / hangLen0;
    bigWheel.rotation.z = -dy / WHEEL.r;
  });
  {
    const d = drip(kit.group, CW_X + 0.3, CW_Y - 0.02, WHEEL.z - 0.2, 3.7, shaft.floor);
    upd.push((_dt, t) => d(t));
  }

  // ══ A CONSTELAÇÃO C7: o DESENHO (os postes com as tochas, as vigas com a canaleta, as rodas, as correntes, os cestos, os poços) e o GANCHO ══
  // (a regra é do `makeC7`, src/scene/c7.ts: as correntes na roda, quais tochas contam, o fogo das vigas, a leitura, o braseiro e o nicho)
  const F = LOW;
  const pale = lambert(null, 0xaab4ac); // (a PEDRA AFERIDA dos pesos: lisa e clara, §127.1; o resto é estrutura, escura)
  const PEQ: [number, number] = [0.26, 0.22]; // (a largura e a altura do PEQUENO; o GRANDE tem o dobro da altura)
  const GRA: [number, number] = [0.34, 0.44];
  const sizeOf = (m: number) => (m === 2 ? GRA : PEQ);
  const Bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  // um peso aferido na sapata de ferro (o pé em y)
  const weight = (P: { add(m: THREE.Mesh): unknown }, [w, h]: [number, number], x: number, y: number, z: number) => {
    P.add(placed(Bx(w, h, w), pale, x, y + 0.04 + h / 2, z));
    P.add(placed(Bx(w + 0.06, 0.04, w + 0.06), M.ironDark, x, y + 0.02, z));
  };
  const torches: Torch[] = new Array(9);
  // OS SETE POSTES FIXOS (o plinto, o fuste, o capitel e o copo de ferro), com a tocha de pé: a do jogo (`makeTorch`), apagada
  for (const i of [1, 2, 3, 4, 5, 6, 7]) {
    const [x, z] = cellXZ(i);
    B.stone(0.72, 0.28, 0.72, M.dressed, x, F + 0.14, z);
    B.stone(2 * C7.POST_H, C7.POST_TOP - 0.4, 2 * C7.POST_H, M.drum, x, F + 0.28 + (C7.POST_TOP - 0.4) / 2, z);
    B.stone(0.62, 0.12, 0.62, M.dressed, x, F + C7.POST_TOP - 0.06, z);
    B.add(placed(Bx(0.17, 0.06, 0.17), M.ironDark, x, F + C7.POST_TOP + 0.03, z + C7.TORCH_DZ));
    kit.contact(x, z, 1.4, 1.4, F);
    boxes.push(box(x - 0.36, F, z - 0.36, x + 0.36, F + 0.28, z + 0.36), box(x - 0.31, F, z - 0.31, x + 0.31, F + C7.POST_TOP + 0.06, z + 0.31));
    rects.push([x - 0.36, z - 0.36, x + 0.36, z + 0.36]);
    torches[i] = makeTorch(kit, ctx, x, F + C7.TORCH_Y, z, 0, 1, 40, true);
  }
  // AS DUAS VIGAS (logo atrás da fileira 0-1-2 e da 6-7-8): pedra lavrada, do contraforte no arrimo da rampa 1 até a mísula do pilar grande,
  // rachadas onde o vão pesa (com o estribo). A CANALETA de ferro na face sul, bem em cima das chamas, com o óleo escuro no fundo e um BICO sobre
  // cada poste da ponta; o FOGO dela é uma faixa escondida (o gancho `setBeamFire`)
  const beamFire = ([0, 2] as const).map((row) => {
    const bz = beamZ(row);
    const by = F + C7.BEAM_Y;
    boxes.push(stoneBeam(kit, B, M, [RW, bz], [PILLAR_X - 0.6, bz], by, { h: C7.BEAM_H, w: C7.BEAM_W, cracks: row === 0 ? [0.3, 0.74] : [0.56] }));
    corbel(B, M, PILLAR_X - 0.6, by, bz, -1, 0, 0.7);
    boxes.push(corbelBox(PILLAR_X - 0.6, by, bz, -1, 0, 0.7));
    B.stone(0.46, C7.BEAM_Y, 0.9, M.dressed, RW + 0.23, F + C7.BEAM_Y / 2, bz); // (o contraforte, onde a ponta oeste assenta)
    B.stone(0.56, 0.12, 1.0, M.dressed, RW + 0.28, by - 0.06, bz);
    boxes.push(box(RW, F, bz - 0.5, RW + 0.56, by, bz + 0.5));
    rects.push([RW, bz - 0.5, RW + 0.56, bz + 0.5]);
    const fz = bz + C7.BEAM_W / 2; // (a face sul)
    const gx0 = C7.CX[0] - 0.55;
    const gx1 = C7.CX[2] + 0.55;
    const L = gx1 - gx0;
    const cx = (gx0 + gx1) / 2;
    B.add(placed(Bx(L, 0.025, 0.17), M.iron, cx, by + 0.0125, fz + 0.085)); // o fundo
    B.add(placed(Bx(L, 0.13, 0.025), M.iron, cx, by + 0.065, fz + 0.16)); // o lábio
    for (const ex of [gx0, gx1]) B.add(placed(Bx(0.025, 0.13, 0.17), M.iron, ex, by + 0.065, fz + 0.085)); // as cabeceiras
    for (let x = gx0 + 0.5; x < gx1; x += 1.0) B.add(placed(Bx(0.05, 0.17, 0.2), M.ironDark, x, by + 0.06, fz + 0.09)); // os suportes
    for (const ex of [C7.CX[0], C7.CX[2]]) B.add(placed(Bx(0.12, 0.08, 0.12), M.ironDark, ex, by - 0.04, fz + 0.085)); // os bicos, sobre as pontas
    const oil = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.06, 0.13).rotateX(-Math.PI / 2), lambert(null, 0x16120e));
    oil.position.set(cx, by + 0.027, fz + 0.085);
    oil.userData.noCollide = true; // (o óleo no fundo da canaleta: dentro da caixa dela)
    kit.group.add(oil);
    boxes.push(box(gx0, by - 0.08, fz, gx1, by + 0.13, fz + 0.18));
    // o fogo da canaleta: corre da coluna oeste até a leste (`scale.x` de 0 a 1)
    const len = C7.CX[2] - C7.CX[0];
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.12).rotateX(-Math.PI / 2).translate(len / 2, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffa040, fog: false }));
    fire.position.set(C7.CX[0], by + 0.035, fz + 0.085);
    fire.scale.x = 0.0001;
    fire.visible = false;
    fire.userData.noCollide = true; // (o fogo dentro da canaleta, que tem caixa)
    fire.userData.noShadow = true;
    kit.group.add(fire);
    return fire;
  });
  // a BOCA de um poço no chão (o fundo escuro, a cantaria por dentro): `curb` = o meio-fio baixo de pedra lavrada; sem ele, o caixilho de ferro
  // rente ao chão (o do poste, onde o GRANDE preso a ele desce até quase o chão); `rect` = o que barra o jogador
  const pit = (px: number, pz: number, h: number, depth: number, curb: boolean, rect: Rect) => {
    pitHoles.push([px, pz, h]);
    for (const [ox, oz, sx, sz] of [[0, -h - 0.06, 2 * h + 0.24, 0.12], [0, h + 0.06, 2 * h + 0.24, 0.12], [-h - 0.06, 0, 0.12, 2 * h], [h + 0.06, 0, 0.12, 2 * h]] as const) {
      B.stone(sx, depth, sz, M.wall, px + ox, F - depth / 2, pz + oz);
      if (curb) B.stone(sx, 0.12, sz, M.dressed, px + ox, F + 0.06, pz + oz);
    }
    const fy = curb ? F + 0.13 : F + 0.01;
    for (const [ox, oz, sx, sz] of [[0, -h, 2 * h + 0.03, 0.03], [0, h, 2 * h + 0.03, 0.03], [-h, 0, 0.03, 2 * h], [h, 0, 0.03, 2 * h]] as const) B.add(placed(Bx(sx, 0.02, sz), M.iron, px + ox, fy, pz + oz));
    const bottom = new THREE.Mesh(new THREE.PlaneGeometry(2 * h, 2 * h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x030404 }));
    bottom.position.set(px, F - depth + 0.01, pz);
    kit.group.add(bottom);
    rects.push(rect);
    if (curb) {
      const o = h + 0.12;
      boxes.push(box(px - o, F, pz - o, px + o, F + 0.14, pz - h), box(px - o, F, pz + h, px + o, F + 0.14, pz + o), box(px - o, F, pz - h, px - h, F + 0.14, pz + h), box(px + h, F, pz - h, px + o, F + 0.14, pz + h));
    }
    kit.contact(px, pz, 2 * h + 0.9, 2 * h + 0.9, F);
  };
  // OS DOIS POSTES AFUNDADOS (0 e 8), os CESTOS e as RODAS. O poste é desenhado AFUNDADO e o cesto EM CIMA (o começo); `set(up)` os leva
  const BAIL = 0.78; // (a argola da alça do cesto, acima do fundo)
  const sunk = ([0, 8] as const).map((i) => {
    const [x, z] = cellXZ(i);
    const s = i === 0 ? -1 : 1; // (para onde fica o cesto: para fora da grade)
    const bx = x + s * C7.BASKET_DX;
    const top0 = F + C7.POST_TOP - C7.SINK; // (o alto do capitel, afundado)
    const gx = x - s * (C7.POST_H + 0.04 + GRA[0] / 2); // (o peso preso ao lado de dentro)
    const earX = x + s * (C7.POST_H + 0.03);
    pit(x, z, C7.POST_H + 0.06, 1.75, false, [Math.min(x, gx) - (i === 0 ? 0.43 : 0.22), z - 0.4, Math.max(x, gx) + (i === 0 ? 0.22 : 0.43), z + 0.4]);
    pit(bx, z, C7.BASKET_W / 2 + 0.06, 1.45, true, [bx - 0.68, z - 0.68, bx + 0.68, z + 0.68]);
    // o POSTE (o fuste desce para dentro do poço: em cima, o pé continua escondido lá dentro), o capitel, o copo, o peso na cinta, a orelha
    const post = new THREE.Group();
    kit.group.add(post);
    const pp = new Parts();
    pp.stone(2 * C7.POST_H, 2.1 - 0.12, 2 * C7.POST_H, M.drum, x, top0 - 0.12 - (2.1 - 0.12) / 2, z);
    pp.stone(0.62, 0.12, 0.62, M.dressed, x, top0 - 0.06, z);
    pp.add(placed(Bx(0.17, 0.06, 0.17), M.ironDark, x, top0 + 0.03, z + C7.TORCH_DZ));
    const pw = sizeOf(C7_MASS.post);
    weight(pp, pw, gx, top0 - 0.5, z);
    const ba = x + s * C7.POST_H; // (a cinta abraça o fuste e o peso: da face do fuste do lado do cesto à face de fora do peso)
    const bb = gx - s * (pw[0] / 2);
    for (const dz of [-0.19, 0.19]) pp.add(placed(Bx(Math.abs(bb - ba), 0.06, 0.03), M.iron, (ba + bb) / 2, top0 - 0.24, z + dz)); // (a cinta)
    pp.add(placed(Bx(0.06, 0.16, 0.12), M.iron, earX, top0 - 0.15, z));
    pp.bake(post, kit.surfaces);
    // a tocha, de pé no copo: a MESMA do jogo (makeTorch), passada para dentro do grupo do poste para subir com ele
    const n0 = kit.group.children.length;
    const e0 = kit.emitters.length;
    const tc = makeTorch(kit, ctx, x, top0 + (C7.TORCH_Y - C7.POST_TOP), z, 0, 1, 40, true);
    for (const o of kit.group.children.slice(n0)) post.add(o); // (o grupo do poste nasce sem deslocamento: as posições continuam as mesmas)
    const ems = kit.emitters.slice(e0);
    const emY = ems.map((e) => e.pos.y);
    const tcY = tc.pos.y;
    torches[i] = tc;
    // o CESTO de ferro (o fundo, os cantos, as cintas, as grades, a alça até a argola), com a pedra dele na faixa de trás (o norte)
    const basket = new THREE.Group();
    kit.group.add(basket);
    const bp = new Parts();
    const W = C7.BASKET_W;
    const y0 = F + C7.BASKET_UP;
    bp.add(placed(Bx(W, 0.04, W), M.ironDark, bx, y0 - 0.02, z));
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bp.add(placed(Bx(0.05, C7.BASKET_RIM, 0.05), M.iron, bx + (cx * (W - 0.05)) / 2, y0 + C7.BASKET_RIM / 2, z + (cz * (W - 0.05)) / 2));
    for (const yy of [0.22, C7.BASKET_RIM - 0.02]) {
      bp.add(placed(Bx(W, 0.04, 0.03), M.iron, bx, y0 + yy, z - W / 2 + 0.015));
      bp.add(placed(Bx(W, 0.04, 0.03), M.iron, bx, y0 + yy, z + W / 2 - 0.015));
      bp.add(placed(Bx(0.03, 0.04, W), M.iron, bx - W / 2 + 0.015, y0 + yy, z));
      bp.add(placed(Bx(0.03, 0.04, W), M.iron, bx + W / 2 - 0.015, y0 + yy, z));
    }
    for (const t of [-0.25, 0, 0.25]) {
      bp.add(placed(Bx(0.025, C7.BASKET_RIM, 0.025), M.ironDark, bx + t * W, y0 + C7.BASKET_RIM / 2, z - W / 2 + 0.015));
      bp.add(placed(Bx(0.025, C7.BASKET_RIM, 0.025), M.ironDark, bx + t * W, y0 + C7.BASKET_RIM / 2, z + W / 2 - 0.015));
      bp.add(placed(Bx(0.025, C7.BASKET_RIM, 0.025), M.ironDark, bx - W / 2 + 0.015, y0 + C7.BASKET_RIM / 2, z + t * W));
      bp.add(placed(Bx(0.025, C7.BASKET_RIM, 0.025), M.ironDark, bx + W / 2 - 0.015, y0 + C7.BASKET_RIM / 2, z + t * W));
    }
    for (const ox of [-1, 1]) {
      const a = V3(bx + (ox * (W - 0.05)) / 2, y0 + C7.BASKET_RIM, z);
      const b = V3(bx + ox * 0.04, y0 + BAIL - 0.04, z);
      const m = placed(Bx(0.04, a.distanceTo(b), 0.05), M.iron, (a.x + b.x) / 2, (a.y + b.y) / 2, z);
      m.rotation.z = -Math.atan2(b.x - a.x, b.y - a.y);
      bp.add(m);
    }
    bp.add(placed(new THREE.TorusGeometry(0.06, 0.018, 4, 8), M.iron, bx, y0 + BAIL, z));
    // a pedra (o peso do cesto: `C7_MASS` do módulo), na faixa de trás; a barra baixa que separa a faixa: o dado pousa na metade da frente
    const [sw, sh] = sizeOf(i === 0 ? C7_MASS.basket0 : C7_MASS.basket8);
    const sz = z - W / 2 + 0.04 + (sw + 0.06) / 2;
    weight(bp, [sw, sh], bx, y0, sz);
    const STR = 0.04 + sw + 0.06 + 0.02; // (a fundura da faixa das pedras)
    bp.add(placed(Bx(W - 0.1, 0.12, 0.03), M.ironDark, bx, y0 + 0.06, z - W / 2 + STR));
    bp.bake(basket, kit.surfaces);
    // (a metade da frente, onde o dado pousa: a mira do posicionar é a caixa que o `makeC7` põe em volta do cesto, com o soquete no meio dela)
    const front = { x0: bx - W / 2 + 0.04, x1: bx + W / 2 - 0.04, z0: z - W / 2 + STR + 0.02, z1: z + W / 2 - 0.04 };
    // a RODA, pendurada no garfo debaixo da viga, com a catraca atrás e a CARTELA DO IGUAL na frente (o módulo a acende quando a catraca segura)
    const wx = (earX + bx) / 2;
    const wr = Math.abs(bx - earX) / 2;
    const wc = V3(wx, F + C7.WHEEL_Y, z);
    const wheel = rodaWheel(kit, M, { c: wc, r: wr, axis: 'z', aSide: V3(earX, 0, z), ratchet: -0.14 });
    const by = F + C7.BEAM_Y;
    for (const dz of [-0.1, 0.1]) B.add(placed(Bx(0.2, by - wc.y + 0.1, 0.04), M.ironDark, wx, (by + wc.y - 0.1) / 2, z + dz)); // o garfo
    B.add(placed(Bx(0.36, 0.04, 0.3), M.iron, wx, by - 0.02, z)); // (a chapa aparafusada no fundo da viga)
    B.add(placed(new THREE.CylinderGeometry(0.04, 0.04, 0.26, 6).rotateX(Math.PI / 2), M.iron, wx, wc.y, z + 0.02));
    B.stone(0.46, 0.4, 0.05, M.dressed, wx, wc.y, z + 0.16); // a cartela
    B.stone(0.52, 0.05, 0.09, M.dressed, wx, wc.y + 0.225, z + 0.16);
    const igual = kit.inscribe({ words: ['igual'], x: wx, y: wc.y, z: z + 0.187, nx: 0, nz: 1, size: 0.24, age: 0.2, seed: 140 + i, frame: true });
    boxes.push(box(wx - wr - 0.07, wc.y - wr - 0.07, z - 0.2, wx + wr + 0.07, by, z + 0.2));
    // A CORRENTE: da orelha do poste, por cima da roda, à argola do cesto
    let up = 0;
    const postTop = () => top0 + up * C7.SINK;
    const basketY = () => y0 - up * C7.SINK;
    const chain = rodaChain(kit, M, () => [V3(earX, postTop() - 0.15, z), ...arcOver(wc, wr, V3(-s, 0, 0), 14), V3(bx, basketY() + BAIL, z)], { link: 0.13 });
    // as caixas que andam: o fuste e o peso do poste; o fundo, as grades, a barra e a pedra do cesto; as duas pernas da corrente
    const postBox = box(x - C7.POST_H, 0, z - C7.POST_H, x + C7.POST_H, 0, z + C7.POST_H);
    const capBox = box(x - 0.31, 0, z - 0.31, x + 0.31, 0, z + 0.31);
    const gBox = box(Math.min(gx - pw[0] / 2, x) - 0.03, 0, z - pw[0] / 2 - 0.03, Math.max(gx + pw[0] / 2, x) + 0.03, 0, z + pw[0] / 2 + 0.03);
    const bk = [
      { b: box(bx - W / 2, 0, z - W / 2, bx + W / 2, 0, z + W / 2), y0: -0.04, y1: 0 },
      { b: box(bx - W / 2, 0, z - W / 2, bx + W / 2, 0, z - W / 2 + 0.04), y0: 0, y1: C7.BASKET_RIM },
      { b: box(bx - W / 2, 0, z + W / 2 - 0.04, bx + W / 2, 0, z + W / 2), y0: 0, y1: C7.BASKET_RIM },
      { b: box(bx - W / 2, 0, z - W / 2, bx - W / 2 + 0.04, 0, z + W / 2), y0: 0, y1: C7.BASKET_RIM },
      { b: box(bx + W / 2 - 0.04, 0, z - W / 2, bx + W / 2, 0, z + W / 2), y0: 0, y1: C7.BASKET_RIM },
      { b: box(bx - W / 2, 0, z - W / 2, bx + W / 2, 0, z - W / 2 + STR), y0: 0, y1: 0.04 + sh },
      { b: box(bx - W / 2, 0, z - 0.05, bx + W / 2, 0, z + 0.05), y0: C7.BASKET_RIM, y1: BAIL + 0.08 }, // (a alça, por cima da borda)
    ];
    const legP = box(earX - 0.05, 0, z - 0.05, earX + 0.05, wc.y, z + 0.05);
    const legB = box(bx - 0.05, 0, z - 0.05, bx + 0.05, wc.y, z + 0.05);
    const set = (k: number) => {
      up = Math.min(1, Math.max(0, k));
      const dy = up * C7.SINK;
      post.position.y = dy;
      basket.position.y = -dy;
      tc.pos.y = tcY + dy;
      ems.forEach((e, n) => (e.pos.y = emY[n] + dy));
      postBox.min.y = top0 - 2.1 + dy;
      postBox.max.y = top0 - 0.12 + dy;
      capBox.min.y = top0 - 0.12 + dy;
      capBox.max.y = top0 + 0.06 + dy;
      gBox.min.y = top0 - 0.5 + dy;
      gBox.max.y = top0 - 0.02 + dy;
      for (const c of bk) {
        c.b.min.y = basketY() + c.y0;
        c.b.max.y = basketY() + c.y1;
      }
      legP.min.y = postTop() - 0.2;
      legB.min.y = basketY() + BAIL;
      chain.update();
      wheel.spin((1 - up) * C7.SINK); // (a roda gira o que a corrente correu: o lado A, o poste, desce quando `turn` cresce)
    };
    set(0);
    return { i, x, z, bx, igual, set, up: () => up, postTop, basketY, front, stones: { x0: bx - W / 2, x1: bx + W / 2, z0: z - W / 2, z1: z - W / 2 + STR, h: 0.04 + sh }, pitH: C7.BASKET_W / 2 + 0.06, boxes: [postBox, capBox, gBox, ...bk.map((c) => c.b), legP, legB] };
  });
  const sunkOf = (i: 0 | 8) => sunk[i === 0 ? 0 : 1];
  // o dado parado no fundo de um cesto (qualquer face: é o `on()` da corrente do módulo)
  const inBasket = (s: (typeof sunk)[number]) => {
    const st = ctx.die.state;
    if (st !== 'rest' && st !== 'placing') return false;
    const p = ctx.die.pos;
    const r = s.front;
    return p.x > r.x0 - 0.05 && p.x < r.x1 + 0.05 && p.z > r.z0 - 0.05 && p.z < r.z1 + 0.05 && Math.abs(p.y - R - s.basketY()) < 0.14;
  };
  // AS ISCAS (três tochas de parede apagadas, fora da grade e fora das linhas dela: a regra das constelações; acesa, a Casa não lê): na face do
  // arrimo da rampa 1, entre o contraforte e o nicho; na do arrimo da rampa 2, entre as colunas 0 e 1; na face do patamar, entre as colunas 1 e 2
  const decoys: [number, number, number, number, number][] = [
    [RW, F + 2.0, -9.5, 1, 0],
    [2.9, F + 1.55, LZ, 0, 1],
    [5.9, F + 2.0, PZ0, 0, -1],
  ];
  // O GANCHO DA C7 (os nomes que o `makeC7` usa: src/scene/c7.ts, `C7Hook`)
  //   cell(i)          → [x, z] da célula i (0 a 8; 0-2 a fileira do fundo/norte, 6-8 a da frente/sul; 0, 3, 6 a coluna oeste)
  //   torches[i]       → a tocha de cada poste (makeTorch; as do 0 e do 8 sobem com o poste: `pos` acompanha)
  //   setPost(i, up)   → o poste 0 ou 8: up = 0 afundado (o começo), 1 em cima; o cesto vai ao contrário, a corrente corre, a roda gira, as
  //                      caixas do dado andam (o DADO no cesto não: quem o leva é a `makeRoda`)
  //   inBasket(i)      → o dado parado no fundo do cesto do 0 ou do 8 (qualquer face)
  //   postTop(i)       → a altura do alto do capitel do poste agora (o dado parado nele assenta 6 cm acima: o copo)
  //   setBeamFire(r, k)→ o fogo da canaleta da viga r (0 = a do fundo, 0-2; 1 = a da frente, 6-8), de 0 a 1, da coluna oeste para a leste
  //   igual[i]         → a inscrição IGUAL na cartela da roda (`panels[0].fire`)
  //   basket(i)        → o retângulo do cesto, a borda, o fundo agora e o ponto onde o dado pousa (o meio da metade da frente)
  //   riserAt, nicheAt → as rachaduras frias (na frente da grade, no eixo dela) e o nicho da gema (na face do arrimo da rampa 1, na fileira do meio)
  const hook: C7Hook = {
    cell: cellXZ,
    torches,
    setPost: (i, k) => sunkOf(i).set(k),
    inBasket: (i) => inBasket(sunkOf(i)),
    postTop: (i) => sunkOf(i).postTop(),
    setBeamFire(r, k) {
      const f = beamFire[r];
      f.visible = k > 0.001;
      f.scale.x = Math.max(0.0001, Math.min(1, k));
    },
    igual: { 0: sunk[0].igual, 8: sunk[1].igual },
    // o cesto inteiro (a mira do posicionar o envolve e o soquete leva o dado ao meio da metade da frente, fora da faixa das pedras)
    basket: (i) => {
      const s = sunkOf(i);
      const W = C7.BASKET_W;
      return { x0: s.bx - W / 2, x1: s.bx + W / 2, z0: s.z - W / 2, z1: s.z + W / 2, rim: C7.BASKET_RIM, floor: s.basketY, drop: [(s.front.x0 + s.front.x1) / 2, (s.front.z0 + s.front.z1) / 2] };
    },
    riserAt: C7.RISER,
    nicheAt: [RW, F + 1.25, C7.NICHE_Z, 1, 0],
  };
  const c7 = makeC7(kit, ctx, hook, { floorY: F, sink: C7.SINK, decoys, postHalf: 0.31, postPad: 0.06, gem: 'c7' });

  // ══ O RELEVO DO E (o achado de E, puzzles.md §s4): na parede oeste do patamar, de frente para quem vai à cabeça da rampa ══
  {
    const r = achadoRelief(kit, B, M, 'e', { x: X0, y: RELIEF.y, z: RELIEF.z, nx: 1, nz: 0, w: RELIEF.w, tone: 0.55 });
    boxes.push(r.box);
    rects.push(r.rect);
    const h = (RELIEF.w * 100) / 160;
    // o glifo E, entre os dois braseiros acesos de cima (talhado como escrita da Casa: vai para o caderno quando o jogador olha)
    kit.inscribe({ words: ['e'], x: X0 + 0.125, y: RELIEF.y + h / 2 - (26 / 100) * h, z: RELIEF.z, nx: 1, nz: 0, size: 0.27, age: 0.3, seed: 229 });
  }

  // ══ O DESCANSO (o meio da descida, no canto noroeste): o NICHO da folha p20, a coberta enrolada de quem dormiu ali, a vela ══
  // (a folha dela: «Carrego o dado no bolso do peito. Pesa mais quando eu durmo.», a p20 de HER_PAGES (story/herpages.ts, só com ?cap2=1). Sem
  // corpo, o nicho fica vazio. Ao pegar, o pensamento é o de toda folha achada (App.tsx, §78): aqui não vai pensamento próprio)
  const P20 = HER_PAGES.find((p) => p.id === 'p20');
  const hasP20 = !!P20 && P20.body.length > 0;
  const interactables: Interactable[] = [];
  {
    const { x, y, w, h, d } = NICHE;
    // o nicho é uma moldura de pedra lavrada que sai da parede norte (peitoril, verga, ombreiras), com o fundo escuro
    B.stone(w + 0.36, y - YL, d, M.dressed, x, (YL + y) / 2, Z0 + d / 2);
    B.stone(w + 0.36, 0.2, d + 0.04, M.dressed, x, y + h + 0.1, Z0 + (d + 0.04) / 2);
    for (const s of [-1, 1]) B.stone(0.18, h, d, M.dressed, x + s * (w / 2 + 0.09), y + h / 2, Z0 + d / 2);
    B.stone(w + 0.5, 0.07, d + 0.1, M.dressed, x, y + h + 0.235, Z0 + (d + 0.1) / 2); // (a capa)
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lambert(null, 0x1a1c1c));
    back.position.set(x, y + h / 2, Z0 + 0.01);
    kit.group.add(back);
    boxes.push(box(x - w / 2 - 0.25, YL, Z0, x + w / 2 + 0.25, y + h + 0.27, Z0 + d + 0.05));
    rects.push([x - w / 2 - 0.25, Z0, x + w / 2 + 0.25, Z0 + d + 0.05]);
    // a vela no peitoril, gasta até o toco (rastro de quem passou)
    const wax = lambert(null, 0x6e665a); // (a cera velha, encardida: clara, ela pegava o laranja da tocha e parecia acesa)
    const c = kit.box(0.06, 0.09, 0.06, wax, x + w / 2 - 0.08, y + 0.045, Z0 + d - 0.07, false);
    c.userData.noCollide = true; // (dentro da caixa do nicho)
    c.userData.noShadow = true;
    const c2 = kit.box(0.14, 0.012, 0.12, wax, x + w / 2 - 0.08, y + 0.006, Z0 + d - 0.07, false);
    c2.userData.noCollide = true;
    // a FOLHA, encostada no fundo do vão (pálida: o amarelado, na luz quente da tocha, vira um ponto laranja que lê como brasa; §128.1)
    if (hasP20) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.006), lambert(null, 0xc9c2ae));
      leaf.position.set(x - 0.05, y + 0.135, Z0 + 0.07);
      leaf.rotation.set(-0.28, 0.08, 0.04);
      leaf.userData.noCollide = true; // (uma folha de papel encostada dentro do vão do nicho)
      kit.group.add(leaf);
      let taken = (diaryStore.get().pages ?? []).includes('p20');
      leaf.visible = !taken;
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && Math.abs(ctx.feetY() - YL) < 0.4,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage('p20');
          ctx.sfx('gem');
        },
      });
    }
    // a coberta enrolada, no canto do descanso, encostada na parede oeste (dormiu aqui, no meio da descida); e o pano estendido embaixo dela
    const wool = lambert(null, 0x3e3a36);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.85, 8).rotateX(Math.PI / 2), wool);
    roll.position.set(X0 + 0.32, YL + 0.15, -18.75);
    roll.rotation.y = 0.06;
    kit.add(roll, false);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.025, 1.5), lambert(null, 0x3a332c));
    mat.position.set(X0 + 0.62, YL + 0.0125, -18.5);
    mat.rotation.y = 0.04;
    mat.userData.walkOver = true; // (um pano no chão: pisa-se por cima)
    kit.add(mat, false);
    boxes.push(box(X0, YL, -19.2, X0 + 0.48, YL + 0.3, -18.3));
    rects.push([X0, -19.2, X0 + 0.48, -18.3, YL + 0.65]);
    kit.contact(X0 + 0.45, -18.6, 1.2, 1.7, YL);
  }

  // ══ OS OBJETOS DO PATAMAR (poucos: quem cuidava dos pesos guardava os de reserva aqui, longe da borda) ══
  {
    for (const [x, ry] of [[3.0, 0.05], [3.85, -0.1]] as const) {
      const c = counterweight(M, 0.7, 0.63, 0.7);
      c.position.set(x, 0, Z1 - 0.48);
      c.rotation.y = ry;
      B.addGroup(c);
      kit.contact(x, Z1 - 0.48, 1.2, 1.2, 0);
    }
    boxes.push(box(2.55, 0, Z1 - 0.9, 4.3, 0.85, Z1), box(2.45, 0.85, Z1 - 0.2, 4.4, 1.75, Z1)); // (e as argolas com a corrente frouxa, rente à parede)
    rects.push([2.55, Z1 - 0.9, 4.3, Z1, 0.85]);
    ringBolt(B, M, 2.6, 1.55, Z1, 0, -1);
    ringBolt(B, M, 4.25, 1.55, Z1, 0, -1);
    const loose = new THREE.Mesh(chainGeometry(catenary(V3(2.6, 1.48, Z1 - 0.07), V3(4.25, 1.48, Z1 - 0.07), 0.45), 0.09, 0.017), M.iron);
    loose.userData.merge = true;
    loose.userData.noCollide = true; // (rente à parede, por cima dos contrapesos: dentro da caixa deles)
    kit.group.add(loose);
    traces(kit, 1, 7.2, 1.45, { x: 6.9, z: Z1, nx: 0, nz: -1 }, 9);
    // o chão gasto: da entrada até a cabeça da rampa (o caminho de quem descia com o fardo)
    kit.wear([[0, 1.7], [-1.6, -0.6], [-4.2, -2.6]], 1.2, 0);
  }

  // ══ A LUZ ══
  // Tochas nas paredes, a 1,6 m ou mais das escritas e a 2,2 m ou mais das tochas da C7 (nenhuma num poste: os postes são da constelação). No
  // patamar, duas na parede da entrada e uma por cima da cabeça da rampa; uma no meio da rampa 1, uma no descanso, duas na parede norte por cima
  // da rampa 2; no salão, duas na FACE DO ARRIMO, embaixo do patamar (de cima não se veem: a luz delas cai no chão do salão, e os postes fazem
  // sombra comprida para o norte, que é como a grade se lê de cima), duas na porta, uma no pé da rampa 2 e duas no canto sudeste (o poço do
  // contrapeso e o facho)
  for (const [x, y, z, nx, nz] of [
    [-1.9, 2.3, Z1 - 0.06, 0, -1],
    [5.6, 2.3, Z1 - 0.06, 0, -1],
    [X0 + 0.06, r1Y(-5.2) + 2.1, -5.2, 1, 0],
    [X0 + 0.06, r1Y(-11.2) + 2.1, -11.2, 1, 0],
    [X0 + 0.06, YL + 2.1, -18.2, 1, 0],
    [2.6, r2Y(2.6) + 2.15, Z0 + 0.06, 0, 1],
    [9.4, r2Y(9.4) + 2.15, Z0 + 0.06, 0, 1],
    [-1.5, LOW + 2.4, PZ0 - 0.06, 0, -1],
    [2.6, LOW + 2.4, PZ0 - 0.06, 0, -1],
    [X1 - 0.06, LOW + 2.3, EXIT_Z - 2.2, -1, 0],
    [X1 - 0.06, LOW + 2.3, EXIT_Z + 2.2, -1, 0],
    [16.0, LOW + 2.3, Z1 - 0.06, 0, -1],
    [X1 - 0.06, LOW + 2.3, -4.6, -1, 0],
    [15.6, LOW + 2.3, Z0 + 0.06, 0, 1],
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.0);
  }

  // ══ A ÁGUA (sempre com causa) E O DESGASTE ══
  // as juntas do teto escorrem pelas paredes (a do norte, por cima da rampa 2; a do oeste, no descanso); a linha da umidade no pé das paredes do
  // salão (menos perto das tochas da porta: o fogo seca a pedra)
  seep(kit, 6.4, CEIL - 0.05, Z0, 0, 1, 3.6, 0.6);
  seep(kit, X0, CEIL - 0.05, -19.2, 1, 0, 4.8, 0.5);
  seep(kit, X1, CEIL - 0.05, -6.6, -1, 0, 4.2, 0.6);
  tideLine(kit, X1, Z0, X1, EXIT_Z - 3.0, LOW, -1, 0, 0.7);
  tideLine(kit, X1, EXIT_Z + 3.0, X1, Z1, LOW, -1, 0, 0.9);
  tideLine(kit, RE, Z0, X1, Z0, LOW, 0, 1, 0.8);
  tideLine(kit, RW, LZ, RW, PZ0, LOW, 1, 0, 0.75);
  tideLine(kit, RW, PZ0, PX1, PZ0, LOW, 0, -1, 0.95);
  tideLine(kit, PX1, PZ0, PX1, Z1, LOW, 1, 0, 0.8);
  tideLine(kit, RW, LZ, 8.6, LZ, LOW, 0, 1, 0.6);
  // a goteira da viga da frente cai no salão entre o contraforte e o poste 6, longe da linha dos postes
  {
    const d = drip(kit.group, DRIP_X, LOW + C7.BEAM_Y - 0.02, beamZ(2), 3.1, LOW);
    upd.push((_dt, t) => d(t));
    shallowPool(kit, DRIP_X + 0.05, LOW, beamZ(2) - 0.05, 0.38, 0.28, 15, 0.6);
  }
  // o pé da rampa 2: a pedra gasta onde todo mundo pisa ao descer
  kit.wear([[RE - 1.2, -18.7], [RE + 0.8, -18.4], [15.6, -14.5], [X1 - 1.0, EXIT_Z]], 1.1, LOW);
  // as argolas e a corrente frouxa na parede leste, entre a porta e o canto (onde amarravam a carga que chegava pela porta)
  ringBolt(B, M, X1, LOW + 1.7, -6.0, -1, 0);
  ringBolt(B, M, X1, LOW + 1.7, -8.2, -1, 0);
  for (const rz of [-6.0, -8.2]) {
    boxes.push(box(X1 - 0.18, LOW + 1.55, rz - 0.15, X1, LOW + 1.85, rz + 0.15));
    rects.push([X1 - 0.18, rz - 0.15, X1, rz + 0.15]);
  }
  {
    const m = new THREE.Mesh(chainGeometry(catenary(V3(X1 - 0.07, LOW + 1.62, -6.0), V3(X1 - 0.07, LOW + 1.62, -8.2), 0.55), 0.09, 0.017), M.iron);
    m.userData.merge = true;
    m.userData.noCollide = true; // (rente à parede: o retângulo da parede leste segura quem chega)
    kit.group.add(m);
  }
  // o chão do salão (as bocas dos poços já estão na lista)
  kit.add(floorShape());
  propsMaquinas(kit, { X0, X1, Z0, Z1, YL, LOW, PX1, PZ0 }); // (22/12, docs/props_salas.md: quem dormia ao lado da máquina)

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O CHÃO DE CADA PONTO ══
  const groundY = (x: number, z: number) => {
    if (x < PX1 && z > PZ0) return 0;
    if (x < RW) return z > LZ ? r1Y(z) : YL;
    if (z < LZ && x < RE) return r2Y(x);
    return LOW;
  };
  // o piso do dado: as peças que andam são do módulo (o fundo dos cestos, o alto dos postes); a faixa das pedras de cada cesto, as bocas dos poços
  // e o poço do contrapeso, da sala
  const dieFloor = (x: number, z: number) => {
    const bottom = ctx.die.state === 'hand' ? 99 : ctx.die.pos.y - R;
    for (const m of sunk) {
      const st = m.stones;
      if (x >= st.x0 && x <= st.x1 && z >= st.z0 && z <= st.z1) return m.basketY() + st.h;
      if (Math.abs(x - m.bx) < C7.BASKET_W / 2 && Math.abs(z - m.z) < C7.BASKET_W / 2) return m.basketY();
      if (Math.abs(x - m.bx) < m.pitH && Math.abs(z - m.z) < m.pitH) return LOW - 1.45;
      if (Math.abs(x - m.x) < 0.31 && Math.abs(z - m.z) < 0.31 && bottom >= m.postTop() - 0.25) return m.postTop() + 0.06;
      if (Math.abs(x - m.x) < C7.POST_H + 0.06 && Math.abs(z - m.z) < C7.POST_H + 0.06) return LOW - 1.75;
    }
    if (shaft.inside(x, z)) return shaft.floor;
    return groundY(x, z);
  };

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__c2maquinas = () => ({
      // (o estado da C7 é o do módulo: `__c7()`; acender uma tocha nos testes: `__c7light(i)`)
      up: [+sunk[0].up().toFixed(2), +sunk[1].up().toFixed(2)],
      inBasket: [hook.inBasket(0), hook.inBasket(8)],
      held: c7.rodas.map((r) => r.held),
      // (para as capturas: x, z da sala, yaw (0 olha para -z), pitch)
      views: {
        entrada: [0, 1.4, 0, -0.32],
        parapeito: [1.0, -2.4, 0.05, -0.75],
        rampa: [-4.3, -6, 0, -0.3],
        descanso: [-4.3, -16.6, 0.05, -0.1],
        rampa2: [2, -18.6, -1.5708, -0.25],
        salao: [4.4, -4.0, 0, -0.05],
        grade: [10.2, -4.4, 0.6, 0.0],
        relevo: [-3.4, -0.5, 1.5708, 0.05],
        furo: [9.0, -5.5, -0.75, 0.25],
        porta: [12.5, -15.5, -2.3, 0],
      },
    });
  }

  return {
    chapter: 2,
    name: 'A Casa das Máquinas',
    // (a série das salas só de Peso: segura, decide, espera, desce. Aqui ela fecha virando para ele, que desce 7,6 m carregando o dado: o "Agora a
    // carga sou eu." do Poço de Carga, e o "Eu também." dela nos Banhos Secos, p11. Da s5 em diante, com o Fogo de volta, a fórmula «O peso…» não
    // se repete)
    subtitle: T('O peso desce. Eu também.', 'Weight goes down. So do I.', 'El peso baja. Yo también.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables: [...interactables, ...c7.interactables],
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    exitDy: LOW,
    skyHoles: [[HOLE.x, HOLE.z]],
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    calm: (x, z) => x < RW - 0.3 && z < LZ - 0.2, // (o descanso, no meio da descida: o dado pode fazer uma pergunta)
    // (a névoa começa longe: do patamar, o salão fica a 10 m ou mais e não pode sumir nela; o ambiente um pouco mais alto que o das salas 2 e 3,
    // porque as paredes daqui ficam longe das chamas)
    fog: { color: '#080b0b', near: 13, far: 44 },
    ambient: { color: 0x5c7c76, intensity: 1.2 },
    boxes: [...boxes, ...kit.boxes, ...c7.boxes, ...sunk.flatMap((m) => m.boxes)],
    ambience: {
      quiet: true, // (respiro: menos música, §79)
      size: 1.0,
      raros: RAROS_MAQUINAS,
      drips: [
        { x: HOLE.x, y: LOW, z: HOLE.z },
        { x: SHAFT.x, y: LOW, z: SHAFT.z },
        { x: DRIP_X, y: LOW, z: beamZ(2) },
      ],
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true), ...c7.rects()],
    clampDie(p, vel, e, r) {
      if (p.y > CEIL - r) {
        p.y = CEIL - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + r) {
        p.x = X0 + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - r) {
        p.x = X1 - r;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + r) {
        p.z = Z0 + r;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - r) {
        p.z = Z1 - r;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor,
    holdsDie: () => c7.holdsDie(),
    bonus: () => c7.bonus(),
    exitReached: () => ctx.player.pos.x > X1 + 1.2 && Math.abs(ctx.player.pos.z - EXIT_Z) < 1.5,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      // a C7 (o módulo do enigmista: as correntes na roda, as tochas, as vigas, a leitura, o braseiro, o nicho; ele chama o `setPost` do gancho)
      c7.update(dt, t);
    },
    skip() {},
    isSolved: () => true,
    reset() {
      c7.reset();
      for (const m of sunk) m.igual.panels[0].fire = 0;
    },
    dispose() {},
  };
}

function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
// as partes de uma peça que anda, juntadas numa malha por material dentro do grupo dela (um desenho por material)
class Parts {
  private by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Mesh) {
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const list = this.by.get(m.material as THREE.Material) ?? [];
    list.push(g);
    this.by.set(m.material as THREE.Material, list);
    m.geometry.dispose();
  }
  box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
    this.add(placed(new THREE.BoxGeometry(w, h, d), mat, x, y, z));
  }
  stone(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
    // (a pedra com a UV em metros, como as do lote)
    const g = new THREE.BoxGeometry(w, h, d);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i) + x;
      const py = p.getY(i) + y;
      const pz = p.getZ(i) + z;
      if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, (n.getX(i) > 0 ? -pz : pz) / ST, py / ST);
      else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, px / ST, -pz / ST);
      else uv.setXY(i, (n.getZ(i) > 0 ? px : -px) / ST, py / ST);
    }
    this.add(placed(g, mat, x, y, z));
  }
  // `noCollide`: nunca aqui; a sala põe as caixas que andam (o fuste, o cesto) e os retângulos parados (a boca do poço) por cima
  bake(parent: THREE.Object3D, surfaces?: THREE.Object3D[]) {
    this.by.forEach((geos, mat) => {
      const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
      geos.forEach((g) => g.dispose());
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      surfaces?.push(m); // (a mira do posicionar e o giz pousam nele)
    });
    this.by.clear();
  }
}
