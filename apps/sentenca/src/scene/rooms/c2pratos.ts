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
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, perMeter, pesoMats, seep, stoneBeam, corbel, tideLine } from '../peso';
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
  const aimM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const grille = (axis: 'x' | 'z', c: number, a0: number, a1: number) => {
    // axis 'x': a grade corre em x (um lado norte ou sul), em z = c; 'z': corre em z, em x = c
    const len = a1 - a0;
    const n = Math.round(len / 0.2);
    for (let i = 0; i <= n; i++) {
      const u = a0 + 0.04 + ((len - 0.08) * i) / n;
      if (axis === 'x') iron(0.035, RH - LOW, 0.035, M.iron, u, (LOW + RH) / 2, c);
      else iron(0.035, RH - LOW, 0.035, M.iron, c, (LOW + RH) / 2, u);
    }
    for (const yy of [0.12, 1.1, 2.3, RH - 0.06]) {
      if (axis === 'x') iron(len, 0.05, 0.06, M.ironDark, (a0 + a1) / 2, yy, c);
      else iron(0.06, 0.05, len, M.ironDark, c, yy, (a0 + a1) / 2);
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
      if (r + 1 < NR && kAt(c, r + 1) === 'fosso') grille('x', tz0(r), tx0(c), tx0(c) + TWX);
      if (r > 0 && kAt(c, r - 1) === 'fosso') grille('x', tz1(r), tx0(c), tx0(c) + TWX);
      if (c + 1 < NC && kAt(c + 1, r) === 'fosso' && r > 0) grille('z', tx0(c + 1), tz0(r), tz1(r));
      if (c > 0 && kAt(c - 1, r) === 'fosso' && r > 0) grille('z', tx0(c), tz0(r), tz1(r));
    }

  // ══ AS BALANÇAS GRANDES (pratos por cima: o prato é chão) ══
  const SM = { deck: M.iron, rim: M.ironDark, weight: lambert(null, 0xaab4ac) };
  const pans: Pan[] = [];
  const bals: Bal[] = SALA.balancas.map((b, i) => {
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
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 0.3), SM.rim);
      col.position.y = -1.26;
      col.userData.noCollide = true; // (embaixo do prato, dentro do fosso)
      g.add(col);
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
    const axis: 'x' | 'z' = b.a[1] === b.b[1] ? 'x' : 'z';
    const px = tx0(b.p[0]) + TWX / 2, pz = tz0(b.p[1]) + TDZ / 2;
    // o travessão: passa pelo pilar (o eixo dentro dele) e vai de coluna a coluna, por baixo dos pratos
    const beam = new THREE.Group();
    beam.position.set(px, -1.35, pz);
    kit.group.add(beam);
    const arm = axis === 'x' ? TWX : TDZ;
    for (const off of [-0.22, 0.22]) {
      const bm = new THREE.Mesh(axis === 'x' ? new THREE.BoxGeometry(2 * arm + 0.3, 0.16, 0.08) : new THREE.BoxGeometry(0.08, 0.16, 2 * arm + 0.3), SM.rim);
      if (axis === 'x') bm.position.z = off;
      else bm.position.x = off;
      bm.userData.noCollide = true;
      beam.add(bm);
    }
    iron(axis === 'x' ? 0.2 : 0.7, 0.2, axis === 'x' ? 0.7 : 0.2, M.ironDark, px, -1.35, pz); // (o eixo)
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

  // ══ A LUZ E A ÁGUA ══ (o funcional: a arte é do cenógrafo)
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
    [-RX + 0.05, 2.5, -8.0, 1, 0],
    [RX - 0.05, 2.5, -8.0, -1, 0],
    [-RX + 0.05, 2.5, -13.0, 1, 0],
    [RX - 0.05, 2.5, -13.0, -1, 0],
    [GXA + 0.05, LOW + 2.6, -19.6, 1, 0],
    [GXB - 0.05, LOW + 2.6, -19.6, -1, 0],
  ] as const) {
    kit.torch(x, yy, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, yy + 0.35, z, nx, nz, 0.7, 1.1);
  }
  B.flush(kit);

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
    const ang = Math.asin(Math.max(-1, Math.min(1, (CURSO * b.k) / b.arm)));
    if (b.axis === 'x') b.beam.rotation.z = ang;
    else b.beam.rotation.x = ang;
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
        ctx.sfx('scaleSettle');
      }
      const k0 = b.k;
      b.k += Math.max(-dt * 1.1, Math.min(dt * 1.1, (b.tgt - b.k) * Math.min(1, dt * 60)));
      if (Math.abs(b.tgt - b.k) < 1e-3) b.k = b.tgt;
      if (b.k !== k0) place(b);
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
