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
