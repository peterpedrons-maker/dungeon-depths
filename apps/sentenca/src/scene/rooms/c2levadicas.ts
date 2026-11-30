// CAPÍTULO 2 · SALA 8 · AS PONTES LEVADIÇAS (docs/cap2/puzzles.md, ficha s8, 3ª rodada; nível 6; `tools/verify_c2_levadicas.mjs`; DESIGN.md §133).
// Fogo + Peso. A sala SOBE 6 m em três lances, cada um do outro lado de um poço de parede a parede: a ENTRADA (0), a ILHA 1 (de 0 a 2, com a
// escada), a ILHA 2 (de 2 a 4), o PATAMAR (de 4 a 6, a placa e a porta). Sobre cada poço, uma PONTE LEVADIÇA: a LAJE (um GRANDE) numa corrente
// que passa por uma roda até o CESTO (a corrente na roda, `pesoRoda.ts`: o mais pesado desce; IGUAL, fica onde está; a Casa não pesa gente).
//   ponte X (a 0): laje um GRANDE · cesto um PEQUENO preso + um PEQUENO pendurado num braço embaixo dele (corda rx) → IGUAL
//   ponte Y (a 2): laje um GRANDE + um PEQUENO pendurado num braço do lado dela (corda ry) · cesto um PEQUENO + um PEQUENO pendurado (ry2) → pende
//   ponte Z (a 4): laje um GRANDE · cesto um PEQUENO, num NICHO no canto da entrada: a corrente corre pelo teto até lá → pende
// O Fogo queima uma corda: a pedra cai no fundo do poço, que não é peça de corrente nenhuma, e aquele lado fica mais leve. Cair num poço: o escuro,
// a volta à entrada, e a Casa repõe tudo (as pedras e as cordas, as pontes no fundo).
// Solução: 1) da entrada, o dado de Peso no cesto X (a X sobe); 2) recolher (fica: IGUAL); 3) atravessar e subir a escada; 4) queimar ry (a pedra
// da laje Y); 5) o dado no cesto Y (a Y sobe); recolher (fica); 6) VOLTAR À ENTRADA; o dado no cesto Z (a Z sobe, lá no fundo); 7) atravessar as
// três; 8) recolher do patamar (a Z cai atrás); 9) o dado na placa: a porta abre.
// A arte é mínima (blocos, ferro, varas no lugar das correntes de verdade; tochas): a de verdade é do cenógrafo.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine } from '../burnline';
import { Batch, chainGeometry, perMeter, pesoMats } from '../peso';
import { makePlate } from '../pesoFisica';
import { arcOver, makeRoda, rodaChain, rodaWheel, type Roda } from '../pesoRoda';
import { PLANTA_ON, planDoors } from '../plan';
import { shotGate } from './shell';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra, z +2 na parede da entrada e -24 no fundo, y 0 = o chão da entrada. A sala SOBE 6 m: a
// entrada a 0 (no mundo, -14), a porta a +6 (-8).
const SALA = {
  "sala": { "X0": -7, "X1": 7, "Z0": -24, "Z1": 2, "TETO": 9.5, "POCO": -4.5, "porta": { "x": 0, "y": 6 } },
  "E": { "z0": -1.6, "y": 0 },
  "degrau": { "alto": 0.2, "piso": 0.25 },
  "trechos": [
    { "id": "I1", "z0": -8.8, "z1": -4.4, "lo": 0, "hi": 2, "pe": 1.0 },
    { "id": "I2", "z0": -16.0, "z1": -11.6, "lo": 2, "hi": 4, "pe": 1.0 },
    { "id": "P", "z0": -24.0, "z1": -18.8, "lo": 4, "hi": 6, "pe": 1.0 }
  ],
  "pontes": [
    { "id": "X", "z0": -4.4, "z1": -1.6, "nivel": 0, "curso": 3,
      "laje": { "x0": -1.4, "x1": 1.4, "esp": 0.6, "peso": 2 },
      "cesto": { "x0": 3.3, "x1": 4.5, "z0": -3.6, "z1": -2.4, "alto": 0.35, "borda": 0.5, "peso": 1 },
      "roda": { "x": 2.675, "y": 3.4, "z": -3.0, "r": 1.225 } },
    { "id": "Y", "z0": -11.6, "z1": -8.8, "nivel": 2, "curso": 3,
      "laje": { "x0": -1.4, "x1": 1.4, "esp": 0.6, "peso": 2 },
      "cesto": { "x0": 3.3, "x1": 4.5, "z0": -10.8, "z1": -9.6, "alto": 2.35, "borda": 0.5, "peso": 1 },
      "roda": { "x": 2.675, "y": 5.4, "z": -10.2, "r": 1.225 } },
    { "id": "Z", "z0": -18.8, "z1": -16.0, "nivel": 4, "curso": 3,
      "laje": { "x0": -1.4, "x1": 1.4, "esp": 0.6, "peso": 2 },
      "cesto": { "x0": 5.4, "x1": 6.6, "z0": 0.5, "z1": 1.7, "alto": 0.4, "borda": 0.5, "peso": 1 },
      "polias": [[1.45, 8.7, -17.4], [1.45, 8.7, 1.1], [6.0, 8.7, 1.1]], "r": 0.35 }
  ],
  "cordas": [
    { "id": "rx", "ponte": "X", "lado": "cesto", "peso": 1, "x": 4.8, "z": -3.0, "comp": 0.8 },
    { "id": "ry", "ponte": "Y", "lado": "laje", "peso": 1, "x": -1.8, "z": -10.2, "comp": 1.0 },
    { "id": "ry2", "ponte": "Y", "lado": "cesto", "peso": 1, "x": 4.8, "z": -10.2, "comp": 0.8 }
  ],
  "pedra": 0.3,
  "nicho": { "mureta": 0.5, "x0": 5.1, "z0": 0.2, "poco": { "x0": 5.3, "x1": 7, "z0": 0.4, "z1": 2 } },
  "placa": { "x": 2.6, "z": -23.1, "half": 0.4 },
  "dado": 2
}; // fim da SALA


type R4 = { x0: number; x1: number; z0: number; z1: number };
type Ponte = (typeof SALA.pontes)[number];
type Corda = (typeof SALA.cordas)[number];
const inR = (r: R4, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const TW = 0.4;
const HIT = 0.24; // o dado de Fogo a menos disto de uma corda a queima (como na Lousa de Pedra)
const BURN = 0.8; // a corda queimando até soltar (depois da cena do dado)
const ARM = 0.3; // o braço de ferro (o alto da corda) abaixo do alto da laje
const PEDRA = SALA.pedra;
const { X0, X1, Z0, Z1, TETO: RH, POCO } = SALA.sala;
const PY = SALA.sala.porta.y;
const E0 = SALA.E.z0;
const NI = SALA.nicho;
const NP = NI.poco;
const MURETA: R4[] = [
  { x0: NI.x0, x1: NP.x0, z0: NI.z0, z1: Z1 },
  { x0: NI.x0, x1: X1, z0: NI.z0, z1: NP.z0 },
];
const ALTO = SALA.degrau.alto;
const PISO = SALA.degrau.piso;
const nDeg = (t: (typeof SALA.trechos)[number]) => Math.round((t.hi - t.lo) / ALTO);
// a altura de um lance (o pé, a escada, o alto), como `trechoH` no verificador
const trechoH = (t: (typeof SALA.trechos)[number], z: number) => {
  const d = t.z1 - z;
  if (d <= t.pe) return t.lo;
  const i = Math.ceil((d - t.pe) / PISO - 1e-9);
  return i <= nDeg(t) - 1 ? t.lo + i * ALTO : t.hi;
};
const lajeR = (p: Ponte): R4 => ({ x0: p.laje.x0, x1: p.laje.x1, z0: p.z0, z1: p.z1 });
const pz = (p: Ponte) => (p.z0 + p.z1) / 2;
type RodaD = { x: number; y: number; z: number; r: number };
const rodaOf = (p: Ponte): RodaD | undefined => (p as { roda?: RodaD }).roda;
const ORELHA = 1.45; // a orelha da corrente, na face direita da laje (x)

export function buildC2Levadicas(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(760);
  const B = new Batch();
  const boxes: Box[] = []; // (as paradas)
  const rects: Rect[] = []; // (as paradas)
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const R = ctx.die.R;
  // um bloco de pedra parado: a malha, a caixa do dado e (com `rect`) o retângulo do jogador, com a altura do alto
  const block = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, rect = true, mat: THREE.Material = M.wall) => {
    B.stone(x1 - x0, y1 - y0 - 0.01, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1 - 0.01) / 2, (z0 + z1) / 2);
    boxes.push({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };
  const floor = (x0: number, x1: number, z0: number, z1: number, y: number) => kit.add(floorPlane(x0, x1, z0, z1, y, M.floor, 2 * ST));
  // (a sala foi feita para a porta no fundo e a entrada na frente, as duas no meio: a planta tem de dizer o mesmo)
  const PD = planDoors('As Pontes Levadiças'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('As Pontes Levadiças: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok

  // ══ AS PAREDES, O TETO, A ENTRADA E A PORTA (a +6) ══
  block(X0 - TW, X0, Z0 - TW, Z1 + TW, POCO, RH, false);
  block(X1, X1 + TW, Z0 - TW, Z1 + TW, POCO, RH, false);
  rects.push([X0 - TW, Z0 - TW, X0, Z1 + TW], [X1, Z0 - TW, X1 + TW, Z1 + TW]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: X0, x1: X1, z0: Z0, y0: PY, h: RH - PY, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, RH, [], ceilM, 0.5));

  // ══ A ENTRADA (0), COM O NICHO DO CESTO Z NO CANTO DA DIREITA ══
  block(X0, NI.x0, E0, Z1, POCO, 0);
  block(NI.x0, X1, E0, NI.z0, POCO, 0);
  floor(X0, NI.x0, E0, Z1, 0);
  floor(NI.x0, X1, E0, NI.z0, 0);
  for (const m of MURETA) {
    block(m.x0, m.x1, m.z0, m.z1, POCO, NI.mureta, true, M.dressed);
    floor(m.x0, m.x1, m.z0, m.z1, NI.mureta);
  }
  floor(NP.x0, NP.x1, NP.z0, NP.z1, POCO);

  // ══ OS TRÊS LANCES (o pé, a escada que sobe 2 m, o alto) ══
  // (o pé tem o retângulo de sempre; nos degraus e no alto, o de um degrau 0,4 m acima, a 25 cm, barraria quem sobe: ali o retângulo só barra quem
  // está 1 m ou mais abaixo, no fundo do poço. O motor sobe sozinho cada degrau de 0,2)
  for (const t of SALA.trechos) {
    const n = nDeg(t);
    block(X0, X1, t.z1 - t.pe, t.z1, POCO, t.lo);
    floor(X0, X1, t.z1 - t.pe, t.z1, t.lo);
    for (let i = 1; i < n; i++) {
      const zb = t.z1 - t.pe - (i - 1) * PISO;
      block(X0, X1, zb - PISO, zb, POCO, t.lo + i * ALTO, false, M.dressed);
      rects.push([X0, zb - PISO, X1, zb, t.lo + i * ALTO - 0.7]);
      floor(X0, X1, zb - PISO, zb, t.lo + i * ALTO);
    }
    const zt = t.z1 - t.pe - (n - 1) * PISO;
    block(X0, X1, t.z0, zt, POCO, t.hi, false);
    rects.push([X0, t.z0, X1, zt, t.hi - 0.7]);
    floor(X0, X1, t.z0, zt, t.hi);
  }
  // os fundos dos poços
  for (const p of SALA.pontes) floor(X0, X1, p.z0, p.z1, POCO);

  // ══ AS PEÇAS QUE ANDAM ══
  // O que PESA é pedra aferida (lisa e clara, a dos pesos da balança: as lajes, os GRANDES; as pedras dos cestos e as penduradas, os PEQUENOS);
  // o resto é estrutura (pedra escura, ferro).
  const PALE = lambert(null, 0xaab4ac);
  const ironM = M.iron;
  const darkM = M.ironDark;
  const ESP = SALA.pontes[0].laje.esp;
  interface Peca {
    p: Ponte;
    laje: THREE.Group;
    cesto: THREE.Group;
    lajeBox: Box;
    cestoBoxes: { b: Box; y0: number; y1: number }[];
    sock: { x: number; y: number; z: number; r: number };
    armBoxes: { b: Box; y0: number; y1: number; laje: boolean }[];
    roda: Roda;
    lajeY: number;
    cestoY: number;
    chain: { update(force?: boolean): void };
    wheels: { spin(t: number): void }[];
    chBox: { laje: Box; cesto: Box };
    igual: ReturnType<Kit['inscribe']> | null;
  }
  const pecas: Peca[] = [];
  const onLaje = (p: Ponte, y: number) => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const d = ctx.die.pos;
    return inR({ x0: p.laje.x0 - 0.05, x1: p.laje.x1 + 0.05, z0: p.z0 - 0.05, z1: p.z1 + 0.05 }, d.x, d.z) && Math.abs(d.y - R - y) < 0.2;
  };
  const onCesto = (p: Ponte, y: number) => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const d = ctx.die.pos;
    // (no fundo, em cima do PEQUENO preso ou na borda: o que descansa no cesto pesa nele)
    return inR({ x0: p.cesto.x0 - 0.05, x1: p.cesto.x1 + 0.05, z0: p.cesto.z0 - 0.05, z1: p.cesto.z1 + 0.05 }, d.x, d.z) && d.y - R > y - 0.1 && d.y - R < y + p.cesto.borda + 0.15;
  };
  // as cordas: o que cada uma segura (a peça, o lado), o desenho dela e da pedra, o estado
  interface Pend {
    c: Corda;
    p: Ponte;
    state: 'hang' | 'burn' | 'fall' | 'down';
    t: number;
    y: number; // (a pedra caindo: o alto dela)
    vy: number;
    rope: THREE.Mesh;
    ropeMat: THREE.MeshLambertMaterial;
    stone: THREE.Group;
    box: Box;
    flame: THREE.Sprite;
  }
  const pend: Pend[] = [];
  const hangs = (c: Corda) => pend.find((q) => q.c.id === c.id)!.state === 'hang' || pend.find((q) => q.c.id === c.id)!.state === 'burn';
  const massa = (p: Ponte, lado: 'laje' | 'cesto') => {
    let m = lado === 'laje' ? p.laje.peso : p.cesto.peso;
    for (const q of pend) if (q.p.id === p.id && q.c.lado === lado && hangs(q.c)) m += q.c.peso;
    return m;
  };

  for (const p of SALA.pontes) {
    const W = p.laje.x1 - p.laje.x0;
    const D = p.z1 - p.z0;
    const cx = (p.laje.x0 + p.laje.x1) / 2;
    const cz = pz(p);
    // a LAJE: pedra aferida de 0,6 m, com as cintas de ferro e a orelha da corrente na face direita
    const laje = new THREE.Group();
    kit.group.add(laje);
    {
      const P = new Parts();
      P.add(stoneBox(W, ESP, D, PALE, cx, -ESP / 2, cz));
      for (const zb of [p.z0 + 0.5, p.z1 - 0.5]) for (const sd of [-1, 1]) P.box(0.02, ESP + 0.03, 0.16, ironM, cx + sd * (W / 2 + 0.01), -ESP / 2, zb);
      for (const sd of [-1, 1]) P.box(W, 0.07, 0.025, darkM, cx, -0.035, cz + sd * (D / 2 + 0.0125));
      P.box(0.06, 0.22, 0.14, darkM, p.laje.x1 + 0.03, -0.2, cz); // a orelha
      // o braço de ferro das pedras penduradas do lado da laje (a corda ry)
      for (const c of SALA.cordas) if (c.ponte === p.id && c.lado === 'laje') {
        const a0 = c.x < cx ? p.laje.x0 : p.laje.x1;
        P.box(Math.abs(c.x - a0) + 0.06, 0.06, 0.08, darkM, (c.x + a0) / 2, -ARM, c.z);
        P.box(0.04, 0.16, 0.04, darkM, a0 + Math.sign(c.x - a0) * 0.02, -ARM - 0.08, c.z);
      }
      P.bake(laje, kit.surfaces);
    }
    // o CESTO: ferro vazado com o PEQUENO preso no fundo (na metade de dentro) e as correntinhas até o olhal
    const cesto = new THREE.Group();
    kit.group.add(cesto);
    const C = p.cesto;
    const CW = C.x1 - C.x0;
    const CD = C.z1 - C.z0;
    const CX = (C.x0 + C.x1) / 2;
    const CZ = (C.z0 + C.z1) / 2;
    {
      const P = new Parts();
      P.box(CW, 0.05, CD, darkM, CX, -0.025, CZ);
      const sw = PEDRA;
      const sx = C.x0 + 0.1 + sw / 2;
      P.box(sw, sw, sw, PALE, sx, sw / 2, CZ); // o PEQUENO preso
      P.box(sw + 0.04, 0.04, sw + 0.04, ironM, sx, 0.02, CZ);
      const B0 = C.borda;
      for (const [x, z] of [[C.x0 + 0.03, C.z0 + 0.03], [C.x1 - 0.03, C.z0 + 0.03], [C.x0 + 0.03, C.z1 - 0.03], [C.x1 - 0.03, C.z1 - 0.03]]) P.box(0.06, B0 + 0.03, 0.06, darkM, x, (B0 + 0.03) / 2, z);
      for (const y of [0.03, B0 / 2 + 0.02, B0 - 0.025]) {
        P.box(CW, 0.045, 0.04, ironM, CX, y, C.z0 + 0.025);
        P.box(CW, 0.045, 0.04, ironM, CX, y, C.z1 - 0.025);
        P.box(0.04, 0.045, CD, ironM, C.x0 + 0.025, y, CZ);
        P.box(0.04, 0.045, CD, ironM, C.x1 - 0.025, y, CZ);
      }
      for (let i = 1; i < 5; i++) {
        const t = i / 5;
        P.box(0.025, B0, 0.025, darkM, C.x0 + CW * t, B0 / 2, C.z0 + 0.025);
        P.box(0.025, B0, 0.025, darkM, C.x0 + CW * t, B0 / 2, C.z1 - 0.025);
        P.box(0.025, B0, 0.025, darkM, C.x0 + 0.025, B0 / 2, C.z0 + CD * t);
        P.box(0.025, B0, 0.025, darkM, C.x1 - 0.025, B0 / 2, C.z0 + CD * t);
      }
      // o braço de ferro embaixo do cesto, para fora (a pedra pendurada do contrapeso: rx, ry2)
      for (const c of SALA.cordas) if (c.ponte === p.id && c.lado === 'cesto') {
        const a0 = c.x > CX ? C.x1 : C.x0;
        P.box(Math.abs(c.x - a0) + 0.06, 0.06, 0.08, darkM, (c.x + a0) / 2, -0.06, c.z);
      }
      P.bake(cesto, kit.surfaces);
      const apex = V3(CX, 1.2, CZ);
      const bail: THREE.BufferGeometry[] = [];
      for (const [x, z] of [[C.x0 + 0.04, C.z0 + 0.04], [C.x1 - 0.04, C.z0 + 0.04], [C.x0 + 0.04, C.z1 - 0.04], [C.x1 - 0.04, C.z1 - 0.04]]) bail.push(chainGeometry([V3(x, B0 + 0.02, z), apex.clone().add(V3(0, -0.06, 0))], 0.07, 0.012));
      const bm = new THREE.Mesh(mergeGeometries(bail)!, ironM);
      bm.userData.noCollide = true; // (as correntinhas finas por cima do cesto: a mira e o dado passam por entre elas)
      cesto.add(bm);
    }
    // a caixa de mira do cesto (invisível, só do posicionar; anda com ele): o soquete leva o dado ao fundo, na metade livre (a borda vazada e as
    // correntinhas barravam a mira, e o dado ia parar em cima da borda; como os cestos da C7)
    const sock = { x: C.x1 - 0.36, y: C.alto, z: CZ, r: 1 };
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(CW + 0.12, C.borda + 0.1, CD + 0.12), new THREE.MeshBasicMaterial());
      m.visible = false;
      m.userData.aimOnly = true;
      m.userData.noCollide = true; // (a mira em volta do cesto, que tem as caixas dele)
      m.userData.socket = sock;
      m.position.set(CX, (C.borda + 0.1) / 2 - 0.04, CZ);
      cesto.add(m);
      kit.surfaces.push(m);
    }
    const lajeBox: Box = { min: V3(p.laje.x0, 0, p.z0), max: V3(p.laje.x1, 0, p.z1) };
    // (os braços de ferro das pedras penduradas, para fora da laje e do cesto: caixas que andam com a peça)
    const armBoxes: { b: Box; y0: number; y1: number; laje: boolean }[] = [];
    for (const c of SALA.cordas) if (c.ponte === p.id) {
      const a0 = c.lado === 'laje' ? (c.x < cx ? p.laje.x0 : p.laje.x1) : c.x > CX ? C.x1 : C.x0;
      const y0 = c.lado === 'laje' ? -ARM - 0.16 : -0.1;
      armBoxes.push({ b: { min: V3(Math.min(a0, c.x) - 0.04, 0, c.z - 0.06), max: V3(Math.max(a0, c.x) + 0.04, 0, c.z + 0.06) }, y0, y1: y0 + 0.2, laje: c.lado === 'laje' });
    }
    const cestoBoxes = [
      { b: { min: V3(C.x0, 0, C.z0), max: V3(C.x1, 0, C.z1) }, y0: -0.07, y1: 0.0 },
      { b: { min: V3(C.x0 + 0.1, 0, CZ - PEDRA / 2), max: V3(C.x0 + 0.1 + PEDRA, 0, CZ + PEDRA / 2) }, y0: 0, y1: PEDRA },
      ...[[C.x0, C.x1, C.z0, C.z0 + 0.08], [C.x0, C.x1, C.z1 - 0.08, C.z1], [C.x0, C.x0 + 0.08, C.z0, C.z1], [C.x1 - 0.08, C.x1, C.z0, C.z1]].map(([x0, x1, z0, z1]) => ({ b: { min: V3(x0, 0, z0), max: V3(x1, 0, z1) }, y0: 0, y1: C.borda })),
    ];
    // (a peça existe antes da roda e da corrente: o desenho da corrente pergunta as alturas já ao ser montado; o começo é a laje no fundo)
    const pc = { p, laje, cesto, lajeBox, cestoBoxes, armBoxes, sock, lajeY: p.nivel - p.curso, cestoY: C.alto, wheels: [] as { spin(t: number): void }[], igual: null } as unknown as Peca;
    pecas.push(pc);
    pc.roda = makeRoda(ctx, {
      a: { get mass() { return massa(p, 'laje'); }, top: p.nivel, on: () => onLaje(p, pc.lajeY) },
      b: { get mass() { return massa(p, 'cesto'); }, top: C.alto, on: () => onCesto(p, pc.cestoY) },
      travel: p.curso,
      k0: 1,
    });
    // AS RODAS E A CORRENTE. X e Y: uma roda grande por cima do poço, entre a laje e o cesto (a cartela do IGUAL na frente do cubo, de frente
    // para quem chega). Z: a corrente sobe da laje até o teto e corre por ele, de volta, até o nicho da entrada (três polias).
    const wheels = pc.wheels;
    const chBox = { laje: { min: V3(p.laje.x1 - 0.01, 0, cz - 0.08), max: V3(ORELHA + 0.06, 0, cz + 0.08) }, cesto: { min: V3(CX - 0.05, 0, CZ - 0.05), max: V3(CX + 0.05, 0, CZ + 0.05) } };
    const rd = rodaOf(p);
    if (rd) {
      const c = V3(rd.x, rd.y, rd.z);
      wheels.push(rodaWheel(kit, M, { c, r: rd.r - 0.04, axis: 'z', aSide: V3(ORELHA, 0, rd.z), ratchet: -0.18 }));
      // o garfo até o teto e o eixo
      for (const dz of [-0.16, 0.22]) B.add(placed(new THREE.BoxGeometry(0.16, RH - rd.y, 0.04), darkM, rd.x, (RH + rd.y) / 2, rd.z + dz));
      B.add(placed(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 6).rotateX(Math.PI / 2), ironM, rd.x, rd.y, rd.z + 0.03));
      boxes.push({ min: V3(rd.x - rd.r - 0.08, rd.y - rd.r - 0.08, rd.z - 0.3), max: V3(rd.x + rd.r + 0.08, RH, rd.z + 0.32) });
      // a cartela do IGUAL (parada, na frente do cubo)
      B.stone(0.64, 0.6, 0.06, M.dressed, rd.x, rd.y, rd.z + 0.29);
      pc.igual = kit.inscribe({ words: ['igual'], x: rd.x, y: rd.y, z: rd.z + 0.325, nx: 0, nz: 1, size: 0.3, age: 0.2, seed: 830 + rd.y * 10, frame: true });
      boxes.push({ min: V3(rd.x - 0.34, rd.y - 0.32, rd.z + 0.25), max: V3(rd.x + 0.34, rd.y + 0.32, rd.z + 0.34) });
      pc.chain = rodaChain(kit, M, () => [V3(ORELHA, pc.lajeY - 0.2, rd.z), ...arcOver(c, rd.r, V3(-1, 0, 0), 14), V3(CX, pc.cestoY + 1.2, rd.z)]);
    } else {
      const pl = (p as { polias: number[][] }).polias.map(([x, y, z]) => V3(x, y, z));
      const r = (p as { r: number }).r;
      // as três polias: em cima da laje (a corrente vira para o norte), no canto da entrada (vira para o leste) e em cima do nicho (desce)
      wheels.push(rodaWheel(kit, M, { c: pl[0].clone().add(V3(0, -r, r)), r: r - 0.03, axis: 'x', aSide: V3(ORELHA, 0, pl[0].z - 1) }));
      wheels.push(rodaWheel(kit, M, { c: pl[2].clone().add(V3(-r, -r, 0)), r: r - 0.03, axis: 'z', aSide: V3(pl[2].x + 1, 0, pl[2].z) }));
      {
        // a polia do canto, deitada (a corrente vira de lado): um tambor de ferro preso ao teto
        const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 14), ironM);
        g.position.set(pl[1].x + r, pl[1].y, pl[1].z - r);
        B.add(g);
        B.add(placed(new THREE.CylinderGeometry(0.04, 0.04, RH - pl[1].y, 6), darkM, pl[1].x + r, (RH + pl[1].y) / 2, pl[1].z - r));
      }
      for (const q of pl) B.add(placed(new THREE.BoxGeometry(0.1, RH - q.y + 0.1, 0.1), darkM, q.x, (RH + q.y) / 2, q.z)); // os suportes
      for (const [a, b] of [[pl[0], pl[1]], [pl[1], pl[2]]]) boxes.push({ min: V3(Math.min(a.x, b.x) - 0.2, a.y - 0.2, Math.min(a.z, b.z) - 0.2), max: V3(Math.max(a.x, b.x) + 0.2, RH, Math.max(a.z, b.z) + 0.2) });
      pc.chain = rodaChain(kit, M, () => [V3(ORELHA, pc.lajeY - 0.2, pl[0].z), V3(ORELHA, pl[0].y, pl[0].z), V3(pl[1].x, pl[1].y, pl[1].z), V3(pl[2].x, pl[2].y, pl[2].z), V3(CX, pc.cestoY + 1.2, CZ)]);
    }
    pc.chBox = chBox;
  }
  // as pedras penduradas e as cordas
  const ROPE = 0x8a7550;
  for (const c of SALA.cordas) {
    const p = SALA.pontes.find((q) => q.id === c.ponte)!;
    const ropeMat = new THREE.MeshLambertMaterial({ color: ROPE });
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), ropeMat);
    rope.userData.noCollide = true; // (a corda: fina, o dado de Fogo passa por ela e a queima)
    kit.group.add(rope);
    const stone = new THREE.Group();
    {
      const P = new Parts();
      P.box(PEDRA, PEDRA, PEDRA, PALE, 0, -PEDRA / 2, 0);
      P.box(PEDRA + 0.04, 0.04, PEDRA + 0.04, ironM, 0, -0.02, 0); // a cinta de ferro com o olhal
      P.add(placed(new THREE.TorusGeometry(0.04, 0.012, 4, 8), ironM, 0, 0.03, 0));
      P.bake(stone, kit.surfaces);
    }
    kit.group.add(stone);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.16, 0.2, 1);
    flame.visible = false;
    kit.group.add(flame);
    pend.push({ c, p, state: 'hang', t: 0, y: 0, vy: 0, rope, ropeMat, stone, box: { min: V3(c.x - PEDRA / 2, 0, c.z - PEDRA / 2), max: V3(c.x + PEDRA / 2, 0, c.z + PEDRA / 2) }, flame });
  }
  const pecaOf = (p: Ponte) => pecas.find((q) => q.p.id === p.id)!;
  // a corda agora: o alto (no braço da peça) e o alto da pedra
  const seg = (q: Pend) => {
    const pc = pecaOf(q.p);
    const top = q.c.lado === 'cesto' ? pc.cestoY - 0.06 : pc.lajeY - ARM;
    return { top, bot: top - q.c.comp };
  };
  const place = () => {
    for (const pc of pecas) {
      pc.lajeY = pc.roda.ya;
      pc.cestoY = pc.roda.yb;
      pc.laje.position.y = pc.lajeY;
      pc.lajeBox.min.y = pc.lajeY - ESP;
      pc.lajeBox.max.y = pc.lajeY;
      pc.cesto.position.y = pc.cestoY;
      pc.sock.y = pc.cestoY;
      for (const c of pc.cestoBoxes) {
        c.b.min.y = pc.cestoY + c.y0;
        c.b.max.y = pc.cestoY + c.y1;
      }
      pc.chain.update();
      for (const w of pc.wheels) w.spin(pc.roda.turn);
      pc.chBox.laje.min.y = pc.lajeY - 0.33;
      for (const a of pc.armBoxes) {
        const y = a.laje ? pc.lajeY : pc.cestoY;
        a.b.min.y = y + a.y0;
        a.b.max.y = y + a.y1;
      }
      pc.chBox.laje.max.y = rodaOf(pc.p)?.y ?? RH;
      pc.chBox.cesto.min.y = pc.cestoY + 1.15;
      pc.chBox.cesto.max.y = rodaOf(pc.p)?.y ?? RH;
    }
    for (const q of pend) {
      const s = seg(q);
      if (q.state === 'hang' || q.state === 'burn') {
        q.y = s.bot;
        setRope(q, s.top, s.bot);
      }
      q.stone.position.set(q.c.x, q.y, q.c.z);
      q.box.min.y = q.y - PEDRA - 0.04;
      q.box.max.y = q.y + 0.04;
    }
  };
  const setRope = (q: Pend, top: number, bot: number) => {
    const len = Math.max(0.01, top - bot);
    q.rope.visible = top - bot > 0.01;
    q.rope.scale.y = len;
    q.rope.position.set(q.c.x, (top + bot) / 2, q.c.z);
  };
  place();
  // (as correntes onde descem até as peças: só quem está na altura da laje ou acima encosta na da laje)
  const chainRects = (): Rect[] => pecas.map((pc) => [ORELHA - 0.05, pz(pc.p) - 0.05, ORELHA + 0.05, pz(pc.p) + 0.05, rodaOf(pc.p)?.y ?? RH, pc.lajeY + 0.5] as Rect);

  // ══ A PLACA E A FRASE DA PORTA (a da sala 1: «PLACA ABRIR PORTA CONFIRMADO») ══
  const plate = makePlate(kit, ctx, { x: SALA.placa.x, z: SALA.placa.z, y: PY, half: SALA.placa.half });
  const SZ = 0.28;
  const phrase = ['placa', 'abrir', 'porta', 'conf'].map((w, i) => {
    const ins = kit.inscribe({ words: [w], x: (i - 1.5) * SZ * 1.65, y: PY + 3.0, z: Z0 + 0.012, nx: 0, nz: 1, size: SZ, age: 0.25, seed: 840 + i });
    return makeBurnLine(kit, ins, { size: SZ });
  });

  // ══ A LUZ (tochas nas paredes, a 1,6 m ou mais das escritas) ══
  for (const [x, y, z, nx, nz] of [
    [X0 + 0.05, 2.3, 0.2, 1, 0],
    [X1 - 0.05, 2.3, -0.9, -1, 0],
    [X0 + 0.05, 1.4, -3.0, 1, 0],
    [X0 + 0.05, 3.4, -6.6, 1, 0],
    [X1 - 0.05, 3.4, -6.2, -1, 0],
    [X0 + 0.05, 3.4, -10.2, 1, 0],
    [X0 + 0.05, 5.4, -13.8, 1, 0],
    [X1 - 0.05, 5.4, -13.4, -1, 0],
    [X1 - 0.05, 5.6, -17.4, -1, 0],
    [X0 + 0.05, 8.0, -21.2, 1, 0],
    [X1 - 0.05, 8.0, -22.6, -1, 0],
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.0);
  }
  B.flush(kit);

  // ══ O ESTADO ══
  let solved = false;
  let opened = false;
  let doorK = 0;
  let falling = false;
  let clock = 0;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let prevState = ctx.die.state;
  const gate = shotGate(ctx.die);
  const lit = (p: { fire?: number }, on: boolean, dt: number) => (p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6));
  const hang = (q: Pend) => {
    q.state = 'hang';
    q.t = 0;
    q.vy = 0;
    q.flame.visible = false;
    q.ropeMat.color.setHex(ROPE);
  };
  const resetAll = () => {
    for (const q of pend) hang(q);
    for (const pc of pecas) pc.roda.reset();
    place();
    for (const pc of pecas) pc.chain.update(true);
  };
  const burn = (q: Pend) => {
    q.state = 'burn';
    q.t = 0;
    ctx.sfx('ignite', `levad-${q.c.id}`);
  };
  const ropeHit = (q: Pend, p: THREE.Vector3) => {
    if (q.state !== 'hang') return false;
    const s = seg(q);
    return Math.hypot(p.x - q.c.x, p.z - q.c.z) < HIT && p.y > s.bot - 0.3 && p.y < s.top + 0.1;
  };

  // o chão de cada ponto, com as peças onde estão agora (a mesma ordem do `cellOf` do verificador); `feet` escolhe o piso nas peças
  const floorAt = (x: number, z: number, feet: number): { h: number; k: string; lvl?: number } => {
    if (z > Z1) return { h: 0, k: 'fora' };
    if (z < Z0) return { h: PY, k: 'fora' };
    x = Math.min(X1, Math.max(X0, x));
    const pZ = pecas[2];
    if (MURETA.some((r) => inR(r, x, z))) return { h: NI.mureta, k: 'mureta' };
    if (inR(NP, x, z)) {
      if (inR(pZ.p.cesto, x, z) && feet >= pZ.cestoY - 0.25) return { h: pZ.cestoY, k: 'cesto', lvl: 0 };
      return { h: POCO, k: 'poco', lvl: 0 };
    }
    if (z >= E0) return { h: 0, k: 'E' };
    for (const t of SALA.trechos) if (z >= t.z0 && z < t.z1) return { h: trechoH(t, z), k: t.id };
    for (const pc of pecas) {
      const p = pc.p;
      if (z < p.z0 || z >= p.z1) continue;
      if (inR(lajeR(p), x, z) && feet >= pc.lajeY - 0.35) return { h: pc.lajeY, k: 'laje', lvl: p.nivel };
      if (p.id !== 'Z' && inR(p.cesto, x, z) && feet >= pc.cestoY - 0.25) return { h: pc.cestoY, k: 'cesto', lvl: p.nivel };
      return { h: POCO, k: 'poco', lvl: p.nivel };
    }
    return { h: 0, k: 'fora' };
  };
  const groundY = (x: number, z: number, feet = 0) => floorAt(x, z, feet).h;
  const dieY = () => (ctx.die.state === 'hand' ? 99 : ctx.die.pos.y - R);

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    const d = ctx.die;
    // o voo começou: se a mira estava numa corda, só ela queima neste arremesso
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') lock = -1;
    prevState = d.state;
    // ── o dado de Fogo nas cordas ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      for (const [i, q] of pend.entries()) {
        if (!ropeHit(q, d.pos)) continue;
        if (lock >= 0 && lock !== i) continue;
        if (!gate.take()) break;
        burn(q);
        break;
      }
    }
    // ── as cordas queimando e as pedras caindo no fundo do poço ──
    for (const q of pend) {
      if (q.state === 'burn') {
        if (!ctx.paused()) q.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, q.t / BURN);
        const s = seg(q);
        q.flame.visible = true;
        q.flame.material.map = kit.frame(t * 9 + q.c.x);
        q.flame.position.set(q.c.x, s.top - 0.15, q.c.z + 0.03);
        q.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          q.state = 'fall'; // (a pedra soltou: deste quadro em diante ela não pesa na corrente)
          q.vy = 0;
          q.flame.visible = false;
          setRope(q, s.top, s.top - q.c.comp * 0.35); // (o pedaço de cima fica no braço, queimado)
        }
      } else if (q.state === 'fall') {
        q.vy -= 14 * dt;
        q.y += q.vy * dt;
        const fl = POCO + PEDRA;
        if (q.y <= fl) {
          q.y = fl;
          q.state = 'down';
          ctx.sfx('weightDown');
        }
      } else if (q.state === 'down') {
        // o pedaço de corda fica no braço e anda com a peça
        const s = seg(q);
        setRope(q, s.top, s.top - q.c.comp * 0.35);
      }
    }
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const [i, q] of pend.entries()) if (q.state === 'hang') q.ropeMat.color.setHex(aimed === i ? 0xe0b878 : ROPE);
    // ── as correntes ──
    for (const pc of pecas) pc.roda.update(dt);
    place();
    for (const pc of pecas) if (pc.igual) lit(pc.igual.panels[0], pc.roda.held, dt);
    // ── a placa e a porta: a placa afundada a abre; aberta de todo, a sala está resolvida e ela fica aberta ──
    plate.update(dt);
    if (plate.down && !opened) {
      opened = true;
      ctx.sfx('door');
    }
    doorK += ((plate.down || solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (!solved && doorK > 0.95) solved = true;
    door.setOpen(doorK);
    phrase[0].set(plate.down || solved);
    phrase[1].set(doorK > 0.25);
    phrase[2].set(doorK > 0.95);
    phrase[3].set(doorK > 0.95);
    for (const l of phrase) l.update(dt, t);
    // ── CAIR NUM POÇO (ou ir junto com uma laje que desce para dentro dele): o escuro, a volta à entrada, e a Casa repõe tudo ──
    if (!falling) {
      const p = ctx.player.pos;
      const feet = ctx.feetY();
      const f = floorAt(p.x, p.z, feet);
      if (f.lvl !== undefined && (feet < f.lvl - 0.6 || (f.k === 'cesto' && feet < f.h + 0.15))) {
        falling = true;
        ctx.blackout(2.5, () => {
          resetAll();
          ctx.toEntrance();
          falling = false;
        });
      }
    }
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__levadicas = {
      state: () => ({
        pontes: pecas.map((pc) => ({ id: pc.p.id, laje: +pc.lajeY.toFixed(2), cesto: +pc.cestoY.toFixed(2), k: +pc.roda.k.toFixed(3), massa: [massa(pc.p, 'laje'), massa(pc.p, 'cesto')], igual: pc.roda.held, moving: pc.roda.moving })),
        cordas: pend.map((q) => `${q.c.id}:${q.state}`),
        placa: plate.down,
        door: +doorK.toFixed(2),
        solved,
        falling,
        lock,
      }),
      // onde ficam as coisas (para os testes mirarem de verdade)
      rope: (id: string) => {
        const q = pend.find((r) => r.c.id === id)!;
        const s = seg(q);
        return [q.c.x, (s.top + s.bot) / 2, q.c.z];
      },
      cesto: (id: string) => {
        const pc = pecas.find((r) => r.p.id === id)!;
        const C = pc.p.cesto;
        return [C.x1 - 0.35, pc.cestoY, (C.z0 + C.z1) / 2];
      },
      burn: (id: string) => {
        const q = pend.find((r) => r.c.id === id)!;
        if (q.state === 'hang') burn(q);
      },
      SALA,
    };

  return {
    chapter: 2,
    name: 'As Pontes Levadiças',
    subtitle: T('Cada ponte tem o seu peso.', 'Each bridge has its own weight.', 'Cada puente tiene su peso.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    exitDy: PY,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 8, far: 34 },
    ambient: { color: 0x5c7c76, intensity: 0.95 },
    boxes: [...boxes, ...kit.boxes, ...plate.boxes, ...pecas.flatMap((pc) => [pc.lajeBox, ...pc.cestoBoxes.map((c) => c.b), ...pc.armBoxes.map((a) => a.b), pc.chBox.laje, pc.chBox.cesto]), ...pend.map((q) => q.box)],
    ambience: { size: 0.95, drips: [{ x: -5.5, y: POCO, z: -3.2 }, { x: 5.8, y: POCO, z: -17.2 }] },
    rects: () => [
      ...rects,
      ...kit.rects,
      ...entrance.rects(),
      ...door.rects(doorK > 0.9),
      ...chainRects(),
      // (os cestos e as pedras, para quem está no fundo do poço, embaixo deles: o cesto até a borda; a pedra pendurada ou caída. Ninguém mais chega
      // perto deles: os cestos ficam a 0,8 m da beira, o da Z atrás da mureta)
      ...pecas.map((pc) => [pc.p.cesto.x0, pc.p.cesto.z0, pc.p.cesto.x1, pc.p.cesto.z1, pc.cestoY + pc.p.cesto.borda] as Rect),
      ...pend.map((q) => [q.c.x - PEDRA / 2 - 0.04, q.c.z - PEDRA / 2 - 0.04, q.c.x + PEDRA / 2 + 0.04, q.c.z + PEDRA / 2 + 0.04, q.y + 0.04] as Rect),
    ],
    // a mira de Fogo: sobre uma corda ainda presa (o raio passa a menos de 20 cm dela, na altura dela)
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = dir.x * dir.x + dir.z * dir.z;
      if (hh > 1e-6)
        pend.forEach((q, i) => {
          if (q.state !== 'hang') return;
          const tt = ((q.c.x - o.x) * dir.x + (q.c.z - o.z) * dir.z) / hh;
          if (!(tt > 0.3 && tt < 12)) return;
          const lat = Math.hypot(o.x + dir.x * tt - q.c.x, o.z + dir.z * tt - q.c.z);
          const py = o.y + dir.y * tt;
          const s = seg(q);
          if (lat > 0.2 || py < s.bot - PEDRA - 0.1 || py > s.top + 0.05) return;
          if (tt < bt) {
            bt = tt;
            bi = i;
            best = V3(q.c.x, Math.max(s.bot + 0.06, Math.min(s.top - 0.06, py)), q.c.z);
          }
        });
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      pend.forEach((q, i) => {
        if (q.state !== 'hang' || (lock >= 0 && lock !== i)) return;
        const s = seg(q);
        const c = V3(q.c.x, Math.max(s.bot + 0.06, Math.min(s.top - 0.06, p.y)), q.c.z);
        const dd = c.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = c;
        }
      });
      return best;
    },
    clampDie(p, vel, e, r) {
      if (p.y > RH - r) {
        p.y = RH - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + r) {
        p.x = X0 + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - r) {
        p.x = X1 - r;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + r + 0.03) {
        p.z = Z0 + r + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - r) {
        p.z = Z1 - r;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // (o dado também escolhe o piso: em cima de uma peça ou embaixo dela, no fundo do poço)
    dieFloor: (x, z) => floorAt(x, z, dieY() + 0.1).h,
    holdsDie: () => plate.holds() || pecas.some((pc) => onLaje(pc.p, pc.lajeY) || onCesto(pc.p, pc.cestoY)),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      solved = false;
      opened = false;
      doorK = 0;
      falling = false;
      door.setOpen(0);
      plate.reset();
      resetAll();
      for (const l of phrase) l.set(false);
      for (const pc of pecas) if (pc.igual) pc.igual.panels[0].fire = 0;
    },
    skip() {
      // resolvida: as três pontes como o jogador as deixou (X e Y em cima, IGUAL; a Z no fundo), a corda ry queimada e a porta aberta
      solved = true;
      opened = true;
      doorK = 1;
      door.setOpen(1);
      const ry = pend.find((q) => q.c.id === 'ry')!;
      ry.state = 'down';
      ry.y = POCO + PEDRA;
      pecas[0].roda.set(0);
      pecas[1].roda.set(0);
      place();
      for (const pc of pecas) pc.chain.update(true);
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// ── as peças de desenho da sala (as mesmas do Contrapeso) ───────────────────────────────────────────────────────────────────────────────────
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
  bake(parent: THREE.Object3D, surfaces: THREE.Object3D[] | null) {
    this.by.forEach((geos, mat) => {
      const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
      geos.forEach((g) => g.dispose());
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      surfaces?.push(m);
    });
    this.by.clear();
  }
}
