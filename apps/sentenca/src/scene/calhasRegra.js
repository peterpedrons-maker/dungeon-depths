// AS CANALETAS DE «O FOGO QUE CORRE» COMO CALHAS (a gema 4; docs/cap5/puzzles.md §17). A regra num lugar só, sem Three.js: a sala
// (src/scene/rooms/chapter1b.ts) e o verificador (tools/verify_c5_gema4.mjs) usam estas funções. As medidas da sala são as do capítulo 1 (o verificador
// confere que são as mesmas do arquivo da sala: nada do puzzle de lá muda).
import { VEL } from './entaoRegra.js';

export const X = [-5, 0, 5];
export const DZ = [4.2, 9.2, 14.2]; // (da parede do fundo)
export const ALTURA = [0.25, 0.55, 0.25, 1.85, 1.0, 1.0, 1.85, 1.4, 0.25];
export const MEIA = 1.2; // meia largura da plataforma
export const CANALETAS = [[4, 2, 3], [4, 8, 2], [6, 4, 2], [5, 8, 1], [5, 1, 1], [6, 7, 3], [7, 4, 3], [3, 0, 2], [7, 8, 1], [3, 7, 3], [4, 0, 2], [1, 0, 1]]; // [de, para, segundos do fogo]
export const QUEIMA = [6.5, 6.5, 6.5, 6.5, 5.75, 6.5, 6.5, 6.5, 6.5];
export const FRENTE = 0.86; // a parada: diante do braseiro, do lado da entrada
export const PESA = 1.15; // (a pedra da canaleta é áspera de fuligem: nela o dado, e a luz atrás dele, levam 15% mais tempo que no polido)
const RODA = 0.92; // o raio com que o dado contorna o braseiro no tampo

export const centro = (i) => ({ x: X[i % 3], y: ALTURA[i], z: DZ[Math.floor(i / 3)] });
export const parada = (i) => ({ x: X[i % 3], y: ALTURA[i], z: DZ[Math.floor(i / 3)] + FRENTE });

// o sulco da canaleta a→b (os mesmos pontos do desenho dela), z contado da parede do fundo
export function sulco(a, b, d) {
  const A = centro(a);
  const B = centro(b);
  const dx = B.x - A.x;
  const dz = B.z - A.z;
  const L = Math.hypot(dx, dz);
  const ux = dx / L;
  const uz = dz / L;
  const s0 = MEIA * (Math.abs(ux) > 0.5 && Math.abs(uz) > 0.5 ? 1.35 : 1) - 0.25;
  const raw = [[0, 0]];
  if (d === 2) raw.push([0.5, 0.7]);
  if (d === 3) raw.push([0.2, 0.75], [0.4, -0.75], [0.6, 0.75], [0.8, -0.75]);
  raw.push([1, 0]);
  const pts = raw.map(([u, w]) => ({ x: A.x + ux * s0 + (dx - 2 * ux * s0) * u - uz * w, y: 0, z: A.z + uz * s0 + (dz - 2 * uz * s0) * u + ux * w }));
  let tot = 0;
  const ac = pts.map((p, k) => (tot += k ? Math.hypot(p.x - pts[k - 1].x, p.z - pts[k - 1].z) : 0));
  pts.forEach((p, k) => (p.y = A.y + (B.y - A.y) * (ac[k] / tot)));
  return pts;
}
// da parada, em volta do braseiro, até a direção `ang` (atan2(x, z): 0 = a frente)
const roda = (i, ang) => {
  const c = centro(i);
  const n = Math.max(1, Math.ceil(Math.abs(ang) / 0.4));
  return Array.from({ length: n + 1 }, (_, k) => ({ x: c.x + Math.sin((ang * k) / n) * RODA, y: c.y, z: c.z + Math.cos((ang * k) / n) * RODA }));
};
// O CAMINHO DO DADO de a para b (vizinhas por uma canaleta, em qualquer sentido): os pontos e os metros (contados pelo tempo: `PESA`); null se nenhuma canaleta as liga
const memo = new Map();
export function calha(a, b) {
  const k = `${a}>${b}`;
  if (memo.has(k)) return memo.get(k);
  let r = null;
  for (const [p, q, d] of CANALETAS) {
    if (!((p === a && q === b) || (p === b && q === a))) continue;
    const s = sulco(p, q, d);
    if (p !== a) s.reverse();
    const A = centro(a);
    const B = centro(b);
    const pts = [parada(a), ...roda(a, Math.atan2(B.x - A.x, B.z - A.z)), ...s, ...roda(b, Math.atan2(A.x - B.x, A.z - B.z)).reverse(), parada(b)];
    let m = 0;
    for (let i = 1; i < pts.length; i++) m += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y, pts[i].z - pts[i - 1].z);
    r = { pts, m: m * PESA };
  }
  memo.set(k, r);
  return r;
}

// O FOGO: uma ignição da mão em `x` no instante 0, com o rastro `ids` (as plataformas na ordem em que o dado passou; [] = sem rastro). O fogo desce pelas
// canaletas no tempo delas; o rastro leva a luz de cada braseiro que pega ao seguinte dele. Devolve quando cada um pegou (Infinity = nunca)
export function fogo(ids, x) {
  const t0 = Array(9).fill(Infinity);
  const ev = [[0, x]];
  while (ev.length) {
    let q = 0;
    for (let i = 1; i < ev.length; i++) if (ev[i][0] < ev[q][0]) q = i;
    const [[t, i]] = ev.splice(q, 1);
    if (t0[i] < Infinity) continue; // (cada braseiro pega uma vez só)
    t0[i] = t;
    for (const [a, b, d] of CANALETAS) if (a === i && t0[b] === Infinity) ev.push([t + d, b]);
    for (let k = 0; k + 1 < ids.length; k++) if (ids[k] === i && t0[ids[k + 1]] === Infinity) ev.push([t + calha(i, ids[k + 1]).m / VEL, ids[k + 1]]);
  }
  return t0;
}
// os nove acesos no mesmo instante? (folga = segundos em que todos ardem; negativa = o primeiro apagou antes de o último pegar)
export function folga(t0) {
  return Math.min(...t0.map((t, i) => t + QUEIMA[i])) - Math.max(...t0);
}
export const todos = (t0) => t0.every((t) => t < Infinity) && folga(t0) > 0;
