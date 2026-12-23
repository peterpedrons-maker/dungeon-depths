import { abre } from './abre.mjs';
const { b, p, er } = await abre('cap4=1&ir=osqueficaram', { width: 1280, height: 720 });
const ev = (f, a) => p.evaluate(f, a);
await ev((L) => { for (const f of L)  window.__mdd.setFlag(f); }, (process.argv[2] ?? 'portas,conto1,conto2').split(','));
const i = await ev(() => window.__mdd.state().room);
for (const [n, x, z, pt] of [['m1', 6.4, -50.5, 0.25], ['m2', 1.5, -49.5, 0.05]]) {
  await ev(([i, x, z, pt]) => window.__mdd.placeIn(i, x, z, -Math.PI / 2, pt, 0), [i, x, z, pt]);
  await p.waitForTimeout(1800); await p.screenshot({ path: (process.argv[3] ?? '') + n + '.png' });
}
console.log(er); await b.close();
