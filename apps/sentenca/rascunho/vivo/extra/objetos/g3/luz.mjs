// Sem Resposta com os braseiros da esquerda e depois os da direita acesos: node luz.mjs <fase>
import { abre } from './base.mjs'; const P = await abre('vestibulo'); const { ev, w, page, poe } = P; const fase = process.argv[2];
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await ev(() => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes('Sem Resposta'))); await ev((i) => { window.__mdd.three().rooms[i].semPergunta = () => true; window.__mdd.goto(i); }, i); await w(2500);
const st = () => ev(() => window.__mdd.state()); const mao = async () => { for (let k = 0; k < 60 && (await st()).dieState !== 'hand'; k++) await w(150); };
const olha = (x, y, z, tx, ty, tz) => poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z)));
const face = async (n) => { await ev((n) => { window.__mdd.tool('die'); window.__mdd.face(n); }, n); await w(700); };
await face(1); // (o eco só existe com a face solta)
for (const [lado, s] of [['e', -1], ['d', 1]]) {
  await mao(); await face(3); await olha(s * 3.2, 0, -4.7, s * 4.8, 1.0, -4.7); await ev(() => window.__mdd.put()); await w(2500);
  await face(1); await ev(() => window.__mdd.put()); await w(1500); await mao();
  await face(3); await olha(s * 3.2, 0, -13.3, s * 4.8, 1.0, -13.3); await ev(() => window.__mdd.put()); await w(3500);
  console.log(lado, await ev(() => JSON.stringify(window.__semResposta()).slice(0, 700)));
  const V = { a: [0, 0, -8.6, s * 4.2, 0.9, -9], b: [-3, 1, 1.2, s * 3, 1.6, -9], c: [s * 1.4, 0, -10.4, s * 4.2, 0.8, s < 0 ? -6.3 : -11.7] };
  for (const [n, v] of Object.entries(V)) { await olha(...v); await w(1200); for (let k = 0; k < 2; k++) { await page.screenshot({ path: `bruto/${fase}_luz_${lado}${n}${k}.png` }); await w(2600); } }
  await ev(() => window.__mdd.put()); await w(1500);
}
await P.browser.close();
