// node igual5.mjs <antes> <depois> <larg> <alt> <qps> <planos...>
import crypto from 'node:crypto';
globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
let ult; const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData(i) { ult = i.data; } };
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const [a, b, L, A, q, ...ps] = process.argv.slice(2); const M = [await import(a), await import(b)]; const T = M.map((m) => { const t = m.makeTela(); t.resize(+L, +A); return t; });
for (const k of ps.map(Number)) { const P = M.map((m) => m.F5.find((p) => p.nr === k)); let n = 0, dif = 0, pior = 0; const quais = [];
  for (let i = 0; i < P[0].d * q; i++) { const t = i / q; const passo = Math.floor(t * 12 + 1e-6); const bufs = M.map((_, j) => { T[j].pinta(P[j].f(t, passo), passo); return Buffer.from(ult); }); n++; if (!bufs[0].equals(bufs[1])) { dif++; quais.push(t.toFixed(2)); let c = 0; for (let z = 0; z < bufs[0].length; z += 4) if (bufs[0].readUInt32LE(z) !== bufs[1].readUInt32LE(z)) c++; pior = Math.max(pior, c); } }
  console.log(`plano ${k}: ${n} quadros, ${dif} diferentes`, dif ? `pior ${pior} px; ${quais[0]}..${quais.at(-1)}` : ''); }
