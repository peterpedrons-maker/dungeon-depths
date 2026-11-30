// CAPÍTULO 2 · SALA 5 · A LOUSA DE PEDRA (docs/cap2/puzzles.md, ficha s5, 3ª rodada; nível 4; `tools/verify_c2_lousa_pedra.mjs`; DESIGN.md §130).
// Fogo + Peso: ESCREVER COM PESO. A 1ª sala que mistura as duas ferramentas (a camada nova é a mistura; a lógica fica no nível da s3).
// Três lousas em fila, cada uma uma grade 3×3 de PLACAS no chão (placa afundada = ponto; a linha 0 é a do fundo, a da parede; a coluna 0 é a da
// esquerda de quem olha para lá: como o mapa do salão da Casa Escreve). Em cima, penduradas no teto, PEDRAS (com PEDRA talhado: o achado da
// palavra): uma corda segura uma pedra SOZINHA ou uma BARRA de ferro com uma pedra em cada ponta. O dado de Fogo queima a corda e o que ela segura
// cai e fica (a placa afunda). O dado de Peso afunda UMA placa e é só ele que faz a Casa ler: ele é o último ponto, e entra por último (para acender,
// o dado tem de estar na mão). Na parede do fundo de cada lousa: à esquerda o MODELO (o glifo a copiar) e «ACENDER N» (N cordas); à direita a
// CÓPIA (a casa lisa, que mostra ao vivo o que está escrito no chão) e os N soquetes, que acendem a cada corda gasta (a última esfria as outras).
// Certo: a cópia fica de ouro e a grade sobe (na porta, a porta abre). Errado: a cópia pisca o que ele escreveu, e o escuro; no escuro as pedras
// voltam para cima.
// Solução (o verificador prova): lousa 1 (DOIS, «ACENDER UM»): queimar a pedra sozinha do canto do fundo à esquerda; o dado no canto da frente à
// direita. Lousa 2 (TRÊS, «ACENDER UM»): queimar a barra do centro com o canto da frente à direita; o dado no canto do fundo à esquerda, EMBAIXO da
// pedra sozinha. Porta (CINCO, «ACENDER DOIS»): queimar a barra longa do fundo (os dois cantos) e a barra do centro com o canto da frente à
// esquerda; o dado no canto da frente à direita, embaixo da pedra sozinha.
// (A ARTE fina é do cenógrafo: aqui é o funcional legível. As pedras e as barras penduradas ficam fora da colisão: estão acima da cabeça, e o
// arremesso de Fogo até as cordas passa por ali, como os pesos da Balança do capítulo 1. Caídas, são sólidas.)
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, corbel, perMeter, pesoMats, seep, tideLine, wetPatch } from '../peso';
import { makeGate, makePlate, type Gate, type Plate } from '../pesoFisica';
import { makeLivePanel } from '../firegrid';
import { shotGate } from './shell';
import { PLANTA_ON, planDoors } from '../plan';
import { drawGlyph } from '../../book/font';
import { glyphsOf } from '../../story/lexicon';
import type { Box, Ctx, Rect, Room } from '../types';
import type { Inscription } from '../inscription';
import { T } from '../../i18n';

// ── as lousas e a geometria do verificador (tools/verify_c2_lousa_pedra.mjs, `LOUSAS` e `GEO`): NÃO mude um sem mudar o outro ──
const LOUSAS: { alvo: string; n: number; frase: string; grupos: number[][] }[] = [
  { alvo: 'n2', n: 1, frase: 'n1', grupos: [[0], [4], [6, 7]] },
  { alvo: 'n3', n: 1, frase: 'n1', grupos: [[4, 8], [0], [2]] },
  { alvo: 'n5', n: 2, frase: 'n2', grupos: [[0, 2], [4, 6], [8], [5, 7], [3]] },
];
const SOLUCAO = [
  { queima: [0], dado: 8 },
  { queima: [0], dado: 0 },
  { queima: [0, 1], dado: 8 },
]; // (índices em `grupos`; só para o `skip` e os testes)
const G = {
  RX: 5.0, Z1: 2.0, Z0: -22.0, TETO: 4.4,
  passo: 1.8,
  placa: 0.7,
  secoes: [
    { zc: -2.0, parede: -6.0 },
    { zc: -10.0, parede: -14.0 },
    { zc: -18.0, parede: -22.0 },
  ],
  pedra: { w: 0.44, h: 0.3 },
  barra: 0.08,
  pendura: 2.1,
  modelo: { x: -3.85, y: 1.35, tam: 0.6 },
  copia: { x: -2.55, y: 1.35, tam: 0.6 },
  frase: { y: 1.85 },
};
const TW = 0.4; // as paredes de fora
const HW = 1.0; // a meia largura do arco das grades
const ARCH = 2.9; // o alto do arco
const HIT = 0.24; // o dado de Fogo a menos disto de uma corda a queima
const BURN = 0.8; // a corda queimando até soltar (depois da cena do dado)
const GRADE_Z = -10.0; // (a grade para o fundo do salão, na parede da direita, na lousa 2: o atalho que só abre depois da s18; planta_cap2.py)
const PEDRA_X = -3.6; // a pedra de amostra no pedestal, com PEDRA talhado (o achado da palavra), logo depois da entrada
const PEDRA_Z = 0.9;

type GState = 'hang' | 'burn' | 'fall' | 'down';
interface Grupo {
  L: number;
  k: number; // índice em LOUSAS[L].grupos
  cells: number[];
  g: THREE.Group; // as pedras e a barra (anda inteiro)
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  rx: number;
  rz: number; // onde a corda desce
  yTop: number; // de onde a corda sai (o alto da pedra, ou o olhal da barra)
  state: GState;
  t: number;
  y: number; // o quanto o grupo já desceu (≤ 0)
  vy: number;
  boxes: Box[]; // (caídas: as do dado)
  rects: Rect[]; // (caídas: as do jogador)
}

export function buildC2LousaPedra(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(740);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { RX, Z1, Z0, TETO: RH } = G;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number, y0 = 0, rect = true) => {
    B.stone(x1 - x0, h - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + h) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, h, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1]);
  };
  // (a sala foi feita para a porta no fundo e a entrada na frente, as duas no meio: a planta tem de dizer o mesmo)
  const PD = planDoors('A Lousa de Pedra'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('A Lousa de Pedra: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const cell = (s: number, i: number) => ({ x: ((i % 3) - 1) * G.passo, z: G.secoes[s].zc + (Math.floor(i / 3) - 1) * G.passo });

  // ══ O CHÃO, O TETO E AS PAREDES DE FORA ══
  kit.add(floorPlane(-RX, RX, Z0, Z1, 0, M.floor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RH, [], ceilM, 0.5));
  wallBox(-RX - TW, Z0, -RX, Z1, RH); // esquerda
  // a direita, com o vão da grade para o fundo do salão (na lousa 2)
  const GR0 = GRADE_Z - 1.0;
  const GR1 = GRADE_Z + 1.0;
  const GRH = 2.6;
  wallBox(RX, Z0, RX + TW, GR0, RH);
  wallBox(RX, GR1, RX + TW, Z1, RH);
  wallBox(RX, GR0, RX + TW, GR1, RH, GRH, false);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });

  // ══ A GRADE PARA O FUNDO DO SALÃO (fechada: abre por dentro, depois da s18; por ora, as barras e o escuro atrás) ══
  {
    const deep = 1.6;
    const dark = new THREE.MeshBasicMaterial({ color: 0x040505 });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(GR1 - GR0, GRH), dark);
    back.position.set(RX + deep, GRH / 2, GRADE_Z);
    back.rotation.y = -Math.PI / 2;
    kit.group.add(back);
    for (const [z, ry] of [[GR0, 0], [GR1, Math.PI]] as const) {
      const side = new THREE.Mesh(new THREE.PlaneGeometry(deep, GRH), M.wall);
      side.position.set(RX + deep / 2, GRH / 2, z);
      side.rotation.y = ry;
      kit.group.add(side);
    }
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(deep, GR1 - GR0), M.ceil);
    lid.rotation.x = Math.PI / 2;
    lid.position.set(RX + deep / 2, GRH, GRADE_Z);
    kit.group.add(lid);
    kit.add(floorPlane(RX, RX + deep, GR0, GR1, 0, M.floor, 2 * ST), false);
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, GRH, 0.04), M.iron);
      b.position.set(RX + 0.12, GRH / 2, GR0 + 0.08 + ((GR1 - GR0 - 0.16) * i) / n);
      B.add(b);
    }
    for (const y of [0.3, 1.4, GRH - 0.08]) B.add(placed(new THREE.BoxGeometry(0.07, 0.07, GR1 - GR0), M.ironDark, RX + 0.12, y, GRADE_Z));
    boxes.push({ min: V(RX, 0, GR0), max: V(RX + 0.2, GRH, GR1) });
    rects.push([RX, GR0, RX + 0.2, GR1]);
  }

  // ══ AS PAREDES DAS GRADES (G1, G2): o arco no meio, o nicho do contrapeso à direita dele, o resto cheio até o teto ══
  // (o nicho fica à DIREITA do arco: à esquerda estão o modelo e a cópia)
  const gateWall = (z: number) => {
    const nA = HW;
    const nB = HW + 1.1;
    wallBox(-RX, z - 0.2, -HW, z + 0.2, RH);
    wallBox(nB, z - 0.2, RX, z + 0.2, RH);
    wallBox(nA, z - 0.2, nB, z - 0.06, RH, 0, false); // (o fundo do nicho: o contrapeso pendurado na frente)
    rects.push([nA, z - 0.2, nB, z + 0.62]);
    B.stone(2 * HW, RH - ARCH, 0.4, M.wall, 0, (ARCH + RH) / 2, z);
    boxes.push({ min: V(-HW, ARCH, z - 0.2), max: V(HW, RH, z + 0.2) });
    for (const s of [-1, 1]) {
      B.stone(0.16, ARCH, 0.5, M.dressed, s * (HW + 0.08), ARCH / 2, z);
      boxes.push({ min: V(s < 0 ? -HW - 0.16 : HW, 0, z - 0.25), max: V(s < 0 ? -HW : HW + 0.16, ARCH, z + 0.25) });
    }
    B.stone(2 * HW + 0.32, 0.24, 0.52, M.dressed, 0, ARCH + 0.12, z);
    boxes.push({ min: V(-HW - 0.16, ARCH, z - 0.26), max: V(HW + 0.16, ARCH + 0.24, z + 0.26) });
  };
  const gates: Gate[] = [];
  for (const s of [0, 1]) {
    gateWall(G.secoes[s].parede);
    gates.push(makeGate(kit, ctx, B, M, { z: G.secoes[s].parede, hw: HW, top: 2.2, rise: 2.05, cwSide: 1, postigo: false }));
  }

  // ══ A PEDRA DE AMOSTRA (o achado de PEDRA: um objeto rotulado, a mesma pedra que pende das cordas, num pedestal com o nome talhado) ══
  {
    const PH = 0.95;
    B.stone(0.56, PH, 0.56, M.dressed, PEDRA_X, PH / 2, PEDRA_Z);
    B.stone(0.66, 0.06, 0.66, M.dressed, PEDRA_X, PH + 0.03, PEDRA_Z);
    const st = new THREE.Mesh(new THREE.BoxGeometry(G.pedra.w, G.pedra.h, G.pedra.w), stoneMats());
    st.position.set(PEDRA_X, PH + 0.06 + G.pedra.h / 2, PEDRA_Z);
    st.rotation.y = 0.18;
    st.castShadow = true;
    kit.add(st);
    kit.solid(new THREE.Box3(V(PEDRA_X - 0.33, 0, PEDRA_Z - 0.33), V(PEDRA_X + 0.33, PH + 0.06 + G.pedra.h, PEDRA_Z + 0.33)));
    kit.inscribe({ words: ['pedra'], x: PEDRA_X, y: 0.55, z: PEDRA_Z + 0.285, nx: 0, nz: 1, size: 0.26, age: 0.2, seed: 501, frame: true });
  }

  // ══ AS TRÊS LOUSAS ══
  const plates: Plate[][] = [];
  const grupos: Grupo[] = [];
  const stoneOn: boolean[][] = LOUSAS.map(() => Array(9).fill(false));
  const stoneMat = stoneMats();
  const ropeGeo = new THREE.BoxGeometry(0.045, 1, 0.045);
  const ringGeo = new THREE.TorusGeometry(0.07, 0.018, 4, 8);
  interface Wall {
    modelo: Inscription;
    frase: Inscription;
    live: ReturnType<typeof makeLivePanel>;
    socks: THREE.MeshBasicMaterial[];
  }
  const walls: Wall[] = [];
  LOUSAS.forEach((L, li) => {
    const sec = G.secoes[li];
    // as placas (o jogador anda em cima delas: gente não afunda placa)
    plates.push(
      Array.from({ length: 9 }, (_, i) => {
        const c = cell(li, i);
        const p = makePlate(kit, ctx, { x: c.x, z: c.z, half: G.placa, load: () => stoneOn[li][i], quiet: () => ctx.die.face === 3 && ctx.die.thrown });
        boxes.push(...p.boxes);
        return p;
      }),
    );
    // os grupos pendurados
    L.grupos.forEach((cells, k) => {
      const g = new THREE.Group();
      kit.group.add(g);
      const y0 = G.pendura;
      const parts: THREE.Mesh[] = [];
      for (const i of cells) {
        const c = cell(li, i);
        const m = new THREE.Mesh(new THREE.BoxGeometry(G.pedra.w, G.pedra.h, G.pedra.w), stoneMat);
        m.position.set(c.x, y0 + G.pedra.h / 2, c.z);
        m.castShadow = true;
        m.userData.noCollide = true; // (pendurada acima da cabeça; caída, as caixas dela são as do grupo: §124)
        parts.push(m);
        g.add(m);
      }
      let rx = cell(li, cells[0]).x;
      let rz = cell(li, cells[0]).z;
      let yTop = y0 + G.pedra.h;
      if (cells.length === 2) {
        // a barra de ferro por cima das duas pedras, com o olhal no meio (lê-se «uma corda, duas pedras»)
        const a = cell(li, cells[0]);
        const b = cell(li, cells[1]);
        const len = Math.hypot(b.x - a.x, b.z - a.z) + G.pedra.w * 0.6;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, G.barra, len), M.iron);
        bar.position.set((a.x + b.x) / 2, y0 + G.pedra.h + G.barra / 2, (a.z + b.z) / 2);
        bar.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
        bar.castShadow = true;
        bar.userData.noCollide = true; // (as caixas são as do grupo caído)
        g.add(bar);
        // os estribos que prendem a barra em cada pedra (duas chapas descendo pelos lados)
        for (const c of [a, b]) {
          const st = new THREE.Mesh(new THREE.BoxGeometry(G.pedra.w + 0.04, 0.12, 0.05), M.ironDark);
          st.position.set(c.x, y0 + G.pedra.h - 0.04, c.z);
          st.rotation.y = bar.rotation.y + Math.PI / 2;
          st.userData.noCollide = true;
          g.add(st);
        }
        rx = (a.x + b.x) / 2;
        rz = (a.z + b.z) / 2;
        yTop = y0 + G.pedra.h + G.barra;
        const eye = new THREE.Mesh(ringGeo, M.iron);
        eye.position.set(rx, yTop + 0.06, rz);
        eye.userData.noCollide = true;
        g.add(eye);
      }
      // a corda (até o argolão no teto) e o argolão
      const ropeMat = lambert(null, 0x8a7550);
      const rope = new THREE.Mesh(ropeGeo, ropeMat);
      rope.userData.noCollide = true; // (fina, acima da cabeça)
      kit.group.add(rope);
      const ring = new THREE.Mesh(ringGeo, M.ironDark);
      ring.position.set(rx, RH - 0.06, rz);
      ring.rotation.x = Math.PI / 2;
      ring.userData.noCollide = true;
      kit.group.add(ring);
      B.add(placed(new THREE.BoxGeometry(0.16, 0.03, 0.16), M.ironDark, rx, RH - 0.015, rz));
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
      flame.center.set(0.5, 0);
      flame.scale.set(0.22, 0.34, 1);
      flame.visible = false;
      kit.group.add(flame);
      const gr: Grupo = { L: li, k, cells, g, rope, ropeMat, flame, rx, rz, yTop, state: 'hang', t: 0, y: 0, vy: 0, boxes: [], rects: [] };
      // as caixas e os retângulos de quando ele estiver no chão (pedras e barra; a barra diagonal, em pedaços ao longo dela)
      const top = G.pedra.h;
      for (const i of cells) {
        const c = cell(li, i);
        const h = G.pedra.w / 2;
        gr.boxes.push({ min: V(c.x - h, -50, c.z - h), max: V(c.x + h, -50, c.z + h) });
        gr.rects.push([c.x - h, c.z - h, c.x + h, c.z + h]);
      }
      if (cells.length === 2) {
        const a = cell(li, cells[0]);
        const b = cell(li, cells[1]);
        const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
        for (let s = 1; s < n; s++) {
          const x = a.x + ((b.x - a.x) * s) / n;
          const z = a.z + ((b.z - a.z) * s) / n;
          gr.boxes.push({ min: V(x - 0.08, -50, z - 0.08), max: V(x + 0.08, -50, z + 0.08) });
          gr.rects.push([x - 0.06, z - 0.06, x + 0.06, z + 0.06, top + G.barra]);
        }
      }
      void parts;
      grupos.push(gr);
    });
    // a parede do fundo: o modelo, «ACENDER N», a cópia e os soquetes (na face de quem olha da grade)
    const wz = sec.parede + (li < 2 ? 0.205 : 0.03);
    const modelo = kit.inscribe({ words: [L.alvo], x: G.modelo.x, y: G.modelo.y, z: wz, nx: 0, nz: 1, size: G.modelo.tam, age: 0.15, seed: 520 + li, frame: true });
    const frase = kit.inscribe({ words: ['acender', L.frase], x: G.modelo.x, y: G.frase.y, z: wz, nx: 0, nz: 1, size: 0.26, age: 0.2, seed: 530 + li, lead: true });
    const copia = kit.inscribe({ words: [null], x: G.copia.x, y: G.copia.y, z: wz, nx: 0, nz: 1, size: G.copia.tam, age: 0.15, seed: 540 + li, frame: true });
    const live = makeLivePanel(copia);
    live.draw([]);
    const socks: THREE.MeshBasicMaterial[] = [];
    for (let j = 0; j < L.n; j++) {
      const sx = G.copia.x + (j - (L.n - 1) / 2) * 0.42;
      kit.box(0.3, 0.3, 0.14, kit.stone, sx, G.frase.y, wz + 0.07, false);
      boxes.push({ min: V(sx - 0.15, G.frase.y - 0.15, wz), max: V(sx + 0.15, G.frase.y + 0.15, wz + 0.15) });
      rects.push([sx - 0.15, wz - 0.05, sx + 0.15, wz + 0.15, G.frase.y + 0.15]); // (o soquete sai 15 cm da parede: §124)
      const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
      socks.push(m);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6), m);
      dot.position.set(sx, G.frase.y, wz + 0.145);
      kit.group.add(dot);
    }
    walls.push({ modelo, frase, live, socks });
  });

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas; cada lousa com duas de cada lado) ══
  const TL = 30;
  G.secoes.forEach((s, i) => {
    for (const sx of [-1, 1]) {
      for (const z of [s.parede + 1.9, s.zc + 1.4]) {
        if (sx > 0 && Math.abs(z - GRADE_Z) < 1.4) continue;
        kit.torch(sx * (RX - 0.05), 2.0, z, -sx, 0, i * 1.3 + z, 0xff9a3c, TL);
        kit.soot(sx * RX, 2.5, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.55));
      }
    }
  });
  // os argolões do teto e as vigas: uma viga de pedra correndo a sala pelo meio de cada parede de grade (o teto pesa: o capítulo do Peso)
  for (const s of G.secoes) for (const sx of [-1, 1]) corbel(B, M, sx * RX, RH - 0.35, s.parede + (s.parede === Z0 ? 0.3 : 0.2) + 0.25, -sx, 0, 0.6);

  // ══ O DESGASTE (a água do capítulo) ══
  tideLine(kit, -RX, Z1, -RX, Z0, 0, 1, 0, 0.6);
  tideLine(kit, RX, Z1, RX, GR1, 0, -1, 0, 0.5);
  seep(kit, -RX, RH - 0.05, -9.0, 1, 0, 2.6, 0.5);
  seep(kit, RX, RH - 0.05, -17.5, -1, 0, 2.4, 0.5);
  wetPatch(kit, -4.0, 0, -12.5, 0.9, 1.4, 5, 0.2);
  wetPatch(kit, 4.1, 0, -20.6, 0.8, 1.1, 8, 0);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  const st = LOUSAS.map(() => ({ used: 0, solved: false, readT: 0, failT: -1, glow: 0 }));
  let doorK = 0;
  let solved = false;
  let releaseDie = false; // (depois do erro, o dado volta sozinho para a mão)
  let aimIdx = -1; // a corda sob a mira (o motor pergunta com fireAim)
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1; // o arremesso mirou esta corda: só ela queima neste voo
  let prevState = ctx.die.state;
  let clock = 0;
  const gate = shotGate(ctx.die);
  const lousaAt = (z: number) => (z > G.secoes[0].parede ? 0 : z > G.secoes[1].parede ? 1 : 2);
  // a lousa em que se pode queimar agora: a da seção do jogador, não resolvida, não errando, com cordas
  const armed = (li: number) => !st[li].solved && st[li].failT < 0 && st[li].used < LOUSAS[li].n && li === lousaAt(ctx.player.pos.z);
  const ropeBottom = (gr: Grupo) => gr.yTop + gr.y;
  const setRope = (gr: Grupo, len: number) => {
    gr.rope.visible = len > 0.01;
    gr.rope.scale.y = Math.max(0.01, len);
    gr.rope.position.set(gr.rx, RH - len / 2, gr.rz);
  };
  const hang = (gr: Grupo) => {
    gr.state = 'hang';
    gr.y = 0;
    gr.vy = 0;
    gr.t = 0;
    gr.g.position.y = 0;
    gr.flame.visible = false;
    gr.ropeMat.color.setHex(0x8a7550);
    setRope(gr, RH - gr.yTop);
    for (const b of gr.boxes) b.min.y = b.max.y = -50;
    for (const i of gr.cells) stoneOn[gr.L][i] = false;
  };
  const land = (gr: Grupo) => {
    gr.state = 'down';
    for (const i of gr.cells) stoneOn[gr.L][i] = true;
  };
  for (const gr of grupos) hang(gr);
  const burn = (gr: Grupo) => {
    gr.state = 'burn';
    gr.t = 0;
    st[gr.L].used++;
    ctx.sfx('ignite', `lpedra${gr.L}-${gr.k}`);
  };
  const resetLousa = (li: number) => {
    for (const gr of grupos) if (gr.L === li) hang(gr);
    for (const p of plates[li]) p.reset();
    st[li].used = 0;
    st[li].readT = 0;
    st[li].failT = -1;
  };
  // o desenho do chão agora (as placas afundadas)
  const drawing = (li: number) => plates[li].map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0);
  const target = (li: number) => [...(glyphsOf(LOUSAS[li].alvo)[0]?.p ?? [])].sort((a, b) => a - b);
  const settled = (li: number) => grupos.every((gr) => gr.L !== li || gr.state === 'hang' || gr.state === 'down');
  // o dado de Peso parado numa placa LIVRE desta lousa (não em cima de pedra)
  const dieOnFree = (li: number) => ctx.die.face === 2 && ctx.die.state === 'rest' && plates[li].some((p, i) => !stoneOn[li][i] && p.holds() && p.down);

  const ropeHit = (gr: Grupo, p: THREE.Vector3) => gr.state === 'hang' && Math.hypot(p.x - gr.rx, p.z - gr.rz) < HIT && p.y > ropeBottom(gr) - 0.3 && p.y < RH;

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    const d = ctx.die;
    // o voo começou: se a mira estava numa corda, só ela queima neste arremesso
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') {
      lock = -1;
      releaseDie = false;
    }
    prevState = d.state;
    // ── o dado de Fogo nas cordas ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      for (const gr of grupos) {
        if (!ropeHit(gr, d.pos)) continue;
        if (lock >= 0 && grupos[lock] !== gr) continue;
        const li = gr.L;
        if (!gate.take()) break;
        if (armed(li)) burn(gr);
        else ctx.sfx('error'); // (a corda está fria: as cordas desta lousa acabaram, ou ela já foi lida)
        break;
      }
    }
    // ── as cordas queimando e as pedras caindo ──
    for (const gr of grupos) {
      if (gr.state === 'burn') {
        if (!ctx.paused()) gr.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, gr.t / BURN);
        gr.flame.visible = true;
        gr.flame.material.map = kit.frame(t * 9 + gr.k * 2 + gr.L);
        gr.flame.position.set(gr.rx, gr.yTop + 0.02, gr.rz + 0.03);
        gr.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          gr.state = 'fall';
          gr.vy = 0;
          gr.flame.visible = false;
          setRope(gr, (RH - gr.yTop) * 0.45); // (o pedaço de cima fica preso no argolão, queimado)
        }
      } else if (gr.state === 'fall') {
        gr.vy -= 14 * dt;
        gr.y += gr.vy * dt;
        const floor = -G.pendura + 0.07;
        if (gr.y <= floor) {
          gr.y = floor;
          land(gr);
          ctx.sfx('plate');
        }
      }
      if (gr.state === 'down') {
        // a pedra acompanha a placa que ela afundou
        const p = plates[gr.L][gr.cells[0]];
        gr.y = -G.pendura + 0.07 - 0.07 * p.k;
      }
      gr.g.position.y = gr.y;
      const on = gr.state === 'down' || (gr.state === 'fall' && gr.y < -G.pendura + 0.5);
      for (let j = 0; j < gr.boxes.length; j++) {
        const b = gr.boxes[j];
        const isStone = j < gr.cells.length;
        const y0 = G.pendura + gr.y;
        b.min.y = on ? y0 + (isStone ? 0 : G.pedra.h) : -50;
        b.max.y = on ? y0 + (isStone ? G.pedra.h : G.pedra.h + G.barra) : -50;
      }
    }
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const [i, gr] of grupos.entries()) if (gr.state === 'hang') gr.ropeMat.color.setHex(aimed === i ? 0xe0b878 : 0x8a7550);
    // ── as placas ──
    for (const row of plates) for (const p of row) p.update(dt);
    // ── cada lousa: a cópia ao vivo, os soquetes, a leitura ──
    LOUSAS.forEach((L, li) => {
      const s = st[li];
      const w = walls[li];
      for (let j = 0; j < w.socks.length; j++) w.socks[j].color.setHex(s.solved ? 0xffd36b : j < s.used ? 0xff7a2e : 0x2a1a14);
      if (s.solved) {
        w.live.draw(target(li), [], '#ffd36b', 1.2);
      } else if (s.failT >= 0) {
        if (!ctx.paused()) s.failT -= dt;
        const blink = Math.floor(s.failT * 6) % 2 === 0;
        w.live.draw(blink ? drawing(li) : [], [], '#ff8a5a', 0.6);
        if (s.failT < 0) {
          s.failT = 99; // (o escuro: espera a Casa repor)
          ctx.blackout(2.5, () => {
            resetLousa(li);
            releaseDie = true;
            ctx.sfx('rise');
          });
        }
      } else {
        w.live.draw(drawing(li), [], '#ffb048', 0.3);
        // a leitura: as N cordas caíram e o dado de Peso descansa numa placa livre
        if (s.used === L.n && settled(li) && dieOnFree(li)) {
          if (!ctx.paused()) s.readT += dt;
          if (s.readT > 0.6) {
            s.readT = 0;
            const ok = drawing(li).join() === target(li).join();
            if (ok) {
              s.solved = true;
              ctx.sfx('piece');
              if (li < 2) ctx.sfx('door');
            } else {
              ctx.sfx('error');
              ctx.caption(T('A Casa não aceitou', 'The House did not accept it', 'La Casa no lo aceptó'), T('Não era isso.', "That wasn't it.", 'No era eso.'), '#cfc6e8');
              s.failT = 1.4; // (a cópia pisca o que ele escreveu; depois o escuro, e no escuro as pedras voltam para cima)
            }
          }
        } else s.readT = 0;
      }
      // o modelo e a frase acendem quando a lousa foi lida certa
      s.glow += ((s.solved ? 1 : 0) - s.glow) * Math.min(1, dt * 4);
      for (const p of [...w.modelo.panels, ...w.frase.panels]) p.fire = s.glow;
    });
    // ── as grades e a porta ──
    gates[0].open = st[0].solved ? 1 : 0;
    gates[1].open = st[1].solved ? 1 : 0;
    for (const g of gates) g.update(dt);
    if (st[2].solved && !solved) {
      solved = true;
      ctx.sfx('door');
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    }
    doorK += ((solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__lousaPedra = {
      state: () => ({
        lousas: st.map((s, li) => ({ ...s, drawing: drawing(li), target: target(li), stones: stoneOn[li].map((v, i) => (v ? i : -1)).filter((i) => i >= 0) })),
        grupos: grupos.map((g) => `${g.L}:${g.cells.join('-')}:${g.state}`),
        solved,
        door: +doorK.toFixed(2),
        gates: gates.map((g) => +g.k.toFixed(2)),
        lock,
      }),
      // onde ficam as coisas (para os testes mirarem de verdade): a corda de cada grupo, a placa de cada casa
      rope: (li: number, k: number) => {
        const gr = grupos.find((g) => g.L === li && g.k === k)!;
        return [gr.rx, gr.yTop + 0.25, gr.rz];
      },
      cell: (li: number, i: number) => {
        const c = cell(li, i);
        return [c.x, c.z];
      },
      burn: (li: number, k: number) => {
        const gr = grupos.find((g) => g.L === li && g.k === k)!;
        if (gr.state === 'hang' && armed(li)) burn(gr);
      },
      G,
      LOUSAS,
    };

  return {
    chapter: 2,
    name: 'A Lousa de Pedra',
    subtitle: T('A pedra escreve.', 'Stone writes.', 'La piedra escribe.'), // (provisório: o narrador revisa)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 7, far: 28 },
    ambient: { color: 0x5c7c76, intensity: 0.95 },
    boxes: [...boxes, ...kit.boxes, ...gates.flatMap((g) => g.boxes), ...grupos.flatMap((g) => g.boxes)],
    ambience: { size: 0.75, drips: [{ x: -4.0, y: 0, z: -12.5 }, { x: 4.1, y: 0, z: -20.6 }] },
    // a mira de Fogo: sobre uma corda ainda presa, da lousa onde o jogador está, se ainda há cordas
    fireAim(o, d) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = d.x * d.x + d.z * d.z;
      if (hh > 1e-6)
        grupos.forEach((gr, i) => {
          if (gr.state !== 'hang' || !armed(gr.L)) return;
          const tt = ((gr.rx - o.x) * d.x + (gr.rz - o.z) * d.z) / hh;
          if (!(tt > 0.3 && tt < 12)) return;
          const lat = Math.hypot(o.x + d.x * tt - gr.rx, o.z + d.z * tt - gr.rz);
          const py = o.y + d.y * tt;
          if (lat > 0.2 || py < ropeBottom(gr) - 0.25 || py > RH) return;
          if (tt < bt) {
            bt = tt;
            bi = i;
            best = V(gr.rx, Math.max(ropeBottom(gr) + 0.06, Math.min(RH - 0.1, py)), gr.rz);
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
      grupos.forEach((gr, i) => {
        if (gr.state !== 'hang' || !armed(gr.L)) return;
        if (lock >= 0 && lock !== i) return;
        const q = V(gr.rx, Math.max(ropeBottom(gr) + 0.06, Math.min(RH - 0.1, p.y)), gr.rz);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      });
      return best;
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...(gates.map((g) => g.rect()).filter(Boolean) as Rect[]), ...grupos.filter((g) => g.state === 'down').flatMap((g) => g.rects)],
    clampDie(p, vel, e, R) {
      if (p.y > RH - R) {
        p.y = RH - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -RX + R) {
        p.x = -RX + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > RX - R) {
        p.x = RX - R;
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
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor: () => 0,
    // o dado de Peso numa placa fica (é ele que faz a Casa ler); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && plates.some((row) => row.some((p) => p.holds())),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      LOUSAS.forEach((_, li) => {
        resetLousa(li);
        st[li].solved = false;
        st[li].glow = 0;
      });
      for (const g of gates) {
        g.open = 0;
        g.set(0);
      }
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
    },
    skip() {
      // resolvida: as três lousas escritas (as pedras da resposta no chão), as grades em cima e a porta aberta, sem som
      LOUSAS.forEach((_, li) => {
        for (const k of SOLUCAO[li].queima) {
          const gr = grupos.find((g) => g.L === li && g.k === k)!;
          gr.state = 'down';
          gr.y = -G.pendura;
          setRope(gr, (RH - gr.yTop) * 0.45);
          gr.ropeMat.color.setHex(0x2a2018);
          land(gr);
        }
        st[li].solved = true;
        st[li].used = LOUSAS[li].n;
        st[li].glow = 1;
        for (const p of plates[li]) p.force(false);
        for (const k of SOLUCAO[li].queima) for (const i of LOUSAS[li].grupos[k]) plates[li][i].force(true);
      });
      for (const g of gates) {
        g.open = 1;
        g.set(1);
      }
      solved = true;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}

function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

// A PEDRA (a mesma pendurada, caída e no pedestal): pedra clara de cantaria, LISA, mais larga que alta. O nome dela (PEDRA) fica talhado só no
// PEDESTAL da amostra, como no Museu: com o glifo nas faces (três pontos num quadro), uma pedra cúbica lia como um DADO mostrando três, numa sala em
// que os pontos são números. Uma textura só para a sala inteira.
let stoneM: THREE.MeshLambertMaterial[] | null = null;
function stoneMats() {
  if (stoneM) return stoneM;
  const N = 64;
  const mk = (glyph: boolean) => {
    // (`glyph`: o PEDRA nas faces; desligado: ver acima)
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d')!;
    g.fillStyle = '#8f938c';
    g.fillRect(0, 0, N, N);
    let s = glyph ? 77 : 31;
    for (let i = 0; i < 260; i++) {
      s = (s * 16807) % 2147483647;
      g.fillStyle = i % 3 === 0 ? '#7c807a' : i % 3 === 1 ? '#a2a69e' : '#868a84';
      g.fillRect(s % N, Math.floor(s / N) % N, 2, 1);
    }
    g.fillStyle = '#5e625c';
    g.fillRect(0, 0, N, 2);
    g.fillRect(0, N - 2, N, 2);
    g.fillRect(0, 0, 2, N);
    g.fillRect(N - 2, 0, 2, N);
    if (glyph) {
      const def = glyphsOf('pedra')[0];
      if (def) {
        drawGlyph(g, def, N / 2, N / 2 + 1, 74, '#3a3c38'); // (o sulco: a sombra embaixo)
        drawGlyph(g, def, N / 2, N / 2, 74, '#d8d6cc');
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return lambert(t);
  };
  const side = mk(false);
  stoneM = [side, side, side, side, side, side];
  return stoneM;
}
