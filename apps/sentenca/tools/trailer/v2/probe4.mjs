import { open } from './lib.mjs';
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, ev } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
const ins = await ev(() => window.__mdd.inscriptions());
ins.forEach((l, i) => { const big = l.filter((x) => x.w.split('+').length >= 4).map((x) => x.w); if (big.length) console.log(i, big.join(' | ')); });
for (const n of await ev(() => Object.keys(window.__fires ?? {}))) {
  const f = await ev((n) => { try { const s = window.__fires[n](); return s.spots?.length; } catch (e) { return 'x'; } }, n);
  console.log('FIRE', n, f);
}
await browser.close();
