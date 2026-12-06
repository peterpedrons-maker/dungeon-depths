// AS PASSAGENS QUE ESPERAM (docs/passagens/, DESIGN.md §161): a peça comum. Uma PROMESSA (o trecho de parede que "tem alguma coisa": pedra
// lavrada em blocos sem argamassa, fio de luz nas juntas, sopro de poeira; sempre a mesma cara) que só se abre voltando com a ferramenta ou a
// palavra que ainda não se tinha, e a CÂMARA que ela guarda (o glifo talhado em cima e, logo abaixo, o desenho que o ensina; às vezes uma folha
// dela). A sala põe a passagem numa parede, abre o vão NA PAREDE DELA e decide a CHAVE (a placa do Peso, a lacuna a giz); esta peça faz o resto:
// a promessa, a câmara, a parede que abre (afunda ou corre), a colisão e o estado salvo (o marco `p1`..`p4`).
// O quadro local: x = à direita de quem olha a parede de dentro da sala, z = para dentro da sala (a face da parede é z = 0; a câmara fica em z < 0).
import * as THREE from 'three';
import { Kit } from './kit';
import { mkBox } from './rooms/shell';
import { fineDust, lightShaft } from './fx';
import { canvasTex, carve, vulto, carveGlyph, type Pt } from './achados';
import { drawGlyph } from '../book/font';
import { glyphsOf, WORDS } from '../story/lexicon';
import { CELL, GLYPH_SIZE, PAD } from './glyphcell';
import { progress, type Flag } from '../story/progress';
import { makeGemNiche } from './firegrid';
import type { Box, Ctx, Interactable, Rect } from './types';

export type PassId = 'p1' | 'p2' | 'p3' | 'p4';
export type DrawingKind = 'eu' | 'ver' | 'contar' | 'alguem' | 'condenado' | 'fogo' | 'giz';

export interface PassagemOpts {
  id: PassId;
  x: number; // o meio do vão, na face da parede (coordenadas da sala)
  z: number;
  nx: number; // a normal da parede, para dentro da sala
  nz: number;
  w?: number; // largura do vão (1,4)
  h?: number; // altura do vão (2,3)
  len?: number; // largura da câmara, ao longo da parede (2,0)
  depth?: number; // fundo da câmara (2,0)
  th?: number; // espessura da parede da sala no vão (o selo a ocupa; 0,3)
  ceil?: number; // altura do teto da câmara (h + 0,5)
  open?: 'sink' | 'slide'; // como a parede abre (afunda no chão ou corre para dentro da parede, à esquerda)
  word: string; // a palavra da câmara (o glifo talhado em cima)
  drawing: DrawingKind; // o desenho embaixo
  page?: string; // uma folha dela na câmara (id `p..`)
  y?: number; // a altura do chão da câmara e do vão (0; a P4 fica no patamar alto da Escadaria)
  noSeal?: boolean; // (a P2: a própria laje do mural é a porta; a sala desenha a figura e a lacuna na face dela)
}

// ── os desenhos das câmaras (160 × 100, o vulto e o talho dos relevos do capítulo 2) ──
function brasa(g: CanvasRenderingContext2D, x: number, foot: number, s = 1) {
  const k = (v: number) => v * s;
  carve(g, [[[x - k(11), foot - k(22)], [x + k(11), foot - k(22)], [x + k(7), foot - k(15)], [x - k(7), foot - k(15)], [x - k(11), foot - k(22)]]], 2);
  carve(g, [[[x, foot - k(15)], [x, foot - k(3)]], [[x - k(7), foot], [x + k(7), foot]]], 2);
  carve(g, [[[x - k(8), foot - k(23)], [x - k(6), foot - k(31)], [x - k(2), foot - k(27)], [x, foot - k(38)], [x + k(3), foot - k(28)], [x + k(6), foot - k(32)], [x + k(8), foot - k(23)]]], 2);
}
const fala = (x: number, y: number, dir: number, s = 1): Pt[][] => [
  [[x, y - 3 * s], [x + dir * 7 * s, y - 6 * s]],
  [[x, y], [x + dir * 8 * s, y]],
  [[x, y + 3 * s], [x + dir * 7 * s, y + 6 * s]],
];
// uma pedra solta: contorno irregular de 5 a 7 pontos, fundo chato no chão (nunca redonda como ponto de dado, nunca quadrada)
function stone(x: number, base: number, w: number, h: number, seed: number): Pt[] {
  const n = 5 + (seed % 3);
  const pts: Pt[] = [[x - w / 2, base]];
  for (let i = 1; i < n; i++) {
    const a = Math.PI - (Math.PI * i) / n; // (da esquerda, por cima, até a direita)
    const j = 0.78 + 0.22 * (((seed * 7 + i * 13) % 5) / 4);
    pts.push([x + Math.cos(a) * (w / 2) * j, base - Math.sin(a) * h * j]);
  }
  pts.push([x + w / 2, base], [x - w / 2, base]);
  return pts;
}
// só o SULCO, sem cal (como a rachadura da tábua mais velha): o apagado
function groove(g: CanvasRenderingContext2D, paths: Pt[][], w = 2) {
  g.strokeStyle = '#15110f';
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const p of paths) {
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
}
// o corpo de um vulto como mancha (para o da frente encobrir o de trás)
function body(x: number, foot: number, s: number): Pt[] {
  return [[x - 4 * s, foot - 39 * s], [x + 4 * s, foot - 39 * s], [x + 5 * s, foot - 30 * s], [x + 6.5 * s, foot + 1], [x - 6.5 * s, foot + 1], [x - 5 * s, foot - 30 * s]];
}
export function drawingTexture(kind: DrawingKind) {
  return canvasTex(160, 100, (g) => {
    g.clearRect(0, 0, 160, 100);
    const foot = 92;
    const ground = () => carve(g, [[[10, foot], [150, foot]]], 1); // a linha do chão (textos.md §6.4: em todas as câmaras)
    if (kind === 'ver') {
      // o vulto olha um braseiro aceso (três traços do olho até a chama); o outro, atrás dele, também aceso, não recebe o olhar: VER não é LUZ
      ground();
      brasa(g, 26, foot, 0.95);
      brasa(g, 132, foot, 1.05);
      const vx = 70;
      const s = 1.5;
      carve(g, vulto(vx, foot, s, { arm: [[6, 12]], lean: 2 }), 2);
      const eye: Pt = [vx + 1.4 + 3 * s, foot - 38 * s + 3 * s];
      const fy = foot - 31.5;
      carve(g, [[eye, [118, fy - 6]], [eye, [121, fy + 2]], [eye, [118, fy + 10]]], 1);
    } else if (kind === 'eu') {
      // dois vultos frente a frente (escala 1,6): o da esquerda fala de si, a mão espalmada no próprio peito; o da direita ouve, braços caídos
      ground();
      const s = 1.6;
      const sh: Pt = [56, foot - 31 * s];
      const elbow: Pt = [56 + 8 * s, sh[1] + 7 * s];
      const hand: Pt = [56 + 2, sh[1] + 4 * s];
      carve(g, vulto(56, foot, s, { arm: [[-3, 14]] }), 2);
      carve(g, [[sh, elbow, hand]], 2); // o braço que dobra e volta ao peito
      carve(g, [[[hand[0] - 1, hand[1]], [hand[0] + 6, hand[1]]]], 2); // a mão espalmada, colada no corpo
      carve(g, fala(56 + 3 * s + 5, foot - 38 * s + 4 * s, 1, 1.1), 1);
      carve(g, vulto(108, foot, s, { arm: [[-3, 14], [3, 14]] }), 2);
    } else if (kind === 'contar') {
      // quatro momentos: uma mão erguida com um, dois, três e quatro dedos, e embaixo de cada uma tantas pedras soltas (1 + 2 + 3 + 4 = 10)
      ground();
      const piles: [number, number, number, number][][] = [
        // [dx, base (0 = no chão), largura, altura] de cada pedra
        [[0, 0, 11, 8]],
        [[-6, 0, 10, 7], [5, 0, 11, 8]],
        [[-7, 0, 11, 8], [5, 0, 10, 7], [-1, 7.5, 9, 6]],
        [[-12, 0, 10, 7], [-1, 0, 11, 8], [10, 0, 9, 6], [4, 7.5, 9, 6]],
      ];
      [24, 62, 100, 138].forEach((cx, k) => {
        const n = k + 1;
        // a palma (contorno arredondado, 14 × 13) com o pulso curto; os dedos erguidos (12 px), um pouco abertos em leque; o polegar dobrado, de lado
        const top = 40;
        carve(g, [[[cx - 7, top + 2], [cx - 5, top], [cx + 5, top], [cx + 7, top + 2], [cx + 7, top + 9], [cx + 4, top + 13], [cx - 4, top + 13], [cx - 7, top + 9], [cx - 7, top + 2]]], 2);
        carve(g, [[[cx, top + 13], [cx, top + 19]]], 2);
        for (let d = 0; d < n; d++) {
          const o = d - (n - 1) / 2;
          carve(g, [[[cx + o * 3.6, top], [cx + o * 4.8, top - 12]]], 1);
        }
        carve(g, [[[cx + 7, top + 8], [cx + 12, top + 2]]], 1);
        piles[k].forEach(([dx, b, w, h], i) => carve(g, [stone(cx + dx, foot - 1 - b, w, h, k * 4 + i + 1)], 1));
      });
    } else if (kind === 'alguem') {
      // uma pequena multidão apagada (só o sulco), três fileiras desencontradas que não dá para contar, e um só, na do meio, com a cal
      const rows: { s: number; foot: number; xs: number[] }[] = [
        { s: 0.8, foot: 72, xs: [24, 50, 86, 140] },
        { s: 1, foot: 82, xs: [33, 61, 100, 127] },
        { s: 1.25, foot: 92, xs: [44, 77, 121] },
      ];
      const ONE = [1, 2]; // (fileira do meio, x = 100)
      rows.forEach((r, ri) => {
        if (ri > 0) {
          // o da frente encobre o de trás: apaga a mancha do corpo antes de desenhar
          g.save();
          g.globalCompositeOperation = 'destination-out';
          g.fillStyle = '#000';
          for (const x of r.xs) {
            const b = body(x, r.foot, r.s);
            g.beginPath();
            b.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
            g.closePath();
            g.fill();
          }
          g.restore();
        }
        r.xs.forEach((x, xi) => {
          const v = vulto(x, r.foot, r.s, { arm: [[-3, 14], [3, 14]] });
          if (ri === ONE[0] && xi === ONE[1]) carve(g, v, 2);
          else groove(g, v, 2);
        });
      });
      ground(); // (depois: a mancha dos da frente não apaga o chão)
    } else if (kind === 'condenado') {
      carve(g, vulto(80, foot, 1.2, { arm: [[-4, 10], [4, 10]], lean: 0 }), 2);
      carve(g, [[[80, foot - 22], [92, foot - 6], [100, foot]]], 1); // a corrente até a argola
      carve(g, [[[97, foot - 2], [103, foot - 2], [103, foot + 2], [97, foot + 2], [97, foot - 2]]], 1);
    } else if (kind === 'fogo') {
      brasa(g, 80, foot, 1.8);
    } else if (kind === 'giz') {
      // um toco de giz deitado, sozinho (sem mão, sem risco, sem parede): a figura do 5º mural da Ala das Pedras
      carve(g, [[[14, 64], [140, 34], [148, 54], [22, 84], [14, 64]]], 3);
      carve(g, [[[140, 34], [148, 54]]], 2); // a ponta gasta
      carve(g, [[[30, 72], [48, 68]], [[62, 62], [74, 59]]], 1); // os riscos do uso
    }
    void carveGlyph;
  });
}

// ── O LEITOR DA LACUNA (a chave a giz): a pedra polida tem o tamanho de uma célula de glifo (CELL + 2·PAD px, `inscription.ts`). A Casa compara
// o que está riscado nela com TODOS os glifos de um símbolo da língua e fica com o mais parecido (a nota é a média de "o traço cobre o glifo" e
// "o traço fica no glifo", com 9 px de folga, um terço da distância entre dois pontos da grade); vale se a nota passa de 0,7. Sem comparar com
// todos, SALA, CASA, LIVRO e CHAVE (a moldura de PORTA com traços a mais) passavam por PORTA. ──
function glyphInk(id: string): Pt[] {
  const n = CELL + PAD * 2;
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const def = glyphsOf(id)[0];
  if (def) drawGlyph(g, def, n / 2, n / 2, GLYPH_SIZE, '#fff');
  const d = g.getImageData(0, 0, n, n).data;
  const out: Pt[] = [];
  for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3) if (d[(y * n + x) * 4 + 3] > 40) out.push([x, y]);
  return out;
}
const INKS = new Map<string, Pt[]>();
const inkOf = (id: string) => {
  let v = INKS.get(id);
  if (!v) INKS.set(id, (v = glyphInk(id)));
  return v;
};
function score(ink: Pt[], dots: Pt[]) {
  const near = (p: Pt, list: Pt[], r: number) => list.some((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < r * r);
  const recall = ink.filter((p) => near(p, dots, 9)).length / ink.length;
  const precision = dots.filter((p) => near(p, ink, 9)).length / dots.length;
  return recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : 0;
}
// o glifo que está escrito (o id do mais parecido, ou '' se não é nenhum). `size` = o tamanho da lacuna (m por símbolo).
// Conferido pelo enigmista com giz escrito do jeito de gente (um quadradinho de 4,2 cm a cada 2 cm de arrasto; um clique é UM quadradinho;
// docs/passagens/regras.md §7, item 5):
//  a) lê a partir de um pontinho (um clique já É o UM);
//  b) o ZERO é reconhecido ANTES de comparar, pelo que se vê: um anel centrado, com buraco maior que meio quadradinho de giz e a volta inteira
//     (nenhum vão de ângulo maior que 60°: assim IGUAL e ABRIR, dois traços, não viram ZERO). Sem isso, o UM "enchido" virava ZERO e o ZERO
//     grande virava VER ou TODOS;
//  c) o desenho é encaixado na caixa de cada glifo antes da nota (a mesma escala nos dois eixos, entre 0,75 e 1,35): quem escreve um pouco
//     maior, menor ou fora do meio ainda é lido;
//  d) se no fim der ZERO sem anel que se vê, é UM.
const S_GRID = (34 * GLYPH_SIZE) / 130; // a distância entre dois pontos da grade do glifo, em px da célula
const boxOf = (pts: Pt[]) => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, s: Math.max(x1 - x0, y1 - y0) };
};
function isRing(dots: Pt[], size: number) {
  if (dots.length < 6) return false;
  const n = CELL + PAD * 2;
  const cx = dots.reduce((a, d) => a + d[0], 0) / dots.length;
  const cy = dots.reduce((a, d) => a + d[1], 0) / dots.length;
  if (Math.hypot(cx - n / 2, cy - n / 2) > 12) return false;
  const r = dots.map((d) => Math.hypot(d[0] - cx, d[1] - cy));
  const rmax = Math.max(...r);
  const rmin = Math.min(...r);
  const half = 0.021 / (size / CELL); // meio quadradinho de giz, em px
  if (rmax >= 1.3 * S_GRID || rmin <= 0.55 * rmax || rmin <= half + 1) return false;
  const ang = dots.map((d) => Math.atan2(d[1] - cy, d[0] - cx)).sort((p, q) => p - q);
  let gap = ang[0] + Math.PI * 2 - ang[ang.length - 1];
  for (let i = 1; i < ang.length; i++) gap = Math.max(gap, ang[i] - ang[i - 1]);
  return gap <= Math.PI / 3;
}
export function readGlyph(dots: Pt[], size: number): { id: string; f: number } {
  if (!dots.length) return { id: '', f: 0 };
  if (isRing(dots, size)) return { id: 'n0', f: 1 };
  const db = boxOf(dots);
  let best = '';
  let bf = -1;
  for (const w of WORDS) {
    if (glyphsOf(w.id).length !== 1) continue;
    const ink = inkOf(w.id);
    let pts = dots;
    const gb = boxOf(ink);
    if (db.s > 30 && gb.s > 30) {
      const k = Math.min(1.35, Math.max(0.75, gb.s / db.s));
      pts = dots.map(([x, y]) => [gb.cx + (x - db.cx) * k, gb.cy + (y - db.cy) * k] as Pt);
    }
    const f = score(ink, pts);
    if (f > bf) {
      bf = f;
      best = w.id;
    }
  }
  if (best === 'n0') best = 'n1'; // (ZERO sem anel que se vê: é o ponto do UM)
  return bf >= 0.7 ? { id: best, f: bf } : { id: '', f: bf };
}
// os pontos de giz de uma lacuna, em pixels da célula. `size` = o tamanho da inscrição (m por símbolo), `nx/nz` = para onde a parede olha
export function gapDots(ctx: Ctx, gap: THREE.Mesh, size: number, nx: number, nz: number): Pt[] {
  const pxm = size / CELL;
  const n = CELL + PAD * 2;
  const tx = nz;
  const tz = -nx; // (à direita de quem lê)
  return ctx.chalk.dotsOn(gap).map((d) => {
    const u = (d.x - gap.position.x) * tx + (d.z - gap.position.z) * tz;
    const w = d.y - gap.position.y;
    return [n / 2 + u / pxm, n / 2 - w / pxm] as Pt;
  });
}
// a Casa lê quando o jogador PARA de riscar (0,8 s sem traço novo), e só se o giz NAS LACUNAS mudou desde a última leitura (`sig`: uma
// assinatura dos pontinhos delas; sem isso, qualquer traço na sala repetia a leitura e a P4 recontava o mesmo número errado)
export function onChalkPause(ctx: Ctx, sig: () => string, read: () => void) {
  let rev = -1;
  let idle = 0;
  let last = '';
  return (dt: number) => {
    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      idle = 0;
      return;
    }
    const was = idle;
    idle += dt;
    if (was <= 0.8 && idle > 0.8) {
      const s = sig();
      if (s === last) return;
      last = s;
      read();
    }
  };
}
// a assinatura do giz de umas lacunas (para `onChalkPause`)
export const gapsSig = (ctx: Ctx, gaps: THREE.Mesh[]) => () => gaps.map((g) => ctx.chalk.dotsOn(g).map((d) => `${d.x.toFixed(3)},${d.y.toFixed(3)}`).join(';')).join('|');
// o SINAL DE "LI": a Casa leu um glifo de verdade e ele não abre. A moldura da lacuna dá um brilho curto e o "tc-toc" de pedra (sem ele, "a Casa
// leu e não é" ficava igual a "a Casa não leu"). Devolve o relógio do brilho, para a sala chamar no update.
export function readSign(ctx: Ctx, gaps: THREE.Mesh[]) {
  let t = 1;
  const mats = gaps.map((g) => g.material as THREE.MeshLambertMaterial);
  return {
    flash() {
      t = 0;
      ctx.sfx('read'); // (o som próprio do "li": um dente de pedra dentro da parede que sobe e cai sem engatar; nem o erro, que castiga, nem a
      // lingueta, que é passo certo, nem a placa, nem a laje do segredo)
    },
    update(dt: number) {
      if (t >= 1) return;
      t = Math.min(1, t + dt / 0.6);
      const k = Math.sin(t * Math.PI);
      for (const m of mats) {
        m.emissive.setHex(0xc8b890);
        m.emissiveIntensity = 0.45 * k;
      }
    },
  };
}

export function makePassagem(kit: Kit, ctx: Ctx, o: PassagemOpts) {
  const W = o.w ?? 1.4;
  const SH = o.h ?? 2.3;
  const LEN = Math.max(W + 0.6, o.len ?? 2.0);
  const DEP = o.depth ?? 2.0;
  const TH = o.th ?? 0.3;
  const CEIL = o.ceil ?? SH + 0.5;
  const flag: Flag = o.id;
  const Y = o.y ?? 0;
  const g = new THREE.Group();
  g.position.set(o.x, Y, o.z);
  g.rotation.y = Math.atan2(o.nx, o.nz);
  kit.group.add(g);
  const tx = o.nz;
  const tz = -o.nx;
  // um ponto do quadro local (u ao longo da parede, v para dentro da sala) na sala
  const at = (u: number, v: number): [number, number] => [o.x + tx * u + o.nx * v, o.z + tz * u + o.nz * v];
  const rectOf = (u0: number, v0: number, u1: number, v1: number, top?: number): Rect => {
    const [ax, az] = at(u0, v0);
    const [bx, bz] = at(u1, v1);
    const r: Rect = [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)];
    if (Y > 0) r.push(top ?? Y + CEIL + 0.2, Y - 0.5); // (no alto: só barra quem está na altura da câmara)
    else if (top !== undefined) r.push(top);
    return r;
  };
  const boxOf = (u0: number, y0: number, v0: number, u1: number, y1: number, v1: number): Box => {
    const r = rectOf(u0, v0, u1, v1);
    return mkBox(r[0], Y + y0, r[1], r[2], Y + y1, r[3]);
  };
  // (toda peça sólida entra nas superfícies da sala: a mira do posicionar e o giz param nela; sem isso, o dado posicionado atravessava o selo
  // fechado e caía dentro da câmara)
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, u: number, y: number, v: number, ry = 0, solid = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(u, y, v);
    m.rotation.y = ry;
    g.add(m);
    if (solid) kit.surfaces.push(m);
    return m;
  };
  const brick = kit.brick([1, 1], 0.95, 61);
  const rects: Rect[] = [];
  const boxes: Box[] = [];

  // ── a CÂMARA: o chão, o teto, as paredes (por fora da do vão: a sala é dona da parede do vão) ──
  const cz0 = -TH - DEP;
  const cz1 = -TH;
  add(new THREE.PlaneGeometry(LEN, DEP).rotateX(-Math.PI / 2), kit.floorMat([LEN, DEP]), 0, 0.002, (cz0 + cz1) / 2);
  add(new THREE.PlaneGeometry(LEN, DEP).rotateX(Math.PI / 2), brick, 0, CEIL, (cz0 + cz1) / 2);
  const wallBox = (u0: number, u1: number, v0: number, v1: number) => {
    add(new THREE.BoxGeometry(u1 - u0, CEIL, v1 - v0), brick, (u0 + u1) / 2, CEIL / 2, (v0 + v1) / 2);
    rects.push(rectOf(u0, v0, u1, v1));
    boxes.push(boxOf(u0, 0, v0, u1, CEIL, v1));
  };
  if (Y > 0) boxes.push(boxOf(-LEN / 2 - 0.3, -0.4, cz0 - 0.3, LEN / 2 + 0.3, 0, 0.02)); // (no alto, o chão da câmara segura o dado)
  wallBox(-LEN / 2 - 0.3, LEN / 2 + 0.3, cz0 - 0.3, cz0); // o fundo
  wallBox(-LEN / 2 - 0.3, -LEN / 2, cz0, cz1); // os lados
  wallBox(LEN / 2, LEN / 2 + 0.3, cz0, cz1);
  // o pedaço de parede da câmara dos lados do vão e em cima dele (atrás da parede da sala: fecha a câmara para quem olha de dentro)
  add(new THREE.BoxGeometry((LEN - W) / 2, CEIL, 0.06), brick, -(LEN + W) / 4, CEIL / 2, cz1 + 0.03);
  add(new THREE.BoxGeometry((LEN - W) / 2, CEIL, 0.06), brick, (LEN + W) / 4, CEIL / 2, cz1 + 0.03);
  if (CEIL > SH) add(new THREE.BoxGeometry(W, CEIL - SH, 0.06), brick, 0, (CEIL + SH) / 2, cz1 + 0.03);
  // (seguram o dado, DESIGN.md §124: estes pedaços e, na frente deles, a parede da sala dos dois lados do vão, vista de dentro da câmara)
  boxes.push(boxOf(-LEN / 2 - 0.3, 0, cz1, -W / 2, CEIL, 0.01), boxOf(W / 2, 0, cz1, LEN / 2 + 0.3, CEIL, 0.01));
  if (CEIL > SH) boxes.push(boxOf(-W / 2, SH, cz1, W / 2, CEIL, cz1 + 0.06));

  // a laje lavrada do fundo com o GLIFO talhado em cima e, logo abaixo, o DESENHO (pedido do Pedro)
  const slabV = cz0 + 0.02;
  add(new THREE.BoxGeometry(1.6, 1.95, 0.04), kit.slab, 0, 1.72, slabV);
  const [gx, gz] = at(0, slabV + 0.026);
  kit.inscribe({ words: [o.word], x: gx, y: Y + 2.3, z: gz, nx: o.nx, nz: o.nz, size: 0.46, age: 0.1, seed: 43 + o.id.charCodeAt(1) });
  const rel = add(
    new THREE.PlaneGeometry(1.36, 0.85),
    new THREE.MeshLambertMaterial({ map: drawingTexture(o.drawing), transparent: true, alphaTest: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
    0,
    1.25,
    slabV + 0.03,
    0,
    false,
  );
  void rel;
  // a luz: uma fresta alta na parede do fundo (a luz fria de longe; a câmara não tem chama), e o facho dela sobre a laje
  const slit = add(new THREE.PlaneGeometry(0.5, 0.12), new THREE.MeshBasicMaterial({ color: 0xe4e2d4, fog: false }), LEN / 2 - 0.45, CEIL - 0.22, cz0 + 0.005, 0, false);
  void slit;
  {
    const [ax, az] = at(LEN / 2 - 0.45, cz0 + 0.05);
    const [bx, bz] = at(0.3, slabV + 0.6);
    lightShaft(kit.group, new THREE.Vector3(ax, Y + CEIL - 0.25, az), new THREE.Vector3(bx, Y + 0.3, bz), 0.07, 0.26, 0xe0e4d8, 0.035);
  }
  const [lx, lz] = at(0.2, (cz0 + cz1) / 2);
  const chamberLight = kit.light(lx, Y + CEIL - 0.4, lz, 0xc8ccc0, 1.5);
  // a folha dela, num nicho da parede do lado (a mesma peça dos segredos)
  let niche: ReturnType<typeof makeGemNiche> | null = null;
  if (o.page) {
    const [nx2, nz2] = at(-LEN / 2, (cz0 + cz1) / 2);
    niche = makeGemNiche(kit, ctx, nx2, Y + 1.25, nz2, tx, tz, undefined, o.page, 0.3);
  }

  // ── a PROMESSA: o selo (blocos lavrados 3 × 5, sem argamassa), a verga, o fio de luz nas juntas e o sopro ──
  const seal = new THREE.Group();
  g.add(seal);
  const BW = W / 3;
  const BH = SH / 5;
  const GAP = 0.032;
  if (!o.noSeal) {
    const tones = [0.94, 0.86, 1.0, 0.9, 0.82];
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 3; c++) {
        const mat = kit.slab.clone() as THREE.MeshLambertMaterial;
        mat.color.multiplyScalar(tones[(r * 3 + c) % 5]);
        const m = new THREE.Mesh(new THREE.BoxGeometry(BW - GAP, BH - GAP, TH + 0.01), mat);
        m.position.set(-W / 2 + BW * c + BW / 2, BH * r + BH / 2, -TH / 2 + 0.005 + ((r * 7 + c * 3) % 3) * 0.004);
        seal.add(m);
        kit.surfaces.push(m);
      }
  }
  add(new THREE.BoxGeometry(W + 0.3, 0.16, 0.12), kit.slab, 0, SH + 0.08, 0.04); // a verga
  boxes.push(boxOf(-(W + 0.3) / 2, SH, -0.02, (W + 0.3) / 2, SH + 0.16, 0.1)); // (a verga segura o dado)
  const leak = add(new THREE.PlaneGeometry(W, SH), new THREE.MeshBasicMaterial({ color: 0xd8dccc, fog: false }), 0, SH / 2, -TH - 0.04, 0, false);
  const seams = new THREE.Group();
  g.add(seams);
  if (!o.noSeal) {
    const seamMat = new THREE.MeshBasicMaterial({ color: 0xc8ccc0, fog: false });
    const seam = (u0: number, u1: number, y0: number, y1: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.014, u1 - u0), Math.max(0.014, y1 - y0)), seamMat);
      m.position.set((u0 + u1) / 2, (y0 + y1) / 2, 0.004);
      seams.add(m);
    };
    seam(-W / 2, W / 2, SH - 0.007, SH + 0.007);
    seam(W / 2 - 0.007, W / 2 + 0.007, 0.25, SH);
    for (let r = 1; r < 5; r++) seam(-W / 2 + 0.1 + (r % 2) * 0.25, W / 2 - 0.15 - (r % 3) * 0.2, BH * r - 0.007, BH * r + 0.007);
    seam(-W / 2 + BW - 0.007, -W / 2 + BW + 0.007, BH * 2.2, BH * 4.6);
  }
  const draft = new THREE.Group();
  g.add(draft);
  fineDust(draft, new THREE.Vector3(0, 1.2, 0.02), new THREE.Vector3(0.25, 1.0, 1.1), 0.3, 0.55, 90, 0xf0eee4);

  // ── o estado: aberta fica aberta (é salva) ──
  let open = progress.has(flag) ? 1 : 0;
  let opening = false;
  const sealRect = rectOf(-W / 2, -TH, W / 2, 0.01);
  const sealBox = boxOf(-W / 2, 0, -TH, W / 2, SH, 0.01);
  boxes.push(sealBox);
  // a face da porta que a sala desenha (P2: a laje do mural) anda junto com o selo
  const extra: THREE.Object3D[] = [];
  const setOpen = (k: number) => {
    open = k;
    const e = k * k * (3 - 2 * k);
    const moveIt = (m: THREE.Object3D, base: THREE.Vector3) => {
      if (o.open === 'slide') m.position.set(base.x - e * (W + 0.05), base.y, base.z);
      else m.position.set(base.x, base.y - e * (SH + 0.2), base.z);
    };
    seal.children.forEach((m) => {
      const b = (m.userData.base ??= m.position.clone()) as THREE.Vector3;
      moveIt(m, b);
      m.visible = o.open === 'slide' ? e < 0.999 : m.position.y + BH / 2 > -0.02;
    });
    for (const m of extra) {
      const b = (m.userData.base ??= m.position.clone()) as THREE.Vector3;
      if (o.open === 'slide') {
        const p = new THREE.Vector3(b.x - tx * e * (W + 0.05), b.y, b.z - tz * e * (W + 0.05));
        m.position.copy(p);
      } else m.position.set(b.x, b.y - e * (SH + 0.2), b.z);
      m.visible = e < 0.999;
    }
    leak.visible = k < 0.02;
    seams.visible = k < 0.02;
    draft.visible = k < 0.3;
    chamberLight.intensity = 1.5 + 2.5 * k;
    sealBox.max.y = Y + (k < 0.5 ? SH : 0);
    if (k >= 1) niche?.open();
  };
  setOpen(open);
  const begin = () => {
    if (open > 0 || opening) return false;
    opening = true;
    ctx.shake(0.35, 1.6);
    ctx.sfx('secret');
    progress.set(flag);
    return true;
  };
  const interactables: Interactable[] = niche ? [niche.interactable] : [];
  return {
    group: g,
    at,
    rectOf,
    W,
    SH,
    TH,
    boxes,
    interactables,
    // a sala põe aqui as peças da face da porta que ela mesma desenha (a figura e a lacuna do mural): elas correm junto com a laje
    carry(m: THREE.Object3D) {
      extra.push(m);
      setOpen(open);
    },
    rects(): Rect[] {
      return open < 0.5 ? [...rects, sealRect] : rects;
    },
    isOpen: () => open >= 1,
    opening: () => opening,
    open: begin,
    update(dt: number, t: number) {
      if (opening && open < 1) {
        setOpen(Math.min(1, open + dt / 2.2));
        if (open >= 1) opening = false;
      }
      niche?.update(dt, t);
    },
    reset() {
      if (progress.has(flag)) return;
      opening = false;
      setOpen(0);
      niche?.reset();
    },
  };
}
export type Passagem = ReturnType<typeof makePassagem>;
