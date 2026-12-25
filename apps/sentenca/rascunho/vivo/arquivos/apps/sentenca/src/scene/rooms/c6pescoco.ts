// CAPÍTULO 6 · SALA 11 · PESCOÇO DURO (na tela «Arranha-Céu»; docs/cap6/puzzles.md §12; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_pescoco.mjs`).
// UM CASTELO DE CARTAS DE PEDRA, de 22 m: lâminas em pé, e lajes deitadas em cima delas. A lâmina que se risca abre a passagem E larga a laje que segurava: a ponta dela
// desce, e a laje fica uma escada (o que tombou fica tombado, a regra 5). Sem as duas pontas, parte-se, e fica o buraco. Sobe-se pelo que se derruba.
// Cai «abrir um lado é de graça»: cada parede é também um pé. A regra: ../cartasRegra.js. No alto, a corrente que abre a porta cá de baixo, e a boca «DENTRO», que
// abre por dentro e dá para o lago do abismo (c6boca.ts). O JULGAMENTO: a argola da porta de baixo; recusado, o castelo volta a ficar em pé.
// QUEM CAI não perde nada: cai no andar de baixo, ou no poço, e o que ele fez fica feito. Do chão nunca se chega ao alto a cair.
// Graybox do enigmista: a forma final é do cenógrafo.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { assenta, BAIXA_A, calcada, CAIU, DEITADA, type Castelo } from '../cartasRegra';
import { solido } from './c4kit';
import { olhaPara } from './c5kit';
import { corredor6, noQuadro } from './c6arte';
import { pelaPorta, semCostas } from './c6corte';
import { comeca6, lamina, mats6, TEMA6, type Lamina, type LaminaDef } from './c6kit';
import { ALTO_DA_S11 } from './c6boca';
import { arDoCastelo } from './c6som';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 46 + x e y = 128 + z (src/scene/planta_cap6.json). y 0 = o chão (-143).
// `castelo`: o corte da torre, de quem olha para o norte (cartasRegra.js); `xs` = onde está cada apoio; `base` = o chão do andar 0; `andar` = a altura de um; `z` = do fundo à
// frente. `laminas` = l<andar><apoio>, com as frases (docs/cap6/textos.md §13.1), e a da boca. `lances` = os degraus da rocha: [andar, vão, x0, x1, z do pé, z do alto]. `janelas` = por onde
// se salta para o poço (só se sai: [andar, x0, x1]); `entrada` = o vão da frente por onde se entra.
const SALA = {
  "sala": "Pescoço Duro",
  "planta": {"nivel":-143,"largura":16,"comprimento":18,"teto":26},
  "caixa": {"X0":-8,"X1":8,"Z0":-18,"Z1":0},
  "mundo": {"origem":[46,128],"entrada":{"parede":"L","z":-3,"y":1},"saida":{"parede":"S","x":0,"y":0}},
  "patamar": {"rect":[6.2,-4.4,8,-1.6],"y":1,"degraus":{"n":3,"fundo":0.5}},
  "castelo": {
    "de": 2, "N": 4, "K": 5,
    "el": [["r","a","r"],["r","x","r"],["r","r","."],["a","r","r"],["r","r","."]],
    "lajes": [{"k":1,"a":2,"b":3},{"k":2,"a":1,"b":2},{"k":3,"a":1,"b":2},{"k":4,"a":1,"b":2},{"k":4,"a":2,"b":3},{"k":5,"a":1,"b":2}],
    "fixos": [[1,0],[1,3],[2,3],[3,3],[4,3],[5,0],[5,3]],
    "escadas": [[0,0],[1,3],[2,3]]
  },
  "xs": [-8,-5.6,0,5.6,8], "base": 3.65, "andar": 3.67, "z": [-16.4,-12], "laje": 0.3,
  "final": [0,1,3,0,2,2],
  "lances": [[0,0,-8,-6.8,-14.2,-15.8],[1,3,6.8,8,-14.6,-16],[2,3,6.8,8,-13.8,-12.4]],
  "entrada": [2,3.6,2.8],
  "janelas": [[0,5.9,7.7],[1,5.9,7.7]],
  "subida": {"rect":[1.6,-12,4,-10.4],"pe":-5.1,"n":13},
  "laminas": [
    {"id":"l01","eixo":"x","c":-5.6,"de":-16.38,"ate":-12.08,"y0":3.65,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["eu","esperar","sino"]},
    {"id":"l03","eixo":"x","c":5.6,"de":-16.38,"ate":-12.08,"y0":3.65,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["ele","acima","eu","abaixo"]},
    {"id":"l11","eixo":"x","c":-5.6,"de":-16.38,"ate":-12.08,"y0":7.32,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["todos","ver","eu"]},
    {"id":"l13","eixo":"x","c":5.6,"de":-16.38,"ate":-12.08,"y0":7.32,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["medo","ver","abaixo","boato"]},
    {"id":"l21","eixo":"x","c":-5.6,"de":-16.38,"ate":-12.08,"y0":10.99,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["eu","grande","agora"]},
    {"id":"l22","eixo":"x","c":0,"de":-16.38,"ate":-12.08,"y0":10.99,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["alguem","lembrar","eu"]},
    {"id":"l32","eixo":"x","c":0,"de":-16.38,"ate":-12.08,"y0":14.66,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["dizer","depois"]},
    {"id":"l33","eixo":"x","c":5.6,"de":-16.38,"ate":-12.08,"y0":14.66,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["ele","ir","mem"]},
    {"id":"l41","eixo":"x","c":-5.6,"de":-16.38,"ate":-12.08,"y0":18.33,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["alguem","vir"]},
    {"id":"l42","eixo":"x","c":0,"de":-16.38,"ate":-12.08,"y0":18.33,"alto":3.37,"nivel":1.75,"vao":0.2,"palavras":["ninguem","dizer"]},
    {"id":"boca","eixo":"z","c":-17.88,"de":-2.3,"ate":0.3,"y0":22,"alto":3.2,"nivel":1.75,"vao":0.2,"palavras":["ninguem","dentro"]}
  ],
  "porta": ["acima","abrir","porta","conf"],
  "corrente": [-7.9,-13.4],
  "galeria": {"ate":0.6,"parede":-16.2},
  "boca": {"x":-1,"larg":2.6,"alto":3.2},
  "dentro": {"palavra":"dentro","x":-4,"y":1.75},
  "cornija": {"rect":[-8,-12,-6.8,-2.2],"canto":[-8,-2.2,-5.2,0],"mesa":[-6.9,-0.75]},
  "custo": {"riscar":9,"recolher":4,"tentar":45,"pensar":1200}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const J = SALA.castelo as Castelo;
const XS = SALA.xs;
const [ZB, ZF] = SALA.z;
const Y = (k: number) => SALA.base + k * SALA.andar;
const TOPO = Y(J.K);
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const SUB = SALA.subida;
const [SX0, SZ0, SX1, SZ1] = SUB.rect;
const COR = SALA.cornija;
const GAL = SALA.galeria;
const NB = 12; // os blocos de cada laje: tombada, são os degraus
const CABECA = 1.72;
const CAI = 0.9; // s
const suave = (u: number) => u * u * (3 - 2 * u);
const noRet = (r: number[], x: number, z: number) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];

export function buildC6Pescoco(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const cor = (c: number, e: number) => new THREE.MeshLambertMaterial({ color: c, emissive: e });
  // (graybox: três tons, para se ver o que é rocha, o que é chão e o que tomba)
  const M = { ...mats6(), clara: cor(0x5c5c62, 0x08080a), fundo: cor(0x2c2c30, 0x040405), laje: cor(0x9c9ca2, 0x141416) };
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CAIXA ══
  kit.add(floorPlane(X0, X1, ZF, Z1, 0, M.rocha, 2 * ST));
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  const boca = SALA.boca;
  const [bx0, bx1] = [boca.x - boca.larg / 2, boca.x + boca.larg / 2];
  // (o norte, com o vão da boca no alto)
  solido(B, M.rocha, boxes, [], X0, 0, Z0 - 0.45, X1, TOPO, Z0);
  for (const [a, b, y0, y1] of [[X0, bx0, TOPO, H], [bx1, X1, TOPO, H], [bx0, bx1, TOPO + boca.alto, H]]) solido(B, M.rocha, boxes, [], a, y0, Z0 - 0.45, b, y1, Z0);
  rects.push([X0, Z0 - 0.45, bx0, Z0], [bx1, Z0 - 0.45, X1, Z0]);
  boxes.push({ min: V(X0, H, Z0), max: V(X1, H + 0.5, Z1) });
  B.stone(X1 - X0, 0.3, Z1 - Z0, M.rocha, 0, H + 0.15, (Z0 + Z1) / 2);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  B.stone(0.45, PAT.y, Z1 - Z0, M.rocha, X1 + 0.225, PAT.y / 2, (Z0 + Z1) / 2);
  const comS12 = !!planPlace('Papel de Seda'); // i18n-ok (chave da planta: sem a s12, o corredor acaba numa folha de pedra)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS12, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  if (!comS12) B.stone(1.5, 2.4, 0.12, M.rocha, SALA.mundo.saida.x, 1.2, Z1 + 3.05);
  kit.inscribe({ words: SALA.porta, x: SALA.mundo.saida.x, y: 3.5, z: Z1 - 0.014, nx: 0, nz: -1, size: 0.42, age: 0.12, seed: 7600 });

  // ══ O PATAMAR DA ENTRADA e os três degraus, para o oeste ══
  solido(B, M.clara, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const DP = SALA.patamar.degraus;
  for (let k = 0; k < DP.n; k++) solido(B, M.clara, boxes, rects, PAT.x0 - (k + 1) * DP.fundo, 0, PAT.z0, PAT.x0 - k * DP.fundo, PAT.y * (1 - (k + 1) / (DP.n + 1)), PAT.z1);

  // ══ A ROCHA DO CASTELO ══ o pé, o fundo (em cima dele, a galeria), a subida da frente
  solido(B, M.rocha, boxes, rects, X0, 0, Z0, X1, SALA.base, ZF);
  solido(B, M.fundo, boxes, rects, X0, SALA.base, Z0, X1, TOPO, ZB);
  rects.push([X0, Z0, X1, ZB, TOPO]); // (o `solido` só faz muro do que começa no chão)
  solido(B, M.clara, boxes, rects, SX0, 0, SZ0, SX1, SALA.base, SZ1);
  const dp = (SX0 - SUB.pe) / SUB.n;
  for (let k = 0; k < SUB.n; k++) solido(B, M.clara, boxes, rects, SX0 - (k + 1) * dp, 0, SZ0, SX0 - k * dp, SALA.base * (1 - (k + 1) / (SUB.n + 1)), SZ1);

  // ══ OS ANDARES DA ROCHA ══ (com o buraco do lance que passa por eles)
  interface Plano { x0: number; x1: number; z0: number; z1: number; y: number }
  const planos: Plano[] = [];
  for (const [k, i] of J.fixos) {
    const furo = SALA.lances.find(([q, v]) => q === k - 1 && v === i);
    const P = (x0: number, x1: number, z0: number, z1: number) => {
      if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return;
      planos.push({ x0, x1, z0, z1, y: Y(k) });
      solido(B, M.clara, boxes, [], x0, Y(k) - SALA.laje, z0, x1, Y(k), z1);
    };
    if (!furo) P(XS[i], XS[i + 1], ZB, ZF);
    else {
      const [, , a, b, p, q] = furo;
      const [z0, z1] = [Math.min(p, q), Math.max(p, q)];
      P(XS[i], a, ZB, ZF);
      P(b, XS[i + 1], ZB, ZF);
      P(a, b, ZB, z0);
      P(a, b, z1, ZF);
    }
  }
  const lances = SALA.lances.map(([k, , a, b, p, q]) => {
    const n = 8;
    for (let s = 0; s < n; s++) {
      const [u, v] = [p + ((q - p) * s) / n, p + ((q - p) * (s + 1)) / n];
      const y = Y(k) + (SALA.andar * (s + 1)) / n;
      solido(B, M.clara, boxes, [], a, y - 0.5, Math.min(u, v), b, y, Math.max(u, v));
    }
    return { k, a, b, z0: Math.min(p, q), z1: Math.max(p, q), y: (z: number) => Y(k) + (SALA.andar * (z - p)) / (q - p) };
  });

  // ══ OS APOIOS QUE NÃO SE RISCAM ══ a rocha ('x') e os arcos ('a')
  const ARCO = 1.15;
  J.el.forEach((l, k) =>
    l.forEach((t, j) => {
      const x = XS[j + 1];
      const alto = SALA.andar - SALA.laje;
      const poe = (z0: number, z1: number, y0: number) => {
        solido(B, M.rocha, boxes, [], x - 0.15, y0, z0, x + 0.15, Y(k) + alto, z1);
        if (y0 === Y(k)) rects.push([x - 0.15, z0, x + 0.15, z1, Y(k) + alto, Y(k)]);
      };
      if (t === 'x') poe(ZB, ZF, Y(k));
      if (t === 'a') {
        poe(ZB, ZB + ARCO, Y(k));
        poe(ZF - ARCO, ZF, Y(k));
        poe(ZB + ARCO, ZF - ARCO, Y(k) + 2.6);
      }
    }),
  );

  // ══ A GALERIA, em cima da rocha do fundo ══ uma parede entre ela e o castelo: entra-se nela só do vão do oeste
  for (const [x0, z0, x1, z1] of [[XS[1], ZB, X1, GAL.parede], [GAL.ate, Z0, GAL.ate + 0.3, ZB]]) {
    solido(B, M.rocha, boxes, [], x0, TOPO, z0, x1, H, z1);
    rects.push([x0, z0, x1, z1, H, TOPO]);
  }
  // ══ A CORNIJA e o canto do sul ══ (a mesa dela: segredo, só arte)
  for (const r of [COR.rect, COR.canto]) solido(B, M.clara, boxes, [], r[0], TOPO - 0.35, r[1], r[2], TOPO, r[3]);
  const [mx, mz] = COR.mesa;
  solido(B, M.laje, boxes, [], mx - 0.7, TOPO + 0.68, mz - 0.38, mx + 0.7, TOPO + 0.76, mz + 0.38);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.stone(0.08, 0.68, 0.08, M.ferro, mx + a * 0.6, TOPO + 0.34, mz + b * 0.3);
  B.stone(0.42, 0.012, 0.3, M.clara, mx - 0.2, TOPO + 0.77, mz);
  rects.push([mx - 0.7, mz - 0.38, mx + 0.7, mz + 0.38, TOPO + 0.8, TOPO]);

  // ══ A CORRENTE ══ do alto, pelo teto, até à porta cá de baixo
  const [cx, cz] = SALA.corrente;
  B.stone(0.06, H - TOPO - 1.1, 0.06, M.ferro, cx + 0.06, (H + TOPO + 1.1) / 2, cz);
  B.stone(0.06, 0.06, -cz, M.ferro, cx + 0.06, H - 0.1, cz / 2);
  B.stone(-cx, 0.06, 0.06, M.ferro, cx / 2, H - 0.1, Z1 - 0.08);
  B.stone(0.06, H - 4.4, 0.06, M.ferro, SALA.mundo.saida.x, (H + 4.4) / 2, Z1 - 0.08);

  // ══ O ACHADO DE DENTRO ══ ao pé da boca: o lugar do relevo (a figura: docs/cap6/esbocos/e.png, à espera da leitura às cegas)
  const D = SALA.dentro;
  B.stone(2.4, 1.5, 0.1, M.clara, D.x, TOPO + D.y, Z0 + 0.05);
  kit.inscribe({ words: [D.palavra], x: D.x, y: TOPO + D.y + 0.42, z: Z0 + 0.112, nx: 0, nz: 1, size: 0.36, age: 0.1, seed: 7640 });
  {
    // (três coisas abertas ao meio, cada uma com o que tem dentro)
    const y = TOPO + D.y - 0.3;
    const z = Z0 + 0.12;
    const peca = (g: THREE.BufferGeometry, x: number, dy = 0) => {
      const m = new THREE.Mesh(g, M.ferro);
      m.position.set(x, y + dy, z);
      B.add(m);
    };
    peca(new THREE.TorusGeometry(0.24, 0.035, 5, 16), D.x + 0.75);
    peca(new THREE.SphereGeometry(0.09, 8, 6), D.x + 0.75);
    peca(new THREE.TorusGeometry(0.24, 0.035, 5, 14, Math.PI).rotateZ(Math.PI), D.x, 0.1);
    for (const [a, b] of [[-0.09, -0.04], [0.09, -0.04], [0, 0.1]]) peca(new THREE.SphereGeometry(0.075, 8, 6), D.x + a, b);
    for (const s of [-1, 1]) peca(new THREE.BoxGeometry(0.05, 0.36, 0.05), D.x - 0.75 + s * 0.25, -0.06);
    for (const s of [-1, 1]) peca(new THREE.BoxGeometry(0.4, 0.05, 0.05).rotateZ(-s * 0.62), D.x - 0.75 + s * 0.15, 0.22);
    peca(new THREE.SphereGeometry(0.07, 8, 6), D.x - 0.75, 0.0);
    peca(new THREE.BoxGeometry(0.12, 0.16, 0.05), D.x - 0.75, -0.14);
  }

  // ══ A GRADE DA FRENTE ══ vê-se tudo por ela; o dado bate nela, e ninguém cai por ela, fora das duas janelas
  const [e0, e1, eh] = SALA.entrada;
  const vaos: { k: number; x0: number; x1: number; h: number }[] = [{ k: 0, x0: e0, x1: e1, h: eh }, ...SALA.janelas.map(([k, x0, x1]) => ({ k, x0, x1, h: 2.4 }))];
  const barras: [number, number, number][] = [];
  for (let x = X0 + 0.5; x < X1; x += 1) {
    let y = SALA.base;
    for (const v of vaos.filter((q) => x > q.x0 && x < q.x1).sort((a, b) => a.k - b.k)) {
      if (Y(v.k) > y) barras.push([x, y, Y(v.k)]);
      y = Y(v.k) + v.h;
    }
    barras.push([x, y, TOPO - 0.1]);
  }
  for (const [x, a, b] of barras) B.stone(0.05, b - a, 0.05, M.ferro, x, (a + b) / 2, ZF);
  for (const v of vaos) {
    for (const x of [v.x0, v.x1]) B.stone(0.09, v.h, 0.09, M.ferro, x, Y(v.k) + v.h / 2, ZF);
    B.stone(v.x1 - v.x0 + 0.09, 0.09, 0.09, M.ferro, (v.x0 + v.x1) / 2, Y(v.k) + v.h, ZF);
  }
  // (as caixas do dado e os muros do jogador, andar por andar, com os vãos)
  const grade: Rect[] = [];
  for (let k = 0; k < J.K; k++) {
    const vs = vaos.filter((v) => v.k === k).sort((a, b) => a.x0 - b.x0);
    let x = X0;
    for (const v of [...vs, null]) {
      const b = v ? v.x0 : X1;
      boxes.push({ min: V(x, Y(k), ZF - 0.03), max: V(b, Y(k + 1), ZF + 0.03) });
      grade.push([x, ZF - 0.03, b, ZF + 0.03, Y(k + 1), Y(k)]);
      if (!v) break;
      boxes.push({ min: V(v.x0, Y(k) + v.h, ZF - 0.03), max: V(v.x1, Y(k + 1), ZF + 0.03) });
      x = v.x1;
    }
  }
  for (const [k, x0, x1] of SALA.janelas) solido(B, M.clara, boxes, [], x0, Y(k) - 0.3, ZF, x1, Y(k), ZF + 0.4); // (a soleira)

  // ══ A LUZ ══ (fria e pouca; a boa é do cenógrafo)
  for (const [x, y, z, k] of [[1, 7, -5.5, 2.6], [-3, 13.5, -6, 3], [3, 20, -6, 3], [-3.5, 25, -8, 1.4]]) kit.light(x, y, z, 0xc8ccd4, k).shadow = false;
  B.flush(kit);
  kit.bake();

  // ══ AS LAJES ══ doze blocos cada uma: deitada, um chão; tombada, uma escada; partida, nada
  const larg = (n: number) => XS[J.lajes[n].b] - XS[J.lajes[n].a];
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.laje, J.lajes.length * NB);
  inst.userData.noPlan = true;
  inst.frustumCulled = false;
  kit.group.add(inst);
  let L: number[] = J.lajes.map(() => DEITADA);
  // (por laje: de onde vem cada ponta, para onde vai, e quanto já andou; `q` = quanto desceu cada ponta, em andares)
  const anima = J.lajes.map(() => ({ k: 1, de: [0, 0], q: [0, 0], some: 0 }));
  const caixasL = J.lajes.map(() => Array.from({ length: NB }, (): Box => ({ min: V(0, -500, 0), max: V(0, -499, 0) })));
  boxes.push(...caixasL.flat());
  const alvoDe = (e: number): [number, number] => (e === DEITADA ? [0, 0] : e === BAIXA_A ? [1, 0] : [0, 1]);
  const m4 = new THREE.Matrix4();
  const desceu = (n: number, u: number) => anima[n].q[0] * (1 - u) + anima[n].q[1] * u; // (em andares, na fração u da largura)
  const poeLaje = (n: number) => {
    const l = J.lajes[n];
    const w = larg(n) / NB;
    for (let i = 0; i < NB; i++) {
      const x = XS[l.a] + (i + 0.5) * w;
      const y = Y(l.k) - desceu(n, (i + 0.5) / NB) * SALA.andar - anima[n].some * (6 + ((i * 7) % 5));
      const ha = L[n] !== CAIU || anima[n].k < 1;
      m4.makeScale(ha ? w - 0.015 : 0, ha ? SALA.laje : 0, ha ? ZF - ZB - 0.1 : 0).setPosition(x, ha ? y - SALA.laje / 2 : -500, (ZB + ZF) / 2);
      inst.setMatrixAt(n * NB + i, m4);
      const c = caixasL[n][i];
      const solida = L[n] !== CAIU;
      c.min.set(x - w / 2, solida ? y - SALA.laje : -500, ZB);
      c.max.set(x + w / 2, solida ? y : -499, ZF);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  const muda = (M2: number[], ja: boolean) => {
    M2.forEach((e, n) => {
      if (e === L[n] && !ja) return;
      const a = anima[n];
      a.de = [...a.q];
      L[n] = e;
      a.k = ja ? 1 : 0;
      a.some = ja && e === CAIU ? 1 : 0;
      if (ja) a.q = [...alvoDe(e)];
      if (!ja) {
        const l = J.lajes[n];
        const px = e === CAIU ? (XS[l.a] + XS[l.b]) / 2 : XS[e === BAIXA_A ? l.a : l.b]; // (de onde vem o som: a ponta que bate)
        const q = ctx.player.pos;
        ctx.sfx('cap6', e === CAIU ? 'lajeParte' : 'lajeTomba', V(px, Y(l.k) - 1, (ZB + ZF) / 2), 1 / (1 + (Math.hypot(px - q.x, Y(l.k) - 2 - ctx.feetY(), (ZB + ZF) / 2 - q.z) / 13) ** 2));
        ctx.shake(e === CAIU ? 0.5 : 0.35, 0.5);
      }
      poeLaje(n);
    });
  };
  muda([...L], true);

  // ══ AS LÂMINAS ══
  const defs = (SALA.laminas as LaminaDef[]).filter((d) => d.id !== 'boca');
  const lams: Lamina[] = defs.map((d, i) => lamina(kit, d, 7610 + i * 20, () => calcada(J, L, +d.id[1], +d.id[2])));
  const aBoca = lamina(kit, SALA.laminas.at(-1) as LaminaDef, 7900, () => ctx.flag('boca6'));
  boxes.push(...lams.map((l) => l.box), aBoca.box);
  const RISC: Riscavel[] = [...lams, aBoca].map((l) => l.risc!);
  const fora = () => defs.filter((d) => ctx.nao.naoE(d.id)).map((d) => d.id);

  // ══ ONDE SE PISA ══ todas as superfícies na coluna (x, z): [o alto, o de baixo]
  const colunas = (x: number, z: number): [number, number][] => {
    const s: [number, number][] = [[0, -9]];
    if (z <= ZB) {
      s.push([TOPO, 0]);
    } else if (z <= ZF) {
      s.push([SALA.base, 0]);
      for (const p of planos) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) s.push([p.y, p.y - SALA.laje]);
      for (const l of lances) if (x >= l.a && x <= l.b && z >= l.z0 && z <= l.z1) s.push([l.y(z), l.y(z) - 0.5]);
      J.lajes.forEach((l, n) => {
        if (L[n] === CAIU || x < XS[l.a] || x > XS[l.b]) return;
        const y = Y(l.k) - desceu(n, (x - XS[l.a]) / larg(n)) * SALA.andar;
        s.push([y, y - SALA.laje - 0.1]);
      });
    }
    for (const [k, x0, x1] of SALA.janelas) if (z > ZF && z <= ZF + 0.4 && x > x0 && x < x1) s.push([Y(k), Y(k) - 0.3]);
    if (z >= SZ0 && z <= SZ1 && x >= SUB.pe && x <= SX1) s.push([x >= SX0 ? SALA.base : SALA.base * (1 - (Math.floor((SX0 - x) / dp) + 1) / (SUB.n + 1)), 0]);
    if (z >= PAT.z0 && z <= PAT.z1 && x > PAT.x0 - DP.n * DP.fundo) s.push([x >= PAT.x0 ? PAT.y : PAT.y * (1 - (Math.floor((PAT.x0 - x) / DP.fundo) + 1) / (DP.n + 1)), 0]);
    if (noRet(COR.rect, x, z) || noRet(COR.canto, x, z)) s.push([TOPO, TOPO - 0.35]);
    return s;
  };
  const groundY = (x: number, z: number, pes = 0) => Math.max(...colunas(x, z).map(([y]) => y).filter((y) => y <= pes + 0.6), 0);
  // cabe em pé aqui?
  const cabe = (x: number, z: number, pes: number) => {
    const s = colunas(x, z);
    const g = Math.max(...s.map(([y]) => y).filter((y) => y <= pes + 0.6), 0);
    const p = Math.max(g, pes);
    return s.every(([y, b]) => y <= g + 1e-6 || b - p >= CABECA);
  };
  // a laje que desce empurra quem está debaixo, para o lado da ponta que ficou em cima
  const empurra = (dt: number, x: number, z: number, pes: number) => {
    if (z > ZF || z < ZB || cabe(x, z, pes)) return null;
    const n = J.lajes.findIndex((l, i) => L[i] !== CAIU && L[i] !== DEITADA && x >= XS[l.a] && x <= XS[l.b] && pes < Y(l.k) - desceu(i, (x - XS[l.a]) / larg(i)) * SALA.andar - 0.3 && pes > Y(l.k - 1) - 1);
    if (n < 0) return null;
    return { x: x + (L[n] === BAIXA_A ? 1 : -1) * Math.min(0.5, dt * 5), y: groundY(x, z, pes), z, giro: 0 };
  };
  const ult = V(0, 0, 0);
  const prende = (p: THREE.Vector3) => {
    const pes = ctx.feetY();
    const fica = () => void ult.set(p.x, 0, p.z);
    if (p.z > ZF + 0.02 || p.z < ZB || Math.hypot(p.x - ult.x, p.z - ult.z) > 1 || cabe(p.x, p.z, pes)) return fica();
    if (cabe(ult.x, p.z, pes)) p.x = ult.x;
    else if (cabe(p.x, ult.z, pes)) p.z = ult.z;
    else if (cabe(ult.x, ult.z, pes)) p.set(ult.x, p.y, ult.z);
    fica();
  };

  // O CORTE: de fora, por cada porta, só o que a janela dela deixa ver; e as placas de costas, nunca
  const altas = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 6;
  const daS10 = pelaPorta(kit, { eixo: 'x', c: X1, m: SALA.mundo.entrada.z, y: PAT.y, dir: -1 }, altas);
  const costas = semCostas(kit);

  let solved = false;
  let doorK = 0;
  let abrindo = false;
  const estado = () => ({ lajes: L.join(''), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6pescoco = () => ({ ...estado(), fora: fora(), porta: doorK, quieta: anima.every((a) => a.k >= 1), boca: ctx.flag('boca6') });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6pescocoPoe = (l: number[]) => muda(l, true);

  return {
    chapter: 6,
    name: 'Pescoço Duro', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Sem elevador.', 'No elevator.', 'Sin ascensor.'), // (narrador, docs/cap6/textos.md §13: responde ao prédio dela; nada das lâminas nem do alto)
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X1 - 0.9, PAT.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2 - 0.5, // (de frente para o castelo)
    fog: { color: '#0a0a0c', near: 24, far: 48 },
    ambient: { color: 0xa4a4ac, intensity: 2.6 },
    boxes: [...boxes, ...kit.boxes],
    links: [{ id: 'boca6', at: { x: boca.x, z: Z0 - 0.45, dx: 0, dz: -1 }, y: TOPO }],
    dressCorridor: corredor6(),
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[-1, Z1], [1, Z1]]),
    ambience: arDoCastelo(ctx, TOPO, { x: boca.x, z: Z0 }, () => ctx.flag('boca6')),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 13, chega: (_p, face) => face === 6 },
    interactables: [
      {
        pos: V(SALA.mundo.saida.x, 1.3, Z1),
        r: 1.7,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && ctx.feetY() < 0.5 && olhaPara(ctx, 0, 1),
        use: () => {
          if (!solved && ctx.dark() <= 0) ctx.recusa();
        },
      },
      {
        pos: V(cx, TOPO + 1.25, cz),
        r: 1.7,
        label: T('Puxar a corrente', 'Pull the chain', 'Tirar de la cadena'),
        enabled: () => !solved && ctx.feetY() > TOPO - 0.5,
        use: () => {
          if (solved || ctx.dark() > 0) return;
          solved = abrindo = true;
          ctx.sfx('door', 'corrente', V(SALA.mundo.saida.x, 2, Z1));
        },
      },
    ],
    rects: () => [...rects, ...grade, ...lams.flatMap((l) => l.rects()), ...aBoca.rects(), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampPlayer: prende,
    leva: (dt, _q, x, z, pes) => empurra(dt, x, z, pes),
    ritmo: (x, z, pes) => (z <= ZF && z >= ZB && lances.some((l) => x >= l.a && x <= l.b && z >= l.z0 && z <= l.z1 && Math.abs(l.y(z) - pes) < 0.7) ? 0.45 : 1),
    clampDie(p, vel, e, R) {
      const bate = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bate('y', H - R, -1);
      if (p.x < X0 + R) bate('x', X0 + R, 1);
      else if (p.x > X1 - R) bate('x', X1 - R, -1);
      if (p.z < Z0 + R && !(p.y > TOPO && p.x > bx0 && p.x < bx1)) bate('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bate('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => (z <= ZB ? TOPO : z <= ZF ? SALA.base : groundY(x, z, SALA.base)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      ALTO_DA_S11.v = ctx.here() && ctx.feetY() > TOPO - 1.5;
      // o que já não segura larga o que segurava
      const L2 = assenta(J, L, fora());
      if (L2.some((e, i) => e !== L[i])) muda(L2, false);
      for (const d of defs) if (calcada(J, L, +d.id[1], +d.id[2]) && !ctx.nao.naoE(d.id)) ctx.nao.espera(d.id); // (um jogo carregado: a laje já está no lugar dela)
      if (ctx.flag('boca6') && !ctx.nao.naoE('boca')) ctx.nao.espera('boca');
      if (ctx.here() && ctx.nao.riscada('boca')) ctx.milestone('boca6'); // (e lá fora cai a pedra que ela segurava: c6boca.ts)
      anima.forEach((a, n) => {
        if (a.k >= 1) return;
        a.k = Math.min(1, a.k + dt / CAI);
        if (L[n] === CAIU) a.some = a.k * a.k;
        else {
          const alvo = alvoDe(L[n]);
          a.q = [0, 1].map((i) => a.de[i] + (alvo[i] - a.de[i]) * suave(a.k));
        }
        poeLaje(n);
      });
      const olho = ctx.aim().o;
      daS10(olho, ctx.here());
      if (ctx.here()) costas(olho);
      if (abrindo || (solved && doorK < 1)) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
        abrindo = doorK < 1;
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      muda(solved ? [...SALA.final] : J.lajes.map(() => DEITADA), true);
    },
    recomecar() {
      if (!solved) muda(J.lajes.map(() => DEITADA), true);
    },
    estado,
    skip() {
      solved = true;
      doorK = 1;
      door.setOpen(1);
      muda([...SALA.final], true);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
