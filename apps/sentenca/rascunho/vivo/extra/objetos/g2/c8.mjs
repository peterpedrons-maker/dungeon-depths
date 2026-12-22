import { abre } from './base.mjs'; const P = await abre('vestibulo'); const { ev, w, page, poe } = P;
const i = await ev(() => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes('Casa das Máquinas'))); await ev((i) => window.__mdd.goto(i), i); await w(2500);
await ev(() => { window.__mdd.tool('die'); window.__mdd.face(2); }); await w(1200);
for (const [x, z, p] of [[-0.1, -12.3, -0.44], [8.9, -6.3, -0.44]]) { await poe(i, x, -7.6, z, 0, p); await w(600); await page.screenshot({ path: `c8_${x}.png` }); await ev(() => window.__mdd.put()); for (let k = 0; k < 6; k++) { await w(700); const s = await ev(() => { const s = window.__mdd.state(), c = window.__c7(); return JSON.stringify([s.dieState, s.face, s.feet, c.up0, c.up8, c.basket]); }); console.log(x, s); } await ev(() => window.__mdd.put()); await w(3000); }
await P.browser.close();
