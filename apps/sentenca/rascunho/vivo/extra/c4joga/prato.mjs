import { abre } from './lib.mjs';
const P = await abre('ceupequeno'); const { page, ev, R, st, W, olha, anda, rota, face, joga, jogo } = P;
const F = () => ev(() => window.__rodas());
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], [0.2, -13.8]]);
await face(2);
for (const [x, z] of [[0.4, -17.5], [0.6, -20.3], [0.2, -22.5], [2.2, -23.0], [2.4, -19.3], [1.6, -21.4]]) {
  await anda(x, z); const l = [];
  for (let k = 0; k < 3; k++) { const r = await joga([2.9, 1.05, -21.4], 2.5); await jogo(0.4); const f = await F(); l.push(`${f.pesa ? 'ok' : 'ERRO'} ${r.mag ? 'ímã' : '-'} ${JSON.stringify(r.die)}`); await page.keyboard.press('e'); await P.mao(); }
  await olha([2.9, 1.05, -21.4], 2.5); await jogo(0.2); await page.keyboard.press('g'); await jogo(1.6); const g = await F(); l.push('G: ' + (g.pesa ? 'ok' : 'nao') + ' ' + (await st()).dieState); if ((await st()).dieState !== 'hand') { await page.keyboard.press('e'); await P.mao(); }
  console.log(JSON.stringify(await W()), l.join(' | '));
}
await P.browser.close();
