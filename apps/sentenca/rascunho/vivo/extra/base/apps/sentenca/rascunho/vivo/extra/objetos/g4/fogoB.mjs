import { abre } from './base.mjs';
const { ev, w, poe, browser } = await abre('pedramaisvelha'); const i = await ev(() => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes('A Pedra Mais Velha')));
await ev((i) => { window.__mdd.three().rooms[i].semPergunta = () => true; window.__mdd.goto(i); }, i); await w(2000); await ev(() => { window.__mdd.tool('die'); window.__mdd.face(4); }); await w(800);
const c = await ev((i) => { const b = window.__mdd.three().rooms[i].casas().find((c) => c.id === 'B'); return [b.ponto.x, b.ponto.y, b.ponto.z, b.raio]; }, i); console.log('B', c);
for (const [x, z] of [[-6.2, -8.6], [-7, -9], [-7.4, -8.7], [-5.6, -10.4], [-6.4, -11.4]]) { await poe(i, x, 0, z, Math.atan2(-(c[0] - x), -(c[2] - z)), Math.atan2(c[1] - 1.6, Math.hypot(c[0] - x, c[2] - z))); await w(500); await ev(() => window.__mdd.act()); await w(2600); console.log(x, z, JSON.stringify(await ev(() => [window.__mdd.troca().marca, window.__mdd.state().dieState]))); if (await ev(() => window.__mdd.troca().marca)) { await ev(() => window.__mdd.act()); await w(2500); } }
await browser.close();
