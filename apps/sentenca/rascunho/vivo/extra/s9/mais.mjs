import { enumera } from './an3.mjs';
const base = { L: { t: 'L' }, S: { t: 'S' }, A: { t: 'R', n0: 5 }, B: { t: 'R', n0: 3 }, C: { t: 'R', n0: 4 }, D: { t: 'R', n0: 3 }, a: { t: 'm' }, b: { t: 'm' } };
const lanes = [['L', 'a', 1], ['a', 'A', 1], ['a', 'b', 2], ['A', 'B', 2], ['B', 'b', 1], ['B', 'C', 1], ['b', 'D', 1], ['D', 'C', 1], ['C', 'S', 2]];
const c = { c: { t: 'm' } }, d = { d: { t: 'm' } };
const V = {
  'c sob A, d sob B, anel': [{ ...c, ...d }, [['A', 'c', 1], ['c', 'd', 2], ['d', 'B', 1]]],
  'c sob A len2, d sob B len2': [{ ...c, ...d }, [['A', 'c', 2], ['c', 'd', 2], ['d', 'B', 2]]],
  'c oeste de A': [c, [['A', 'c', 1]]],
  'd sob B': [d, [['d', 'B', 1]]],
  'd sob B 2': [d, [['d', 'B', 2]]],
  'c sob A': [c, [['A', 'c', 1]]],
  'c entre S': [c, [['B', 'c', 2], ['c', 'S', 1]]],
  'c entre S, A': [{ ...c, ...d }, [['A', 'd', 2], ['d', 'c', 2], ['c', 'S', 1]]],
  'c norte de b,D': [{ ...c, ...d }, [['b', 'c', 1], ['c', 'd', 1], ['d', 'D', 1]]],
};
for (const [n, [nos, l]] of Object.entries(V)) {
  let sol = 0, f = 0; const t0 = Date.now(); const ds = new Set();
  try {
    const nb = enumera({ nos: { ...base, ...nos }, lanes: [...lanes, ...l] }, (r) => {
      if (r.out.a?.some((x) => x[0] === 'L')) return;
      if (r.como === 'fecho') { f++; const k = Object.values(r.d).join(''), a = Object.values(r.antes).join(''); if (k === '3500' || a === '3500') { sol++; if (sol < 3) ds.add(r.t + ' ' + Object.entries(r.out).map(([k, v]) => k + '>' + v.map((x) => x[0]).join('')).join(' ')); } }
    }, 60000);
    console.log(n, nb, 'fecho', f, 'sol', sol, Date.now() - t0, [...ds].join(' | '));
  } catch (e) { console.log(n, e.message, 'fecho', f, 'sol', sol, [...ds].join(' | ')); }
}
