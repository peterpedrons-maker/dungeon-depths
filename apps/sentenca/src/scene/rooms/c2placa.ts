// CAPÍTULO 2 · SALA 1 · A PLACA (refeita pela régua nova: docs/DIFICULDADE.md §20; DESIGN.md §171; `tools/verify_c2_placa.mjs`). Só o Peso.
// A 1ª introdução do Peso. O corredor mostra a placa; a sala é uma SALA DE ESPAÇO com três grades, quatro placas, uma janela gradeada e duas
// SOLEIRAS (o que a sala acrescenta, sem regra nova: a grade de ferro também pesa):
//  - O CORREDOR (como antes): a grade GC e, depois dela, a placa pC. Pelo postigo, o dado de Peso na placa: GC sobe; atravessa-se; recolhido o
//    dado, GC desce atrás (o Peso segura enquanto está na placa).
//  - A SALA: o salão de entrada E; o muro 1 com a grade G1 (para A, à esquerda) e a JANELA gradeada (para B, à direita: só o postigo, ninguém
//    passa); A, o meio, com a grade G2 no muro de A para B e a grade G3 no muro do fundo (para S, a porta); B, a galeria da direita, sem saída.
//  - O PAR (as soleiras cruzadas): G1 e G3, fechadas, pisam cada uma na SOLEIRA dela (uma placa de ferro no pé do arco); a corrente da soleira de
//    G1 segura G3 aberta, e a de G3 segura G1. Então uma das duas está sempre aberta, e FICA aberta quando o dado sai da placa: o dado em Pd abre
//    G1 (e G3 desce, e a soleira de G3 passa a segurar G1); o dado em Pc abre G3 (e G1 desce). No começo, G3 está aberta.
//  - As placas: Pa (no salão, alcança-se só de E) e Pb (no fundo da galeria, só de B) abrem G2; Pc (na galeria, rente à janela: de B, ou de E
//    pelo postigo da janela) abre G3; Pd (em A, entre os dois arcos: de A, de E pelo postigo de G1, de B pelo postigo de G2) abre G1.
// Solução (PUZZLES.md, sala 26): corredor; de E, Pd (G1 sobe, G3 desce); recolher (G1 fica); de E, Pa (G2 sobe); E → A → B; recolher; Pc (G3
// sobe, G1 desce); recolher (G3 fica); Pb (G2 sobe); B → A → S.
// O alcance de cada placa vem da geometria (o raio do posicionar do motor: o olho a 1,6 m, 3,2 m, só pelo postigo das grades fechadas e da
// janela); o verificador LÊ o bloco SALA abaixo, refaz o alcance com o raio de verdade e prova a sala.
// A ARTE (cenógrafo, DESIGN.md §123.2, a mesma sala de estilo): verga e pilar, pedra molhada, ferro. Os muros novos são da lógica (a planta e a
// caixa da sala não mudaram); as correntes são o que se lê: cada uma sai da orelha da placa (ou da soleira), sobe e corre pelo teto até o
// contrapeso da grade dela, e CORRE quando o contrapeso anda. As duas das soleiras cruzam em X no teto de A.
// A arte da sala refeita (cenógrafo, DESIGN.md §171.1): a soleira de ferro com a sapata da grade, a cruzeta e o lampião no X, o poço do contrapeso
// nos nichos, a janela de pedra lavrada, a tocha no fundo da galeria. Nada disso toca o bloco SALA nem o alcance.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { drip, floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine, type BurnLine } from '../burnline';
import { lightPoolTexture } from '../textures';
import { Batch, corbel, perMeter, pesoMats, pier, seep, shallowPool, stoneBeam, tideLine, wetPatch, type PesoMats } from '../peso';
import { makeGate, makePlate, type Gate, type Plate } from '../pesoFisica';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra, z +2 na parede da entrada e -21 no fundo (a porta), y 0 = o chão. O corredor vai de z 2 a
// -8 (x ±1,8); o salão, de -8 a -21 (x ±4,5). Cada grade: o eixo do muro dela («z»: muro transversal, em z = c, o arco centrado em x = u; «x»: muro
// longitudinal, em x = c, o arco centrado em z = u), a meia largura do arco, o lado do nicho do contrapeso (ao longo do muro) e o alto do arco.
// `par`: as duas grades das soleiras cruzadas e a que começa aberta.
const SALA = {
  "sala": { "RX": 4.5, "CX": 1.8, "Z1": 2, "ZC": -8, "Z0": -21, "CH": 3.4, "RH": 4.0, "TW": 0.45 },
  "muros": { "W1z": -12.0, "W2x": 0.6, "W3z": -18.0, "alto": 3.35, "esp": 0.4 },
  "grades": {
    "GC": { "eixo": "z", "c": -3.6, "u": 0, "hw": 0.9, "lado": 1, "arco": 2.6 },
    "G1": { "eixo": "z", "c": -12.0, "u": -2.0, "hw": 1.0, "lado": 1, "arco": 2.9 },
    "G2": { "eixo": "x", "c": 0.6, "u": -14.9, "hw": 1.0, "lado": -1, "arco": 2.9 },
    "G3": { "eixo": "z", "c": -18.0, "u": -2.2, "hw": 1.0, "lado": 1, "arco": 2.9 }
  },
  "janela": { "z": -12.0, "x": 3.3, "hw": 0.7, "baixo": 0.65, "alto": 1.75 },
  "postigo": { "PW": 0.34, "P0": 0.86, "P1": 1.5 },
  "placas": [
    { "id": "pC", "x": 0, "z": -5.4, "abre": "GC" },
    { "id": "Pa", "x": 0.8, "z": -9.3, "abre": "G2" },
    { "id": "Pb", "x": 3.65, "z": -16.95, "abre": "G2" },
    { "id": "Pc", "x": 3.65, "z": -13.0, "abre": "G3" },
    { "id": "Pd", "x": -1.0, "z": -13.8, "abre": "G1" }
  ],
  "par": { "grades": ["G1", "G3"], "inicio": "G3" }
}; // fim da SALA

type GradeId = 'GC' | 'G1' | 'G2' | 'G3';
const { RX, CX, Z1, ZC, Z0, CH, RH, TW } = SALA.sala;
const { W1z, W2x, W3z } = SALA.muros;
const WALL_H = SALA.muros.alto; // os muros de dentro não chegam ao teto: as correntes passam por cima deles (o do fundo, W3, vai até o teto)
const WT = SALA.muros.esp / 2;
const GD = SALA.grades;
const NOTCH_C = 2.98; // o muro de GC baixa até aqui sobre o nicho do contrapeso: a corrente do corredor passa por ali (a frase fica no muro cheio)
const ARCH_C = GD.GC.arco;
const BEAM_X = 3.9; // as vigas do teto do salão (em x = ±BEAM_X), em cima dos pilares encostados nas paredes
const BEAM_Y = 3.68; // o fundo delas (as correntes correm por baixo)
const YC = 3.18; // a corrente do corredor
const LINK = 0.16; // o elo (grande: de longe ele lê como um tracejado claro e escuro)
const pl = (id: string) => SALA.placas.find((p) => p.id === id)!;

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

  // ══ AS PAREDES DE FORA ══
  wallBox(-CX - TW, ZC, -CX, Z1, CH);
  wallBox(CX, ZC, CX + TW, Z1, CH);
  wallBox(-RX - TW, Z0, -RX, ZC, RH);
  wallBox(RX, Z0, RX + TW, ZC, RH);
  // a parede entre o corredor e o salão (o salão é mais largo e mais alto)
  wallBox(-RX, ZC - TW, -CX, ZC, RH);
  wallBox(CX, ZC - TW, RX, ZC, RH);
  B.stone(2 * CX, RH - CH, TW, M.wall, 0, (CH + RH) / 2, ZC - TW / 2);
  const entrance = buildEntrance(kit, { x0: -CX, x1: CX, z: Z1, h: CH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  door.setOpen(1);
  boxes.push({ min: new THREE.Vector3(-1.25, 0, Z0), max: new THREE.Vector3(-0.95, RH, Z0 + 0.3) }, { min: new THREE.Vector3(0.95, 0, Z0), max: new THREE.Vector3(1.25, RH, Z0 + 0.3) });

  // ══ O MURO DE GC (o corredor, como antes): o arco, o nicho do contrapeso do lado direito, rebaixado para a corrente passar ══
  {
    const z = GD.GC.c;
    const hw = GD.GC.hw;
    const nA = hw;
    const nB = hw + 1.1;
    wallBox(-CX, z - 0.2, -hw, z + 0.2, CH);
    if (CX - nB > 0.01) wallBox(nB, z - 0.2, CX, z + 0.2, CH);
    wallBox(nA, z - 0.2, Math.min(CX, nB), z - 0.06, NOTCH_C);
    rects.push([nA, z - 0.2, nB, z + 0.62]);
    B.stone(2 * hw, CH - ARCH_C, 0.4, M.wall, 0, (ARCH_C + CH) / 2, z);
    boxes.push({ min: new THREE.Vector3(-hw, ARCH_C, z - 0.2), max: new THREE.Vector3(hw, CH, z + 0.2) });
    for (const s of [-1, 1]) {
      B.stone(0.16, ARCH_C, 0.5, M.dressed, s * (hw + 0.08), ARCH_C / 2, z);
      boxes.push({ min: new THREE.Vector3(s < 0 ? -hw - 0.16 : hw, 0, z - 0.25), max: new THREE.Vector3(s < 0 ? -hw : hw + 0.16, ARCH_C, z + 0.25) });
    }
    B.stone(2 * hw + 0.32, 0.24, 0.52, M.dressed, 0, ARCH_C + 0.12, z);
    boxes.push({ min: new THREE.Vector3(-hw - 0.16, ARCH_C, z - 0.26), max: new THREE.Vector3(hw + 0.16, ARCH_C + 0.24, z + 0.26) });
    const nx1 = Math.min(CX, nB);
    B.stone(nx1 - nA, 0.07, 0.2, M.dressed, (nA + nx1) / 2, NOTCH_C + 0.035, z - 0.1);
  }

  // ══ OS MUROS DO SALÃO (a lógica da sala: E | A, B | S) ══
  // `muro`: um muro de pedra no eixo `axis` (z: transversal, em z = c; x: longitudinal, em x = c), de `from` a `to` ao longo dele, alto `h`, com os
  // vãos: o arco de uma grade (com as ombreiras, a verga e o nicho do contrapeso, recuado, do lado `side`; `front` é o lado em que o contrapeso
  // pende: +1 = +z (ou +x), -1 = -z (ou -x)) ou uma janela (o vão do peito, de `bot` a `top`).
  type Vao = { kind: 'grade'; uc: number; hw: number; top: number; side: number; front: number } | { kind: 'janela'; uc: number; hw: number; bot: number; top: number };
  const muro = (axis: 'z' | 'x', c: number, from: number, to: number, h: number, vaos: Vao[]) => {
    const P = (u: number, n: number): [number, number] => (axis === 'z' ? [u, c + n] : [c + n, u]);
    const wallUV = (u0: number, u1: number, n0: number, n1: number, hh: number, y0 = 0) => {
      const [xa, za] = P(u0, n0);
      const [xb, zb] = P(u1, n1);
      wallBox(Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb), hh, y0);
    };
    const stoneUV = (u0: number, u1: number, n0: number, n1: number, y0: number, y1: number, mat: THREE.Material, solid = true) => {
      const [xa, za] = P(u0, n0);
      const [xb, zb] = P(u1, n1);
      const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), z0 = Math.min(za, zb), z1 = Math.max(za, zb);
      B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      if (solid) boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
    };
    // os trechos cheios
    const gaps: [number, number][] = [];
    for (const v of vaos) {
      gaps.push([v.uc - v.hw, v.uc + v.hw]);
      if (v.kind === 'grade') {
        const a = v.uc + v.side * v.hw;
        const b = v.uc + v.side * (v.hw + 1.1);
        gaps.push([Math.min(a, b), Math.max(a, b)]);
      }
    }
    gaps.sort((p, q) => p[0] - q[0]);
    let u = from;
    for (const [a, b] of gaps) {
      if (a - u > 0.01) wallUV(u, a, -WT, WT, h);
      u = Math.max(u, b);
    }
    if (to - u > 0.01) wallUV(u, to, -WT, WT, h);
    for (const v of vaos) {
      if (v.kind === 'grade') {
        // o nicho: só o fundo (o contrapeso pendurado na frente dele); ninguém entra ali
        const a = v.uc + v.side * v.hw;
        const b = v.uc + v.side * (v.hw + 1.1);
        const [n0, n1] = v.front > 0 ? [-WT, -0.06] : [0.06, WT];
        wallUV(Math.min(a, b), Math.max(a, b), n0, n1, h);
        const [r0, r1] = v.front > 0 ? [-WT, 0.62] : [-0.62, WT];
        const [xa, za] = P(Math.min(a, b), r0);
        const [xb, zb] = P(Math.max(a, b), r1);
        rects.push([Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb)]);
        // (a arte, §171.1) O POÇO DO CONTRAPESO: um meio-fio baixo em U na boca do nicho, com o fundo escuro, onde o contrapeso desce (ele para a 0,7 m:
        // passa folgado por cima). Sem isso, o nicho escuro do chão ao alto lia como uma PORTA. Fica dentro do retângulo do nicho (ninguém chega ali)
        const lo = Math.min(a, b), hi = Math.max(a, b);
        const f = v.front;
        const nn = (n0: number, n1: number): [number, number] => (f > 0 ? [n0, n1] : [-n1, -n0]);
        const lo2 = v.side > 0 ? lo + 0.16 : lo; // (do lado do arco, a ombreira já ocupa os primeiros 16 cm)
        const hi2 = v.side > 0 ? hi : hi - 0.16;
        stoneUV(lo2, hi2, ...nn(0.52, 0.64), 0, 0.4, M.wall);
        for (const ue of [lo2, hi2 - 0.12]) stoneUV(ue, ue + 0.12, ...nn(WT, 0.64), 0, 0.4, M.wall);
        stoneUV(lo2 - 0.02, hi2 + 0.02, ...nn(0.5, 0.66), 0.4, 0.46, M.dressed);
        for (const ue of [lo2 - 0.02, hi2 - 0.14]) stoneUV(ue, ue + 0.16, ...nn(WT, 0.66), 0.4, 0.46, M.dressed);
        {
          const [pa, pb] = nn(-0.06, 0.52);
          const [x0p, z0p] = P(lo2 + 0.12, pa);
          const [x1p, z1p] = P(hi2 - 0.12, pb);
          const pit = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1p - x0p), Math.abs(z1p - z0p)), new THREE.MeshBasicMaterial({ color: 0x060808 }));
          pit.rotation.x = -Math.PI / 2;
          pit.position.set((x0p + x1p) / 2, 0.012, (z0p + z1p) / 2);
          kit.group.add(pit);
        }
        // em cima do arco, as ombreiras e a verga de pedra lavrada (a pedra grande lê como passagem)
        stoneUV(v.uc - v.hw, v.uc + v.hw, -WT, WT, v.top, h, M.wall);
        for (const s of [-1, 1]) {
          const u0 = s < 0 ? v.uc - v.hw - 0.16 : v.uc + v.hw;
          stoneUV(u0, u0 + 0.16, -0.25, 0.25, 0, v.top, M.dressed);
        }
        stoneUV(v.uc - v.hw - 0.16, v.uc + v.hw + 0.16, -0.26, 0.26, v.top, v.top + 0.24, M.dressed);
      } else {
        // a janela: o peitoril e o lintel de pedra lavrada, a parede embaixo e em cima do vão
        wallUV(v.uc - v.hw, v.uc + v.hw, -WT, WT, v.bot);
        wallUV(v.uc - v.hw, v.uc + v.hw, -WT, WT, h, v.top);
        // (a arte, §171.1) o peitoril grosso e saliente dos dois lados, as ombreiras e o lintel de pedra lavrada (a pedra grande lê como vão feito
        // de propósito, não como um buraco no muro); as ombreiras ficam FORA do vão (o postigo e o vão não mudam)
        // (a saliência do peitoril é a mesma de antes, ±0,25: o raio do posicionar que desce íngreme pelo postigo passa rente a ele)
        stoneUV(v.uc - v.hw - 0.14, v.uc + v.hw + 0.14, -0.25, 0.25, v.bot - 0.14, v.bot, M.dressed);
        stoneUV(v.uc - v.hw - 0.16, v.uc + v.hw + 0.16, -0.26, 0.26, v.top, v.top + 0.22, M.dressed);
        for (const s of [-1, 1]) {
          const u0 = s < 0 ? v.uc - v.hw - 0.14 : v.uc + v.hw;
          stoneUV(u0, u0 + 0.14, -0.25, 0.25, v.bot, v.top, M.dressed);
        }
        {
          // o peitoril gasto no meio (onde se debruça para olhar a galeria e por onde o dado passa)
          const [xa, za] = P(v.uc - v.hw * 0.6, -0.25);
          const [xb, zb] = P(v.uc + v.hw * 0.6, 0.25);
          const wr = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(xb - xa), Math.abs(zb - za)), new THREE.MeshLambertMaterial({ map: M.wall.map, color: 0x9aa29c, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
          wr.rotation.x = -Math.PI / 2;
          wr.position.set((xa + xb) / 2, v.bot + 0.004, (za + zb) / 2);
          kit.group.add(wr);
        }
      }
    }
    // a capa do muro, onde ele não chega ao teto (as correntes passam por cima dela)
    if (h < RH - 0.05) stoneUV(from, to, -0.24, 0.24, h, h + 0.08, M.dressed, false);
  };
  const g1 = GD.G1, g2 = GD.G2, g3 = GD.G3;
  const J = SALA.janela;
  muro('z', W1z, -RX, RX, WALL_H, [
    { kind: 'grade', uc: g1.u, hw: g1.hw, top: g1.arco, side: g1.lado, front: 1 },
    { kind: 'janela', uc: J.x, hw: J.hw, bot: J.baixo, top: J.alto },
  ]);
  muro('x', W2x, W3z + WT, W1z - WT, WALL_H, [{ kind: 'grade', uc: g2.u, hw: g2.hw, top: g2.arco, side: g2.lado, front: -1 }]);
  muro('z', W3z, -RX, RX, RH, [{ kind: 'grade', uc: g3.u, hw: g3.hw, top: g3.arco, side: g3.lado, front: 1 }]);

  // ══ AS GRADES, A JANELA E AS PLACAS ══
  const GC = makeGate(kit, ctx, B, M, { z: GD.GC.c, hw: GD.GC.hw, top: 2.2, rise: 2.05, cwSide: 1, cwY: 1.95 });
  const G1 = makeGate(kit, ctx, B, M, { x: g1.u, z: g1.c, hw: g1.hw, top: 2.2, rise: 2.05, cwSide: g1.lado as 1 | -1 });
  const G2 = makeGate(kit, ctx, B, M, { x: g2.c, z: g2.u, hw: g2.hw, top: 2.2, rise: 2.05, cwSide: g2.lado as 1 | -1, axis: 'x' });
  const G3 = makeGate(kit, ctx, B, M, { x: g3.u, z: g3.c, hw: g3.hw, top: 2.2, rise: 2.05, cwSide: g3.lado as 1 | -1 });
  const grade: Record<GradeId, Gate> = { GC, G1, G2, G3 };
  const gates: Gate[] = [GC, G1, G2, G3];
  const janela = makeJanela(kit, B, M, J.x, J.z, J.hw, J.baixo, J.alto);
  const placa: Record<string, Plate & { boxes: Box[] }> = {};
  for (const p of SALA.placas) {
    placa[p.id] = makePlate(kit, ctx, { x: p.x, z: p.z });
    boxes.push(...placa[p.id].boxes);
  }
  const plates = Object.values(placa);
  // as orelhas nas bordas das placas (o olhal chumbado na moldura), viradas para onde a corrente sai
  const ear = (x: number, z: number, rotY: number) => {
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 4, 8), M.iron);
    eye.position.set(x, 0.07, z);
    eye.rotation.y = rotY;
    B.add(eye);
    B.add(placed(new THREE.BoxGeometry(0.14, 0.03, 0.1), M.ironDark, x, 0.085, z));
  };

  // ══ AS SOLEIRAS (o par): uma placa de ferro estreita no pé de cada arco do par, do lado de fora do nicho; a grade fechada pisa nela (as barras de
  // fora do arco caem em cima) e ela afunda 3 cm. Não é lugar de dado (estreita, rente à ombreira): só a grade pesa nela ══
  // (a arte, §171.1) A soleira lê como peça da grade, não como placa: ferro (a placa do dado é pedra lavrada de 1,4 m), estreita, num CAIXILHO de
  // ferro chumbado no chão do arco, com quatro rebites e um vão escuro em volta que aparece quando ela afunda. Em cima dela, a SAPATA: o pé de ferro
  // grosso das duas barras de fora, que sobe e desce com a grade e pisa na soleira. Onde a corrente da soleira sai do arco, uma GUIA de ferro na
  // quina da ombreira (a corrente passa por baixo dela e sobe pela parede).
  const solM = new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xb8c2d0 });
  const soleira = (id: 'G1' | 'G3') => {
    const g = GD[id];
    const u = g.u - g.lado * (g.hw - 0.13);
    const m = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.2), solM);
    plate.position.y = -0.008;
    m.add(plate);
    for (const [dx, dz] of [[-0.09, -0.07], [0.09, -0.07], [-0.09, 0.07], [0.09, 0.07]]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.03), M.ironDark);
      r.position.set(dx, 0.016, dz);
      m.add(r);
    }
    m.position.set(u, 0, g.c);
    kit.group.add(m);
    const pit = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.22), new THREE.MeshBasicMaterial({ color: 0x050606 }));
    pit.rotation.x = -Math.PI / 2;
    pit.position.set(u, -0.03, g.c);
    kit.group.add(pit);
    // o caixilho (parado, rente ao chão)
    for (const [w, d, dx, dz] of [[0.34, 0.04, 0, -0.13], [0.34, 0.04, 0, 0.13], [0.04, 0.22, -0.15, 0], [0.04, 0.22, 0.15, 0]] as const)
      B.add(placed(new THREE.BoxGeometry(w, 0.018, d), M.ironDark, u + dx, 0.009, g.c + dz));
    // a sapata: o pé das duas barras de fora (anda com a grade; `apply` a move)
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.07, 0.085), M.ironDark);
    shoe.castShadow = true;
    kit.group.add(shoe);
    const shoeBox: Box = { min: V(u - 0.125, 0, g.c - 0.043), max: V(u + 0.125, 0.07, g.c + 0.043) };
    boxes.push(shoeBox);
    // a guia na quina da ombreira, do lado de A (por onde a corrente sai do arco)
    const uo = g.u - g.lado * (g.hw + 0.16);
    const aS = id === 'G1' ? -1 : 1; // (o lado de A: atrás do muro 1, na frente do muro 3)
    const gz = g.c + aS * 0.275;
    B.add(placed(new THREE.BoxGeometry(0.34, 0.09, 0.05), M.ironDark, uo - g.lado * 0.05, 0.065, gz));
    boxes.push({ min: V(uo - g.lado * 0.05 - 0.17, 0, gz - 0.025), max: V(uo - g.lado * 0.05 + 0.17, 0.11, gz + 0.025) });
    return { m, u, k: 0, shoe, shoeBox, c: g.c };
  };
  const sol = { G1: soleira('G1'), G3: soleira('G3') };

  // ══ AS CORRENTES (de cada placa, ou soleira, até o contrapeso da grade dela) ══
  const chains: ReturnType<typeof runningChain>[] = [];
  const xTops: [THREE.Vector3, THREE.Vector3][] = []; // (os dois trechos do teto que fazem o X: a cruzeta e o lampião vão no cruzamento)
  {
    // corredor: pC -> GC, pelo chão até a parede da direita, sobe, volta por cima do muro de GC (no rebaixo sobre o nicho) e desce ao contrapeso
    const c = GC.cwTop();
    const P_C = pl('pC');
    chains.push(runningChain(kit, B, M, [V(0.8, 0.05, P_C.z), V(CX - 0.07, 0.05, P_C.z - 0.25), V(CX - 0.07, YC, P_C.z - 0.25), V(c.x, YC, c.z)], GC));
    ear(0.8, P_C.z, Math.PI / 2);
    // Pd (em A) -> G1: da borda da frente, pelo chão até o pé do muro 1, sobe pela face de A, passa por cima do muro e desce ao contrapeso de G1 (do
    // lado de E, à vista de quem entra)
    const c1 = G1.cwTop();
    const pd = pl('Pd');
    chains.push(runningChain(kit, B, M, [V(pd.x + 0.45, 0.05, pd.z + 0.75), V(c1.x + 0.2, 0.05, W1z - WT - 0.03), V(c1.x + 0.2, 3.5, W1z - WT - 0.03), V(c1.x + 0.08, 3.5, c1.z)], G1));
    ear(pd.x + 0.45, pd.z + 0.75, 0);
    // a soleira de G3 -> G1: pelo chão até fora da ombreira, sobe pela face de A do muro do fundo e cruza o teto de A até o contrapeso de G1 (por
    // cima do muro 1); a soleira de G1 -> G3 sobe pela face de A do muro 1 e cruza o teto de A até o contrapeso de G3: as duas fazem o X
    const s3 = sol.G3;
    const xs3 = g3.u - g3.lado * (g3.hw + 0.3);
    chains.push(runningChain(kit, B, M, [V(s3.u, 0.03, W3z + 0.12), V(xs3, 0.04, W3z + WT + 0.03), V(xs3, 3.62, W3z + WT + 0.03), V(c1.x - 0.08, 3.62, c1.z)], G1));
    const c3 = G3.cwTop();
    const s1 = sol.G1;
    const xs1 = g1.u - g1.lado * (g1.hw + 0.3);
    chains.push(runningChain(kit, B, M, [V(s1.u, 0.03, W1z - 0.12), V(xs1, 0.04, W1z - WT - 0.03), V(xs1, 3.8, W1z - WT - 0.03), V(c3.x - 0.08, 3.8, c3.z)], G3));
    xTops.push([V(xs3, 3.62, W3z + WT + 0.03), V(c1.x - 0.08, 3.62, c1.z)], [V(xs1, 3.8, W1z - WT - 0.03), V(c3.x - 0.08, 3.8, c3.z)]);
    // Pc (na galeria B, rente à janela) -> G3: sobe pela parede da direita e cruza o teto, por cima do muro 2 e de A, até o contrapeso de G3
    const pc = pl('Pc');
    chains.push(runningChain(kit, B, M, [V(pc.x + 0.72, 0.05, pc.z), V(RX - 0.05, 0.05, pc.z), V(RX - 0.05, 3.52, pc.z), V(c3.x + 0.08, 3.52, c3.z)], G3));
    ear(pc.x + 0.72, pc.z, Math.PI / 2);
    // Pa (no salão) -> G2: pelo chão até o pé do muro 1, sobe pela face de E, passa por cima do muro, corre por cima do muro 2 e desce ao contrapeso
    // de G2 (do lado de A, no nicho para o fundo)
    const c2 = G2.cwTop();
    const pa = pl('Pa');
    chains.push(runningChain(kit, B, M, [V(pa.x, 0.05, pa.z - 0.75), V(W2x + 0.15, 0.05, W1z + WT + 0.03), V(W2x + 0.15, 3.7, W1z + WT + 0.03), V(W2x, 3.7, W1z - WT), V(W2x, 3.7, c2.z), V(c2.x + 0.08, 3.7, c2.z)], G2));
    ear(pa.x, pa.z - 0.75, 0);
    // Pb (no fundo da galeria) -> G2: sobe pelo muro do fundo e cruza o teto por cima do muro 2 até o contrapeso de G2
    const pb = pl('Pb');
    chains.push(runningChain(kit, B, M, [V(pb.x, 0.05, pb.z - 0.75), V(pb.x, 0.05, W3z + WT + 0.03), V(pb.x, 3.65, W3z + WT + 0.03), V(c2.x - 0.08, 3.65, c2.z)], G2));
    ear(pb.x, pb.z - 0.75, 0);
  }

  // ══ O X DAS SOLEIRAS (a arte, §171.1): a CRUZETA ══
  // No cruzamento das duas correntes das soleiras, no teto de A, a ferragem que a Casa pôs para elas não se tocarem: a chapa no teto, a barra que
  // desce ao lado do cruzamento e um olhal em cada corrente (a 3,8 m e a 3,62 m). Os olhais são de ferro GASTO, claro, polido pelas correntes que
  // correm dentro deles: pegam a luz da tocha de A (que sobe para a altura do X, na parede da esquerda) e o cruzamento brilha por igual nas duas
  // correntes. Sem chama nova no meio da sala: vista de E pelo arco de G1, uma chama ali ficava colada na frase de G3. A luz mostra a ligação, não o
  // caminho (Pd e as soleiras continuam com a mesma luz de antes).
  let xCross = V(-2.07, 3.62, -14.84);
  {
    const [[a0, a1], [b0, b1]] = xTops;
    const dA = a1.clone().sub(a0);
    const dB = b1.clone().sub(b0);
    const den = dA.x * dB.z - dA.z * dB.x;
    const t = ((b0.x - a0.x) * dB.z - (b0.z - a0.z) * dB.x) / den;
    const X = (xCross = a0.clone().addScaledVector(dA, t));
    const uA = dA.clone().setY(0).normalize();
    const uB = dB.clone().setY(0).normalize();
    const bis = uA.clone().add(uB).normalize(); // (a barra fica na bissetriz, à mesma distância das duas correntes)
    const S = X.clone().addScaledVector(bis, 0.18);
    const LOW = 3.54;
    const wornM = new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xf4f7ff, emissive: 0x2a2c30 });
    B.add(placed(new THREE.BoxGeometry(0.36, 0.04, 0.36), M.ironDark, S.x, RH - 0.02, S.z));
    B.add(placed(new THREE.BoxGeometry(0.07, RH - LOW, 0.07), M.iron, S.x, (RH + LOW) / 2, S.z));
    for (const [y, u] of [[3.8, uB], [3.62, uA]] as const) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, 4, 10), wornM);
      ring.position.set(X.x, y, X.z);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), u);
      B.add(ring);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.05), M.ironDark);
      arm.position.copy(X).addScaledVector(bis, 0.125).setY(y);
      arm.lookAt(S.x, y, S.z);
      B.add(arm);
    }
    boxes.push({ min: V(Math.min(X.x, S.x) - 0.12, 3.5, Math.min(X.z, S.z) - 0.12), max: V(Math.max(X.x, S.x) + 0.12, RH, Math.max(X.z, S.z) + 0.12) });
    // a luz da tocha no teto, até o X (o brilho falso: quando a tocha está sem luz de verdade, de longe, o cruzamento não some no escuro)
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.2),
      new THREE.MeshBasicMaterial({ map: lightPoolTexture(), color: 0xffc070, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    );
    glow.rotation.x = Math.PI / 2;
    glow.position.set(X.x - 0.75, RH - 0.01, X.z);
    glow.renderOrder = 2;
    kit.group.add(glow);
  }

  // ══ A FRASE (sobre o arco do corredor e sobre o de G3): «PLACA ABRIR PORTA CONFIRMADO», palavra por palavra, com o efeito ══
  // PLACA acende quando a placa da grade afunda (em G3: Pc, ou a soleira de G1, que a segura); ABRIR quando a grade começa a subir; PORTA e
  // CONFIRMADO quando ela chega em cima.
  const words = ['placa', 'abrir', 'porta', 'conf'];
  const phrase = (xc: number, z: number, y: number, size: number) =>
    words.map((w, i) => {
      const ins = kit.inscribe({ words: [w], x: xc + (i - 1.5) * size * 1.65, y, z: z + 0.21, nx: 0, nz: 1, size, age: 0.25, seed: 70 + i + Math.round(z) });
      return makeBurnLine(kit, ins, { size });
    });
  const phC = phrase(0, GD.GC.c, ARCH_C + 0.42, 0.26);
  const ph3 = phrase(g3.u, W3z, g3.arco + 0.55, 0.3);

  // ══ VERGA E PILAR (o capítulo 2: o peso à vista) ══
  // duas vigas de pedra lavrada correndo o salão pelo teto, de parede a parede, sobre os pilares encostados nas paredes e as mísulas; a da esquerda
  // rachou no vão longo e levou o estribo
  const PIER_Z = [-10.6, -18.9];
  for (const s of [-1, 1]) {
    boxes.push(stoneBeam(kit, B, M, [s * BEAM_X, ZC - TW], [s * BEAM_X, Z0], BEAM_Y, { h: RH - BEAM_Y, w: 0.6, cracks: s < 0 ? [0.5] : [] }));
    corbel(B, M, s * BEAM_X, BEAM_Y, ZC - TW, 0, -1, 0.8);
    corbel(B, M, s * BEAM_X, BEAM_Y, Z0, 0, 1, 0.8);
    for (const z of PIER_Z) {
      const p = pier(kit, B, M, s * (RX - 0.22), z, 0, BEAM_Y, { w: 1.0, band: s > 0 && z === PIER_Z[1] ? 1.6 : undefined });
      boxes.push(p.box, p.foot);
      // (a cinta de ferro e os rebites saem uns centímetros do fuste: o dado bate neles também; §171.1)
      if (s > 0 && z === PIER_Z[1]) boxes.push({ min: V(s * (RX - 0.22) - 0.54, 1.5, z - 0.54), max: V(s * (RX - 0.22) + 0.54, 1.7, z + 0.54) });
      rects.push([p.rect[0], p.rect[1], p.rect[2], p.rect[3]]);
    }
  }
  // o corredor: duas vergas atravessadas, de parede a parede, sobre mísulas (a do meio fica atrás da placa, longe da corrente)
  for (const z of [-0.7, -6.6]) {
    B.stone(2 * CX, 0.3, 0.5, M.dressed, 0, CH - 0.15, z);
    for (const s of [-1, 1]) corbel(B, M, s * CX, CH - 0.3, z, -s, 0, 0.5);
  }

  // ══ A LUZ (tochas nas paredes, longe das frases; o ferro e as placas pegam luz) ══
  const TL = 30;
  const torches: [number, number, number, number, number, number, number?][] = [
    [-CX + 0.05, 1.9, 0.4, 1, 0, 0.4],
    [-CX + 0.05, 1.9, -5.0, 1, 0, 1.3], // (acende a placa do corredor, atrás da grade)
    [-RX + 0.05, 2.1, -9.6, 1, 0, 2.2], // (o salão de entrada)
    [1.75, 2.15, W1z + WT + 0.02, 0, 1, 2.8, WALL_H], // (no muro 1, entre o nicho de G1 e a janela)
    [-RX + 0.05, 2.35, xCross.z, 1, 0, 3.1], // (A: Pd, as soleiras e, mais alta, o X das correntes no teto; §171.1)
    [RX - 0.05, 2.1, -14.6, -1, 0, 3.6], // (a galeria: Pc)
    [2.3, 2.1, W3z + WT + 0.02, 0, 1, 4.2], // (o fundo da galeria, no muro do fundo: Pb; de E, pela janela, é o ponto de luz no fim de B; §171.1)
    [-RX + 0.05, 2.1, -20.1, 1, 0, 4.0],
    [RX - 0.05, 2.1, -19.7, -1, 0, 4.8],
  ];
  for (const [x, y, z, nx, nz, ph, wallTop] of torches) {
    kit.torch(x, y, z, nx, nz, ph, 0xff9a3c, TL);
    kit.soot(x, y + 0.5, z, nx, nz, 0.6, Math.min(0.9, (wallTop ?? (z > ZC ? CH : RH)) - y - 0.55));
  }

  // ══ O DESGASTE (a água do capítulo, com causa) ══
  tideLine(kit, -RX, ZC - TW, -RX, -16.0, 0, 1, 0, 0.75);
  tideLine(kit, RX, -15.4, RX, Z0, 0, -1, 0, 0.6);
  tideLine(kit, -CX, -1.5, -CX, ZC, 0, 1, 0, 0.4);
  tideLine(kit, CX, -6.2, CX, ZC, 0, -1, 0, 0.45);
  seep(kit, -RX, RH - 0.05, -16.0, 1, 0, 3.0, 0.5);
  seep(kit, RX, RH - 0.05, -12.8, -1, 0, 2.6, 0.5);
  seep(kit, CX, CH - 0.05, -2.2, -1, 0, 2.2, 0.45);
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

  // ══ A LÓGICA ══
  // O par: `par` é a grade do par que está aberta (G1 ou G3). Muda só quando o dado de Peso PARA numa placa de uma grade do par (Pd → G1, Pc → G3) e
  // fica como ficou quando o dado sai (a soleira da outra, fechada, segura). G2 e GC só ficam abertas com o dado na placa delas. Resolvida (o
  // jogador passou de G3 com ela aberta), a Casa deixa todas abertas (a volta fica livre).
  const PAR = SALA.par.grades as ['G1', 'G3'];
  let par: 'G1' | 'G3' = SALA.par.inicio as 'G1' | 'G3';
  let solved = false;
  // (som, DESIGN.md §180) a grade do par que acabou de pousar na soleira dela: o ferro na chapa (o recomeçar põe as grades no lugar sem som)
  const naSoleira = { G1: false, G3: false };
  const abreDa = (g: GradeId) => SALA.placas.filter((p) => p.abre === g).map((p) => placa[p.id]);
  const poeInicio = () => {
    solved = false;
    par = SALA.par.inicio as 'G1' | 'G3';
    for (const p of plates) p.reset();
    for (const id of Object.keys(grade) as GradeId[]) {
      const k = id === par ? 1 : 0;
      grade[id].open = k;
      grade[id].set(k);
    }
    for (const id of PAR) naSoleira[id] = grade[id].k < 0.04;
    for (const lines of [phC, ph3]) for (const l of lines) l.set(false);
  };
  poeInicio();
  const apply = (dt: number, t: number) => {
    for (const p of plates) p.update(dt);
    for (const g of PAR) if (abreDa(g).some((p) => p.down)) par = g;
    for (const id of Object.keys(grade) as GradeId[]) {
      const viaPlaca = abreDa(id).some((p) => p.down);
      grade[id].open = solved || (PAR.includes(id as 'G1' | 'G3') ? par === id : viaPlaca) ? 1 : 0;
    }
    for (const g of gates) g.update(dt);
    // as soleiras: afundam com a grade delas fechada (as barras de fora em cima)
    for (const id of PAR) {
      const s = sol[id];
      const pisa = grade[id].k < 0.04;
      if (pisa && !naSoleira[id]) ctx.sfx('gateSill');
      naSoleira[id] = pisa;
      s.k += ((pisa ? 1 : 0) - s.k) * Math.min(1, dt * 12);
      s.m.position.y = 0.0 - 0.03 * s.k;
      // a sapata anda com a grade (a mesma curva do `makeGate`) e, embaixo, desce junto com a soleira que ela pisa
      const k = grade[id].k;
      const y0 = 2.05 * k * k * (3 - 2 * k) - 0.018 * s.k;
      s.shoe.position.set(s.u, y0 + 0.035, s.c);
      s.shoeBox.min.y = y0;
      s.shoeBox.max.y = y0 + 0.07;
    }
    for (const c of chains) c.update();
    // as frases: PLACA com a placa que segura a grade (no corredor, pC; em G3, Pc ou a soleira de G1), ABRIR com a grade subindo, PORTA e CONFIRMADO
    // com ela em cima
    const placaC = placa.pC.down;
    const placa3 = placa.Pc.down || sol.G1.k > 0.5;
    for (const [lines, down, g] of [[phC, placaC, GC], [ph3, placa3, G3]] as [BurnLine[], boolean, Gate][]) {
      lines[0].set(down);
      lines[1].set(g.k > 0.25);
      lines[2].set(g.k > 0.95);
      lines[3].set(g.k > 0.95);
      for (const l of lines) l.update(dt, t);
    }
    // resolvida: o jogador passou de G3 aberta, para o lado da porta
    if (!solved && G3.k > 0.95 && ctx.player.pos.z < W3z - WT - 0.4) {
      solved = true;
      ctx.sfx('piece');
    }
  };

  const estado = () => ({
    par,
    solved,
    placas: SALA.placas.map((p) => (placa[p.id].down ? 1 : 0)).join(''),
    grades: (Object.keys(grade) as GradeId[]).map((id) => `${id}:${grade[id].open}`).join(' '),
  });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c2placa = () => ({
      ...estado(),
      k: Object.fromEntries((Object.keys(grade) as GradeId[]).map((id) => [id, +grade[id].k.toFixed(2)])),
      down: Object.fromEntries(SALA.placas.map((p) => [p.id, placa[p.id].down])),
      soleiras: { G1: +sol.G1.k.toFixed(2), G3: +sol.G3.k.toFixed(2) },
      chains: chains.map((c) => +c.travel().toFixed(2)),
      sala: SALA,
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
    boxes: [...boxes, ...kit.boxes, ...gates.flatMap((g) => g.boxes), janela.box],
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
    // (L3, DESIGN.md §159) a sala não tem julgamento (é de espaço e ninguém fica preso: §171), mas cumpre o contrato: o recomeçar põe tudo como no
    // começo (as placas em cima, G3 aberta e as outras fechadas, as frases apagadas); é o mesmo que «Reiniciar a sala» (a sala não tem segredo)
    recomecar() {
      poeInicio();
    },
    estado,
    reset() {
      poeInicio();
    },
    skip() {
      solved = true;
      for (const g of gates) {
        g.open = 1;
        g.set(1);
      }
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// ── A JANELA GRADEADA (no muro 1, entre o salão e a galeria B): as mesmas barras e o mesmo POSTIGO das grades, mas fixa (não sobe, não tem
// contrapeso). A mira só passa pelo postigo (as superfícies de mira invisíveis no resto, como na grade); o dado arremessado bate no ferro todo
// (a caixa do dado cobre a janela inteira, postigo inclusive): por ela só se POSICIONA ──
function makeJanela(kit: Kit, B: Batch, M: PesoMats, x: number, z: number, hw: number, bot: number, top: number) {
  const { PW, P0, P1 } = SALA.postigo;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  kit.group.add(g);
  const n = Math.round((2 * hw) / 0.2);
  for (let i = 0; i <= n; i++) {
    const bx = -hw + 0.04 + ((2 * hw - 0.08) * i) / n;
    const segs: [number, number][] = Math.abs(bx) < PW - 0.02 ? [[bot, P0], [P1, top]] : [[bot, top]];
    for (const [a, b] of segs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, b - a, 0.035), M.iron);
      m.position.set(bx, (a + b) / 2, 0);
      g.add(m);
      kit.surfaces.push(m);
    }
  }
  for (const yy of [P0, P1]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(2 * PW + 0.08, 0.05, 0.06), M.ironDark);
    m.position.set(0, yy, 0);
    g.add(m);
    kit.surfaces.push(m);
  }
  for (const sx of [-1, 1]) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.05, P1 - P0 + 0.05, 0.09), M.ironDark);
    j.position.set(sx * (PW + 0.005), (P0 + P1) / 2, 0);
    g.add(j);
  }
  const worn = new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xf4f7ff });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2 * PW + 0.12, 0.035, 0.2), M.ironDark);
  sill.position.set(0, P0 - 0.03, 0);
  g.add(sill);
  const wear = new THREE.Mesh(new THREE.BoxGeometry(2 * PW - 0.12, 0.006, 0.2), worn);
  wear.position.set(0, P0 - 0.009, 0);
  g.add(wear);
  B.add(placed(new THREE.BoxGeometry(2 * hw, 0.06, 0.08), M.ironDark, x, top - 0.03, z));
  B.add(placed(new THREE.BoxGeometry(2 * hw, 0.06, 0.08), M.ironDark, x, bot + 0.03, z));
  // a mira: o vão inteiro, menos o postigo
  const aimM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const panel = (x0: number, x1: number, y0: number, y1: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), aimM);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    m.visible = false;
    m.userData.aimOnly = true;
    g.add(m);
    kit.surfaces.push(m);
  };
  panel(-hw, -PW, bot, top);
  panel(PW, hw, bot, top);
  panel(-PW, PW, bot, P0 + 0.025);
  panel(-PW, PW, P1 - 0.025, top);
  const box: Box = { min: new THREE.Vector3(x - hw, bot, z - 0.07), max: new THREE.Vector3(x + hw, top, z + 0.07) };
  return { box };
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
  // (a corrente que corre fica fora da colisão: ela anda deitada no chão e rente às paredes e passa por cima dos muros; a pedra embaixo dela segura
  // o dado. As rodas do chão, sim, são sólidas. DESIGN.md §124)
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
