// A PONTE 5→6 (cenógrafo, 13/12; DESIGN.md §198; docs/cap3/planta.md §3, §5 item 3 e §6). O corredor de 23,5 m que sai da porta da Varanda e
// atravessa a BOCA DO POÇO até a s6 «Do Lado de Lá». Sem puzzle: o 2º momento de parar e olhar do capítulo. É a Varanda que veste a ponte (o motor
// só deixa a sala da porta vestir o seu corredor, Room.dressCorridor): tudo aqui é montado nas coordenadas DELA (x para o oeste do mundo, z para
// o norte; y 0 = o chão da galeria, -28 no mundo) e fica no grupo dela, fora da planta (`noPlan`: o mapa desenha o caminho do corredor).
// O LUGAR: a passagem que a obra cavou na rocha da margem oeste até a boca do poço, onde a fenda acaba. Uma ponte de cantaria de um arco só (12,3 m
// de vão) atravessa o recorte da boca, com balaustrada dos dois lados (a mesma família da Varanda), e entra na rocha do outro lado por um portal;
// dali um túnel de rocha curto dobra para o norte até a entrada da s6.
// O CAMINHO DO OLHO: do corredor escuro da porta, a boca se abre de uma vez. À direita (o sul), a coluna fria da luz do furo cai a ~1,8 m do
// parapeito e some 18 m abaixo, na poça de luz do fundo (o chão da s14, onde o jogador vai chegar depois). À esquerda (o norte), a fenda inteira
// fugindo, com a arcada acesa da Varanda de um lado e as galerias de lá do outro. Na frente, do outro lado do vão, o ponto quente de uma lanterna no
// portal: o caminho. Em cima, o teto da boca e o tubo do furo com a moeda de céu.
// O QUE CONTA HISTÓRIA (pouco): o meio do tabuleiro gasto; o musgo e o úmido do lado da luz (é a única luz de fora que bate aqui); um balaústre que
// faltou e a Casa trocou por uma barra de ferro (como o remendo da galeria); e, no parapeito sul junto da boca de lá, o PORTÃO de ferro da escada
// de serviço do poço (o atalho da planta, §6: desce do patamar até o fundo e só abre por dentro, depois da s14). Daqui ele é só uma promessa: fechado.
// O QUE É DA PONTE (fica sempre) e o que é do POÇO (provisório, sai quando a s14 entrar na planta):
//  · da ponte: o tabuleiro, o arco, os tímpanos, a balaustrada, os dois portais, o túnel de lá, as faces de rocha da BOCA (o recorte retangular de
//    x -10,2 a -22,5 e z -41 a -45, do fundo ao teto, e o teto dela a 6 m), o portão e o patamar dele, a luz fria do lado da coluna, a lanterna;
//  · do poço (s14, provisório): a parede redonda (r 5,5 em volta do furo do meio, (88; 127,5) no plano), o teto com o furo e o tubo até o céu, a
//    coluna de luz e a poeira, o fundo com a poça de luz, os primeiros degraus da escada de serviço e a gota que pinga no tabuleiro.
import * as THREE from 'three';
import { CORRIDOR, DH, DW, type Kit } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch } from '../peso';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import { fineDust, lightShaft } from '../fx';
import { stainTexture } from '../textures';
import type { C3Mats } from './c3kit';
import { CAP6 } from '../plan';
import { DESVIO, noPatamar, PATAMAR } from '../escadaRegra';
import { makePortao, type Portao } from './c3portoes'; // (docs/cap6/puzzles.md §19: só com ?cap6=1)
import type { Box, Ctx, Interactable, Rect } from '../types';

// ── as medidas (locais da Varanda; o caminho é o da planta: a porta em (78; 123) no plano, para o leste até (98; 123) e para o norte até a entrada
// da s6, (98; 119,5)) ──
export const PONTE = {
  z: -43, // o eixo (a porta da Varanda, EXIT_Z)
  xa: -7 - CORRIDOR, // a boca de cá: o fim do corredor da porta (-10,2)
  xb: -22.5, // a boca de lá: o lado leste da caixa da s14 (93,5 no plano)
  xt: -27, // a curva: o eixo do trecho que sobe para a s6 (98 no plano)
  ze: -39.5, // a entrada da s6 (a parede sul dela, 119,5 no plano)
  hw: 1.0, // meia largura livre entre os parapeitos
  pw: 0.22, // a espessura do parapeito
  nW: -41.5, // a parede norte da boca, do lado de cá (atrás dela, o fim da fenda, z -41)
  nE: -41.0, // a parede norte da boca, do lado de lá (encontra a parede leste da fenda)
  opW: -12.4, // a abertura para a fenda (o vão entre as duas paredes norte): de x -12,4...
  opE: -17, // ...a -17 (a parede leste da fenda)
  sZ: -45, // onde o recorte da boca encontra o poço redondo
  top: 2.8, // o teto do túnel de lá
  roof: 6, // o teto da boca (o do poço: -22 no mundo)
  bottom: -18, // o fundo do poço (-46 no mundo: 18 m abaixo da ponte)
};
export const POCO = { x: -17, z: -47.5, r: 5.5, hole: 1.2, base: 8.5 }; // o poço redondo da s14 e o furo do meio da face 5 (provisório aqui)
// (`base`, DESIGN.md §214: com a s14 na planta, o fundo da boca até 8,5 m acima do chão do poço é o tambor de cantaria e o enchimento dela,
// rooms/c3sempreembaixo.ts; a rocha da boca, daqui, começa ali: embaixo ela cruzava o corredor que chega da s13)
const P = PONTE;
const XC = (P.xa + P.xb) / 2;
const SPAN = P.xa - P.xb;
const DECK = P.hw + P.pw; // (a meia largura do tabuleiro: o parapeito fica em cima da borda)
// O ARCO (segmental, de pedra lavrada) que segura o tabuleiro: nasce nas faces da boca a 3,6 m abaixo do chão e sobe até 1,05 m abaixo dele
const ARCO = { spring: -3.6, crown: -1.05, th: 0.55 };
const A_HALF = SPAN / 2;
const A_RISE = ARCO.crown - ARCO.spring;
const A_R = (A_HALF * A_HALF + A_RISE * A_RISE) / (2 * A_RISE);
const A_CY = ARCO.crown - A_R;
const extra = (x: number) => A_CY + Math.sqrt(Math.max(0, (A_R + ARCO.th) ** 2 - (x - XC) ** 2));
// os PEDESTAIS da balaustrada (x); do lado sul, os dois do portão (a escada de serviço desce dali, na planta em (92,5; 124))
const PED_N = [P.xa - 0.3, -13.3, XC, -19.4, P.xb + 0.3];
const PED_S = [P.xa - 0.3, -13.3, XC, -19.4, -20.7, P.xb + 0.3];
const GATE = { x0: -20.87, x1: -22.2 }; // o vão do portão (entre os dois últimos pedestais do sul)
// O VÃO REMENDADO (do lado da luz, no meio): a balaustrada caiu levando a borda do tabuleiro, e a Casa pôs uma grade de ferro no lugar. É dali que se
// olha para baixo e se vê o fundo (com o plinto, a cornija e o arco, a vista para baixo parava a 69°; aqui chega a 79°, onde a luz bate no chão)
const ROTO = { x0: PED_S[2] - 0.17, x1: PED_S[3] + 0.17 };
const ARCW = 0.75; // a meia largura do arco (o tabuleiro sai além dele, em mísulas)
const PORTAL = { w: 1.45, top: 3.2 }; // a moldura dos portais: meia largura e o alto do lintel
const RIBS_E = [-24.4]; // os arcos de reforço do túnel de lá (no trecho leste-oeste, x) ...
const RIBS_N = [-41.2]; // ... e no trecho que sobe para a s6 (z)

export interface Ponte {
  rects: Rect[];
  boxes: Box[];
  plug: THREE.Object3D;
  plugRect: Rect;
  portao: { rects(): Rect[]; trinco: Interactable } | null; // (?cap6=1) o portão da escada de serviço
  // o chão (do jogador e do dado) na região da ponte; fora dela, `null` (a sala decide)
  floor(x: number, z: number): number | null;
  // a região da ponte para o dado: o corredor da porta, a boca, o túnel de lá (onde `clampDie` da sala passa a vez para cá)
  owns(x: number, z: number): boolean;
  clampDie(p: THREE.Vector3, vel: THREE.Vector3, R: number, b: (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => void, fechada: boolean): void;
  update(dt: number, t: number): void;
}

export function buildPonte(kit: Kit, M: C3Mats, o: { comPoco: boolean; x0: number; ctx: Ctx }): Ponte {
  const B = new Batch();
  const rects: Rect[] = [];
  const boxes: Box[] = [];
  const rock: THREE.BufferGeometry[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(Math.min(x0, x1), y0, Math.min(z0, z1)), max: V(Math.max(x0, x1), y1, Math.max(z0, z1)) });
  const rect = (x0: number, z0: number, x1: number, z1: number, top?: number, bottom?: number): Rect => [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), top, bottom];
  let portao: Portao | null = null;
  const Z = P.z;
  const first = kit.group.children.length;

  // uma FACE DE ROCHA vertical de a até b (planta), virada para (nx, nz): as bordas presas no plano (encostam nas outras peças e nas molduras sem
  // fresta) e o meio recuado para dentro da rocha, mais do que o relevo sai (nada passa do plano para o vazio: o dado e o jogador contam com ele)
  const face = (ax: number, az: number, bx: number, bz: number, y0: number, y1: number, nx: number, nz: number, seed: number, cell = 0.6, amp = 0.25) => {
    const lu = Math.hypot(bx - ax, bz - az);
    const lv = y1 - y0;
    if (lu < 0.05 || lv < 0.05) return;
    const u = V((bx - ax) / lu, 0, (bz - az) / lu);
    const v = V(0, 1, 0);
    const n = new THREE.Vector3().crossVectors(u, v);
    const flip = n.x * nx + n.z * nz < 0;
    const edge = (s: number, t: number) => Math.min(1, s / 0.7, (lu - s) / 0.7, t / 0.7, (lv - t) / 0.7);
    rock.push(
      rockSheet({
        origin: V(ax, y0, az),
        u,
        v,
        lu,
        lv,
        cell,
        amp,
        freq: 0.5,
        seed,
        flip,
        pin: (s, t) => Math.max(0, edge(s, t)),
        bulge: (s, t) => -Math.max(0, edge(s, t)) * (amp * 1.5 + 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.37 + s * 0.6 + seed))),
      }),
    );
  };

  // ══ A BOCA: as faces de rocha do recorte (do fundo ao teto), com o vão dos portais ══
  const yb = P.bottom;
  const yt = P.roof;
  const yf = o.comPoco ? yb + POCO.base : yb; // (com a s14, embaixo disto é a cantaria dela)
  // a face de cá (x = xa, virada para o leste: -x) e a de lá (x = xb, virada para o oeste: +x), cada uma em volta da moldura do portal
  for (const [fx, d, zn, sd] of [[P.xa, -1, P.nW, 5201], [P.xb, 1, P.nE, 5205]] as const) {
    face(fx, P.sZ, fx, Z - PORTAL.w, yf, yt, d, 0, sd);
    face(fx, Z + PORTAL.w, fx, zn, yf, yt, d, 0, sd + 1);
    face(fx, Z - PORTAL.w, fx, Z + PORTAL.w, PORTAL.top, yt, d, 0, sd + 2, 0.5);
    face(fx, Z - PORTAL.w, fx, Z + PORTAL.w, yf, -0.62, d, 0, sd + 3);
  }
  // as paredes norte (viradas para o sul), dos dois lados da abertura para a fenda; e o degrau entre o fundo da fenda e o do poço, na abertura
  face(P.xa, P.nW, P.opW, P.nW, yf, yt, 0, -1, 5210);
  face(P.opE, P.nE, P.xb, P.nE, yf, yt, 0, -1, 5211);
  if (!o.comPoco) face(P.opW, P.nE + 0.05, P.opE, P.nE + 0.05, yb, -15.6, 0, -1, 5212);
  // (entre as duas paredes norte, de cá, a ponta da parede do fim da fenda: a quina de rocha que a abertura deixa ver)
  face(P.opW, P.nW, P.opW, P.nE - 0.02, yf, 8.2, -1, 0, 5213, 0.4, 0.12);
  // o teto da boca (a 6 m: o mesmo do poço), uma abóbada rasa de rocha
  {
    const x0 = P.xa + 0.3;
    const z0 = P.nE + 0.35;
    const lu = x0 - (P.xb - 0.3);
    const lv = z0 - (P.sZ - 0.3);
    rock.push(
      rockSheet({ origin: V(x0, yt, z0), u: V(-1, 0, 0), v: V(0, 0, -1), lu, lv, cell: 0.8, amp: 0.35, freq: 0.45, seed: 5215, bulge: (s, t) => -0.9 * Math.sin((Math.PI * s) / lu) * Math.sin((Math.PI * t) / lv) }),
    );
  }

  // ══ A PONTE: o tabuleiro, o arco e os tímpanos ══
  // o tabuleiro: o miolo (a largura livre) e as duas bordas onde assenta a balaustrada; do lado sul, a borda falta no vão remendado
  const edges: [number, number, number][] = [[P.xa, P.xb, 1], [P.xa, ROTO.x0, -1], [ROTO.x1, P.xb, -1]];
  kit.add(floorPlane(P.xb, P.xa, Z - P.hw, Z + P.hw, 0, M.floor, 2 * ST), false);
  B.stone(SPAN, 0.42, 2 * P.hw, M.dressed, XC, -0.22, Z); // (o corpo do tabuleiro; o alto 1 cm abaixo do piso)
  for (const [a, b, s] of edges) {
    kit.add(floorPlane(b, a, s > 0 ? Z + P.hw : Z - DECK, s > 0 ? Z + DECK : Z - P.hw, 0, M.floor, 2 * ST), false);
    B.stone(a - b, 0.42, P.pw, M.dressed, (a + b) / 2, -0.22, Z + s * (P.hw + P.pw / 2));
    // (a cornija que sai embaixo da borda: a linha que desenha a ponte de longe)
    B.stone(a - b, 0.18, P.pw + 0.13, M.dressed, (a + b) / 2, -0.52, Z + s * (P.hw + (P.pw + 0.13) / 2));
  }
  B.stone(SPAN, 0.18, 2 * P.hw, M.dressed, XC, -0.52, Z);
  // as MÍSULAS que seguram a borda (o arco é mais estreito que o tabuleiro): uma fiada dos dois lados, menos no vão remendado
  for (let x = P.xb + 0.45; x < P.xa - 0.3; x += 0.62)
    for (const s of [1, -1]) {
      if (s < 0 && x < ROTO.x0 + 0.1 && x > ROTO.x1 - 0.1) continue;
      B.stone(0.2, 0.18, DECK - ARCW + 0.02, M.dressed, x, -0.7, Z + s * (ARCW + DECK) / 2);
      B.stone(0.2, 0.18, 0.3, M.dressed, x, -0.88, Z + s * (ARCW + 0.15));
    }
  {
    const th = Math.asin(A_HALF / A_R);
    const NV = 19;
    for (let k = 0; k < NV; k++) {
      const am = Math.PI / 2 + th - ((k + 0.5) / NV) * 2 * th;
      const len = (A_R + ARCO.th / 2) * ((2 * th) / NV) - 0.035;
      const v = stoneBox(len, ARCO.th + (k === (NV - 1) / 2 ? 0.12 : 0), 2 * ARCW, M.dressed, 0, 0, 0);
      v.position.set(XC + Math.cos(am) * (A_R + ARCO.th / 2), A_CY + Math.sin(am) * (A_R + ARCO.th / 2), Z);
      v.rotation.z = am - Math.PI / 2;
      B.add(v);
    }
    // os tímpanos (o enchimento entre as costas do arco e o tabuleiro), um palmo para dentro do arco: o anel das aduelas lê sozinho
    for (let x = P.xb; x < P.xa - 0.01; x += 0.5) {
      const xm = Math.min(P.xa, x + 0.5);
      const y0 = Math.min(extra(x), extra(xm)) - 0.08;
      if (y0 < -0.45) B.stone(xm - x, -0.42 - y0, 2 * ARCW - 0.1, M.wall, (x + xm) / 2, (y0 - 0.42) / 2, Z);
    }
    // as impostas onde o arco nasce, embutidas nas faces da boca
    for (const [fx, d] of [[P.xa, -1], [P.xb, 1]] as const) B.stone(0.5, 0.32, 2 * ARCW + 0.3, M.dressed, fx + d * 0.2, ARCO.spring - 0.12, Z);
  }

  // ══ A BALAUSTRADA (a mesma da Varanda: plinto, balaústres com colar, corrimão de pedra lavrada; pedestais no ritmo do vão) ══
  for (const s of [1, -1] as const) {
    const zc = Z + s * (P.hw + P.pw / 2);
    const peds = s > 0 ? PED_N : PED_S;
    peds.forEach((x, i) => {
      if (i === 0 || i === peds.length - 1) return; // (nas pontas, a moldura do portal faz o papel do pedestal)
      B.stone(0.34, 0.87, P.pw + 0.06, M.dressed, x, 0.18 + 0.435, zc);
      B.stone(0.42, 0.1, P.pw + 0.16, M.dressed, x, 1.1, zc);
      B.stone(0.4, 0.2, P.pw + 0.12, M.dressed, x, 0.1, zc);
    });
    for (let i = 0; i + 1 < peds.length; i++) {
      const xa = peds[i] - (i === 0 ? 0 : 0.17);
      const xb = peds[i + 1] + (i + 1 === peds.length - 1 ? 0 : 0.17);
      if (s < 0 && Math.abs((xa + xb) / 2 - (GATE.x0 + GATE.x1) / 2) < 0.3) continue; // (o vão do portão)
      const L = xa - xb;
      if (s < 0 && Math.abs((xa + xb) / 2 - (ROTO.x0 + ROTO.x1) / 2) < 0.3) {
        // (o vão remendado: a grade de ferro em cima da borda partida, presa nos dois pedestais; barras ralas, para o olho passar)
        const zg = Z - P.hw - 0.02;
        for (const y of [0.5, 0.99]) B.stone(L, 0.05, 0.05, M.iron, (xa + xb) / 2, y, zg);
        const nb = Math.round(L / 0.42);
        for (let k = 1; k < nb; k++) B.stone(0.045, 1.0, 0.045, M.iron, xa - (k * L) / nb, 0.5, zg);
        for (const x of [xa - 0.03, xb + 0.03]) B.stone(0.06, 0.06, 0.2, M.iron, x, 0.75, zg - 0.08); // (as braçadeiras nos pedestais)
        continue;
      }
      B.stone(L, 0.18, P.pw + 0.04, M.dressed, (xa + xb) / 2, 0.09, zc);
      B.stone(L, 0.12, P.pw + 0.12, M.dressed, (xa + xb) / 2, 0.99, zc);
      const n = Math.max(1, Math.round((L - 0.1) / 0.3));
      for (let k = 0; k < n; k++) {
        const x = xa - ((k + 0.5) * L) / n;
        // (no 2º vão do norte, um balaústre faltou: a Casa pôs uma barra de ferro no lugar, como no remendo da galeria)
        if (s > 0 && i === 1 && k === 3) {
          B.stone(0.06, 0.75, 0.06, M.chain, x, 0.555, zc);
          continue;
        }
        B.stone(0.12, 0.75, 0.12, M.dressed, x, 0.555, zc);
        B.stone(0.17, 0.06, 0.17, M.dressed, x, 0.52, zc);
      }
    }
    // (o parapeito inteiro é obstáculo: o jogador não chega à borda; o dado bate até o alto do corrimão e passa por cima dele)
    if (s < 0 && CAP6) for (const [a, b] of [[P.xb, GATE.x1], [GATE.x0, P.xa]]) rects.push(rect(a, zc - P.pw / 2, b, zc + P.pw / 2, 1.1, 0)); // (o vão é do portão)
    else rects.push(rect(P.xb, zc - P.pw / 2, P.xa, zc + P.pw / 2, 1.1, 0));
    const pb = (x0: number, x1: number) => boxes.push(box(x0, 0, zc - (P.pw + 0.16) / 2, x1, 1.16, zc + (P.pw + 0.16) / 2)); // (até a borda dos capitéis)
    if (s > 0) pb(P.xb, P.xa);
    else {
      pb(ROTO.x0 - 0.05, P.xa);
      if (CAP6) pb(P.xb, GATE.x1);
      pb(CAP6 ? GATE.x0 : P.xb, ROTO.x1 + 0.05);
      boxes.push(box(ROTO.x1, 0, Z - P.hw - 0.06, ROTO.x0, 1.03, Z - P.hw + 0.02)); // (a grade do vão remendado)
    }
  }
  // O PORTÃO da escada de serviço (fechado: abre por dentro) e o patamar dela, do lado de fora do parapeito sul
  {
    const zc = Z - P.hw - P.pw / 2;
    const gx = (GATE.x0 + GATE.x1) / 2;
    const gw = GATE.x0 - GATE.x1;
    const G = CAP6 ? new Batch() : B; // (na volta com o NÃO, a folha corre: fica à parte)
    G.stone(gw, 0.06, 0.06, M.iron, gx, 0.14, zc);
    G.stone(gw, 0.06, 0.06, M.iron, gx, 1.04, zc);
    G.stone(gw, 0.05, 0.05, M.iron, gx, 0.6, zc);
    for (let k = 0; k <= 6; k++) G.stone(0.045, 0.98, 0.045, M.iron, GATE.x0 - 0.04 - (k * (gw - 0.08)) / 6, 0.6, zc);
    // (a tranca, do lado da escada: daqui só se vê a lingueta)
    G.stone(0.16, 0.1, 0.08, M.iron, GATE.x1 + 0.16, 0.62, zc - 0.07);
    // o patamar, em consola sobre o poço, encostado na face de lá
    B.stone(1.5, 0.28, 1.2, M.dressed, -21.6, -0.16, Z - DECK - 0.6);
    B.stone(1.5, 0.3, 0.8, M.dressed, -21.6, -0.45, Z - DECK - 0.45);
    if (CAP6) {
      const [zp, zq] = [PATAMAR.z0 - DESVIO.z, PATAMAR.z1 - DESVIO.z];
      boxes.push(box(-22.5, -0.6, zp, -20.85, 0, zq));
      B.stone(1.5, 0.24, 0.24, M.dressed, -21.6, -0.121, zp + 0.12); // (a emenda da laje até o 1º degrau)
      const folha = new THREE.Group();
      folha.add(...G.flush(kit, false));
      kit.group.add(folha);
      const barra = box(GATE.x1, 0, zc - 0.06, GATE.x0, 1.1, zc + 0.06);
      boxes.push(barra);
      portao = makePortao({ ctx: o.ctx, kit, sala: 'varanda', id: 'alto', folha, barra, ferro: M.iron, seed: 6994 });
      // (as beiras do patamar: a do poço, a parede e a quina da rocha)
      rects.push(rect(-20.85, zp - 0.3, -20.4, zq, 1.1, 0), rect(-22.9, zp, P.xb, zq, 1.1, 0), rect(P.xb - 0.1, zp - 0.13, -22.1, zp + 0.37, 1.1, 0), rect(P.xb - 0.1, zp + 0.37, -21.9, zp + 0.9, 1.1, 0));
    } else boxes.push(box(-22.5, -0.6, Z - DECK, -20.85, 0, Z - DECK - 1.22));
  }

  // ══ OS PORTAIS (as duas bocas da passagem na rocha): ombreiras, impostas, o arco de aduelas, o tímpano em volta e o lintel ══
  for (const [fx, d] of [[P.xa, -1], [P.xb, 1]] as const) {
    const cx = fx + d * 0.15;
    for (const s of [-1, 1]) {
      B.stone(0.3, DH + 0.62, PORTAL.w - DW, M.dressed, cx, (DH - 0.62) / 2, Z + s * (DW + PORTAL.w) / 2);
      B.stone(0.36, 0.14, PORTAL.w - DW + 0.08, M.dressed, fx + d * 0.17, DH - 0.05, Z + s * (DW + PORTAL.w) / 2);
      B.stone(0.36, 0.12, PORTAL.w - DW + 0.08, M.dressed, fx + d * 0.17, 0.06, Z + s * (DW + PORTAL.w) / 2);
    }
    const NV = 9;
    const rr = DW + 0.17;
    for (let k = 0; k < NV; k++) {
      const am = Math.PI - ((k + 0.5) / NV) * Math.PI;
      const len = rr * (Math.PI / NV) - 0.03;
      const v = stoneBox(0.3, 0.34 + (k === (NV - 1) / 2 ? 0.1 : 0), len, M.dressed, 0, 0, 0);
      v.position.set(cx, DH + Math.sin(am) * rr, Z + Math.cos(am) * rr);
      v.rotation.x = Math.PI / 2 - am;
      B.add(v);
    }
    const ext = (dz: number) => DH + Math.sqrt(Math.max(0, (DW + 0.34) ** 2 - dz * dz));
    for (let z = -PORTAL.w; z < PORTAL.w - 0.01; z += 0.25) {
      const zm = Math.min(PORTAL.w, z + 0.25);
      const y0 = Math.min(Math.abs(z) > DW + 0.34 ? DH : ext(z), Math.abs(zm) > DW + 0.34 ? DH : ext(zm)) - 0.06;
      B.stone(0.28, PORTAL.top - 0.24 - y0, zm - z, M.wall, fx + d * 0.14, (y0 + PORTAL.top - 0.24) / 2, Z + (z + zm) / 2);
    }
    B.stone(0.38, 0.26, 2 * PORTAL.w + 0.14, M.dressed, fx + d * 0.18, PORTAL.top - 0.13, Z);
    // (as ombreiras são obstáculo; o arco e o tímpano o dado sente pelo `clampDie`, que ali é o do vão)
    for (const s of [-1, 1]) rects.push(rect(fx, Z + s * DW, fx + d * 0.36, Z + s * PORTAL.w));
  }

  // ══ O TÚNEL DE LÁ (cavado na rocha, com o chão lajeado e dois arcos de reforço; dobra para o norte até a entrada da s6) ══
  const TW = DW + 0.08; // (a face da rocha, 8 cm para fora do vão: o relevo não entra no caminho)
  kit.add(floorPlane(P.xt - DW, P.xb, Z - DW, Z + DW, 0, M.floor, 2 * ST), false);
  kit.add(floorPlane(P.xt - DW, P.xt + DW, Z + DW, P.ze, 0, M.floor, 2 * ST), false);
  {
    const tun = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number, seed: number) => {
      const lu = Math.hypot(bx - ax, bz - az);
      const u = V((bx - ax) / lu, 0, (bz - az) / lu);
      const n = new THREE.Vector3().crossVectors(u, V(0, 1, 0));
      const lv = P.top + 0.1;
      const edge = (s: number, t: number) => Math.min(1, s / 0.4, (lu - s) / 0.4, t / 0.5, (lv - t) / 0.4);
      rock.push(
        rockSheet({ origin: V(ax, -0.05, az), u, v: V(0, 1, 0), lu, lv, cell: 0.4, amp: 0.1, freq: 0.9, seed, flip: n.x * nx + n.z * nz < 0, pin: (s, t) => Math.max(0, edge(s, t)), bulge: (s, t) => -Math.max(0, edge(s, t)) * 0.2 }),
      );
    };
    tun(P.xb, Z + TW, P.xt + TW, Z + TW, 0, -1, 5221); // (a parede norte do trecho leste-oeste)
    tun(P.xt - TW, Z - TW, P.xb, Z - TW, 0, 1, 5222); // (a sul)
    tun(P.xt - TW, P.ze, P.xt - TW, Z - TW, 1, 0, 5223); // (a do fundo, a leste)
    tun(P.xt + TW, Z + TW, P.xt + TW, P.ze, -1, 0, 5224); // (a de dentro da curva)
    // o teto: uma abóbada rasa de rocha nos dois trechos
    const lu1 = P.xb - (P.xt - TW);
    rock.push(rockSheet({ origin: V(P.xb + 0.05, P.top, Z - TW), u: V(-1, 0, 0), v: V(0, 0, 1), lu: lu1 + 0.05, lv: 2 * TW, cell: 0.45, amp: 0.1, freq: 0.8, seed: 5225, flip: true, bulge: (_s, t) => -0.22 * Math.sin((Math.PI * t) / (2 * TW)) }));
    rock.push(rockSheet({ origin: V(P.xt + TW, P.top, Z + TW), u: V(-1, 0, 0), v: V(0, 0, 1), lu: 2 * TW, lv: P.ze - Z - TW, cell: 0.45, amp: 0.1, freq: 0.8, seed: 5226, flip: true, bulge: (s) => -0.22 * Math.sin((Math.PI * s) / (2 * TW)) }));
    // os arcos de reforço (a obra que segura a rocha: pilastras de pedra lavrada e a cinta no teto)
    const rib = (x: number, z: number, alongX: boolean) => {
      for (const s of [-1, 1]) {
        const px = alongX ? x : x + s * (DW - 0.08);
        const pz = alongX ? z + s * (DW - 0.08) : z;
        const sx = alongX ? 0.3 : 0.16;
        const sz = alongX ? 0.16 : 0.3;
        B.stone(sx, P.top - 0.1, sz, M.dressed, px, (P.top - 0.1) / 2, pz);
        B.stone(alongX ? 0.36 : 0.2, 0.16, alongX ? 0.2 : 0.36, M.dressed, px, 0.08, pz);
        rects.push(rect(px - sx / 2, pz - sz / 2, px + sx / 2, pz + sz / 2));
        boxes.push(box(px - sx / 2, 0, pz - sz / 2, px + sx / 2, P.top, pz + sz / 2));
      }
      B.stone(alongX ? 0.3 : 2 * DW, 0.2, alongX ? 2 * DW : 0.3, M.dressed, x, P.top - 0.2, z);
      boxes.push(box(x - (alongX ? 0.15 : DW), P.top - 0.3, z - (alongX ? DW : 0.15), x + (alongX ? 0.15 : DW), P.top, z + (alongX ? DW : 0.15)));
    };
    for (const x of RIBS_E) rib(x, Z, true);
    for (const z of RIBS_N) rib(P.xt, z, false);
    // a colisão das paredes do túnel (o jogador; o dado é pelo `clampDie`)
    rects.push(
      rect(P.xb, Z + DW, P.xt + DW, Z + DW + 0.3),
      rect(P.xb, Z - DW, P.xt - DW - 0.3, Z - DW - 0.3),
      rect(P.xt - DW, Z - DW - 0.3, P.xt - DW - 0.3, P.ze),
      rect(P.xt + DW, Z + DW, P.xt + DW + 0.3, P.ze),
    );
  }

  // ══ A LUZ ══
  // o frio que a coluna do furo joga de lado no tabuleiro (é a luz de fora: desenha os balaústres do sul contra o vão e acende o musgo)
  kit.light(-16.9, 2.6, -46.7, 0xaabce0, 9);
  // a LANTERNA no portal de lá (a única luz quente da ponte: o ponto do outro lado do vão, para onde se vai), pendurada num braço de ferro
  const LANT = V(P.xb + 0.42, 2.18, Z + 1.75);
  const lantern = new THREE.Group();
  const swing = new THREE.Group(); // (o ponto do braço: a lanterna balança dali)
  {
    const iron = M.iron;
    const parts: [number, number, number, number, number, number][] = [
      [0.2, 0.035, 0.2, 0, 0, 0],
      [0.18, 0.03, 0.18, 0, 0.25, 0],
      [0.08, 0.05, 0.08, 0, 0.29, 0],
      [0.018, 0.34, 0.018, 0, 0.47, 0], // (a haste até o braço)
    ];
    for (const [w, h, dd, x, y, z] of parts) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), iron);
      m.position.set(x, y, z);
      lantern.add(m);
    }
    for (const [x, z] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.23, 0.02), iron);
      m.position.set(x, 0.13, z);
      lantern.add(m);
    }
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.13), new THREE.MeshBasicMaterial({ color: 0xffb050 }));
    pane.position.set(0, 0.13, 0);
    lantern.add(pane);
    lantern.add(kit.flameGlow(0, 0.14, 0, 0.8, 0xffa848));
    lantern.position.set(0, -0.64, 0);
    swing.position.copy(LANT);
    swing.add(lantern);
    swing.traverse((c) => (c.userData.noCollide = true)); // (no ar, a 1,5 m do chão e fora do tabuleiro: nem o jogador nem o dado chegam)
    kit.group.add(swing);
    // o braço chumbado na face e a mão-francesa
    B.stone(0.5, 0.05, 0.05, M.iron, P.xb + 0.24, LANT.y, LANT.z);
    B.stone(0.05, 0.36, 0.05, M.iron, P.xb + 0.04, LANT.y - 0.16, LANT.z);
    const brace = stoneBox(0.04, 0.5, 0.04, M.iron, 0, 0, 0);
    brace.position.set(P.xb + 0.2, LANT.y - 0.18, LANT.z);
    brace.rotation.z = -0.78;
    B.add(brace);
  }
  const lantLight = kit.light(LANT.x, LANT.y - 0.5, LANT.z, 0xffa048, 7);
  kit.soot(P.xb + 0.01, LANT.y - 0.2, LANT.z, 1, 0, 0.7, 1.4);

  // ══ O DESGASTE ══
  kit.wear([[P.xa + 0.3, Z], [P.xb, Z], [P.xt, Z], [P.xt, P.ze]], 1.0);
  // do lado da luz, o musgo e o úmido (o tabuleiro junto do parapeito sul, o pé dele por fora e os tímpanos embaixo)
  for (const [x, dz, sz] of [[-15.6, -0.72, 0.7], [-17.3, -0.8, 0.55], [-18.6, -0.75, 0.6]] as const)
    kit.decal(sz, sz, 'c3moss', () => stainTexture('moss'), x, 0.012, Z + dz, -Math.PI / 2, 0, x);
  for (const x of [-15.2, -20.0]) kit.moss(x, -0.21, Z - DECK - 0.005, 0, -1, 0.42); // (na borda do tabuleiro, por fora: entre os balaústres ele flutuava)
  kit.moss(-17.9, -0.21, Z - P.hw - 0.005, 0, -1, 0.5); // (e na borda partida do vão remendado, de frente para a luz)
  for (const x of [-11.6, -21.1]) kit.damp(x, -1.15, Z - ARCW + 0.04, 0, -1, 1.0);
  kit.damp(P.xa - 0.01, 1.2, Z - 1.75, -1, 0, 1.2);

  // ══ O POÇO (s14, provisório): a parede redonda, o teto com o furo e o tubo, a coluna de luz, o fundo e os primeiros degraus da escada ══
  if (!o.comPoco) {
    const a0 = Math.PI - Math.asin((P.sZ - POCO.z) / POCO.r); // (a junta leste com o recorte, em z -45)
    const a1 = 2 * Math.PI + Math.asin((P.sZ - POCO.z) / POCO.r); // (a junta oeste)
    const NS = 12;
    const at = (a: number) => V(POCO.x + POCO.r * Math.cos(a), yb, POCO.z + POCO.r * Math.sin(a));
    for (let k = 0; k < NS; k++) {
      const p0 = at(a0 + ((a1 - a0) * k) / NS);
      const p1 = at(a0 + ((a1 - a0) * (k + 1)) / NS);
      rock.push(rockSheet({ origin: p0, u: p1.clone().sub(p0).normalize(), v: V(0, 1, 0), lu: p0.distanceTo(p1), lv: yt - yb + 0.3, cell: 0.8, amp: 0.35, freq: 0.5, seed: 5230 + k }));
    }
    // o teto do poço (ao sul da boca), com o furo; o tubo do furo até o céu
    rock.push(
      rockSheet({
        origin: V(POCO.x + POCO.r + 0.6, yt, P.sZ - 0.2),
        u: V(-1, 0, 0),
        v: V(0, 0, -1),
        lu: 2 * POCO.r + 1.2,
        lv: P.sZ - (POCO.z - POCO.r) + 0.8,
        cell: 0.7,
        amp: 0.35,
        freq: 0.5,
        seed: 5242,
        skip: (p) => Math.hypot(p.x - POCO.x, p.z - POCO.z) < POCO.hole + 0.05,
      }),
    );
    const tubeM = new THREE.MeshLambertMaterial({ color: 0x2c3444, side: THREE.BackSide });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(POCO.hole, POCO.hole + 0.1, 10, 14, 1, true).translate(POCO.x, yt + 5, POCO.z), tubeM);
    tube.userData.noCollide = true; // (lá em cima, no furo)
    kit.group.add(tube);
    const sky = new THREE.Mesh(new THREE.CircleGeometry(POCO.hole + 0.05, 14), new THREE.MeshBasicMaterial({ color: 0xc8d4e0, fog: false }));
    sky.rotation.x = Math.PI / 2;
    sky.position.set(POCO.x, yt + 9.95, POCO.z);
    kit.group.add(sky);
    // a coluna de luz e a poeira dentro dela (a ~1,8 m do parapeito sul, na altura da ponte)
    lightShaft(kit.group, V(POCO.x, yt + 0.3, POCO.z), V(POCO.x, yb, POCO.z), 1.3, 1.9, 0xc8d8ff, 0.11);
    fineDust(kit.group, V(POCO.x, yt, POCO.z), V(POCO.x, yb + 0.5, POCO.z), 1.2, 1.8, 170, 0xd8e4f4);
    // o fundo (o chão da s14): rocha, umas pedras caídas, a poça de luz embaixo do furo
    rock.push(rockSheet({ origin: V(P.xa + 0.2, yb, P.nE + 0.3), u: V(-1, 0, 0), v: V(0, 0, -1), lu: P.xa - P.xb + 1.0, lv: P.nE - (POCO.z - POCO.r) + 0.9, cell: 1.0, amp: 0.3, freq: 0.4, seed: 5243, flip: true }));
    for (const [x, z, s, sd] of [[-14.2, -50.2, 1.3, 5244], [-20.4, -45.6, 1.0, 5245], [-19.6, -51.0, 0.8, 5246], [-13.4, -44.2, 0.9, 5247]] as const)
      rock.push(rockMass({ x, y: yb + s * 0.25, z, w: s * 1.3, h: s * 0.7, d: s, seed: sd, amp: 0.12 }));
    // (a poça de luz é o que se vê do fundo, da ponte: mais forte que a de sempre; a luz de verdade lá embaixo quase nunca é emprestada a ela, longe)
    {
      const pool = kit.lightPool(POCO.x, POCO.z, 2.4, yb + 0.05, 0x9fb4e0);
      pool.opacity = 0.6;
      pool.fog = false; // (18 m de névoa a apagavam: lá de cima ela é o único sinal de que há um chão)
    }
    // (as pedras da balaustrada que caiu, lá embaixo, perto da luz: dois balaústres e um pedaço do corrimão)
    for (const [x, z, ry, l] of [[-17.9, -46.3, 0.6, 0.75], [-18.6, -45.7, -0.9, 0.75], [-16.6, -45.4, 0.25, 1.1]] as const) {
      const pc = stoneBox(0.13, 0.13, l, M.dressed, 0, 0, 0);
      pc.position.set(x, yb + 0.08, z);
      pc.rotation.set(0, ry, 0.2);
      B.add(pc);
    }
    kit.light(POCO.x, yb + 2.2, POCO.z, 0xaabce0, 10); // (baixa e curta: só a roda de chão onde a coluna bate; o resto lá embaixo é escuro)
    // os primeiros degraus da escada de serviço (em consola, na parede leste do poço, descendo do patamar para o sul e sumindo no escuro)
    for (let k = 0; k < 5; k++) B.stone(1.25, 0.3, 0.4, M.dressed, -21.65, -0.17 - 0.28 * (k + 1), Z - DECK - 1.39 - 0.36 * k);
  }

  // ══ A TAMPA (sem a s6: o fim do túnel tampado por entulho, como a saída da Varanda era antes) ══
  const plug = (() => {
    const g: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const a = k / 6 - 0.5;
      g.push(rockMass({ x: P.xt + a * 1.6, y: 0.35 + (k % 3) * 0.6, z: P.ze - 0.55 - (k % 2) * 0.2, w: 0.8, h: 0.8, d: 0.75, seed: 5260 + k, amp: 0.1, round: 0.3 }));
    }
    g.push(rockMass({ x: P.xt, y: 1.6, z: P.ze - 0.4, w: 2.1, h: 2.6, d: 0.7, seed: 5269, amp: 0.12, round: 0.15 }));
    const m = mergeInto(g, M.rock);
    kit.group.add(m);
    return m;
  })();
  const plugRect = rect(P.xt - DW, P.ze - 1.0, P.xt + DW, P.ze);

  // tudo junto, e fora da planta da sala (o mapa desenha o caminho do corredor; a caixa da sala continua a da galeria)
  kit.group.add(mergeInto(rock, M.rock));
  for (const m of B.flush(kit, false)) m.userData.noPlan = true;
  for (const c of kit.group.children.slice(first)) c.traverse((q) => (q.userData.noPlan = true));

  // (a borda do tabuleiro: no vão remendado, do lado sul, ela acaba no miolo)
  const edgeAt = (x: number, dz: number) => (dz < 0 && x < ROTO.x0 && x > ROTO.x1 ? P.hw : DECK);
  const owns = (x: number, z: number) => x < o.x0 && (z < -41.5 || (x < P.opE - 0.4 && z < -36));
  return {
    rects,
    boxes,
    plug,
    plugRect,
    portao,
    owns,
    floor(x, z) {
      if (!owns(x, z)) return null;
      // (o corredor da porta, o túnel de lá e o tabuleiro: o chão; o resto é o vazio, até o fundo do poço)
      if (x > P.xa || x < P.xb || Math.abs(z - Z) < edgeAt(x, z - Z)) return 0;
      if (CAP6 && x < PATAMAR.x1 - DESVIO.x && noPatamar(x + DESVIO.x, z + DESVIO.z, PATAMAR.y)) return 0;
      return P.bottom;
    },
    clampDie(p, _vel, R, b, fechada) {
      const dz = p.z - Z;
      // (a moldura dos portais sai 40 cm da face; por cima do tabuleiro, quem está na frente dela já está no vão)
      const ed = edgeAt(p.x, dz);
      const onDeck = Math.abs(dz) < ed && p.y > -0.3;
      // A. o corredor da porta e o portal de cá (o arco no alto; as paredes nos lados)
      if (p.x > P.xa || (p.x > P.xa - 0.6 && onDeck)) {
        if (Math.abs(dz) > DW - R) b('z', Z + Math.sign(dz) * (DW - R), dz > 0 ? -1 : 1);
        const d2 = Math.min(DW, Math.abs(p.z - Z));
        const ceil = p.x > o.x0 - 0.5 || p.x < P.xa + 0.06 ? DH + Math.sqrt(DW * DW - d2 * d2) : 2.6;
        if (p.y > ceil - R) b('y', ceil - R, -1);
        return;
      }
      // B. o túnel de lá (e o portal dele)
      if (p.x < P.xb || (p.x < P.xb + 0.6 && onDeck)) {
        if (p.x > P.xt + DW) {
          if (Math.abs(dz) > DW - R) b('z', Z + Math.sign(dz) * (DW - R), dz > 0 ? -1 : 1);
        } else {
          if (p.x < P.xt - DW + R) b('x', P.xt - DW + R, 1);
          if (p.x > P.xt + DW - R && p.z > Z + DW - R) b('x', P.xt + DW - R, -1);
          if (p.z < Z - DW + R) b('z', Z - DW + R, 1);
          const zEnd = P.ze - (fechada ? 1.05 : 0);
          if (p.z > zEnd - R) b('z', zEnd - R, -1);
        }
        const d2 = Math.min(DW, Math.abs(dz));
        const ceil = p.x > P.xb - 0.06 ? DH + Math.sqrt(DW * DW - d2 * d2) : P.top - 0.3;
        if (p.y > ceil - R) b('y', ceil - R, -1);
        return;
      }
      // C. A BOCA: por cima do tabuleiro, o chão é ele e os parapeitos são caixas; fora dele, o vazio até o fundo, entre as faces da boca e a
      // parede do poço. Embaixo do tabuleiro (o arco e os tímpanos), o dado sai para o lado mais perto
      if (p.y > P.roof - R) b('y', P.roof - R, -1);
      if (Math.abs(dz) < ed + 0.15 + R && p.y < -0.3) b('z', Z + (dz >= 0 ? 1 : -1) * (ed + 0.15 + R), dz >= 0 ? 1 : -1);
      if (!onDeck) {
        // (nas faces, e na frente das molduras dos portais: o dado volta para o vazio)
        const fr = Math.abs(dz) < PORTAL.w + R && p.y < PORTAL.top + R && p.y > -0.65 ? 0.4 : 0;
        if (p.x > P.xa - fr - R) b('x', P.xa - fr - R, -1);
        if (p.x < P.xb + fr + R) b('x', P.xb + fr + R, 1);
      }
      const zn = p.x > P.opW ? P.nW : p.x < P.opE ? P.nE : null;
      if (zn !== null && p.z > zn - R) b('z', zn - R, -1);
      // (o poço redondo; e, junto das duas juntas da boca com ele, a rocha da parede do poço: o dado fica do lado de dentro)
      // (com a volta do NÃO, em cima do patamar o dado passa rente à quina da rocha)
      if (CAP6 && p.y > -0.3 && noPatamar(p.x + DESVIO.x, p.z + DESVIO.z, p.y + DESVIO.y)) return;
      if (p.z < P.sZ || (p.z < Z - DECK - 0.1 && (p.x < -21.0 || p.x > -13.0))) {
        const ddx = p.x - POCO.x;
        const ddz = p.z - POCO.z;
        const d = Math.hypot(ddx, ddz);
        if (d > POCO.r - 0.3 - R) {
          const k = (POCO.r - 0.3 - R) / d;
          b('x', POCO.x + ddx * k, ddx > 0 ? -1 : 1);
          b('z', POCO.z + ddz * k, ddz > 0 ? -1 : 1);
        }
      }
    },
    update(dt, t) {
      portao?.update(dt);
      // a lanterna balança um nada no ar que sobe do poço
      swing.rotation.z = Math.sin(t * 0.9) * 0.035 + Math.sin(t * 2.3) * 0.012;
      swing.rotation.x = Math.sin(t * 0.7 + 1.3) * 0.025;
      lantLight.intensity = 7 * (0.92 + 0.05 * Math.sin(t * 6.1) + 0.03 * Math.sin(t * 11.7));
    },
  };
}
