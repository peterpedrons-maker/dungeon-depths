// AS MÁQUINAS DO PESO (docs/cap2/puzzles.md §1.2 e §1.5; DESIGN.md §123): as peças que as salas do capítulo 2 usam. O `fire.ts` continua com o
// que é fogo e frase; aqui fica o que PESA. Cada máquina tem uma regra só, e ela não muda no capítulo.
//  - a PLACA afunda com o dado de Peso (ou uma pedra) parado nela e sobe quando ele sai; GENTE NÃO AFUNDA PLACA (a Casa não pesa gente);
//  - a GRADE sobe pela corrente da placa ligada a ela e desce quando a placa sobe; tem um POSTIGO no peito, por onde se põe o dado do outro lado.
// (A balança, a corrente na roda e a gangorra entram com as salas 2, 3 e 6.)
import * as THREE from 'three';
import { Kit, lambert } from './kit';
import { plateTexture } from './textures';
import type { Box, Ctx, Rect } from './types';
import { Batch, counterweight, type PesoMats } from './peso';
import { T } from '../i18n';

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });

// ── A PLACA ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// A mesma cara da placa do capítulo 1 (a de `fire.ts`), mas a laje DESCE 7 cm de verdade quando o peso pousa nela. `down` = afundada agora.
export interface Plate {
  readonly x: number;
  readonly z: number;
  readonly down: boolean;
  readonly k: number; // 0 em cima .. 1 embaixo
  update(dt: number): void;
  holds(): boolean; // o dado está nela (pesando ou não): ele não volta sozinho para a mão
  reset(): void;
  force(down: boolean): void; // (salvamento: a sala resolvida volta com a placa como ficou)
}
export function makePlate(kit: Kit, ctx: Ctx, o: { x: number; z: number; y?: number; half?: number; onChange?: (down: boolean) => void }): Plate & { boxes: Box[] } {
  const y = o.y ?? 0;
  const half = o.half ?? 0.7;
  const DROP = 0.07;
  kit.zone('plate', (px, pz) => Math.abs(px - o.x) < half && Math.abs(pz - o.z) < half);
  // a moldura de pedra (parada) e a laje (desce)
  const side = lambert(null, 0x2e3230);
  const rim = lambert(null, 0x3c4442);
  for (const [w, d, dx, dz] of [[2 * half + 0.16, 0.08, 0, -half - 0.04], [2 * half + 0.16, 0.08, 0, half + 0.04], [0.08, 2 * half, -half - 0.04, 0], [0.08, 2 * half, half + 0.04, 0]] as const) kit.box(w, 0.08, d, rim, o.x + dx, y + 0.04, o.z + dz);
  const pit = new THREE.Mesh(new THREE.PlaneGeometry(2 * half, 2 * half), new THREE.MeshBasicMaterial({ color: 0x050606 }));
  pit.rotation.x = -Math.PI / 2;
  pit.position.set(o.x, y - DROP - 0.005, o.z);
  kit.group.add(pit);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2 * half - 0.02, 0.07, 2 * half - 0.02), [side, side, lambert(plateTexture()), side, side, side]);
  slab.position.set(o.x, y + 0.035, o.z);
  slab.receiveShadow = true;
  kit.group.add(slab);
  kit.contact(o.x, o.z, 2 * half + 0.4, 2 * half + 0.4, y);
  const top = box(o.x - half, y, o.z - half, o.x + half, y + 0.07, o.z + half);
  let down = false;
  let k = 0;
  let lightTold = false; // ("Leve demais": uma vez por pouso)
  const on = () => {
    const p = ctx.die.pos;
    return (ctx.die.state === 'rest' || ctx.die.state === 'placing') && Math.abs(p.x - o.x) < half + 0.05 && Math.abs(p.z - o.z) < half + 0.05 && p.y < y + 0.07 + ctx.die.R + 0.15;
  };
  const self = {
    x: o.x,
    z: o.z,
    boxes: [top],
    get down() {
      return down;
    },
    get k() {
      return k;
    },
    holds: () => on(),
    update(dt: number) {
      const here = on() && ctx.die.state === 'rest';
      const heavy = here && ctx.die.face === 2;
      if (here && !heavy && !lightTold) {
        lightTold = true;
        ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado afunda a placa.', 'Only the heavy die sinks the plate.', 'Solo el dado pesado hunde la placa.'), '#d9a066');
      }
      if (!here) lightTold = false;
      if (heavy !== down) {
        down = heavy;
        ctx.sfx(down ? 'plateDown' : 'plateUp');
        o.onChange?.(down);
      }
      k += ((down ? 1 : 0) - k) * Math.min(1, dt * 9);
      slab.position.y = y + 0.035 - DROP * k;
      top.max.y = y + 0.07 - DROP * k;
    },
    reset() {
      down = false;
      k = 0;
      slab.position.y = y + 0.035;
      top.max.y = y + 0.07;
    },
    force(d: boolean) {
      down = d;
      k = d ? 1 : 0;
      slab.position.y = y + 0.035 - DROP * k;
      top.max.y = y + 0.07 - DROP * k;
    },
  };
  return self;
}

// ── A GRADE ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Barras de ferro num arco (meia largura `hw`, em x, no plano z = `z`), presas a uma TRAVE em cima; ela sobe `rise` metros para dentro da parede
// quando `open` vai a 1. Um POSTIGO no peito (uma janelinha sem barras) deixa a mira passar: é por ele que se POSICIONA o dado do outro lado (o
// dado de Peso não voa por cima de grade: o centro dele sobe no máximo a 2,19 m e a trave pede 2,42 m). O CONTRAPESO dela fica num nicho ao lado do arco, à vista: ele desce
// quando a grade sobe (a corrente que chega nele vem da placa ligada). Devolve as caixas do dado e o retângulo do jogador (só fechada).
export interface Gate {
  open: number; // alvo: 0 fechada, 1 aberta
  readonly k: number;
  update(dt: number): void;
  boxes: Box[];
  rect(): Rect | null;
  set(k: number): void;
  cw: THREE.Object3D; // o contrapeso (para a corrente chegar nele)
  cwTop(): THREE.Vector3; // a orelha do contrapeso agora (local da sala)
}
export function makeGate(kit: Kit, ctx: Ctx, B: Batch, M: PesoMats, o: { x?: number; z: number; hw?: number; y?: number; top?: number; rise?: number; cwSide?: 1 | -1; postigo?: boolean; cwY?: number }): Gate {
  const x = o.x ?? 0;
  const hw = o.hw ?? 1.0;
  const y = o.y ?? 0;
  const top = o.top ?? 2.2; // a trave
  const rise = o.rise ?? 2.05;
  const side = o.cwSide ?? 1;
  const g = new THREE.Group();
  g.position.set(x, y, o.z);
  kit.group.add(g);
  const bars: THREE.Mesh[] = [];
  const PW = 0.34; // meia largura do postigo
  const P0 = 0.86; // o postigo: do peitoril ao lintel
  const P1 = 1.5;
  const n = Math.round((2 * hw) / 0.2);
  for (let i = 0; i <= n; i++) {
    const bx = -hw + 0.04 + ((2 * hw - 0.08) * i) / n;
    const inPost = o.postigo !== false && Math.abs(bx) < PW - 0.02;
    const segs: [number, number][] = inPost ? [[0, P0], [P1, top]] : [[0, top]];
    for (const [a, b] of segs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, b - a, 0.035), M.iron);
      m.position.set(bx, (a + b) / 2, 0);
      m.castShadow = true;
      g.add(m);
      bars.push(m);
    }
  }
  // a trave em cima, duas travessas e a moldura do postigo
  for (const [w, h, yy] of [[2 * hw, 0.1, top - 0.05], [2 * hw, 0.05, 0.3]] as const) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), M.ironDark);
    m.position.set(0, yy, 0);
    g.add(m);
    bars.push(m);
  }
  if (o.postigo !== false) {
    for (const yy of [P0, P1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(2 * PW + 0.08, 0.05, 0.06), M.ironDark);
      m.position.set(0, yy, 0);
      g.add(m);
      bars.push(m);
    }
    // (cenógrafo) O POSTIGO LÊ COMO PASSAGEM: a moldura de chapa em volta (as duas ombreiras mais grossas que as barras) e o PEITORIL, uma chapa
    // larga dos dois lados da grade, com a borda de cima GASTA, clara, de tanto dado escorregar por ela; os cantos de baixo também gastos.
    // Só desenho: nada disto recebe a mira nem segura o dado (o postigo continua do mesmo tamanho)
    const worn = new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xf4f7ff });
    for (const sx of [-1, 1]) {
      const j = new THREE.Mesh(new THREE.BoxGeometry(0.05, P1 - P0 + 0.05, 0.09), M.ironDark);
      j.position.set(sx * (PW + 0.005), (P0 + P1) / 2, 0);
      g.add(j);
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.092), worn); // (a quina de dentro, gasta embaixo)
      e.position.set(sx * (PW - 0.026), P0 + 0.1, 0);
      g.add(e);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2 * PW + 0.12, 0.035, 0.2), M.ironDark);
    sill.position.set(0, P0 - 0.03, 0);
    g.add(sill);
    const wear = new THREE.Mesh(new THREE.BoxGeometry(2 * PW - 0.12, 0.006, 0.2), worn);
    wear.position.set(0, P0 - 0.009, 0);
    g.add(wear);
  }
  // as barras recebem a mira (o posicionar não atravessa ferro; só o postigo)
  for (const b of bars) kit.surfaces.push(b);
  // (enigmista) a mira não passa ENTRE as barras: uma superfície de mira invisível no arco inteiro, menos no postigo, que sobe com a grade
  // (o mesmo truque do cilindro do braseiro). Dos dois lados: mira-se de fora e de dentro.
  const aimM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const aimTop = top + 0.7; // até o alto do arco: o vão acima da trave também
  const panel = (x0: number, x1: number, y0: number, y1: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), aimM);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    m.visible = false;
    m.userData.aimOnly = true;
    g.add(m);
    kit.surfaces.push(m);
  };
  if (o.postigo === false) panel(-hw, hw, 0, aimTop);
  else {
    panel(-hw, -PW, 0, aimTop);
    panel(PW, hw, 0, aimTop);
    panel(-PW, PW, 0, P0 + 0.025);
    panel(-PW, PW, P1 - 0.025, aimTop);
  }
  // o contrapeso num nicho ao lado do arco (do lado `side`), pendurado pela orelha
  const cw = counterweight(M, 0.5, 0.7, 0.42);
  const cwX = x + side * (hw + 0.55);
  const cwY0 = o.cwY ?? top + 0.35; // em cima (grade fechada); `cwY`: mais baixo, onde o teto é baixo (a orelha e a corrente precisam de lugar)
  cw.position.set(cwX, y + cwY0, o.z + 0.32);
  kit.group.add(cw);
  // o nicho: o fundo escuro e as guias de ferro
  const nicheH = Math.max(top + 1.1, cwY0 + 1.05);
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(0.66, nicheH), new THREE.MeshBasicMaterial({ color: 0x070909 }));
  niche.position.set(cwX, y + nicheH / 2, o.z + 0.06);
  kit.group.add(niche);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, top + 1.1, 0.04), M.ironDark);
    r.position.set(cwX + s * 0.3, y + (top + 1.1) / 2, o.z + 0.12);
    B.add(r);
  }
  // (o fundo do nicho e as guias: o dado não entra na parede atrás do contrapeso)
  kit.boxes.push(box(cwX - 0.34, y, o.z - 0.2, cwX + 0.34, y + nicheH, o.z + 0.14));
  let k = 0;
  let wasMoving = false;
  const dieBox = box(x - hw, y, o.z - 0.07, x + hw, y + top, o.z + 0.07);
  // o contrapeso é sólido e anda com a grade (a pedra, as cintas de ferro e a orelha): DESIGN.md §124
  const cwBox = box(cwX - 0.28, 0, o.z + 0.32 - 0.27, cwX + 0.28, 0, o.z + 0.32 + 0.27);
  const self: Gate = {
    open: 0,
    get k() {
      return k;
    },
    boxes: [dieBox, cwBox],
    rect: () => (k < 0.85 ? [x - hw, o.z - 0.12, x + hw, o.z + 0.12] : null),
    cw,
    cwTop: () => new THREE.Vector3(cwX, cw.position.y + 0.7 + 0.15, cw.position.z),
    update(dt) {
      const target = self.open;
      // sobe devagar (a corrente puxando), desce mais depressa (o ferro caindo) e bate embaixo
      const sp = target > k ? 0.75 : 1.6;
      const prev = k;
      k = target > k ? Math.min(target, k + dt * sp) : Math.max(target, k - dt * sp);
      const moving = Math.abs(k - prev) > 1e-5;
      if (moving && !wasMoving) ctx.sfx('chainRun');
      if (!moving && wasMoving && k < 0.01) ctx.sfx('weightDown');
      wasMoving = moving;
      apply();
    },
    set(v) {
      k = v;
      apply();
    },
  };
  const apply = () => {
    const e = k * k * (3 - 2 * k);
    g.position.y = y + rise * e;
    cw.position.y = y + cwY0 - (rise * 0.9) * e;
    dieBox.min.y = y + rise * e;
    dieBox.max.y = y + top + rise * e;
    cwBox.min.y = cw.position.y;
    cwBox.max.y = cw.position.y + 0.85;
  };
  apply();
  return self;
}

// ── A BALANÇA ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// (docs/cap2/puzzles.md §1.2: o lado mais pesado desce; IGUAL assenta no meio e volta ao meio.) Um poste de pedra com o eixo em cima, o
// TRAVESSÃO de ferro (meia largura A, em x) e dois PRATOS pendurados nas pontas, cada um uma bandeja de pedra rasa: as pedras presas ficam na
// metade de trás, presas com uma cinta de ferro; o dado pousa na metade da frente (o encaixe do prato da direita). O FIEL, uma agulha que sai do
// eixo para cima, contra um mostrador com a marca do meio. Embaixo de cada prato, o BATENTE (um cepo de pedra onde o prato encosta quando desce
// até o fim) com MAIS e MENOS talhados na frente; IGUAL no poste. Quem diz o que acende é a sala (`show`): MAIS no prato que desce, MENOS no
// que sobe, IGUAL no poste quando o travessão parou no meio.
// TRAVADA (`locked`): dois PINOS de ferro atravessam o travessão junto do eixo e o seguram no meio, à vista (é o que diz «esta balança espera»);
// `unlock()` os puxa para fora (para a frente) e a balança vai para o lado do peso; `lock()` a traz de volta ao meio e os pinos entram.
// O dado: pesa 2 com a face de Peso, parado no prato; com outra face, nada («Leve demais»). Parado no prato, ele anda com o prato.
export type Mass = 'P' | 'G'; // PEQUENO = 1, GRANDE = 2 (docs/cap2/puzzles.md §1.3)
export const massOf = (l: Mass[]) => l.reduce((n, m) => n + (m === 'G' ? 2 : 1), 0);
export interface Scale {
  readonly x: number;
  readonly z: number;
  readonly left: Mass[];
  readonly right: Mass[];
  readonly theta: number; // + = o prato da direita desceu
  readonly locked: boolean;
  readonly settled: boolean; // parou (no lado ou no meio)
  show: boolean; // as palavras dela (MAIS, MENOS, IGUAL) dizem o estado
  dieSide(): -1 | 0 | 1; // em que prato o dado está parado (qualquer face); 0 = em nenhum
  mass(side: -1 | 1): number; // o que pesa naquele prato agora (as pedras presas e o dado de Peso)
  target(): -1 | 0 | 1;
  unlock(): void;
  lock(): void;
  update(dt: number): void;
  reset(): void;
  boxes: Box[];
  rects: Rect[];
  sockets: { x: number; y: number; z: number; r: number }[];
  words: { igual: import('./inscription').Inscription; stops: import('./inscription').Inscription[] };
}
export function makeScale(kit: Kit, ctx: Ctx, B: Batch, M: PesoMats, o: { x: number; z: number; y?: number; left: Mass[]; right: Mass[]; locked?: boolean; seed?: number; size?: number }): Scale {
  const s0 = o.size ?? 1; // (as balancinhas da 1ª metade são um pouco menores)
  const A = 0.55 * s0; // meia largura do travessão
  const TW = 0.33 * s0; // meia largura da bandeja (x)
  const TD = 0.46; // meia profundidade da bandeja (z): o dado (0,44 m) cabe na metade da frente
  const PAN_Y = 0.82; // o alto da bandeja com o travessão no meio
  const PIV = 1.62; // o eixo
  const THMAX = 0.24; // o quanto ele pende (o prato anda ~13 cm)
  const y = o.y ?? 0;
  const R = ctx.die.R;
  const g = new THREE.Group();
  g.position.set(o.x, y, o.z);
  kit.group.add(g);
  const P = (v: THREE.Vector3) => v.clone().add(g.position);
  // ── o que é parado (num lote): o plinto, o poste, o garfo do eixo, o mostrador e os batentes ──
  const st = (w: number, h: number, d: number, mat: THREE.Material, x: number, yy: number, z: number) => B.stone(w, h, d, mat, o.x + x, y + yy, o.z + z);
  st(0.56, 0.16, 0.56, M.dressed, 0, 0.08, 0);
  st(0.24, PIV - 0.2, 0.24, M.dressed, 0, 0.16 + (PIV - 0.2 - 0.16) / 2, 0);
  const STOP_H = PAN_Y - 0.06 - A * Math.sin(THMAX) - 0.005;
  for (const sd of [-1, 1]) st(2 * TW - 0.08, STOP_H, 0.5, M.dressed, sd * A, STOP_H / 2, 0);
  const iron = (w: number, h: number, d: number, mat: THREE.Material, x: number, yy: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(o.x + x, y + yy, o.z + z);
    B.add(m);
  };
  for (const sz of [-1, 1]) iron(0.07, 0.26, 0.025, M.ironDark, 0, PIV - 0.02, sz * 0.1); // o garfo
  iron(0.34, 0.24, 0.02, M.ironDark, 0, PIV + 0.24, -0.06); // o mostrador, atrás do fiel
  iron(0.02, 0.07, 0.025, M.iron, 0, PIV + 0.33, -0.045); // a marca do meio
  kit.solid(new THREE.Box3(new THREE.Vector3(o.x - 0.28, y, o.z - 0.28), new THREE.Vector3(o.x + 0.28, y + PIV + 0.36, o.z + 0.28)), { rect: false });
  for (const sd of [-1, 1]) kit.solid(new THREE.Box3(new THREE.Vector3(o.x + sd * A - TW + 0.04, y, o.z - 0.25), new THREE.Vector3(o.x + sd * A + TW - 0.04, y + STOP_H, o.z + 0.25)), { rect: false });
  // o jogador não entra na balança: um retângulo só, da largura dos dois pratos (a 0,9 m: ele não passa por cima)
  const rects: Rect[] = [[o.x - A - TW - 0.05, o.z - TD - 0.05, o.x + A + TW + 0.05, o.z + TD + 0.05, y + 0.95]];
  // ── o que mexe: o travessão (com o fiel) e os dois pratos ──
  const beam = new THREE.Group();
  beam.position.set(0, PIV, 0);
  g.add(beam);
  const bm = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, yy: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, yy, z);
    m.castShadow = true;
    m.userData.noCollide = true; // (o travessão e o fiel correm por cima de tudo, a 1,6 m: o dado bate nos pratos e no poste)
    beam.add(m);
    return m;
  };
  bm(new THREE.BoxGeometry(2 * A + 0.08, 0.07, 0.07), M.iron, 0, 0, 0);
  bm(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8).rotateX(Math.PI / 2), M.ironDark, 0, 0, 0);
  bm(new THREE.BoxGeometry(0.025, 0.36, 0.025), M.iron, 0, 0.2, -0.03); // o fiel
  for (const sd of [-1, 1]) bm(new THREE.TorusGeometry(0.045, 0.015, 4, 8), M.iron, sd * A, -0.05, 0);
  // os pinos da trava (atravessam o travessão em z, junto do eixo; saem para a frente)
  const pins: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6).rotateX(Math.PI / 2), M.ironDark);
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.014, 4, 8), M.iron);
    head.position.z = 0.21;
    pin.add(head);
    pin.position.set(o.x + sd * 0.16, y + PIV - 0.075, o.z);
    pin.userData.noCollide = true; // (a 1,5 m, junto do eixo: ninguém chega lá)
    head.userData.noCollide = true;
    kit.group.add(pin);
    pins.push(pin);
  }
  for (const sd of [-1, 1]) iron(0.05, 0.12, 0.3, M.ironDark, sd * 0.16, PIV - 0.075, 0); // as orelhas onde os pinos entram (presas no garfo)
  const pans: THREE.Group[] = [];
  const panBoxes: Box[] = [];
  for (const sd of [-1, 1] as const) {
    const pg = new THREE.Group();
    pg.position.set(sd * A, PAN_Y, 0);
    g.add(pg);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(2 * TW, 0.06, 2 * TD), M.dressed);
    tray.position.y = -0.03;
    tray.castShadow = tray.receiveShadow = true;
    pg.add(tray);
    kit.surfaces.push(tray); // (a mira pousa o dado na bandeja)
    for (const [w, d, x, z] of [[2 * TW, 0.04, 0, TD - 0.02], [2 * TW, 0.04, 0, -TD + 0.02], [0.04, 2 * TD, TW - 0.02, 0], [0.04, 2 * TD, -TW + 0.02, 0]] as const) {
      const lip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), M.dressed);
      lip.position.set(x, 0.025, z);
      pg.add(lip);
      kit.surfaces.push(lip);
    }
    // o cabide: quatro varas dos cantos da bandeja até o gancho da ponta do travessão
    const apex = new THREE.Vector3(0, PIV - PAN_Y - 0.08, 0);
    for (const [cx, cz] of [[TW - 0.04, TD - 0.04], [-TW + 0.04, TD - 0.04], [TW - 0.04, -TD + 0.04], [-TW + 0.04, -TD + 0.04]]) {
      const a = new THREE.Vector3(cx, 0.02, cz);
      const d = apex.clone().sub(a);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, d.length(), 4), M.ironDark);
      rod.position.copy(a).addScaledVector(d, 0.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      rod.userData.noCollide = true; // (varas finas por cima do prato: o dado pousa na bandeja)
      pg.add(rod);
    }
    // as pedras presas (na metade de trás), cada uma com a cinta de ferro
    const list = sd < 0 ? o.left : o.right;
    const ws = list.map((m) => (m === 'G' ? 0.25 : 0.17) * Math.min(1, s0 + 0.1));
    const tot = ws.reduce((a, b) => a + b, 0) + 0.04 * (ws.length - 1);
    let cx = -tot / 2;
    list.forEach((m, i) => {
      const w = ws[i];
      const h = m === 'G' ? 0.21 : 0.14;
      const sx = cx + w / 2;
      cx += w + 0.04;
      const stone = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), M.mono);
      stone.position.set(sx, h / 2, -TD / 2);
      stone.castShadow = true;
      pg.add(stone);
      kit.surfaces.push(stone);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.03, w + 0.02), M.iron);
      strap.position.set(sx, h * 0.55, -TD / 2);
      pg.add(strap);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.03, h + 0.01, w + 0.025), M.ironDark); // (desce até a bandeja: presa nela)
      tie.position.set(sx, h / 2, -TD / 2);
      pg.add(tie);
    });
    pans.push(pg);
    const bx = box(o.x + sd * A - TW, y + PAN_Y - 0.06, o.z - TD, o.x + sd * A + TW, y + PAN_Y, o.z + TD);
    panBoxes.push(bx);
  }
  // as pedras presas e a bandeja: o dado bate nelas (a caixa das pedras anda com o prato)
  const stoneBoxes: { b: Box; sd: number; h: number }[] = [];
  for (const sd of [-1, 1] as const) {
    const list = sd < 0 ? o.left : o.right;
    if (!list.length) continue;
    const h = Math.max(...list.map((m) => (m === 'G' ? 0.21 : 0.14)));
    stoneBoxes.push({ b: box(o.x + sd * A - TW, y + PAN_Y, o.z - TD + 0.02, o.x + sd * A + TW, y + PAN_Y + h, o.z - 0.02), sd, h });
  }
  // ── as palavras: IGUAL no poste; MAIS e MENOS na frente de cada batente ──
  const seed = o.seed ?? 300;
  const igual = kit.inscribe({ words: ['igual'], x: o.x, y: y + 1.18, z: o.z + 0.125, nx: 0, nz: 1, size: 0.19, age: 0.2, seed, frame: true });
  const stops = ([-1, 1] as const).map((sd, i) => kit.inscribe({ words: ['mais', 'menos'], x: o.x + sd * A, y: y + STOP_H * 0.5, z: o.z + 0.255, nx: 0, nz: 1, size: 0.16, age: 0.2, seed: seed + 1 + i, frame: true }));
  // ── o estado ──
  let theta = 0;
  let omega = 0;
  let locked = !!o.locked;
  let pinK = locked ? 0 : 1; // 0 = pinos dentro, 1 = fora
  let returning = false; // (lock: volta ao meio antes de os pinos entrarem)
  let settled = true;
  let lightTold = false;
  let lastTarget = 0;
  const onPan = (sd: number) => {
    const p = ctx.die.pos;
    const st = ctx.die.state;
    if (st !== 'rest' && st !== 'placing') return false;
    const b = panBoxes[sd < 0 ? 0 : 1];
    return p.x > b.min.x - 0.1 && p.x < b.max.x + 0.1 && p.z > b.min.z - 0.1 && p.z < b.max.z + 0.1 && p.y < b.max.y + R + 0.32 && p.y > b.max.y - 0.12;
  };
  const dieSide = (): -1 | 0 | 1 => (onPan(-1) ? -1 : onPan(1) ? 1 : 0);
  const mass = (sd: -1 | 1) => massOf(sd < 0 ? o.left : o.right) + (dieSide() === sd && ctx.die.state === 'rest' && ctx.die.face === 2 ? 2 : 0);
  const target = (): -1 | 0 | 1 => Math.sign(mass(1) - mass(-1)) as -1 | 0 | 1;
  const sockets = [{ x: o.x + A, y: y + PAN_Y, z: o.z + TD / 2, r: TW + 0.05 }];
  const place = () => {
    const dy = A * Math.sin(theta);
    beam.rotation.z = -theta;
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1;
      const yy = PAN_Y - sd * dy;
      pans[i].position.set(sd * A * Math.cos(theta), yy, 0);
      const b = panBoxes[i];
      b.min.y = y + yy - 0.06;
      b.max.y = y + yy;
    }
    for (const sb of stoneBoxes) {
      const yy = PAN_Y - sb.sd * dy;
      sb.b.min.y = y + yy;
      sb.b.max.y = y + yy + sb.h;
    }
    sockets[0].y = y + PAN_Y - dy;
    for (let i = 0; i < 2; i++) pins[i].position.z = o.z + 0.24 * pinK;
  };
  // (livre: ela começa já pendida para o lado do peso, sem o dado; não balança nem faz som quando a sala carrega)
  const rest0 = () => (o.locked ? 0 : Math.sign(massOf(o.right) - massOf(o.left)) * THMAX);
  theta = lastTarget = rest0();
  place();
  const self: Scale = {
    x: o.x,
    z: o.z,
    left: o.left,
    right: o.right,
    get theta() {
      return theta;
    },
    get locked() {
      return locked;
    },
    get settled() {
      return settled;
    },
    show: false,
    dieSide,
    mass,
    target,
    unlock() {
      if (!locked) return;
      locked = false;
      returning = false;
      ctx.sfx('plateUp'); // (o ferro dos pinos correndo)
    },
    lock() {
      returning = true;
    },
    boxes: [...panBoxes, ...stoneBoxes.map((s) => s.b)],
    rects,
    sockets,
    words: { igual, stops },
    update(dt) {
      // o dado parado no prato: com outra face, "Leve demais" (uma vez por pouso)
      const ds = dieSide();
      if (ds && ctx.die.state === 'rest' && ctx.die.face !== 2 && !lightTold) {
        lightTold = true;
        ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado pesa no prato.', 'Only the heavy die weighs on the pan.', 'Solo el dado pesado pesa en el platillo.'), '#d9a066');
      }
      if (!ds) lightTold = false;
      const prevDy = A * Math.sin(theta);
      // o alvo: preso no meio, voltando ao meio, ou o lado do peso
      let tg = 0;
      if (!locked && !returning) tg = target() * THMAX;
      if (!locked) {
        if (tg !== lastTarget) {
          ctx.sfx('scaleSettle');
          lastTarget = tg;
        }
        // uma mola amortecida: passa um pouco, volta e assenta (no fim do curso, o batente segura)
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
      pinK += ((locked ? 0 : 1) - pinK) * Math.min(1, dt * 7);
      place();
      // o dado parado no prato anda com ele
      if (ds && ctx.die.state === 'rest') ctx.die.pos.y -= ds * (A * Math.sin(theta) - prevDy);
      // as palavras
      const lit = (p: { fire?: number }, on: boolean) => (p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6));
      const level = settled && Math.abs(theta) < 0.02;
      const side = Math.abs(theta) > 0.05 ? Math.sign(theta) : 0; // o prato que desceu
      lit(igual.panels[0], self.show && level);
      stops.forEach((ins, i) => {
        const sd = i ? 1 : -1;
        lit(ins.panels[0], self.show && side === sd); // MAIS: este prato desceu
        lit(ins.panels[1], self.show && side === -sd); // MENOS: este prato subiu
      });
    },
    reset() {
      theta = lastTarget = rest0();
      omega = 0;
      locked = !!o.locked;
      pinK = locked ? 0 : 1;
      returning = false;
      self.show = false;
      place();
      for (const p of [igual.panels[0], ...stops.flatMap((s) => s.panels)]) p.fire = 0;
    },
  };
  void P;
  return self;
}
