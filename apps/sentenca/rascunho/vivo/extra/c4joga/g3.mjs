import { abre } from './lib.mjs';
const P = await abre('ceupequeno'); const { page, ev, R, st, W, olha, anda, rota, face, joga, jogo } = P;
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], [0.2, -13.8], [0.6, -20.3], [1.4, -20.9]]);
await face(2);
for (const e of [0, 1, 2.5, 2.5, 0, 0]) {
  await olha([2.9, 1.05, -21.4], e); await jogo(0.4);
  console.log(e, JSON.stringify(await W()), JSON.stringify(await ev(() => ({ f: window.__mdd.state().face, feet: window.__mdd.feet(), m: window.__mdd.painel().magnet, probe: window.__mdd.aimProbe(), pick: window.__mdd.pick().slice(0, 2).map((h) => [h.p, h.d]) }))));
}
await P.shot('prato_mira');
await P.browser.close();
