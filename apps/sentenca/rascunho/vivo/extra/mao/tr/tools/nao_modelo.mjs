// AS CONTAS DAS SALAS DO ATRAVESSAR (cap. 6), usadas por tools/verify_c6_*.mjs (não é um verificador). O que se vê e se acerta de um lugar sai da
// GEOMETRIA do bloco SALA da sala; o que cada gesto faz sai da regra em texto (docs/REGRAS_FACES.md §4); a busca é exaustiva.
import { readFileSync } from 'node:fs';
import { leBloco } from './entao_modelo.mjs';

export const R = 0.22;
export const lerSala6 = (nome) => leBloco(readFileSync(new URL(`../src/scene/rooms/${nome}.ts`, import.meta.url), 'utf8'));
export const planta6 = (nome) => JSON.parse(readFileSync(new URL('../src/scene/planta_cap6.json', import.meta.url), 'utf8')).salas.find((s) => s.n === nome);
export const min = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);

// ── A MIRA ── de algum dos `olhos`, uma bola de raio R vai reta a algum ponto do alvo sem tocar outra coisa? (o dado do NÃO voa quase reto: 15 m/s)
// `coisas` = Map id → caixa (as riscáveis e as confirmadas que são agora); `solidos` = caixas
const enche = (c, r) => [c[0] - r, c[1] - r, c[2] - r, c[3] + r, c[4] + r, c[5] + r];
function corta(c, a, d, ate) {
  let [t0, t1] = [0, ate];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) {
      if (a[i] <= c[i] || a[i] >= c[i + 3]) return false;
      continue;
    }
    let [u, v] = [(c[i] - a[i]) / d[i], (c[i + 3] - a[i]) / d[i]];
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 >= t1) return false;
  }
  return true;
}
export function mira(olhos, id, coisas, solidos, alcance = 22) {
  const c = coisas.get(id);
  const outros = [...[...coisas].filter(([k]) => k !== id).map(([, x]) => enche(x, R + 0.03)), ...solidos.map((s) => enche(s, R - 0.03))];
  const pts = [];
  const eixo = (i) => {
    const L = c[i + 3] - c[i];
    const n = Math.min(12, Math.max(1, Math.ceil(L / 0.6)));
    return Array.from({ length: n }, (_, k) => c[i] + ((k + 0.5) * L) / n);
  };
  for (const x of eixo(0)) for (const y of eixo(1)) if (y < 10) for (const z of eixo(2)) pts.push([x, y, z]);
  for (const a of olhos)
    for (const p of pts) {
      const d = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
      const L = Math.hypot(...d);
      if (L > alcance || L < 0.3) continue;
      // (até tocar o alvo, não o meio dele)
      const cheio = enche(c, R);
      let ate = 1;
      for (let k = 1; k <= 40; k++) {
        const q = [0, 1, 2].map((i) => a[i] + (d[i] * k) / 40);
        if ([0, 1, 2].every((i) => q[i] > cheio[i] && q[i] < cheio[i + 3])) {
          ate = k / 40;
          break;
        }
      }
      if (!outros.some((o) => corta(o, a, d, ate))) return { olho: a, ponto: p };
    }
  return null;
}
// os olhos de quem anda numa região (uma malha de `n` m): `livre(x, z)` diz se ele cabe ali; `chao(x, z)`, a altura dos pés
export function olhosDe([x0, z0, x1, z1], livre, chao = () => 0, n = 0.7) {
  const out = [];
  for (let x = x0 + 0.32; x <= x1 - 0.31; x += n) for (let z = z0 + 0.32; z <= z1 - 0.31; z += n) if (livre(x, z)) out.push([x, chao(x, z) + 1.6, z]);
  return out;
}

// ── A BUSCA ── `J` = { comeco, chave(o), acoes(o) → [[nome, custo, seguinte | null (= tentar abrir)]], ganha(o) }. Todos os estados, com as saídas de
// cada um: [nome, custo, índice], e -1 = a porta abre. Um «tentar» errado volta ao começo (a recusa)
export function explora(J) {
  const [N, idx] = [[{ o: J.comeco }], new Map([[J.chave(J.comeco), 0]])];
  for (let i = 0; i < N.length; i++)
    N[i].A = J.acoes(N[i].o).map(([n, c, p]) => {
      if (!p) return [n, c, J.ganha(N[i].o) ? -1 : 0];
      const k = J.chave(p);
      if (!idx.has(k)) idx.set(k, N.push({ o: p }) - 1);
      return [n, c, idx.get(k)];
    });
  return N;
}
export function melhor(N, custo = (n, c) => c) {
  const [D, P] = [N.map(() => Infinity), []];
  D[0] = 0;
  const abertos = new Set([0]);
  let fim = null;
  while (abertos.size) {
    let u = -1;
    for (const x of abertos) if (u < 0 || D[x] < D[u]) u = x;
    abertos.delete(u);
    for (const [n, c0, v] of N[u].A) {
      const c = custo(n, c0);
      if (v === -1) {
        if (!fim || D[u] + c < fim.t) fim = { t: D[u] + c, u };
      } else if (D[u] + c < D[v] - 1e-9) {
        D[v] = D[u] + c;
        P[v] = [u, n];
        abertos.add(v);
      }
    }
  }
  if (!fim) return null;
  const plano = ['tentar'];
  for (let u = fim.u; u; u = P[u][0]) plano.unshift(P[u][1]);
  return { t: fim.t, plano };
}
// quem anda ao acaso (cada gesto com o peso `peso`): o tempo esperado até a porta abrir. Entre uma tentativa errada e outra o jogo recomeça do zero:
// E = (o tempo esperado até a 1ª tentativa) / (a chance de ela ser a certa)
export function andarilho(N, peso = () => 1) {
  const n = N.length;
  const [ini, fim] = [new Int32Array(n), new Int32Array(n)];
  const [para, pr] = [[], []];
  const [a0, w0] = [new Float64Array(n), new Float64Array(n)];
  N.forEach((x, i) => {
    let [W, c, g] = [0, 0, 0];
    const out = new Map();
    for (const [nome, custo, v] of x.A) {
      const w = peso(nome, x.o);
      if (!w) continue;
      W += w;
      c += w * custo;
      if (v === -1) g += w;
      else if (nome !== 'tentar') out.set(v, (out.get(v) ?? 0) + w);
    }
    const self = out.get(i) ?? 0;
    out.delete(i);
    ini[i] = para.length;
    for (const [v, w] of out) para.push(v), pr.push(w / (W - self));
    fim[i] = para.length;
    a0[i] = c / (W - self);
    w0[i] = g / (W - self);
  });
  const [P, Q] = [Int32Array.from(para), Float64Array.from(pr)];
  const [A, G] = [Float64Array.from(a0), Float64Array.from(w0)];
  for (let volta = 0; volta < 200000; volta++) {
    let dif = 0;
    for (let i = n - 1; i >= 0; i--) {
      let [a, g] = [a0[i], w0[i]];
      for (let k = ini[i]; k < fim[i]; k++) (a += Q[k] * A[P[k]]), (g += Q[k] * G[P[k]]);
      dif = Math.max(dif, (a - A[i]) / (1 + a), g > 0 ? (g - G[i]) / g : 0);
      A[i] = a;
      G[i] = g;
    }
    if (dif < 1e-9) break;
  }
  return A[0] / G[0];
}
// um plano ao acaso com `passos` gestos: a chance de a porta abrir nele
export function aoAcaso(N, passos) {
  let v = new Map([[0, 1]]);
  let g = 0;
  for (let k = 0; k < passos; k++) {
    const w = new Map();
    for (const [i, q] of v)
      for (const [, , j] of N[i].A) {
        const p = q / N[i].A.length;
        if (j === -1) g += p;
        else w.set(j, (w.get(j) ?? 0) + p);
      }
    v = w;
  }
  return g;
}
