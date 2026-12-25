import { tudo, le } from './conta.mjs';
const VN = new Set(['fogo n5 sala', 'n1 fogo n5 sala', 'n5 sala fogo', 'n5 sala n1 fogo', 'sala fogo', 'fogo sala']);
const VS = new Set(['mesa n2 caminho', 'n1 mesa n2 caminho', 'n2 caminho mesa', 'n2 caminho n1 mesa', 'chao n2 caminho', 'coisa n2 caminho', 'n1 chao n2 caminho', 'n1 coisa n2 caminho']);
const cs = ['chao', 'chao', 'mesa', 'caminho', 'coisa'];
for (const pad of [['cc', 'nc', 'nn', 'cc', 'nn'], ['cc', 'cn', 'nn', 'cc', 'nn'], ['cc', 'nn', 'nc', 'cc', 'nn'], ['cn', 'cc', 'nn', 'cc', 'nn'], ['cc', 'nn', 'cc', 'nn', 'cn']]) for (const x of ['n1', 'n4']) {
  const A = new Map(), so = { N: 0, S: 0 }; let tot = 0, G = 0;
  for (const [F, r, l] of tudo(pad, cs, ['n1', 'n2', 'n3', 'n4', x])) { tot++; const a = le(F, r, l, 'N'), b = le(F, r, l, 'S'); if (!a || !b) continue; if (VN.has(a)) so.N++; if (VS.has(b)) so.S++; if (a === b) G++;
    if (VN.has(a) && VS.has(b)) { const k = `${a} / ${b} ${l} x${r.join('')} ` + F.map((f, i) => (r.includes(i) ? 'x' : f.join('|'))).join(' '); A.set(k, (A.get(k) ?? 0) + 1); } }
  console.log(pad.join(' '), x, tot, 'só N', so.N, 'só S', so.S, 'gema', G, [...A].map((q) => q.join(' : ')).join(' ;; '));
}
