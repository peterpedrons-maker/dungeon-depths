// A CIDADE DE ANTES (teste, 22/12; pedido do Pedro: a cidade no prólogo, com profundidade, para doer no capítulo 4). É um lugar em 3D de verdade,
// riscado a giz: caixas em perspectiva, do mais longe para o mais perto, cada uma apagando o que cobre. O DESENHO DELA É A CIDADE DOS ECOS
// (rooms/c4osqueficaram.ts): a mesma praça, o canal que entra pelo arco e dobra para a rua, o sino, a mesa de lance, as três casas, os terraços; e o
// 1º plano olha do mesmo lugar de onde o jogador a verá, do balcão. Aqui ela está viva: o sino tem badalo, há gente à mesa, há céu, e a Casa no fim.
// Medidas em metros: x para a direita, y para cima, z para a frente (na sala: x = −x, z = z + 76).
import { hash, rnd } from '../../scene/chalkdraw';
import { ABAIXA, ceu, nuvens } from './estrelaviva';
import { caco, dado, desfaz, giro, racha } from './pecasvivas';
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
  dia = false; // (de dia, as faces viradas para o sol, à esquerda, são claras; as outras ficam na sombra)
  constructor(public c: Cam) {
    this.L = lente(c);
  }
  dist(x: number, y: number, z: number) {
    return Math.hypot(x - this.c.p[0], (y - this.c.p[1]) * 0.6, z - this.c.p[2]);
  }
  sombra?: [number, number, number, number]; // // (a sombra da Casa: do fundo até este z, tudo é giz velho)
  // `em` = [x, z]: onde a coisa está (só para a sombra da Casa)
  naSombra(em?: [number, number]) {
    return !!this.sombra && !!em && em[1] > this.sombra[0] && em[0] > this.sombra[1] && em[0] < this.sombra[2];
  }
  bota(d: number, i: VItem[], livre = false, em?: [number, number]) {
    if (this.naSombra(em)) i = i.map((q) => ('f' in q ? { ...q, k: q.k * 0.3, t: 4 } : 'p' in q && q.apaga ? q : { ...q, t: 'p' in q && !q.fino ? 5 : 4 }));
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
      if (this.dia && t === 4) t = 5;
      i.push(...this.f(ps, k, t)); // (o cheio já apaga o que está atrás)
      i.push(...this.r([...ps, ps[0]], { e: o.e }));
    };
    const w = x1 - x0;
    const d = z1 - z0;
    const D = this.dia;
    if (cy > y1) face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], D ? 0.52 : o.to ?? 0.2, 4);
    if (cx < x0) {
      face([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], D ? 0.42 : o.la ?? 0.14, 4);
      if (o.na) i.push(...o.na('esq', (u, y) => [x0, y, z0 + u * d], d));
    }
    if (cx > x1) {
      face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], D ? 0.03 : o.la ?? 0.14, 4);
      if (o.na) i.push(...o.na('dir', (u, y) => [x1, y, z0 + u * d], d));
    }
    if (cz < z0) {
      face([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], D ? Math.max(o.fr ?? 0, 0.2) : o.fr ?? 0, D ? 4 : undefined);
      if (o.na) i.push(...o.na('fr', (u, y) => [x0 + u * w, y, z0], w));
    }
    return i;
  }
}

// A ERA (o tempo passando: tempoviva.ts): 0 = a cidade viva; 1 = a ruína. O quadro inteiro lê daqui: as janelas que se apagam uma a uma, as casas que
// caem, quem já não está (`cidade3d` a acerta no começo de cada quadro)
let ERA = 0;
const sumiu = (n: number) => ERA > 0 && hash(n * 31 + 7, n * 17 + 3) * 0.94 + 0.03 < ERA;

// ── uma casa de pedra: a porta em arco, as janelas acesas, a barra de dentes, as pontas das vigas ──
export const fachada = (R: Risco, seed: number, y0: number, h: number, d: number, porta: boolean) => (_f: string, at: (u: number, y: number) => V3, w: number): VItem[] => {
  const q = rnd(seed * 977 + (_f === 'fr' ? 3 : 71));
  const i: VItem[] = [];
  if (d > 110) return i;
  const n = Math.max(1, Math.round(w / 2.3));
  const pd = porta ? Math.floor(q() * n) : -1;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const m = 0.42 / w;
    const acesa = q() < 0.52 && !sumiu(seed * 11 + k + (_f === 'fr' ? 0 : 500));
    if (k === pd) {
      const a: V3[] = [at(u - m * 1.15, y0), at(u - m * 1.15, y0 + 1.5), at(u - m * 0.7, y0 + 1.95), at(u, y0 + 2.1), at(u + m * 0.7, y0 + 1.95), at(u + m * 1.15, y0 + 1.5), at(u + m * 1.15, y0)];
      if (R.dia) i.push(...R.f(a, 0));
      else if (acesa) i.push(...R.f(a, 0.6, 6));
      i.push(...R.r(a, { fino: d > 24 }));
    } else {
      const a: V3[] = [at(u - m * 0.8, y0 + 1.35), at(u - m * 0.8, y0 + 2.15), at(u + m * 0.8, y0 + 2.15), at(u + m * 0.8, y0 + 1.35)];
      // (de dia, a janela é um buraco escuro)
      if (R.dia) i.push(...R.f(a, 0), ...(d < 40 ? R.r([...a, a[0]], { fino: true }) : []));
      else if (acesa) i.push(...R.f(a, 1, 6));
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
  if (ERA > 0.35 && d < 60) {
    // (a ruína: rachas que descem da beira, e o reboco que caiu)
    const q2 = rnd(seed * 71 + 5);
    for (let k = 0; k < Math.round(w * 0.45); k++) {
      const quer = q2();
      let u = q2();
      const l = 0.5 + q2() * 2.2;
      const r = q2() < 0.35 ? 0.4 + q2() * 1.4 : 0; // (umas nascem no meio da parede)
      const p: V3[] = [];
      for (let m = 0; m <= 5; m++) {
        p.push(at(cl(u), Math.max(y0, y0 + h - 0.25 - r - (l * m) / 5)));
        u += ((q2() - 0.5) * 0.75) / w;
      }
      if (quer < (ERA - 0.35) * 1.4) i.push(...R.r(p, { fino: true, t: d > 34 ? 4 : 5 }));
    }
  }
  if (d < 46 && !sumiu(seed + 900)) {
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
export const DADO = { x: 19, z: 142, s: 40, y: 1, a: 32 }; // (o meio do pé dela, o lado, a altura do morro e o giro: uma quina virada para a cidade)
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
  mini?: boolean; // pequena no horizonte: só a forma, as pintas e o canto partido
  claro?: boolean; // ao sol, limpa (a 3ª história do Contador): o topo e a face da direita (a do DOIS) claros, a da esquerda na sombra; as rachas mais finas
}
export const pontoCasa = (u: number, v: number, y: number): V3 => {
  const a = u - DADO.s / 2;
  const e = v - DADO.s / 2;
  return [DADO.x + a * Math.cos(DADO.a * G) - e * Math.sin(DADO.a * G), DADO.y + y, DADO.z + a * Math.sin(DADO.a * G) + e * Math.cos(DADO.a * G)];
};
const RACHAS: [number, number, number][][] = [
  // (em cada face, do canto batido: [o ângulo, o comprimento, a semente]; os ângulos valem com o canto em (0, 1))
  [[-0.42, 0.75, 5], [-1.2, 0.8, 11]],
  [[-0.35, 0.8, 31], [-0.85, 0.95, 17], [-1.4, 0.65, 8]],
  [],
];
// O BURACO no canto (Pedro, 22/12: com a lasca pequena, «ainda parecia o formato dela normal lá em cima»). O canto inteiro se foi: a beira quebrada desce
// por cada face em degraus de blocos, volta por cima, mais atrás, e por cima dela só se vê o céu. Cada beira é uma lista de [a que distância da
// quina, a que altura (1 = o topo)], em pedaços do lado da Casa
const BEIRA_A = [[0.44, 1], [0.44, 0.945], [0.385, 0.945], [0.385, 0.9], [0.32, 0.88], [0.32, 0.815], [0.25, 0.8], [0.235, 0.74], [0.165, 0.72], [0.15, 0.655], [0.085, 0.63], [0.07, 0.56], [0, 0.53]];
const BEIRA_B = [[0, 0.53], [0.06, 0.58], [0.075, 0.655], [0.14, 0.67], [0.155, 0.73], [0.215, 0.74], [0.225, 0.81], [0.29, 0.83], [0.3, 0.885], [0.355, 0.9], [0.36, 0.955], [0.41, 0.965], [0.41, 1]];
const BEIRA_T = [[0.41, 0, 1], [0.44, 0.07, 0.985], [0.41, 0.11, 0.93], [0.43, 0.2, 0.915], [0.36, 0.24, 0.86], [0.37, 0.31, 0.845], [0.29, 0.34, 0.8], [0.27, 0.42, 0.835], [0.17, 0.41, 0.82], [0.15, 0.47, 0.9], [0.06, 0.46, 0.93], [0.05, 0.48, 0.99], [0, 0.44, 1]]; // (atrás: [ao longo da face B, para dentro, a altura]: o topo também cedeu, e por cima dela só há céu)
export const casaDado3d = (R: Risco, o: Dano = {}, perto = false): VItem[] => {
  const s = DADO.s;
  const pc = pontoCasa;
  const casa: VItem[] = [];
  const dn = o.dano ?? 0;
  // `cx`, `cy` = onde está o canto batido nesta face
  const faceC = (at: (u: number, v: number) => V3, pips: number[][], risca: boolean, cx: number, cy: number, n: number) => {
    const q = [at(0, 0), at(0, 1), at(1, 1), at(1, 0)];
    casa.push(...R.f(q, 0), ...(o.claro ? R.f(q, [0.2, 0.6, 0.85][n], [5, 0, 1][n]) : R.f(q, n === 2 ? 0.2 : risca ? 0.05 : 0.09, 0)));
    const ap = o.claro && n !== 0 ? { apaga: true } : {};
    if (o.claro) risca = n === 0;
    if (perto) {
      // (de perto: as fiadas de blocos)
      const r = rnd(n * 37 + 2);
      for (let k = 1; k < 16; k++) {
        casa.push(...R.r([at(0, k / 16), at(1, k / 16)], { fino: true, t: 4, ...ap }));
        for (let m = 0; m < 9; m++) { const u = (m + (k % 2) * 0.5 + r() * 0.2) / 9; if (u > 0.02 && u < 0.98) casa.push(...R.r([at(u, k / 16), at(u, (k + 1) / 16)], { fino: true, t: 4, ...ap })); }
      }
    }
    if (risca)
      for (let u0 = -0.4; u0 < 1; u0 += perto ? 0.05 : o.mini ? 0.2 : 0.075) {
        const va = Math.max(0, -u0 / 0.4);
        const vb = Math.min(1, (1 - u0) / 0.4);
        if (vb > va) casa.push(...R.r([at(u0 + 0.4 * va, va), at(u0 + 0.4 * vb, vb)], { fino: true, t: perto ? 5 : 0 }));
      }
    casa.push(...R.r([...q, q[0]], { e: perto ? 0.8 : 0.62 }));
    if (dn > 0) {
      const mu = (u: number) => (cx ? 1 - u : u);
      const mv = (v: number) => (cy ? v : 1 - v);
      for (const [ang, l, sd] of o.mini ? [] : RACHAS[n]) {
        const fr = o.frio ?? 0;
        for (const p of racha(0.13, 0.7, ang, l, sd, dn)) {
          const w = p.map(([a, b]) => at(mu(a), mv(b)));
          if (o.claro) casa.push(...R.r(w, { e: 0.55, apaga: true }));
          else casa.push(...R.r(w, { e: perto ? 1.5 : 0.75, apaga: true }), ...R.r(w, { e: perto ? 0.4 : undefined, fino: !perto, t: 2 }));
        }
        if (fr > 0) for (const p of racha(0.13, 0.7, ang, l, sd, dn * fr)) casa.push(...R.r(p.map(([a, b]) => at(mu(a), mv(b))), { e: perto ? 0.8 : 0.42, t: 7 }));
      }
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
    const fr = o.frio ?? 0;
    const pA = BEIRA_A.map(([d, v]) => pc(0, d * s, v * s));
    const pB = BEIRA_B.map(([d, v]) => pc(d * s, 0, v * s));
    const pT = BEIRA_T.map(([d, e, v]) => pc(d * s, e * s, v * s));
    const volta = [...pA, ...pB.slice(1), ...pT.slice(1, -1)]; // (a boca do buraco, fechada)
    // 1 · o canto deixa de existir: tudo o que ele cobria volta a ser céu (com folga, para levar junto o risco das arestas)
    const q = R.L.poli([...pA, ...pB.slice(1), pc(0, 0, s)]);
    // (e o pedaço do topo que cedeu)
    casa.push(...R.f(BEIRA_T.map(([d, e]) => pc(d * s, e * s, s)).concat([pc(0, 0, s)]), 0));
    if (q.length > 2) {
      const ac = R.L.ponto(pc(0, 0, s));
      casa.push({ f: q, k: 0 });
      if (ac) for (const [m, n] of [[pc(0, 0.44 * s, s), pc(0, 0, s)], [pc(0, 0, s), pc(0.41 * s, 0, s)], [pc(0, 0, s), pc(0, 0, 0.53 * s)]] as [V3, V3][]) casa.push(...R.r([m, n], { e: perto ? 1.9 : 1.5, apaga: true }));
    }
    // 2 · por dentro: o fundo do buraco, em planos de pedra que descem para o miolo; cada um com a sua sombra e as fiadas de blocos
    const fu: V3 = pc(0.27 * s, 0.29 * s, 0.6 * s);
    const n = volta.length;
    for (let k = 0; k < n; k++) {
      const m = volta[k];
      const w = volta[(k + 1) % n];
      const lado = k < pA.length - 1 ? 0 : k < pA.length + pB.length - 2 ? 1 : 2;
      casa.push(...R.f([m, w, fu], 0), ...R.f([m, w, fu], lado === 2 ? 0.16 + 0.08 * (k % 2) : lado === 0 ? 0.3 + 0.12 * (k % 2) : 0.44 + 0.14 * (k % 2), 0));
      if (perto || !o.mini) for (const u of perto ? [0.3, 0.55, 0.78] : [0.5]) casa.push(...R.r([[mix(m[0], fu[0], u), mix(m[1], fu[1], u), mix(m[2], fu[2], u)], [mix(w[0], fu[0], u), mix(w[1], fu[1], u), mix(w[2], fu[2], u)]], { fino: true, t: lado === 2 ? 5 : 4 }));
    }
    // (a luz fria, no fundo do buraco, escorrendo pela parede de dentro)
    if (fr > 0) for (let k = 0; k < n; k += 2) {
      const m = volta[k];
      const u = 0.34 + 0.42 * hash(k, 5);
      casa.push(...R.f([fu, [mix(fu[0], m[0], u), mix(fu[1], m[1], u), mix(fu[2], m[2], u)], [mix(fu[0], volta[(k + 1) % n][0], u * 0.7), mix(fu[1], volta[(k + 1) % n][1], u * 0.7), mix(fu[2], volta[(k + 1) % n][2], u * 0.7)]], 0.55 * Math.min(1, fr * 2), 7));
    }
    // 3 · a beira: riscada forte, com a grossura da parede (um segundo risco por dentro)
    casa.push(...R.r([...volta, volta[0]], { e: perto ? 0.85 : 0.55 }));
    const den = volta.map((m): V3 => [mix(m[0], fu[0], 0.13), mix(m[1], fu[1], 0.13), mix(m[2], fu[2], 0.13)]);
    casa.push(...R.r([...den, den[0]], { fino: true, t: 1 }));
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
// O QUE MUDA A CIDADE nos filmes do Contador (sem isto, é a do prólogo, igual): `dia`; `casa` = o que há no fim da rua em vez da Casa (o morro, a obra);
// `mais` = peças a mais no espaço, na ordem certa; `sinoQuieto` = ninguém o toca; `semCoque` = o coque é só da velha; `naSombra` = até que z a sombra
// da Casa já veio (o fim da tarde)
export interface Cidade {
  dia?: boolean;
  casa?: (R: Risco) => VItem[];
  mais?: (R: Risco) => void;
  sinoQuieto?: boolean;
  semMesa?: boolean; // a mesa de lance é de quem chama (e os que ficam em volta dela)
  semVaral?: boolean;
  semFumaca?: boolean; // (a 3ª história do Contador: nenhuma fumaça, nem a das cozinhas)
  naSombra?: [number, number, number, number]; // [até que z, da esquerda, até a direita, a altura em que se vê a frente dela (os telhados, de longe; o chão, de perto)]
}
export const SOL_DIA: [number, number] = [0.85, -0.5]; // (a sombra de 1 m de altura, no chão: para a direita e para nós)
// UM QUADRO DA CIDADE. `b` = os segundos desde que a estrela bateu na Casa (negativo = a vida de sempre)
export const cidade3d = (t: number, c: Cam, b = -99, o: Dano & Cidade & { extra?: Extra[]; so?: boolean; era?: number } = {}): { cena: VCena; canto: { x: number; y: number }; L: Lente } => {
  ERA = o.era ?? 0;
  const R = new Risco(c);
  const dia = (R.dia = !!o.dia);
  R.sombra = o.naSombra;
  const L = R.L;
  const susto = b >= 0 ? salta(b, 0.25, 0.6) : 0;
  const vt = (x: number) => (b >= 0.2 ? -1.1 * Math.exp(-(b - 0.2) * 1.5) + 0.15 : vento(t, x));
  // ── o fundo: a colina, a Casa ──
  const fundo: VItem[] = [];
  const mo: V3[] = [];
  for (let k = 0; k <= 24; k++) mo.push([-190 + k * 16, 9 + 9 * Math.sin(k * 0.9) + 5 * Math.sin(k * 2.1), 260]);
  fundo.push(...R.r(mo, { t: 4, c: true }));
  const s = DADO.s;
  fundo.push(...(o.casa ? o.casa(R) : casaDado3d(R, o)));
  if ((o.dano ?? 0) >= 1 && !o.mini) {
    // o canto que caiu: dois pedaços enormes, enterrados na encosta, com uma pinta partida
    for (const [px, pz, r, sd] of [[5, 112, 7, 71], [-4, 107, 3.6, 72], [16, 108, 2.6, 73]]) {
      const q = L.ponto([px, r * 0.35, pz]);
      if (q && q.z > 8) fundo.push(...caco(q.x, q.y, r * q.k, 0.5 + sd, sd));
    }
  }
  // ── o chão: as lajes da praça e da rua, o canal com a água que corre ──
  const chao: VItem[] = [];
  chao.push(...R.f([[-90, 0, 113], [90, 0, 113], [90, 0, -3], [-90, 0, -3]], 0));
  if (dia) {
    // o chão ao sol, com o pó claro; e a sombra das casas da esquerda, em riscos paralelos
    chao.push(...R.f([[-90, 0, 113], [90, 0, 113], [90, 0, -3], [-90, 0, -3]], 0.2, 4), ...R.f([[-9.8, 0, 32], [9.8, 0, 32], [9.8, 0, -3], [-9.8, 0, -3]], 0.2, 5));
    chao.push(...sombra3d(R, [[-9.8, 33], [-6.6, 31.2], [-6.6, 20], [-5.9, 19.6], [-5.9, 12], [-6.8, 11.6], [-6.8, 8.7], [-3.6, 8.5], [-1.9, 7], [-1.9, 0.2], [-4, -2.5], [-9.8, -2.5]]));
    chao.push(...sombra3d(R, [[-8.4, 74], [-5.4, 72], [-5.4, 33.5], [-8.4, 33.5]]));
  }
  for (let z = -2; z <= 32; z += 3.4) chao.push(...R.r([[-9.6, 0, z], [9.6, 0, z]], { fino: true, t: 4 }));
  for (let x = -9.6; x <= 9.7; x += 3.2) chao.push(...R.r([[x, 0, -2], [x, 0, 32]], { fino: true, t: 4 }));
  for (let z = 36; z <= 72; z += 4) chao.push(...R.r([[-8.2, 0, z], [3.4, 0, z]], { fino: true, t: 4 }));
  const agua: V3[] = [[9.8, 0.01, CANAL.z - 0.8], [CANAL.x0, 0.01, CANAL.z - 0.8], [CANAL.x0, 0.01, 74], [CANAL.x1, 0.01, 74], [CANAL.x1, 0.01, CANAL.z + 0.8], [9.8, 0.01, CANAL.z + 0.8]];
  chao.push(...R.f(agua, 0), ...R.f(agua, 0.2, 4));
  chao.push(...R.r([[9.8, 0.02, CANAL.z - 0.8], [CANAL.x0, 0.02, CANAL.z - 0.8], [CANAL.x0, 0.02, 74]], { t: 1 }), ...R.r([[9.8, 0.02, CANAL.z + 0.8], [CANAL.x1, 0.02, CANAL.z + 0.8], [CANAL.x1, 0.02, 74]], { t: 1 }));
  const w = rnd(311);
  for (let k = 0; k < 46 * Math.max(0, 1 - ERA * 1.25); k++) {
    // (a água corre: do arco para a esquerda, e dobra para a rua)
    const u = (w() * 72 + t * 3.2) % 72;
    const l = w() * 1.2 - 0.6;
    const at = (q: number): V3 => (q < 9 ? [9.6 - q, 0.03, CANAL.z + l] : [0.5 + l, 0.03, CANAL.z + (q - 9)]);
    chao.push(...R.r([at(u), at(u + 0.5 + w() * 0.8)], { fino: true, t: 2 }));
  }
  if (!dia) for (let k = 0; k < 12 * Math.max(0, 1 - ERA * 1.8); k++) {
    // (as janelas acesas na água, partidas pela corrente)
    const z = CANAL.z + 1.4 + k * 2.6;
    const x = CANAL.x0 + 0.2 + ((k * 0.37 + 0.07 * Math.sin(t * 3 + k)) % 1) * 1.1;
    chao.push(...R.r([[x, 0.035, z], [x + 0.12 * Math.sin(t * 5 + k), 0.035, z + 0.7], [x, 0.035, z + 1.3]], { fino: true, t: 6 }));
  }
  if (o.naSombra) {
    // (a sombra da Casa, quadrada, que nasce no pé dela e vem pela rua: o pó claro some, e ficam os riscos na direção da luz)
    const [zf, xa, xb, y] = o.naSombra;
    chao.push(...R.f([[-34, 0.02, -20], [40, 0.02, -20], [40, 0.02, 112], [-34, 0.02, 112]], 0.34, 0));
    if (zf < 111) {
      const f = (h: number): V3[] => [[xa, h, zf], [xb, h, zf], [Math.max(xb, 44), h, 114], [Math.min(xa, -4), h, 114]];
      chao.push(...R.f(f(0.02), 0.9).map((q) => ({ ...q, x: true })));
      for (let x = Math.max(-13, xa); x < Math.min(12, xb); x += 1.1) chao.push(...R.r([[x, 0.03, zf], [x + 0.12 * (74 - zf), 0.03, Math.max(zf, 74)]], { fino: true, t: 4 }));
      // (e por cima dos telhados que ela já cobriu: a beira de dois cantos, vista de cima)
      if (y > 0.1) { const q = f(y); R.bota(R.dist((xa + xb) / 2, y, zf) - 16, [...R.f(q, 0.78).map((v) => ({ ...v, x: true })), ...R.r([q[3], q[0], q[1], q[2]], { e: 0.8 })], true); }
      else chao.push(...R.r([f(0.03)[3], f(0.03)[0], f(0.03)[1], f(0.03)[2]], { t: 5 }));
    }
  }
  // ── as casas ──
  for (const [x, z, lw, ld, y0, h0] of BLOCOS) {
    const seed = Math.round(x * 13 + z * 7);
    // (com o tempo, uma em cada três desaba: a altura cai de uma vez, e fica a beira quebrada e o entulho no pé)
    const quando = 0.42 + 0.5 * hash(seed * 5 + 1, seed + 9);
    const cai = Math.abs(seed) % 3 === 0 ? cl((ERA - quando) / 0.03) : 0;
    const h = h0 * (1 - cai * (0.35 + 0.35 * hash(seed + 2, seed * 3)));
    const d = R.dist(x + lw / 2, h * 0.5, z + ld / 2);
    if (z + ld < c.p[2] + 0.3) continue;
    const p = L.cam([x + lw / 2, h / 2, z + ld / 2]);
    if (p[2] < -4 || Math.abs(p[0]) > p[2] * 1.05 + 9) continue;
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
    if (cai > 0 && d < 75) {
      const q = rnd(seed * 19 + 3);
      const be: V3[] = [];
      for (let k = 0; k <= 9; k++) be.push([x + (lw * k) / 9, y0 + h + q() * 1.5 * cai, z]);
      const cb: V3[] = [[x, y0 + h - 0.1, z], ...be, [x + lw, y0 + h - 0.1, z]];
      i.push(...R.f(cb, 0), ...R.f(cb, 0.16, 5), ...R.r(be));
      for (let k = 0; k < 7; k++) {
        const a = x + q() * lw;
        const l = 0.3 + q() * 0.7;
        if (y0 < 0.1 && d < 50) i.push(...R.f([[a, 0, z - 0.4 - q()], [a + l * 0.4, l * 0.8, z - 0.5], [a + l, 0, z - 0.4]], 0.5, 5));
      }
    }
    // no terraço: uma escada de mão, um jarro, alguém olhando
    const g = (seed * 2654435761) >>> 0;
    if (d < 62 && g % 5 === 0 && !sumiu(seed + 40)) for (const k of [0, 0.42]) i.push(...R.r([[x + 0.5 + k, y0 + h, z + 0.4], [x + 0.6 + k, y0 + h + 2, z + 1.6]], { fino: true }));
    R.bota(d, i, false, [x, z + ld / 2]);
    if (d < 58 && g % 4 === 1 && c.p[1] > 4 && !sumiu(seed + 77)) gente3d(R, x + lw * 0.5, y0 + h, z + 0.9, 1.6, b >= 0 ? mistura(EM_PE, ABAIXA(-1), susto) : { ...EM_PE, bd: [20 + 60 * de(Math.sin(t * 1.4 + seed), 0, 1), 60 + 90 * de(Math.sin(t * 1.4 + seed), 0, 1)] }, { saia: 0.22, listras: 1 }, vt(x));
  }
  // os varais de pano de um lado ao outro da rua, e na praça
  if (!o.semVaral) for (const [xa, ya, za, xb, yb, zb] of [[-8.4, 5, 36, 3.6, 5.6, 36.5], [-8.4, 6.4, 47, 3.6, 5.8, 47], [-9.8, 6.8, 20, -9.8, 6.4, 31]]) {
    const i: VItem[] = [];
    const at = (u: number): V3 => [mix(xa, xb, u), mix(ya, yb, u) - 1.1 * Math.sin(u * Math.PI), mix(za, zb, u)];
    i.push(...R.r([0, 0.25, 0.5, 0.75, 1].map(at), { fino: true, c: true }));
    for (let k = 0; k < 6; k++) {
      if (sumiu(k * 13 + Math.round(za))) continue;
      const u0 = 0.1 + k * 0.14;
      const q = at(u0);
      const q2 = at(u0 + 0.09);
      const ras = ERA * 0.75 * hash(k + 3, Math.round(za)); // (os panos que sobram, rasgados)
      const bl = 0.35 * Math.sin(t * 2.7 + k * 1.3) + (b >= 0.2 ? -1.2 * Math.exp(-(b - 0.2) * 1.6) : 0);
      const pano: V3[] = [q, q2, [q2[0] + bl * 0.4, q2[1] - 1.25 * (1 - ras), q2[2] - bl], [q[0] + bl * 0.4, q[1] - (1.1 + (k % 2) * 0.4) * (1 - ras * 0.5), q[2] - bl]];
      i.push(...R.f(pano, 0), ...R.f(pano, k % 2 ? 0.5 : 0.25), ...R.r([...pano, pano[0]], { fino: true }));
    }
    R.bota(R.dist((xa + xb) / 2, 5, (za + zb) / 2), i, false, [0, (za + zb) / 2]);
  }
  // ── as três casas baixas da praça (as da conversa, no capítulo 4) ──
  for (const [x, z, lw, ld, k] of [[5, 15, 4.5, 6, 1], [5, 22, 4.5, 5.5, 2], [-9.5, 2, 5.5, 6.5, 3]])
    for (const p of [0, 1]) R.bota(R.dist(x + lw / 2, 1.2, z + ld * (0.25 + p * 0.5)), R.caixa(x, 0, z + (p * ld) / 2, x + lw, 2.7, z + ((p + 1) * ld) / 2, { na: fachada(R, k * 31 + p, 0, 2.7, R.dist(x, 1, z), true) }), false, [x, z + ld * (0.25 + p * 0.5)]);
  // ── O SINO, com o badalo (na caverna ele não tem mais) ──
  {
    const x = -5.5;
    const z = 19;
    const mudo = ERA > 0.3 || !!o.sinoQuieto; // (ninguém mais puxa a corda; depois, o badalo cai, como no capítulo 4)
    const a = b >= 0.2 ? 24 * Math.sin((b - 0.2) * 7) * Math.exp(-(b - 0.2) * 0.8) : mudo ? 2.5 * Math.sin(t * 1.1) : 17 * Math.sin(t * 2.6);
    const i: VItem[] = [];
    for (const l of [-1.15, 1.15]) i.push(...R.caixa(x + l - 0.22, 0, z - 0.22, x + l + 0.22, 3.7, z + 0.22, { fr: 0.3 }));
    i.push(...R.caixa(x - 1.6, 3.7, z - 0.28, x + 1.6, 4.1, z + 0.28, { fr: 0.3 }));
    const g = (px: number, py: number): V3 => [x + px * Math.cos(a * G) - py * Math.sin(a * G), 3.65 + px * Math.sin(a * G) + py * Math.cos(a * G), z];
    const boca = [[-0.18, -0.15], [-0.36, -0.45], [-0.46, -1.1], [-0.7, -1.5], [0.7, -1.5], [0.46, -1.1], [0.36, -0.45], [0.18, -0.15]].map(([m, n]) => g(m, n));
    const ba = -a * 1.5;
    i.push(...R.f(boca, 0), ...R.f(boca, 0.7), ...R.r([...boca, boca[0]]), ...R.r([g(-0.52, -1.22), g(0.52, -1.22)], { apaga: true }));
    const semBadalo = ERA > 0.62;
    if (!semBadalo) i.push(...R.r([g(0, -1.3), g(Math.sin(ba * G) * 0.5, -1.95)], { e: 0.4 }));
    const q = semBadalo ? L.ponto([x + 0.4, 0.12, z - 0.3]) : L.ponto(g(Math.sin(ba * G) * 0.52, -2));
    if (q) i.push({ dot: [q.x, q.y, 0.14 * q.k] });
    // o som: os arcos que se abrem
    if (Math.abs(a) > 11) for (const l of [-1, 1]) for (const r of [1.7, 2.3]) i.push(...R.r([0.5, 0.2, -0.1, -0.4].map((v): V3 => [x + l * Math.cos(v) * r, 2.6 + Math.sin(v) * r, z]), { fino: true, c: true }));
    R.bota(R.dist(x, 2, z), [...i], false, [x, z]);
    // a ALAVANCA em cima da viga, a CORDA que desce da ponta dela, e quem a puxa: as duas mãos agarradas na corda, o corpo que desce com ela
    const lv = (d: number): V3 => [x - d * Math.cos(a * 0.8 * G), 4.3 - d * Math.sin(a * 0.8 * G), z];
    i.length = 0;
    i.push(...R.r([lv(-0.45), lv(2.15)], { e: 1.3, apaga: true }), ...R.r([lv(-0.45), lv(2.15)], { e: 0.7 }), ...R.r([[x, 4.1, z], [x, 4.3, z]], { e: 0.6 }));
    const po = lv(2.12);
    const cx = x - 2.1;
    const desce = (po[1] - 4.28) * 1.15; // (o quanto a corda está puxada)
    const pega = (q: number): V3 => [mix(po[0], cx, Math.min(1, (po[1] - q) / 1.6)), q, z - 0.05];
    if (!mudo) {
      const my = 1.62 + desce * 0.8;
      const co: V3[] = [po, pega(my + 1.2), pega(my), pega(my - 0.7), [cx + 0.12 * Math.sin(t * 2.6 + 1), 0.06, z - 0.05]];
      i.push(...R.r(co, { c: true, e: 1.15, apaga: true }), ...R.r(co, { c: true, e: 0.42, t: 2 }), ...R.r([[cx - 0.14, 0.05, z - 0.1], [cx, 0.1, z - 0.2], [cx + 0.2, 0.05, z - 0.1]], { c: true, fino: true }));
      const m1 = L.ponto(pega(my + 0.13));
      const m2 = L.ponto(pega(my - 0.13));
      const ag = cl(0.5 - desce * 0.7); // (puxando, dobra os joelhos)
      if (m1 && m2) gente3d(R, cx - 0.34, 0, z - 0.12, 1.72, b >= 0 ? mistura(EM_PE, ABAIXA(-1), susto) : { le: [-10 - 20 * ag, -4 + 14 * ag], ld: [16 + 18 * ag, 4 - 22 * ag], be: [70, 120], bd: [80, 140], inc: 3 + 9 * ag, cab: -14 + 8 * ag }, { saia: 0.1, listras: 1, cabelo: 'pano', rosto: 1, ...(b >= 0 ? {} : { pegaD: [m1.x, m1.y], pegaE: [m2.x, m2.y] }) }, vt(cx));
    } else i.push(...R.r([po, pega(2.6), [cx + 0.08 * Math.sin(t), 1.5, z]], { c: true, fino: true }));
    R.bota(R.dist(x, 2, z) - 0.05, i, false, [x, z]);
  }
  // ── A MESA DE LANCE: a laje e o dado POUSADO, reto, parado; os velhos em volta ──
  if (!o.semMesa) {
    const i = [...R.caixa(5.4, 0, 8.1, 5.7, 0.8, 8.9), ...R.caixa(7.3, 0, 8.1, 7.6, 0.8, 8.9), ...R.caixa(5.2, 0.8, 7.7, 7.8, 0.98, 9.3, { fr: 0.2, to: 0.5 }), ...(ERA > 0.5 || dia ? [] : R.caixa(6.35, 0.98, 8.35, 6.7, 1.33, 8.7, { fr: 0.9, to: 0.7 }))]; // (a mesa vazia, como no capítulo 4)
    const pd = dia ? L.ponto([6.52, 1.16, 8.5]) : null;
    if (pd) i.push(...dado(pd.x, pd.y, 0.19 * pd.k, giro(-c.pitch + 6, -28))); // (de dia, com as pintas)
    R.bota(R.dist(6.5, 0.8, 8.5), i);
    for (const [x, z, l] of [[4.7, 8.6, 1], [8.3, 8.4, -1], [6.4, 9.9, 1]]) if (!sumiu(x * 10)) gente3d(R, x, 0, z, 1.62, b >= 0 ? mistura({ ...EM_PE, inc: 5 * l }, ABAIXA(-1), susto) : { ...EM_PE, inc: 6 * l + 1.5 * Math.sin(t + x), bd: [24 + 18 * Math.sin(t * 1.7 + x), 80], be: [-20, -8], cab: 5 * Math.sin(t * 0.9 + z) }, { saia: 0.25, listras: 2, cabelo: l > 0 ? (dia ? 'solto' : 'coque') : 'curto' }, vt(x));
  }
  // a ponte sobre o canal e a cabra que não quer passar
  R.bota(R.dist(0.5, 0.2, 24), R.caixa(-1, 0.02, 23.2, 2, 0.24, 24.6, { fr: 0.4, to: 0.45 }), false, [0, 24]);
  if (ERA > 0.3) {
    // o mato seco que toma a praça
    const q = rnd(616);
    for (let k = 0; k < 90; k++) {
      const x = -9.5 + q() * 19;
      const z = 0 + q() * 34;
      const h = (0.25 + 0.75 * q()) * cl((ERA - 0.3) * 1.6 - q() * 0.5);
      if (h < 0.08 || (x > CANAL.x0 - 0.2 && x < CANAL.x1 + 0.2 && z > CANAL.z)) continue;
      const i: VItem[] = [];
      for (const a of [-1, 0, 1]) i.push(...R.r([[x + a * 0.06, 0, z], [x + a * 0.16 + vt(x) * h * 0.4, h * 0.6, z], [x + a * 0.3 + (vt(x) + 0.08 * Math.sin(t * 3 + k)) * h, h * (1 - Math.abs(a) * 0.25), z]], { c: true, fino: true, t: 5 }));
      R.o.push({ d: R.dist(x, 0, z), i });
    }
  }
  // ── a gente que passa ──
  for (const e of o.extra ?? []) gente3d(R, e.x, 0, e.z, e.h, e.p, e.r, vt(e.x));
  for (const [n, g] of (o.so ? [] : GENTE).entries()) {
    if (sumiu(n * 19 + 4)) continue;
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
    gente3d(R, x, 0, z, g.h, b >= 0 ? mistura({ ...m }, ABAIXA(-1), susto) : m, { ...g.r, jarro: g.r.jarro && b < 0.3, ...(dia && g.r.cabelo === 'coque' ? { cabelo: 'pano' as const } : {}) }, vt(x));
  }
  // a fumaça das cozinhas: uma fita que sobe, se dobra e se abre no vento
  if (!o.semFumaca) for (const [n, [x, y, z]] of ([[-12, 11.5, 14], [13, 11.2, 20], [-15, 9.6, 41], [9, 10.5, 45], [-30, 7, 88], [6, 6.6, 92]] as V3[]).entries()) {
    if (sumiu(n * 23 + 61)) continue;
    const i: VItem[] = [];
    const e: number[][] = [];
    const f: number[][] = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const m = x + Math.sin(u * 6.5 - t * 1.3 + z) * (0.12 + 0.75 * u) + u * u * 5.5 * (0.35 + vt(x));
      const p = L.ponto([m, y + u * 6.5, z]);
      if (!p || p.z < 6) break;
      const w = (0.14 + 0.85 * u + 0.18 * Math.sin(u * 11 - t * 2 + n)) * p.k;
      e.push([p.x - w, p.y]);
      f.push([p.x + w, p.y]);
    }
    for (let k = 0; k + 1 < e.length; k++) i.push({ f: [e[k], e[k + 1], f[k + 1], f[k]], k: 0.34 * (1 - k / e.length) ** 1.4, t: k > 5 ? 4 : 5, v: true });
    if (e.length > 3) i.push({ p: e.slice(0, 6), c: true, fino: true, t: 5 }, { p: f.slice(0, 5), c: true, fino: true, t: 4 });
    R.o.push({ d: R.dist(x, y, z), i });
  }
  o.mais?.(R);
  R.o.sort((m, n) => n.d - m.d);
  const pt = L.ponto(pontoCasa(0, 0, s)) ?? { x: 60, y: 10 };
  return { cena: { ...(dia ? { dia: 1 } : {}), g: [{ i: [], ferve: 0 }, { i: fundo, ferve: 3, treme: 0.08 }, { i: chao, ferve: 0, treme: 0 }, { i: R.o.flatMap((q) => q.i), ferve: 2, treme: 0.07 }] }, canto: { x: pt.x, y: pt.y }, L };
};
// ── A SOMBRA DO DIA ── o pó claro some e ficam riscos paralelos, sempre para o mesmo lado. Um polígono no chão ([x, z]), e a de uma coisa em pé
export const sombra3d = (R: Risco, p: [number, number][], y = 0.01, passo = 0.62): VItem[] => {
  const i: VItem[] = R.f(p.map(([x, z]): V3 => [x, y, z]), 0);
  // (os riscos: retas na direção da luz, cortadas pelo polígono)
  const [ux, uz] = SOL_DIA;
  const n = Math.hypot(ux, uz);
  const at = ([x, z]: [number, number]) => [(x * uz - z * ux) / n, (x * ux + z * uz) / n]; // [de lado, ao longo]
  const q = p.map(at);
  const lo = Math.min(...q.map((m) => m[0]));
  const hi = Math.max(...q.map((m) => m[0]));
  for (let a = Math.ceil(lo / passo) * passo; a < hi; a += passo) {
    const c: number[] = [];
    for (let k = 0, j = q.length - 1; k < q.length; j = k++) if (q[k][0] > a !== q[j][0] > a) c.push(q[k][1] + ((a - q[k][0]) / (q[j][0] - q[k][0])) * (q[j][1] - q[k][1]));
    c.sort((m, w) => m - w);
    for (let k = 0; k + 1 < c.length; k += 2) i.push(...R.r([c[k], c[k + 1]].map((b): V3 => [(a * uz + b * ux) / n, y, (-a * ux + b * uz) / n]), { fino: true, t: 4 }));
  }
  return i;
};
const sombraDe = (R: Risco, x: number, y: number, z: number, h: number, l: number): VItem[] => {
  const [ux, uz] = SOL_DIA;
  const i: VItem[] = [];
  const p: V3[] = [[x - l * 0.6, y, z], [x + l * 0.6, y, z - l * 0.5], [x + ux * h * 0.8 + l * 0.7, y, z + uz * h * 0.8], [x + ux * h, y, z + uz * h], [x + ux * h * 0.8 - l * 0.7, y, z + uz * h * 0.8]];
  i.push(...R.f(p, 0));
  for (const k of [-0.55, 0, 0.55]) i.push(...R.r([[x + k * l, y, z - k * l * 0.4], [x + ux * h * 0.9 + k * l, y, z + uz * h * 0.9]], { fino: true, t: 4 }));
  return i;
};
// uma pessoa de pé no espaço (de longe, só um risco com a cabeça)
export function gente3d(R: Risco, x: number, y: number, z: number, h: number, p: Pose, r: Roupa, v: number) {
  const q = R.L.ponto([x, y, z]);
  if (!q || q.z < 4 || Math.abs(q.x - 60) > 75) return;
  const d = R.dist(x, y + 0.8, z);
  const a = h * q.k;
  if (a < 1.5) return R.bota(d, [{ p: [[q.x, q.y], [q.x, q.y - a * 0.75]] }, { dot: [q.x, q.y - a * 0.9, 0.2] }], false, [x, z]);
  if (R.dia) {
    // (a sombra no chão, para a direita e para nós, em riscos paralelos)
    const s = sombraDe(R, x, y, z, h, h * 0.13);
    return R.bota(d, [...(R.naSombra([x, z]) ? [] : s), ...figura(q.x, q.y, a, p, { ...r, vento: v })], false, [x, z]);
  }
  R.bota(d, [{ f: [[q.x - a * 0.16, q.y], [q.x + a * 0.16, q.y], [q.x + a * 0.34, q.y + a * 0.07], [q.x - a * 0.05, q.y + a * 0.07]], k: 0.35, t: 4 }, ...figura(q.x, q.y, a, p, { ...r, vento: v })]);
}

// ══ OS PLANOS DA CIDADE ══
const com = (c: VCena, i: VItem[]): VCena => ((c.g[0].i = i), c);
// 1 · do alto: a câmera desce da altura das estrelas até o «balcão» de onde o jogador a verá, um dia, embaixo da terra
export const doAlto = (t: number): VCena => {
  const u = suave(t / 7.6) ** 0.8;
  const c: Cam = { p: [mix(-20, -1.2, u), mix(58, 11.5, u), mix(-44, -7.5, u)], yaw: mix(13, 2, u), pitch: mix(-17, -6.5, u), f: mix(56, 60, u) };
  return com(cidade3d(t, c).cena, [...ceu(t, { ate: 40, anda: 0.4 }), ...nuvens(t, { k: de(u, 0.05, 0.5), sobe: mix(14, 0, u) })]);
};
// 2 · na praça, na altura dos olhos: o sino de um lado, o canal do outro, a rua e, no fim dela, a Casa
export const naPraca = (t: number): VCena => {
  const u = t / 5.2;
  const c: Cam = { p: [mix(-2.7, -3.1, suave(u)), 1.75 + 0.03 * Math.sin(t * 5), mix(8.8, 13, u)], yaw: mix(6, -7, suave(u)), pitch: mix(6.5, 7.5, u), f: 58 };
  return com(cidade3d(t + 11, c).cena, [...ceu(t + 7, { ate: 40, anda: 0.4, esc: 1.2 }), ...nuvens(t + 20)]);
};
// 3 · de perto, à mesa: os dois mais velhos e a criança (no capítulo 4, a cadeira dela está vazia). Pela janela, a estrela pisca
// (`falta` = quanto cada um já sumiu, 0..1: a criança, quem está à esquerda, quem está à direita; `vela` 1..0; `era` = o abandono: tempoviva.ts)
export const aMesa = (t: number, _passo = 0, o: { falta?: [number, number, number]; vela?: number; era?: number; ceu?: VItem[] } = {}): VCena => {
  const falta = o.falta ?? [0, 0, 0];
  const vela = o.vela ?? 1;
  const era = o.era ?? 0;
  const i: VItem[] = [];
  const v = 0.05 * Math.sin(t * 2);
  // a parede do fundo, a janela com o céu, a prateleira com as bilhas, o pano
  const par: VItem[] = [];
  for (let k = -5; k < 9; k++) par.push({ p: [[-4, 6 + k * 5.4], [124, 6 + k * 5.4]], fino: true, t: 4 });
  const q = rnd(44);
  for (let k = -5; k < 9; k++) for (let x = -3 + q() * 9; x < 124; x += 9 + q() * 7) par.push({ p: [[x, 6 + k * 5.4], [x, 11.4 + k * 5.4]], fino: true, t: 4 });
  const jan = [[48, 24], [48, 11], [50.5, 7.4], [60, 5.4], [69.5, 7.4], [72, 11], [72, 24]];
  par.push({ f: jan, k: 0 });
  const cé = (o.ceu ?? ceu(t, { ate: 23, anda: 0.6, esc: 1.3 })).filter((s) => { const x = 'dot' in s ? s.dot[0] : 'p' in s ? s.p[0][0] : 0; const y = 'dot' in s ? s.dot[1] : 'p' in s ? s.p[0][1] : 0; return x > 50 && x < 70 && y > 9 && (!('p' in s) || s.p.every(([a, b]) => a > 49 && a < 71 && b > 8 && b < 24)); });
  const br = o.falta ? 0 : de(t, 1.9, 2.5);
  par.push(...cé);
  if (!o.falta) par.push({ dot: [54 + br * 2.4, 11.5 + br * 0.5, 0.3 + 0.5 * br] } as VPonto);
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
  if (vela > 0.05) par.push({ f: roda(60, 31, 34, 24, 13), k: lz * 0.55 * vela, t: 4, v: true });
  // a criança, no meio, atrás da mesa: balança a cabeça, molha o pão; depois se vira para a janela
  const vira = o.falta ? 0 : de(t, 2.3, 2.9);
  const cr = figura(60, 53, 38, { ...EM_PE, be: [mix(-34, -30, vira), mix(-14 + 22 * Math.sin(t * 3.4), -10, vira)], bd: [mix(38, 60, vira), mix(12, 172, vira)], inc: 2 * Math.sin(t * 2.2) - 4 * vira, cab: 7 * Math.sin(t * 2.2) - 15 * vira }, { crianca: true, saia: 0.1, listras: 1, vento: v, rosto: vira > 0.5 ? 2 : 0 });
  // os dois, de lado, sentados de frente um para o outro
  // (comem: molham o pão na tigela, levam à boca, mastigam; quando a criança some, as duas mãos param no ar e descem devagar para a mesa)
  const susto = de(falta[0], 0.02, 0.2);
  const cai = de(falta[0], 0.7, 1.9);
  const come = (f: number) => { const c = (((t + f) / 2.7) % 1 + 1) % 1; return c < 0.24 ? 0 : c < 0.46 ? suave((c - 0.24) / 0.22) : c < 0.66 ? 1 : 1 - suave((c - 0.66) / 0.24); };
  const parou = Math.min(1, susto);
  const mE = mix(come(0.5), 0.45, parou);
  const mD = mix(come(1.9), 0.6, parou);
  const mast = (m: number, f: number) => (m > 0.8 ? 1.6 * Math.sin((t + f) * 13) : 0) * (1 - parou);
  const maoE = [mix(mix(41.5, 35, mE), 45, cai), mix(mix(37, 12.6, mE) - 5 * Math.sin(mE * Math.PI), 37.6, cai), -1];
  const maoD = [mix(mix(78.5, 85, mD), 75, cai), mix(mix(37, 12.2, mD) - 5 * Math.sin(mD * Math.PI), 37.6, cai), 1];
  const hE: number[][] = [];
  const hD: number[][] = [];
  const e = figura(27, 57, 52, { ...EM_PE, be: [28 + 3 * Math.sin(t * 1.3), 72 + 5 * Math.sin(t * 1.3)], bd: [38, 86], inc: 9 - 5 * mE + 4 * cai, cab: 4 + 9 * mE * (1 - parou) + 8 * (1 - mE) * (1 - parou) + mast(mE, 0) + 5 * susto }, { saia: 0.12, listras: 2, cabelo: 'coque', vento: v, rosto: 1, pegaD: maoE }, hE);
  const d = figura(93, 57, 53, { ...EM_PE, be: [-36, -80], bd: [-28 - 3 * Math.sin(t * 1.1 + 2), -72 - 5 * Math.sin(t * 1.1 + 2)], inc: -9 + 5 * mD - 4 * cai, cab: -3 - 9 * mD * (1 - parou) - 8 * (1 - mD) * (1 - parou) - 5 * de(t, 2.6, 3.1) * (1 - parou) - mast(mD, 1) - 5 * susto }, { saia: 0.12, listras: 1, cabelo: 'curto', vento: v, rosto: -1, pegaE: maoD }, hD);
  // (o pedaço de pão na mão)
  const pao = (p: number[], l: number): VItem[] => [{ f: roda(p[0] + l * 1.6, p[1] + 0.6, 1.7, 9, 1.2), k: 0 }, { f: roda(p[0] + l * 1.6, p[1] + 0.6, 1.35, 9, 0.9), k: 0.9, t: 0 }];
  if (cai < 0.8) { e.push(...pao(hE[1] ?? maoE, mix(1, -1, mE))); d.push(...pao(hD[0] ?? maoD, mix(-1, 1, mD))); }
  if (falta[0] <= 0) i.push(...cr);
  else i.push(...desfaz(60, 53, 38, 5, falta[0], 420));
  // a mesa: a laje, a toalha de dentes, as tigelas, o pão, a candeia; e, talhados, os lugares de cada um (três)
  const ta = [[33, 37.5], [87, 37.5], [92, 42.5], [28, 42.5]];
  const mesa: VItem[] = [{ f: ta, k: 0 }, { f: ta, k: 0.5 }, { p: [...ta, ta[0]], e: 0.7 }, { f: [[28, 42.5], [92, 42.5], [92, 45], [28, 45]], k: 0 }, { f: [[28, 42.5], [92, 42.5], [92, 45], [28, 45]], k: 0.16, t: 4 }, { p: [[28, 42.5], [28, 45], [92, 45], [92, 42.5]], e: 0.6 }];
  mesa.push({ p: Array.from({ length: 41 }, (_, n) => [28.6 + n * 1.57, n % 2 ? 44.4 : 43]), fino: true });
  for (const [x, y] of [[41, 40.4], [60, 39.6], [79, 40.4]]) {
    const b = [[x - 3.2, y - 1.6], [x + 3.2, y - 1.6], [x + 1.9, y + 0.7], [x - 1.9, y + 0.7]];
    mesa.push({ f: roda(x, y + 0.7, 3.4, 14, 0.7), k: 0 }, { f: b, k: 0 }, { f: b, k: 0.9 }, { p: roda(x, y - 1.6, 3.2, 14, 0.75), apaga: true }, { f: roda(x, y - 1.6, 2.7, 12, 0.5), k: 0.2, t: 4 });
  }
  const fl = 1 + 0.18 * Math.sin(t * 17) + 0.1 * Math.sin(t * 29);
  mesa.push({ f: [[68, 39.8], [73.5, 39.8], [72.6, 38], [68.6, 38]], k: 1 });
  if (vela > 0.05) mesa.push({ f: [[69.8, 37.8], [70.1 + 0.3 * Math.sin(t * 13), 37.8 - 3.4 * fl * vela], [71.4, 37.8]], k: 1, t: 6 });
  else mesa.push({ p: [0, 1, 2, 3, 4].map((k) => [70.6 + Math.sin(k * 1.4 - t * 3) * 0.5 * k * 0.5, 37.6 - k * 1.7]), c: true, fino: true, t: 5 });
  mesa.push({ f: roda(50.5, 39.6, 2.6, 12, 1.2), k: 0.75, t: 0 }, { p: [[49, 38.9], [50, 40.2]], apaga: true }, { p: [[51, 38.7], [52, 40]], apaga: true });
  // (a mesa até o chão: os pés e o pano pendurado; e as vigas do teto)
  mesa.unshift({ f: [[29, 44], [91, 44], [89, 62], [31, 62]], k: 0 }, { f: [[29, 44], [91, 44], [89, 62], [31, 62]], k: 0.07, t: 4 });
  for (const x of [31, 86]) mesa.push({ f: [[x, 45], [x + 3, 45], [x + 2.6, 62], [x + 0.4, 62]], k: 0.4, t: 5 }, { p: [[x, 45], [x + 0.4, 62]] }, { p: [[x + 3, 45], [x + 2.6, 62]] });
  for (let k = 0; k < 6; k++) { const x = 6 + k * 22; par.push({ f: roda(x, -1.5, 2.1, 12), k: 0 }, { f: roda(x, -1.5, 2.1, 12), k: 0.3, t: 5 }, { p: roda(x, -1.5, 2.1, 12) }, { p: roda(x, -1.5, 1, 9), fino: true, t: 5 }); }
  const g: VCena['g'] = [{ i: par, ferve: 0 }, { i, ferve: 2 }, { i: [...(falta[1] <= 0 ? e : desfaz(27, 57, 52, 6, falta[1], 520)), ...(falta[2] <= 0 ? d : desfaz(93, 57, 53, 7, falta[2], 520))], ferve: 2 }, { i: mesa, ferve: 4 }];
  if (era > 0) {
    // (o abandono: a racha que desce pela parede, as teias, as pedras que caíram, a areia que entra pela janela)
    const q2 = rnd(808);
    const x: VItem[] = [];
    for (const [a, b, l] of [[44, 3, 26], [82, -4, 34], [104, 15, 20]]) {
      const p: number[][] = [];
      for (let k = 0; k <= 8 * cl(era * 1.4); k++) p.push([a + (q2() - 0.5) * 3.6 + k * 0.5, b + (l * k) / 8]);
      if (p.length > 1) x.push({ p, e: 1, apaga: true }, { p, e: 0.35 });
    }
    for (const [a, b, dx] of [[14, -8, 1], [106, -8, -1]]) for (let k = 0; k < 6 * cl(era * 1.3); k++) x.push({ p: [[a, b], [a + dx * (4 + k * 3.4), b + 20 - k * 3]], fino: true, t: 5 }, { p: [[a + dx * (2 + k * 1.4), b + 10 - k * 1.5], [a + dx * (4 + k * 1.9), b + 8.6 - k * 1.3]], fino: true, t: 5 });
    for (let k = 0; k < 9 * era; k++) x.push({ dot: [30 + q2() * 62, 41.5 - q2() * 1.6, 0.4 + 0.4 * q2()], t: 5 });
    const h = 5 * cl(era * 1.2 - 0.2);
    if (h > 0.3) x.push({ f: [[47, 24.2], [52, 24.2 - h * 0.7], [58, 24.2 - h], [66, 24.2 - h * 0.6], [73, 24.2]], k: 0.5, t: 5 }, { p: [[47, 24.2], [52, 24.2 - h * 0.7], [58, 24.2 - h], [66, 24.2 - h * 0.6], [73, 24.2]], c: true, fino: true });
    g.splice(1, 0, { i: x, ferve: 0 });
  }
  for (const x of g) x.esc = [1.22 + 0.012 * t, 60, 16];
  return { g, luz: 0.02 + 0.015 * Math.sin(t * 7) };
};
