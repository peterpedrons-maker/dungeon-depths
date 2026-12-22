import { abre } from './base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe } = P;
const B = await ev(() => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes('Banhos')));
await ev((i) => window.__mdd.goto(i), B); await w(1500);
const pos = () => ev((i) => { const m = window.__mdd, r = m.three().rooms[i].group; return m.three().camera.position.clone().applyMatrix4(r.matrixWorld.clone().invert()).toArray().map((v) => +v.toFixed(2)); }, B);
console.log('retângulos na câmara', await ev((i) => JSON.stringify(window.__mdd.three().rooms[i].rects().filter((r) => r[2] > 8.6 && r[0] < 12 && r[3] > -23 && r[1] < -19.2)), B));
for (const [x, z, yaw] of [[8.4, -21, -Math.PI / 2]]) { await poe(B, x, 1.2, z, yaw, 0); await page.keyboard.down('KeyW'); for (let k = 0; k < 12; k++) { await w(700); console.log(await pos()); } await page.keyboard.up('KeyW'); }
await P.browser.close();
