// CAPÍTULO 2 · SALA 2 · OS QUATRO PRATOS (a 2ª introdução do Peso, refeita pela régua em 07/12: docs/DIFICULDADE.md §11.2 item 7; DESIGN.md §172;
// PUZZLES.md, Sala 27; `tools/verify_c2_pratos.mjs`). Só o Peso.
// A planta do capítulo 2 (a caixa de sempre, 12 × 23 m): entra-se pelo sul, a 0; sai-se pelo norte, 2,5 m abaixo.
//  - A 1ª METADE (a própria mecânica, sem julgar): quatro balancinhas SOLTAS em fila, com pedras presas no prato da esquerda (um pequeno; dois
//    pequenos; um grande; um grande e um pequeno) e o da direita vazio. O dado de Peso parado num prato pesa 2 (como um GRANDE, como dois
//    PEQUENOS); MAIS acende no prato que desce, MENOS no que sobe, IGUAL no poste com a balança no meio (a palavra que acende quando o sentido
//    acontece: é a única ajuda que o jogo dá, a dos glifos).
//  - A 2ª METADE (uma sala de ESPAÇO): um fosso de 2,5 m; a fila S (a borda), ilhas de pedra e quatro balanças grandes de pratos POR CIMA (Roberval):
//    [prato][pilar][prato]. Nivelada, a balança é ponte (os dois pratos rentes ao chão). Pendida, o prato leve sobe 1,5 m (um degrau que não se
//    sobe, e onde o dado só para de perto) e o pesado desce 1,5 m (quem pisa cai no fosso: o escuro e a volta à entrada, com o dado na mão). O
//    PILAR do meio não mexe. A Casa não pesa gente. Os lados que não são passagem têm GRADE do fosso ao teto: anda-se e o dado passa só pelas
//    passagens. A porta: o alto da escada (G), no meio do muro norte.
// Solução (as letras do bloco SALA são só dos testes e do PUZZLES.md): o dado em Ab (o prato leve, à direita, da balança da entrada); atravessar até
// a ilha da direita; recolher; do pilar de B, o dado em Ba; atravessar até o pilar de C; recolher; o dado em Ca (o prato de C mais perto da borda,
// que fica para trás); atravessar Cb até o pilar de D; recolher; o dado em Da (o da esquerda, que não leva a nada); atravessar Db até o G.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, perMeter, pesoMats, seep, shallowPool, stoneBeam, corbel, tideLine } from '../peso';
import { makeScale, type Mass, type Scale } from '../pesoFisica';
import { stairs } from './shell';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// A grade da 2ª metade: o ladrilho (c, r) vai de x = x0 + c·tw a x0 + (c+1)·tw e de z = zS − (r+1)·td a zS − r·td (r cresce para o norte). A fila 0
// é a borda S (chão, a 0); as filas 1 a 5 são o fosso (o chão dele a `baixo`); na fila 6 só o G (o alto da escada) é chão: o resto é o muro norte.
// `fixos`: as ilhas de pedra (chão, a 0). Cada balança: os ladrilhos do prato a, do pilar e do prato b (em linha), e as pedras presas em cada prato
// (P = PEQUENO, pesa 1; G = GRANDE, pesa 2). O dado de Peso parado num prato pesa 2. `curso`: o quanto um prato sobe ou desce quando pende.
const SALA = {
  "grade": { "cols": 5, "rows": 7, "tw": 2.24, "td": 2.0, "x0": -5.6, "zS": -3 },
  "baixo": -2.5, "teto": 3.3, "curso": 1.5,
  "fixos": [[0, 1], [4, 1], [3, 2], [4, 4], [3, 5], [4, 5]],
  "balancas": [
    { "id": "A", "a": [1, 1], "p": [2, 1], "b": [3, 1], "pa": ["G", "P"], "pb": ["P"] },
    { "id": "B", "a": [2, 3], "p": [3, 3], "b": [4, 3], "pa": ["P"], "pb": ["G", "P"] },
    { "id": "C", "a": [1, 2], "p": [1, 3], "b": [1, 4], "pa": ["P", "P"], "pb": ["G", "G"] },
    { "id": "D", "a": [0, 5], "p": [1, 5], "b": [2, 5], "pa": ["G"], "pb": ["G", "P", "P"] }
  ],
  "saida": [2, 6]
}; // fim da SALA

const { cols: NC, rows: NR, tw: TWX, td: TDZ, x0: GX0, zS: GZS } = SALA.grade;
const LOW = SALA.baixo; // o chão do fosso
const RH = SALA.teto; // o teto (o mesmo nas duas metades: em cima fica o chão da Cisterna)
const CURSO = SALA.curso;
const TW = 0.4; // espessura das paredes
const RX = 5.6; // meia largura da sala (por dentro)
const Z1 = 2; // a parede da entrada
const Z0 = -21; // a parede da porta
const tx0 = (c: number) => GX0 + c * TWX;
const tz0 = (r: number) => GZS - (r + 1) * TDZ; // a borda norte da fila r
const tz1 = (r: number) => GZS - r * TDZ; // a borda sul
const ZF1 = tz0(0); // a borda do fosso (o fim da fila S)
const ZF0 = tz1(NR - 1); // o muro norte do fosso
const [GC, GR] = SALA.saida;
const GXA = tx0(GC);
const GXB = GXA + TWX;
const ZST = tz0(GR); // o alto da escada (o fim do G)
const ZSL = Z0 + 0.6; // o pé da escada
const NSTEP = 14;
const PESO: Record<string, number> = { P: 1, G: 2 };
const XS = [-4.6, -2.0, 2.0, 4.6]; // as quatro balancinhas da 1ª metade
const Z_TOP = -1.2;

type Kind = 'S' | 'G' | 'fixo' | 'pilar' | 'prato' | 'fosso' | 'muro';
interface Pan {
  bal: number;
  side: -1 | 1;
  c: number;
  r: number;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  h: number; // o alto do prato agora (0 = rente ao chão)
  g: THREE.Group;
  deck: Box;
  stones: { b: Box; top: number; x0: number; z0: number; x1: number; z1: number }[];
  mass: number;
}
interface Bal {
  id: string;
  pans: [Pan, Pan];
  axis: 'x' | 'z';
  px: number;
  pz: number;
  arm: number;
  k: number; // -1 o prato a desceu, 0 nivelada, +1 o b desceu
  tgt: number;
  beam: THREE.Group;
}

export function buildC2Pratos(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(680);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const mkBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number, y0 = 0) => {
    B.stone(x1 - x0, h - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + h) / 2, (z0 + z1) / 2);
    boxes.push(mkBox(x0, y0, z0, x1, h, z1));
    rects.push([x0, z0, x1, z1]);
  };
  const iron = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    B.add(m);
  };
  const R = ctx.die.R;

  // ══ OS LADRILHOS ══
  const kind = new Map<string, { k: Kind; bal?: number; side?: -1 | 1 }>();
  const key = (c: number, r: number) => `${c},${r}`;
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) kind.set(key(c, r), { k: r === 0 ? 'S' : r === NR - 1 ? 'muro' : 'fosso' });
  kind.set(key(GC, GR), { k: 'G' });
  for (const [c, r] of SALA.fixos) kind.set(key(c, r), { k: 'fixo' });
  SALA.balancas.forEach((b, i) => {
    kind.set(key(b.a[0], b.a[1]), { k: 'prato', bal: i, side: -1 });
    kind.set(key(b.b[0], b.b[1]), { k: 'prato', bal: i, side: 1 });
    kind.set(key(b.p[0], b.p[1]), { k: 'pilar', bal: i });
  });
  const kAt = (c: number, r: number): Kind => kind.get(key(c, r))?.k ?? 'muro';
  const walkable = (k: Kind) => k === 'S' || k === 'G' || k === 'fixo' || k === 'pilar' || k === 'prato';

  // ══ O CHÃO, A ESCADA, O TETO E AS PAREDES ══
  kit.add(floorPlane(-RX, RX, ZF1, Z1, 0, M.floor, 2 * ST)); // a 1ª metade e a fila S
  kit.add(floorPlane(-RX, RX, ZF0, ZF1, LOW, M.floor, 2 * ST)); // o fundo do fosso
  B.stone(2 * RX, -LOW, 0.3, M.wall, 0, LOW / 2, ZF1 + 0.15); // a face da borda, para dentro do fosso
  boxes.push(mkBox(-RX, LOW, ZF1, RX, 0, ZF1 + 0.3));
  kit.add(floorPlane(GXA, GXB, ZST, ZF0, 0, M.floor, 2 * ST)); // o G
  boxes.push(...stairs(kit, { x0: GXA, x1: GXB, zLow: ZSL, zHigh: ZST, yLow: LOW, yHigh: 0, n: NSTEP }));
  kit.add(floorPlane(GXA, GXB, Z0, ZSL, LOW, M.floor, 2 * ST)); // o patamar da porta
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RH, [], ceilM, 0.5));
  wallBox(-RX - TW, Z0, -RX, Z1, RH, LOW);
  wallBox(RX, Z0, RX + TW, Z1, RH, LOW);
  // o muro norte do fosso e o maciço dos dois lados da escada (o corredor do G até a porta)
  wallBox(-RX, Z0, GXA, ZF0, RH, LOW);
  wallBox(GXB, Z0, RX, ZF0, RH, LOW);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: GXA, x1: GXB, z0: Z0, y0: LOW, h: RH - LOW, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });

  // ══ AS ILHAS E OS PILARES (pedra, do fundo do fosso até o chão) ══
  for (const [k, v] of kind) {
    if (v.k !== 'fixo' && v.k !== 'pilar') continue;
    const [c, r] = k.split(',').map(Number);
    const x0 = tx0(c), z0 = tz0(r);
    B.stone(TWX - 0.04, -LOW, TDZ - 0.04, M.wall, x0 + TWX / 2, LOW / 2, z0 + TDZ / 2);
    kit.add(floorPlane(x0 + 0.02, x0 + TWX - 0.02, z0 + 0.02, z0 + TDZ - 0.02, 0, M.floor, 2 * ST));
    boxes.push(mkBox(x0 + 0.02, LOW, z0 + 0.02, x0 + TWX - 0.02, 0, z0 + TDZ - 0.02));
  }

  // ══ AS GRADES (do fundo do fosso ao teto, em todo lado de um chão que dá para o fosso) ══
  // Barram o jogador e o dado; a mira não passa (um painel invisível no vão). Anda-se e o dado passa só pelas passagens.
  // (cenógrafo, §172.1) a grade MAIS RALA E MAIS LEVE: uma barra a cada ~0,37–0,40 m (o vão, ~0,33–0,36 m, continua abaixo do dado, 0,44 m;
  // a caixa do dado e do jogador é a mesma de antes, um plano contínuo), de ferro liso cinza-azulado de meio-tom (nem preto, que pesava, nem
  // claro, que saltava do escuro), num LOTE À PARTE SEM SOMBRA (as listras das sombras de tantas barras sujavam o chão e as pedras dos pratos).
  // Um MONTANTE mais grosso em cada canto, três travessas (o rodapé, o corrimão a 1,05 m e o trilho do teto) e, abaixo do chão, as barras só
  // ao lado dos PRATOS (ao lado de uma ilha ou de um pilar, a pedra já está ali: as barras não se viam e só faziam ruído).
  const GB = new Batch();
  const barM = new THREE.MeshLambertMaterial({ color: 0x52627a });
  const railM = new THREE.MeshLambertMaterial({ color: 0x435168 });
  const gpiece = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    GB.add(m);
  };
  const posts = new Set<string>();
  const aimM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const grille = (axis: 'x' | 'z', c: number, a0: number, a1: number, deep: boolean) => {
    // axis 'x': a grade corre em x (um lado norte ou sul), em z = c; 'z': corre em z, em x = c
    const len = a1 - a0;
    const at = (u: number, w: number, h: number, mat: THREE.Material, y: number) => (axis === 'x' ? gpiece(w, h, 0.04, mat, u, y, c) : gpiece(0.04, h, w, mat, c, y, u));
    const yb = deep ? LOW : 0;
    const n = Math.max(2, Math.round(len / 0.4));
    for (let i = 1; i < n; i++) at(a0 + (len * i) / n, 0.04, RH - yb, barM, (yb + RH) / 2);
    for (const u of [a0, a1]) {
      const pk = axis === 'x' ? `${u.toFixed(2)},${c.toFixed(2)}` : `${c.toFixed(2)},${u.toFixed(2)}`;
      if (posts.has(pk)) continue;
      posts.add(pk);
      if (axis === 'x') gpiece(0.07, RH - LOW, 0.07, railM, u, (LOW + RH) / 2, c);
      else gpiece(0.07, RH - LOW, 0.07, railM, c, (LOW + RH) / 2, u);
    }
    for (const [yy, hh] of [[0.06, 0.12], [1.05, 0.05], [RH - 0.05, 0.1], ...(deep ? [[LOW + 0.1, 0.08]] : [])] as const) {
      if (axis === 'x') gpiece(len, hh, 0.05, railM, (a0 + a1) / 2, yy, c);
      else gpiece(0.05, hh, len, railM, c, yy, (a0 + a1) / 2);
    }
    const t = 0.03;
    if (axis === 'x') {
      boxes.push(mkBox(a0, LOW, c - t, a1, RH, c + t));
      rects.push([a0, c - t, a1, c + t]);
    } else {
      boxes.push(mkBox(c - t, LOW, a0, c + t, RH, a1));
      rects.push([c - t, a0, c + t, a1]);
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, RH - LOW), aimM);
    m.position.set(axis === 'x' ? (a0 + a1) / 2 : c, (LOW + RH) / 2, axis === 'x' ? c : (a0 + a1) / 2);
    if (axis === 'z') m.rotation.y = Math.PI / 2;
    m.visible = false;
    m.userData.aimOnly = true;
    kit.group.add(m);
    kit.surfaces.push(m);
  };
  for (let r = 0; r < NR - 1; r++)
    for (let c = 0; c < NC; c++) {
      const k = kAt(c, r);
      if (!walkable(k)) continue;
      // norte (r+1), leste (c+1), oeste (c-1) e sul (r-1): grade se o vizinho é fosso
      const deep = k === 'prato';
      if (r + 1 < NR && kAt(c, r + 1) === 'fosso') grille('x', tz0(r), tx0(c), tx0(c) + TWX, deep);
      if (r > 0 && kAt(c, r - 1) === 'fosso') grille('x', tz1(r), tx0(c), tx0(c) + TWX, deep);
      if (c + 1 < NC && kAt(c + 1, r) === 'fosso' && r > 0) grille('z', tx0(c + 1), tz0(r), tz1(r), deep);
      if (c > 0 && kAt(c - 1, r) === 'fosso' && r > 0) grille('z', tx0(c), tz0(r), tz1(r), deep);
    }
  for (const m of GB.flush(kit)) m.castShadow = false;

  // ══ AS BALANÇAS GRANDES (pratos por cima: o prato é chão) ══
  // (cenógrafo, §172.1) a chapa do prato: em cima, o ferro com a textura em ~1 m (antes, uma textura de 64 px esticada na chapa inteira, e a
  // borda de 16 cm com ela espremida em listras de ferrugem que, sob o lampião, liam como brasa); as bordas, ferro liso
  const deckTop = M.iron.clone();
  if (deckTop.map) {
    deckTop.map = deckTop.map.clone();
    deckTop.map.wrapS = deckTop.map.wrapT = THREE.RepeatWrapping;
    deckTop.map.repeat.set(2, 2);
    deckTop.map.needsUpdate = true;
  }
  const deckSide = new THREE.MeshLambertMaterial({ color: 0x3a4658 });
  const SM = { deck: [deckSide, deckSide, deckTop, deckSide, deckSide, deckSide], rim: M.ironDark, weight: lambert(null, 0xaab4ac) };
  const pans: Pan[] = [];
  // (cenógrafo, §172.1) o MECANISMO, embaixo de cada balança, igual nas quatro: a coluna do prato desce por um GUIA de ferro chumbado no fundo
  // do fosso (o poço escuro onde ela entra quando o prato desce); o travessão é um BRAÇO DE FENDA (duas barras, com a coluna entre elas e o
  // pino da coluna correndo na fenda: o prato sobe e desce reto e o braço gira em volta do eixo, dentro do pilar), e sai do pilar por uma
  // BOCA alta, emoldurada de ferro, na face de cada lado. Em cima do pilar, a TAMPA de ferro do eixo, rente ao chão.
  const PB = new Batch(); // (o que fica no fundo do fosso e nas faces dos pilares)
  const slotM = new THREE.MeshBasicMaterial({ color: 0x050707 });
  const pput = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    PB.add(m);
  };
  const pinGeo = (axis: 'x' | 'z') => new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8).rotateX(axis === 'x' ? Math.PI / 2 : 0).rotateZ(axis === 'z' ? Math.PI / 2 : 0);
  const bals: Bal[] = SALA.balancas.map((b, i) => {
    const axis: 'x' | 'z' = b.a[1] === b.b[1] ? 'x' : 'z';
    const mk = (t: number[], side: -1 | 1, list: string[]): Pan => {
      const [c, r] = t;
      const x0 = tx0(c), z0 = tz0(r), x1 = x0 + TWX, z1 = z0 + TDZ;
      const g = new THREE.Group();
      g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
      kit.group.add(g);
      const W = TWX - 0.08, D = TDZ - 0.08;
      // o prato: uma chapa grossa de ferro com a borda, e a coluna que desce até o travessão
      const deck = new THREE.Mesh(new THREE.BoxGeometry(W, 0.16, D), SM.deck);
      deck.position.y = -0.08;
      deck.receiveShadow = true;
      g.add(deck);
      kit.surfaces.push(deck);
      for (const [w, d, x, z] of [[W, 0.06, 0, D / 2 - 0.03], [W, 0.06, 0, -D / 2 + 0.03], [0.06, D, W / 2 - 0.03, 0], [0.06, D, -W / 2 + 0.03, 0]] as const) {
        const e = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), SM.rim);
        e.position.set(x, 0.005, z);
        g.add(e);
      }
      // (com o PINO, na altura do travessão: corre na fenda do braço; uma malha só)
      const colG = mergeGeometries([new THREE.BoxGeometry(0.3, 2.2, 0.3).translate(0, -1.26, 0).toNonIndexed(), pinGeo(axis).translate(0, -1.35, 0).toNonIndexed()].map((q) => (q.deleteAttribute('uv'), q)))!;
      const col = new THREE.Mesh(colG, deckSide);
      col.userData.noCollide = true; // (embaixo do prato, dentro do fosso)
      g.add(col);
      // o GUIA no fundo do fosso: a moldura de ferro chumbada e o poço escuro em que a coluna entra
      {
        const gx = (x0 + x1) / 2, gz = (z0 + z1) / 2;
        const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), slotM);
        hole.rotation.x = -Math.PI / 2;
        hole.position.set(gx, LOW + 0.012, gz);
        PB.add(hole);
        for (const [w, d, ox, oz] of [[0.6, 0.08, 0, 0.26], [0.6, 0.08, 0, -0.26], [0.08, 0.44, 0.26, 0], [0.08, 0.44, -0.26, 0]] as const)
          pput(w, 0.07, d, M.ironDark, gx + ox, LOW + 0.035, gz + oz);
        boxes.push(mkBox(gx - 0.3, LOW, gz - 0.3, gx + 0.3, LOW + 0.07, gz + 0.3));
      }
      // as pedras presas: em fila junto de um lado que dá para a grade (senão, num canto), na metade de trás
      const nb = [
        { dc: 0, dr: 1, open: walkable(kAt(c, r + 1)) },
        { dc: 0, dr: -1, open: walkable(kAt(c, r - 1)) },
        { dc: 1, dr: 0, open: walkable(kAt(c + 1, r)) },
        { dc: -1, dr: 0, open: walkable(kAt(c - 1, r)) },
      ];
      const wall = nb.find((n) => !n.open && n.dr !== 0) ?? nb.find((n) => !n.open) ?? { dc: 1, dr: 1, open: false };
      const sizes = list.map((m) => (m === 'G' ? [0.5, 0.72] : [0.36, 0.36]));
      const tot = sizes.reduce((s, [w]) => s + w, 0) + 0.12 * Math.max(0, sizes.length - 1);
      const stones: Pan['stones'] = [];
      let u = -tot / 2;
      sizes.forEach(([w, hh]) => {
        const along = u + w / 2;
        u += w + 0.12;
        // (dr: +1 a fila de cima, z menor)
        let sx: number, sz: number;
        if (wall.dr !== 0 && wall.dc === 0) { sx = along; sz = -wall.dr * (D / 2 - 0.12 - w / 2); }
        else if (wall.dc !== 0 && wall.dr === 0) { sx = wall.dc * (W / 2 - 0.12 - w / 2); sz = along; }
        else { sx = (W / 2 - 0.12 - w / 2) * (wall.dc || 1); sz = -(D / 2 - 0.12 - w / 2) + along + tot / 2; }
        const st = new THREE.Mesh(new THREE.BoxGeometry(w, hh, w), SM.weight);
        st.position.set(sx, hh / 2, sz);
        st.castShadow = true;
        g.add(st);
        kit.surfaces.push(st);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.04, w + 0.05), SM.rim); // (a sapata chumbada: presa)
        foot.position.set(sx, 0.02, sz);
        g.add(foot);
        const gx = (x0 + x1) / 2 + sx, gz = (z0 + z1) / 2 + sz;
        stones.push({ b: mkBox(gx - w / 2, 0, gz - w / 2, gx + w / 2, hh, gz + w / 2), top: hh, x0: gx - w / 2, z0: gz - w / 2, x1: gx + w / 2, z1: gz + w / 2 });
      });
      const p: Pan = { bal: i, side, c, r, x0, x1, z0, z1, h: 0, g, deck: mkBox(x0 + 0.04, -0.16, z0 + 0.04, x1 - 0.04, 0, z1 - 0.04), stones, mass: list.reduce((s, m) => s + PESO[m], 0) };
      pans.push(p);
      return p;
    };
    const pa = mk(b.a, -1, b.pa);
    const pb = mk(b.b, 1, b.pb);
    const px = tx0(b.p[0]) + TWX / 2, pz = tz0(b.p[1]) + TDZ / 2;
    // o travessão: passa pelo pilar (o eixo dentro dele) e vai de coluna a coluna, por baixo dos pratos. (cenógrafo) Um braço de FENDA, mais
    // comprido que o vão até a coluna (o pino corre nele quando o braço gira), com a chapa que fecha a ponta
    const beam = new THREE.Group();
    beam.position.set(px, -1.35, pz);
    kit.group.add(beam);
    const arm = axis === 'x' ? TWX : TDZ;
    const HL = Math.hypot(arm, CURSO) + 0.3;
    const beamParts: THREE.BufferGeometry[] = [];
    const bput = (w: number, h: number, d: number, x: number, z: number) => beamParts.push(new THREE.BoxGeometry(axis === 'x' ? w : d, h, axis === 'x' ? d : w).translate(axis === 'x' ? x : z, 0, axis === 'x' ? z : x).toNonIndexed());
    for (const off of [-0.22, 0.22]) bput(2 * HL, 0.2, 0.07, 0, off);
    for (const e of [-1, 1]) bput(0.07, 0.2, 0.51, e * (HL - 0.035), 0);
    const bm = new THREE.Mesh(mergeGeometries(beamParts)!, deckSide);
    beamParts.forEach((g) => g.dispose());
    bm.userData.noCollide = true;
    bm.castShadow = true;
    beam.add(bm);
    // a BOCA do braço nas duas faces do pilar: o vão escuro, alto (o braço sobe e desce ~0,75 m ali), com a moldura de ferro chumbada
    for (const e of [-1, 1]) {
      const d = (arm / 2 - 0.02) * e; // a face do pilar (o bloco tem 2 cm de folga de cada lado)
      const fx = axis === 'x' ? px + d : px;
      const fz = axis === 'x' ? pz : pz + d;
      const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.9), slotM);
      slot.position.set(fx + (axis === 'x' ? e * 0.012 : 0), -1.35, fz + (axis === 'z' ? e * 0.012 : 0));
      slot.rotation.y = axis === 'x' ? (e * Math.PI) / 2 : e < 0 ? Math.PI : 0;
      PB.add(slot);
      const fr = (u: number, v: number, w: number, h: number) =>
        axis === 'x' ? pput(0.05, h, w, M.ironDark, fx + e * 0.025, -1.35 + v, fz + u) : pput(w, h, 0.05, M.ironDark, fx + u, -1.35 + v, fz + e * 0.025);
      fr(-0.34, 0, 0.08, 2.06);
      fr(0.34, 0, 0.08, 2.06);
      fr(0, 0.99, 0.76, 0.08);
      fr(0, -0.99, 0.76, 0.08);
    }
    // a TAMPA do eixo em cima do pilar (rente ao chão: não é degrau)
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(axis === 'x' ? 0.9 : 0.5, axis === 'x' ? 0.5 : 0.9), M.ironDark);
    lid.rotation.x = -Math.PI / 2;
    lid.position.set(px, 0.008, pz);
    PB.add(lid);
    return { id: b.id, pans: [pa, pb], axis, px, pz, arm, k: 0, tgt: 0, beam };
  });
  const NAMES = bals.map((b) => b.id); // i18n-ok (rótulos de teste, não aparecem no jogo)

  // ══ A 1ª METADE: AS QUATRO BALANCINHAS SOLTAS ══
  const P: Mass = 'P';
  const G: Mass = 'G';
  const top: Scale[] = [
    [[P], []],
    [[P, P], []],
    [[G], []],
    [[G, P], []],
  ].map(([l, r], i) => makeScale(kit, ctx, B, M, { x: XS[i], z: Z_TOP, left: l as Mass[], right: r as Mass[], seed: 410 + 7 * i, size: 0.92 }));

  // ══ A ARTE (cenógrafo, DESIGN.md §172.1) ══
  // O lugar: a casa de pesagem da água da Cisterna (o chão de cima). As quatro balanças de prato por cima são BALANÇAS DE PONTE: o prato é chão
  // e o que passava por ele era pesado; as pedras presas são a tara. As balancinhas da 1ª metade são a bancada de aferir. A luz: um LAMPIÃO de
  // óleo pendurado em cima do eixo de cada balança (os quatro iguais: a luz cai por igual nos dois pratos de cada uma e as pedras presas se leem
  // da borda e dos pilares) e um quinto, igual, sobre a bancada; tochas só na entrada e na escada. As tochas das paredes do fosso saíram: a da
  // direita ficava em cima de um prato (destacava aquele), e as sombras delas riscavam as grades no chão.
  type Lamp = { pivot: THREE.Group; light: Emitter; base: number; phase: number };
  const lamps: Lamp[] = [];
  const cageM = new THREE.MeshBasicMaterial({ color: 0x14171a });
  const glassM = new THREE.MeshBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
  const leanG = (g0: THREE.BufferGeometry) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    return g;
  };
  const hangLamp = (x: number, z: number, chain: number, intensity: number, range: number, phase: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, RH - 0.02, z);
    kit.group.add(pivot);
    const c = chain;
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => parts.push(leanG(g.translate(px, py, pz)));
    put(chainGeometry([V3(0, 0, 0), V3(0, -c, 0)], 0.08, 0.012), 0, 0, 0);
    put(new THREE.BoxGeometry(0.16, 0.03, 0.16), 0, 0, 0); // (a chapa no teto)
    put(new THREE.ConeGeometry(0.13, 0.09, 4).rotateY(Math.PI / 4), 0, -c - 0.08, 0); // o chapéu
    put(new THREE.BoxGeometry(0.19, 0.02, 0.19), 0, -c - 0.13, 0);
    for (const [cx, cz] of [[-0.085, -0.085], [0.085, -0.085], [-0.085, 0.085], [0.085, 0.085]]) put(new THREE.BoxGeometry(0.02, 0.2, 0.02), cx, -c - 0.24, cz);
    put(new THREE.BoxGeometry(0.19, 0.03, 0.19), 0, -c - 0.35, 0); // a base
    put(new THREE.ConeGeometry(0.05, 0.08, 4).rotateX(Math.PI).rotateY(Math.PI / 4), 0, -c - 0.4, 0); // (o pingo da base)
    const cage = new THREE.Mesh(mergeGeometries(parts)!, cageM);
    parts.forEach((g) => g.dispose());
    cage.userData.noShadow = cage.userData.noCollide = true; // (no alto, rente ao teto: o dado bate no teto antes; ninguém alcança)
    pivot.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.16), glassM);
    glass.position.y = -c - 0.24;
    glass.userData.noShadow = glass.userData.noCollide = true;
    pivot.add(glass);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.1, 0.09, 1);
    flame.position.set(0, -c - 0.27, 0);
    pivot.add(flame);
    pivot.add(kit.flameGlow(0, -c - 0.25, 0, 0.42, 0xffe4b8)); // (pequeno e pálido: maior, o pontilhado o desfazia numa nuvem de pontos vermelhos)
    const light = kit.light(x, RH - 0.02 - c - 0.3, z, 0xf6ecdc, intensity); // (óleo, pálida: as pedras presas ficam da cor delas e o ferro fica cinza)
    light.range = range;
    lamps.push({ pivot, light, base: intensity, phase });
  };
  for (const [k, b] of bals.entries()) hangLamp(b.px, b.pz, 0.42, 15, 7.5, 1.3 * k);
  hangLamp(0, -1.0, 0.5, 9, 6, 4.1); // (a bancada: entre as duas balancinhas de dentro, a mais de 1,6 m dos IGUAIS e acima deles)

  // O MURO NORTE e a boca do G: o fosso tinha um buraco debaixo do G (via-se o vão sob o chão e a escada quando Db descia): agora é pedra.
  // A boca ganhou ombreiras de pedra lavrada do fundo ao teto e a verga (o fundo dela a 3,12 m: acima do olho de quem está num prato erguido)
  B.stone(GXB - GXA, -LOW, 0.3, M.wall, (GXA + GXB) / 2, LOW / 2, ZF0 - 0.15);
  boxes.push(mkBox(GXA, LOW, ZF0 - 0.3, GXB, 0, ZF0));
  for (const x of [GXA - 0.2, GXB + 0.2]) {
    B.stone(0.4, RH - LOW, 0.1, M.dressed, x, (LOW + RH) / 2, ZF0 + 0.05);
    B.stone(0.5, 0.2, 0.16, M.dressed, x, 0.1, ZF0 + 0.08); // (o pé, no nível do chão)
    boxes.push(mkBox(x - 0.25, LOW, ZF0, x + 0.25, RH, ZF0 + 0.16));
    rects.push([x - 0.25, ZF0, x + 0.25, ZF0 + 0.16]);
  }
  B.stone(GXB - GXA + 0.8, RH - 3.12, 0.42, M.dressed, (GXA + GXB) / 2, (3.12 + RH) / 2, ZF0 - 0.11);
  boxes.push(mkBox(GXA - 0.4, 3.12, ZF0 - 0.32, GXB + 0.4, RH, ZF0 + 0.1));
  B.stone(GXB - GXA, 0.03, 0.4, M.dressed, (GXA + GXB) / 2, 0.015, ZF0 - 0.2); // a soleira da boca, gasta no meio
  kit.wear([[(GXA + GXB) / 2, ZF0 - 0.1], [(GXA + GXB) / 2, ZST + 0.2]], 1.0);
  // o corrimão de ferro da escada (na parede da esquerda, descendo), em três chapas chumbadas
  {
    const ra = V3(GXA + 0.07, 0.92, ZST + 0.15), rb = V3(GXA + 0.07, LOW + 0.92, ZSL + 0.2);
    const d = rb.clone().sub(ra);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, d.length(), 6), M.iron);
    rail.position.copy(ra).addScaledVector(d, 0.5);
    rail.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
    rail.userData.noCollide = true; // (rente à parede: o jogador passa a 30 cm dela; o dado não desce a escada)
    kit.group.add(rail);
    for (const t of [0.05, 0.5, 0.95]) {
      const p = ra.clone().addScaledVector(d, t);
      iron(0.07, 0.04, 0.04, M.ironDark, GXA + 0.035, p.y - 0.03, p.z);
      iron(0.02, 0.14, 0.1, M.ironDark, GXA + 0.01, p.y - 0.05, p.z);
    }
  }

  // A BANCADA (a 1ª metade): uma faixa de pedra lavrada no chão, de parede a parede, sob as quatro balancinhas (o lugar de aferir), com o
  // chão gasto na frente de cada uma, igual nas quatro (os pés de quem aferia)
  kit.add(floorPlane(-RX, RX, Z_TOP - 0.85, Z_TOP + 0.85, 0.008, M.dressed, ST));
  for (const zz of [Z_TOP - 0.85, Z_TOP + 0.85]) iron(2 * RX, 0.012, 0.05, M.ironDark, 0, 0.012, zz);
  for (const x of XS) kit.wear([[x, Z_TOP + 1.7], [x, Z_TOP + 0.75]], 0.8);
  kit.wear([[0, Z1 - 0.2], [0, ZF1 + 0.3]], 1.4); // (o caminho da entrada à borda)

  // A ÁGUA: a junta do teto que pinga na parede da esquerda junta uma poça rasa no fundo do fosso; a marca da água nas três paredes do fosso;
  // umidade no pé do muro norte
  shallowPool(kit, -4.55, LOW, -9.1, 0.75, 0.55, 3, 0.4);
  tideLine(kit, -RX, ZF0, RX, ZF0, LOW, 0, 1, 0.5);
  kit.damp(-4.2, LOW + 0.6, ZF0, 0, 1, 1.6);
  kit.damp(4.6, 1.6, ZF0, 0, 1, 1.2);
  for (const [z, h, w] of [[0.4, 0.4, 0.5]] as const) {
    boxes.push(stoneBeam(kit, B, M, [-RX, z], [RX, z], RH - h, { h, w, cracks: [] }));
    corbel(B, M, -RX, RH - h, z, 1, 0, w + 0.3);
    corbel(B, M, RX, RH - h, z, -1, 0, w + 0.3);
    // (as mísulas são sólidas: o dado que sobe junto da parede bate nelas)
    for (const sg of [-1, 1]) boxes.push(mkBox(sg < 0 ? -RX : RX - 0.5, RH - h - 0.55, z - (w + 0.3) / 2, sg < 0 ? -RX + 0.5 : RX, RH - h, z + (w + 0.3) / 2));
  }
  seep(kit, -RX + 0.02, RH, -9.0, 1, 0, 2.6, 0.7);
  tideLine(kit, -RX, ZF1, -RX, ZF0, LOW, 1, 0, 0.6);
  tideLine(kit, RX, ZF1, RX, ZF0, LOW, -1, 0, 0.45);
  for (const [x, yy, z, nx, nz] of [
    [-RX + 0.05, 2.1, 0.4, 1, 0],
    [RX - 0.05, 2.1, 0.4, -1, 0],
    [GXA + 0.05, LOW + 2.6, -19.6, 1, 0],
    [GXB - 0.05, LOW + 2.6, -19.6, -1, 0],
  ] as const) {
    kit.torch(x, yy, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, yy + 0.35, z, nx, nz, 0.7, 1.1);
  }
  B.flush(kit);
  PB.flush(kit);

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let falling = false;
  const restingOn = (s: Scale) => ctx.die.state === 'rest' && s.dieSide() !== 0;
  const dieOn = (p: Pan) => {
    const d = ctx.die;
    if (d.state !== 'rest' && d.state !== 'placing') return false;
    return d.pos.x > p.x0 && d.pos.x < p.x1 && d.pos.z > p.z0 && d.pos.z < p.z1 && d.pos.y > p.h - 0.1 && d.pos.y < p.h + R + 0.9;
  };
  const weighs = (p: Pan) => dieOn(p) && ctx.die.state === 'rest' && ctx.die.face === 2;
  const target = (b: Bal) => Math.sign(b.pans[1].mass + (weighs(b.pans[1]) ? 2 : 0) - b.pans[0].mass - (weighs(b.pans[0]) ? 2 : 0));
  const tgt0 = (b: Bal) => Math.sign(b.pans[1].mass - b.pans[0].mass);
  // os pratos no lugar de `b.k` (a sobe quando b desce); o dado parado num prato anda com ele
  const place = (b: Bal) => {
    for (const p of b.pans) {
      const h = (p.side < 0 ? 1 : -1) * CURSO * b.k;
      const dh = h - p.h;
      if (dh && dieOn(p) && ctx.die.state === 'rest') ctx.die.pos.y += dh;
      p.h = h;
      p.g.position.y = h;
      p.deck.min.y = h - 0.16;
      p.deck.max.y = h;
      for (const s of p.stones) {
        s.b.min.y = h;
        s.b.max.y = h + s.top;
      }
    }
    // (cenógrafo) o braço passa pelos dois pinos (a coluna de cada prato a `arm` do eixo, na altura do prato): o ângulo é o do pino do prato
    // que fica do lado + do eixo (antes era o asin, com o sinal trocado: o braço subia do lado do prato que descia)
    const plus = b.axis === 'x' ? (b.pans[1].x0 > b.pans[0].x0 ? b.pans[1] : b.pans[0]) : b.pans[1].z0 > b.pans[0].z0 ? b.pans[1] : b.pans[0];
    const ang = Math.atan(plus.h / b.arm);
    if (b.axis === 'x') b.beam.rotation.z = ang;
    else b.beam.rotation.x = -ang;
  };
  for (const b of bals) {
    b.tgt = b.k = tgt0(b);
    place(b);
  }

  const tileAt = (x: number, z: number) => {
    const c = Math.floor((x - GX0) / TWX), r = Math.floor((GZS - z) / TDZ);
    return { c, r, k: c < 0 || c >= NC || r < 0 || r >= NR ? ('muro' as Kind) : kAt(c, r), info: kind.get(key(c, r)) };
  };
  const panAt = (c: number, r: number) => pans.find((p) => p.c === c && p.r === r);
  const groundY = (x: number, z: number) => {
    if (z >= ZF1) return 0; // a 1ª metade e a fila S
    if (z >= ZF0) {
      const t = tileAt(x, z);
      if (t.k === 'prato') return panAt(t.c, t.r)!.h;
      if (t.k === 'fixo' || t.k === 'pilar') return 0;
      return LOW;
    }
    if (x < GXA || x > GXB) return LOW;
    if (z >= ZST) return 0; // o G
    if (z <= ZSL) return LOW;
    const k = Math.min(NSTEP - 1, Math.floor(((z - ZSL) / (ZST - ZSL)) * NSTEP));
    return LOW + ((0 - LOW) * (k + 1)) / NSTEP;
  };

  const update = (dt: number) => {
    // ── a 1ª metade: as balanças soltas dizem o que o dado pesa ──
    for (const s of top) s.show = restingOn(s);
    for (const s of top) s.update(dt);
    // ── as balanças grandes ──
    for (const b of bals) {
      const t = target(b);
      if (t !== b.tgt) {
        b.tgt = t;
        ctx.sfx('panMove'); // (o ferro do prato grande andando; DESIGN.md §180)
      }
      const k0 = b.k;
      b.k += Math.max(-dt * 1.1, Math.min(dt * 1.1, (b.tgt - b.k) * Math.min(1, dt * 60)));
      if (Math.abs(b.tgt - b.k) < 1e-3) b.k = b.tgt;
      if (b.k !== k0) place(b);
      if (b.k !== k0 && b.k === b.tgt) ctx.sfx('panStop', b.tgt === 0 ? 'nivel' : undefined); // (o fim do curso, ou nivelada)
    }
    // ── cair no fosso: pisar num prato que desceu, ou descer junto com ele (o escuro e a volta à entrada; o dado volta à mão) ──
    if (!falling && ctx.here()) {
      const p = ctx.player.pos;
      const feet = ctx.feetY();
      if (p.z < ZF1 && p.z > ZF0 && feet < -0.6) {
        falling = true;
        ctx.blackout(2.5, () => {
          ctx.toEntrance();
          falling = false;
        });
      }
      // ── o G: chegou ao alto da escada, a sala está resolvida (o único «sim» de uma sala de espaço) ──
      if (!solved && p.x > GXA && p.x < GXB && p.z < ZF0 + 0.1 && feet > -0.4) {
        solved = true;
        ctx.sfx('door');
      }
    }
    doorK += ((solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c2pratos = () => ({
      solved,
      door: +doorK.toFixed(2),
      falling,
      bal: bals.map((b) => ({ id: b.id, k: +b.k.toFixed(2), tgt: b.tgt, a: +b.pans[0].h.toFixed(2), b: +b.pans[1].h.toFixed(2) })),
      pans: pans.map((p) => ({ id: NAMES[p.bal] + (p.side < 0 ? 'a' : 'b'), x: +((p.x0 + p.x1) / 2).toFixed(2), z: +((p.z0 + p.z1) / 2).toFixed(2), h: +p.h.toFixed(2), die: dieOn(p) })),
      pilares: bals.map((b) => ({ id: b.id, x: +b.px.toFixed(2), z: +b.pz.toFixed(2) })),
      top: top.map((s) => ({ x: s.x, z: s.z, th: +s.theta.toFixed(3), die: s.dieSide() })),
      G: { x: (GXA + GXB) / 2, z: (ZF0 + ZST) / 2 },
    });

  const toStart = () => {
    solved = false;
    doorK = 0;
    falling = false;
    door.setOpen(0);
    for (const b of bals) {
      b.tgt = b.k = tgt0(b);
      place(b);
    }
    for (const s of top) s.reset();
  };

  return {
    chapter: 2,
    name: 'Os Quatro Pratos',
    subtitle: T('A sala desce no meio.', 'The room drops in the middle.', 'La sala baja por el medio.'), // (§164)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exitDy: LOW,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 6, far: 26 },
    ambient: { color: 0x5c7c76, intensity: 0.9 },
    boxes: [...boxes, ...kit.boxes, ...pans.flatMap((p) => [p.deck, ...p.stones.map((s) => s.b)]), ...top.flatMap((s) => s.boxes)],
    sockets: top.flatMap((s) => s.sockets),
    ambience: { size: 0.6, drips: [{ x: -RX + 0.6, y: LOW, z: -9.0 }] },
    rects: () => {
      const out: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...top.flatMap((s) => s.rects)];
      for (const p of pans) {
        if (p.h > 0.25) out.push([p.x0, p.z0, p.x1, p.z1, p.h]); // (o prato erguido: um degrau que não se sobe)
        for (const s of p.stones) out.push([s.x0, s.z0, s.x1, s.z1, p.h + s.top]);
      }
      return out;
    },
    clampDie(p, vel, e, r) {
      if (p.y > RH - r) {
        p.y = RH - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -RX + r) {
        p.x = -RX + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > RX - r) {
        p.x = RX - r;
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
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => top.some((s) => s.dieSide() !== 0) || pans.some((p) => dieOn(p)),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt);
      // os lampiões: um nada de balanço (o ar que sobe do fosso) e a chama de óleo, quieta
      for (const L of lamps) {
        const tt = t + L.phase;
        L.pivot.rotation.x = 0.02 * Math.sin(tt * 0.8) + 0.008 * Math.sin(tt * 2.1);
        L.pivot.rotation.z = 0.015 * Math.sin(tt * 0.63 + 1);
        L.light.intensity = L.base * (0.94 + 0.04 * Math.sin(tt * 7.3) + 0.02 * Math.sin(tt * 13.1));
      }
    },
    reset: toStart,
    // (L3) a sala não tem julgamento (é de espaço) e não guarda nada além do dado e do jogador: o «Reiniciar a sala» põe as balanças no lugar
    recomecar: toStart,
    estado: () => ({ solved, balancas: bals.map((b) => tgt0(b)), soltas: top.map((s) => s.dieSide()) }),
    skip() {
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
