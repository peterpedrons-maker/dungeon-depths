import { open, probe, unpause } from './lib.mjs';
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => { window.__vtStart(); });
const i = 23;
await ev((i) => window.__mdd.goto(i), i);
await step(40);
await unpause(page);
const f = await ev(() => window.__fires['O Tribunal dos Rumores']());
console.log(JSON.stringify(f.spots));
const W = (x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [i, x, y, z]);
for (let k = 0; k < f.spots.length; k++) {
  const [x, y, z, yaw] = f.spots[k];
  const c = await W(x + Math.sin(yaw) * 2.6, 1.6, z + Math.cos(yaw) * 2.6);
  const t = await W(x, y, z);
  await ev(([p, t]) => (window.__trailerCam = { p, t, fov: 60 }), [c, t]);
  await step(2);
  await probe(page, `trib_${k}`);
}
await browser.close();
