import { P, soma } from './soma.mjs';
const mem = new Map();
const S = (a, b) => { const k = a + '|' + b; if (!mem.has(k)) { const r = soma(P.get(a), P.get(b)); mem.set(k, r && r[0] !== '?' ? r[0] : null); } return mem.get(k); };
export const S2 = S;
export function perms(a) { const o = []; const f = (p, r) => { if (!r.length) return void o.push(p); const v = new Set(); r.forEach((x, i) => { if (v.has(x)) return; v.add(x); f([...p, x], [...r.slice(0, i), ...r.slice(i + 1)]); }); }; f([], a); return o; }
export function le(folhas, risc, luz, lado) { // luz: 'N','S','NS','' ; o de N lê da folha 1 à 5; o de S, da 5 à 1
  const o = []; const ord = lado === 'N' ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0]; const at = lado === 'N' ? 'S' : 'N';
  if (!luz) return null;
  for (const i of ord) { if (risc.includes(i)) continue; const [n, s] = folhas[i]; const [eu, el] = lado === 'N' ? [n, s] : [s, n]; const w = luz.includes(at) ? S(eu, el) : eu; if (!w) return null; o.push(w); }
  return o.join(' ');
}
export function* tudo(pad, cs, ns) {
  const R = [[], ...[0, 1, 2, 3, 4].map((i) => [i])]; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) R.push([i, j]);
  for (const pc of perms(cs)) for (const pn of perms(ns)) { let c = 0, n = 0; const F = pad.map(([a, b]) => [a === 'c' ? pc[c++] : pn[n++], b === 'c' ? pc[c++] : pn[n++]]);
    for (const r of R) for (const l of ['N', 'S', 'NS']) yield [F, r, l]; }
}
if (process.argv[1].endsWith('conta.mjs')) {
  const cs = ['chao', 'chao', 'mesa', 'caminho', 'coisa'];
  for (const pad of [['cc', 'nn', 'cc', 'nn', 'cn'], ['cc', 'nn', 'cc', 'cn', 'nn'], ['cn', 'cc', 'nn', 'cc', 'nn'], ['cc', 'nn', 'nc', 'cc', 'nn'], ['cc', 'nc', 'nn', 'cc', 'nn']])
    for (const x of ['n1', 'n2', 'n3', 'n4']) {
      const ns = ['n1', 'n2', 'n3', 'n4', x]; let tot = 0, A = 0, G = 0; const ga = new Map(), gg = new Map(); const leN = new Set();
      for (const [F, r, l] of tudo(pad, cs, ns)) { tot++; const a = le(F, r, l, 'N'), b = le(F, r, l, 'S'); if (!a || !b) continue; leN.add(a + '/' + b);
        if (a === 'sala n5 fogo' && b === 'caminho n2 mesa') { A++; const k = F.map((f, i) => (r.includes(i) ? 'x' : f.join('|'))).join('  ') + ' ' + l; ga.set(k, (ga.get(k) ?? 0) + 1); }
        if (a === b) { G++; const k = a + ' ' + l + ' x' + r.join(''); gg.set(k, (gg.get(k) ?? 0) + 1); } }
      console.log(pad.join(' '), x, 'tot', tot, 'porta', A, [...ga], 'gema', G, [...gg].map((q) => q.join(':')).join(' ; '));
    }
}
