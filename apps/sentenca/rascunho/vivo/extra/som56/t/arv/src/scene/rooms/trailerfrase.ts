// A FRASE DO TRAILER (?vitrine=trailerfrase; docs/TRAILER_ROTEIRO.md, «Versão 4», 0:29–0:38). FORA do jogo: nenhuma sala, nenhum puzzle,
// nada salvo. O cenário é o quadro de estilo do capítulo 2 (cap2estilo.ts), sem mudar nada nele; na parede do fundo, à esquerda da porta, uma
// frase talhada com a última palavra faltando (EU LER ▢ → SENTENÇA; frase só do trailer, provisória: o texto é do `narrador`). O jogador a
// completa com o giz, traço a traço; a palavra de giz assenta como a pedra talhada e a frase inteira acende como as frases do jogo
// (burnline.ts); depois a porta sobe (o DOOR_PEEK do motor).
// O tempo vem de `__trailerFrase = { t }` (s, só em desenvolvimento); sem ele, um laço de 10 s.
import * as THREE from 'three';
import { buildCap2Estilo } from './cap2estilo';
import { Kit } from '../kit';
import { makeBurnLine } from '../burnline';
import { Chalk } from '../chalk';
import { glyphsOf, type GlyphDef } from '../../story/lexicon';
import type { ChalkDot, Ctx, Room } from '../types';

const WORDS = ['eu', 'ler', 'sentenca'];
const SIZE = 0.26;
const ZW = -15 + 0.012; // a face da parede do fundo (cap2estilo: Z0 = -15)
const CX = -2.45;
const CY = 0.18; // (o chão do salão fica em -1,4: a frase a ~1,6 m)
export const TF = { writeFrom: 0.9, speed: 1.05, lift: 0.08, dotS: 0.12, ignite: 4.2, doorFrom: 6.6, doorTo: 8.6, loop: 10 };

type P2 = [number, number]; // [x, y] na parede (x para a direita de quem olha, y para cima)
type Stroke = { pts: P2[]; dot?: number };
// o desenho do glifo (o mesmo de book/font.ts e ecoconversa.ts): moldura de meia-largura 56, casas a 34, pontos de raio 7/10
function glyphStrokes(g: GlyphDef, xc: number, yc: number, h: number): Stroke[] {
  const k = h / 56;
  const at = (gx: number, gy: number): P2 => [xc + gx * k, yc - gy * k];
  const cell = (i: number): P2 => at(((i % 3) - 1) * 34, (Math.floor(i / 3) - 1) * 34);
  const L = -56;
  const R = 56;
  const T = -56;
  const B = 56;
  const out: Stroke[] = [];
  const fr: Record<string, [number, number][]> = {
    full: [[L, T], [R, T], [R, B], [L, B], [L, T]],
    U: [[L, T], [L, B], [R, B], [R, T]],
    N: [[L, B], [L, T], [R, T], [R, B]],
    R: [[R, T], [L, T], [L, B], [R, B]],
    L: [[L, T], [R, T], [R, B], [L, B]],
  };
  if (g.F === 'V') out.push({ pts: [at(L, T), at(L, B)] }, { pts: [at(R, T), at(R, B)] });
  else if (g.F && fr[g.F]) out.push({ pts: fr[g.F].map(([x, y]) => at(x, y)) });
  for (const [a, b] of g.l) out.push({ pts: [cell(a), cell(b)] });
  for (const i of g.p) out.push({ pts: [cell(i)], dot: (g.big.includes(i) ? 10 : g.s ? 4.2 : 7) * k });
  for (const i of g.ring) {
    const d = 10 * k;
    const [cx, cy] = cell(i);
    out.push({ pts: [[cx - d, cy - d], [cx + d, cy - d], [cx + d, cy + d], [cx - d, cy + d], [cx - d, cy - d]] });
  }
  return out;
}
const polyLen = (p: P2[]) => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
const along = (p: P2[], d: number): P2 => {
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= l) return [p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * d) / (l || 1), p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * d) / (l || 1)];
    d -= l;
  }
  return p[p.length - 1];
};
const wob = (s: number, seed: number) => Math.sin(s * 23 + seed * 1.7) * 0.6 + Math.sin(s * 41 + seed * 3.1) * 0.4;

export function buildTrailerFrase(ctx: Ctx): Room {
  const room = buildCap2Estilo(ctx);
  room.name = 'Teste · A frase do trailer'; // i18n-ok (o nome é chave, como nos outros quadros)
  const kit = new Kit('umida');
  room.group.add(kit.group);
  // a frase talhada (as três palavras; a última fica escondida até o giz assentar)
  const ins = kit.inscribe({ words: WORDS, x: CX, y: CY, z: ZW, nx: 0, nz: 1, size: SIZE, age: 0.1, seed: 913, hidden: true });
  const voice = makeBurnLine(kit, ins, { size: SIZE, seed: 913 });
  ins.setReveal(0, 1);
  ins.setReveal(1, 1);
  ins.setReveal(2, 0);
  // onde fica a última palavra (o centro do painel dela), e os traços do giz em cima dela
  const last = ins.panels.filter((p) => p.id)[2]?.mesh.position.clone() ?? new THREE.Vector3(CX + 0.6, CY, ZW);
  const gl = glyphsOf('sentenca');
  const plan: { pts: P2[]; t0: number; t1: number; dot?: number }[] = [];
  {
    let t = TF.writeFrom;
    const w = gl.length;
    gl.forEach((g, gi) => {
      const xc = last.x + (gi - (w - 1) / 2) * SIZE * 1.15;
      glyphStrokes(g, xc, last.y, SIZE * 0.42).forEach((s, si) => {
        if (si > 0 || gi > 0) t += TF.lift;
        if (s.dot != null) {
          const r = Math.max(0.006, s.dot * 0.5);
          const [cx, cy] = s.pts[0];
          const pts: P2[] = [];
          for (let a = 0; a <= Math.PI * 4; a += 0.5) pts.push([cx + Math.cos(a) * r * (1 - a / 20), cy + Math.sin(a) * r * (1 - a / 20)]);
          plan.push({ pts, t0: t, t1: t + TF.dotS, dot: r });
          t += TF.dotS;
        } else {
          const T = polyLen(s.pts) / TF.speed;
          plan.push({ pts: s.pts, t0: t, t1: t + T });
          t += T;
        }
      });
    });
  }
  const chalk = new Chalk();
  room.group.add(chalk.mesh);
  const store: ChalkDot[] = [];
  const nW = new THREE.Vector3(0, 0, 1);
  const pW = new THREE.Vector3();
  const paint = (t: number) => {
    store.length = 0;
    chalk.use(store);
    if (t >= TF.ignite) return; // (o giz assentou: virou a palavra talhada)
    plan.forEach((s, si) => {
      if (t < s.t0) return;
      chalk.beginStroke();
      const L = polyLen(s.pts);
      const upto = t >= s.t1 ? L : ((t - s.t0) / (s.t1 - s.t0)) * L;
      for (let d = 0; d <= upto + 1e-6; d += 0.006) {
        const [x, y] = along(s.pts, d);
        const j = s.dot != null ? 0 : 0.003;
        chalk.add(pW.set(x + wob(d + 7, si) * j * 0.6, y + wob(d, si) * j, ZW + 0.004), nW, 1);
      }
    });
  };
  if (import.meta.env.DEV) {
    const G = globalThis as Record<string, unknown>;
    G.__trailerFraseTracos = plan.map((s) => [+s.t0.toFixed(3), +s.t1.toFixed(3)]);
    G.__trailerFraseAlvo = { frase: [CX, CY, ZW], palavra: last.toArray(), porta: [0, -1.4 + 1.6, -15] };
  }
  let lastT = -1;
  let lit = false;
  let litT = 0;
  const base = room.update.bind(room);
  room.update = (dt, t) => {
    base(dt, t);
    const C = import.meta.env.DEV ? ((globalThis as Record<string, unknown>).__trailerFrase as { t?: number } | undefined) : undefined;
    const st = C?.t != null ? C.t : t % TF.loop;
    if (st !== lastT) paint(st);
    ins.setReveal(2, st >= TF.ignite ? 1 : 0);
    // a frase acende quando o giz assenta (a luz corre de um símbolo ao outro, como no jogo)
    if (st >= TF.ignite && !lit) {
      lit = true;
      litT = TF.ignite;
      voice.set(false, true);
      voice.set(true);
    } else if (st < TF.ignite && lit) {
      lit = false;
      voice.set(false, true);
    }
    voice.update(lit ? Math.max(0, st - litT) : dt, t);
    if (lit) litT = st;
    // a porta: do fechado ao alto
    const dv = st < TF.doorFrom ? 0 : Math.min(1, (st - TF.doorFrom) / (TF.doorTo - TF.doorFrom)) ** 1.6;
    (room.group.userData.door as { setOpen?: (v: number) => void } | undefined)?.setOpen?.(dv);
    lastT = st;
  };
  return room;
}
