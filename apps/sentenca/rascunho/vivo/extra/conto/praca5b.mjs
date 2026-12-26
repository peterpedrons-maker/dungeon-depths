import { abre } from './abre.mjs';
const { b, p, er } = await abre('cap4=1&cap5=1&cap6=1&ir=osqueficaram', { width: 320, height: 180 });
const ev = (f, a) => p.evaluate(f, a);
await ev(() => { for (const f of ['portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'conto3', 'cidade6', 'conto4', 'visita6']) window.__mdd.setFlag(f); });
await p.waitForTimeout(17000);
const i = await ev(() => window.__mdd.state().room);
console.log('cidade', JSON.stringify(await ev(() => ({ s: window.__sinos, h: window.__historia.estado().f, n: window.__historia.estado().n, sinos: window.__mdd.audio().log.filter((x) => /^sino/.test(x)) }))));
await ev((i) => window.__mdd.placeIn(i, 6.6, -50.5, -Math.PI / 2, 0, 0), i); await p.waitForTimeout(5000);
await p.keyboard.press('e');
await p.waitForTimeout(4500); await p.keyboard.press('Escape'); const vis = {}; let ini = 0, tF = 0; const t0 = Date.now();
while (Date.now() - t0 < 200000) {
  const e = await ev(() => ({ c: window.__conto, a: window.__mdd.audio(), f: window.__mdd.flags().conto5 })).catch(() => null);
  if (e) { for (const x of e.a.log) if (/^c5|^conto|^giz/.test(x)) vis[x] = (vis[x] ?? 0) + 1; if (e.c?.fase === 'filme' && !tF) { tF = Date.now(); console.log('filme'); } if (e.c && e.c.fase !== ini) { ini = e.c.fase; console.log(((Date.now() - t0) / 1000).toFixed(1), ini, e.a.state); } if (e.f) { console.log('conto5 marcado'); break; } }
  await p.waitForTimeout(400);
}
await p.waitForTimeout(4000);
console.log(Object.keys(vis).length, Object.keys(vis).join(' '));
console.log('fim', JSON.stringify(await ev(() => ({ h: window.__historia.estado(), log: window.__mdd.audio().log.slice(-12) }))), 'erros', JSON.stringify(er));
await b.close();
