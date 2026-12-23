import { abre } from './abre.mjs';
const { b, p, er } = await abre('cap4=1&ir=osqueficaram', { width: 480, height: 270 });
const ev = (f, a) => p.evaluate(f, a);
await ev(() => { window.__L = []; let n = window.__mdd.audio().logN; setInterval(() => { const a = window.__mdd.audio(); const k = a.logN - n; n = a.logN; if (k > 0) for (const x of a.log.slice(-Math.min(60, k))) window.__L.push(((performance.now() / 1000) | 0) + ':' + x); }, 100); window.__mdd.setFlag('portas'); });
await p.waitForTimeout(5000);
const i = await ev(() => window.__mdd.state().room);
await ev((i) => window.__mdd.placeIn(i, 2.0, -49.5, -Math.PI / 2, 0, 0), i); await p.waitForTimeout(8000);
await ev((i) => window.__mdd.placeIn(i, 6.6, -50.5, -Math.PI / 2, 0, 0), i); await p.waitForTimeout(1500);
console.log('antes', JSON.stringify(await ev(() => [window.__mdd.music(), window.__mdd.audio().state])));
await ev(() => (window.__L.length = 0)); await p.keyboard.press('e');
const modo = process.argv[2];
for (let k = 0; k < 60; k++) {
  await p.waitForTimeout(modo ? 1500 : 3000);
  const s = await ev(() => { const m = window.__mdd.music(); return { c: window.__conto && [window.__conto.fase, window.__conto.pl, +window.__conto.pt.toFixed(1)], pro: m.pro, inst: m.ch2Inst, st: m.st, u: m.untilIn, l: window.__L.splice(0).join(' ') }; });
  console.log(JSON.stringify(s));
  if (modo === 'pula' && k > 8) { await p.keyboard.press('Escape'); await p.waitForTimeout(5000); break; }
  if (modo === 'passa') await p.keyboard.press('Space');
  if (!s.pro && k > 3) break;
}
await p.waitForTimeout(2500);
console.log('fim', JSON.stringify(await ev(() => [window.__mdd.music(), window.__mdd.audio().amb, window.__L.join(' ')])), er);
await b.close(); process.exit(0);
