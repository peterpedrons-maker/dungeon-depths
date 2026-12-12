import { open, probe, unpause } from './lib.mjs';
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => { window.__vtStart(); window.__mdd.noHud(true); });
await ev(() => window.__mdd.goto(5)); await step(30); await unpause(page);
await ev(() => { const m = window.__mdd; for (const r of m.rooms().slice(0, 25)) { m.visit(r.n.replace(/^Sala \d+ · /, '')); m.visit(r.n); } });
const lay = await ev(() => window.__mdd.bookLayout());
await ev(() => window.__mdd.diary(true)); await step(45);
await ev((n) => window.__mdd.bookClick(`goto:${n}`), lay.mapAt); await step(40);
await probe(page, 'map_x');
for (let i = 0; i < 4; i++) { await ev((i) => window.__mdd.bookClick(`floor:${i}`), i); await step(20); await probe(page, `map_${i}`); }
await browser.close();
