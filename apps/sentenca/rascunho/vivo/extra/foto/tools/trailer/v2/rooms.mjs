import { open } from './lib.mjs';
const { browser, ev } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en' });
console.log(JSON.stringify(await ev(() => window.__mdd.rooms().map((r, i) => i + ':' + r.n))));
console.log(Object.keys(await ev(() => Object.fromEntries(Object.keys(window.__mdd).map((k) => [k, 1])))).join(' '));
await browser.close();
