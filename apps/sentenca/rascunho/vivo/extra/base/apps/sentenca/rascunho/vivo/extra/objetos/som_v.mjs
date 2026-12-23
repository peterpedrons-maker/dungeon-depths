// os sons raros de cada sala tocam (o intervalo encurtado só nesta página) e os trapos + a grade na subida do portão
import { abre } from './base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe } = P;
await page.mouse.click(640, 360); await page.keyboard.press('KeyW'); await w(1500);
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const log = async (de) => (await ev(() => { const a = window.__mdd.audio(); return { st: a.state, n: a.logN, log: a.log }; }));
console.log('áudio', JSON.stringify((await log()).st), JSON.stringify((await log()).log.slice(-2)));
for (const [s, x, y, z] of [['Vestíbulo', -1.8, 0, -3], ['Vestíbulo', -1.8, 0, -3]]) {
  const i = ix(s); await ev((i) => { window.__mdd.three().rooms[i].ambience.raros.forEach((q) => (q.cada = [2, 3])); window.__mdd.goto(i); }, i); await w(1500); await poe(i, x, y, z, 0, 0);
  const vistos = {}; let n0 = (await log()).n; for (let k = 0; k < 22; k++) { await w(1000); const L = await log(); if (L.n > n0) for (const l of L.log.slice(-(L.n - n0))) vistos[l] = (vistos[l] ?? 0) + 1; n0 = L.n; }
  await page.screenshot({ path: 'bruto/som_v.png' }); console.log('  textos', JSON.stringify(await ev(() => document.body.innerText.slice(0, 300))));
  console.log('  calmo?', await ev(() => { const s = window.__mdd.state(); return JSON.stringify({ sala: s.room, modo: s.mode ?? window.__mdd.boot().mode, balao: s.chatter ?? null }); }));
  console.log(s, JSON.stringify(vistos));
}
console.log('ERROS', P.erros);
await P.browser.close();
