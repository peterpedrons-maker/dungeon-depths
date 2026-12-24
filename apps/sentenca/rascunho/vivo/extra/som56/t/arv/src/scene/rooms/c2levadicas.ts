// CAPÍTULO 2 · SALA 8 · AS PONTES LEVADIÇAS (refeita pela régua em 06/12: docs/DIFICULDADE.md §19, DESIGN.md §170; faixa 3;
// `tools/verify_c2_levadicas.mjs`; a 1ª versão, §133, fica no PUZZLES.md como registro). Fogo + Peso.
// A sala SOBE 6 m em três lances, cada um do outro lado de um poço de parede a parede: a ENTRADA (0), a ILHA 1 (de 0 a 2, com a escada), a ILHA 2
// (de 2 a 4), o PATAMAR (de 4 a 6, a placa e a porta). Sobre cada poço, uma PONTE LEVADIÇA: a LAJE (um GRANDE) numa corrente que passa por uma roda
// até o CESTO (a corrente na roda, `pesoRoda.ts`: o mais pesado desce; IGUAL, fica onde está; a Casa não pesa gente). PEQUENO 1, GRANDE 2, o dado 2.
// Das lajes e dos cestos pendem PEDRAS EM CADEIA (pedras que pendem de pedras, a lição da Balança do cap. 1): o Fogo queima uma corda e cai a pedra
// dela e tudo o que pende dela, no fundo do poço (que não é peça de corrente nenhuma). Cinco cordas por ponte.
//   X (a 0): laje 2 + GRANDE·GRANDE (cadeia) · cesto PEQUENO preso + GRANDE·PEQUENO·PEQUENO (cadeia) = 6 contra 5
//   Y (a 2): laje 2 + PEQUENO·GRANDE·GRANDE · cesto GRANDE e PEQUENO presos + PEQUENO·GRANDE = 7 contra 6
//   Z (a 4): laje 2 + PEQUENO·GRANDE·PEQUENO e GRANDE·PEQUENO · cesto GRANDE e PEQUENO presos, NO NICHO DA ENTRADA (a corrente pelo teto) = 9 contra 3
// O cesto da X e o da Y ficam guardados numa CAIXA DE PEDRA pendurada no alto enquanto a ponte está embaixo: o dado não chega neles e o Fogo não vê
// as cordas deles. A ponte só sobe pelo Fogo, PASSANDO DO PONTO (a laje fica mais leve que o cesto); subindo, o cesto desce da caixa e as pedras dele
// aparecem; acerta-se queimando pedras do cesto até IGUAL, e IGUAL fica onde está: em cima. A Z não se acerta do outro lado (o cesto dela não tem
// corda): fica IGUAL embaixo, da ilha 2, e o dado no cesto dela, da entrada, a ergue (a VOLTA).
// O JULGAMENTO: o dado de Peso na placa do patamar. A Casa lê «IGUAL TODOS CONFIRMADO» (na parede do fundo): as três pontes IGUAIS, não só em cima.
// Errado: `ctx.recusa` (o escuro; a sala inteira volta ao começo e o jogador, à entrada). Cair num poço: o escuro, a volta à entrada, e a Casa repõe
// tudo (não é julgamento: é o jeito de recomeçar de uma sala sem saída, como antes).
// Solução: 1) da entrada, queimar a corda de BAIXO da laje X (cai um GRANDE: 4 contra 5, a X sobe); 2) queimar a corda de baixo do cesto X (cai um
// PEQUENO: 4 = 4); 3) da ilha 1, queimar a corda do MEIO da laje Y (caem os dois GRANDES: 3 contra 6, a Y sobe); 4) queimar a corda de CIMA do cesto Y
// (cai tudo: 3 = 3); 5) da ilha 2, na Z: a corda do meio da cadeia da esquerda (caem GRANDE e PEQUENO) e a de cima da da direita (cai tudo): 3 = 3,
// embaixo; 6) VOLTAR À ENTRADA e o dado no cesto Z (5 contra 3, a Z sobe); 7) atravessar as três; 8) recolher (a Z fica: IGUAL); 9) o dado na placa.
// A arte (cenógrafo, DESIGN.md §133.1): a verga com uma viga e uma máquina por poço, a viga-guia da corrente da Z, as beiras claras, os lampiões
// no fundo dos poços, o braço da laje em cinta clara (da ponte) e os dos cestos em esquadro escuro (do cesto), o nicho como lugar. As caixas do
// contrapeso, o mastro e as pedras caídas: §170.1 (a caixa pendurada da verga, com esqueleto de ferro; a pedra que assenta fora do prumo).
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine } from '../burnline';
import { Batch, chainGeometry, corbel, perMeter, pesoMats, seep, shallowPool, stoneBeam, tideLine, wetPatch } from '../peso';
import { makePlate } from '../pesoFisica';
import { arcOver, makeRoda, rodaChain, rodaWheel, type Roda } from '../pesoRoda';
import { PLANTA_ON, planDoors } from '../plan';
import { shotGate } from './shell';
import { traces } from './dress';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra, z +2 na parede da entrada e -24 no fundo, y 0 = o chão da entrada. A sala SOBE 6 m: a
// entrada a 0 (no mundo, -14), a porta a +6 (-8). Cada corda: a ponte, o lado (laje ou cesto), o peso da pedra dela, onde pende (x, z), o
// comprimento da corda e `pai` (a corda da pedra de onde ela pende; sem pai, pende do braço de ferro da peça).
const SALA = {
  "sala": { "X0": -7, "X1": 7, "Z0": -24, "Z1": 2, "TETO": 9.5, "POCO": -4.5, "porta": { "x": 0, "y": 6 } },
  "E": { "z0": -1.6, "y": 0 },
  "degrau": { "alto": 0.2, "piso": 0.25 },
  "trechos": [
    { "id": "I1", "z0": -8.8, "z1": -4.4, "lo": 0, "hi": 2, "pe": 1.0 },
    { "id": "I2", "z0": -16.0, "z1": -11.6, "lo": 2, "hi": 4, "pe": 1.0 },
    { "id": "P", "z0": -24.0, "z1": -18.8, "lo": 4, "hi": 6, "pe": 1.0 }
  ],
  "pedra": { "1": 0.28, "2": 0.38 },
  "alca": 1.2,
  "pontes": [
    { "id": "X", "z0": -4.4, "z1": -1.6, "nivel": 0, "curso": 3,
      "laje": { "x0": -1.4, "x1": 1.4, "esp": 0.6, "peso": 2 },
      "cesto": { "x0": 3.3, "x1": 4.5, "z0": -3.6, "z1": -2.4, "alto": 3.4, "borda": 0.5, "fixas": [1] },
      "roda": { "x": 2.675, "y": 5.95, "z": -3.0, "r": 1.225 },
      "caixa": { "x0": 3.12, "x1": 5.18, "z0": -3.78, "z1": -2.22, "y0": 1.5, "y1": 4.64, "parede": 0.12 } },
    { "id": "Y", "z0": -11.6, "z1": -8.8, "nivel": 2, "curso": 3,
      "laje": { "x0": -1.4, "x1": 1.4, "esp": 0.6, "peso": 2 },
      "cesto": { "x0": 3.3, "x1": 4.5, "z0": -10.8, "z1": -9.6, "alto": 5.0, "borda": 0.5, "fixas": [2, 1] },
      "roda": { "x": 2.675, "y": 7.525, "z": -10.2, "r": 1.225 },
      "caixa": { "x0": 3.12, "x1": 5.18, "z0": -10.98, "z1": -9.42, "y0": 3.4, "y1": 6.21, "parede": 0.12 } },
    { "id": "Z", "z0": -18.8, "z1": -16.0, "nivel": 4, "curso": 3,
      "laje": { "x0": -1.4, "x1": 1.4, "esp": 0.6, "peso": 2 },
      "cesto": { "x0": 5.4, "x1": 6.6, "z0": 0.5, "z1": 1.7, "alto": 0.4, "borda": 0.5, "fixas": [2, 1] },
      "polias": [[1.45, 8.7, -17.4], [1.45, 8.7, 1.1], [6.0, 8.7, 1.1]], "r": 0.35 }
  ],
  "cordas": [
    { "id": "xa1", "ponte": "X", "lado": "laje", "peso": 2, "x": -1.8, "z": -3.0, "comp": 0.18, "pai": null },
    { "id": "xa2", "ponte": "X", "lado": "laje", "peso": 2, "x": -1.8, "z": -3.0, "comp": 0.22, "pai": "xa1" },
    { "id": "xc1", "ponte": "X", "lado": "cesto", "peso": 2, "x": 4.8, "z": -3.0, "comp": 0.2, "pai": null },
    { "id": "xc2", "ponte": "X", "lado": "cesto", "peso": 1, "x": 4.8, "z": -3.0, "comp": 0.22, "pai": "xc1" },
    { "id": "xc3", "ponte": "X", "lado": "cesto", "peso": 1, "x": 4.8, "z": -3.0, "comp": 0.22, "pai": "xc2" },
    { "id": "ya1", "ponte": "Y", "lado": "laje", "peso": 1, "x": -1.8, "z": -10.2, "comp": 0.2, "pai": null },
    { "id": "ya2", "ponte": "Y", "lado": "laje", "peso": 2, "x": -1.8, "z": -10.2, "comp": 0.22, "pai": "ya1" },
    { "id": "ya3", "ponte": "Y", "lado": "laje", "peso": 2, "x": -1.8, "z": -10.2, "comp": 0.22, "pai": "ya2" },
    { "id": "yc1", "ponte": "Y", "lado": "cesto", "peso": 1, "x": 4.8, "z": -10.2, "comp": 0.2, "pai": null },
    { "id": "yc2", "ponte": "Y", "lado": "cesto", "peso": 2, "x": 4.8, "z": -10.2, "comp": 0.22, "pai": "yc1" },
    { "id": "zd1", "ponte": "Z", "lado": "laje", "peso": 1, "x": -1.8, "z": -17.4, "comp": 0.2, "pai": null },
    { "id": "zd2", "ponte": "Z", "lado": "laje", "peso": 2, "x": -1.8, "z": -17.4, "comp": 0.22, "pai": "zd1" },
    { "id": "zd3", "ponte": "Z", "lado": "laje", "peso": 1, "x": -1.8, "z": -17.4, "comp": 0.22, "pai": "zd2" },
    { "id": "ze1", "ponte": "Z", "lado": "laje", "peso": 2, "x": 1.85, "z": -16.7, "comp": 0.2, "pai": null },
    { "id": "ze2", "ponte": "Z", "lado": "laje", "peso": 1, "x": 1.85, "z": -16.7, "comp": 0.22, "pai": "ze1" }
  ],
  "queima": { "folga": 0.1 },
  "mastro": 3.6,
  "nicho": { "mureta": 0.5, "x0": 5.1, "z0": 0.2, "poco": { "x0": 5.3, "x1": 7, "z0": 0.4, "z1": 2 } },
  "placa": { "x": 2.6, "z": -23.1, "half": 0.4 },
  "lei": { "x": -4.9, "y": 7.2, "size": 0.48 },
  "leitura": 0.8,
  "dado": 2,
  "solucao": ["xa2", "xc3", "ya2", "yc1", "zd2", "ze1"]
}; // fim da SALA


type R4 = { x0: number; x1: number; z0: number; z1: number };
type Ponte = (typeof SALA.pontes)[number];
type Corda = (typeof SALA.cordas)[number];
const inR = (r: R4, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const TW = 0.4;
// O FOGO NA CORDA (enigmista, DESIGN.md §133.2): o dado de Fogo queima a corda quando ENCOSTA nela ou no ferro de onde ela pende (a ponta do braço,
// o olhal; no cesto, o esquadro em cima da ponta). Antes só valia a corda, a 24 cm do centro do dado; mas o braço fica bem em cima dela, e o dado
// (raio 22 cm) que vem de cima, de uma ilha, batia no braço e voltava antes de chegar perto: a ry só queimava mirando o pé dela, e só com muitos
// quadros por segundo (no navegador dos testes, nunca). Agora a zona
// é um cilindro em volta da corda, de raio R + `queima.folga` (32 cm), do pé da pedra até o alto do ferro + R: o dado que bate na ponta do braço
// queima. A conta é feita a cada passo da física do dado (`clampDie`, 120 por segundo, antes de a caixa o empurrar), não só uma vez por quadro: o
// quique no braço não escapa. `tools/verify_c2_levadicas.mjs` simula o mesmo arremesso (a mão, o arco da mira, as caixas, esta zona).
const FOLGA = SALA.queima.folga;
const BURN = 0.8; // a corda queimando até soltar (depois da cena do dado)
const MASTRO = SALA.mastro; // o braço no alto do mastro da laje, acima do piso dela (de onde pendem as cadeias da laje)
// o lado da pedra pelo peso (PEQUENO 0,28, GRANDE 0,38: o tamanho é o peso, à vista)
const PS = (w: number) => (SALA.pedra as Record<string, number>)[String(w)];
const ALCA = SALA.alca; // (a alça do cesto: as correntinhas sobem até 1,2 m acima do fundo dele)
const fixasOf = (p: Ponte) => p.cesto.fixas as number[];
const caixaOf = (p: Ponte) => (p as { caixa?: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; parede: number } }).caixa;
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
// onde ficam as pedras presas no fundo do cesto: na metade de dentro (o dado vai na de fora), em fila ao longo de z
const fixaPos = (p: Ponte) => {
  const C = p.cesto;
  const fx = fixasOf(p);
  const CZ = (C.z0 + C.z1) / 2;
  return fx.map((w, i) => ({ w, s: PS(w), x: C.x0 + 0.1 + PS(w) / 2, z: CZ + (i - (fx.length - 1) / 2) * 0.5 }));
};
const pz = (p: Ponte) => (p.z0 + p.z1) / 2;
type RodaD = { x: number; y: number; z: number; r: number };
const rodaOf = (p: Ponte): RodaD | undefined => (p as { roda?: RodaD }).roda;
const ORELHA = 1.45; // a orelha da corrente, na face direita da laje (x)
// (a arte) a VERGA no alto: uma viga de pedra lavrada atravessa a sala em cima de cada poço (as rodas X e Y e a polia da Z pendem dela) e uma no
// canto da entrada (as polias do nicho); a VIGA-GUIA corre em z por cima da corrente da Z, do poço Z até a entrada. Tudo acima da corrente da Z
// (8,7 m) e de onde o dado chega arremessado de uma ilha (o Fogo da ilha 2 sobe até ~8,4 m)
const BEAM_Y = 8.92; // o fundo das vigas que atravessam
const GUIDE_Y = 8.98; // o fundo da viga-guia
const BEAM_Z = [1.1, -3.0, -10.2, -17.25]; // (a do canto da entrada, a do poço X, a do Y, a do Z)
const ROLETES = [-1.3, -5.2, -8.4, -12.4, -15.2]; // (os roletes da corrente da Z, entre as vigas)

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
  // (a arte) a pedra aferida tem um fundo de luz própria, fraco: vistas de cima, na sombra do braço e do fundo do poço, as pedras penduradas
  // sumiam no preto. Vale para TODAS as peças claras (lajes, os PEQUENOS presos e os três pendurados): nenhuma pedra fica mais legível que a outra
  PALE.emissive.setHex(0x23282a);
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
    y: number; // (o alto da pedra: pendurada, caindo ou no fundo)
    vy: number;
    s: number; // (o lado da pedra: o tamanho é o peso)
    pai: Pend | null; // (a pedra de onde esta pende; sem pai, o braço de ferro da peça)
    kids: Pend[]; // (as que pendem desta, em cadeia)
    rest: number; // (no fundo: o alto dela, empilhada com as da mesma cadeia)
    lay: { dx: number; dz: number; ry: number }; // (a arte, §170.1) como ela assenta no fundo: um palmo fora do prumo e um giro, fixos por pedra
    rope: THREE.Mesh;
    ropeMat: THREE.MeshLambertMaterial;
    stone: THREE.Group;
    box: Box;
    flame: THREE.Sprite;
  }
  const pend: Pend[] = [];
  // (a arte, §170.1) o jeito de cada pedra assentar no fundo: até 4,5 cm fora do prumo (menos que um sexto da pedra: a de cima fica bem apoiada
  // na de baixo, e a caixa do dado, com a folga dela, ainda a cobre) e até ±0,4 rad de giro. Fixo por pedra (o mesmo a cada queda)
  const layOf = (i: number) => {
    const h = (k: number) => {
      const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return (v - Math.floor(v)) * 2 - 1;
    };
    return { dx: h(1) * 0.045, dz: h(2) * 0.045, ry: h(3) * 0.4 };
  };
  const hangsQ = (q: Pend) => q.state === 'hang' || q.state === 'burn';
  // o que um lado pesa: a laje (um GRANDE) ou as pedras presas no cesto, e toda pedra que ainda pende daquele lado (em cadeia, a de baixo cai com a
  // de cima)
  const massa = (p: Ponte, lado: 'laje' | 'cesto') => {
    let m = lado === 'laje' ? p.laje.peso : fixasOf(p).reduce((a, b) => a + b, 0);
    for (const q of pend) if (q.p.id === p.id && q.c.lado === lado && hangsQ(q)) m += q.c.peso;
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
      // O MASTRO (§170): as cadeias do lado da laje pendem de um mastro de ferro claro preso na face da laje (a cinta abraça a laje), com o braço
      // no alto, MASTRO m acima do piso dela. Com a ponte no fundo, as pedras ficam perto da altura da beira de cá (o Fogo chega nelas de lado, não
      // de cima, onde a pedra de cima taparia a corda de baixo); com a ponte em cima, ao lado do caminho, na altura do peito. Tudo dentro das caixas
      // do mastro e do braço. (O acabamento, §170.1: o chapéu, a sapata e os rebites, mais abaixo)
      for (const c of SALA.cordas) if (c.ponte === p.id && c.lado === 'laje' && !c.pai) {
        const a0 = c.x < cx ? p.laje.x0 : p.laje.x1;
        const sd = Math.sign(c.x - a0);
        const xp = a0 + sd * 0.07; // (o mastro, rente à face)
        P.box(0.026, ESP + 0.05, 0.15, ironM, a0 + sd * 0.013, -ESP / 2, c.z); // a cinta na face do mastro
        P.box(0.026, ESP + 0.05, 0.15, ironM, (a0 === p.laje.x0 ? p.laje.x1 : p.laje.x0) - sd * 0.013, -ESP / 2, c.z); // e na outra face
        P.box(W + 0.05, 0.026, 0.15, ironM, cx, -ESP - 0.013, c.z); // e por baixo
        P.box(0.09, ESP + MASTRO + 0.05, 0.09, ironM, xp, (MASTRO - ESP) / 2, c.z); // o mastro
        P.box(Math.abs(c.x - xp) + 0.1, 0.08, 0.1, ironM, (xp + c.x) / 2, MASTRO, c.z); // o braço no alto
        // a mão-francesa do braço
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.06), ironM);
        br.position.set(xp + sd * 0.14, MASTRO - 0.14, c.z);
        br.rotation.z = sd * Math.PI / 4;
        P.add(br);
        P.box(0.1, 0.03, 0.13, ironM, c.x, MASTRO - 0.055, c.z); // a chapa do olhal, embaixo da ponta
        P.add(placed(new THREE.TorusGeometry(0.035, 0.012, 4, 8), darkM, c.x, MASTRO - 0.095, c.z));
        // (a arte, §170.1) o acabamento do mastro, tudo dentro das caixas dele e do braço: o chapéu no alto (o mastro termina, não é cortado),
        // a sapata onde ele assenta na cinta da laje e os rebites da cinta
        P.box(0.12, 0.03, 0.12, darkM, xp, MASTRO + 0.04 + 0.015, c.z);
        P.box(0.12, 0.05, 0.12, darkM, xp, 0.025, c.z);
        for (const dz of [-0.057, 0.057]) P.box(0.02, 0.035, 0.03, darkM, a0 + sd * 0.03, -ESP / 2, c.z + dz);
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
      // as pedras PRESAS no fundo (na metade de dentro, em fila ao longo de z; o tamanho é o peso)
      for (const f of fixaPos(p)) {
        P.box(f.s, f.s, f.s, PALE, f.x, f.s / 2, f.z);
        P.box(f.s + 0.04, 0.04, f.s + 0.04, ironM, f.x, 0.02, f.z);
      }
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
      // (a arte) é DO CESTO: o mesmo ferro escuro das varas dele, com o ESQUADRO que desce do aro até a ponta (o braço e o cesto são uma peça
      // só) e a chapa do olhal; o braço da laje é a cinta clara em volta da pedra
      for (const c of SALA.cordas) if (c.ponte === p.id && c.lado === 'cesto' && !c.pai) {
        const a0 = c.x > CX ? C.x1 : C.x0;
        const sd = Math.sign(c.x - a0);
        P.box(Math.abs(c.x - a0) + 0.06, 0.07, 0.09, darkM, (c.x + a0) / 2, -0.06, c.z);
        P.box(0.05, B0 + 0.03, 0.07, darkM, a0 + sd * 0.025, (B0 - 0.06) / 2, c.z); // a vara do aro, mais grossa ali
        const ax = a0 + sd * 0.03;
        const ay = B0 - 0.04;
        const bx = c.x - sd * 0.01;
        const by = -0.03;
        const dl = Math.hypot(bx - ax, by - ay);
        const sq = new THREE.Mesh(new THREE.BoxGeometry(dl, 0.045, 0.06), darkM);
        sq.position.set((ax + bx) / 2, (ay + by) / 2, c.z);
        sq.rotation.z = Math.atan2(by - ay, bx - ax);
        P.add(sq);
        P.box(0.09, 0.03, 0.11, darkM, c.x, -0.085, c.z); // a chapa do olhal
      }
      P.bake(cesto, kit.surfaces);
      const apex = V3(CX, ALCA, CZ);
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
    for (const c of SALA.cordas) if (c.ponte === p.id && !c.pai) {
      const a0 = c.lado === 'laje' ? (c.x < cx ? p.laje.x0 : p.laje.x1) : c.x > CX ? C.x1 : C.x0;
      const y0 = c.lado === 'laje' ? MASTRO - 0.1 : -0.1;
      armBoxes.push({ b: { min: V3(Math.min(a0, c.x) - 0.04, 0, c.z - 0.06), max: V3(Math.max(a0, c.x) + 0.04, 0, c.z + 0.06) }, y0, y1: y0 + 0.16, laje: c.lado === 'laje' });
      // o mastro da laje (do pé da cinta ao braço) e o esquadro do braço do cesto, do aro até a ponta
      if (c.lado === 'laje') {
        const xp = a0 + Math.sign(c.x - a0) * 0.07;
        armBoxes.push({ b: { min: V3(xp - 0.06, 0, c.z - 0.06), max: V3(xp + 0.06, 0, c.z + 0.06) }, y0: -ESP - 0.03, y1: MASTRO, laje: true });
      }
      else armBoxes.push({ b: { min: V3(Math.min(a0, c.x) - 0.03, 0, c.z - 0.05), max: V3(Math.max(a0, c.x) + 0.03, 0, c.z + 0.05) }, y0: -0.1, y1: C.borda + 0.03, laje: false });
    }
    const cestoBoxes = [
      { b: { min: V3(C.x0, 0, C.z0), max: V3(C.x1, 0, C.z1) }, y0: -0.07, y1: 0.0 },
      ...fixaPos(p).map((f) => ({ b: { min: V3(f.x - f.s / 2, 0, f.z - f.s / 2), max: V3(f.x + f.s / 2, 0, f.z + f.s / 2) }, y0: 0, y1: f.s })),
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
      // o garfo até a viga do poço (a arte: duas chapas largas com travessas, a roda pende da viga de pedra que atravessa a sala) e o eixo
      for (const dz of [-0.16, 0.22]) B.add(placed(new THREE.BoxGeometry(0.2, RH - rd.y, 0.05), darkM, rd.x, (RH + rd.y) / 2, rd.z + dz));
      for (let y = rd.y + rd.r + 0.5; y < BEAM_Y - 0.3; y += 1.6) B.add(placed(new THREE.BoxGeometry(0.16, 0.08, 0.44), ironM, rd.x, y, rd.z + 0.03));
      B.add(placed(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 6).rotateX(Math.PI / 2), ironM, rd.x, rd.y, rd.z + 0.03));
      boxes.push({ min: V3(rd.x - rd.r - 0.08, rd.y - rd.r - 0.08, rd.z - 0.3), max: V3(rd.x + rd.r + 0.08, RH, rd.z + 0.32) });
      // a cartela do IGUAL (parada, na frente do cubo)
      B.stone(0.64, 0.6, 0.06, M.dressed, rd.x, rd.y, rd.z + 0.29);
      pc.igual = kit.inscribe({ words: ['igual'], x: rd.x, y: rd.y, z: rd.z + 0.325, nx: 0, nz: 1, size: 0.3, age: 0.2, seed: 830 + rd.y * 10, frame: true });
      boxes.push({ min: V3(rd.x - 0.34, rd.y - 0.32, rd.z + 0.25), max: V3(rd.x + 0.34, rd.y + 0.32, rd.z + 0.34) });
      pc.chain = rodaChain(kit, M, () => [V3(ORELHA, pc.lajeY - 0.2, rd.z), ...arcOver(c, rd.r, V3(-1, 0, 0), 14), V3(CX, pc.cestoY + ALCA, rd.z)]);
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
      // (a arte) a corrente da Z é a PISTA DA VOLTA: elos maiores que os das outras e um ferro um pouco mais claro (no alto escuro, a 8,7 m, a de
      // antes sumia). Ela corre embaixo da VIGA-GUIA (a viga longa no teto, de cima do poço Z até a entrada) e passa por cima de ROLETES que giram
      // com ela; o caminho e o comprimento são os mesmos
      const zc = rodaChain(kit, M, () => [V3(ORELHA, pc.lajeY - 0.2, pl[0].z), V3(ORELHA, pl[0].y, pl[0].z), V3(pl[1].x, pl[1].y, pl[1].z), V3(pl[2].x, pl[2].y, pl[2].z), V3(CX, pc.cestoY + ALCA, CZ)], { link: 0.21, thick: 0.045 });
      zc.mesh.material = new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xffffff, emissive: 0x2a3240 });
      pc.chain = zc;
      for (const rz of ROLETES) {
        const rr = 0.1;
        wheels.push(rodaWheel(kit, M, { c: V3(pl[0].x, pl[0].y - 0.06 - rr - 0.045, rz), r: rr, axis: 'x', aSide: V3(pl[0].x, 0, rz - 1), tube: 0.04 }));
        // o estribo: duas chapas que descem da viga-guia de um lado e do outro da corrente, e o eixo
        for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.03, GUIDE_Y - (pl[0].y - 0.32), 0.12), darkM, pl[0].x + s * 0.1, (GUIDE_Y + pl[0].y - 0.32) / 2, rz));
        B.add(placed(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 6).rotateZ(Math.PI / 2), ironM, pl[0].x, pl[0].y - 0.06 - rr - 0.045, rz));
        boxes.push({ min: V3(pl[0].x - 0.13, pl[0].y - 0.4, rz - 0.15), max: V3(pl[0].x + 0.13, pl[0].y - 0.15, rz + 0.15) }); // (embaixo da caixa da corrente)
      }
    }
    pc.chBox = chBox;
  }
  // AS CAIXAS DO CONTRAPESO (X e Y): uma caixa de pedra pendurada da verga, aberta embaixo e em cima, em volta do curso de cima do cesto. Com a
  // ponte embaixo, o cesto e as pedras dele ficam DENTRO: o dado não chega nele (a mira bate na caixa) e o Fogo não vê as cordas dele. Com a ponte
  // em cima, o cesto desce abaixo da boca da caixa e tudo aparece. A boca fica abaixo do olho de quem está do lado de cá (a entrada para a X, o
  // alto da ilha 1 para a Y): ninguém vê para dentro por baixo. (O acabamento: logo abaixo, §170.1)
  // (a arte, §170.1) A CAIXA PENDURADA: lia como coluna de alvenaria parada no ar. Agora é uma peça feita: as quatro paredes em LAJES INTEIRAS
  // (a pedra do contrapeso, `M.mono`, sem as fiadas da parede da sala), presas por um esqueleto de ferro escuro (as cantoneiras nas quatro quinas,
  // a cinta da boca, a do meio e a de cima, com rebites), e PENDURADA DA VERGA por dois pares de tirantes que sobem das orelhas da tampa até uma
  // SELA de ferro que abraça a viga do poço. As duas caixas iguais em tudo (nada diz qual é qual, nada aponta). Tudo da boca para cima: a linha
  // de vista até o cesto, a mira e as caixas do dado não mudam (os tirantes ficam acima de onde o dado chega; a 35 cm ou mais da roda em z).
  const caixaM = (M.mono as THREE.MeshLambertMaterial).clone();
  caixaM.color.setScalar(1.18); // (o claro da cantaria lavrada da sala: no tom do contrapeso, 0xb4bcb8, a caixa virava um bloco preto na sombra)
  for (const p of SALA.pontes) {
    const cx0 = caixaOf(p);
    if (!cx0) continue;
    const { x0, x1, z0, z1, y0, y1, parede: t } = cx0;
    const wall = (ax0: number, ax1: number, az0: number, az1: number) => block(ax0, ax1, az0, az1, y0, y1, false, caixaM);
    wall(x0 - t, x0, z0 - t, z1 + t);
    wall(x1, x1 + t, z0 - t, z1 + t);
    wall(x0, x1, z0 - t, z0);
    wall(x0, x1, z1, z1 + t);
    // a TAMPA de pedra em cima, com o furo da corrente (o dado não cai dentro por cima: o furo tem 30 cm, o dado 44)
    const rd = rodaOf(p)!;
    const hx = rd.x + rd.r, hz = rd.z, H = 0.15;
    for (const [a0, a1, b0, b1] of [[x0, hx - H, z0, z1], [hx + H, x1, z0, z1], [hx - H, hx + H, z0, hz - H], [hx - H, hx + H, hz + H, z1]] as const)
      if (a1 > a0 + 0.01 && b1 > b0 + 0.01) block(a0, a1, b0, b1, y1 - 0.1, y1, false, caixaM);
    // a cinta de ferro na boca (a borda de baixo, que se lê de longe)
    for (const [w, d, x, z] of [[x1 - x0 + 2 * t + 0.04, 0.05, (x0 + x1) / 2, z0 - t - 0.01], [x1 - x0 + 2 * t + 0.04, 0.05, (x0 + x1) / 2, z1 + t + 0.01], [0.05, z1 - z0 + 2 * t, x0 - t - 0.01, (z0 + z1) / 2], [0.05, z1 - z0 + 2 * t, x1 + t + 0.01, (z0 + z1) / 2]] as const)
      B.add(placed(new THREE.BoxGeometry(w, 0.12, d), darkM, x, y0 + 0.06, z));
    // ── (a arte, §170.1) o esqueleto de ferro e a suspensão ──
    const ox0 = x0 - t, ox1 = x1 + t, oz0 = z0 - t, oz1 = z1 + t;
    // as cantoneiras: um L de duas chapas em cada quina, da boca à tampa (2,5 cm para fora da pedra: dentro da folga da caixa do dado)
    for (const [ex, ez, sx, sz] of [[ox0, oz0, -1, -1], [ox1, oz0, 1, -1], [ox0, oz1, -1, 1], [ox1, oz1, 1, 1]] as const) {
      B.add(placed(new THREE.BoxGeometry(0.025, y1 - y0, 0.13), darkM, ex + sx * 0.0125, (y0 + y1) / 2, ez - sz * 0.04));
      B.add(placed(new THREE.BoxGeometry(0.13, y1 - y0, 0.025), darkM, ex - sx * 0.04, (y0 + y1) / 2, ez + sz * 0.0125));
    }
    // a cinta do meio e a de cima (iguais à da boca), com rebites claros que pegam a luz (só nestas: as duas ficam acima de onde o dado chega)
    for (const yb of [(y0 + y1) / 2, y1 - 0.08]) {
      for (const [w, d, x, z] of [[ox1 - ox0 + 0.04, 0.05, (x0 + x1) / 2, oz0 - 0.01], [ox1 - ox0 + 0.04, 0.05, (x0 + x1) / 2, oz1 + 0.01], [0.05, oz1 - oz0, ox0 - 0.01, (z0 + z1) / 2], [0.05, oz1 - oz0, ox1 + 0.01, (z0 + z1) / 2]] as const)
        B.add(placed(new THREE.BoxGeometry(w, 0.1, d), darkM, x, yb, z));
      for (let k = 1; k < 5; k++) {
        const rx = ox0 + ((ox1 - ox0) * k) / 5;
        for (const z of [oz0 - 0.04, oz1 + 0.04]) B.add(placed(new THREE.BoxGeometry(0.04, 0.04, 0.03), ironM, rx, yb, z));
      }
      for (let k = 1; k < 4; k++) {
        const rz = oz0 + ((oz1 - oz0) * k) / 4;
        for (const x of [ox0 - 0.04, ox1 + 0.04]) B.add(placed(new THREE.BoxGeometry(0.03, 0.04, 0.04), ironM, x, yb, rz));
      }
    }
    // a suspensão: em dois x, uma orelha de ferro em cada borda de cima (z de cá e de lá), e dela um tirante chato que sobe, fechando em V, até a
    // SELA que abraça a viga do poço (a chapa de baixo, as duas dos lados, os parafusos). De frente, dois ferros da caixa até a viga; de lado, o V.
    const zb = rd.z; // (a viga do poço passa em cima do meio da caixa)
    const wb = 0.62; // (a largura dela: `stoneBeam` dos poços)
    for (const xh of [x0 + 0.28, x1 - 0.28]) {
      B.add(placed(new THREE.BoxGeometry(0.2, 0.04, wb + 0.08), ironM, xh, BEAM_Y - 0.02, zb)); // a chapa de baixo da sela
      for (const s of [-1, 1]) {
        const zs = zb + s * (wb / 2 + 0.02);
        B.add(placed(new THREE.BoxGeometry(0.2, 0.46, 0.04), ironM, xh, BEAM_Y + 0.19, zs)); // a chapa do lado
        for (const yy of [0.12, 0.34]) B.add(placed(new THREE.BoxGeometry(0.06, 0.06, 0.05), darkM, xh, BEAM_Y + yy, zs + s * 0.03)); // os parafusos
        // a orelha na borda de cima da caixa, com o furo do pino
        const zo = s < 0 ? oz0 - 0.02 : oz1 + 0.02;
        B.add(placed(new THREE.BoxGeometry(0.16, 0.26, 0.035), darkM, xh, y1 + 0.03, zo));
        B.add(placed(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 6).rotateX(Math.PI / 2), ironM, xh, y1 + 0.1, zo));
        // o tirante: do pino da orelha até a chapa do lado da sela
        const ay = y1 + 0.1, az = zo;
        const by = BEAM_Y + 0.08, bz = zs + s * 0.03;
        const len = Math.hypot(by - ay, bz - az);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, len, 0.03), ironM); // (o ferro claro: contra o teto escuro, o escuro sumia)
        bar.position.set(xh, (ay + by) / 2, (az + bz) / 2);
        bar.rotation.x = Math.atan2(bz - az, by - ay);
        B.add(bar);
      }
    }
    // a ferrugem que escorre das cintas pela pedra (das duas faces que se veem de quem chega: a da frente, de cá, e a do lado do caminho)
    for (const [sx, sz, len] of [[x0 + 0.62, 0, 1.15], [x1 - 0.5, 0, 0.7]] as const) {
      const d = seep(kit, sx, y1 - 0.14, oz1 + sz, 0, 1, len, 0.3);
      d.userData.merge = true;
    }
    {
      const d = seep(kit, ox0, (y0 + y1) / 2 - 0.06, z0 + 0.45, -1, 0, 0.9, 0.3);
      d.userData.merge = true;
    }
  }
  // as pedras penduradas e as cordas (em cadeia: a corda de uma pedra pode pender de outra pedra)
  const ROPE = 0x9c937a; // (a arte: o cânhamo cinza-palha da Balança Acesa; o 0x8a7550 de antes caía no vermelho da paleta e lia como sangue)
  for (const c of SALA.cordas) {
    const p = SALA.pontes.find((q) => q.id === c.ponte)!;
    const S = PS(c.peso);
    const ropeMat = new THREE.MeshLambertMaterial({ color: ROPE });
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), ropeMat);
    rope.userData.noCollide = true; // (a corda: fina, o dado de Fogo passa por ela e a queima)
    kit.group.add(rope);
    const stone = new THREE.Group();
    {
      const P = new Parts();
      P.box(S, S, S, PALE, 0, -S / 2, 0);
      P.box(S + 0.04, 0.04, S + 0.04, ironM, 0, -0.02, 0); // a cinta de ferro com o olhal
      P.add(placed(new THREE.TorusGeometry(0.04, 0.012, 4, 8), ironM, 0, 0.03, 0));
      // (a pedra de onde pende outra tem o olhal de baixo também)
      if (SALA.cordas.some((k) => k.pai === c.id)) {
        P.box(S + 0.04, 0.04, S + 0.04, ironM, 0, -S + 0.02, 0);
        P.add(placed(new THREE.TorusGeometry(0.035, 0.012, 4, 8), darkM, 0, -S - 0.03, 0));
      }
      P.bake(stone, kit.surfaces);
    }
    kit.group.add(stone);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.16, 0.2, 1);
    flame.visible = false;
    kit.group.add(flame);
    pend.push({ c, p, state: 'hang', t: 0, y: 0, vy: 0, s: S, pai: null, kids: [], rest: POCO + S, lay: layOf(pend.length), rope, ropeMat, stone, box: { min: V3(c.x - S / 2, 0, c.z - S / 2), max: V3(c.x + S / 2, 0, c.z + S / 2) }, flame });
  }
  for (const q of pend) {
    q.pai = q.c.pai ? pend.find((r) => r.c.id === q.c.pai)! : null;
    q.pai?.kids.push(q);
  }
  // a cadeia que começa em q (q e tudo o que pende dele), de cima para baixo
  const chainFrom = (q: Pend): Pend[] => [q, ...q.kids.flatMap(chainFrom)];
  // no fundo, as pedras de uma cadeia ficam empilhadas onde caíram: a de baixo no chão, a de cima por cima dela
  {
    const roots = pend.filter((q) => !q.pai);
    for (const r of roots) {
      let y = POCO;
      for (const q of chainFrom(r).reverse()) {
        y += q.s;
        q.rest = y;
      }
    }
  }
  const pecaOf = (p: Ponte) => pecas.find((q) => q.p.id === p.id)!;
  // a corda agora: o alto (no braço da peça, ou embaixo da pedra de onde ela pende) e o alto da pedra dela
  const seg = (q: Pend) => {
    const pc = pecaOf(q.p);
    const top = q.pai ? q.pai.y - q.pai.s - 0.03 : q.c.lado === 'cesto' ? pc.cestoY - 0.06 : pc.lajeY + MASTRO - 0.11;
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
      pc.chBox.cesto.min.y = pc.cestoY + ALCA - 0.05;
      pc.chBox.cesto.max.y = rodaOf(pc.p)?.y ?? RH;
    }
    // (de cima para baixo: a pedra de baixo pergunta onde está a de cima)
    for (const q of pend) {
      const s = seg(q);
      if (q.state === 'hang' || q.state === 'burn') {
        q.y = s.bot;
        setRope(q, s.top, s.bot);
      } else if (q.state === 'fall' && q.pai && q.pai.state === 'fall') setRope(q, s.top, s.bot); // (caindo junto, presa na de cima)
      // (a arte, §170.1) no fundo, a pedra assenta um pouco fora do prumo e girada (a pilha de uma cadeia não fica um pilar perfeito); pendurada
      // ou caindo, no prumo da corda
      const L = q.state === 'down' ? q.lay : null;
      q.stone.position.set(q.c.x + (L?.dx ?? 0), q.y, q.c.z + (L?.dz ?? 0));
      q.stone.rotation.y = L?.ry ?? 0;
      // (a caixa do dado e o retângulo acompanham: no prumo, os de sempre; assentada, o quadrado que cobre a pedra girada)
      const e = (q.s / 2) * (L ? Math.abs(Math.cos(L.ry)) + Math.abs(Math.sin(L.ry)) : 1);
      q.box.min.x = q.c.x + (L?.dx ?? 0) - e;
      q.box.max.x = q.c.x + (L?.dx ?? 0) + e;
      q.box.min.z = q.c.z + (L?.dz ?? 0) - e;
      q.box.max.z = q.c.z + (L?.dz ?? 0) + e;
      q.box.min.y = q.y - q.s - 0.04;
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
  // A LEI DA SALA (§170; conferida pelo narrador, §170.2: fica, a mesma frase da porta do Móbile e da Balança Grande): «IGUAL TODOS CONFIRMADO», na parede do fundo, à esquerda da porta, grande o bastante
  // para se ler do alto da ilha 2. É ela que a Casa confere quando o dado pousa na placa: as três pontes IGUAIS (não só em cima). Acende no aceite.
  const LS = SALA.lei.size;
  const lei = ['igual', 'todos', 'conf'].map((w, i) => {
    const ins = kit.inscribe({ words: [w], x: SALA.lei.x + (i - 1) * LS * 1.65, y: SALA.lei.y, z: Z0 + 0.012, nx: 0, nz: 1, size: LS, age: 0.3, seed: 870 + i });
    return makeBurnLine(kit, ins, { size: LS });
  });

  // ══ A LUZ (cenógrafo, DESIGN.md §133.1) ══
  // Três camadas, cada uma com motivo. Na parede da ESQUERDA, um LAMPIÃO em cima de cada poço, 1,3 m acima da beira dele: da entrada, três
  // pontos de luz que sobem em fila, um por travessia (é o que faz «três fossos até a porta» se ler); na da DIREITA, as TOCHAS das ilhas, entre
  // as rodas; um par na entrada e um na parede da porta, de um lado e do outro do arco (da
  // entrada, a porta lá no alto é o arco escuro entre as duas chamas, no fim da escadaria). No fundo do poço Y, dois lampiões baixos embaixo da beira da ilha 1, um de cada lado (a ry e a
  // ry2 com a mesma luz: nenhuma das duas é «a certa» pela luz), e o lampião do NICHO, no fim da corrente da Z. Todas a 1,6 m ou mais das
  // escritas (as cartelas do IGUAL, a frase da porta).
  for (const [x, y, z, nx, nz] of [
    [X0 + 0.05, 2.0, 0.6, 1, 0],
    [X1 - 0.05, 2.1, -0.9, -1, 0],
    [X1 - 0.05, 3.9, -6.4, -1, 0],
    [X1 - 0.05, 5.9, -13.4, -1, 0],
    [-2.6, 7.9, Z0 + 0.05, 0, 1],
    [2.6, 7.9, Z0 + 0.05, 0, 1],
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.3);
  }
  // os LAMPIÕES: o braço de ferro chumbado na parede, a gaiola escura com a chama dentro, o vidro quente (o mesmo do corredor de carga)
  interface Lamp { flame: THREE.Sprite; glow: THREE.Sprite; e: ReturnType<Kit['light']>; base: number; ph: number }
  const lamps: Lamp[] = [];
  const cageM = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const glassM = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const lantern = (x: number, y: number, z: number, nx: number, nz: number, inten: number, range = 7.5) => {
    const out = 0.36; // (o braço: a gaiola pende a 36 cm da parede)
    const lx = x + nx * out;
    const lz = z + nz * out;
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => {
      const gg = (g.index ? g.toNonIndexed() : g).translate(px, py, pz);
      gg.deleteAttribute('uv');
      parts.push(gg);
    };
    put(new THREE.BoxGeometry(nx ? out + 0.04 : 0.04, 0.04, nz ? out + 0.04 : 0.04), x + (nx * out) / 2, y + 0.12, z + (nz * out) / 2); // o braço
    put(new THREE.BoxGeometry(nx ? 0.03 : 0.14, 0.18, nz ? 0.03 : 0.14), x + nx * 0.015, y + 0.08, z + nz * 0.015); // a chapa chumbada
    put(new THREE.BoxGeometry(0.03, 0.1, 0.03), lx, y + 0.06, lz); // o gancho
    put(new THREE.ConeGeometry(0.11, 0.07, 4).rotateY(Math.PI / 4), lx, -0.0 + y - 0.02, lz); // o chapéu
    put(new THREE.BoxGeometry(0.17, 0.02, 0.17), lx, y - 0.06, lz);
    for (const [cx, cz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) put(new THREE.BoxGeometry(0.018, 0.17, 0.018), lx + cx, y - 0.155, lz + cz);
    put(new THREE.BoxGeometry(0.17, 0.025, 0.17), lx, y - 0.24, lz); // a base
    const cage = new THREE.Mesh(mergeGeometries(parts)!, cageM);
    cage.userData.noShadow = true; // (a luz está dentro dela)
    kit.group.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.14), glassM);
    glass.position.set(lx, y - 0.155, lz);
    glass.userData.noShadow = true;
    glass.userData.noCollide = true; // (o vidro fosco está dentro da gaiola, que tem a caixa)
    kit.group.add(glass);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.11, 0.095, 1);
    flame.position.set(lx, y - 0.18, lz);
    kit.group.add(flame);
    const glow = kit.flameGlow(lx, y - 0.16, lz, 0.8);
    const e = kit.light(lx, y - 0.2, lz, 0xffa048, inten);
    e.range = range;
    e.shadow = true;
    lamps.push({ flame, glow, e, base: inten, ph: lamps.length * 1.9 });
    kit.soot(x, y + 0.05, z, nx, nz, 0.45, 0.9);
    const b = new THREE.Box3(V3(Math.min(x, lx) - 0.1, y - 0.26, Math.min(z, lz) - 0.1), V3(Math.max(x, lx) + 0.1, y + 0.15, Math.max(z, lz) + 0.1));
    boxes.push({ min: b.min, max: b.max });
    rects.push([b.min.x, b.min.z, b.max.x, b.max.z, b.max.y, b.min.y - 1.6]);
  };
  // em cima de cada poço, na parede da esquerda (sem poça de luz: embaixo deles é o vão)
  for (const p of SALA.pontes) lantern(X0, p.nivel + 1.3, pz(p), 1, 0, 26, 9);
  // no fundo do poço Y, na parede de CÁ (a da ilha 1, z1), 3,3 m abaixo da beira, virados para o fundo: do alto da ilha 1 não se veem (ficam
  // embaixo dos pés), mas acendem a face das duas pedras penduradas que está virada para quem olha de cima (na parede de lá, a luz batia nas
  // costas delas e a ry continuava escura) e o fundo onde elas caem
  for (const x of [-3.4, 4.9]) lantern(x, 2 - 3.3, SALA.pontes[1].z1 - 0.01, 0, -1, 22);
  // o do nicho (no fim da corrente da Z): na parede leste, em cima do cesto Z, para quem se vira na entrada ou olha para trás de uma ilha
  lantern(X1, 2.55, 0.62, -1, 0, 13, 6);

  // ══ A VERGA E A VIGA-GUIA (a arte; as constantes no topo) ══
  // Uma viga por poço (a roda ou a polia pende dela: de longe, as três travessias em fila, cada uma com a sua máquina, subindo) e uma no canto da
  // entrada (as polias do nicho). A do poço Y rachou e levou o estribo (a roda carrega ali). As mísulas têm caixa.
  for (const zb of BEAM_Z) {
    const w = zb === BEAM_Z[0] ? 0.5 : 0.62;
    boxes.push(stoneBeam(kit, B, M, [X0, zb], [X1, zb], BEAM_Y, { h: RH - BEAM_Y, w, cracks: zb === -10.2 ? [0.27] : [] }));
    for (const sx of [-1, 1]) {
      const xw = sx < 0 ? X0 : X1;
      corbel(B, M, xw, BEAM_Y, zb, -sx, 0, w + 0.1);
      for (const [d, y0, y1, ww] of [[0.5, -0.2, 0, w + 0.1], [0.32, -0.38, -0.2, w - 0.06], [0.16, -0.54, -0.38, w - 0.22]] as const)
        boxes.push({ min: V3(Math.min(xw, xw - sx * d), BEAM_Y + y0, zb - ww / 2), max: V3(Math.max(xw, xw - sx * d), BEAM_Y + y1, zb + ww / 2) });
    }
  }
  // a viga-guia: em z, por cima da corrente da Z, do poço Z até a viga da entrada (as chapas dos roletes descem dela)
  boxes.push(stoneBeam(kit, B, M, [ORELHA, BEAM_Z[0] + 0.25], [ORELHA, BEAM_Z[3] - 0.3], GUIDE_Y, { h: RH - GUIDE_Y, w: 0.4 }));

  // ══ AS BEIRAS DOS POÇOS (a arte): a capa de pedra lavrada, mais clara, nos dois lados de cada poço ══
  // De longe, cada fosso é uma faixa escura entre duas linhas claras (com a laje embaixo, uma ponte entre duas beiras). No chão, uma faixa de 35
  // cm rente ao vão; na parede do poço, o lábio que sai 6 cm (só fora do caminho da laje, |x| > 1,45: ela sobe rente à parede).
  {
    const copeM = (M.dressed as THREE.MeshLambertMaterial).clone();
    copeM.color.setScalar(1.65);
    copeM.polygonOffset = true;
    copeM.polygonOffsetFactor = -1;
    copeM.polygonOffsetUnits = -1;
    const lipM = (M.dressed as THREE.MeshLambertMaterial).clone();
    lipM.color.setScalar(1.45);
    for (const p of SALA.pontes) {
      const y = p.nivel;
      for (const [z0, z1] of [[p.z1, p.z1 + 0.35], [p.z0 - 0.35, p.z0]]) kit.add(floorPlane(X0, X1, z0, z1, y + 0.003, copeM, ST));
      for (const [zf, s] of [[p.z1, -1], [p.z0, 1]] as const)
        for (const [xa, xb] of [[X0, -1.45], [1.45, X1]]) {
          B.stone(xb - xa, 0.24, 0.06, lipM, (xa + xb) / 2, y - 0.12, zf + s * 0.03);
          boxes.push({ min: V3(xa, y - 0.24, Math.min(zf, zf + s * 0.06)), max: V3(xb, y, Math.max(zf, zf + s * 0.06)) });
        }
    }
  }

  // ══ O FUNDO DOS POÇOS (a arte): a água que junta, e onde as pedras caem ══
  // Embaixo de cada pedra pendurada, a laje do fundo rachada e lascada pela pedra que já caiu ali muitas vezes (as três iguais: nada diz qual
  // corda); a água do capítulo nos cantos onde pinga (as gotas do som), a linha da umidade no pé das paredes.
  for (const c of SALA.cordas.filter((k) => !k.pai)) {
    const d = kit.decal(0.95, 0.95, 'levImpact', impactTexture, c.x, POCO + 0.012, c.z, -Math.PI / 2, 0, c.x * 1.7 + c.z);
    d.userData.merge = true;
  }
  for (const p of SALA.pontes) wetPatch(kit, X0 + 1.2, POCO, (p.z0 + p.z1) / 2 + 0.4, 1.3, 1.0, 21 + p.nivel, 0.4);
  shallowPool(kit, -5.4, POCO, -3.3, 0.8, 0.55, 22, 0.2);
  shallowPool(kit, 5.7, POCO, -17.1, 0.7, 0.6, 23, 1.1);
  tideLine(kit, X0, Z1, X0, Z0, POCO, 1, 0, 0.8);
  tideLine(kit, X1, Z1, X1, Z0, POCO, -1, 0, 0.7);
  // os escorridos: a água entra pelas juntas do teto em cima das gotas e desce pela parede até sumir
  seep(kit, X0, RH - 0.05, -3.6, 1, 0, 4.2, 0.6);
  seep(kit, X1, RH - 0.05, -16.6, -1, 0, 4.6, 0.6);
  seep(kit, X0, RH - 0.05, -12.3, 1, 0, 3.0, 0.5);

  // ══ O NICHO DO CESTO Z (a arte): um lugar, não um buraco no chão ══
  // O poço do contrapeso da Z, na quina da entrada: as duas paredes dele forradas de pedra lavrada até 3,2 m, com uma cornija em cima (o vão
  // ganha moldura); os trilhos de ferro por onde o cesto corre, chumbados na parede leste; a cantoneira de ferro na beira da mureta; na frente,
  // uma laje lavrada gasta onde se para (é dali que se põe o dado); o lampião em cima, no fim da corrente. Nada entre a entrada e o cesto.
  {
    const TOP = 3.2;
    const panel = (x0: number, x1: number, z0: number, z1: number) => {
      B.stone(x1 - x0, TOP - POCO, z1 - z0, M.dressed, (x0 + x1) / 2, (TOP + POCO) / 2, (z0 + z1) / 2);
      boxes.push({ min: V3(x0, POCO, z0), max: V3(x1, TOP, z1) });
      rects.push([x0, z0, x1, z1, TOP]);
    };
    panel(X1 - 0.06, X1, NI.z0, Z1); // a parede leste
    panel(NI.x0, X1 - 0.06, Z1 - 0.06, Z1); // a da entrada
    // a cornija: duas fiadas que avançam
    for (const [d, hh, y] of [[0.16, 0.14, TOP + 0.07], [0.24, 0.12, TOP + 0.2]] as const) {
      B.stone(d, hh, Z1 - NI.z0, M.dressed, X1 - d / 2, y, (NI.z0 + Z1) / 2);
      B.stone(X1 - NI.x0 - d, hh, d, M.dressed, (NI.x0 + X1 - d) / 2, y, Z1 - d / 2);
      boxes.push({ min: V3(X1 - d, y - hh / 2, NI.z0), max: V3(X1, y + hh / 2, Z1) }, { min: V3(NI.x0, y - hh / 2, Z1 - d), max: V3(X1, y + hh / 2, Z1) });
    }
    // os trilhos do cesto (perfil em T: a alma e a mesa), na parede leste, um de cada lado do cesto, do fundo até a cornija
    const CZ = (SALA.pontes[2].cesto.z0 + SALA.pontes[2].cesto.z1) / 2;
    for (const s of [-1, 1]) {
      const z = CZ + s * 0.42;
      const rl = TOP - POCO;
      B.add(placed(new THREE.BoxGeometry(0.05, rl, 0.12), darkM, X1 - 0.085, (TOP + POCO) / 2, z));
      B.add(placed(new THREE.BoxGeometry(0.035, rl, 0.06), ironM, X1 - 0.13, (TOP + POCO) / 2, z));
      for (let yy = POCO + 0.5; yy < TOP; yy += 1.2) B.add(placed(new THREE.BoxGeometry(0.06, 0.07, 0.22), darkM, X1 - 0.09, yy, z));
      boxes.push({ min: V3(X1 - 0.15, POCO, z - 0.11), max: V3(X1 - 0.06, TOP, z + 0.11) });
      rects.push([X1 - 0.15, z - 0.11, X1 - 0.06, z + 0.11, TOP]);
    }
    // a cantoneira de ferro na beira de cima da mureta (por fora), com os chumbadores
    const mt = NI.mureta;
    B.add(placed(new THREE.BoxGeometry(0.04, 0.04, Z1 - NI.z0), ironM, NI.x0 + 0.02, mt - 0.02, (NI.z0 + Z1) / 2));
    B.add(placed(new THREE.BoxGeometry(X1 - NI.x0, 0.04, 0.04), ironM, (NI.x0 + X1) / 2, mt - 0.02, NI.z0 + 0.02));
    for (let z = NI.z0 + 0.3; z < Z1; z += 0.5) B.add(placed(new THREE.BoxGeometry(0.03, 0.03, 0.03), darkM, NI.x0 + 0.01, mt - 0.09, z));
    // a laje da frente (lavrada, um pouco mais clara), gasta no meio
    const apronM = new THREE.MeshLambertMaterial({ map: M.floorT.map, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    apronM.color.setScalar(1.35);
    kit.add(floorPlane(NI.x0 - 1.1, NI.x0, NI.z0 - 0.2, Z1, 0.003, apronM, 2 * ST));
    kit.add(floorPlane(NI.x0 - 1.1, X1, E0 + 0.25, NI.z0 - 0.2, 0.003, apronM, 2 * ST));
    kit.wear([[NI.x0 - 0.55, Z1 - 0.3], [NI.x0 - 0.55, NI.z0 - 0.5], [X1 - 0.9, NI.z0 - 0.5]], 0.8, 0.004);
    kit.contact((NI.x0 + X1) / 2, (NI.z0 + Z1) / 2, X1 - NI.x0 + 0.5, Z1 - NI.z0 + 0.5, 0);
  }

  // ══ QUEM PASSOU E O DESGASTE DO CAMINHO (a arte) ══
  // no canto da entrada à esquerda (longe do nicho e dos poços), a vela e a contagem riscada de alguém; o chão gasto da entrada até a ponte X e,
  // em cada ilha, do pé da ponte ao pé da escada e do alto dela até a ponte seguinte; no patamar, até a placa
  traces(kit, 1, -5.8, 1.1, { x: X0, z: 0.9, nx: 1, nz: 0 }, 8);
  kit.wear([[0, Z1 - 0.3], [0, E0 + 0.3]], 1.2, 0);
  for (const t of SALA.trechos) {
    kit.wear([[0, t.z1 - 0.2], [0, t.z1 - t.pe + 0.15]], 1.2, t.lo);
    const zt = t.z1 - t.pe - (nDeg(t) - 1) * PISO;
    if (t.id !== 'P') kit.wear([[0, zt - 0.15], [0, t.z0 + 0.2]], 1.2, t.hi);
    else kit.wear([[0, zt - 0.15], [SALA.placa.x * 0.6, SALA.placa.z + 1.2], [SALA.placa.x, SALA.placa.z + 0.6]], 1.1, t.hi);
  }
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let falling = false;
  let clock = 0;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let prevState = ctx.die.state;
  // o julgamento (L2/L3, DESIGN.md §159): 'livre' (montando), 'erro' (a recusa pedida, esperando o escuro), 'certo' (a Casa aceitou)
  let fase: 'livre' | 'erro' | 'certo' = 'livre';
  let readT = 0;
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
  // a corda solta: a pedra dela e tudo o que pende dela caem juntas (em cadeia), e deste quadro em diante não pesam na corrente
  const solta = (q: Pend) => {
    const s = seg(q);
    ctx.sfx('ropeSnap'); // (a corda arrebenta; DESIGN.md §180)
    for (const g of chainFrom(q)) {
      g.state = 'fall';
      g.vy = 0;
      g.flame.visible = false;
    }
    setRope(q, s.top, s.top - q.c.comp * 0.35); // (o pedaço de cima fica no braço, ou na pedra de cima, queimado)
  };
  // o alto do ferro de onde a corda pende (a caixa do braço da laje; no cesto, a do esquadro, que vai do aro até a ponta)
  const ironTop = (q: Pend) => (q.c.lado === 'cesto' ? pecaOf(q.p).cestoY + q.p.cesto.borda + 0.03 : pecaOf(q.p).lajeY + MASTRO + 0.06);
  // a zona de queima: um cilindro de raio R + folga em volta da corda, só no trecho dela (a pedra de baixo e a de cima ficam fora: numa cadeia,
  // cada corda tem o seu trecho); a corda presa no braço também queima pelo ferro de onde pende (DESIGN.md §133.2). Com a peça andando, nada
  // queima (a corda só pega com a peça parada: nenhuma ponte para no meio por uma queima)
  // (§170) a zona de queima de uma corda é ela e a PEDRA que ela segura: o Fogo que encosta numa pedra queima a corda que a segura (como a mira já
  // mostra: mirar a pedra é mirar a corda de cima dela; a regra de antes, §133.2, já contava o alto da pedra). Numa cadeia, a pedra de cima é da
  // corda de cima e a de baixo, da de baixo: as zonas não se sobrepõem. O raio cobre o lado da pedra (R + metade dela + 5 cm), para o dado ser
  // pego antes de a caixa da pedra o empurrar; a corda presa no braço do mastro (ou do cesto) também queima pelo ferro de onde pende
  const raioZona = (q: Pend) => Math.max(R + FOLGA, R + q.s / 2 + 0.05);
  const ropeHit = (q: Pend, p: THREE.Vector3) => {
    if (q.state !== 'hang' || pecaOf(q.p).roda.moving) return false;
    const s = seg(q);
    const hi = q.pai ? s.top + 0.02 : ironTop(q) + R + 0.03;
    return Math.hypot(p.x - q.c.x, p.z - q.c.z) < raioZona(q) && p.y > s.bot - q.s - 0.02 && p.y < hi;
  };
  // (L2) a corda e a pedra dentro da caixa do contrapeso (a ponte no fundo) não existem para a mira nem para a ajuda de mira: a mira não acha o
  // que não se vê (senão o ícone do Fogo diria que há corda ali)
  const escondida = (q: Pend) => {
    const K = caixaOf(q.p);
    if (!K || q.c.lado !== 'cesto') return false;
    return seg(q).bot - q.s > K.y0 - 0.05;
  };
  // (a física do dado chama `clampDie` a cada passo: o Fogo que entra na zona de uma corda fica anotado aqui, e o `update` do quadro o usa)
  let touch = -1;
  // a Casa só julga com tudo parado (nenhuma ponte andando, nenhuma corda queimando, nenhuma pedra caindo)
  const quieto = () => pecas.every((pc) => !pc.roda.moving) && pend.every((q) => q.state === 'hang' || q.state === 'down');
  // «IGUAL TODOS»: as três pontes pesam o mesmo dos dois lados (com o dado na placa, fora delas)
  const igualTodos = () => pecas.every((pc) => massa(pc.p, 'laje') === massa(pc.p, 'cesto'));
  // a sala como a Casa a aceitou: as seis cordas da solução queimadas (as pedras delas e as de baixo no fundo), as três pontes em cima e IGUAIS
  const poeResolvida = () => {
    for (const q of pend) hang(q);
    for (const id of SALA.solucao) {
      const q = pend.find((r) => r.c.id === id)!;
      for (const g of chainFrom(q)) {
        g.state = 'down';
        g.y = g.rest;
        g.rope.visible = false;
      }
    }
    for (const pc of pecas) pc.roda.set(0);
    place();
    for (const pc of pecas) pc.chain.update(true);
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
    // ── o dado de Fogo nas cordas (o toque anotado num passo da física, ou o dado parado ali) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      for (const [i, q] of pend.entries()) {
        if (i !== touch && !ropeHit(q, d.pos)) continue;
        if (lock >= 0 && lock !== i) continue;
        if (!gate.take()) break;
        burn(q);
        break;
      }
    }
    touch = -1;
    // ── as cordas queimando e as pedras caindo no fundo do poço (em cadeia: as de baixo caem junto e ficam empilhadas onde caíram) ──
    let bateu = false;
    for (const q of pend) {
      if (q.state === 'burn') {
        if (!ctx.paused()) q.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, q.t / BURN);
        const s = seg(q);
        q.flame.visible = true;
        q.flame.material.map = kit.frame(t * 9 + q.c.x);
        q.flame.position.set(q.c.x, s.top - Math.min(0.15, q.c.comp * 0.5), q.c.z + 0.03);
        q.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1 && !pecaOf(q.p).roda.moving) solta(q);
      } else if (q.state === 'fall') {
        // (a cadeia cai junta: todas com a mesma velocidade, cada uma até o lugar dela na pilha)
        q.vy -= 14 * dt;
        q.y += q.vy * dt;
        if (q.y <= q.rest) {
          q.y = q.rest;
          q.state = 'down';
          q.rope.visible = q.rope.visible && !q.pai; // (a corda entre duas pedras empilhadas some embaixo delas)
          bateu = true;
        }
      } else if (q.state === 'down') {
        // o pedaço de corda queimada fica no braço (ou na pedra de cima) e anda com a peça
        const s = seg(q);
        if (q.rope.visible) setRope(q, s.top, s.top - q.c.comp * 0.35);
      }
    }
    if (bateu) ctx.sfx('stoneFall'); // (as pedras da cadeia batendo no fundo, uma em cima da outra: em cascata; §180)
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const [i, q] of pend.entries()) if (q.state === 'hang') q.ropeMat.color.setHex(aimed === i ? 0xe0b878 : ROPE);
    // ── as correntes ──
    for (const pc of pecas) pc.roda.update(dt);
    place();
    // (L2) a cartela IGUAL das rodas não diz qual ponte está igual: acende só quando a Casa aceita (em cima, sem o IGUAL aceso, a ponte que passou
    // do ponto e a que está igual parecem a mesma)
    for (const pc of pecas) if (pc.igual) lit(pc.igual.panels[0], solved, dt);
    // (a arte) as chamas dos lampiões
    for (const [i, l] of lamps.entries()) {
      const fl = 1 + 0.06 * Math.sin(t * 5.3 + l.ph) + 0.04 * Math.sin(t * 12.1 + l.ph * 2) + 0.025 * Math.sin(t * 21.7 + l.ph * 3);
      l.e.intensity = l.base * fl;
      l.flame.material.map = kit.frame(t * 8 + i * 3 + l.ph);
      l.glow.material.opacity = 0.24 * fl;
    }
    // ── O JULGAMENTO: o dado de Peso parado na placa, com tudo quieto. A Casa lê «IGUAL TODOS CONFIRMADO»: as três pontes iguais → a porta abre;
    // senão, só «não» (L2): a recusa, e no escuro a sala inteira volta ao começo e o jogador à entrada (L3) ──
    plate.update(dt);
    if (fase === 'livre') {
      const pronto = plate.down && d.state === 'rest' && d.face === 2 && quieto();
      if (pronto) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.leitura) {
          readT = 0;
          if (igualTodos()) {
            fase = 'certo';
            solved = true;
            ctx.sfx('piece');
            ctx.sfx('door');
          } else {
            fase = 'erro';
            ctx.recusa({ entrada: true });
          }
        }
      } else readT = 0;
    }
    doorK += ((solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    phrase[0].set(plate.down || solved);
    phrase[1].set(doorK > 0.25);
    phrase[2].set(doorK > 0.95);
    phrase[3].set(doorK > 0.95);
    for (const l of phrase) l.update(dt, t);
    for (const l of lei) {
      l.set(solved);
      l.update(dt, t);
    }
    // ── CAIR NUM POÇO (ou ir junto com uma laje que desce para dentro dele): o escuro, a volta à entrada, e a Casa repõe tudo ──
    if (!falling) {
      const p = ctx.player.pos;
      const feet = ctx.feetY();
      const f = floorAt(p.x, p.z, feet);
      if (fase !== 'erro' && ctx.here() && f.lvl !== undefined && (feet < f.lvl - 0.6 || (f.k === 'cesto' && feet < f.h + 0.15))) {
        falling = true;
        ctx.blackout(2.5, () => {
          // (resolvida, a queda só leva de volta à entrada: as pontes ficam como a Casa aceitou, para ele poder passar de novo)
          if (solved) poeResolvida();
          else resetAll();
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
        fase,
        falling,
        lock,
        igualTodos: igualTodos(),
      }),
      reset: () => resetAll(),
      // onde ficam as coisas (para os testes mirarem de verdade)
      rope: (id: string) => {
        const q = pend.find((r) => r.c.id === id)!;
        const s = seg(q);
        return [q.c.x, (s.top + s.bot) / 2, q.c.z];
      },
      stone: (id: string) => {
        const q = pend.find((r) => r.c.id === id)!;
        return [q.c.x, q.y - q.s / 2, q.c.z];
      },
      laje: (id: string) => {
        const pc = pecas.find((r) => r.p.id === id)!;
        return [0, pc.lajeY, pz(pc.p)];
      },
      placa: () => [SALA.placa.x, PY, SALA.placa.z],
      aim: () => ({ i: lastAim, t: +(clock - lastAimT).toFixed(2), lock }),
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
    subtitle: T('A porta, lá no alto.', 'The door, way up there.', 'La puerta, allá arriba.'), // (narrador; a alternativa a «Três fossos até a porta.»: da entrada, só a 1ª travessia se lê como fosso)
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
    fog: { color: '#080b0b', near: 10, far: 44 }, // (a arte: a porta e a polia da Z, a 19–25 m, ainda se veem da entrada)
    ambient: { color: 0x5c7c76, intensity: 0.95 },
    boxes: [...boxes, ...kit.boxes, ...plate.boxes, ...pecas.flatMap((pc) => [pc.lajeBox, ...pc.cestoBoxes.map((c) => c.b), ...pc.armBoxes.map((a) => a.b), pc.chBox.laje, pc.chBox.cesto]), ...pend.map((q) => q.box)],
    ambience: { size: 0.95, drips: [{ x: -5.5, y: POCO, z: -3.2 }, { x: 5.8, y: POCO, z: -17.2 }] },
    rects: () => [
      ...rects,
      ...kit.rects,
      ...entrance.rects(),
      ...door.rects(doorK > 0.9),
      ...chainRects(),
      // (§170.1) o MASTRO da laje, para quem atravessa a ponte em cima (sem ele, o corpo entrava 12 cm no ferro; `verify_colisao --resolvidas`):
      // anda com a laje e só barra quem está nela. A ponte continua com 2,2 m livres entre os dois mastros da Z
      ...pend.filter((q) => q.c.lado === 'laje' && !q.pai).map((q) => {
        const a0 = q.c.x < 0 ? q.p.laje.x0 : q.p.laje.x1;
        const xp = a0 + Math.sign(q.c.x - a0) * 0.07;
        const ly = pecaOf(q.p).lajeY;
        return [xp - 0.06, q.c.z - 0.06, xp + 0.06, q.c.z + 0.06, ly + MASTRO + 0.1, ly - 0.5] as Rect;
      }),
      // (os cestos e as pedras, para quem está no fundo do poço, embaixo deles: o cesto até a borda; a pedra pendurada ou caída. Ninguém mais chega
      // perto deles: os cestos ficam a 0,8 m da beira, o da Z atrás da mureta)
      ...pecas.map((pc) => [pc.p.cesto.x0, pc.p.cesto.z0, pc.p.cesto.x1, pc.p.cesto.z1, pc.cestoY + pc.p.cesto.borda] as Rect),
      // (a arte) o esquadro do braço do cesto, do aro até a ponta
      ...pend.filter((q) => q.c.lado === 'cesto' && !q.pai).map((q) => [q.p.cesto.x1, q.c.z - 0.05, q.c.x + 0.03, q.c.z + 0.05, pecaOf(q.p).cestoY + q.p.cesto.borda + 0.03] as Rect),
      ...pend.map((q) => [q.box.min.x - 0.04, q.box.min.z - 0.04, q.box.max.x + 0.04, q.box.max.z + 0.04, q.y + 0.04] as Rect),
    ],
    // a mira de Fogo: sobre uma corda ainda presa (o raio passa a menos de 20 cm dela, na altura dela ou da pedra que ela segura: mirar a pedra é
    // mirar a corda de cima dela; numa cadeia, cada corda tem o seu trecho, sem sobrepor)
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = dir.x * dir.x + dir.z * dir.z;
      if (hh > 1e-6)
        pend.forEach((q, i) => {
          if (q.state !== 'hang' || escondida(q)) return;
          const tt = ((q.c.x - o.x) * dir.x + (q.c.z - o.z) * dir.z) / hh;
          if (!(tt > 0.3 && tt < 12)) return;
          const lat = Math.hypot(o.x + dir.x * tt - q.c.x, o.z + dir.z * tt - q.c.z);
          const py = o.y + dir.y * tt;
          const s = seg(q);
          if (lat > 0.2 || py < s.bot - q.s - 0.04 || py > s.top + 0.03) return;
          if (tt < bt) {
            bt = tt;
            bi = i;
            // (o arco vai ao MEIO DA PEDRA que a corda segura, mire-se a corda ou a pedra: numa cadeia, o arco até o fio fino entre duas pedras
            // bate na pedra de cima; a pedra é da zona da corda dela, e é o alvo grande e claro)
            best = V3(q.c.x, s.bot - q.s / 2, q.c.z);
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
        if (q.state !== 'hang' || escondida(q) || (lock >= 0 && lock !== i)) return;
        const s = seg(q);
        const c = V3(q.c.x, Math.max(s.bot - q.s + 0.06, Math.min(s.bot - 0.06, p.y)), q.c.z);
        const dd = c.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = c;
        }
      });
      return best;
    },
    clampDie(p, vel, e, r) {
      // (o Fogo encostando numa corda ou no ferro dela, neste passo, antes de a caixa do braço o empurrar de volta)
      if (touch < 0 && ctx.die.face === 3 && ctx.die.state === 'flying' && gate.ready())
        for (const [i, q] of pend.entries())
          if ((lock < 0 || lock === i) && ropeHit(q, p)) {
            touch = i;
            break;
          }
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
    // (L3, DESIGN.md §159) a recusa e o recomeçar do zero são o mesmo aqui (a sala não tem segredo): as quinze pedras penduradas de novo nas cordas
    // refeitas, as três pontes no fundo, a placa em cima, a porta fechada, nada aceso; o motor devolve o dado e leva o jogador à entrada
    recomecar() {
      solved = false;
      fase = 'livre';
      readT = 0;
      doorK = 0;
      falling = false;
      door.setOpen(0);
      plate.reset();
      resetAll();
      for (const l of [...phrase, ...lei]) l.set(false);
      for (const pc of pecas) if (pc.igual) pc.igual.panels[0].fire = 0;
    },
    estado: () => ({ k: pecas.map((pc) => +pc.roda.k.toFixed(2)), cordas: pend.map((q) => q.state[0]).join(''), fase, solved }),
    reset() {
      this.recomecar?.();
    },
    skip() {
      // resolvida: as seis cordas da solução queimadas (as pedras delas e as de baixo no fundo), as três pontes em cima e IGUAIS, a lei e a cartela
      // IGUAL acesas, a porta aberta, sem som
      poeResolvida();
      solved = true;
      fase = 'certo';
      doorK = 1;
      door.setOpen(1);
      for (const pc of pecas) if (pc.igual) pc.igual.panels[0].fire = 1;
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

// (a arte) ONDE A PEDRA CAI: a laje do fundo rachada em estrela pela pedra que já caiu ali muitas vezes, com lascas cinzentas em volta (cinza médio,
// nunca o claro da pedra aferida: uma lasca clara leria como uma pedrinha de peso). Pixel a pixel, recortada (alphaTest do decalque).
let impactT: THREE.CanvasTexture | null = null;
function impactTexture() {
  if (impactT) return impactT;
  let s = 977;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d')!;
  // o meio esmagado (a pedra bate sempre no mesmo lugar)
  for (let y = 0; y < 48; y++)
    for (let x = 0; x < 48; x++) {
      const d = Math.hypot(x - 24, y - 24);
      if (d < 7 && r() < 0.75 - d / 12) {
        g.fillStyle = r() < 0.5 ? '#0c0f0e' : '#1a1f1d';
        g.fillRect(x, y, 1, 1);
      }
    }
  // as rachaduras em estrela, que afinam
  for (let k = 0; k < 7; k++) {
    let a = (k / 7) * Math.PI * 2 + r() * 0.5;
    let x = 24;
    let y = 24;
    const len = 10 + r() * 12;
    for (let i = 0; i < len; i++) {
      a += (r() - 0.5) * 0.5;
      x += Math.cos(a);
      y += Math.sin(a);
      g.fillStyle = '#070908';
      g.fillRect(Math.round(x), Math.round(y), i < len * 0.5 ? 2 : 1, 1);
    }
  }
  // as lascas
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const d = 8 + r() * 14;
    const x = Math.round(24 + Math.cos(a) * d);
    const y = Math.round(24 + Math.sin(a) * d);
    g.fillStyle = r() < 0.5 ? '#4c5450' : '#3a403d';
    g.fillRect(x, y, 1 + (i % 2), 1);
    g.fillStyle = '#0a0c0b';
    g.fillRect(x, y + 1, 1 + (i % 2), 1);
  }
  impactT = new THREE.CanvasTexture(c);
  impactT.magFilter = THREE.NearestFilter;
  impactT.minFilter = THREE.NearestFilter;
  impactT.generateMipmaps = false;
  impactT.colorSpace = THREE.SRGBColorSpace;
  return impactT;
}
