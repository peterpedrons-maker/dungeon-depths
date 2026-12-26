// CAPÍTULO 3 · SALA 14 · SEMPRE EMBAIXO DA LUZ (o 3º respiro do capítulo, SEM PUZZLE; docs/cap3/planta.md §4, §5 item 6, §6 e §8; HISTORIA.md E3;
// DESIGN.md §214). Só com ?cap3=1. Link de teste: ?cap3=1&ir=sempreembaixo.
// O LUGAR: o FUNDO DO POÇO DO ECO, onde a fenda acaba. Um tambor redondo de cantaria (11 m de diâmetro, 8,5 m de alto) que a obra assentou no
// fundo da rocha; daí para cima, o poço é rocha viva até o teto, 24 m acima do chão, e no meio do teto o furo do meio da face 5, (88; 127,5) no
// plano, com o tubo comprido e a moeda de céu. Na boca do poço, 18 m acima, a PONTE 5→6 (rooms/c3ponte.ts, da Varanda) corta o alto de norte.
// Entra-se a -44, por um patamar na parede norte (embaixo da ponte), e desce-se 2 m até o chão (-46); sai-se pela parede leste, também a -44,
// subindo outro lanço até a porta. Da porta, a ESCADA DE SERVIÇO (em consolas, uma volta inteira na parede) sobe até o patamar do portão da ponte:
// a grade de baixo está fechada (o atalho da planta, §6, fica para depois: DESIGN.md §214, «Riscos»).
// O QUE ACONTECE (HISTORIA.md E3, força 0): quando o jogador entra na luz, lá embaixo, a VOZ do Escrivão chega antes dele, em eco (`voce ler perg`,
// duas vezes: a fala e a volta dela no poço). Um instante depois ele sai do portal de lá da ponte (o da Varanda) e atravessa a ponte com o
// lampião, de oeste para leste, pelo caminho que o jogador fez; não para; sobre o vão remendado (de onde o jogador olhou para baixo) ele abaixa
// a cabeça um instante, e segue; some no portal da s6. Uma vez por visita. Nada pede nada do jogador.
// O CAMINHO DO OLHO: da entrada, o patamar e, lá embaixo, a coluna fria da luz caindo no meio do tambor; no chão molhado dela, a FOLHA (no caminho:
// quem desce passa por ela). Embaixo da luz, para cima: os 24 m do poço, a coluna afinando até a moeda de céu, a ponte atravessando o alto. Os
// pés: o patamar, a escada do oeste, a luz, a escada do leste, a porta.
// O QUE CONTA HISTÓRIA (pouco): a água que cai pelo furo (a poça, o musgo só onde a luz bate, as gotas que descem a coluna); o que caiu da ponte
// (os balaústres do vão remendado, lá em cima, partidos aqui embaixo); a escada de serviço, gasta no meio do degrau, e a grade fechada.
// COORDENADAS (locais; a planta: origem (88; 124) no plano, a sala anda para o SUL): x para a direita de quem entra (o OESTE do mundo), z +2 na
// parede da entrada (o norte) e -9 no fundo; y 0 = o chão do poço (-46). O meio do poço (o furo) fica em (0; -3,5). A ponte, montada pela Varanda
// nas coordenadas DELA, passa aqui em x = 17 + x dela, z = 44 + z dela, y = 18 + y dela.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch } from '../peso';
import { mergeInto, rockSheet } from '../rocha';
import { fineDust, lightShaft } from '../fx';
import { holeRim } from '../skyhole';
import { patina } from '../patina';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { CAP6, planDoors } from '../plan';
import { c3Mats } from './c3kit';
import { gotas, gotasBatem } from './c3miudos';
import { PONTE, POCO } from './c3ponte';
import { corrimao, makePortao, palavraDoPortao, pilarDoPe, type Portao } from './c3portoes'; // (docs/cap6/puzzles.md §19: a volta com o NÃO, só com ?cap6=1)
import { degrau, naEscada, noPatamar, PATAMAR, prende } from '../escadaRegra';
import type { Box, Ctx, Interactable, Rect, Room, Surface } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── as medidas ──
const X0 = -5.5;
const X1 = 5.5;
const Z0 = -9;
const Z1 = 2;
const C = { x: 0, z: -3.5 }; // o meio do poço e o furo
const R = 5.3; // a face de dentro do tambor de cantaria
const RT = 5.85; // a de fora
const RR = 5.5; // a rocha, acima do tambor (recua 20 cm: o tambor faz um ressalto, com a cornija)
const H = 24; // o teto do poço (-22 no mundo)
const BASE = POCO.base; // o alto do tambor (8,5 m): daqui para cima, rocha (a ponte também começa a rocha da boca daqui, c3ponte.ts)
const GAL = 2; // a entrada e a porta (-44 no mundo)
const FURO = { r: 0.5, tube: 12 }; // o furo do meio da face 5: o mesmo aro e o mesmo raio dos furos do capítulo (peso.ts, narrowHole)
// a ponte, nas coordenadas desta sala (c3ponte.ts monta nas da Varanda)
const VX = (x: number) => x + 17;
const VZ = (z: number) => z + 44;
const VY = (y: number) => y + 18;
const DECK = { y: VY(0), z: VZ(PONTE.z), xa: VX(PONTE.xa), xb: VX(PONTE.xb), hw: PONTE.hw + PONTE.pw }; // o tabuleiro: y 18, z 1, x de 6,8 a -5,5
// o PATAMAR da entrada (y = GAL) e a ESCADA do oeste (desce para o sul, encostada no tambor: os degraus vão até a parede)
const EL = { x0: -1.8, x1: 3.75, z0: 0.3, z1: Z1 };
const ES = { x0: 2.15, zTop: 0.3, zFoot: -2.7, n: 11 };
// o PATAMAR da porta (no vão da parede leste) e a ESCADA do leste (sobe do chão para o leste, até ele)
const XL = { x0: X0, x1: -4.3, z0: -5.3, z1: -2.7 };
const XS = { xTop: -4.3, xFoot: -1.3, z0: -4.8, z1: -3.2, n: 11 };
// a ESCADA DE SERVIÇO: consolas na parede, do patamar do portão da ponte (no alto, a 156°) a uma volta inteira mais embaixo, no patamar da porta
// (531°). Ângulo a partir do oeste (+x), crescendo para o norte (+z); y desce com o ângulo
const ESP = { a0: 156, a1: 531, ri: 4.3, n: 66, yTop: VY(0) - 0.24, yBot: GAL };
const DESC = (ESP.yTop - ESP.yBot) / ESP.n; // a altura de cada degrau (~0,24)
const GRADE = { x0: -5.3, x1: -4.3, z: XL.z1 }; // a grade fechada no pé da escada de serviço (no patamar da porta)
// o ESCRIVÃO na ponte: o caminho (x), o lado do tabuleiro (z, do lado da luz), a velocidade; e o vão remendado (onde ele olha para baixo)
const ESC = { xIn: 8.4, xOut: -7.6, z: DECK.z - PONTE.hw + 0.32, v: 0.78 }; // (junto do parapeito do lado da luz: no meio do tabuleiro, a borda dele o escondia de quem olha de baixo)
const ROTO = { x0: VX(-19.4) - 0.2, x1: VX(-16.35) + 0.2 }; // (c3ponte: entre os pedestais do meio e o 4º do sul)
// o BANCO (ao sul, de frente para a luz e para a ponte: de lá a ponte se vê por cima da borda do tabuleiro) e a FOLHA nele (no caminho: da
// entrada, o banco fica atrás da coluna de luz; o texto é do narrador: a p33 de story/herpages.ts)
const BANCO = { x0: -1.15, x1: 1.15, z: -7.55, d: 0.46, h: 0.46 };
const PAGE = 'p33';
const FOLHA = { x: 0.4, z: BANCO.z + 0.02 };
const LUZ_R = 2.0; // o raio da poça de luz no chão
const deg = Math.PI / 180;

export function buildC3SempreEmbaixo(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch(); // a cantaria de baixo (na planta da sala)
  const ferros = new Batch(); // (o corrimão da escada de serviço, só na volta com o NÃO)
  const BR = new Batch(); // o alto do poço (fora da planta)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  let pilar: Rect | null = null;
  let portao: Portao | null = null; // (?cap6=1) o portão do pé da escada de serviço
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(Math.min(x0, x1), y0, Math.min(z0, z1)), max: V(Math.max(x0, x1), y1, Math.max(z0, z1)) });
  const PD = planDoors('Sempre Embaixo da Luz'); // i18n-ok (a chave da planta)
  const exAt = PD.exit.side === 'L' ? PD.exit.at : -4; // (a porta na parede leste, z -4: (93,5; 128) no plano)
  const enAt = PD.entry.side === 'F' ? PD.entry.at : 0;
  const at = <O extends THREE.Object3D>(o: O, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    return o;
  };
  const pol = (a: number, r: number): [number, number] => [C.x + r * Math.cos(a), C.z + r * Math.sin(a)];
  // um bloco que o jogador e o dado sentem (`rect` = o retângulo do jogador, ou null)
  const solid = (bt: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, rect: Rect | null) => {
    bt.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push(box(x0, y0, z0, x1, y1, z1));
    if (rect) rects.push(rect);
  };
  // um GOMO do tambor: a caixa entre os ângulos am ± half, de r0 a r1 (a face de dentro tangente ao círculo r0), de y0 a y1; a textura corre
  // pelo arco (sem emenda de um gomo para o outro)
  const gomo = (bt: Batch, mat: THREE.Material, am: number, half: number, r0: number, r1: number, y0: number, y1: number) => {
    const w = 2 * r0 * Math.tan(half) + 0.03;
    const d = r1 - r0;
    const m = stoneBox(w, y1 - y0, d, mat, -r0 * am, (y0 + y1) / 2, 0);
    const [px, pz] = pol(am, r0 + d / 2);
    m.position.set(px, (y0 + y1) / 2, pz);
    m.rotation.y = Math.PI / 2 - am;
    bt.add(m);
  };
  // os VÃOS do tambor (em graus): a entrada (norte) e a porta (leste); neles a parede é reta (a da entrada e a da porta), com as bochechas
  const VAO_EN = [70.1, 109.9];
  const VAO_EX = [165.8, 205.7];
  const noVao = (a: number) => {
    const g = ((a / deg) % 360 + 360) % 360;
    return (g > VAO_EN[0] && g < VAO_EN[1]) || (g > VAO_EX[0] && g < VAO_EX[1]);
  };

  // ══ O CHÃO ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));

  // ══ O TAMBOR DE CANTARIA (de 0 a 8,5 m): os gomos, o rodapé, a fiada do meio e a cornija em cima ══
  {
    const N = 40;
    const half = Math.PI / N;
    for (let k = 0; k < N; k++) {
      const am = (k + 0.5) * 2 * half;
      if (noVao(am)) continue;
      gomo(B, M.wall, am, half, R, RT, 0, BASE);
      gomo(B, M.dressed, am, half, R - 0.12, R + 0.05, 0, 0.32); // o rodapé
      gomo(B, M.dressed, am, half, R - 0.07, R + 0.05, 4.55, 4.8); // a fiada do meio (a linha que parte os 8,5 m)
    }
    // a cornija (corre inteira, também em cima dos vãos: lá ela assenta nas paredes retas)
    for (let k = 0; k < N; k++) {
      const am = (k + 0.5) * 2 * half;
      gomo(B, M.dressed, am, half, R - 0.2, RR + 0.12, BASE - 0.2, BASE + 0.1);
      gomo(B, M.dressed, am, half, R - 0.1, RR + 0.12, BASE - 0.36, BASE - 0.2);
    }
    // (o jogador fica no círculo por `clampPlayer`; o dado, por `clampDie`)
  }
  // OS VÃOS: a parede da entrada (z = 2, de x -1,8 a 1,8) e a da porta (x = -5,5, de z -5,8 a -2,2), retas, com as bochechas até o tambor
  const entrance = buildEntrance(kit, { x0: -1.8, x1: 1.8, z: Z1, h: BASE - GAL, y0: GAL, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: { q: 0, x: enAt, z: Z1, a: -1.8, b: 1.8 } });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: GAL, h: BASE - GAL, lamps: 0, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: { q: 1, x: X0, z: exAt, a: -1.8, b: 1.8 } });
  // embaixo da porta (de 0 a GAL) e as bochechas (do fim do tambor até a parede reta)
  solid(B, -1.8, 0, 1.4, 1.8, GAL, Z1 + 0.45, M.wall, null);
  solid(B, X0 - 0.45, 0, exAt - 1.8, X0, GAL, exAt + 1.8, M.wall, null);
  for (const s of [-1, 1]) {
    solid(B, s > 0 ? 1.8 : -2.35, 0, 1.35, s > 0 ? 2.35 : -1.8, BASE, Z1 + 0.45, M.wall, [s > 0 ? 1.8 : -2.35, 1.35, s > 0 ? 2.35 : -1.8, Z1 + 0.45]);
    const zc = exAt + s * 1.8;
    solid(B, X0 - 0.45, 0, s > 0 ? zc : zc - 0.55, -5.05, BASE, s > 0 ? zc + 0.55 : zc, M.wall, [X0 - 0.45, s > 0 ? zc : zc - 0.55, -5.05, s > 0 ? zc + 0.55 : zc]);
  }

  // ══ O ENCHIMENTO DO NORTE (a boca do poço é um retângulo, x -5,5 a 6,8 e z -1 a 3, recortado na rocha pela ponte: embaixo dele, o tambor;
  // entre o tambor e as faces da boca, cantaria cheia até o alto do tambor). Três fatias: embaixo do corredor da s13, em volta dele, em cima ══
  {
    const RA = 5.6; // (o arco do enchimento fica dentro da espessura do tambor: a face dele nunca aparece)
    const arc = (a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => pol((a0 + ((a1 - a0) * i) / n) * deg, RA));
    const shape = (pts: [number, number][]) => {
      const s = new THREE.Shape();
      // (desenhado em (x, -z) e deitado: o y da forma vira -z)
      pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
      s.closePath();
      return s;
    };
    const aW = Math.asin((-1 - C.z) / RA) / deg; // (onde o arco encontra o z -1 da boca, a oeste)
    const full = shape([[6.75, -1], [6.75, 2.45], [4.6, 2.45], [4.6, 3.6], [0, 3.6], [0, 2.95], [-5.45, 2.95], [-5.45, -1], ...arc(180 - aW, aW, 16)]);
    const aN = (x: number) => Math.acos((x - C.x) / RA) / deg;
    const west = shape([[6.75, -1], [6.75, 2.45], [4.6, 2.45], [4.6, 3.6], [1.3, 3.6], ...arc(aN(1.3), aW, 8)]);
    const east = shape([[-1.3, 2.95], [-5.45, 2.95], [-5.45, -1], ...arc(180 - aW, aN(-1.3), 8)]);
    const ext = (s: THREE.Shape, y0: number, y1: number) => {
      const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 4 });
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / ST, uv.getY(i) / ST);
      g.rotateX(-Math.PI / 2);
      g.translate(0, y0, 0);
      const m = new THREE.Mesh(g, M.wall);
      m.userData.noPlan = true; // (passa da caixa da sala: é o fundo da boca, embaixo da ponte)
      kit.add(m, false);
    };
    ext(full, 0, GAL);
    ext(west, GAL, 6.2);
    ext(east, GAL, 6.2);
    ext(full, 6.2, BASE);
    // (o jogador não chega lá; o dado, só por cima: `clampDie`, e o chão dele em cima do enchimento)
  }

  // ══ O ALTO DO POÇO (fora da planta): a rocha de 8,5 m ao teto, as duas faces que fecham a boca contra o círculo, o teto com o furo ══
  const rock: THREE.BufferGeometry[] = [];
  const rockAlto: THREE.BufferGeometry[] = []; // (do meio para cima e o teto: o frio do céu assado na pedra, como o morno das galerias de No Fundo)
  const MEIO = 15.5;
  {
    const a0 = (180 - 27.0) * deg; // (onde o círculo da rocha encontra o z -1 da boca: 153° a leste, 27° a oeste)
    const a1 = (360 + 27.0) * deg;
    const NS = 14;
    for (let k = 0; k < NS; k++) {
      const [x0, z0] = pol(a0 + ((a1 - a0) * k) / NS, RR);
      const [x1, z1] = pol(a0 + ((a1 - a0) * (k + 1)) / NS, RR);
      const p0 = V(x0, BASE - 0.1, z0);
      const p1 = V(x1, BASE - 0.1, z1);
      const u = p1.clone().sub(p0).normalize();
      const lu = p0.distanceTo(p1);
      // (em duas folhas, a de baixo e a do alto; a emenda presa no plano)
      rock.push(rockSheet({ origin: p0, u, v: V(0, 1, 0), lu, lv: MEIO - BASE + 0.1, cell: 0.8, amp: 0.38, freq: 0.5, seed: 1401 + k, pin: (_s, t) => Math.min(1, 0.2 + t / 1.2, (MEIO - BASE + 0.1 - t) / 0.8) }));
      rockAlto.push(rockSheet({ origin: V(x0, MEIO, z0), u, v: V(0, 1, 0), lu, lv: H - MEIO + 0.4, cell: 0.8, amp: 0.38, freq: 0.5, seed: 1441 + k, pin: (_s, t) => Math.min(1, t / 0.8) }));
    }
    // as duas faces no z -1 (do círculo às faces da boca), viradas para o norte (para dentro da boca)
    const [xw] = pol(a1, RR);
    const [xe] = pol(a0, RR);
    rock.push(rockSheet({ origin: V(xw - 0.05, BASE - 0.1, -1.0), u: V(1, 0, 0), v: V(0, 1, 0), lu: VX(PONTE.xa) - xw + 0.1, lv: H - BASE + 0.5, cell: 0.6, amp: 0.25, seed: 1420, pin: (s, t) => Math.min(1, s / 0.5, t / 1.2) }));
    rock.push(rockSheet({ origin: V(X0 - 0.05, BASE - 0.1, -1.0), u: V(1, 0, 0), v: V(0, 1, 0), lu: xe - X0 + 0.1, lv: H - BASE + 0.5, cell: 0.6, amp: 0.2, seed: 1421, pin: (_s, t) => Math.min(1, t / 1.2) }));
    // (na volta com o NÃO anda-se rente a ela) O FUNDO DAS FENDAS: as folhas da rocha não se tocam em toda a altura, e pelas emendas via-se o vazio (a maior, à esquerda de quem desce do
    // patamar). Atrás delas, mais rocha: uma volta 45 cm para dentro e, na quina da boca, uma folha de través
    if (CAP6) {
      const fundo = (ax: number, az: number, bx: number, bz: number, seed: number) => {
        const lu = Math.hypot(bx - ax, bz - az);
        rockAlto.push(rockSheet({ origin: V(ax, BASE - 0.1, az), u: V((bx - ax) / lu, 0, (bz - az) / lu), v: V(0, 1, 0), lu, lv: H - BASE + 0.5, cell: 0.9, amp: 0.05, freq: 0.9, seed }));
      };
      fundo(-5.3, -0.9, -4.85, -1.5, 1431);
      const f0 = 158 * deg;
      for (let k = 0; k < NS; k++) {
        const [x0, z0] = pol(f0 + ((a1 - 5 * deg - f0) * k) / NS, RR + 0.5);
        const [x1, z1] = pol(f0 + ((a1 - 5 * deg - f0) * (k + 1)) / NS, RR + 0.5);
        fundo(x0, z0, x1, z1, 1432); // (o mesmo sorteio: as emendas destas encontram-se)
      }
    }
    // o TETO (ao sul da boca; o da boca é da ponte), com o furo; calmo junto do aro
    rockAlto.push(
      rockSheet({
        origin: V(C.x + RR + 0.6, H, -1.25),
        u: V(-1, 0, 0),
        v: V(0, 0, -1),
        lu: 2 * RR + 1.2,
        lv: -1.25 - (C.z - RR - 0.6),
        cell: 0.7,
        amp: 0.35,
        freq: 0.5,
        seed: 1430,
        bulge: (s, t) => {
          // (o teto sobe de leve para o furo: a luz de lá de cima fica no fundo de um funil raso)
          const d = Math.hypot(C.x + RR + 0.6 - s - C.x, -1.25 - t - C.z);
          return -0.9 * Math.max(0, 1 - d / 4.5);
        },
        pin: (s, t) => Math.min(1, Math.max(0, Math.hypot(C.x + RR + 0.6 - s - C.x, -1.25 - t - C.z) - 0.9) / 1.0),
        skip: (p) => Math.hypot(p.x - C.x, p.z - C.z) < FURO.r + 0.06,
      }),
    );
  }
  // O FURO: o aro de pedra lavrada (o mesmo de todos os furos), o tubo comprido e a moeda de céu lá em cima
  {
    const yr = H + 0.9 * Math.max(0, 1 - (FURO.r + 0.1) / 4.5); // (o alto do funil, onde o aro assenta)
    holeRim(kit, C.x, C.z, yr, FURO.r);
    const tubeM = kit.brick([(2 * Math.PI * FURO.r) / 1.2, FURO.tube / 1.2], 0.55, 147);
    tubeM.side = THREE.BackSide;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(FURO.r, FURO.r, FURO.tube, 16, 1, true).translate(C.x, yr + FURO.tube / 2, C.z), tubeM);
    tube.userData.noPlan = true;
    tube.userData.noCollide = true; // (lá em cima: ninguém chega)
    kit.group.add(tube);
    const sky = new THREE.Mesh(new THREE.CircleGeometry(FURO.r + 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xd2dcea, fog: false }));
    sky.rotation.x = Math.PI / 2;
    sky.position.set(C.x, yr + FURO.tube, C.z);
    sky.userData.noPlan = true;
    kit.group.add(sky);
    // A COLUNA DE LUZ (a grande luz da sala): fina no furo e abrindo até o chão; a poeira dentro dela; a poça no chão
    lightShaft(kit.group, V(C.x, yr - 0.1, C.z), V(C.x, 0.02, C.z), FURO.r * 0.95, 1.45, 0xc8d8ff, 0.12);
    fineDust(kit.group, V(C.x, yr - 0.2, C.z), V(C.x, 0.3, C.z), FURO.r * 0.9, 1.35, 260, 0xdce6f6);
    // (sem a poça de luz somada: a soma em cima da laje caía no ocre da paleta do capítulo, a cor do fogo; a luz de verdade, com sombra, basta)
    // as luzes: em cima, a que acende a rocha em volta do furo (o funil); embaixo, a que cai no chão, com sombra (a luz de fora, §100)
    const alto = kit.light(C.x, H - 1.4, C.z, 0xaabce0, 16);
    alto.range = 10.5;
    const baixo = kit.light(C.x, 5.6, C.z, 0x9db4ec, 13);
    baixo.range = 10;
    baixo.shadow = true;
  }
  // A ÁGUA DO FURO: a chuva e o orvalho do tubo pingam do aro, descem a coluna (pegando a luz) e caem na poça; o musgo só onde a luz bate
  const FONTES: [number, number, number][] = [[C.x + 0.42, H - 0.1, C.z + 0.18], [C.x - 0.3, H - 0.1, C.z - 0.36], [C.x + 0.05, H - 0.1, C.z + 0.46]];
  gotas(kit, FONTES, 0.04, { period: 7.5, perFonte: 1 });
  const gotasSom = gotasBatem(FONTES, 0.04, { period: 7.5, perFonte: 1 });
  kit.puddle(C.x + 0.15, C.z + 0.05, 1.7, 0.4);
  kit.puddle(C.x - 0.55, C.z - 0.5, 0.9, 1.7);
  // (sem musgo nem mancha escura em volta: na paleta do capítulo, o verde do musgo e a pedra escurecida caíam nos marrons da pedra acesa pelo
  // fogo; a pedra molhada é a poça, que já espelha a luz)
  kit.zone('wet', (x, z) => Math.hypot(x - C.x, z - C.z) < 1.25);

  // ══ O PATAMAR DA ENTRADA E A ESCADA DO OESTE ══
  const MH = 0.92; // a altura dos parapeitos
  {
    solid(B, EL.x0, 0, EL.z0, EL.x1, GAL, EL.z1, M.dressed, [EL.x0, EL.z0, EL.x1, EL.z1, GAL]);
    B.stone(EL.x1 - EL.x0 + 0.04, 0.08, EL.z1 - EL.z0 + 0.04, M.dressed, (EL.x0 + EL.x1) / 2, GAL - 0.04, (EL.z0 + EL.z1) / 2); // (a capa)
    // a escada: onze degraus de pedra até o chão, encostados no tambor (o degrau vai da borda livre até a parede: mais largos embaixo)
    const run = ES.zTop - ES.zFoot;
    for (let k = 0; k < ES.n; k++) {
      const za = ES.zTop - (run * (k + 1)) / ES.n;
      const zb = ES.zTop - (run * k) / ES.n;
      const top = GAL - (GAL * k) / ES.n;
      solid(B, ES.x0, 0, za, RT, top - 0.06, zb, M.wall, null);
      B.stone(RT - ES.x0, 0.06, zb - za + 0.05, M.dressed, (ES.x0 + RT) / 2, top - 0.03, (za + zb) / 2 - 0.025);
      boxes.push(box(ES.x0, top - 0.06, za - 0.05, RT, top, zb));
    }
    // o parapeito do patamar (aberto na boca da escada) e a mureta da escada, do lado livre, descendo com ela
    const par = (x0: number, z0: number, x1: number, z1: number) => {
      solid(B, x0, GAL, z0, x1, GAL + MH, z1, M.wall, [x0, z0, x1, z1]);
      B.stone(x1 - x0 + 0.06, 0.08, z1 - z0 + 0.06, M.dressed, (x0 + x1) / 2, GAL + MH + 0.04, (z0 + z1) / 2);
      boxes.push(box(x0 - 0.03, GAL + MH, z0 - 0.03, x1 + 0.03, GAL + MH + 0.08, z1 + 0.03));
    };
    par(EL.x0, EL.z0, ES.x0, EL.z0 + 0.22);
    par(EL.x0, EL.z0 + 0.22, EL.x0 + 0.22, 1.45);
    const slope = Math.atan2(GAL, run);
    for (let k = 0; k < ES.n; k++) {
      const za = ES.zTop - (run * (k + 1)) / ES.n;
      const zb = ES.zTop - (run * k) / ES.n;
      const top = GAL - (GAL * k) / ES.n + MH - 0.12;
      solid(B, ES.x0 - 0.22, 0, za, ES.x0, Math.max(0.3, top), zb, M.wall, null);
    }
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, Math.hypot(run, GAL) + 0.05), M.dressed);
    cap.position.set(ES.x0 - 0.11, GAL / 2 + MH - 0.06, (ES.zTop + ES.zFoot) / 2);
    cap.rotation.x = -slope; // (sobe para o norte, para o patamar)
    B.add(cap);
    rects.push([ES.x0 - 0.22, ES.zFoot, ES.x0, ES.zTop]);
    // (o dado bate na capa inclinada: uma caixa por degrau, até o alto dela naquele trecho)
    for (let k = 0; k < ES.n; k++) {
      const zb = ES.zTop - (run * k) / ES.n;
      const yTop = GAL / 2 + MH - 0.06 + (zb - (ES.zTop + ES.zFoot) / 2) * (GAL / run) + 0.08;
      boxes.push(box(ES.x0 - 0.26, 0, zb - run / ES.n - 0.03, ES.x0 + 0.04, yTop, zb + 0.03));
    }
    kit.contact(ES.x0 + 0.9, ES.zFoot - 0.15, 2.2, 0.6);
  }

  // ══ O PATAMAR DA PORTA, A ESCADA DO LESTE E O PÉ DA ESCADA DE SERVIÇO ══
  {
    solid(B, XL.x0, 0, XL.z0, XL.x1, GAL, XL.z1, M.dressed, [XL.x0, XL.z0, XL.x1, XL.z1, GAL]);
    B.stone(XL.x1 - XL.x0 + 0.04, 0.08, XL.z1 - XL.z0 + 0.04, M.dressed, (XL.x0 + XL.x1) / 2, GAL - 0.04, (XL.z0 + XL.z1) / 2);
    solid(B, XL.x0, 0, exAt - 1.8, -4.7, GAL, XL.z0, M.wall, [XL.x0, exAt - 1.8, -4.7, XL.z0, GAL]); // (o canto do vão, ao sul do patamar)
    const run = XS.xFoot - XS.xTop;
    for (let k = 0; k < XS.n; k++) {
      const xa = XS.xTop + (run * k) / XS.n;
      const xb = XS.xTop + (run * (k + 1)) / XS.n;
      const top = GAL - (GAL * k) / XS.n;
      solid(B, xa, 0, XS.z0, xb, top - 0.06, XS.z1, M.wall, null);
      B.stone(xb - xa + 0.05, 0.06, XS.z1 - XS.z0, M.dressed, (xa + xb) / 2 + 0.025, top - 0.03, (XS.z0 + XS.z1) / 2);
      boxes.push(box(xa, top - 0.06, XS.z0, xb + 0.05, top, XS.z1));
    }
    // as muretas dos dois lados da escada e os parapeitos do patamar (o vão da escada e a grade abertos)
    const slope = Math.atan2(GAL, run);
    for (const [za, zb] of [[XS.z0 - 0.22, XS.z0], [XS.z1, XS.z1 + 0.22]] as const) {
      for (let k = 0; k < XS.n; k++) {
        const xa = XS.xTop + (run * k) / XS.n;
        const xb = XS.xTop + (run * (k + 1)) / XS.n;
        const top = GAL - (GAL * k) / XS.n + MH - 0.12;
        solid(B, xa, 0, za, xb, Math.max(0.3, top), zb, M.wall, null);
      }
      const cap = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(run, GAL) + 0.05, 0.1, 0.28), M.dressed);
      cap.position.set((XS.xTop + XS.xFoot) / 2, GAL / 2 + MH - 0.06, (za + zb) / 2);
      cap.rotation.z = -slope; // (sobe para o leste, para o patamar)
      B.add(cap);
      rects.push([XS.xTop, za, XS.xFoot, zb]);
      for (let k = 0; k < XS.n; k++) {
        const xa = XS.xTop + (run * k) / XS.n;
        const yTop = GAL / 2 + MH - 0.06 + ((XS.xTop + XS.xFoot) / 2 - xa) * (GAL / run) + 0.08;
        boxes.push(box(xa - 0.03, 0, za - 0.04, xa + run / XS.n + 0.03, yTop, zb + 0.04));
      }
    }
    const par = (x0: number, z0: number, x1: number, z1: number) => {
      solid(B, x0, GAL, z0, x1, GAL + MH, z1, M.wall, [x0, z0, x1, z1]);
      B.stone(x1 - x0 + 0.06, 0.08, z1 - z0 + 0.06, M.dressed, (x0 + x1) / 2, GAL + MH + 0.04, (z0 + z1) / 2);
      boxes.push(box(x0 - 0.03, GAL + MH, z0 - 0.03, x1 + 0.03, GAL + MH + 0.08, z1 + 0.03));
    };
    par(XL.x1 - 0.22, XL.z0, XL.x1, XS.z0 - 0.22);
    par(-4.98, XL.z0, XL.x1 - 0.22, XL.z0 + 0.22);
    kit.contact((XS.xTop + XS.xFoot) / 2 + 1.2, XS.z0 - 0.2, 1.8, 0.5);
  }

  // ══ A ESCADA DE SERVIÇO (uma volta inteira de consolas, da porta ao portão da ponte) ══
  {
    const da = (ESP.a1 - ESP.a0) / ESP.n;
    for (let k = 0; k < ESP.n; k++) {
      // (k = 0 é o de baixo, no patamar da porta)
      const aHi = ESP.a1 - da * k;
      const aLo = ESP.a1 - da * (k + 1);
      const am = ((aHi + aLo) / 2) * deg;
      const half = (da / 2) * deg;
      const top = ESP.yBot + DESC * (k + 1);
      const wall = top > BASE + 0.2 ? RR : R;
      // embaixo (até 2,6 m) os degraus assentam num pé de cantaria até o chão; daí para cima, consolas de pedra lavrada saindo da parede, com a
      // mísula embaixo de cada uma
      const bt = top < BASE ? B : BR;
      if (top < 2.65) {
        gomo(bt, M.wall, am, half, ESP.ri, wall + 0.3, 0, top - 0.07);
        const [cx, cz] = pol(am, (ESP.ri + wall) / 2);
        const hw = ((wall - ESP.ri) / 2) * 1.05 + 0.1;
        boxes.push(box(cx - hw - 0.12, 0, cz - hw - 0.12, cx + hw + 0.12, top, cz + hw + 0.12));
        rects.push([cx - hw * 0.8, cz - hw * 0.8, cx + hw * 0.8, cz + hw * 0.8, CAP6 ? GAL : top]); // (com a volta do NÃO, só para quem está no chão: na escada, a beira e a parede são do `clampPlayer`)
      } else {
        gomo(bt, M.dressed, am, half, ESP.ri, wall + 0.3, top - 0.24, top - 0.07);
        gomo(bt, M.wall, am, half * 0.55, wall - 0.42, wall + 0.3, top - 0.5, top - 0.24);
      }
      gomo(bt, M.dressed, am, half, ESP.ri - 0.03, wall + 0.3, top - 0.07, top); // (a pisada)
      // (o dado: a caixa de cada consola, do jeito que ela fica no plano)
      if (top >= 2.65) {
        const cs = [pol(am - half, ESP.ri - 0.03), pol(am + half, ESP.ri - 0.03), pol(am - half, wall), pol(am + half, wall)];
        boxes.push(box(Math.min(...cs.map((c) => c[0])), top - 0.5, Math.min(...cs.map((c) => c[1])), Math.max(...cs.map((c) => c[0])), top, Math.max(...cs.map((c) => c[1]))));
      }
    }
    // A GRADE no pé (fechada; a tranca do lado de lá): o batente de ferro chumbado no tambor e no parapeito, as barras, o cadeado na corrente
    const gz = GRADE.z;
    const BG = CAP6 ? new Batch() : B; // (na volta com o NÃO, a folha corre: fica à parte)
    const iron = (w: number, h: number, d: number, x: number, y: number, z: number) => BG.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.iron), x, y, z));
    const gx0 = GRADE.x0;
    const gx1 = GRADE.x1;
    for (const y of [GAL + 0.08, GAL + 1.0, GAL + 1.92]) iron(gx1 - gx0, 0.05, 0.05, (gx0 + gx1) / 2, y, gz);
    for (let k = 0; k <= 6; k++) iron(0.04, 1.9, 0.04, gx0 + 0.05 + (k * (gx1 - gx0 - 0.1)) / 6, GAL + 0.98, gz);
    for (let k = 0; k < 6; k++) iron(0.012 + (k % 2) * 0.02, 0.055, 0.032 - (k % 2) * 0.02, gx1 - 0.18, GAL + 1.0 - k * 0.045, gz - 0.035); // (a corrente)
    iron(0.09, 0.11, 0.05, gx1 - 0.18, GAL + 0.7, gz - 0.05); // (o cadeado)
    const barra = box(gx0, GAL, gz - 0.06, gx1, GAL + 1.95, gz + 0.06);
    boxes.push(barra);
    if (CAP6) {
      const folha = new THREE.Group();
      folha.add(...BG.flush(kit));
      kit.group.add(folha);
      const pl = pilarDoPe(B, M.dressed);
      corrimao(ferros);
      boxes.push(...pl.boxes);
      rects.push(pl.rect);
      pilar = pl.rect;
      portao = makePortao({ ctx, kit, sala: 'poco', id: 'pe', folha, barra, ferro: M.iron, seed: 6990 });
      upd.push((dt) => portao!.update(dt));
      boxes.push(box(PATAMAR.x0, PATAMAR.y - 0.6, PATAMAR.z0, PATAMAR.x1, PATAMAR.y, PATAMAR.z1)); // (o patamar do alto, da ponte: o dado de quem está nos últimos degraus)
    } else rects.push([gx0, gz - 0.06, gx1, gz + 0.06]);
  }

  // ══ O QUE CAIU DA PONTE (os balaústres do vão remendado, lá em cima, e um pedaço da borda do tabuleiro) ══
  {
    for (const [x, z, ry, l, rz] of [[-1.55, -0.55, 0.7, 0.75, 0.25], [-0.6, -1.05, -0.4, 0.75, 1.3], [-2.45, -1.35, 1.9, 0.5, 0.1], [0.15, -0.25, 2.6, 1.05, 0.05]] as const) {
      const pc = stoneBox(0.13, 0.13, l, M.dressed, x, 0.07, z);
      pc.rotation.set(0, ry, rz);
      B.add(pc);
      kit.contact(x, z, 0.5, l + 0.2);
    }
    // o pedaço da borda (cornija e tabuleiro juntos), partido, deitado de lado
    const ch = stoneBox(0.62, 0.36, 0.9, M.dressed, -1.95, 0.18, -0.15);
    ch.rotation.set(0.08, 0.5, 0);
    B.add(ch);
    kit.contact(-1.95, -0.15, 1.2, 1.3);
    boxes.push(box(-2.5, 0, -0.75, -1.4, 0.42, 0.45));
    rects.push([-2.5, -0.7, -1.4, 0.4, 0.4]);
  }

  // ══ O BANCO (de pedra lavrada, virado para a luz: o tampo em dois pés) ══
  {
    const zc = BANCO.z;
    const t = 0.1;
    solid(B, BANCO.x0, BANCO.h - t, zc - BANCO.d / 2, BANCO.x1, BANCO.h, zc + BANCO.d / 2, M.dressed, [BANCO.x0, zc - BANCO.d / 2, BANCO.x1, zc + BANCO.d / 2, BANCO.h]);
    for (const x of [BANCO.x0 + 0.28, BANCO.x1 - 0.28]) solid(B, x - 0.13, 0, zc - BANCO.d / 2 + 0.06, x + 0.13, BANCO.h - t, zc + BANCO.d / 2 - 0.06, M.wall, null);
    kit.contact((BANCO.x0 + BANCO.x1) / 2, zc, BANCO.x1 - BANCO.x0 + 0.5, BANCO.d + 0.5);
  }

  // ══ O DESGASTE ══
  // (o caminho gasto vai do pé da escada do oeste ao da do leste pela borda da luz, não por dentro dela: embaixo do furo a pedra é molhada, não
  // polida; e o gasto aceso pelo frio caía no ocre da paleta, a cor do fogo)
  kit.wear([[ES.x0 + 0.8, ES.zFoot], [1.9, -1.2], [-0.3, -0.9], [-1.9, -2.0], [XS.xFoot - 0.3, (XS.z0 + XS.z1) / 2]], 1.0);
  kit.wear([[enAt, EL.z1 - 0.3], [enAt + 1.4, EL.z0 + 0.4], [(ES.x0 + 3.5) / 2, EL.z0 - 0.1]], 1.0, GAL);
  // a umidade embaixo, no pé do tambor (mais no sul, longe das portas), e a mancha que escorre da cornija onde a água da rocha desce
  for (const g of [228, 252, 276, 300, 322, 345, 14]) {
    const [x, z] = pol(g * deg, R - 0.01);
    kit.damp(x, 0.75, z, -Math.cos(g * deg), -Math.sin(g * deg), 1.6);
  }
  for (const g of [262, 318]) {
    const [x, z] = pol(g * deg, R - 0.01);
    kit.damp(x, BASE - 1.2, z, -Math.cos(g * deg), -Math.sin(g * deg), 1.9);
  }

  // ══ A FOLHA NO CAMINHO (a p33 de story/herpages.ts, do narrador, §214: «Uma voz repetiu uma coisa que eu disse...») ══
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xc2bcaa));
    leaf.position.set(FOLHA.x, BANCO.h + 0.006, FOLHA.z);
    leaf.rotation.set(0, 0.55, 0.012);
    leaf.userData.noCollide = true;
    leaf.visible = !taken;
    kit.group.add(leaf);
    interactables.push({
      pos: leaf.position.clone(),
      r: 1.6,
      label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
      enabled: () => !taken,
      use: () => {
        taken = true;
        leaf.visible = false;
        if (pg && pg.body.length > 0) diary.addPage(PAGE);
        ctx.sfx('gem');
      },
    });
  }

  // ══ O ESCRIVÃO NA PONTE (HISTORIA.md E3, força 0) ══
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => {
    if (!ok) return;
    adoptLayers(kit.group, scribe.group);
    scribe.group.traverse((o) => {
      o.userData.noPlan = true;
    });
  });
  scribe.group.position.set(ESC.xIn, DECK.y, ESC.z);
  scribe.group.rotation.y = -Math.PI / 2; // (para o leste: -x)
  scribe.setAlpha(0);
  kit.group.add(scribe.group);
  // o LAMPIÃO dele, na mão direita (a mesma gaiola da Varanda)
  const lantern = new THREE.Group();
  {
    const parts: [number, number, number, number, number, number][] = [
      [0.17, 0.03, 0.17, 0, 0.015, 0],
      [0.15, 0.025, 0.15, 0, 0.215, 0],
      [0.06, 0.04, 0.06, 0, 0.25, 0],
    ];
    for (const [w, h, d, x, y, z] of parts) lantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.iron), x, y, z));
    for (const [x, z] of [[-0.065, -0.065], [0.065, -0.065], [-0.065, 0.065], [0.065, 0.065]]) lantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.19, 0.018), M.iron), x, 0.12, z));
    lantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.11), new THREE.MeshBasicMaterial({ color: 0xffb050 })), 0, 0.115, 0));
    lantern.add(kit.flameGlow(0, 0.12, 0, 2.1, 0xffa848)); // (grande: de baixo, a 18 m, é o ponto quente que anda)
    lantern.traverse((o) => {
      o.userData.noPlan = true;
      o.userData.noCollide = true; // (na ponte, 18 m acima: ninguém chega)
    });
  }
  lantern.visible = false;
  kit.group.add(lantern);
  // O CONTRALUZ: a 18 m, a luz de verdade do lampião se apaga (o motor esmaece as luzes longe, §64), e ele seria um vulto escuro no escuro. O
  // brilho morno que o lampião faria na pedra vai ATRÁS dele (do lado norte do tabuleiro, longe de quem olha de baixo): o corpo dele e os
  // balaústres tapam o brilho, e de baixo ele lê em contraluz, um vulto com uma luz, andando
  const contra = kit.flameGlow(ESC.xIn, DECK.y + 1.75, ESC.z + 0.38, 3.4, 0xffa24a); // (atrás da cabeça e dos ombros: de baixo, a borda do tabuleiro esconde o resto)
  contra.visible = false;
  contra.userData.noPlan = true;
  const lantLight = kit.light(ESC.xIn, DECK.y + 0.9, ESC.z, 0xffa850, 0);
  lantLight.range = 4.2; // (forte e curta: acende ele e os balaústres em volta; forte para ganhar uma luz de verdade lá longe, §64)

  B.flush(kit);
  for (const m of BR.flush(kit, false)) m.userData.noPlan = true;
  for (const m of ferros.flush(kit, false)) m.userData.noPlan = m.userData.noCollide = true;
  {
    // (o alto: a mesma rocha, com o frio do céu assado; a 20 m do jogador a luz de verdade de lá se apaga, §64, e o alto do poço ficava preto)
    const frio = patina(new THREE.MeshLambertMaterial({ map: M.rock.map, bumpMap: M.rock.bumpMap, bumpScale: M.rock.bumpScale, color: M.rock.color.getHex(), emissive: 0x6a84c0, emissiveMap: M.rock.map, emissiveIntensity: 0.55 }));
    for (const [g, mat] of [[rock, M.rock], [rockAlto, frio]] as const) {
      const m = mergeInto(g, mat);
      m.userData.noPlan = true;
      m.userData.noCollide = true; // (a rocha do alto: acima de 8,5 m; o dado sente o círculo por `clampDie`)
      kit.add(m, false);
    }
  }
  kit.bake();

  // ══ O ESTADO ══
  type Fase = 'espera' | 'voz' | 'atravessa' | 'foi';
  let fase: Fase = 'espera';
  let viuTravessia = false; // (o jogador olhou para a ponte durante a travessia: só então o pensamento do fim)
  let ft = 0;
  let tChao = -1; // quando ele pisou no chão do poço pela 1ª vez
  let olhou = false; // o dado já olhou para ele
  let ventoEm = 6;
  // (sonoplasta, §214) os passos dele na ponte (onde foi o último, em x), o inclinar sobre o vão já soou, e quando o grão que soltou bate no chão
  const PASSADA = 0.72; // (m: a 0,78 m/s, um passo a cada ~0,92 s, devagar e igual)
  let passoX = ESC.xIn;
  let olhaSom = false;
  let graoEm = -1;
  let fechada = true; // (a porta: aberta quando há a s15 na planta, `seguinte`)
  const hand = new THREE.Vector3();
  const poeInicio = () => {
    fase = 'espera';
    ft = 0;
    tChao = -1;
    olhou = false;
    passoX = ESC.xIn;
    olhaSom = false;
    graoEm = -1;
    scribe.group.position.set(ESC.xIn, DECK.y, ESC.z);
    scribe.setAlpha(0);
    lantern.visible = false;
    contra.visible = false;
    lantLight.intensity = 0;
  };
  // A CENA: a voz (duas vezes, a 2ª é a volta dela no poço) e, um instante depois, ele atravessa a ponte. Para ver de baixo, o jogador tem de
  // olhar para cima: ele só sai do portal quando o jogador olha para o alto (ou depois de 7 s, de qualquer jeito)
  // (o som da fala, §214: a 1ª chega de longe e de cima, a 2ª é a volta dela no poço; a caixa toca o giz dela assim, `voz`)
  const voz = () => ctx.say([{ who: 'escrivao', glyphs: ['voce', 'ler', 'perg'], voz: 'longe' }, { who: 'escrivao', glyphs: ['voce', 'ler', 'perg'], voz: 'volta' }], { block: false });
  const dev = import.meta.env.DEV ? (globalThis as Record<string, unknown>) : null;
  upd.push((dt, t) => {
    const here = ctx.here();
    const p = ctx.player.pos;
    const feet = ctx.feetY();
    if (here && feet < 0.4 && tChao < 0) tChao = t;
    // (o som: as gotas na poça e, de vez em quando, o ar que desce o tubo)
    gotasSom(t, (x, z) => {
      const k = Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / 12);
      if (here && k > 0.05) ctx.sfx('gota', 'furo', V(x, 0.1, z), 0.35 + 0.65 * k);
    });
    if (t > ventoEm) {
      ventoEm = t + 12 + Math.random() * 14;
      if (here) ctx.sfx('vento', 'furo', V(C.x, H, C.z), 0.5);
    }
    // (testes, capturas: `__sempreX` põe ele num ponto da ponte, parado no passo; `__sempreVoz` dispara a cena)
    if (dev && typeof dev.__sempreX === 'number') {
      fase = 'atravessa';
      scribe.group.position.x = dev.__sempreX;
    }
    if (dev?.__sempreVoz && fase === 'espera') {
      delete dev.__sempreVoz;
      fase = 'voz';
      ft = 0;
      voz();
    }
    ft += dt;
    if (fase === 'espera') {
      // depois da luz, a caminho do banco (de onde a ponte se vê), ou um tempo depois de chegar ao chão
      const passou = here && feet < 0.6 && p.z < C.z - LUZ_R + 0.2;
      // (docs/cap6/puzzles.md §19) quem volta com o NÃO pode subir à ponte pela escada em 12 s, e dava com ele a meio dela: para esse, ele já passou
      const volta = CAP6 && ctx.flag('atravessar');
      if (!volta && (passou || (here && tChao >= 0 && t - tChao > 16))) {
        fase = 'voz';
        ft = 0;
        voz();
      }
    } else if (fase === 'voz') {
      const d = ctx.aim().d;
      if ((ft > 2.5 && d.y > 0.5) || ft > 8) {
        fase = 'atravessa';
        ft = 0;
        scribe.group.position.x = ESC.xIn;
        lantern.visible = true;
      }
    } else if (fase === 'atravessa') {
      const g = scribe.group;
      if (!(dev && typeof dev.__sempreX === 'number')) g.position.x -= ESC.v * dt;
      const x = g.position.x;
      // sai do escuro do portal de cá e entra no do portal de lá
      const a = Math.min(1, Math.max(0, (ESC.xIn - 0.4 - x) / 1.0), Math.max(0, (x - (DECK.xb - 1.3)) / 1.0));
      scribe.setAlpha(a);
      // sobre o vão remendado, a cabeça abaixa um instante, para o lado do poço (não para: o passo segue igual)
      const u = (ROTO.x1 - x) / (ROTO.x1 - ROTO.x0);
      const olha = u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0;
      scribe.animate(dt, t, { walk: ESC.v, lean: 0.05 * olha, headPitch: 0.62 * olha, headYaw: -0.35 * olha });
      hand.set(0.34, 0.6, 0.1).applyEuler(g.rotation).add(g.position);
      lantern.position.copy(hand);
      lantern.visible = a > 0.05;
      if (a > 0.3) ctx.temaEscrivao?.('longe'); // (docs/som_escrivao.md: só na travessia; a voz dele, antes, chega sozinha)
      contra.visible = a > 0.05;
      contra.position.set(x - 0.1, DECK.y + 1.75, ESC.z + 0.38);
      contra.material.opacity = 0.78 * a * (0.94 + 0.06 * Math.sin(t * 7.3));
      lantLight.pos.set(hand.x, hand.y + 0.3, hand.z);
      lantLight.intensity = 28 * a * (0.93 + 0.05 * Math.sin(t * 7.3) + 0.03 * Math.sin(t * 12.9));
      if (here && a > 0.5 && ctx.aim().d.y > 0.4) viuTravessia = true; // (o jogador olhou para cima com ele à vista)
      // (o dado olha para ele como olha para tudo que se mexe: uma vez, curioso; HISTORIA.md E4)
      if (!olhou && here && a > 0.9) {
        olhou = true;
        ctx.dieLook(V(x - 2, DECK.y + 1.2, ESC.z), 3);
      }
      // (sonoplasta, §214) os passos dele no tabuleiro, lá em cima, a cada passada (mais baixos dentro do escuro dos portais); no meio do vão
      // remendado, quando a cabeça está mais baixa, a alça do lampião range, e um grão da borda partida cai os 18 m (~1,9 s) e bate no chão
      if (passoX - x >= PASSADA) {
        passoX -= PASSADA * Math.floor((passoX - x) / PASSADA);
        if (here) ctx.sfx('escrivao', 'passo', V(x, DECK.y, ESC.z), 0.35 + 0.65 * a);
      }
      if (!olhaSom && u >= 0.5 && u < 1) {
        olhaSom = true;
        if (here) ctx.sfx('escrivao', 'olha', lantern.position);
        graoEm = t + Math.sqrt((2 * DECK.y) / 9.8);
      }
      if (x < ESC.xOut) {
        fase = 'foi';
        scribe.setAlpha(0);
        lantern.visible = false;
        contra.visible = false;
        lantLight.intensity = 0;
        // (narrador, §214, havia aqui «Nem parou.»; saiu na revisão de continuidade, §220. 19/12, a regra de reação nas cenas de personagem: volta
        // um pensamento, só para quem OLHOU a travessia; sem ter olhado, a sala fica calada)
        if (here && viuTravessia) ctx.say([{ who: 'thought', text: T('Não esperou.', "Didn't wait.", 'No esperó.') }], { block: false });
      }
    }
    if (graoEm > 0 && t >= graoEm) {
      graoEm = -1;
      if (here) ctx.sfx('escrivao', 'grao', V(-0.9, 0.05, -0.7)); // (perto dos balaústres que caíram antes, embaixo do vão remendado)
    }
    // (fora da travessia ele não aparece: nada de animar o esqueleto e o pano dele a cada quadro, que pesa no celular)
  });

  const estado = () => ({ fase, x: +scribe.group.position.x.toFixed(2), folha: !interactables[0].enabled() });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__sempre = estado;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__sempreRig = scribe.group;

  // ══ O CHÃO DE QUEM ANDA ══
  const naES = (x: number, z: number) => x >= ES.x0 && z > ES.zFoot && z < ES.zTop;
  const naXS = (x: number, z: number) => x <= XS.xFoot && x >= XS.xTop && z > XS.z0 && z < XS.z1;
  const groundY = (x: number, z: number, pes?: number) => {
    if (CAP6 && pes !== undefined && naEscada(x, z, pes)) return degrau(x, z, pes)!; // (a escada de serviço, uma volta inteira por cima da sala)
    if (x > EL.x0 && x < EL.x1 && z > EL.z0) return GAL; // (o patamar e o vão da entrada)
    if (x < XL.x1 && z > XL.z0 - 0.5 && z < XL.z1) return GAL; // (o patamar e o vão da porta)
    if (naES(x, z)) return Math.ceil(((z - ES.zFoot) / (ES.zTop - ES.zFoot)) * ES.n - 1e-6) * (GAL / ES.n);
    if (naXS(x, z)) return Math.ceil(((XS.xFoot - x) / (XS.xFoot - XS.xTop)) * XS.n - 1e-6) * (GAL / XS.n);
    return 0;
  };
  const sobe = (pes: number, p: { x: number; z: number } = ctx.player.pos) => naEscada(p.x, p.z, pes) || (pes > GAL + 0.1 && Math.hypot(p.x - C.x, p.z - C.z) < RR && !noPatamar(p.x, p.z, pes));
  if (portao) interactables.push((portao as Portao).trinco);
  const palavras = CAP6 ? [palavraDoPortao(ctx, 'poco', 'pe'), palavraDoPortao(ctx, 'poco', 'alto')] : [];
  const surfaceAt = (x: number, z: number): Surface => (Math.hypot(x - C.x, z - C.z) < 1.25 ? 'wet' : 'stone');
  const inBoca = (p: THREE.Vector3, r: number) => p.y > BASE + r && p.z > -1 && p.x > X0 + r && p.x < DECK.xa - r;

  return {
    chapter: 3,
    eco: true,
    name: 'Sempre Embaixo da Luz', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Tudo acaba aqui embaixo.', 'It all ends up down here.', 'Todo acaba aquí abajo.'), // (narrador, §214: o lugar e o clima, com o humor seco; a água, a luz e os pedaços da ponte caem aqui, e ele também.)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: GAL,
    exitDy: GAL,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[C.x, C.z]],
    // (o furo do meio da face 5; o caderno pede um retângulo por andar: a caixa toda)
    start: new THREE.Vector3(enAt, GAL, Z1 - 1.2),
    startYaw: 0,
    // (longe: a ponte, 18 m acima, ainda lê; o alto do poço some no azul, e a moeda de céu não tem névoa)
    fog: { color: '#0a0f18', near: 9, far: 46 },
    ambient: { color: 0x7e8eb4, intensity: 1.92 }, // (§268)
    boxes: [...boxes, ...kit.boxes, box(DECK.xb, DECK.y - 0.62, DECK.z - DECK.hw, DECK.xa, DECK.y + 1.16, DECK.z + DECK.hw)],
    // (o som do lugar, §214: o poço alto devolve tudo do teto, 24 m acima, ida e volta em 0,14 s, e a cauda é a mais longa do capítulo; a pedra
    // seca de cima deixa o eco claro, a água de baixo o abafa um pouco; o ar do poço um fio acima do da fenda; as gotas do furo são da sala
    // (`gotasBatem`), e as de fundo, raras, quase sempre longe, escorrendo na rocha lá em cima; o ar desce pelo furo, mais forte embaixo dele)
    ambience: {
      size: 1,
      quiet: true,
      wind: (x, z) => 0.12 + 0.4 * Math.max(0, 1 - Math.hypot(x - C.x, z - C.z) / 3),
      quarto: { shaft: 0.85, shaftT: 0.14, sizeK: 1.15, nearK: 0.8, verbLP: 6000, windTone: 1.3, dripBase: 0.05, dripFar: 0.85, dripEvery: [3, 9] },
    },
    // (a área calma, diante do banco: se um dia vier a pergunta do dado daqui, q18 da planta, é aqui)
    calm: (x, z) => z < BANCO.z + 1.6 && Math.abs(x) < 2.2,
    seguinte(t) {
      fechada = !t;
      door.setOpen(fechada ? 0 : 1);
    },
    ...(CAP6
      ? {
          nao: true,
          minha: naEscada,
          riscaveis: () => palavras.map((f) => f()),
          links: [{ id: 'escada3', at: { x: -4.8, z: -3.1, dx: 0, dz: 0 }, y: GAL, own: true, vertical: true, aberta: () => ctx.flag('escada3'), se: 'escada3' as const }],
        }
      : {}),
    surfaceAt,
    rects: (pes?: number) => {
      if (portao && pes !== undefined && sobe(pes)) return [...portao.rects(), ...(pilar ? [pilar] : [])]; // (na escada, só o portão e o pilar dele: a beira e a parede são do `clampPlayer`; o resto da sala fica embaixo)
      return [...rects, ...(portao?.rects() ?? []), ...kit.rects, ...entrance.rects(), ...door.rects(!fechada)];
    },
    clampPlayer(p) {
      if (portao && sobe(ctx.feetY(), p)) {
        [p.x, p.z] = prende(p.x, p.z, ctx.feetY());
        return;
      }
      const dx = p.x - C.x;
      const dz = p.z - C.z;
      const d = Math.hypot(dx, dz);
      const lim = p.y > 2.1 ? R - 0.32 : R - 0.12 - 0.32; // (no chão, o rodapé sai 12 cm do tambor; nos patamares e nas escadas ele fica embaixo. `p` são os olhos)
      if (d <= lim) return;
      if (Math.abs(p.x - enAt) < 1.5 && p.z > 0.5) return; // (o vão da entrada: as paredes dele seguram)
      if (Math.abs(p.z - exAt) < 1.5 && p.x < -3.5) return; // (o vão da porta)
      p.x = C.x + (dx * lim) / d;
      p.z = C.z + (dz * lim) / d;
    },
    clampDie(p, vel, e, Rd) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - 0.4 - Rd) b('y', H - 0.4 - Rd, -1);
      if (inBoca(p, Rd)) {
        // (na boca, acima do tambor: as faces dela e a ponte; nada de ir para a fenda)
        if (p.z > 2.5 - Rd) b('z', 2.5 - Rd, -1);
        return;
      }
      const dx = p.x - C.x;
      const dz = p.z - C.z;
      const d = Math.hypot(dx, dz);
      const lim = (CAP6 && p.y > BASE + 0.2 ? RR - 0.1 : R - 0.12) - Rd; // (com a volta do NÃO, o dado anda na escada do alto, onde a rocha recua)
      if (d > lim) {
        p.x = C.x + (dx * lim) / d;
        p.z = C.z + (dz * lim) / d;
        const vn = (vel.x * dx + vel.z * dz) / d;
        if (vn > 0) {
          vel.x -= (1 + e) * vn * (dx / d);
          vel.z -= (1 + e) * vn * (dz / d);
        }
      }
    },
    groundY,
    dieFloor: (x, z) => {
      if (Math.hypot(x - C.x, z - C.z) > R + 0.1) return BASE; // (em cima do enchimento da boca)
      return groundY(x, z);
    },
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    skip() {
      // (o salvo: as salas de trás voltam abertas; aqui, a cena dele já vista)
      fase = 'foi';
    },
    isSolved: () => true,
    dispose() {},
  };
}

