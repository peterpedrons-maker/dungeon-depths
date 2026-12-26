import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
F.forEach((f, i) => console.log(i, f.lado < 0 ? 'E' : 'D', f.tam, 'fila', f.fila, 'col', f.col, f.w.join(' ')));
export const verdade = (f, qG, qP) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === 4;
export function todas({ n = 1, k = 2, contaRiscada = false } = {}) {
  const out = [];
  const R = [[]];
  if (n >= 1) for (let a = 0; a < 12; a++) R.push([a]);
  if (n >= 2) for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) R.push([a, b]);
  for (const r of R) for (let q = 0; q < 4096; q++) {
    if (r.some((i) => q >> i & 1)) continue;
    let qG = 0, qP = 0, e = 4, d = 0, v = 0;
    F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; });
    F.forEach((f, i) => { if (q >> i & 1 || r.includes(i)) return; const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (verdade(f, qG, qP)) v++; });
    if (v !== k) continue;
    if (e + 2 === d) out.push({ r, q: F.map((_, i) => i).filter((i) => q >> i & 1), lado: 'esq' });
    if (e === d + 2) out.push({ r, q: F.map((_, i) => i).filter((i) => q >> i & 1), lado: 'dir' });
  }
  return out;
}
const o1 = todas({ n: 1 }), com = o1.filter((s) => s.r.length === 1);
console.log('sem riscar', o1.length - com.length, 'com uma riscada', com.length, 'de', 12 * 2048 * 2);
const G = F.map((_, i) => i).filter((i) => F[i].tam === 'G');
const de6 = com.filter((s) => !s.q.includes(6) && s.r[0] !== 6);
console.log('com o verdadeiro (6) de pe', de6.length);
const by = {}; for (const s of com) { const k = s.r[0]; by[k] = (by[k] ?? 0) + 1; } console.log('por riscada', JSON.stringify(by));
const nq = {}; for (const s of com) nq[s.q.length] = (nq[s.q.length] ?? 0) + 1; console.log('por n de queimadas', JSON.stringify(nq));
for (const s of com.filter((s) => s.q.length <= 2)) console.log(JSON.stringify(s));
for (let k = 0; k < 7; k++) { const t = todas({ n: 1, k }); console.log('verdades', k, 'sem', t.filter((s) => !s.r.length).length, 'com', t.filter((s) => s.r.length).length); }
// a partir do estado resolvido (6 em cinza): so faltam as 6 de pe
const Q0 = S.solucao.queimar;
console.log('a partir das cinzas da solucao:', com.filter((s) => Q0.every((i) => s.q.includes(i))).map((s) => JSON.stringify(s)));
