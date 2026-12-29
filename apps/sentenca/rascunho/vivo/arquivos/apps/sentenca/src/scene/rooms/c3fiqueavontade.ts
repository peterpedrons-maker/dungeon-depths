// CAPÍTULO 3 · SALA 10 · FIQUE À VONTADE (o 2º respiro do capítulo, SEM TRAVA; docs/cap3/planta.md §2, §4 e §6; HISTORIA.md F3, s10; DESIGN.md §206).
// Só com ?cap3=1. Link de teste: ?cap3=1&ir=fiqueavontade.
// O LUGAR: a CONTADORIA da margem oeste: a sala onde se esperava para ser contado. Bancos de pedra nas paredes (quem esperou riscou os dias nelas),
// um balcão de pedra com tampo de madeira encostado na parede oeste (o livro aberto, o tinteiro, o lampião), a estante dos livros de conta na torre,
// e no canto noroeste o ÁBACO dele. Entra-se por cima (o patamar a 2 m, a porta da s9) e desce-se uma escada de pedra virada para a parede do
// Contador. No canto sudoeste, a TORRE DA ESCADA DE SERVIÇO: uma escada de ferro de quatro lanços por volta em volta de um núcleo de pedra, que sobe
// 16,8 m, atravessa o teto e acaba num alçapão de ferro no fundo do poço do contrapeso do elevador do capítulo 2 (a Volta à Biblioteca): o ATALHO.
// O alçapão tem o ferrolho deste lado (abre por baixo: «Abrir o alçapão», um marco salvo, `alcapao`); os degraus de mão sobem pela face do núcleo
// até ele, e com ele aberto sobe-se por eles até o fundo do poço do contrapeso (a tampa é da sala de lá; DESIGN.md §209). Fechado, uma luz quente
// escapa pelas frestas (as lamparinas do poço lá em cima).
// O CONTADOR (DIRECAO_DE_ARTE.md §10.1; HISTORIA.md F3; o de `?vitrine=contador`, aprovado pelo Pedro, como peça: `makeContadorVivo`): o giz velho
// que mora na parede oeste e no chão diante dela. Ele anda o laço dele (o chão, a subida à parede, a parada, a corrida pela parede, a descida). A
// CABEÇA é o número que ele está dizendo: ele CONTA OS PASSOS do jogador (um passo a cada 1,7 m, o mesmo passo do som; a cabeça mostra a unidade,
// de 0 a 5, na base 6 da língua). Quando para de pé na parede, ele DIZ o número inteiro, algarismo por algarismo (os pontos se desfazem e se batem
// de novo, um por vez: «UM ZERO» depois de seis passos). Na chegada ele diz o número DELE, `n1 n0 n0 n0` («UM ZERO ZERO ZERO», 216: seis vezes seis
// vezes seis) e fica CONTENTE (o desenho agitado, o braço para cima); fica contente de novo com toda conta redonda (6, 36, 216). Ninguém diz o que
// é o número. Estranho e manso: ele nunca vem atrás do jogador, nunca sai da parede dele. Nada aqui é dica de puzzle.
// A GEMA DO ÁBACO (o `enigmista`, DESIGN.md §223; a regra em ../abacoConta.js; tools/verify_c3_abaco.mjs; PUZZLES.md Sala 54.1): o ábaco é dele
// (quatro varetas de cinco contas, a base 6; a de baixo é a unidade) e ele CONTA A PARTIR DO ÁBACO: na parada da parede diz o número do ábaco mais
// os passos do jogador desde a última parada (ou o último toque nas contas), e recomeça. Fica contente só quando CONTA até uma conta redonda (lendo
// o ábaco parado, nunca). Quando conta até o número DELE (1000, o da chegada), o nicho da parede norte, ao lado do ábaco, abre: a gema `abaco`.
// COORDENADAS (locais; a planta: origem (67,5; 42) no plano, a sala anda para o SUL): x para a direita de quem olha o sul (o OESTE do mundo), z +2
// na parede norte e -24 na sul; y 0 = o chão (-30 no mundo). A entrada e a porta ficam as duas na parede da ESQUERDA (o leste, x = -6): a entrada
// em z = -6, 2 m acima (-28, o patamar), a porta em z = -20, no chão (-30).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, DH, doorFrame, DW, entryFrame, Kit, type Emitter } from '../kit';
import { floorPlane, ST, stoneBox, planoMetros } from '../arch';
import { Batch } from '../peso';
import { tallyTexture } from '../textures';
import { planDoors, planPlace } from '../plan';
import { c3Mats } from './c3kit';
import { timberMat } from './c3torre';
import { pixTex } from './c3miudos';
import { makeContadorVivo, toothFromBumps, type HeadDraw } from './contador';
import { makeGemNiche } from '../firegrid';
import { CONTAS, VARETAS, digitos, fala as falaAbaco, naDireita, redondo, toque, valor } from '../abacoConta';
import type { Box, Ctx, Interactable, Painel, PainelAlvo, Rect, Room, Surface } from '../types';
import { PAINEL } from '../engine/painel';
import { T } from '../../i18n';

// ── A SALA (medidas; o `enigmista` lê `abaco` para a gema) ──
// prettier-ignore
export const SALA = {
  "caixa": { "X0": -6, "X1": 6, "Z0": -24, "Z1": 2, "H": 8, "parte": -13 },
  "patamar": { "y": 2, "x1": -3.4, "z0": -8.8, "z1": -3.2 },
  "escada": { "x0": -3.4, "x1": -0.4, "z0": -7.1, "z1": -4.9, "n": 10 },
  "contador": { "x": 6, "z": -6, "parada": 1.6 },
  "torre": { "x0": 0.5, "z1": -15.6, "parede": 0.45, "passo": 1.4, "topo": 16.8, "teto": 19.1 },
  "alcapao": { "x0": 1.15, "x1": 2.35, "z0": -20.4, "z1": -19.2, "laje": 0.35 },
  "balcao": { "x0": 1.6, "z0": -12.45, "z1": -11.75, "h": 1.0 },
  "abaco": { "x": 4.7, "z": 1.62, "w": 1.7, "varetas": 4, "contas": 5, "y0": 0.42, "dy": 0.2, "passo": 0.1, "nicho": { "x": 3.0, "y": 1.25, "z": 2, "nx": 0, "nz": -1 } }
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const ZP = SALA.caixa.parte; // (onde a parede leste troca a peça da entrada pela da porta)
const GAL = SALA.patamar.y;
const PT = SALA.patamar;
const ES = SALA.escada;
const PASSO = 1.7; // (metros por passo: o mesmo do motor, engine/movement.ts STRIDE, que dá o ritmo do som dos passos)
const DIGITO = 0.9; // (quanto dura cada algarismo quando ele diz um número)

// ══ A TORRE DA ESCADA (o atalho): o anel em volta do núcleo, quatro lanços por volta ══
const TW = SALA.torre;
const TX0 = TW.x0 + TW.parede; // a face de dentro da parede leste da torre
const TZ1 = TW.z1 - TW.parede; // e a da parede norte
const TX1 = X1; // a oeste, a parede da sala
const TZ0 = Z0; // ao sul, a parede da sala
const W = TW.passo; // a largura do caminho
const CX0 = TX0 + W; // o núcleo
const CX1 = TX1 - W;
const CZ0 = TZ0 + W;
const CZ1 = TZ1 - W;
const RUN_EW = CZ1 - CZ0; // os lanços leste e oeste (ao longo de z)
const RUN_NS = CX1 - CX0; // os lanços sul e norte (ao longo de x)
const N_EW = 17;
const N_NS = 7;
const LAP = 2 * N_EW + 2 * N_NS; // degraus por volta
const N_E3 = 5; // o último lanço: cinco degraus, e o patamar do alto
const N_ALL = 2 * LAP + N_E3;
const RISE = TW.topo / N_ALL;
const TREAD_EW = RUN_EW / N_EW;
const TOP_Z1 = CZ1 - N_E3 * TREAD_EW; // o patamar do alto: de TOP_Z1 a TOP_Z0, no lado leste, embaixo do alçapão
const TOP_Z0 = SALA.alcapao.z0 - 0.4;
// (DESIGN.md §209) O ALÇAPÃO: a boca na laje do teto do poço (a laje tem `laje` de espessura e a face de cima rente ao fundo do poço do
// contrapeso, TW.teto). Aberto, os DEGRAUS DE MÃO (na face oeste do núcleo, embaixo da boca) viram uma subida: andando para eles, devagar
// (`ritmo`), o jogador sobe do patamar do alto ao fundo do poço de lá; na linha do piso de lá, a sala de lá assume (a `faixaY` divide a coluna).
// Os mesmos números, do lado de lá, em c2elevador.ts (ALC): (x, z) daqui = (x, z) de lá + (3; -7,5), y daqui = y de lá + 22
const AL = SALA.alcapao;
const LAJE_IN = TW.teto - AL.laje; // (a face de baixo da laje: o forro do poço)
const SUB = { x0: AL.x0 + 0.3, x1: AL.x1 - 0.3, z0: AL.z0 + 0.3, z1: AL.z1 - 0.3 }; // (o centro do jogador: do pé dos degraus até encostar no núcleo, sem raspar a boca)
export const RITMO_DEGRAUS = 0.13; // (a velocidade do passo nos degraus de mão: ~2 m/s para cima)
function subida(x: number, z: number): number | null {
  if (x < SUB.x0 || x > SUB.x1 + 0.3 || z < SUB.z0 || z > SUB.z1) return null;
  return TW.topo + (TW.teto - TW.topo) * Math.min(1, (x - SUB.x0) / (SUB.x1 - SUB.x0));
}
// em que trecho do anel fica um ponto e quantos degraus da volta já ficaram para trás ali (null = fora do anel)
type Seg = 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'N';
function ringAt(x: number, z: number): { seg: Seg; k: number; p: number } | null {
  if (x < TX0 || x > TX1 || z < TZ0 || z > TZ1) return null;
  const e = x < CX0;
  const w = x > CX1;
  const n = z > CZ1;
  const s = z < CZ0;
  if (e && n) return { seg: 'NE', k: 0, p: 0 };
  if (e && s) return { seg: 'SE', k: N_EW, p: 0 };
  if (w && s) return { seg: 'SW', k: N_EW + N_NS, p: 0 };
  if (w && n) return { seg: 'NW', k: 2 * N_EW + N_NS, p: 0 };
  if (e) {
    const p = CZ1 - z;
    return { seg: 'E', k: Math.ceil((p / RUN_EW) * N_EW - 1e-6), p };
  }
  if (s) {
    const p = x - CX0;
    return { seg: 'S', k: N_EW + Math.ceil((p / RUN_NS) * N_NS - 1e-6), p };
  }
  if (w) {
    const p = z - CZ0;
    return { seg: 'W', k: N_EW + N_NS + Math.ceil((p / RUN_EW) * N_EW - 1e-6), p };
  }
  if (n) {
    const p = CX1 - x;
    return { seg: 'N', k: 2 * N_EW + N_NS + Math.ceil((p / RUN_NS) * N_NS - 1e-6), p };
  }
  return null; // (o núcleo)
}
// as alturas do anel nesse ponto, de baixo para cima (uma por volta que passa ali)
function ringLevels(x: number, z: number): number[] {
  const r = ringAt(x, z);
  if (!r) return [];
  const out: number[] = [];
  for (let lap = 0; lap < 3; lap++) {
    const i = lap * LAP + r.k;
    if (lap === 2) {
      // a última volta: só o canto nordeste, os cinco degraus do leste e o patamar do alto
      if (r.seg === 'NE') out.push(i * RISE);
      else if (r.seg === 'E') {
        if (z >= TOP_Z1 - 1e-6) out.push(Math.min(N_ALL, i) * RISE);
        else if (z >= TOP_Z0) out.push(N_ALL * RISE);
      }
      continue;
    }
    out.push(i * RISE);
  }
  return out;
}
const inTower = (x: number, z: number) => x > TW.x0 && z < TW.z1;


export function buildC3FiqueAVontade(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const BI = new Batch(); // (a torre por dentro e o poço)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  const solid = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, rect: Rect | null | 'auto' = 'auto') => {
    b.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push(box(x0, y0, z0, x1, y1, z1));
    if (rect === 'auto') rects.push([x0, z0, x1, z1, y1]);
    else if (rect) rects.push(rect);
  };
  const PD = planDoors('Fique à Vontade'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: -20 } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'L' as const, at: -6 } : PD.entry;
  const tem = (n: string) => !!planPlace(n);
  const comS9 = tem('Pela Metade'); // i18n-ok (chave da planta)
  const wood = timberMat();
  const ironM = M.iron;
  const plateM = new THREE.MeshLambertMaterial({ color: 0x4a5163 }); // (a chapa dos degraus, um tom acima do ferro: lê contra a pedra escura)
  let lampLight: Emitter; // (o lampião do balcão: a luz quente da sala)

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    // o teto (cantaria), com o vão da torre no canto sudoeste
    const ceil = (x0: number, x1: number, z0: number, z1: number) => {
      const c = new THREE.Mesh(planoMetros(x1 - x0, z1 - z0, x0, z0), M.wall);
      c.rotation.x = Math.PI / 2;
      c.position.set((x0 + x1) / 2, H, (z0 + z1) / 2);
      kit.add(c, false);
    };
    ceil(X0, X1, TW.z1, Z1);
    ceil(X0, TW.x0, Z0, TW.z1);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: H - GAL, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, ZP, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, ZP) });
  door.setOpen(1);
  let fechada = false; // (sem sala depois desta na fila: a porta fica fechada)
  // a parede leste embaixo da entrada (o patamar está a 2 m) e as outras três
  B.stone(0.45, GAL, Z1 - ZP, M.wall, X0 - 0.225, GAL / 2, (Z1 + ZP) / 2);
  B.stone(0.45, H, Z1 - Z0 + 0.9, M.wall, X1 + 0.225, H / 2, (Z0 + Z1) / 2);
  B.stone(X1 - X0 + 0.9, H, 0.45, M.wall, 0, H / 2, Z1 + 0.225);
  B.stone(X1 - X0 + 0.9, H, 0.45, M.wall, 0, H / 2, Z0 - 0.225);
  rects.push([X1, Z0 - 1, X1 + 1, Z1 + 1], [X0 - 1, Z1, X1 + 1, Z1 + 1], [X0 - 1, Z0 - 1, X1 + 1, Z0]);
  // (a parede leste fora das peças da entrada e da porta: o rodapé embaixo do patamar)
  rects.push([X0 - 1, PT.z1, X0, Z1, GAL], [X0 - 1, ZP, X0, PT.z0, GAL]);
  // A CORNIJA (pedra lavrada, a 5,4 m: dá a escala de gente a paredes de 8 m) e as duas vigas do teto
  const CORN = 5.4;
  const corn = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.22, z1 - z0, M.dressed, (x0 + x1) / 2, CORN, (z0 + z1) / 2);
    boxes.push(box(x0, CORN - 0.11, z0, x1, CORN + 0.11, z1));
  };
  corn(X1 - 0.18, TW.z1, X1, Z1);
  corn(X0, Z1 - 0.18, X1, Z1);
  corn(X0, Z0, TW.x0, Z0 + 0.18);
  corn(X0, Z0, X0 + 0.18, Z1);
  for (const zb of [-3.4, -10.6]) B.stone(X1 - X0, 0.55, 0.5, M.dressed, 0, H - 0.275, zb);
  // as pilastras da parede oeste (a do norte segura a tocha; a parede do Contador, entre elas, fica lisa)
  for (const zp of [-0.6, -10.5]) {
    solid(B, X1 - 0.3, 0, zp - 0.35, X1, CORN - 0.11, zp + 0.35, M.dressed);
    B.stone(0.42, 0.25, 0.86, M.dressed, X1 - 0.21, 0.125, zp);
    boxes.push(box(X1 - 0.42, 0, zp - 0.43, X1, 0.25, zp + 0.43));
  }

  // ══ O PATAMAR DA ENTRADA E A ESCADA DE PEDRA (desce para o oeste, virada para a parede do Contador) ══
  solid(B, X0, 0, PT.z0, PT.x1, GAL, PT.z1, M.dressed, [X0, PT.z0, PT.x1, PT.z1, GAL]);
  B.stone(PT.x1 - X0 + 0.04, 0.08, PT.z1 - PT.z0 + 0.04, M.dressed, (X0 + PT.x1) / 2, GAL - 0.04, (PT.z0 + PT.z1) / 2); // (a capa)
  {
    // a escada: dez degraus de 0,2 m, de -3,4 (no patamar) a -0,4 (o pé, a 6,4 m da parede oeste e de frente para ela)
    const run = ES.x1 - ES.x0;
    for (let k = 0; k < ES.n; k++) {
      const xa = ES.x1 - (run * (k + 1)) / ES.n;
      const xb = ES.x1 - (run * k) / ES.n;
      const top = (GAL * (k + 1)) / ES.n;
      solid(B, xa, 0, ES.z0, xb, top - 0.06, ES.z1, M.wall, null);
      B.stone(xb - xa + 0.05, 0.06, ES.z1 - ES.z0, M.dressed, (xa + xb) / 2 + 0.025, top - 0.03, (ES.z0 + ES.z1) / 2);
      boxes.push(box(xa, top - 0.06, ES.z0, xb + 0.05, top, ES.z1));
    }
    // as muretas dos dois lados, acompanhando a descida (em degraus, com a capa em rampa)
    const MH = 0.9;
    const slope = Math.atan2(GAL, run);
    for (const [za, zb] of [[ES.z0 - 0.22, ES.z0], [ES.z1, ES.z1 + 0.22]] as const) {
      for (let k = 0; k < ES.n; k++) {
        const xa = ES.x1 - (run * (k + 1)) / ES.n;
        const xb = ES.x1 - (run * k) / ES.n;
        const top = (GAL * (k + 1)) / ES.n + MH - 0.08;
        B.stone(xb - xa, top, zb - za, M.wall, (xa + xb) / 2, top / 2, (za + zb) / 2);
        boxes.push(box(xa, 0, za, xb, top + 0.12, zb));
      }
      // a capa inclinada (uma peça só)
      const cap = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(run, GAL) - 0.02, 0.1, zb - za + 0.06), M.dressed);
      cap.position.set((ES.x0 + ES.x1) / 2, GAL / 2 + MH - 0.02, (za + zb) / 2);
      cap.rotation.z = -slope;
      B.add(cap);
      rects.push([ES.x0, za, ES.x1, zb]);
    }
    // o parapeito do patamar (o vão da escada aberto)
    const PH = 0.92;
    const par = (x0: number, z0: number, x1: number, z1: number) => {
      solid(B, x0, GAL, z0, x1, GAL + PH, z1, M.wall, [x0, z0, x1, z1]);
      boxes.push(box(x0 - 0.03, GAL + PH - 0.02, z0 - 0.03, x1 + 0.03, GAL + PH + 0.1, z1 + 0.03));
      B.stone(x1 - x0 + 0.06, 0.08, z1 - z0 + 0.06, M.dressed, (x0 + x1) / 2, GAL + PH + 0.04, (z0 + z1) / 2);
    };
    par(X0, PT.z1 - 0.22, PT.x1, PT.z1);
    par(X0, PT.z0, PT.x1, PT.z0 + 0.22);
    par(PT.x1 - 0.22, ES.z1, PT.x1, PT.z1 - 0.22);
    par(PT.x1 - 0.22, PT.z0 + 0.22, PT.x1, ES.z0);
  }
  const groundY = (x: number, z: number, feetY?: number) => {
    if (x < PT.x1 && z > PT.z0 && z < PT.z1) return GAL;
    if (x >= ES.x0 && x <= ES.x1 && z > ES.z0 && z < ES.z1) {
      const u = (ES.x1 - x) / (ES.x1 - ES.x0);
      return Math.ceil(u * ES.n - 1e-6) * (GAL / ES.n);
    }
    if (inTower(x, z)) {
      const f = feetY ?? 0;
      // (§209) o alçapão aberto: os degraus de mão sobem até o poço de lá
      if (f >= TW.topo - 0.6 && ctx.flag('alcapao')) {
        const h = subida(x, z);
        if (h !== null && h <= f + 0.6) return h; // (só pega quem já está nos degraus: de lado, embaixo da boca, fica no patamar)
      }
      const lv = ringLevels(x, z);
      let best = 0;
      for (const h of lv) if (h <= f + 0.6 && h > best) best = h;
      return best;
    }
    return 0;
  };

  // ══ A TORRE DA ESCADA DE SERVIÇO (o atalho para a Biblioteca) ══
  let frestas: THREE.Group; // (§209) as frestas quentes da tampa fechada, a luz que vem de lá e o «Abrir»
  let leak: Emitter;
  let abrir: Interactable;
  {
    const T1 = TW.teto;
    // as paredes da torre: cantaria até o teto da sala, rocha daí para cima (o poço cavado); o núcleo de cantaria até o alto
    const DOOR = { x0: TX0, x1: CX0, h: 2.45 };
    solid(B, TW.x0, 0, Z0, TX0, H, TW.z1, M.wall, [TW.x0, Z0, TX0, TW.z1]); // o leste
    solid(B, DOOR.x1, 0, TZ1, X1, H, TW.z1, M.wall, [DOOR.x1, TZ1, X1, TW.z1]); // o norte, do vão da porta à parede oeste
    solid(B, DOOR.x0, DOOR.h, TZ1, DOOR.x1, H, TW.z1, M.wall, [DOOR.x0, TZ1, DOOR.x1, TW.z1, undefined, DOOR.h + 0.2]); // em cima da porta
    // a verga e as ombreiras de pedra lavrada (o vão lê de longe: a porta da torre é o lugar para onde se vai)
    B.stone(DOOR.x1 - DOOR.x0 + 0.5, 0.36, 0.12, M.dressed, (DOOR.x0 + DOOR.x1) / 2, DOOR.h + 0.18, TW.z1 + 0.05);
    for (const xj of [DOOR.x0 - 0.13, DOOR.x1 + 0.13]) B.stone(0.26, DOOR.h, 0.12, M.dressed, xj, DOOR.h / 2, TW.z1 + 0.05);
    boxes.push(box(DOOR.x0 - 0.26, 0, TW.z1, DOOR.x0, DOOR.h + 0.36, TW.z1 + 0.11), box(DOOR.x1, 0, TW.z1, DOOR.x1 + 0.26, DOOR.h + 0.36, TW.z1 + 0.11), box(DOOR.x0 - 0.26, DOOR.h, TW.z1, DOOR.x1 + 0.26, DOOR.h + 0.36, TW.z1 + 0.11));
    rects.push([DOOR.x0 - 0.26, TW.z1, DOOR.x0, TW.z1 + 0.11], [DOOR.x1, TW.z1, DOOR.x1 + 0.26, TW.z1 + 0.11]);
    // acima do teto: o poço (rocha), até o fundo do poço do contrapeso (a -10,9 no mundo)
    BI.stone(TX0 - TW.x0, T1 - H, TW.z1 - Z0 + 0.45, M.rockDark, (TW.x0 + TX0) / 2, (H + T1) / 2, (Z0 - 0.45 + TW.z1) / 2);
    BI.stone(X1 - TW.x0 + 0.45, T1 - H, TW.z1 - TZ1, M.rockDark, (TW.x0 + X1 + 0.45) / 2, (H + T1) / 2, (TZ1 + TW.z1) / 2);
    BI.stone(0.45, T1 - H, TZ1 - Z0 + 0.45, M.rockDark, X1 + 0.225, (H + T1) / 2, (Z0 - 0.45 + TZ1) / 2);
    BI.stone(X1 - TW.x0 + 0.45, T1 - H, 0.45, M.rockDark, (TW.x0 + X1 + 0.45) / 2, (H + T1) / 2, Z0 - 0.225);
    // o teto do poço: a LAJE, com a boca do alçapão (§209: a face de cima 5 cm abaixo do piso do poço de lá, que a cobre; nada daqui sobe para dentro
    // do poço do contrapeso)
    {
      const y0 = LAJE_IN;
      const y1 = T1 - 0.05;
      const [lx0, lx1, lz0, lz1] = [TW.x0, X1 + 0.45, Z0 - 0.45, TW.z1];
      for (const [a, b, c, d] of [[lx0, AL.x0, lz0, lz1], [AL.x1, lx1, lz0, lz1], [AL.x0, AL.x1, lz0, AL.z0], [AL.x0, AL.x1, AL.z1, lz1]]) BI.stone(b - a, y1 - y0, d - c, M.rockDark, (a + b) / 2, (y0 + y1) / 2, (c + d) / 2);
    }
    boxes.push(box(TW.x0, H, Z0 - 0.45, TX0 + 0.1, T1, TW.z1), box(TW.x0, H, TZ1 - 0.1, X1 + 0.45, T1, TW.z1));
    // (as paredes de dentro um pouco mais gordas para o dado: cobrem os degraus de ferro dos degraus de mão e as mísulas)
    boxes.push(box(TX0, 0, Z0, TX0 + 0.22, T1, TZ1), box(TX1 - 0.22, 0, Z0, TX1, T1, TZ1), box(TX0, 0, Z0, TX1, T1, Z0 + 0.1));
    // o núcleo
    solid(BI, CX0, 0, CZ0, CX1, LAJE_IN, CZ1, M.wall, [CX0, CZ0, CX1, CZ1, T1]); // (§209: quem sai pelo alçapão pisa no poço de lá, por cima dele)
    boxes.push(box(CX0 - 0.09, 0, CZ0 - 0.09, CX1 + 0.09, LAJE_IN, CZ1 + 0.09)); // (o corrimão de ferro no núcleo)
    // OS DEGRAUS DE FERRO: chapas engastadas na parede e no núcleo; os cantos, patamares de chapa
    const TH = 0.05;
    const tread = (x0: number, x1: number, z0: number, z1: number, top: number) => {
      BI.add(stoneBox(x1 - x0, TH, z1 - z0, plateM, (x0 + x1) / 2, top - TH / 2, (z0 + z1) / 2));
      boxes.push(box(x0, top - 0.2, z0, x1, top, z1));
    };
    const corner = (x0: number, x1: number, z0: number, z1: number, top: number) => {
      tread(x0, x1, z0, z1, top);
      boxes.push(box(x0, top - 0.42, z0, x1, top, z1));
      // (a mísula embaixo do patamar, no canto)
      BI.stone(0.14, 0.32, 0.14, ironM, x0 < CX0 ? x0 + 0.07 : x1 - 0.07, top - TH - 0.16, z0 < CZ0 ? z0 + 0.07 : z1 - 0.07);
    };
    const NOSE = 0.04;
    for (let lap = 0; lap < 3; lap++) {
      const base = lap * LAP;
      const h = (i: number) => (base + i) * RISE;
      const lastLap = lap === 2;
      // o canto nordeste (o pé, na volta 0, é o chão)
      if (lap > 0) corner(TX0, CX0, CZ1, TZ1, h(0));
      // o leste: de CZ1 para o sul
      const nE = lastLap ? N_E3 : N_EW;
      for (let k = 1; k <= nE; k++) tread(TX0, CX0, CZ1 - k * TREAD_EW, CZ1 - (k - 1) * TREAD_EW + NOSE, h(k));
      if (lastLap) {
        // o patamar do alto, embaixo do alçapão
        tread(TX0, CX0, TOP_Z0, TOP_Z1, N_ALL * RISE);
        break;
      }
      corner(TX0, CX0, TZ0, CZ0, h(N_EW));
      for (let k = 1; k <= N_NS; k++) tread(CX0 + (k - 1) * (RUN_NS / N_NS) - NOSE, CX0 + k * (RUN_NS / N_NS), TZ0, CZ0, h(N_EW + k));
      corner(CX1, TX1, TZ0, CZ0, h(N_EW + N_NS));
      for (let k = 1; k <= N_EW; k++) tread(CX1, TX1, CZ0 + (k - 1) * TREAD_EW - NOSE, CZ0 + k * TREAD_EW, h(N_EW + N_NS + k));
      corner(CX1, TX1, CZ1, TZ1, h(2 * N_EW + N_NS));
      for (let k = 1; k <= N_NS; k++) tread(CX1 - k * (RUN_NS / N_NS), CX1 - (k - 1) * (RUN_NS / N_NS) + NOSE, CZ1, TZ1, h(2 * N_EW + N_NS + k));
    }
    // o corrimão de ferro no núcleo (um cano inclinado por lanço, a 0,9 m dos degraus)
    const rail = (ax0: number, az0: number, ay0: number, bx0: number, bz0: number, by0: number) => {
      // (encurtado 0,2 m em cada ponta: não chega à quina do núcleo, onde o patamar é estreito)
      const L0 = Math.hypot(bx0 - ax0, by0 - ay0, bz0 - az0);
      const f = 0.2 / L0;
      const [ax, ay, az] = [ax0 + (bx0 - ax0) * f, ay0 + (by0 - ay0) * f, az0 + (bz0 - az0) * f];
      const [bx, by, bz] = [bx0 - (bx0 - ax0) * f, by0 - (by0 - ay0) * f, bz0 - (bz0 - az0) * f];
      const L = Math.hypot(bx - ax, by - ay, bz - az);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, L), ironM);
      m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      m.lookAt(bx, by, bz);
      BI.add(m);
    };
    for (let lap = 0; lap < 2; lap++) {
      const h = (i: number) => (lap * LAP + i) * RISE + 0.9;
      const o = 0.06;
      rail(CX0 - o, CZ1, h(0), CX0 - o, CZ0, h(N_EW));
      rail(CX0, CZ0 - o, h(N_EW), CX1, CZ0 - o, h(N_EW + N_NS));
      rail(CX1 + o, CZ0, h(N_EW + N_NS), CX1 + o, CZ1, h(2 * N_EW + N_NS));
      rail(CX1, CZ1 + o, h(2 * N_EW + N_NS), CX0, CZ1 + o, h(LAP));
    }
    // O ALÇAPÃO DE FERRO no teto do poço, em cima do patamar do alto (§209). A TAMPA é da sala de lá (o piso do poço do contrapeso; as travessas e
    // o FERROLHO estão na cara de baixo dela, e ela gira com eles); daqui são a boca forrada de ferro, o aro embaixo da laje, o batente onde o
    // ferrolho entra (do lado do patamar, à mão) e as frestas quentes enquanto ela está fechada
    const A = AL;
    const ACX = (A.x0 + A.x1) / 2;
    const ACZ = (A.z0 + A.z1) / 2;
    {
      const ly = (LAJE_IN + T1 - 0.05) / 2;
      const lh = T1 - 0.05 - LAJE_IN;
      BI.stone(A.x1 - A.x0, lh, 0.03, ironM, ACX, ly, A.z0 + 0.015); // (o forro da boca)
      BI.stone(A.x1 - A.x0, lh, 0.03, ironM, ACX, ly, A.z1 - 0.015);
      BI.stone(0.03, lh, A.z1 - A.z0, ironM, A.x0 + 0.015, ly, ACZ);
      BI.stone(0.03, lh, A.z1 - A.z0, ironM, A.x1 - 0.015, ly, ACZ);
      const ay = LAJE_IN - 0.025;
      BI.stone(A.x1 - A.x0 + 0.24, 0.05, 0.12, ironM, ACX, ay, A.z0 - 0.06); // (o aro, embaixo da laje)
      BI.stone(A.x1 - A.x0 + 0.24, 0.05, 0.12, ironM, ACX, ay, A.z1 + 0.06);
      BI.stone(0.12, 0.05, A.z1 - A.z0, ironM, A.x0 - 0.06, ay, ACZ);
      BI.stone(0.12, 0.05, A.z1 - A.z0, ironM, A.x1 + 0.06, ay, ACZ);
      BI.stone(0.1, 0.1, 0.14, ironM, A.x0 - 0.04, LAJE_IN + 0.04, ACZ); // (o batente do ferrolho, chumbado na boca)
    }
    // as frestas: um fio de luz quente em volta da tampa fechada (só três riscos de pixel: a luz lá de cima, não fogo)
    const leakM = new THREE.MeshBasicMaterial({ color: 0xc89048, fog: false });
    frestas = new THREE.Group();
    {
      const y = T1 - 0.075;
      for (const g of [
        new THREE.BoxGeometry(A.x1 - A.x0 - 0.08, 0.01, 0.014).translate(ACX, y, A.z0 + 0.04),
        new THREE.BoxGeometry(A.x1 - A.x0 - 0.08, 0.01, 0.014).translate(ACX, y, A.z1 - 0.04),
        new THREE.BoxGeometry(0.014, 0.01, A.z1 - A.z0 - 0.08).translate(A.x1 - 0.04, y, ACZ),
      ]) {
        const m = new THREE.Mesh(g, leakM);
        m.userData.noCollide = true;
        frestas.add(m);
      }
    }
    kit.group.add(frestas);
    boxes.push(box(A.x0 - 0.12, LAJE_IN - 0.06, A.z0 - 0.12, A.x1 + 0.12, LAJE_IN, A.z1 + 0.12));
    leak = kit.light(ACX, LAJE_IN - 0.4, ACZ, 0xd09850, 5);
    leak.range = 7;
    // OS DEGRAUS DE MÃO na face oeste do núcleo, embaixo da boca: dois montantes e os degraus de ferro, do patamar do alto até o aro (os degraus
    // claros, gastos de mão: leem no escuro)
    {
      const top = LAJE_IN - 0.06;
      const xr = CX0 - 0.11;
      const worn = new THREE.MeshLambertMaterial({ color: 0x8a8e8c, emissive: 0x16181a });
      // (a escada é para se entrar nela: as peças ficam fora da colisão do jogador; para o dado, a caixa do corrimão do núcleo já as cobre)
      const lad = new Map<THREE.Material, THREE.BufferGeometry[]>([[worn, []], [ironM, []]]);
      const lb = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => lad.get(m)!.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
      for (let y = TW.topo + 0.3; y < top - 0.1; y += 0.3) {
        lb(worn, 0.04, 0.035, 0.46, xr, y, ACZ);
        for (const s of [-1, 1]) lb(ironM, 0.11, 0.03, 0.03, CX0 - 0.055, y, ACZ + s * 0.21);
      }
      for (const s of [-1, 1]) lb(ironM, 0.05, top - TW.topo, 0.05, xr, (TW.topo + top) / 2, ACZ + s * 0.25);
      lad.forEach((gs, m) => {
        const mesh = new THREE.Mesh(mergeGeometries(gs)!, m);
        mesh.userData.noCollide = true;
        kit.add(mesh, false);
      });
    }
    // ABRIR (por baixo: o ferrolho fica deste lado). Do patamar do alto, embaixo da boca; abrir é um marco salvo (`alcapao`); a tampa sobe lá
    // em cima (a sala de lá a gira). (narrador: o aviso pode mudar; é o nome da ação, como «Rodar a manivela»)
    abrir = {
      pos: V(ACX, LAJE_IN - 0.2, ACZ),
      r: 1.6,
      label: T('Abrir o alçapão', 'Open the hatch', 'Abrir la trampilla'),
      enabled: () => !ctx.flag('alcapao') && ctx.here() && Math.abs(ctx.feetY() - TW.topo) < 0.5,
      use: () => {
        if (!ctx.milestone('alcapao')) return;
        ctx.sfx('latchOpen', 'alcapao', V(ACX, LAJE_IN - 0.2, ACZ)); // (sonoplasta, §230: o ferrolho corre e a tampa de ferro sobe; a batida em pé é da sala de cima)
      },
    };
    // a luz de dentro: uma lamparina de parede no pé (vista pela porta) e uma na volta do meio (fria: de óleo velho, quase no fim)
    const lampa = (x: number, y: number, z: number, nx: number, nz: number, color: number, k: number) => {
      BI.stone(0.16, 0.22, 0.16, ironM, x + nx * 0.1, y, z + nz * 0.1);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.09), new THREE.MeshBasicMaterial({ color, fog: false }));
      glass.position.set(x + nx * 0.1, y + 0.01, z + nz * 0.1);
      glass.userData.noCollide = true; // (dentro da caixa da parede de dentro: a lamparina é miúda, encostada)
      kit.group.add(glass);
      const e = kit.light(x + nx * 0.4, y + 0.1, z + nz * 0.4, color, k);
      e.range = 6;
      return e;
    };
    lampa(TX0, 2.1, CZ1 - 0.9, 1, 0, 0xffa65a, 11);
    rects.push([TX0, CZ1 - 1.15, TX0 + 0.24, CZ1 - 0.65, 2.4]); // (a lamparina do pé, para quem sobe rente à parede)
    lampa(TX1, 7.5, CZ0 + 1.2, -1, 0, 0xffb066, 4);
    // as SETEIRAS da torre (duas frestas altas na parede leste: de fora se vê a escada de ferro subindo e a lamparina)
    // (feitas com uma faixa escura pintada: a parede é uma caixa só para a colisão)
    for (const zs of [-19.6, -22.4]) {
      const y0 = zs > -21 ? 2.2 : 3.1;
      const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.1), new THREE.MeshBasicMaterial({ color: 0x07080c, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      slit.position.set(TW.x0 - 0.004, y0 + 0.55, zs);
      slit.rotation.y = -Math.PI / 2;
      kit.group.add(slit);
      B.stone(0.04, 0.08, 0.34, M.dressed, TW.x0 - 0.02, y0 - 0.04, zs);
      B.stone(0.04, 0.08, 0.34, M.dressed, TW.x0 - 0.02, y0 + 1.14, zs);
      // o brilho da lamparina passando pela fresta (um risquinho quente dentro do escuro)
      if (zs > -21) {
        const g = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.28), new THREE.MeshBasicMaterial({ color: 0x8a5a30, fog: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
        g.position.set(TW.x0 - 0.006, y0 + 0.72, zs + 0.02);
        g.rotation.y = -Math.PI / 2;
        kit.group.add(g);
      }
    }
    // as RECTS da torre para o jogador
    rects.push([CX0, CZ0, CX1, CZ1]); // o núcleo
    // embaixo da escada, no chão (só o canto do pé e o começo do lanço leste se pisam do chão): bloqueia quem está a menos de 20 cm do chão
    rects.push([CX0, CZ1, TX1, TZ1, 0.5], [CX1, TZ0, TX1, CZ1, 0.5], [TX0, TZ0, CX1, CZ0, 0.5], [TX0, CZ0, CX0, CZ1 - 2.0, 0.5]);
    // o alto: além do patamar (para o sul, no lado leste) não há degrau nesta volta; e junto da parede dos degraus de mão
    rects.push([TX0, TZ0, CX0, TOP_Z0, undefined, TW.topo - 0.5]);
  }

  // ══ O CONTADOR: a parede oeste entre as duas pilastras, e o chão diante dela ══
  const CT = SALA.contador;
  const wallBump = M.wall.bumpMap as THREE.Texture;
  const floorBump = M.floor.bumpMap as THREE.Texture;
  const tooth = toothFromBumps(wallBump, floorBump, (a, w) => (w >= 0 ? [(CT.z + a) / ST, w / ST] : [(CT.x + w) / (2 * ST), -(CT.z + a) / (2 * ST)]));
  const contador = makeContadorVivo({ origin: V(CT.x, 0, CT.z), u: V(0, 0, 1), n: V(-1, 0, 0), tooth, hold: CT.parada });
  contador.mesh.userData.noCollide = true; // (o giz no chão e na parede: decalque)
  contador.mesh.userData.noPlan = true;
  kit.group.add(contador.mesh);

  // ══ O CANTO DELE: O ÁBACO (a gema opcional, DESIGN.md §223) ══
  const AB = SALA.abaco;
  // as varetas (a de baixo é a unidade) e onde cada conta está (x), que corre até o lugar novo quando se toca
  const dig = [0, 0, 0, 0];
  const beadX = new Float32Array(AB.varetas * AB.contas);
  let beads: THREE.InstancedMesh;
  // a conta j (0 = a da ponta esquerda de quem olha, a do zero) numa vareta com o algarismo d: na pilha da esquerda (+x) ou na da direita (−x)
  const PONTA = 0.085; // (o centro da conta encostada no montante: meia conta e uma folga)
  const contaX = (d: number, j: number) => (naDireita(d, j) ? AB.x - AB.w / 2 + PONTA + (AB.contas - 1 - j) * AB.passo : AB.x + AB.w / 2 - PONTA - j * AB.passo);
  const bm = new THREE.Matrix4();
  const pintaContas = () => {
    for (let i = 0; i < AB.varetas; i++) for (let j = 0; j < AB.contas; j++) beads.setMatrixAt(i * AB.contas + j, bm.makeTranslation(beadX[i * AB.contas + j], AB.y0 + i * AB.dy, AB.z));
    beads.instanceMatrix.needsUpdate = true;
  };
  // A MIRA NUMA CONTA: o raio da mira até o plano do ábaco (quem toca está ao sul, olhando o norte); a vareta mais perto e a conta mais perto nela
  const contaMirada = (): { i: number; j: number } | null => {
    const { o, d } = ctx.aim();
    if (d.z < 0.05) return null;
    const t = (AB.z - 0.06 - o.z) / d.z;
    if (t <= 0 || t > 2.6) return null;
    const hx = o.x + d.x * t;
    const hy = o.y + d.y * t;
    const i = Math.round((hy - AB.y0) / AB.dy);
    if (i < 0 || i >= AB.varetas || Math.abs(hy - (AB.y0 + i * AB.dy)) > 0.08) return null;
    let best = -1;
    let bd = 0.05;
    for (let j = 0; j < AB.contas; j++) {
      const dx = Math.abs(hx - contaX(dig[i], j));
      if (dx < bd) {
        bd = dx;
        best = j;
      }
    }
    return best < 0 ? null : { i, j: best };
  };
  let tocou = () => {}; // (o estado do Contador, mais abaixo: o toque recomeça a conta dos passos)
  const mexe = (i: number, j: number) => {
    dig[i] = toque(dig[i], j);
    ctx.sfx('maquina', `conta${i}`, V(AB.x, AB.y0 + i * AB.dy, AB.z)); // (sonoplasta, §230: a conta de madeira na vareta de ferro; era o `piece`, o som de «um passo certo»)
    tocou();
  };
  // (só com `?painel=0`, o jeito antigo: a mira numa conta e E)
  const abacoIt: Interactable = {
    pos: V(AB.x, AB.y0 + 0.3, AB.z - 0.3),
    r: 2.2,
    label: T('Mover a conta', 'Move the bead', 'Mover la cuenta'),
    enabled: () => !PAINEL && ctx.here() && contaMirada() !== null,
    use: () => {
      const m = contaMirada();
      if (m) mexe(m.i, m.j);
    },
  };
  // (§223, pedido do Pedro: «o jogador quer fazer alguma coisa e consegue») O ÁBACO É UM PAINEL, como as lousas (engine/painel.ts): perto dele,
  // «Mexer nas contas» (E, AGIR, A); a câmera chega de frente, a mira some, e o clique/toque em qualquer ponto de uma vareta move a conta mais
  // perto do ponto nela (a faixa de cada vareta vai até a metade do caminho para a vizinha); no controle, o direcional anda de conta em conta (os
  // lados na mesma vareta, cima/baixo a mesma conta na vareta vizinha) e A move. E, o botão direito ou B saem. A regra não muda
  const alvosAb: PainelAlvo[] = [];
  for (let i = 0; i < AB.varetas; i++) for (let j = 0; j < AB.contas; j++) alvosAb.push({ p: V(0, AB.y0 + i * AB.dy, AB.z - 0.07), n: V(0, 0, -1) });
  const painelAb: Painel = {
    center: (out) => out.set(AB.x, AB.y0 + (AB.dy * (AB.varetas - 1)) / 2 - 0.05, AB.z), // (um pouco abaixo do meio: o ábaco sobe na tela, longe da dica de baixo)
    normal: V(0, 0, -1),
    span: (AB.dy * (AB.varetas - 1)) / 2 + 0.1, // (as contas de cima e de baixo inteiras; os travessões ficam meio de fora)
    largura: AB.w / 2 + 0.07,
    pick: 0.12,
    // (os alvos ficam onde as contas VÃO ficar: o realce do controle não corre atrás da conta que ainda desliza)
    alvos: () => {
      for (let i = 0; i < AB.varetas; i++) for (let j = 0; j < AB.contas; j++) alvosAb[i * AB.contas + j].p.x = contaX(dig[i], j);
      return alvosAb;
    },
    ativo: () => ctx.here(),
    toque: (k) => {
      if (k >= 0) mexe(Math.floor(k / AB.contas), k % AB.contas);
    },
    escolhe: (q) => {
      const i = Math.round((q.y - AB.y0) / AB.dy);
      if (i < 0 || i >= AB.varetas || Math.abs(q.y - (AB.y0 + i * AB.dy)) > AB.dy / 2 + 0.02 || Math.abs(q.x - AB.x) > AB.w / 2 + 0.04) return -1;
      let best = 0;
      for (let j = 1; j < AB.contas; j++) if (Math.abs(q.x - contaX(dig[i], j)) < Math.abs(q.x - contaX(dig[i], best))) best = j;
      return i * AB.contas + best;
    },
    // (a conta 0 é a da ponta esquerda de quem olha, a 4 a da direita, em qualquer algarismo: «para a direita» é j + 1; «para cima», a vareta de cima)
    nav: (k, dx, dy) => {
      const i = Math.floor(k / AB.contas) - dy;
      const j = (k % AB.contas) + dx;
      return i < 0 || i >= AB.varetas || j < 0 || j >= AB.contas ? k : i * AB.contas + j;
    },
    maoFora: true,
    rotulo: T('Mexer nas contas', 'Move the beads', 'Mover las cuentas'),
    dica: { pc: T('Clique numa conta', 'Click a bead', 'Haz clic en una cuenta'), toque: T('Toque numa conta', 'Tap a bead', 'Toca una cuenta') },
  };
  const AN = AB.nicho;
  const nicho = makeGemNiche(kit, ctx, AN.x, AN.y, AN.z, AN.nx, AN.nz, undefined, 'abaco');
  const abaco = new THREE.Group();
  abaco.name = 'abaco';
  abaco.userData.abaco = true;
  {
    // (a arte, cenógrafo, §223) o ÁBACO dos Contáveis: pedra lavrada e ferro velho, as contas de osso (o mesmo branco-giz de que ele é feito),
    // sobre um fundo de ardósia escura entre os montantes, para que cada conta se conte de longe. Tudo dentro da caixa de sempre (x ± (w/2 + 0,06),
    // do chão a 4 cm acima do travessão, de 22 cm à frente a 12 cm atrás da linha das varetas)
    const top = AB.y0 + AB.dy * (AB.varetas - 1) + 0.2;
    const hw = AB.w / 2;
    const slateM = new THREE.MeshLambertMaterial({ color: 0x262a33 });
    for (const sx of [-1, 1]) {
      const ux = AB.x + sx * (hw + 0.01); // (o montante: a face de dentro a 4 mm da ponta das contas encostadas)
      B.stone(0.1, top - 0.02 - 0.08, 0.12, M.dressed, ux, 0.08 + (top - 0.1) / 2, AB.z);
      // o pé de pedra (fundo para não tombar; a face de fora 5 mm para dentro da do montante)
      B.stone(0.14, 0.097, 0.32, M.dressed, AB.x + sx * (hw - 0.015), 0.0515, AB.z - 0.06);
      // a cabeça de ferro onde cada vareta atravessa o montante
      for (let i = 0; i < AB.varetas; i++) B.stone(0.104, 0.05, 0.05, ironM, ux, AB.y0 + i * AB.dy, AB.z - 0.04);
    }
    B.stone(AB.w + 0.12, 0.08, 0.14, M.dressed, AB.x, top, AB.z); // (o travessão de cima)
    B.stone(AB.w - 0.04, 0.08, 0.1, M.dressed, AB.x, AB.y0 - 0.16, AB.z); // (o de baixo, encaixado nos montantes)
    B.stone(AB.w - 0.06, top - 0.04 - (AB.y0 - 0.13), 0.02, slateM, AB.x, (top - 0.04 + AB.y0 - 0.13) / 2, AB.z + 0.09); // (o fundo de ardósia)
    // as varetas (ferro velho, grossas o bastante para não sumirem na tela) e as contas: cinco em cada, todas encostadas à esquerda de quem olha (zero)
    for (let i = 0; i < AB.varetas; i++) B.stone(AB.w - 0.06, 0.026, 0.026, ironM, AB.x, AB.y0 + i * AB.dy, AB.z);
    // a conta: um bicone de seis faces (o recorte entre duas contas encostadas deixa contar cada uma), deitado ao longo da vareta
    // (§223: 15% maior que a primeira, com a vareta mais comprida e o passo de 10 cm: cada conta se acerta no painel, até no celular)
    const beadG = new THREE.LatheGeometry([new THREE.Vector2(0.018, -0.041), new THREE.Vector2(0.034, -0.039), new THREE.Vector2(0.069, 0), new THREE.Vector2(0.034, 0.039), new THREE.Vector2(0.018, 0.041)], 6).rotateZ(Math.PI / 2);
    beads = new THREE.InstancedMesh(beadG, new THREE.MeshLambertMaterial({ color: 0xc9c0aa, flatShading: true }), AB.varetas * AB.contas);
    beads.name = 'contas';
    // (quem olha o ábaco está ao sul dele, olhando o norte: a esquerda dele é o oeste, +x... a direita da imagem é −x)
    for (let i = 0; i < AB.varetas; i++) for (let j = 0; j < AB.contas; j++) beadX[i * AB.contas + j] = contaX(0, j);
    pintaContas();
    abaco.add(beads);
    // o alvo do painel: um plano invisível na frente das contas, do tamanho do ábaco (a mira acha o painel nele; o dado não passa da caixa do ábaco)
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(AB.w + 0.1, top - AB.y0 + 0.3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    hit.position.set(AB.x, (top + AB.y0 - 0.3) / 2 + 0.05, AB.z - 0.09);
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = painelAb;
    abaco.add(hit);
    kit.surfaces.push(hit);
    kit.group.add(abaco);
    kit.solid(new THREE.Box3(V(AB.x - hw - 0.06, 0, AB.z - 0.22), V(AB.x + hw + 0.06, top + 0.04, AB.z + 0.12)));
  }

  // ══ A CONTADORIA: o balcão, o livro, o lampião, a banqueta, a estante; os bancos de quem esperava ══
  const BC = SALA.balcao;
  {
    // o balcão: corpo de cantaria, tampo de madeira (gasto no meio, onde se apoiava o livro)
    solid(B, BC.x0, 0, BC.z0, X1, BC.h - 0.06, BC.z1, M.wall);
    B.stone(X1 - BC.x0 + 0.1, 0.06, BC.z1 - BC.z0 + 0.14, wood, (BC.x0 + X1) / 2 - 0.05, BC.h - 0.03, (BC.z0 + BC.z1) / 2);
    boxes.push(box(BC.x0 - 0.1, BC.h - 0.06, BC.z0 - 0.07, X1, BC.h, BC.z1 + 0.07));
    rects.push([BC.x0 - 0.1, BC.z0 - 0.07, X1, BC.z1 + 0.07, BC.h]);
    // o LIVRO de contas aberto (as páginas cheias de riscos de cinco, em colunas) e o tinteiro
    const ledger = () =>
      pixTex(40, 26, 5511, (g, rnd) => {
        g.fillStyle = '#8f8a78';
        g.fillRect(0, 0, 40, 26);
        g.fillStyle = '#6f6a5c';
        g.fillRect(19, 0, 2, 26); // (a dobra)
        g.fillStyle = '#3c3a36';
        for (let page = 0; page < 2; page++)
          for (let row = 0; row < 6; row++)
            for (let gI = 0; gI < 3; gI++) {
              const x0 = 2 + page * 20 + gI * 6;
              const y0 = 2 + row * 4;
              if (page === 1 && row > 3 && gI > 0) continue; // (a página da direita, pela metade: a conta parou ali)
              for (let k = 0; k < 4; k++) if (rnd() > 0.12) g.fillRect(x0 + k, y0, 1, 3);
              if (rnd() > 0.2) g.fillRect(x0 - 1, y0 + 1, 6, 1);
            }
      });
    const book = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), new THREE.MeshLambertMaterial({ map: ledger(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    book.rotation.set(-Math.PI / 2, 0, 0.12);
    book.position.set(3.7, BC.h + 0.012, (BC.z0 + BC.z1) / 2);
    kit.group.add(book);
    B.stone(0.66, 0.025, 0.44, new THREE.MeshLambertMaterial({ color: 0x3a2a22 }), 3.7, BC.h + 0.004, (BC.z0 + BC.z1) / 2); // (a capa de couro, por baixo)
    B.stone(0.07, 0.07, 0.07, new THREE.MeshLambertMaterial({ color: 0x1c1c22 }), 3.12, BC.h + 0.035, BC.z1 - 0.12); // (o tinteiro)
    // o LAMPIÃO no balcão, na ponta de cá (a luz quente da sala: o livro, o ábaco ao longe e a beira do Contador)
    const LX = BC.x0 + 0.45;
    const LZ = (BC.z0 + BC.z1) / 2;
    B.stone(0.2, 0.04, 0.2, ironM, LX, BC.h + 0.02, LZ);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.stone(0.025, 0.28, 0.025, ironM, LX + dx * 0.085, BC.h + 0.18, LZ + dz * 0.085);
    B.stone(0.22, 0.05, 0.22, ironM, LX, BC.h + 0.34, LZ);
    boxes.push(box(LX - 0.13, BC.h, LZ - 0.13, LX + 0.13, BC.h + 0.4, LZ + 0.13));
    const flame = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.2, 0.13), new THREE.MeshBasicMaterial({ color: 0xffc070, fog: false, transparent: true, opacity: 0.85, depthWrite: false }));
    flame.position.set(LX, BC.h + 0.17, LZ);
    kit.group.add(flame);
    kit.flameGlow(LX, BC.h + 0.2, LZ, 0.7, 0xffb060);
    lampLight = kit.light(LX, BC.h + 0.45, LZ, 0xffa858, 22);
    lampLight.range = 6.5;
    lampLight.shadow = true;
    // a banqueta do lado de dentro do balcão
    solid(B, 3.0, 0, BC.z0 - 0.95, 3.45, 0.62, BC.z0 - 0.5, wood);
    // a ESTANTE dos livros de conta, na face norte da torre (da porta à parede oeste)
    const shelfX0 = CX0 + 0.45;
    const SD = 0.42; // (a fundura da estante)
    const SH = 2.25;
    B.stone(X1 - shelfX0, SH, 0.04, wood, (shelfX0 + X1) / 2, SH / 2, TW.z1 + 0.02); // (o fundo)
    for (const xs of [shelfX0 + 0.03, X1 - 0.03]) B.stone(0.06, SH, SD, wood, xs, SH / 2, TW.z1 + SD / 2);
    B.stone(X1 - shelfX0, 0.06, SD, wood, (shelfX0 + X1) / 2, SH - 0.03, TW.z1 + SD / 2);
    const spines = [new THREE.MeshLambertMaterial({ color: 0x3e2b24 }), new THREE.MeshLambertMaterial({ color: 0x2f3340 }), new THREE.MeshLambertMaterial({ color: 0x4a3c2a })];
    let s = 77;
    const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (const ys of [0.08, 0.66, 1.24]) {
      B.stone(X1 - shelfX0 - 0.1, 0.04, SD - 0.02, wood, (shelfX0 + X1) / 2, ys - 0.02, TW.z1 + SD / 2);
      let x = shelfX0 + 0.08;
      while (x < X1 - 0.2) {
        const w = 0.05 + rnd() * 0.05;
        const hh = 0.3 + rnd() * 0.16;
        if (rnd() < 0.1) {
          x += 0.16; // (um vão: um livro tirado; num, o livro tombado)
          if (rnd() < 0.5) B.stone(0.34, 0.06, 0.26, spines[0], x - 0.1, ys + 0.03, TW.z1 + 0.2);
          continue;
        }
        const lean = rnd() < 0.08;
        const bk = stoneBox(w, hh, 0.27, spines[Math.floor(rnd() * 3)], x + w / 2, ys + hh / 2, TW.z1 + 0.06 + 0.135);
        if (lean) bk.rotation.z = 0.18;
        B.add(bk);
        x += w + 0.006 + (lean ? 0.06 : 0);
      }
    }
    boxes.push(box(shelfX0, 0, TW.z1, X1, SH, TW.z1 + SD + 0.02));
    rects.push([shelfX0, TW.z1, X1, TW.z1 + SD + 0.02]);
    // os BANCOS de pedra de quem esperava (o norte, sob a contagem; o leste, depois do patamar)
    const bench = (x0: number, z0: number, x1: number, z1: number) => {
      solid(B, x0, 0, z0, x1, 0.44, z1, M.dressed);
      kit.contact((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 0.3, z1 - z0 + 0.3);
    };
    bench(-2.6, Z1 - 0.55, 2.2, Z1);
    bench(X0, -14.6, X0 + 0.55, -10.2);
    // a CONTAGEM de quem esperou, acima dos bancos (giz velho, como o dele: o Contador é feito desse giz)
    kit.decal(2.6, 1.3, 'c3tally-fav1', () => tallyTexture(64), -0.6, 1.55, Z1 - 0.015, 0, Math.PI);
    kit.decal(1.3, 0.65, 'c3tally-fav2', () => tallyTexture(23), 1.6, 1.2, Z1 - 0.015, 0, Math.PI);
    kit.decal(2.2, 1.1, 'c3tally-fav3', () => tallyTexture(41), X0 + 0.015, 1.5, -12.4, 0, Math.PI / 2);
    // um tapete gasto diante do banco do norte (a ironia do nome: uma sala de espera arrumada como casa)
    kit.rug(-0.2, 0.6, 3.4, 1.3, '#3a3340', '#5c4c34');
    // o chão gasto: da escada ao Contador, ao balcão, à porta da torre e à saída
    kit.wear([[-0.4, -6], [2.4, -6.4]], 1.2, 0);
    kit.wear([[-0.4, -6], [-0.8, -13], [1.6, -15.2]], 1.1, 0);
    kit.wear([[-0.8, -13], [-4.6, -20]], 1.1, 0);
  }

  // ══ A LUZ ══
  // a tocha na pilastra norte da parede oeste (de lado, no Contador: a 2,2 m da beira da folha dele) e uma na parede leste, perto da saída
  kit.torch(X1 - 0.3, 2.35, -0.6, -1, 0, 0.3);
  kit.torch(X1 - 0.3, 2.35, -10.5, -1, 0, 2.2);
  kit.torch(X0, 2.5, -16.4, 1, 0, 1.7);
  kit.torch(-4.1, 2.55, Z1, 0, -1, 0.9);
  kit.soot(X1 - 0.3, 3.0, -0.6, -1, 0, 0.7, 1.6);
  kit.soot(X1 - 0.3, 3.0, -10.5, -1, 0, 0.7, 1.6);
  kit.soot(X0, 3.15, -16.4, 1, 0, 0.7, 1.6);
  kit.soot(-4.1, 3.2, Z1, 0, -1, 0.7, 1.6);

  // a entrada tampada quando a s9 ainda não está na planta (sem o corredor da fila)
  if (!comS9) {
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.15, 0.4 + (i % 2) * 0.2, 0.6), M.wall);
      m.position.set(X0 - 0.4 - (i % 2) * 0.3, GAL + 0.2 + Math.floor(i / 3) * 0.45, en.at - 0.6 + (i % 3) * 0.6);
      m.rotation.y = i * 0.7;
      B.add(m);
    }
    boxes.push(box(X0 - 1.2, GAL, en.at - 1, X0, GAL + 2.8, en.at + 1));
  }

  // (a torre por dentro e o poço entram na caixa da sala: sem eles, o motor não acha a sala com o jogador lá no alto da escada, world.ts `footprint`)
  BI.flush(kit);
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO DELE ══
  // o relógio do laço (`lt`): parado na parede (de pé) até o jogador chegar; depois anda. Na parada da parede, se há um número a dizer, o relógio
  // espera enquanto ele fala
  const HOLD_FREEZE = contador.hold[1] - 0.04;
  let lt = HOLD_FREEZE;
  let started = false;
  let tStart = 0;
  let passos = 0; // (os passos desde a última parada dele na parede, ou desde o último toque no ábaco: §223)
  let acc = 0;
  let ditoN = -1; // (o último número que ele disse)
  let mexeu = false; // (tocaram no ábaco desde a última parada: ele lê, mesmo que dê o número de antes)
  let lastP: THREE.Vector3 | null = null;
  let pend: number[] | null = null; // (o que ele vai dizer na próxima parada)
  let fala: { d: number[]; t0: number; contente: boolean; gema: boolean } | null = null;
  let chegou = false; // (ele já disse o número dele)
  let feliz = false;
  let pensouContente = false; // (narrador, §208: o pensamento depois da 1ª conta redonda dele, uma vez)
  const head: HeadDraw = { n: 0, prev: -1, since: -10, now: 0, feliz: false };
  const setHead = (n: number, now: number, force = false) => {
    if (n === head.n && !force) return;
    head.prev = head.n;
    head.n = n;
    head.since = now;
    // (sonoplasta, §230) o giz dele: contando, um toque seco a cada passo; dizendo um número na parede, os pontos do algarismo batidos um por um
    // (o que se ouve é o que se vê na cabeça dele). Baixo, do lado da parede dele, e pela distância
    if (ctx.here()) ctx.sfx('ecoFala', force ? `diz${n}` : 'bate', V(CT.x, 1.5, CT.z), 0.35 + 0.65 * Math.max(0, 1 - Math.hypot(ctx.player.pos.x - CT.x, ctx.player.pos.z - CT.z) / 14));
  };
  let lastKey = '';
  let tNow = 0;
  let fakeLast: number | null = null; // (o relógio de teste)
  const poeInicio = () => {
    lt = HOLD_FREEZE;
    started = false;
    passos = 0;
    acc = 0;
    lastP = null;
    pend = null;
    fala = null;
    ditoN = -1;
    chegou = false;
    dig.fill(0);
    feliz = false;
    head.n = 0;
    head.prev = -1;
    head.since = -10;
    lastKey = '';
  };
  const estado = () => ({ passos, cabeca: head.n, falando: fala ? fala.d.join('') : '', feliz, laco: +lt.toFixed(2), comecou: started, abaco: [...dig].reverse().join(''), dito: ditoN, gema: nicho.taken });
  tocou = () => {
    passos = 0; // (ele recomeça a contar a partir do ábaco)
    acc = 0;
    mexeu = true;
  };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__fiqueavontade = estado;

  const surfaceAt = (x: number, z: number): Surface => {
    if (inTower(x, z) && !(x < CX0 && z > CZ1)) return 'plate';
    if (x > -1.9 && x < 1.5 && z > -0.05 && z < 1.25) return 'rug';
    return 'stone';
  };

  return {
    chapter: 3,
    eco: true,
    name: 'Fique à Vontade', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    // (narrador, §208: a luz de casa deixada acesa para quem chega; quem acendeu, a legenda não diz. A s2 já era «Uma sala de espera.»)
    subtitle: T('Deixaram a luz acesa.', 'Someone left the light on.', 'Dejaron la luz encendida.'),
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: GAL,
    exit: door.exit,
    entry: entrance.entry,
    linkedEntry: !comS9,
    start: new THREE.Vector3(X0 + 1.3, GAL, en.at),
    startYaw: -Math.PI / 2,
    fog: { color: '#0b0e15', near: 7, far: 30 },
    ambient: { color: 0x7e8eb4, intensity: 2.1 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.75, quiet: true, quarto: { shaft: 0.35, shaftT: 0.25 } },
    // (§209) o ATALHO: o alçapão para o fundo do poço do contrapeso da Volta à Biblioteca (capítulo 2). Esta ponta é a dona; no mapa, só depois de
    // aberto. A coluna do alçapão é dividida no piso de lá: acima dele, a sala de lá
    links: [{ id: 'atalho-bib', at: { x: (AL.x0 + AL.x1) / 2, z: (AL.z0 + AL.z1) / 2, dx: 0, dz: 0 }, y: TW.topo, own: true, vertical: true, aberta: () => ctx.flag('alcapao') }],
    faixaY: { max: TW.teto - 0.05 },
    interactables: [abrir, abacoIt, nicho.interactable],
    ritmo: (x, z, feet) => (feet >= TW.topo - 0.6 && ctx.flag('alcapao') && subida(x, z) !== null ? RITMO_DEGRAUS : 1),
    seguinte(t) {
      fechada = !t;
      door.setOpen(fechada ? 0 : 1);
    },
    surfaceAt,
    rects: (feetY?: number) => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(!fechada)];
      if (feetY === undefined || feetY > GAL - 0.6) r.push(...entrance.rects());
      if (!comS9) r.push([X0 - 2, en.at - 1, X0 + 0.05, en.at + 1, undefined, GAL - 0.2]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      const top = inTower(p.x, p.z) ? LAJE_IN : H;
      if (p.y > top - R) b('y', top - R, -1);
      if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z > Z1 - R) b('z', Z1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      // a parede leste, menos os vãos da entrada (no patamar) e da porta
      // (o vão em arco: a parte reta até DH e o arco de raio DW em cima)
      const arco = (dz: number, y0: number) => Math.abs(dz) < DW - R && p.y > y0 && p.y < y0 + DH + Math.sqrt(Math.max(0, DW * DW - dz * dz)) - R;
      const inEntry = comS9 && arco(p.z - en.at, GAL);
      const inExit = !fechada && arco(p.z - ex.at, 0);
      if (p.x < X0 + R && !inEntry && !inExit) b('x', X0 + R, 1);
    },
    groundY,
    dieFloor: (x, z) => {
      if (x < PT.x1 && z > PT.z0 && z < PT.z1) return GAL;
      if (x >= ES.x0 && x <= ES.x1 && z > ES.z0 && z < ES.z1) return ((ES.x1 - x) / (ES.x1 - ES.x0)) * GAL;
      return 0;
    },
    holdsDie: () => false,
    update(dt, t) {
      if (import.meta.env.DEV) {
        // (testes, capturas: `__fiqueClock` = um relógio de mentira para a sala, em segundos; `__fiqueDiz` = um número para ele dizer na
        // próxima parada, em algarismos da base 6)
        const G = globalThis as Record<string, unknown>;
        if (typeof G.__fiqueClock === 'number') {
          dt = Math.max(0, G.__fiqueClock - (fakeLast ?? G.__fiqueClock));
          fakeLast = G.__fiqueClock;
          t = G.__fiqueClock;
        } else fakeLast = null;
        if (Array.isArray(G.__fiqueDiz)) {
          pend = G.__fiqueDiz as number[];
          delete G.__fiqueDiz;
        }
      }
      tNow = t;
      kit.tick(dt, t);
      nicho.update(dt, t);
      // as contas correm até o lugar novo (um toque leva as de dentro junto)
      {
        let mexeu = false;
        for (let i = 0; i < VARETAS; i++)
          for (let j = 0; j < CONTAS; j++) {
            const k = i * CONTAS + j;
            const alvo = contaX(dig[i], j);
            const dx = alvo - beadX[k];
            if (Math.abs(dx) > 1e-4) {
              beadX[k] += Math.sign(dx) * Math.min(Math.abs(dx), dt * 2.4);
              mexeu = true;
            }
          }
        if (mexeu) pintaContas();
      }
      // (§209) a tampa aberta: as frestas somem e a luz das lamparinas de lá desce pela boca
      const aberto = ctx.flag('alcapao');
      frestas.visible = !aberto;
      // (aberta, a luz sobe para dentro da boca: vem de cima, acende o forro e faz uma poça no patamar do alto)
      leak.intensity += ((aberto ? 10 : 5) - leak.intensity) * Math.min(1, dt * 2);
      leak.pos.y += ((aberto ? TW.teto + 0.35 : LAJE_IN - 0.4) - leak.pos.y) * Math.min(1, dt * 2);
      // a chama do lampião respira
      lampLight.intensity = 22 * (0.9 + 0.06 * Math.sin(t * 7.1) + 0.04 * Math.sin(t * 13.7 + 1.3));
      const here = ctx.here();
      // OS PASSOS do jogador (na sala: o chão, a escada, a torre), um a cada 1,7 m andados
      if (here) {
        const p = ctx.player.pos;
        if (lastP) {
          const d = Math.hypot(p.x - lastP.x, p.z - lastP.z);
          if (d < 1) acc += d;
        } else lastP = new THREE.Vector3();
        lastP.copy(p);
        if (!started) {
          started = true;
          tStart = t;
        }
        while (acc >= PASSO) {
          acc -= PASSO;
          passos++;
        }
      } else lastP = null;
      // a chegada: um instante depois de o jogador entrar, ele diz o número DELE
      if (started && tStart >= 0 && t - tStart > 0.9) {
        if (!chegou) {
          chegou = true;
          pend = digitos(216);
        }
        tStart = -1;
      }
      // o relógio do laço
      if (started && tStart < 0) {
        // (começa a dizer o que tem para dizer: o número dele na chegada, ou os passos, se mudaram e já passam de cinco; o relógio para na
        // parede enquanto ele fala)
        // (§223) na parada: o número dele é o do ÁBACO mais os passos contados desde a última parada; ele diz se contou alguma coisa (um passo)
        // ou se o número mudou, e recomeça a contar. A chegada (o número DELE) e o `__fiqueDiz` dos testes vêm prontos em `pend`
        const diz = () => {
          feliz = false;
          if (pend) {
            fala = { d: pend, t0: t, contente: redondo(Number.parseInt(pend.join(''), 6)), gema: false };
            ditoN = Number.parseInt(pend.join(''), 6);
            pend = null;
          } else {
            const r = falaAbaco(valor(dig), passos);
            const contou = passos >= 1;
            passos = 0;
            const leu = mexeu;
            mexeu = false;
            if (r.N > 0 && (contou || leu || r.N !== ditoN)) {
              fala = { d: r.digitos, t0: t, contente: r.contente, gema: r.gema };
              ditoN = r.N;
            }
          }
          if (fala) lt = Math.min(lt, HOLD_FREEZE);
        };
        if (fala) {
          // FALANDO: cada algarismo por DIGITO segundos (um zero depois de outro se desfaz e se bate de novo)
          const a = t - fala.t0;
          const i = Math.floor(a / DIGITO);
          if (i < fala.d.length) {
            if (a < dt + 1e-6 || i !== Math.floor((a - dt) / DIGITO)) setHead(fala.d[i], t, true);
          } else if (a > fala.d.length * DIGITO + 0.5) {
            feliz = fala.contente;
            // (§223) ele contou até o número dele: o nicho ao lado do ábaco abre (e fica)
            if (fala.gema) nicho.open();
            fala = null;
            // (narrador, §208) a leitura errada do jogador: ele fica contente com a conta, não com quem chegou. Não diz o número nem o que ele conta
            if (feliz && here && !pensouContente) {
              pensouContente = true;
              ctx.say([{ who: 'thought', text: T('Parece contente de me ver.', 'Looks happy to see me.', 'Parece contento de verme.') }], { block: false });
            }
            setHead((valor(dig) + passos) % 6, t);
          }
          lt = Math.min(lt + dt, HOLD_FREEZE);
        } else if (pend && lt >= contador.hold[0] && lt <= HOLD_FREEZE + 1e-6) diz(); // (a chegada: ele já está parado na parede)
        else {
          const prev = lt;
          lt += dt;
          // (passou pelo começo da parada na parede neste quadro, mesmo com um quadro longo)
          const h0 = contador.hold[0];
          const cruzou = (prev < h0 && lt >= h0) || (lt >= contador.loop && lt - contador.loop >= h0);
          if (lt >= contador.loop) lt -= contador.loop;
          if (cruzou) diz();
        }
        if (!fala) setHead((valor(dig) + passos) % 6, t);
      }
      // a pintura (24 desenhos por segundo, no máximo; só com o jogador por perto)
      head.now = t;
      head.feliz = feliz;
      const age = t - head.since;
      const key = `${Math.floor(lt * 24)}|${head.n}|${head.since}|${age < 2 ? Math.floor(t * 24) : 'q'}|${feliz ? 1 : 0}`;
      if (key !== lastKey && (here || !lastKey)) {
        lastKey = key;
        contador.paint(lt, head);
        if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__contadorMs = contador.ms();
      }
    },
    reset() {
      poeInicio();
      nicho.reset();
      ctx.eco.clear();
    },
    recomecar() {},
    estado: () => ({}),
    isSolved: () => true,
    dispose() {
      void tNow;
    },
  };
}
