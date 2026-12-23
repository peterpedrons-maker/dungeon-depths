// Temos Visita por dentro (o Peso em PH segura a porta de pedra): node dentro.mjs <fase>; SEM=1 = sem os objetos
import { abre } from './base.mjs'; import { VISTAS } from './vistas.mjs'; const P = await abre('vestibulo'); const { ev, w, page, poe } = P; const fase = process.argv[2];
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await ev(() => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes('Temos Visita'))); await ev((i) => { window.__mdd.three().rooms[i].semPergunta = () => true; window.__mdd.goto(i); }, i); await w(2500);
const olha = (x, y, z, tx, ty, tz) => poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z)));
await ev(() => { window.__mdd.tool('die'); window.__mdd.face(2); }); await w(900); await olha(-1, 0, -11.2, -1, 0.1, -12.6); await ev(() => window.__mdd.put()); await w(4000);
console.log(await ev(() => JSON.stringify(window.__visita())));
for (const n of ['7', '8', 'D', 'E', 'F', 'G']) { if (!VISTAS.t[n]) continue; await olha(...VISTAS.t[n]); await w(1800); await page.screenshot({ path: `bruto/${fase}_t${n}.png` }); }
await P.browser.close();
