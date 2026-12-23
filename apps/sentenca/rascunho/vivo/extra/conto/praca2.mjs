import { abre } from './abre.mjs';
const { b, p, er } = await abre('cap4=1&ir=osqueficaram');
const ev = (f, a) => p.evaluate(f, a);
const est = () => ev(() => ({ h: window.__historia.estado().f, c: window.__conto, cine: window.__mdd.cine(), hud: window.__mdd.hud(), log: window.__mdd.audio().log.slice(-5) }));
await ev(() => { localStorage.setItem('x', '1'); window.__mdd.setFlag('portas'); window.__mdd.setFlag('conto1'); window.__mdd.setFlag('deslizar'); });
await p.waitForTimeout(6000);
console.log('chegada', JSON.stringify(await est()));
const i = await ev(() => window.__mdd.state().room);
await ev((i) => window.__mdd.placeIn(i, 2.0, -49.5, -Math.PI / 2, 0, 0), i);
await p.waitForTimeout(1200); await p.screenshot({ path: 'praca2_1.png' }); console.log('olha', JSON.stringify(await est()));
await p.waitForTimeout(6000); await p.screenshot({ path: 'praca2_2.png' }); console.log('livre', JSON.stringify(await est()));
await ev((i) => window.__mdd.placeIn(i, 6.6, -50.5, -Math.PI / 2, 0, 0), i); await p.waitForTimeout(1500);
console.log('perto', JSON.stringify(await est()), JSON.stringify(await ev(() => window.__mdd.interactables().filter((x) => x.on))));
await p.keyboard.press('e');
for (const [n, w] of [['a', 1500], ['b', 3000], ['c', 3000], ['d', 6000], ['e', 7000], ['f', 6000]]) { await p.waitForTimeout(w); await p.screenshot({ path: `filme2_${n}.png` }); console.log(n, JSON.stringify(await ev(() => window.__conto))); }
await p.keyboard.press('Escape'); await p.waitForTimeout(5000); await p.screenshot({ path: 'praca2_3.png' });
console.log('fim', JSON.stringify(await est()), JSON.stringify(await ev(() => ({ f: window.__mdd.flags().conto2, ov: !!document.querySelector('.conto') }))));
await p.waitForTimeout(14000); console.log('depois', JSON.stringify(await ev(() => window.__historia.estado())), er);
await b.close();
