// CAPÍTULO 5 · SALA 1 · PEDRA MOLHADA (docs/cap5/puzzles.md §1; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_pedramolhada.mjs`).
// A 1ª introdução do DESLIZAR (a face 5, ENTÃO): o dado passa por baixo da grade e desenha no chão a ordem em que a luz vai correr.
// O LUGAR: uma sala molhada cortada por uma GRADE de parede a parede, com 60 cm de fresta. Do lado da entrada, só a alavanca; do outro, faixas de
// pedra polida entre braseiros com número, e um que já arde. No portão: «BRASA 3 ENTÃO BRASA 5 ENTÃO BRASA 1 CONFIRMADO».
// A SOLUÇÃO: do pé da alavanca, empurrar o dado: L, N, B3, m2, m6, m5, m3, B5, m1, B1; puxar a alavanca; «Tentar abrir» o portão.
// O JULGAMENTO: a história que a luz contou (os braseiros que acenderam desde a alavanca) tem de ser 3, 5, 1, nesta ordem e só eles. Senão, a recusa.
// O FOGO NÃO SERVE AQUI: os braseiros não têm encaixe para o dado, e a grade recebe a mira de quem o posiciona: só a luz da alavanca os acende.
// A ARTE (c5arte.ts, DESIGN.md §283): o vestíbulo molhado. A água da cidade entra junto, por um sulco; perto da entrada a pedra ainda tem blocos, e do outro
// lado da grade já é rocha gasta. O subtítulo é o do `narrador` (docs/cap5/textos.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { aguaQual, gotejo, superficie } from '../agua';
import { Batch } from '../peso';
import { makeBrazier, type Brazier } from '../brazier';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { c4Mats, solido } from './c4kit';
import { stairs, stairsX } from './shell';
import { Vida, TOM } from './c4vida';
import { AGUA5, andaLuz5, calhaDosEcos, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { alavanca, historia, olhaPara, polidoDe } from './c5kit';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 37,5 + x e y = 70 + z (src/scene/planta_cap5.json). y 0 = o chão (-99).
const SALA = {
  "sala": "Pedra Molhada",
  "planta": {"nivel": -99, "largura": 15, "comprimento": 16, "teto": 7},
  "caixa": {"X0": -7.5, "X1": 7.5, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [37.5, 70.0], "nota": "x do mundo = 37,5 + x; y do mundo = 70 + z (planta_cap5.py: a sala 1 em x 30 a 45, y 54 a 70)", "entrada": {"parede": "N", "x": -2.5, "de": "o cais da cidade; entra-se a -98, num patamar 1 m acima do chão"}, "saida": {"parede": "E", "z": -4.0, "para": "a s2 (a -99)"}, "atalho": {"parede": "S", "x": 5.5, "y": -2.5, "de": "a beira, s4 (a -101,5): reservado, fechado até a s4 existir"}},
  "larg": 0.9,
  "R": 0.22,
  "grade": {"z": -9.0, "fresta": 0.6, "alto": 3.1, "portao": [-6.45, -4.85]},
  "patamar": {"rect": [-4.0, -16.0, -1.0, -14.5], "y": 1.0, "degraus": {"zLow": -13.3, "n": 4}},
  "sulco": [[-7.3, -16.0, -6.8, -0.8], [-7.3, -1.3, -1.0, -0.8]],
  "poco": {"rect": [0.6, -1.5, 6.8, 0.0], "y": -2.5, "degraus": {"xLow": 4.1, "xHigh": 0.6, "n": 9}, "nota": "a escada do atalho, para o leste; fechada em volta até a s4 existir"},
  "fonte": "L",
  "alavanca": [-2.85, -11.0],
  "acesas": ["X"],
  "ordem": ["B3", "B5", "B1"],
  "frase": ["brasa", "n3", "seguir", "brasa", "n5", "seguir", "brasa", "n1", "conf"],
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [-2, -11], "o_que_e": "o pé da alavanca (uma vez só: ela desce e trava)"},
    {"id": "N", "tipo": "marco", "p": [2, -11]},
    {"id": "B1", "tipo": "estado", "p": [-2, -7], "n": "n1", "braseiro": [-1.2, -7.8]},
    {"id": "B3", "tipo": "estado", "p": [2, -7], "n": "n3", "braseiro": [2.8, -7.8]},
    {"id": "X", "tipo": "estado", "p": [2, -5], "braseiro": [2.8, -5.8], "o_que_e": "o braseiro que já arde (sem nome)"},
    {"id": "B5", "tipo": "estado", "p": [-4, -5], "n": "n5", "braseiro": [-3.2, -5.8]},
    {"id": "B4", "tipo": "estado", "p": [-4, -3], "n": "n4", "braseiro": [-3.2, -2.2]},
    {"id": "B2", "tipo": "estado", "p": [2, -3], "n": "n2", "braseiro": [2.8, -2.2]},
    {"id": "m1", "tipo": "marco", "p": [-4, -7]},
    {"id": "m2", "tipo": "marco", "p": [0, -7]},
    {"id": "m3", "tipo": "marco", "p": [-2, -5]},
    {"id": "m4", "tipo": "marco", "p": [4, -5]},
    {"id": "m5", "tipo": "marco", "p": [-2, -3]},
    {"id": "m6", "tipo": "marco", "p": [0, -3]},
    {"id": "B0", "tipo": "estado", "p": [4, -3], "n": "n0", "braseiro": [4.8, -2.2]}
  ],
  "faixas": [["L", "N"], ["L", "B1"], ["N", "B3"], ["m1", "B1"], ["m1", "B5"], ["B1", "m3"], ["B5", "m3"], ["m3", "X"], ["m3", "m5"], ["B4", "m5"], ["m5", "m6"], ["m2", "B3"], ["m2", "m6"], ["B3", "X"], ["X", "m4"], ["m4", "B0"], ["B2", "B0"], ["m6", "B2"], ["m2", "B1"], ["B5", "B4"]],
  "solidos": [[-7.5, 0.6, -9.08, 7.5, 7, -8.92], [-3.05, 0, -11.2, -2.65, 1.2, -10.8]],
  "solucao": [["L", "N", "B3", "m2", "m6", "m5", "m3", "B5", "m1", "B1"]],
  "custo": {"empurrao": 3.5, "montar": 10, "julgar": 12, "pensar": 7}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const G = SALA.grade;
const [GX0, GX1] = G.portao;
const SOBE = 2.5; // quanto o portão sobe
type PS = { id: string; tipo: 'estado' | 'instante' | 'marco'; p: number[]; n?: string; braseiro?: number[] };
const PARADAS = SALA.paradas as PS[];

export function buildC5PedraMolhada(ctx: Ctx): Room {
  const M = c4Mats();
  comeca5();
  const kit = new Kit(TEMA5);
  kit.brasasJuntas = true;
  const U = luz5({ agua: SALA.sulco });
  const ROCHA = rocha5(U, { lavra: [-13.5, -7] }); // (em blocos perto da cidade; gasta e lisa do outro lado da grade)
  const PRANCHA = [0x8a7058, 0x74604e].map((color) => new THREE.MeshLambertMaterial({ color, emissive: 0x14110f }));
  const TRAVE = new THREE.MeshLambertMaterial({ color: 0x4a3a34, emissive: 0x0a0809 });
  const LISA = rocha5(U, { claro: 1.5, brilho: 1.5, sulcos: 0 });
  const ESCURA = rocha5(U, { claro: 0.62, brilho: 0.6, sulcos: 0 }); // (o fundo da frase e dos números: a cal se lê nela mesmo com a tocha ao lado)
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x4c4856, emissive: 0x07060a });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO (com a boca da escada do atalho), O TETO E AS PAREDES ══
  const [px0, pz0, px1] = SALA.poco.rect;
  const PY = SALA.poco.y;
  kit.add(pisoCom(SALA.caixa, [...SALA.sulco, SALA.poco.rect], chao5(U, SALA.caixa, { paradas: PARADAS, faixas: SALA.faixas, larg: SALA.larg, lajeado: [-15, -7.5], molhado: SALA.sulco, seed: 5101 })));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), ROCHA);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  // o sul, com o vão do atalho (da s4) no fundo do poço: ele fica inteiro abaixo do chão, e daqui de cima a parede é uma só
  {
    const [a, b, y] = [5.5 - 0.75, 5.5 + 0.75, PY + 2.3];
    solido(B, ROCHA, boxes, [], X0, PY, Z1, a, H, Z1 + 0.6);
    solido(B, ROCHA, boxes, [], b, PY, Z1, X1, H, Z1 + 0.6);
    solido(B, ROCHA, boxes, [], a, y, Z1, b, H, Z1 + 0.6);
    rects.push([X0, Z1, a, Z1 + 0.6], [b, Z1, X1, Z1 + 0.6], [a, Z1, b, Z1 + 0.6, H, y]);
  }
  solido(B, ROCHA, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS2 = !!planPlace('Escorregão'); // i18n-ok (chave da planta: sem a s2, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS2, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });

  // ══ O PATAMAR e os degraus (para o sul) ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const zb = DEG.zLow - k * dp;
    const top = ((k + 1) * PAT.y) / DEG.n;
    rects.push([PAT.x0, zb - dp, PAT.x0 + 0.08, zb, top], [PAT.x1 - 0.08, zb - dp, PAT.x1, zb, top]);
  }

  // ══ O ATALHO (da beira, s4): uma escada debaixo de uma TAMPA, que só se levanta por baixo (o marco `atalho5`; a ligação `atalho-cap5`) ══
  const EP = SALA.poco.degraus;
  const edp = (EP.xLow - EP.xHigh) / EP.n;
  const [T0, T1] = [0.3, 0.38];
  const DOBRA = { y: T0, z: pz0 + 0.12 }; // (o eixo da tampa: a borda do norte)
  const tampa = new THREE.Group();
  tampa.position.set(0, DOBRA.y, DOBRA.z);
  kit.group.add(tampa);
  const caixaTampa: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  boxes.push(caixaTampa);
  {
    // o poço: o fundo, as três paredes e os degraus (sobem para o oeste)
    solido(B, ROCHA, boxes, [], px0 - 0.3, PY - 0.3, pz0 - 0.3, px1 + 0.3, PY, Z1);
    solido(B, ROCHA, boxes, [], px0, PY, pz0 - 0.3, px1, -0.02, pz0);
    solido(B, ROCHA, boxes, [], px1, PY, pz0 - 0.3, px1 + 0.3, -0.02, Z1);
    boxes.push(...stairsX(kit, { z0: pz0, z1: Z1, xLow: EP.xLow, xHigh: EP.xHigh, yLow: PY, yHigh: 0, n: EP.n }));
    rects.push([px0, pz0 - 0.3, px1, pz0 + 0.2], [px1 - 0.2, pz0, px1 + 0.3, Z1]); // (a gola: não se cai no poço pelos lados)
    // a gola de pedra gasta (o lado do oeste é a soleira por onde se sai)
    solido(B, LISA, boxes, [], px0, 0, pz0, px1, T0, pz0 + 0.2);
    solido(B, LISA, boxes, [], px1 - 0.2, 0, pz0 + 0.2, px1, T0, Z1);
    // a tampa: as quatro folhas de prancha com as cintas de ferro, e a tranca atravessada por cima, presa em seis grampos (levanta-se inteira)
    const L0 = new Batch();
    const poe = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => L0.stone(w, h, d, m, x, y - DOBRA.y, z - DOBRA.z);
    const [fx0, fx1, fz0, fz1] = [px0 + 0.02, px1 - 0.22, pz0 + 0.22, Z1 - 0.02];
    const L = (fx1 - fx0) / 4;
    for (let f = 0; f < 4; f++) {
      const a = fx0 + f * L + 0.02;
      const n = 6;
      const w = (L - 0.04) / n;
      for (let k = 0; k < n; k++) poe(w - 0.018, 0.07, fz1 - fz0 - 0.01 * ((k * 7 + f) % 3), PRANCHA[(k + f) % 2], a + (k + 0.5) * w, T1 - 0.035 - 0.006 * ((k * 5 + f * 3) % 3), (fz0 + fz1) / 2);
      for (const z of [fz0 + 0.2, fz1 - 0.26]) {
        poe(L - 0.1, 0.025, 0.09, FERRO, a + L / 2 - 0.02, T1 + 0.008, z);
        for (let k = 0; k < 4; k++) poe(0.05, 0.03, 0.05, FERRO, a + 0.12 + (k * (L - 0.28)) / 3, T1 + 0.025, z);
      }
    }
    const zt = (fz0 + fz1) / 2;
    poe(fx1 - fx0 - 0.04, 0.1, 0.1, FERRO, (fx0 + fx1) / 2, T1 + 0.09, zt);
    for (let k = 0; k < 6; k++) {
      const x = fx0 + 0.25 + (k * (fx1 - fx0 - 0.5)) / 5;
      for (const d of [-0.085, 0.085]) poe(0.06, 0.18, 0.04, FERRO, x, T1 + 0.09, zt + d);
      poe(0.06, 0.04, 0.21, FERRO, x, T1 + 0.18, zt);
    }
    // (a testa da tampa no lado da soleira: fecha a altura da gola, e sobe com ela)
    poe(0.1, T0 - 0.02, fz1 - fz0, PRANCHA[0], px0 + 0.07, T0 / 2, (fz0 + fz1) / 2);
    // POR BAIXO (quem vem da beira só vê este lado): as duas travessas e a escora que prendem as pranchas, na madeira escura de quem nunca viu fogo
    const zz = [fz0 + 0.22, fz1 - 0.2];
    for (const z of zz) poe(fx1 - fx0 - 0.06, 0.09, 0.15, TRAVE, (fx0 + fx1) / 2, T1 - 0.135, z);
    for (let f = 0; f < 4; f++) poe(0.13, 0.06, zz[1] - zz[0], TRAVE, fx0 + (f + 0.5) * L, T1 - 0.12, (fz0 + fz1) / 2);
    for (let f = 0; f < 4; f++) for (const z of zz) poe(0.07, 0.03, 0.07, FERRO, fx0 + (f + 0.5) * L, T1 - 0.19, z);
    for (const m of L0.flush(new Kit(TEMA5), false)) {
      m.userData.noShadow = true;
      tampa.add(m);
      kit.surfaces.push(m);
    }
  }
  // (as frestas: a luz das tochas da sala, vista de baixo entre as folhas da tampa. Só com ela fechada: há um lugar aceso do outro lado)
  const frestas = new THREE.Group();
  {
    const m = new THREE.MeshBasicMaterial({ color: 0xb87434 });
    const [a, b] = [px0 + 0.02, px1 - 0.22];
    const gs = [1, 2, 3].map((f) => new THREE.BoxGeometry(0.028, 0.012, Z1 - pz0 - 0.3).translate(a + (f * (b - a)) / 4, T1 - 0.092, (pz0 + 0.22 + Z1) / 2));
    gs.push(new THREE.BoxGeometry(b - a, 0.012, 0.022).translate((a + b) / 2, T1 - 0.092, Z1 - 0.03));
    for (const g of gs) {
      const q = new THREE.Mesh(g, m);
      q.userData.noShadow = q.userData.noCollide = q.userData.noPlan = true;
      frestas.add(q);
    }
    kit.group.add(frestas);
  }
  // (k: 0 = fechada, 1 = levantada contra a gola do norte, onde fica de guarda-corpo)
  let tampaK = ctx.flag('atalho5') ? 1 : 0;
  let tampaVai = tampaK === 1;
  const poeTampa = () => {
    const e = tampaK * tampaK * (3 - 2 * tampaK);
    tampa.rotation.x = -e * 1.72;
    frestas.visible = tampaK < 0.02;
    if (tampaK < 0.5) caixaTampa.min.set(px0, 0.24, pz0), caixaTampa.max.set(px1, T1 + 0.2, Z1);
    else caixaTampa.min.set(px0, T0, pz0 - 0.15), caixaTampa.max.set(px1, T0 + 1.3, pz0 + 0.2);
  };
  poeTampa();
  // (fechada: a de cima barra quem anda na sala; a de baixo, na altura em que a cabeça de quem sobe bate na madeira)
  const rectsTampa: Rect[] = [[px0, pz0, px1, Z1, 9, -0.2], [px0, pz0, EP.xLow - 2 * edp, Z1, 9, -9]];
  const noPoco = (x: number, z: number) => x > px0 && x < px1 && z > pz0;
  const pocoY = (x: number) => (x >= EP.xLow ? PY : Math.min(0, PY + (Math.ceil((EP.xLow - x) / edp - 1e-6) * -PY) / EP.n));
  // ══ O SULCO D'ÁGUA: entra pela parede da cidade, corre rente às paredes e some por um ralo, para baixo ══
  const AG = -0.07; // o nível da água
  const FUNDO = -0.12; // onde se pisa nela (o fundo que se vê é mais baixo)
  const [S1, S2] = SALA.sulco;
  const aguas = [
    { r: [S1[0], S1[1], S1[2], S2[1]], flow: [0, 0.55] as [number, number] },
    { r: [S2[0], S2[1], S2[2], S2[3]], flow: [0.55, 0] as [number, number] },
  ].map(({ r: [x0, z0, x1, z1], flow }) => {
    const emX = flow[0] > 0;
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, emX ? 12 : 1, emX ? 1 : 24).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, AG, (z0 + z1) / 2);
    const P = geo.attributes.position;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) emX ? uv.setXY(i, P.getZ(i) - z0, P.getX(i) - x0) : uv.setXY(i, P.getX(i) - x0, P.getZ(i) - z0);
    return superficie(kit, { geo, flow, turb: 0.42, scale: 1.1, foam: 0.12, edgeFoam: 0.35, width: 0.5, espelha: 0.35, turva: 2, ...AGUA5 });
  });
  {
    const leito = rocha5(U, { claro: 0.7, sulcos: 0 });
    const chapa = (w: number, h: number, x: number, y: number, z: number, rx: number, ry: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(rx).rotateY(ry), leito);
      m.position.set(x, y, z);
      m.userData.noCollide = true;
      B.add(m);
    };
    const F = -0.34;
    for (const [x0, z0, x1, z1] of SALA.sulco) chapa(x1 - x0, z1 - z0, (x0 + x1) / 2, F, (z0 + z1) / 2, -Math.PI / 2, 0);
    chapa(S1[3] - S1[1], -F, S1[0], F / 2, (S1[1] + S1[3]) / 2, 0, Math.PI / 2); // o oeste
    chapa(S2[1] - S1[1], -F, S1[2], F / 2, (S1[1] + S2[1]) / 2, 0, -Math.PI / 2); // o leste
    chapa(S2[2] - S1[2], -F, (S1[2] + S2[2]) / 2, F / 2, S2[1], 0, 0);
    chapa(S2[2] - S2[0], -F, (S2[0] + S2[2]) / 2, F / 2, S2[3], 0, Math.PI);
    chapa(S2[3] - S2[1], -F, S2[2], F / 2, (S2[1] + S2[3]) / 2, 0, -Math.PI / 2);
    // a boca por onde ela entra (a mesma água do cais) e o ralo por onde some
    const xb = (S1[0] + S1[2]) / 2;
    const zr = (S2[1] + S2[3]) / 2;
    B.stone(0.46, 0.62, 0.04, M.dark as unknown as THREE.Material, xb, 0.0, Z0 + 0.03);
    for (const d of [-0.31, 0.31]) B.stone(0.16, 0.62, 0.2, LISA, xb + d, 0.2, Z0 + 0.1);
    B.stone(0.86, 0.2, 0.24, LISA, xb, 0.42, Z0 + 0.12);
    boxes.push({ min: V(X0, -0.4, Z0), max: V(xb + 0.45, 0.53, Z0 + 0.25) });
    rects.push([X0, Z0, xb + 0.45, Z0 + 0.25]);
    for (const d of [-0.12, 0, 0.12]) B.stone(0.03, 0.62, 0.03, FERRO, xb + d, 0, Z0 + 0.08);
    B.stone(0.66, 0.02, 0.48, M.dark as unknown as THREE.Material, S2[2] - 0.34, AG + 0.012, zr);
    for (let k = 0; k < 5; k++) B.stone(0.05, 0.04, 0.56, FERRO, S2[2] - 0.6 + k * 0.13, -0.01, zr);
    B.stone(0.7, 0.04, 0.05, FERRO, S2[2] - 0.34, -0.005, S2[1] - 0.01);
    B.stone(0.7, 0.04, 0.05, FERRO, S2[2] - 0.34, -0.005, S2[3] + 0.01);
  }
  const pingos = gotejo(
    kit,
    aguas[0],
    [
      { x: -7.02, z: -11.6, yTop: 5.6, yBot: AG, period: 3.7 },
      { x: -7.08, z: -6.3, yTop: 5.8, yBot: AG, period: 5.1, phase: 1.4 },
      { x: -6.98, z: -3.4, yTop: 5.7, yBot: AG, period: 4.3, phase: 2.9 },
    ],
    undefined,
    AGUA5.foamColor,
  );

  // ══ A ROCHA SEM QUINA, e a calha alta por onde os ecos passam (do outro lado da grade, longe das faixas) ══
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects), ROCHA));
  const calha = calhaDosEcos(kit, U, boxes, { x0: X0, x1: X1, z: Z1, y0: 2.95, y1: 2.05 });

  const RB = aguaQual().coarse ? 0.026 : 0.018; // (na tela pequena, a barra mais fina que um pixel vira tracinhos)
  // ══ A GRADE, com a fresta embaixo, o PORTÃO no oeste, e a rocha em cima com a frase ══
  solido(B, ROCHA, boxes, [], X0, G.alto, G.z - 0.3, X1, H, G.z + 0.3);
  {
    // (a quina de baixo, redonda de tão gasta, e a faixa lisa onde a frase foi escrita)
    const q = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, X1 - X0, 12, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateY(0), LISA);
    q.position.set((X0 + X1) / 2, G.alto + 0.02, G.z);
    q.userData.noCollide = true;
    B.add(q);
    B.stone(6.9, 0.86, 0.02, ESCURA, -3.3, G.alto + 0.62, G.z - 0.294);
  }
  // as barras não tapam a mira do empurrão (`noCollide`; a colisão são as caixas), mas a grade recebe a mira de quem POSICIONA o dado (um plano
  // invisível): por entre as barras não se põe o dado nem se acende nada
  const barras = (g: THREE.Object3D, x0: number, x1: number, dx: number) => {
    const L = new Batch();
    const n = Math.max(1, Math.round((x1 - x0) / 0.42)); // (finas e espaçadas: a sala se lê através dela)
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n - dx;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, G.alto - G.fresta - 0.1, 5), FERRO);
      b.position.set(x, (G.alto + G.fresta) / 2 + 0.05, 0);
      L.add(b);
      const p = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 5).rotateX(Math.PI), FERRO); // (a ponta, gasta)
      p.position.set(x, G.fresta + 0.07, 0);
      L.add(p);
    }
    for (const y of [G.fresta + 0.19, G.alto - 0.42]) L.stone(x1 - x0, 0.045, 0.05, FERRO, (x0 + x1) / 2 - dx, y, 0);
    for (const m of L.flush(kit, false)) {
      m.userData.noCollide = true;
      g.add(m);
    }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, G.alto - G.fresta), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    p.position.set((x0 + x1) / 2 - dx, (G.alto + G.fresta) / 2, 0);
    p.visible = false;
    p.userData.noCollide = true;
    p.userData.noPlan = true;
    p.userData.aimOnly = true;
    g.add(p);
    kit.surfaces.push(p);
  };
  const fixa = new THREE.Group();
  fixa.position.z = G.z;
  kit.group.add(fixa);
  barras(fixa, X0, GX0 - 0.06, 0);
  barras(fixa, GX1 + 0.06, X1, 0);
  const portao = new THREE.Group();
  const GXM = (GX0 + GX1) / 2;
  portao.position.set(GXM, 0, G.z);
  kit.group.add(portao);
  barras(portao, GX0, GX1, GXM);
  {
    const lado = new THREE.Group(); // (a argola do lado de quem chega: o norte)
    lado.rotation.y = Math.PI;
    portao.add(lado);
    argolaNaPorta({ slab: lado });
  }
  boxes.push({ min: V(X0, G.fresta, G.z - 0.05), max: V(GX0 - 0.06, G.alto, G.z + 0.05) }, { min: V(GX1 + 0.06, G.fresta, G.z - 0.05), max: V(X1, G.alto, G.z + 0.05) });
  const caixaPortao: Box = { min: V(GX0 - 0.06, G.fresta, G.z - 0.05), max: V(GX1 + 0.06, G.alto, G.z + 0.05) };
  boxes.push(caixaPortao);
  rects.push([X0, G.z - 0.08, GX0 - 0.06, G.z + 0.08], [GX1 + 0.06, G.z - 0.08, X1, G.z + 0.08]);
  const rectPortao: Rect = [GX0 - 0.06, G.z - 0.08, GX1 + 0.06, G.z + 0.08];
  kit.inscribe({ words: SALA.frase, x: -3.3, y: G.alto + 0.62, z: G.z - 0.305, nx: 0, nz: -1, size: 0.42, age: 0.2, seed: 5101 });

  // ══ OS BRASEIROS: sem encaixe para o dado (só a luz da alavanca os acende). O número fica num bloco ao pé, virado para a grade ══
  const bras = new Map<string, Brazier>();
  for (const p of PARADAS) {
    if (!p.braseiro) continue;
    const [bx, bz] = p.braseiro;
    const antes = kit.surfaces.length;
    const b = makeBrazier(kit, ctx, bx, bz, SALA.acesas.includes(p.id));
    for (const s of kit.surfaces.slice(antes)) delete s.userData.socket;
    bras.set(p.id, b);
    boxes.push(...b.boxes);
    rects.push(b.rect);
    if (p.n) {
      solido(B, ESCURA, boxes, rects, bx - 0.24, 0, bz - 0.38, bx + 0.24, 0.62, bz - 0.3);
      kit.inscribe({ words: [p.n], x: bx, y: 0.33, z: bz - 0.386, nx: 0, nz: -1, size: 0.44, age: 0.15, seed: 5110 + bras.size });
    }
  }

  // ══ A ALAVANCA e o ESTADO ══
  const lev = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], -1);
  const hist = historia(SALA.ordem);
  let puxada = false;
  let entrou = 0; // (há quanto tempo o jogador entrou: o cartão do capítulo espera o nome da sala sumir)
  let solved = false;
  let doorK = 0;
  let relogio = 0;
  const acende = (id: string) => {
    const b = bras.get(id)!;
    if (b.lit) return;
    b.light(true, true); // (quieto, e o som próprio: com o `ignite` o motor queima o dado e o devolve para a mão, e o rastro se apagava)
    const at = PARADAS.find((p) => p.id === id)!.braseiro!;
    ctx.sfx('cap5', 'brasa', V(at[0], 0.8, at[1])); // (docs/cap5/som.md)
    hist.conta(id, relogio);
  };
  const PARS: Parada[] = PARADAS.map((p) => {
    const ponto = V(p.p[0], 0, p.p[1]);
    if (p.id === SALA.fonte) return { id: p.id, tipo: p.tipo, ponto, ativa: () => puxada, corpo: lev.corpo };
    if (!p.braseiro) return { id: p.id, tipo: p.tipo, ponto };
    return { id: p.id, tipo: p.tipo, ponto, ativa: () => bras.get(p.id)!.lit, disparar: () => acende(p.id) };
  });

  // ══ A LUZ ══
  kit.torch(-4.9, 2.9, Z0 + 0.02, 0, 1, 0.4, 0xff9a3c, 30);
  kit.torch(2.6, 2.6, Z0 + 0.02, 0, 1, 1.7, 0xff9a3c, 30);
  kit.torch(X0 + 0.02, 2.9, -12.6, 1, 0, 2.3, 0xff9a3c, 26);
  kit.torch(X1 - 0.02, 2.9, -12.4, -1, 0, 0.9, 0xff9a3c, 26);
  kit.torch(X0 + 0.02, 3.4, -4.4, 1, 0, 3.1, 0xff9a3c, 20); // (alta: não se confunde com um braseiro)

  // ══ QUEM PASSOU ══ do lado da cidade, o que a água trouxe e o que alguém deixou; do outro lado, quase nada (longe das faixas e dos braseiros)
  const vida = new Vida(kit, B, M, boxes, rects, 5141);
  vida.tina(5.9, -14.9, { r: 0.42, h: 0.62, suja: true });
  vida.balde(5.0, -15.2, { ry: 0.6 });
  vida.balde(-5.7, -13.4, { tomba: true, ry: 2.2 });
  vida.pote(6.7, -14.0, 0.62, { tipo: 'bilha' });
  vida.tabuas(6.75, -11.6, { n: 5, L: 1.9, larg: 0.22 });
  vida.rolo(5.1, -14.2, 0.26, 3);
  vida.sandalias(-0.55, 0, -14.9, 0.4);
  vida.dobrado(-0.5, 0, -15.5, TOM.anil);
  vida.pote(6.9, -7.6, 0.5, { tipo: 'pote', tomba: 1.4 });
  vida.fim();

  B.flush(kit);
  kit.bake();

  const poeInicio = () => {
    puxada = false;
    hist.limpa();
    lev.ja(false);
    for (const [id, b] of bras) if (b.lit !== SALA.acesas.includes(id)) b.light(SALA.acesas.includes(id), true);
  };
  const poePortao = () => {
    portao.position.y = SOBE * doorK;
    caixaPortao.min.y = G.fresta + SOBE * doorK;
    caixaPortao.max.y = G.alto + SOBE * doorK;
    door.setOpen(doorK);
  };
  const naAgua = (x: number, z: number) => SALA.sulco.some((q) => x > q[0] && x < q[2] && z > q[1] && z < q[3]);
  const groundY = (x: number, z: number, pes = 0) => {
    if (noPoco(x, z)) return tampaK > 0.5 || pes < -0.3 ? pocoY(x) : T1;
    if (naAgua(x, z)) return FUNDO;
    if (x < PAT.x0 || x > PAT.x1) return 0;
    if (z <= PAT.z1) return PAT.y;
    return z < DEG.zLow ? Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n) : 0;
  };
  const estado = () => ({ puxada, historia: hist.ids, acesas: [...bras].filter(([, b]) => b.lit).map(([id]) => id), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5molhada = () => ({ ...estado(), aceita: hist.aceita(), porta: doorK, SALA, puxa: () => (puxada = true) });

  return {
    chapter: 5,
    name: 'Pedra Molhada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A água veio comigo.', 'The water came with me.', 'El agua vino conmigo.'), // (narrador, docs/cap5/textos.md)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    // A ENTRADA vem do cais da cidade (rooms/c4osqueficaram.ts, dona do corredor), não da sala anterior da fila (a s17 do capítulo 4)
    linkedEntry: true,
    links: [
      { id: 'cais-cap5', at: { x: entrance.entry.x, z: entrance.entry.z, dx: 0, dz: -1 }, y: PAT.y },
      { id: 'atalho-cap5', at: { x: 5.5, z: Z1 + 0.6, dx: 0, dz: 1 }, y: PY }, // (da beira, s4, dona do corredor)
    ],
    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),
    startYaw: Math.PI, // (de frente para o sul: a grade, os braseiros e as faixas do outro lado)
    fog: { color: '#0a0814', near: 16, far: 40 },
    ambient: { color: 0x7a74a4, intensity: 2.2 },
    boxes: [...boxes, ...kit.boxes],
    // (docs/cap5/som.md) a água da cidade nos dois sulcos, e a queda do abismo longe, atrás da rocha do sul
    ambience: {
      size: 0.6,
      fontes: [
        { som: 'canal', x: -7.05, y: 0, z: Z0, ate: [-7.05, 0, -1.05], r: 8, v: 1, lp: 4000 },
        { som: 'canal', x: -7.05, y: 0, z: -1.05, ate: [-1, 0, -1.05], r: 8, v: 1, lp: 4000 },
        { som: 'queda', x: 14.5, y: -8, z: 10, r: 44, v: 0.35, lp: 340 },
      ],
    },
    surfaceAt: (x, z) => (groundY(x, z) > 0.01 ? 'stone' : 'wet'), // (nos degraus, o motor troca a pedra pelo degrau)
    eco: true,
    entao: true,
    paradas: () => PARS,
    polido: polidoDe(PARADAS, SALA.faixas, SALA.larg),
    interactables: [
      {
        pos: V(1.3, 0.25, (pz0 + Z1) / 2), // (à frente de quem sobe, na madeira)
        r: 3.2,
        label: T('Empurrar a tampa', 'Push the lid', 'Empujar la tapa'),
        enabled: () => !tampaVai && ctx.feetY() < -0.5,
        use: () => {
          tampaVai = true;
          ctx.milestone('atalho5');
          ctx.sfx('cap5', 'tampa', V((px0 + px1) / 2, 0.4, pz0 + 0.3)); // (docs/cap5/som.md)
        },
      },
      {
        pos: V(SALA.alavanca[0], 0.9, SALA.alavanca[1]),
        r: 1.5,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => !puxada && !solved,
        use: () => {
          if (puxada || solved || ctx.dark() > 0) return;
          puxada = true;
          ctx.sfx('cap5', 'alavanca', V(SALA.alavanca[0], 0.6, SALA.alavanca[1]));
        },
      },
      {
        pos: V(GXM, 1.2, G.z - 0.3),
        r: 1.8,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 0, 1),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (hist.aceita()) {
            solved = true;
            ctx.sfx('cap5', 'portao', V(GXM, 1.5, G.z));
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...(tampaK > 0.5 ? [] : rectsTampa), ...(doorK > 0.85 ? [] : [rectPortao]), ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z, pes) => groundY(x, z, pes),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      relogio += dt;
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      for (const a of aguas) a.update();
      pingos.update(t);
      calha.anda(t, true);
      // o cartão «CINCO · A Ordem», uma vez, já dentro da sala
      if (!ctx.flag('cap5abre') && ctx.here() && !ctx.paused() && ctx.player.pos.z > Z0 + 0.3 && (entrou += dt) > 6) {
        ctx.milestone('cap5abre');
        ctx.cartao(5, 'open');
      }
      if (tampaVai && tampaK < 1) {
        tampaK = Math.min(1, tampaK + dt / 1.3);
        poeTampa();
      }
      lev.anda(puxada, dt);
      for (const b of bras.values()) b.update(t);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        poePortao();
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    // (L3) a recusa: a alavanca sobe, os braseiros apagam (menos o que já ardia)
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a história contada, o portão em cima, a porta aberta
    skip() {
      poeInicio();
      puxada = true;
      lev.ja(true);
      for (const id of SALA.ordem) bras.get(id)!.light(true, true);
      solved = true;
      doorK = 1;
      poePortao();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
