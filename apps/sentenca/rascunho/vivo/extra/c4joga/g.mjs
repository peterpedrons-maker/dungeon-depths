import { abre } from './lib.mjs';
const P = await abre('ceupequeno'); const { page, ev, R, st, W, olha, anda, rota, face, joga, jogo } = P;
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], [0.2, -13.8], [0.6, -20.3], [1.4, -20.9]]);
await face(2); await olha([2.9, 1.05, -21.4], 0); await jogo(0.3);
console.log(JSON.stringify(await ev(() => ({ m: window.__mdd.painel().magnet, probe: window.__mdd.aimProbe(), pick: window.__mdd.pick() }))));
await page.keyboard.press('g');
for (let k = 0; k < 14; k++) { await jogo(0.15); const s = await st(); console.log(s.dieState, JSON.stringify(s.die), JSON.stringify(await ev(() => window.__rodas().pesa))); }
console.log(JSON.stringify((await ev(() => window.__J.textos)).slice(-3)));
await P.browser.close();
