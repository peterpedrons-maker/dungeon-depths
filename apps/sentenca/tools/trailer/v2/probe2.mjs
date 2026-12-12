import { open, probe } from './lib.mjs';
const list = process.argv.slice(2).map(Number);
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => { window.__vtStart(); window.__mdd.noHud(true); });
for (const i of list) {
  await ev((i) => window.__mdd.goto(i), i);
  await step(40);
  const st = await ev(() => window.__mdd.state());
  await probe(page, `r${i}_a`);
  await ev(() => window.__mdd.look?.(Math.PI, 0));
  const y = await ev(() => window.__mdd.yaw?.());
  await ev(([x, z]) => window.__mdd.place(x, z, Math.PI, 0), [st.x, st.z]);
  await step(4);
  await probe(page, `r${i}_b`);
  console.log(i, JSON.stringify(st));
}
await browser.close();
