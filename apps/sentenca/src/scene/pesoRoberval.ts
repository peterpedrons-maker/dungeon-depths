// A BALANÇA DE PRATOS POR CIMA (Roberval) do capítulo 2 (docs/cap2/puzzles.md §1.2, ficha s7; DESIGN.md §132). A MESMA regra da balança de
// `makeScale` (pesoFisica.ts): o lado mais pesado desce, IGUAL assenta no meio e volta ao meio, travada pelo ferrolho até o julgamento, MAIS e
// MENOS no avental de cada prato, IGUAL na cartela do poste. O que muda é a forma: os dois travessões ficam EMBAIXO dos pratos (o paralelogramo
// de Roberval: os pratos sobem e descem sem inclinar) e por cima deles não há nada, nem cabide nem eixo. É o que a sala 7 pede: o que cai de
// cima (os braseiros pendurados) entra na bacia livre, sem passar por varas.
// Os pratos são BACIAS de ferro com areia (o que cai em brasa não pula nem rola). O que está nos pratos é dito pela sala (`load`): ela soma os
// braseiros caídos; o dado de Peso parado numa bacia pesa 2 sozinho (como em `makeScale`). Durante o julgamento a sala pode congelar o dado na
// conta (`dieFrozen`): o veredito é o que a Casa pesou no pouso.
// (A ARTE fina é do cenógrafo: aqui é o funcional legível, nas cores e nos materiais da balança do capítulo.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, lambert } from './kit';
import type { Box, Ctx, Rect } from './types';
import { Batch, type PesoMats } from './peso';
import type { Inscription } from './inscription';
import { T } from '../i18n';
import { DURO } from './plan'; // (L2, DESIGN.md §159: com as leis novas, sem «Leve demais»)

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
// (a geometria no formato que o mergeGeometries aceita: sem índice, só posição, normal e uv)
const lean = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
  return n;
};

export interface Roberval {
  readonly x: number;
  readonly z: number;
  readonly theta: number; // + = o prato da direita desceu
  readonly locked: boolean;
  readonly settled: boolean;
  load: [number, number]; // o que a sala pôs em cada prato (esquerda, direita), fora o dado
  dieFrozen: -1 | 0 | 1 | null; // (julgamento) o prato em que o dado pesou no pouso; null = o dado conta ao vivo
  show: boolean; // MAIS, MENOS e IGUAL dizem o estado
  panX(side: -1 | 1): number;
  panY(side: -1 | 1): number; // o alto da areia agora
  dieSide(): -1 | 0 | 1; // em que prato o dado está (qualquer face); 0 = em nenhum
  mass(side: -1 | 1): number;
  target(): -1 | 0 | 1;
  unlock(): void;
  lock(): void;
  update(dt: number): void;
  reset(): void;
  force(theta: number, locked: boolean): void;
  boxes: Box[];
  rects: Rect[];
  sockets: { x: number; y: number; z: number; r: number }[];
  words: { cartela: Inscription; stops: Inscription[] };
  surfaces: THREE.Object3D[]; // a areia das bacias (a mira do posicionar pousa nela)
}

export function makeRoberval(
  kit: Kit,
  ctx: Ctx,
  B: Batch,
  M: PesoMats,
  o: { x: number; z: number; arm: number; panR: number; panY: number; thmax: number; cartela: number; dadoZ: number; words: string[]; seed?: number; forja?: boolean },
): Roberval {
  const { x: X, z: Z, arm: A, panR: PR, panY: PY, thmax: THMAX } = o;
  const R = ctx.die.R;
  const UP = PY - 0.2; // o travessão de cima (o eixo dele)
  const LO = UP - 0.3; // o de baixo
  const seed = o.seed ?? 700;
  const sand = lambert(null, 0x8a7d62);
  const boltM = new THREE.MeshLambertMaterial({ color: 0x95a6c0, emissive: 0x0e131c }); // (o ferro do ferrolho, liso e claro: o mesmo de makeScale)
  // ── o que é parado: o plinto, o poste com a cartela, os batentes ──
  const st = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => B.stone(w, h, d, mat, X + x, y, Z + z);
  st(0.8, 0.14, 0.62, M.dressed, 0, 0.07, 0);
  // (a arte) o degrau largo embaixo do plinto: a balança assenta numa laje própria, não no chão (cabe entre os batentes; o jogador não chega)
  st(1.12, 0.06, 0.88, M.dressed, 0, 0.03, 0);
  kit.solid(new THREE.Box3(new THREE.Vector3(X - 0.56, 0, Z - 0.44), new THREE.Vector3(X + 0.56, 0.06, Z + 0.44)), { rect: false });
  kit.contact(X, Z, 2 * A + 1.4, 1.5);
  const POST_TOP = o.cartela - 0.17;
  st(0.22, POST_TOP - 0.14, 0.22, M.dressed, 0, 0.14 + (POST_TOP - 0.14) / 2, 0);
  // a CARTELA no alto do poste: «IGUAL CONFIRMADO», de frente para quem chega. Ela é o fiel: IGUAL acende com os pratos parados no meio
  st(0.7, 0.34, 0.1, M.dressed, 0, o.cartela, 0.02);
  st(0.76, 0.05, 0.14, M.dressed, 0, o.cartela + 0.195, 0.02);
  const cartela = kit.inscribe({ words: o.words, x: X, y: o.cartela, z: Z + 0.073, nx: 0, nz: 1, size: 0.2, age: 0.15, seed, frame: true });
  kit.solid(new THREE.Box3(new THREE.Vector3(X - 0.4, 0, Z - 0.31), new THREE.Vector3(X + 0.4, 0.14, Z + 0.31)), { rect: false });
  kit.solid(new THREE.Box3(new THREE.Vector3(X - 0.11, 0, Z - 0.11), new THREE.Vector3(X + 0.11, POST_TOP, Z + 0.11)), { rect: false });
  kit.solid(new THREE.Box3(new THREE.Vector3(X - 0.38, POST_TOP, Z - 0.05), new THREE.Vector3(X + 0.38, o.cartela + 0.22, Z + 0.09)), { rect: false });
  // os batentes: um cepo de pedra embaixo de cada coluna, onde ela encosta no fim do curso
  const COL_BOT = LO - 0.04;
  const STOP_H = COL_BOT - A * Math.sin(THMAX) - 0.004;
  for (const sd of [-1, 1]) {
    st(0.22, STOP_H, 0.3, M.dressed, sd * A, STOP_H / 2, 0);
    kit.solid(new THREE.Box3(new THREE.Vector3(X + sd * A - 0.11, 0, Z - 0.15), new THREE.Vector3(X + sd * A + 0.11, STOP_H, Z + 0.15)), { rect: false });
  }
  // o passador do ferrolho, preso no poste, na altura do travessão de cima
  const iron = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(X + x, y, Z + z);
    B.add(m);
  };
  iron(0.05, 0.12, 0.02, M.ironDark, 0, UP, 0.24);
  iron(0.05, 0.02, 0.12, M.ironDark, 0, UP - 0.05, 0.19);
  kit.solid(new THREE.Box3(new THREE.Vector3(X - 0.03, UP - 0.06, Z + 0.11), new THREE.Vector3(X + 0.03, UP + 0.06, Z + 0.25)), { rect: false }); // (o passador: o dado bate nele, §124)
  // (a arte) o GARFO do fiel, atrás do poste: dois braços saem das costas do poste, sobem em duas hastes e fecham num arco por cima, com o
  // risco do meio embaixo da travessa. A agulha (no travessão, abaixo) passa entre as hastes: no meio, a balança está igual. Tudo atrás da
  // cartela, que fica livre; o alto (1,43 m) passa 10 cm abaixo da linha do olho até a moldura, e só no meio dela, entre as duas colunas
  const FZ = -0.235; // (o plano do garfo; a agulha corre em z -0,19, entre ele e o poste)
  const F0 = o.cartela - 0.08;
  const F1 = o.cartela + 0.38;
  const FR = 0.1; // (a meia largura do garfo; o arco de cima tem esse raio)
  for (const s of [-1, 1]) {
    iron(0.03, 0.03, 0.15, M.ironDark, s * FR, F0, -0.17); // o braço, das costas do poste até o plano do garfo
    iron(0.025, F1 - FR - F0, 0.025, M.iron, s * FR, (F0 + F1 - FR) / 2, FZ); // a haste
  }
  {
    // o ARCO por cima (meia volta de ferro: de longe, o garfo lê como o de uma balança, não como um banquinho) e o risco do meio, pendurado nele
    const arc = new THREE.Mesh(new THREE.TorusGeometry(FR, 0.014, 4, 10, Math.PI), M.iron);
    arc.position.set(X, F1 - FR, Z + FZ);
    B.add(arc);
  }
  iron(0.014, 0.05, 0.02, M.ironDark, 0, F1 - 0.025, FZ + 0.01); // o risco do meio
  kit.solid(new THREE.Box3(new THREE.Vector3(X - 0.115, F0 - 0.015, Z + FZ - 0.015), new THREE.Vector3(X + 0.115, F1 + 0.025, Z - 0.095)), { rect: false });
  // ── o que mexe: os dois travessões (um par de barras, na frente e atrás do poste), as colunas e as bacias ──
  const g = new THREE.Group();
  g.position.set(X, 0, Z);
  kit.group.add(g);
  const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.noCollide = true; // (embaixo dos pratos: o dado bate na bacia; quem colide é a caixa da bacia)
    parent.add(m);
    return m;
  };
  const beams: THREE.Group[] = [];
  for (const yy of [UP, LO]) {
    const b = new THREE.Group();
    b.position.set(0, yy, 0);
    g.add(b);
    // (a arte) o travessão é ferro escuro com a BORDA CLARA por cima (o vocabulário do capítulo: o que se mexe é escuro com a borda clara, §127.1;
    // de longe, as duas linhas claras são o que mostra o paralelogramo pendendo). Uma malha por material em cada travessão
    const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const part = (g0: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const l = parts.get(mat) ?? [];
      l.push(lean(g0.translate(x, y, z)));
      parts.set(mat, l);
    };
    for (const sz of [-1, 1]) {
      part(new THREE.BoxGeometry(2 * A + 0.1, 0.07, 0.035), M.ironDark, 0, 0, sz * 0.15);
      part(new THREE.BoxGeometry(2 * A + 0.1, 0.018, 0.045), M.iron, 0, 0.044, sz * 0.15);
    }
    part(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 8).rotateX(Math.PI / 2), M.ironDark, 0, 0, 0); // o eixo
    if (yy === UP) {
      // o FIEL: a agulha que sobe do eixo, atrás do poste, até o garfo; anda com o travessão (no meio = igual)
      // (uma lâmina chata que afina: 7 cm no pé, 1,5 na ponta; mais fina, ela sumia no pixel)
      const L = o.cartela + 0.33 - UP; // (a ponta chega a 1,38 m, logo abaixo do risco do garfo)
      part(new THREE.CylinderGeometry(0.008, 0.036, L, 4).scale(1, 1, 0.3), M.iron, 0, L / 2, -0.19);
      part(new THREE.BoxGeometry(0.06, 0.07, 0.05), M.ironDark, 0, 0, -0.18); // (o cubo que prende a agulha ao eixo)
    }
    parts.forEach((geos, mat) => mk(mergeGeometries(geos)!, mat, b, 0, 0, 0));
    beams.push(b);
  }
  // a alça do ferrolho, no travessão de cima, à direita do eixo
  mk(new THREE.BoxGeometry(0.045, 0.02, 0.1), M.iron, beams[0], 0.16, -0.045, 0.2);
  mk(new THREE.BoxGeometry(0.045, 0.1, 0.02), M.iron, beams[0], 0.16, -0.0, 0.25);
  const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.05), boltM);
  bolt.castShadow = true;
  bolt.userData.noCollide = true;
  kit.group.add(bolt);
  const pans: THREE.Group[] = [];
  const cols: THREE.Mesh[] = [];
  const panBoxes: Box[] = [];
  const rimBoxes: Box[] = [];
  const stops: Inscription[] = [];
  const surfaces: THREE.Object3D[] = [];
  const AP_H = 0.24;
  for (const sd of [-1, 1] as const) {
    const pg = new THREE.Group();
    pg.position.set(sd * A, PY, 0);
    g.add(pg);
    // a bacia de ferro: a parede (um anel aberto), o fundo, a borda clara e a AREIA (é nela que a mira pousa o dado)
    mk(new THREE.CylinderGeometry(PR, PR * 0.9, 0.16, 24, 1, true), M.iron, pg, 0, -0.06, 0);
    mk(new THREE.CylinderGeometry(PR * 0.9, PR * 0.9, 0.02, 24), M.ironDark, pg, 0, -0.13, 0);
    mk(new THREE.TorusGeometry(PR, o.forja ? 0.032 : 0.022, 4, 24).rotateX(Math.PI / 2), M.iron, pg, 0, 0.02, 0);
    if (o.forja) {
      // (a arte, a bacia GRANDE da s7, DESIGN.md §169.1) uma bacia de 2,2 m numa coluna de 7 cm lia como uma bandeja num palito. Agora ela é
      // FORJADA: a cinta escura no meio da parede, oito tiras de ferro do lábio ao fundo e, embaixo, duas escoras que saem da coluna (entre os dois
      // travessões, no meio do par de barras: não cruzam nenhuma) e abrem até a cruz do pé. Tudo abaixo da borda e dentro do raio (não muda o que
      // se vê por cima da bacia nem a caixa dela); um desenho só por bacia
      const fg: THREE.BufferGeometry[] = [];
      const wallR = (y: number) => PR - 0.1 * PR * ((0.02 - y) / 0.16); // (a parede afina de PR, em +0,02, a 0,9 PR, em -0,14)
      fg.push(lean(new THREE.CylinderGeometry(wallR(-0.05) + 0.014, wallR(-0.1) + 0.014, 0.05, 24, 1, true).translate(0, -0.075, 0)));
      const up = new THREE.Vector3(0, 1, 0);
      const bar = (a: THREE.Vector3, b: THREE.Vector3, w: number, d: number) => {
        const v = b.clone().sub(a);
        const q = new THREE.Quaternion().setFromUnitVectors(up, v.clone().normalize());
        fg.push(lean(new THREE.BoxGeometry(w, v.length(), d).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)));
      };
      for (let k = 0; k < 8; k++) {
        const an = ((k + 0.5) / 8) * Math.PI * 2;
        const [cx, cz] = [Math.sin(an), Math.cos(an)];
        bar(new THREE.Vector3(cx * (wallR(0.0) + 0.01), 0.0, cz * (wallR(0.0) + 0.01)), new THREE.Vector3(cx * (wallR(-0.14) + 0.01), -0.14, cz * (wallR(-0.14) + 0.01)), 0.045, 0.02);
      }
      for (const s of [-1, 1]) bar(new THREE.Vector3(0, -0.42, 0), new THREE.Vector3(s * PR * 0.62, -0.17, 0), 0.05, 0.04); // (a escora: da coluna, a 0,38 m do chão, até a cruz)
      mk(mergeGeometries(fg)!, M.ironDark, pg, 0, 0, 0);
    }
    const s = mk(new THREE.CircleGeometry(PR - 0.02, 24).rotateX(-Math.PI / 2), sand, pg, 0, -0.005, 0);
    s.userData.noCollide = false;
    surfaces.push(s);
    kit.surfaces.push(s);
    // o pé da bacia: uma cruz de ferro embaixo, e a coluna que desce até o travessão de baixo
    mk(new THREE.BoxGeometry(2 * PR * 0.8, 0.05, 0.06), M.ironDark, pg, 0, -0.16, 0);
    mk(new THREE.BoxGeometry(0.06, 0.05, 2 * PR * 0.8), M.ironDark, pg, 0, -0.16, 0);
    cols.push(mk(new THREE.BoxGeometry(0.07, 1, 0.07), M.ironDark, g, sd * A, 0, 0));
    // o AVENTAL na frente da bacia: MAIS e MENOS talhados, andando com o prato
    mk(new THREE.BoxGeometry(0.62, AP_H, 0.035), M.dressed, pg, 0, -0.06 - AP_H / 2, PR + 0.03);
    const ins = kit.inscribe({ words: ['mais', 'menos'], x: X + sd * A, y: PY - 0.06 - AP_H / 2, z: Z + PR + 0.05, nx: 0, nz: 1, size: 0.15, age: 0.15, seed: seed + (sd < 0 ? 1 : 2), frame: true });
    for (const p of ins.panels) pg.attach(p.mesh);
    stops.push(ins);
    pans.push(pg);
    // a caixa do dado: a areia (o fundo da bacia) e a borda (quatro tiras em volta)
    panBoxes.push(box(X + sd * A - PR, PY - 0.14, Z - PR, X + sd * A + PR, PY, Z + PR));
    rimBoxes.push(box(X + sd * A - PR, PY, Z + PR - 0.03, X + sd * A + PR, PY + 0.04, Z + PR + 0.05)); // (a borda da frente, que tem o avental)
  }
  // o jogador não entra na balança (os pratos a 0,8 m: ele não passa por cima)
  const rects: Rect[] = [[X - A - PR - 0.05, Z - PR - 0.05, X + A + PR + 0.05, Z + PR + 0.08, PY + 0.1]];
  // ── o estado ──
  let theta = 0;
  let omega = 0;
  let locked = true;
  let boltK = 0; // 0 = o ferrolho dentro, 1 = fora
  let returning = false;
  let settled = true;
  let lastTarget = 0;
  let lightTold = false;
  const sockets = [-1, 1].map((sd) => ({ x: X + sd * A, y: PY, z: Z + o.dadoZ, r: PR, face: 2 as const })); // (§184: encaixe de Peso)
  const dy = () => A * Math.sin(theta);
  const panX = (sd: -1 | 1) => X + sd * A * Math.cos(theta);
  const panY = (sd: -1 | 1) => PY - sd * dy();
  const onPan = (sd: -1 | 1) => {
    const p = ctx.die.pos;
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const y = panY(sd);
    return Math.hypot(p.x - panX(sd), p.z - Z) < PR + 0.05 && p.y < y + R + 0.45 && p.y > y - 0.12;
  };
  const dieSide = (): -1 | 0 | 1 => (onPan(-1) ? -1 : onPan(1) ? 1 : 0);
  const self: Roberval = {
    x: X,
    z: Z,
    get theta() {
      return theta;
    },
    get locked() {
      return locked;
    },
    get settled() {
      return settled;
    },
    load: [0, 0],
    dieFrozen: null,
    show: false,
    panX,
    panY,
    dieSide,
    mass(sd) {
      const live = self.dieFrozen === null ? (dieSide() === sd && ctx.die.state === 'rest' && ctx.die.face === 2 ? 2 : 0) : self.dieFrozen === sd ? 2 : 0;
      return self.load[sd < 0 ? 0 : 1] + live;
    },
    target: () => Math.sign(self.mass(1) - self.mass(-1)) as -1 | 0 | 1,
    unlock() {
      if (!locked) return;
      locked = false;
      returning = false;
      ctx.sfx('plateUp'); // (o ferro do ferrolho correndo)
    },
    lock() {
      returning = true;
    },
    boxes: [...panBoxes, ...rimBoxes],
    rects,
    sockets,
    words: { cartela, stops },
    surfaces,
    update(dt) {
      // o dado parado na bacia com outra face: «Leve demais» (uma vez por pouso; o de Fogo arremessado que cai ali não conta)
      const ds = dieSide();
      if (ds && ctx.die.state === 'rest' && ctx.die.face !== 2 && !ctx.die.thrown && !lightTold) {
        lightTold = true;
        if (!DURO) ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado pesa no prato.', 'Only the heavy die weighs on the pan.', 'Solo el dado pesado pesa en el platillo.'), '#d9a066');
      }
      if (!ds) lightTold = false;
      const prevDy = dy();
      let tg = 0;
      if (!locked && !returning) tg = self.target() * THMAX;
      if (!locked) {
        if (tg !== lastTarget) {
          ctx.sfx('scaleSettle');
          lastTarget = tg;
        }
        omega += (38 * (tg - theta) - 6.5 * omega) * dt;
        theta += omega * dt;
        if (theta > THMAX) {
          theta = THMAX;
          omega = Math.min(0, -omega * 0.25);
        } else if (theta < -THMAX) {
          theta = -THMAX;
          omega = Math.max(0, -omega * 0.25);
        }
        settled = Math.abs(omega) < 0.03 && Math.abs(theta - tg) < 0.01;
        if (returning && settled) {
          locked = true;
          returning = false;
          theta = 0;
          omega = 0;
          lastTarget = 0;
          ctx.sfx('plateDown');
        }
      } else settled = true;
      boltK += ((locked ? 0 : 1) - boltK) * Math.min(1, dt * 7);
      place();
      // o dado parado na bacia anda com ela
      if (ds && ctx.die.state === 'rest') ctx.die.pos.y -= ds * (dy() - prevDy);
      // as palavras: apagadas refletem só metade da luz (a cal perto da chama lia como acesa: §127.1); acesas, a cor cheia e a luz dourada
      const lit = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, on: boolean) => {
        p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6);
        p.mat.color.setScalar(0.5 + 0.5 * p.fire);
      };
      const level = settled && Math.abs(theta) < 0.02;
      const side = Math.abs(theta) > 0.04 ? Math.sign(theta) : 0;
      lit(cartela.panels[0], self.show && level);
      stops.forEach((ins, i) => {
        const sd = i ? 1 : -1;
        lit(ins.panels[0], self.show && side === sd);
        lit(ins.panels[1], self.show && side === -sd);
      });
    },
    reset() {
      theta = 0;
      omega = 0;
      locked = true;
      boltK = 0;
      returning = false;
      lastTarget = 0;
      self.show = false;
      self.load = [0, 0];
      self.dieFrozen = null;
      place();
      for (const p of [cartela.panels[0], ...stops.flatMap((s) => s.panels)]) {
        p.fire = 0;
        p.mat.color.setScalar(0.5);
      }
    },
    force(th, lk) {
      theta = lastTarget = th;
      omega = 0;
      locked = lk;
      boltK = lk ? 0 : 1;
      place();
    },
  };
  const place = () => {
    const d = dy();
    const c = Math.cos(theta);
    for (const b of beams) b.rotation.z = -theta;
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1;
      const yy = PY - sd * d;
      pans[i].position.set(sd * A * c, yy, 0);
      // a coluna: do travessão de baixo até o pé da bacia
      const yb = LO - sd * d - 0.04;
      const yt = yy - 0.16;
      cols[i].position.set(sd * A * c, (yb + yt) / 2, 0);
      cols[i].scale.y = Math.max(0.01, yt - yb);
      const b = panBoxes[i];
      b.min.x = X + sd * A * c - PR;
      b.max.x = X + sd * A * c + PR;
      b.min.y = yy - 0.14;
      b.max.y = yy;
      const r = rimBoxes[i];
      r.min.x = b.min.x;
      r.max.x = b.max.x;
      r.min.y = yy;
      r.max.y = yy + 0.04;
      sockets[i].x = X + sd * A * c;
      sockets[i].y = yy;
    }
    bolt.position.set(X + 0.05 - 0.28 * boltK, UP - 0.02, Z + 0.22);
  };
  place();
  return self;
}
