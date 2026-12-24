// CAPÍTULO 4 · SALA 5 · ONDE A ÁGUA CAI (o RESPIRO 1 do capítulo, sem puzzle; docs/cap4/planta.md §4, §5, §6 e §7; DESIGN.md §249). Publicada em 23/12.
// O LUGAR DE PARAR E OLHAR. O templo atravessava aqui um ABISMO da caverna por uma ponte em arco; o meio da ponte caiu, e uma coluna do pórtico
// de lá tombou e ficou atravessada no vão: é por ela que se passa. Do outro lado, o pórtico (uma coluna de pé, o toco da que caiu) e a porta para
// a s6. À esquerda de quem atravessa, a ÁGUA sai de uma FENDA alta na rocha, bate no alto partido de uma parede do templo e cai 25 m até o RIO,
// que corre lá embaixo de oeste para leste e some por um ARCO na rocha (o caminho da água: o arco → o canal da cidade, s10, rio abaixo; lá longe,
// um resto de luz quente). Do teto, 16 m acima da ponte, desce o FEIXE do 1º furo da face 6 (o poço tem 66 m), atravessa o vapor que sobe da
// queda e passa a um braço da ponte. A cachoeira brilha no MESMO tom frio do feixe: a água traz a luz que desce por dentro da pedra (HISTORIA.md
// B12, docs/cap4/textos.md §10: a 1ª «coincidência» da estrela; nada a diz).
// O CAMINHO DO OLHO: da entrada, a ponte é a linha que leva ao pórtico de lá (o fogo da porta); à esquerda, a queda e o feixe; embaixo, o rio
// verde; à direita, lá no fundo, o arco com a luz quente.
// O ORÇAMENTO (planta §7): o respiro 1; o FURO 1 (E) da face 6 (`skyHoles`); a FOLHA p35, no caminho (`PAGE`, ela aparece quando o narrador a
// escrever em story/herpages.ts); o achado de MEDO (`LUGAR_MEDO`: a palavra talhada na face do marco oeste da cabeceira norte da ponte, de
// frente para quem atravessa, a 1,3–1,6 m; e o dado diz MEDO no meio da coluna; narrador, docs/cap4/textos.md §11).
// A QUEDA NO ABISMO: só se cai da coluna (as bordas têm mureta, os tabuleiros têm parapeito); quem cai vê o começo da queda, o ESCURO, e volta à
// cabeceira da ponte (`ctx.blackout` + `ctx.toEntrance`, como os poços do capítulo 2).
// A PLANTA DA SALA (o mapa, o «onde estou» do motor): o 0 é a PONTE (-66); o abismo desce 24 m e o teto fica 16 m acima. Tudo o que desce abaixo
// de -8 é `noPlan` (a caixa da sala no motor vai só até ali): o jogador que cai fica nela até o escuro, numa rede invisível a -8 (`REDE`).
import * as THREE from 'three';
import { buildDoor, buildEntrance, DW, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, masonry, reliefMat, ST, stoneBox } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { holeRim } from '../skyhole';
import { c4Mats, caixaM, entulho, malhaTeto, pilastra, solido, tetoRocha, topoPartido, uvCilindro, uvMetros, aguaDeitada } from './c4kit';
import { criaLuzFria, corLiquido } from '../luzfria';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import { aguaQual, borrifo, cachoeira, gotejo, superficie, vapor, type Superficie } from '../agua';
import { fineDust, lightShaft } from '../fx';
import type { Box, Ctx, Interactable, Rect, Room, Surface } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── as medidas (locais: x para o leste, z negativo para o norte, o 0 no meio da parede sul; no mundo x = 14,75 + x, y = 2 + z, o giro 'N' da
// planta, src/scene/planta_cap4.json; y 0 = a ponte, -66 no mundo) ──
const X0 = -6.75;
const X1 = 6.75;
const Z0 = -30;
const Z1 = 0;
const TETO = 16; // (-50)
const RIO_Y = -24; // (-90)
const BX = 0.75; // o eixo da ponte (a x da entrada: a planta põe a entrada em 15,5)
const BS = -6; // a borda de cá (o fim do patamar sul)
const BN = -21; // a borda de lá
const DECK = { x0: BX - 1.2, x1: BX + 1.2, sEnd: -9.6, nEnd: -16.2 }; // os dois tabuleiros que sobraram da ponte do templo
const PAR = { t: 0.26, f: 0.31 }; // o parapeito dos tabuleiros (a espessura, a fiada: duas fiadas = 0,62 m)
const COL = { r: 0.68, top: 0.06, z0: -8.9, z1: -16.9 }; // a coluna tombada (o raio, o alto dela, as pontas)
const COL_Y = COL.top - COL.r; // (o eixo)
const RIO = { z0: -20.7, z1: -6.3 }; // o rio, lá embaixo: toma o fundo inteiro do abismo e corre de oeste para leste (de cima, 24 m acima, o fundo só se vê olhando quase a prumo, da beira da coluna ou da ponta quebrada de um tabuleiro: ele tem de ser largo e claro para se ler)
const QUEDA = { z: -12.4, fendaY: 8.8, crista: 1.6 }; // a fenda alta, o alto partido da parede do templo (onde a queda grande começa)
const PQ = { x1: X0 + 0.8, z0: -16.2, z1: -8.6 }; // a parede quebrada do templo, encostada na rocha do oeste
const ARCO = { z: -15.2, w: 3.8, h: 3.6 }; // o arco por onde o rio vai embora (parede leste, embaixo)
const FURO = new THREE.Vector3(0.75, TETO, -19.5); // o 1º furo da face 6: (15,5; -17,5) no mundo
const FURO_R = 0.62; // (o maior furo do capítulo: o céu fica menor a cada um)
const IMPACTO = new THREE.Vector3(-3.8, RIO_Y, -14.0); // onde o feixe bate (no rio, junto do pé da queda)
const PORTA_Z = -24; // a porta da s6 (parede leste)
const PORTAL = { h: 4.6, meia: 2.6 }; // a cantaria em volta da entrada e da porta (o resto é rocha)
const YCUT = -8; // (abaixo disto, tudo é `noPlan`)
const REDE = -8; // (o chão de quem caiu, até o escuro)
const PORTICO = { z: -24.8, xToco: -2.6, xPe: 4.1, r: 0.66, alto: 8.4 }; // o pórtico de lá: o toco da coluna que caiu e a que ficou
const FOLHA = { x: 2.0, z: -22.7 };
const PAGE = 'p35'; // (a folha no caminho, C4.2: o texto é do narrador; ela só aparece quando existir em story/herpages.ts)
// (o lugar do achado de MEDO: a face sul do marco oeste da cabeceira norte; o meio da face, a normal)
export const LUGAR_MEDO = { x: DECK.x0 + 0.18, y: 1.45, z: BN + 0.2 + 0.2, n: [0, 0, 1] as const };
const FRIO = 0xc8ead8; // o tom frio do feixe E da cachoeira (a coincidência)
const FRIO_LUZ = 0xbcdcd0;

// a superfície de baixo da ponte do templo em arco (o intradorso de 15 m, de penhasco a penhasco): a altura em z
const intradorso = (z: number) => -8.56 + Math.sqrt(Math.max(0, 7.66 * 7.66 - (z + 13.5) * (z + 13.5)));

let molhadoMat: THREE.MeshLambertMaterial | null = null;

export function buildC4OndeAAguaCai(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch(); // o que fica na planta (acima de -8)
  const BF = new Batch(); // o fundo do abismo (`noPlan`)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // (no celular e nas qualidades média e baixa: menos gotículas no feixe e menos tufos de vapor; a sala é alta e o vapor é grande na tela)
  const AQ = aguaQual();
  const leve = AQ.coarse || AQ.q !== 'alta' ? 0.6 : 1;
  // a cantaria molhada do templo (a parede da queda, o arco do rio)
  molhadoMat ??= reliefMat(masonry({ rows: [22, 32], blocks: [40, 76], seed: 4511, theme: 'troca', tint: 0.74, cracks: 0.55, streaks: 4, wet: 1 }), 3);
  const molhado = molhadoMat;

  // ══ A ENTRADA E A PORTA: um portal de cantaria em cada uma, embutido na rocha ══
  const entFr = { ...entryFrame('F', BX, X0, X1, Z0, Z1), a: -PORTAL.meia, b: PORTAL.meia };
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: 0, h: PORTAL.h, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entFr });
  const doorFr = { ...doorFrame('R', PORTA_Z, X0, X1, Z0, Z1), a: -PORTAL.meia, b: PORTAL.meia };
  const comS6 = !!planPlace('Por Cima das Casas'); // i18n-ok (chave da planta: sem a s6, o corredor da porta acaba numa parede)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: PORTAL.h, lamps: 1, connected: comS6, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFr });
  door.setOpen(1); // (respiro: a porta fica aberta)
  // as pilastras e a cornija de cada portal (a cantaria do templo dentro da rocha)
  for (const s of [-1, 1]) {
    pilastra(B, M, BX + s * (PORTAL.meia - 0.32), Z1, 0, -1, PORTAL.h - 0.3, { boxes });
    pilastra(B, M, X1, PORTA_Z + s * (PORTAL.meia - 0.32), -1, 0, PORTAL.h - 0.3, { boxes });
  }
  B.stone(2 * PORTAL.meia + 0.3, 0.32, 0.36, M.dressed, BX, PORTAL.h - 0.14, Z1 - 0.16);
  B.stone(0.36, 0.32, 2 * PORTAL.meia + 0.3, M.dressed, X1 - 0.16, PORTAL.h - 0.14, PORTA_Z);

  // ══ OS PATAMARES (as duas bordas do abismo): o chão de lajes do templo, a cinta de cantaria embaixo da beirada e a mureta ══
  kit.add(floorPlane(X0, X1, BS, Z1, 0, M.slabs, 2 * ST));
  kit.add(floorPlane(X0, X1, Z0, BN, 0, M.slabs, 2 * ST));
  boxes.push({ min: V(X0, YCUT, BS), max: V(X1, 0, Z1) }, { min: V(X0, YCUT, Z0), max: V(X1, 0, BN) });
  for (const [z, s] of [[BS, -1], [BN, 1]] as const) {
    // a cinta (o muro de arrimo do terraço do templo, 1,8 m embaixo da beirada), cortada onde a ponte nasce
    for (const [a, b] of [[X0, DECK.x0], [DECK.x1, X1]]) {
      B.stone(b - a, 1.8, 0.42, M.dressed, (a + b) / 2, -0.9 - 0.01, z + s * 0.21);
      boxes.push({ min: V(a, -1.81, Math.min(z, z + s * 0.42)), max: V(b, 0, Math.max(z, z + s * 0.42)) });
    }
    // a mureta (0,62 m; umas pedras mais baixas, nenhuma faltando: nada de vão para a beirada)
    let k = s > 0 ? 7 : 3;
    const zm = z - s * 0.2; // (em cima da beirada, do lado do patamar)
    for (const [a, b] of [[X0, DECK.x0], [DECK.x1, X1]]) {
      const n = Math.max(1, Math.round((b - a) / 0.72));
      const w = (b - a) / n;
      for (let i = 0; i < n; i++) {
        k++;
        const hh = k % 5 === 1 ? 0.4 : 0.62;
        const m = new THREE.Mesh(caixaM(w - 0.03, hh, 0.4, k), M.dressed);
        m.position.set(a + (i + 0.5) * w, hh / 2, zm);
        m.rotation.y = Math.sin(k * 1.7) * 0.03;
        B.add(m);
      }
      rects.push([a, zm - 0.2, b, zm + 0.2]);
      boxes.push({ min: V(a, 0, zm - 0.2), max: V(b, 0.62, zm + 0.2) });
    }
  }

  // ══ A PONTE DO TEMPLO: os dois tabuleiros que sobraram (o arco quebrado embaixo de cada um), o parapeito e os marcos da cabeceira ══
  {
    // o perfil de um tabuleiro com o arco embaixo (u = -z, v = y), extrudado na largura (x)
    const tabuleiro = (zCliff: number, zEnd: number, jag: [number, number][]) => {
      const dir = Math.sign(zEnd - zCliff); // (-1: o sul vai para o norte)
      const pts: [number, number][] = [];
      pts.push([zCliff - dir * 0.3, -0.04], [zEnd - dir * 0.25, -0.04]);
      for (const p of jag) pts.push(p);
      const zLast = jag[jag.length - 1][0];
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const z = zLast + ((zCliff - zLast) * i) / n;
        pts.push([z, intradorso(z)]);
      }
      pts.push([zCliff - dir * 0.3, intradorso(zCliff) - 0.2]);
      const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: DECK.x1 - DECK.x0, bevelEnabled: false, curveSegments: 1 });
      g.rotateY(Math.PI / 2);
      g.translate(DECK.x0, 0, 0);
      g.computeVertexNormals();
      B.add(new THREE.Mesh(uvMetros(g, zCliff), M.dressed));
    };
    tabuleiro(BS, DECK.sEnd, [[DECK.sEnd, -0.32], [DECK.sEnd + 0.22, -0.78], [DECK.sEnd - 0.12, -1.22], [DECK.sEnd + 0.18, intradorso(DECK.sEnd + 0.18)]]);
    tabuleiro(BN, DECK.nEnd, [[DECK.nEnd, -0.38], [DECK.nEnd - 0.24, -0.84], [DECK.nEnd + 0.1, -1.18], [DECK.nEnd - 0.15, intradorso(DECK.nEnd - 0.15)]]);
    kit.add(floorPlane(DECK.x0, DECK.x1, DECK.sEnd + 0.25, BS, 0, M.slabs, 2 * ST));
    kit.add(floorPlane(DECK.x0, DECK.x1, BN, DECK.nEnd - 0.25, 0, M.slabs, 2 * ST));
    boxes.push({ min: V(DECK.x0, -2, DECK.sEnd), max: V(DECK.x1, 0, BS) }, { min: V(DECK.x0, -2, BN), max: V(DECK.x1, 0, DECK.nEnd) });
    // o PARAPEITO: duas fiadas, uma só perto da quebra; acaba a 0,6 m da quebra (a pedra da ponta caiu com o resto)
    const parapeito = (za: number, zb: number, quebraEmA: boolean) => {
      for (const x of [DECK.x0 + PAR.t / 2, DECK.x1 - PAR.t / 2]) {
        topoPartido(B, M.dressed, { eixo: 'z', a0: za, a1: zb, c: x, prof: PAR.t, y0: 0, fiada: PAR.f, bloco: 0.8, alto: (t) => ((quebraEmA ? t < 0.2 : t > 0.8) ? 1 : 2) });
        rects.push([x - PAR.t / 2, za, x + PAR.t / 2, zb]);
        boxes.push({ min: V(x - PAR.t / 2, 0, za), max: V(x + PAR.t / 2, 2 * PAR.f, zb) });
      }
    };
    parapeito(DECK.sEnd + 0.6, BS - 0.4, true);
    parapeito(BN + 0.4, DECK.nEnd - 0.6, false);
    // os MARCOS da cabeceira (as estelas do portão da ponte, 1,9 m): dois de cada lado do abismo. O da cabeceira norte do oeste, de frente para
    // quem atravessa, é o LUGAR_MEDO (a palavra MEDO talhada; o achado, mais abaixo)
    for (const z of [BS - 0.2, BN + 0.2])
      for (const x of [DECK.x0 + 0.18, DECK.x1 - 0.18]) {
        const mc = new THREE.Mesh(caixaM(0.4, 1.9, 0.4, x * 3 + z), M.dressed);
        mc.position.set(x, 0.95, z);
        B.add(mc);
        B.stone(0.5, 0.14, 0.5, M.dressed, x, 1.97, z);
        B.stone(0.48, 0.12, 0.48, M.dressed, x, 0.06, z);
        rects.push([x - 0.22, z - 0.22, x + 0.22, z + 0.22]);
        boxes.push({ min: V(x - 0.25, 0, z - 0.25), max: V(x + 0.25, 2.04, z + 0.25) });
        kit.contact(x, z, 0.9, 0.9);
      }
  }

  // ══ A COLUNA TOMBADA: seis tambores (um pouco desencontrados: ela caiu inteira e assentou), as pontas afundadas nos dois tabuleiros ══
  {
    const N = 6;
    const len = (COL.z0 - COL.z1) / N;
    for (let i = 0; i < N; i++) {
      const g = uvCilindro(new THREE.CylinderGeometry(COL.r, COL.r, len - 0.03, 18, 1), COL.r, len, 4520 + i);
      g.rotateX(Math.PI / 2);
      g.rotateZ(Math.sin(i * 2.3) * 0.5);
      const m = new THREE.Mesh(g, M.dressed);
      m.position.set(BX + Math.sin(i * 1.9) * 0.02, COL_Y + Math.sin(i * 3.1) * 0.01, COL.z0 - (i + 0.5) * len);
      B.add(m);
    }
    // a junta entre um tambor e o outro (um anel um dedo mais fundo) e as lascas da quebra nas pontas
    for (let i = 1; i < N; i++) {
      const g = new THREE.CylinderGeometry(COL.r - 0.05, COL.r - 0.05, 0.05, 18, 1);
      g.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(g, M.dark);
      m.position.set(BX, COL_Y, COL.z0 - i * len);
      B.add(m);
    }
    // as lascas da quebra nos cantos dos tabuleiros, dos dois lados da coluna (o jogador não pisa ali: a beira da quebra fica de fora, `QUINAS`)
    for (const [x0, z0, x1, z1, sd] of [
      [DECK.x0 + 0.08, DECK.sEnd + 0.12, BX - COL.r - 0.04, DECK.sEnd + 0.5, 4531],
      [BX + COL.r + 0.04, DECK.sEnd + 0.12, DECK.x1 - 0.08, DECK.sEnd + 0.5, 4532],
      [DECK.x0 + 0.08, DECK.nEnd - 0.5, BX - COL.r - 0.04, DECK.nEnd - 0.12, 4533],
      [BX + COL.r + 0.04, DECK.nEnd - 0.5, DECK.x1 - 0.08, DECK.nEnd - 0.12, 4534],
    ] as const) {
      entulho(B, M.dressed, sd, x0, z0, x1, z1, 3);
      boxes.push({ min: V(x0 - 0.2, 0, z0 - 0.2), max: V(x1 + 0.2, 0.24, z1 + 0.2) });
    }
    boxes.push({ min: V(BX - COL.r, COL_Y - COL.r, COL.z1), max: V(BX + COL.r, COL.top - 0.02, COL.z0) });
    kit.contact(BX, COL.z0 + 0.3, 1.8, 0.8);
    kit.contact(BX, COL.z1 - 0.3, 1.8, 0.8);
  }

  // ══ O PÓRTICO DE LÁ: a coluna que ficou de pé (sem o que ela segurava) e o TOCO da que caiu, quebrado a 1,3 m ══
  {
    const P = PORTICO;
    for (const [x, inteira] of [[P.xToco, false], [P.xPe, true]] as const) {
      B.stone(1.75, 0.3, 1.75, M.dressed, x, 0.15, P.z); // o plinto
      const toro = new THREE.Mesh(uvCilindro(new THREE.CylinderGeometry(P.r + 0.1, P.r + 0.16, 0.2, 18), P.r + 0.12, 0.2), M.dressed);
      toro.position.set(x, 0.4, P.z);
      B.add(toro);
      const h = inteira ? P.alto - 0.5 - 0.62 : 1.3 - 0.5;
      const fuste = new THREE.Mesh(uvCilindro(new THREE.CylinderGeometry(P.r - (inteira ? 0.05 : 0.01), P.r, h, 18), P.r, h, x), M.dressed);
      fuste.position.set(x, 0.5 + h / 2, P.z);
      B.add(fuste);
      if (inteira) {
        const eq = new THREE.Mesh(new THREE.CylinderGeometry(P.r + 0.3, P.r - 0.04, 0.34, 18), M.dressed);
        eq.position.set(x, P.alto - 0.62 + 0.17, P.z);
        B.add(eq);
        B.stone(1.7, 0.28, 1.7, M.dressed, x, P.alto - 0.14, P.z); // o ábaco (não segura nada: a arquitrave caiu)
      } else {
        // a quebra: lascas em degrau no alto do toco
        for (const [dx, dz, hh, w] of [[-0.22, 0.12, 0.32, 0.5], [0.2, -0.18, 0.18, 0.46], [0.05, 0.28, 0.1, 0.4]] as const) {
          const m = new THREE.Mesh(caixaM(w, hh, w * 0.8, dx * 9), M.dressed);
          m.position.set(x + dx, 1.3 + hh / 2 - 0.02, P.z + dz);
          m.rotation.set(0.1, dx * 4, -0.08);
          B.add(m);
        }
        entulho(B, M.dressed, 4541, x - 1.6, P.z - 0.4, x - 0.9, P.z + 1.2, 5);
      }
      rects.push([x - 0.9, P.z - 0.9, x + 0.9, P.z + 0.9]);
      boxes.push({ min: V(x - 0.88, 0, P.z - 0.88), max: V(x + 0.88, 0.5, P.z + 0.88) }, { min: V(x - P.r, 0, P.z - P.r), max: V(x + P.r, inteira ? P.alto : 1.62, P.z + P.r) });
      kit.contact(x, P.z, 2.6, 2.6);
    }
    // o muro do fundo do pórtico: a cantaria até 2,4 m e, em cima, o que sobrou em degraus
    solido(B, M.dressed, boxes, rects, X0, 0, Z0, X1, 2.4, Z0 + 0.5);
    topoPartido(B, M.dressed, { eixo: 'x', a0: X0, a1: X1, c: Z0 + 0.25, prof: 0.5, y0: 2.4, fiada: 0.45, bloco: 1.0, alto: (t) => Math.max(0, 4 * Math.abs(Math.sin(t * 5.1 + 0.6)) - (t > 0.35 && t < 0.62 ? 3 : 0)) });
    boxes.push({ min: V(X0, 2.4, Z0), max: V(X1, 4.2, Z0 + 0.5) });
  }

  // ══ A ROCHA: as paredes do abismo e dos patamares (folhas deformadas, a rocha do capítulo), o teto com o furo, o fundo com as margens ══
  const fenda = (p: THREE.Vector3) => Math.abs(p.z - QUEDA.z) < 0.7 && Math.abs(p.y - (QUEDA.fendaY + 0.25)) < 0.75 && p.x < X0 + 0.6;
  const perto = (a: number, b: number, d: number) => Math.min(1, Math.max(0, (Math.abs(a - b) - d) / 0.8));
  {
    const X = V(1, 0, 0);
    const Y = V(0, 1, 0);
    const mZ = V(0, 0, -1);
    const up: THREE.BufferGeometry[] = [];
    const dn: THREE.BufferGeometry[] = [];
    const parede = { cell: 0.85, amp: 0.3, freq: 0.45 };
    // (o oeste: a fenda alta de onde a água sai; a rocha fica rente em volta dela, para os cristais e a boca assentarem)
    const pinOeste = (s: number, t: number, y0: number) => Math.min(1, perto(Z1 - s, QUEDA.z, 1.2) + perto(y0 + t, QUEDA.fendaY + 0.3, 1.4));
    up.push(rockSheet({ origin: V(X0, YCUT, Z1), u: mZ, v: Y, lu: Z1 - Z0, lv: TETO + 0.5 - YCUT, ...parede, seed: 4551, skip: fenda, pin: (s, t) => pinOeste(s, t, YCUT) }));
    dn.push(rockSheet({ origin: V(X0, RIO_Y - 0.6, BS), u: mZ, v: Y, lu: BS - BN, lv: YCUT - RIO_Y + 0.8, ...parede, seed: 4552 }));
    // (o leste: o portal da porta; um fio do líquido desce da racha até o rio, em z -9,8: a rocha fica rente ali)
    const pinLeste = (s: number, t: number, y0: number) => {
      const z = Z1 - s;
      const y = y0 + t;
      const portal = Math.abs(z - PORTA_Z) < PORTAL.meia + 0.9 && y < PORTAL.h + 0.9 ? Math.min(1, Math.max(0, Math.max(Math.abs(z - PORTA_Z) - PORTAL.meia, y - PORTAL.h) / 0.9)) : 1;
      return Math.min(portal, perto(z, -9.8, 0.5));
    };
    up.push(rockSheet({ origin: V(X1, YCUT, Z1), u: mZ, v: Y, lu: Z1 - Z0, lv: TETO + 0.5 - YCUT, ...parede, seed: 4553, flip: true, pin: (s, t) => pinLeste(s, t, YCUT), skip: (p) => Math.abs(p.z - PORTA_Z) < PORTAL.meia - 0.05 && p.y < PORTAL.h - 0.05 && p.y > -0.2 }));
    dn.push(rockSheet({ origin: V(X1, RIO_Y - 0.6, BS), u: mZ, v: Y, lu: BS - BN, lv: YCUT - RIO_Y + 0.8, ...parede, seed: 4554, flip: true, pin: (s, t) => pinLeste(s, t, RIO_Y - 0.6), skip: (p) => Math.abs(p.z - ARCO.z) < ARCO.w / 2 && p.y < RIO_Y + ARCO.h }));
    // (o sul, com o portal da entrada; o norte, atrás do muro do pórtico, com a racha de onde o líquido desce)
    const pinSul = (s: number, t: number) => {
      const x = X0 + s;
      const y = -0.3 + t;
      return Math.abs(x - BX) < PORTAL.meia + 0.9 && y < PORTAL.h + 0.9 ? Math.min(1, Math.max(0, Math.max(Math.abs(x - BX) - PORTAL.meia, y - PORTAL.h) / 0.9)) : 1;
    };
    up.push(rockSheet({ origin: V(X0, -0.3, Z1), u: X, v: Y, lu: X1 - X0, lv: TETO + 0.8, ...parede, seed: 4555, flip: true, pin: pinSul, skip: (p) => Math.abs(p.x - BX) < PORTAL.meia - 0.05 && p.y < PORTAL.h - 0.05 }));
    up.push(rockSheet({ origin: V(X0, -0.3, Z0), u: X, v: Y, lu: X1 - X0, lv: TETO + 0.8, ...parede, seed: 4556 }));
    // as faces das duas bordas, viradas para o abismo (embaixo da cinta de cantaria)
    const face = (z: number, flip: boolean, seed: number) => {
      up.push(rockSheet({ origin: V(X0, YCUT, z), u: X, v: Y, lu: X1 - X0, lv: -1.8 - YCUT + 0.1, cell: 0.7, amp: 0.28, freq: 0.55, seed, flip, pin: (_s, t) => Math.min(1, (-1.7 - YCUT - t) / 1.0) }));
      dn.push(rockSheet({ origin: V(X0, RIO_Y - 0.6, z), u: X, v: Y, lu: X1 - X0, lv: YCUT - RIO_Y + 0.8, cell: 0.8, amp: 0.3, freq: 0.5, seed: seed + 1, flip }));
    };
    face(BS - 0.25, true, 4557);
    face(BN + 0.25, false, 4559);
    kit.add(mergeInto(up, M.rock));
    const fundoParedes = mergeInto(dn, M.rock);
    fundoParedes.userData.noPlan = true;
    kit.add(fundoParedes);
    // o FUNDO: as margens do rio (a rocha molhada com o veio frio), que sobem para as paredes
    const fundo = rockSheet({
      origin: V(X0, RIO_Y - 0.45, BS - 0.2),
      u: X,
      v: mZ,
      lu: X1 - X0 + 1.6,
      lv: BS - BN - 0.4,
      cell: 0.6,
      amp: 0.2,
      freq: 0.8,
      seed: 4561,
      bulge: (_s, t) => {
        const z = BS - 0.2 - t;
        return z > RIO.z1 ? (z - RIO.z1) * 0.55 + 0.25 : z < RIO.z0 ? (RIO.z0 - z) * 0.8 + 0.25 : 0;
      },
    });
    const pedras: THREE.BufferGeometry[] = [fundo];
    for (const [x, z, w, h, s] of [[-1.4, -12.2, 1.3, 1.0, 1], [3.6, -17.1, 1.5, 1.1, 2], [5.2, -12.4, 1.1, 0.8, 3], [-5.6, -17.3, 1.9, 1.6, 4], [-0.6, -17.5, 1.0, 0.8, 5]] as const)
      pedras.push(rockMass({ x, y: RIO_Y + h / 2 - 0.45, z, w, h, d: w * 0.9, seed: 4562 + s, amp: 0.15, round: 0.5, cell: 0.3 }));
    const fm = mergeInto(pedras, M.rockVein);
    fm.userData.noPlan = true;
    kit.add(fm);
    // atrás da fenda: o escuro
    const negro = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 1.5), M.dark);
    negro.position.set(X0 - 0.3, QUEDA.fendaY + 0.25, QUEDA.z);
    negro.userData.noPlan = true;
    kit.group.add(negro);
  }
  // O TETO: a rocha em saliências, rente em volta do furo (o aro de pedra lavrada diz «isto é um furo»)
  {
    const teto = tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: TETO, seed: 4571, sobe: 3.2, borda: 2.2, cell: 0.6, fixos: [[FURO.x, FURO.z, 2.4]], furos: [[FURO.x, FURO.z, FURO_R]] });
    kit.group.add(malhaTeto(teto, M.rockTeto));
    holeRim(kit, FURO.x, FURO.z, TETO, FURO_R);
  }

  // ══ A PAREDE QUEBRADA DO TEMPLO (encostada na rocha do oeste) e a QUEDA por cima dela ══
  {
    const zc = (PQ.z0 + PQ.z1) / 2;
    BF.stone(PQ.x1 - X0, QUEDA.crista - (RIO_Y - 0.5), PQ.z1 - PQ.z0, molhado, (X0 + PQ.x1) / 2, (QUEDA.crista + RIO_Y - 0.5) / 2, zc);
    // o alto partido em DEGRAUS: mais baixo no meio, onde a água passa
    topoPartido(BF, molhado, {
      eixo: 'z',
      a0: PQ.z0,
      a1: PQ.z1,
      c: (X0 + PQ.x1) / 2,
      prof: PQ.x1 - X0,
      y0: QUEDA.crista,
      fiada: 0.5,
      bloco: 0.7,
      alto: (t) => {
        const d = Math.abs(PQ.z0 + t * (PQ.z1 - PQ.z0) - QUEDA.z);
        return d < 1.25 ? 0 : d < 1.9 ? 1 : d < 2.7 ? 2 : 4;
      },
    });
    // o resto de um pilar do templo encostado na rocha, em cima da ponta sul (a parede ia mais alto)
    BF.stone(0.9, 3.0, 0.9, molhado, X0 + 0.4, QUEDA.crista + 2.0 + 1.5, PQ.z1 - 0.5);
    BF.stone(1.0, 0.3, 1.0, molhado, X0 + 0.4, QUEDA.crista + 2.0 + 3.15, PQ.z1 - 0.5);
  }
  const beam = { from: FURO.clone(), to: IMPACTO.clone(), r: 1.1, color: FRIO };
  const corQueda = { dark: 0x16282c, mid: 0x5c7a7c, foamColor: 0xcadcdc, estrela: 1.1 }; // (§260: a água é água, clara; a luz da estrela desce nela em fios)
  // a queda de cima: da fenda até o alto partido (curta, estreita); a grande: do alto partido até o rio
  const alta = cachoeira(kit, { x: X0 + 0.12, y: QUEDA.fendaY, z: QUEDA.z, nx: 1, nz: 0, w: 0.95, wBot: 1.2, yBot: QUEDA.crista + 0.04, v0: 0.55, maxOut: 0.45, seed: 52, ...corQueda });
  const grande = cachoeira(kit, { x: PQ.x1 + 0.04, y: QUEDA.crista, z: QUEDA.z, nx: 1, nz: 0, w: 2.4, wBot: 4.0, yBot: RIO_Y, v0: 1.3, maxOut: 1.6, seed: 55, beam: { ...beam, k: 0.5 }, ...corQueda });
  for (const g of [alta.mesh, grande.mesh]) g.traverse((o) => (o.userData.noPlan = true));
  // A ÚNICA LUZ FRIA (a água que brilha: o verde-cobre, junto da queda; acende a parede partida, a rocha molhada e o flanco da coluna)
  kit.light(X0 + 2.0, -2.0, QUEDA.z, 0x58ba8a, 26).range = 12;

  // ══ O FURO E O FEIXE: o poço de 66 m (o que se vê dele: um tubo de rocha que sobe e a moeda de céu no fim), o feixe que desce inclinado, passa a
  // um braço da cabeceira norte, atravessa o vapor e bate no rio junto do pé da queda ══
  {
    const d = IMPACTO.clone().sub(FURO).normalize();
    const L = 6; // (o que se vê do poço: curto o bastante para a moeda de céu aparecer de cima do tabuleiro norte, que passa embaixo do furo)
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(FURO_R, FURO_R + 0.08, L, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x24221f, side: THREE.BackSide }));
    tubo.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().negate());
    tubo.position.copy(FURO).addScaledVector(d, -L / 2);
    tubo.userData.noPlan = true;
    tubo.userData.noCollide = true;
    kit.group.add(tubo);
    const ceu = new THREE.Mesh(new THREE.CircleGeometry(FURO_R + 0.04, 20), new THREE.MeshBasicMaterial({ color: 0xe6f2ec, fog: false }));
    ceu.quaternion.setFromUnitVectors(V(0, 0, 1), d);
    ceu.position.copy(FURO).addScaledVector(d, -L);
    ceu.userData.noPlan = true;
    ceu.userData.noCollide = true;
    kit.group.add(ceu);
    const a = FURO.clone().addScaledVector(d, 0.4);
    lightShaft(kit.group, a, IMPACTO, FURO_R * 0.75, 0.9, FRIO, 0.07); // (estreito: largo e forte, visto de lado, ele vira uma coluna cinza; quem diz «luz» são as gotículas e o vapor que clareia dentro dele)
    // as gotículas no feixe: poucas em cima (pó), muitas embaixo (o vapor da queda)
    fineDust(kit.group, a, new THREE.Vector3().lerpVectors(FURO, IMPACTO, 0.45), 0.6, 0.95, Math.round(120 * leve), 0xe8f4ee);
    fineDust(kit.group, new THREE.Vector3().lerpVectors(FURO, IMPACTO, 0.45), IMPACTO, 0.95, 1.3, Math.round(300 * leve), 0xf2fbf6);
    kit.light(IMPACTO.x + 0.4, RIO_Y + 1.8, IMPACTO.z, FRIO_LUZ, 34).range = 13; // (o feixe acende o rio, o pé da queda e as paredes de baixo)
    const meio = FURO.clone().addScaledVector(d, (TETO - 1.0) / -d.y);
    kit.light(meio.x - 0.2, 1.0, meio.z, FRIO_LUZ, 7).range = 5; // (na altura da ponte: o parapeito e a coluna pegam um fio de luz fria)
  }

  // ══ O ARCO DO RIO (parede leste, embaixo): por ali a água vai embora, para a cidade; lá longe, um resto de luz quente ══
  const cidade = kit.light(X1 + 2.6, RIO_Y + 1.7, ARCO.z, 0xffa860, 20);
  cidade.range = 9;
  {
    const yc = RIO_Y + ARCO.h - ARCO.w / 2;
    const NV = 9;
    for (let k = 0; k < NV; k++) {
      const ang = Math.PI - ((k + 0.5) / NV) * Math.PI;
      const v = stoneBox(0.6, 0.46, 0.62, molhado, 0, 0, 0);
      v.position.set(X1 - 0.12, yc + Math.sin(ang) * (ARCO.w / 2 + 0.23), ARCO.z + Math.cos(ang) * (ARCO.w / 2 + 0.23));
      v.rotation.x = -(ang - Math.PI / 2);
      BF.add(v);
    }
    for (const s of [-1, 1]) BF.stone(0.7, ARCO.h - ARCO.w / 2 + 0.6, 0.5, molhado, X1 - 0.12, RIO_Y - 0.6 + (ARCO.h - ARCO.w / 2 + 0.6) / 2, ARCO.z + s * (ARCO.w / 2 + 0.25));
    // o túnel (as paredes escuras) e, no fim, a curva por onde a luz vem
    // (§254: com a s10 na planta, o túnel vai só até a parede da praça, 1,5 m adiante: de lá em diante é a s10, que se vê por ele; sem a curva)
    const comS10 = !!planPlace('Os Que Ficaram'); // i18n-ok (chave da planta)
    const TUN = comS10 ? 1.5 : 3.4;
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(TUN, ARCO.h + 0.6, 0.3), M.rock);
      m.position.set(X1 + TUN / 2, RIO_Y - 0.3 + (ARCO.h + 0.6) / 2, ARCO.z + s * (ARCO.w / 2 + 0.15));
      m.userData.noPlan = true;
      kit.group.add(m);
    }
    const tt = new THREE.Mesh(new THREE.BoxGeometry(TUN, 0.3, ARCO.w + 0.6), M.rock);
    tt.position.set(X1 + TUN / 2, RIO_Y + ARCO.h + 0.15, ARCO.z);
    tt.userData.noPlan = true;
    kit.group.add(tt);
    if (!comS10) {
      const fim = new THREE.Mesh(new THREE.BoxGeometry(0.3, ARCO.h + 0.6, ARCO.w + 0.6), M.dark);
      fim.position.set(X1 + 3.5, RIO_Y + ARCO.h / 2, ARCO.z);
      fim.userData.noPlan = true;
      kit.group.add(fim);
      kit.flameGlow(X1 + 3.1, RIO_Y + 1.1, ARCO.z + 0.6, 4.2, 0xff9a50);
    }
  }

  // ══ O RIO, lá embaixo: corre para leste, verde-escuro (o líquido junta embaixo), a espuma nas pedras e no pé da queda ══
  const rio = superficie(kit, {
    geo: aguaDeitada(X0 - 0.2, X1 + 3.4, RIO.z0, RIO.z1, RIO_Y),
    flow: [1.6, 0],
    turb: 1.0,
    scale: 0.6,
    foam: 0.3,
    edgeFoam: 0.8,
    width: RIO.z1 - RIO.z0,
    // (§260) o rio é claro, frio, e o que BRILHA nele são os fios da luz da estrela: mais que na cidade, porque são eles que dizem a fundura, 24 m abaixo
    deep: 0x14282c,
    lit: 0x4a6a6e,
    env: 0x2c4448,
    estrela: [1.5, 1.2],
    agito: [0.55, 9, 0],
    fundo: [1.2, 0.5, 0.8],
    foamColor: FRIO,
    beam: { x: IMPACTO.x, z: IMPACTO.z, r: 2.4, k: 0.6, color: FRIO },
    rocks: [[-1.4, -12.2, 0.65], [3.6, -17.1, 0.75], [5.2, -12.4, 0.55], [1.6, -15.4, 0.95], [-0.6, -17.5, 0.5]],
    source: [grande.pe.x, grande.pe.z, 2.4, 1.1],
    flames: [cidade],
    flameColor: 0xffa860,
  });
  rio.mesh.userData.noPlan = true;
  // o CAPITEL da coluna tombada: quebrou na queda e ficou no rio (a água espuma em volta)
  {
    const ab = new THREE.Mesh(caixaM(1.6, 0.42, 1.6, 4581), M.dressed);
    ab.position.set(1.6, RIO_Y + 0.1, -15.4);
    ab.rotation.set(0.32, 0.5, 0.18);
    BF.add(ab);
    const eq = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.68, 0.36, 16), M.dressed);
    eq.position.set(1.75, RIO_Y + 0.42, -15.1);
    eq.rotation.set(0.5, 0.5, 0.3);
    BF.add(eq);
  }
  // o vapor (do pé da queda, subindo até perto da ponte; dentro do feixe ele clareia) e o borrifo
  const vp = vapor(kit, { x: grande.pe.x + 0.4, y: RIO_Y - 0.5, z: grande.pe.z, r: 2.2, rise: 27, n: Math.round(16 * (leve < 1 ? 0.7 : 1)), size: [3.5, 9], rate: 0.03, color: 0x6a9488, k: 0.6, beam });
  const br = borrifo(kit, { x: grande.pe.x, y: RIO_Y + 0.02, z: grande.pe.z, r: 1.6, n: 70, up: 3.6 });
  const br2 = borrifo(kit, { x: X0 + 0.5, y: QUEDA.crista + 0.05, z: QUEDA.z, r: 0.55, n: 16, up: 1.5 });

  // ══ A LUZ FRIA: o cristal na boca da fenda (onde o borrifo seca), a crosta no alto partido, o líquido que desce pela rocha até o rio e o fio da
  // racha do muro do pórtico (até a poça no chão, longe do caminho) ══
  const lf = criaLuzFria({ seed: 4591, longe: [[LUGAR_MEDO.x, LUGAR_MEDO.y, LUGAR_MEDO.z, 1.6], [FOLHA.x, 0, FOLHA.z, 1.3]] });
  {
    lf.cacho(V(X0 + 0.03, QUEDA.fendaY + 1.0, QUEDA.z + 0.45), V(1, -0.3, 0.1), 0.85, { quantos: 6, abre: 0.7, deitado: 0.25 });
    lf.cacho(V(X0 + 0.03, QUEDA.fendaY + 0.75, QUEDA.z - 0.8), V(1, 0.1, -0.2), 0.55, { quantos: 4 });
    lf.cacho(V(X0 + 0.03, QUEDA.fendaY - 0.55, QUEDA.z + 0.75), V(1, 0.35, 0), 0.38, { quantos: 3 });
    lf.crosta(V(PQ.x1 - 0.02, QUEDA.crista + 0.02, QUEDA.z + 1.3), V(PQ.x1 - 0.02, QUEDA.crista + 0.52, QUEDA.z + 2.5), V(0.6, 1, 0), { tam: 0.14 });
    lf.crosta(V(PQ.x1 - 0.02, QUEDA.crista + 0.02, QUEDA.z - 1.3), V(PQ.x1 - 0.02, QUEDA.crista + 0.52, QUEDA.z - 2.5), V(0.6, 1, 0), { tam: 0.12 });
    // o líquido que vaza da racha da parede leste e desce até o rio (a rocha fica rente ali: `pinLeste`)
    lf.cacho(V(X1 - 0.03, -2.6, -9.8), V(-1, -0.2, 0), 0.45, { quantos: 4, deitado: 0.3 });
    lf.fio(V(X1 - 0.02, -2.8, -9.8), V(X1 - 0.02, RIO_Y + 1.4, -10.1), V(-1, 0, 0), { w: 0.2 });
    // a racha no muro do pórtico (oeste, longe do caminho): o cacho na junta de cima, o fio pela cantaria até a poça no pé
    const xr = X0 + 1.15;
    lf.cacho(V(xr, 2.32, Z0 + 0.52), V(0, -0.4, 1), 0.32, { quantos: 3 });
    lf.fio(V(xr, 2.3, Z0 + 0.51), V(xr + 0.1, 0.05, Z0 + 0.51), V(0, 0, 1), { w: 0.15, poca: 0.42, chao: 0.004 });
    kit.damp(xr, 0.9, Z0 + 0.51, 0, 1, 1.6);
  }
  const semAnel = { anel() {}, update() {}, dispose() {}, mesh: null } as unknown as Superficie;
  const gotejos = gotejo(kit, semAnel, [{ x: X0 + 1.25, z: Z0 + 0.85, yTop: 2.25, yBot: 0.02, period: 3.6, phase: 0.4 }], undefined, corLiquido.gota);

  // ══ O FOGO (a única luz quente): uma tocha em cada portal; a porta de lá é o fogo que o olho procura do outro lado ══
  kit.torch(BX + 1.62, 2.0, Z1, 0, -1, 0.3);
  kit.torch(X1, 2.0, PORTA_Z + 1.62, -1, 0, 1.4);

  // ══ O DESGASTE: o caminho gasto da entrada à ponte e da ponte à porta; a umidade embaixo da beirada do lado da queda ══
  kit.wear([[BX, -0.3], [BX, BS + 0.2]], 1.2);
  kit.wear([[BX, BN - 0.2], [2.6, -22.9], [X1 - 0.4, PORTA_Z]], 1.1);
  entulho(B, M.dressed, 4601, X0 + 0.5, -2.6, X0 + 1.6, -0.6, 6);
  entulho(B, M.dressed, 4602, X1 - 1.5, -28.9, X1 - 0.5, -27.4, 5);
  boxes.push({ min: V(X0 + 0.3, 0, -2.8), max: V(X0 + 1.8, 0.24, -0.4) }, { min: V(X1 - 1.7, 0, -29.1), max: V(X1 - 0.3, 0.24, -27.2) });

  // ══ A FOLHA NO CAMINHO (C4.2: «Troquei duas palavras de lugar...»; o texto é do narrador, story/herpages.ts) ══
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      leaf.position.set(FOLHA.x, 0.01, FOLHA.z);
      leaf.rotation.set(0, 0.7, 0.01);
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
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
    }
  }

  // ══ O ACHADO de MEDO (narrador, 21/12; docs/cap4/textos.md §11): a palavra talhada no marco da cabeceira de lá, de frente para quem atravessa a
  // coluna, velha como a ponte; e o dado, no meio da coluna, diz MEDO com a cara de medo (`update`). Sem moldura, sem frase: uma palavra só ══
  kit.inscribe({ words: ['medo'], x: LUGAR_MEDO.x, y: LUGAR_MEDO.y, z: LUGAR_MEDO.z + 0.006, nx: 0, nz: 1, size: 0.24, age: 0.55, seed: 4599 });

  B.flush(kit);
  for (const m of BF.flush(kit)) m.userData.noPlan = true;
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);

  // ══ O CHÃO: os patamares, os tabuleiros e a coluna; no abismo, o rio (e, para quem está caindo, a rede até o escuro) ══
  const QUINAS: Rect[] = [
    [DECK.x0 - 0.1, DECK.sEnd - 0.35, BX - 0.55, DECK.sEnd + 0.52],
    [BX + 0.55, DECK.sEnd - 0.35, DECK.x1 + 0.1, DECK.sEnd + 0.52],
    [DECK.x0 - 0.1, DECK.nEnd - 0.52, BX - 0.55, DECK.nEnd + 0.35],
    [BX + 0.55, DECK.nEnd - 0.52, DECK.x1 + 0.1, DECK.nEnd + 0.35],
  ];
  let caindo = false;
  let tCaindo = 0;
  let medoDito = false; // (o dado diz MEDO uma vez só)
  const naColuna = (x: number, z: number) => z <= COL.z0 && z >= COL.z1 && Math.abs(x - BX) < COL.r;
  const noTabuleiro = (x: number, z: number) => x >= DECK.x0 && x <= DECK.x1 && ((z <= BS && z >= DECK.sEnd + 0.15) || (z >= BN && z <= DECK.nEnd - 0.15));
  const chao = (x: number, z: number, rede: boolean) => {
    if (z > BS || z < BN) return 0;
    let g = -Infinity;
    if (noTabuleiro(x, z)) g = 0;
    if (naColuna(x, z)) g = Math.max(g, COL_Y + Math.sqrt(COL.r * COL.r - (x - BX) * (x - BX)));
    if (g > -Infinity) return g;
    return rede ? REDE : RIO_Y;
  };
  const surfaceAt = (x: number, z: number): Surface => (z <= BS && z >= BN && !noTabuleiro(x, z) && !naColuna(x, z) ? 'water' : kit.surfaceAt(x, z));

  return {
    chapter: 4,
    eco: true,
    name: 'Onde a Água Cai', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    // (narrador, 21/12: o clima, na voz dele; nada da luz da água nem do céu. docs/cap4/textos.md §11)
    subtitle: T('Até o ar está molhado.', 'Even the air is wet.', 'Hasta el aire está mojado.'),
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[FURO.x, FURO.z]],
    // (a praça da cidade, s10, rio abaixo: quando ela existir, o motor a desenha pelo arco do rio)
    views: [{ room: 'Os Que Ficaram', box: [X1 - 0.2, RIO_Y - 0.5, ARCO.z - ARCO.w / 2, X1 + 3.6, RIO_Y + ARCO.h, ARCO.z + ARCO.w / 2] }], // i18n-ok (chave da planta)
    start: new THREE.Vector3(BX, 0, -2.2),
    startYaw: 0,
    fog: { color: '#0a110f', near: 18, far: 50 }, // (o fundo some numa névoa fria, não no preto: a fundura se lê)
    ambient: { color: 0x6c96ae, intensity: 2.76 }, // (§268)
    // o VAPOR DO ABISMO (a névoa do ar, no pós-processo, só dentro do abismo): mais densa embaixo, perto da água
    // (a camada «rente ao chão» do pós-processo é medida do 0 da sala, a ponte: com a escala longa, ela engrossa devagar para baixo, até o rio)
    haze: { box: [X0, RIO_Y, BN, X1, TETO, BS], dens: [0.0005, 0, 1, 0.0025, 10], H: TETO, lo: new THREE.Color(0x5a7c70), hi: new THREE.Color(0x1a2422), k: () => 1.0 },
    boxes: [...boxes, ...kit.boxes],
    sockets: [],
    interactables,
    // (o som, docs/cap4/som.md: a cachoeira enche o abismo, mais forte na coluna, diante da fenda; o rio 24 m abaixo é o grave dela)
    ambience: {
      size: 1.0,
      quiet: true,
      drips: [{ x: X0 + 1.25, y: 0, z: Z0 + 0.85 }],
      fontes: [
        { som: 'queda', x: X0 + 0.8, y: 0, z: QUEDA.z, r: 24, v: 1.15 },
        { som: 'rio', x: BX, y: 0, z: QUEDA.z, r: 20, v: 0.8, lp: 420 },
      ],
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true)];
      // (as QUINAS da quebra: nos 0,4 m da ponta de cada tabuleiro, a beira fica de fora dos dois lados da coluna; o flanco da coluna, ali,
      // passa por baixo da quina partida do tabuleiro)
      r.push(...QUINAS);
      // as paredes (a rocha sai até 0,3 m da parede), menos a entrada e a porta
      r.push([X0 - 1, Z0 - 1, X0 + 0.3, Z1 + 1]);
      r.push([X1 - 0.3, Z0 - 1, X1 + 1, PORTA_Z - DW], [X1 - 0.3, PORTA_Z + DW, X1 + 1, Z1 + 1]);
      r.push([X0 - 1, Z1 - 0.3, BX - DW, Z1 + 1], [BX + DW, Z1 - 0.3, X1 + 1, Z1 + 1]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > TETO - R) b('y', TETO - R, -1);
      if (p.x < X0 + 0.3 + R) b('x', X0 + 0.3 + R, 1);
      else if (p.x > X1 - 0.3 - R) b('x', X1 - 0.3 - R, -1);
      if (p.z > Z1 - 0.3 - R) b('z', Z1 - 0.3 - R, -1);
      if (p.z < Z0 + 0.3 + R) b('z', Z0 + 0.3 + R, 1);
      // no abismo, abaixo da beirada: longe da rocha das bordas
      if (p.y < -0.05) {
        if (p.z > BS - 0.35 - R && p.z <= BS + 0.5) b('z', BS - 0.35 - R, -1);
        else if (p.z < BN + 0.35 + R && p.z >= BN - 0.5) b('z', BN + 0.35 + R, 1);
      }
    },
    groundY: (x, z) => chao(x, z, caindo),
    dieFloor: (x, z) => chao(x, z, false),
    surfaceAt,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      rio.update();
      alta.update();
      grande.update();
      vp.update();
      br.update();
      br2.update();
      gotejos.update(t);
      // CAIR NO ABISMO (da coluna ou da ponta quebrada de um tabuleiro): o começo da queda, o escuro e a volta à cabeceira da ponte. (Só com o
      // jogador NESTA sala: as vizinhas também rodam o `update`.) A rede a -8 segura quem cai até o escuro chegar (a caixa da sala no motor vai até
      // ali: abaixo, ele seria de outra sala)
      if (caindo) {
        tCaindo += dt;
        if (tCaindo > 5 && ctx.here()) {
          ctx.toEntrance();
          caindo = false;
        }
      } else if (ctx.here()) {
        const p = ctx.player.pos;
        // (o achado de MEDO: uma vez, no meio da coluna, o dado diz MEDO; a cara de medo vem da própria palavra, dieexpr.ts FALA)
        if (!medoDito && naColuna(p.x, p.z) && p.z < -11.8 && ctx.feetY() > -0.6) {
          medoDito = true;
          ctx.dieSay(['medo']);
        }
        if (ctx.feetY() < -2.2 && p.z < BS && p.z > BN) {
          caindo = true;
          tCaindo = 0;
          ctx.blackout(2.0, () => {
            ctx.toEntrance();
            caindo = false;
          });
        }
      }
    },
    reset() {
      caindo = false;
      ctx.eco.clear();
    },
    isSolved: () => true,
    dispose() {
      rio.dispose();
    },
  };
}
