// A CIDADE DE ANTES (teste, 22/12; pedido do Pedro: a cidade no prólogo, com profundidade, para doer no capítulo 4). É um lugar em 3D de verdade,
// riscado a giz: caixas em perspectiva, do mais longe para o mais perto, cada uma apagando o que cobre. O DESENHO DELA É A CIDADE DOS ECOS
// (rooms/c4osqueficaram.ts): a mesma praça, o canal que entra pelo arco e dobra para a rua, o sino, a mesa de lance, as três casas, os terraços; e o
// 1º plano olha do mesmo lugar de onde o jogador a verá, do balcão. Aqui ela está viva: o sino tem badalo, há gente à mesa, há céu, e a Casa no fim.
// Medidas em metros: x para a direita, y para cima, z para a frente (na sala: x = −x, z = z + 76).
import { rnd } from '../../scene/chalkdraw';
import { ABAIXA, ceu, estrela } from './estrelaviva';
import { caco, racha } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VItem, type VPonto } from './vivo';

type V3 = [number, number, number];
export interface Cam {
  p: V3;
  yaw: number; // graus, + = para a direita
  pitch: number; // graus, + = para cima
  f: number; // a lente (unidades)
}
const G = Math.PI / 180;
const TAU = Math.PI * 2;
const PERTO = 0.35;

// ── a lente ──
export const lente = (c: Cam) => {
  const cy = Math.cos(c.yaw * G);
  const sy = Math.sin(c.yaw * G);
  const cp = Math.cos(c.pitch * G);
  const sp = Math.sin(c.pitch * G);
  const cam = ([x, y, z]: V3): V3 => {
    const dx = x - c.p[0];
    const dy = y - c.p[1];
    const dz = z - c.p[2];
    const x1 = dx * cy - dz * sy;
    const z1 = dx * sy + dz * cy;
    return [x1, dy * cp - z1 * sp, dy * sp + z1 * cp];
  };
  const tela = ([x, y, z]: V3): [number, number] => [60 + (c.f * x) / z, 25 - (c.f * y) / z];
  // corta no plano perto da câmera
  const corta = (ps: V3[], fecha: boolean): V3[] => {
    const o: V3[] = [];
    const n = ps.length;
    for (let i = 0; i < (fecha ? n : n - 1); i++) {
      const a = ps[i];
      const b = ps[(i + 1) % n];
      if (a[2] >= PERTO) o.push(a);
      if (a[2] >= PERTO !== b[2] >= PERTO) {
        const u = (PERTO - a[2]) / (b[2] - a[2]);
        o.push([mix(a[0], b[0], u), mix(a[1], b[1], u), PERTO]);
      }
    }
    if (!fecha && ps[n - 1][2] >= PERTO) o.push(ps[n - 1]);
    return o;
  };
  const poli = (ps: V3[]) => corta(ps.map(cam), true).map(tela);
  const linha = (ps: V3[]) => corta(ps.map(cam), false).map(tela);
  return { cam, poli, linha, ponto: (p: V3) => { const q = cam(p); return q[2] < PERTO ? null : { x: tela(q)[0], y: tela(q)[1], k: c.f / q[2], z: q[2] }; } };
};
type Lente = ReturnType<typeof lente>;
interface Obj {
  d: number;
  i: VItem[];
}
// o tom pela distância: o giz de perto é claro; ao longe, velho
const tomDe = (d: number): number | undefined => (d > 92 ? 4 : d > 56 ? 5 : d > 34 ? 1 : undefined);

// ── o construtor de um quadro da cidade ──
export class Risco {
  o: Obj[] = [];
  L: Lente;
  constructor(public c: Cam) {
    this.L = lente(c);
  }
  dist(x: number, y: number, z: number) {
    return Math.hypot(x - this.c.p[0], (y - this.c.p[1]) * 0.6, z - this.c.p[2]);
  }
  bota(d: number, i: VItem[], livre = false) {
    const t = livre ? undefined : tomDe(d);
    if (t !== undefined) for (const q of i) if (q.t === undefined || (q.t < 4 && t === 4)) q.t = t; // (a luz das janelas fica: 6)
    this.o.push({ d, i });
  }
  // um risco no espaço
  r(ps: V3[], o: { e?: number; fino?: boolean; c?: boolean; apaga?: boolean; t?: number } = {}): VItem[] {
    const p = this.L.linha(ps);
    return p.length > 1 ? [{ p, ...o }] : [];
  }
  f(ps: V3[], k: number, t?: number): VItem[] {
    const f = this.L.poli(ps);
    return f.length > 2 ? [{ f, k, t }] : [];
  }
  // uma caixa: só as faces que a câmera vê; cada uma apaga o que cobre, ganha o sombreado dela e o contorno. `na` põe coisas em cada face
  caixa(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: { fr?: number; la?: number; to?: number; na?: (face: 'fr' | 'esq' | 'dir', at: (u: number, y: number) => V3, w: number) => VItem[]; e?: number } = {}): VItem[] {
    const [cx, cy, cz] = this.c.p;
    const i: VItem[] = [];
    const face = (ps: V3[], k: number, t?: number) => {
      i.push(...this.f(ps, 0));
      if (k > 0) i.push(...this.f(ps, k, t));
      i.push(...this.r([...ps, ps[0]], { e: o.e }));
    };
    const w = x1 - x0;
    const d = z1 - z0;
    if (cy > y1) face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.to ?? 0.2, 4);
    if (cx < x0) {
      face([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], o.la ?? 0.14, 4);
      if (o.na) i.push(...o.na('esq', (u, y) => [x0, y, z0 + u * d], d));
    }
    if (cx > x1) {
      face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], o.la ?? 0.14, 4);
      if (o.na) i.push(...o.na('dir', (u, y) => [x1, y, z0 + u * d], d));
    }
    if (cz < z0) {
      face([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], o.fr ?? 0);
      if (o.na) i.push(...o.na('fr', (u, y) => [x0 + u * w, y, z0], w));
    }
    return i;
  }
}

// ── uma casa de pedra: a porta em arco, as janelas acesas, a barra de dentes, as pontas das vigas ──
const fachada = (R: Risco, seed: number, y0: number, h: number, d: number, porta: boolean) => (_f: string, at: (u: number, y: number) => V3, w: number): VItem[] => {
  const q = rnd(seed * 977 + (_f === 'fr' ? 3 : 71));
  const i: VItem[] = [];
  if (d > 110) return i;
  const n = Math.max(1, Math.round(w / 2.3));
  const pd = porta ? Math.floor(q() * n) : -1;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const m = 0.42 / w;
    const acesa = q() < 0.52;
    if (k === pd) {
      const a: V3[] = [at(u - m * 1.15, y0), at(u - m * 1.15, y0 + 1.5), at(u - m * 0.7, y0 + 1.95), at(u, y0 + 2.1), at(u + m * 0.7, y0 + 1.95), at(u + m * 1.15, y0 + 1.5), at(u + m * 1.15, y0)];
      if (acesa) i.push(...R.f(a, 0.6, 6));
      i.push(...R.r(a, { fino: d > 24 }));
    } else {
      const a: V3[] = [at(u - m * 0.8, y0 + 1.35), at(u - m * 0.8, y0 + 2.15), at(u + m * 0.8, y0 + 2.15), at(u + m * 0.8, y0 + 1.35)];
      if (acesa) i.push(...R.f(a, 1, 6));
      else if (d < 48) i.push(...R.r([...a, a[0]], { fino: true }));
    }
  }
  if (d < 30) {
    // (de perto: umas pedras à mostra no reboco, e o degrau da porta)
    const m = Math.round(w * h * 0.5);
    for (let k = 0; k < m; k++) {
      const u = q();
      const y = y0 + 0.15 + q() * (h - 1.1);
      const l = (0.35 + q() * 0.4) / w;
      if (u + l < 1) i.push(...R.r([at(u, y), at(u + l, y), at(u + l, y + 0.22)], { fino: true, t: 4 }));
    }
    for (let k = 0; k < Math.round(w / 0.9); k++) {
      const u = (k + 0.5) / Math.round(w / 0.9);
      i.push(...R.f([at(u - 0.09 / w, y0 + h - 0.95), at(u - 0.09 / w, y0 + h - 0.78), at(u + 0.09 / w, y0 + h - 0.78), at(u + 0.09 / w, y0 + h - 0.95)], 0.7, 5));
    }
  }
  if (d < 46) {
    const z: V3[] = [];
    const s = Math.max(6, Math.round(w * 1.6));
    for (let k = 0; k <= s * 2; k++) z.push(at(k / (s * 2), y0 + h - (k % 2 ? 0.62 : 0.3)));
    i.push(...R.r(z, { fino: true }));
  }
  return i;
};

// ── A PLANTA ── [x0, z0, largura, fundo, y0, altura]; tudo em pedaços curtos, para a ordem de longe para perto dar certo
type Bloco = [number, number, number, number, number, number];
const BLOCOS: Bloco[] = (() => {
  const b: Bloco[] = [];
  const q = rnd(20771);
  // os terraços dos dois lados da praça: três degraus que recuam (como as fachadas da caverna)
  for (const l of [-1, 1])
    for (let z = -2; z < 33; z += 5.5)
      for (let n = 0; n < 3; n++) {
        if (l > 0 && z > 5 && z < 13 && n < 1) continue; // (o arco do rio)
        const x = 9.8 + n * 4.4;
        const h = 3.6 + (q() - 0.5) * 0.7;
        b.push([l > 0 ? x : -x - 4.4, z, 4.4, 5.3, 0, 3.6 * n + h + (n === 2 ? q() * 1.6 : 0)]);
      }
  // o fim da praça, dos dois lados da boca da rua, e as casas da rua do canal
  for (let z = 33; z < 74; z += 5.6)
    for (const l of [-1, 1])
      for (let n = 0; n < 3; n++) {
        const x = (l > 0 ? 3.6 : 8.4) + n * 5;
        b.push([l > 0 ? x : -x - 5, z, 5, 5.4, 0, 3.5 + n * 2.6 + q() * 2.2]);
      }
  // a cidade que segue, colina acima, até a Casa
  for (let k = 0; k < 64; k++) {
    const z = 78 + q() * 34;
    const x = -64 + q() * 128;
    if (x > -8 && x < 4) continue;
    b.push([x, z, 4 + q() * 4, 4, 0, 2.6 + q() * 3.4 + (z - 78) * 0.05]);
  }
  for (let k = 0; k < 40; k++) {
    const l = q() < 0.5 ? -1 : 1;
    b.push([l * (25 + q() * 26), -2 + q() * 76, 5, 5, 0, 4 + q() * 7]);
  }
  return b;
})();
const DADO = { x: 19, z: 142, s: 40, y: 1, a: 32 }; // (o meio do pé dela, o lado, a altura do morro e o giro: uma quina virada para a cidade)
const CANAL = { x0: -0.3, x1: 1.3, z: 12 };

// quem anda pela cidade: de onde a onde, a altura, a roupa, a velocidade (m/s)
interface Passante {
  a: [number, number];
  b: [number, number];
  h: number;
  v: number;
  f: number;
  r: Roupa;
  corre?: number;
}
const GENTE: Passante[] = [
  { a: [-9, 11], b: [-1.5, 27], h: 1.7, v: 1.1, f: 0.1, r: { saia: 0.25, listras: 3, jarro: true } },
  { a: [-8.6, 26], b: [-2.4, 6], h: 1.75, v: 1.0, f: 0.55, r: { saia: 0.08, listras: 1, cabelo: 'curto' } },
  { a: [2.4, 30], b: [3.6, 9.5], h: 1.68, v: 0.9, f: 0.2, r: { saia: 0.24, listras: 2, cabelo: 'solto' } },
  { a: [-7, 15], b: [-3, 24], h: 1.05, v: 2.6, f: 0.0, r: { crianca: true, saia: 0.1, cabelo: 'solto' }, corre: 0.8 },
  { a: [-7.6, 14.2], b: [-3.8, 23.5], h: 1.1, v: 2.6, f: 0.93, r: { crianca: true, saia: 0.08, cabelo: 'curto' }, corre: 0.8 },
  { a: [-6, 60], b: [-3, 20], h: 1.72, v: 1.1, f: 0.35, r: { saia: 0.2, listras: 1 } },
  { a: [-2, 30], b: [-4.6, 62], h: 1.7, v: 1.0, f: 0.6, r: { saia: 0.26, listras: 3, jarro: true } },
  { a: [-7, 44], b: [-1.4, 38], h: 1.7, v: 0.8, f: 0.1, r: { saia: 0.1, listras: 1, cabelo: 'pano' } },
  { a: [8.5, 13.6], b: [2.6, 13.6], h: 1.66, v: 0.9, f: 0.7, r: { saia: 0.23, listras: 2, jarro: true } },
  { a: [-9, 3], b: [8, 4.2], h: 1.75, v: 1.2, f: 0.3, r: { saia: 0.12, listras: 2, cabelo: 'coque' } },
];

const vento = (t: number, x: number) => 0.26 + 0.22 * Math.sin(t * 3.1 - x * 0.3) + 0.09 * Math.sin(t * 7.3 - x);

// ── A CASA ── um dado do tamanho de um morro, girada: de qualquer lugar da cidade veem-se duas faces dela, DOIS e TRÊS, e do alto também o UM.
// `dano` 0..1 = o que a estrela fez: o canto lascado e as rachaduras que descem pelas faces; `frio` 0..1 = até onde a luz dela já escorreu para
// dentro das rachaduras (nenhum fogo: HISTORIA.md B9 e B12)
export interface Dano {
  dano?: number;
  frio?: number;
}
export const pontoCasa = (u: number, v: number, y: number): V3 => {
  const a = u - DADO.s / 2;
  const e = v - DADO.s / 2;
  return [DADO.x + a * Math.cos(DADO.a * G) - e * Math.sin(DADO.a * G), DADO.y + y, DADO.z + a * Math.sin(DADO.a * G) + e * Math.cos(DADO.a * G)];
};
const RACHAS: [number, number, number][][] = [
  // (em cada face, do canto batido: [o ângulo, o comprimento, a semente]; os ângulos valem com o canto em (0, 1))
  [[-0.34, 0.8, 5], [-1.18, 1.05, 11]],
  [[-0.3, 0.75, 31], [-0.8, 1.15, 17], [-1.36, 0.85, 8]],
  [[-0.8, 0.8, 19]],
];
const LASCA = [[0, 0.72], [0.045, 0.75], [0.07, 0.83], [0.12, 0.85], [0.15, 0.92], [0.21, 0.94], [0.25, 1]]; // (a borda quebrada, com o canto em (0, 1))
export const casaDado3d = (R: Risco, o: Dano = {}, perto = false): VItem[] => {
  const s = DADO.s;
  const pc = pontoCasa;
  const casa: VItem[] = [];
  const dn = o.dano ?? 0;
  // `cx`, `cy` = onde está o canto batido nesta face
  const faceC = (at: (u: number, v: number) => V3, pips: number[][], risca: boolean, cx: number, cy: number, n: number) => {
    const q = [at(0, 0), at(0, 1), at(1, 1), at(1, 0)];
    casa.push(...R.f(q, 0), ...R.f(q, n === 2 ? 0.2 : risca ? 0.05 : 0.09, 0));
    if (perto) {
      // (de perto: as fiadas de blocos)
      const r = rnd(n * 37 + 2);
      for (let k = 1; k < 16; k++) {
        casa.push(...R.r([at(0, k / 16), at(1, k / 16)], { fino: true, t: 4 }));
        for (let m = 0; m < 9; m++) { const u = (m + (k % 2) * 0.5 + r() * 0.2) / 9; if (u > 0.02 && u < 0.98) casa.push(...R.r([at(u, k / 16), at(u, (k + 1) / 16)], { fino: true, t: 4 })); }
      }
    }
    if (risca)
      for (let u0 = -0.4; u0 < 1; u0 += perto ? 0.05 : 0.075) {
        const va = Math.max(0, -u0 / 0.4);
        const vb = Math.min(1, (1 - u0) / 0.4);
        if (vb > va) casa.push(...R.r([at(u0 + 0.4 * va, va), at(u0 + 0.4 * vb, vb)], { fino: true, t: perto ? 5 : 0 }));
      }
    casa.push(...R.r([...q, q[0]], { e: perto ? 0.8 : 0.62 }));
    if (dn > 0) {
      const mu = (u: number) => (cx ? 1 - u : u);
      const mv = (v: number) => (cy ? v : 1 - v);
      const e = Math.min(1, dn * 3);
      const bo = LASCA.map(([a, b]) => at(mu(a * e), mv(1 - (1 - b) * e)));
      for (const [ang, l, sd] of RACHAS[n]) {
        const fr = o.frio ?? 0;
        for (const p of racha(0.1, 0.9, ang, l, sd, dn)) {
          const w = p.map(([a, b]) => at(mu(a), mv(b)));
          casa.push(...R.r(w, { e: perto ? 1.5 : 0.75, apaga: true }), ...R.r(w, { e: perto ? 0.4 : undefined, fino: !perto, t: 2 }));
        }
        if (fr > 0) for (const p of racha(0.1, 0.9, ang, l, sd, dn * fr)) casa.push(...R.r(p.map(([a, b]) => at(mu(a), mv(b))), { e: perto ? 0.8 : 0.42, t: 7 }));
      }
      casa.push(...R.f([at(cx, cy), ...bo], 0), ...R.r(bo, { e: perto ? 0.8 : 0.5 }));
    }
    for (const [u, v, k] of pips) {
      const c: V3[] = [];
      const c2: V3[] = [];
      for (let m = 0; m <= 20; m++) {
        const w = 0.078 * (k ?? 1);
        c.push(at(u + Math.cos((m / 20) * TAU) * w, v + Math.sin((m / 20) * TAU) * w));
        if (m >= 11 && m <= 19) c2.push(at(u + Math.cos((m / 20) * TAU) * w * 0.8, v + Math.sin((m / 20) * TAU) * w * 0.8));
      }
      casa.push(...R.f(c, 0), ...R.r(c, { e: perto ? 0.6 : 0.4 }));
      if (perto) casa.push(...R.r(c2, { e: 0.4, t: 5 }));
    }
  };
  if (R.c.p[1] > DADO.y + s) faceC((u, v) => pc(u * s, v * s, s), [[0.5, 0.5, 1.7]], false, 0, 0, 2);
  faceC((u, v) => pc(0, (1 - u) * s, v * s), [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], true, 1, 1, 0);
  faceC((u, v) => pc(u * s, 0, v * s), [[0.27, 0.73], [0.73, 0.27]], false, 0, 1, 1);
  if (dn > 0) {
    // o miolo quebrado: as três quinas da lasca se juntam lá dentro
    const e = Math.min(1, dn * 3) * s;
    const fu = pc(0.11 * e, 0.11 * e, s - 0.11 * e);
    const bor: V3[] = [pc(0, 0, s - 0.28 * e), pc(0.12 * e, 0, s - 0.15 * e), pc(0.25 * e, 0, s), pc(0.13 * e, 0.12 * e, s), pc(0, 0.25 * e, s), pc(0, 0.12 * e, s - 0.15 * e)];
    for (let k = 0; k < 6; k++) casa.push(...R.f([fu, bor[k], bor[(k + 1) % 6]], [0.5, 0.36, 0.62, 0.7, 0.22, 0.16][k], (o.frio ?? 0) > 0 && k % 2 ? 7 : 0), ...R.r([fu, bor[k]], { fino: !perto, e: perto ? 0.35 : undefined }));
  }
  return casa;
};

// alguém a mais na praça (o boato): onde, a altura, a pose e a roupa
export interface Extra {
  x: number;
  z: number;
  h: number;
  p: Pose;
  r: Roupa;
}
// UM QUADRO DA CIDADE. `b` = os segundos desde que a estrela bateu na Casa (negativo = a vida de sempre)
export const cidade3d = (t: number, c: Cam, b = -99, o: Dano & { extra?: Extra[]; so?: boolean } = {}): { cena: VCena; canto: { x: number; y: number }; L: Lente } => {
  const R = new Risco(c);
  const L = R.L;
  const susto = b >= 0 ? salta(b, 0.25, 0.6) : 0;
  const vt = (x: number) => (b >= 0.2 ? -1.1 * Math.exp(-(b - 0.2) * 1.5) + 0.15 : vento(t, x));
  // ── o fundo: a colina, a Casa ──
  const fundo: VItem[] = [];
  const mo: V3[] = [];
  for (let k = 0; k <= 24; k++) mo.push([-190 + k * 16, 9 + 9 * Math.sin(k * 0.9) + 5 * Math.sin(k * 2.1), 260]);
  fundo.push(...R.r(mo, { t: 4, c: true }));
  const s = DADO.s;
  fundo.push(...casaDado3d(R, o));
  // ── o chão: as lajes da praça e da rua, o canal com a água que corre ──
  const chao: VItem[] = [];
  chao.push(...R.f([[-90, 0, 113], [90, 0, 113], [90, 0, -3], [-90, 0, -3]], 0));
  for (let z = -2; z <= 32; z += 3.4) chao.push(...R.r([[-9.6, 0, z], [9.6, 0, z]], { fino: true, t: 4 }));
  for (let x = -9.6; x <= 9.7; x += 3.2) chao.push(...R.r([[x, 0, -2], [x, 0, 32]], { fino: true, t: 4 }));
  for (let z = 36; z <= 72; z += 4) chao.push(...R.r([[-8.2, 0, z], [3.4, 0, z]], { fino: true, t: 4 }));
  const agua: V3[] = [[9.8, 0.01, CANAL.z - 0.8], [CANAL.x0, 0.01, CANAL.z - 0.8], [CANAL.x0, 0.01, 74], [CANAL.x1, 0.01, 74], [CANAL.x1, 0.01, CANAL.z + 0.8], [9.8, 0.01, CANAL.z + 0.8]];
  chao.push(...R.f(agua, 0), ...R.f(agua, 0.2, 4));
  chao.push(...R.r([[9.8, 0.02, CANAL.z - 0.8], [CANAL.x0, 0.02, CANAL.z - 0.8], [CANAL.x0, 0.02, 74]], { t: 1 }), ...R.r([[9.8, 0.02, CANAL.z + 0.8], [CANAL.x1, 0.02, CANAL.z + 0.8], [CANAL.x1, 0.02, 74]], { t: 1 }));
  const w = rnd(311);
  for (let k = 0; k < 46; k++) {
    // (a água corre: do arco para a esquerda, e dobra para a rua)
    const u = (w() * 72 + t * 3.2) % 72;
    const l = w() * 1.2 - 0.6;
    const at = (q: number): V3 => (q < 9 ? [9.6 - q, 0.03, CANAL.z + l] : [0.5 + l, 0.03, CANAL.z + (q - 9)]);
    chao.push(...R.r([at(u), at(u + 0.5 + w() * 0.8)], { fino: true, t: 2 }));
  }
  for (let k = 0; k < 12; k++) {
    // (as janelas acesas na água, partidas pela corrente)
    const z = CANAL.z + 1.4 + k * 2.6;
    const x = CANAL.x0 + 0.2 + ((k * 0.37 + 0.07 * Math.sin(t * 3 + k)) % 1) * 1.1;
    chao.push(...R.r([[x, 0.035, z], [x + 0.12 * Math.sin(t * 5 + k), 0.035, z + 0.7], [x, 0.035, z + 1.3]], { fino: true, t: 6 }));
  }
  // ── as casas ──
  for (const [x, z, lw, ld, y0, h] of BLOCOS) {
    const d = R.dist(x + lw / 2, h * 0.5, z + ld / 2);
    if (z + ld < c.p[2] + 0.3) continue;
    const p = L.cam([x + lw / 2, h / 2, z + ld / 2]);
    if (p[2] < -4 || Math.abs(p[0]) > p[2] * 1.05 + 9) continue;
    const seed = Math.round(x * 13 + z * 7);
    const andares = Math.max(1, Math.round(h / 3.6));
    const i = R.caixa(x, y0, z, x + lw, y0 + h, z + ld, {
      to: 0.24,
      na: (f, at, wd) => {
        const o: VItem[] = [];
        for (let n = 0; n < andares; n++) {
          o.push(...fachada(R, seed + n, y0 + (n * h) / andares, h / andares, d, n === 0)(f, at, wd));
          if (n && d < 60) o.push(...R.r([at(0, y0 + (n * h) / andares), at(1, y0 + (n * h) / andares)], { fino: true }));
        }
        return o;
      },
    });
    // no terraço: uma escada de mão, um jarro, alguém olhando
    const g = (seed * 2654435761) >>> 0;
    if (d < 62 && g % 5 === 0) for (const k of [0, 0.42]) i.push(...R.r([[x + 0.5 + k, y0 + h, z + 0.4], [x + 0.6 + k, y0 + h + 2, z + 1.6]], { fino: true }));
    R.bota(d, i);
    if (d < 58 && g % 4 === 1 && c.p[1] > 4) gente3d(R, x + lw * 0.5, y0 + h, z + 0.9, 1.6, b >= 0 ? mistura(EM_PE, ABAIXA(-1), susto) : { ...EM_PE, bd: [20 + 60 * de(Math.sin(t * 1.4 + seed), 0, 1), 60 + 90 * de(Math.sin(t * 1.4 + seed), 0, 1)] }, { saia: 0.22, listras: 1 }, vt(x));
  }
  // os varais de pano de um lado ao outro da rua, e na praça
  for (const [xa, ya, za, xb, yb, zb] of [[-8.4, 5, 36, 3.6, 5.6, 36.5], [-8.4, 6.4, 47, 3.6, 5.8, 47], [-9.8, 6.8, 20, -9.8, 6.4, 31]]) {
    const i: VItem[] = [];
    const at = (u: number): V3 => [mix(xa, xb, u), mix(ya, yb, u) - 1.1 * Math.sin(u * Math.PI), mix(za, zb, u)];
    i.push(...R.r([0, 0.25, 0.5, 0.75, 1].map(at), { fino: true, c: true }));
    for (let k = 0; k < 6; k++) {
      const u0 = 0.1 + k * 0.14;
      const q = at(u0);
      const q2 = at(u0 + 0.09);
      const bl = 0.35 * Math.sin(t * 2.7 + k * 1.3) + (b >= 0.2 ? -1.2 * Math.exp(-(b - 0.2) * 1.6) : 0);
      const pano: V3[] = [q, q2, [q2[0] + bl * 0.4, q2[1] - 1.25, q2[2] - bl], [q[0] + bl * 0.4, q[1] - 1.1 - (k % 2) * 0.4, q[2] - bl]];
      i.push(...R.f(pano, 0), ...R.f(pano, k % 2 ? 0.5 : 0.25), ...R.r([...pano, pano[0]], { fino: true }));
    }
    R.bota(R.dist((xa + xb) / 2, 5, (za + zb) / 2), i);
  }
  // ── as três casas baixas da praça (as da conversa, no capítulo 4) ──
  for (const [x, z, lw, ld, k] of [[5, 15, 4.5, 6, 1], [5, 22, 4.5, 5.5, 2], [-9.5, 2, 5.5, 6.5, 3]])
    for (const p of [0, 1]) R.bota(R.dist(x + lw / 2, 1.2, z + ld * (0.25 + p * 0.5)), R.caixa(x, 0, z + (p * ld) / 2, x + lw, 2.7, z + ((p + 1) * ld) / 2, { na: fachada(R, k * 31 + p, 0, 2.7, R.dist(x, 1, z), true) }));
  // ── O SINO, com o badalo (na caverna ele não tem mais) ──
  {
    const x = -5.5;
    const z = 19;
    const a = b >= 0.2 ? 24 * Math.sin((b - 0.2) * 7) * Math.exp(-(b - 0.2) * 0.8) : 17 * Math.sin(t * 2.6);
    const i: VItem[] = [];
    for (const l of [-1.15, 1.15]) i.push(...R.caixa(x + l - 0.22, 0, z - 0.22, x + l + 0.22, 3.7, z + 0.22, { fr: 0.3 }));
    i.push(...R.caixa(x - 1.6, 3.7, z - 0.28, x + 1.6, 4.1, z + 0.28, { fr: 0.3 }));
    const g = (px: number, py: number): V3 => [x + px * Math.cos(a * G) - py * Math.sin(a * G), 3.65 + px * Math.sin(a * G) + py * Math.cos(a * G), z];
    const boca = [[-0.18, -0.15], [-0.36, -0.45], [-0.46, -1.1], [-0.7, -1.5], [0.7, -1.5], [0.46, -1.1], [0.36, -0.45], [0.18, -0.15]].map(([m, n]) => g(m, n));
    const ba = -a * 1.5;
    i.push(...R.f(boca, 0), ...R.f(boca, 0.7), ...R.r([...boca, boca[0]]), ...R.r([g(-0.52, -1.22), g(0.52, -1.22)], { apaga: true }));
    i.push(...R.r([g(0, -1.3), g(Math.sin(ba * G) * 0.5, -1.95)], { e: 0.4 }));
    const q = L.ponto(g(Math.sin(ba * G) * 0.52, -2));
    if (q) i.push({ dot: [q.x, q.y, 0.14 * q.k] });
    // o som: os arcos que se abrem
    if (Math.abs(a) > 11) for (const l of [-1, 1]) for (const r of [1.7, 2.3]) i.push(...R.r([0.5, 0.2, -0.1, -0.4].map((v): V3 => [x + l * Math.cos(v) * r, 2.6 + Math.sin(v) * r, z]), { fino: true, c: true }));
    R.bota(R.dist(x, 2, z), i);
    // quem puxa a corda
    const px = x - 1.9;
    i.push(...R.r([g(-0.1, 0), [px + 0.3, 2.1 + 0.25 * Math.sin(t * 2.6), z - 0.2]], { fino: true }));
    gente3d(R, px, 0, z - 0.2, 1.7, b >= 0 ? mistura(EM_PE, ABAIXA(-1), susto) : { ...EM_PE, bd: [150 + 14 * Math.sin(t * 2.6), 168], be: [-20, -30], inc: 7 * Math.sin(t * 2.6 + 1) }, { saia: 0.1, listras: 1, cabelo: 'pano' }, vt(px));
  }
  // ── A MESA DE LANCE: a laje e o dado POUSADO, reto, parado; os velhos em volta ──
  {
    const i = [...R.caixa(5.4, 0, 8.1, 5.7, 0.8, 8.9), ...R.caixa(7.3, 0, 8.1, 7.6, 0.8, 8.9), ...R.caixa(5.2, 0.8, 7.7, 7.8, 0.98, 9.3, { fr: 0.2, to: 0.5 }), ...R.caixa(6.35, 0.98, 8.35, 6.7, 1.33, 8.7, { fr: 0.9, to: 0.7 })];
    R.bota(R.dist(6.5, 0.8, 8.5), i);
    for (const [x, z, l] of [[4.7, 8.6, 1], [8.3, 8.4, -1], [6.4, 9.9, 1]]) gente3d(R, x, 0, z, 1.62, b >= 0 ? mistura({ ...EM_PE, inc: 5 * l }, ABAIXA(-1), susto) : { ...EM_PE, inc: 6 * l + 1.5 * Math.sin(t + x), bd: [24 + 18 * Math.sin(t * 1.7 + x), 80], be: [-20, -8], cab: 5 * Math.sin(t * 0.9 + z) }, { saia: 0.25, listras: 2, cabelo: l > 0 ? 'coque' : 'curto' }, vt(x));
  }
  // a ponte sobre o canal e a cabra que não quer passar
  R.bota(R.dist(0.5, 0.2, 24), R.caixa(-1, 0.02, 23.2, 2, 0.24, 24.6, { fr: 0.4, to: 0.45 }));
  // ── a gente que passa ──
  for (const e of o.extra ?? []) gente3d(R, e.x, 0, e.z, e.h, e.p, e.r, vt(e.x));
  for (const g of o.so ? [] : GENTE) {
    const len = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]);
    const T = Math.min(t, b >= 0 ? t - b : t);
    const u = (g.f + (T * g.v) / len) % 2;
    const ida = u < 1;
    const k = ida ? u : 2 - u;
    const x = mix(g.a[0], g.b[0], k);
    const z = mix(g.a[1], g.b[1], k);
    const sx = (g.b[0] - g.a[0]) * (ida ? 1 : -1);
    const dir = Math.abs(sx) < 0.8 ? 1 : Math.sign(sx);
    const lado = cl(Math.abs(sx) / len + 0.35);
    const p = andando(((T * g.v) / (g.h * 0.42)) * Math.PI * 0.62 + g.f * 9, dir, g.corre ?? 0);
    const m: Pose = { le: [p.le[0] * lado, p.le[1] * lado], ld: [p.ld[0] * lado, p.ld[1] * lado], be: p.be, bd: g.r.jarro ? [128, 188] : p.bd, inc: p.inc };
    gente3d(R, x, 0, z, g.h, b >= 0 ? mistura({ ...m }, ABAIXA(-1), susto) : m, { ...g.r, jarro: g.r.jarro && b < 0.3 }, vt(x));
  }
  // a fumaça das cozinhas, que o vento leva
  for (const [x, y, z] of [[-12, 11.5, 14], [13, 11.2, 20], [-15, 9.6, 41], [9, 10.5, 45], [-30, 7, 88], [6, 6.6, 92]] as V3[]) {
    const i: VItem[] = [];
    for (let k = 0; k < 7; k++) {
      const u = ((k + t * 0.55) % 7) / 7;
      const p = L.ponto([x + Math.sin(u * 5 + z) * 0.5 + u * u * 4 * (0.4 + vt(x)), y + u * 5.5, z]);
      if (p && p.z > 6) i.push({ p: [-2, -1, 0, 1, 2].map((a) => [p.x + Math.sin(a * 0.8) * (0.25 + u) * p.k, p.y - Math.cos(a * 0.8) * (0.2 + u * 0.7) * p.k]), c: true, fino: true, t: u > 0.6 ? 4 : 5 });
    }
    R.o.push({ d: R.dist(x, y, z), i });
  }
  R.o.sort((m, n) => n.d - m.d);
  const pt = L.ponto(pontoCasa(0, 0, s)) ?? { x: 60, y: 10 };
  return { cena: { g: [{ i: [], ferve: 0 }, { i: fundo, ferve: 3, treme: 0.08 }, { i: chao, ferve: 0, treme: 0 }, { i: R.o.flatMap((q) => q.i), ferve: 2, treme: 0.07 }] }, canto: { x: pt.x, y: pt.y }, L };
};
// uma pessoa de pé no espaço (de longe, só um risco com a cabeça)
function gente3d(R: Risco, x: number, y: number, z: number, h: number, p: Pose, r: Roupa, v: number) {
  const q = R.L.ponto([x, y, z]);
  if (!q || q.z < 4 || Math.abs(q.x - 60) > 75) return;
  const d = R.dist(x, y + 0.8, z);
  const a = h * q.k;
  if (a < 1.5) return R.bota(d, [{ p: [[q.x, q.y], [q.x, q.y - a * 0.75]] }, { dot: [q.x, q.y - a * 0.9, 0.2] }]);
  R.bota(d, [{ f: [[q.x - a * 0.16, q.y], [q.x + a * 0.16, q.y], [q.x + a * 0.34, q.y + a * 0.07], [q.x - a * 0.05, q.y + a * 0.07]], k: 0.35, t: 4 }, ...figura(q.x, q.y, a, p, { ...r, vento: v })]);
}

// ══ OS PLANOS DA CIDADE ══
const com = (c: VCena, i: VItem[]): VCena => ((c.g[0].i = i), c);
// 1 · do alto: a câmera desce da altura das estrelas até o «balcão» de onde o jogador a verá, um dia, embaixo da terra
export const doAlto = (t: number): VCena => {
  const u = suave(t / 7.6) ** 0.8;
  const c: Cam = { p: [mix(-20, -1.2, u), mix(58, 11.5, u), mix(-44, -7.5, u)], yaw: mix(13, 2, u), pitch: mix(-17, -6.5, u), f: mix(56, 60, u) };
  return com(cidade3d(t, c).cena, ceu(t, { ate: 40, anda: 0.4 }));
};
// 2 · na praça, na altura dos olhos: o sino de um lado, o canal do outro, a rua e, no fim dela, a Casa
export const naPraca = (t: number): VCena => {
  const u = t / 5.2;
  const c: Cam = { p: [mix(-2.6, -2.2, suave(u)), 1.75 + 0.03 * Math.sin(t * 5), mix(8.8, 14, u)], yaw: mix(8, 5, suave(u)), pitch: 6.5, f: 58 };
  return com(cidade3d(t + 11, c).cena, ceu(t + 7, { ate: 40, anda: 0.4, esc: 1.2 }));
};
// 3 · de perto, à mesa: os dois mais velhos e a criança (no capítulo 4, a cadeira dela está vazia). Pela janela, a estrela pisca
export const aMesa = (t: number): VCena => {
  const i: VItem[] = [];
  const v = 0.05 * Math.sin(t * 2);
  // a parede do fundo, a janela com o céu, a prateleira com as bilhas, o pano
  const par: VItem[] = [];
  for (let k = -5; k < 9; k++) par.push({ p: [[-4, 6 + k * 5.4], [124, 6 + k * 5.4]], fino: true, t: 4 });
  const q = rnd(44);
  for (let k = -5; k < 9; k++) for (let x = -3 + q() * 9; x < 124; x += 9 + q() * 7) par.push({ p: [[x, 6 + k * 5.4], [x, 11.4 + k * 5.4]], fino: true, t: 4 });
  const jan = [[48, 24], [48, 11], [50.5, 7.4], [60, 5.4], [69.5, 7.4], [72, 11], [72, 24]];
  par.push({ f: jan, k: 0 });
  const cé = ceu(t, { ate: 23, anda: 0.6, esc: 1.3 }).filter((s) => { const x = 'dot' in s ? s.dot[0] : 'p' in s ? s.p[0][0] : 0; const y = 'dot' in s ? s.dot[1] : 'p' in s ? s.p[0][1] : 0; return x > 50 && x < 70 && y > 9; });
  const br = de(t, 1.9, 2.5);
  par.push(...cé, { dot: [54 + br * 2.4, 11.5 + br * 0.5, 0.3 + 0.5 * br] } as VPonto);
  if (br > 0) for (const a of [0, 1, 2, 3]) par.push({ p: [[54 + br * 2.4, 11.5 + br * 0.5], [54 + br * 2.4 + Math.cos(a * TAU / 4) * br * (2 + Math.sin(t * 20)), 11.5 + br * 0.5 + Math.sin(a * TAU / 4) * br * (2 + Math.sin(t * 20))]], fino: true });
  par.push({ p: jan, e: 0.7 }, { p: [[46, 24], [74, 24]], e: 0.9 });
  par.push({ p: [[84, 15], [110, 15]], e: 0.7 });
  for (const [x, w, h] of [[88, 2.6, 6], [95, 1.8, 4], [101, 2.9, 5], [107, 1.7, 7]]) {
    const b = [[x - w * 0.4, 14.7], [x - w, 14.7 - h * 0.45], [x - w * 0.35, 14.7 - h * 0.85], [x - w * 0.55, 14.7 - h], [x + w * 0.55, 14.7 - h], [x + w * 0.35, 14.7 - h * 0.85], [x + w, 14.7 - h * 0.45], [x + w * 0.4, 14.7]];
    par.push({ f: b, k: 0 }, { f: b, k: 0.35, t: 0 }, { p: [...b, b[0]] }, { p: [[x - w * 0.9, 14.7 - h * 0.5], [x, 14.7 - h * 0.42], [x + w * 0.9, 14.7 - h * 0.5]], apaga: true, fino: true });
  }
  const pano = [[12, 8], [30, 8], [29.5 + v * 8, 26], [21, 24.5 + v * 10], [12.5 + v * 8, 26.5]];
  par.push({ f: pano, k: 0 }, { f: pano, k: 0.3, t: 0 }, { p: [[10, 8], [32, 8]], e: 0.6 });
  for (let k = 0; k < 3; k++) par.push({ p: Array.from({ length: 13 }, (_, n) => [12.6 + n * 1.42, 12 + k * 4.2 + (n % 2 ? 1.4 : 0)]), apaga: true, e: 0.45 });
  // a luz da candeia: a poça de claridade
  const lz = 0.24 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23);
  par.push({ f: roda(60, 31, 34, 24, 13), k: lz * 0.55, t: 4 });
  // a criança, no meio, atrás da mesa: balança a cabeça, molha o pão; depois se vira para a janela
  const vira = de(t, 2.3, 2.9);
  const cr = figura(60, 53, 38, { ...EM_PE, be: [mix(-34, -30, vira), mix(-14 + 22 * Math.sin(t * 3.4), -10, vira)], bd: [mix(38, 60, vira), mix(12, 172, vira)], inc: 2 * Math.sin(t * 2.2) - 4 * vira, cab: 7 * Math.sin(t * 2.2) - 15 * vira }, { crianca: true, saia: 0.1, listras: 1, vento: v, rosto: vira > 0.5 ? 2 : 0 });
  // os dois, de lado, sentados de frente um para o outro
  const come = (f: number) => 0.5 + 0.5 * Math.sin(t * 1.9 + f);
  const e = figura(27, 57, 52, { ...EM_PE, be: [30, 74], bd: [mix(38, 52, come(0)), mix(86, 138, come(0))], inc: 5 + 2 * come(0), cab: 3 + 6 * come(0) }, { saia: 0.12, listras: 2, cabelo: 'coque', vento: v, rosto: 1 });
  const d = figura(93, 57, 53, { ...EM_PE, be: [mix(-36, -46, come(2.4)), mix(-80, -124, come(2.4))], bd: [-26, -72], inc: -5, cab: -3 - 5 * de(t, 2.6, 3.1) - 3 * come(2.4) }, { saia: 0.12, listras: 1, cabelo: 'curto', vento: v, rosto: -1 });
  i.push(...cr);
  // a mesa: a laje, a toalha de dentes, as tigelas, o pão, a candeia; e, talhados, os lugares de cada um (três)
  const ta = [[33, 37.5], [87, 37.5], [92, 42.5], [28, 42.5]];
  const mesa: VItem[] = [{ f: ta, k: 0 }, { f: ta, k: 0.5 }, { p: [...ta, ta[0]], e: 0.7 }, { f: [[28, 42.5], [92, 42.5], [92, 45], [28, 45]], k: 0 }, { f: [[28, 42.5], [92, 42.5], [92, 45], [28, 45]], k: 0.16, t: 4 }, { p: [[28, 42.5], [28, 45], [92, 45], [92, 42.5]], e: 0.6 }];
  mesa.push({ p: Array.from({ length: 41 }, (_, n) => [28.6 + n * 1.57, n % 2 ? 44.4 : 43]), fino: true });
  for (const [x, y] of [[41, 40.4], [60, 39.6], [79, 40.4]]) {
    const b = [[x - 3.2, y - 1.6], [x + 3.2, y - 1.6], [x + 1.9, y + 0.7], [x - 1.9, y + 0.7]];
    mesa.push({ f: roda(x, y + 0.7, 3.4, 14, 0.7), k: 0 }, { f: b, k: 0 }, { f: b, k: 0.9 }, { p: roda(x, y - 1.6, 3.2, 14, 0.75), apaga: true }, { f: roda(x, y - 1.6, 2.7, 12, 0.5), k: 0.2, t: 4 });
  }
  const fl = 1 + 0.18 * Math.sin(t * 17) + 0.1 * Math.sin(t * 29);
  mesa.push({ f: [[68, 39.8], [73.5, 39.8], [72.6, 38], [68.6, 38]], k: 1 }, { f: [[69.8, 37.8], [70.1 + 0.3 * Math.sin(t * 13), 37.8 - 3.4 * fl], [71.4, 37.8]], k: 1, t: 6 });
  mesa.push({ f: roda(50.5, 39.6, 2.6, 12, 1.2), k: 0.75, t: 0 }, { p: [[49, 38.9], [50, 40.2]], apaga: true }, { p: [[51, 38.7], [52, 40]], apaga: true });
  // (a mesa até o chão: os pés e o pano pendurado; e as vigas do teto)
  mesa.unshift({ f: [[29, 44], [91, 44], [89, 62], [31, 62]], k: 0 }, { f: [[29, 44], [91, 44], [89, 62], [31, 62]], k: 0.07, t: 4 });
  for (const x of [31, 86]) mesa.push({ f: [[x, 45], [x + 3, 45], [x + 2.6, 62], [x + 0.4, 62]], k: 0.4, t: 5 }, { p: [[x, 45], [x + 0.4, 62]] }, { p: [[x + 3, 45], [x + 2.6, 62]] });
  for (let k = 0; k < 6; k++) { const x = 6 + k * 22; par.push({ f: roda(x, -1.5, 2.1, 12), k: 0 }, { f: roda(x, -1.5, 2.1, 12), k: 0.3, t: 5 }, { p: roda(x, -1.5, 2.1, 12) }, { p: roda(x, -1.5, 1, 9), fino: true, t: 5 }); }
  const g: VCena['g'] = [{ i: par, ferve: 0 }, { i, ferve: 2 }, { i: [...e, ...d], ferve: 2 }, { i: mesa, ferve: 4 }];
  for (const x of g) x.esc = [1.22 + 0.012 * t, 60, 16];
  return { g, luz: 0.02 + 0.015 * Math.sin(t * 7) };
};
// 4 · do alto outra vez: a estrela bate no canto da Casa, e o clarão varre a cidade de longe para perto
export const BATE = 0.85;
export const bateNaCidade = (t: number, passo: number): VCena => {
  const b = t - BATE;
  const tr = b >= 0 ? 1.7 * Math.exp(-b * 3.6) : 0;
  const c: Cam = { p: [-3, 15 - 0.4 * t, -12 + (b > 0 ? -1.6 * (1 - Math.exp(-b * 2)) : 0)], yaw: 3 + tr * 0.35 * Math.sin(passo * 2.4), pitch: -4.5 + tr * 0.3 * Math.cos(passo * 3.1), f: 66 };
  const { cena, canto } = cidade3d(20 + t, c, b, b > 0 ? { dano: cl(0.3 + b * 0.9), frio: cl((b - 1) / 3) } : {});
  const { x: qx, y: qy } = canto;
  const i: VItem[] = [];
  const q = rnd(313);
  if (b < 0) {
    const k = cl(t / BATE) ** 2;
    i.push(...estrela(mix(-8, qx, k), mix(1, qy, k), Math.atan2(qy - 1, qx + 8), mix(2.3, 1.5, k), t, 40, 16));
  } else {
    const F = Math.exp(-b * 2.6);
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * TAU + (q() - 0.5) * 0.2;
      const l1 = mix(3, 18 + 34 * q(), 1 - Math.exp(-b * 9));
      const l0 = l1 * mix(0.12, 0.93, 1 - Math.exp(-b * 3.2));
      if (l1 - l0 > 0.7 && F > 0.18) i.push({ p: [[qx + Math.cos(a) * l0, qy + Math.sin(a) * l0 * 0.8], [qx + Math.cos(a) * l1, qy + Math.sin(a) * l1 * 0.8]], e: 0.8 * F, reto: true });
    }
    for (let k = 0; k < 54; k++) {
      const a = q() * TAU;
      const vv = (12 + 40 * q()) * (1 - Math.exp(-b * 1.7));
      i.push({ dot: [qx + Math.cos(a) * vv, qy + Math.sin(a) * vv * 0.5 + 8 * b * b * (0.3 + q()), 0.36 * Math.max(0.4, 1 - b * 0.35)], t: b > 1.1 ? 4 : 2 });
    }
    if (b < 0.17) i.push({ f: roda(qx, qy, 14 - b * 26, 20), k: 1, t: 9 });
    // os pedaços da Casa que caem, e o pó que eles levantam ao pé dela
    for (let k = 0; k < 15; k++) {
      const vx = (q() - 0.62) * 15;
      const x = qx + vx * b;
      const y = qy + 1 + -5 * q() * b + 9.5 * b * b;
      if (y < 25) i.push(...caco(x, y, 0.5 + 1.1 * q() * q(), b * 5 + k, k));
    }
    for (let k = 0; k < 9; k++) i.push({ f: roda(qx - 8 + k * 3.2, 25 - 3.4 * (1 - Math.exp(-b * 1.1)) * (1 + (k % 3) * 0.4), 1.5 + 3 * (1 - Math.exp(-b * 1.4)), 10), k: 0.42 * cl(b * 2) * Math.exp(-b * 0.35), t: 5 });
    // a onda de poeira que vem da Casa, rente ao chão, por cima dos telhados
    const L = lente(c);
    const z = mix(112, -6, 1 - Math.exp(-b * 0.95));
    for (let n = 0; n < 22; n++) {
      const x = -52 + n * 5 + 2 * Math.sin(n * 7.7);
      const p = L.ponto([x, 1 + 2.4 * Math.abs(Math.sin(n * 2.3 + b * 3)), z + 3 * Math.sin(n * 1.9)]);
      if (p) i.push({ f: roda(p.x, p.y, 2.7 * p.k, 10, 1.9 * p.k), k: 0.42 * Math.exp(-b * 0.45), t: b > 1.2 ? 4 : -1 });
    }
  }
  cena.g.push({ i });
  cena.luz = b < 0 ? 0.1 * cl(t / BATE) : b < 0.17 ? 1 : 0.95 * Math.exp(-(b - 0.17) * 1.8);
  return com(cena, ceu(20 + t, { ate: 40, n: b > 0 && b < 0.7 ? 0 : 78 }));
};
