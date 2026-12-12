import { open, probe, unpause } from './lib.mjs';
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => { window.__vtStart(); window.__mdd.noHud(true); });
const i = 33;
await ev((i) => window.__mdd.goto(i), i); await step(30); await unpause(page);
const r = (await ev(() => window.__mdd.rooms()))[i];
const c = await ev(() => window.__elevador.cesto());
console.log(JSON.stringify(r), JSON.stringify(c), JSON.stringify(await ev(() => window.__elevador.rope('k1'))));
const W = (x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [i, x, y, z]);
const C = [
  [[r.sx, 1.6, r.sz], [c[0], 3, c[2]]],
  [[c[0] + 2.2, 1.6, c[2] + 1.5], [c[0], 4.5, c[2]]],
  [[c[0] + 1.8, 1.4, c[2] + 3.5], [c[0], 1.0, c[2]]],
  [[c[0] + 0.3, 1.6, c[2] + 3.0], [c[0], 6, c[2]]],
];
for (let k = 0; k < C.length; k++) {
  await ev(([p, t]) => (window.__trailerCam = { p, t, fov: 60 }), [await W(...C[k][0]), await W(...C[k][1])]);
  await step(2);
  await probe(page, `el_${k}`);
}
await browser.close();
