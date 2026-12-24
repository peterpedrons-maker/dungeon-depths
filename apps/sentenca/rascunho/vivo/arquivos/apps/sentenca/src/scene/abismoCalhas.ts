// AS CALHAS DO DADO, LAVRADAS (cap. 5; docs/cap5/arte.md; a pista da s12: docs/cap5/puzzles.md §12.8). Obra dos Contáveis: um canal de pedra em blocos, com
// as duas beiras claras e o rego escuro no meio, preso à parede por mãos-francesas; em cada bifurcação, a mesma ponta de diamante; em cada dobra, o mesmo dado
// de pedra. Atrás das do oeste, o PAINEL: a cantaria que as recebe, com a cornija e o friso de água, gastos.
// Aqui só geometria, a partir dos pontos da ficha. NADA diz qual é o caminho certo: o corte, a clareza, o gasto e as lascas são iguais em todas (as lascas
// caem de tantos em tantos blocos, na ordem da lista).
import * as THREE from 'three';
import { talha, type Bloco } from './abismoMuro';
import { noise3, rng } from './fundo';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ss = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// (a parede desenrolada: `u` para o norte pelo oeste, `y`, `d` para fora da rocha; abismo.ts)
export type NaParede = (u: number, y: number, d: number) => THREE.Vector3;
export interface Trecho {
  a: string;
  b: string;
  p: THREE.Vector3;
  q: THREE.Vector3;
  ua: number;
  ub: number;
  solta: boolean;
}
const CLARA = 3.1; // (a borda: mais clara que qualquer pedra dali, menos que o giz)
const SALIENTE = 0.3;

// ══ O CANAL ══ o corte: (para fora da rocha, para cima no sentido da parede) e o tom da face que COMEÇA em cada ponto. A beira de fora é a grossa e a clara (é UMA linha que se lê, de frente e de cima); a de dentro fica na meia luz. 60 cm de alto, 45 para fora
const PF: [number, number, number][] = [
  [-0.08, 0.25, 0.95], [0.04, 0.25, 1.3], [0.08, 0.2, 0.36], [0.1, 0.0, 0.24], [0.14, -0.1, 0.5], [0.24, -0.1, 0.24], [0.27, 0.0, 1.5],
  [0.28, 0.09, CLARA * 1.15], [0.42, 0.09, CLARA * 1.15], [0.45, 0.05, CLARA], [0.45, -0.24, 2.0], [0.41, -0.29, 0.42], [0.16, -0.33, 0.3], [-0.08, -0.34, 0],
];
const MEIO: [number, number] = [0.2, -0.04]; // (para onde a quina de cada bloco se encolhe, na junta)
const DENTES = [0.1, 0.02, 0.2, 0.34, 0.12, 0.3, 0.05, 0.26, 0.4, 0.3, 0.16, 0.08, 0.2, 0.1];

export function calhasLavradas(PISTA: Trecho[], doU: NaParede, partidas: string[]) {
  const pos: number[] = [];
  const cor: number[] = [];
  const r = rng(5120);
  const tri = (A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, k: number) => {
    pos.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z);
    for (let i = 0; i < 3; i++) cor.push(k, k * 0.98, k * 0.87); // (menos violeta que a rocha)
  };
  // (no sul e no canto a luz da queda quase não chega: a pedra clara é mais clara, por igual)
  const claro = (k: number, u: number) => (k > 1 ? k * mix(1.9, 1.15, ss(12, 24, u)) : k);
  const quad = (A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, D: THREE.Vector3, k: number) => (tri(A, B, C, k), tri(A, C, D, k));

  let nBloco = 0;
  for (const t of PISTA) {
    const L = Math.hypot(t.ub - t.ua, t.q.y - t.p.y);
    const partida = partidas.includes(t.b);
    const [cu, cy] = [(t.ub - t.ua) / L, (t.q.y - t.p.y) / L];
    const [hu, hy] = cu >= 0 ? [-cy, cu] : [cy, -cu]; // (o «para cima» do corte: de través na parede)
    const vira = cu < 0;
    const reto = t.q.clone().sub(t.p);
    const RL = reto.length();
    const lado = V(-reto.z, 0, reto.x).normalize();
    if (lado.x < 0) lado.negate();
    const em = (m: number, d: number, h: number, cai = 0) =>
      t.solta ? t.p.clone().addScaledVector(reto, m / RL).addScaledVector(lado, d - SALIENTE).add(V(0, h, 0)) : doU(t.ua + cu * m + hu * h, t.p.y + cy * m + hy * h - cai, d);
    type Anel = { m: number; e: number; lasca?: boolean; dente?: number; k: number }; // (`e` = quanto o corte se encolhe ali)
    const bloco = (s0: number, s1: number, o: { fim?: boolean; caco?: boolean; lasca?: number }) => {
      const [jd, jh, jk] = [(r() - 0.5) * 0.016 - 0.006, (r() - 0.5) * 0.016, 0.95 + r() * 0.1];
      const as: Anel[] = [{ m: s0 + 0.01, e: 1, k: 0.88 }, { m: s0 + 0.045, e: 0, k: 1 }];
      if (o.lasca) as.push({ m: o.lasca - 0.12, e: 0, k: 1 }, { m: o.lasca - 0.05, e: 0, lasca: true, k: 0.62 }, { m: o.lasca + 0.07, e: 0, lasca: true, k: 0.62 }, { m: o.lasca + 0.12, e: 0, k: 1 });
      if (o.fim) as.push({ m: s1, e: 0, dente: o.caco ? 0.4 : 1, k: 1 });
      else as.push({ m: s1 - 0.045, e: 0, k: 1 }, { m: s1 - 0.01, e: 1, k: 1 });
      const P = as.map((a, i) =>
        PF.map(([d, h], j) => {
          const f = a.e * 0.09;
          const cai = o.caco ? 0.12 * (i / as.length + 0.3) : 0;
          const lh = a.lasca && j > 5 && j < 10 ? (j < 9 ? -0.075 : 0) : 0;
          return em(a.m - (a.dente ? DENTES[j] * a.dente : 0), mix(d, MEIO[0], f) + (j && j < 13 ? jd : 0) - (a.lasca && j === 9 ? 0.03 : 0), mix(h, MEIO[1], f) + jh + lh, cai);
        }),
      );
      const u = t.ua + cu * (s0 + s1) * 0.5;
      for (let i = 0; i < as.length - 1; i++)
        for (let j = 0; j < PF.length - 1; j++) {
          const k = claro(PF[j][2], u) * jk * Math.min(as[i].k, as[i + 1].e ? 0.88 : 1);
          const [A, B, C, D] = [P[i][j], P[i][j + 1], P[i + 1][j + 1], P[i + 1][j]];
          if (vira) quad(A, D, C, B, k);
          else quad(A, B, C, D, k);
        }
      // (as duas pontas: a pedra por dentro é escura)
      for (const [i, inv] of [[0, false], [as.length - 1, true]] as const)
        for (let j = 1; j < PF.length - 1; j++) {
          const [B, C] = inv !== vira ? [P[i][j], P[i][j + 1]] : [P[i][j + 1], P[i][j]];
          tri(P[i][0], B, C, inv && o.fim ? 0.3 : 0.7);
        }
    };
    const corre = (s0: number, s1: number, fim: boolean) => {
      const n = Math.max(1, Math.round((s1 - s0) / 1.02));
      const passo = (s1 - s0) / n;
      for (let i = 0; i < n; i++) {
        nBloco++;
        const [a, b] = [s0 + i * passo, s0 + (i + 1) * passo];
        bloco(a, b, { fim: fim && i === n - 1, lasca: nBloco % 4 === 2 && passo > 0.7 && !(fim && i === n - 1) ? mix(a, b, 0.3 + 0.4 * r()) : 0 });
      }
    };
    // (um palmo a mais em cada ponta: as duas calhas de uma dobra se encaixam. A partida acaba em dentes meio metro antes, com o último caco solto e meio caído)
    const s0 = t.a === 'L' ? -0.15 : -0.06;
    if (partida) {
      corre(s0, L - 0.42, true);
      bloco(L - 0.3, L + 0.05, { fim: true, caco: true });
    } else corre(s0, L + 0.06, false);

    // ── AS MÃOS-FRANCESAS ── a cada metro e meio, a prumo; nunca perto de uma ponta partida nem onde outra calha passa logo embaixo
    if (!t.solta) {
      const n = Math.round(L / 1.55);
      for (let i = 0; i < n; i++) {
        const m = ((i + 0.5) * L) / n;
        if (partida && m > L - 1.3) continue;
        const [u, y] = [t.ua + cu * m, t.p.y + cy * m];
        const livre = PISTA.every((o) => {
          if (o === t || o.solta) return true;
          const [du, dy] = [o.ub - o.ua, o.q.y - o.p.y];
          const k = Math.max(0, Math.min(1, ((u - o.ua) * du + (y - 0.75 - o.p.y) * dy) / (du * du + dy * dy)));
          return Math.hypot(u - o.ua - du * k, y - 0.75 - o.p.y - dy * k) > 0.62;
        });
        if (!livre) continue;
        const base = -0.29 / Math.max(0.6, Math.abs(cu)); // (a barriga da calha inclinada fica mais embaixo)
        const Q: [number, number][] = [[-0.06, base], [0.36, base], [0.37, base - 0.1], [0.33, base - 0.15], [0.26, base - 0.16], [0.17, base - 0.3], [0.12, base - 0.46], [-0.06, base - 0.5]];
        const w = 0.085;
        const [E, D] = [-w, w].map((du) => Q.map(([d, h]) => doU(u + du, y + h, d)));
        for (let j = 0; j < Q.length - 1; j++) quad(E[j], E[j + 1], D[j + 1], D[j], [0.4, 1.5, 0.8, 0.5, 1.05, 0.9, 0.5][j]);
        for (let j = 1; j < Q.length - 1; j++) (tri(E[0], E[j + 1], E[j], 0.6), tri(D[0], D[j], D[j + 1], 0.6));
      }
    }
  }

  // ══ AS PEÇAS DOS NÓS ══ uma chapa grossa presa na beira de fora (o dado passa por trás dela)
  const chapa = (u: number, y: number, hw: number, h0: number, h1: number, ponta: boolean) => {
    const F = ponta ? 0.485 : 0.475;
    const at = (a: number, h: number, d: number) => doU(u + a, y + h, d);
    const c = 0.03;
    const anel = (e: number, d: number) => [at(-hw + e, h0 + e, d), at(hw - e, h0 + e, d), at(hw - e, h1 - e, d), at(-hw + e, h1 - e, d)];
    const [T, M, G] = [anel(0, 0.3), anel(0, F - c), anel(c, F)];
    const k = claro(CLARA, u);
    const LADO = [0.42, 0.75, 1.1, 0.75]; // (embaixo, direita, em cima, esquerda)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(T[i], T[j], M[j], M[i], k * LADO[i] * 0.55);
      quad(M[i], M[j], G[j], G[i], k * LADO[i]);
    }
    if (!ponta) return quad(G[0], G[1], G[2], G[3], k * 0.98);
    // a ponta de diamante: a moldura, o sulco e as quatro águas
    const [I, S, C] = [anel(0.09, F), anel(0.125, F - 0.028), at(0, (h0 + h1) / 2, 0.5)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(G[i], G[j], I[j], I[i], k);
      quad(I[i], I[j], S[j], S[i], 0.9);
      tri(S[i], S[j], C, k * [0.34, 0.6, 1.2, 0.85][i]);
    }
  };
  const nos = new Map<string, { u: number; y: number; sai: number; entra: number }>();
  for (const t of PISTA) {
    if (t.solta) continue;
    const A = nos.get(t.a) ?? { u: t.ua, y: t.p.y, sai: 0, entra: 0 };
    A.sai++;
    nos.set(t.a, A);
    const B = nos.get(t.b) ?? { u: t.ub, y: t.q.y, sai: 0, entra: 0 };
    B.entra++;
    nos.set(t.b, B);
  }
  for (const [id, n] of nos) {
    if (id === 'L' || partidas.includes(id)) continue;
    if (n.sai > 1) chapa(n.u, n.y, 0.36, -0.47, 0.25, true);
    else chapa(n.u, n.y, 0.16, -0.31, 0.1, false);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return { g, cor };
}

// ══ O PAINEL DO OESTE ══ a cantaria que recebe as calhas, do canto até depois da última dobra. Ela respeita o lugar do título do portão e o da beirada
const FIADA = 0.576;
const [Y0, Y1, YC] = [4.4, 14.2, 15.12]; // o pé, o friso, a cornija
const U1 = 31.9;
const limites = (y: number): [number, number] => [y < 9.55 ? 18.8 : 11.4, y < 6.95 ? 24.6 : U1];
// onde a rocha recua para o painel caber (0 a 1): paredesGeo, abismo.ts
export function recuaNoPainel(u: number, y: number) {
  const [a, b] = [y < 9.4 ? 18.9 : 11.6, y < 6.8 ? 24.4 : U1 - 0.4];
  return ss(a - 0.7, a + 0.2, u) * (1 - ss(b - 0.4, b + 0.7, u)) * ss(Y0 - 0.5, Y0 + 0.3, y) * (1 - ss(YC + 0.1, YC + 1, y));
}
export const FUNDO_DO_PAINEL = 0.2;

export function painelDoOeste(doU: NaParede, nichos: { u: number; y: number }[]) {
  const r = rng(4417);
  const bs: Bloco[] = [];
  // (a fuligem em cima dos quatro nichos: igual nos quatro, acesos ou não)
  const fumo = (u: number, y: number) => nichos.reduce((k, n) => Math.min(k, 1 - 0.42 * Math.exp(-(((u - n.u) / 0.7) ** 2) - ((y - n.y - 1.75) / 0.8) ** 2)), 1);
  // tira de um bloco os vãos dos nichos (a borda deles cobre o recorte)
  const corta = (b: Bloco): Bloco[] => {
    let cs = [b];
    for (const n of nichos) {
      const [x0, x1, z0, z1] = [n.u - 0.76, n.u + 0.76, n.y - 0.02, n.y + 1.32];
      cs = cs.flatMap((c) => {
        if (c.a1 <= x0 || c.a0 >= x1 || c.h1 <= z0 || c.h0 >= z1) return [c];
        const out: Bloco[] = [];
        if (c.a0 < x0) out.push({ ...c, a1: x0 });
        if (c.a1 > x1) out.push({ ...c, a0: x1 });
        const m = { ...c, a0: Math.max(c.a0, x0), a1: Math.min(c.a1, x1) };
        if (c.h0 < z0) out.push({ ...m, h1: z0 });
        if (c.h1 > z1) out.push({ ...m, h0: z1 });
        return out;
      });
    }
    return cs.filter((c) => c.a1 - c.a0 > 0.1 && c.h1 - c.h0 > 0.08);
  };
  const poe = (b: Bloco) => bs.push(...corta(b).map((c) => ({ ...c, k: c.k * fumo((c.a0 + c.a1) / 2, (c.h0 + c.h1) / 2) })));
  const nf = Math.round((Y1 - Y0) / FIADA);
  for (let j = 0; j < nf; j++) {
    const h0 = Y0 + (j * (Y1 - Y0)) / nf;
    const h1 = Y0 + ((j + 1) * (Y1 - Y0)) / nf;
    const [l0, l1] = limites((h0 + h1) / 2);
    const e0 = l0 + 0.5 * noise3(j * 0.9, 1, 7, 5);
    const e1 = l1 - 1.0 * noise3(j * 0.8, 4, 2, 6);
    let a = e0 - (j % 2) * 0.5;
    while (a < e1 - 0.25) {
      const w = 0.95 + r() * 0.6;
      const [p, q] = [Math.max(e0, a), Math.min(e1, a + w)];
      a += w;
      if (q - p < 0.15) continue;
      const beira = Math.min(p - e0, e1 - q) < 0.2 || j === 0; // (as da ponta afundam: a rocha as engoliu)
      poe({ a0: p, a1: q, h0, h1, d: (beira ? -0.12 : -0.01) + (r() - 0.5) * 0.045, k: (beira ? 0.56 : 0.62) + (r() - 0.5) * 0.14, q: 0.03 });
    }
  }
  // o FRISO: a faixa funda e escura onde a onda está talhada; e a CORNIJA, saltada, com um bloco ou outro perdido
  const [f0, f1] = [11.7, U1 - 0.5];
  for (let a = f0; a < f1 - 0.1; ) {
    const w = 1.5 + r() * 0.5;
    const q = Math.min(f1, a + w);
    bs.push({ a0: a, a1: q, h0: Y1, h1: Y1 + 0.74, d: -0.03, k: 0.5, q: 0.012 });
    a = q;
  }
  for (let a = f0 - 0.2, i = 0; a < f1; i++) {
    const w = 0.95 + r() * 0.35;
    const q = Math.min(f1 + 0.15, a + w);
    const falta = i % 6 === 4;
    bs.push({ a0: a, a1: q, h0: Y1 + 0.74, h1: YC + (falta ? -0.06 : 0.12), d: falta ? 0.05 : 0.24, k: falta ? 0.6 : 0.98 + r() * 0.1, q: falta ? 0.09 : 0.05 });
    a = q;
  }
  const pedra = talha(bs, 178, { em: doU, vira: true, quina: [0.62, 1.02, 1.12, 1.02], lascas: 0.1 });
  return [pedra, onda(doU, f0 + 0.1, f1 - 0.1)];
}
// A ONDA: a mesma voluta repetida de ponta a ponta, gasta aqui e ali até sumir. (Uma faixa corrida: não conta nada e não aponta para nada)
function onda(doU: NaParede, a0: number, a1: number) {
  const pos: number[] = [];
  const cor: number[] = [];
  const P = 0.96;
  const n = Math.floor((a1 - a0) / P);
  // o desenho de uma volta, em faixas de (u, base, topo): a crista sobe, enrola e cai
  const M = 14;
  const topo = (t: number) => 0.13 + 0.4 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, t * 1.12))), 1.5);
  const poe = (A: [number, number], B: [number, number], C: [number, number], D: [number, number], d: number, k: number) => {
    const q = [A, B, C, D].map(([u, y]) => doU(u, y, d));
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(q[i].x, q[i].y, q[i].z);
      cor.push(k, k, k);
    }
  };
  for (let i = 0; i < n; i++)
    for (let m = 0; m < M; m++) {
      const [t0, t1] = [m / M, (m + 1) / M];
      const [u0, u1] = [a0 + (i + t0) * P, a0 + (i + t1) * P];
      const vivo = noise3(u0 * 0.55, 2, 9, 31); // (o gasto)
      if (vivo < 0.3) continue;
      const k = 0.78 + 0.3 * ss(0.3, 0.55, vivo);
      const [h0, h1] = [topo(t0), topo(t1)];
      const Y = 14.24;
      // (o olho da voluta, escuro: abre-se do lado em que a crista cai)
      const olho = (t: number) => (t > 0.42 && t < 0.86 ? 0.13 * Math.sin((Math.PI * (t - 0.42)) / 0.44) : 0);
      const [o0, o1] = [olho(t0), olho(t1)];
      const c = 0.23;
      poe([u0, Y], [u1, Y], [u1, Y + Math.min(h1, c - o1 * 0.7)], [u0, Y + Math.min(h0, c - o0 * 0.7)], 0.035, k);
      if (h0 > c || h1 > c) poe([u0, Y + Math.min(h0, c + o0)], [u1, Y + Math.min(h1, c + o1)], [u1, Y + Math.max(h1, Math.min(h1, c + o1))], [u0, Y + Math.max(h0, Math.min(h0, c + o0))], 0.035, k);
      // (a sombra do talho, embaixo da crista, e o fio claro em cima dela)
      poe([u0, Y + h0], [u1, Y + h1], [u1, Y + h1 + 0.03], [u0, Y + h0 + 0.03], 0.02, 1.25 * k);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => (i % 3 ? [] : [pos[i + 2] / 4, pos[i + 1] / 4])), 2));
  g.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i));
  g.computeVertexNormals();
  return g;
}
