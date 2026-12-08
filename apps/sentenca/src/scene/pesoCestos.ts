// OS CESTOS FECHADOS do fim do capítulo 2 (docs/cap2/puzzles.md, fichas s15, s17 e s18; `tools/verify_c2_cestos.mjs`; DESIGN.md §142). A regra
// da fileira que fecha o capítulo (s15 a regra, s17 a torção, s18 a reprise), num lugar só, para as três salas:
//  - uma BALANÇA GRANDE (o motor do móbile, `makeMovel`, com uma viga só): no prato da ESQUERDA, o CRIME, um cesto de ferro grande e FECHADO, preso
//    no prato, com a frase talhada nele que diz quanto ele pesa; no da DIREITA, a PENA, vazio;
//  - sobre o prato da PENA, CESTOS de ferro FECHADOS, iguais por fora, cada um com o número talhado numa plaqueta (o NOME, nunca o peso),
//    pendurados em cordas de uma trave de ferro atrás da balança. O peso de dentro não se vê: só as frases da sala dizem;
//  - o FOGO queima a corda (quando encosta nela, no olhal ou no cesto, a cada passo da física: a regra da s8, DESIGN.md §133.2) e o cesto cai
//    DENTRO do prato da PENA, onde fica (anda com o prato). «ACENDER n» na porta: n ignições, e só (a 3ª não pega: a regra da s7, os soquetes da
//    porta contam);
//  - o travessão fica TRAVADO pelo ferrolho até o dado de Peso descansar num dos pratos (com as n cordas queimadas e nada caindo): é ele que manda
//    a Casa pesar, e o peso dele (2) e o prato onde ele pousa entram na conta. Certo: o travessão assenta no meio, o IGUAL do fiel acende (a sala
//    abre a porta, ou racha o altar na s18). Errado: o travessão PENDE para o lado mais pesado, MAIS e MENOS acendem nos aventais (a palavra da
//    s2: o erro mostra o lado), e só então o escuro (§49), que repõe tudo: os cestos voltam às cordas, as cordas esfriam, as ignições zeram;
//  - o dado parado num prato com as ignições incompletas: nada pesa, e os soquetes da porta que faltam piscam (`pede`): a sala diz «ACENDER n»
//    sem punir;
//  - depois do erro, o dado volta para a mão antes de qualquer julgamento novo (a regra da s10).
// A sala põe as paredes, as frases, a porta e os soquetes; este módulo faz a balança, os cestos, as cordas, o Fogo e o julgamento.
// (A ARTE fina é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Kit } from './kit';
import { type Batch, type PesoMats } from './peso';
import { makeMovel, type Movel } from './pesoMovel';
import { shotGate } from './rooms/shell';
import { ropeMat0 } from './rooms/c2lousapedra';
import type { Box, Ctx, Rect } from './types';
import type { Inscription } from './inscription';
import type { Tx } from '../i18n';

export interface CestosOpts {
  x: number; // o eixo do travessão (x, z) e o gancho dele (`hook`); `desce` = do gancho ao eixo
  z: number;
  hook: number;
  desce: number;
  braco: number; // do eixo a cada prato
  thmax: number;
  panY: number; // o alto das bandejas com o travessão no meio
  pan: { w: number; d: number };
  dadoDz: number; // onde o dado pousa (na frente do prato: atrás ficam os cestos)
  // o CRIME: a massa, o tamanho do cesto (no prato da esquerda, atrás), e a frase talhada na frente dele, em linhas
  crime: { mass: number; w: number; h: number; d: number; dz: number; frase: string[][]; size: number };
  // os cestos da PENA: o nome (o número talhado), a massa (o que está dentro: só as frases dizem) e onde pendem, a partir do meio do prato
  cestos: { nome: string; mass: number; dx: number }[];
  cesto: { w: number; h: number; d: number; dz: number; folga: number }; // `folga` = do prato ao pé do cesto pendurado
  trave: { y: number; dz: number }; // a trave de ferro de onde pendem as cordas (atrás do travessão)
  acender: number; // «ACENDER n»: quantas ignições a porta pede
  tempo: { corda: number; leitura: number; pesa: number; erro: number; escuro: number };
  queima: { hit: number; folga: number };
  seed?: number;
  erro?: Tx; // (sem uso desde a L2, DESIGN.md §159: o erro não tem legenda própria, só a mensagem da recusa)
  onSolved?: () => void; // o travessão assentou no meio: a sala abre (ou racha o altar)
}

type CState = 'hang' | 'burn' | 'fall' | 'down';
interface Cesto {
  nome: string;
  mass: number;
  dx: number;
  g: THREE.Group;
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  state: CState;
  t: number;
  vy: number;
  x: number;
  y: number; // o pé do cesto
  z: number;
  box: Box;
  name: Inscription;
}

export interface Cestos {
  movel: Movel;
  readonly used: number; // ignições feitas
  readonly n: number; // «ACENDER n»
  readonly fase: 'livre' | 'pesa' | 'certo' | 'erro';
  readonly solved: boolean;
  readonly pede: boolean; // o dado de Peso parado num prato com as ignições incompletas (os soquetes que faltam piscam)
  boxes: Box[];
  rects(): Rect[];
  sockets: { x: number; y: number; z: number; r: number }[];
  update(dt: number, t: number): void;
  fireAim(o: THREE.Vector3, dir: THREE.Vector3): THREE.Vector3 | null;
  fireNear(p: THREE.Vector3, r: number): THREE.Vector3 | null;
  touch(p: THREE.Vector3, r: number): void; // (do `clampDie` da sala: o toque do Fogo a cada passo da física)
  holdsDie(): boolean;
  reset(): void;
  recomecar(): void; // (L3, DESIGN.md §159)
  skip(queima: string[], lado: 'crime' | 'pena'): void;
  state(): Record<string, unknown>;
  ropeAim(nome: string): THREE.Vector3 | null; // (testes) o alvo da mira de uma corda
  panAt(lado: 'crime' | 'pena'): [number, number, number]; // (testes) o lugar do dado num prato
  crimeIns: Inscription[]; // as linhas da frase do CRIME
}

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
const insW = (ws: string[], size: number) => ws.length * 124 * (size / 96) + (ws.length - 1) * size * 0.55;
// (a arte, DESIGN.md §142.6) A PEDRA DAS PLAQUETAS e da laje da frase do CRIME: lisa, de grão fino, SEM JUNTA (numa peça de 25 cm a junta da
// cantaria cruzava a plaqueta e lia como um traço do glifo) e mais escura que a pedra lavrada, para a cal do nome saltar de longe
let plaqueM: THREE.MeshLambertMaterial | null = null;
export function plaqueMat() {
  if (plaqueM) return plaqueM;
  const N = 16;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  let s = 7717;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const v = r();
      g.fillStyle = v < 0.08 ? '#3c4440' : v < 0.75 ? '#4a534e' : v < 0.95 ? '#525b56' : '#5c6660';
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return (plaqueM = new THREE.MeshLambertMaterial({ map: t }));
}

// O CESTO DE FERRO FECHADO: o corpo escuro, a tampa clara rebitada, duas cintas e (com `ring`) a argola em cima; o pé em y = 0 do grupo. A
// plaqueta do nome é da sala (ou de `makeCestos`). Também o da Balança Grande (s18, rooms/c2balancagrande.ts)
export function cestoFechado(M: PesoMats, w: number, h: number, d: number, ring: boolean) {
  const g = new THREE.Group();
  const parts: THREE.Mesh[] = [
    placed(new THREE.BoxGeometry(w, h - 0.05, d), M.ironDark, 0, (h - 0.05) / 2, 0),
    placed(new THREE.BoxGeometry(w + 0.03, 0.05, d + 0.03), M.iron, 0, h - 0.025, 0), // a tampa
    placed(new THREE.BoxGeometry(w + 0.02, 0.035, d + 0.02), M.iron, 0, 0.0175, 0), // o aro do pé
  ];
  for (const s of [-1, 1]) parts.push(placed(new THREE.BoxGeometry(0.035, h - 0.04, d + 0.012), M.iron, s * w * 0.32, h / 2, 0)); // as cintas
  if (ring) parts.push(placed(new THREE.TorusGeometry(0.045, 0.014, 5, 10), M.iron, 0, h + 0.055, 0));
  for (const m of parts) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.noCollide = true; // (a caixa de cada cesto anda com ele)
    g.add(m);
  }
  return g;
}

export function makeCestos(kit: Kit, ctx: Ctx, B: Batch, M: PesoMats, o: CestosOpts): Cestos {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const seed = o.seed ?? 1500;
  const TQ = o.tempo;
  const CB = o.cesto;
  // ── a balança: uma viga só, o CRIME à esquerda, a PENA à direita (o dado em cima de um cesto caído no prato ainda pesa nele: `alto`) ──
  const movel = makeMovel(kit, ctx, M, {
    x: o.x,
    z: o.z,
    hook: o.hook,
    root: { braco: o.braco, thmax: o.thmax, desce: o.desce, l: { prato: 'CRIME' }, r: { prato: 'PENA' } },
    panY: o.panY,
    pan: o.pan,
    dadoDz: o.dadoDz,
    seed: seed + 1,
    alto: Math.max(o.crime.h, CB.h) + 0.06,
  });
  const crimeP = movel.pratos.CRIME;
  const penaP = movel.pratos.PENA;
  const x0Pena = penaP.x();

  // ── o CESTO DE FERRO FECHADO (`cestoFechado`, abaixo: a s18 usa o mesmo) ──
  const cestoMesh = (w: number, h: number, d: number, ring: boolean) => cestoFechado(M, w, h, d, ring);

  // ── O CRIME: preso no prato da esquerda (a sapata de ferro chumbada), a frase talhada numa laje de pedra na frente dele ──
  const CR = o.crime;
  const crimeG = cestoMesh(CR.w, CR.h, CR.d, false);
  crimeG.add(placed(new THREE.BoxGeometry(CR.w + 0.05, 0.035, CR.d + 0.05), M.iron, 0, 0.0175, 0));
  crimeG.position.set(0, 0, CR.dz);
  crimeP.g.add(crimeG);
  const crimeBox: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const crimeIns: Inscription[] = [];
  {
    // a laje da frase (anda com o prato), e as linhas talhadas nela, de cima para baixo
    const lw = Math.max(...CR.frase.map((l) => insW(l, CR.size))) + 0.16;
    const lh = CR.frase.length * CR.size * 1.55 + 0.08;
    const fz = CR.dz + CR.d / 2 + 0.012;
    const slab = placed(new THREE.BoxGeometry(Math.min(lw, CR.w + 0.02), lh, 0.025), plaqueMat(), 0, CR.h * 0.52, fz);
    slab.userData.noCollide = true; // (na frente do cesto, dentro da caixa dele)
    crimeP.g.add(slab);
    // (a arte) a laje presa ao cesto por duas talas de ferro, em cima e embaixo: a frase é do cesto, não está encostada nele
    const tala = new THREE.Mesh(mergeGeometries([-1, 1].map((sy) => new THREE.BoxGeometry(Math.min(lw, CR.w + 0.02) + 0.04, 0.03, 0.03).toNonIndexed().translate(0, CR.h * 0.52 + sy * (lh / 2 + 0.005), fz + 0.004)))!, M.iron);
    tala.userData.noCollide = true;
    crimeP.g.add(tala);
    crimeP.g.updateMatrixWorld(true);
    CR.frase.forEach((ws, i) => {
      const wy = o.panY + CR.h * 0.52 + lh / 2 - 0.04 - (i + 0.5) * CR.size * 1.55;
      const ins = kit.inscribe({ words: ws, x: crimeP.x(), y: wy, z: o.z + fz + 0.014, nx: 0, nz: 1, size: CR.size, age: 0.12, seed: seed + 11 + i * 3 });
      for (const p of ins.panels) crimeP.g.attach(p.mesh);
      crimeIns.push(ins);
    });
  }
  const placeCrime = () => {
    const px = crimeP.x();
    const py = crimeP.top();
    crimeBox.min.set(px - CR.w / 2, py, o.z + CR.dz - CR.d / 2);
    crimeBox.max.set(px + CR.w / 2, py + CR.h, o.z + CR.dz + CR.d / 2 + 0.04);
  };
  placeCrime();

  // ── A TRAVE (atrás da balança: dois pilares de pedra e a viga de ferro), com um braço por corda até em cima de cada cesto ──
  const cz = o.z + CB.dz;
  const tz = o.z + o.trave.dz;
  const TY = o.trave.y;
  {
    const xs = o.cestos.map((c) => x0Pena + c.dx);
    const tx0 = Math.min(...xs) - 0.6;
    const tx1 = Math.max(...xs) + 0.6;
    for (const x of [tx0, tx1]) {
      B.stone(0.34, TY, 0.34, M.dressed, x, TY / 2, tz);
      B.stone(0.46, 0.14, 0.46, M.dressed, x, 0.07, tz);
      B.stone(0.44, 0.12, 0.44, M.dressed, x, TY - 0.06, tz); // (a arte) o cepo onde a viga de ferro assenta
      kit.solid(new THREE.Box3(V(x - 0.23, 0, tz - 0.23), V(x + 0.23, TY + 0.15, tz + 0.23)));
    }
    B.add(placed(new THREE.BoxGeometry(tx1 - tx0 + 0.3, 0.03, 0.16), M.iron, (tx0 + tx1) / 2, TY + 0.135, tz));
    B.add(placed(new THREE.BoxGeometry(tx1 - tx0 + 0.3, 0.03, 0.16), M.iron, (tx0 + tx1) / 2, TY + 0.015, tz));
    B.add(placed(new THREE.BoxGeometry(tx1 - tx0 + 0.3, 0.1, 0.04), M.ironDark, (tx0 + tx1) / 2, TY + 0.075, tz));
    kit.boxes.push({ min: V(tx0 - 0.15, TY, tz - 0.08), max: V(tx1 + 0.15, TY + 0.15, tz + 0.08) });
    for (const x of xs) {
      B.add(placed(new THREE.BoxGeometry(0.05, 0.05, cz - tz + 0.06), M.iron, x, TY + 0.025, (cz + tz) / 2));
      B.add(placed(new THREE.BoxGeometry(0.1, 0.03, 0.1), M.ironDark, x, TY - 0.015, cz));
      kit.boxes.push({ min: V(x - 0.04, TY - 0.03, tz), max: V(x + 0.04, TY + 0.05, cz + 0.05) });
    }
  }

  // ── OS CESTOS DA PENA, pendurados ──
  const ropeGeo = new THREE.BoxGeometry(0.035, 1, 0.035);
  const hangY = o.panY + CB.folga;
  const ringY = (c: Cesto) => c.y + CB.h + 0.06;
  const cestos: Cesto[] = o.cestos.map((cc, i) => {
    const g = cestoMesh(CB.w, CB.h, CB.d, true);
    const x = x0Pena + cc.dx;
    g.position.set(x, hangY, cz);
    kit.group.add(g);
    // a plaqueta de pedra na frente, com o NOME talhado (a moldura do rótulo: é nome de coisa, como nos pedestais)
    // (a arte, §142.6: a pedra escura e lisa das plaquetas, um pouco maior, num aro de ferro claro com um rebite em cada canto: de longe, a
    // plaqueta é a coisa mais clara e mais desenhada do cesto, e a cal do nome salta do escuro)
    const PW = CB.w * 0.8;
    const PH = CB.h * 0.72; // (mais alta, o aro de cima entrava na tampa)
    const pz = CB.d / 2 + 0.01;
    const pl = placed(new THREE.BoxGeometry(PW, PH, 0.02), plaqueMat(), 0, CB.h * 0.48, pz);
    pl.userData.noCollide = true;
    g.add(pl);
    {
      // (o aro e os rebites numa malha só: um desenho por cesto)
      const gs: THREE.BufferGeometry[] = [];
      for (const [bw, bh, bx, by] of [[PW + 0.04, 0.02, 0, PH / 2 + 0.01], [PW + 0.04, 0.02, 0, -PH / 2 - 0.01], [0.02, PH, PW / 2 + 0.01, 0], [0.02, PH, -PW / 2 - 0.01, 0]] as const)
        gs.push(new THREE.BoxGeometry(bw, bh, 0.026).toNonIndexed().translate(bx, CB.h * 0.48 + by, pz + 0.003));
      for (const [rx, ry] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) gs.push(new THREE.BoxGeometry(0.026, 0.026, 0.012).toNonIndexed().translate(rx * (PW / 2 + 0.01), CB.h * 0.48 + ry * (PH / 2 + 0.01), pz + 0.02));
      const aro = new THREE.Mesh(mergeGeometries(gs)!, M.iron);
      aro.userData.noCollide = true;
      g.add(aro);
    }
    g.updateMatrixWorld(true);
    const name = kit.inscribe({ words: [cc.nome], x, y: hangY + CB.h * 0.48, z: cz + CB.d / 2 + 0.024, nx: 0, nz: 1, size: Math.min(0.2, CB.h * 0.6), age: 0.12, seed: seed + 40 + i * 5, frame: true });
    for (const p of name.panels) g.attach(p.mesh);
    const ropeMat = ropeMat0().clone();
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true; // (fina)
    kit.group.add(rope);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.16, 0.24, 1);
    flame.visible = false;
    kit.group.add(flame);
    return { nome: cc.nome, mass: cc.mass, dx: cc.dx, g, rope, ropeMat, flame, state: 'hang', t: 0, vy: 0, x, y: hangY, z: cz, box: { min: V(0, 0, 0), max: V(0, 0, 0) }, name };
  });
  const setCesto = (c: Cesto) => {
    if (c.state === 'down') {
      c.x = penaP.x() + c.dx;
      c.y = penaP.top();
    } else if (c.state !== 'fall') {
      c.x = x0Pena + c.dx;
      c.y = hangY;
    }
    c.g.position.set(c.x, c.y, c.z);
    const top = TY - 0.03;
    const hanging = c.state === 'hang' || c.state === 'burn';
    const len = hanging ? top - ringY(c) : (top - (hangY + CB.h + 0.06)) * 0.4; // (queimada, sobra um toco pendurado do braço)
    c.rope.visible = len > 0.01;
    c.rope.scale.y = Math.max(0.01, len);
    c.rope.position.set(x0Pena + c.dx, top - len / 2, c.z);
    c.box.min.set(c.x - CB.w / 2, c.y, c.z - CB.d / 2);
    c.box.max.set(c.x + CB.w / 2, c.y + CB.h + 0.04, c.z + CB.d / 2 + 0.03);
  };
  const resetCesto = (c: Cesto) => {
    c.state = 'hang';
    c.t = 0;
    c.vy = 0;
    c.flame.visible = false;
    c.ropeMat.color.setHex(0x8a7550);
    setCesto(c);
  };
  cestos.forEach(resetCesto);
  // A ZONA DO FOGO: a corda queima quando o dado de Fogo encosta nela, no olhal ou no cesto que ela segura (a regra da s8)
  const ropeHit = (c: Cesto, x: number, y: number, z: number, r: number) => {
    if (c.state !== 'hang') return false;
    const m = o.queima.folga + r * 0.5;
    if (Math.abs(x - c.x) < CB.w / 2 + m && Math.abs(z - c.z) < CB.d / 2 + m && y > c.y - m && y < c.y + CB.h + 0.12 + m) return true;
    return y > ringY(c) && y < TY + 0.05 && Math.hypot(x - c.x, z - c.z) < o.queima.hit + r * 0.3;
  };
  // o alvo da mira de uma corda: meio metro acima da argola (os cestos ficam lado a lado: mirando o pé, o arco baixo de quem está perto batia no
  // cesto vizinho, na frente da mão; por cima deles, chega. O verificador mede os dois, verify_c2_cestos.mjs)
  const AIM_UP = 0.5;
  const ropeAim = (c: Cesto) => V(c.x, Math.min(TY - 0.15, ringY(c) + AIM_UP), c.z);

  // ── O ESTADO ──
  type Fase = 'livre' | 'pesa' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let ft = 0;
  let readT = 0;
  let failT = -1;
  let solved = false;
  let used = 0;
  let releaseDie = false;
  let pede = false;
  let clock = 0;
  let prevState = ctx.die.state;
  let aimId = '';
  let lastAim = '';
  let lastAimT = -1;
  let lock = '';
  let touch = '';
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre' && used < o.acender;
  const quieto = () => cestos.every((c) => c.state === 'hang' || c.state === 'down');
  const loads = () => {
    crimeP.load = CR.mass;
    penaP.load = cestos.reduce((s, c) => s + (c.state === 'down' ? c.mass : 0), 0);
  };
  loads();
  const resetAll = () => {
    cestos.forEach(resetCesto);
    used = 0;
    movel.reset();
    loads();
    readT = 0;
    failT = -1;
    fase = 'livre';
    ft = 0;
    pede = false;
  };
  const burn = (c: Cesto) => {
    c.state = 'burn';
    c.t = 0;
    used++;
    ctx.sfx('ignite', `cestos-${c.nome}`);
  };
  const tocou = (x: number, y: number, z: number, r: number, lk: string) => {
    for (const c of cestos) if ((!lk || lk === c.nome) && ropeHit(c, x, y, z, r)) return c.nome;
    return '';
  };

  const self: Cestos = {
    movel,
    get used() {
      return used;
    },
    n: o.acender,
    get fase() {
      return fase;
    },
    get solved() {
      return solved;
    },
    get pede() {
      return pede;
    },
    boxes: [...movel.boxes, crimeBox, ...cestos.map((c) => c.box)],
    rects: () => movel.rects,
    sockets: movel.sockets,
    update(dt, t) {
      clock += dt;
      gate.tick();
      const d = ctx.die;
      if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : '';
      if (d.state === 'hand') {
        lock = '';
        touch = '';
        releaseDie = false;
      }
      prevState = d.state;
      // ── o dado de Fogo nas cordas (o toque anotado em `touch`, ou o dado parado encostado) ──
      if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
        const hit = touch || tocou(d.pos.x, d.pos.y, d.pos.z, d.R, lock);
        if (hit && gate.take()) {
          const c = cestos.find((q) => q.nome === hit)!;
          if (armed() && c.state === 'hang') burn(c);
          else ctx.sfx('error'); // (frio: as ignições acabaram, ou a Casa está pesando)
        }
        touch = '';
      }
      // ── as cordas queimando, os cestos caindo dentro do prato da PENA ──
      for (const c of cestos) {
        if (c.state === 'burn') {
          if (!ctx.paused()) c.t += dt; // (a corda só solta depois da cena do dado queimando)
          const k = Math.min(1, c.t / TQ.corda);
          c.flame.visible = true;
          c.flame.material.map = kit.frame(t * 9 + c.dx * 7);
          c.flame.position.set(c.x, ringY(c) + 0.02 + k * Math.max(0, TY - ringY(c) - 0.1), c.z + 0.03);
          c.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
          if (k >= 1) {
            ctx.sfx('ropeSnap'); // (§180)
            c.state = 'fall';
            c.vy = 0;
            c.flame.visible = false;
          }
        } else if (c.state === 'fall') {
          c.vy += 14 * dt;
          c.y -= c.vy * dt;
          if (c.y <= penaP.top()) {
            c.y = penaP.top();
            c.state = 'down';
            ctx.sfx('weightDown');
          }
        }
        setCesto(c);
      }
      // ── a corda sob a mira clareia ──
      for (const c of cestos) if (c.state === 'hang') c.ropeMat.color.setHex(aimId === c.nome && armed() ? 0xe0b878 : 0x8a7550);
      aimId = '';
      // ── a balança e o julgamento ──
      loads();
      movel.update(dt);
      placeCrime();
      pede = false;
      if (fase === 'livre' && !solved) {
        const on = movel.dieOn();
        const parado = !releaseDie && on !== null && d.state === 'rest' && d.face === 2;
        pede = false; // (L2, DESIGN.md §159: os soquetes que faltam não piscam mais; o dado parado com as ignições incompletas simplesmente não pesa)
        if (parado && quieto() && used === o.acender) {
          if (!ctx.paused()) readT += dt;
          if (readT > TQ.leitura) {
            readT = 0;
            ft = 0;
            movel.dieFrozen = on;
            // (L2, DESIGN.md §159) só sim ou não: o travessão só destrava quando assenta; errado, ele não pende, MAIS e MENOS não acendem, nada
            // se diz: um instante parado, e a recusa (o escuro, e nele a sala inteira volta ao começo)
            if (movel.assenta()) {
              fase = 'pesa';
              movel.show = true;
              movel.unlock();
            } else {
              fase = 'erro';
              failT = TQ.pesa;
            }
          }
        } else readT = 0;
      } else if (fase === 'pesa') {
        ft += dt;
        if (ft > TQ.pesa && movel.settled) {
          {
            fase = 'certo';
            solved = true;
            ft = 0;
            ctx.sfx('piece');
            o.onSolved?.();
          }
        }
      } else if (fase === 'erro') {
        if (!ctx.paused() && failT < 90) failT -= dt;
        if (failT < 0) {
          failT = 99;
          // (L3: a recusa da Casa; o motor chama o `recomecar` da sala, que chama o daqui. Fora da sala, sem escuro)
          ctx.recusa({ secs: TQ.escuro });
        }
      }
    },
    fireAim(org, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = '';
      const hh = dir.x * dir.x + dir.z * dir.z;
      if (hh > 1e-6 && armed())
        for (const c of cestos) {
          if (c.state !== 'hang') continue;
          const tt = ((c.x - org.x) * dir.x + (c.z - org.z) * dir.z) / hh;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(org.x + dir.x * tt - c.x, org.z + dir.z * tt - c.z);
          const py = org.y + dir.y * tt;
          if (lat > Math.min(0.2, CB.w / 2 + 0.03) || py < c.y - 0.05 || py > TY) continue;
          if (tt < bt) {
            bt = tt;
            bi = c.nome;
            best = ropeAim(c);
          }
        }
      aimId = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready() || !armed()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      for (const c of cestos) {
        if (c.state !== 'hang' || (lock && lock !== c.nome)) continue;
        const q = V(c.x, Math.max(ringY(c) + 0.08, Math.min(TY - 0.1, p.y)), c.z);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      }
      return best;
    },
    touch(p, r) {
      const d = ctx.die;
      if (!touch && d.face === 3 && d.thrown && gate.ready()) touch = tocou(p.x, p.y, p.z, r, lock);
    },
    // o dado de Peso num prato fica (é ele que manda pesar); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && movel.dieOn() !== null,
    reset() {
      resetAll();
      solved = false;
      releaseDie = false;
    },
    // (L3) a recusa: os cestos de volta às cordas, as cordas frias, as ignições zeradas, o travessão travado no meio
    recomecar() {
      resetAll();
      releaseDie = true; // (o dado que ficou no prato não pede outro julgamento: volta para a mão)
    },
    skip(queima, lado) {
      for (const c of cestos) {
        if (!queima.includes(c.nome)) continue;
        c.state = 'down';
        c.ropeMat.color.setHex(0x2a2018);
      }
      used = queima.length;
      loads();
      movel.dieFrozen = lado === 'crime' ? 'CRIME' : 'PENA';
      movel.force([0], false);
      movel.show = true;
      cestos.forEach(setCesto);
      placeCrime();
      fase = 'certo';
      solved = true;
      ft = 99;
    },
    state: () => ({
      fase,
      solved,
      used,
      pede,
      locked: movel.locked,
      theta: +movel.vigas[0].theta.toFixed(3),
      load: { CRIME: crimeP.load, PENA: penaP.load },
      dieOn: movel.dieOn(),
      cestos: cestos.map((c) => `${c.nome}:${c.state}`),
      releaseDie,
    }),
    ropeAim: (nome) => {
      const c = cestos.find((q) => q.nome === nome);
      return c ? ropeAim(c) : null;
    },
    panAt: (lado) => {
      const p = lado === 'crime' ? crimeP : penaP;
      return [p.x(), p.top(), o.z + o.dadoDz];
    },
    crimeIns,
  };
  return self;
}

// A TÁBUA LISA (o giz que LÊ, a regra da s10, DESIGN.md §136): a pedra polida e clara com a frase talhada embaixo, invisível; o giz esfregado em
// cima mostra a frase, símbolo por símbolo (a frotagem: o sulco fica escuro no meio do giz). Numa parede que olha para (nx, nz).
export function makeLisa(kit: Kit, ctx: Ctx, o: { x: number; y: number; z: number; nx: number; nz: number; w: number; h: number; words: string[]; size: number; seed: number; mat: THREE.Material }) {
  const n = new THREE.Vector3(o.nx, 0, o.nz);
  const right = new THREE.Vector3(o.nz, 0, -o.nx);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(o.nz) > 0.5 ? o.w : 0.05, o.h, Math.abs(o.nz) > 0.5 ? 0.05 : o.w), o.mat);
  slab.position.set(o.x + n.x * 0.025, o.y, o.z + n.z * 0.025);
  slab.receiveShadow = true;
  kit.add(slab); // (é superfície: o giz risca nela)
  const ins = kit.inscribe({ words: o.words, x: o.x + n.x * 0.062, y: o.y, z: o.z + n.z * 0.062, nx: o.nx, nz: o.nz, size: o.size, age: 0.1, seed: o.seed, plaque: true });
  ins.panels.forEach((_, k) => ins.setReveal(k, 0));
  ins.burnable = true;
  for (const p of ins.panels) {
    p.mesh.renderOrder = 6;
    p.mat.color.setScalar(0.16);
    p.mat.emissiveIntensity = 0;
  }
  ins.hidden = true; // (lisa, olhar para ela não manda símbolos ao diário)
  const v = ins.panels.map(() => 0);
  let rev = -1;
  return {
    slab,
    ins,
    done: () => v.every((x) => x > 0.99),
    update() {
      if (ctx.chalk.revision === rev) return;
      rev = ctx.chalk.revision;
      const dots = ctx.chalk.dotsOn(slab);
      ins.panels.forEach((p, k) => {
        const g = p.mesh.geometry as THREE.PlaneGeometry;
        const w = g.parameters.width;
        const h = g.parameters.height;
        const u = p.mesh.position.x * right.x + p.mesh.position.z * right.z;
        const c = dots.filter((d) => Math.abs(d.x * right.x + d.z * right.z - u) < w / 2 + 0.04 && Math.abs(d.y - p.mesh.position.y) < h / 2 + 0.04).length;
        v[k] = Math.max(v[k], Math.min(1, c / 7));
        ins.setReveal(k, v[k]);
      });
      if (v.every((x) => x > 0.99)) ins.hidden = false;
    },
  };
}
