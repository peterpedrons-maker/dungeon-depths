// CAPÍTULO 4 · SALA 16 · CÉU PEQUENO (docs/cap4/puzzles.md §16; docs/cap4/planta.md §4, §7 e §8; PUZZLES.md Sala 77; `tools/verify_c4_ceupequeno.mjs`).
// MÁQUINA COM TODAS AS FACES (TROCA + FOGO + PESO + ECO): AS RODAS DENTADAS. Publicada em 23/12.
// O LUGAR: a última galeria, comprida. Entra-se 2 m acima do chão, ao lado da porta de saída; a máquina ocupa a parede leste, para o norte. Num QUADRO de
// eixos de ferro, onze rodas dentadas soltas (oito de pedra, três de madeira) e quatro presas: a do PRATO (um prato de peso pendurado num cabo), a da
// PORTA (o cabo que ergue a porta), a da TRANCA (o cabo que tira a barra dela) e a do GRAMPO (presa por uma garra de ferro: não vira).
// A REGRA (src/scene/rodas.js, a MESMA do verificador): vizinhas engrenam e viram ao contrário; três em roda travam; a do grampo, puxada, trava tudo.
// AS FACES: a Troca leva as rodas de eixo em eixo; o Fogo queima as de madeira (sobram rodas, e não há onde guardá-las) e, no fim, a CORDA que segura o
// prato no alto; o Peso faz o prato descer; o Eco pesa enquanto o dado queima a corda.
// O JULGAMENTO é queimar a corda: a máquina anda, ou trava (ela geme, o escuro, tudo de volta: `ctx.recusa({ entrada: true })`).
// A SOLUÇÃO: PUZZLES.md Sala 77. O FURO (o 6º e último da face 6, o D): no oeste, a 5 m do quadro; o lugar do pensamento é `SALA.pensamento`.
// A ARTE (cenógrafo): `rooms/c4rodasArte.ts` (o lugar e a forma das peças).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { blocoGeo, c4Mats, malhaTeto, manchaFria, solido, tetoRocha, vara } from './c4kit';
import { arteRodas, cordaPrato, PRATO_ANEL, pratoArte, poliaArte, rodasArte, setasArte } from './c4rodasArte';
import { lanternaMalha } from './c4obraparada';
import { criaLuzFria } from '../luzfria';
import { fineDust, lightShaft } from '../fx';
import { holeRim } from '../skyhole';
import { planPlace } from '../plan';
import { rodasRegra } from '../rodas';
import type { Box, Casa, Ctx, Rect, Room, Socket } from '../types';
import { T } from '../../i18n';
import { C4_CEU } from '../../story/c4fim';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §16.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 7,9 + x e
// y = 2 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-100 no mundo); a entrada (leste) fica 2 m acima, num patamar.
const SALA = {
  "sala": "Céu Pequeno",
  "planta": {"nivel": -100, "largura": 9, "comprimento": 28, "teto": 9},
  "caixa": {"X0": -4.5, "X1": 4.5, "Z0": -28, "Z1": 0},
  "mundo": {"origem": [7.9, 2.0], "nota": "x do mundo = 7,9 + x; y do mundo = 2 + z (planta_cap4.py: a sala 16 em x 3,4 a 12,4, y -26 a 2)", "entrada": {"parede": "E", "z": -5.0, "de": "a s15; entra-se a -98, 2 m acima do chão: o patamar"}, "saida": {"parede": "S", "x": 0.1, "para": "a s17, no chão (-100): a porta que a máquina ergue"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "furo": {"mundo": [5.0, -17.5], "p": [-2.9, -19.5], "r": 0.33, "mancha": 1.1, "letra": "D"},
  "pensamento": {"p": [-2.9, -19.5], "r": 2.0, "o_que_e": "o lugar do pensamento «O céu, cada vez menor.» (story/c4fim.ts, C4_CEU): uma vez, sem travar, para quem chega perto e olha a luz do furo"},
  "patamar": {"rect": [2.4, -6.4, 4.5, -3.6], "y": 2.0, "degraus": {"x0": -0.8, "n": 10}, "nota": "os degraus descem para o oeste"},
  "quadro": {"x": 4.5, "z0": -17.0, "y0": 4.45, "passo": 1.0, "nota": "na parede leste; fileiras de cima (0) para baixo (4), colunas do norte (0) para o sul (7); as ímpares, meio passo para o sul"},
  "roda": {"r": 0.5, "dentes": 12, "esp": 0.22},
  "eixos": [
    {"id": "21", "f": 2, "c": 1, "fixa": "prato"},
    {"id": "26", "f": 2, "c": 6, "fixa": "porta"},
    {"id": "23", "f": 2, "c": 3, "fixa": "tranca"},
    {"id": "00", "f": 0, "c": 0, "fixa": "grampo"},
    {"id": "01", "f": 0, "c": 1},
    {"id": "10", "f": 1, "c": 0},
    {"id": "11", "f": 1, "c": 1},
    {"id": "12", "f": 1, "c": 2},
    {"id": "13", "f": 1, "c": 3},
    {"id": "22", "f": 2, "c": 2},
    {"id": "30", "f": 3, "c": 0},
    {"id": "34", "f": 3, "c": 4},
    {"id": "35", "f": 3, "c": 5},
    {"id": "40", "f": 4, "c": 0},
    {"id": "41", "f": 4, "c": 1},
    {"id": "42", "f": 4, "c": 2},
    {"id": "43", "f": 4, "c": 3},
    {"id": "44", "f": 4, "c": 4}
  ],
  "sentido": {"porta": 1, "tranca": -1, "nota": "1 = como a roda do prato; -1 = ao contrário. Cada uma das três tem o sentido talhado no miolo (a seta)"},
  "inicio": {"01": "P1", "10": "P2", "11": "P3", "13": "P4", "22": "M1", "30": "P5", "34": "M2", "40": "P6", "41": "M3", "42": "P7", "44": "P8"},
  "prato": {"p": [2.9, 1.0, -21.4], "larg": 1.1, "desce": 0.8, "o_que_e": "o prato de peso, pendurado num cabo que sobe à polia e vai à roda dele"},
  "corda": {"a": [4.4, 3.3, -21.4], "b": [3.4, 1.05, -21.4], "alvo": [3.85, 2.05, -21.4], "o_que_e": "a corda que amarra o prato à parede: queimada, ele fica solto"},
  "julgamento": "queimar a corda do prato (o dado de Fogo): sem peso nele, o prato vazio sobe de um tranco (a porta pesa mais): recusa. Com peso (o eco do Peso): se a máquina anda (a porta e a tranca puxadas para o lado delas, nada travando), a barra corre, a porta sobe e o prato fica preso embaixo; senão ela geme e trava, sem mostrar onde: ctx.recusa({ entrada: true }). Voltam as rodas (também as queimadas) e a corda",
  "custo": {"toque": 4, "andar": 3, "fogo": 5, "peso": 8, "corda": 6, "recusa": 6, "volta": 12, "pensar": 20}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const REGRA = rodasRegra(SALA);
const Q = SALA.quadro;
const RD = SALA.roda;
const XR = Q.x - 0.36; // o plano das rodas
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PY = SALA.patamar.y;
const DG = { x0: SALA.patamar.degraus.x0, x1: PX0, n: SALA.patamar.degraus.n };
const dg = (DG.x1 - DG.x0) / DG.n;
const [FX, FZ] = SALA.furo.p;
const FURO_R = SALA.furo.r;
const FRIO = 0xc8ead8;
const [TX, TY, TZ] = SALA.prato.p;
const DX = SALA.mundo.saida.x;
const RESOLVIDA: Record<string, string> = { '11': 'P3', '12': 'P1', '30': 'P5', '34': 'P2', '35': 'P4', '41': 'M3', '42': 'P7', '43': 'P6', '44': 'P8' };
const madeira = (t: string) => t[0] === 'M';

export function buildC4CeuPequeno(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set(0, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  // o leste: a parede da máquina (lavrada) ao norte; ao sul, a da entrada
  solido(B, M.dressed, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, -8.6);
  solido(B, M.rock, boxes, [], X1, 0, -8.6, X1 + 0.45, PY, Z1 + 0.6);
  rects.push([X1, -8.6, X1 + 0.45, Z1, PY - 0.01]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PY, h: H - PY, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: { ...entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1), a: SALA.mundo.entrada.z, b: 3.6 } });
  const comS17 = !!planPlace('Quatro Linhas'); // i18n-ok (chave da planta: sem a s17, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS17, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('F', DX, X0, X1, Z0, Z1) });

  // ══ O PATAMAR e os degraus (para o oeste) ══
  solido(B, M.dressed, boxes, rects, PX0, 0, PZ0, PX1, PY, PZ1);
  for (let k = 0; k < DG.n; k++) {
    const xa = DG.x0 + k * dg;
    const top = ((k + 1) * PY) / DG.n;
    B.stone(dg + 0.02, top, PZ1 - PZ0, M.dressed, xa + dg / 2, top / 2, (PZ0 + PZ1) / 2);
    boxes.push({ min: V(xa, 0, PZ0), max: V(xa + dg, top, PZ1) });
    rects.push([xa, PZ0 - 0.08, xa + dg, PZ0, top], [xa, PZ1, xa + dg, PZ1 + 0.08, top]);
  }
  for (const z of [PZ0, PZ1 - 0.18]) {
    B.stone(PX1 - PX0, 0.4, 0.18, M.collar, (PX0 + PX1) / 2, PY + 0.2, z + 0.09);
    boxes.push({ min: V(PX0, PY, z), max: V(PX1, PY + 0.4, z + 0.18) });
    rects.push([PX0, z, PX1, z + 0.18]);
  }

  // ══ O FURO (o 6º da face 6, o D: o último e o menor) ══
  {
    const L = 5;
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(FURO_R, FURO_R + 0.06, L, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x24221f, side: THREE.BackSide }));
    tubo.position.set(FX, H + L / 2, FZ);
    const ceu = new THREE.Mesh(new THREE.CircleGeometry(FURO_R + 0.04, 20), new THREE.MeshBasicMaterial({ color: 0xe6f2ec, fog: false }));
    ceu.rotation.x = Math.PI / 2;
    ceu.position.set(FX, H + L, FZ);
    for (const o of [tubo, ceu]) {
      o.userData.noPlan = true;
      o.userData.noCollide = true;
      kit.group.add(o);
    }
    holeRim(kit, FX, FZ, H, FURO_R);
    // (o feixe é o acontecimento da sala: o miolo forte, a penumbra larga em volta, a poeira que cai nele)
    lightShaft(kit.group, V(FX, H, FZ), V(FX, 0, FZ), FURO_R * 0.8, SALA.furo.mancha / 2, FRIO, 0.17);
    lightShaft(kit.group, V(FX, H, FZ), V(FX, 0, FZ), FURO_R * 1.1, SALA.furo.mancha * 1.05, FRIO, 0.05);
    fineDust(kit.group, V(FX, H - 0.5, FZ), V(FX, 0.2, FZ), 0.3, 0.5, 260, 0xe8f4ee);
    manchaFria(kit.group, FX, 0, FZ, SALA.furo.mancha * 0.75, FRIO, 0.6);
    kit.light(FX + 0.25, 1.9, FZ, 0xc4e2d6, 26).range = 7.5; // (a luz que a laje devolve: a parede, os potes e quem se sentou em volta)
  }

  // ══ O QUADRO: a chapa escura, a moldura, os eixos (o pino e o colar redondo) ══
  const zq0 = Q.z0 - 0.75;
  const zq1 = Q.z0 + 7.25;
  const yq0 = 0.3;
  const yq1 = Q.y0 + 0.75;
  {
    B.stone(0.06, yq1 - yq0, zq1 - zq0, M.dark, X1 - 0.03, (yq0 + yq1) / 2, (zq0 + zq1) / 2);
    const mold = (y0: number, y1: number, z0: number, z1: number) => {
      B.stone(0.2, y1 - y0, z1 - z0, M.collar, X1 - 0.1, (y0 + y1) / 2, (z0 + z1) / 2);
      boxes.push({ min: V(X1 - 0.2, y0, z0), max: V(X1, y1, z1) });
    };
    mold(yq0 - 0.18, yq0, zq0 - 0.18, zq1 + 0.18);
    mold(yq1, yq1 + 0.18, zq0 - 0.18, zq1 + 0.18);
    mold(yq0, yq1, zq0 - 0.18, zq0);
    mold(yq0, yq1, zq1, zq1 + 0.18);
    boxes.push({ min: V(XR - RD.esp / 2, yq0, zq0), max: V(X1, yq1, zq1) }); // (o dado bate no plano da frente das rodas, haja roda ou não: não entra no quadro)
    rects.push([X1 - 0.62, zq0 - 0.18, X1, zq1 + 0.18]); // (ninguém entra nas rodas)
  }
  const pinoG = new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8).rotateZ(Math.PI / 2);
  const colarG = new THREE.CylinderGeometry(0.17, 0.19, 0.07, 14).rotateZ(Math.PI / 2);
  for (const id of REGRA.IDS) {
    const [z, y] = REGRA.pos[id];
    const c = new THREE.Mesh(colarG, M.collar);
    c.position.set(X1 - 0.09, y, z);
    const p = new THREE.Mesh(pinoG, M.iron);
    p.position.set(X1 - 0.22, y, z);
    for (const m of [c, p]) {
      m.userData.noCollide = true;
      B.add(m);
    }
  }

  // ══ AS RODAS ══ (a roda dentada: doze dentes; a de madeira, com a cruz de ferro que segura as tábuas)
  const RODA = rodasArte(M, RD);
  const obj: Record<string, THREE.Group> = {};
  for (const t of Object.values(SALA.inicio)) {
    obj[t] = madeira(t) ? RODA.madeira() : RODA.pedra();
    kit.group.add(obj[t]);
  }
  const fixas: Record<string, THREE.Group> = {};
  const setas: { z: number; y: number; lado: number }[] = []; // (o sentido talhado de cada uma: não vira com ela)
  for (const [q, id] of Object.entries(REGRA.FIXA)) {
    const g = RODA.presa();
    const [z, y] = REGRA.pos[id];
    g.position.set(XR, y, z);
    kit.group.add(g);
    fixas[id] = g;
    boxes.push({ min: V(XR - 0.2, y - 0.46, z - 0.46), max: V(X1, y + 0.46, z + 0.46) });
    if (q !== 'grampo') {
      setas.push({ z, y, lado: q === 'prato' ? 1 : SALA.sentido[q as 'porta' | 'tranca'] });
      // o tambor do cabo, na frente
      for (const [r0, h, dx] of [[0.165, 0.13, 0.1], [0.215, 0.02, 0.03], [0.215, 0.02, 0.17]] as const) {
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0, h, 14).rotateZ(Math.PI / 2), h > 0.1 ? M.wood : M.iron);
        tb.position.set(XR - RD.esp / 2 - dx, y, z);
        tb.userData.noCollide = true;
        B.add(tb);
      }
    } // (a do grampo: a GARRA de ferro que a prende, em c4rodasArte.ts)
  }
  setasArte(kit, XR, setas);

  // ══ OS CABOS: do prato à roda dele, da roda da porta e da tranca ao teto e dali à porta ══
  const Bc = new Batch();
  const cabo = (...p: THREE.Vector3[]) => {
    for (let i = 0; i + 1 < p.length; i++) vara(Bc, M.iron, p[i], p[i + 1], 0.035);
  };
  const polia = (x: number, y: number, z: number, eixoX = true) => poliaArte(Bc, M, x, y, z, eixoX, H + 0.1);
  const XC = XR - RD.esp / 2 - 0.1;
  const YA = H - 0.9;
  const XT = X0 + 0.3; // (o cabo da tranca desce no canto do oeste)
  {
    // (a roda do prato vira como o ponteiro do relógio: o cabo sai dela pela esquerda, para cima, vai à polia e desce ao prato)
    const [zd, yd] = REGRA.pos[REGRA.FIXA.prato];
    cabo(V(XC, yd, zd - 0.17), V(XC, YA, zd - 0.17), V(TX, YA + 0.2, TZ + 0.2));
    polia(XC, YA, zd - 0.37);
    polia(TX, YA, TZ + 0.2);
    // a da porta (como o ponteiro): o cabo entra pela direita; a da tranca (ao contrário): pela esquerda
    const [ze, ye] = REGRA.pos[REGRA.FIXA.porta];
    cabo(V(XC, ye, ze + 0.17), V(XC, YA, ze + 0.17), V(DX + 0.35, YA + 0.2, Z1 - 0.55), V(DX + 0.35, 3.62, Z1 - 0.35), V(DX + 0.35, 3.42, Z1 - 0.02));
    // (a boca de ferro por onde ele entra na parede: a laje da porta sobe por dentro dela)
    Bc.stone(0.34, 0.44, 0.05, M.iron, DX + 0.35, 3.42, Z1 - 0.025);
    Bc.stone(0.14, 0.22, 0.06, M.dark, DX + 0.35, 3.44, Z1 - 0.028);
    for (const s of [-1, 1]) Bc.stone(0.03, 0.12, 0.4, M.iron, DX + 0.35 + s * 0.07, 3.64, Z1 - 0.2);
    vara(Bc, M.iron, V(DX + 0.26, 3.62, Z1 - 0.37), V(DX + 0.44, 3.62, Z1 - 0.37), 0.05);
    polia(XC, YA, ze + 0.37);
    polia(DX + 0.35 + 0.2, YA, Z1 - 0.55, false);
    const [zs, ys] = REGRA.pos[REGRA.FIXA.tranca];
    cabo(V(XC, ys, zs - 0.17), V(XC, YA + 0.35, zs - 0.17), V(XT, YA + 0.55, Z1 - 0.42), V(XT, 1.86, Z1 - 0.42));
    // (a polia do canto, embaixo: dali o cabo corre deitado até a barra, e a puxa para o lado; o trecho que encurta é `caboBarra`)
    poliaArte(Bc, M, XT + 0.2, 1.86, Z1 - 0.42, false, 2.45);
    Bc.stone(0.3, 0.1, 0.62, M.iron, XT + 0.2, 2.45, Z1 - 0.31);
    boxes.push({ min: V(XT - 0.06, 1.5, Z1 - 0.62), max: V(XT + 0.46, 2.52, Z1) });
    rects.push([XT - 0.06, Z1 - 0.62, XT + 0.46, Z1]);
    polia(XC, YA + 0.35, zs - 0.37);
    polia(XT + 0.2, YA + 0.35, Z1 - 0.42, false);
  }
  {
    const tmp = new Kit('troca');
    for (const m of Bc.flush(tmp, false)) {
      m.userData.noCollide = m.userData.noShadow = true;
      m.userData.noPlan = true;
      kit.group.add(m);
    }
  }

  // ══ O PRATO (com o cabo dele) e A CORDA que o amarra; a BARRA da porta ══
  const prato = new THREE.Group();
  {
    const Bp = new Batch();
    pratoArte(Bp, M, SALA.prato.larg);
    for (const q of Bp.flush(new Kit('troca'), false)) {
      if (q.material !== M.stone) q.userData.noCollide = true;
      prato.add(q);
    }
    kit.group.add(prato);
  }
  const pratoBox: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const sockPrato: Socket = { x: TX, y: TY, z: TZ, r: 0.42, face: 2 };
  // (mirar em qualquer parte do prato é mirar nele: a mira o atravessava, e o «posicionar» de perto dizia «longe demais»)
  for (const q of prato.children) {
    if ((q as THREE.Mesh).material !== M.stone) continue; // (as hastes, não: tapariam a corda, atrás delas)
    q.userData.socket = sockPrato;
    kit.surfaces.push(q);
  }
  let pratoY = TY;
  // (o cabo do prato: do anel dele até a polia; estica e encolhe com ele)
  const caboP = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035).translate(0, -0.5, 0), M.iron);
  caboP.position.set(TX, YA, TZ);
  caboP.userData.noCollide = caboP.userData.noPlan = true;
  kit.group.add(caboP);
  const poePrato = (y: number) => {
    pratoY = y;
    prato.position.set(TX, y, TZ);
    caboP.scale.y = YA - (y + PRATO_ANEL);
    const h = SALA.prato.larg / 2;
    pratoBox.min.set(TX - h, y - 0.14, TZ - h);
    pratoBox.max.set(TX + h, y, TZ + h);
    sockPrato.y = y > TY + 0.05 ? -50 : y;
  };
  const cordaG = new THREE.Group();
  {
    const a = V(SALA.corda.a[0], SALA.corda.a[1], SALA.corda.a[2]);
    const b = V(SALA.corda.b[0], SALA.corda.b[1], SALA.corda.b[2]);
    const Bk = new Batch();
    cordaPrato(Bk, a, b);
    for (const q of Bk.flush(new Kit('troca'), false)) {
      q.userData.noCollide = true;
      cordaG.add(q);
    }
    kit.group.add(cordaG);
    B.stone(0.05, 0.34, 0.34, M.iron, X1 - 0.025, a.y, a.z);
    B.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.026, 6, 14).translate(X1 - 0.1, a.y, a.z), M.iron));
    boxes.push({ min: V(X1 - 0.12, a.y - 0.15, a.z - 0.15), max: V(X1, a.y + 0.15, a.z + 0.15) });
  }
  const barra = new THREE.Mesh(blocoGeo(3.0, 0.26, 0.2, 16102), M.iron);
  barra.position.set(DX, 1.35, Z1 - 0.2);
  barra.castShadow = true;
  kit.group.add(barra);
  {
    // (as cintas da barra e o olhal da ponta, onde o cabo da tranca a pega)
    const f = new Batch();
    for (const x of [-1.2, 0, 1.2]) f.stone(0.09, 0.3, 0.24, M.chain, x, 0, 0);
    f.stone(0.05, 0.3, 0.06, M.chain, -1.44, 0.22, -0.13);
    f.add(new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 5, 10).translate(-1.44, 0.17, -0.22), M.chain));
    for (const m of f.flush(new Kit('troca'), false)) {
      m.userData.noCollide = true;
      barra.add(m);
    }
  }
  const caboB = new THREE.Mesh(new THREE.BoxGeometry(1, 0.035, 0.035).translate(0.5, 0, 0), M.iron);
  caboB.position.set(XT + 0.2, 1.66, Z1 - 0.42);
  caboB.userData.noCollide = caboB.userData.noPlan = true;
  kit.group.add(caboB);
  kit.fxUpd.push(() => {
    const L = barra.position.x - 1.5 - caboB.position.x;
    caboB.visible = L > 0.05;
    if (caboB.visible) {
      caboB.scale.x = Math.hypot(L, 0.14);
      caboB.rotation.z = -Math.atan2(0.14, L);
    }
  });
  const barraBox: Box = { min: V(DX - 1.5, 1.2, Z1 - 0.32), max: V(DX + 1.5, 1.5, Z1) };
  for (const s of [-1, 1]) {
    B.stone(0.16, 0.44, 0.34, M.iron, DX + s * 1.62, 1.35, Z1 - 0.17);
    boxes.push({ min: V(DX + s * 1.62 - 0.08, 1.13, Z1 - 0.34), max: V(DX + s * 1.62 + 0.08, 1.57, Z1) });
    rects.push([DX + s * 1.62 - 0.08, Z1 - 0.34, DX + s * 1.62 + 0.08, Z1]);
  }

  // ══ O FOGO (o que queima: a roda de madeira, a corda) ══
  interface Chama {
    s: THREE.Sprite;
    t: number;
  }
  const chamas: Chama[] = Array.from({ length: 3 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    s.center.set(0.5, 0.15);
    s.visible = false;
    kit.group.add(s);
    return { s, t: -1 };
  });
  const fogoLuz = kit.light(XR - 0.8, 2, -14, 0xff8a2a, 0);
  fogoLuz.range = 6;
  const pegaFogo = (p: THREE.Vector3, tam: number, som: 'queima' | 'corda') => {
    const c = chamas.find((q) => q.t < 0) ?? chamas[0];
    c.t = 0;
    c.s.position.copy(p);
    c.s.scale.set(tam * 0.72, tam, 1);
    c.s.visible = true;
    fogoLuz.pos.copy(p).add(V(-0.7, 0.2, 0));
    ctx.sfx('cap4', som, p);
  };

  // ══ O ESTADO: que roda está em cada eixo ══
  const em: Record<string, string | null> = {};
  let corda = true;
  let solved = false;
  let tAnda = -1; // (a corda queimou: a máquina responde)
  let certa = false;
  let doorK = 0;
  let giro = 0;
  let disse = false; // (o pensamento do último furo, uma vez)
  let olha = 0;
  const rodaBox: Record<string, Box> = Object.fromEntries(REGRA.LIVRES.map((id) => [id, { min: V(0, -90, 0), max: V(0, -89, 0) }]));
  const sockRoda: Record<string, Socket> = Object.fromEntries(REGRA.LIVRES.map((id) => [id, { x: XR - 0.3, y: -50, z: REGRA.pos[id][0], r: 0.3, face: 3 as const }]));
  const sockCorda: Socket = { x: SALA.corda.alvo[0], y: SALA.corda.alvo[1] - 0.2, z: SALA.corda.alvo[2], r: 0.3, face: 3 };
  const casas: Casa[] = REGRA.LIVRES.map((id) => {
    const [z, y] = REGRA.pos[id];
    return {
      id,
      especie: 'coisa',
      colar: 'redondo',
      ponto: V(XR - 0.12, y, z),
      caixa: [XR - 0.24, y - 0.42, z - 0.42, X1 - 0.02, y + 0.42, z + 0.42],
      conteudo: () => em[id] ?? null,
      ativa: () => !solved && tAnda < 0,
      corpo: () => (em[id] ? [obj[em[id]!]] : []),
    };
  });
  // a fase de cada roda (para os dentes casarem com os da vizinha: uma entra no vão da outra); numa volta ímpar não há como, e os dentes batem
  const fase: Record<string, number> = {};
  let lado: Record<string, number> = {};
  const poeGiro = () => {
    for (const id of REGRA.IDS) {
      const g = fixas[id] ?? (em[id] ? obj[em[id]!] : null);
      if (g) g.rotation.x = (fase[id] ? Math.PI / RD.dentes : 0) + (lado[id] ?? 0) * giro;
    }
  };
  const aplica = () => {
    for (const b of Object.values(rodaBox)) {
      b.min.set(0, -90, 0);
      b.max.set(0, -89, 0);
    }
    for (const t of Object.keys(obj)) obj[t].visible = false;
    for (const id of REGRA.LIVRES) {
      const t = em[id];
      const [z, y] = REGRA.pos[id];
      sockRoda[id].y = t && madeira(t) ? y - 0.1 : -50;
      if (!t) continue;
      obj[t].visible = true;
      obj[t].position.set(XR, y, z);
      rodaBox[id].min.set(XR - 0.13, y - 0.46, z - 0.46);
      rodaBox[id].max.set(X1, y + 0.46, z + 0.46);
    }
    const tem = REGRA.cheio(em);
    const visto = new Set<string>();
    for (const a of [REGRA.FIXA.prato, ...REGRA.IDS]) {
      if (visto.has(a) || !tem(a)) continue;
      visto.add(a);
      fase[a] = 0;
      const fila = [a];
      for (const x of fila)
        for (const y of REGRA.VIZ[x])
          if (tem(y) && !visto.has(y)) {
            visto.add(y);
            fase[y] = 1 - fase[x];
            fila.push(y);
          }
    }
    poeGiro();
  };
  // a barra da porta: 0 = atravessada; -3,1 = corrida para o lado, encostada na parede
  const poeBarra = (dx: number) => {
    barra.position.x = DX + dx;
    barraBox.min.x = DX + dx - 1.5;
    barraBox.max.x = DX + dx + 1.5;
  };
  const poeInicio = () => {
    for (const id of REGRA.LIVRES) em[id] = (SALA.inicio as Record<string, string>)[id] ?? null;
    corda = true;
    cordaG.visible = true;
    sockCorda.y = SALA.corda.alvo[1] - 0.2;
    solved = false;
    tAnda = -1;
    certa = false;
    doorK = 0;
    door.setOpen(0);
    giro = 0;
    lado = {};
    poeBarra(0);
    poePrato(TY);
    for (const c of chamas) {
      c.t = -1;
      c.s.visible = false;
    }
    aplica();
  };
  poeInicio();
  const noPrato = (p: THREE.Vector3) => Math.abs(p.x - TX) < 0.6 && Math.abs(p.z - TZ) < 0.6 && p.y > pratoY - 0.1 && p.y < pratoY + 0.9;
  const pesa = () => (ctx.die.state === 'rest' && ctx.die.face === 2 && noPrato(ctx.die.pos)) || (ctx.eco.here && ctx.eco.face === 2 && noPrato(ctx.eco.pos));

  // ══ A LUZ: a lanterna da porta, a do quadro e o cristal alto, no norte ══
  for (const [x, y, z, sx, sz, i] of [[DX - 2.9, 3.4, Z1 - 0.35, 0, 0.2, 25], [X1 - 0.4, 6.4, Q.z0 + 3.2, 0.2, 0, 44]] as const) {
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(x, y, z);
    kit.group.add(lt);
    B.stone(sx ? 0.45 : 0.05, 0.05, sz ? 0.45 : 0.05, M.iron, x + sx, y + 0.02, z + sz);
    boxes.push({ min: V(x - 0.18, y - 0.6, z - 0.18), max: V(x + 0.18, y + 0.06, z + 0.18) });
    kit.light(x - (sx ? 2.0 : -0.8), y - 0.6, z - (sz ? 1.3 : 0), 0xffb070, i).range = 9.5;
  }
  const lf = criaLuzFria({ seed: 16401, longe: REGRA.IDS.map((id) => [X1, REGRA.pos[id][1], REGRA.pos[id][0], 1.4] as [number, number, number, number]) });
  lf.cacho(V(1.2, H + 0.05, -24.6), V(0, -1, 0), 0.75, { quantos: 6, abre: 0.6 });
  lf.cacho(V(-1.4, H + 0.05, -11.5), V(0, -1, 0), 0.6, { quantos: 5, abre: 0.6 });
  lf.cacho(V(X0, 5.4, -8.2), V(1, 0, 0), 0.45, { quantos: 4 });
  lf.poca(1.2, 0.004, -24.6, 0.4);
  lf.cacho(V(3.1, 5.0, Z0 + 0.75), V(-0.2, -0.2, 1), 0.6, { quantos: 6, abre: 0.7 });
  kit.light(1.5, 5.6, -24.4, 0x9ad8bc, 44).range = 12;
  kit.light(-1.4, H - 1.4, -12.0, 0x9ad8bc, 40).range = 13;
  kit.light(-2.0, H - 1.6, -3.4, 0x9ad8bc, 22).range = 10;
  arteRodas({
    kit, B, M, boxes, rects, caixa: SALA.caixa, H, XR, quadro: { z0: zq0, z1: zq1, y0: yq0, y1: yq1 }, eixos: REGRA.IDS.map((id) => REGRA.pos[id] as [number, number]),
    grampo: REGRA.pos[REGRA.FIXA.grampo] as [number, number], patamar: { x0: PX0, z0: PZ0, z1: PZ1 }, furo: { x: FX, z: FZ },
    som: (k, p, a) => {
      if (ctx.here() && !ctx.paused() && ctx.dark() <= 0) ctx.sfx('lugar4', k, p, Math.max(0, 1 - Math.hypot(ctx.player.pos.x - p.x, ctx.player.pos.z - p.z) / a));
    },
  });

  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 16601, sobe: 1.4, fixos: [[FX, FZ, 1.2]], furos: [[FX, FZ, FURO_R]] }), M.rockTeto));

  const estado = () => ({ em: { ...em }, corda, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__rodas = () => ({ ...estado(), pesa: pesa(), anda: REGRA.anda(em), puxa: REGRA.puxa(REGRA.cheio(em)), t: tAnda, porta: doorK, prato: pratoY });

  const groundY = (x: number, z: number) => {
    if (x >= PX0 && z >= PZ0 && z <= PZ1) return PY;
    if (x > DG.x0 && x < DG.x1 && z > PZ0 && z < PZ1) return Math.min(PY, (Math.ceil((x - DG.x0) / dg - 1e-6) * PY) / DG.n);
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Céu Pequeno', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Comprida, e sem janela.', 'Long, and no windows.', 'Larga, y sin ventanas.'), // (a reserva do narrador, docs/cap4/textos.md §16.2: a outra falava de som que volta, e o Eco é peça aqui)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PY,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[FX, FZ]],
    start: new THREE.Vector3(PX0 + 0.45, PY, SALA.mundo.entrada.z),
    startYaw: 0.08, // (virado para a máquina: as rodas à direita, na altura dos olhos, com os cabos que saem delas; à esquerda, o furo no fundo)
    fog: { color: '#050404', near: 12, far: 40 },
    ambient: { color: 0x6c96ae, intensity: 3.1 },
    boxes: [...boxes, pratoBox, barraBox, ...Object.values(rodaBox), ...kit.boxes],
    sockets: [sockPrato, sockCorda, ...Object.values(sockRoda)],
    interactables: [],
    ambience: { size: 0.85, fontes: [{ som: 'brilho', x: 1.2, y: H - 1, z: -24.0, r: 13, v: 0.6 }], raros: [{ som: 'furo', cada: [20, 45], x: FX, z: FZ, r: 15 },
      // (docs/cap4/som.md) as três correntes em laço do teto e o pano na ponta da vara da torre (c4rodasArte.ts)
      { som: 'corrente', cada: [70, 170], x: -2.5, y: 3.5, z: -7.9, r: 9 }, { som: 'corrente', cada: [80, 190], x: 0.3, y: 4.2, z: -26, r: 9 }, { som: 'corrente', cada: [90, 200], x: -1.4, y: 5.4, z: -2, r: 9 },
      { som: 'panoAlto', cada: [45, 110], x: -2, y: 7.6, z: -21, r: 13 }] },
    autoAim: { raio: 8, ang: 9, chega: true }, // (a roda mais alta fica a 4,5 m)
    casas: () => casas,
    trocar(a, b) {
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      const som = (q: string | null | undefined) => (q ? (madeira(q) ? 'madeira' : 'roda') : null);
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [], som: [som(em[a]), som(em[b])] };
    },
    rects: () => {
      const h = SALA.prato.larg / 2 + 0.05;
      return [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects(), [TX - h, TZ - h, TX + h, TZ + h, 1.9], [barraBox.min.x, Z1 - 0.34, barraBox.max.x, Z1]];
    },
    clampDie(p, vel, e, Rd) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) bb('y', H - Rd, -1);
      if (p.x < X0 + Rd) bb('x', X0 + Rd, 1);
      else if (p.x > X1 - Rd) bb('x', X1 - Rd, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
      // (o Peso que cai no prato assenta: vinha de longe e escorregava para fora)
      if (ctx.die.face === 2 && pratoY < TY + 0.05 && Math.max(Math.abs(p.x - TX), Math.abs(p.z - TZ)) < SALA.prato.larg / 2 && p.y > pratoY && p.y < pratoY + Rd + 0.12) {
        vel.x *= 0.8;
        vel.z *= 0.8;
      }
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => ctx.die.state === 'rest' && ctx.die.face === 2 && noPrato(ctx.die.pos),
    update(dt, t) {
      kit.tick(dt, t);
      // «O céu, cada vez menor.» (narrador, docs/cap4/textos.md §16.1): uma vez, sem travar, perto do furo e olhando para a luz dele
      if (!disse && ctx.here() && !ctx.paused() && ctx.dark() <= 0 && Math.hypot(ctx.player.pos.x - FX, ctx.player.pos.z - FZ) < 6 && !ctx.flag('deslizar')) {
        const a = ctx.aim();
        const vx = FX - a.o.x;
        const vz = FZ - a.o.z;
        const L = Math.hypot(vx, vz);
        olha = L < SALA.pensamento.r * 0.4 || (vx * a.d.x + vz * a.d.z) / Math.max(0.01, L * Math.hypot(a.d.x, a.d.z)) > 0.97 ? olha + dt : 0;
        if (olha > 0.6) {
          disse = true;
          ctx.say([{ who: 'thought', text: C4_CEU }], { block: false });
        }
      }
      let luz = 0;
      for (const c of chamas) {
        if (c.t < 0) continue;
        c.t += dt;
        const k = c.t / 0.9;
        c.s.material.map = kit.tallFrames[Math.floor(t * 10) % kit.tallFrames.length];
        c.s.material.opacity = 1;
        c.s.visible = k < 1;
        luz = Math.max(luz, 1 - k);
        if (k >= 1) c.t = -1;
      }
      fogoLuz.intensity = 26 * Math.max(0, luz);
      // O DADO DE FOGO: na roda de madeira, ela queima e some (o eixo fica vago); na corda, o prato fica solto
      if (!solved && tAnda < 0 && ctx.here() && ctx.die.face === 3 && ctx.die.state !== 'hand') {
        const p = ctx.die.pos;
        for (const id of REGRA.LIVRES) {
          const w = em[id];
          if (!w || !madeira(w)) continue;
          const [z, y] = REGRA.pos[id];
          if (p.x > XR - 0.75 && Math.hypot(p.z - z, p.y - y) < 0.5) {
            em[id] = null;
            aplica();
            pegaFogo(V(XR - 0.3, y - 0.35, z), 1.2, 'queima');
            break;
          }
        }
        const [ax, ay, az] = SALA.corda.alvo;
        if (corda && Math.hypot(p.x - ax, p.y - ay, p.z - az) < 0.5) {
          corda = false;
          cordaG.visible = false;
          sockCorda.y = -50;
          pegaFogo(V(ax, ay - 0.35, az), 1.1, 'corda');
          tAnda = 0;
          certa = pesa() && REGRA.anda(em);
          lado = certa ? REGRA.puxa(REGRA.cheio(em)).lado : {};
          if (!pesa()) lado = { vazio: 1 };
        }
      }
      if (tAnda >= 0 && !solved) {
        const antes = tAnda;
        tAnda += dt;
        const u = tAnda - 0.6; // (o fogo come a corda primeiro)
        if (certa) {
          if (antes < 0.6 && u >= 0) ctx.sfx('cap4', 'rodas', V(XR, 2.6, -14));
          const k = Math.max(0, Math.min(1, u / 3.4));
          const e = k * k * (3 - 2 * k);
          giro = e * Math.PI * 1.5;
          poeGiro();
          poePrato(TY - SALA.prato.desce * e);
          barra.position.x = DX - 3.1 * Math.min(1, k / 0.45); // (a barra corre primeiro, a porta sobe depois)
          if (k > 0.45) door.setOpen((doorK = (k - 0.45) / 0.55));
          if (k >= 1) {
            solved = true;
            poeBarra(-3.1);
            ctx.sfx('latchShut', undefined, V(TX, 0.3, TZ), 0.3); // (o prato preso embaixo; e a sala acabou de soar: o resolvido)
          }
        } else if (u >= 0) {
          // travou (ou o prato subiu vazio): a máquina geme e treme no lugar, sem mostrar onde
          if (antes < 0.6) ctx.sfx('cap4', 'trava', V(XR, 2.6, -14));
          if (lado.vazio) poePrato(TY + 1.4 * Math.min(1, u / 0.25));
          const g = Math.min(1, u / 0.3) * 0.02 * Math.sin(tAnda * 70);
          for (const o of [...Object.values(obj), ...Object.values(fixas)]) o.position.x = XR + g;
          if (antes - 0.6 < 0.8 && u >= 0.8) ctx.recusa({ entrada: true });
        }
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: as rodas nos eixos do começo (as de madeira inteiras), a corda amarrada
    recomecar() {
      if (solved) return;
      poeInicio();
      for (const g of Object.values(fixas)) g.position.x = XR;
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as rodas da resposta, o prato embaixo, a barra fora, a porta aberta
    skip() {
      for (const id of REGRA.LIVRES) em[id] = RESOLVIDA[id] ?? null;
      aplica();
      corda = false;
      cordaG.visible = false;
      sockCorda.y = -50;
      poePrato(TY - SALA.prato.desce);
      poeBarra(-3.1);
      solved = true;
      tAnda = 99;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
