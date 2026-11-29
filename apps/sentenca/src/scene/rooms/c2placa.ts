// CAPÍTULO 2 · SALA 1 · A PLACA (docs/cap2/puzzles.md, ficha s1; nível 2; `tools/verify_c2_placa.mjs`; DESIGN.md §126). Só o Peso.
// A primeira coisa que o Peso faz no capítulo: SEGURAR. Em duas partes, uma regra e uma torção:
//  - O CORREDOR (a regra): uma placa a 2 m de uma grade de ferro. O dado de Peso na placa: a grade sobe. Atravessa-se e recolhe-se o dado do
//    outro lado: a grade desce atrás (o Peso segura; gente não afunda placa; o dado de Fogo nela é «Leve demais»).
//  - A SALA (a torção): duas grades em fila (G1 e G2) e duas placas, pE antes de G1 e pM entre as duas. As correntes CRUZAM por cima do
//    muro de G1 (de frente para quem entra): pE levanta G2 e pM levanta G1. O óbvio (o dado na placa de perto) levanta a grade do FUNDO, atrás de G1
//    fechada; o jogador vê qual subiu e segue a corrente com os olhos.
//  - O POSTIGO: cada grade tem uma janelinha sem barras no peito, por onde se POSICIONA o dado do outro lado (o arremesso do dado de Peso não passa
//    de metro e meio: ele não voa por cima de grade nenhuma). É a "passagem do dado" da ficha (a ficha pedia um vão em cima; o Peso não sobe até lá).
// Solução: corredor: o dado na placa, atravessar, recolher. Sala: pelo postigo de G1, o dado em pM (G1 sobe); entrar; recolher (G1 desce atrás);
// pelo postigo de G1, de dentro, o dado em pE (G2 sobe); sair sem recolher.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { drip, floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine, type BurnLine } from '../burnline';
import { Batch, chainGeometry, perMeter, pesoMats, pulley, seep, shallowPool, tideLine, wetPatch } from '../peso';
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
const P_C = { x: 0, z: -1.2 }; // a placa do corredor
const G_C = -3.6; // a grade do corredor
const P_E = { x: 0, z: -10.4 }; // a placa da entrada da sala
const G_1 = -12.2; // o muro e a grade G1
const P_M = { x: 0, z: -14.0 }; // a placa do meio
const G_2 = -16.8; // o muro e a grade G2
const ARCH = 2.9; // o alto dos arcos da sala (a trave da grade fica em 2,2)
const ARCH_C = 2.6; // o alto do arco do corredor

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
  // frente) e o resto cheio. `h` = o alto do muro; `top` = o alto do arco.
  const gateWall = (z: number, x0: number, x1: number, hw: number, side: 1 | -1, h: number, top: number) => {
    const nA = side > 0 ? hw : -hw - 1.1;
    const nB = side > 0 ? hw + 1.1 : -hw;
    const segs: [number, number][] = side > 0 ? [[x0, -hw], [nB, x1]] : [[x0, nA], [hw, x1]];
    for (const [a, b] of segs) if (b - a > 0.01) wallBox(a, z - 0.2, b, z + 0.2, h);
    // o nicho: só o fundo (o contrapeso pendurado na frente dele) e, em cima do contrapeso, o muro cheio
    wallBox(nA, z - 0.2, nB, z - 0.06, h);
    B.stone(nB - nA, h - (top + 1.2), 0.4, M.wall, (nA + nB) / 2, (top + 1.2 + h) / 2, z);
    rects.push([nA, z - 0.2, nB, z + 0.62]); // (ninguém entra no nicho: o contrapeso desce nele)
    // em cima do arco
    B.stone(2 * hw, h - top, 0.4, M.wall, 0, (top + h) / 2, z);
    boxes.push({ min: new THREE.Vector3(-hw, top, z - 0.2), max: new THREE.Vector3(hw, h, z + 0.2) });
    // as ombreiras de pedra lavrada (o arco lê como passagem)
    for (const s of [-1, 1]) B.stone(0.14, top, 0.5, M.dressed, s * (hw + 0.07), top / 2, z);
    B.stone(2 * hw + 0.28, 0.2, 0.5, M.dressed, 0, top + 0.1, z);
  };
  gateWall(G_C, -CX, CX, 0.9, 1, CH, ARCH_C);
  gateWall(G_1, -RX, RX, 1.0, 1, WALL1_H, ARCH);
  gateWall(G_2, -RX, RX, 1.0, -1, RH, ARCH);

  // ══ AS PLACAS E AS GRADES ══
  const GC = makeGate(kit, ctx, B, M, { z: G_C, hw: 0.9, top: 2.2, rise: 2.05, cwSide: 1 });
  const G1 = makeGate(kit, ctx, B, M, { z: G_1, hw: 1.0, top: 2.2, rise: 2.05, cwSide: 1 });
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
  // Cada corrente sai de uma orelha na borda da placa, corre rente ao chão até a parede, sobe, passa por uma roda no alto e vai até a roda em
  // cima do contrapeso, de onde desce até ele. As da sala sobem cada uma por uma parede e CRUZAM por cima do muro de G1, à vista da entrada.
  const chainLen = new Map<Gate, { mesh: THREE.Mesh; top: number; len0: number }>();
  const chain = (pts: THREE.Vector3[], gate: Gate) => {
    const m = new THREE.Mesh(chainGeometry(pts, 0.13, 0.026), M.iron);
    m.userData.merge = true;
    kit.group.add(m);
    // as rodas nas curvas do alto (as que mudam de direção)
    for (let i = 1; i < pts.length; i++) if (pts[i].y > 2.5 && pts[i - 1].y > 2.5) pulley(kit, B, M, pts[i].x, pts[i].y - 0.18, pts[i].z, 0.18, Math.min(pts[i].y + 0.4, RH));
    // o trecho que desce até o contrapeso: um pedaço só, que encolhe quando o contrapeso desce
    const end = pts[pts.length - 1];
    const cwt = gate.cwTop();
    const len0 = end.y - cwt.y;
    const hang = new THREE.Mesh(chainGeometry([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -len0, 0)], 0.13, 0.026), M.iron);
    hang.position.copy(end);
    kit.group.add(hang);
    chainLen.set(gate, { mesh: hang, top: end.y, len0 });
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  {
    // corredor: pC -> GC, pela parede da direita
    const cw = GC.cwTop();
    chain([V(0.7, 0.05, P_C.z), V(CX - 0.06, 0.05, P_C.z), V(CX - 0.06, CH - 0.25, P_C.z), V(cw.x, CH - 0.25, P_C.z), V(cw.x, CH - 0.25, cw.z)], GC);
    // sala: pE -> G2, sobe pela parede da DIREITA, cruza por cima do muro de G1 e desce à esquerda de G2
    const c2 = G2.cwTop();
    const YA = WALL1_H + 0.3;
    chain([V(0.7, 0.05, P_E.z), V(RX - 0.06, 0.05, P_E.z), V(RX - 0.06, YA, P_E.z), V(c2.x, YA, G_1), V(c2.x, YA, c2.z)], G2);
    // sala: pM -> G1, sobe pela parede da ESQUERDA (atrás de G1), cruza por cima do muro e desce à direita de G1 (do lado de quem entra)
    const c1 = G1.cwTop();
    const YB = WALL1_H + 0.45;
    chain([V(-0.7, 0.05, P_M.z), V(-RX + 0.06, 0.05, P_M.z), V(-RX + 0.06, YB, P_M.z), V(c1.x, YB, G_1 - 0.3), V(c1.x, YB, c1.z)], G1);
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

  // ══ A LUZ (tochas nas paredes, longe das frases; o ferro e as placas pegam luz) ══
  const TL = 30;
  kit.torch(-CX + 0.05, 1.9, 0.4, 1, 0, 0.4, 0xff9a3c, TL);
  kit.torch(-CX + 0.05, 1.9, -5.6, 1, 0, 1.3, 0xff9a3c, TL);
  kit.torch(-RX + 0.05, 2.1, -9.6, 1, 0, 2.2, 0xff9a3c, TL);
  kit.torch(RX - 0.05, 2.1, -14.6, -1, 0, 3.1, 0xff9a3c, TL);
  kit.torch(-RX + 0.05, 2.1, -18.9, 1, 0, 4.0, 0xff9a3c, TL);
  kit.torch(RX - 0.05, 2.1, -19.6, -1, 0, 4.8, 0xff9a3c, TL);
  for (const [x, y, z, nx] of [[-CX, 2.4, 0.4, 1], [-CX, 2.4, -5.6, 1], [-RX, 2.6, -9.6, 1], [RX, 2.6, -14.6, -1], [-RX, 2.6, -18.9, 1], [RX, 2.6, -19.6, -1]] as const) kit.soot(x, y, z, nx, 0, 0.6, 0.9);

  // ══ O DESGASTE (a água do capítulo) ══
  tideLine(kit, -RX, ZC - TW, -RX, Z0, 0, 1, 0, 0.7);
  tideLine(kit, RX, ZC - TW, RX, Z0, 0, -1, 0, 0.55);
  seep(kit, -RX, RH - 0.05, -16.0, 1, 0, 3.0, 0.5);
  seep(kit, RX, RH - 0.05, -11.2, -1, 0, 2.6, 0.5);
  wetPatch(kit, -RX + 0.6, 0, -16.5, 1.6, 1.2, 4, 0.2);
  shallowPool(kit, 2.6, 0, -18.6, 0.6, 0.4, 9, 0.3);
  const d1 = drip(kit.group, -2.9, RH - 0.02, -15.6, 2.6, 0);
  upd.push((_dt, t) => d1(t));

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  let solved = false;
  const apply = (dt: number, t: number) => {
    for (const p of plates) p.update(dt);
    for (const [p, g] of LINK) g.open = p.down ? 1 : solved && g !== G1 ? 1 : 0;
    for (const g of gates) g.update(dt);
    // a corrente que desce até o contrapeso acompanha ele
    chainLen.forEach((c, g) => {
      const cy = g.cwTop().y;
      c.mesh.scale.y = Math.max(0.05, (c.top - cy) / c.len0);
    });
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
    });

  return {
    chapter: 2,
    name: 'A Placa',
    subtitle: T('O peso segura.', 'Weight holds.', 'El peso sostiene.'),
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
    ambience: { size: 0.55, drips: [{ x: -2.9, y: 0, z: -15.6 }] },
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
