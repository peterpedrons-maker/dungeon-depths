import { abre } from './lib.mjs';
const P = await abre('ceupequeno'); const { page, ev, R, st, W, olha, anda, rota, face, joga, jogo } = P;
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], [0.2, -13.8]]); await face(3);
for (const [x, z] of [[1.5, -17.5], [0.6, -20.3], [0.4, -21.4], [0.2, -23.2], [2.4, -23.4], [1.6, -21.4], [2.6, -19.6]]) {
  await anda(x, z); const l = [];
  for (let k = 0; k < 6; k++) { await olha([3.85, 2.05, -21.4], 2.5); await jogo(0.15); l.push((await ev(() => window.__mdd.painel().magnet)) ? 'ímã' : JSON.stringify((await ev(() => window.__mdd.pick()))[0]?.p)); }
  console.log(JSON.stringify(await W()), l.join(' '));
}
await P.browser.close();
