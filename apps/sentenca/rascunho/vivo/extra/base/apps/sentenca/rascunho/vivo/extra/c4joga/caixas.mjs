import { abre } from './lib.mjs';
const [, , ir, L] = process.argv; const P = await abre(ir);
for (const q of L.split(';')) { const [x, y, z, r] = q.split(',').map(Number); console.log(q, (await P.ev(([i, x, y, z, r]) => window.__mdd.boxesNear(i, x, y, z, r).map((b) => (b.flat ? b.flat() : b).map((v) => (+v).toFixed(2)).join(',')), [P.R, x, y, z, r])).join(' | ')); }
await P.browser.close();
