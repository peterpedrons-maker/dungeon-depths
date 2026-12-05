// A CONSTELAÇÃO C8 (capítulo 2, s11 O Mirante dos Pesos; a gema 2 do capítulo; DESIGN.md §156; `tools/verify_c2_constelacoes.mjs`).
// SÓ A REGRA. A sala (`rooms/c2mirante.ts`) faz o pátio, o chão da lousa, a pista (o parapeito polido, que a sala desenha e lê) e entrega o GANCHO
// `C8Hook` (abaixo). Este módulo faz: a LONA velha que cobre a lousa e queima, as nove placas que TRAVAM, o que a Casa lê (as placas afundadas e os
// riscos de giz no chão), o braseiro que sobe das rachaduras frias (`makeRiser`) e o nicho da gema (`makeGemNiche`).
//
// A REGRA (2ª versão, 30/11, pedido do Pedro: «as constelações são o segredo mais fundo do jogo»; a 1ª era a s13 sem a roda, com pedras em cordas):
//   - ESCONDIDA. No pátio não há máquina à vista: uma LONA velha, de lona grossa e empoeirada, cobre um retângulo do chão. Por baixo estão a lousa de
//     placas 3×3 e as rachaduras frias (o sinal das constelações). De cima, do mirante, a lona deixa ver nove quadrados em relevo (ela assenta nas
//     molduras das placas): é o único aviso. O Fogo queima pano (cap. 1: O Pano, os estandartes): a lona pega fogo onde o dado de Fogo a toca e a
//     queima corre em roda a partir dali. Coberta, nada responde: a lona segura o dado em cima das placas.
//   - A LOUSA QUE GUARDA. Não há pedra nenhuma para cair (o hábito da s5 e da s13: procurar cordas; não há). As placas desta lousa velha têm uma
//     LINGUETA: o dado de Peso pousado afunda a placa; recolhido o dado, ela FICA embaixo (a lingueta estala). Pousado de novo numa placa travada, a
//     lingueta solta: recolhido, a placa sobe. Com UM dado só se escrevem todos os pontos, um de cada vez: o dado é a pena, não o último ponto.
//   - O GIZ é a linha (a regra da s13): um risco de giz no chão, de uma placa à outra, vão por vão.
//   - A Casa lê o tempo todo, com a lona queimada: exatamente os pontos e as linhas de CONTAR (pontos 0, 1, 5, 6, 7; linhas 0-6 e 1-7, por cima
//     das placas 3 e 4, que ficam EM CIMA), como quem assistia via a lousa (a fileira 0-1-2 é a de lá, a coluna 0-3-6 a da esquerda de quem olha do
//     parapeito). Certo: o braseiro sobe das rachaduras; acendê-lo (Fogo) abre o nicho. Errado: nada (área livre, sem escuro).
// A PISTA (da sala): na capa do parapeito, onde quem assistia apoiava as mãos, a pedra está POLIDA (as mãos gastaram a capa). Polida porque alguém
// riscou ali, com a unha, as contas dele: duas barras e um ponto, e as mãos apagaram. Esfregado o giz (a lição da tábua gasta da s10, o Arquivo
// Alto), o risco talhado aparece ESCURO no meio do giz. Nenhum risco à vista na sala.
// Solução: queimar a lona (o dado de Fogo nela, de cima ou do pátio); esfregar o giz na capa polida do parapeito (CONTAR, de quem olha a lousa);
// com o dado de Peso, pousar e recolher nas placas 0, 1, 5, 6 e 7 (cada uma fica embaixo); riscar com o giz, no chão, de 0 a 6 e de 1 a 7 (por cima
// das placas 3 e 4). O braseiro sobe; o Fogo nele abre o nicho. A ordem dos pontos e do giz é livre.
import * as THREE from 'three';
import type { Kit } from './kit';
import type { Box, Ctx, Interactable, Rect } from './types';
import type { Batch } from './peso';
import { glyphPattern, makeGemNiche, makeRiser } from './firegrid';
import { makePlate, type Plate } from './pesoFisica';
import { T } from '../i18n';

// ── A GEOMETRIA DA LOUSA (o verificador lê este bloco: NÃO mude um sem rodar `node tools/verify_c2_constelacoes.mjs`) ──
//   passo: de uma placa à outra · meia: a meia largura da placa (0,9 m de placa, 0,9 m de chão entre duas: o risco de giz se lê)
//   giz: lat = quanto o risco pode fugir da reta (m); orto/diag = onde a Casa olha em cada vão (0 = a borda de uma placa, 1 = a da outra; nas
//   diagonais, o meio fica de fora: as duas diagonais de um canto se cruzam ali)
//   lona: alto = a lona sobre as molduras (m acima do chão da lousa); baixo = a lona no chão, entre as placas; frente = a velocidade da queima
//   (m/s, em roda a partir do toque); carvao = a faixa queimando atrás da frente (m); toque = o dado de Fogo a menos disto do chão, em cima da
//   lona, a acende
// prettier-ignore
export const C8_GEO = {"passo":1.8,"meia":0.45,"giz":{"lat":0.28,"orto":[0.2,0.35,0.5,0.65,0.8],"diag":[0.15,0.3,0.7,0.85]},"lona":{"alto":0.095,"baixo":0.03,"frente":0.85,"carvao":0.4,"toque":0.45}}; // fim do C8_GEO

// O GANCHO que a sala entrega. Coordenadas LOCAIS da sala.
export interface C8Hook {
  // (x, z) do meio da placa i. A fileira 0-1-2 é a de LÁ (a mais longe de quem olha do parapeito, onde está a pista); a coluna 0-3-6 é a da
  // esquerda de quem olha de lá. A grade é alinhada aos eixos da sala, com o passo de `C8_GEO.passo` (o módulo confere no modo de desenvolvimento)
  cell(i: number): [number, number];
  floorY: number; // o chão da lousa (o alto das placas fica 7 cm acima)
  // o chão da lousa ENTRE as placas, onde o giz risca e a Casa lê (as malhas têm de estar em `Room.surfaces`)
  chalkFloor: THREE.Object3D[];
  riserAt: [number, number]; // (x, z) das rachaduras frias, FORA da grade, no chão da lousa (embaixo da lona)
  nicheAt: [number, number, number, number, number]; // (x, y, z, nx, nz) do nicho da gema
  // o retângulo da LONA [x0, z0, x1, z1]: cobre as nove placas e as rachaduras, longe das paredes e da escada
  tarp: [number, number, number, number];
  batch?: Batch; // o lote da sala para a moldura e o fundo das placas (então o `makeC8` vem ANTES do `B.flush`)
}
export type C8Tarp = 'whole' | 'burning' | 'gone';
export interface C8 {
  plates: Plate[]; // as nove placas (a sala não as desenha)
  readonly raised: boolean; // a Casa leu (o braseiro subiu)
  readonly tarp: C8Tarp;
  bonus(): boolean; // a gema foi pega
  holdsDie(): boolean; // o dado de Peso numa placa (com a lona queimada): fica (a sala usa ESTE no `holdsDie`)
  probe(p: THREE.Vector3): void; // o dado em voo, a cada passo da física: a sala chama no `clampDie` (a lona pega fogo no toque)
  boxes: Box[]; // as placas, a lona (enquanto inteira) e o braseiro que sobe: entram em `Room.boxes`
  rects(): Rect[]; // o braseiro em pé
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

// ── A LONA: pano grosso de lona, cor de poeira, com remendos e dobras; o relevo das nove molduras fica na malha (a luz rasante, de cima, o mostra) ──
const TPX = 0.06; // (m por pixel da textura)
function tarpImage(w: number, d: number, seed: number) {
  const W = Math.max(8, Math.round(w / TPX));
  const H = Math.max(8, Math.round(d / TPX));
  const img = new ImageData(W, H);
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const patches: [number, number, number, number, number][] = [];
  for (let k = 0; k < 5; k++) patches.push([rnd() * W, rnd() * H, 3 + rnd() * 6, 3 + rnd() * 5, rnd() < 0.5 ? -14 : 10]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      // a trama (um pixel mais claro a cada três), a poeira em manchas grandes, as dobras na diagonal
      let v = 118 + ((x + y * 2) % 3 === 0 ? 7 : 0) + ((x * 3 + y) % 7 === 0 ? -6 : 0);
      v += 14 * Math.sin(x * 0.21 + y * 0.07 + seed) * Math.sin(y * 0.17 - x * 0.05);
      v += (rnd() - 0.5) * 10;
      for (const [px, py, pw, ph, dv] of patches) if (Math.abs(x - px) < pw && Math.abs(y - py) < ph) v += dv;
      const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (edge < 2) v -= 18; // (a bainha, mais escura)
      img.data[o] = v * 1.0;
      img.data[o + 1] = v * 0.93;
      img.data[o + 2] = v * 0.8;
      img.data[o + 3] = 255;
    }
  return img;
}

export function makeC8(kit: Kit, ctx: Ctx, hook: C8Hook, o: { gem?: string } = {}): C8 {
  const G = C8_GEO;
  const Y = hook.floorY;
  const P = G.passo;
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

  // ── a LONA ──
  const [tx0, tz0, tx1, tz1] = hook.tarp;
  const TW = tx1 - tx0;
  const TD = tz1 - tz0;
  const L = G.lona;
  // a altura da lona em (x, z): em cima das molduras das placas (e das placas), caindo até o chão entre elas, com a bainha no chão
  const tarpH = (x: number, z: number) => {
    let h = L.baixo;
    for (let i = 0; i < 9; i++) {
      const [cx, cz] = hook.cell(i);
      const dx = Math.max(0, Math.abs(x - cx) - (G.meia + 0.08));
      const dz = Math.max(0, Math.abs(z - cz) - (G.meia + 0.08));
      const dd = Math.hypot(dx, dz);
      h = Math.max(h, L.alto - Math.min(1, dd / 0.3) * (L.alto - L.baixo));
    }
    const e = Math.min(x - tx0, tx1 - x, z - tz0, tz1 - z);
    return e < 0.12 ? L.baixo * 0.4 + (h - L.baixo * 0.4) * Math.max(0, e / 0.12) : h;
  };
  const SEGX = Math.round(TW / 0.15);
  const SEGZ = Math.round(TD / 0.15);
  const tarpGeo = new THREE.PlaneGeometry(TW, TD, SEGX, SEGZ);
  tarpGeo.rotateX(-Math.PI / 2);
  {
    const pos = tarpGeo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k) + (tx0 + tx1) / 2;
      const z = pos.getZ(k) + (tz0 + tz1) / 2;
      pos.setY(k, tarpH(x, z));
    }
    tarpGeo.computeVertexNormals();
  }
  const orig = tarpImage(TW, TD, 9173);
  // a poeira assenta nos vales do pano, entre as molduras: do parapeito, os nove quadrados se leem pelo claro e escuro, não só pela luz rasante
  // (a pista de que há uma lousa embaixo; a arte final é do cenógrafo)
  for (let py = 0; py < orig.height; py++)
    for (let px = 0; px < orig.width; px++) {
      const k = (L.alto - tarpH(tx0 + (px + 0.5) * (TW / orig.width), tz0 + (py + 0.5) * (TD / orig.height))) / (L.alto - L.baixo);
      const o = (py * orig.width + px) * 4;
      const f = 1 - 0.22 * Math.max(0, Math.min(1, k));
      orig.data[o] *= f;
      orig.data[o + 1] *= f;
      orig.data[o + 2] *= f;
    }
  const tcv = document.createElement('canvas');
  tcv.width = orig.width;
  tcv.height = orig.height;
  const tg = tcv.getContext('2d')!;
  const work = new ImageData(orig.width, orig.height);
  const paint = () => {
    work.data.set(orig.data);
    tg.putImageData(work, 0, 0);
  };
  paint();
  const tarpTex = new THREE.CanvasTexture(tcv);
  tarpTex.magFilter = tarpTex.minFilter = THREE.NearestFilter;
  tarpTex.generateMipmaps = false;
  tarpTex.colorSpace = THREE.SRGBColorSpace;
  const tarpMat = new THREE.MeshLambertMaterial({ map: tarpTex, alphaTest: 0.5, side: THREE.DoubleSide });
  const tarpMesh = new THREE.Mesh(tarpGeo, tarpMat);
  tarpMesh.position.set((tx0 + tx1) / 2, Y, (tz0 + tz1) / 2);
  tarpMesh.receiveShadow = true;
  tarpMesh.userData.noCollide = true; // (pano no chão: o jogador anda por cima; o dado, na caixa `tarpBox`, enquanto ela está inteira)
  tarpMesh.userData.walkOver = true;
  kit.group.add(tarpMesh);
  // (inteira, a lona é superfície: a mira de posicionar e o giz batem nela, e não no chão escondido embaixo. Pegou fogo, ela some da mira e o giz
  // que estava nela some com ela. Ela fica SEMPRE em `kit.surfaces` e é o `raycast` dela que se cala: o motor tira uma cópia das superfícies das
  // salas ativas quando o jogador entra (`nearSurfaces`, engine/world.ts), e tirar a lona da lista no meio da sala não a tirava da mira)
  kit.surfaces.push(tarpMesh);
  const tarpBox: Box = { min: new THREE.Vector3(tx0, Y, tz0), max: new THREE.Vector3(tx1, Y + L.alto, tz1) };
  let tarp: C8Tarp = 'whole';
  tarpMesh.raycast = (r, out) => {
    if (tarp === 'whole') THREE.Mesh.prototype.raycast.call(tarpMesh, r, out);
  };
  let ign: [number, number] = [0, 0];
  let front = 0;
  let paintT = 0;
  const far = () => Math.max(...[[tx0, tz0], [tx1, tz0], [tx0, tz1], [tx1, tz1]].map(([x, z]) => Math.hypot(x - ign[0], z - ign[1])));
  // a queima: dentro da frente, o pano some (menos uma franja queimada na bainha); na faixa de trás da frente, carvão e brasa
  const burnPaint = () => {
    const W = orig.width;
    const H = orig.height;
    const d = work.data;
    for (let py = 0; py < H; py++)
      for (let px = 0; px < W; px++) {
        const x = tx0 + (px + 0.5) * TPX;
        const z = tz0 + (py + 0.5) * TPX;
        const dist = Math.hypot(x - ign[0], z - ign[1]);
        const o2 = (py * W + px) * 4;
        if (dist > front) continue;
        const edge = Math.min(px, py, W - 1 - px, H - 1 - py);
        const ash = (px * 7 + py * 13) % 11 === 0;
        if (dist < front - L.carvao && (edge > 1 || ash)) {
          d[o2 + 3] = edge > 1 && !((px * 5 + py * 3) % 23 === 0 && dist > front - L.carvao - 0.3) ? 0 : 255;
          d[o2] = d[o2 + 1] = d[o2 + 2] = 26;
          continue;
        }
        const ember = dist > front - 0.12 && (px + py * 3) % 4 !== 0;
        d[o2] = ember ? 220 : 34;
        d[o2 + 1] = ember ? 96 : 28;
        d[o2 + 2] = ember ? 30 : 24;
        d[o2 + 3] = 255;
      }
    tg.putImageData(work, 0, 0);
    tarpTex.needsUpdate = true;
  };
  const flames = Array.from({ length: 10 }, () => {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    f.center.set(0.5, 0);
    f.scale.set(0.36, 0.42, 1);
    f.visible = false;
    kit.group.add(f);
    return f;
  });
  const glow = kit.light(tx0, Y + 0.6, tz0, 0xff7a2e, 0);
  glow.range = 7;
  const ignite = (x: number, z: number) => {
    if (tarp !== 'whole') return;
    tarp = 'burning';
    ign = [Math.min(tx1, Math.max(tx0, x)), Math.min(tz1, Math.max(tz0, z))];
    front = 0.05;
    tarpBox.min.y = tarpBox.max.y = -50;
    ctx.chalk.clear(tarpMesh);
    ctx.sfx('ignite', 'c8-lona');
  };

  // ── as placas que TRAVAM (a lingueta) ──
  const latched = new Array(9).fill(false);
  const pressed = new Array(9).fill(false);
  const plates = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const [x, z] = hook.cell(i);
    return makePlate(kit, ctx, { x, z, y: Y, half: G.meia, load: () => latched[i], quiet: () => ctx.die.face === 3 && ctx.die.thrown, batch: hook.batch });
  });
  const covered = () => tarp !== 'gone';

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

  // ── o sinal: o braseiro que sobe (das rachaduras embaixo da lona) e o nicho ──
  const riser = makeRiser(kit, ctx, hook.riserAt[0], hook.riserAt[1], 1, Y);
  let bonus = false;
  const niche = makeGemNiche(kit, ctx, ...hook.nicheAt, () => (bonus = true), o.gem ?? 'c8');
  let raised = false;
  let readT = 0;

  const dieCell = () => {
    const d = ctx.die;
    if (covered() || d.face !== 2 || d.state !== 'rest') return -1;
    return plates.findIndex((p) => p.holds());
  };
  const probe = (p: THREE.Vector3) => {
    const d = ctx.die;
    if (tarp !== 'whole' || d.face !== 3 || (d.state !== 'flying' && d.state !== 'rest') || !ctx.here()) return;
    if (p.x > tx0 && p.x < tx1 && p.z > tz0 && p.z < tz1 && p.y < Y + L.toque) ignite(p.x, p.z);
  };

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__c8 = () => ({
      lona: tarp,
      travadas: latched.map((v, i) => (v ? i : -1)).filter((i) => i >= 0),
      down: plates.map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0),
      die: dieCell(),
      giz: [...readChalk()].sort(),
      alvo: { p: ALVO.p, giz: ALVO_GAPS },
      raised,
      riser: +riser.k.toFixed(2),
      bonus,
    });
    // (testes) onde ficam as coisas, para mirar de verdade; e acender a lona em (x, z) como se o dado de Fogo tocasse ali
    (globalThis as Record<string, unknown>).__c8at = { cell: (i: number) => hook.cell(i), gap: (a: number, b: number) => samples.find((s) => s.key === gapKey(a, b))?.pts, floorY: Y, riser: hook.riserAt, niche: hook.nicheAt, tarp: hook.tarp };
    (globalThis as Record<string, unknown>).__c8burn = (x: number, z: number) => ignite(x, z);
  }

  return {
    plates,
    get raised() {
      return raised;
    },
    get tarp() {
      return tarp;
    },
    bonus: () => bonus,
    holdsDie: () => !covered() && ctx.die.face === 2 && plates.some((p) => p.holds()),
    probe,
    boxes: [tarpBox, ...plates.flatMap((p) => p.boxes), ...riser.boxes],
    rects: () => {
      const r = riser.rect();
      return r ? [r] : [];
    },
    interactables: [niche.interactable],
    update(dt, t) {
      const d = ctx.die;
      probe(d.pos);
      // a lona queimando
      if (tarp === 'burning') {
        if (!ctx.paused()) front += L.frente * dt;
        paintT -= dt;
        if (paintT <= 0) {
          paintT = 0.08;
          burnPaint();
        }
        const end = far() + L.carvao + 0.1;
        const live = front < end;
        flames.forEach((f, k) => {
          const a = (k / flames.length) * Math.PI * 2 + front * 0.7;
          const fx = ign[0] + Math.cos(a) * (front - 0.06);
          const fz = ign[1] + Math.sin(a) * (front - 0.06);
          f.visible = live && fx > tx0 + 0.05 && fx < tx1 - 0.05 && fz > tz0 + 0.05 && fz < tz1 - 0.05;
          f.position.set(fx, Y + tarpH(fx, fz) - 0.02, fz);
          f.material.map = kit.frame(t * 10 + k * 3);
        });
        glow.pos.set(ign[0], Y + 0.7, ign[1]);
        glow.intensity = live ? 9 * Math.min(1, front / 0.6) * (0.9 + 0.1 * Math.sin(t * 13)) : 0;
        if (!live) {
          tarp = 'gone';
          burnPaint();
          flames.forEach((f) => (f.visible = false));
          glow.intensity = 0;
        }
      }
      // as placas: coberta, a lona segura o dado em cima delas (nada afunda); depois, a lingueta
      if (!covered()) {
        for (let i = 0; i < 9; i++) {
          const now = d.face === 2 && d.state === 'rest' && plates[i].holds();
          if (pressed[i] && !now) {
            latched[i] = !latched[i];
            // (a lingueta estala: a placa fica embaixo. O ferro que morde, não o 'piece': esse é o som de um passo CERTO do puzzle, e aqui toda
            // placa trava, certa ou não; o som diz como a lousa funciona, não se está certo. Ao soltar, a placa sobe com o `plateUp` dela)
            if (latched[i]) ctx.sfx('bridgeLock', `c8-trava-${i}`);
          }
          pressed[i] = now;
          plates[i].update(dt);
        }
      }
      // a leitura: com a lona queimada, os pontos e os riscos de CONTAR
      if (!raised) {
        const pts = plates.map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0);
        const ok = !covered() && pts.join() === ALVO.p.join() && [...readChalk()].sort().join() === ALVO_GAPS;
        readT = ok && !ctx.paused() ? readT + dt : ok ? readT : 0;
        if (readT > 0.6) {
          raised = true;
          riser.raise();
          ctx.caption(T('O chão se abriu', 'The floor opened', 'El suelo se abrió'), T('O peso e o giz escreveram alguma coisa.', 'The weight and the chalk wrote something.', 'El peso y la tiza escribieron algo.'), '#7ad8ff');
        }
      }
      riser.update(dt, t);
      // (as rachaduras frias ficam embaixo da lona: o decalque delas, puxado para a frente, aparecia por cima do pano visto do parapeito. Elas
      // aparecem quando a queima passa por cima delas)
      riser.cracks.visible = tarp === 'gone' || (tarp === 'burning' && Math.hypot(hook.riserAt[0] - ign[0], hook.riserAt[1] - ign[1]) < front - L.carvao);
      if (riser.k >= 1 && !riser.brazier.lit && riser.brazier.touched()) {
        riser.brazier.light(true, true);
        ctx.sfx('ignite', 'c8-risen');
        niche.open();
      }
      niche.update(dt, t);
    },
    reset() {
      tarp = 'whole';
      front = 0;
      paint();
      tarpTex.needsUpdate = true;
      tarpBox.min.y = Y;
      tarpBox.max.y = Y + L.alto;
      flames.forEach((f) => (f.visible = false));
      glow.intensity = 0;
      latched.fill(false);
      pressed.fill(false);
      plates.forEach((p) => p.reset());
      raised = false;
      readT = 0;
      riser.reset();
      niche.reset();
    },
  };
}
