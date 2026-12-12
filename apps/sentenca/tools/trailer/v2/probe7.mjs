import { open, probe, unpause } from './lib.mjs';
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => { window.__vtStart(); window.__mdd.noHud(true); });
const rooms = await ev(() => window.__mdd.rooms());
for (const i of [26, 27, 31, 39, 41, 7]) {
  await ev((i) => window.__mdd.goto(i), i); await step(30); await unpause(page);
  const r = rooms[i];
  const W = (x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [i, x, y, z]);
  const p = await W(0, r.dy + 1.5, r.door + 3.6), t = await W(0, r.dy + 1.4, r.door);
  await ev(([p, t]) => (window.__trailerCam = { p, t, fov: 55 }), [p, t]);
  await ev(() => window.__mdd.doorPeek(0.45)); await step(3);
  await probe(page, `d_${i}`);
  await ev(() => window.__mdd.doorPeek(null));
}
await browser.close();
