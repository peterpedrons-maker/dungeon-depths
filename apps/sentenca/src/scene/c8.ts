// A CONSTELAÇÃO C8 (capítulo 2, s11 O Mirante dos Pesos; a gema 2 do capítulo; docs/cap2/puzzles.md §3.2; `tools/verify_c2_constelacoes.mjs`).
// SÓ A REGRA. A sala (o cenógrafo, `rooms/c2mirante.ts`) faz o desenho das pedras, das barras e das cordas, o chão da lousa e a pista, e entrega o
// GANCHO `C8Hook` (abaixo). Este módulo decide: as nove PLACAS (as do motor, `makePlate`), quais cordas queimam, as pedras caindo, o que a Casa lê
// (as placas afundadas e os riscos de giz no chão), a Casa repondo as pedras, o braseiro que sobe das rachaduras frias (`makeRiser`) e o nicho da
// gema (`makeGemNiche`).
//
// A REGRA (a das constelações, PUZZLES_PROPOSTAS.md §3, e a do capítulo 2, §3c; a da Lousa de Pedra, s5, e a da Lousa de Giz, s13):
//   - uma lousa VELHA de placas 3×3 no chão; placa afundada = PONTO; afunda com pedra ou com o dado de Peso parados nela (gente não afunda placa);
//   - em cima de CADA placa pende uma coisa só: uma pedra sozinha ou uma ponta de uma barra de ferro com duas pedras (uma corda, um olhal). O dado de
//     Fogo queima a corda e o que ela segura cai e fica. Os grupos: as barras 0-1, 3-4 e 6-7 e as pedras sozinhas 2, 5 e 8 (`C8_GEO.grupos`);
//   - o dado de Peso numa placa LIVRE é o último ponto (a regra da s5: para acender, o dado tem de estar na mão, então ele entra por último);
//   - um RISCO DE GIZ no chão, de uma placa a outra, é a LINHA do glifo (a regra da s13): a Casa lê o chão entre as placas, vão por vão;
//   - a Casa lê enquanto o dado de Peso descansa numa placa livre: exatamente os pontos e as linhas de CONTAR (pontos 0, 1, 5, 6, 7; linhas 0-6 e
//     1-7, que passam por cima das placas 3 e 4, que ficam EM CIMA). Certo: o braseiro sobe ao lado da lousa; acendê-lo (Fogo) abre o nicho;
//   - errado: nada acontece (área livre, sem escuro). Quando o dado de Peso sai de uma placa sem a Casa ter lido, ela puxa as pedras caídas de volta
//     pelas cordas (~4 s): é o jeito de desfazer. O giz é do jogador: fica até ele apagar.
// A PISTA (da sala): no parapeito, riscos de giz de quem contava: duas barras e um ponto, na disposição do glifo, de onde se vê a lousa inteira.
// Solução: queimar a barra 0-1 e a barra 6-7; o dado de Peso na placa 5 (embaixo da pedra sozinha, que NÃO se queima); riscar com o giz, no chão,
// de 0 a 6 e de 1 a 7 (por cima das placas 3 e 4). A ordem do giz é livre; o dado entra depois das pedras.
import * as THREE from 'three';
import type { Kit } from './kit';
import type { Box, Ctx, Interactable, Rect } from './types';
import type { Batch } from './peso';
import { glyphPattern, makeGemNiche, makeRiser } from './firegrid';
import { makePlate, type Plate } from './pesoFisica';
import { shotGate } from './rooms/shell';
import { T } from '../i18n';

// ── A GEOMETRIA DA LOUSA (o verificador lê este bloco: NÃO mude um sem rodar `node tools/verify_c2_constelacoes.mjs`) ──
// Alturas acima do chão da lousa (`C8Hook.floorY`); distâncias em metros.
//   passo: de uma placa à outra · meia: a meia largura da placa (0,9 m de placa, 0,9 m de chão entre duas: o risco de giz se lê)
//   pendura: o pé das pedras penduradas (o jogador passa por baixo; o olho a 1,6) · pedra: a pedra (lado e altura) · barra: a barra das duplas
//   corda: onde as cordas se prendem em cima (a trave ou o teto) · hit: o dado de Fogo a menos disto da corda a queima (o da s5)
//   queima: a corda queimando até soltar · grupos: as cordas (uma pedra sozinha ou uma barra com duas), na ordem de `setGroup`
//   giz: lat = quanto o risco pode fugir da reta (m); orto/diag = onde a Casa olha em cada vão (0 = a borda de uma placa, 1 = a da outra; nas
//   diagonais, o meio fica de fora: as duas diagonais de um canto se cruzam ali)
//   repoe: espera = depois de o dado sair da placa, quanto a Casa espera; sobe = a velocidade das pedras subindo (m/s)
// prettier-ignore
export const C8_GEO = {"passo":1.8,"meia":0.45,"pendura":2.3,"pedra":{"w":0.44,"h":0.3},"barra":0.08,"corda":4.2,"hit":0.24,"queima":0.8,"grupos":[[0,1],[3,4],[6,7],[2],[5],[8]],"giz":{"lat":0.28,"orto":[0.2,0.35,0.5,0.65,0.8],"diag":[0.15,0.3,0.7,0.85]},"repoe":{"espera":1.0,"sobe":0.9}}; // fim do C8_GEO

export type C8GroupState = 'hang' | 'burn' | 'fall' | 'down' | 'up';
// O GANCHO que a sala entrega. Coordenadas LOCAIS da sala.
export interface C8Hook {
  // (x, z) do meio da placa i. A fileira 0-1-2 é a de LÁ (a mais longe de quem olha do parapeito, onde está a pista); a coluna 0-3-6 é a da
  // esquerda de quem olha de lá. A grade é alinhada aos eixos da sala, com o passo de `C8_GEO.passo` (o módulo confere no modo de desenvolvimento)
  cell(i: number): [number, number];
  floorY: number; // o chão da lousa (o alto das placas fica 7 cm acima)
  // onde as cordas se prendem em cima, acima de `floorY` (a trave ou o teto; padrão `C8_GEO.corda`, 4,2). Pode ser mais alto (o pátio da lousa tem
  // 6,95 m): a corda queima em toda a altura que se vê. Mais baixo, não: o verificador prova o alcance com a corda até 4,2
  ropeTop?: number;
  // O DESENHO de cada grupo (na ordem de `C8_GEO.grupos`): a sala faz as pedras, a barra, o olhal e a corda, e o módulo diz a cada quadro:
  //   state: 'hang' pendurado · 'burn' a corda pegando fogo (burn 0..1; a chama no olhal) · 'fall' caindo · 'down' no chão · 'up' a Casa puxando
  //   de volta (a corda inteira de novo, encurtando); drop = quanto o grupo desceu desde pendurado (m; no chão, `pendura` - 7 cm + o que a placa
  //   afundou); aimed = a mira de Fogo está nesta corda (clarear)
  // A corda de uma pedra sozinha fica em cima do meio da placa; a de uma barra, no meio entre as duas placas, saindo do alto da barra.
  setGroup(k: number, s: { state: C8GroupState; drop: number; burn: number; aimed: boolean }): void;
  // o chão da lousa ENTRE as placas, onde o giz risca e a Casa lê (as malhas têm de estar em `Room.surfaces`; podem cobrir também o chão
  // embaixo das placas: o módulo só olha os vãos)
  chalkFloor: THREE.Object3D[];
  riserAt: [number, number]; // (x, z) das rachaduras frias, FORA da grade (o 4 é casa da lousa), no chão da lousa
  nicheAt: [number, number, number, number, number]; // (x, y, z, nx, nz) do nicho da gema
  batch?: Batch; // o lote da sala para a moldura e o fundo das placas (então o `makeC8` vem ANTES do `B.flush`)
}
export interface C8 {
  plates: Plate[]; // as nove placas (a sala não as desenha)
  readonly raised: boolean; // a Casa leu (o braseiro subiu)
  bonus(): boolean; // a gema foi pega
  holdsDie(): boolean; // o dado de Peso numa placa: fica (a sala usa ESTE no `holdsDie`)
  // a mira de Fogo e a ajuda de mira das cordas: a sala chama estes no `Room.fireAim`/`Room.fireNear` (e junta com os dela, se tiver)
  fireAim(o: THREE.Vector3, d: THREE.Vector3): THREE.Vector3 | null;
  fireNear(p: THREE.Vector3, r: number): THREE.Vector3 | null;
  probe(p: THREE.Vector3): void; // o dado em voo, a cada passo da física: a sala chama no `clampDie` (a poucos quadros por segundo ele pula a corda)
  boxes: Box[]; // as pedras caídas, as placas e o braseiro que sobe (andam): entram em `Room.boxes`
  rects(): Rect[]; // as pedras caídas e o braseiro em pé
  interactables: Interactable[]; // o nicho
  update(dt: number, t: number): void;
  reset(): void;
}

// os vãos da grade, de placa vizinha a placa vizinha (12 retos e 8 diagonais): a Casa lê um risco de giz vão por vão
const RC = (i: number) => [i % 3, Math.floor(i / 3)] as const;
export const C8_GAPS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let a = 0; a < 9; a++)
    for (let b = a + 1; b < 9; b++) {
      const [ca, ra] = RC(a);
      const [cb, rb] = RC(b);
      if (Math.max(Math.abs(ca - cb), Math.abs(ra - rb)) === 1) out.push([a, b]);
    }
  return out;
})();
const gapKey = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
// uma linha do glifo (a-b, reta ou diagonal, de uma ou duas casas) nos vãos que ela cruza
export function unitGaps(a: number, b: number): string[] {
  const [ca, ra] = RC(a);
  const [cb, rb] = RC(b);
  const n = Math.max(Math.abs(cb - ca), Math.abs(rb - ra));
  const out: string[] = [];
  for (let s = 0; s < n; s++) {
    const p = ca + ((cb - ca) / n) * s + 3 * (ra + ((rb - ra) / n) * s);
    const q = ca + ((cb - ca) / n) * (s + 1) + 3 * (ra + ((rb - ra) / n) * (s + 1));
    out.push(gapKey(p, q));
  }
  return out;
}

export function makeC8(kit: Kit, ctx: Ctx, hook: C8Hook, o: { gem?: string } = {}): C8 {
  const G = C8_GEO;
  const Y = hook.floorY;
  const P = G.passo;
  // a grade: o meio (a placa 4) e as direções da coluna (para a direita) e da fileira (para quem olha do parapeito)
  const [mx, mz] = hook.cell(4);
  const ax = [(hook.cell(5)[0] - mx) / P, (hook.cell(5)[1] - mz) / P];
  const ay = [(hook.cell(7)[0] - mx) / P, (hook.cell(7)[1] - mz) / P];
  const at = (c: number, r: number): [number, number] => [mx + (c - 1) * P * ax[0] + (r - 1) * P * ay[0], mz + (c - 1) * P * ax[1] + (r - 1) * P * ay[1]];
  if (import.meta.env.DEV) {
    const bad = [0, 1, 2, 3, 4, 5, 6, 7, 8].some((i) => {
      const [x, z] = hook.cell(i);
      const [ex, ez] = at(...RC(i));
      return Math.hypot(x - ex, z - ez) > 0.01;
    });
    const axis = Math.abs(Math.abs(ax[0]) + Math.abs(ax[1]) - 1) > 0.01 || Math.abs(ax[0] * ax[1]) > 0.01;
    if (bad || axis) console.warn('C8: a grade tem de ser 3×3, alinhada aos eixos da sala, com o passo de C8_GEO.passo'); // i18n-ok
  }

  // ── as placas (as do motor) ──
  const stoneOn = new Array(9).fill(false);
  const plates = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const [x, z] = hook.cell(i);
    return makePlate(kit, ctx, { x, z, y: Y, half: G.meia, load: () => stoneOn[i], quiet: () => ctx.die.face === 3 && ctx.die.thrown, batch: hook.batch });
  });

  // ── os grupos pendurados ──
  interface Gr {
    k: number;
    cells: number[];
    rx: number;
    rz: number;
    yTop: number; // de onde a corda sai, pendurado
    state: C8GroupState;
    t: number;
    drop: number;
    vy: number;
    boxes: { b: Box; y0: number; y1: number }[]; // (alturas acima do pé da pedra)
    rects: Rect[];
  }
  const W2 = G.pedra.w / 2;
  const grupos: Gr[] = G.grupos.map((cells, k) => {
    const cs = cells.map((i) => hook.cell(i));
    const rx = cs.reduce((s, c) => s + c[0], 0) / cs.length;
    const rz = cs.reduce((s, c) => s + c[1], 0) / cs.length;
    const bar = cells.length > 1;
    const boxes: Gr['boxes'] = cs.map(([x, z]) => ({ b: { min: new THREE.Vector3(x - W2, -50, z - W2), max: new THREE.Vector3(x + W2, -50, z + W2) }, y0: 0, y1: G.pedra.h }));
    const rects: Rect[] = cs.map(([x, z]) => [x - W2, z - W2, x + W2, z + W2]);
    if (bar) {
      const [x0, x1] = [Math.min(cs[0][0], cs[1][0]), Math.max(cs[0][0], cs[1][0])];
      const [z0, z1] = [Math.min(cs[0][1], cs[1][1]), Math.max(cs[0][1], cs[1][1])];
      boxes.push({ b: { min: new THREE.Vector3(x0 - 0.05, -50, z0 - 0.05), max: new THREE.Vector3(x1 + 0.05, -50, z1 + 0.05) }, y0: G.pedra.h, y1: G.pedra.h + G.barra });
    }
    return { k, cells, rx, rz, yTop: Y + G.pendura + G.pedra.h + (bar ? G.barra : 0), state: 'hang', t: 0, drop: 0, vy: 0, boxes, rects };
  });
  const FLOOR_DROP = (gr: Gr) => G.pendura - 0.07 + 0.07 * plates[gr.cells[0]].k; // (no chão: a pedra acompanha a placa que ela afundou)
  const ropeTop = Y + Math.max(G.corda, hook.ropeTop ?? G.corda);
  const ropeHit = (gr: Gr, p: THREE.Vector3) => gr.state === 'hang' && Math.hypot(p.x - gr.rx, p.z - gr.rz) < G.hit && p.y > gr.yTop - 0.3 && p.y < ropeTop;
  const hang = (gr: Gr) => {
    gr.state = 'hang';
    gr.t = gr.drop = gr.vy = 0;
    for (const i of gr.cells) stoneOn[i] = false;
  };
  grupos.forEach(hang);

  // ── o giz: os vãos riscados (a Casa olha uns pontos em cada vão; um risco que passa a menos de `lat` de todos eles conta) ──
  const hu = G.meia / P;
  const samples = C8_GAPS.map(([a, b]) => {
    const [ca, ra] = RC(a);
    const [cb, rb] = RC(b);
    const diag = ca !== cb && ra !== rb;
    return { key: gapKey(a, b), pts: (diag ? G.giz.diag : G.giz.orto).map((s) => at(ca + (cb - ca) * (hu + (1 - 2 * hu) * s), ra + (rb - ra) * (hu + (1 - 2 * hu) * s))) };
  });
  let gazRev = -1;
  let drawn = new Set<string>();
  const readChalk = () => {
    if (ctx.chalk.revision === gazRev) return drawn;
    gazRev = ctx.chalk.revision;
    const dots = hook.chalkFloor.flatMap((m) => ctx.chalk.dotsOn(m)).filter((d) => Math.abs(d.y - Y) < 0.12);
    const L2 = G.giz.lat * G.giz.lat;
    drawn = new Set(samples.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d.x - x) ** 2 + (d.z - z) ** 2 < L2))).map((g) => g.key));
    return drawn;
  };
  const ALVO = glyphPattern('contar');
  const ALVO_GAPS = ALVO.l.flatMap((l) => unitGaps(...(l.split('-').map(Number) as [number, number]))).sort().join();

  // ── o sinal: o braseiro que sobe e o nicho ──
  const riser = makeRiser(kit, ctx, hook.riserAt[0], hook.riserAt[1], 1, Y);
  let bonus = false;
  const niche = makeGemNiche(kit, ctx, ...hook.nicheAt, () => (bonus = true), o.gem ?? 'c8');
  let raised = false;
  let readT = 0;

  // ── o dado ──
  const gate = shotGate(ctx.die);
  let clock = 0;
  let prevState = ctx.die.state;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1; // o arremesso mirou esta corda: só ela queima neste voo
  let sank = false; // o dado de Peso estava parado numa placa
  let resetT = -1;
  const dieCell = () => {
    const d = ctx.die;
    if (d.face !== 2 || d.state !== 'rest') return -1;
    return plates.findIndex((p, i) => !stoneOn[i] && p.holds() && p.down);
  };
  const burn = (gr: Gr) => {
    gr.state = 'burn';
    gr.t = 0;
    ctx.sfx('ignite', `c8-${gr.k}`);
  };
  const probe = (p: THREE.Vector3) => {
    const d = ctx.die;
    if (d.face !== 3 || (d.state !== 'flying' && d.state !== 'rest') || !gate.ready()) return;
    for (const gr of grupos) {
      if (!ropeHit(gr, p)) continue;
      if (lock >= 0 && lock !== gr.k) continue;
      if (!gate.take()) return;
      burn(gr);
      return;
    }
  };

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__c8 = () => ({
      grupos: grupos.map((g) => `${g.cells.join('-')}:${g.state}`),
      down: plates.map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0),
      stones: stoneOn.map((v, i) => (v ? i : -1)).filter((i) => i >= 0),
      die: dieCell(),
      giz: [...readChalk()].sort(),
      alvo: { p: ALVO.p, giz: ALVO_GAPS },
      raised,
      riser: +riser.k.toFixed(2),
      bonus,
      lock,
    });
    // (testes) onde ficam as coisas, para mirar de verdade; e queimar a corda k como se o dado de Fogo passasse nela
    (globalThis as Record<string, unknown>).__c8at = { cell: (i: number) => hook.cell(i), rope: (k: number) => [grupos[k].rx, grupos[k].yTop + 0.3, grupos[k].rz], gap: (a: number, b: number) => samples.find((s) => s.key === gapKey(a, b))?.pts, floorY: Y, riser: hook.riserAt, niche: hook.nicheAt };
    (globalThis as Record<string, unknown>).__c8burn = (k: number) => grupos[k]?.state === 'hang' && burn(grupos[k]);
  }

  const setBoxes = (gr: Gr) => {
    const on = gr.state === 'down' || (gr.state === 'fall' && gr.drop > G.pendura - 0.5);
    const foot = Y + G.pendura - gr.drop;
    for (const x of gr.boxes) {
      x.b.min.y = on ? foot + x.y0 : -50;
      x.b.max.y = on ? foot + x.y1 : -50;
    }
  };

  return {
    plates,
    get raised() {
      return raised;
    },
    bonus: () => bonus,
    holdsDie: () => ctx.die.face === 2 && plates.some((p) => p.holds()),
    fireAim(o, d) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = d.x * d.x + d.z * d.z;
      if (hh > 1e-6)
        for (const gr of grupos) {
          if (gr.state !== 'hang') continue;
          const tt = ((gr.rx - o.x) * d.x + (gr.rz - o.z) * d.z) / hh;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + d.x * tt - gr.rx, o.z + d.z * tt - gr.rz);
          const py = o.y + d.y * tt;
          if (lat > 0.2 || py < gr.yTop - 0.25 || py > ropeTop) continue;
          if (tt < bt) {
            bt = tt;
            bi = gr.k;
            // (o alvo é o PÉ da corda, logo acima do olhal, onde quer que a mira esteja nela: o arco baixo do motor, `arcTo`, alcança um ponto
            // mais baixo de mais longe; mirando no meio da corda a 3 m dela, o arco não chegava e o dado saía reto, por baixo da corda)
            best = new THREE.Vector3(gr.rx, gr.yTop + 0.06, gr.rz);
          }
        }
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      for (const gr of grupos) {
        if (gr.state !== 'hang' || (lock >= 0 && lock !== gr.k)) continue;
        const q = new THREE.Vector3(gr.rx, Math.max(gr.yTop + 0.06, Math.min(ropeTop - 0.1, p.y)), gr.rz);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      }
      return best;
    },
    probe,
    boxes: [...grupos.flatMap((g) => g.boxes.map((x) => x.b)), ...plates.flatMap((p) => p.boxes), ...riser.boxes],
    rects: () => {
      const out: Rect[] = [];
      for (const gr of grupos) if (gr.state === 'down') for (const r of gr.rects) out.push([r[0], r[1], r[2], r[3], Y + G.pendura - gr.drop + G.pedra.h]);
      const r = riser.rect();
      if (r) out.push(r);
      return out;
    },
    interactables: [niche.interactable],
    update(dt, t) {
      clock += dt;
      gate.tick();
      const d = ctx.die;
      if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
      if (d.state === 'hand') lock = -1;
      prevState = d.state;
      probe(d.pos);
      // as cordas queimando, as pedras caindo e a Casa puxando de volta
      for (const gr of grupos) {
        if (gr.state === 'burn') {
          if (!ctx.paused()) gr.t += dt; // (a corda só solta depois da cena do dado queimando)
          if (gr.t >= G.queima) {
            gr.state = 'fall';
            gr.vy = 0;
          }
        } else if (gr.state === 'fall') {
          gr.vy += 14 * dt;
          gr.drop += gr.vy * dt;
          if (gr.drop >= FLOOR_DROP(gr)) {
            gr.drop = FLOOR_DROP(gr);
            gr.state = 'down';
            for (const i of gr.cells) stoneOn[i] = true;
            ctx.sfx('plate');
          }
        } else if (gr.state === 'down') gr.drop = FLOOR_DROP(gr);
        else if (gr.state === 'up') {
          gr.drop -= G.repoe.sobe * dt;
          if (gr.drop <= 0) {
            hang(gr);
            ctx.sfx('liftStop');
          }
        }
        setBoxes(gr);
      }
      for (const p of plates) p.update(dt);
      // o dado de Peso saiu de uma placa sem a Casa ler: ela repõe as pedras caídas
      const now = !raised && d.face === 2 && (d.state === 'rest' || d.state === 'placing') && plates.some((p) => p.holds());
      if (sank && !now && !raised) resetT = G.repoe.espera;
      sank = now;
      if (resetT >= 0 && !ctx.paused()) {
        resetT -= dt;
        if (resetT < 0 && grupos.some((g) => g.state === 'down')) {
          ctx.sfx('chainRun');
          for (const gr of grupos)
            if (gr.state === 'down') {
              gr.state = 'up';
              for (const i of gr.cells) stoneOn[i] = false;
            }
        }
      }
      // a leitura: o dado de Peso numa placa livre, nada caindo, os pontos e os riscos de CONTAR
      if (!raised) {
        const settled = grupos.every((g) => g.state === 'hang' || g.state === 'down');
        const pts = plates.map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0);
        const ok = settled && dieCell() >= 0 && pts.join() === ALVO.p.join() && [...readChalk()].sort().join() === ALVO_GAPS;
        readT = ok && !ctx.paused() ? readT + dt : ok ? readT : 0;
        if (readT > 0.6) {
          raised = true;
          riser.raise();
          ctx.caption(T('O chão se abriu', 'The floor opened', 'El suelo se abrió'), T('O peso e o giz escreveram alguma coisa.', 'The weight and the chalk wrote something.', 'El peso y la tiza escribieron algo.'), '#7ad8ff');
        }
      }
      riser.update(dt, t);
      if (riser.k >= 1 && !riser.brazier.lit && riser.brazier.touched()) {
        riser.brazier.light(true, true);
        ctx.sfx('ignite', 'c8-risen');
        niche.open();
      }
      niche.update(dt, t);
      // o desenho
      const aimed = aimIdx;
      aimIdx = -1;
      for (const gr of grupos) hook.setGroup(gr.k, { state: gr.state, drop: gr.drop, burn: gr.state === 'burn' ? Math.min(1, gr.t / G.queima) : gr.state === 'hang' || gr.state === 'up' ? 0 : 1, aimed: gr.state === 'hang' && aimed === gr.k });
    },
    reset() {
      grupos.forEach((gr) => {
        hang(gr);
        setBoxes(gr);
        hook.setGroup(gr.k, { state: 'hang', drop: 0, burn: 0, aimed: false });
      });
      plates.forEach((p) => p.reset());
      raised = false;
      readT = 0;
      resetT = -1;
      sank = false;
      lock = -1;
      riser.reset();
      niche.reset();
    },
  };
}
