import { abre } from './lib.mjs';
const P = await abre('ceupequeno'); const { page, ev, R, st, W, olha, anda, rota, face, joga, jogo } = P;
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], [0.2, -13.8], [0.6, -20.3], [1.4, -20.9]]);
await face(2);
for (let q = 0; q < 6; q++) {
  if (q === 1 || q === 3) { const r = await joga([2.9, 1.05, -21.4], 2.5); console.log('arremesso', r.estado, JSON.stringify(r.die)); await page.keyboard.press('e'); console.log('voltou', await P.mao()); }
  await olha([2.9, 1.05, -21.4], 2.5); await jogo(0.2);
  const pr = await ev(() => ({ m: window.__mdd.painel().magnet, probe: window.__mdd.aimProbe(), q: window.__mdd.quiz(), s: window.__mdd.state().dieState }));
  await page.keyboard.press('g'); const L = [];
  for (let k = 0; k < 8; k++) { await jogo(0.15); const s = await st(); L.push(s.dieState + (await ev(() => window.__rodas().pesa) ? '*' : '')); }
  console.log(q, JSON.stringify(pr).slice(0, 330), L.join(' '), JSON.stringify((await ev(() => window.__J.textos)).slice(-2)));
  await page.keyboard.press('e'); await P.mao();
}
await P.browser.close();
