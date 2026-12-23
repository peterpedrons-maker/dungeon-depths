// os sons raros de cada sala tocam (o intervalo encurtado só nesta página) e os trapos + a grade na subida do portão
import { abre } from './base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe } = P;
await page.mouse.click(640, 360); await page.keyboard.press('KeyW'); await w(1500);
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const log = async (de) => (await ev(() => { const a = window.__mdd.audio(); return { st: a.state, n: a.logN, log: a.log }; }));
console.log('áudio', JSON.stringify((await log()).st), JSON.stringify((await log()).log.slice(-2)));
for (const [s, x, y, z] of [['Vestíbulo', -1.8, 0, -3], ['Chama Curta', 3, 0, -13.4], ['Banhos', -3, 1.2, -22.4]]) {
  const i = ix(s); await ev((i) => { window.__mdd.three().rooms[i].ambience.raros.forEach((q) => (q.cada = [2, 3])); window.__mdd.goto(i); }, i); await w(1500); await poe(i, x, y, z, 0, 0);
  const vistos = {}; let n0 = (await log()).n; for (let k = 0; k < 22; k++) { await w(1000); const L = await log(); if (L.n > n0) for (const l of L.log.slice(-(L.n - n0))) vistos[l] = (vistos[l] ?? 0) + 1; n0 = L.n; }
  console.log('  calmo?', await ev(() => { const s = window.__mdd.state(); return JSON.stringify({ sala: s.room, modo: s.mode ?? window.__mdd.boot().mode, balao: s.chatter ?? null }); }));
  console.log(s, JSON.stringify(vistos));
}
const C = ix('Chama Curta'); await ev((i) => window.__mdd.goto(i), C); await w(1500); await ev(() => window.__mdd.face(3));
const g = (await ev(() => window.__chama())).gb[0]; const [x, z] = [-2, -1.6]; const n0 = (await log()).n;
await poe(C, x, 0, z, Math.atan2(-(g[0] - x), -(g[2] - z)), Math.atan2(g[1] + 0.35 - 1.6, Math.hypot(g[0] - x, g[2] - z))); await ev(() => window.__mdd.act());
let mx = 0; for (let k = 0; k < 30; k++) { await w(150); mx = Math.max(mx, (await ev(() => window.__chama())).gate); if (k === 14) await page.screenshot({ path: 'bruto/portao_sobe.png' }); }
const L = await log(); console.log('portão', mx, 'sons desde o arremesso:', JSON.stringify(L.log.slice(-(L.n - n0)))); console.log('ERROS', P.erros);
await P.browser.close();
