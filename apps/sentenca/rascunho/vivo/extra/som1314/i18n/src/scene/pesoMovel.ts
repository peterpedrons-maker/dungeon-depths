// O MÓBILE do capítulo 2 (docs/cap2/puzzles.md, ficha s14; DESIGN.md §141): BALANÇAS PENDURADAS UMA NA OUTRA. A mesma regra da balança de
// `makeScale` (pesoFisica.ts) e de `makeRoberval`, viga por viga: o lado mais pesado desce, IGUAL assenta no meio e volta ao meio, travado pelo
// ferrolho até o julgamento, MAIS e MENOS no avental de cada prato, IGUAL na cartela de cada eixo. O que é novo é a forma: cada viga pende pelo
// eixo de um gancho (o teto, ou a ponta de outra viga), e em cada ponta pende ou um PRATO (por quatro correntes) ou outra VIGA. O que uma viga
// sente numa ponta é TUDO o que pende dela: um prato, ou a soma dos pratos da viga de baixo. É o que a s14 ensina: P = Q embaixo, P + Q = R em cima.
// A árvore (`MovelNo`) é genérica: um prato `{ prato: 'P' }` ou uma viga `{ braco, thmax, desce, l, r }` (`desce` = do gancho até o eixo).
// O que está em cada prato é dito pela sala (`load`); o dado de Peso parado num prato pesa 2 sozinho (como em `makeScale`). No julgamento a sala
// congela o dado na conta (`dieFrozen`): o veredito é o que a Casa pesou no pouso. A Casa pesa pedras e o dado; as vigas, os pratos e as
// correntes não contam (a regra do capítulo, como a roda da s3 que não pesa gente).
// (A ARTE fina é do cenógrafo: aqui é o funcional legível, nos materiais da balança do capítulo.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './kit';
import type { Box, Ctx, Rect } from './types';
import { chainGeometry, type PesoMats } from './peso';
import type { Inscription } from './inscription';
import { T } from '../i18n';
import { DURO } from './plan'; // (L2, DESIGN.md §159: com as leis novas, sem «Leve demais»)

// (`eixo: 'z'`, DESIGN.md §160: a viga corre de frente para trás, a ponta `l` na frente (+z) e a `r` atrás (-z); a Balança Grande, s18, tem a viga
// da PENA atravessada na ponta da viga de cima, em T. Sem `eixo`, a viga corre em x, como sempre)
export type MovelNo = { prato: string } | { braco: number; thmax: number; desce: number; l: MovelNo; r: MovelNo; eixo?: 'z' };

export interface MovelPrato {
  readonly id: string;
  readonly g: THREE.Group; // o prato: a bandeja com o alto em y = 0 do grupo (o que a sala põe dentro anda com ele)
  readonly w: number;
  readonly d: number;
  readonly z: number;
  x(): number;
  top(): number; // o alto da bandeja agora
  load: number; // o que a sala pôs no prato (as pedras), fora o dado
  readonly apron: Inscription; // MAIS e MENOS
  readonly drop: number; // do gancho da ponta até a bandeja
}
export interface MovelViga {
  readonly theta: number; // + = a ponta da direita desceu
  readonly cartela: Inscription; // IGUAL
  readonly beam: THREE.Group; // (a arte da sala pode vestir a viga: o que entra aqui gira com ela; a s18 a encapa de bronze)
  pivot(): THREE.Vector3;
  target(): -1 | 0 | 1;
}
export interface Movel {
  pratos: Record<string, MovelPrato>;
  vigas: MovelViga[]; // (a de cima primeiro)
  readonly locked: boolean;
  readonly settled: boolean;
  show: boolean; // MAIS, MENOS e IGUAL dizem o estado
  dieFrozen: string | null; // (julgamento) o prato em que o dado pesou no pouso; null = o dado conta ao vivo
  dieOn(): string | null; // em que prato o dado está parado (qualquer face)
  mass(id: string): number;
  level(): boolean; // todas as vigas paradas no meio
  // (L2, DESIGN.md §159) todas as vigas assentariam no meio com o que está nos pratos agora (e o dado congelado), SEM destravar: a sala julga
  // por aqui e só destrava quando a Casa aceita (a viga errada não pende para mostrar qual nem para que lado)
  assenta(): boolean;
  unlock(): void;
  lock(): void;
  update(dt: number): void;
  reset(): void;
  force(thetas: number[], locked: boolean): void;
  boxes: Box[];
  rects: Rect[];
  sockets: { x: number; y: number; z: number; r: number }[];
}

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
// (a geometria no formato que o mergeGeometries aceita: sem índice, só posição, normal e uv)
const lean = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
  return n;
};
// junta as peças de uma parte que MEXE numa malha por material, dentro do grupo dela
class Bake {
  private by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  put(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
    const l = this.by.get(mat) ?? [];
    l.push(lean(g.translate(x, y, z)));
    this.by.set(mat, l);
  }
  into(parent: THREE.Object3D, o: { noCollide?: boolean; surfaces?: THREE.Object3D[] } = {}) {
    this.by.forEach((geos, mat) => {
      const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
      geos.forEach((x) => x.dispose());
      m.castShadow = true;
      m.receiveShadow = true;
      if (o.noCollide) m.userData.noCollide = true;
      parent.add(m);
      o.surfaces?.push(m);
    });
    this.by.clear();
  }
}

interface VigaI extends MovelViga {
  node: { braco: number; thmax: number; desce: number; eixo?: 'z' };
  l: MovelNo;
  r: MovelNo;
  th: number;
  om: number;
  lastTg: number;
  fork: THREE.Group; // no eixo, só anda (o estribo, a cartela, o ferrolho)
  beam: THREE.Group; // gira com a viga
  bolt: THREE.Mesh;
  boltK: number;
  px: number;
  py: number;
  pz: number;
  barBox: Box;
  plaqueBox: Box;
}
interface PratoI extends MovelPrato {
  side: -1 | 1;
  parent: VigaI;
  px: number;
  py: number;
  pz: number;
  boxes: { b: Box; x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }[];
  lightTold: boolean;
}

// o móbile: `x`, `z` = o eixo da viga de cima; `hook` = o gancho dela (no teto); `root.desce` = do gancho ao eixo; `panY` = o alto de todos os
// pratos com tudo nivelado; `pan` = o tamanho das bandejas; `dadoDz` = onde o dado pousa (na frente do prato, a metade de trás é das pedras)
export function makeMovel(
  kit: Kit,
  ctx: Ctx,
  M: PesoMats,
  // `alto` (opcional, padrão 0,32): até quanto acima da bandeja o dado parado ainda está «no prato» (a s15: em cima de um cesto caído no prato,
  // ele pesa ali; DESIGN.md §142)
  // `estribo` (opcional; só a s15, DESIGN.md §166): o prato pende de um ESTRIBO, a esta altura acima da bandeja (duas barras de ferro, na frente e
  // atrás, e uma no meio, presas no gancho da ponta por uma haste), com as quatro correntes VERTICAIS nos cantos: o meio do prato fica livre para
  // o que pende de cima e cai dentro dele. Sem `estribo`, as correntes vão dos cantos ao gancho, como sempre
  o: { x: number; z: number; hook: number; root: MovelNo; panY: number; pan: { w: number; d: number }; dadoDz: number; cartela?: number; seed?: number; words?: string[]; alto?: number; estribo?: number },
): Movel {
  if ('prato' in o.root) throw new Error('makeMovel: a raiz é uma viga');
  const R = ctx.die.R;
  const seed = o.seed ?? 1400;
  const PW = o.pan.w;
  const PD = o.pan.d;
  const CART = o.cartela ?? 0.36; // a cartela do IGUAL: acima do eixo, no estribo
  const AP_H = 0.22;
  const boltM = new THREE.MeshLambertMaterial({ color: 0x95a6c0, emissive: 0x0e131c }); // (o ferro liso e claro do ferrolho, o de makeScale)
  const vigas: VigaI[] = [];
  const pratos: Record<string, PratoI> = {};
  const lit = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, on: boolean, dt: number) => {
    p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6);
    p.mat.color.setScalar(0.5 + 0.5 * p.fire);
  };
  // ── as posições com tudo nivelado (para saber de onde cada prato pende) ──
  const level0: { v: Map<object, [number, number, number]>; p: Map<object, [number, number, number]> } = { v: new Map(), p: new Map() };
  const walk0 = (n: MovelNo, hx: number, hy: number, hz: number) => {
    if ('prato' in n) {
      level0.p.set(n, [hx, hy, hz]);
      return;
    }
    const py = hy - n.desce;
    level0.v.set(n, [hx, py, hz]);
    if (n.eixo === 'z') {
      walk0(n.l, hx, py, hz + n.braco);
      walk0(n.r, hx, py, hz - n.braco);
    } else {
      walk0(n.l, hx - n.braco, py, hz);
      walk0(n.r, hx + n.braco, py, hz);
    }
  };
  walk0(o.root, o.x, o.hook, o.z);
  kit.group.updateMatrixWorld(true);
  // ── as vigas ──
  const mkViga = (n: { braco: number; thmax: number; desce: number; l: MovelNo; r: MovelNo; eixo?: 'z' }, k: number): VigaI => {
    const [px, py, pz] = level0.v.get(n)!;
    const A = n.braco;
    const ZX = n.eixo === 'z'; // (a viga em z: o garfo gira um quarto de volta; o x dele vira o -z do mundo, a frente dele vira o +x)
    const fork = new THREE.Group();
    fork.position.set(px, py, pz);
    if (ZX) fork.rotation.y = Math.PI / 2;
    kit.group.add(fork);
    fork.updateMatrixWorld(true);
    const beam = new THREE.Group();
    fork.add(beam);
    // o ESTRIBO: duas chapas de ferro do gancho de cima até o eixo, uma na frente e outra atrás da viga (a viga passa entre elas)
    const F = new Bake();
    for (const s of [-1, 1]) F.put(new THREE.BoxGeometry(0.07, n.desce, 0.025), M.ironDark, 0, n.desce / 2, s * 0.075);
    F.put(new THREE.BoxGeometry(0.16, 0.05, 0.2), M.iron, 0, n.desce - 0.02, 0); // (a sapata do gancho, em cima)
    F.put(new THREE.TorusGeometry(0.06, 0.018, 5, 10), M.iron, 0, n.desce + 0.04, 0); // (a argola)
    F.put(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8).rotateX(Math.PI / 2), M.ironDark, 0, 0, 0); // o eixo
    // a CARTELA do IGUAL, presa na frente do estribo, acima do eixo (anda com o eixo; não gira com a viga)
    F.put(new THREE.BoxGeometry(0.46, 0.34, 0.05), M.dressed, 0, CART, 0.115);
    F.put(new THREE.BoxGeometry(0.5, 0.045, 0.08), M.dressed, 0, CART + 0.19, 0.115);
    F.put(new THREE.BoxGeometry(0.05, 0.12, 0.02), M.ironDark, 0, -0.1, 0.1); // (o passador do ferrolho, embaixo do eixo)
    F.into(fork, { noCollide: true }); // (alto, acima da cabeça; o dado bate nas caixas `barBox` e `plaqueBox`)
    const cartela = ZX
      ? kit.inscribe({ words: o.words ?? ['igual'], x: px + 0.142, y: py + CART, z: pz, nx: 1, nz: 0, size: 0.22, age: 0.15, seed: seed + k * 3, frame: true })
      : kit.inscribe({ words: o.words ?? ['igual'], x: px, y: py + CART, z: pz + 0.142, nx: 0, nz: 1, size: 0.22, age: 0.15, seed: seed + k * 3, frame: true });
    for (const p of cartela.panels) fork.attach(p.mesh);
    // a VIGA: ferro escuro com a borda clara por cima (o que se mexe: §127.1), as pontas com o gancho
    const Bm = new Bake();
    Bm.put(new THREE.BoxGeometry(2 * A + 0.14, 0.1, 0.07), M.ironDark, 0, 0, 0);
    Bm.put(new THREE.BoxGeometry(2 * A + 0.14, 0.022, 0.08), M.iron, 0, 0.06, 0);
    for (const s of [-1, 1]) {
      Bm.put(new THREE.TorusGeometry(0.05, 0.016, 4, 8), M.iron, s * A, -0.07, 0); // (o gancho da ponta)
      Bm.put(new THREE.BoxGeometry(0.1, 0.13, 0.09), M.ironDark, s * A, -0.01, 0);
    }
    Bm.put(new THREE.BoxGeometry(0.05, 0.11, 0.02), M.iron, 0.12, -0.1, 0.1); // (a alça do ferrolho, na viga)
    Bm.into(beam, { noCollide: true });
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.05), boltM);
    bolt.castShadow = true;
    bolt.userData.noCollide = true; // (junto do eixo, alto)
    fork.add(bolt);
    const v: VigaI = {
      node: n,
      l: n.l,
      r: n.r,
      th: 0,
      om: 0,
      lastTg: 0,
      fork,
      beam,
      bolt,
      boltK: 0,
      px,
      py,
      pz,
      cartela,
      barBox: box(0, 0, 0, 0, 0, 0),
      plaqueBox: box(0, 0, 0, 0, 0, 0),
      get theta() {
        return v.th;
      },
      pivot: () => new THREE.Vector3(v.px, v.py, v.pz),
      target: () => Math.sign(massOf(n.r) - massOf(n.l)) as -1 | 0 | 1,
    };
    return v;
  };
  // ── os pratos ──
  const mkPrato = (n: { prato: string }, parent: VigaI, side: -1 | 1, k: number): PratoI => {
    const [hx, hy, hz] = level0.p.get(n)!;
    const drop = hy - o.panY;
    const g = new THREE.Group();
    g.position.set(hx, o.panY, hz);
    kit.group.add(g);
    g.updateMatrixWorld(true);
    const S = new Bake();
    // a bandeja de FERRO escura com a borda clara (as pedras claras saltam dela), e o AVENTAL de pedra na frente, com MAIS e MENOS
    S.put(new THREE.BoxGeometry(PW, 0.06, PD), M.ironDark, 0, -0.03, 0);
    for (const [w, d, x, z] of [[PW, 0.04, 0, PD / 2 - 0.02], [PW, 0.04, 0, -PD / 2 + 0.02], [0.04, PD, PW / 2 - 0.02, 0], [0.04, PD, -PW / 2 + 0.02, 0]] as const)
      S.put(new THREE.BoxGeometry(w, 0.05, d), M.iron, x, 0.025, z);
    S.put(new THREE.BoxGeometry(0.62, AP_H, 0.035), M.dressed, 0, -0.06 - AP_H / 2, PD / 2 + 0.018);
    S.into(g, { surfaces: kit.surfaces }); // (a mira do posicionar pousa o dado na bandeja; o giz risca)
    // as quatro correntes, dos cantos ao gancho da ponta (uma malha só; finas, o dado passa por elas)
    const C = new Bake();
    const apex = new THREE.Vector3(0, drop - 0.1, 0);
    const ES = o.estribo;
    if (ES) {
      // (o estribo: as correntes sobem retas dos cantos até as barras da frente e de trás; a barra do meio as junta; a haste vai ao gancho)
      const cz = PD / 2 - 0.05;
      for (const [cx, z] of [[PW / 2 - 0.05, cz], [-PW / 2 + 0.05, cz], [PW / 2 - 0.05, -cz], [-PW / 2 + 0.05, -cz]])
        C.put(chainGeometry([new THREE.Vector3(cx, 0.03, z), new THREE.Vector3(cx, ES - 0.03, z)], 0.085, 0.011), M.ironDark, 0, 0, 0);
      for (const s of [-1, 1]) C.put(new THREE.BoxGeometry(PW - 0.04, 0.05, 0.05), M.iron, 0, ES, s * cz);
      C.put(new THREE.BoxGeometry(0.05, 0.05, 2 * cz + 0.05), M.iron, 0, ES, 0);
      C.put(new THREE.BoxGeometry(0.045, drop - 0.1 - ES, 0.045), M.ironDark, 0, (ES + drop - 0.1) / 2, 0);
      // (a arte, DESIGN.md §166.1) o acabamento de ferraria: o OLHAL onde cada corrente prende na barra e a cantoneira onde ela prende na bandeja;
      // a CRUZETA (a chapa onde a haste e as três barras se encontram) e o anel da haste logo acima dela. Tudo dentro do desenho de antes: nada
      // sai para dentro do prato (o meio fica livre para o que cai das bocas)
      for (const [cx, z] of [[PW / 2 - 0.05, cz], [-PW / 2 + 0.05, cz], [PW / 2 - 0.05, -cz], [-PW / 2 + 0.05, -cz]]) {
        C.put(new THREE.TorusGeometry(0.03, 0.01, 4, 8), M.iron, cx, ES - 0.045, z);
        C.put(new THREE.BoxGeometry(0.07, 0.05, 0.07), M.iron, cx, 0.045, z);
      }
      for (const s of [-1, 1]) C.put(new THREE.BoxGeometry(0.1, 0.07, 0.06), M.ironDark, 0, ES, s * cz); // (as luvas onde a barra do meio encontra as outras)
      C.put(new THREE.BoxGeometry(0.13, 0.025, 0.13), M.ironDark, 0, ES + 0.035, 0);
      C.put(new THREE.BoxGeometry(0.075, 0.04, 0.075), M.iron, 0, ES + 0.09, 0);
    } else
      for (const [cx, cz] of [[PW / 2 - 0.05, PD / 2 - 0.05], [-PW / 2 + 0.05, PD / 2 - 0.05], [PW / 2 - 0.05, -PD / 2 + 0.05], [-PW / 2 + 0.05, -PD / 2 + 0.05]])
        C.put(chainGeometry([new THREE.Vector3(cx, 0.03, cz), apex], 0.085, 0.011), M.ironDark, 0, 0, 0);
    C.put(new THREE.TorusGeometry(0.05, 0.016, 4, 8), M.iron, 0, drop - 0.06, 0);
    C.into(g, { noCollide: true });
    const apron = kit.inscribe({ words: ['mais', 'menos'], x: hx, y: o.panY - 0.06 - AP_H / 2, z: hz + PD / 2 + 0.037, nx: 0, nz: 1, size: 0.15, age: 0.15, seed: seed + 20 + k, frame: true });
    for (const p of apron.panels) g.attach(p.mesh);
    const bx = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => ({ b: box(0, 0, 0, 0, 0, 0), x0, x1, z0, z1, y0, y1 });
    const p: PratoI = {
      id: n.prato,
      g,
      w: PW,
      d: PD,
      z: hz,
      drop,
      side,
      parent,
      px: hx,
      py: o.panY,
      pz: hz,
      load: 0,
      apron,
      lightTold: false,
      x: () => p.px,
      top: () => p.py,
      boxes: [
        bx(-PW / 2, PW / 2, -PD / 2, PD / 2, -0.06, 0), // a bandeja
        bx(-PW / 2, PW / 2, PD / 2 - 0.04, PD / 2 + 0.04, 0, 0.05), // as bordas
        bx(-PW / 2, PW / 2, -PD / 2 - 0.0, -PD / 2 + 0.04, 0, 0.05),
        bx(-PW / 2, -PW / 2 + 0.04, -PD / 2, PD / 2, 0, 0.05),
        bx(PW / 2 - 0.04, PW / 2, -PD / 2, PD / 2, 0, 0.05),
        bx(-0.31, 0.31, PD / 2, PD / 2 + 0.035, -0.06 - AP_H, -0.06), // o avental
      ],
    };
    return p;
  };
  const build = (n: MovelNo, parent: VigaI | null, side: -1 | 1): void => {
    if ('prato' in n) {
      pratos[n.prato] = mkPrato(n, parent!, side, Object.keys(pratos).length);
      return;
    }
    const v = mkViga(n, vigas.length);
    vigas.push(v);
    build(n.l, v, -1);
    build(n.r, v, 1);
  };
  build(o.root, null, 1);
  const vigaOf = new Map<object, VigaI>(vigas.map((v) => [v.node, v]));
  const pratoList = Object.values(pratos);
  // ── o estado ──
  let locked = true;
  let returning = false;
  let settled = true;
  const onPan = (p: PratoI) => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const d = ctx.die.pos;
    return Math.abs(d.x - p.px) < PW / 2 + 0.1 && Math.abs(d.z - p.pz) < PD / 2 + 0.1 && d.y < p.py + R + (o.alto ?? 0.32) && d.y > p.py - 0.12;
  };
  const dieOn = () => pratoList.find(onPan)?.id ?? null;
  const panMass = (id: string) => {
    const p = pratos[id];
    const live = self.dieFrozen === null ? (dieOn() === id && ctx.die.state === 'rest' && ctx.die.face === 2 ? 2 : 0) : self.dieFrozen === id ? 2 : 0;
    return p.load + live;
  };
  const massOf = (n: MovelNo): number => ('prato' in n ? panMass(n.prato) : massOf(n.l) + massOf(n.r));
  const sockets = pratoList.map((p) => ({ x: p.px, y: p.py, z: p.pz + o.dadoDz, r: 0.75, face: 2 as const })); // (a mira em qualquer lugar da bandeja leva o dado ao lugar dele, na frente: atrás estão as pedras)
  // as posições: da raiz para baixo, cada coisa pende da ponta da de cima
  const place = () => {
    const walk = (n: MovelNo, hx: number, hy: number, hz: number) => {
      if ('prato' in n) {
        const p = pratos[n.prato];
        p.px = hx;
        p.py = hy - p.drop;
        p.pz = hz;
        p.g.position.set(hx, p.py, hz);
        for (const b of p.boxes) {
          b.b.min.set(hx + b.x0, p.py + b.y0, hz + b.z0);
          b.b.max.set(hx + b.x1, p.py + b.y1, hz + b.z1);
        }
        return;
      }
      const v = vigaOf.get(n)!;
      v.px = hx;
      v.py = hy - n.desce;
      v.pz = hz;
      v.fork.position.set(v.px, v.py, v.pz);
      v.beam.rotation.z = -v.th;
      v.bolt.position.set(0.04 - 0.26 * v.boltK, -0.1, 0.13);
      const c = Math.cos(v.th) * n.braco;
      const s = Math.sin(v.th) * n.braco;
      if (n.eixo === 'z') {
        // (a viga em z: a ponta `r`, atrás, desce com theta > 0; a cartela olha para +x)
        v.barBox.min.set(v.px - 0.06, v.py - Math.abs(s) - 0.08, v.pz - c - 0.08);
        v.barBox.max.set(v.px + 0.06, v.py + Math.abs(s) + 0.08, v.pz + c + 0.08);
        v.plaqueBox.min.set(v.px + 0.08, v.py + CART - 0.17, v.pz - 0.25);
        v.plaqueBox.max.set(v.px + 0.16, v.py + CART + 0.21, v.pz + 0.25);
        walk(n.l, v.px, v.py + s, v.pz + c);
        walk(n.r, v.px, v.py - s, v.pz - c);
        return;
      }
      v.barBox.min.set(v.px - c - 0.08, v.py - Math.abs(s) - 0.08, v.pz - 0.06);
      v.barBox.max.set(v.px + c + 0.08, v.py + Math.abs(s) + 0.08, v.pz + 0.06);
      v.plaqueBox.min.set(v.px - 0.25, v.py + CART - 0.17, v.pz + 0.08);
      v.plaqueBox.max.set(v.px + 0.25, v.py + CART + 0.21, v.pz + 0.16);
      walk(n.l, v.px - c, v.py + s, v.pz);
      walk(n.r, v.px + c, v.py - s, v.pz);
    };
    walk(o.root, o.x, o.hook, o.z);
    pratoList.forEach((p, i) => {
      sockets[i].x = p.px;
      sockets[i].y = p.py;
    });
  };
  place();
  const rects: Rect[] = pratoList.map((p) => [p.px - PW / 2 - 0.05, p.pz - PD / 2 - 0.05, p.px + PW / 2 + 0.05, p.pz + PD / 2 + 0.08, o.panY + 0.1]);
  const self: Movel = {
    pratos,
    vigas,
    get locked() {
      return locked;
    },
    get settled() {
      return settled;
    },
    show: false,
    dieFrozen: null,
    dieOn,
    mass: panMass,
    level: () => settled && vigas.every((v) => Math.abs(v.th) < 0.02),
    assenta: () => vigas.every((v) => v.target() === 0),
    unlock() {
      if (!locked) return;
      locked = false;
      returning = false;
      ctx.sfx('plateUp'); // (o ferro dos ferrolhos correndo)
    },
    lock() {
      returning = true;
    },
    boxes: [...pratoList.flatMap((p) => p.boxes.map((b) => b.b)), ...vigas.flatMap((v) => [v.barBox, v.plaqueBox])],
    rects,
    sockets,
    update(dt) {
      // o dado parado num prato com outra face: «Leve demais» (uma vez por pouso; o de Fogo arremessado que cai ali não conta)
      const on = dieOn();
      for (const p of pratoList) {
        const here = on === p.id;
        if (here && ctx.die.state === 'rest' && ctx.die.face !== 2 && !ctx.die.thrown && !p.lightTold) {
          p.lightTold = true;
          if (!DURO) ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado pesa no prato.', 'Only the heavy die weighs on the pan.', 'Solo el dado pesado pesa en el platillo.'), '#d9a066');
        }
        if (!here) p.lightTold = false;
      }
      const prevTop = on ? pratos[on].py : 0;
      let st = true;
      for (const v of vigas) {
        let tg = 0;
        if (!locked && !returning) tg = v.target() * v.node.thmax;
        if (!locked) {
          if (tg !== v.lastTg) {
            ctx.sfx('scaleSettle');
            v.lastTg = tg;
          }
          // uma mola amortecida: passa um pouco, volta e assenta (no fim do curso, o batente segura)
          v.om += (34 * (tg - v.th) - 6.5 * v.om) * dt;
          v.th += v.om * dt;
          const TH = v.node.thmax;
          if (v.th > TH) {
            v.th = TH;
            v.om = Math.min(0, -v.om * 0.25);
          } else if (v.th < -TH) {
            v.th = -TH;
            v.om = Math.max(0, -v.om * 0.25);
          }
          if (!(Math.abs(v.om) < 0.03 && Math.abs(v.th - tg) < 0.01)) st = false;
        }
        v.boltK += ((locked ? 0 : 1) - v.boltK) * Math.min(1, dt * 7);
      }
      settled = st;
      if (!locked && returning && settled) {
        locked = true;
        returning = false;
        for (const v of vigas) {
          v.th = 0;
          v.om = 0;
          v.lastTg = 0;
        }
        ctx.sfx('plateDown');
      }
      place();
      // o dado parado no prato anda com ele
      if (on && ctx.die.state === 'rest') ctx.die.pos.y += pratos[on].py - prevTop;
      // as palavras: apagadas refletem só metade da luz (a cal perto da chama lia como acesa: §127.1); acesas, a cor cheia
      for (const v of vigas) lit(v.cartela.panels[0], self.show && settled && Math.abs(v.th) < 0.02, dt);
      for (const p of pratoList) {
        const t = p.parent.th * p.side;
        lit(p.apron.panels[0], self.show && t > 0.04, dt); // MAIS: este prato desceu
        lit(p.apron.panels[1], self.show && t < -0.04, dt); // MENOS: este prato subiu
      }
    },
    reset() {
      locked = true;
      returning = false;
      settled = true;
      self.show = false;
      self.dieFrozen = null;
      for (const v of vigas) {
        v.th = v.om = v.lastTg = 0;
        v.boltK = 0;
      }
      place();
      for (const p of [...vigas.map((v) => v.cartela.panels[0]), ...pratoList.flatMap((p) => p.apron.panels)]) {
        p.fire = 0;
        p.mat.color.setScalar(0.5);
      }
    },
    force(ths, lk) {
      vigas.forEach((v, i) => {
        v.th = v.lastTg = ths[i] ?? 0;
        v.om = 0;
        v.boltK = lk ? 0 : 1;
      });
      locked = lk;
      returning = false;
      place();
    },
  };
  return self;
}
