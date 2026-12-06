// CAPÍTULO 2 · SALA 1 · A PLACA (docs/cap2/puzzles.md, ficha s1; nível 2; `tools/verify_c2_placa.mjs`; DESIGN.md §123). Só o Peso.
// A primeira coisa que o Peso faz no capítulo: SEGURAR. Em duas partes, uma regra e uma torção:
//  - O CORREDOR (a regra, e o postigo): uma grade de ferro e, DEPOIS dela, uma placa. Do lado de cá não há placa: só se vence posicionando o
//    dado de Peso pelo postigo da grade, na placa do outro lado. A grade sobe; atravessa-se; recolhe-se o dado; a grade desce atrás (o Peso
//    segura; gente não afunda placa; o dado de Fogo nela é «Leve demais»).
//  - A SALA (a torção): duas grades em fila (G1 e G2) e duas placas, pE antes de G1 e pM entre as duas. As correntes CRUZAM por cima do
//    muro de G1 (de frente para quem entra): pE levanta G2 e pM levanta G1. O óbvio (o dado na placa de perto) levanta a grade do FUNDO, atrás de
//    G1 fechada; o jogador vê qual subiu e segue a corrente com os olhos.
//  - O POSTIGO: cada grade tem uma janelinha sem barras no peito, por onde se POSICIONA o dado do outro lado. O dado de Peso não passa por cima
//    de grade nenhuma: o centro dele sobe no máximo a 2,19 m e passar a trave pediria 2,42 m (pelo chão ele vai longe: toca a uns 2,5 m e rola).
// Solução: corredor: pelo postigo de GC, o dado na placa (GC sobe), atravessar, recolher. Sala: pelo postigo de G1, o dado em pM (G1 sobe);
// entrar; recolher (G1 desce atrás); pelo postigo de G1, de dentro, o dado em pE (G2 sobe); sair sem recolher.
// A ARTE (cenógrafo, DESIGN.md §123.2): a sala do capítulo 2 pela sala de estilo (docs/cap2/arte.md): verga e não arco, pedra molhada, ferro.
//  - as CORRENTES são o que se lê: cada uma sai de uma orelha na borda da placa, corre pelo chão até uma roda, sobe, passa por rodas no teto e
//    desce ao contrapeso da grade dela. As duas da sala SOBEM PELA DIREITA (pE na parede, na frente de G1; pM na face do muro de G2, à vista
//    pelo arco de G1), CRUZAM EM X bem em cima do muro de G1 (a de pM passa por cima da de pE) e DESCEM PELA ESQUERDA, nos dois contrapesos (o de
//    G1 foi para a esquerda: a corrente que sobe à direita nunca parece presa a ele; e no celular o dado da mão não o cobre). Quando a placa
//    afunda, a corrente inteira CORRE: os elos andam da placa para o contrapeso e as rodas giram;
//  - verga e pilar: duas vigas de pedra correndo a sala pelo teto, sobre pilares grossos encostados nas paredes; a da esquerda rachou no vão
//    longo (por cima de G1 e G2 não há pilar) e levou um estribo; ali a água pinga. O corredor tem duas vergas atravessadas;
//  - luz: tochas nas paredes, longe das frases, e uma no muro de G1, à direita do arco, que acende o cruzamento.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { drip, floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine, type BurnLine } from '../burnline';
import { Batch, corbel, perMeter, pesoMats, pier, seep, shallowPool, stoneBeam, tideLine, wetPatch, type PesoMats } from '../peso';
import { makeGate, makePlate, type Gate, type Plate } from '../pesoFisica';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const TW = 0.45; // espessura das paredes
const CX = 1.8; // meia largura do corredor
const RX = 4.5; // meia largura da sala
const Z1 = 2; // a parede da entrada
const ZC = -8; // onde o corredor abre na sala
const Z0 = -21; // a parede da porta
const CH = 3.4; // o teto do corredor
const RH = 4.0; // o teto da sala
const WALL1_H = 3.35; // o muro de G1 não chega ao teto: as duas correntes passam por cima dele (é ali que se cruzam, à vista da entrada)
const NOTCH_C = 2.98; // o muro de GC baixa até aqui sobre o nicho do contrapeso: a corrente do corredor passa por ali (a frase fica no muro cheio)
const P_C = { x: 0, z: -5.4 }; // a placa do corredor (DEPOIS da grade: só se chega a ela pelo postigo)
const G_C = -3.6; // a grade do corredor
const P_E = { x: 0, z: -10.4 }; // a placa da entrada da sala
const G_1 = -12.2; // o muro e a grade G1
const P_M = { x: 0, z: -14.0 }; // a placa do meio
const G_2 = -16.8; // o muro e a grade G2
const ARCH = 2.9; // o alto dos arcos da sala (a trave da grade fica em 2,2)
const ARCH_C = 2.6; // o alto do arco do corredor
const BEAM_X = 3.9; // as vigas do teto da sala (em x = ±BEAM_X), em cima dos pilares encostados nas paredes
const BEAM_Y = 3.68; // o fundo delas (as correntes correm por baixo)
const YA = 3.5; // a altura da corrente de pE no teto
const YB = 3.84; // a de pM (passa por cima da de pE, no cruzamento)
const YC = 3.18; // a do corredor
const LINK = 0.16; // o elo (grande: de longe ele lê como um tracejado claro e escuro)

export function buildC2Placa(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(660);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number, y0 = 0) => {
    B.stone(x1 - x0, h - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + h) / 2, (z0 + z1) / 2);
    boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, h, z1) });
    if (y0 < 1.8) rects.push([x0, z0, x1, z1]);
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO E O TETO ══
  kit.add(floorPlane(-CX, CX, ZC, Z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(-RX, RX, Z0, ZC, 0, M.floor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-CX, CX, ZC, Z1, CH, [], ceilM, 0.5));
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, ZC, RH, [], ceilM, 0.5));

  // ══ AS PAREDES ══
  // o corredor
  wallBox(-CX - TW, ZC, -CX, Z1, CH);
  wallBox(CX, ZC, CX + TW, Z1, CH);
  // a sala
  wallBox(-RX - TW, Z0, -RX, ZC, RH);
  wallBox(RX, Z0, RX + TW, ZC, RH);
  // a parede entre o corredor e a sala (a sala é mais larga e mais alta)
  wallBox(-RX, ZC - TW, -CX, ZC, RH);
  wallBox(CX, ZC - TW, RX, ZC, RH);
  B.stone(2 * CX, RH - CH, TW, M.wall, 0, (CH + RH) / 2, ZC - TW / 2);
  const entrance = buildEntrance(kit, { x0: -CX, x1: CX, z: Z1, h: CH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  door.setOpen(1);
  boxes.push({ min: new THREE.Vector3(-1.25, 0, Z0), max: new THREE.Vector3(-0.95, RH, Z0 + 0.3) }, { min: new THREE.Vector3(0.95, 0, Z0), max: new THREE.Vector3(1.25, RH, Z0 + 0.3) });

  // os muros das grades: um arco de meia largura `hw`, o nicho do contrapeso do lado `side` (o muro recua ali: o contrapeso fica pendurado na
  // frente) e o resto cheio. `h` = o alto do muro; `top` = o alto do arco; `notch` = até onde o muro desce em cima do nicho (por onde a corrente
  // passa; sem isso, cheio até `h`). O arco tem ombreiras e verga de pedra lavrada (a pedra grande lê como passagem).
  const gateWall = (z: number, x0: number, x1: number, hw: number, side: 1 | -1, h: number, top: number) => {
    const notch = z === G_C ? NOTCH_C : h;
    const ceil = z > ZC ? CH : RH;
    const nA = side > 0 ? hw : -hw - 1.1;
    const nB = side > 0 ? hw + 1.1 : -hw;
    const segs: [number, number][] = side > 0 ? [[x0, -hw], [nB, x1]] : [[x0, nA], [hw, x1]];
    for (const [a, b] of segs) if (b - a > 0.01) wallBox(a, z - 0.2, b, z + 0.2, h);
    // o nicho: só o fundo (o contrapeso pendurado na frente dele), até `notch`
    const nx0 = Math.max(x0, nA);
    const nx1 = Math.min(x1, nB);
    wallBox(nx0, z - 0.2, nx1, z - 0.06, notch);
    rects.push([nA, z - 0.2, nB, z + 0.62]); // (ninguém entra no nicho: o contrapeso desce nele)
    // em cima do arco
    B.stone(2 * hw, h - top, 0.4, M.wall, 0, (top + h) / 2, z);
    boxes.push({ min: new THREE.Vector3(-hw, top, z - 0.2), max: new THREE.Vector3(hw, h, z + 0.2) });
    // as ombreiras e a verga de pedra lavrada, saltadas da parede
    for (const s of [-1, 1]) {
      B.stone(0.16, top, 0.5, M.dressed, s * (hw + 0.08), top / 2, z);
      boxes.push({ min: new THREE.Vector3(s < 0 ? -hw - 0.16 : hw, 0, z - 0.25), max: new THREE.Vector3(s < 0 ? -hw : hw + 0.16, top, z + 0.25) }); // (a ombreira, §124)
    }
    B.stone(2 * hw + 0.32, 0.24, 0.52, M.dressed, 0, top + 0.12, z);
    boxes.push({ min: new THREE.Vector3(-hw - 0.16, top, z - 0.26), max: new THREE.Vector3(hw + 0.16, top + 0.24, z + 0.26) }); // (a verga)
    // a capa do muro, onde ele não chega ao teto (a corrente passa por cima dela)
    if (h < ceil - 0.05) B.stone(x1 - x0, 0.08, 0.48, M.dressed, (x0 + x1) / 2, h + 0.04, z);
    if (notch < h - 0.05) B.stone(nx1 - nx0, 0.07, 0.2, M.dressed, (nx0 + nx1) / 2, notch + 0.035, z - 0.1);
  };
  gateWall(G_C, -CX, CX, 0.9, 1, CH, ARCH_C);
  gateWall(G_1, -RX, RX, 1.0, -1, WALL1_H, ARCH);
  gateWall(G_2, -RX, RX, 1.0, -1, RH, ARCH);

  // ══ AS PLACAS E AS GRADES ══
  const GC = makeGate(kit, ctx, B, M, { z: G_C, hw: 0.9, top: 2.2, rise: 2.05, cwSide: 1, cwY: 1.95 });
  const G1 = makeGate(kit, ctx, B, M, { z: G_1, hw: 1.0, top: 2.2, rise: 2.05, cwSide: -1 });
  const G2 = makeGate(kit, ctx, B, M, { z: G_2, hw: 1.0, top: 2.2, rise: 2.05, cwSide: -1 });
  const pC = makePlate(kit, ctx, { ...P_C });
  const pE = makePlate(kit, ctx, { ...P_E });
  const pM = makePlate(kit, ctx, { ...P_M });
  const plates: Plate[] = [pC, pE, pM];
  const gates: Gate[] = [GC, G1, G2];
  for (const p of [pC, pE, pM]) boxes.push(...p.boxes);
  // A LIGAÇÃO: pC -> GC (reta), pE -> G2 e pM -> G1 (CRUZADAS)
  const LINK: [Plate, Gate][] = [
    [pC, GC],
    [pE, G2],
    [pM, G1],
  ];

  // ══ AS CORRENTES (de cada placa até o contrapeso da grade dela) ══
  // Cada corrente: a orelha na borda da placa, o chão até uma roda no pé da parede, a subida, as rodas do teto e, da última roda, a descida até o
  // contrapeso. Corre INTEIRA: os elos andam da placa para o contrapeso tanto quanto ele desce, e as rodas giram (`runningChain`).
  const chains: ReturnType<typeof runningChain>[] = [];
  {
    // corredor: pC -> GC, pelo chão até a parede da direita, sobe, volta por cima do muro de GC (no rebaixo sobre o nicho) e desce ao contrapeso
    const c = GC.cwTop();
    chains.push(runningChain(kit, B, M, [V(0.8, 0.05, P_C.z), V(CX - 0.07, 0.05, P_C.z - 0.25), V(CX - 0.07, YC, P_C.z - 0.25), V(c.x, YC, c.z)], GC));
    // sala: pE -> G2. Sobe pela parede da DIREITA, na frente de G1; no teto, para a esquerda; cruza na diagonal por cima do muro de G1; desce ao
    // contrapeso de G2, à esquerda, atrás de G1
    const c2 = G2.cwTop();
    // (o X fica NA FRENTE do muro de G1, em XZ, para se ver inteiro da entrada por cima do muro; atrás dele, uma corrente lia como um V)
    const zE = -9.3;
    const X = { x: 0, z: -11.4 };
    const xE = 1.5;
    const zE2 = X.z + ((X.z - zE) / (X.x - xE)) * (c2.x - X.x); // (onde a diagonal de pE chega à linha dos contrapesos)
    chains.push(runningChain(kit, B, M, [V(0.8, 0.05, P_E.z + 0.35), V(RX - 0.07, 0.05, zE), V(RX - 0.07, YA, zE), V(xE, YA, zE), V(c2.x, YA, zE2), V(c2.x, YA, c2.z)], G2));
    // sala: pM -> G1. Pelo chão até o pé do muro de G2, à direita do arco; sobe pela face do muro (à vista pelo arco de G1); cruza na diagonal por
    // cima do muro de G1, POR CIMA da de pE; desce ao contrapeso de G1, à esquerda, na frente de quem entra
    const c1 = G1.cwTop();
    const xM = 1.68;
    const zM = G_2 + 0.25;
    const zM2 = X.z + ((X.z - zE) / (X.x - c1.x)) * (xM - X.x); // (a diagonal de pM, de trás, passando pelo mesmo X)
    chains.push(runningChain(kit, B, M, [V(0.8, 0.05, P_M.z - 0.35), V(xM, 0.05, zM), V(xM, YB, zM), V(xM, YB, zM2), V(c1.x, YB, zE), V(c1.x, YB, c1.z)], G1));
    // as orelhas nas bordas das placas (o olhal chumbado na moldura)
    for (const [x, z] of [[0.8, P_C.z], [0.8, P_E.z + 0.35], [0.8, P_M.z - 0.35]] as const) {
      const eye = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 4, 8), M.iron);
      eye.position.set(x, 0.07, z);
      eye.rotation.y = Math.PI / 2;
      B.add(eye);
      B.add(placed(new THREE.BoxGeometry(0.14, 0.03, 0.1), M.ironDark, x - 0.02, 0.085, z));
    }
  }

  // ══ A FRASE (sobre o arco do corredor e sobre o de G2): «PLACA ABRIR PORTA CONFIRMADO», palavra por palavra, com o efeito ══
  // PLACA acende quando a placa afunda; ABRIR quando a grade começa a subir; PORTA e CONFIRMADO quando ela chega em cima.
  const words = ['placa', 'abrir', 'porta', 'conf'];
  const phrase = (z: number, y: number, size: number) =>
    words.map((w, i) => {
      const ins = kit.inscribe({ words: [w], x: (i - 1.5) * size * 1.65, y, z: z + 0.21, nx: 0, nz: 1, size, age: 0.25, seed: 70 + i + Math.round(z) });
      return makeBurnLine(kit, ins, { size });
    });
  const phC = phrase(G_C, ARCH_C + 0.42, 0.26);
  const ph2 = phrase(G_2, ARCH + 0.55, 0.3);
  const phrases: [BurnLine[], Plate, Gate][] = [
    [phC, pC, GC],
    [ph2, pE, G2],
  ];

  // ══ VERGA E PILAR (o capítulo 2: o peso à vista) ══
  // duas vigas de pedra lavrada correndo a sala pelo teto, de parede a parede; por cima de G1 elas passam soltas (o muro é baixo) e só têm apoio
  // nos pilares encostados nas paredes, no muro de G2 e nas mísulas. A da esquerda rachou no vão longo, entre o pilar e G2, e levou o estribo
  const PIER_Z = [-10.6, -18.9];
  for (const s of [-1, 1]) {
    boxes.push(stoneBeam(kit, B, M, [s * BEAM_X, ZC - TW], [s * BEAM_X, Z0], BEAM_Y, { h: RH - BEAM_Y, w: 0.6, cracks: s < 0 ? [0.5] : [] }));
    corbel(B, M, s * BEAM_X, BEAM_Y, ZC - TW, 0, -1, 0.8);
    corbel(B, M, s * BEAM_X, BEAM_Y, Z0, 0, 1, 0.8);
    for (const z of PIER_Z) {
      // (encostado na parede: metade dele entra nela)
      const p = pier(kit, B, M, s * (RX - 0.22), z, 0, BEAM_Y, { w: 1.0, band: s > 0 && z === PIER_Z[1] ? 1.6 : undefined });
      boxes.push(p.box, p.foot);
      rects.push([p.rect[0], p.rect[1], p.rect[2], p.rect[3]]);
    }
  }
  // o corredor: duas vergas atravessadas, de parede a parede, sobre mísulas (a do meio fica atrás da placa, longe da corrente)
  for (const z of [-0.7, -6.6]) {
    B.stone(2 * CX, 0.3, 0.5, M.dressed, 0, CH - 0.15, z);
    for (const s of [-1, 1]) corbel(B, M, s * CX, CH - 0.3, z, -s, 0, 0.5);
  }

  // ══ A LUZ (tochas nas paredes, longe das frases; o ferro e as placas pegam luz; uma acende o cruzamento) ══
  const TL = 30;
  const torches: [number, number, number, number, number, number, number?][] = [
    [-CX + 0.05, 1.9, 0.4, 1, 0, 0.4],
    [-CX + 0.05, 1.9, -5.0, 1, 0, 1.3], // (acende a placa do corredor, atrás da grade)
    [-RX + 0.05, 2.1, -9.0, 1, 0, 2.2], // (acende pE e o contrapeso de G1)
    [2.3, 2.15, G_1 + 0.22, 0, 1, 2.8, WALL1_H], // (no muro de G1, à direita do arco: acende o cruzamento das correntes, logo acima)
    [RX - 0.05, 2.1, -14.4, -1, 0, 3.1], // (acende pM e a subida da corrente dela, na face de G2)
    [-RX + 0.05, 2.1, -20.1, 1, 0, 4.0],
    [RX - 0.05, 2.1, -17.7, -1, 0, 4.8],
  ];
  for (const [x, y, z, nx, nz, ph, wallTop] of torches) {
    kit.torch(x, y, z, nx, nz, ph, 0xff9a3c, TL);
    kit.soot(x, y + 0.5, z, nx, nz, 0.6, Math.min(0.9, (wallTop ?? (z > ZC ? CH : RH)) - y - 0.55));
  }

  // ══ O DESGASTE (a água do capítulo, com causa) ══
  // a linha da umidade no pé das paredes (menos onde há tocha: o fogo seca), no corredor mais baixa
  tideLine(kit, -RX, ZC - TW, -RX, -16.0, 0, 1, 0, 0.75);
  tideLine(kit, RX, -15.4, RX, Z0, 0, -1, 0, 0.6);
  tideLine(kit, -CX, -1.5, -CX, ZC, 0, 1, 0, 0.4);
  tideLine(kit, CX, -6.2, CX, ZC, 0, -1, 0, 0.45);
  // os escorridos: das juntas do teto e da viga rachada
  seep(kit, -RX, RH - 0.05, -16.0, 1, 0, 3.0, 0.5);
  seep(kit, RX, RH - 0.05, -12.8, -1, 0, 2.6, 0.5);
  seep(kit, CX, CH - 0.05, -2.2, -1, 0, 2.2, 0.45);
  // a viga rachada pinga: a gota cai do estribo numa mancha molhada (o canto da esquerda, entre G1 e G2, é o mais úmido)
  const crackZ = (ZC - TW + Z0) / 2;
  wetPatch(kit, -BEAM_X, 0, crackZ, 1.4, 1.1, 4, 0.2);
  wetPatch(kit, -RX + 0.6, 0, -16.5, 1.6, 1.2, 5, 0.2);
  shallowPool(kit, -BEAM_X + 0.1, 0, crackZ + 0.1, 0.45, 0.32, 11, 0.6);
  shallowPool(kit, 2.6, 0, -19.8, 0.6, 0.4, 9, 0.3);
  wetPatch(kit, 0.9, 0, -1.8, 0.9, 1.4, 7, 0);
  const d1 = drip(kit.group, -BEAM_X + 0.05, BEAM_Y - 0.02, crackZ, 2.6, 0);
  const d2 = drip(kit.group, CX - 0.4, CH - 0.02, -1.9, 3.7, 0);
  upd.push((_dt, t) => {
    d1(t);
    d2(t);
  });

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  let solved = false;
  const apply = (dt: number, t: number) => {
    for (const p of plates) p.update(dt);
    for (const [p, g] of LINK) g.open = p.down ? 1 : solved && g !== G1 ? 1 : 0;
    for (const g of gates) g.update(dt);
    // a corrente inteira corre com o contrapeso (os elos andam, as rodas giram)
    for (const c of chains) c.update();
    for (const [lines, p, g] of phrases) {
      lines[0].set(p.down);
      lines[1].set(g.k > 0.25);
      lines[2].set(g.k > 0.95);
      lines[3].set(g.k > 0.95);
      for (const l of lines) l.update(dt, t);
    }
    // resolvida: o jogador passou da grade do fundo com ela aberta. A Casa deixa G2 e a do corredor abertas (a volta fica livre)
    if (!solved && G2.k > 0.95 && ctx.player.pos.z < G_2 - 0.6) {
      solved = true;
      ctx.sfx('piece');
    }
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c2placa = () => ({
      plates: plates.map((p) => p.down),
      gates: gates.map((g) => +g.k.toFixed(2)),
      solved,
      P: { pC: P_C, pE: P_E, pM: P_M, G_C, G_1, G_2 },
      chains: chains.map((c) => +c.travel().toFixed(2)),
    });

  return {
    chapter: 2,
    name: 'A Placa',
    subtitle: T('A água pinga aqui.', 'Water drips here.', 'Aquí gotea el agua.'), // (§164: a antiga dizia o que o Peso faz)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 6, far: 24 },
    ambient: { color: 0x5c7c76, intensity: 0.9 },
    boxes: [...boxes, ...kit.boxes, ...gates.flatMap((g) => g.boxes)],
    ambience: { size: 0.55, drips: [{ x: -BEAM_X, y: 0, z: crackZ }, { x: CX - 0.4, y: 0, z: -1.9 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true), ...(gates.map((g) => g.rect()).filter(Boolean) as Rect[])],
    clampDie(p, vel, e, R) {
      const inC = p.z > ZC;
      const top = inC ? CH : RH;
      const hx = inC ? CX : RX;
      if (p.y > top - R) {
        p.y = top - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -hx + R) {
        p.x = -hx + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > hx - R) {
        p.x = hx - R;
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
    groundY: () => 0,
    surfaceAt: (x, z) => {
      const s = kit.surfaceAt(x, z);
      return s !== 'stone' ? s : z < ZC ? 'wet' : 'stone';
    },
    dieFloor: () => 0,
    holdsDie: () => plates.some((p) => p.holds()),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      apply(dt, t);
      for (const f of upd) f(dt, t);
    },
    reset() {
      solved = false;
      for (const p of plates) p.reset();
      for (const g of gates) {
        g.open = 0;
        g.set(0);
      }
    },
    skip() {
      solved = true;
      for (const g of [GC, G2]) {
        g.open = 1;
        g.set(1);
      }
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// o ferro da corrente: o mesmo do capítulo, um pouco mais claro e com um fio de brilho próprio (no teto escuro, a corrente de ferro sumia; é
// ela que o jogador tem de seguir com os olhos)
let chainM: THREE.MeshLambertMaterial | null = null;
function chainMat(M: PesoMats) {
  return (chainM ??= new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xffffff, emissive: 0x1c2026 }));
}
function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

// ── A CORRENTE QUE CORRE ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// `path`: da orelha da placa até o ponto em cima do contrapeso (fixo); dali ela desce até a orelha do contrapeso (muda com ele). Os elos são
// instâncias de um elo só (um desenho por corrente), um deitado e o outro em pé, postos ao longo do caminho a cada passo; quando o contrapeso
// desce `d` metros, a corrente inteira anda `d` da placa para o contrapeso (os elos que somem na orelha da placa saem do furo dela). Em cada curva,
// uma RODA de ferro (o eixo perpendicular à curva) que gira com o que passou por ela.
function runningChain(kit: Kit, B: Batch, M: PesoMats, path: THREE.Vector3[], gate: Gate) {
  const step = LINK * 0.78;
  const top = path[path.length - 1];
  const cw0 = gate.cwTop().y;
  const segs: { a: THREE.Vector3; d: THREE.Vector3; len: number; s0: number }[] = [];
  let L = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    const d = path[i + 1].clone().sub(path[i]);
    const len = d.length();
    segs.push({ a: path[i], d: d.normalize(), len, s0: L });
    L += len;
  }
  const maxHang = top.y - (cw0 - 2.2) + 0.1;
  const N = Math.ceil((L + maxHang) / step) + 3;
  const geo = new THREE.TorusGeometry(LINK * 0.32, LINK * 0.2, 4, 8).scale(1, 1.55, 1);
  const inst = new THREE.InstancedMesh(geo, chainMat(M), N);
  inst.castShadow = true;
  inst.frustumCulled = false;
  // (a corrente que corre fica fora da colisão: ela anda deitada no chão e rente às paredes e passa por cima dos muros das grades; a pedra
  // embaixo dela segura o dado. Uma caixa em cima do muro mudaria por onde o dado de Peso passa nesta sala de puzzle: a decidir com o
  // enigmista. As rodas do chão, sim, são sólidas. DESIGN.md §124)
  inst.userData.noCollide = true;
  kit.group.add(inst);
  // as rodas nas curvas: o centro um raio para dentro da curva, o eixo perpendicular aos dois trechos
  const wheels: { g: THREE.Group; r: number }[] = [];
  const wheelAt = (p: THREE.Vector3, dIn: THREE.Vector3, dOut: THREE.Vector3) => {
    const axis = new THREE.Vector3().crossVectors(dIn, dOut);
    if (axis.lengthSq() < 1e-6) return;
    axis.normalize();
    const r = 0.17;
    const inward = dOut.clone().sub(dIn).normalize();
    const g = new THREE.Group();
    g.position.copy(p).addScaledVector(inward, r * 0.7);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
    const parts: THREE.BufferGeometry[] = [new THREE.TorusGeometry(r, 0.035, 5, 14), new THREE.CylinderGeometry(0.05, 0.05, 0.12, 6).rotateX(Math.PI / 2)];
    for (let k = 0; k < 3; k++) parts.push(new THREE.BoxGeometry(0.03, 2 * r - 0.04, 0.025).rotateZ((k * Math.PI) / 3));
    for (const pg of parts) g.add(new THREE.Mesh(pg, M.iron));
    kit.group.add(g);
    wheels.push({ g, r });
    if (p.y < 1) kit.solid(new THREE.Box3(g.position.clone().subScalar(r + 0.05), g.position.clone().addScalar(r + 0.05)), { pad: 0.02 }); // (a roda do chão: sólida, §124)
    // o suporte: a chapa que prende a roda na pedra (no teto, se ela está no alto; no chão, se está embaixo)
    const up = p.y > 1;
    const len = up ? Math.max(0.12, 0.42 - r) : 0.1;
    B.add(placed(new THREE.BoxGeometry(0.05, len, 0.05), M.ironDark, g.position.x, g.position.y + (up ? r * 0.3 + len / 2 : -r - len / 2 + 0.06), g.position.z));
  };
  for (let i = 1; i < path.length - 1; i++) wheelAt(path[i], segs[i - 1].d, segs[i].d);
  // a última: em cima do contrapeso (do teto para baixo)
  wheelAt(top, segs[segs.length - 1].d, new THREE.Vector3(0, -1, 0));
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qTurn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const one = new THREE.Vector3(1, 1, 1);
  const UP = new THREE.Vector3(0, 1, 0);
  const DOWN = new THREE.Vector3(0, -1, 0);
  const pos = new THREE.Vector3();
  let last = NaN;
  let travel = 0;
  const update = () => {
    const cy = gate.cwTop().y;
    if (Math.abs(cy - last) < 1e-5) return;
    last = cy;
    travel = cw0 - cy;
    const hang = Math.max(0.05, top.y - cy);
    const total = L + hang;
    const off = ((travel % (2 * step)) + 2 * step) % (2 * step);
    let n = 0;
    for (let k = 0; n < N; k++) {
      const s = off + k * step - 2 * step;
      if (s < 0) continue;
      if (s > total) break;
      let d: THREE.Vector3;
      if (s <= L) {
        const sg = segs.find((g) => s <= g.s0 + g.len) ?? segs[segs.length - 1];
        pos.copy(sg.a).addScaledVector(sg.d, s - sg.s0);
        d = sg.d;
      } else {
        pos.copy(top).addScaledVector(DOWN, s - L);
        d = DOWN;
      }
      q.setFromUnitVectors(UP, d);
      if (k % 2) q.multiply(qTurn);
      m4.compose(pos, q, one);
      inst.setMatrixAt(n++, m4);
    }
    inst.count = n;
    inst.instanceMatrix.needsUpdate = true;
    for (const w of wheels) {
      const base = w.g.userData.base ?? (w.g.userData.base = w.g.quaternion.clone());
      w.g.quaternion.copy(base).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), travel / w.r));
    }
  };
  update();
  return { update, travel: () => travel };
}
