// A SALA-QUADRO DE ESTILO DO CAPÍTULO 2 · PESO (?vitrine=cap2; docs/cap2/arte.md). FORA da lista de salas do jogo: não tem puzzle, não é
// salva, não conta furo nenhum. É o que a sala 3 (A Lousa) foi para o capítulo 1: a régua do visual do capítulo, de onde as salas tiram as peças.
// O LUGAR: "a casa das máquinas do peso". Um salão baixo e molhado, de pilares grossos e vigas retas, onde a Casa subia e descia coisas: a
// corrente sai da parede, passa por uma roda de ferro e desce ao poço, onde o contrapeso espera, pendurado. Entra-se por um patamar alto com
// parapeito e desce-se por uma rampa de carga (o peso desce). No meio, um furo estreito deixa cair um facho fino e a chuva; embaixo dele, a
// poça e o limo. Na frente da porta, a placa; no fundo à direita, o braseiro (o único canto seco). A viga mais longa rachou e levou um
// estribo de ferro; um pilar também, e levou uma cinta.
// O CAMINHO DO OLHO: da entrada se vê, por cima do parapeito, o facho do furo entre os pilares, a porta no fundo com a placa na frente, o
// contrapeso à esquerda e o calor do braseiro à direita. Os pés: o patamar, a rampa da direita, o salão.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { drip, floorPlane, ST } from '../arch';
import { makeBrazier } from '../brazier';
import { stainTexture } from '../textures';
import { ceilingWithHoles } from '../skyhole';
import { traces } from './dress';
import { wedge } from './shell';
import { Batch, catenary, chainGeometry, corbel, counterweight, joists, narrowHole, perMeter, pesoMats, pier, pressurePlate, pulley, ringBolt, seep, shallowPool, stoneBeam, tideLine, weightShaft, wetPatch } from '../peso';
import { achadoRelief, achadoTexture, stoneDie } from '../achados';
import { makeBurnLine } from '../burnline';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const X0 = -6.5;
const X1 = 6.5;
const Z1 = 2; // a parede da entrada
const Z0 = -15; // a parede da porta
const LOW = -1.4; // o chão do salão (o patamar fica em 0)
const CEIL = 3.0; // o fundo das lajes do teto
const BEAM_Y = 2.4; // o fundo das vigas
const ZL = -2; // a borda do patamar (o parapeito)
const RX0 = 4.7; // a rampa: x de RX0 a X1, de ZL (em 0) a ZR (em LOW)
const ZR = -7.6;
const PIER_X = 2.2;
const PIER_Z = [-4.6, -9.8];
const SHAFT = { x: -4.6, z: -12.6 }; // o poço do contrapeso (meia largura 1 m por dentro)
const WHEEL = { x: -4.6 - 0.47, y: BEAM_Y - 0.62, z: -12.6, r: 0.45 }; // (a corrente que desce cai no meio do poço)
const HOLE = { x: 0, z: -6.2 }; // o furo estreito
const PLATE = { x: 0, z: -11.4 };
const BRAZ = { x: 4.5, z: -13.9 };
const DRAIN_X = -3.4; // o dreno no pé do muro de arrimo
const WET = { z1: -4.6 }; // até onde o canto molhado sobe na parede da esquerda
const RELIEF_Z = -5.45; // o meio da tábua do achado (parede da esquerda)
const CRACK_F = 0.82; // onde a viga da esquerda rachou (0..1 a partir da parede da porta): por cima do patamar
const CRACK_Z = Z0 + (Z1 - Z0) * CRACK_F;
const rampY = (z: number) => (z >= ZL ? 0 : z <= ZR ? LOW : (LOW * (ZL - z)) / (ZL - ZR));

export function buildCap2Estilo(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(640);
  const B = new Batch();
  // as poças (para o chão ÚMIDO em volta delas: decisão do Pedro, docs/cap2/arte.md §8: 'wet' só ao lado da água, 'water' dentro dela)
  const POOLS: [number, number, number, number][] = [];
  const pool = (x: number, y: number, z: number, rx: number, rz: number, seed: number, rot: number) => {
    POOLS.push([x, z, rx, rz]);
    shallowPool(kit, x, y, z, rx, rz, seed, rot);
  };
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const TW = 0.45;

  // ══ ARQUITETURA (forma e função) ══
  // o chão: o patamar em 0 e o salão em LOW (com a boca do poço vazada); a pedra molhada brilha um pouco
  kit.add(floorPlane(X0, X1, ZL, Z1, 0, M.floor, 2 * ST));
  const sx0 = SHAFT.x - 1;
  const sx1 = SHAFT.x + 1;
  const sz0 = SHAFT.z - 1;
  const sz1 = SHAFT.z + 1;
  for (const [a, b, c, d] of [[X0, X1, sz1, ZL], [X0, X1, Z0, sz0], [X0, sx0, sz0, sz1], [sx1, X1, sz0, sz1]] as const) kit.add(floorPlane(a, b, c, d, LOW, M.floor, 2 * ST));
  // as paredes, com espessura (cantaria escorrida)
  B.stone(TW, CEIL - LOW, Z1 - Z0 + 2 * TW, M.wall, X0 - TW / 2, (LOW + CEIL) / 2, (Z0 + Z1) / 2);
  B.stone(TW, CEIL - LOW, Z1 - Z0 + 2 * TW, M.wall, X1 + TW / 2, (LOW + CEIL) / 2, (Z0 + Z1) / 2);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: CEIL, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: X0, x1: X1, z0: Z0, y0: LOW, h: CEIL - LOW, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  door.setOpen(0);
  boxes.push({ min: new THREE.Vector3(-1.25, LOW, Z0), max: new THREE.Vector3(-0.95, CEIL, Z0 + 0.3) }, { min: new THREE.Vector3(0.95, LOW, Z0), max: new THREE.Vector3(1.25, CEIL, Z0 + 0.3) });
  // O PATAMAR: o muro de arrimo (a face que dá para o salão, de pedra lavrada grande) e, em cima, o GUARDA-CORPO de ferro sobre um meio-fio
  // baixo: de pé na entrada já se vê o salão lá embaixo pelas barras (um parapeito de pedra cheio escondia o chão, a placa e o poço)
  B.stone(RX0 - 0.3 - X0, -LOW, 0.5, M.dressed, (X0 + RX0 - 0.3) / 2, LOW / 2, ZL - 0.25 + 0.25);
  B.stone(RX0 - 0.3 - X0, 0.28, 0.34, M.dressed, (X0 + RX0 - 0.3) / 2, 0.14, ZL + 0.15);
  {
    const xa = X0 + 0.15;
    const xb = RX0 - 0.45;
    const n = Math.round((xb - xa) / 0.95);
    for (let k = 0; k <= n; k++) {
      const x = xa + ((xb - xa) * k) / n;
      B.add(placedBox(0.07, 0.7, 0.07, M.iron, x, 0.28 + 0.35, ZL + 0.15)); // o pilarete
      B.add(placedBox(0.12, 0.05, 0.12, M.ironDark, x, 0.3, ZL + 0.15)); // a sapata chumbada no meio-fio
    }
    B.add(placedBox(xb - xa + 0.1, 0.06, 0.09, M.iron, (xa + xb) / 2, 0.97, ZL + 0.15)); // o corrimão
    B.add(placedBox(xb - xa, 0.035, 0.04, M.ironDark, (xa + xb) / 2, 0.62, ZL + 0.15)); // a travessa do meio
  }
  boxes.push({ min: new THREE.Vector3(X0, LOW, ZL - 0.25), max: new THREE.Vector3(RX0 - 0.3, 0.95, ZL + 0.3) });
  rects.push([X0, ZL - 0.25, RX0 - 0.3, ZL + 0.3]);
  // o dreno no pé do muro de arrimo: a água do patamar sai por ele (grade de ferro, o escorrido e a poça na frente)
  {
    const dx = DRAIN_X;
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshBasicMaterial({ color: 0x030404 }));
    hole.position.set(dx, LOW + 0.24, ZL - 0.255);
    hole.rotation.y = Math.PI;
    kit.group.add(hole);
    for (const ox of [-0.2, -0.07, 0.07, 0.2]) B.add(placedBox(0.035, 0.34, 0.035, M.ironDark, dx + ox, LOW + 0.24, ZL - 0.27));
    B.stone(0.86, 0.12, 0.14, M.dressed, dx, LOW + 0.47, ZL - 0.3);
    pool(dx + 0.1, LOW, ZL - 0.9, 0.7, 0.42, 3, 0.2);
  }
  // A RAMPA DE CARGA: lajes com frisos de pedra atravessados (o pé não escorrega com peso nas costas) e a mureta que acompanha a descida
  {
    kit.add(wedge(RX0, ZR, X1, ZL, (_x, z) => rampY(z), perMeter(M.wall, 2), perMeter(M.floor, 4), LOW)); // (a UV do `wedge` é metro ÷ 1,2)
    for (let z = ZL - 0.5; z > ZR + 0.3; z -= 0.62) B.stone(X1 - RX0 - 0.05, 0.05, 0.12, M.dressed, (RX0 + X1) / 2, rampY(z) + 0.015, z);
    const top = (z: number) => rampY(z) + 0.95;
    const dr = perMeter(M.dressed, 2);
    kit.add(wedge(RX0 - 0.3, ZR, RX0, ZL, (_x, z) => top(Math.min(ZL, Math.max(ZR, z))) - 0.08, dr, dr, LOW));
    kit.add(wedge(RX0 - 0.34, ZR - 0.04, RX0 + 0.04, ZL, (_x, z) => top(Math.min(ZL, Math.max(ZR, z))), dr, dr, (_x, z) => top(Math.min(ZL, Math.max(ZR, z))) - 0.09));
    for (let k = 0; k < 6; k++) {
      const za = ZL + ((ZR - ZL) * k) / 6;
      const zb = ZL + ((ZR - ZL) * (k + 1)) / 6;
      boxes.push({ min: new THREE.Vector3(RX0 - 0.3, LOW, Math.min(za, zb)), max: new THREE.Vector3(RX0, Math.max(top(za), top(zb)), Math.max(za, zb)) });
    }
    rects.push([RX0 - 0.3, ZR, RX0, ZL]);
  }
  // OS PILARES GROSSOS e as VIGAS: duas vigas compridas em z (da parede da entrada à da porta) sobre os pilares e as mísulas; a da esquerda
  // rachou no vão mais longo (6,6 m, por cima do patamar) e levou um estribo de ferro; o pilar da direita da frente rachou e levou uma cinta
  for (const px of [-PIER_X, PIER_X])
    for (const [i, pz] of PIER_Z.entries()) {
      const p = pier(kit, B, M, px, pz, LOW, BEAM_Y, px > 0 && i === 0 ? { band: 2.3 } : {});
      boxes.push(p.box, p.foot);
      rects.push(p.rect);
    }
  for (const px of [-PIER_X, PIER_X]) {
    boxes.push(stoneBeam(kit, B, M, [px, Z1], [px, Z0], BEAM_Y, { h: CEIL - BEAM_Y, cracks: px < 0 ? [CRACK_F] : [] }));
    corbel(B, M, px, BEAM_Y, Z1, 0, -1);
    corbel(B, M, px, BEAM_Y, Z0, 0, 1);
  }
  // a viga curta da roda (da parede da esquerda até a viga comprida), na mísula da parede
  boxes.push(stoneBeam(kit, B, M, [X0, WHEEL.z], [-PIER_X - 0.35, WHEEL.z], BEAM_Y, { h: CEIL - BEAM_Y, w: 0.6 }));
  corbel(B, M, X0, BEAM_Y, WHEEL.z, 1, 0, 0.8);
  // os barrotes entre as vigas e as paredes (as lajes do teto assentam neles), com o furo livre
  joists(B, M, -PIER_X + 0.35, PIER_X - 0.35, Z0 + 0.6, Z1 - 0.6, CEIL, 1.55, [HOLE.z]);
  joists(B, M, X0, -PIER_X - 0.35, Z0 + 0.6, Z1 - 0.6, CEIL, 1.55, [WHEEL.z]);
  joists(B, M, PIER_X + 0.35, X1, Z0 + 0.6, Z1 - 0.6, CEIL, 1.55);
  // as lajes do teto, com o furo estreito
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide; // (o `ceilingWithHoles` sai virado para cima)
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, CEIL, [[HOLE.x, HOLE.z]], ceilM, 0.5));
  // a sombra dos cantos (o pé das paredes do salão e o alto, junto das lajes)
  kit.aoSides(X0, X1, Z0, ZL, CEIL, LOW);
  kit.aoSides(X0, X1, ZL, Z1, CEIL, 0);

  // ══ O POÇO DE CONTRAPESO (o marco da sala) ══
  const shaft = weightShaft(kit, B, M, SHAFT.x, SHAFT.z, LOW, { half: 1, depth: 6.5, curb: 0.9, railAxis: 'x', railTop: BEAM_Y - 0.1 });
  boxes.push(...shaft.boxes);
  rects.push(shaft.rect);
  const wheel = pulley(kit, B, M, WHEEL.x, WHEEL.y, WHEEL.z, WHEEL.r, BEAM_Y);
  // a corrente que vem da parede (do elevador do outro lado) e passa por cima da roda: entra por uma boca de ferro na parede da esquerda
  const topY = WHEEL.y + WHEEL.r + 0.02;
  {
    const g = chainGeometry([new THREE.Vector3(X0, topY, WHEEL.z), new THREE.Vector3(WHEEL.x - 0.06, topY, WHEEL.z)], 0.13, 0.026);
    const arc: THREE.Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI / 2 - (i / 6) * (Math.PI / 2);
      arc.push(new THREE.Vector3(WHEEL.x + Math.cos(a) * (WHEEL.r + 0.02), WHEEL.y + Math.sin(a) * (WHEEL.r + 0.02), WHEEL.z));
    }
    const ch = new THREE.Mesh(g, M.iron);
    const ch2 = new THREE.Mesh(chainGeometry(arc, 0.13, 0.026), M.iron);
    for (const m of [ch, ch2]) {
      m.userData.merge = true;
      kit.group.add(m);
    }
    // a boca na parede: o vão escuro com o caixilho de ferro
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ color: 0x020303 }));
    mouth.position.set(X0 + 0.012, topY, WHEEL.z);
    mouth.rotation.y = Math.PI / 2;
    kit.group.add(mouth);
    for (const [dy, dz, h, d] of [[0.22, 0, 0.06, 0.5], [-0.22, 0, 0.06, 0.5], [0, 0.22, 0.5, 0.06], [0, -0.22, 0.5, 0.06]] as const) B.add(placedBox(0.06, h, d, M.iron, X0 + 0.03, topY + dy, WHEEL.z + dz));
    seep(kit, X0, topY - 0.25, WHEEL.z + 0.1, 1, 0, 2.2, 0.5); // (a água da parede escorre da boca, para baixo)
  }
  // O CONTRAPESO, pendurado do lado de dentro da roda; a corrente reta até a orelha dele. Respira devagar (alguém, longe, mexe no elevador):
  // sobe e desce dois dedos num ciclo de 11 s, e a roda gira junto
  const CW = counterweight(M, 0.9, 1.25, 1.5); // (comprido, e girado: as sapatas chegam aos trilhos dos lados)
  const cwX = WHEEL.x + WHEEL.r + 0.02;
  const CW_Y = LOW + 0.35; // o pé dele (o alto passa do meio-fio: lê-se de longe)
  CW.position.set(cwX, CW_Y, WHEEL.z);
  CW.rotation.y = Math.PI / 2;
  kit.group.add(CW);
  const hangTop = WHEEL.y;
  const hangLen0 = hangTop - (CW_Y + 1.25 + 0.2);
  const hang = new THREE.Mesh(chainGeometry([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -hangLen0, 0)], 0.13, 0.026), M.iron);
  hang.position.set(cwX, hangTop, WHEEL.z);
  kit.group.add(hang);
  upd.push((_dt, t) => {
    const dy = 0.035 * Math.sin((t / 11) * Math.PI * 2);
    CW.position.y = CW_Y + dy;
    CW.rotation.y = Math.PI / 2 + 0.012 * Math.sin(t * 0.7);
    hang.scale.y = (hangLen0 - dy) / hangLen0;
    wheel.rotation.z = -dy / WHEEL.r;
  });
  // a água que pinga da viga da roda para dentro do poço (ouve-se lá embaixo)
  const d1 = drip(kit.group, SHAFT.x - 0.5, BEAM_Y - 0.02, SHAFT.z + 0.3, 3.4, shaft.floor);
  upd.push((_dt, t) => d1(t));

  // ══ A LUZ ══
  // o furo estreito no meio (a luz fria, fina, que vem de longe) e a chuva que entra por ele: a poça embaixo, o limo em volta, a gota
  narrowHole(kit, HOLE.x, HOLE.z, CEIL, { r: 0.5, tube: 3.6, floorY: LOW, light: 18 });
  pool(HOLE.x + 0.15, LOW, HOLE.z + 0.1, 0.95, 0.7, 7, 0.4);
  for (const [mx, mz, s] of [[-0.95, 0.6, 0.9], [1.05, -0.7, 0.7], [0.55, 0.95, 0.6], [-0.6, -0.95, 0.65]] as const) kit.decal(s, s, 'p2moss', () => stainTexture('moss'), HOLE.x + mx, LOW + 0.011, HOLE.z + mz, -Math.PI / 2, 0, mx * 2);
  const d2 = drip(kit.group, HOLE.x + 0.32, CEIL - 0.02, HOLE.z - 0.18, 2.3, LOW);
  upd.push((_dt, t) => d2(t));
  // as tochas: mais do que no capítulo 1 (DIRECAO_DE_ARTE.md §9), nas paredes do patamar e nas faces de dentro dos pilares; cada uma com sombra
  // (só nas paredes: na face estreita de um pilar o brilho de longe da tocha sobra para o ar. A chama é a de sempre; a luz é mais fraca que a
  // do capítulo 1, para a pedra verde-cinza continuar mandando entre as poças de luz. Nenhum par de frente uma para a outra)
  const TL = 30;
  // (no patamar, entre dois barrotes: a chama embaixo de um deles queimava a pedra do teto)
  kit.torch(X0 + 0.1, 1.8, 0.62, 1, 0, 0.3, 0xff9a3c, TL);
  kit.torch(X1 - 0.1, 1.8, -0.97, -1, 0, 1.7, 0xff9a3c, TL);
  kit.torch(X0 + 0.1, LOW + 1.95, -8.9, 1, 0, 2.9, 0xff9a3c, TL); // (perto dos pesos de reserva e da boca do poço: o marco da sala pega luz)
  kit.torch(X1 - 0.1, LOW + 1.95, -10.45, -1, 0, 4.2, 0xff9a3c, TL);
  kit.torch(-2.75, LOW + 1.95, Z0 + 0.1, 0, 1, 5.3, 0xff9a3c, TL); // (atrás do poço: o contrapeso se recorta contra ela)
  for (const [x, y, z, nx, nz] of [[X0, 2.3, 0.62, 1, 0], [X1, 2.3, -0.97, -1, 0], [X0, LOW + 2.45, -8.9, 1, 0], [X1, LOW + 2.45, -10.45, -1, 0], [-2.75, LOW + 2.45, Z0, 0, 1]] as const) kit.soot(x, y, z, nx, nz, 0.7, Math.min(0.9, (y < 1 ? BEAM_Y : CEIL) - y));
  // ══ A GRAMÁTICA (a mesma cara de sempre): o braseiro aceso no fundo e a placa de pressão na frente da porta ══
  const braz = makeBrazier(kit, ctx, BRAZ.x, BRAZ.z, true, 1, LOW);
  boxes.push(...braz.boxes);
  rects.push(braz.rect);
  kit.soot(BRAZ.x, LOW + 1.5, Z0, 0, 1, 1.1, 1.6);
  boxes.push(pressurePlate(kit, PLATE.x, LOW, PLATE.z));
  // (?vitrine=cap2&gram=1: a PROVA DA GRAMÁTICA na paleta do capítulo, na parede da porta, a 2 m do braseiro: em cima uma escrita comum (cal),
  // no meio uma frase acendível APAGADA (marfim) e embaixo a mesma ACESA (dourado). As três têm de continuar diferentes na LUT nova)
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('gram')) {
    const GX = 2.75;
    kit.inscribe({ words: ['acender', 'brasa'], x: GX, y: LOW + 2.1, z: Z0 + 0.02, nx: 0, nz: 1, size: 0.3, age: 0.3, seed: 5 });
    const lines = [LOW + 1.62, LOW + 1.14].map((y, i) => makeBurnLine(kit, kit.inscribe({ words: ['acender', 'brasa'], x: GX, y, z: Z0 + 0.025, nx: 0, nz: 1, size: 0.3, age: 0.25, seed: 7 + i, lead: true }), { size: 0.3 }));
    lines[1].set(true, true);
    upd.push((dt, t) => lines.forEach((l) => l.update(dt, t)));
  }

  // ══ O DESGASTE (cada mancha com o seu porquê) ══
  // a linha da umidade no pé das paredes do salão (menos perto do braseiro: o fogo seca a pedra) e na face do arrimo
  // (no CANTO MOLHADO, junto do dreno, a água sobe mais; a linha não passa por cima da boca do dreno)
  tideLine(kit, X0, Z0, X0, WET.z1, LOW, 1, 0, 0.75);
  tideLine(kit, X0, WET.z1, X0, ZL, LOW, 1, 0, 1.15);
  tideLine(kit, X1, ZR, X1, Z0 + 3.2, LOW, -1, 0, 0.6);
  tideLine(kit, X0, Z0, -1.6, Z0, LOW, 0, 1, 0.7);
  tideLine(kit, X0, ZL - 0.25, DRAIN_X - 0.45, ZL - 0.25, LOW, 0, -1, 0.95);
  tideLine(kit, DRAIN_X + 0.45, ZL - 0.25, RX0 - 0.3, ZL - 0.25, LOW, 0, -1, 0.55);
  // os escorridos: das juntas do teto, nas paredes do salão; na viga rachada, a gota cai no patamar (uma poça ao lado do caminho)
  seep(kit, X0, CEIL - 0.05, -7.4, 1, 0, 3.6, 0.6);
  seep(kit, X0, CEIL - 0.05, -3.1, 1, 0, 2.6, 0.5);
  seep(kit, X1, CEIL - 0.05, -10.8, -1, 0, 3.4, 0.6);
  seep(kit, -2.6, CEIL - 0.05, Z0, 0, 1, 3.1, 0.55);
  pool(-PIER_X + 0.15, 0, CRACK_Z + 0.1, 0.42, 0.3, 11, 0.9);
  const d3 = drip(kit.group, -PIER_X + 0.1, BEAM_Y - 0.02, CRACK_Z, 2.9, 0);
  upd.push((_dt, t) => d3(t));
  // a água escorre para o poço: um rastro molhado no chão, da poça do furo para o canto
  pool(-2.6, LOW, -11.1, 0.5, 0.3, 13, -0.5);
  // O CANTO MOLHADO (o exemplo do chão 'wet'): o canto entre a parede da esquerda e o muro de arrimo, para onde o patamar despeja pelo dreno.
  // A mancha nasce dentro do canto (o meio dela fica atrás das paredes) e uma segunda, menor, sai da poça do dreno. Ali, no encharcado, um DADO
  // DE PEDRA (os dados que pousaram: é onde uma sala do capítulo põe a folha p21; aqui, só o objeto)
  wetPatch(kit, X0 + 0.2, LOW, ZL - 0.2, 3.3, 2.3, 3, 0.15);
  wetPatch(kit, DRAIN_X + 0.2, LOW, ZL - 1.2, 1.3, 0.9, 5, -0.4);
  stoneDie(kit, X0 + 0.55, LOW, -3.55, 0.5);
  boxes.push({ min: new THREE.Vector3(X0 + 0.36, LOW, -3.74), max: new THREE.Vector3(X0 + 0.74, LOW + 0.3, -3.36) });
  rects.push([X0 + 0.3, -3.8, X0 + 0.8, -3.3]); // (sem altura: ninguém sobe num dado)
  // O RELEVO DE ACHADO (exemplo da série CRIME · PENA · JULGAR, docs/cap2/textos.md §4): a balança da PENA, na parede da esquerda, entre o
  // canto molhado e os contrapesos de reserva. Vê-se do patamar, por cima do guarda-corpo, e de perto no salão. A tocha mais perto fica a
  // 2,4 m; as palavras embaixo são as do narrador (rótulos, da esquerda para a direita), aqui só para ver a tábua inteira
  {
    const r = achadoRelief(kit, B, M, 'pena', { x: X0, y: LOW + 1.75, z: RELIEF_Z, nx: 1, nz: 0, w: 1.7, words: ['pena', 'igual', 'crime'], wordSize: 0.24, seed: 223 });
    boxes.push(r.box);
    rects.push(r.rect);
  }
  // ══ OS OBJETOS (poucos, com motivo: quem cuidava dos pesos guardava os de reserva aqui) ══
  // os contrapesos de reserva encostados na parede da esquerda, um em cima do outro, e um caído e partido; a argola na parede com a corrente
  // que os prendia, frouxa; um rolo de corrente no chão
  {
    const stack: [number, number, number, number][] = [[X0 + 0.5, LOW, -7.2, 0.08], [X0 + 0.5, LOW, -8.05, -0.05], [X0 + 0.52, LOW + 0.63, -7.6, 0.2]];
    for (const [x, y, z, ry] of stack) {
      const c = counterweight(M, 0.7, 0.63, 0.7);
      c.position.set(x, y, z);
      c.rotation.y = ry;
      B.addGroup(c);
      if (y === LOW) kit.contact(x, z, 1.2, 1.2, LOW);
    }
    // o caído: tombado de lado, com a quina quebrada (as lascas no chão)
    const fallen = counterweight(M, 0.7, 0.63, 0.7);
    fallen.position.set(X0 + 1.55, LOW + 0.35, -9.05);
    fallen.rotation.set(0, 0.6, Math.PI / 2);
    B.addGroup(fallen);
    kit.contact(X0 + 1.4, -9.05, 1.3, 1.1, LOW);
    const chip = lambert(null, 0x56635d);
    for (const [cx, cz, sz] of [[X0 + 2.05, -8.6, 0.12], [X0 + 2.2, -9.4, 0.09], [X0 + 1.9, -9.6, 0.07]] as const) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), chip);
      m.position.set(cx, LOW + sz * 0.35, cz);
      m.rotation.set(cx, cz, 0.3);
      m.scale.y = 0.6;
      kit.add(m, false);
    }
    boxes.push({ min: new THREE.Vector3(X0, LOW, -8.45), max: new THREE.Vector3(X0 + 0.9, LOW + 1.26, -6.8) }, { min: new THREE.Vector3(X0 + 1.1, LOW, -9.5), max: new THREE.Vector3(X0 + 2.0, LOW + 0.7, -8.6) });
    rects.push([X0, -8.45, X0 + 0.9, -6.8, LOW + 1.3], [X0 + 1.1, -9.5, X0 + 2.0, -8.6, LOW + 0.75]);
    ringBolt(B, M, X0, LOW + 1.7, -6.7, 1, 0);
    ringBolt(B, M, X0, LOW + 1.7, -8.6, 1, 0);
    const loose = new THREE.Mesh(chainGeometry(catenary(new THREE.Vector3(X0 + 0.07, LOW + 1.62, -6.7), new THREE.Vector3(X0 + 0.07, LOW + 1.62, -8.6), 0.55), 0.09, 0.017), M.iron);
    loose.userData.merge = true;
    kit.group.add(loose);
    // o rolo de corrente no chão, encostado no pilar do fundo (uma espiral deitada)
    const coil: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = i * 0.42;
      const rr = 0.12 + i * 0.006;
      coil.push(new THREE.Vector3(-PIER_X - 1.05 + Math.cos(a) * rr, LOW + 0.03 + (i > 30 ? (i - 30) * 0.004 : 0), PIER_Z[1] - 0.25 + Math.sin(a) * rr));
    }
    const cm = new THREE.Mesh(chainGeometry(coil, 0.09, 0.017), M.ironDark);
    kit.group.add(cm);
    kit.contact(-PIER_X - 1.05, PIER_Z[1] - 0.25, 0.9, 0.9, LOW);
  }
  // os rastros de quem passou (DESIGN.md §100): no canto do patamar, junto da entrada, uma vela derretida e a contagem na parede
  traces(kit, 1, X1 - 0.55, 1.45, { x: X1, z: 1.0, nx: -1, nz: 0 }, 7);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    // (para as capturas: onde pôr a câmera; x, z do mundo = da sala, yaw 0 olha para -z)
    (globalThis as Record<string, unknown>).__cap2g = kit.group;
    // (os três desenhos da série de achados, para ver lado a lado: devolve uma imagem em data URL)
    (globalThis as Record<string, unknown>).__achados = () => {
      const c = document.createElement('canvas');
      c.width = 3 * 168;
      c.height = 108;
      const g = c.getContext('2d')!;
      g.fillStyle = '#56635d';
      g.fillRect(0, 0, c.width, c.height);
      (['crime', 'pena', 'julgar'] as const).forEach((k, i) => g.drawImage(achadoTexture(k).image as HTMLCanvasElement, 4 + i * 168, 4));
      return c.toDataURL();
    };
    (globalThis as Record<string, unknown>).__cap2 = () => ({
      entrada: [0, 1.2, 0.04, -0.2],
      parapeito: [-0.6, -1.3, 0.12, -0.42],
      poco: [-3.7, -7.4, 0.18, 0.1],
      rampa: [5.55, -0.6, -0.05, -0.2],
      fundo: [1.0, -5.4, 0.28, -0.06],
      viga: [-0.55, 0.3, 1.25, 0.42],
      braseiro: [3.6, -7.5, -0.05, -0.08],
      furo: [1.6, -3.6, 0.42, 0.18],
      canto: [-3.3, -6.3, 2.55, -0.32],
      relevo: [-3.4, -5.45, 1.5708, 0.02],
      relevoAlto: [-3.1, -1.55, 0.72, -0.3],
      gram: [2.75, -11.9, 0, 0.12],
      gramLonge: [2.4, -10.6, 0.08, -0.16],
    });
  }

  return {
    chapter: import.meta.env.DEV && new URLSearchParams(location.search).get('cap') === '1' ? 1 : 2, // (?cap=1: a mesma sala na paleta do capítulo 1, para comparar)
    name: 'Quadro de estilo · Capítulo 2',
    subtitle: T('A casa dos pesos.', 'The house of weights.', 'La casa de los pesos.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 5, far: 22 },
    ambient: { color: 0x5c7c76, intensity: 0.86 }, // (o verde-cinza da pedra molhada aparece no que a chama não alcança)
    boxes: [...boxes, ...kit.boxes],
    sockets: [braz.socket],
    ambience: { size: 0.6, drips: [{ x: HOLE.x, y: LOW, z: HOLE.z }, { x: SHAFT.x, y: LOW, z: SHAFT.z }, { x: -PIER_X, y: 0, z: CRACK_Z }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(false), [X0 - 2, Z0, X0, Z1 + 0.5], [X1, Z0, X1 + 2, Z1 + 0.5]],
    clampDie(p, vel, e, R) {
      if (p.y > CEIL - R) {
        p.y = CEIL - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) {
        p.x = X0 + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - R) {
        p.x = X1 - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R + 0.03) {
        p.z = Z0 + R + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: (x, z) => (z > ZL ? 0 : x > RX0 && z > ZR ? rampY(z) : LOW),
    // os passos (decisão do Pedro, docs/cap2/arte.md §8): o chão é PEDRA seca; só AO LADO da água ele é ÚMIDO ('wet', um passo abafado, sem
    // som de água): até 0,8 m da borda de cada poça e nas manchas do canto do dreno (`wetPatch`). DENTRO da poça é 'water' (o pé na água).
    // A placa, as poças e as manchas decidem antes (kit.surfaceAt)
    surfaceAt: (x, z) => {
      const s = kit.surfaceAt(x, z);
      if (s !== 'stone') return s;
      const near = POOLS.some(([px, pz, rx, rz]) => Math.hypot((x - px) / (rx + 0.8), (z - pz) / (rz + 0.8)) < 1);
      return near ? 'wet' : 'stone';
    },
    dieFloor: (x, z) => (shaft.inside(x, z) ? shaft.floor : z > ZL ? 0 : x > RX0 && z > ZR ? rampY(z) : LOW),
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

function placedBox(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
