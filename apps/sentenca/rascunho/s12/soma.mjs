import { readFileSync } from 'node:fs';
const L = JSON.parse(readFileSync('src/story/lexicon.json', 'utf8'));
const M = [2, 1, 0, 5, 4, 3, 8, 7, 6];
// os traços partidos em pedaços elementares
const V = (i) => [i % 3, Math.floor(i / 3)];
const pedacos = (a, b) => { const [x0, y0] = V(a), [x1, y1] = V(b); const dx = x1 - x0, dy = y1 - y0; const g = Math.abs(dx) === 2 && Math.abs(dy) === 2 || Math.abs(dx) === 2 && !dy || !dx && Math.abs(dy) === 2 ? 2 : 1; const o = []; for (let k = 0; k < g; k++) { const p = [x0 + dx * k / g, y0 + dy * k / g], q = [x0 + dx * (k + 1) / g, y0 + dy * (k + 1) / g]; const c = [p, q].map(([x, y]) => x + y * 3).sort((m, n) => m - n); o.push(`l${c[0]}-${c[1]}`); } return o; };
const FR = { L: 'R', R: 'L' };
export const tinta = (e, esp = false) => { const g = e.g; const m = (i) => (esp ? M[i] : i); return { F: esp ? (FR[g.F] ?? g.F) : g.F, s: new Set([...g.p.map((i) => (g.big.includes(i) ? 'P' : 'p') + m(i)), ...g.ring.map((i) => 'o' + m(i)), ...g.l.flatMap(([a, b]) => pedacos(m(a), m(b)))]) }; };
// (um ponto em cima de um traço não se vê: tira-se)
const limpa = ({ F, s }) => { const t = new Set(s); for (const k of s) if (/^p/.test(k) && [...s].some((q) => q[0] === 'l' && q.slice(1).split('-').includes(k.slice(1)))) t.delete(k); return F + '|' + [...t].sort().join(' '); };
const S = L.filter((e) => e.g && !e.c); const por = new Map(); for (const e of S) { const k = limpa(tinta(e)); por.set(k, [...(por.get(k) ?? []), e.id]); }
export const soma = (a, b) => { const x = tinta(a), y = tinta(b, true); if (x.F !== y.F) return null; return por.get(limpa({ F: x.F, s: new Set([...x.s, ...y.s]) })) ?? ['?']; };
export const P = new Map(S.map((e) => [e.id, e]));
if (process.argv[1].endsWith('soma.mjs')) {
  const sim = S.filter((e) => limpa(tinta(e)) === limpa(tinta(e, true))).map((e) => e.id); console.log('simétricas:', sim.join(' '));
  const cap = (id) => P.get(id).cap;
  for (const a of S) for (const b of S) { const r = soma(a, b); if (!r || r[0] === '?') continue; if (r[0] === a.id || r[0] === b.id) continue; console.log(`${a.id}(${a.cap}) + ${b.id}(${b.cap}) = ${r}(${cap(r[0])}) | do outro lado: ${soma(b, a)}`); }
}
