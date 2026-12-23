import { abre } from './abre.mjs';
const { b, p, er } = await abre('cap4=1&ir=osqueficaram', { width: 320, height: 180 });
const ev = (f, a) => p.evaluate(f, a);
await ev(() => { for (const f of ['portas', 'conto1', 'deslizar']) window.__mdd.setFlag(f); });
await p.waitForTimeout(5000);
const i = await ev(() => window.__mdd.state().room);
console.log('cidade', JSON.stringify(await ev(() => ({ h: window.__historia.estado().f, n: window.__historia.estado().n, sinos: window.__mdd.audio().log.filter((x) => x === 'sino').length }))));
await ev((i) => window.__mdd.placeIn(i, 6.6, -50.5, -Math.PI / 2, 0, 0), i); await p.waitForTimeout(7000);
await p.keyboard.press('e'); await p.waitForTimeout(3500);
console.log('filme', JSON.stringify(await ev(() => window.__conto)));
await p.keyboard.press('Escape');
await p.waitForFunction(() => window.__mdd.flags().conto2, null, { timeout: 15000 }).catch(() => console.log('nao acabou'));
const t0 = Date.now(); let e; while (Date.now() - t0 < 60000) { e = await ev(() => window.__historia.estado()); if (e.f === 'nada') break; await p.waitForTimeout(1500); }
console.log('fim', JSON.stringify(e), JSON.stringify(await ev(() => ({ c2: window.__mdd.flags().conto2, holds: window.__mdd.cine().holds }))), er);
await b.close();
