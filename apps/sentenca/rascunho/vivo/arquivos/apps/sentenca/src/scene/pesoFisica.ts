// AS MÁQUINAS DO PESO (docs/cap2/puzzles.md §1.2 e §1.5; DESIGN.md §123): as peças que as salas do capítulo 2 usam. O `fire.ts` continua com o
// que é fogo e frase; aqui fica o que PESA. Cada máquina tem uma regra só, e ela não muda no capítulo.
//  - a PLACA afunda com o dado de Peso (ou uma pedra) parado nela e sobe quando ele sai; GENTE NÃO AFUNDA PLACA (a Casa não pesa gente);
//  - a GRADE sobe pela corrente da placa ligada a ela e desce quando a placa sobe; tem um POSTIGO no peito, por onde se põe o dado do outro lado.
// (A balança, a corrente na roda e a gangorra entram com as salas 2, 3 e 6.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, lambert } from './kit';
import { plateTexture } from './textures';
import type { Box, Ctx, Rect } from './types';
import { Batch, counterweight, type PesoMats } from './peso';
import { T } from '../i18n';
import { DURO } from './plan'; // (L2, DESIGN.md §159: com as leis novas, sem «Leve demais»)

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
// `load`: outra coisa pesando nela agora (a pedra que caiu em cima, na Lousa de Pedra); `quiet`: não dizer «Leve demais» agora (o dado de Fogo
// arremessado numa corda cai em cima das placas o tempo todo: o aviso é para quem PÕE o dado errado nela). `batch`: a moldura e o fundo vão para
// o lote da sala (uma malha por material para TODAS as placas; numa sala com 27 placas, eram 5 desenhos por placa só nisso).
// (cenógrafo) Os materiais são os mesmos para todas as placas, e a laje tem três grupos em vez de seis (lados, topo, lados): a mesma imagem.
let plateM: { side: THREE.MeshLambertMaterial; rim: THREE.MeshLambertMaterial; top: THREE.MeshLambertMaterial; pit: THREE.MeshBasicMaterial } | null = null;
const plateMats = () => (plateM ??= { side: lambert(null, 0x2e3230), rim: lambert(null, 0x3c4442), top: lambert(plateTexture()), pit: new THREE.MeshBasicMaterial({ color: 0x050606 }) });
export function makePlate(kit: Kit, ctx: Ctx, o: { x: number; z: number; y?: number; half?: number; onChange?: (down: boolean) => void; load?: () => boolean; quiet?: () => boolean; batch?: Batch; contact?: boolean; autoAim?: boolean }): Plate & { boxes: Box[]; slab: THREE.Mesh } {
  const y = o.y ?? 0;
  const half = o.half ?? 0.7;
  const DROP = 0.07;
  const LAJE = 0.058; // (28/12, pedido do Pedro: «texturas piscando») a laje desenhada para 1,2 cm acima do chão: com os 7 cm certos o topo dela ficava no plano das pedras e as duas brigavam. A colisão continua a de 7 cm
  kit.zone('plate', (px, pz) => Math.abs(px - o.x) < half && Math.abs(pz - o.z) < half);
  // a moldura de pedra (parada) e a laje (desce)
  const { side, rim, top: topM, pit: pitM } = plateMats();
  for (const [w, d, dx, dz] of [[2 * half + 0.16, 0.08, 0, -half - 0.04], [2 * half + 0.16, 0.08, 0, half + 0.04], [0.08, 2 * half, -half - 0.04, 0], [0.08, 2 * half, half + 0.04, 0]] as const) {
    if (!o.batch) kit.box(w, 0.08, d, rim, o.x + dx, y + 0.04, o.z + dz);
    else {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), rim);
      m.position.set(o.x + dx, y + 0.04, o.z + dz);
      o.batch.add(m);
    }
  }
  const pit = new THREE.Mesh(new THREE.PlaneGeometry(2 * half, 2 * half), pitM);
  pit.rotation.x = -Math.PI / 2;
  pit.position.set(o.x, y - DROP - 0.005, o.z);
  if (o.batch) o.batch.add(pit);
  else kit.group.add(pit);
  const slabG = new THREE.BoxGeometry(2 * half - 0.02, 0.07, 2 * half - 0.02);
  slabG.clearGroups(); // (+x, -x | +y | -y, +z, -z: seis índices por face)
  slabG.addGroup(0, 12, 0);
  slabG.addGroup(12, 6, 1);
  slabG.addGroup(18, 18, 0);
  const slab = new THREE.Mesh(slabG, [side, topM]);
  slab.position.set(o.x, y + 0.035, o.z);
  slab.receiveShadow = true;
  kit.group.add(slab);
  // (DESIGN.md §184, só com ?painel=1) a auto-mira gruda no meio da placa (a placa de um segredo leva `autoAim: false`)
  const meio = () => [new THREE.Vector3(o.x, slab.position.y + 0.035, o.z)];
  slab.userData.alvoTeste = meio; // (só para o verify_automira: onde fica a placa, ligada ou não)
  slab.userData.alvoFace = 2; // (a placa é de Peso: o Fogo nunca gruda nela)
  if (o.autoAim !== false) slab.userData.alvos = meio;
  if (o.contact !== false) kit.contact(o.x, o.z, 2 * half + 0.4, 2 * half + 0.4, y); // (a C8 faz as dela: embaixo da lona, §156)
  const top = box(o.x - half, y, o.z - half, o.x + half, y + 0.07, o.z + half);
  let down = false;
  let k = 0;
  let lightTold = false; // ("Leve demais": uma vez por pouso)
  const on = () => {
    const p = ctx.die.pos;
    // (§205: e não ABAIXO dela: em «Pendurada» um nicho fica embaixo do outro, e o dado no de baixo pesava na placa do de cima)
    return (ctx.die.state === 'rest' || ctx.die.state === 'placing') && Math.abs(p.x - o.x) < half + 0.05 && Math.abs(p.z - o.z) < half + 0.05 && p.y < y + 0.07 + ctx.die.R + 0.15 && p.y > y - 0.3;
  };
  const self = {
    x: o.x,
    z: o.z,
    boxes: [top],
    slab, // (a laje que desce: a C8 a esconde embaixo da lona, §156)
    get down() {
      return down;
    },
    get k() {
      return k;
    },
    holds: () => on(),
    update(dt: number) {
      const here = on() && ctx.die.state === 'rest';
      // (DESIGN.md §192) o ECO do Peso parado na placa pesa como o dado (só existe nas salas que ecoam; nas outras, `here` é sempre false)
      const e = ctx.eco;
      const eco = e.here && e.face === 2 && Math.abs(e.pos.x - o.x) < half + 0.05 && Math.abs(e.pos.z - o.z) < half + 0.05 && e.pos.y < y + 0.07 + ctx.die.R + 0.15 && e.pos.y > y - 0.3;
      const heavy = (here && ctx.die.face === 2) || eco || !!o.load?.();
      if (here && ctx.die.face !== 2 && !lightTold && !o.quiet?.()) {
        lightTold = true;
        if (!DURO) ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado afunda a placa.', 'Only the heavy die sinks the plate.', 'Solo el dado pesado hunde la placa.'), '#d9a066');
      }
      if (!here) lightTold = false;
      if (heavy !== down) {
        down = heavy;
        ctx.sfx(down ? 'plateDown' : 'plateUp');
        o.onChange?.(down);
      }
      k += ((down ? 1 : 0) - k) * Math.min(1, dt * 9);
      slab.position.y = y + 0.035 - LAJE * k;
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
      slab.position.y = y + 0.035 - LAJE * k;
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
// `axis: 'x'` (enigmista, a s1 refeita, DESIGN.md §171): a grade num muro LONGITUDINAL, no plano x = `x`, com o arco centrado em z = `z`. É a
// mesma grade girada -90° (o «ao longo» da grade, u, vira +z; a frente, onde pende o contrapeso, vira -x). Sem `axis`, tudo como sempre.
export function makeGate(kit: Kit, ctx: Ctx, B: Batch, M: PesoMats, o: { x?: number; z: number; hw?: number; y?: number; top?: number; rise?: number; cwSide?: 1 | -1; postigo?: boolean; cwY?: number; axis?: 'x' }): Gate {
  const x = o.x ?? 0;
  const hw = o.hw ?? 1.0;
  const y = o.y ?? 0;
  const top = o.top ?? 2.2; // a trave
  const rise = o.rise ?? 2.05;
  const side = o.cwSide ?? 1;
  const rot = o.axis === 'x';
  // (u ao longo da grade, v para a frente dela) → o lugar na sala
  const WX = (u: number, v: number) => (rot ? x - v : x + u);
  const WZ = (u: number, v: number) => (rot ? o.z + u : o.z + v);
  const boxUV = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number) => {
    const xa = WX(u0, v0), xb = WX(u1, v1), za = WZ(u0, v0), zb = WZ(u1, v1);
    return box(Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb));
  };
  const g = new THREE.Group();
  g.position.set(x, y, o.z);
  if (rot) g.rotation.y = -Math.PI / 2;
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
  const cwU = side * (hw + 0.55);
  const cwX = WX(cwU, 0.32);
  const cwZ = WZ(cwU, 0.32);
  const cwY0 = o.cwY ?? top + 0.35; // em cima (grade fechada); `cwY`: mais baixo, onde o teto é baixo (a orelha e a corrente precisam de lugar)
  cw.position.set(cwX, y + cwY0, cwZ);
  if (rot) cw.rotation.y = -Math.PI / 2;
  kit.group.add(cw);
  // o nicho: o fundo escuro e as guias de ferro
  const nicheH = Math.max(top + 1.1, cwY0 + 1.05);
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(0.66, nicheH), new THREE.MeshBasicMaterial({ color: 0x070909 }));
  niche.position.set(WX(cwU, 0.06), y + nicheH / 2, WZ(cwU, 0.06));
  if (rot) niche.rotation.y = -Math.PI / 2;
  kit.group.add(niche);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, top + 1.1, 0.04), M.ironDark);
    r.position.set(WX(cwU + s * 0.3, 0.12), y + (top + 1.1) / 2, WZ(cwU + s * 0.3, 0.12));
    B.add(r);
  }
  // (o fundo do nicho e as guias: o dado não entra na parede atrás do contrapeso)
  kit.boxes.push(boxUV(cwU - 0.34, cwU + 0.34, y, y + nicheH, -0.2, 0.14));
  let k = 0;
  let wasMoving = false;
  const dieBox = boxUV(-hw, hw, y, y + top, -0.07, 0.07);
  // o contrapeso é sólido e anda com a grade (a pedra, as cintas de ferro e a orelha): DESIGN.md §124
  const cwBox = boxUV(cwU - 0.28, cwU + 0.28, 0, 0, 0.32 - 0.27, 0.32 + 0.27);
  const gRect = boxUV(-hw, hw, 0, 0, -0.12, 0.12);
  const self: Gate = {
    open: 0,
    get k() {
      return k;
    },
    boxes: [dieBox, cwBox],
    rect: () => (k < 0.85 ? [gRect.min.x, gRect.min.z, gRect.max.x, gRect.max.z] : null),
    cw,
    cwTop: () => new THREE.Vector3(cwX, cw.position.y + 0.7 + 0.15, cwZ),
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
// TRAVESSÃO de ferro (meia largura A, em x) e dois PRATOS pendurados nas pontas, cada um uma bandeja rasa de ferro: as pedras presas ficam na
// metade de trás, presas com uma cinta de ferro; o dado pousa na metade da frente (o encaixe do prato da direita). O FIEL, uma agulha que sai do
// eixo para cima, contra um mostrador com a marca do meio. Embaixo de cada prato, o BATENTE (um cepo de pedra onde o prato encosta quando desce
// até o fim). MAIS e MENOS talhados no AVENTAL de cada prato (a plaqueta pendurada na frente dele, que anda com ele); IGUAL na cartela do poste.
// Quem diz o que acende é a sala (`show`): MAIS no prato que desce, MENOS no que sobe, IGUAL no poste quando o travessão parou no meio.
// TRAVADA (`locked`): o FERROLHO, uma barra de ferro claro em x, à frente do eixo, passa pela alça do travessão e o segura no meio, à vista (é o
// que diz «esta balança espera»); `unlock()` a faz correr para a esquerda e a balança vai para o lado do peso; `lock()` a traz de volta ao meio
// e o ferrolho entra.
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
// (cenógrafo, DESIGN.md §127.1) os materiais da balança, um jogo por sala: a PEDRA AFERIDA dos pesos (lisa, clara, sem junta nenhuma: uma junta
// no GRANDE faria dele dois pequenos) e o FERROLHO (ferro claro, gasto de tanto correr). Lisa e clara de propósito: não é a pedra das paredes
// nem o monólito escuro dos contrapesos de cenário (docs/cap2/arte.md §4): o que se pesa tem cara própria.
const scaleMatCache = new WeakMap<PesoMats, { weight: THREE.MeshLambertMaterial; bolt: THREE.MeshLambertMaterial }>();
function scaleMats(M: PesoMats) {
  let s = scaleMatCache.get(M);
  if (!s) {
    s = { weight: lambert(null, 0xaab4ac), bolt: new THREE.MeshLambertMaterial({ color: 0x95a6c0, emissive: 0x0e131c }) }; // (o ferro do ferrolho é LISO e claro, azulado: com a textura do ferro velho ele sumia no travessão; branco, ele pegava o laranja da tocha e brilhava como escrita acesa)
    scaleMatCache.set(M, s);
  }
  return s;
}
// junta as peças de uma parte que MEXE (o travessão, um prato) numa malha por material, dentro do grupo dela: com oito balanças na sala, peça
// por peça passava de trezentos desenhos por quadro. (As peças vêm já no lugar, relativas a `into`.)
function bakeParts(into: THREE.Object3D, parts: THREE.Mesh[], o: { surfaces?: THREE.Object3D[]; noCollide?: boolean } = {}) {
  const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const m of parts) {
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    m.geometry.dispose();
    const l = by.get(m.material as THREE.Material) ?? [];
    l.push(g);
    by.set(m.material as THREE.Material, l);
  }
  by.forEach((geos, mat) => {
    const g = mergeGeometries(geos)!;
    geos.forEach((x) => x.dispose());
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (o.noCollide) mesh.userData.noCollide = true;
    into.add(mesh);
    o.surfaces?.push(mesh);
  });
}
const part = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};
// (DESIGN.md §243, a s4 «A Nave» do capítulo 4) `carga(lado)`: o peso de FORA que está naquele prato agora, que a sala calcula (as pedras soltas
// nas casas dela, que a Troca leva e traz; as presas continuam em `left`/`right`); `prof`: a meia profundidade da bandeja (padrão 0,46 m: a
// bandeja da porta da Nave leva o gancho, o berço e o lugar do dado). E o ECO DO PESO parado na bandeja pesa 2, como o dado (a placa já contava;
// só há eco nas salas que ecoam, e nenhuma balança dos capítulos 2 e 3 está numa delas)
export function makeScale(kit: Kit, ctx: Ctx, B: Batch, M: PesoMats, o: { x: number; z: number; y?: number; left: Mass[]; right: Mass[]; locked?: boolean; bolt?: boolean; seed?: number; size?: number; carga?: (sd: -1 | 1) => number; prof?: number; estribo?: boolean }): Scale {
  const s0 = o.size ?? 1; // (as balancinhas da 1ª metade são um pouco menores)
  const A = 0.55 * s0; // meia largura do travessão
  const TW = 0.33 * s0; // meia largura da bandeja (x)
  const TD = o.prof ?? 0.46; // meia profundidade da bandeja (z): o dado (0,44 m) cabe na metade da frente
  const PAN_Y = 0.82; // o alto da bandeja com o travessão no meio
  const PIV = 1.62; // o eixo
  const THMAX = 0.24; // o quanto ele pende (o prato anda ~13 cm)
  const y = o.y ?? 0;
  const R = ctx.die.R;
  const SM = scaleMats(M);
  const g = new THREE.Group();
  g.position.set(o.x, y, o.z);
  kit.group.add(g);
  // ── o que é parado (num lote): o plinto, o poste, a cartela do IGUAL, o garfo do eixo, o mostrador e os batentes ──
  const st = (w: number, h: number, d: number, mat: THREE.Material, x: number, yy: number, z: number) => B.stone(w, h, d, mat, o.x + x, y + yy, o.z + z);
  st(0.56, 0.16, 0.56, M.dressed, 0, 0.08, 0);
  st(0.24, PIV - 0.2, 0.24, M.dressed, 0, 0.16 + (PIV - 0.2 - 0.16) / 2, 0);
  // (cenógrafo) a CARTELA do IGUAL: uma laje mais larga que o poste, presa na frente dele, na altura do peito; o IGUAL nela lê a 4 m (no poste
  // de 24 cm ele mal passava de um risco). Fica entre os pratos sem encostar neles (a borda de dentro da bandeja passa a 20 cm do meio)
  const IG_Y = 1.13;
  st(0.34, 0.42, 0.05, M.dressed, 0, IG_Y, 0.145);
  st(0.38, 0.05, 0.08, M.dressed, 0, IG_Y + 0.235, 0.15); // (a capa: uma aba de pedra por cima, que faz a sombra e desenha a cartela)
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
  // (o travessão e o fiel correm por cima de tudo, a 1,6 m: o dado bate nos pratos e no poste)
  const beamParts: THREE.Mesh[] = [
    part(new THREE.BoxGeometry(2 * A + 0.08, 0.07, 0.07), M.iron, 0, 0, 0),
    part(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8).rotateX(Math.PI / 2), M.ironDark, 0, 0, 0),
    part(new THREE.BoxGeometry(0.025, 0.36, 0.025), M.iron, 0, 0.2, -0.03), // o fiel
  ];
  for (const sd of [-1, 1]) beamParts.push(part(new THREE.TorusGeometry(0.045, 0.015, 4, 8), M.iron, sd * A, -0.05, 0));
  // ── O FERROLHO DA TRAVA (cenógrafo; pedido de leitura do enigmista) ──
  // Antes eram dois pinos em z, que de frente viravam duas argolinhas no eixo. Agora é uma BARRA de ferro claro deitada em x, logo abaixo do
  // travessão e à frente do eixo: passa por um passador preso no garfo (parado) e por uma ALÇA pendurada no travessão, à direita do eixo. Presa
  // na alça, ela não deixa o travessão girar: é o que diz «esta balança espera». Destravada (`unlock`), ela CORRE PARA A ESQUERDA, sai da alça e
  // fica só no passador, com o puxador para fora. Só as balanças que nascem travadas têm ferrolho (`bolt`): as soltas da 1ª metade não têm, e a
  // diferença entre as duas metades se vê de longe.
  const hasBolt = o.bolt ?? !!o.locked;
  const BY = -0.085; // a altura da barra, em relação ao eixo
  const BZ = 0.16; // à frente do eixo (que vai até 13 cm)
  const HX = 0.2; // a alça, no travessão
  let bolt: THREE.Mesh | null = null;
  if (hasBolt) {
    // a alça (anda com o travessão): sai da frente do travessão, desce e volta por baixo da barra
    beamParts.push(part(new THREE.BoxGeometry(0.045, 0.02, 0.17), M.iron, HX, -0.045, 0.12));
    beamParts.push(part(new THREE.BoxGeometry(0.045, 0.11, 0.02), M.iron, HX, -0.085, 0.205));
    beamParts.push(part(new THREE.BoxGeometry(0.045, 0.02, 0.09), M.iron, HX, -0.13, 0.165));
    // o passador (parado, preso no garfo)
    iron(0.05, 0.12, 0.02, M.ironDark, 0, PIV + BY, BZ + 0.045);
    iron(0.05, 0.02, 0.1, M.ironDark, 0, PIV + BY - 0.045, BZ);
    // a barra e o puxador (uma malha só)
    const bg = mergeGeometries([
      new THREE.BoxGeometry(0.5, 0.065, 0.06).toNonIndexed(),
      new THREE.BoxGeometry(0.035, 0.035, 0.09).translate(-0.235, 0, 0.06).toNonIndexed(),
      new THREE.BoxGeometry(0.06, 0.06, 0.03).translate(-0.235, 0, 0.11).toNonIndexed(),
    ])!;
    bolt = new THREE.Mesh(bg, SM.bolt);
    bolt.castShadow = true;
    bolt.userData.noCollide = true; // (a 1,5 m, junto do eixo: ninguém chega lá, e o dado bate antes no poste)
    kit.group.add(bolt);
  }
  bakeParts(beam, beamParts, { noCollide: true });
  const pans: THREE.Group[] = [];
  const panBoxes: Box[] = [];
  const plaqueBoxes: Box[] = [];
  // os pesos: o GRANDE é o dobro do PEQUENO na altura e quase na largura (no celular, a 3 m, eles precisam ser outra coisa, não "um pouco maior")
  const PW = 0.15;
  const PH = 0.13;
  const GW = 0.24;
  const GH = 0.27;
  const GAPW = 0.035;
  const AP_H = 0.26; // o avental do prato (a plaqueta de MAIS e MENOS)
  const stops: import('./inscription').Inscription[] = [];
  const seed = o.seed ?? 300;
  kit.group.updateMatrixWorld(true);
  for (const sd of [-1, 1] as const) {
    const pg = new THREE.Group();
    pg.position.set(sd * A, PAN_Y, 0);
    g.add(pg);
    pg.updateMatrixWorld(true);
    // a bandeja de FERRO (escura) com a borda clara: as pedras claras saltam dela, e o prato lê como prato de balança, não como laje
    const solidParts: THREE.Mesh[] = [part(new THREE.BoxGeometry(2 * TW, 0.06, 2 * TD), M.ironDark, 0, -0.03, 0)];
    for (const [w, d, x, z] of [[2 * TW, 0.04, 0, TD - 0.02], [2 * TW, 0.04, 0, -TD + 0.02], [0.04, 2 * TD, TW - 0.02, 0], [0.04, 2 * TD, -TW + 0.02, 0]] as const)
      solidParts.push(part(new THREE.BoxGeometry(w, 0.05, d), M.iron, x, 0.025, z));
    // (cenógrafo) o AVENTAL: uma plaqueta de pedra pendurada na frente do prato, onde MAIS e MENOS ficam talhados. Antes eles moravam no batente,
    // a 31 cm do chão, e caíam no rodapé da tela a 4 m; aqui ficam a ~60 cm e ANDAM COM O PRATO: a palavra está no prato de que ela fala
    solidParts.push(part(new THREE.BoxGeometry(2 * TW - 0.04, AP_H, 0.035), M.dressed, 0, -0.06 - AP_H / 2, TD + 0.0175));
    // o cabide: quatro varas dos cantos da bandeja até o gancho da ponta do travessão
    const rods: THREE.Mesh[] = [];
    const apex = new THREE.Vector3(0, PIV - PAN_Y - 0.08, 0);
    // (cenógrafo, §247) o ESTRIBO: nos pratos em que uma coisa PENDE de um gancho no meio (o capítulo 4), as quatro varas que se juntam no meio
    // atravessavam a pedra pendurada. O estribo são dois montantes de ferro, no meio da frente e no meio de trás da bandeja, e a travessa em cima,
    // presa à ponta do travessão: por dentro dele fica o vão livre onde a pedra pende
    if (o.estribo) {
      const zb = TD - 0.035;
      for (const sz of [-1, 1]) {
        rods.push(part(new THREE.BoxGeometry(0.035, apex.y + 0.01, 0.025), M.ironDark, 0, apex.y / 2 + 0.005, sz * zb));
        rods.push(part(new THREE.BoxGeometry(0.06, 0.03, 0.05), M.iron, 0, 0.015, sz * zb)); // (o pé do montante, rebitado na borda)
      }
      rods.push(part(new THREE.BoxGeometry(0.045, 0.035, 2 * zb + 0.035), M.ironDark, 0, apex.y + 0.01, 0)); // a travessa
      rods.push(part(new THREE.BoxGeometry(0.03, 0.06, 0.03), M.iron, 0, apex.y + 0.045, 0)); // (o elo até a argola do travessão)
    }
    for (const [cx, cz] of o.estribo ? [] : [[TW - 0.04, TD - 0.04], [-TW + 0.04, TD - 0.04], [TW - 0.04, -TD + 0.04], [-TW + 0.04, -TD + 0.04]]) {
      const a = new THREE.Vector3(cx, 0.02, cz);
      const d = apex.clone().sub(a);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, d.length(), 4), M.ironDark);
      rod.position.copy(a).addScaledVector(d, 0.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      rods.push(rod);
    }
    // as pedras presas (na metade de trás), cada uma com a SAPATA de ferro no pé, chumbada na bandeja (presa). (A cinta de antes, no meio da
    // pedra, e a tira que descia pela frente desenhavam uma cruz na face: o GRANDE lia como quatro pedrinhas, e uma cinta só, no meio, faria
    // dele dois pequenos empilhados. A face da frente fica lisa: uma pedra é um bloco.)
    const list = sd < 0 ? o.left : o.right;
    const ws = list.map((m) => (m === 'G' ? GW : PW));
    const tot = ws.reduce((a, b) => a + b, 0) + GAPW * (ws.length - 1);
    let cx = -tot / 2;
    list.forEach((m, i) => {
      const w = ws[i];
      const h = m === 'G' ? GH : PH;
      const sx = cx + w / 2;
      cx += w + GAPW;
      solidParts.push(part(new THREE.BoxGeometry(w, h, w), SM.weight, sx, h / 2, -TD / 2));
      solidParts.push(part(new THREE.BoxGeometry(w + 0.03, 0.035, w + 0.03), M.iron, sx, 0.0175, -TD / 2));
      for (const ex of [-1, 1]) solidParts.push(part(new THREE.BoxGeometry(0.035, 0.07, 0.05), M.ironDark, sx + ex * (w / 2 + 0.012), 0.05, -TD / 2)); // (as orelhas da sapata, dos lados)
    });
    bakeParts(pg, solidParts, { surfaces: kit.surfaces }); // (a mira pousa o dado na bandeja; o giz risca)
    bakeParts(pg, rods, { noCollide: true }); // (varas finas por cima do prato: o dado pousa na bandeja)
    // MAIS e MENOS no avental (talhados com a moldura, como antes); os painéis passam para o grupo do prato e andam com ele (a luz dourada de
    // quando acendem nasce no mesmo grupo: firefx.ts usa o pai da palavra)
    const ins = kit.inscribe({ words: ['mais', 'menos'], x: o.x + sd * A, y: y + PAN_Y - 0.06 - AP_H / 2, z: o.z + TD + 0.037, nx: 0, nz: 1, size: 0.17, age: 0.15, seed: seed + (sd < 0 ? 1 : 2), frame: true });
    for (const p of ins.panels) pg.attach(p.mesh);
    stops.push(ins);
    pans.push(pg);
    panBoxes.push(box(o.x + sd * A - TW, y + PAN_Y - 0.06, o.z - TD, o.x + sd * A + TW, y + PAN_Y, o.z + TD));
    plaqueBoxes.push(box(o.x + sd * A - TW + 0.02, y + PAN_Y - 0.06 - AP_H, o.z + TD, o.x + sd * A + TW - 0.02, y + PAN_Y - 0.06, o.z + TD + 0.035));
  }
  // as pedras presas e a bandeja: o dado bate nelas (a caixa das pedras anda com o prato)
  const stoneBoxes: { b: Box; sd: number; h: number }[] = [];
  for (const sd of [-1, 1] as const) {
    const list = sd < 0 ? o.left : o.right;
    if (!list.length) continue;
    const h = Math.max(...list.map((m) => (m === 'G' ? GH : PH)));
    stoneBoxes.push({ b: box(o.x + sd * A - TW, y + PAN_Y, o.z - TD + 0.02, o.x + sd * A + TW, y + PAN_Y + h, o.z - 0.02), sd, h });
  }
  // ── as palavras: IGUAL na cartela do poste (MAIS e MENOS já estão nos aventais dos pratos) ──
  const igual = kit.inscribe({ words: ['igual'], x: o.x, y: y + IG_Y, z: o.z + 0.173, nx: 0, nz: 1, size: 0.24, age: 0.15, seed, frame: true });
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
  // (§243) o eco do Peso parado numa bandeja (o mesmo teste do dado, no ponto do eco)
  const ecoSide = (): -1 | 0 | 1 => {
    const e = ctx.eco;
    if (!e.here || e.face !== 2) return 0;
    for (const sd of [-1, 1] as const) {
      const b = panBoxes[sd < 0 ? 0 : 1];
      const p = e.pos;
      if (p.x > b.min.x - 0.1 && p.x < b.max.x + 0.1 && p.z > b.min.z - 0.1 && p.z < b.max.z + 0.1 && p.y < b.max.y + R + 0.32 && p.y > b.max.y - 0.12) return sd;
    }
    return 0;
  };
  const mass = (sd: -1 | 1) => massOf(sd < 0 ? o.left : o.right) + (dieSide() === sd && ctx.die.state === 'rest' && ctx.die.face === 2 ? 2 : 0) + (ecoSide() === sd ? 2 : 0) + (o.carga?.(sd) ?? 0);
  const target = (): -1 | 0 | 1 => Math.sign(mass(1) - mass(-1)) as -1 | 0 | 1;
  const sockets = [{ x: o.x + A, y: y + PAN_Y, z: o.z + TD / 2, r: TW + 0.05, face: 2 as const }]; // (§184: prato, de Peso)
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
    for (let i = 0; i < 2; i++) {
      const pb = plaqueBoxes[i];
      const yy = PAN_Y - (i ? 1 : -1) * dy;
      pb.min.y = y + yy - 0.06 - AP_H;
      pb.max.y = y + yy - 0.06;
    }
    sockets[0].y = y + PAN_Y - dy;
    // o ferrolho: dentro (travada), a barra atravessa a alça; fora, ela correu 26 cm para a esquerda
    if (bolt) bolt.position.set(o.x + 0.03 - 0.26 * pinK, y + PIV + BY, o.z + BZ);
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
      ctx.sfx('plateUp'); // (o ferro do ferrolho correndo)
    },
    lock() {
      returning = true;
    },
    boxes: [...panBoxes, ...stoneBoxes.map((s) => s.b), ...plaqueBoxes],
    rects,
    sockets,
    words: { igual, stops },
    update(dt) {
      // o dado parado no prato: com outra face, "Leve demais" (uma vez por pouso)
      const ds = dieSide();
      if (ds && ctx.die.state === 'rest' && ctx.die.face !== 2 && !lightTold) {
        lightTold = true;
        if (!DURO) ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado pesa no prato.', 'Only the heavy die weighs on the pan.', 'Solo el dado pesado pesa en el platillo.'), '#d9a066');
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
      // (cenógrafo) APAGADA a palavra da balança reflete só metade da luz: a cal dela, perto de uma chama, pegava o laranja e lia como acesa. A
      // cal continua à vista no escuro (o brilho dela é o da Casa, `setGlow`); ACESA, ela volta à cor cheia e a luz dourada corre por cima
      const lit = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, on: boolean) => {
        p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6);
        p.mat.color.setScalar(0.5 + 0.5 * p.fire);
      };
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
      for (const p of [igual.panels[0], ...stops.flatMap((s) => s.panels)]) {
        p.fire = 0;
        p.mat.color.setScalar(0.5);
      }
    },
  };
  return self;
}
