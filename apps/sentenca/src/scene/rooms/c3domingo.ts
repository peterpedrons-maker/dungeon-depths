// CAPÍTULO 3 · SALA 4 · DOMINGO (docs/cap3/planta.md §4; DESIGN.md §195; PUZZLES.md Sala 48; `tools/verify_c3_domingo.mjs`). MÁQUINA (docs/
// IDEIAS_PUZZLES.md, ideia 3, os sinos): a partitura em glifos; a sala devolve as notas atrasadas, e a ordem tem de contar com a repetição. Peso e Eco
// (o Fogo não serve aqui).
// O LUGAR: uma torre de sinos por dentro. Uma galeria na entrada, 1 m acima; uma viga atravessa a sala e dela pendem QUATRO SINOS, de tamanhos
// diferentes, fora de ordem (da esquerda para a direita: TRÊS, UM, QUATRO, DOIS; o número talhado na viga em cima de cada um e no marco de pedra
// ao lado da placa dele). Cada sino tem a sua PLACA no chão, presa por uma corda ao braço do sino. Na parede do fundo, a PARTITURA: dez números.
//  - TOCAR: o dado de Peso afunda a placa: a corda puxa o braço, o sino bate UMA vez (balança, a lanterna dele acende quente). Enquanto a placa está
//    afundada (pelo dado ou pelo eco dele), o sino fica PRESO (inclinado, parado);
//  - A SALA DEVOLVE: logo depois de cada nota que o jogador toca, o sino da nota ANTERIOR do jogador bate de novo, sozinho (a lanterna acende fria,
//    o pó de luz dos ecos sai da boca dele): a nota atrasada. Se esse sino está PRESO (o eco do dado na placa dele, ou o próprio dado: tocar o
//    mesmo sino duas vezes seguidas), ele só estremece: a sala não o devolve;
//  - O JULGAMENTO: o dado de Peso na placa J, diante da porta de saída. A Casa compara as últimas dez notas que soaram (as do jogador e as
//    devolvidas, na ordem) com a partitura: iguais, a porta abre; se não, recusa (o escuro; a sala volta ao começo). Nada mostra o que já soou.
// SEM SOM o jogo se joga igual: cada nota é um sino que BALANÇA e uma lanterna que acende (quente = o jogador, fria = a sala); o sino preso só
// estremece, sem balançar.
// A SOLUÇÃO (PUZZLES.md Sala 48; a partitura 2 3 1 3 2 3 2 3 4 1): tocar 2 e prendê-lo (DE NOVO); 3; 1 e prendê-lo; 2; 3; 3 de novo e prendê-lo;
// 4 e prendê-lo; 1; o Peso em J. O verificador prova que é o único plano mais curto (fora o jeito de recolher do último toque).
// A ARTE é básica e legível (o `cenografo` faz a fina). A FOLHA EM SEGREDO: dentro do quinto sino, o rachado, caído no canto do fundo à direita
// (`FOLHA`); o texto é do `narrador` (a folha só aparece quando ele a escrever em story/herpages.ts, com o id de `PAGE`).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { planDoors } from '../plan';
import { stairs } from './shell';
import { c3Mats, stretchChain } from './c3kit';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o OESTE do mundo), z +2 na parede da entrada (o norte) e -18 no fundo (o sul); y 0 = o chão
// (-28 no mundo); a galeria da entrada em y = 1 (-27). A porta de saída fica na parede da ESQUERDA (o leste), em z = -14.
// `sinos`: o número de cada um, o x, o raio da boca; todos pendem em z = `viga.z`, com o eixo em y = `viga.y`; a placa de cada um fica em
// z = `viga.z + viga.braco` (a ponta do braço de onde desce a corda). `partitura`: os números, da esquerda para a direita de quem lê. `notas` = quantas
// das últimas notas a Casa compara (o tamanho da partitura).
const SALA = {
  "caixa": { "X0": -9, "X1": 9, "Z0": -18, "Z1": 2, "H": 8, "entrada": -2, "porta": -14 },
  "galeria": { "y": 1, "z": -1.4, "escada": { "x0": -3.3, "x1": -0.7, "zPe": -3.4, "n": 6 } },
  "viga": { "z": -9.6, "y": 6.0, "braco": 1.15 },
  "sinos": [
    { "n": 3, "x": -4.5, "r": 0.5 },
    { "n": 1, "x": -1.5, "r": 0.72 },
    { "n": 4, "x": 1.5, "r": 0.42 },
    { "n": 2, "x": 4.5, "r": 0.6 }
  ],
  "placa": { "meia": 0.55 },
  "partitura": { "notas": [2, 3, 1, 3, 2, 3, 2, 3, 4, 1], "y": 2.45, "size": 0.62 },
  "J": { "x": -7.2, "z": -14.0 },
  "devolve": 0.45
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const GAL = SALA.galeria.y;
const GZ = SALA.galeria.z;
const ES = SALA.galeria.escada;
const VG = SALA.viga;
const PZ = VG.z + VG.braco; // o z das placas (embaixo da ponta do braço)
const S = SALA.partitura.notas;
const NUM = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'];
const PAGE = 'p29'; // (a folha em segredo: o id que o narrador vai usar em story/herpages.ts)
const FOLHA = { x: 7.55, z: -16.55 }; // (dentro do sino rachado, caído no canto do fundo à direita)

// o perfil de um sino (do topo à boca), para o torno
const bellProfile = (r: number, h: number) =>
  [
    [0.001, 0],
    [0.5, -0.02],
    [0.56, -0.12],
    [0.6, -0.42],
    [0.66, -0.66],
    [0.8, -0.84],
    [0.96, -0.95],
    [1.0, -1.0],
    [0.9, -0.99],
  ].map(([a, b]) => new THREE.Vector2(a * r, b * h));

export function buildC3Domingo(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Domingo'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, A GALERIA, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, GZ, 0, M.floor, 2 * ST));
  kit.add(floorPlane(X0, X1, GZ, Z1, GAL, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M.wall);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: H - GAL, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a direita (o oeste)
  solid(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // o fundo (o sul)
  B.stone(X1 - X0, GAL, Z1 - GZ, M.dressed, (X0 + X1) / 2, GAL / 2, (GZ + Z1) / 2);
  boxes.push({ min: V(X0, 0, GZ), max: V(X1, GAL, Z1) });
  B.stone(X1 - X0, 0.12, 0.22, M.dressed, (X0 + X1) / 2, GAL - 0.06, GZ - 0.06);
  boxes.push({ min: V(X0, GAL - 0.12, GZ - 0.17), max: V(X1, GAL, GZ) }); // (a cornija da borda)
  // (o jogador de baixo não entra no corpo da galeria: menos no vão da escada, que sobe até ela)
  rects.push([X0, GZ - 0.17, ES.x0, Z1, GAL], [ES.x1, GZ - 0.17, X1, Z1, GAL]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: GZ, yLow: 0, yHigh: GAL, n: ES.n }));
  for (const [a, b] of [[X0, ES.x0], [ES.x1, X1]] as const) {
    B.stone(b - a, 0.85, 0.24, M.dressed, (a + b) / 2, GAL + 0.425, GZ + 0.12);
    boxes.push({ min: V(a, GAL, GZ), max: V(b, GAL + 0.85, GZ + 0.24) });
    rects.push([a, GZ, b, GZ + 0.24, GAL + 0.85]);
  }
  const groundY = (x: number, z: number, feetY?: number) => {
    if (z > GZ) return GAL;
    if (x > ES.x0 && x < ES.x1 && z > ES.zPe) {
      const y = ((z - ES.zPe) / (GZ - ES.zPe)) * GAL;
      const step = Math.ceil((y / GAL) * ES.n - 1e-6) * (GAL / ES.n);
      return feetY !== undefined && feetY < y - 1.2 ? 0 : step;
    }
    return 0;
  };

  // ══ A VIGA DOS SINOS: atravessa a sala de parede a parede, nos dois pilares de pedra ══
  const xs = SALA.sinos.map((s) => s.x);
  const vx0 = Math.min(...xs) - 2.1;
  const vx1 = Math.max(...xs) + 2.1;
  B.stone(vx1 - vx0, 0.36, 0.42, M.wood, (vx0 + vx1) / 2, VG.y + 0.42, VG.z);
  for (const px of [vx0 + 0.25, vx1 - 0.25]) solid(px - 0.3, 0, VG.z - 0.3, px + 0.3, VG.y + 0.6, VG.z + 0.3, M.dressed);
  // o número de cada sino na viga, virado para a entrada
  for (const s of SALA.sinos) kit.inscribe({ words: [NUM[s.n]], x: s.x, y: VG.y + 0.42, z: VG.z + 0.215, nx: 0, nz: 1, size: 0.26, frame: true, age: 0.3, seed: 520 + s.n });

  // ══ OS SINOS: o eixo, o sino, o braço, a corda, a placa, a lanterna ══
  const ropeM = new THREE.MeshLambertMaterial({ color: 0x8a7656 });
  const bronze = new THREE.MeshLambertMaterial({ color: 0x8a7048, side: THREE.DoubleSide });
  interface Sino {
    n: number;
    x: number;
    pivot: THREE.Group;
    rope: ReturnType<typeof stretchChain>;
    plate: ReturnType<typeof makePlate>;
    lamp: Emitter;
    r: number;
    lantern: THREE.MeshBasicMaterial;
    ring: THREE.Mesh;
    swing: { t0: number; a: number; cold: boolean } | null;
    shudder: number; // (o tremor do sino preso que a sala tentou devolver)
    glow: { t0: number; cold: boolean; k: number } | null;
  }
  const sinos: Sino[] = [];
  for (const s of SALA.sinos) {
    const h = s.r * 1.55;
    const pivot = new THREE.Group();
    pivot.position.set(s.x, VG.y, VG.z);
    kit.group.add(pivot);
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(s.r, h), 14), bronze);
    bell.position.y = -0.14;
    pivot.add(bell);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s.r + 0.1, 0.18, 0.22), M.wood);
    crown.position.y = 0.02;
    pivot.add(crown);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.07 + s.r * 0.06, 6, 5), M.iron);
    clapper.position.y = -h * 0.9;
    pivot.add(clapper);
    // o braço (a alavanca), para a frente; a corda desce da ponta dele
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, VG.braco + 0.1), M.wood);
    arm.position.set(0, 0.02, (VG.braco + 0.1) / 2);
    pivot.add(arm);
    const rope = stretchChain(kit, ropeM);
    const plate = makePlate(kit, ctx, { x: s.x, z: PZ, half: SALA.placa.meia, batch: B, onChange: (down) => down && tocar(s.n) });
    boxes.push(...plate.boxes);
    // o marco de pedra ao lado da placa, com o número
    solid(s.x + 0.72, 0, PZ - 0.16, s.x + 1.02, 0.95, PZ + 0.16, M.dressed);
    kit.inscribe({ words: [NUM[s.n]], x: s.x + 0.87, y: 0.75, z: PZ + 0.165, nx: 0, nz: 1, size: 0.2, frame: true, age: 0.3, seed: 540 + s.n });
    // a lanterna em cima do sino (acende quente quando o jogador toca, fria quando a sala devolve)
    const lantern = new THREE.MeshBasicMaterial({ color: 0x1a1612 });
    const lt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), lantern);
    lt.position.set(s.x, VG.y + 0.82, VG.z + 0.05);
    kit.group.add(lt);
    const lamp = kit.light(s.x, VG.y + 0.5, VG.z + 0.6, 0xffb050, 0);
    lamp.range = 7;
    // o anel do som: sai da boca do sino e se abre (quente ou frio)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(s.r * 0.9, 0.025, 4, 20), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = Math.PI / 2;
    ring.userData.noPlan = true;
    ring.userData.noCollide = true;
    kit.group.add(ring);
    sinos.push({ n: s.n, x: s.x, r: s.r, pivot, rope, plate, lamp, lantern, ring, swing: null, shudder: 0, glow: null });
  }
  const sino = (n: number) => sinos.find((s) => s.n === n)!;

  // ══ A PARTITURA, na parede do fundo (o losango marca onde começa) ══
  kit.inscribe({ words: S.map((n) => NUM[n]), x: 0, y: SALA.partitura.y, z: Z0 + 0.03, nx: 0, nz: 1, size: SALA.partitura.size, frame: true, lead: true, age: 0.25, seed: 561 });

  // ══ O SINO RACHADO (o quinto, caído no canto) e a FOLHA dentro dele ══
  {
    const r = 0.55;
    const h = r * 1.55;
    const g = new THREE.Group();
    g.position.set(FOLHA.x - 0.35, r * 0.92, FOLHA.z + 0.35);
    g.rotation.set(0, Math.PI * 0.75, Math.PI / 2 - 0.08); // (deitado, a boca para o canto)
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(r, h), 14), bronze);
    bell.position.y = h * 0.5;
    g.add(bell);
    kit.group.add(g);
    boxes.push({ min: V(FOLHA.x - 1.05, 0, FOLHA.z - 0.35), max: V(FOLHA.x + 0.35, 1.0, FOLHA.z + 1.05) });
    rects.push([FOLHA.x - 1.05, FOLHA.z - 0.35, FOLHA.x + 0.35, FOLHA.z + 1.05, 1.0]);
  }
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      leaf.position.set(FOLHA.x + 0.1, 0.03, FOLHA.z - 0.1);
      leaf.rotation.set(0, 0.6, 0.02);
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

  // ══ A PLACA DO JULGAMENTO (J), diante da porta de saída ══
  const J = makePlate(kit, ctx, { x: SALA.J.x, z: SALA.J.z, batch: B });
  boxes.push(...J.boxes);

  // ══ A LUZ E O DESGASTE ══
  kit.torch(X0 + 0.05, 2.5, -16.4, 1, 0, 0.3);
  kit.torch(X1 - 0.05, 2.5, -16.4, -1, 0, 1.4);
  kit.torch(X1 - 0.05, GAL + 1.9, 0.4, -1, 0, 2.1);
  kit.torch(X0 + 0.05, 2.4, -5.0, 1, 0, 0.9);
  kit.wear([[en.at, Z1], [(ES.x0 + ES.x1) / 2, GZ], [(ES.x0 + ES.x1) / 2, ES.zPe - 1]], 1.1, GAL);
  kit.wear([[-4.5, PZ + 0.8], [4.5, PZ + 0.8]], 1.3);
  kit.wear([[SALA.J.x + 0.8, SALA.J.z], [X0, ex.at]], 1.0);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let heard: number[] = []; // (as notas que soaram desde o começo, na ordem: as do jogador e as que a sala devolveu)
  let q = 0; // (a última nota do jogador)
  let tNow = 0;
  let solved = false;
  let judged = false;
  let eK = 0;
  const pend: { n: number; t: number; muted: boolean }[] = [];
  const setE = (k: number) => {
    eK = k;
    door.setOpen(k);
  };
  // O JOGADOR TOCOU o sino n (a placa dele afundou com o dado). Logo depois, a sala devolve a nota anterior dele, se aquele sino estiver solto
  function tocar(n: number) {
    heard.push(n);
    bater(n, false);
    if (q) {
      const preso = q === n || sino(q).plate.down;
      if (!preso) heard.push(q);
      pend.push({ n: q, t: tNow + SALA.devolve, muted: preso });
    }
    q = n;
    if (heard.length > 40) heard = heard.slice(-40);
  }
  function bater(n: number, cold: boolean) {
    const s = sino(n);
    s.swing = { t0: tNow, a: cold ? 0.42 : 0.6, cold };
    s.glow = { t0: tNow, cold, k: 1 };
    ctx.sfx('sino', (cold ? 'e' : 'b') + n);
  }
  const poeInicio = () => {
    for (const s of sinos) {
      s.plate.reset();
      s.swing = null;
      s.glow = null;
      s.shudder = 0;
    }
    J.reset();
    heard = [];
    q = 0;
    pend.length = 0;
    solved = false;
    judged = false;
    setE(0);
  };
  poeInicio();

  const estado = () => ({
    soou: heard.slice(-S.length).join(''),
    ultima: q,
    presos: sinos.filter((s) => s.plate.down).map((s) => s.n),
    J: J.down,
    resolvida: solved,
  });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__domingo = estado;
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  return {
    chapter: 3,
    eco: true,
    name: 'Domingo',
    subtitle: T('A torre por dentro.', 'Inside the tower.', 'La torre por dentro.'), // (provisória: o narrador faz a final)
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
    start: new THREE.Vector3(en.at, GAL, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#05070c', near: 9, far: 32 },
    ambient: { color: 0x44587e, intensity: 0.85 },
    boxes: [...boxes, ...kit.boxes],
    interactables,
    ambience: { size: 0.9 },
    rects: (feetY?: number) => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(eK > 0.85)];
      if (feetY === undefined || feetY > GAL - 0.6) r.push(...entrance.rects());
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) {
        p.y = H - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      const g = groundY(x, z);
      return y > g - 0.6 ? g : 0;
    },
    holdsDie: () => sinos.some((s) => s.plate.holds()) || J.holds(),
    update(dt, t) {
      tNow = t;
      kit.tick(dt, t);
      for (const s of sinos) s.plate.update(dt);
      J.update(dt);
      // as notas devolvidas (ou o tremor do sino preso), na hora delas
      for (let i = pend.length - 1; i >= 0; i--) {
        const p = pend[i];
        if (t < p.t) continue;
        pend.splice(i, 1);
        if (p.muted) {
          const s = sino(p.n);
          s.shudder = 1;
          s.glow = { t0: t, cold: true, k: 0.28 };
          ctx.sfx('sino', 'h' + p.n);
        } else bater(p.n, true);
      }
      // o desenho: o sino preso fica inclinado (a placa afundada puxa o braço); a batida balança e se acalma; o tremor do preso
      for (const s of sinos) {
        let th = 0.34 * s.plate.k; // (a corda puxa a ponta do braço para baixo)
        if (s.swing) {
          const u = t - s.swing.t0;
          if (u > 4.5) s.swing = null;
          else th += s.swing.a * Math.exp(-u / 1.3) * Math.sin((u * Math.PI * 2) / 1.7) * (1 - s.plate.k * 0.85);
        }
        if (s.shudder > 0) {
          th += 0.035 * s.shudder * Math.sin(t * 60);
          s.shudder = Math.max(0, s.shudder - dt / 0.6);
        }
        s.pivot.rotation.x = th;
        // a corda: da ponta do braço (girada com o sino em volta do eixo) à guia da placa
        tmpA.set(s.x, VG.y + 0.02 * Math.cos(th) - VG.braco * Math.sin(th), VG.z + 0.02 * Math.sin(th) + VG.braco * Math.cos(th));
        tmpB.set(s.x, 0.12 - 0.07 * s.plate.k, PZ);
        s.rope.set(tmpB, tmpA);
        // a lanterna e o anel do som
        let k = 0;
        let cold = false;
        let u = 99;
        if (s.glow) {
          u = t - s.glow.t0;
          k = s.glow.k * Math.max(0, 1 - u / 1.6);
          cold = s.glow.cold;
          if (k <= 0) s.glow = null;
        }
        s.lamp.color = cold ? 0xcfd8e8 : 0xffb050;
        s.lamp.intensity = 8 * k;
        s.lantern.color.setHex(k > 0.05 ? (cold ? 0xdcdcc8 : 0xffc070) : 0x1a1612);
        const rm = s.ring.material as THREE.MeshBasicMaterial;
        if (k > 0 && s.glow && s.glow.k > 0.5) {
          rm.color.setHex(cold ? 0xdcdcc8 : 0xffc070);
          rm.opacity = 0.8 * Math.max(0, 1 - u / 1.1);
          s.ring.position.set(s.x, VG.y - 0.14 - 1.55 * s.r - u * 0.6, VG.z);
          s.ring.scale.setScalar(1 + u * 1.6);
        } else rm.opacity = 0;
      }
      if (solved && eK < 1) setE(Math.min(1, eK + dt / 1.4));
      if (!ctx.here()) return;
      // O JULGAMENTO: o dado de Peso pousou em J. A Casa compara as últimas notas com a partitura
      if (!solved && !judged && J.down && ctx.die.state === 'rest' && ctx.die.face === 2) {
        judged = true;
        if (pend.length === 0 && heard.length >= S.length && heard.slice(-S.length).join() === S.join()) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa();
      }
      if (!J.down) judged = false;
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      solved = true;
      setE(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
