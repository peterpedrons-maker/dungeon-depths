// O PANO DO ESCRIVÃO (22/12, pedido do Pedro: «que as roupas não atravessem o próprio corpo, e que ajam como tecido real»; DIRECAO_DE_ARTE.md
// §10.1). Antes a roupa era a malha do corpo presa a correntes de ossos: oito linhas pendentes, e entre uma e outra não havia pano nenhum para a
// perna empurrar. Agora são PANOS de verdade, simulados ponto a ponto (cada fio com o seu comprimento, peso, e o corpo por baixo):
// · a SAIA são duas folhas: a de dentro (A, 24 × 8, do cinto ao chão) cai sobre as pernas; a de fora (B, 24 × 6) cai sobre a de dentro, e cada
//   ponto dela só pode ficar para FORA do ponto vizinho de A, medido pela normal dele. A túnica pregueada mora em A; o casaco, a estola e a
//   chave moram em B, cada um a uma altura fixa da folha: a ordem das camadas não depende de sorte;
// · as MANGAS (12 × 7 cada) vão do ombro à boca: vestem o braço até o cotovelo e, dali em diante, pendem do antebraço e da mão. A sobremanga é
//   uma camada um dedo acima da mesma folha;
// · a CAPA (16 × 4) nasce embaixo da gola e assenta nos ombros e nos braços.
// O corpo (que não é desenhado: por baixo do pano só há os sapatos e as mãos) são cápsulas que seguem os ossos: as pernas com o joelho de verdade
// (de pé, andando e sentado), os pés, o tronco, os braços, as mãos; mais o chão, o banco (`pose.banco`) e a mureta (`pose.press`).
// COMO LÃ GROSSA: gravidade inteira, quase não estica, freia logo, e as pregas querem voltar ao lugar (a «memória», que some quando ele senta). O
// passo é miúdo (1/240 s) e o corpo anda por dentro dele do lugar de antes ao de agora: o joelho rápido não pula o pano, e a 30 ou a 144 quadros
// por segundo a barra faz a mesma curva. Nada aqui aloca memória por quadro.
import * as THREE from 'three';
import type { Colo } from './scribe';

const PASSO = 1 / 240;
const G = 9.8;
const TAU = Math.PI * 2;
const lim = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);

// uma cápsula que afina: de `a` (raio ra) a `b` (raio rb); no quadro de antes e neste
class Osso {
  a = new Float64Array(3);
  b = new Float64Array(3);
  a0 = new Float64Array(3);
  b0 = new Float64Array(3);
  aN = new Float64Array(3);
  bN = new Float64Array(3);
  liga = true;
  ra: number;
  rb: number;
  constructor(ra: number, rb: number) {
    this.ra = ra;
    this.rb = rb;
  }
  poe(a: THREE.Vector3, b: THREE.Vector3) {
    this.aN[0] = a.x;
    this.aN[1] = a.y;
    this.aN[2] = a.z;
    this.bN[0] = b.x;
    this.bN[1] = b.y;
    this.bN[2] = b.z;
  }
  guarda() {
    this.a0.set(this.aN);
    this.b0.set(this.bN);
  }
  // quanto andou neste quadro (m)
  anda1() {
    const { a0, b0, aN, bN } = this;
    return Math.max(Math.hypot(aN[0] - a0[0], aN[1] - a0[1], aN[2] - a0[2]), Math.hypot(bN[0] - b0[0], bN[1] - b0[1], bN[2] - b0[2]));
  }
  anda(k: number) {
    for (let c = 0; c < 3; c++) {
      this.a[c] = this.a0[c] + (this.aN[c] - this.a0[c]) * k;
      this.b[c] = this.b0[c] + (this.bN[c] - this.b0[c]) * k;
    }
  }
}

// (as 24 pregas da saia em volta dele)
const VOLTA_S = Float64Array.from({ length: 24 }, (_, i) => Math.sin((i / 24) * TAU));
const VOLTA_C = Float64Array.from({ length: 24 }, (_, i) => Math.cos((i / 24) * TAU));

// ── UMA FOLHA DE PANO: `N` colunas fechadas em volta × `M` linhas de cima para baixo ──
class Folha {
  N: number;
  M: number;
  presas: number; // as linhas de cima que vão com o corpo
  x: Float64Array; // agora
  p: Float64Array; // no passo de antes
  v: Float64Array;
  r: Float64Array; // em repouso (na pose de ligação)
  k0: Float64Array; // onde o corpo a quer: no quadro de antes, neste, e no passo
  kN: Float64Array;
  k: Float64Array;
  t: Float64Array; // o quadro de cada ponto: em volta, ao longo, para fora
  b: Float64Array;
  n: Float64Array;
  private u: Float64Array; // o que cada ponto andou no passo de antes, e a fração do passo que ele pode andar
  private g: Float64Array;
  private ci: Uint16Array;
  private cj: Uint16Array;
  private cl: Float64Array;
  private cs: Float64Array; // > 0: fio (não passa de L); < 0: goma (não dobra abaixo de L)
  constructor(N: number, M: number, presas: number, repouso: (i: number, j: number, o: THREE.Vector3) => void) {
    this.N = N;
    this.M = M;
    this.presas = presas;
    const q = N * M * 3;
    this.x = new Float64Array(q);
    this.p = new Float64Array(q);
    this.v = new Float64Array(q);
    this.r = new Float64Array(q);
    this.k0 = new Float64Array(q);
    this.kN = new Float64Array(q);
    this.k = new Float64Array(q);
    this.t = new Float64Array(q);
    this.b = new Float64Array(q);
    this.n = new Float64Array(q);
    this.d = new Float64Array(q);
    this.u = new Float64Array(q);
    this.g = new Float64Array(N * M).fill(1);
    const o = new THREE.Vector3();
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        repouso(i, j, o);
        o.toArray(this.r as unknown as number[], (j * N + i) * 3);
      }
    this.x.set(this.r);
    // os fios, de cima para baixo (o peso desce por eles na mesma ordem)
    const c: [number, number, number, number][] = [];
    const L = (a: number, d: number) => Math.hypot(this.r[a * 3] - this.r[d * 3], this.r[a * 3 + 1] - this.r[d * 3 + 1], this.r[a * 3 + 2] - this.r[d * 3 + 2]);
    const id = (i: number, j: number) => j * N + (((i % N) + N) % N);
    const fio = (a: number, d: number, s: number, f = 1) => c.push([a, d, L(a, d) * f, s]);
    for (let j = presas; j < M; j++) {
      for (let i = 0; i < N; i++) fio(id(i, j - 1), id(i, j), 1);
      for (let i = 0; i < N; i++) fio(id(i, j), id(i + 1, j), 1);
      for (let i = 0; i < N; i++) {
        fio(id(i, j - 1), id(i + 1, j), 0.35, 1.01);
        fio(id(i + 1, j - 1), id(i, j), 0.35, 1.01);
      }
      for (let i = 0; i < N; i++) {
        if (j >= 2) fio(id(i, j - 2), id(i, j), -0.08, 0.72);
        fio(id(i, j), id(i + 2, j), -0.06, 0.7);
        fio(id(i, j - 1), id(i, j), -0.25, 0.86);
        fio(id(i, j), id(i + 1, j), -0.15, 0.6);
      }
    }
    this.ci = Uint16Array.from(c, (q2) => q2[0] * 3);
    this.cj = Uint16Array.from(c, (q2) => q2[1] * 3);
    this.cl = Float64Array.from(c, (q2) => q2[2]);
    this.cs = Float64Array.from(c, (q2) => q2[3]);
  }
  // recomeça do lugar que o corpo pede
  zera() {
    this.k0.set(this.kN);
    this.x.set(this.kN);
    this.p.set(this.kN);
    this.v.fill(0);
    this.d.fill(0);
    this.u.fill(0);
    this.g.fill(1);
  }
  // o que falta do último passo até este quadro: o pano vai junto com o corpo (e volta, antes do passo seguinte)
  private d: Float64Array;
  adianta() {
    const { x, d, k, kN } = this;
    for (let i = 0; i < x.length; i++) x[i] += d[i] = kN[i] - k[i];
  }
  volta() {
    const { x, d } = this;
    for (let i = 0; i < x.length; i++) x[i] -= d[i];
  }
  // o corpo neste passo (0..1 do quadro); as linhas presas vão com ele
  corpo(f: number) {
    const { k, k0, kN } = this;
    for (let i = 0; i < k.length; i++) k[i] = k0[i] + (kN[i] - k0[i]) * f;
  }
  // a queda: peso, a memória das pregas (`mem`, 1/s²; só de lado, `memY` na altura), o freio do ar que anda com ele
  // (`presa`, 0..1 por ponto, vezes `quanto`: o pano em que ele se senta; vai pelo caminho do banco, sem cair nem balançar)
  presa?: Float64Array;
  quanto = 0;
  // o pano que AGARRA no corpo (a capa, no ombro e no braço): sem isto ela escorregava do cotovelo e voltava, sem parar, com ele quieto
  // (só com ele quieto: 0 com ele em movimento)
  agarra = 0;
  cai(h: number, mem: number, memY: number, freio: number, ax: number, az: number, firme = 0) {
    const { x, p, v, k, k0, kN } = this;
    const presa = this.quanto > 0 ? this.presa : undefined;
    const ini = this.presas * this.N * 3;
    for (let i = 0; i < ini; i++) x[i] = k[i];
    const d0 = Math.exp(-freio * h);
    const d1 = Math.exp(-(freio + 40) * h);
    const nl = this.N * 3;
    const iq = this.durou > 1e-6 ? 1 / this.durou : 0;
    for (let i = ini; i < x.length; i += 3) {
      // (`firme`: as primeiras linhas soltas ainda vestem o braço: quase não saem do lugar)
      const s = i < firme * nl ? 1 : presa ? presa[i / 3] * this.quanto : 0;
      const mx = mem + 900 * s;
      const my = memY + 900 * s;
      const peso = G * (1 - s);
      const d = d0 + (d1 - d0) * s;
      // (o ar anda com o corpo: o freio puxa para a velocidade dele, não para a do mundo)
      const ux = (kN[i] - k0[i]) * iq * this.leva;
      const uz = (kN[i + 2] - k0[i + 2]) * iq * this.leva;
      v[i] = ux + (v[i] - ux) * d + ((k[i] - x[i]) * mx + ax) * h;
      v[i + 1] = v[i + 1] * d + ((k[i + 1] - x[i + 1]) * my - peso) * h;
      v[i + 2] = uz + (v[i + 2] - uz) * d + ((k[i + 2] - x[i + 2]) * mx + az) * h;
      p[i] = x[i];
      p[i + 1] = x[i + 1];
      p[i + 2] = x[i + 2];
      x[i] += v[i] * h;
      x[i + 1] += v[i + 1] * h;
      x[i + 2] += v[i + 2] * h;
    }
  }
  durou = 0; // o tempo do quadro (s)
  leva = 0.75; // quanto da velocidade do corpo o ar em volta traz
  // a trela: lã grossa não voa. Da linha `de` para baixo, nenhum ponto vai mais longe do que `r` (na barra; menos em cima) de onde quer estar
  trela(de: number, r: number) {
    const { x, k, N, M } = this;
    for (let j = de; j < M; j++) {
      const R = r * (0.4 + (0.6 * (j - de)) / Math.max(1, M - 1 - de));
      for (let c = j * N * 3; c < (j + 1) * N * 3; c += 3) {
        const dx = x[c] - k[c];
        // (e pesa: pode ficar para trás, para baixo e para os lados, mas não sobe mais de 5 cm acima do lugar dela)
        if (x[c + 1] > k[c + 1] + 0.05) x[c + 1] = k[c + 1] + 0.05;
        const dy = x[c + 1] - k[c + 1];
        const dz = x[c + 2] - k[c + 2];
        const q = dx * dx + dy * dy + dz * dz;
        if (q <= R * R) continue;
        const f = R / Math.sqrt(q) - 1;
        x[c] += dx * f;
        x[c + 1] += dy * f;
        x[c + 2] += dz * f;
      }
    }
  }
  fios() {
    const { x, ci, cj, cl, cs } = this;
    const pres = this.presas * this.N * 3;
    for (let c = 0; c < ci.length; c++) {
      const a = ci[c];
      const b = cj[c];
      const dx = x[b] - x[a];
      const dy = x[b + 1] - x[a + 1];
      const dz = x[b + 2] - x[a + 2];
      const s = cs[c];
      const L = cl[c];
      const q = dx * dx + dy * dy + dz * dz;
      if (s > 0 ? q <= L * L : q >= L * L) continue;
      const d = Math.sqrt(q) || 1e-9;
      const f = ((d - L) / d) * (s > 0 ? s : -s);
      const pa = a < pres;
      const pb = b < pres;
      if (pa && pb) continue;
      const wa = pa ? 0 : pb ? 1 : 0.5;
      const wb = 1 - wa;
      x[a] += dx * f * wa;
      x[a + 1] += dy * f * wa;
      x[a + 2] += dz * f * wa;
      x[b] -= dx * f * wb;
      x[b + 1] -= dy * f * wb;
      x[b + 2] -= dz * f * wb;
    }
  }
  // um osso empurra o pano para fora (`folga`: a espessura do que se vê por dentro da folha)
  // (`modo` 1: um pé, que empurra para os LADOS o que está abaixo do meio dele, em vez de pisar na barra; 2: sentado, o que está embaixo da coxa é
  // do banco, não da perna)
  empurra(o: Osso, folga: number, de = this.presas, modo = 0) {
    if (!o.liga) return;
    const { x } = this;
    const { a, b } = o;
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const uu = ux * ux + uy * uy + uz * uz || 1e-9;
    const R = Math.max(o.ra, o.rb) + folga;
    const x0 = Math.min(a[0], b[0]) - R;
    const x1 = Math.max(a[0], b[0]) + R;
    const y0 = Math.min(a[1], b[1]) - R;
    const y1 = Math.max(a[1], b[1]) + R;
    const z0 = Math.min(a[2], b[2]) - R;
    const z1 = Math.max(a[2], b[2]) + R;
    for (let i = de * this.N * 3; i < x.length; i += 3) {
      const px = x[i];
      const py = x[i + 1];
      const pz = x[i + 2];
      if (px < x0 || px > x1 || py < y0 || py > y1 || pz < z0 || pz > z1) continue;
      const s = lim(((px - a[0]) * ux + (py - a[1]) * uy + (pz - a[2]) * uz) / uu, 0, 1);
      const dx = px - a[0] - ux * s;
      let dy = py - a[1] - uy * s;
      const dz = pz - a[2] - uz * s;
      if (modo === 1 && dy < 0) dy = 0;
      else if (modo === 2 && dy < -0.02 && dy * dy > 0.3 * (dx * dx + dz * dz)) continue;
      const r = o.ra + (o.rb - o.ra) * s + folga;
      const q = dx * dx + dy * dy + dz * dz;
      if (q >= r * r || q < 1e-12) continue;
      let f = r / Math.sqrt(q) - 1;
      if (modo === 2 && this.presa) f *= 1 - this.presa[i / 3] * this.quanto; // (o pano em que ele se senta está embaixo da coxa)
      if (this.agarra > 0) {
        // o que ele escorregou de lado neste passo; menos de um milímetro, o pano fica onde está (acima disso, solta)
        const { p } = this;
        let tx = px - p[i];
        let ty = py - p[i + 1];
        let tz = pz - p[i + 2];
        const e = (tx * dx + ty * dy + tz * dz) / q;
        tx -= dx * e;
        ty -= dy * e;
        tz -= dz * e;
        const g = this.agarra * lim(1.6 - Math.sqrt(tx * tx + ty * ty + tz * tz) / 0.001, 0, 1);
        x[i] -= tx * g;
        x[i + 1] -= ty * g;
        x[i + 2] -= tz * g;
      }
      x[i] += dx * f;
      x[i + 1] += dy * f;
      x[i + 2] += dz * f;
    }
  }
  // a MÃO encosta na saia por fora: o pano cede para dentro (`empurra` o jogaria para o outro lado dela, se ele já tivesse passado do meio)
  cede(o: Osso, r: number) {
    const { x, n } = this;
    const { a, b } = o;
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const uu = ux * ux + uy * uy + uz * uz || 1e-9;
    for (let i = this.N * 3; i < x.length; i += 3) {
      const px = x[i] - a[0];
      const py = x[i + 1] - a[1];
      const pz = x[i + 2] - a[2];
      const s = lim((px * ux + py * uy + pz * uz) / uu, 0, 1);
      const dx = px - ux * s;
      const dy = py - uy * s;
      const dz = pz - uz * s;
      const q = dx * dx + dy * dy + dz * dz;
      if (q > 0.03) continue;
      const h = dx * n[i] + dy * n[i + 1] + dz * n[i + 2];
      const l2 = q - h * h;
      const R = 0.13; // (cede em volta também, em rampa: não é um furo de dedo)
      if (l2 > R * R || h > 0.05) continue;
      const f = -r * (1 - l2 / (R * R)) - h;
      if (f >= 0) continue;
      x[i] += n[i] * f;
      x[i + 1] += n[i + 1] * f;
      x[i + 2] += n[i + 2] * f;
    }
  }
  // a velocidade que sobrou do passo. O empurrão das regras (`c`, do lugar para onde o ponto ia até onde elas o puseram) só TIRA movimento: cancela o
  // que ia contra ele, mais o que o corpo traz (`corre`, a velocidade do corpo). Lã não quica: sem isto o empurrão de uma regra virava velocidade
  // para o outro lado, a outra regra a devolvia, e o pano parado se balançava sozinho para sempre
  // E quem INVERTE o sentido de um passo para o outro está sendo jogado entre duas regras que passam do ponto: anda meio passo (e meio do meio), até
  // parar no lugar em que as duas se equilibram; seguindo em frente, volta logo ao passo inteiro
  manso = false; // (as mangas e a capa)
  fecha(h: number, corre: number) {
    const { x, p, v, u, g } = this;
    const ih = 1 / h;
    // (com ele quieto, um ponto que vai e vem entre dois apoios perde o passo e assenta: a manga e o capuz tremiam contra o braço debruçado)
    // (a saia, não: em quem se senta, ela tem de assentar depressa, ou a túnica fura o casaco)
    const volta = this.manso ? 1.015 + 0.105 * lim((corre - 0.12) / 0.1, 0, 1) : 1.06 + 0.06 * lim((corre - 0.08) / 0.1, 0, 1);
    const chao = this.manso ? 0.01 : 0.04;
    const perde = this.manso ? 0.3 : 0.5;
    for (let i = this.presas * this.N * 3; i < x.length; i += 3) {
      const sx = x[i] - p[i];
      const sy = x[i + 1] - p[i + 1];
      const sz = x[i + 2] - p[i + 2];
      const w = (g[i / 3] = sx * u[i] + sy * u[i + 1] + sz * u[i + 2] < 0 ? Math.max(chao, g[i / 3] * perde) : Math.min(1, g[i / 3] * volta));
      x[i] = p[i] + (u[i] = sx * w);
      x[i + 1] = p[i + 1] + (u[i + 1] = sy * w);
      x[i + 2] = p[i + 2] + (u[i + 2] = sz * w);
      let a = v[i];
      let b = v[i + 1];
      let c = v[i + 2];
      let dx = x[i] - p[i] - a * h;
      let dy = x[i + 1] - p[i + 1] - b * h;
      let dz = x[i + 2] - p[i + 2] - c * h;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d > 1e-9) {
        dx /= d;
        dy /= d;
        dz /= d;
        const f = Math.min(d * ih, Math.max(0, -(a * dx + b * dy + c * dz)) + corre);
        a += dx * f;
        b += dy * f;
        c += dz * f;
      }
      const q = a * a + b * b + c * c;
      if (q > 36) {
        const f = 6 / Math.sqrt(q);
        a *= f;
        b *= f;
        c *= f;
      }
      v[i] = a;
      v[i + 1] = b;
      v[i + 2] = c;
    }
  }
  // o quadro de cada ponto (em volta, ao longo, para fora), das diferenças com os vizinhos
  quadros() {
    const { x, t, b, n, N, M } = this;
    for (let j = 0; j < M; j++) {
      const ja = (j > 0 ? j - 1 : j) * N;
      const jb = (j < M - 1 ? j + 1 : j) * N;
      for (let i = 0; i < N; i++) {
        const c = (j * N + i) * 3;
        const e = (j * N + (i + 1 === N ? 0 : i + 1)) * 3;
        const w = (j * N + (i === 0 ? N - 1 : i - 1)) * 3;
        const u = (ja + i) * 3;
        const d = (jb + i) * 3;
        let tx = x[e] - x[w];
        let ty = x[e + 1] - x[w + 1];
        let tz = x[e + 2] - x[w + 2];
        let bx = x[d] - x[u];
        let by = x[d + 1] - x[u + 1];
        let bz = x[d + 2] - x[u + 2];
        let nx = by * tz - bz * ty;
        let ny = bz * tx - bx * tz;
        let nz = bx * ty - by * tx;
        let l = 1 / (Math.hypot(nx, ny, nz) || 1e-9);
        nx *= l;
        ny *= l;
        nz *= l;
        if (this.quanto > 0) {
          // (sentado, dobrada em cima do banco, a direção de cada ponto muda com calma: as camadas e a pedra se guiam por ela, e ela por eles; numa
          // dobra fechada ela virava de lado a cada passo, e a barra do casaco ia junto)
          const c1 = 0.92 * this.quanto;
          nx += (n[c] - nx) * c1;
          ny += (n[c + 1] - ny) * c1;
          nz += (n[c + 2] - nz) * c1;
          l = 1 / (Math.hypot(nx, ny, nz) || 1e-9);
          nx *= l;
          ny *= l;
          nz *= l;
        }
        l = 1 / (Math.hypot(bx, by, bz) || 1e-9);
        bx *= l;
        by *= l;
        bz *= l;
        tx = by * nz - bz * ny;
        ty = bz * nx - bx * nz;
        tz = bx * ny - by * nx;
        n[c] = nx;
        n[c + 1] = ny;
        n[c + 2] = nz;
        b[c] = bx;
        b[c + 1] = by;
        b[c + 2] = bz;
        t[c] = -tx;
        t[c + 1] = -ty;
        t[c + 2] = -tz;
      }
    }
  }
}

// ── de onde cada ponto da malha sai: os quatro pontos da folha em volta dele, os pesos, e a posição e a normal dele no quadro da folha ──
interface Moradia {
  folha: Folha;
  v: Uint16Array; // o vértice
  q: Uint16Array; // 4 pontos (× 3)
  w: Float32Array; // 4 pesos
  o: Float32Array; // em volta, ao longo, para fora
  n: Float32Array;
  cabeca?: { k: Float32Array; p: Float32Array; n: Float32Array; relevo?: Float32Array; vao?: Float32Array }; // (a gola e o capuz: entre o peito, 0, e a cabeça, 1)
  regras: Regra[];
  manso?: Float32Array; // (as mangas e a túnica: o quanto as regras empurram cada ponto muda aos poucos, nas coordenadas dele: nada pula embaixo da capa)
  gola?: boolean; // (a capa: fica embaixo do avesso da gola)
  pedra: number; // a altura mínima acima do chão e do banco (0 = não encosta neles)
}

// a ordem das camadas, vértice a vértice, na malha final: quem fica embaixo de uma folha (lado -1) ou em cima dela (+1) nunca passa para o outro lado
interface Regra {
  folha: Folha;
  lado: 1 | -1;
  perto: number; // quantas colunas olhar em volta da dele (-1: todas)
  murcha?: [Folha, Float32Array]; // (a manga embaixo da capa: some para o eixo do braço; por cima ninguém a vê) a folha dela, e a linha de cada um
  vao: Float32Array; // a distância que cada um guarda (a de quando está em repouso; 0 = a regra não vale para ele)
}
// o ponto da folha mais perto de um ponto qualquer
const S0 = { h: 0, nx: 0, ny: 0, nz: 0, fora: 0, linha: 0 };
// (`longe`: além desta distância, ao quadrado, de todos os pontos, nem procura o triângulo)
function maisPerto(F: Folha, px: number, py: number, pz: number, col: number, em: number, longe = 1e9) {
  const { x, n, N, M } = F;
  let m = 1e9;
  let qi = 0;
  let qj = 0;
  const c0 = em < 0 ? 0 : col - em;
  const c1 = em < 0 ? N - 1 : col + em;
  for (let j = 0; j < M; j++)
    for (let c = c0; c <= c1; c++) {
      const i = c < 0 ? c + N : c >= N ? c - N : c;
      const k = (j * N + i) * 3;
      const d = (x[k] - px) ** 2 + (x[k + 1] - py) ** 2 + (x[k + 2] - pz) ** 2;
      if (d < m) {
        m = d;
        qi = i;
        qj = j;
      }
    }
  if (m > longe) {
    S0.h = S0.fora = 9;
    return;
  }
  m = 1e9;
  let bx = 0;
  let by = 0;
  let bz = 0;
  for (let jj = qj - 1; jj <= qj; jj++) {
    if (jj < 0 || jj > M - 2) continue;
    for (let ii = qi - 1; ii <= qi; ii++) {
      const i0 = ii < 0 ? ii + N : ii;
      const i1 = i0 + 1 === N ? 0 : i0 + 1;
      const a = (jj * N + i0) * 3;
      const b = (jj * N + i1) * 3;
      const c = ((jj + 1) * N + i0) * 3;
      const d = ((jj + 1) * N + i1) * 3;
      for (let t = 0; t < 2; t++) {
        const p = t ? d : a;
        const q = t ? c : b;
        const r = t ? b : c;
        // (o ponto do triângulo mais perto: dentro, ou na beira)
        const ux = x[q] - x[p];
        const uy = x[q + 1] - x[p + 1];
        const uz = x[q + 2] - x[p + 2];
        const vx = x[r] - x[p];
        const vy = x[r + 1] - x[p + 1];
        const vz = x[r + 2] - x[p + 2];
        const wx = px - x[p];
        const wy = py - x[p + 1];
        const wz = pz - x[p + 2];
        const uu = ux * ux + uy * uy + uz * uz;
        const vv = vx * vx + vy * vy + vz * vz;
        const uv = ux * vx + uy * vy + uz * vz;
        const wu = wx * ux + wy * uy + wz * uz;
        const wv = wx * vx + wy * vy + wz * vz;
        const D = uu * vv - uv * uv || 1e-12;
        let e = (vv * wu - uv * wv) / D;
        let g = (uu * wv - uv * wu) / D;
        if (e < 0 || g < 0 || e + g > 1) {
          const e0 = lim(wu / (uu || 1e-12), 0, 1);
          const g0 = lim(wv / (vv || 1e-12), 0, 1);
          const hh = lim((wv - wu - uv + uu) / (uu + vv - 2 * uv || 1e-12), 0, 1);
          const A = (wx - ux * e0) ** 2 + (wy - uy * e0) ** 2 + (wz - uz * e0) ** 2;
          const B = (wx - vx * g0) ** 2 + (wy - vy * g0) ** 2 + (wz - vz * g0) ** 2;
          const C = (wx - ux * (1 - hh) - vx * hh) ** 2 + (wy - uy * (1 - hh) - vy * hh) ** 2 + (wz - uz * (1 - hh) - vz * hh) ** 2;
          if (A <= B && A <= C) (e = e0), (g = 0);
          else if (B <= C) (e = 0), (g = g0);
          else (e = 1 - hh), (g = hh);
        }
        const dx = wx - ux * e - vx * g;
        const dy = wy - uy * e - vy * g;
        const dz = wz - uz * e - vz * g;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < m) {
          m = d2;
          S0.linha = jj + (t ? 1 - g : g); // (a altura na folha: 0 em cima, M − 1 na barra)
          const f = 1 - e - g;
          let nx = n[p] * f + n[q] * e + n[r] * g;
          let ny = n[p + 1] * f + n[q + 1] * e + n[r + 1] * g;
          let nz = n[p + 2] * f + n[q + 2] * e + n[r + 2] * g;
          const il = 1 / (Math.hypot(nx, ny, nz) || 1e-9);
          S0.nx = nx *= il;
          S0.ny = ny *= il;
          S0.nz = nz *= il;
          bx = dx;
          by = dy;
          bz = dz;
        }
      }
    }
  }
  S0.h = bx * S0.nx + by * S0.ny + bz * S0.nz;
  S0.fora = Math.hypot(bx - S0.nx * S0.h, by - S0.ny * S0.h, bz - S0.nz * S0.h); // (quanto ele passa da beira da folha)
}

// o ponto a `s` metros do começo de um caminho de cinco pontos (z, y)
const PL = { z: 0, y: 0 };
function naLinha(p: Float64Array, s: number) {
  for (let i = 0; i < 8; i += 2) {
    const dz = p[i + 2] - p[i];
    const dy = p[i + 3] - p[i + 1];
    const l = Math.hypot(dz, dy) || 1e-9;
    if (s <= l || i === 6) {
      const u = Math.min(s / l, 1);
      PL.z = p[i] + dz * u;
      PL.y = p[i + 1] + dy * u;
      return;
    }
    s -= l;
  }
}
const RF = 24;
const RR = 16;
function noRelevo(g: Float32Array, x: number, z: number) {
  const r = lim((Math.hypot(x, z) - 0.15) / 0.02, 0, RR - 1.001);
  const q = (Math.atan2(x, z) / TAU) * RF + RF;
  const f = Math.floor(q);
  const w = q - f;
  const r0 = Math.floor(r);
  const v = r - r0;
  const a = (f % RF) * RR + r0;
  const b = ((f + 1) % RF) * RR + r0;
  return (g[a] * (1 - v) + g[a + 1] * v) * (1 - w) + (g[b] * (1 - v) + g[b + 1] * v) * w;
}

// para onde sai um ponto que entrou na pedra perto da QUINA do banco (`dy` abaixo do assento, `dz` atrás da frente): num raio que nasce 10 cm para
// dentro dela, de modo que dois pontos vizinhos saem para lugares vizinhos (com «o lado mais perto», um ia para cima e o outro para a frente)
const Q0 = { y: 0, z: 0 };
function daQuina(dy: number, dz: number) {
  const a = 0.1;
  const qy = a - dy;
  const qz = a - dz;
  Q0.y = Q0.z = 0;
  if (qy <= 0 && qz > 0) Q0.z = dz;
  else if (qy <= 0 || qz <= 0) Q0.y = dy;
  else {
    const f = a / Math.max(qy, qz, 1e-3) - 1;
    Q0.y = qy * f;
    Q0.z = qz * f;
  }
}

export interface CorpoDoPano {
  bones: Record<string, THREE.Bone>;
  group: THREE.Object3D;
  yaw: number; // para onde o quadril olha (mundo)
  sit: number;
  chaoY: number; // a altura do chão (mundo)
  press?: number;
  banco?: [number, number]; // [altura do assento, a beira da frente dele (z, nas coordenadas dele)], em metros
  parapeito?: [number, number]; // [o alto, a face de fora]
  colo?: Colo;
  palma: number;
  dado: THREE.Object3D; // onde fica o dado, na mão direita
  vento: number;
}

const NS = 24;
const YA = [1.02, 0.88, 0.735, 0.59, 0.44, 0.29, 0.155, 0.03]; // as linhas da saia (m, de pé)
const curva = (tab: [number, number][], y: number) => {
  for (let i = 1; i < tab.length; i++) if (y >= tab[i][0]) return tab[i][1] + ((tab[i - 1][1] - tab[i][1]) * (y - tab[i][0])) / (tab[i - 1][0] - tab[i][0]);
  const a = tab[tab.length - 2];
  const b = tab[tab.length - 1];
  return b[1] + ((b[1] - a[1]) * (b[0] - y)) / (a[0] - b[0]);
};
const RA: [number, number][] = [[1.02, 0.26], [0.8, 0.312], [0.5, 0.367], [0.2, 0.42], [0.03, 0.445]]; // o raio médio da túnica
const RB: [number, number][] = [[1.02, 0.287], [0.84, 0.327], [0.62, 0.386], [0.42, 0.442], [0.27, 0.47]]; // e o do casaco
const SM = [0, 0.09, 0.18, 0.265, 0.35, 0.44, 0.53]; // as linhas da manga (m, do ombro à boca)
const RM: [number, number][] = [[0.53, 0.232], [0.18, 0.107], [0.09, 0.062], [0, 0.03]];
const NM = 12;

// (com `colo`: da cintura, 0,27, ao colo, ao joelho e à barra; `s` = o caminho pelo pano, em metros)
const larguraDoColo = (l: [number, number, number], s: number) => (s < 0.2 ? 0.27 + ((l[0] - 0.27) * s) / 0.2 : s < 0.5 ? l[0] + ((l[1] - l[0]) * (s - 0.2)) / 0.3 : l[1] + (l[2] - l[1]) * Math.min(1, (s - 0.5) / 0.4));

const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
const _m = new THREE.Matrix4();

export class Pano {
  A: Folha;
  B: Folha;
  C: Folha;
  S: [Folha, Folha];
  private folhas: Folha[];
  private vao: Float64Array; // a distância de B a A em repouso (o mínimo dela, sempre)
  private casas: Moradia[] = [];
  private pos: THREE.BufferAttribute;
  private nor: THREE.BufferAttribute;
  private liga: Record<string, THREE.Matrix4> = {}; // dos ossos à pose de ligação
  private mat: Record<string, THREE.Matrix4> = {}; // da pose de ligação ao mundo (em metros dele)
  private braco: { O: THREE.Vector3; D: THREE.Vector3; E1: THREE.Vector3; E2: THREE.Vector3 }[];
  private novo = true;
  // o corpo
  private bacia = new Osso(0.2, 0.2);
  private coxa = [new Osso(0.1, 0.085), new Osso(0.1, 0.085)];
  private canela = [new Osso(0.085, 0.06), new Osso(0.085, 0.06)];
  private pe = [new Osso(0.078, 0.07), new Osso(0.078, 0.07)];
  private tronco = new Osso(0.295, 0.275);
  private peito = new Osso(0.275, 0.17);
  private bracoO = [new Osso(0.07, 0.155), new Osso(0.07, 0.155)];
  private cotovelo = [new Osso(0.09, 0.075), new Osso(0.09, 0.075)]; // (o antebraço por fora, com a manga: para a capa)
  private ante = [new Osso(0.05, 0.05), new Osso(0.05, 0.05)];
  private mao = [new Osso(0.055, 0.045), new Osso(0.055, 0.045)];
  private dado = new Osso(0.105, 0.105);
  private pende = [false, false]; // (a mão pendurada ao lado do corpo)
  private todos: Osso[];
  private colo = 0; // (0 de pé, 1 sentado)
  private colP = new Float64Array(10); // (sentado: o caminho do pano por cima das pernas, e por baixo: z, y)
  private banP = new Float64Array(10);
  private joelho = [new THREE.Vector3(), new THREE.Vector3()];
  private inv = new THREE.Matrix4();

  constructor(mesh: THREE.SkinnedMesh, bones: Record<string, THREE.Bone>, braco: Record<'L' | 'R', number[][]>) {
    for (const n of ['Hips', 'Spine2', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftFoot', 'RightArm', 'RightForeArm', 'RightHand', 'RightFoot']) {
      this.liga[n] = bones[n].matrixWorld.clone().invert();
      this.mat[n] = new THREE.Matrix4();
    }
    this.todos = [this.bacia, ...this.coxa, ...this.canela, ...this.pe, this.tronco, this.peito, ...this.bracoO, ...this.cotovelo, ...this.ante, ...this.mao, this.dado];
    const anel = (tab: [number, number][]) => (i: number, j: number, o: THREE.Vector3) => {
      const a = (i / NS) * TAU;
      const r = curva(tab, YA[j]);
      o.set(Math.sin(a) * r, YA[j], Math.cos(a) * r);
    };
    this.A = new Folha(NS, 8, 1, anel(RA));
    this.B = new Folha(NS, 6, 1, anel(RB));
    // SENTADO, a parte de trás da saia fica embaixo dele (as pregas de trás, da coxa para baixo). Solta, ela subia para cima das coxas ao sentar, por
    // dentro da roupa, e ficava ali se debatendo e sacudindo a de fora
    for (const F of [this.A, this.B]) {
      F.presa = new Float64Array(NS * F.M);
      for (let j = 1; j < F.M; j++) for (let i = 0; i < NS; i++) F.presa[j * NS + i] = lim((-Math.cos((i / NS) * TAU) - 0.2) / 0.45, 0, 1) * lim((j - 0.5) / 1.5, 0, 1);
    }
    this.vao = new Float64Array(NS * 6);
    this.braco = (['L', 'R'] as const).map((l) => {
      const [O, D, E1, E2] = braco[l].map((q) => new THREE.Vector3(q[0], q[1], q[2]));
      return { O, D, E1, E2 };
    });
    this.S = [0, 1].map((l) => {
      const { O, D, E1, E2 } = this.braco[l];
      // (a volta corre para o mesmo lado nas duas: a normal sai para fora)
      return new Folha(NM, 7, 2, (i, j, o) => {
        const a = (i / NM) * TAU;
        const r = curva(RM, SM[j]);
        o.copy(O).addScaledVector(D, SM[j]).addScaledVector(E1, Math.cos(a) * r).addScaledVector(E2, Math.sin(a) * r);
      });
    }) as [Folha, Folha];
    // a capa: os pontos dela são os da malha (as quatro voltas com que foi feita)
    const geo = mesh.geometry;
    const pano = (geo.attributes._pano ?? geo.attributes._PANO) as THREE.BufferAttribute;
    const nP = pano.count;
    const P0: THREE.Vector3[] = [];
    const N0: THREE.Vector3[] = [];
    // (as posições do arquivo estão no espaço da malha: a pele, na pose de ligação, as leva ao modelo)
    const cru = geo.attributes.position;
    const cruN = geo.attributes.normal;
    mesh.skeleton.update();
    for (let i = 0; i < nP; i++) {
      P0.push(mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
      N0.push(new THREE.Vector3().fromBufferAttribute(cruN, i).normalize());
    }
    const linhaCapa = (v: number) => (v < 0.42 ? v / 0.42 : v < 0.84 ? 1 + (v - 0.42) / 0.42 : 2 + (v - 0.84) / 0.16);
    const capaP = Array.from({ length: 64 }, () => new THREE.Vector3());
    for (let i = 0; i < nP; i++) {
      if (pano.getX(i) !== 4) continue;
      const c = pano.getY(i) * 16;
      const l = linhaCapa(pano.getZ(i));
      if (Math.abs(c - Math.round(c)) < 0.02 && Math.abs(l - Math.round(l)) < 0.02) capaP[Math.round(l) * 16 + (Math.round(c) % 16)].copy(P0[i]);
    }
    this.C = new Folha(16, 4, 1, (i, j, o) => o.copy(capaP[j * 16 + i]));
    this.folhas = [this.A, this.B, this.S[0], this.S[1], this.C];
    for (const f of this.folhas) f.quadros();
    for (let i = 0; i < NS * 6; i++) {
      const c = i * 3;
      this.vao[i] = (this.B.x[c] - this.A.x[c]) * this.A.n[c] + (this.B.x[c + 1] - this.A.x[c + 1]) * this.A.n[c + 1] + (this.B.x[c + 2] - this.A.x[c + 2]) * this.A.n[c + 2];
    }
    // ── as moradias ──
    const grupos: Record<number, number[]> = {};
    for (let i = 0; i < nP; i++) if (pano.getX(i) > 0) (grupos[pano.getX(i)] ??= []).push(i);
    const linha = (ys: number[], y: number) => {
      const cresce = ys[1] > ys[0];
      let j = 0;
      while (j < ys.length - 2 && (cresce ? y > ys[j + 1] : y < ys[j + 1])) j++;
      return j + (y - ys[j]) / (ys[j + 1] - ys[j]);
    };
    const moradia = (f: Folha, vs: number[], onde: (i: number) => [number, number], pedra = 0): Moradia => {
      const H: Moradia = { folha: f, v: Uint16Array.from(vs), q: new Uint16Array(vs.length * 4), w: new Float32Array(vs.length * 4), o: new Float32Array(vs.length * 3), n: new Float32Array(vs.length * 3), regras: [], pedra };
      const T = new THREE.Vector3();
      const Bi = new THREE.Vector3();
      const Nn = new THREE.Vector3();
      vs.forEach((v, e) => {
        const [c0, l0] = onde(v);
        const c = ((c0 % f.N) + f.N) % f.N;
        const i0 = Math.floor(c) % f.N;
        const i1 = (i0 + 1) % f.N;
        const j0 = lim(Math.floor(l0), 0, f.M - 2);
        const a = c - Math.floor(c);
        const g = l0 - j0; // (um tico além da última linha: continua a reta)
        const ix = [j0 * f.N + i0, j0 * f.N + i1, (j0 + 1) * f.N + i0, (j0 + 1) * f.N + i1];
        const ws = [(1 - a) * (1 - g), a * (1 - g), (1 - a) * g, a * g];
        _v.set(0, 0, 0);
        T.set(0, 0, 0);
        Bi.set(0, 0, 0);
        Nn.set(0, 0, 0);
        ix.forEach((k, m) => {
          H.q[e * 4 + m] = k * 3;
          H.w[e * 4 + m] = ws[m];
          const s = (arr: Float64Array, o: THREE.Vector3) => ((o.x += arr[k * 3] * ws[m]), (o.y += arr[k * 3 + 1] * ws[m]), (o.z += arr[k * 3 + 2] * ws[m]));
          s(f.x, _v);
          s(f.t, T);
          s(f.b, Bi);
          s(f.n, Nn);
        });
        _m.makeBasis(T.normalize(), Bi.normalize(), Nn.normalize()).invert();
        _a.copy(P0[v]).sub(_v).applyMatrix4(_m).toArray(H.o, e * 3);
        _a.copy(N0[v]).applyMatrix4(_m).toArray(H.n, e * 3);
      });
      return H;
    };
    // (`dMin`..`dMax`: entre quanto e quanto fica a distância que ele guarda)
    const regra = (H: Moradia, F: Folha, lado: 1 | -1, em: number, dMin: number, dMax: number, vale: (v: number) => boolean = () => true) => {
      H.regras.push({
        folha: F, lado, perto: em, vao: Float32Array.from(H.v, (v, e) => {
          if (!vale(v)) return 0;
          maisPerto(F, P0[v].x, P0[v].y, P0[v].z, (H.q[e * 4] / 3) % F.N, em);
          return lim(S0.h * lado, dMin, dMax);
        }),
      });
      return H;
    };
    const redor = (v: number) => (Math.atan2(P0[v].x, P0[v].z) / TAU) * NS;
    if (grupos[1]) this.casas.push(regra(moradia(this.A, grupos[1], (v) => [redor(v), linha(YA, P0[v].y)], 0.004), this.B, -1, 2, 0.008, 0.06));
    for (const g of [2, 3]) if (grupos[g]) this.casas.push(moradia(this.B, grupos[g], (v) => [redor(v), linha(YA.slice(0, 6), P0[v].y)], g === 2 ? 0.012 : 0.02));
    // o RELEVO em volta do pescoço (24 fatias × 16 distâncias do eixo, de 14 a 46 cm), no espaço do peito: por cima (a gola e a capa, onde o capuz
    // deita) e por baixo (o avesso da gola, onde a capa fica)
    const relevo = (gs: number[], cima: boolean) => {
      const g = new Float32Array(RF * RR).fill(cima ? -1 : 9);
      const tr = geo.index!;
      const tem = new Set(gs.flatMap((q) => grupos[q] ?? []));
      const p = new THREE.Vector3();
      for (let i = 0; i < tr.count; i += 3) {
        const [a, b, c] = [tr.getX(i), tr.getX(i + 1), tr.getX(i + 2)];
        if (!tem.has(a)) continue;
        for (let u = 0; u <= 6; u++)
          for (let w = 0; w <= 6 - u; w++) {
            p.copy(P0[a]).multiplyScalar(1 - (u + w) / 6).addScaledVector(P0[b], u / 6).addScaledVector(P0[c], w / 6);
            const f = Math.round((Math.atan2(p.x, p.z) / TAU) * RF + RF) % RF;
            const r = Math.floor((Math.hypot(p.x, p.z) - 0.14) / 0.02);
            if (r >= 0 && r < RR) g[f * RR + r] = cima ? Math.max(g[f * RR + r], p.y) : Math.min(g[f * RR + r], p.y);
          }
      }
      // (cada casa vale pelas vizinhas: entre dois pontos do pano também não se passa)
      const o = g.slice();
      for (let f = 0; f < RF; f++)
        for (let r = 0; r < RR; r++)
          for (let e = -1; e <= 1; e++)
            for (let k = -1; k <= 1; k++) {
              const r2 = r + k;
              if (r2 < 0 || r2 >= RR) continue;
              const v = o[((f + e + RF) % RF) * RR + r2];
              const c = f * RR + r;
              g[c] = cima ? Math.max(g[c], v) : Math.min(g[c], v);
            }
      return g;
    };
    this.avesso = relevo([9], false);
    // (fora da beira da gola o avesso sobe em rampa, 3 para 1: com um degrau ali, a capa que cruzava a beira pulava quatro centímetros)
    for (let f = 0; f < RF; f++)
      for (let q = 1; q < RR; q++) {
        const c = f * RR + q;
        if (this.avesso[c - 1] < 8) this.avesso[c] = Math.min(this.avesso[c], this.avesso[c - 1] + 0.06);
      }
    // a gola é dura: vai com o peito. A beira do capuz também, e dali para cima ele já é da cabeça
    const duro = (vs: number[], k: (v: number) => number, rel?: Float32Array) => {
      const H = moradia(this.C, vs, () => [0, 0]);
      H.cabeca = { k: Float32Array.from(vs, k), p: Float32Array.from(vs.flatMap((v) => P0[v].toArray())), n: Float32Array.from(vs.flatMap((v) => N0[v].toArray())), relevo: rel, vao: rel && Float32Array.from(vs, (v) => lim(P0[v].y - noRelevo(rel, P0[v].x, P0[v].z), 0.002, 0.014)) };
      this.casas.push(H);
      return H;
    };
    if (grupos[9]) duro(grupos[9], () => 0);
    if (grupos[10]) regra(duro(grupos[10], (v) => THREE.MathUtils.smoothstep(P0[v].y, 1.56, 1.8), relevo([9, 4], true)), this.C, 1, -1, 0.012, 0.03, (v) => P0[v].y < 1.75 && Math.hypot(P0[v].x, P0[v].z) > 0.3);
    if (grupos[4]) {
      const H = moradia(this.C, grupos[4], (v) => [pano.getY(v) * 16, linhaCapa(pano.getZ(v))]);
      H.gola = true;
      this.casas.push(H);
    }
    for (const l of [0, 1]) {
      if (!grupos[5 + l]) continue;
      this.casas.push(regra(regra(regra(moradia(this.S[l], grupos[5 + l], (v) => [pano.getY(v) * NM, linha(SM, pano.getZ(v))], 0.012), this.B, 1, -1, 0.02, 0.02, (v) => pano.getZ(v) > 0.2), this.C, -1, -1, 0.008, 0.02, (v) => pano.getZ(v) < 0.3), this.C, 1, -1, 0.02, 0.02, (v) => pano.getZ(v) > 0.4));
      const H = this.casas[this.casas.length - 1];
      H.regras[1].murcha = [this.S[l], Float32Array.from(H.v, (v) => linha(SM, pano.getZ(v)))];
    }
    for (const H of this.casas) if (H.regras.length && !H.cabeca) H.manso = new Float32Array(H.v.length * 3);
    // ── a malha: só os pontos do pano mudam a cada quadro (os primeiros da lista), nas coordenadas do Escrivão ──
    const nVivos = Object.values(grupos).reduce((s, q) => s + q.length, 0);
    const novaP = new Float32Array(nP * 3);
    const novaN = new Float32Array(nP * 3);
    for (let i = 0; i < nP; i++) {
      novaP[i * 3] = cru.getX(i);
      novaP[i * 3 + 1] = cru.getY(i);
      novaP[i * 3 + 2] = cru.getZ(i);
      novaN[i * 3] = cruN.getX(i);
      novaN[i * 3 + 1] = cruN.getY(i);
      novaN[i * 3 + 2] = cruN.getZ(i);
    }
    this.pos = new THREE.BufferAttribute(novaP, 3).setUsage(THREE.DynamicDrawUsage);
    this.nor = new THREE.BufferAttribute(novaN, 3).setUsage(THREE.DynamicDrawUsage);
    this.pos.addUpdateRange(0, nVivos * 3);
    this.nor.addUpdateRange(0, nVivos * 3);
    // (cada Escrivão tem o seu pano; o resto da malha é o mesmo para todos)
    const g2 = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(geo.attributes)) if (!/pano/i.test(n)) g2.setAttribute(n, a as THREE.BufferAttribute);
    g2.setAttribute('position', this.pos);
    g2.setAttribute('normal', this.nor);
    g2.setIndex(geo.index);
    // o osso do pano: parado no lugar do Escrivão (os pontos já vêm prontos)
    const parado = new THREE.Bone();
    parado.name = 'pano';
    this.osso = parado;
    const iP = mesh.skeleton.bones.length;
    const si = (geo.attributes.skinIndex as THREE.BufferAttribute).clone();
    for (const q of Object.values(grupos)) for (const v of q) si.setXYZW(v, iP, 0, 0, 0);
    g2.setAttribute('skinIndex', si);
    mesh.geometry = g2;
    const sk = new THREE.Skeleton([...mesh.skeleton.bones, parado], [...mesh.skeleton.boneInverses, new THREE.Matrix4()]);
    mesh.bind(sk, mesh.bindMatrix);
  }
  osso: THREE.Bone;

  reset() {
    this.novo = true;
  }

  // um ponto da pose de ligação, levado por um osso (mundo, em metros dele)
  private leva(n: string, x: number, y: number, z: number, o: THREE.Vector3) {
    return o.set(x, y, z).applyMatrix4(this.mat[n]);
  }
  private poeNo(f: Folha, c: number, o: THREE.Vector3) {
    f.kN[c] = o.x;
    f.kN[c + 1] = o.y;
    f.kN[c + 2] = o.z;
  }

  // o corpo deste quadro
  private veste(c: CorpoDoPano, is: number) {
    for (const n in this.mat) {
      const m = this.mat[n].multiplyMatrices(c.bones[n].matrixWorld, this.liga[n]);
      // (tudo em metros dele: o mundo dividido pela escala)
      const e = m.elements;
      for (let i = 0; i < 16; i++) if (i % 4 !== 3) e[i] *= is;
    }
    for (const o of this.todos) o.guarda();
    for (const f of this.folhas) f.k0.set(f.kN);
    const S = Math.sin(c.yaw);
    const C = Math.cos(c.yaw);
    this.rumo.S = S;
    this.rumo.C = C;
    // a bacia e as pernas: a coxa de 44 cm e a canela de 42, com o joelho para a frente
    this.bacia.poe(this.leva('Hips', 0.03, 0.95, 0, _a), this.leva('Hips', -0.03, 0.95, 0, _b));
    for (let l = 0; l < 2; l++) {
      const s = l === 0 ? 1 : -1;
      const pe = l === 0 ? 'LeftFoot' : 'RightFoot';
      const q = this.leva('Hips', 0.1 * s, 0.86, -0.01, _a);
      const t = this.leva(pe, 0.11 * s, 0.09, 0.09, _b);
      const dx = t.x - q.x;
      const dy = t.y - q.y;
      const dz = t.z - q.z;
      const L1 = c.colo?.coxa ?? 0.43;
      const L2 = 0.43;
      const D = Math.min(L1 + L2 - 0.004, Math.max(0.2, Math.hypot(dx, dy, dz)));
      const il = 1 / (Math.hypot(dx, dy, dz) || 1e-6);
      const co = lim((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1);
      const si = Math.sqrt(1 - co * co);
      // o lado do joelho: a frente do quadril (e, com a perna dobrada, para cima), tirando o que já é da direção da perna
      const ab = (c.colo?.abre ?? 0.12) * s;
      _c.set(S + ab * C, 0.25, C - ab * S);
      const pr = (_c.x * dx + _c.y * dy + _c.z * dz) * il * il;
      _c.set(_c.x - dx * pr, _c.y - dy * pr, _c.z - dz * pr).normalize();
      const J = this.joelho[l].set(q.x + dx * il * L1 * co + _c.x * L1 * si, q.y + dy * il * L1 * co + _c.y * L1 * si, q.z + dz * il * L1 * co + _c.z * L1 * si);
      this.coxa[l].poe(q, J);
      this.canela[l].poe(J, t);
      this.pe[l].poe(this.leva(pe, 0.11 * s, 0.042, 0.085, _c), this.leva(pe, 0.11 * s, 0.04, 0.235, _d));
      const b = l === 0 ? 'LeftArm' : 'RightArm';
      const f = l === 0 ? 'LeftForeArm' : 'RightForeArm';
      const h = l === 0 ? 'LeftHand' : 'RightHand';
      const { O, D: X } = this.braco[l];
      this.bracoO[l].poe(this.leva(b, O.x + X.x * 0.05, O.y + X.y * 0.05, O.z + X.z * 0.05, _a), this.leva(b, O.x + X.x * 0.19, O.y + X.y * 0.19, O.z + X.z * 0.19, _b));
      this.cotovelo[l].poe(this.leva(f, O.x + X.x * 0.27, O.y + X.y * 0.27, O.z + X.z * 0.27, _a), this.leva(f, O.x + X.x * 0.45, O.y + X.y * 0.45, O.z + X.z * 0.45, _b));
      this.ante[l].poe(this.leva(f, O.x + X.x * 0.37, O.y + X.y * 0.37, O.z + X.z * 0.37, _a), this.leva(f, O.x + X.x * 0.5, O.y + X.y * 0.5, O.z + X.z * 0.5, _b));
      this.mao[l].poe(this.leva(h, O.x + X.x * 0.52, O.y + X.y * 0.52, O.z + X.z * 0.52, _a), this.leva(h, O.x + X.x * 0.73, O.y + X.y * 0.73, O.z + X.z * 0.73, _b));
      const M = this.mao[l];
      this.pende[l] = c.sit < 0.05 && c.press === undefined && M.aN[1] - M.bN[1] > 0.1;
      // as mangas: até o cotovelo com o braço, no cotovelo com os dois, dali em diante o que elas gostariam
      const F = this.S[l];
      for (let j = 0; j < 7; j++) {
        const w = j < 3 ? 0 : j === 3 ? 0.5 : 1;
        for (let i = 0; i < NM; i++) {
          const k = (j * NM + i) * 3;
          _a.set(F.r[k], F.r[k + 1], F.r[k + 2]);
          _b.copy(_a).applyMatrix4(this.mat[f]);
          _a.applyMatrix4(this.mat[b]).lerp(_b, w);
          this.poeNo(F, k, _a);
        }
      }
    }
    this.tronco.poe(this.leva('Hips', 0, 1.0, 0, _a), this.leva('Spine2', 0, 1.2, 0, _b));
    this.peito.poe(this.leva('Spine2', 0, 1.24, 0, _a), this.leva('Spine2', 0, 1.38, 0, _b));
    this.dado.liga = c.palma > 0.3;
    _v.setFromMatrixPosition(c.dado.matrixWorld).multiplyScalar(is);
    this.dado.poe(_v, _v);
    // a saia: a cintura vai com o quadril; o resto é onde as pregas gostariam de cair: em pé, embaixo da cintura
    this.leva('Hips', 0, YA[0], 0, _c);
    // SENTADO, um tubo em volta das pernas: por cima, da cintura ao colo, ao joelho e ao chão; por baixo, da cintura ao banco, à beira dele e ao
    // chão. O peso, as pernas e a pedra fazem o resto (sem isto o pano solto escorregava para um lado, e uma perna ficava de fora)
    const e = this.colo;
    if (e > 0) {
      const J = this.joelho;
      const frente = (x: number, z: number) => (x - _c.x) * S + (z - _c.z) * C;
      const zk = (frente(J[0].x, J[0].z) + frente(J[1].x, J[1].z)) / 2;
      const yk = (J[0].y + J[1].y) / 2;
      const yq = this.coxa[0].aN[1];
      const O = this.onde;
      const chao = c.chaoY * is + 0.03;
      const yb = (O.banco > -1e8 ? O.banco : yq - 0.15) + 0.045;
      const zb = O.banco > -1e8 ? frente(O.bx + O.bs * O.beira, O.bz + O.bc * O.beira) + 0.03 : zk - 0.1;
      const T = this.colP;
      const Q = this.banP;
      T[0] = 0.26; T[1] = _c.y;
      T[2] = 0.3; T[3] = yq + 0.17;
      T[4] = zk + 0.05; T[5] = yk + 0.15;
      T[6] = zk + 0.17; T[7] = yk;
      T[8] = c.colo ? Math.max(zk + 0.1, c.colo.pes[1] + 0.03) : zk + 0.18; T[9] = chao + (c.colo?.barra ?? 0);
      Q[0] = -0.26; Q[1] = _c.y;
      Q[2] = -0.25; Q[3] = yb;
      Q[4] = Q[6] = zb; Q[5] = yb; Q[7] = yb - 0.01;
      Q[8] = zb + 0.02; Q[9] = chao + (c.colo?.barra ?? 0);
    }
    for (const F of [this.A, this.B]) {
      const fora = F === this.A ? 0 : 0.028;
      for (let j = 0; j < F.M; j++) {
        const s = YA[0] - YA[j];
        if (e > 0 && j) (naLinha(this.colP, s), (_a.x = PL.z), (_a.y = PL.y), naLinha(this.banP, s), (_b.x = PL.z), (_b.y = PL.y));
        for (let i = 0; i < F.N; i++) {
          const k = (j * F.N + i) * 3;
          if (j === 0) {
            this.poeNo(F, k, this.leva('Hips', F.r[k], F.r[k + 1], F.r[k + 2], _d));
            continue;
          }
          let x = F.r[k];
          let z = F.r[k + 2];
          const f = 1 + 0.1 * Math.min(1, s / 0.5); // (o peso as puxa para dentro: o que elas querem fica um tico para fora, e o repouso cai no lugar)
          x *= f;
          z *= f;
          let y = -s;
          if (e > 0) {
            const co = Math.cos((i / F.N) * TAU);
            const u = (1 + co) / 2;
            const g = u * u * (3 - 2 * u);
            const si = Math.sin((i / F.N) * TAU);
            // (com `colo` a volta é mais quadrada na frente: os joelhos abertos cabem nos cantos dela, em vez de brigar com o pano)
            const xs = (c.colo && co > 0 ? lim(1.35 * si, -1, 1) : si) * (fora + (c.colo ? larguraDoColo(c.colo.largo, s) : 0.27 + 0.3 * Math.min(1, s / 0.5)));
            const zs = _b.x + (_a.x - _b.x) * g + fora * co;
            const ys = _b.y + (_a.y - _b.y) * g + fora * co - _c.y;
            x += (xs - x) * e;
            y += (ys - y) * e;
            z += (zs - z) * e;
          }
          F.kN[k] = _c.x + x * C + z * S;
          F.kN[k + 1] = _c.y + y;
          F.kN[k + 2] = _c.z + z * C - x * S;
        }
      }
    }
    // a capa: vai com o peito, e a beira dela, em cima de cada ombro, acompanha metade do caminho do braço (o ombro levanta e a leva)
    for (let i = 0; i < 64; i++) {
      const k = i * 3;
      const x = this.C.r[k];
      const w = 0.6 * ((i >> 4) / 3) * lim((Math.abs(x) - 0.08) / 0.2, 0, 1);
      this.leva('Spine2', x, this.C.r[k + 1], this.C.r[k + 2], _a);
      if (w > 0) _a.lerp(this.leva(x > 0 ? 'LeftArm' : 'RightArm', x, this.C.r[k + 1], this.C.r[k + 2], _b), w);
      this.poeNo(this.C, k, _a);
      // o lado de fora do braço, para este ponto: na direção em que ele está do braço em repouso, girada com o braço
      this.foraC[k] = this.foraC[k + 1] = this.foraC[k + 2] = 0;
      if (i < 32 || Math.abs(x) < 0.12) continue; // (as duas linhas de baixo: a de cima é da gola)
      const l = this.braco[0].O.x > 0 === x > 0 ? 0 : 1;
      const { O, D } = this.braco[l];
      _b.set(x, this.C.r[k + 1], this.C.r[k + 2]).sub(O);
      _b.addScaledVector(D, -_b.dot(D));
      if (_b.lengthSq() < 4e-4 || _b.lengthSq() > 0.05) continue;
      _b.normalize().transformDirection(this.mat[x > 0 ? 'LeftArm' : 'RightArm']);
      this.foraC[k] = _b.x;
      this.foraC[k + 1] = _b.y;
      this.foraC[k + 2] = _b.z;
    }
  }
  private foraC = new Float32Array(192);
  // A CAPA POR CIMA DO BRAÇO: `empurra` tira o pano de dentro do braço pelo lado mais perto; se a beira já tinha passado para baixo dele (ele se
  // debruça e volta), ela ficaria presa lá. O ponto que está do lado errado volta para o lado dele, aos poucos
  private porCima(l: number, o: Osso, folga: number) {
    const { x } = this.C;
    const f = this.foraC;
    const { a, b, ra, rb } = o;
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const uu = ux * ux + uy * uy + uz * uz || 1e-9;
    const esq = this.braco[l].O.x > 0;
    for (let c = 48; c < 192; c += 3) {
      if (f[c] === 0 && f[c + 1] === 0 && f[c + 2] === 0) continue;
      if (this.C.r[c] > 0 !== esq) continue;
      const u = ((x[c] - a[0]) * ux + (x[c + 1] - a[1]) * uy + (x[c + 2] - a[2]) * uz) / uu;
      if (u < -0.2 || u > 1.3) continue;
      const px = x[c] - a[0] - ux * u;
      const py = x[c + 1] - a[1] - uy * u;
      const pz = x[c + 2] - a[2] - uz * u;
      const h = px * f[c] + py * f[c + 1] + pz * f[c + 2];
      const d2 = px * px + py * py + pz * pz;
      const R = ra + (rb - ra) * lim(u, 0, 1) + folga;
      if (h >= 0 || d2 > 2.56 * R * R || d2 < 1e-8) continue;
      // (ele CONTORNA o braço, sem mudar a distância dele, que é do `empurra`; tudo em rampa: na divisa, longe do braço e no fim do osso, nada. Com
      // «tudo ou nada», e para cima em vez de em volta, as duas regras jogavam o ponto uma para a outra a cada passo, e a capa tremia no ombro)
      const d = Math.sqrt(d2);
      const g = 0.03 * lim((-h / d) / 0.35, 0, 1) * lim((1.6 * R - d) / (0.6 * R), 0, 1) * lim((u + 0.2) / 0.2, 0, 1) * lim((1.3 - u) / 0.3, 0, 1);
      const e = h / d2;
      const tx = f[c] - px * e;
      const ty = f[c + 1] - py * e;
      const tz = f[c + 2] - pz * e;
      const q = g / Math.max(0.15, Math.sqrt(tx * tx + ty * ty + tz * tz));
      x[c] += tx * q;
      x[c + 1] += ty * q;
      x[c + 2] += tz * q;
    }
  }

  // a folha de fora nunca chega mais perto da de dentro do que em repouso, nem escorrega muito por cima dela
  private camadas() {
    const { A, B, vao } = this;
    // (sentado, dobradas uma na outra, as duas andam quase juntas)
    const j = lim(this.sentado * 2, 0, 1);
    const solta = 0.05 - 0.044 * j;
    const corre = 0.035 - 0.03 * j;
    for (let i = NS; i < NS * 6; i++) {
      const c = i * 3;
      const nx = A.n[c];
      const ny = A.n[c + 1];
      const nz = A.n[c + 2];
      let dx = B.x[c] - A.x[c];
      let dy = B.x[c + 1] - A.x[c + 1];
      let dz = B.x[c + 2] - A.x[c + 2];
      const h = dx * nx + dy * ny + dz * nz;
      const g = vao[i];
      const alvo = h < g ? g : h > g + solta ? g + solta : h;
      dx -= h * nx;
      dy -= h * ny;
      dz -= h * nz;
      const e = Math.hypot(dx, dy, dz);
      const s = e > corre ? corre / e : 1;
      B.x[c] = A.x[c] + dx * s + nx * alvo;
      B.x[c + 1] = A.x[c + 1] + dy * s + ny * alvo;
      B.x[c + 2] = A.x[c + 2] + dz * s + nz * alvo;
    }
  }
  // o chão, o banco e a mureta (`f` = a folga desta folha)
  private lugar(F: Folha, f: number, chao: number, daParede: number) {
    const { x } = F;
    const { banco, bs, bc, bx, bz, press } = this.onde;
    for (let i = F.presas * F.N * 3; i < x.length; i += 3) {
      if (banco > -1e8) {
        const z = (x[i] - bx) * bs + (x[i + 2] - bz) * bc; // (à frente dele)
        // (embaixo dele a ordem se inverte: a folha de fora encosta na pedra, a de dentro fica em cima dela)
        const v = lim(F.n[i + 1] * 3, -1, 1);
        const dy = banco + 0.026 + (F === this.A ? -0.014 : 0.014) * v - x[i + 1];
        const dz = this.onde.beira + f - z;
        if (dy > 0 && dz > 0) {
          daQuina(dy, dz);
          x[i + 1] += Q0.y;
          x[i] += Q0.z * bs;
          x[i + 2] += Q0.z * bc;
          if (Q0.y > Q0.z) {
            this.atrito(F, i);
            // (sentado em cima dele, o pano não desliza na pedra: só se acomoda)
            const q = F === this.A ? 0.9 * F.quanto : 0;
            // (com `colo` ele desliza no banco: o pano em que se senta vai com ele, e o parado é parado em relação a ele)
            const g = F.leva === 1 && F.durou > 1e-6 ? PASSO / F.durou : 0;
            x[i] += (F.p[i] + (F.kN[i] - F.k0[i]) * g - x[i]) * q;
            x[i + 2] += (F.p[i + 2] + (F.kN[i + 2] - F.k0[i + 2]) * g - x[i + 2]) * q;
          }
        }
      }
      if (press < 1e8 && x[i + 1] < this.onde.muro) {
        const z = (x[i] - bx) * bs + (x[i + 2] - bz) * bc - (press - daParede);
        if (z > 0) {
          x[i] -= z * bs;
          x[i + 2] -= z * bc;
        }
      }
      if (x[i + 1] < chao + 0.012) {
        x[i + 1] = chao + 0.012;
        this.atrito(F, i);
      }
    }
  }
  // um parapeito que ele passa com o braço: o pano assenta em cima, ou pende da face de fora; nunca fica por dentro da pedra
  private porForaDoMuro(F: Folha, f: number) {
    const { x } = F;
    const { bs, bc, bx, bz, press, muro, fora } = this.onde;
    if (fora > 1e8) return;
    for (let i = F.presas * F.N * 3; i < x.length; i += 3) {
      const sobe = muro + f - x[i + 1];
      if (sobe <= 0) continue;
      const z = (x[i] - bx) * bs + (x[i + 2] - bz) * bc;
      const sai = fora + f - z;
      if (sai <= 0 || z < press) continue;
      if (sobe < sai) {
        x[i + 1] += sobe;
        this.atrito(F, i);
      } else {
        x[i] += sai * bs;
        x[i + 2] += sai * bc;
      }
    }
  }
  // lã em cima de pedra: o que encosta quase não escorrega
  private atrito(F: Folha, i: number) {
    const g = F.leva === 1 && F.durou > 1e-6 ? 0.25 / F.durou : 0;
    F.v[i] = F.v[i] * 0.75 + (F.kN[i] - F.k0[i]) * g;
    F.v[i + 2] = F.v[i + 2] * 0.75 + (F.kN[i + 2] - F.k0[i + 2]) * g;
  }
  private onde = { banco: -1e9, beira: 0, bs: 0, bc: 1, bx: 0, bz: 0, press: 1e9, muro: 0, fora: 1e9 };
  // a manga por fora da saia e do peito: cada ponto olha o pedaço de saia mais perto dele
  private porFora(F: Folha, folga: number) {
    const B = this.B;
    const { x } = F;
    const cx = B.x;
    // (o meio da cintura, e a coluna da saia para aquele lado)
    let ox = 0;
    let oz = 0;
    for (let i = 0; i < NS; i++) (ox += cx[i * 3]), (oz += cx[i * 3 + 2]);
    ox /= NS;
    oz /= NS;
    const s = Math.sin(this.yawP);
    const c = Math.cos(this.yawP);
    for (let i = 3 * F.N * 3; i < x.length; i += 3) {
      const px = x[i];
      const py = x[i + 1];
      const pz = x[i + 2];
      const lx = (px - ox) * c - (pz - oz) * s;
      const lz = (px - ox) * s + (pz - oz) * c;
      const col = Math.round((Math.atan2(lx, lz) / TAU) * NS) + NS;
      let m = 0.05;
      let q = -1;
      for (let j = 0; j < 6; j++)
        for (let e = -1; e <= 1; e++) {
          const k = (j * NS + ((col + e) % NS)) * 3;
          const d = (cx[k] - px) ** 2 + (cx[k + 1] - py) ** 2 + (cx[k + 2] - pz) ** 2;
          if (d < m) {
            m = d;
            q = k;
          }
        }
      if (q < 0) continue;
      // (encostado num muro, abaixo da borda dele a regra não vale; em rampa pela altura da própria manga: decidida pelo pedaço de saia mais perto,
      // que mudava, ela batia na manga a cada quarto de segundo)
      const g = this.onde.press < 1e8 ? lim((py - this.onde.muro) / 0.1, 0, 1) : 1;
      if (g === 0) continue;
      const h = (px - cx[q]) * B.n[q] + (py - cx[q + 1]) * B.n[q + 1] + (pz - cx[q + 2]) * B.n[q + 2];
      if (h < folga) {
        const f = (folga - h) * g;
        x[i] += B.n[q] * f;
        x[i + 1] += B.n[q + 1] * f;
        x[i + 2] += B.n[q + 2] * f;
      }
    }
  }
  private yawP = 0;

  // (`vez`, §341: com o jogador a andar, o pano assenta aos poucos, tantos passos por quadro, em vez dos cem de uma vez; sem `seVe`, a conta anda mas nada se escreve na malha, e a primeira escrita a seguir vem inteira, sem alisar)
  step(dt: number, t: number, c: CorpoDoPano, vez = 100, seVe = true) {
    const e = c.group.matrixWorld.elements;
    const sc = Math.hypot(e[0], e[1], e[2]) || 1;
    const is = 1 / sc;
    this.yawP = c.yaw;
    this.sentado = c.sit;
    const cs = lim(c.sit * 1.15, 0, 1);
    this.colo = cs * cs * (3 - 2 * cs);
    const gx = e[12] * is;
    const gy = e[13] * is;
    const gz = e[14] * is;
    const gyaw = Math.atan2(e[8], e[10]);
    const O = this.onde;
    O.bs = Math.sin(gyaw);
    O.bc = Math.cos(gyaw);
    O.bx = gx;
    O.bz = gz;
    O.banco = c.banco ? (c.chaoY + c.banco[0]) * is : -1e9;
    O.beira = c.banco ? c.banco[1] * is : 0;
    O.press = c.press === undefined ? 1e9 : c.press;
    O.muro = gy + (c.parapeito ? c.parapeito[0] : 0.9);
    O.fora = c.parapeito ? c.parapeito[1] : 1e9;
    const chao = c.chaoY * is;
    this.veste(c, is);
    this.golaI.copy(this.mat.Spine2).invert();
    if (this.novo) {
      this.novo = false;
      for (const o of this.todos) o.guarda();
      for (const f of this.folhas) f.zera();
      this.falta = 100;
    }
    const nasceu = this.falta > 0;
    if (nasceu) {
      const n = Math.min(vez, this.falta);
      this.assenta(n, chao, c);
      this.falta -= n;
    }
    // (o passo é sempre o mesmo, 1/240 s, em qualquer aparelho: a 30, 60 ou 144 quadros o pano faz a mesma conta)
    if (dt > 1e-5 && !this.falta) {
      const n = Math.min(24, Math.floor((this.sobra + dt) / PASSO + 1e-6));
      for (const f of this.folhas) f.volta();
      if (n) this.passos(n, PASSO, t, chao, c, dt, n < 24 ? this.sobra : 0);
      this.sobra = n < 24 ? Math.max(0, this.sobra + dt - n * PASSO) : 0;
      for (const f of this.folhas) f.adianta();
    }
    if (!seVe) return void (this.cru = true);
    const inteiro = nasceu || this.cru;
    this.cru = false;
    // (com `colo` a saia segue a conta com calma, nas coordenadas dele: aberto, o joelho empurra o pano que o repouso puxa, e um ponto ali fervia)
    this.calma = c.colo && !inteiro ? 1 - Math.exp(-2 * dt) : 1;
    for (let l = 0; l < 2; l++) {
      // (as mangas também, enquanto a mão descansa; ela anda, a manga vai junto na hora)
      const { bN, b0 } = this.ante[l];
      const v = dt > 1e-5 ? Math.hypot(bN[0] - b0[0], bN[1] - b0[1], bN[2] - b0[2]) / dt : 0;
      this.calmaM[l] = inteiro ? 1 : 1 - Math.exp(-(5 + (c.colo ? 100 : 400) * Math.max(0, v - 0.03)) * dt);
    }
    this.escreve(c, is, inteiro ? 1 : 1 - Math.exp(-6 * dt), inteiro ? 1 : 1 - Math.exp((3 * this.colo - 6) * dt));
  }
  private calma = 1;
  private calmaM = [1, 1];
  private sobra = 0;
  private conta = 0;
  // ao aparecer: um segundo de pano caindo, com o corpo parado (ninguém o vê montar)
  falta = 0;
  private cru = false;
  private assenta(n: number, chao: number, c: CorpoDoPano) {
    this.passos(n, PASSO, 0, chao, c, 0, 0);
    if (n >= this.falta) for (const f of this.folhas) f.v.fill(0);
  }
  private passos(n: number, h: number, t: number, chao: number, c: CorpoDoPano, durou: number, sobra: number) {
    const { A, B, C, S } = this;
    const pe = (1 - lim(c.sit * 1.4, 0, 1)) ** 2; // (sentado, as pregas não mandam mais: o pano cai onde houver)
    const grosso = c.colo ? 25 * this.colo : 0; // (com `colo`, o pano parado em cima dos joelhos quase não anda)
    const w = c.vento * (0.6 + 0.4 * Math.sin(t * 1.7) * Math.sin(t * 0.63)) * 1.6;
    for (const f of this.folhas) f.durou = durou;
    C.manso = S[0].manso = S[1].manso = true;
    A.quanto = B.quanto = this.colo;
    A.leva = B.leva = c.colo ? 1 : 0.75; // (deslizando sentado, a saia vai com ele)
    let corre = 0;
    if (durou > 0) for (const o of this.todos) corre = Math.max(corre, o.anda1());
    corre = durou > 0 ? (1.5 * corre) / durou : 6;
    C.agarra = 0.9 * lim((0.3 - corre) / 0.2, 0, 1);
    for (let s = 1; s <= n; s++) {
      const k = durou > 0 ? lim((s * h - sobra) / durou, 0, 1) : 1;
      for (const o of this.todos) o.anda(k);
      for (const f of this.folhas) f.corpo(k);
      // ── a saia de dentro ──
      A.cai(h, 34 * pe + 150 * this.colo, 170 * this.colo, 3.2 + 7 * (1 - pe) + grosso, w * 0.8, w * 0.5);
      A.fios();
      this.pernas(A, 0.05);
      A.fios();
      this.pernas(A, 0.05);
      for (let l = 0; l < 2; l++) if (this.pende[l]) A.cede(this.mao[l], 0.1);
      this.lugar(A, 0.012, chao, 0.07);
      A.fecha(h, corre);
      const par = (this.conta = (this.conta + 1) % 2) === 0;
      if (par) A.quadros();
      // ── a de fora ──
      B.cai(h, 34 * pe + 150 * this.colo, 170 * this.colo, 3.6 + 7 * (1 - pe) + grosso, w * 0.9, w * 0.55);
      B.fios();
      this.porForaDasPernas(B, 0.075);
      this.lugar(B, 0.02, chao, 0.025);
      this.camadas();
      for (let l = 0; l < 2; l++) if (this.pende[l]) B.cede(this.mao[l], 0.07);
      B.fecha(h, corre);
      // ── as mangas ──
      if (par) B.quadros();
      for (let l = 0; l < 2; l++) {
        const F = S[l];
        F.cai(h, 55, 8, 4.5, w * 0.5, w * 0.3, 4);
        F.trela(4, 0.26); // (o braço que volta depressa a jogava para cima, do avesso)
        F.fios();
        F.empurra(this.bracoO[l], 0.02, 4);
        F.empurra(this.tronco, 0.03);
        F.empurra(this.peito, 0.03);
        this.porFora(F, 0.045);
        this.naManga(F, l);
        F.empurra(this.mao[l], 0.03);
        if (l === 1) F.empurra(this.dado, 0.03);
        if (this.onde.banco > -1e8) this.lugar(F, 0.02, chao, 0.02);
        this.porForaDoMuro(F, 0.015);
        F.fecha(h, corre);
      }
      this.separa(h);
      // ── a capa ──
      C.cai(h, 45, 12, 4.5, w * 0.4, w * 0.2, 2);
      C.fios();
      C.empurra(this.tronco, 0.06);
      C.empurra(this.peito, 0.055);
      for (let l = 0; l < 2; l++) {
        this.porCima(l, this.cotovelo[l], 0.05);
        this.porCima(l, this.bracoO[l], 0.045);
        C.empurra(this.bracoO[l], 0.045);
        C.empurra(this.cotovelo[l], 0.02);
      }
      this.colarinho();
      this.porForaDoMuro(C, 0.015);
      C.fecha(h, corre);
    }
    A.quadros();
    B.quadros();
    C.quadros();
    S[0].quadros();
    S[1].quadros();
  }
  private pernas(F: Folha, f: number) {
    const m = this.sentado > 0.25 ? 2 : 0;
    this.porForaDasPernas(F, f);
    F.empurra(this.bacia, f, 1);
    for (let l = 0; l < 2; l++) {
      F.empurra(this.coxa[l], f, 1, m);
      F.empurra(this.canela[l], f);
      F.empurra(this.pe[l], f + 0.012, 1, 1);
    }
  }
  // AS PERNAS DENTRO DA SAIA: cada prega fica do SEU lado de cada perna (a da frente na frente das duas, a do lado por fora). `empurra` tira o pano
  // de dentro da perna pelo lado mais perto; quando ele se levanta depressa, a perna passava pela saia, e a barra andava presa entre as duas
  // (encostado num parapeito, não: o joelho avança contra a pedra, e ali não cabe pano na frente dele)
  private porForaDasPernas(F: Folha, f: number) {
    if (this.onde.press < 1e8) return;
    for (let l = 0; l < 2; l++) {
      if (this.colo < 0.3) this.ladoDaPerna(F, this.coxa[l], f);
      this.ladoDaPerna(F, this.canela[l], f);
    }
  }
  private ladoDaPerna(F: Folha, o: Osso, f: number) {
    const { x, N } = F;
    const { a, b } = o;
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const uu = ux * ux + uy * uy + uz * uz || 1e-9;
    const { S, C } = this.rumo;
    for (let i = 0; i < N; i++) {
      const si = VOLTA_S[i];
      const co = VOLTA_C[i];
      const sx = si * C + co * S;
      const sz = co * C - si * S;
      const e = (sx * ux + sz * uz) / uu;
      let dx = sx - ux * e;
      let dy = -uy * e;
      let dz = sz - uz * e;
      const n = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (n < 0.3) continue;
      dx /= n;
      dy /= n;
      dz /= n;
      for (let c = (N + i) * 3; c < x.length; c += N * 3) {
        const u = ((x[c] - a[0]) * ux + (x[c + 1] - a[1]) * uy + (x[c + 2] - a[2]) * uz) / uu;
        if (u < -0.1 || u > 1.25) continue;
        const px = x[c] - a[0] - ux * u;
        const py = x[c + 1] - a[1] - uy * u;
        const pz = x[c + 2] - a[2] - uz * u;
        const h = px * dx + py * dy + pz * dz;
        if (h >= 0) continue;
        const R = o.ra + (o.rb - o.ra) * lim(u, 0, 1) + f;
        const l2 = px * px + py * py + pz * pz - h * h;
        if (l2 >= R * R) continue;
        const g = Math.sqrt(R * R - l2) - h;
        x[c] += dx * g;
        x[c + 1] += dy * g;
        x[c + 2] += dz * g;
      }
    }
  }
  private rumo = { S: 0, C: 1 };
  // o braço dentro da manga: cada ponto dela fica do SEU lado do antebraço (o lado em que nasceu), a pelo menos um dedo dele. Só empurrar para
  // fora não bastava: espremida entre a saia e o braço, a parte de dentro da manga pulava para o outro lado dele
  private naManga(F: Folha, l: number) {
    const { x, k, N } = F;
    const { a, b } = this.ante[l];
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const uu = ux * ux + uy * uy + uz * uz || 1e-9;
    for (let j = 5; j < F.M; j++) {
      // (o meio da volta, onde a manga gostaria de estar: dele sai o lado de cada ponto)
      let mx = 0;
      let my = 0;
      let mz = 0;
      for (let i = 0; i < N; i++) (mx += k[(j * N + i) * 3]), (my += k[(j * N + i) * 3 + 1]), (mz += k[(j * N + i) * 3 + 2]);
      mx /= N;
      my /= N;
      mz /= N;
      for (let i = 0; i < N; i++) {
        const c = (j * N + i) * 3;
        let dx = k[c] - mx;
        let dy = k[c + 1] - my;
        let dz = k[c + 2] - mz;
        const q = (dx * ux + dy * uy + dz * uz) / uu;
        dx -= ux * q;
        dy -= uy * q;
        dz -= uz * q;
        const il = 1 / (Math.hypot(dx, dy, dz) || 1e-9);
        dx *= il;
        dy *= il;
        dz *= il;
        const s = lim(((x[c] - a[0]) * ux + (x[c + 1] - a[1]) * uy + (x[c + 2] - a[2]) * uz) / uu, 0, 1.6);
        const h = (x[c] - a[0] - ux * s) * dx + (x[c + 1] - a[1] - uy * s) * dy + (x[c + 2] - a[2] - uz * s) * dz;
        if (h < 0.095) {
          const f = 0.095 - h;
          x[c] += dx * f;
          x[c + 1] += dy * f;
          x[c + 2] += dz * f;
        }
      }
    }
  }
  // embaixo da gola a capa não passa do avesso dela (quem levanta com o braço é a beira)
  private avesso: Float32Array;
  // 0 = encostado num braço erguido; 1 = a 5 cm dele ou mais, ou o braço pende
  private longeDoBraco(x: Float64Array, i: number) {
    let g = 1;
    for (let l = 0; l < 2; l++) {
      const { a, b, ra, rb } = this.bracoO[l];
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const L = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1e-9;
      const erguido = lim((uy / L + 0.9) / 0.3, 0, 1);
      if (erguido === 0) continue;
      const u = lim(((x[i] - a[0]) * ux + (x[i + 1] - a[1]) * uy + (x[i + 2] - a[2]) * uz) / (L * L), 0, 1);
      const d = Math.hypot(x[i] - a[0] - ux * u, x[i + 1] - a[1] - uy * u, x[i + 2] - a[2] - uz * u) - ra - (rb - ra) * u - 0.045;
      g = Math.min(g, 1 - erguido * (1 - lim(d / 0.05, 0, 1)));
    }
    return g;
  }
  private colarinho() {
    const { x } = this.C;
    for (let i = 48; i < 192; i += 3) {
      _a.set(x[i], x[i + 1], x[i + 2]).applyMatrix4(this.golaI);
      const y = noRelevo(this.avesso, _a.x, _a.z) - 0.012;
      const d = Math.hypot(_a.x, _a.z);
      if (_a.y <= y || d > 0.46) continue;
      // (sem corte: na beira da gola, ou já bem acima dela, em cima de um braço erguido, a regra vai soltando)
      // (e não puxa para dentro de um braço ERGUIDO o pano que está em cima dele: o braço empurrava de volta, e o ponto dava a volta no ombro sem parar)
      const g = lim((0.46 - d) / 0.06, 0, 1) * lim((0.12 - (_a.y - y)) / 0.08, 0, 1) * this.longeDoBraco(x, i);
      _a.y += (y - _a.y) * g;
      _a.applyMatrix4(this.mat.Spine2);
      x[i] = _a.x;
      x[i + 1] = _a.y;
      x[i + 2] = _a.z;
    }
  }
  private sentado = 0;
  // as duas mangas não se cruzam: cada uma do seu lado, no meio das duas mãos
  private separa(_h: number) {
    const a = this.ante[0].b;
    const b = this.ante[1].b;
    let nx = a[0] - b[0];
    let ny = a[1] - b[1];
    let nz = a[2] - b[2];
    const d = Math.hypot(nx, ny, nz);
    if (d > 0.55 || d < 1e-3) return;
    nx /= d;
    ny /= d;
    nz /= d;
    const m = ((a[0] + b[0]) * nx + (a[1] + b[1]) * ny + (a[2] + b[2]) * nz) / 2;
    for (let l = 0; l < 2; l++) {
      const s = l === 0 ? 1 : -1;
      const { x, N, presas } = this.S[l];
      for (let i = presas * N * 3; i < x.length; i += 3) {
        const q = (x[i] * nx + x[i + 1] * ny + x[i + 2] * nz - m) * s - 0.012;
        if (q < 0) {
          x[i] -= nx * s * q;
          x[i + 1] -= ny * s * q;
          x[i + 2] -= nz * s * q;
        }
      }
    }
  }

  // da folha para a malha
  private golaI = new THREE.Matrix4();
  private eixos = [new Float64Array(21), new Float64Array(21)]; // o meio de cada volta das mangas
  private escreve(c: CorpoDoPano, is: number, mansoM: number, mansoS: number) {
    for (let l = 0; l < 2; l++) {
      const { x } = this.S[l];
      const E = this.eixos[l].fill(0);
      for (let j = 0; j < 7; j++) for (let i = 0; i < NM; i++) for (let k = 0; k < 3; k++) E[j * 3 + k] += x[(j * NM + i) * 3 + k] / NM;
    }
    // (do mundo, em metros dele, para as coordenadas do Escrivão)
    const m = this.inv.copy(c.group.matrixWorld);
    const e = m.elements;
    for (let i = 0; i < 16; i++) if (i % 4 !== 3) e[i] *= is;
    m.invert();
    const P = this.pos.array as Float32Array;
    const Q = this.nor.array as Float32Array;
    const [m0, m1, m2, , m4, m5, m6, , m8, m9, m10, , m12, m13, m14] = e;
    const { banco, beira, bs, bc, bx, bz } = this.onde;
    const chao = c.chaoY * is;
    const conta = (H: Moradia) => {
      const { x, t, b, n } = H.folha;
      const { v, q, w, o } = H;
      const calma = H.folha === this.A || H.folha === this.B ? this.calma : H.folha === this.S[0] ? this.calmaM[0] : H.folha === this.S[1] ? this.calmaM[1] : 1;
      const manso = H.folha === this.A ? mansoS : mansoM; // (a túnica dobrada no banco, mais devagar)
      for (let i = 0; i < v.length; i++) {
        const o0 = o[i * 3];
        const o1 = o[i * 3 + 1];
        const o2 = o[i * 3 + 2];
        const r0 = H.n[i * 3];
        const r1 = H.n[i * 3 + 1];
        const r2 = H.n[i * 3 + 2];
        let px = 0;
        let py = 0;
        let pz = 0;
        let tx = 0;
        let ty = 0;
        let tz = 0;
        let ux = 0;
        let uy = 0;
        let uz = 0;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        for (let k = 0; k < 4; k++) {
          const a = q[i * 4 + k];
          const g = w[i * 4 + k];
          px += x[a] * g;
          py += x[a + 1] * g;
          pz += x[a + 2] * g;
          tx += t[a] * g;
          ty += t[a + 1] * g;
          tz += t[a + 2] * g;
          ux += b[a] * g;
          uy += b[a + 1] * g;
          uz += b[a + 2] * g;
          nx += n[a] * g;
          ny += n[a + 1] * g;
          nz += n[a + 2] * g;
        }
        // (numa dobra fechada a média das direções encolhe: volta ao tamanho, para a camada de fora continuar por fora na quina)
        let z = 1 / Math.max(0.15, Math.sqrt(nx * nx + ny * ny + nz * nz));
        nx *= z;
        ny *= z;
        nz *= z;
        z = 1 / Math.max(0.15, Math.sqrt(tx * tx + ty * ty + tz * tz));
        tx *= z;
        ty *= z;
        tz *= z;
        z = 1 / Math.max(0.15, Math.sqrt(ux * ux + uy * uy + uz * uz));
        ux *= z;
        uy *= z;
        uz *= z;
        px += tx * o0 + ux * o1 + nx * o2;
        py += ty * o0 + uy * o1 + ny * o2;
        pz += tz * o0 + uz * o1 + nz * o2;
        const fx = nx;
        const fy = ny;
        const fz = nz;
        nx = tx * r0 + ux * r1 + fx * r2;
        ny = ty * r0 + uy * r1 + fy * r2;
        nz = tz * r0 + uz * r1 + fz * r2;
        if (H.cabeca) {
          const { k: ks, p: hp, n: hn, relevo, vao } = H.cabeca;
          const u = ks[i];
          const h = this.mat.Head.elements;
          const s2 = this.mat.Spine2.elements;
          const [ax, ay, az] = [hp[i * 3], hp[i * 3 + 1], hp[i * 3 + 2]];
          px = s2[0] * ax + s2[4] * ay + s2[8] * az + s2[12];
          py = s2[1] * ax + s2[5] * ay + s2[9] * az + s2[13];
          pz = s2[2] * ax + s2[6] * ay + s2[10] * az + s2[14];
          px += (h[0] * ax + h[4] * ay + h[8] * az + h[12] - px) * u;
          py += (h[1] * ax + h[5] * ay + h[9] * az + h[13] - py) * u;
          pz += (h[2] * ax + h[6] * ay + h[10] * az + h[14] - pz) * u;
          // (a cabeça baixa: a beira do capuz se amassa em cima da gola, não entra nela)
          if (relevo && vao) {
            _a.set(px, py, pz).applyMatrix4(this.golaI);
            const y = noRelevo(relevo, _a.x, _a.z) + vao[i];
            if (_a.y < y && Math.hypot(_a.x, _a.z) < 0.46) {
              _a.y = y;
              _a.applyMatrix4(this.mat.Spine2);
              px = _a.x;
              py = _a.y;
              pz = _a.z;
            }
          }
          const [bnx, bny, bnz] = [hn[i * 3], hn[i * 3 + 1], hn[i * 3 + 2]];
          nx = s2[0] * bnx + s2[4] * bny + s2[8] * bnz;
          ny = s2[1] * bnx + s2[5] * bny + s2[9] * bnz;
          nz = s2[2] * bnx + s2[6] * bny + s2[10] * bnz;
          nx += (h[0] * bnx + h[4] * bny + h[8] * bnz - nx) * u;
          ny += (h[1] * bnx + h[5] * bny + h[9] * bnz - ny) * u;
          nz += (h[2] * bnx + h[6] * bny + h[10] * bnz - nz) * u;
        }
        if (H.gola) {
          _a.set(px, py, pz).applyMatrix4(this.golaI);
          const y = noRelevo(this.avesso, _a.x, _a.z) - 0.005;
          if (_a.y > y && _a.y < y + 0.2 && Math.hypot(_a.x, _a.z) < 0.46) {
            _a.y = y;
            _a.applyMatrix4(this.mat.Spine2);
            px = _a.x;
            py = _a.y;
            pz = _a.z;
          }
        }
        const rx = px;
        const ry = py;
        const rz = pz;
        for (const R of H.regras) {
          const g = R.vao[i];
          if (g === 0) continue;
          maisPerto(R.folha, px, py, pz, (q[i * 4] / 3) % R.folha.N, R.perto, 0.09);
          if (R.murcha && S0.fora < 0.045 && S0.h > -0.16 && S0.h < 0.16) {
            // (tudo em rampa: um ponto na beira da regra não pode pular de um lado para o outro a cada quadro)
            const u = 0.85 * lim((2.75 - S0.linha) / 1.1, 0, 1) * lim((0.045 - S0.fora) / 0.03, 0, 1) * lim((0.16 - Math.abs(S0.h)) / 0.05, 0, 1);
            if (u > 0) {
              const l = R.murcha[1][i];
              const j0 = lim(Math.floor(l), 0, 5);
              const [a, b] = [j0 * 3, j0 * 3 + 3];
              const E = this.eixos[R.murcha[0] === this.S[0] ? 0 : 1];
              const v2 = l - j0;
              px += (E[a] + (E[b] - E[a]) * v2 - px) * u;
              py += (E[a + 1] + (E[b + 1] - E[a + 1]) * v2 - py) * u;
              pz += (E[a + 2] + (E[b + 2] - E[a + 2]) * v2 - pz) * u;
              maisPerto(R.folha, px, py, pz, 0, R.perto);
            }
          }
          const h = g - S0.h * R.lado;
          if (h <= 0 || h > 0.16 || S0.fora > 0.09) continue;
          const k = h * R.lado * (1 - lim((S0.fora - 0.02) / 0.07, 0, 1)) * lim((0.16 - h) / 0.05, 0, 1); // (logo depois da beira a regra vai soltando)
          px += S0.nx * k;
          py += S0.ny * k;
          pz += S0.nz * k;
        }
        if (H.manso) {
          const E = H.manso;
          const c0 = i * 3;
          const ex = px - rx;
          const ey = py - ry;
          const ez = pz - rz;
          E[c0] += (m0 * ex + m4 * ey + m8 * ez - E[c0]) * manso;
          E[c0 + 1] += (m1 * ex + m5 * ey + m9 * ez - E[c0 + 1]) * manso;
          E[c0 + 2] += (m2 * ex + m6 * ey + m10 * ez - E[c0 + 2]) * manso;
          px = rx + m0 * E[c0] + m1 * E[c0 + 1] + m2 * E[c0 + 2];
          py = ry + m4 * E[c0] + m5 * E[c0 + 1] + m6 * E[c0 + 2];
          pz = rz + m8 * E[c0] + m9 * E[c0 + 1] + m10 * E[c0 + 2];
        }
        if (calma < 1) {
          const d = v[i] * 3;
          const ax = P[d] + (m0 * px + m4 * py + m8 * pz + m12 - P[d]) * calma - m12;
          const ay = P[d + 1] + (m1 * px + m5 * py + m9 * pz + m13 - P[d + 1]) * calma - m13;
          const az = P[d + 2] + (m2 * px + m6 * py + m10 * pz + m14 - P[d + 2]) * calma - m14;
          px = m0 * ax + m1 * ay + m2 * az;
          py = m4 * ax + m5 * ay + m6 * az;
          pz = m8 * ax + m9 * ay + m10 * az;
        }
        // (a pedra manda por último: nenhum ponto entra no chão nem no degrau)
        if (H.pedra) {
          if (py < chao + H.pedra) py = chao + H.pedra;
          const alto = banco + 0.012 + (H.pedra - 0.012) * lim(fy * 3, -1, 1);
          if (py < alto) {
            const z = (px - bx) * bs + (pz - bz) * bc;
            const dz = beira + H.pedra - z;
            if (dz > 0) {
              daQuina(alto - py, dz);
              py += Q0.y;
              px += Q0.z * bs;
              pz += Q0.z * bc;
            }
          }
        }
        const d = v[i] * 3;
        P[d] = m0 * px + m4 * py + m8 * pz + m12;
        P[d + 1] = m1 * px + m5 * py + m9 * pz + m13;
        P[d + 2] = m2 * px + m6 * py + m10 * pz + m14;
        const l = 1 / (Math.hypot(nx, ny, nz) || 1);
        Q[d] = (m0 * nx + m4 * ny + m8 * nz) * l;
        Q[d + 1] = (m1 * nx + m5 * ny + m9 * nz) * l;
        Q[d + 2] = (m2 * nx + m6 * ny + m10 * nz) * l;
      }
    };
    for (const H of this.casas) conta(H);
    this.pos.needsUpdate = true;
    this.nor.needsUpdate = true;
  }

  // um ponto da saia de fora (a chave se deita nele): `col` em volta (0 = frente), `lin` de cima para baixo; mundo, em metros dele
  ponto(col: number, lin: number, alto: number, p: THREE.Vector3, n: THREE.Vector3, d: THREE.Vector3) {
    const B = this.B;
    const c = ((col % NS) + NS) % NS;
    const i0 = Math.floor(c) % NS;
    const j0 = lim(Math.floor(lin), 0, 4);
    p.set(0, 0, 0);
    n.set(0, 0, 0);
    d.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const i = (k & 1 ? (i0 + 1) % NS : i0) + (j0 + (k >> 1)) * NS;
      const w = (k & 1 ? c - Math.floor(c) : 1 - c + Math.floor(c)) * (k >> 1 ? lin - j0 : 1 - lin + j0);
      const e = i * 3;
      p.x += B.x[e] * w;
      p.y += B.x[e + 1] * w;
      p.z += B.x[e + 2] * w;
      n.x += B.n[e] * w;
      n.y += B.n[e + 1] * w;
      n.z += B.n[e + 2] * w;
      d.x += B.b[e] * w;
      d.y += B.b[e + 1] * w;
      d.z += B.b[e + 2] * w;
    }
    n.normalize();
    d.normalize();
    p.addScaledVector(n, alto);
  }
  // para onde a mão (0 esquerda, 1 direita) tem de sair para ficar por fora da roupa, sabendo quanto ela já saiu (`ja`; mundo, em metros dele)
  foraDaMao(l: number, ja: THREE.Vector3, out: THREE.Vector3) {
    const B = this.B;
    const { aN, bN } = this.mao[l];
    let pior = -1e9;
    out.set(0, 0, 0);
    for (let s = -0.5; s <= 1; s += 0.5) {
      // (a ponta dos dedos, o meio da mão, o pulso e o fim do antebraço)
      const px = s < 0 ? this.ante[l].bN[0] : aN[0] + (bN[0] - aN[0]) * s;
      const py = s < 0 ? this.ante[l].bN[1] : aN[1] + (bN[1] - aN[1]) * s;
      const pz = s < 0 ? this.ante[l].bN[2] : aN[2] + (bN[2] - aN[2]) * s;
      // (a média dos pontos do pano em volta, os mais perto pesando mais: com o ponto mais perto sozinho, a mão parada na divisa entre duas pregas
      // tremia de um para o outro)
      let w = 0;
      let nx = 0;
      let ny = 0;
      let nz = 0;
      let h = 0;
      for (let k = 0; k < B.x.length; k += 3) {
        const dx = px - B.x[k];
        const dy = py - B.x[k + 1];
        const dz = pz - B.x[k + 2];
        const d = dx * dx + dy * dy + dz * dz;
        if (d > 0.06) continue;
        const g = (0.06 - d) ** 4;
        w += g;
        nx += B.n[k] * g;
        ny += B.n[k + 1] * g;
        nz += B.n[k + 2] * g;
        h += (dx * B.n[k] + dy * B.n[k + 1] + dz * B.n[k + 2]) * g;
      }
      if (w < 1e-12) continue;
      const f = 0.15 - h / w;
      pior = Math.max(pior, f);
      const g = lim(f + 0.05, 0, 1) ** 2 / (Math.hypot(nx, ny, nz) || 1e-9);
      out.x += nx * g;
      out.y += ny * g;
      out.z += nz * g;
    }
    if (pior < -1e8 || out.lengthSq() < 1e-12) return out.set(0, 0, 0);
    out.normalize();
    return out.multiplyScalar(lim(ja.dot(out) + pior, 0, 0.18));
  }
  // (para o teste) as pernas, em metros do mundo
  pernasMundo(sc: number) {
    const r: [THREE.Vector3, THREE.Vector3, number][] = [];
    for (const o of [...this.coxa, ...this.canela]) r.push([new THREE.Vector3(o.aN[0], o.aN[1], o.aN[2]).multiplyScalar(sc), new THREE.Vector3(o.bN[0], o.bN[1], o.bN[2]).multiplyScalar(sc), Math.min(o.ra, o.rb) * sc]);
    return r;
  }
}
